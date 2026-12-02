import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { hitungBatasWaktuBaca } from '@/lib/engine/penguncian';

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

    // 1. Ambil daftar materi tambahan yang terbit
    let query = supabase
      .from('materi_tambahan')
      .select('id, jenis, judul, keterangan, storage_path, ukuran_byte, video_url, bagian_syarat_id, dibuat_pada')
      .eq('status', 'terbit')
      .order('dibuat_pada', { ascending: false });

    // Siswa hanya melihat materi yang dialokasikan untuk kelasnya (FR-27)
    if (konteks.profil.peran === 'siswa') {
      if (!konteks.profil.kelas_id) {
        return NextResponse.json({ ok: true, data: { items: [] } });
      }

      const { data: kelasMateri } = await supabase
        .from('materi_tambahan_kelas')
        .select('materi_id')
        .eq('kelas_id', konteks.profil.kelas_id);

      const materiIds = (kelasMateri || []).map((m) => m.materi_id);
      if (materiIds.length === 0) {
        return NextResponse.json({ ok: true, data: { items: [] } });
      }

      query = query.in('id', materiIds);
    }

    const { data: daftar, error } = await query;
    if (error) {
      throw error;
    }

    // 2. Ambil progres materi siswa untuk memeriksa syarat unduh PDF (FR-31)
    const { data: semuaProgres } = await supabase
      .from('progres_materi')
      .select('bagian_id, waktu_aktif_detik, gulir_selesai, cek_benar, dibaca_pada')
      .eq('siswa_id', konteks.user.id);

    const { data: semuaBagian } = await supabase
      .from('materi_bagian')
      .select('id, kode, judul, jumlah_kata');

    const mapBagian = new Map((semuaBagian || []).map((b) => [b.id, b]));
    const mapProgres = new Map((semuaProgres || []).map((p) => [p.bagian_id, p]));

    // Format item dengan status terkunci
    const items = (daftar || []).map((item) => {
      let terkunci = false;
      let rincianSyarat = null;

      if (item.jenis === 'pdf' && item.bagian_syarat_id && !konteks.bypassKunci) {
        const p = mapProgres.get(item.bagian_syarat_id);
        const b = mapBagian.get(item.bagian_syarat_id);
        const batasDetik = b ? hitungBatasWaktuBaca(b.jumlah_kata) : 24;

        const dibaca = Boolean(p?.dibaca_pada);
        if (!dibaca) {
          terkunci = true;
          rincianSyarat = {
            bagianKode: b?.kode || 'Materi',
            bagianJudul: b?.judul || 'Materi Pokok',
            waktuAktifDetik: p?.waktu_aktif_detik || 0,
            batasDetik,
            gulirSelesai: Boolean(p?.gulir_selesai),
            cekBenar: Boolean(p?.cek_benar),
          };
        }
      }

      return {
        id: item.id,
        jenis: item.jenis,
        judul: item.judul,
        keterangan: item.keterangan,
        ukuran_byte: item.ukuran_byte,
        video_url: item.video_url,
        terkunci,
        syarat: rincianSyarat,
      };
    });

    return NextResponse.json({ ok: true, data: { items } });
  } catch (err: any) {
    console.error('Galat GET /api/tambahan:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
