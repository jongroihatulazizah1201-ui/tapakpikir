import { test, expect } from '@playwright/test';

test.describe('Spesifikasi Bagian 4 & 11: Endpoint Admin dan Mode Uji Validasi', () => {
  test('TC-A01: Siswa ditolak 403 saat memanggil /api/admin/mode-validasi', async ({ page }) => {
    // Masuk sebagai siswa
    await page.goto('/masuk');
    await page.fill('input#username', 'siswa01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/beranda/, { timeout: 15000 });

    // Coba panggil /api/admin/mode-validasi
    const res = await page.request.post('/api/admin/mode-validasi', {
      data: { aktif: true },
    });

    expect(res.status()).toBe(403);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error.kode).toBe('DILARANG');
  });

  test('TC-A02: Peneliti/Validator berhasil mengaktifkan dan menonaktifkan Mode Uji Validasi', async ({ page }) => {
    // Masuk sebagai peneliti
    await page.goto('/masuk');
    await page.fill('input#username', 'peneliti01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    // Aktifkan mode validasi
    const resAktif = await page.request.post('/api/admin/mode-validasi', {
      data: { aktif: true },
    });
    expect(resAktif.status()).toBe(200);
    const bodyAktif = await resAktif.json();
    expect(bodyAktif.ok).toBe(true);
    expect(bodyAktif.data.validation_mode).toBe(true);

    // Nonaktifkan kembali
    const resNonaktif = await page.request.post('/api/admin/mode-validasi', {
      data: { aktif: false },
    });
    expect(resNonaktif.status()).toBe(200);
    const bodyNonaktif = await resNonaktif.json();
    expect(bodyNonaktif.ok).toBe(true);
    expect(bodyNonaktif.data.validation_mode).toBe(false);
  });

  test('TC-A03: Pembuatan akun massal via JSON/API mengembalikan kredensial dan menolak > 50 baris', async ({ page }) => {
    // Masuk sebagai peneliti
    await page.goto('/masuk');
    await page.fill('input#username', 'peneliti01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    // Coba kirim data lebih dari 50 baris -> harus ditolak 400
    const banyakBaris = Array.from({ length: 51 }, (_, i) => ({
      nama: `Siswa Batch ${i + 1}`,
      kelas: 'IX-A',
    }));

    const resBatas = await page.request.post('/api/admin/akun/massal', {
      data: { baris: banyakBaris },
      headers: { Accept: 'application/json' },
    });
    expect(resBatas.status()).toBe(400);
    const bodyBatas = await resBatas.json();
    expect(bodyBatas.ok).toBe(false);
    expect(bodyBatas.error.pesan).toContain('Maksimal 50 baris per request');

    // Buat kelompok kecil 2 akun via API
    const ts = Date.now().toString().slice(-4);
    const resValid = await page.request.post('/api/admin/akun/massal', {
      data: {
        baris: [
          { nama: `Uji Massal ${ts}A`, kelas: 'IX-A' },
          { nama: `Uji Massal ${ts}B`, kelas: 'IX-A' },
        ],
      },
      headers: { Accept: 'application/json' },
    });

    expect(resValid.status()).toBe(200);
    const bodyValid = await resValid.json();
    expect(bodyValid.ok).toBe(true);
    expect(bodyValid.data.total).toBe(2);
    expect(bodyValid.data.berhasil).toBe(2);
    expect(bodyValid.data.kredensial[0].password).toHaveLength(8);
  });
});
