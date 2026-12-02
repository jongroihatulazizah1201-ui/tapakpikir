import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { hitungBatasWaktuBaca } from '@/lib/engine/penguncian';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  try {
    const { kode } = await params;
    const kodeNormalized = kode.toUpperCase();

    const konteks = await ambilKonteks();
    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid atau telah berakhir.' } },
        { status: 401 }
      );
    }

    const supabase = createServiceClient();

    // 1. Cek Sesi Belajar (Guru menutup sesi -> 423 SESI_DITUTUP)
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

    // 2. Ambil data materi_bagian
    const { data: bagian, error: errBagian } = await supabase
      .from('materi_bagian')
      .select('id, kode, urutan, judul, isi_md, visual_utama, jumlah_kata, terbit')
      .eq('kode', kodeNormalized)
      .maybeSingle();

    if (errBagian || !bagian) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Bagian materi tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 3. Aturan Penguncian Materi (FR-05, BR-02)
    // M-01 dan M-02 selalu terbuka. M-03 s.d. M-05 terbuka jika bagian sebelumnya sudah dibaca
    if (!konteks.bypassKunci && bagian.urutan > 2) {
      const { data: materiSebelum } = await supabase
        .from('materi_bagian')
        .select('id, kode, judul')
        .eq('urutan', bagian.urutan - 1)
        .maybeSingle();

      if (materiSebelum) {
        const { data: progresSebelum } = await supabase
          .from('progres_materi')
          .select('dibaca_pada')
          .eq('siswa_id', konteks.user.id)
          .eq('bagian_id', materiSebelum.id)
          .maybeSingle();

        if (!progresSebelum || !progresSebelum.dibaca_pada) {
          return NextResponse.json(
            {
              ok: false,
              error: {
                kode: 'TERKUNCI',
                pesan: `Bagian materi ini belum terbuka. Selesaikan dan baca bagian ${materiSebelum.kode} (${materiSebelum.judul}) terlebih dahulu.`,
                rincian: {
                  bagian_sebelum: materiSebelum.kode,
                  judul_sebelum: materiSebelum.judul,
                },
              },
            },
            { status: 403 }
          );
        }
      }
    }

    // 4. Hitung batas waktu baca (ceil(0.12 * jumlah_kata))
    const batasDetik = hitungBatasWaktuBaca(bagian.jumlah_kata);

    // 5. Ambil progres materi siswa
    let progres = {
      waktu_aktif_detik: 0,
      gulir_selesai: false,
      cek_benar: false,
      dibaca_pada: null as string | null,
    };

    const { data: progresDb } = await supabase
      .from('progres_materi')
      .select('waktu_aktif_detik, gulir_selesai, cek_benar, dibaca_pada')
      .eq('siswa_id', konteks.user.id)
      .eq('bagian_id', bagian.id)
      .maybeSingle();

    if (progresDb) {
      progres = {
        waktu_aktif_detik: progresDb.waktu_aktif_detik,
        gulir_selesai: progresDb.gulir_selesai,
        cek_benar: progresDb.cek_benar,
        dibaca_pada: progresDb.dibaca_pada,
      };
    } else if (konteks.simpan) {
      await supabase.from('progres_materi').insert({
        siswa_id: konteks.user.id,
        bagian_id: bagian.id,
        waktu_aktif_detik: 0,
        gulir_selesai: false,
        cek_benar: false,
      });
    }

    // 6. Ambil soal cek pemahaman (TANPA opsi_benar)
    const { data: soalCek } = await supabase
      .from('materi_cek')
      .select('id, pertanyaan, opsi')
      .eq('bagian_id', bagian.id)
      .maybeSingle();

    // 7. Perbarui posisi_terakhir (FR-02)
    if (konteks.simpan) {
      await supabase.from('posisi_terakhir').upsert({
        siswa_id: konteks.user.id,
        jenis: 'materi',
        rujukan_id: bagian.id,
        diubah_pada: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      ok: true,
      data: {
        bagian: {
          id: bagian.id,
          kode: bagian.kode,
          urutan: bagian.urutan,
          judul: bagian.judul,
          isi_md: bagian.isi_md,
          visual_utama: bagian.visual_utama,
          jumlah_kata: bagian.jumlah_kata,
        },
        progres,
        batas_detik: batasDetik,
        soal_cek: soalCek || null,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/materi/[kode]:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
