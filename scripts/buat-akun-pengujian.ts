import { randomUUID } from 'node:crypto';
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

type AkunSpec = {
  username: string;
  nama: string;
  password: string;
  peran: 'siswa' | 'guru' | 'peneliti_validator';
  kelas_id: string | null;
  is_active: boolean;
  orientasi_selesai: boolean;
};

async function bersihkanDataUserDanRiwayat() {
  console.log('1. Membersihkan seluruh data user & riwayat lama (kurikulum tetap utuh)...');

  const tabelUrutan = [
    'kuis_jawaban',
    'kuis_percobaan',
    'kuis_tambahan_hasil',
    'kuis_tambahan_kunci',
    'kuis_tambahan_soal',
    'materi_tambahan_kelas',
    'materi_tambahan',
    'pemakaian_petunjuk',
    'respons_siswa',
    'aktivitas_progres',
    'progres_materi',
    'posisi_terakhir',
    'refleksi',
    'sesi_belajar',
    'guru_kelas',
    'profiles',
    'kelas',
  ];

  // Hapus catatan_belajar yang hanya terkait kuis tambahan (bukan kurikulum)
  const { error: cbErr } = await supabaseAdmin
    .from('catatan_belajar')
    .delete()
    .not('kuis_tambahan_soal_id', 'is', null);
  if (cbErr) throw cbErr;

  for (const tabel of tabelUrutan) {
    const { error } = await supabaseAdmin
      .from(tabel)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')
      .then((res) => res, () => null);

    if (error) {
      let fallbackCol = 'siswa_id';
      if (tabel === 'guru_kelas') fallbackCol = 'guru_id';
      else if (tabel === 'sesi_belajar') fallbackCol = 'kelas_id';
      else if (tabel === 'materi_tambahan_kelas') fallbackCol = 'materi_id';
      else if (tabel === 'kuis_tambahan_kunci') fallbackCol = 'soal_id';
      else if (tabel === 'kuis_jawaban') fallbackCol = 'percobaan_id';

      const { error: err2 } = await supabaseAdmin
        .from(tabel)
        .delete()
        .neq(fallbackCol, '00000000-0000-0000-0000-000000000000');
      if (err2) throw new Error(`Gagal membersihkan tabel ${tabel}: ${err2.message}`);
    }
  }

  // Hapus seluruh user dari auth.users via Supabase Admin API
  let totalDeleted = 0;
  while (true) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) throw error;
    if (!data.users.length) break;

    for (const u of data.users) {
      const { error: delErr } = await supabaseAdmin.auth.admin.deleteUser(u.id);
      if (delErr) throw delErr;
      totalDeleted++;
    }
  }
  console.log(`   -> ${totalDeleted} akun auth.users lama dihapus bersih.`);
}

