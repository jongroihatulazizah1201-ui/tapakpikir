import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { cekKuisTerbuka } from '@/lib/engine/penguncian';

export async function GET() {
  try {
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const supabase = createServiceClient();
    const siswaId = konteks.user.id;

    // 1. Cek Sesi Belajar (Guru menutup sesi)
    let sesiTerbuka = true;
    if (konteks.profil.peran === 'siswa' && konteks.profil.kelas_id) {
      const { data: sesi } = await supabase
        .from('sesi_belajar')
        .select('terbuka')
        .eq('kelas_id', konteks.profil.kelas_id)
        .maybeSingle();

      if (sesi && !sesi.terbuka) {
        sesiTerbuka = false;
      }
    }

    // 2. Cek apakah kuis terbuka (BR-11, FR-18)
    // Syarat: Misi 1, 2, 3 tuntas dan refleksi telah tersimpan (kecuali bypassKunci)
    let kuisTerbuka = false;
    let syaratBelumTerpenuhi: string | null = null;

    if (konteks.bypassKunci) {
      kuisTerbuka = true;
    } else {
      // Ambil seluruh misi
      const { data: semuaMisi } = await supabase
        .from('misi')
        .select('id, nomor, judul')
        .order('nomor');

      const { data: refleksiSiswa } = await supabase
        .from('refleksi')
        .select('misi_id')
        .eq('siswa_id', siswaId);

      const refleksiMisiIds = new Set((refleksiSiswa || []).map((r) => r.misi_id));

      let semuaMisiSelesai = true;
      let misiTertinggal: number | null = null;

      for (const m of semuaMisi || []) {
        if (!refleksiMisiIds.has(m.id)) {
          semuaMisiSelesai = false;
          misiTertinggal = m.nomor;
          break;
        }
      }

      if (semuaMisiSelesai && (semuaMisi?.length || 0) >= 3) {
        kuisTerbuka = true;
      } else {
        kuisTerbuka = false;
        syaratBelumTerpenuhi = `Selesaikan seluruh aktivitas Misi 1, 2, dan 3 serta lengkapi seluruh catatan refleksinya terlebih dahulu. Saat ini Misi ${misiTertinggal || 1} belum tuntas.`;
      }
    }

    // 3. Ambil Percobaan Aktif Siswa (Belum Dikirim)
    const { data: percobaanAktif } = await supabase
      .from('kuis_percobaan')
      .select('id, percobaan_ke, resmi, draf, mulai_pada')
      .eq('siswa_id', siswaId)
      .is('kirim_pada', null)
      .maybeSingle();

    // 4. Ambil Riwayat Percobaan yang Sudah Dikirim
    const { data: riwayatList } = await supabase
      .from('kuis_percobaan')
      .select('id, percobaan_ke, resmi, nilai, jumlah_benar, jumlah_soal, ringkasan_ct, mulai_pada, kirim_pada')
      .eq('siswa_id', siswaId)
      .not('kirim_pada', 'is', null)
      .order('percobaan_ke', { ascending: true });

    let nilaiResmi: number | null = null;
    let nilaiLatihanTerbaik: number | null = null;
    let percobaanTerakhir = null;

    if (riwayatList && riwayatList.length > 0) {
      percobaanTerakhir = riwayatList[riwayatList.length - 1];
      const p1 = riwayatList.find((r) => r.resmi);
      if (p1) nilaiResmi = p1.nilai;

      const pLatihan = riwayatList.filter((r) => !r.resmi);
      if (pLatihan.length > 0) {
        nilaiLatihanTerbaik = Math.max(...pLatihan.map((r) => r.nilai ?? 0));
      }
    }

    // 5. Total soal kuis yang terbit
    const { count: totalSoal } = await supabase
      .from('kuis_soal')
      .select('id', { count: 'exact', head: true })
      .eq('terbit', true);

    return NextResponse.json({
      ok: true,
      data: {
        terbuka: kuisTerbuka,
        syarat_belum_terpenuhi: syaratBelumTerpenuhi,
        sesi_terbuka: sesiTerbuka,
        total_soal: totalSoal || 0,
        percobaan_aktif: percobaanAktif || null,
        nilai_resmi: nilaiResmi,
        nilai_latihan_terbaik: nilaiLatihanTerbaik,
        total_percobaan_selesai: riwayatList?.length || 0,
        percobaan_terakhir: percobaanTerakhir || null,
        riwayat: riwayatList || [],
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/kuis:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
