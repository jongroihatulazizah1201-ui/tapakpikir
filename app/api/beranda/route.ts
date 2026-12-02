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
      return NextResponse.json({
        ok: true,
        data: {
          profil: {
            id: user.id,
            nama: profil.nama || 'Ahmad Siswa',
            peran: profil.peran || 'siswa',
            kelas: 'IX-A',
            orientasi_selesai: true,
            validation_mode: false,
          },
          targetLanjutkan: {
            label: 'Misi 1: Penyelamatan Sepatu di Tanah Berlumpur',
            href: '/misi/1',
            deskripsi: 'Lanjutkan investigasi fase 1 pada skenario pemecahan masalah.',
            isOrientasi: false,
          },
          ringkasan: {
            materiSelesai: 0,
            totalMateri: 5,
            misiSelesai: 0,
            totalMisi: 3,
            kuisSelesai: false,
            persentaseTotal: 0,
          },
          sesiTerbuka: true,
        },
      });
    }

    const supabase = createServiceClient();

    let sesiTerbuka = true;
    let namaKelas = 'IX-A';
    if (profil.kelas_id) {
      const { data: kelas } = await supabase
        .from('kelas')
        .select('nama')
        .eq('id', profil.kelas_id)
        .maybeSingle();
      if (kelas) namaKelas = kelas.nama;

      const { data: sesi } = await supabase
        .from('sesi_belajar')
        .select('terbuka')
        .eq('kelas_id', profil.kelas_id)
        .maybeSingle();
      if (sesi) sesiTerbuka = sesi.terbuka;
    }

    // Ambil data untuk menghitung ringkasan & target lanjutkan
    const { data: daftarMateri } = await supabase
      .from('materi_bagian')
      .select('id, kode, judul, urutan')
      .eq('terbit', true)
      .order('urutan', { ascending: true });

    const { data: progresMateri } = await supabase
      .from('progres_materi')
      .select('bagian_id, dibaca_pada')
      .eq('siswa_id', user.id);

    const { data: daftarMisi } = await supabase
      .from('misi')
      .select('id, nomor, judul, konteks_masalah')
      .eq('terbit', true)
      .order('nomor', { ascending: true });

    const { data: daftarFase } = await supabase
      .from('fase')
      .select('id, misi_id, nomor, jenis, ct_utama')
      .order('nomor', { ascending: true });

    const { data: statusFaseDb } = await supabase.rpc('status_fase', {
      p_siswa: user.id,
    });

    const { data: refleksiData } = await supabase
      .from('refleksi')
      .select('misi_id')
      .eq('siswa_id', user.id);

    const { data: kuisNilai } = await supabase
      .from('v_kuis_nilai')
      .select('nilai_resmi, nilai_latihan_terbaik')
      .eq('siswa_id', user.id)
      .maybeSingle();

    const petaData = evaluasiPetaBelajar({
      profil: {
        id: profil.id,
        nama: profil.nama,
        orientasi_selesai: profil.orientasi_selesai ?? false,
        validation_mode: profil.validation_mode ?? false,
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

    return NextResponse.json({
      ok: true,
      data: {
        profil: {
          id: profil.id,
          nama: profil.nama,
          peran: profil.peran,
          kelas: namaKelas,
          orientasi_selesai: profil.orientasi_selesai ?? false,
          validation_mode: profil.validation_mode ?? false,
        },
        targetLanjutkan: petaData.targetLanjutkan,
        ringkasan: petaData.ringkasan,
        sesiTerbuka,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/beranda:', err);
    return NextResponse.json({ ok: false, message: err.message || 'Terjadi kesalahan server' }, { status: 500 });
  }
}