async function main() {
  await bersihkanDataUserDanRiwayat();

  console.log('2. Membuat 1 kelas tunggal: Kelas IX-E (sesi belajar AKTIF)...');
  const { data: kelasE, error: errE } = await supabaseAdmin
    .from('kelas')
    .insert({ nama: 'IX-E', tahun_ajaran: '2026/2027' })
    .select('id')
    .single();
  if (errE) throw errE;

  const domainEmail = process.env.USERNAME_EMAIL_DOMAIN || 'tapakpikir.local';

  const daftarAkun: AkunSpec[] = [
    {
      username: 'peneliti.utama',
      nama: 'Peneliti Utama Tapak Pikir',
      password: 'TapakAdmin2026!',
      peran: 'peneliti_validator',
      kelas_id: null,
      is_active: true,
      orientasi_selesai: true,
    },
    {
      username: 'guru.ipa1',
      nama: 'Guru IPA Kelas IX-E',
      password: 'TapakGuru2026!',
      peran: 'guru',
      kelas_id: null,
      is_active: true,
      orientasi_selesai: true,
    },
    {
      username: 'validator.ahli',
      nama: 'Validator Ahli Media & Materi',
      password: 'TapakValid2026!',
      peran: 'siswa',
      kelas_id: kelasE.id,
      is_active: true,
      orientasi_selesai: false,
    },
    {
      username: 'siswa.baru',
      nama: 'Siswa Uji 01 - Baru',
      password: 'SiswaUji01!',
      peran: 'siswa',
      kelas_id: kelasE.id,
      is_active: true,
      orientasi_selesai: false,
    },
    {
      username: 'siswa.macet',
      nama: 'Siswa Uji 02 - Macet',
      password: 'SiswaUji02!',
      peran: 'siswa',
      kelas_id: kelasE.id,
      is_active: true,
      orientasi_selesai: true,
    },
    {
      username: 'siswa.dibantu',
      nama: 'Siswa Uji 03 - Dibantu',
      password: 'SiswaUji03!',
      peran: 'siswa',
      kelas_id: kelasE.id,
      is_active: true,
      orientasi_selesai: true,
    },
    {
      username: 'siswa.tuntas',
      nama: 'Siswa Uji 04 - Tuntas',
      password: 'SiswaUji04!',
      peran: 'siswa',
      kelas_id: kelasE.id,
      is_active: true,
      orientasi_selesai: true,
    },
    {
      username: 'siswa.nonaktif',
      nama: 'Siswa Uji 05 - Nonaktif',
      password: 'SiswaUji05!',
      peran: 'siswa',
      kelas_id: kelasE.id,
      is_active: false,
      orientasi_selesai: false,
    },
  ];

  console.log('3. Membuat 8 akun uji coba & audit baru untuk Kelas IX-E...');
  const userIds: Record<string, string> = {};

  for (const item of daftarAkun) {
    const email = `${item.username}@${domainEmail}`;
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: item.password,
      email_confirm: true,
      user_metadata: { nama: item.nama, username: item.username },
    });
    if (createErr) throw createErr;

    const uid = created.user.id;
    userIds[item.username] = uid;

    const { error: profileErr } = await supabaseAdmin.from('profiles').insert({
      id: uid,
      username: item.username,
      nama: item.nama,
      peran: item.peran,
      kelas_id: item.kelas_id,
      is_active: item.is_active,
      validation_mode: false,
      orientasi_selesai: item.orientasi_selesai,
    });
    if (profileErr) throw profileErr;
  }

  // Kaitkan guru.ipa1 ke Kelas IX-E dan aktifkan sesi_belajar
  const guruId = userIds['guru.ipa1'];
  await supabaseAdmin.from('guru_kelas').insert({
    guru_id: guruId,
    kelas_id: kelasE.id,
  });

  await supabaseAdmin.from('sesi_belajar').insert({
    kelas_id: kelasE.id,
    terbuka: true,
    diubah_oleh: guruId,
  });

  console.log('4. Mengambil referensi kurikulum untuk skenario progres siswa...');
  const { data: materiList } = await supabaseAdmin
    .from('materi_bagian')
    .select('id, kode, urutan')
    .order('urutan');
  const materiByKode = new Map((materiList ?? []).map((m) => [m.kode, m.id]));

  const { data: misiList } = await supabaseAdmin
    .from('misi')
    .select('id, nomor')
    .order('nomor');
  const misiByNomor = new Map((misiList ?? []).map((m) => [m.nomor, m.id]));

  const { data: faseList } = await supabaseAdmin
    .from('fase')
    .select('id, misi_id, nomor');
  const faseMap = new Map<string, string>();
  const misiNomorById = new Map((misiList ?? []).map((m) => [m.id, m.nomor]));
  for (const f of faseList ?? []) {
    const mNo = misiNomorById.get(f.misi_id);
    if (mNo != null) faseMap.set(`${mNo}-${f.nomor}`, f.id);
  }

  const { data: aktList } = await supabaseAdmin
    .from('aktivitas')
    .select('id, fase_id, urutan')
    .order('urutan');
  const aktByFase = new Map<string, string[]>();
  for (const a of aktList ?? []) {
    const arr = aktByFase.get(a.fase_id) ?? [];
    arr.push(a.id);
    aktByFase.set(a.fase_id, arr);
  }

  const getAktMisi = (misiNo: number, faseNo?: number): string[] => {
    const out: string[] = [];
    const faseNums = faseNo ? [faseNo] : [1, 2, 3, 4, 5];
    for (const fNo of faseNums) {
      const fId = faseMap.get(`${misiNo}-${fNo}`);
      if (fId) out.push(...(aktByFase.get(fId) ?? []));
    }
    return out;
  };

  const nowIso = new Date().toISOString();

  const seedMateriSelesai = async (siswaId: string, kodes: string[]) => {
    const rows = kodes
      .map((k) => materiByKode.get(k))
      .filter((id): id is string => Boolean(id))
      .map((bagian_id) => ({
        siswa_id: siswaId,
        bagian_id,
        waktu_aktif_detik: 45,
        heartbeat_terakhir: nowIso,
        gulir_selesai: true,
        cek_benar: true,
        dibaca_pada: nowIso,
      }));
    if (rows.length) {
      const { error } = await supabaseAdmin.from('progres_materi').insert(rows);
      if (error) throw error;
    }
  };

  const seedAktivitasSelesai = async (siswaId: string, aktIds: string[]) => {
    if (!aktIds.length) return;
    const progRows = aktIds.map((aktivitas_id) => ({
      siswa_id: siswaId,
      aktivitas_id,
      status: 'selesai' as const,
      jumlah_salah: 0,
      tingkat_tertinggi: 0,
      dibuka_pada: nowIso,
      selesai_pada: nowIso,
    }));
    const respRows = aktIds.map((aktivitas_id) => ({
      siswa_id: siswaId,
      aktivitas_id,
      percobaan_ke: 1,
      jawaban: { seed: true },
      benar: true,
      durasi_detik: 25,
      id_kiriman: randomUUID(),
    }));
    const { error: e2 } = await supabaseAdmin.from('respons_siswa').insert(respRows);
    if (e2) throw e2;
    const { error: e1 } = await supabaseAdmin.from('aktivitas_progres').insert(progRows);
    if (e1) throw e1;
  };

  // --- Skenario siswa.macet ---
  {
    const sid = userIds['siswa.macet'];
    await seedMateriSelesai(sid, ['M-01', 'M-02']);
    for (const fNo of [1, 2, 3, 4, 5]) {
      await seedAktivitasSelesai(sid, getAktMisi(1, fNo));
    }
    const m1Id = misiByNomor.get(1);
    if (m1Id) {
      const { error } = await supabaseAdmin.from('refleksi').insert({
        siswa_id: sid,
        misi_id: m1Id,
        skala_keyakinan: 4,
        langkah_sulit: 'Membandingkan luas permukaan alas yang berbeda.',
      });
      if (error) throw error;
    }
    await seedAktivitasSelesai(sid, getAktMisi(2, 1));
    const targetAkt = getAktMisi(2, 2)[0];
    if (targetAkt) {
      await supabaseAdmin.from('aktivitas_progres').insert({
        siswa_id: sid,
        aktivitas_id: targetAkt,
        status: 'berlangsung',
        jumlah_salah: 3,
        tingkat_tertinggi: 2,
        dibuka_pada: nowIso,
      });
      await supabaseAdmin.from('respons_siswa').insert([1, 2, 3].map((ke) => ({
        siswa_id: sid,
        aktivitas_id: targetAkt,
        percobaan_ke: ke,
        jawaban: { opsi: `salah-${ke}` },
        benar: false,
        durasi_detik: 18,
        id_kiriman: randomUUID(),
      })));
      await supabaseAdmin.from('pemakaian_petunjuk').insert([
        { siswa_id: sid, aktivitas_id: targetAkt, tingkat: 1, pemicu: 'otomatis', setelah_salah_ke: 1 },
        { siswa_id: sid, aktivitas_id: targetAkt, tingkat: 2, pemicu: 'otomatis', setelah_salah_ke: 2 },
      ]);
      await supabaseAdmin.from('posisi_terakhir').insert({
        siswa_id: sid,
        jenis: 'aktivitas',
        rujukan_id: targetAkt,
      });
    }
  }

  // --- Skenario siswa.dibantu ---
  {
    const sid = userIds['siswa.dibantu'];
    await seedMateriSelesai(sid, ['M-01', 'M-02', 'M-03', 'M-04']);
    for (const fNo of [1, 2, 3, 4, 5]) {
      await seedAktivitasSelesai(sid, getAktMisi(1, fNo));
    }
    const m1Id = misiByNomor.get(1);
    if (m1Id) {
      const { error } = await supabaseAdmin.from('refleksi').insert({
        siswa_id: sid,
        misi_id: m1Id,
        skala_keyakinan: 4,
        langkah_sulit: 'Menghubungkan gaya tekan dengan rumus P = F/A.',
      });
      if (error) throw error;
    }
    for (const fNo of [1, 2, 3]) {
      await seedAktivitasSelesai(sid, getAktMisi(2, fNo));
    }
    const targetAkt = getAktMisi(2, 4)[0];
    if (targetAkt) {
      const { error: rErr } = await supabaseAdmin.from('respons_siswa').insert([
        ...[1, 2, 3].map((ke) => ({
          siswa_id: sid,
          aktivitas_id: targetAkt,
          percobaan_ke: ke,
          jawaban: { opsi: `salah-${ke}` },
          benar: false,
          durasi_detik: 20,
          id_kiriman: randomUUID(),
        })),
        {
          siswa_id: sid,
          aktivitas_id: targetAkt,
          percobaan_ke: 4,
          jawaban: { dibantu_t3: true },
          benar: true,
          durasi_detik: 30,
          id_kiriman: randomUUID(),
        },
      ]);
      if (rErr) throw rErr;

      const { error: pErr } = await supabaseAdmin.from('pemakaian_petunjuk').insert([
        { siswa_id: sid, aktivitas_id: targetAkt, tingkat: 1, pemicu: 'diminta', setelah_salah_ke: 1 },
        { siswa_id: sid, aktivitas_id: targetAkt, tingkat: 2, pemicu: 'diminta', setelah_salah_ke: 2 },
        { siswa_id: sid, aktivitas_id: targetAkt, tingkat: 3, pemicu: 'diminta', setelah_salah_ke: 3 },
      ]);
      if (pErr) throw pErr;

      const { error: apErr } = await supabaseAdmin.from('aktivitas_progres').insert({
        siswa_id: sid,
        aktivitas_id: targetAkt,
        status: 'dibantu',
        jumlah_salah: 3,
        tingkat_tertinggi: 3,
        dibuka_pada: nowIso,
        selesai_pada: nowIso,
      });
      if (apErr) throw apErr;

      await supabaseAdmin.from('posisi_terakhir').insert({
        siswa_id: sid,
        jenis: 'aktivitas',
        rujukan_id: targetAkt,
      });
    }
  }

  // --- Skenario siswa.tuntas ---
  {
    const sid = userIds['siswa.tuntas'];
    await seedMateriSelesai(sid, ['M-01', 'M-02', 'M-03', 'M-04', 'M-05']);
    for (const mNo of [1, 2, 3]) {
      for (const fNo of [1, 2, 3, 4, 5]) {
        await seedAktivitasSelesai(sid, getAktMisi(mNo, fNo));
      }
      const mId = misiByNomor.get(mNo);
      if (mId) {
        const { error } = await supabaseAdmin.from('refleksi').insert({
          siswa_id: sid,
          misi_id: mId,
          skala_keyakinan: 5,
          langkah_sulit: `Evaluasi dan verifikasi hasil akhir Misi ${mNo}.`,
        });
        if (error) throw error;
      }
    }

    const { data: soalList } = await supabaseAdmin.from('kuis_soal').select('id').order('urutan');
    const jumlahSoal = soalList?.length ?? 0;
    const { data: percobaan, error: percErr } = await supabaseAdmin
      .from('kuis_percobaan')
      .insert({
        siswa_id: sid,
        percobaan_ke: 1,
        mulai_pada: nowIso,
        kirim_pada: nowIso,
        jumlah_soal: jumlahSoal,
        jumlah_benar: jumlahSoal,
        nilai: jumlahSoal > 0 ? 100 : 0,
        ringkasan_ct: {
          dekomposisi: 100,
          pengenalan_pola: 100,
          abstraksi: 100,
          desain_algoritma: 100,
          debugging: 100,
        },
        jumlah_keluar_layar: 1,
        durasi_keluar_detik: 12,
      })
      .select('id')
      .single();
    if (percErr) throw percErr;

    if (soalList?.length) {
      await supabaseAdmin.from('kuis_jawaban').insert(
        soalList.map((s) => ({
          percobaan_id: percobaan.id,
          soal_id: s.id,
          jawaban: { seed: true },
          benar: true,
        }))
      );
    }
  }

  console.log('5. Membuat sampel materi tambahan (1 terbit, 1 draf) oleh guru.ipa1 untuk Kelas IX-E...');
  const { data: matTerbit, error: mt1Err } = await supabaseAdmin
    .from('materi_tambahan')
    .insert({
      jenis: 'video',
      judul: 'Video Eksperimen: Tekanan Zat Padat pada Paku & Balon',
      keterangan: 'Materi pengayaan video YouTube untuk Kelas IX-E.',
      video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      status: 'terbit',
      dibuat_oleh: guruId,
    })
    .select('id')
    .single();
  if (mt1Err) throw mt1Err;

  const { data: matDraf, error: mt2Err } = await supabaseAdmin
    .from('materi_tambahan')
    .insert({
      jenis: 'video',
      judul: '[DRAF] Pembahasan Lanjutan Tekanan Zat Padat',
      keterangan: 'Belum diterbitkan — hanya terlihat di panel guru.',
      video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      status: 'draf',
      dibuat_oleh: guruId,
    })
    .select('id')
    .single();
  if (mt2Err) throw mt2Err;

  await supabaseAdmin.from('materi_tambahan_kelas').insert([
    { materi_id: matTerbit.id, kelas_id: kelasE.id },
    { materi_id: matDraf.id, kelas_id: kelasE.id },
  ]);

  console.log('\nSelesai! 1 kelas (Kelas IX-E), 8 akun uji coba QA, dan 2 materi tambahan berhasil disiapkan.');
}

main().catch((err) => {
  console.error('Terjadi kesalahan:', err);
  process.exit(1);
});
