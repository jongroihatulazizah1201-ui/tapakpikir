import { NextRequest, NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { ambilDetailSiswaUntukGuru } from '@/lib/repo/guru';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ siswaId: string }> }
) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const { siswaId } = await params;
    const hasil = await ambilDetailSiswaUntukGuru(auth.konteks, siswaId);

    if (hasil === null) {
      return responGalat(404, 'TIDAK_ADA', 'Siswa tidak ditemukan.');
    }
    if (hasil === 'DILARANG') {
      return responGalat(403, 'DILARANG', 'Anda tidak mengampu kelas siswa ini.');
    }

    return NextResponse.json({ ok: true, data: hasil });
  } catch (err: any) {
    console.error('Galat GET /api/guru/siswa/[siswaId]:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memuat detail siswa.');
  }
}
