import React from 'react';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import { ambilDaftarKelasUntukGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';
import MateriTambahanClient, {
  type MateriTambahanGuruItem,
} from '@/components/guru/MateriTambahanClient';

export default async function MateriTambahanGuruPage() {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const supabase = createServiceClient();
  const kelasList = await ambilDaftarKelasUntukGuru(konteks);

  let query = supabase
    .from('materi_tambahan')
    .select(
      'id, jenis, judul, keterangan, storage_path, ukuran_byte, video_url, bagian_syarat_id, status, dibuat_pada, materi_tambahan_kelas(kelas_id), kuis_tambahan_soal(id)'
    )
    .order('dibuat_pada', { ascending: false });

  if (konteks.profil.peran === 'guru') {
    query = query.eq('dibuat_oleh', konteks.user.id);
  }

  const [{ data: rawItems }, { data: materiBagian }] = await Promise.all([
    query,
    supabase
      .from('materi_bagian')
      .select('id, kode, judul')
      .eq('terbit', true)
      .order('urutan', { ascending: true }),
  ]);

  const kuisIds = (rawItems || []).filter((d) => d.jenis === 'kuis').map((d) => d.id);
  const terkunciSet = new Set<string>();
  if (kuisIds.length > 0) {
    const { data: hasilList } = await supabase
      .from('kuis_tambahan_hasil')
      .select('materi_id')
      .in('materi_id', kuisIds);
    for (const h of hasilList || []) {
      terkunciSet.add(h.materi_id);
    }
  }

  const itemsAwal: MateriTambahanGuruItem[] = (rawItems || []).map((item: any) => ({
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
    terkunci: item.jenis === 'kuis' ? terkunciSet.has(item.id) : false,
  }));

  return (
    <MateriTambahanClient
      itemsAwal={itemsAwal}
      kelasList={kelasList}
      materiBagianList={materiBagian || []}
    />
  );
}
