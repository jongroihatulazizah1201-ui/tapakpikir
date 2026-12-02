import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { cekIzinKelasGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';

const MAX_PDF_BYTES = 10 * 1024 * 1024;

const SkemaSelesaiPdf = z.object({
  judul: z.string().trim().min(2).max(160),
  keterangan: z.string().trim().max(500).optional().nullable(),
  storage_path: z.string().min(1),
  ukuran_byte: z.number().int().positive().max(MAX_PDF_BYTES),
  bagian_syarat_id: z.string().uuid().optional().nullable(),
  kelas_ids: z.array(z.string().uuid()).min(1),
  status: z.enum(['draf', 'terbit']).default('terbit'),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const body = await request.json();
    const parsed = SkemaSelesaiPdf.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Data metadata PDF tidak valid.');
    }

    const { judul, keterangan, storage_path, ukuran_byte, bagian_syarat_id, kelas_ids, status } =
      parsed.data;

    for (const kelasId of kelas_ids) {
      const boleh = await cekIzinKelasGuru(auth.konteks, kelasId);
      if (!boleh) {
        return responGalat(403, 'DILARANG', 'Anda tidak mengampu salah satu kelas yang dipilih.');
      }
    }

    const supabase = createServiceClient();
    const { data: created, error } = await supabase
      .from('materi_tambahan')
      .insert({
        jenis: 'pdf',
        judul,
        keterangan: keterangan || null,
        storage_path,
        ukuran_byte,
        bagian_syarat_id: bagian_syarat_id || null,
        status,
        dibuat_oleh: auth.konteks.user.id,
      })
      .select('id, jenis, judul, status, dibuat_pada')
      .single();

    if (error || !created) {
      return responGalat(500, 'SERVER_ERROR', error?.message || 'Gagal menyimpan materi PDF.');
    }

    const relasi = kelas_ids.map((kelas_id) => ({
      materi_id: created.id,
      kelas_id,
    }));
    await supabase.from('materi_tambahan_kelas').insert(relasi);

    return NextResponse.json({ ok: true, data: created });
  } catch (err: any) {
    console.error('Galat POST /api/guru/tambahan/pdf/selesai:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal menyelesaikan unggah PDF.');
  }
}
