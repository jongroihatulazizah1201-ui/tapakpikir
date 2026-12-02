import { NextRequest, NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { ambilDaftarKelasUntukGuru, cekIzinKelasGuru } from '@/lib/repo/guru';
import { bangunRingkasanGuru } from '@/lib/repo/ekspor';

export async function GET(request: NextRequest) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const kelasId = request.nextUrl.searchParams.get('kelasId');
    let daftarKelas = await ambilDaftarKelasUntukGuru(auth.konteks);

    if (kelasId) {
      const diizinkan = await cekIzinKelasGuru(auth.konteks, kelasId);
      if (!diizinkan) {
        return responGalat(403, 'DILARANG', 'Anda tidak mengampu kelas ini.');
      }
      daftarKelas = daftarKelas.filter((k) => k.id === kelasId);
    }

    const buffer = await bangunRingkasanGuru(daftarKelas);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="ringkasan-kelas.xlsx"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/guru/ringkasan.xlsx:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal membuat ringkasan Excel.');
  }
}
