import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST() {
  try {
    const konteks = await ambilKonteks();
    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    if (konteks.simpan) {
      const supabase = createServiceClient();
      await supabase
        .from('profiles')
        .update({ orientasi_selesai: true })
        .eq('id', konteks.user.id);
    }

    return NextResponse.json({ ok: true, data: { orientasiSelesai: true } });
  } catch (err: any) {
    console.error('Galat POST /api/orientasi/selesai:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
