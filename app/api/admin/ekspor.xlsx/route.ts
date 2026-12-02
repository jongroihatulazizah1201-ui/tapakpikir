import { NextRequest, NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { bangunEksporPeneliti } from '@/lib/repo/ekspor';

export async function GET(request: NextRequest) {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const anonim = request.nextUrl.searchParams.get('anonim') === '1';
    const jenisParam = request.nextUrl.searchParams.get('jenis');
    const jenis =
      jenisParam === 'refleksi' || jenisParam === 'ringkasan' ? jenisParam : 'lengkap';

    const buffer = await bangunEksporPeneliti({ anonim, jenis });
    const suffix = anonim ? '-anonim' : '';
    const filename = `ekspor-penelitian-${jenis}${suffix}.xlsx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/admin/ekspor.xlsx:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal mengekspor data penelitian.');
  }
}
