import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { buatKataSandiAcak } from '@/lib/auth/username';

const SkemaUpdateAkun = z.object({
  kelas_id: z.string().uuid().nullable().optional(),
  peran: z.enum(['siswa', 'guru', 'peneliti_validator']).optional(),
  is_active: z.boolean().optional(),
  reset_password: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const { id } = await params;
    const body = await request.json();
    const parsed = SkemaUpdateAkun.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Data pembaruan akun tidak valid.');
    }

    const supabase = createServiceClient();
    const { data: existing, error: errGet } = await supabase
      .from('profiles')
      .select('id, peran, kelas_id, is_active')
      .eq('id', id)
      .maybeSingle();

    if (errGet || !existing) {
      return responGalat(404, 'TIDAK_ADA', 'Akun tidak ditemukan.');
    }

    const peranBaru = parsed.data.peran ?? existing.peran;
    const kelasBaru =
      parsed.data.kelas_id !== undefined ? parsed.data.kelas_id : existing.kelas_id;

    if (peranBaru === 'siswa' && !kelasBaru) {
      return responGalat(400, 'VALIDASI', 'Akun siswa wajib memiliki kelas.');
    }

    const payload: Record<string, unknown> = {};
    if (parsed.data.kelas_id !== undefined) payload.kelas_id = parsed.data.kelas_id;
    if (parsed.data.peran !== undefined) {
      payload.peran = parsed.data.peran;
      if (parsed.data.peran !== 'peneliti_validator') {
        payload.validation_mode = false;
      }
    }
    if (parsed.data.is_active !== undefined) payload.is_active = parsed.data.is_active;

    if (Object.keys(payload).length > 0) {
      const { error: errUpd } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', id);

      if (errUpd) {
        return responGalat(400, 'GAGAL_UPDATE', errUpd.message || 'Gagal memperbarui profil.');
      }
    }

    let passwordBaru: string | undefined;
    if (parsed.data.reset_password) {
      passwordBaru = buatKataSandiAcak(8);
      const { error: errPass } = await supabase.auth.admin.updateUserById(id, {
        password: passwordBaru,
      });
      if (errPass) {
        return responGalat(500, 'GAGAL_RESET_SANDI', errPass.message || 'Gagal mengatur ulang kata sandi.');
      }
    }

    return NextResponse.json({
      ok: true,
      data: {
        id,
        ...payload,
        ...(passwordBaru ? { password_baru: passwordBaru } : {}),
      },
    });
  } catch (err: any) {
    console.error('Galat PATCH /api/admin/akun/[id]:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memperbarui akun.');
  }
}
