import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { evaluasiJawaban } from '@/lib/engine/evaluasi';
import { setelahJawaban, StatusAktivitas } from '@/lib/engine/petunjuk';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const labelTotal = `jawab:${Date.now()}`;
  console.time(`${labelTotal}:total`);
  try {
    const { id } = await params;

    console.time(`${labelTotal}:auth_dan_body`);
    const [konteks, body] = await Promise.all([
      ambilKonteks(),
      request.json().catch(() => ({})),
    ]);
    console.timeEnd(`${labelTotal}:auth_dan_body`);

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid atau telah berakhir.' } },
        { status: 401 }
      );
    }

    const { id_kiriman, jawaban, durasi_detik } = body;

    if (!id_kiriman || !jawaban) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'id_kiriman dan jawaban wajib disertakan.' } },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // 1. Gabungkan seluruh query baca independen ke Supabase dalam 1 batch Promise.all
    console.time(`${labelTotal}:db_baca_utama`);
    const [sesiRes, responsSamaRes, aktRes, kunciRes, progRes, countRes] =
      await Promise.all([
        konteks.profil.peran === 'siswa' && konteks.profil.kelas_id
          ? supabase
              .from('sesi_belajar')
              .select('terbuka')
              .eq('kelas_id', konteks.profil.kelas_id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        supabase
          .from('respons_siswa')
          .select('benar, detail_item')
          .eq('siswa_id', konteks.user.id)
          .eq('aktivitas_id', id)
          .eq('id_kiriman', id_kiriman)
          .maybeSingle(),
        supabase
          .from('aktivitas')
          .select(`
            id, jenis, konten,
            fase:fase_id (
              misi:misi_id (
                auto_t1_setelah_salah
              )
            )
          `)
          .eq('id', id)
          .maybeSingle(),
        supabase
          .from('aktivitas_kunci')
          .select('kunci, pembahasan')
          .eq('aktivitas_id', id)
          .single(),
        supabase
          .from('aktivitas_progres')
          .select('status, jumlah_salah, tingkat_tertinggi')
          .eq('siswa_id', konteks.user.id)
          .eq('aktivitas_id', id)
          .maybeSingle(),
        konteks.simpan
          ? supabase
              .from('respons_siswa')
              .select('id', { count: 'exact', head: true })
              .eq('siswa_id', konteks.user.id)
              .eq('aktivitas_id', id)
          : Promise.resolve({ count: 0 }),
      ]);
    console.timeEnd(`${labelTotal}:db_baca_utama`);

    // Cek Sesi Belajar (423 SESI_DITUTUP)
    if (sesiRes.data && !sesiRes.data.terbuka) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'SESI_DITUTUP',
            pesan: 'Sesi belajar untuk kelas Anda sedang ditutup oleh guru.',
          },
        },
        { status: 423 }
      );
    }

    // Cek Idempotensi (NFR-08)
    const responsSama = responsSamaRes.data;
    const progresDb = progRes.data;
    if (responsSama) {
      return NextResponse.json({
        ok: true,
        data: {
          benar: responsSama.benar,
          status: progresDb?.status || 'berlangsung',
          jumlah_salah: progresDb?.jumlah_salah || 0,
          detail_item: responsSama.detail_item || null,
          idempoten: true,
        },
      });
    }

    const aktivitas = aktRes.data;
    if (aktRes.error || !aktivitas) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Aktivitas tidak ditemukan.' } },
        { status: 404 }
      );
    }

    const kunciData = kunciRes.data;
    if (kunciRes.error || !kunciData) {
      return NextResponse.json(
        { ok: false, error: { kode: 'SERVER', pesan: 'Kunci aktivitas belum disetel.' } },
        { status: 500 }
      );
    }

    const currentStatus: StatusAktivitas = progresDb?.status || 'berlangsung';
    const currentJumlahSalah = progresDb?.jumlah_salah || 0;
    const currentTingkat = (progresDb?.tingkat_tertinggi || 0) as 0 | 1 | 2 | 3;

    if (!konteks.bypassKunci && (currentStatus === 'selesai' || currentStatus === 'dibantu')) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'SUDAH_SELESAI',
            pesan: 'Aktivitas ini sudah selesai atau telah dibantu sehingga tidak dapat dijawab lagi.',
          },
        },
        { status: 409 }
      );
    }

    // 2. Evaluasi Jawaban & Transisi Scaffolding di Server (tanpa AI / deterministik)
    console.time(`${labelTotal}:evaluasi`);
    const satuanDikunci = (aktivitas.konten as any)?.satuan_dikunci || null;
    const hasilEvaluasi = evaluasiJawaban(
      aktivitas.jenis,
      kunciData.kunci,
      jawaban,
      { satuanDikunci }
    );

    const misi = (aktivitas as any).fase.misi;
    const autoT1Setelah = misi.auto_t1_setelah_salah as 1 | 2 | null;

    const transisi = setelahJawaban(
      {
        jumlahSalah: currentJumlahSalah,
        tingkatTertinggi: currentTingkat,
        status: 'berlangsung',
      },
      hasilEvaluasi.benar,
      { autoT1Setelah }
    );
    console.timeEnd(`${labelTotal}:evaluasi`);

    // 3. Ambil Catatan Belajar (jika salah) & Petunjuk Otomatis (jika terbuka) secara paralel
    let targetOpsiId: string | null = null;
    if (!hasilEvaluasi.benar && typeof jawaban === 'object' && jawaban !== null) {
      if ('pilihan' in jawaban) {
        targetOpsiId = Array.isArray(jawaban.pilihan)
          ? jawaban.pilihan[0]
          : String(jawaban.pilihan);
      } else if ('peta' in jawaban) {
        for (const [butirId, kolomId] of Object.entries(jawaban.peta)) {
          if (kunciData.kunci?.peta?.[butirId] !== kolomId) {
            targetOpsiId = `item:${butirId}`;
            break;
          }
        }
      } else if ('urutan' in jawaban && Array.isArray(jawaban.urutan)) {
        for (let i = 0; i < jawaban.urutan.length; i++) {
          if (kunciData.kunci?.urutan?.[i] !== jawaban.urutan[i]) {
            targetOpsiId = `item:${jawaban.urutan[i]}`;
            break;
          }
        }
      } else if ('nilai' in jawaban && hasilEvaluasi.detail_item?.nilai_benar === false) {
        targetOpsiId = 'item:nilai';
      } else if ('satuan' in jawaban && hasilEvaluasi.detail_item?.satuan_benar === false) {
        targetOpsiId = 'item:satuan';
      } else if ('keliru' in jawaban && Array.isArray(jawaban.keliru)) {
        targetOpsiId = jawaban.keliru[0] || null;
      }
    }

    console.time(`${labelTotal}:db_umpan_balik`);
    const [cbListRes, petRes] = await Promise.all([
      !hasilEvaluasi.benar
        ? supabase
            .from('catatan_belajar')
            .select(`
              opsi_id, miskonsepsi, penjelasan,
              materi:materi_bagian_id (
                kode, judul
              )
            `)
            .eq('aktivitas_id', id)
        : Promise.resolve({ data: null }),
      transisi.bukaOtomatis
        ? supabase
            .from('petunjuk')
            .select('isi')
            .eq('aktivitas_id', id)
            .eq('tingkat', transisi.bukaOtomatis)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
    console.timeEnd(`${labelTotal}:db_umpan_balik`);

    let catatanBelajar: any = null;
    if (cbListRes.data && cbListRes.data.length > 0) {
      const cbMatch =
        (targetOpsiId
          ? cbListRes.data.find((item: any) => item.opsi_id === targetOpsiId)
          : null) || cbListRes.data[0];
      if (cbMatch) {
        catatanBelajar = {
          miskonsepsi: cbMatch.miskonsepsi,
          penjelasan: cbMatch.penjelasan,
          materi: cbMatch.materi || null,
        };
      }
    }

    let petunjukOtomatis: { tingkat: number; isi: string } | null = null;
    if (transisi.bukaOtomatis && petRes.data) {
      petunjukOtomatis = {
        tingkat: transisi.bukaOtomatis,
        isi: petRes.data.isi,
      };
    }

    let pembahasan: string | null = null;
    if (transisi.pembahasan || transisi.status === 'dibantu') {
      pembahasan =
        typeof kunciData.pembahasan === 'string'
          ? kunciData.pembahasan
          : kunciData.pembahasan?.penjelasan || JSON.stringify(kunciData.pembahasan);
    }

    const dapatDiminta: number[] = [];
    if (transisi.status === 'berlangsung') {
      if (transisi.tingkatTertinggi === 0) {
        dapatDiminta.push(1);
      } else if (transisi.tingkatTertinggi === 1 && transisi.jumlahSalah >= 1) {
        dapatDiminta.push(2);
      } else if (transisi.tingkatTertinggi === 2 && transisi.jumlahSalah >= 1) {
        dapatDiminta.push(3);
      }
    }

    // 4. Simpan perubahan progres: respons_siswa wajib lebih dulu sebelum aktivitas_progres
    // agar trigger trg_fn_validasi_progres_aktivitas (BR-04) melihat rekaman benar=true
    if (konteks.simpan) {
      console.time(`${labelTotal}:db_simpan`);
      const percobaanKe = (countRes.count || 0) + 1;
      const sekarang = new Date().toISOString();

      const batchAwal: PromiseLike<{ error: any }>[] = [
        supabase.from('respons_siswa').insert({
          siswa_id: konteks.user.id,
          aktivitas_id: id,
          id_kiriman,
          percobaan_ke: percobaanKe,
          jawaban,
          benar: hasilEvaluasi.benar,
          detail_item: hasilEvaluasi.detail_item || null,
          durasi_detik: durasi_detik || 0,
          dijawab_pada: sekarang,
        }),
        supabase.from('posisi_terakhir').upsert({
          siswa_id: konteks.user.id,
          jenis: 'misi',
          rujukan_id: id,
          diubah_pada: sekarang,
        }),
      ];

      if (petunjukOtomatis) {
        batchAwal.push(
          supabase.from('pemakaian_petunjuk').insert({
            siswa_id: konteks.user.id,
            aktivitas_id: id,
            tingkat: petunjukOtomatis.tingkat,
            pemicu: 'otomatis',
            setelah_salah_ke: transisi.jumlahSalah,
          })
        );
      }

      const hasilAwal = await Promise.all(batchAwal);
      if (hasilAwal[0]?.error) {
        throw hasilAwal[0].error;
      }

      const { error: errProg } = await supabase.from('aktivitas_progres').upsert({
        siswa_id: konteks.user.id,
        aktivitas_id: id,
        status: transisi.status,
        jumlah_salah: transisi.jumlahSalah,
        tingkat_tertinggi: transisi.tingkatTertinggi,
        selesai_pada:
          transisi.status === 'selesai' || transisi.status === 'dibantu' ? sekarang : null,
      });

      if (errProg) {
        throw errProg;
      }
      console.timeEnd(`${labelTotal}:db_simpan`);
    }

    return NextResponse.json({
      ok: true,
      data: {
        benar: hasilEvaluasi.benar,
        status: transisi.status,
        jumlah_salah: transisi.jumlahSalah,
        tingkat_tertinggi: transisi.tingkatTertinggi,
        umpan_balik: hasilEvaluasi.benar
          ? 'Bagus sekali! Jawabanmu tepat dan pemahamanmu terbukti kuat.'
          : 'Jawabanmu belum tepat. Perhatikan kembali hubungan konsep pada soal.',
        detail_item: hasilEvaluasi.detail_item || null,
        catatan_belajar: catatanBelajar,
        petunjuk_otomatis: petunjukOtomatis,
        dapat_diminta: dapatDiminta,
        pembahasan,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/aktivitas/[id]/jawab:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  } finally {
    console.timeEnd(`${labelTotal}:total`);
  }
}
