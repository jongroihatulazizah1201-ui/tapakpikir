import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import { hitungBatasWaktuBaca } from '@/lib/engine/penguncian';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  try {
    const { kode } = await params;
    const kodeNormalized = kode.toUpperCase();

    const konteks = await ambilKonteks();
    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { opsiId } = body;

    if (!opsiId || typeof opsiId !== 'string') {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Pilihan jawaban tidak boleh kosong.' } },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    // 1. Ambil bagian materi
    const { data: bagian } = await supabase
      .from('materi_bagian')
      .select('id, kode, jumlah_kata')
      .eq('kode', kodeNormalized)
      .maybeSingle();

    if (!bagian) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Bagian materi tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 2. Ambil soal cek pemahaman & kuncinya (dari materi_cek_kunci di server)
    const { data: soalCek } = await supabase
      .from('materi_cek')
      .select('id, bagian_id')
      .eq('bagian_id', bagian.id)
      .maybeSingle();

    if (!soalCek) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Soal cek pemahaman tidak ditemukan.' } },
        { status: 404 }
      );
    }

    const { data: kunci } = await supabase
      .from('materi_cek_kunci')
      .select('opsi_benar')
      .eq('materi_cek_id', soalCek.id)
      .maybeSingle();

    if (!kunci) {
      return NextResponse.json(
        { ok: false, error: { kode: 'SERVER', pesan: 'Kunci jawaban belum dikonfigurasi.' } },
        { status: 500 }
      );
    }

    const benar = opsiId === kunci.opsi_benar;

    if (!benar) {
      const { data: catatan } = await supabase
        .from('catatan_belajar')
        .select('miskonsepsi, penjelasan')
        .eq('materi_cek_id', soalCek.id)
        .eq('opsi_id', opsiId)
        .maybeSingle();

      return NextResponse.json({
        ok: true,
        data: {
          benar: false,
          catatan: catatan
            ? { miskonsepsi: catatan.miskonsepsi, penjelasan: catatan.penjelasan }
            : {
                miskonsepsi: 'Jawaban belum tepat',
                penjelasan: 'Periksa kembali konsep gaya dan luas permukaan pada bacaan materi.',
              },
        },
      });
    }

    // Jawaban BENAR: Update progres materi jika simpan = true
    let dibacaPada: string | null = null;

    if (konteks.simpan) {
      const batasDetik = hitungBatasWaktuBaca(bagian.jumlah_kata);
      const { data: progres } = await supabase
        .from('progres_materi')
        .select('waktu_aktif_detik, gulir_selesai, dibaca_pada')
        .eq('siswa_id', konteks.user.id)
        .eq('bagian_id', bagian.id)
        .maybeSingle();

      const waktuAktif = progres?.waktu_aktif_detik || 0;
      const gulirSelesai = progres?.gulir_selesai || false;
      const sekarang = new Date();

      dibacaPada = progres?.dibaca_pada || null;
      if (!dibacaPada && waktuAktif >= batasDetik && gulirSelesai) {
        dibacaPada = sekarang.toISOString();
      }

      await supabase.from('progres_materi').upsert({
        siswa_id: konteks.user.id,
        bagian_id: bagian.id,
        waktu_aktif_detik: waktuAktif,
        gulir_selesai: gulirSelesai,
        cek_benar: true,
        dibaca_pada: dibacaPada,
      });
    } else {
      dibacaPada = new Date().toISOString();
    }

    return NextResponse.json({
      ok: true,
      data: {
        benar: true,
        pesan: 'Hebat! Jawabanmu tepat. Pemahamanmu pada konsep ini telah terverifikasi.',
        dibaca_pada: dibacaPada,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/materi/[kode]/cek:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
