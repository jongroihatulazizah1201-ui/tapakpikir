import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { cekIzinKelasGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB (FR-27)

const SkemaMulaiPdf = z.object({
  nama_file: z.string().min(1),
  ukuran_byte: z.number().int().positive(),
  content_type: z.string().min(1),
  kelas_ids: z.array(z.string().uuid()).min(1),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const body = await request.json();
    const parsed = SkemaMulaiPdf.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Data unggah PDF tidak lengkap atau tidak valid.');
    }

    const { nama_file, ukuran_byte, content_type, kelas_ids } = parsed.data;

    if (content_type !== 'application/pdf' && !nama_file.toLowerCase().endsWith('.pdf')) {
      return responGalat(400, 'FORMAT_SALAH', 'Berkas harus berformat PDF (application/pdf).');
    }

    if (ukuran_byte > MAX_PDF_BYTES) {
      return responGalat(400, 'UKURAN_TERLALU_BESAR', 'Ukuran berkas PDF maksimal 10 MB.');
    }

    for (const kelasId of kelas_ids) {
      const boleh = await cekIzinKelasGuru(auth.konteks, kelasId);
      if (!boleh) {
        return responGalat(403, 'DILARANG', 'Anda tidak mengampu salah satu kelas yang dipilih.');
      }
    }

    const amanNama = nama_file.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${auth.konteks.user.id}/${randomUUID()}-${amanNama}`;

    const supabase = createServiceClient();
    const { data: signed, error } = await supabase.storage
      .from('materi-tambahan')
      .createSignedUploadUrl(storagePath);

    if (error || !signed) {
      return responGalat(
        500,
        'STORAGE_ERROR',
        error?.message || 'Gagal membuat tautan unggah sementara.'
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        storage_path: storagePath,
        signed_url: signed.signedUrl,
        token: signed.token,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/guru/tambahan/pdf/mulai:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memulai unggah PDF.');
  }
}
