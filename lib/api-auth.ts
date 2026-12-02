import { NextResponse } from 'next/server';
import { ambilKonteks, type KonteksPengguna } from '@/lib/konteks';

export type PeranDiizinkan = 'guru' | 'peneliti_validator';

export async function wajibPeran(
  diizinkan: PeranDiizinkan[]
): Promise<{ konteks: KonteksPengguna } | { response: NextResponse }> {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    return {
      response: NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi tidak ditemukan atau akun nonaktif.' } },
        { status: 401 }
      ),
    };
  }

  if (!diizinkan.includes(konteks.profil.peran as PeranDiizinkan)) {
    return {
      response: NextResponse.json(
        { ok: false, error: { kode: 'DILARANG', pesan: 'Peran Anda tidak berhak mengakses endpoint ini.' } },
        { status: 403 }
      ),
    };
  }

  return { konteks };
}

export function responGalat(status: number, kode: string, pesan: string) {
  return NextResponse.json({ ok: false, error: { kode, pesan } }, { status });
}
