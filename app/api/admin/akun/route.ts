import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { wajibPeran, responGalat } from '@/lib/api-auth';
import { createServiceClient } from '@/lib/supabase/service';
import {
  buatKataSandiAcak,
  buatUsernameOtomatis,
  usernameKeEmail,
  validasiUsername,
} from '@/lib/auth/username';

const SkemaBuatAkun = z.object({
  nama: z.string().trim().min(2).max(120),
  peran: z.enum(['siswa', 'guru', 'peneliti_validator']),
  kelas_id: z.string().uuid().optional().nullable(),
  username: z.string().trim().optional(),
  password: z.string().min(6).max(64).optional(),
});

export async function GET() {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const supabase = createServiceClient();
    const [{ data: akun, error }, { data: kelas }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, username, nama, peran, kelas_id, is_active, validation_mode, dibuat_pada, kelas:kelas_id(id, nama)')
        .order('dibuat_pada', { ascending: false }),
      supabase.from('kelas').select('id, nama, tahun_ajaran').order('nama', { ascending: true }),
    ]);

    if (error) {
      return responGalat(500, 'SERVER_ERROR', error.message || 'Gagal memuat daftar akun.');
    }

    const daftarAkun = (akun || []).map((a: any) => {
      const kelasObj = Array.isArray(a.kelas) ? a.kelas[0] : a.kelas;
      return {
        id: a.id,
        username: a.username,
        nama: a.nama,
        peran: a.peran,
        kelas_id: a.kelas_id,
        kelas_nama: kelasObj?.nama ?? null,
        is_active: a.is_active,
        validation_mode: a.validation_mode,
        dibuat_pada: a.dibuat_pada,
      };
    });

    return NextResponse.json({
      ok: true,
      data: {
        akun: daftarAkun,
        kelas: kelas || [],
      },
    });
  } catch (err: any) {
    console.error('Galat GET /api/admin/akun:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal memuat daftar akun.');
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await wajibPeran(['peneliti_validator']);
    if ('response' in auth) return auth.response;

    const body = await request.json();
    const parsed = SkemaBuatAkun.safeParse(body);
    if (!parsed.success) {
      return responGalat(400, 'VALIDASI', 'Data pembuatan akun tidak valid.');
    }

    const { nama, peran, kelas_id } = parsed.data;
    if (peran === 'siswa' && !kelas_id) {
      return responGalat(400, 'VALIDASI', 'Siswa wajib memiliki kelas (BR-01).');
    }

    const username = parsed.data.username
      ? parsed.data.username.toLowerCase()
      : buatUsernameOtomatis(nama);

    if (!validasiUsername(username)) {
      return responGalat(400, 'VALIDASI', 'Format username harus 3-32 karakter huruf kecil/angka/._-');
    }

    const password = parsed.data.password || buatKataSandiAcak(8);
    const email = usernameKeEmail(username);
    const supabase = createServiceClient();

    const { data: userCreated, error: errAuth } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { nama, username, peran },
    });

    if (errAuth || !userCreated.user) {
      return responGalat(400, 'GAGAL_BUAT_AKUN', errAuth?.message || 'Gagal membuat akun di Auth.');
    }

    const { error: errProfil } = await supabase.from('profiles').insert({
      id: userCreated.user.id,
      username,
      nama,
      peran,
      kelas_id: peran === 'siswa' ? kelas_id : kelas_id || null,
      is_active: true,
      validation_mode: false,
    });

    if (errProfil) {
      await supabase.auth.admin.deleteUser(userCreated.user.id);
      return responGalat(400, 'GAGAL_BUAT_PROFIL', errProfil.message || 'Gagal menyimpan profil akun.');
    }

    return NextResponse.json({
      ok: true,
      data: {
        id: userCreated.user.id,
        username,
        nama,
        peran,
        kelas_id: kelas_id || null,
        password_awal: password,
      },
    });
  } catch (err: any) {
    console.error('Galat POST /api/admin/akun:', err);
    return responGalat(500, 'SERVER_ERROR', err.message || 'Gagal membuat akun baru.');
  }
}
