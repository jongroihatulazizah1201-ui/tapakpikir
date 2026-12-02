import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { evaluasiJawaban } from '@/lib/engine/evaluasi';
import { setelahJawaban, StatusAktivitas } from '@/lib/engine/petunjuk';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid atau telah berakhir.' } },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { id_kiriman, jawaban, durasi_detik } = body;

    if (!id_kiriman || !jawaban) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'id_kiriman dan jawaban wajib disertakan.' } },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // 1. Cek Sesi Belajar (423 SESI_DITUTUP)
    if (konteks.profil.peran === 'siswa' && konteks.profil.kelas_id) {
      const { data: sesi } = await supabase
        .from('sesi_belajar')
        .select('terbuka')
        .eq('kelas_id', konteks.profil.kelas_id)
        .maybeSingle();

      if (sesi && !sesi.terbuka) {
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
    }

    // 2. Cek Idempotensi (NFR-08: Kirim ulang dengan id_kiriman yang sama tidak menghitung salah dua kali)
    const { data: responsSama } = await supabase
      .from('respons_siswa')
      .select('benar, detail_item')
      .eq('siswa_id', konteks.user.id)
      .eq('aktivitas_id', id)
      .eq('id_kiriman', id_kiriman)
      .maybeSingle();

    if (responsSama) {
      // Ambil progres terkini
      const { data: progTerkini } = await supabase
        .from('aktivitas_progres')
        .select('status, jumlah_salah, tingkat_tertinggi')
        .eq('siswa_id', konteks.user.id)
        .eq('aktivitas_id', id)
        .single();

      return NextResponse.json({
        ok: true,
        data: {
          benar: responsSama.benar,
          status: progTerkini?.status || 'berlangsung',
          jumlah_salah: progTerkini?.jumlah_salah || 0,
          detail_item: responsSama.detail_item || null,
          idempoten: true,
        },
      });
    }

    // 3. Ambil data aktivitas dan kuncinya
    const { data: aktivitas, error: errAkt } = await supabase
      .from('aktivitas')
      .select(`
        id, urutan, jenis, konten,
        fase:fase_id (
          id, nomor,
          misi:misi_id (
            id, nomor, auto_t1_setelah_salah
          )
        )
      `)
      .eq('id', id)
      .maybeSingle();

    if (errAkt || !aktivitas) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Aktivitas tidak ditemukan.' } },
        { status: 404 }
      );
    }

    const { data: kunciData, error: errKunci } = await supabase
      .from('aktivitas_kunci')
      .select('kunci, pembahasan')
      .eq('aktivitas_id', id)
      .single();

    if (errKunci || !kunciData) {
      return NextResponse.json(
        { ok: false, error: { kode: 'SERVER', pesan: 'Kunci aktivitas belum disetel.' } },
        { status: 500 }
      );
    }

    // 4. Ambil progres siswa
    const { data: progresDb } = await supabase
      .from('aktivitas_progres')
      .select('status, jumlah_salah, tingkat_tertinggi')
      .eq('siswa_id', konteks.user.id)
      .eq('aktivitas_id', id)
      .maybeSingle();

    const currentStatus: StatusAktivitas = progresDb?.status || 'berlangsung';
    const currentJumlahSalah = progresDb?.jumlah_salah || 0;
    const currentTingkat = (progresDb?.tingkat_tertinggi || 0) as 0 | 1 | 2 | 3;

    // Jika sudah selesai atau dibantu, tolak dengan 409 SUDAH_SELESAI (kecuali Mode Uji Validasi)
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

    // 5. Evaluasi Jawaban di Server (lib/engine/evaluasi)
    const satuanDikunci = (aktivitas.konten as any)?.satuan_dikunci || null;
    const hasilEvaluasi = evaluasiJawaban(
      aktivitas.jenis,
      kunciData.kunci,
      jawaban,
      { satuanDikunci }
    );

    const misi = (aktivitas as any).fase.misi;
    const autoT1Setelah = misi.auto_t1_setelah_salah as 1 | 2 | null;

    // 6. Hitung Transisi Status & Petunjuk (lib/engine/petunjuk)
    const transisi = setelahJawaban(
      {
        jumlahSalah: currentJumlahSalah,
        tingkatTertinggi: currentTingkat,
        status: 'berlangsung',
      },
      hasilEvaluasi.benar,
      { autoT1Setelah }
    );

    // 7. Ambil Catatan Belajar jika Jawaban Salah (BR-09, FR-19)
    let catatanBelajar: any = null;
    if (!hasilEvaluasi.benar) {
      // Ambil catatan berdasarkan opsi yang dipilih atau item yang keliru
      let targetOpsiId: string | null = null;
      if (typeof jawaban === 'object' && jawaban !== null) {
        if ('pilihan' in jawaban) {
          targetOpsiId = Array.isArray(jawaban.pilihan) ? jawaban.pilihan[0] : String(jawaban.pilihan);
        } else if ('peta' in jawaban) {
          // Cari item pertama yang salah pada sortir kolom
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

      if (targetOpsiId) {
        const { data: cb } = await supabase
          .from('catatan_belajar')
          .select(`
            miskonsepsi, penjelasan,
            materi:materi_bagian_id (
              kode, judul
            )
          `)
          .eq('aktivitas_id', id)
          .eq('opsi_id', targetOpsiId)
          .maybeSingle();

        if (cb) {
          catatanBelajar = {
            miskonsepsi: cb.miskonsepsi,
            penjelasan: cb.penjelasan,
            materi: cb.materi || null,
          };
        }
      }

      // Fallback jika opsi_id spesifik tidak ada, ambil salah satu catatan belajar aktivitas ini
      if (!catatanBelajar) {
        const { data: cbFallback } = await supabase
          .from('catatan_belajar')
          .select(`
            miskonsepsi, penjelasan,
            materi:materi_bagian_id (
              kode, judul
            )
          `)
          .eq('aktivitas_id', id)
          .limit(1)
          .maybeSingle();

        if (cbFallback) {
          catatanBelajar = {
            miskonsepsi: cbFallback.miskonsepsi,
            penjelasan: cbFallback.penjelasan,
            materi: cbFallback.materi || null,
          };
        }
      }
    }

    // 8. Petunjuk Otomatis (Fading Misi 1 / Misi 2)
    let petunjukOtomatis: { tingkat: number; isi: string } | null = null;
    if (transisi.bukaOtomatis) {
      const { data: pet } = await supabase
        .from('petunjuk')
        .select('isi')
        .eq('aktivitas_id', id)
        .eq('tingkat', transisi.bukaOtomatis)
        .maybeSingle();

      if (pet) {
        petunjukOtomatis = {
          tingkat: transisi.bukaOtomatis,
          isi: pet.isi,
        };

        // Catat di pemakaian_petunjuk (jika bukan mode uji validasi)
        if (konteks.simpan) {
          await supabase.from('pemakaian_petunjuk').insert({
            siswa_id: konteks.user.id,
            aktivitas_id: id,
            tingkat: transisi.bukaOtomatis,
            pemicu: 'otomatis',
            setelah_salah_ke: transisi.jumlahSalah,
          });
        }
      }
    }

    // 9. Pembahasan (HANYA bila transisi.pembahasan === true atau status dibantu)
    let pembahasan: string | null = null;
    if (transisi.pembahasan || transisi.status === 'dibantu') {
      pembahasan =
        typeof kunciData.pembahasan === 'string'
          ? kunciData.pembahasan
          : kunciData.pembahasan?.penjelasan || JSON.stringify(kunciData.pembahasan);
    }

    // 10. Hitung `dapat_diminta` baru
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

    // 11. Simpan Transaksi ke Database (Atomic)
    if (konteks.simpan) {
      // Hitung percobaan_ke
      const { count } = await supabase
        .from('respons_siswa')
        .select('id', { count: 'exact', head: true })
        .eq('siswa_id', konteks.user.id)
        .eq('aktivitas_id', id);

      const percobaanKe = (count || 0) + 1;

      // Insert respons_siswa
      await supabase.from('respons_siswa').insert({
        siswa_id: konteks.user.id,
        aktivitas_id: id,
        id_kiriman,
        percobaan_ke: percobaanKe,
        jawaban,
        benar: hasilEvaluasi.benar,
        detail_item: hasilEvaluasi.detail_item || null,
        durasi_detik: durasi_detik || 0,
        dijawab_pada: new Date().toISOString(),
      });

      // Upsert aktivitas_progres
      await supabase.from('aktivitas_progres').upsert({
        siswa_id: konteks.user.id,
        aktivitas_id: id,
        status: transisi.status,
        jumlah_salah: transisi.jumlahSalah,
        tingkat_tertinggi: transisi.tingkatTertinggi,
        selesai_pada:
          transisi.status === 'selesai' || transisi.status === 'dibantu'
            ? new Date().toISOString()
            : null,
      });

      // Update posisi_terakhir
      await supabase.from('posisi_terakhir').upsert({
        siswa_id: konteks.user.id,
        jenis: 'misi',
        rujukan_id: id,
        diubah_pada: new Date().toISOString(),
      });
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
  }
}
