import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { hitungBatasWaktuBaca } from '@/lib/engine/penguncian';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const supabase = createServiceClient();

    // 1. Ambil data materi tambahan
    const { data: item, error: errItem } = await supabase
      .from('materi_tambahan')
      .select('id, jenis, judul, storage_path, bagian_syarat_id, status')
      .eq('id', id)
      .maybeSingle();

    if (errItem || !item || item.status !== 'terbit') {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Materi tambahan tidak ditemukan atau belum terbit.' } },
        { status: 404 }
      );
    }

    // 2. Cek alokasi kelas untuk siswa (FR-27)
    if (konteks.profil.peran === 'siswa') {
      if (!konteks.profil.kelas_id) {
        return NextResponse.json(
          { ok: false, error: { kode: 'DILARANG', pesan: 'Akun Anda belum terdaftar di kelas manapun.' } },
          { status: 403 }
        );
      }

      const { data: alokasi } = await supabase
        .from('materi_tambahan_kelas')
        .select('materi_id')
        .eq('materi_id', item.id)
        .eq('kelas_id', konteks.profil.kelas_id)
        .maybeSingle();

      if (!alokasi) {
        return NextResponse.json(
          { ok: false, error: { kode: 'DILARANG', pesan: 'Materi ini tidak dialokasikan untuk kelas Anda.' } },
          { status: 403 }
        );
      }
    }

    // 3. Cek syarat baca untuk PDF (FR-30, FR-31, FC-06)
    if (item.jenis === 'pdf' && item.bagian_syarat_id && !konteks.bypassKunci) {
      const { data: bagian } = await supabase
        .from('materi_bagian')
        .select('id, kode, judul, jumlah_kata')
        .eq('id', item.bagian_syarat_id)
        .maybeSingle();

      const { data: progres } = await supabase
        .from('progres_materi')
        .select('waktu_aktif_detik, gulir_selesai, cek_benar, dibaca_pada')
        .eq('siswa_id', konteks.user.id)
        .eq('bagian_id', item.bagian_syarat_id)
        .maybeSingle();

      const batasDetik = bagian ? hitungBatasWaktuBaca(bagian.jumlah_kata) : 24;
      const sudahDibaca = Boolean(progres?.dibaca_pada);

      if (!sudahDibaca) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'TERKUNCI',
              pesan: `Unduhan PDF "${item.judul}" terkunci. Anda harus menyelesaikan seluruh syarat membaca pada materi ${bagian?.kode || ''} terlebih dahulu.`,
              rincian: {
                bagianKode: bagian?.kode || 'Materi',
                bagianJudul: bagian?.judul || 'Materi Pokok',
                waktuAktifDetik: progres?.waktu_aktif_detik || 0,
                batasDetik,
                gulirSelesai: Boolean(progres?.gulir_selesai),
                cekBenar: Boolean(progres?.cek_benar),
              },
            },
          },
          { status: 403 }
        );
      }
    }

    // 4. Hasilkan Signed URL dari Supabase Storage privat (berlaku 60 detik)
    if (!item.storage_path) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Berkas PDF belum tersedia di penyimpanan.' } },
        { status: 404 }
      );
    }

    const { data: signed, error: errSigned } = await supabase.storage
      .from('materi-tambahan')
      .createSignedUrl(item.storage_path, 60);

    if (errSigned || !signed?.signedUrl) {
      // Jika berkas belum ada secara fisik di storage, kembalikan tautan representatif
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'TIDAK_ADA',
            pesan: 'Berkas belum diunggah ke storage.',
            rincian: errSigned,
          },
        },
        { status: 404 }
      );
    }

    // Redirect langsung ke signed URL
    return NextResponse.redirect(signed.signedUrl);
  } catch (err: any) {
    console.error('Galat GET /api/unduhan/[id]:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
