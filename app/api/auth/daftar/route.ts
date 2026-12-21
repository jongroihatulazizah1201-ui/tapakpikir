import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/service';
import {
  DAFTAR_KELAS_SMP,
  buatUsernameUnik,
  cariAtauBuatKelas,
  cekAbsenTerpakai,
  rapikanNamaLengkap,
} from '@/lib/auth/kelas-absen';

const SkemaDaftar = z.object({
  namaLengkap: z.string().min(3, 'Nama lengkap minimal 3 karakter.').max(100),
  kelas: z.enum(DAFTAR_KELAS_SMP),
  noAbsen: z.coerce
    .number()
    .int('No. absen harus bilangan bulat.')
    .min(1, 'No. absen minimal 1.')
    .max(45, 'No. absen maksimal 45.'),
  email: z.string().trim().toLowerCase().email('Format email tidak valid.'),
  password: z.string().min(6, 'Kata sandi minimal 6 karakter.').max(72),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const parsed = SkemaDaftar.safeParse({
      ...body,
      namaLengkap:
        typeof body?.namaLengkap === 'string'
          ? rapikanNamaLengkap(body.namaLengkap)
          : '',
    });

    if (!parsed.success) {
      const pesan = parsed.error.issues[0]?.message || 'Data pendaftaran belum lengkap.';
      return NextResponse.json(
        { ok: false, error: { kode: 'VALIDASI', pesan } },
        { status: 400 }
      );
    }

    const { namaLengkap, kelas, noAbsen, email, password } = parsed.data;
    const supabaseAdmin = createServiceClient();

    // 1. Pastikan kelas tersedia & cek keunikan (kelas, no_absen)
    const kelasObj = await cariAtauBuatKelas(supabaseAdmin, kelas);
    const absenTerpakai = await cekAbsenTerpakai(supabaseAdmin, kelasObj.id, noAbsen);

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

    // 2. Cek apakah email sudah pernah dipakai di profiles
    const { data: emailAda } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (emailAda) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'EMAIL_TERDAFTAR',
            pesan:
              'Email ini sudah terdaftar. Silakan masuk di tab Masuk atau klik Lupa kata sandi?',
          },
        },
        { status: 409 }
      );
    }

    // 3. Daftarkan akun ke Supabase Auth
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: namaLengkap,
        },
      },
    });

    if (authError) {
      const msg = (authError.message || '').toLowerCase();
      if (msg.includes('already registered') || msg.includes('already exists')) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'EMAIL_TERDAFTAR',
              pesan:
                'Email ini sudah terdaftar. Silakan masuk di tab Masuk atau klik Lupa kata sandi?',
            },
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'AUTH_ERROR',
            pesan: 'Pendaftaran belum berhasil. Periksa kembali email dan kata sandimu.',
          },
        },
        { status: 400 }
      );
    }

    if (!authData.user || (authData.user.identities && authData.user.identities.length === 0)) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'EMAIL_TERDAFTAR',
            pesan:
              'Email ini sudah terdaftar. Silakan masuk di tab Masuk atau klik Lupa kata sandi?',
          },
        },
        { status: 409 }
      );
    }

    // 4. Kunci peran sebagai 'siswa' dan simpan profil lengkap di sisi server
    const emailPrefix = email.split('@')[0] || 'siswa';
    const username = await buatUsernameUnik(supabaseAdmin, emailPrefix, authData.user.id);

    const { error: profilError } = await supabaseAdmin.from('profiles').upsert({
      id: authData.user.id,
      username,
      nama: namaLengkap,
      kelas_id: kelasObj.id,
      no_absen: noAbsen,
      email,
      peran: 'siswa',
      profil_lengkap: true,
      is_active: true,
      validation_mode: false,
    });

    if (profilError) {
      console.error('Gagal menyimpan profil pendaftaran siswa:', profilError);
      const isUniqueAbsen = profilError.message?.includes('unique_siswa_kelas_absen');
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: isUniqueAbsen ? 'ABSEN_TERPAKAI' : 'SERVER_ERROR',
            pesan: isUniqueAbsen
              ? `No. absen ${noAbsen} di kelas ${kelas} sudah terdaftar. Jika itu akunmu, silakan login atau hubungi guru.`
              : 'Akun dibuat, namun gagal menyimpan biodata siswa. Hubungi guru.',
          },
        },
        { status: isUniqueAbsen ? 409 : 500 }
      );
    }

    const perluKonfirmasiEmail = !authData.session;

    return NextResponse.json({
      ok: true,
      data: {
        perluKonfirmasiEmail,
        redirectUrl: perluKonfirmasiEmail ? '/masuk' : '/beranda',
        pesan: perluKonfirmasiEmail
          ? 'Pendaftaran berhasil! Silakan cek kotak masuk atau folder Spam Gmail kamu untuk konfirmasi email sebelum masuk.'
          : 'Pendaftaran berhasil! Mengarahkan ke beranda belajar...',
      },
    });
  } catch (err) {
    console.error('Galat internal /api/auth/daftar:', err);
    return NextResponse.json(
      {
        ok: false,
        error: {
          kode: 'SERVER_ERROR',
          pesan: 'Terjadi kesalahan sistem saat mendaftar. Coba lagi sebentar ya.',
        },
      },
      { status: 500 }
    );
  }
}
