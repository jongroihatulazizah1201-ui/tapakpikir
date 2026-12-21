import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { ambilDetailSiswaUntukGuru, cekIzinKelasGuru } from '@/lib/repo/guru';
import { createServiceClient } from '@/lib/supabase/service';
import {
  DAFTAR_KELAS_SMP,
  cariAtauBuatKelas,
  cekAbsenTerpakai,
  rapikanNamaLengkap,
} from '@/lib/auth/kelas-absen';

const SkemaEditBiodata = z.object({
  nama: z.string().min(3, 'Nama lengkap minimal 3 karakter.').max(100),
  kelas: z.enum(DAFTAR_KELAS_SMP),
  noAbsen: z.union([
    z.null(),
    z.coerce
      .number()
      .int('No. absen harus bilangan bulat.')
      .min(1, 'No. absen minimal 1.')
      .max(45, 'No. absen maksimal 45.'),
  ]),
});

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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ siswaId: string }> }
) {
  try {
    const auth = await wajibPeran(['guru', 'peneliti_validator']);
    if ('response' in auth) return auth.response;

    const { siswaId } = await params;
    const supabaseAdmin = createServiceClient();

    const { data: siswaDb } = await supabaseAdmin
      .from('profiles')
      .select('id, kelas_id, peran')
      .eq('id', siswaId)
      .eq('peran', 'siswa')
      .maybeSingle();

    if (!siswaDb || !siswaDb.kelas_id) {
      return responGalat(404, 'TIDAK_ADA', 'Siswa tidak ditemukan.');
    }

    const diizinkan = await cekIzinKelasGuru(auth.konteks, siswaDb.kelas_id);
    if (!diizinkan) {
      return responGalat(403, 'DILARANG', 'Anda tidak mengampu kelas siswa ini.');
    }

    const body = await request.json().catch(() => ({}));
    const rawAbsen =
      body?.noAbsen === '' || body?.noAbsen === null || body?.noAbsen === undefined
        ? null
        : body.noAbsen;

    const parsed = SkemaEditBiodata.safeParse({
      nama: typeof body?.nama === 'string' ? rapikanNamaLengkap(body.nama) : '',
      kelas: body?.kelas,
      noAbsen: rawAbsen,
    });

    if (!parsed.success) {
      return responGalat(
        400,
        'VALIDASI',
        parsed.error.issues[0]?.message || 'Data biodata tidak valid.'
      );
    }

    const { nama, kelas, noAbsen } = parsed.data;
    const kelasObj = await cariAtauBuatKelas(supabaseAdmin, kelas);

    if (noAbsen !== null) {
      const terpakai = await cekAbsenTerpakai(supabaseAdmin, kelasObj.id, noAbsen, siswaId);
      if (terpakai) {
        return responGalat(
          409,
          'ABSEN_TERPAKAI',
          `No. absen ${noAbsen} di kelas ${kelas} sudah dipakai siswa lain.`
        );
      }
    }

    const { error: updateErr } = await supabaseAdmin
      .from('profiles')
      .update({
        nama,
        kelas_id: kelasObj.id,
        no_absen: noAbsen,
      })
      .eq('id', siswaId);

    if (updateErr) {
      return responGalat(500, 'SERVER_ERROR', updateErr.message || 'Gagal memperbarui biodata.');
    }

    return NextResponse.json({
      ok: true,
      data: {
        id: siswaId,
        nama,
        kelas: kelasObj.nama,
        no_absen: noAbsen,
      },
    });
  } catch (err: any) {
    console.error('Galat PATCH /api/guru/siswa/[siswaId]:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memperbarui biodata siswa.');
  }
}
