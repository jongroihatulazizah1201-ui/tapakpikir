import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { evaluasiJawaban } from '@/lib/engine/evaluasi';
import { hitungNilaiKuis, hitungRingkasanCT, ItemSoalCT, KomponenCT } from '@/lib/engine/nilai-kuis';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ percobaanId: string }> }
) {
  try {
    const { percobaanId } = await params;
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { jawaban } = body;

    if (!jawaban || typeof jawaban !== 'object') {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Payload jawaban kuis tidak valid.' } },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();
    const siswaId = konteks.user.id;

    // 1. Ambil data percobaan kuis
    let percobaan: any = null;
    if (konteks.simpan) {
      const { data: p, error: errP } = await supabase
        .from('kuis_percobaan')
        .select('id, siswa_id, percobaan_ke, resmi, kirim_pada')
        .eq('id', percobaanId)
        .maybeSingle();

      if (errP || !p) {
        return NextResponse.json(
          { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Percobaan kuis tidak ditemukan.' } },
          { status: 404 }
        );
      }

      if (p.siswa_id !== siswaId) {
        return NextResponse.json(
          { ok: false, error: { kode: 'DILARANG', pesan: 'Anda bukan pemilik percobaan kuis ini.' } },
          { status: 403 }
        );
      }

      if (p.kirim_pada) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'SUDAH_SELESAI',
              pesan: 'Percobaan kuis ini sudah pernah dikirimkan sebelumnya.',
            },
          },
          { status: 409 }
        );
      }

      percobaan = p;
    } else {
      // Mode Uji Validasi (Simulasi)
      percobaan = {
        id: percobaanId,
        siswa_id: siswaId,
        percobaan_ke: 1,
        resmi: true,
        kirim_pada: null,
      };
    }

    // 2. Ambil seluruh soal kuis yang terbit
    const { data: semuaSoal, error: errSoal } = await supabase
      .from('kuis_soal')
      .select('id, urutan, jenis, komponen_ct, konten')
      .eq('terbit', true)
      .order('urutan', { ascending: true });

    if (errSoal || !semuaSoal || semuaSoal.length === 0) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Soal kuis tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 3. Ambil kunci jawaban rahasia dari tabel kuis_kunci (HANYA diakses server!)
    const soalIds = semuaSoal.map((s) => s.id);
    const { data: semuaKunci, error: errKunci } = await supabase
      .from('kuis_kunci')
      .select('kuis_soal_id, kunci')
      .in('kuis_soal_id', soalIds);

    const mapKunci = new Map((semuaKunci || []).map((k) => [k.kuis_soal_id, k.kunci]));

    // 4. Ambil catatan belajar untuk soal kuis
    const { data: semuaCatatan } = await supabase
      .from('catatan_belajar')
      .select(`
        id, kuis_soal_id, opsi_id, miskonsepsi, penjelasan,
        materi:materi_bagian_id (
          kode, judul
        )
      `)
      .in('kuis_soal_id', soalIds);

    const mapCatatan = new Map<string, any[]>();
    for (const c of semuaCatatan || []) {
      if (c.kuis_soal_id) {
        const list = mapCatatan.get(c.kuis_soal_id) || [];
        list.push(c);
        mapCatatan.set(c.kuis_soal_id, list);
      }
    }

    // 5. Evaluasi tiap butir soal menggunakan fungsi engine murni
    const daftarEvaluasiCT: ItemSoalCT[] = [];
    const barisJawabanDb: Array<{
      percobaan_id: string;
      soal_id: string;
      jawaban: any;
      benar: boolean;
    }> = [];

    const hasilSoalRinci: Array<{
      soal_id: string;
      urutan: number;
      jenis: string;
      komponen_ct: string[];
      konten: any;
      jawaban_siswa: any;
      benar: boolean;
      kunci_terungkap: any;
      pembahasan: string | null;
      catatan_belajar: any | null;
    }> = [];

    let totalBenar = 0;

    for (const soal of semuaSoal) {
      const kunciObj = mapKunci.get(soal.id) || {};
      const studentAns = jawaban[soal.id] || null;

      // Evaluasi jawaban
      const hasilEval = studentAns
        ? evaluasiJawaban(soal.jenis, kunciObj, studentAns, {
            satuanDikunci: soal.konten?.satuan_dikunci ?? null,
          })
        : { benar: false };
      const isBenar = Boolean(hasilEval.benar);

      if (isBenar) {
        totalBenar += 1;
      }

      daftarEvaluasiCT.push({
        komponen_ct: soal.komponen_ct as KomponenCT[],
        benar: isBenar,
      });

      barisJawabanDb.push({
        percobaan_id: percobaan.id,
        soal_id: soal.id,
        jawaban: studentAns || {},
        benar: isBenar,
      });

      // Cari catatan belajar jika salah
      let catatanBelajarSoal = null;
      if (!isBenar) {
        const catatanList = mapCatatan.get(soal.id) || [];
        if (catatanList.length > 0) {
          // Cari catatan yang cocok dengan opsi salah siswa
          const opsiTerpilih = typeof studentAns === 'string' ? studentAns : studentAns?.pilihan;
          const match = catatanList.find((c) => c.opsi_id === opsiTerpilih) || catatanList[0];
          catatanBelajarSoal = {
            miskonsepsi: match.miskonsepsi,
            penjelasan: match.penjelasan,
            materi: match.materi || null,
          };
        }
      }

      // Pembahasan
      let teksPembahasan: string | null = null;
      if (kunciObj.pembahasan) {
        teksPembahasan =
          typeof kunciObj.pembahasan === 'string'
            ? kunciObj.pembahasan
            : kunciObj.pembahasan.penjelasan || JSON.stringify(kunciObj.pembahasan);
      }

      // Kunci yang baru diungkap setelah kuis dikirim (FR-21)
      const kunciTerungkap =
        kunciObj.benar ??
        kunciObj.kunci ??
        kunciObj.opsi_benar ??
        kunciObj.urutan ??
        kunciObj.peta ??
        kunciObj.nilai ??
        (kunciObj.keliru
          ? {
              keliru: kunciObj.keliru,
              perbaikan: kunciObj.perbaikan,
              hitung_ulang: kunciObj.hitung_ulang,
            }
          : null);

      hasilSoalRinci.push({
        soal_id: soal.id,
        urutan: soal.urutan,
        jenis: soal.jenis,
        komponen_ct: soal.komponen_ct,
        konten: soal.konten,
        jawaban_siswa: studentAns,
        benar: isBenar,
        kunci_terungkap: kunciTerungkap,
        pembahasan: teksPembahasan,
        catatan_belajar: catatanBelajarSoal,
      });
    }

    const totalSoal = semuaSoal.length;

    // 6. Hitung Nilai Kuis (BR-11: floor(benar * 100 / total))
    const nilai = hitungNilaiKuis(totalBenar, totalSoal);

    // 7. Hitung Ringkasan Capaian per Komponen CT (FR-20)
    const ringkasanCt = hitungRingkasanCT(daftarEvaluasiCT);

    // 8. Tulis Hasil ke Database jika bukan Mode Uji Validasi
    if (konteks.simpan) {
      // Simpan jawaban per butir
      if (barisJawabanDb.length > 0) {
        await supabase
          .from('kuis_jawaban')
          .delete()
          .eq('percobaan_id', percobaan.id);

        await supabase.from('kuis_jawaban').insert(barisJawabanDb);
      }

      // Update percobaan kuis
      await supabase
        .from('kuis_percobaan')
        .update({
          kirim_pada: new Date().toISOString(),
          jumlah_soal: totalSoal,
          jumlah_benar: totalBenar,
          nilai,
          ringkasan_ct: ringkasanCt,
        })
        .eq('id', percobaan.id);

      // Update posisi_terakhir ke kuis
      await supabase.from('posisi_terakhir').upsert({
        siswa_id: siswaId,
        jenis: 'kuis',
        rujukan_id: percobaan.id,
        diubah_pada: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      data: {
        percobaan_id: percobaan.id,
        percobaan_ke: percobaan.percobaan_ke,
        resmi: percobaan.resmi ?? percobaan.percobaan_ke === 1,
        nilai,
        jumlah_benar: totalBenar,
        jumlah_soal: totalSoal,
        ringkasan_ct: ringkasanCt,
        hasil_soal: hasilSoalRinci,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/kuis/[percobaanId]/kirim:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
