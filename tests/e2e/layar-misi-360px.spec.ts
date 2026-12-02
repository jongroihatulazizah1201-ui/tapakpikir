import { test, expect } from '@playwright/test';

test.describe.serial('Layar Misi PBL Siswa S-09 s.d. S-18 (Mobile 360 px)', () => {
  // Waktu tunggu pengujian 120 detik untuk mengakomodasi dev server Next.js lokal
  test.setTimeout(120000);

  // Atur viewport ke ukuran mobile standar 360 px (FR-03, NFR-05)
  test.use({ viewport: { width: 360, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/beranda');
    if (page.url().includes('/masuk')) {
      await page.fill('input#username', 'siswa01');
      await page.fill('input#password', '123456');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/beranda/, { timeout: 60000 });
    }
  });

  test('Layar S-09: Pengantar Misi 1 & Daftar 5 Fase PBL', async ({ page }) => {
    await page.goto('/misi/1');
    await expect(page).toHaveURL(/\/misi\/1/);

    // 1. Verifikasi Header & Tag Misi
    await expect(page.locator('text=Misi PBL 1 dari 3')).toBeVisible({ timeout: 35000 });
    await expect(page.locator('h1:has-text("Penyelamatan Sepatu di Tanah Berlumpur")')).toBeVisible({ timeout: 20000 });

    // 2. Verifikasi Kartu Konteks Masalah (S-09)
    await expect(page.locator('text=Konteks Tantangan Masalah (S-09)')).toBeVisible();
    await expect(page.locator('text=Seorang siswa terjebak di tanah becek berlumpur')).toBeVisible();

    // 3. Verifikasi Daftar 5 Fase PBL dengan Status & Badge CT
    await expect(page.locator('text=Alur 5 Fase Investigasi')).toBeVisible();
    await expect(page.getByText('FASE 1', { exact: true })).toBeVisible();
    await expect(page.getByText('Dekomposisi', { exact: true })).toBeVisible();
    await expect(page.getByText('FASE 2', { exact: true })).toBeVisible();
    await expect(page.getByText('FASE 3', { exact: true })).toBeVisible();
    await expect(page.getByText('FASE 4', { exact: true })).toBeVisible();
    await expect(page.getByText('FASE 5', { exact: true })).toBeVisible();
    await expect(page.getByText('Debugging', { exact: true })).toBeVisible();

    // 4. Verifikasi Tombol Aksi Utama (Mulai Investigasi atau Lanjutkan)
    const btnAksi = page.locator('a:has-text("Mulai Investigasi"), a:has-text("Lanjutkan Fase"), a:has-text("Tulis Refleksi")').first();
    await expect(btnAksi).toBeVisible();
  });

  test('Layar S-10 & S-15: Fase 1 (Dekomposisi), Interaksi Kartu, dan Bottom Sheet Petunjuk', async ({ page }) => {
    await page.goto('/misi/1/fase/1');

    // Tunggu konten termuat
    await expect(page.locator('text=Fase 1 dari 5')).toBeVisible({ timeout: 25000 });
    await expect(page.locator('h1:has-text("Orientasi Masalah")')).toBeVisible();
    await expect(page.locator('text=CT: Dekomposisi')).toBeVisible();

    // Verifikasi Tombol Petunjuk (S-15)
    const btnPetunjuk = page.locator('button:has-text("Petunjuk")');
    await expect(btnPetunjuk).toBeVisible();

    // Buka Bottom Sheet Petunjuk S-15
    await btnPetunjuk.click();
    await expect(page.locator('text=Panel Petunjuk Bertingkat (S-15)')).toBeVisible();
    await expect(page.locator('text=T1 · Pengarah Umum')).toBeVisible();
    await expect(page.getByRole('button', { name: /T2/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /T3/ })).toBeVisible();

    // Tutup Panel Petunjuk
    const btnTutupPetunjuk = page.locator('button[aria-label="Tutup panel petunjuk"]');
    await btnTutupPetunjuk.click();
    await expect(page.locator('text=Panel Petunjuk Bertingkat (S-15)')).not.toBeVisible();

    // Verifikasi Interaksi Pilihan Kartu
    const opsiKartu = page.locator('button[role="radio"]').first();
    if (await opsiKartu.isVisible() && await opsiKartu.isEnabled()) {
      await opsiKartu.click();
      const btnPeriksa = page.locator('button:has-text("Periksa Jawaban")');
      await expect(btnPeriksa).toBeEnabled();
    }
  });

  test('Layar S-11: Fase 2 (Pengorganisasian Informasi / Sortir Kolom)', async ({ page }) => {
    await page.goto('/misi/1/fase/2');

    const headingTerkunci = page.locator('text=Fase 2 Belum Terbuka');
    const headingTerbuka = page.locator('text=Fase 2 dari 5');
    await expect(headingTerkunci.or(headingTerbuka)).toBeVisible({ timeout: 25000 });

    if (await headingTerkunci.isVisible()) {
      await expect(page.locator('text=Akses Terkunci · 403')).toBeVisible();
      await expect(page.locator('text=Syarat Pembukaan:')).toBeVisible();
      await expect(page.locator('text=Selesaikan Fase 1 terlebih dahulu.')).toBeVisible();
    } else {
      await expect(page.locator('h1:has-text("Pengorganisasian Informasi")')).toBeVisible();
      await expect(page.getByText('Diketahui', { exact: true })).toBeVisible();
      await expect(page.getByText('Ditanya', { exact: true })).toBeVisible();
      await expect(page.getByText('Tidak Relevan', { exact: true })).toBeVisible();
    }
  });

  test('Layar S-12: Fase 3 (Penyelidikan Lapangan & Simulasi Pilihan)', async ({ page }) => {
    await page.goto('/misi/1/fase/3');

    const headingTerkunci = page.locator('text=Fase 3 Belum Terbuka');
    const headingTerbuka = page.locator('text=Fase 3 dari 5');
    await expect(headingTerkunci.or(headingTerbuka)).toBeVisible({ timeout: 25000 });

    if (await headingTerkunci.isVisible()) {
      await expect(page.locator('text=Akses Terkunci · 403')).toBeVisible();
      await expect(page.locator('text=Syarat Pembukaan:')).toBeVisible();
    } else {
      await expect(page.locator('h1:has-text("Penyelidikan Lapangan")')).toBeVisible();
      await expect(page.locator('text=Simulasi Gaya, Luas & Tekanan')).toBeVisible();
    }
  });

  test('Layar S-13: Fase 4 (Solusi: Susun Urutan Algoritma & Isian Angka)', async ({ page }) => {
    await page.goto('/misi/1/fase/4');

    const headingTerkunci = page.locator('text=Fase 4 Belum Terbuka');
    const headingTerbuka = page.locator('text=Fase 4 dari 5');
    await expect(headingTerkunci.or(headingTerbuka)).toBeVisible({ timeout: 25000 });

    if (await headingTerkunci.isVisible()) {
      await expect(page.locator('text=Akses Terkunci · 403')).toBeVisible();
      await expect(page.locator('text=Syarat Pembukaan:')).toBeVisible();
    } else {
      await expect(page.locator('h1:has-text("Pengembangan Solusi")')).toBeVisible();
      await expect(page.locator('text=Urutan Langkah')).toBeVisible();
    }
  });

  test('Layar S-14: Fase 5 (Evaluasi Solusi: Debugging Langkah Keliru)', async ({ page }) => {
    await page.goto('/misi/1/fase/5');

    const headingTerkunci = page.locator('text=Fase 5 Belum Terbuka');
    const headingTerbuka = page.locator('text=Fase 5 dari 5');
    await expect(headingTerkunci.or(headingTerbuka)).toBeVisible({ timeout: 25000 });

    if (await headingTerkunci.isVisible()) {
      await expect(page.locator('text=Akses Terkunci · 403')).toBeVisible();
      await expect(page.locator('text=Syarat Pembukaan:')).toBeVisible();
    } else {
      await expect(page.locator('h1:has-text("Evaluasi & Debugging")')).toBeVisible();
      await expect(page.locator('text=Daftar Langkah Solusi:')).toBeVisible();
    }
  });

  test('Pengamanan Akses Langsung Misi 2 (403 TERKUNCI Guard)', async ({ page }) => {
    // Siswa mencoba langsung membuka /misi/2 saat Misi 1 belum tuntas
    await page.goto('/misi/2');

    // Harus menampilkan HalamanTerkunci dengan kode 403
    await expect(page.locator('text=Akses Terkunci · 403')).toBeVisible({ timeout: 25000 });
    await expect(page.getByRole('heading', { name: 'Misi 2 Belum Terbuka' })).toBeVisible();
    await expect(page.locator('text=Syarat Pembukaan:')).toBeVisible();

    // Verifikasi tombol kembali ke peta belajar (target sentuh min 44 px)
    const btnKembali = page.locator('a:has-text("Kembali ke Peta Belajar")');
    await expect(btnKembali).toBeVisible();
    const box = await btnKembali.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
});
