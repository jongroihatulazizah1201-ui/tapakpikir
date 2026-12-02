import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { cekIzinKelasGuru } from '@/lib/repo/guru';
import { validasiTautanVideo } from '@/lib/engine/ekspor';
import { createServiceClient } from '@/lib/supabase/service';

const SkemaVideo = z.object({
  judul: z.string().trim().min(2).max(160),
  keterangan: z.string().trim().max(500).optional().nullable(),
  video_url: z.string().min(1),
  kelas_ids: z.array(z.string().uuid()).min(1),
  status: z.enum(['draf', 'terbit']).default('terbit'),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const body = await request.json();
    const parsed = SkemaVideo.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Judul, tautan video, dan kelas wajib diisi.');
    }

    const cekUrl = validasiTautanVideo(parsed.data.video_url);
    if (!cekUrl.valid || !cekUrl.url) {
      return responGalat(400, 'TAUTAN_TIDAK_VALID', cekUrl.pesan || 'Tautan video tidak valid.');
    }

    for (const kelasId of parsed.data.kelas_ids) {
      const boleh = await cekIzinKelasGuru(auth.konteks, kelasId);
      if (!boleh) {
        return responGalat(403, 'DILARANG', 'Anda tidak mengampu salah satu kelas yang dipilih.');
      }
    }

    const supabase = createServiceClient();
    const { data: created, error } = await supabase
      .from('materi_tambahan')
      .insert({
        jenis: 'video',
        judul: parsed.data.judul,
        keterangan: parsed.data.keterangan || null,
        video_url: cekUrl.url,
        status: parsed.data.status,
        dibuat_oleh: auth.konteks.user.id,
      })
      .select('id, jenis, judul, video_url, status, dibuat_pada')
      .single();

    if (error || !created) {
      return responGalat(500, 'SERVER_ERROR', error?.message || 'Gagal menyimpan video pembelajaran.');
    }

    await supabase.from('materi_tambahan_kelas').insert(
      parsed.data.kelas_ids.map((kelas_id) => ({
        materi_id: created.id,
        kelas_id,
      }))
    );

    return NextResponse.json({ ok: true, data: created });
  } catch (err: any) {
    console.error('Galat POST /api/guru/tambahan/video:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal menyimpan video pembelajaran.');
  }
}
