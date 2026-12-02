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

    const supabase = createServiceClient();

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

    if (!konteks.simpan) {
      return NextResponse.json({
        ok: true,
        data: { gulir_selesai: true, dibaca_pada: new Date().toISOString() },
      });
    }

    const { data: progres } = await supabase
      .from('progres_materi')
      .select('waktu_aktif_detik, gulir_selesai, cek_benar, dibaca_pada')
      .eq('siswa_id', konteks.user.id)
      .eq('bagian_id', bagian.id)
      .maybeSingle();

    if (!progres || progres.waktu_aktif_detik <= 0) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'VALIDASI',
            pesan: 'Gulir belum dapat diverifikasi sebelum siswa mulai membaca secara aktif.',
          },
        },
        { status: 400 }
      );
    }

    const batasDetik = hitungBatasWaktuBaca(bagian.jumlah_kata);
    const sekarang = new Date();
    let dibacaPada = progres.dibaca_pada;

    if (!dibacaPada && progres.waktu_aktif_detik >= batasDetik && progres.cek_benar) {
      dibacaPada = sekarang.toISOString();
    }

    await supabase.from('progres_materi').update({
      gulir_selesai: true,
      dibaca_pada: dibacaPada,
    }).eq('siswa_id', konteks.user.id).eq('bagian_id', bagian.id);

    return NextResponse.json({
      ok: true,
      data: {
        gulir_selesai: true,
        dibaca_pada: dibacaPada,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/materi/[kode]/gulir:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
