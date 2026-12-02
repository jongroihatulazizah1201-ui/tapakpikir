import { NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';

export async function GET() {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const supabase = createServiceClient();

    let query = supabase
      .from('materi_tambahan')
      .select(
        'id, jenis, judul, keterangan, storage_path, ukuran_byte, video_url, bagian_syarat_id, status, dibuat_oleh, dibuat_pada, materi_tambahan_kelas(kelas_id), kuis_tambahan_soal(id)'
      )
      .order('dibuat_pada', { ascending: false });

    if (auth.konteks.profil.peran === 'guru') {
      query = query.eq('dibuat_oleh', auth.konteks.user.id);
    }

    const { data, error } = await query;
    if (error) {
      return responGalat(500, 'SERVER_ERROR', error.message || 'Gagal memuat materi tambahan.');
    }

    const kuisIds = (data || []).filter((d) => d.jenis === 'kuis').map((d) => d.id);
    const kuisTerkunciSet = new Set<string>();
    if (kuisIds.length > 0) {
      const { data: hasilList } = await supabase
        .from('kuis_tambahan_hasil')
        .select('materi_id')
        .in('materi_id', kuisIds);
      for (const h of hasilList || []) {
        kuisTerkunciSet.add(h.materi_id);
      }
    }

    const items = (data || []).map((item: any) => ({
      id: item.id,
      jenis: item.jenis,
      judul: item.judul,
      keterangan: item.keterangan,
      storage_path: item.storage_path,
      ukuran_byte: item.ukuran_byte,
      video_url: item.video_url,
      bagian_syarat_id: item.bagian_syarat_id,
      status: item.status,
      dibuat_pada: item.dibuat_pada,
      kelas_ids: (item.materi_tambahan_kelas || []).map((k: any) => k.kelas_id),
      jumlah_soal: (item.kuis_tambahan_soal || []).length,
      terkunci: item.jenis === 'kuis' ? kuisTerkunciSet.has(item.id) : false,
    }));

    return NextResponse.json({ ok: true, data: { items } });
  } catch (err: any) {
    console.error('Galat GET /api/guru/tambahan:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memuat daftar materi tambahan.');
  }
}
