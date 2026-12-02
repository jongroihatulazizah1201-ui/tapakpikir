import { NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';
import {
  periksaKontenSebelumTerbit,
  type DataPeriksaKonten,
} from '@/lib/engine/periksa-konten';

export async function POST() {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const supabase = createServiceClient();

    const [
      { data: misiList },
      { data: faseList },
      { data: aktivitasList },
      { data: kunciList },
      { data: petunjukList },
      { data: catatanList },
      { data: materiList },
      { data: materiCekList },
      { data: materiCekKunciList },
      { data: kuisSoalList },
    ] = await Promise.all([
      supabase.from('misi').select('id, nomor, judul, terbit').order('nomor'),
      supabase.from('fase').select('id, misi_id, nomor, jenis').order('nomor'),
      supabase.from('aktivitas').select('id, fase_id, urutan, jenis, konten').order('urutan'),
      supabase.from('aktivitas_kunci').select('aktivitas_id, kunci'),
      supabase.from('petunjuk').select('aktivitas_id, tingkat, isi').order('tingkat'),
      supabase
        .from('catatan_belajar')
        .select('aktivitas_id, materi_cek_id, opsi_id'),
      supabase
        .from('materi_bagian')
        .select('id, kode, judul, isi_md, jumlah_kata, visual_utama')
        .order('urutan'),
      supabase.from('materi_cek').select('id, bagian_id, opsi'),
      supabase.from('materi_cek_kunci').select('materi_cek_id, opsi_benar'),
      supabase.from('kuis_soal').select('id, urutan, komponen_ct, terbit').order('urutan'),
    ]);

    const kunciMap = new Map((kunciList || []).map((k) => [k.aktivitas_id, k.kunci]));
    const petunjukMap = new Map<string, Array<{ tingkat: number; isi: string }>>();
    for (const p of petunjukList || []) {
      const arr = petunjukMap.get(p.aktivitas_id) || [];
      arr.push({ tingkat: p.tingkat, isi: p.isi });
      petunjukMap.set(p.aktivitas_id, arr);
    }

    const catatanAktMap = new Map<string, string[]>();
    const catatanCekMap = new Map<string, string[]>();
    for (const c of catatanList || []) {
      if (c.aktivitas_id) {
        const arr = catatanAktMap.get(c.aktivitas_id) || [];
        arr.push(c.opsi_id);
        catatanAktMap.set(c.aktivitas_id, arr);
      }
      if (c.materi_cek_id) {
        const arr = catatanCekMap.get(c.materi_cek_id) || [];
        arr.push(c.opsi_id);
        catatanCekMap.set(c.materi_cek_id, arr);
      }
    }

    const cekMap = new Map((materiCekList || []).map((c) => [c.bagian_id, c]));
    const cekKunciMap = new Map(
      (materiCekKunciList || []).map((k) => [k.materi_cek_id, k.opsi_benar])
    );

    const payload: DataPeriksaKonten = {
      misi: misiList || [],
      fase: faseList || [],
      aktivitas: (aktivitasList || []).map((a) => ({
        id: a.id,
        fase_id: a.fase_id,
        urutan: a.urutan,
        jenis: a.jenis,
        konten: a.konten || {},
        kunci: kunciMap.get(a.id) ?? null,
        petunjuk: petunjukMap.get(a.id) || [],
        catatan_opsi_ids: catatanAktMap.get(a.id) || [],
      })),
      materi: (materiList || []).map((m) => {
        const cek = cekMap.get(m.id);
        return {
          id: m.id,
          kode: m.kode,
          judul: m.judul,
          isi_md: m.isi_md,
          jumlah_kata: m.jumlah_kata,
          visual_utama: m.visual_utama,
          cek: cek
            ? {
                id: cek.id,
                opsi: Array.isArray(cek.opsi) ? cek.opsi : [],
                opsi_benar: cekKunciMap.get(cek.id) ?? null,
                catatan_opsi_ids: catatanCekMap.get(cek.id) || [],
              }
            : null,
        };
      }),
      kuis_soal: kuisSoalList || [],
    };

    const hasil = periksaKontenSebelumTerbit(payload);

    return NextResponse.json({
      ok: true,
      data: hasil,
    });
  } catch (err: any) {
    console.error('Galat POST /api/admin/konten/periksa:', err);
    return responGalat(
      500,
      'SERVER_ERROR',
      err.message || 'Gagal menjalankan pemeriksaan konten.'
    );
  }
}
