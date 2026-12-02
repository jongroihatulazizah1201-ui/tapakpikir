import { NextRequest, NextResponse } from 'next/server';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import {
  ambilDaftarKelasUntukGuru,
  ambilRingkasanKelas,
  cekIzinKelasGuru,
} from '@/lib/repo/guru';

export async function GET(request: NextRequest) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const kelasIdParam = request.nextUrl.searchParams.get('kelasId');
    const daftarKelas = await ambilDaftarKelasUntukGuru(auth.konteks);

    let targetKelasId = kelasIdParam;
    if (!targetKelasId) {
      targetKelasId = daftarKelas[0]?.id ?? null;
    }

    if (!targetKelasId) {
      return NextResponse.json({
        ok: true,
        data: { kelas: daftarKelas, kelasAktif: null, siswa: [] },
      });
    }

    const diizinkan = await cekIzinKelasGuru(auth.konteks, targetKelasId);
    if (!diizinkan) {
      return responGalat(403, 'DILARANG', 'Anda tidak mengampu kelas ini.');
    }

    const siswa = await ambilRingkasanKelas(targetKelasId);
    const kelasAktif = daftarKelas.find((k) => k.id === targetKelasId) ?? null;

    return NextResponse.json({
      ok: true,
      data: {
        kelas: daftarKelas,
        kelasAktif,
        siswa,
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/guru/siswa:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memuat ringkasan siswa.');
  }
}
