import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';

export async function GET(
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

    const supabase = createServiceClient();
    const siswaId = konteks.user.id;

    // 1. Ambil percobaan kuis
    const { data: percobaan, error: errP } = await supabase
      .from('kuis_percobaan')
      .select('id, siswa_id, percobaan_ke, resmi, nilai, jumlah_benar, jumlah_soal, ringkasan_ct, mulai_pada, kirim_pada')
      .eq('id', percobaanId)
      .maybeSingle();

    if (errP || !percobaan) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Percobaan kuis tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // Hanya pemilik atau guru/admin yang boleh melihat
    if (percobaan.siswa_id !== siswaId && konteks.profil.peran === 'siswa') {
      return NextResponse.json(
        { ok: false, error: { kode: 'DILARANG', pesan: 'Anda tidak memiliki akses ke percobaan ini.' } },
        { status: 403 }
      );
    }

    // Jika belum dikirim, tidak boleh menampilkan hasil (FR-21 kunci tidak boleh bocor)
    if (!percobaan.kirim_pada) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'BELUM_SELESAI',
            pesan: 'Percobaan kuis ini belum dikirimkan.',
          },
        },
        { status: 400 }
      );
    }

    // 2. Ambil seluruh jawaban kuis yang tersimpan untuk percobaan ini
    const { data: jawabanList } = await supabase
      .from('kuis_jawaban')
      .select('soal_id, jawaban, benar')
      .eq('percobaan_id', percobaanId);

    const mapJawaban = new Map((jawabanList || []).map((j) => [j.soal_id, j]));

    // 3. Ambil data soal
    const { data: semuaSoal } = await supabase
      .from('kuis_soal')
      .select('id, urutan, jenis, komponen_ct, konten')
      .eq('terbit', true)
      .order('urutan', { ascending: true });

    const soalIds = (semuaSoal || []).map((s) => s.id);

    // 4. Ambil kunci jawaban (HANYA karena sudah kirim_pada terisi)
    const { data: semuaKunci } = await supabase
      .from('kuis_kunci')
      .select('kuis_soal_id, kunci')
      .in('kuis_soal_id', soalIds);

    const mapKunci = new Map((semuaKunci || []).map((k) => [k.kuis_soal_id, k.kunci]));

    // 5. Ambil catatan belajar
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

    // 6. Susun rincian hasil soal
    const hasilSoal = (semuaSoal || []).map((soal) => {
      const jwb = mapJawaban.get(soal.id);
      const studentAns = jwb?.jawaban || null;
      const isBenar = jwb ? jwb.benar : false;
      const kunciObj = (mapKunci.get(soal.id) || {}) as Record<string, any>;
      let teksPembahasan = 'Pembahasan soal.';
      if (kunciObj.pembahasan) {
        teksPembahasan =
          typeof kunciObj.pembahasan === 'string'
            ? kunciObj.pembahasan
            : kunciObj.pembahasan.penjelasan || JSON.stringify(kunciObj.pembahasan);
      } else if (kunciObj.alasan) {
        teksPembahasan = kunciObj.alasan;
      }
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

      // Filter catatan belajar jika ada jawaban salah
      const daftarCatatan = mapCatatan.get(soal.id) || [];
      let catatanBelajarSoal: any = null;

      if (!isBenar && daftarCatatan.length > 0) {
        if (studentAns && studentAns.pilihan && typeof studentAns.pilihan === 'string') {
          catatanBelajarSoal = daftarCatatan.find((c) => c.opsi_id === studentAns.pilihan) || daftarCatatan[0];
        } else {
          catatanBelajarSoal = daftarCatatan[0];
        }
      }

      return {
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
      };
    });

    return NextResponse.json({
      ok: true,
      data: {
        percobaan_id: percobaan.id,
        percobaan_ke: percobaan.percobaan_ke,
        resmi: percobaan.resmi ?? percobaan.percobaan_ke === 1,
        nilai: percobaan.nilai,
        jumlah_benar: percobaan.jumlah_benar,
        jumlah_soal: percobaan.jumlah_soal,
        ringkasan_ct: percobaan.ringkasan_ct,
        mulai_pada: percobaan.mulai_pada,
        kirim_pada: percobaan.kirim_pada,
        hasil_soal: hasilSoal,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/kuis/[percobaanId]/hasil:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
