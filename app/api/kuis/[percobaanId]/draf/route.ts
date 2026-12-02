import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';

export async function PUT(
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

    const body = await request.json().catch(() => ({}));
    const { draf } = body;

    if (!draf || typeof draf !== 'object') {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Payload draf jawaban tidak valid.' } },
        { status: 400 }
      );
    }

    // Lewati penulisan database dalam Mode Uji Validasi
    if (!konteks.simpan) {
      return NextResponse.json({
        ok: true,
        data: { tersimpan: true, mode: 'validasi' },
      });
    }

    const supabase = createServiceClient();

    // 1. Ambil data percobaan
    const { data: percobaan, error: errPercobaan } = await supabase
      .from('kuis_percobaan')
      .select('id, siswa_id, kirim_pada')
      .eq('id', percobaanId)
      .maybeSingle();

    if (errPercobaan || !percobaan) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_ADA', pesan: 'Percobaan kuis tidak ditemukan.' } },
        { status: 404 }
      );
    }

    // 2. Otorisasi kepemilikan percobaan
    if (percobaan.siswa_id !== konteks.user.id) {
      return NextResponse.json(
        { ok: false, error: { kode: 'DILARANG', pesan: 'Anda bukan pemilik percobaan kuis ini.' } },
        { status: 403 }
      );
    }

    // 3. Pastikan percobaan belum dikirim
    if (percobaan.kirim_pada) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'SUDAH_SELESAI',
            pesan: 'Percobaan kuis ini sudah selesai dikirim dan dinilai.',
          },
        },
        { status: 409 }
      );
    }

    // 4. Update kolom draf
    const { error: errUpdate } = await supabase
      .from('kuis_percobaan')
      .update({ draf })
      .eq('id', percobaanId);

    if (errUpdate) {
      throw errUpdate;
    }

    return NextResponse.json({
      ok: true,
      data: {
        tersimpan: true,
        diubah_pada: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('Galat PUT /api/kuis/[percobaanId]/draf:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
