import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import {
  DAFTAR_KELAS_SMP,
  cariAtauBuatKelas,
  cekAbsenTerpakai,
  rapikanNamaLengkap,
} from '@/lib/auth/kelas-absen';

const SkemaLengkapiProfil = z.object({
  namaLengkap: z.string().min(3, 'Nama lengkap minimal 3 karakter.').max(100),
  kelas: z.enum(DAFTAR_KELAS_SMP),
  noAbsen: z.coerce
    .number()
    .int('No. absen harus berupa angka.')
    .min(1, 'No. absen minimal 1.')
    .max(45, 'No. absen maksimal 45.'),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { ok: false, error: { kode: 'TIDAK_MASUK', pesan: 'Sesi login tidak ditemukan.' } },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const parsed = SkemaLengkapiProfil.safeParse({
      ...body,
      namaLengkap:
        typeof body?.namaLengkap === 'string'
          ? rapikanNamaLengkap(body.namaLengkap)
          : '',
    });

    if (!parsed.success) {
      const pesan = parsed.error.issues[0]?.message || 'Lengkapi nama, kelas, dan no. absen.';
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan } },
        { status: 400 }
      );
    }

    const { namaLengkap, kelas, noAbsen } = parsed.data;
    const supabaseAdmin = createServiceClient();

    const kelasObj = await cariAtauBuatKelas(supabaseAdmin, kelas);
    const absenTerpakai = await cekAbsenTerpakai(supabaseAdmin, kelasObj.id, noAbsen, user.id);

    if (absenTerpakai) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'ABSEN_TERPAKAI',
            pesan: `No. absen ${noAbsen} di kelas ${kelas} sudah terdaftar. Jika itu akunmu, silakan login atau hubungi guru.`,
          },
        },
        { status: 409 }
      );
    }

    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({
        nama: namaLengkap,
        kelas_id: kelasObj.id,
        no_absen: noAbsen,
        email: user.email ?? null,
        profil_lengkap: true,
      })
      .eq('id', user.id)
      .eq('peran', 'siswa');

    if (updateError) {
      const isUniqueAbsen = updateError.message?.includes('unique_siswa_kelas_absen');
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: isUniqueAbsen ? 'ABSEN_TERPAKAI' : 'SERVER_ERROR',
            pesan: isUniqueAbsen
              ? `No. absen ${noAbsen} di kelas ${kelas} sudah terdaftar. Jika itu akunmu, silakan login atau hubungi guru.`
              : 'Gagal menyimpan profil siswa. Coba lagi ya.',
          },
        },
        { status: isUniqueAbsen ? 409 : 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      data: {
        redirectUrl: '/beranda',
        pesan: 'Profil berhasil dilengkapi!',
      },
    });
  } catch (err) {
    console.error('Galat internal /api/profil/lengkapi:', err);
    return NextResponse.json(
      { ok: false, error: { kode: 'SERVER_ERROR', pesan: 'Terjadi kesalahan sistem.' } },
      { status: 500 }
    );
  }
}
