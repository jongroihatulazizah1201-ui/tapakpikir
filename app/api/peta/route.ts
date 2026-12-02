import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { evaluasiPetaBelajar } from '@/lib/engine/penguncian';

export async function GET() {
  try {
    const konteks = await ambilKonteks();

    if (!konteks || !konteks.profil || !konteks.profil.is_active) {
      return NextResponse.json({ ok: false, message: 'Tidak terotentikasi' }, { status: 401 });
    }

    const { user, profil } = konteks;

    if (process.env.NODE_ENV !== 'production' && user.id.startsWith('mock-')) {
      const mockPeta = evaluasiPetaBelajar({
        profil: {
          id: profil.id,
          nama: profil.nama,
          orientasi_selesai: profil.orientasi_selesai ?? true,
          validation_mode: konteks.bypassKunci,
        },
        sesiTerbuka: true,
        daftarMateri: [
          { id: 'm-01', kode: 'M-01', judul: 'Pengenalan Tekanan Zat Padat', urutan: 1 },
          { id: 'm-02', kode: 'M-02', judul: 'Gaya Tekan dan Bidang Sentuh', urutan: 2 },
          { id: 'm-03', kode: 'M-03', judul: 'Hubungan Gaya, Luas, dan Tekanan', urutan: 3 },
          { id: 'm-04', kode: 'M-04', judul: 'Persamaan Tekanan dan Konversi Satuan', urutan: 4 },
          { id: 'm-05', kode: 'M-05', judul: 'Penerapan Tekanan Zat Padat', urutan: 5 },
        ],
        progresMateri: [],
        daftarMisi: [
          { id: 'misi-1', nomor: 1, judul: 'Misi 1: Orientasi Masalah', konteks_masalah: 'Konteks Misi 1' },
          { id: 'misi-2', nomor: 2, judul: 'Misi 2: Penyelidikan Lanjutan', konteks_masalah: 'Konteks Misi 2' },
          { id: 'misi-3', nomor: 3, judul: 'Misi 3: Evaluasi & Solusi', konteks_masalah: 'Konteks Misi 3' },
        ],
        daftarFase: [
          { id: 'f1', misi_id: 'misi-1', nomor: 1, jenis: 'orientasi', ct_utama: ['dekomposisi'] },
          { id: 'f2', misi_id: 'misi-1', nomor: 2, jenis: 'pengorganisasian', ct_utama: ['abstraksi'] },
          { id: 'f3', misi_id: 'misi-1', nomor: 3, jenis: 'penyelidikan', ct_utama: ['pengenalan_pola'] },
          { id: 'f4', misi_id: 'misi-1', nomor: 4, jenis: 'pengembangan_solusi', ct_utama: ['desain_algoritma'] },
          { id: 'f5', misi_id: 'misi-1', nomor: 5, jenis: 'analisis_evaluasi', ct_utama: ['debugging'] },
        ],
        statusFaseDb: [],
        refleksiMisiIds: [],
        kuisNilai: null,
      });

      return NextResponse.json({ ok: true, data: mockPeta });
    }

    const supabase = createServiceClient();

    // Ambil status sesi belajar kelas
    let sesiTerbuka = true;
    if (profil.kelas_id) {
      const { data: sesi } = await supabase
        .from('sesi_belajar')
        .select('terbuka')
        .eq('kelas_id', profil.kelas_id)
        .maybeSingle();

      if (sesi) {
        sesiTerbuka = sesi.terbuka;
      }
    }

    const [
      { data: daftarMateri },
      { data: progresMateri },
      { data: daftarMisi },
      { data: daftarFase },
      { data: statusFaseDb },
      { data: refleksiData },
      { data: kuisNilai },
    ] = await Promise.all([
      supabase
        .from('materi_bagian')
        .select('id, kode, judul, urutan')
        .eq('terbit', true)
        .order('urutan', { ascending: true }),
      supabase
        .from('progres_materi')
        .select('bagian_id, dibaca_pada')
        .eq('siswa_id', user.id),
      supabase
        .from('misi')
        .select('id, nomor, judul, konteks_masalah')
        .eq('terbit', true)
        .order('nomor', { ascending: true }),
      supabase
        .from('fase')
        .select('id, misi_id, nomor, jenis, ct_utama')
        .order('nomor', { ascending: true }),
      supabase.rpc('status_fase', {
        p_siswa: user.id,
      }),
      supabase
        .from('refleksi')
        .select('misi_id')
        .eq('siswa_id', user.id),
      supabase
        .from('v_kuis_nilai')
        .select('nilai_resmi, nilai_latihan_terbaik')
        .eq('siswa_id', user.id)
        .maybeSingle(),
    ]);

    const petaData = evaluasiPetaBelajar({
      profil: {
        id: profil.id,
        nama: profil.nama,
        orientasi_selesai: profil.orientasi_selesai ?? false,
        validation_mode: konteks.bypassKunci,
      },
      sesiTerbuka,
      daftarMateri: daftarMateri || [],
      progresMateri: progresMateri || [],
      daftarMisi: daftarMisi || [],
      daftarFase: daftarFase || [],
      statusFaseDb: (statusFaseDb as Array<{ misi_nomor: number; fase_nomor: number; selesai: boolean }>) || [],
      refleksiMisiIds: (refleksiData || []).map((r) => r.misi_id),
      kuisNilai: kuisNilai || null,
    });

    return NextResponse.json({ ok: true, data: petaData });
  } catch (err: any) {
    console.error('Galat GET /api/peta:', err);
    return NextResponse.json(
      { ok: false, message: err.message || 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
