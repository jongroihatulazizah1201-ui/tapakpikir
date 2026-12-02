import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { cekIzinKelasGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';

const SkemaSesi = z.object({
  terbuka: z.boolean(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ kelasId: string }> }
) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const { kelasId } = await params;
    const diizinkan = await cekIzinKelasGuru(auth.konteks, kelasId);
    if (!diizinkan) {
      return responGalat(403, 'DILARANG', 'Anda tidak mengampu kelas ini.');
    }

    const body = await request.json();
    const parsed = SkemaSesi.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Kolom terbuka (boolean) wajib diisi.');
    }

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('sesi_belajar')
      .upsert(
        {
          kelas_id: kelasId,
          terbuka: parsed.data.terbuka,
          diubah_oleh: auth.konteks.user.id,
          diubah_pada: new Date().toISOString(),
        },
        { onConflict: 'kelas_id' }
      )
      .select('kelas_id, terbuka, diubah_pada')
      .single();

    if (error) {
      return responGalat(500, 'SERVER_ERROR', error.message || 'Gagal memperbarui sesi belajar.');
    }

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error('Galat PUT /api/guru/sesi/[kelasId]:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal mengubah sesi belajar.');
  }
}
