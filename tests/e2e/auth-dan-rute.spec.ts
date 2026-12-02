import { test, expect } from '@playwright/test';

test.describe('Spesifikasi Bagian 4: Otentikasi dan Otorisasi Multi-Peran', () => {
  test.beforeEach(async ({ page }) => {
    // Bersihkan sesi sebelum setiap skenario uji
    await page.goto('/masuk');
  });

  test('TC-01: Akses halaman terproteksi tanpa sesi dialihkan ke /masuk', async ({ page }) => {
    await page.goto('/beranda');
    await expect(page).toHaveURL(/\/masuk/);

    await page.goto('/guru');
    await expect(page).toHaveURL(/\/masuk/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/masuk/);
  });

  test('TC-02: Masuk dengan kata sandi keliru ditolak dengan pesan galat (S-01 akun salah)', async ({ page }) => {
    await page.goto('/masuk');
    await page.fill('input#username', 'siswa01');
    await page.fill('input#password', 'password_salah_123');
    await page.click('button[type="submit"]');

    // Pastikan pesan galat tampil dan peran tetap di halaman /masuk
    const alertBox = page.locator('#pesan-error-masuk');
    await expect(alertBox).toBeVisible({ timeout: 10000 });
    await expect(alertBox).toContainText('Nama pengguna atau kata sandi keliru.');
    await expect(page).toHaveURL(/\/masuk/);
  });

  test('TC-03: Siswa berhasil masuk dan diarahkan ke /beranda', async ({ page }) => {
    await page.goto('/masuk');
    await page.fill('input#username', 'siswa01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/beranda/, { timeout: 15000 });
  });

  test('TC-04: Guru berhasil masuk dan diarahkan ke /guru', async ({ page }) => {
    await page.goto('/masuk');
    await page.fill('input#username', 'guru01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/guru/, { timeout: 15000 });
  });

  test('TC-05: Peneliti/Validator berhasil masuk dan diarahkan ke /admin', async ({ page }) => {
    await page.goto('/masuk');
    await page.fill('input#username', 'peneliti01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
  });

  test('TC-06: Middleware memblokir siswa yang mencoba mengakses /guru atau /admin', async ({ page }) => {
    // Masuk sebagai siswa
    await page.goto('/masuk');
    await page.fill('input#username', 'siswa01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/beranda/, { timeout: 15000 });

    // Coba buka rute guru -> harus dialihkan kembali ke /beranda
    await page.goto('/guru');
    await expect(page).toHaveURL(/\/beranda/);

    // Coba buka rute admin -> harus dialihkan kembali ke /beranda
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/beranda/);
  });

  test('TC-07: Middleware memblokir guru yang mencoba mengakses /admin', async ({ page }) => {
    // Masuk sebagai guru
    await page.goto('/masuk');
    await page.fill('input#username', 'guru01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/guru/, { timeout: 15000 });

    // Coba buka rute admin -> harus dialihkan kembali ke /guru
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/guru/);
  });

  test('TC-08: Alur keluar (logout) menghapus sesi dan mereset status', async ({ page }) => {
    // Masuk sebagai siswa
    await page.goto('/masuk');
    await page.fill('input#username', 'siswa01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/beranda/, { timeout: 15000 });

    // Panggil logout API
    const response = await page.request.post('/api/auth/keluar');
    expect(response.ok()).toBeTruthy();

    // Setelah keluar, coba buka /beranda -> dialihkan ke /masuk
    await page.goto('/beranda');
    await expect(page).toHaveURL(/\/masuk/);
  });
});
