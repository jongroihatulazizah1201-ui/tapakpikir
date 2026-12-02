import { test, expect } from '@playwright/test';

function setMockSessionCookie(
  context: any,
  peran: 'siswa' | 'guru' | 'peneliti_validator',
  validationMode = false
) {
  const payload = {
    user: { id: `mock-${peran}-id`, email: `${peran}@tapakpikir.local` },
    profil: {
      id: `mock-${peran}-id`,
      username: peran,
      nama: peran === 'guru' ? 'Ibu Guru IPA' : peran === 'peneliti_validator' ? 'Peneliti Skripsi' : 'Ahmad Siswa',
      peran,
      kelas_id: peran === 'siswa' ? 'mock-kelas-id' : null,
      is_active: true,
      validation_mode: validationMode,
    },
    bypassKunci: peran === 'peneliti_validator' && validationMode,
  };

  return context.addCookies([
    {
      name: 'tp_e2e_session',
      value: encodeURIComponent(JSON.stringify(payload)),
      domain: 'localhost',
      path: '/',
    },
  ]);
}

test.describe('Panel Guru (G-01 s.d. G-09) & Peneliti/Validator (A-01 s.d. A-05)', () => {
  test('Banner Mode Uji Validasi tampil permanen di layar saat validation_mode aktif', async ({
    page,
    context,
  }) => {
    await setMockSessionCookie(context, 'peneliti_validator', true);
    await page.goto('/beranda');
    await expect(page.getByTestId('banner-mode-validasi')).toBeVisible();
    await expect(page.getByTestId('banner-mode-validasi')).toContainText('MODE UJI VALIDASI AKTIF');
  });

  test('Banner Mode Uji Validasi tidak tampil saat validation_mode mati', async ({
    page,
    context,
  }) => {
    await setMockSessionCookie(context, 'peneliti_validator', false);
    await page.goto('/beranda');
    await expect(page.getByTestId('banner-mode-validasi')).toHaveCount(0);
  });

  test('Siswa ditolak mengakses /api/guru/siswa dan /api/admin/ekspor.xlsx (403)', async ({
    context,
  }) => {
    await setMockSessionCookie(context, 'siswa', false);
    const resGuru = await context.request.get('/api/guru/siswa');
    expect(resGuru.status()).toBe(403);

    const resAdmin = await context.request.get('/api/admin/ekspor.xlsx');
    expect(resAdmin.status()).toBe(403);
  });

  test('Guru ditolak mengakses /api/admin/ekspor.xlsx dan /api/admin/akun (403)', async ({
    context,
  }) => {
    await setMockSessionCookie(context, 'guru', false);
    const resEkspor = await context.request.get('/api/admin/ekspor.xlsx');
    expect(resEkspor.status()).toBe(403);

    const resAkun = await context.request.get('/api/admin/akun');
    expect(resAkun.status()).toBe(403);
  });

  test('Validasi unggah PDF (>10MB atau bukan PDF) dan tautan video tidak valid ditolak 400', async ({
    context,
  }) => {
    await setMockSessionCookie(context, 'peneliti_validator', false);

    const resPdfBesar = await context.request.post('/api/guru/tambahan/pdf/mulai', {
      data: {
        nama_file: 'modul.pdf',
        ukuran_byte: 11 * 1024 * 1024,
        content_type: 'application/pdf',
        kelas_ids: ['11111111-1111-4111-8111-111111111111'],
      },
    });
    expect(resPdfBesar.status()).toBe(400);

    const resBukanPdf = await context.request.post('/api/guru/tambahan/pdf/mulai', {
      data: {
        nama_file: 'gambar.png',
        ukuran_byte: 1024,
        content_type: 'image/png',
        kelas_ids: ['11111111-1111-4111-8111-111111111111'],
      },
    });
    expect(resBukanPdf.status()).toBe(400);

    const resVideoSalah = await context.request.post('/api/guru/tambahan/video', {
      data: {
        judul: 'Video Tes',
        video_url: 'https://bukan-video.example.com/page',
        kelas_ids: ['11111111-1111-4111-8111-111111111111'],
      },
    });
    expect(resVideoSalah.status()).toBe(400);
  });
});
