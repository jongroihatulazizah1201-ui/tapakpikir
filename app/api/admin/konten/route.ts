import { NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';

export async function GET() {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const supabase = createServiceClient();

    const [
      { data: misiList },
      { data: faseList },
      { data: aktivitasList },
      { data: petunjukList },
      { data: catatanList },
      { data: responsAktivitas },
    ] = await Promise.all([
      supabase.from('misi').select('id, nomor, judul, konteks_masalah, terbit').order('nomor'),
      supabase.from('fase').select('id, misi_id, nomor, jenis, ct_utama').order('nomor'),
      supabase
        .from('aktivitas')
        .select('id, fase_id, urutan, jenis, komponen_ct, konten, terbit')
        .order('urutan'),
      supabase.from('petunjuk').select('aktivitas_id, tingkat, isi').order('tingkat'),
      supabase
        .from('catatan_belajar')
        .select('id, aktivitas_id, opsi_id, miskonsepsi, penjelasan')
        .not('aktivitas_id', 'is', null),
      supabase.from('respons_siswa').select('aktivitas_id'),
    ]);

    const terkunciSet = new Set((responsAktivitas || []).map((r) => r.aktivitas_id));

    return NextResponse.json({
      ok: true,
      data: {
        misi: misiList || [],
        fase: faseList || [],
        aktivitas: (aktivitasList || []).map((a) => ({
          ...a,
          sudah_ada_respons: terkunciSet.has(a.id),
        })),
        petunjuk: petunjukList || [],
        catatan_belajar: catatanList || [],
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/admin/konten:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memuat konten penelitian.');
  }
}
