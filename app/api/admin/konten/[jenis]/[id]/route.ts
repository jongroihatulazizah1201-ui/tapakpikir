import { NextRequest, NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ jenis: string; id: string }> }
) {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const { jenis, id } = await params;
    const body = await request.json();
    const supabase = createServiceClient();

    if (jenis === 'misi') {
      const { judul, konteks_masalah, terbit } = body;
      const { data, error } = await supabase
        .from('misi')
        .update({
          ...(judul !== undefined ? { judul } : {}),
          ...(konteks_masalah !== undefined ? { konteks_masalah } : {}),
          ...(terbit !== undefined ? { terbit } : {}),
        })
        .eq('id', id)
        .select('id, judul, konteks_masalah, terbit')
        .single();

      if (error) return responGalat(400, 'GAGAL_UPDATE', error.message);
      return NextResponse.json({ ok: true, data });
    }

    if (jenis === 'aktivitas') {
      const { konten, terbit } = body;
      const { data, error } = await supabase
        .from('aktivitas')
        .update({
          ...(konten !== undefined ? { konten } : {}),
          ...(terbit !== undefined ? { terbit } : {}),
        })
        .eq('id', id)
        .select('id, konten, terbit')
        .single();

      if (error) {
        const isLocked = error.message.includes('sudah dijawab') || error.message.includes('respons');
        return responGalat(isLocked ? 409 : 400, isLocked ? 'TERKUNCI_RESPONS' : 'GAGAL_UPDATE', error.message);
      }
      return NextResponse.json({ ok: true, data });
    }

    if (jenis === 'petunjuk') {
      const { tingkat, isi } = body;
      const { data, error } = await supabase
        .from('petunjuk')
        .upsert({ aktivitas_id: id, tingkat, isi }, { onConflict: 'aktivitas_id,tingkat' })
        .select('aktivitas_id, tingkat, isi')
        .single();

      if (error) return responGalat(400, 'GAGAL_UPDATE', error.message);
      return NextResponse.json({ ok: true, data });
    }

    if (jenis === 'catatan_belajar') {
      const { miskonsepsi, penjelasan } = body;
      const { data, error } = await supabase
        .from('catatan_belajar')
        .update({ miskonsepsi, penjelasan })
        .eq('id', id)
        .select('id, miskonsepsi, penjelasan')
        .single();

      if (error) return responGalat(400, 'GAGAL_UPDATE', error.message);
      return NextResponse.json({ ok: true, data });
    }

    return responGalat(400, 'VALIDASI', `Jenis konten "${jenis}" tidak dikenali.`);
  } catch (err: any) {
    console.error('Galat PUT /api/admin/konten/[jenis]/[id]:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memperbarui konten.');
  }
}
