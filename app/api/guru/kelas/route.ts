import { NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { ambilDaftarKelasUntukGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';

export async function GET() {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const kelas = await ambilDaftarKelasUntukGuru(auth.konteks);
    const supabase = createServiceClient();
    const { data: materiBagian } = await supabase
      .from('materi_bagian')
      .select('id, kode, judul, urutan')
      .eq('terbit', true)
      .order('urutan', { ascending: true });

    return NextResponse.json({
      ok: true,
      data: {
        kelas,
        materiBagian: materiBagian || [],
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/guru/kelas:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memuat daftar kelas.');
  }
}
