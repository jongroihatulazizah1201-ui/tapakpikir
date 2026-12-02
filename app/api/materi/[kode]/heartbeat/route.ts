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

    const batasDetik = hitungBatasWaktuBaca(bagian.jumlah_kata);

    if (!konteks.simpan) {
      return NextResponse.json({
        ok: true,
        data: { waktu_aktif_detik: batasDetik, batas_detik: batasDetik, selesai: true },
      });
    }

    const { data: progres } = await supabase
      .from('progres_materi')
      .select('waktu_aktif_detik, heartbeat_terakhir, gulir_selesai, cek_benar, dibaca_pada')
      .eq('siswa_id', konteks.user.id)
      .eq('bagian_id', bagian.id)
      .maybeSingle();

    const sekarang = new Date();
    let pertambahan = 15;

    if (progres?.heartbeat_terakhir) {
      const last = new Date(progres.heartbeat_terakhir).getTime();
      const diffSec = Math.floor((sekarang.getTime() - last) / 1000);
      pertambahan = Math.max(1, Math.min(diffSec, 20));
    }

    const waktuBaru = (progres?.waktu_aktif_detik || 0) + pertambahan;
    const gulirSelesai = progres?.gulir_selesai || false;
    const cekBenar = progres?.cek_benar || false;

    let dibacaPada = progres?.dibaca_pada;
    if (!dibacaPada && waktuBaru >= batasDetik && gulirSelesai && cekBenar) {
      dibacaPada = sekarang.toISOString();
    }

    await supabase.from('progres_materi').upsert({
      siswa_id: konteks.user.id,
      bagian_id: bagian.id,
      waktu_aktif_detik: waktuBaru,
      heartbeat_terakhir: sekarang.toISOString(),
      gulir_selesai: gulirSelesai,
      cek_benar: cekBenar,
      dibaca_pada: dibacaPada,
    });

    return NextResponse.json({
      ok: true,
      data: {
        waktu_aktif_detik: waktuBaru,
        batas_detik: batasDetik,
        selesai: dibacaPada !== null,
        dibaca_pada: dibacaPada,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/materi/[kode]/heartbeat:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
