import { NextRequest, NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';

export async function POST(request: NextRequest) {
  try {
    const konteks = await ambilKonteks();
    if (!konteks) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak valid.' } },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const tipe = body?.tipe;
    const targetId = body?.target_id;
    const durasiDetikRaw = Number(body?.durasi_detik ?? 0);
    const durasiDetik = Number.isFinite(durasiDetikRaw)
      ? Math.max(0, Math.min(3600, Math.round(durasiDetikRaw)))
      : 0;

    if ((tipe !== 'kuis' && tipe !== 'aktivitas') || typeof targetId !== 'string' || !targetId) {
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan: 'Parameter tidak valid.' } },
        { status: 400 }
      );
    }

    if (!konteks.simpan) {
      return NextResponse.json({ ok: true, data: { mode: 'validasi' } });
    }

    const supabase = createServiceClient();

    if (tipe === 'kuis') {
      const { data: percobaan } = await supabase
        .from('kuis_percobaan')
        .select('id, siswa_id, kirim_pada, jumlah_keluar_layar, durasi_keluar_detik')
        .eq('id', targetId)
        .maybeSingle();

      if (!percobaan || percobaan.siswa_id !== konteks.user.id || percobaan.kirim_pada) {
        return NextResponse.json({ ok: true, data: { diabaikan: true } });
      }

      await supabase
        .from('kuis_percobaan')
        .update({
          jumlah_keluar_layar: Number(percobaan.jumlah_keluar_layar || 0) + 1,
          durasi_keluar_detik: Number(percobaan.durasi_keluar_detik || 0) + durasiDetik,
        })
        .eq('id', targetId);

      return NextResponse.json({ ok: true, data: { tercatat: true } });
    }

    // tipe === 'aktivitas'
    const { data: prog } = await supabase
      .from('aktivitas_progres')
      .select('status, jumlah_keluar_layar, durasi_keluar_detik')
      .eq('siswa_id', konteks.user.id)
      .eq('aktivitas_id', targetId)
      .maybeSingle();

    if (prog && prog.status !== 'berlangsung') {
      return NextResponse.json({ ok: true, data: { diabaikan: true } });
    }

    if (!prog) {
      await supabase.from('aktivitas_progres').upsert({
        siswa_id: konteks.user.id,
        aktivitas_id: targetId,
        status: 'berlangsung',
        jumlah_salah: 0,
        tingkat_tertinggi: 0,
        jumlah_keluar_layar: 1,
        durasi_keluar_detik: durasiDetik,
      });
    } else {
      await supabase
        .from('aktivitas_progres')
        .update({
          jumlah_keluar_layar: Number(prog.jumlah_keluar_layar || 0) + 1,
          durasi_keluar_detik: Number(prog.durasi_keluar_detik || 0) + durasiDetik,
        })
        .eq('siswa_id', konteks.user.id)
        .eq('aktivitas_id', targetId);
    }

    return NextResponse.json({ ok: true, data: { tercatat: true } });
  } catch (err: any) {
    console.error('Galat POST /api/integritas/keluar-layar:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER', pesan: err?.message || 'Terjadi kesalahan server.' } },
      { status: 500 }
    );
  }
}
