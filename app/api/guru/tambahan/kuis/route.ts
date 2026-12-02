import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { cekIzinKelasGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';

const SkemaSoalKuisTambahan = z.object({
  pertanyaan: z.string().trim().min(3),
  opsi: z
    .array(
      z.object({
        id: z.string().min(1),
        teks: z.string().trim().min(1),
      })
    )
    .min(2)
    .max(5),
  opsi_benar: z.string().min(1),
});

const SkemaKuisTambahan = z.object({
  judul: z.string().trim().min(2).max(160),
  keterangan: z.string().trim().max(500).optional().nullable(),
  kelas_ids: z.array(z.string().uuid()).min(1),
  status: z.enum(['draf', 'terbit']).default('draf'),
  soal: z.array(SkemaSoalKuisTambahan).min(1).max(20),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const body = await request.json();
    const parsed = SkemaKuisTambahan.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Format kuis tambahan tidak valid. Pastikan minimal 1 soal lengkap dengan opsi dan kunci.');
    }

    for (const s of parsed.data.soal) {
      if (!s.opsi.some((o) => o.id === s.opsi_benar)) {
        return responGalat(400, 'VALIDASI', `Kunci jawaban "${s.opsi_benar}" tidak cocok dengan opsi pada soal "${s.pertanyaan}".`);
      }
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
        jenis: 'kuis',
        judul: parsed.data.judul,
        keterangan: parsed.data.keterangan || null,
        status: parsed.data.status,
        dibuat_oleh: auth.konteks.user.id,
      })
      .select('id, jenis, judul, status, dibuat_pada')
      .single();

    if (error || !created) {
      return responGalat(500, 'SERVER_ERROR', error?.message || 'Gagal membuat kuis tambahan.');
    }

    await supabase.from('materi_tambahan_kelas').insert(
      parsed.data.kelas_ids.map((kelas_id) => ({
        materi_id: created.id,
        kelas_id,
      }))
    );

    for (let i = 0; i < parsed.data.soal.length; i++) {
      const s = parsed.data.soal[i];
      const { data: soalRow, error: errSoal } = await supabase
        .from('kuis_tambahan_soal')
        .insert({
          materi_id: created.id,
          urutan: i + 1,
          pertanyaan: s.pertanyaan,
          opsi: s.opsi,
        })
        .select('id')
        .single();

      if (errSoal || !soalRow) {
        return responGalat(500, 'SERVER_ERROR', errSoal?.message || 'Gagal menyimpan soal kuis tambahan.');
      }

      await supabase.from('kuis_tambahan_kunci').insert({
        soal_id: soalRow.id,
        opsi_benar: s.opsi_benar,
      });
    }

    return NextResponse.json({ ok: true, data: created });
  } catch (err: any) {
    console.error('Galat POST /api/guru/tambahan/kuis:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal menyimpan kuis tambahan.');
  }
}
