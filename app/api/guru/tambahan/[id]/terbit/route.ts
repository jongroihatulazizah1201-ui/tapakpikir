import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';

const SkemaTerbit = z.object({
  status: z.enum(['draf', 'terbit']),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const { id } = await params;
    const body = await request.json();
    const parsed = SkemaTerbit.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Status harus bernilai draf atau terbit.');
    }

    const supabase = createServiceClient();
    const { data: item, error: errGet } = await supabase
      .from('materi_tambahan')
      .select('id, jenis, dibuat_oleh, status')
      .eq('id', id)
      .maybeSingle();

    if (errGet || !item) {
      return responGalat(404, 'TIDAK_ADA', 'Materi tambahan tidak ditemukan.');
    }

    if (
      auth.konteks.profil.peran === 'guru' &&
      item.dibuat_oleh !== auth.konteks.user.id
    ) {
      return responGalat(403, 'DILARANG', 'Anda tidak berhak mengubah materi milik guru lain.');
    }

    if (item.jenis === 'kuis') {
      const { data: adaHasil } = await supabase
        .from('kuis_tambahan_hasil')
        .select('id')
        .eq('materi_id', id)
        .limit(1);

      if (adaHasil && adaHasil.length > 0) {
        return responGalat(
          409,
          'TERKUNCI_SUDAH_DIKERJAKAN',
          'Kuis tambahan sudah dikerjakan siswa sehingga status dan soalnya terkunci (FR-29).'
        );
      }
    }

    const { data: updated, error: errUpd } = await supabase
      .from('materi_tambahan')
      .update({ status: parsed.data.status })
      .eq('id', id)
      .select('id, status')
      .single();

    if (errUpd) {
      return responGalat(500, 'SERVER_ERROR', errUpd.message || 'Gagal memperbarui status.');
    }

    return NextResponse.json({ ok: true, data: updated });
  } catch (err: any) {
    console.error('Galat PATCH /api/guru/tambahan/[id]/terbit:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memperbarui status materi.');
  }
}
