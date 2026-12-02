import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Kredensial Supabase belum lengkap di environment!');
  process.exit(1);
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log('Menyiapkan kelas dan akun-akun uji coba...');

  // 1. Pastikan Kelas 'IX-A' ada
  let { data: kelasA } = await supabaseAdmin
    .from('kelas')
    .select('id')
    .eq('nama', 'IX-A')
    .maybeSingle();

  if (!kelasA) {
    const { data: baru, error: errKelas } = await supabaseAdmin
      .from('kelas')
      .insert({ nama: 'IX-A', tahun_ajaran: '2026/2027' })
      .select('id')
      .single();
    if (errKelas) throw errKelas;
    kelasA = baru;
    console.log('Kelas IX-A dibuat.');
  }

  // Buka sesi belajar default untuk IX-A agar siswa bisa belajar
  await supabaseAdmin.from('sesi_belajar').upsert({
    kelas_id: kelasA.id,
    terbuka: true,
  });

  const domainEmail = process.env.USERNAME_EMAIL_DOMAIN || 'tapakpikir.local';
  const passwordStandar = '123456'; // Password mudah untuk pengujian

  const daftarAkun = [
    {
      username: 'siswa01',
      nama: 'Ahmad Siswa',
      password: passwordStandar,
      peran: 'siswa' as const,
      kelas_id: kelasA.id,
    },
    {
      username: 'siswa02',
      nama: 'Budi Santoso',
      password: passwordStandar,
      peran: 'siswa' as const,
      kelas_id: kelasA.id,
    },
    {
      username: 'siswa03',
      nama: 'Citra Lestari',
      password: passwordStandar,
      peran: 'siswa' as const,
      kelas_id: kelasA.id,
    },
    {
      username: 'guru01',
      nama: 'Ibu Siti Guru IPA',
      password: passwordStandar,
      peran: 'guru' as const,
      kelas_id: null,
    },
    {
      username: 'peneliti01',
      nama: 'Roihatul Azizah (Peneliti)',
      password: passwordStandar,
      peran: 'peneliti_validator' as const,
      kelas_id: null,
    },
  ];

  for (const item of daftarAkun) {
    const email = `${item.username}@${domainEmail}`;

    const { data: usersData, error: listErr } = await supabaseAdmin.auth.admin.listUsers();
    if (listErr) throw listErr;

    let authUser = usersData.users.find((u) => u.email === email);

    if (!authUser) {
      const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: item.password,
        email_confirm: true,
        user_metadata: { nama: item.nama, username: item.username },
      });
      if (createErr) throw createErr;
      authUser = created.user;
      console.log(`Akun Auth [${item.username}] baru berhasil dibuat.`);
    } else {
      // Perbarui password ke passwordStandar agar mudah
      await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        password: item.password,
      });
      console.log(`Akun Auth [${item.username}] sudah ada, password disetel ke '${item.password}'.`);
    }

    // Upsert ke profiles
    const { error: profileErr } = await supabaseAdmin.from('profiles').upsert({
      id: authUser.id,
      username: item.username,
      nama: item.nama,
      peran: item.peran,
      kelas_id: item.kelas_id,
      is_active: true,
      validation_mode: false,
    });

    if (profileErr) throw profileErr;

    // Jika guru, kaitkan ke guru_kelas
    if (item.peran === 'guru') {
      await supabaseAdmin.from('guru_kelas').upsert({
        guru_id: authUser.id,
        kelas_id: kelasA.id,
      });
    }
  }

  console.log('\nSemua akun uji coba berhasil disiapkan!');
}

main().catch((err) => {
  console.error('Terjadi kesalahan:', err);
  process.exit(1);
});
