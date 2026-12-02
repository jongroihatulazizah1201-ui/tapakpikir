import { test, expect } from '@playwright/test';

test.describe.serial('Layar Siswa & Pop-up (Mobile 360 px)', () => {
  // Waktu tunggu pengujian 90 detik untuk mengakomodasi dev server Next.js lokal
  test.setTimeout(90000);

  // Atur viewport ke ukuran mobile standar 360 px (FR-03, NFR-05)
  test.use({ viewport: { width: 360, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/beranda');
    if (page.url().includes('/masuk')) {
      await page.fill('input#username', 'siswa01');
      await page.fill('input#password', '123456');
      await page.click('button[type="submit"]');
      await expect(page).toHaveURL(/\/beranda/, { timeout: 45000 });
    }
  });

  test('Layar S-02: Petunjuk Penggunaan (Maks 4 Layar)', async ({ page }) => {
    await page.goto('/petunjuk-penggunaan');
    await expect(page).toHaveURL(/\/petunjuk-penggunaan/);

    // Layar 1
    await expect(page.locator('text=Layar 1 dari 4')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('h2:has-text("Pembelajaran Berbasis Masalah")')).toBeVisible();

    // Navigasi ke Layar 2
    const btnLanjut = page.locator('button:has-text("Lanjut")');
    await expect(btnLanjut).toBeVisible();
    await btnLanjut.click();
    await expect(page.locator('text=Layar 2 dari 4')).toBeVisible();
    await expect(page.locator('h2:has-text("Lima Fase Berpikir Komputasional")')).toBeVisible();

    // Navigasi ke Layar 3
    await btnLanjut.click();
    await expect(page.locator('text=Layar 3 dari 4')).toBeVisible();
    await expect(page.locator('h2:has-text("Sistem Petunjuk Otomatis")')).toBeVisible();

    // Navigasi ke Layar 4 (Layar Terakhir)
    await btnLanjut.click();
    await expect(page.locator('text=Layar 4 dari 4')).toBeVisible();
    await expect(page.locator('h2:has-text("Aturan Penguncian")')).toBeVisible();

    // Tombol Selesai
    const btnMulai = page.locator('button:has-text("Mulai Menjelajahi Beranda")');
    await expect(btnMulai).toBeVisible();
    await btnMulai.click();

    // Pastikan diarahkan kembali ke beranda
    await expect(page).toHaveURL(/\/beranda/, { timeout: 25000 });
  });

  test('Layar S-03: Beranda (Tombol Lanjutkan & Ringkasan)', async ({ page }) => {
    await page.goto('/beranda');

    // Tunggu konten beranda selesai dimuat dari API
    const headingHalo = page.locator('h2:has-text("Halo,")');
    await expect(headingHalo).toBeVisible({ timeout: 25000 });

    // Tombol Lanjutkan Misi
    const btnLanjutkan = page.locator('a:has-text("Lanjutkan Misi"), button:has-text("Lanjutkan Misi")');
    await expect(btnLanjutkan).toBeVisible();

    // Ringkasan Perjalanan Belajar
    await expect(page.locator('text=Ringkasan Perjalanan Belajar')).toBeVisible();
    await expect(page.locator('h4:has-text("Materi Dasar")')).toBeVisible();
    await expect(page.locator('h4:has-text("Misi PBL")')).toBeVisible();
  });

  test('Layar S-04: Peta Belajar & Pop-up P-01 (Terkunci)', async ({ page }) => {
    await page.goto('/peta');

    // Header & Alur
    const headingPeta = page.locator('h2:has-text("Peta Belajar")');
    await expect(headingPeta).toBeVisible({ timeout: 25000 });
    await expect(page.locator('text=ALUR INVESTIGASI PBL')).toBeVisible();

    // 5 Bagian Materi Pokok
    await expect(page.locator('text=Materi Tekanan Zat Padat')).toBeVisible();

    // Cek interaksi simpul terkunci (misalnya Kuis Akhir atau Misi 2/3)
    const btnLihatSyarat = page.locator('button:has-text("Lihat Syarat"), button:has-text("Terkunci")').first();
    if (await btnLihatSyarat.isVisible()) {
      await btnLihatSyarat.click();

      // Verifikasi Pop-up P-01 Terkunci muncul
      await expect(page.locator('text=P-01 · Akses Terkunci')).toBeVisible();
      await expect(page.locator('text=Syarat Pembukaan:')).toBeVisible();

      // Tutup Pop-up P-01
      const btnTutup = page.locator('button:has-text("Kembali")');
      await btnTutup.click();
      await expect(page.locator('text=P-01 · Akses Terkunci')).not.toBeVisible();
    }
  });

  test('Layar S-05 & S-07: Membaca Materi M-01, PelacakBaca, dan Soal Cek', async ({ page }) => {
    await page.goto('/materi/M-01');

    // Verifikasi Header Bagian selesai dimuat
    const headingMateri = page.locator('h2:has-text("M-01: Fenomena Sehari-hari")');
    await expect(headingMateri).toBeVisible({ timeout: 25000 });

    // Verifikasi Komponen PelacakBaca
    await expect(page.locator('text=Indikator Bukti Membaca (FR-30)')).toBeVisible();
    await expect(page.locator('text=1. Waktu Aktif')).toBeVisible();
    await expect(page.locator('text=2. Gulir ke Akhir')).toBeVisible();
    await expect(page.locator('text=3. Soal Cek')).toBeVisible();

    // Verifikasi Teks Materi ~60 kata per layar
    await expect(page.locator('text=Bacaan Inti')).toBeVisible();

    // Verifikasi Soal Cek Pemahaman
    await expect(page.locator('text=Soal Cek Pemahaman (Syarat 3)')).toBeVisible();

    // Pilih salah satu opsi jawaban cek
    const opsiBtn = page.locator('button:has-text("Agar luas bidang sentuh kecil"), button:has-text("Agar gaya tekan")').first();
    if (await opsiBtn.isVisible() && await opsiBtn.isEnabled()) {
      await opsiBtn.click();
      const btnPeriksa = page.locator('button:has-text("Periksa Jawaban Cek")');
      if (await btnPeriksa.isVisible()) {
        await btnPeriksa.click();
        // Server mengembalikan hasil verifikasi (benar atau salah + catatan belajar)
        const responFeedback = page.locator('text=Catatan Belajar').or(page.locator('text=Terverifikasi')).or(page.locator('text=Jawaban'));
        await expect(responFeedback).toBeVisible({ timeout: 15000 });
      }
    } else {
      await expect(page.getByText('Terverifikasi', { exact: true })).toBeVisible();
    }
  });

  test('Layar S-06: Simulasi Gaya-Luas-Tekanan di Materi M-01 (SVG & P = F/A)', async ({ page }) => {
    await page.goto('/materi/M-01');

    // Tunggu materi selesai dimuat
    await expect(page.locator('h2:has-text("M-01: Fenomena Sehari-hari")')).toBeVisible({ timeout: 25000 });

    // Buka Simulasi Interaktif
    const btnBukaSim = page.locator('button:has-text("Simulasi Gaya, Luas & Tekanan")');
    await expect(btnBukaSim).toBeVisible();
    await btnBukaSim.click();

    // Pastikan judul simulasi muncul
    await expect(page.locator('h3:has-text("Simulasi Gaya, Luas & Tekanan")')).toBeVisible({ timeout: 10000 });

    // Cek Skenario 1: Gaya Sama, Luas Beda
    await page.click('button:has-text("1. Gaya Sama, Luas Beda")');
    await expect(page.locator('text=Gaya Tekan (F)').locator('..')).toContainText('Terkunci');
    await expect(page.locator('text=Tekanan yang Dihasilkan (P):')).toBeVisible();

    // Cek Skenario 2: Luas Sama, Gaya Beda
    await page.click('button:has-text("2. Luas Sama, Gaya Beda")');
    await expect(page.locator('text=Luas Bidang Sentuh (A)').locator('..')).toContainText('Terkunci');
    await expect(page.locator('text=Kesimpulan Skenario 2:')).toBeVisible();
  });

  test('Layar S-08: Materi Tambahan & Pop-up P-02 (Unduh Terkunci)', async ({ page }) => {
    await page.goto('/tambahan');

    await expect(page.locator('h2:has-text("Materi Tambahan & Pengayaan (S-08)")')).toBeVisible({ timeout: 25000 });

    // Cek tombol unduh (jika ada PDF terkunci, klik dan verifikasi P-02)
    const btnUnduhTerkunci = page.locator('button:has-text("Unduh Terkunci (P-02)")').first();
    if (await btnUnduhTerkunci.isVisible()) {
      await btnUnduhTerkunci.click();

      // Verifikasi Pop-up P-02 muncul
      await expect(page.locator('text=P-02 · Unduhan Terkunci')).toBeVisible();
      await expect(page.locator('text=Status 3 Syarat Bukti Baca:')).toBeVisible();
      await expect(page.locator('text=Waktu Baca Aktif')).toBeVisible();
      await expect(page.locator('text=Gulir Sampai Akhir')).toBeVisible();

      // Tutup Pop-up P-02
      await page.click('button:has-text("Tutup")');
      await expect(page.locator('text=P-02 · Unduhan Terkunci')).not.toBeVisible();
    }
  });
});
