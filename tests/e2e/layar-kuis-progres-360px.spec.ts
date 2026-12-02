import { test, expect } from '@playwright/test';

test.describe.serial('Layar Kuis, Progres CT & Materi Tambahan (Mobile 360 px)', () => {
  test.setTimeout(90000);
  test.use({ viewport: { width: 360, height: 800 } });

  test.beforeEach(async ({ page }) => {
    // 1. Sesi login otomatis
    await page.goto('/masuk');
    await page.fill('input#username', 'siswa01');
    await page.fill('input#password', '123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/beranda/, { timeout: 45000 });
  });

  test('Layar S-19: Progres Belajar & 5 Komponen CT', async ({ page }) => {
    // Mock API /api/progres
    await page.route('**/api/progres', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            ringkasan_ct: [
              { komponen: 'dekomposisi', tuntas: 3, total: 3, persentase: 100 },
              { komponen: 'abstraksi', tuntas: 2, total: 3, persentase: 67 },
              { komponen: 'pengenalan_pola', tuntas: 3, total: 3, persentase: 100 },
              { komponen: 'desain_algoritma', tuntas: 2, total: 3, persentase: 67 },
              { komponen: 'debugging', tuntas: 1, total: 3, persentase: 33 },
            ],
            aktivitas_dibantu: [
              {
                id: 'akt-bantu-1',
                urutan: 5,
                jenis: 'tandai_langkah',
                komponen_ct: 'debugging',
                misi_nomor: 1,
                misi_judul: 'Penyelamatan Sepatu di Tanah Berlumpur',
                fase_nomor: 5,
                jumlah_salah: 3,
                tingkat_tertinggi: 3,
              },
            ],
            refleksi_misi: [
              {
                misi_id: 'm-1',
                misi_nomor: 1,
                misi_judul: 'Penyelamatan Sepatu di Tanah Berlumpur',
                rating_keyakinan: 4,
                catatan_refleksi: 'Saya memahami bahwa memperbesar luas alas mengurangi tekanan.',
                diisi_pada: new Date().toISOString(),
              },
            ],
            kuis_terakhir: {
              ada: true,
              percobaan_id: 'percobaan-1',
              resmi: true,
              nilai: 80,
              nilai_resmi: 80,
              nilai_latihan_terbaik: 80,
              total_percobaan: 1,
              komponen_terlemah: 'debugging',
            },
            ringkasan_umum: {
              materi_selesai: 5,
              total_materi: 5,
              misi_selesai: 3,
              total_misi: 3,
              persentase_total: 100,
            },
          },
        }),
      });
    });

    await page.goto('/progres');
    await expect(page).toHaveURL(/\/progres/);

    // Header S-19
    await expect(page.locator('text=S-19 · Evaluasi & Progres')).toBeVisible({ timeout: 25000 });
    await expect(page.locator('h2:has-text("Capaian Computational Thinking")')).toBeVisible();

    // 5 Komponen CT harus tertera
    await expect(page.locator('h4:has-text("Dekomposisi")')).toBeVisible();
    await expect(page.locator('h4:has-text("Abstraksi")')).toBeVisible();
    await expect(page.locator('h4:has-text("Pengenalan Pola")')).toBeVisible();
    await expect(page.locator('h4:has-text("Desain Algoritma")')).toBeVisible();
    await expect(page.locator('h4:has-text("Debugging & Evaluasi")')).toBeVisible();

    // Bagian yang Membutuhkan Bantuan
    await expect(page.locator('h3:has-text("Bagian yang Membutuhkan Bantuan")')).toBeVisible();
    await expect(page.locator('text=Misi 1 · Fase 5')).toBeVisible();

    // Ringkasan Refleksi Misi (S-18)
    await expect(page.locator('h3:has-text("Ringkasan Refleksi Misi (S-18)")')).toBeVisible();
    await expect(page.locator('text=Misi 1: Penyelamatan Sepatu di Tanah Berlumpur')).toBeVisible();

    // Hasil Evaluasi Kuis Akhir
    await expect(page.locator('h3:has-text("Hasil Evaluasi Kuis Akhir")')).toBeVisible();
    await expect(page.locator('text=Nilai Resmi (P-1)')).toBeVisible();
  });

  test('Layar S-08: Materi Tambahan & Pengayaan (Unduhan Aman)', async ({ page }) => {
    await page.route('**/api/tambahan', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            items: [
              {
                id: 'pdf-1',
                jenis: 'pdf',
                judul: 'Modul Pengayaan: Penerapan Tekanan Zat Padat',
                keterangan: 'Membahas perancangan pondasi tiang pancang.',
                terkunci: false,
                ukuran_byte: 2500000,
              },
              {
                id: 'video-1',
                jenis: 'video',
                judul: 'Video Eksperimen: Paku Runcing vs Tumpul',
                keterangan: 'Video demonstrasi laboratorium IPA SMPN 24 Semarang.',
                terkunci: false,
                video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
              },
            ],
          },
        }),
      });
    });

    await page.goto('/tambahan');
    await expect(page).toHaveURL(/\/tambahan/);

    // Header S-08
    await expect(page.locator('h2:has-text("Materi Tambahan & Pengayaan (S-08)")')).toBeVisible({ timeout: 25000 });

    // Item materi tambahan
    await expect(page.locator('text=Modul Pengayaan: Penerapan Tekanan Zat Padat')).toBeVisible();
    await expect(page.locator('button:has-text("Unduh PDF")')).toBeVisible();
    await expect(page.locator('a:has-text("Tonton Video")')).toBeVisible();
  });

  test('Layar S-20 & S-21 & S-22: Alur Lengkap Kuis Akhir', async ({ page }) => {
    // Mock GET /api/kuis (S-20 Pengantar)
    await page.route('**/api/kuis', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            ok: true,
            data: {
              terbuka: true,
              sesi_terbuka: true,
              syarat_belum_terpenuhi: null,
              percobaan_aktif: null,
              riwayat: [],
              nilai_resmi: null,
              nilai_latihan_terbaik: null,
              percobaan_terakhir: null,
            },
          }),
        });
      } else {
        await route.continue();
      }
    });

    // Mock POST /api/kuis/mulai (S-21 Pengerjaan)
    await page.route('**/api/kuis/mulai', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            percobaan_id: 'percobaan-mock-1',
            percobaan_ke: 1,
            resmi: true,
            draf: {},
            soal: [
              {
                id: 'soal-1',
                urutan: 1,
                jenis: 'pilih_tunggal',
                komponen_ct: 'dekomposisi',
                konten: {
                  instruksi: 'Pilihlah satu jawaban yang tepat.',
                  pertanyaan: 'Faktor apa yang paling memengaruhi amblasnya sepatu pada tanah berlumpur?',
                  opsi: [
                    { id: 'opt_a', teks: 'Luas bidang kontak alas sepatu dan gaya berat tubuh' },
                    { id: 'opt_b', teks: 'Warna pakaian pendaki' },
                  ],
                },
              },
              {
                id: 'soal-2',
                urutan: 2,
                jenis: 'pilih_tunggal',
                komponen_ct: 'pengenalan_pola',
                konten: {
                  instruksi: 'Pilihlah satu jawaban yang tepat.',
                  pertanyaan: 'Hubungan antara luas bidang dan tekanan pada gaya konstan adalah:',
                  opsi: [
                    { id: 'opt_1', teks: 'Berbanding terbalik' },
                    { id: 'opt_2', teks: 'Berbanding lurus' },
                  ],
                },
              },
            ],
          },
        }),
      });
    });

    // Mock PUT /api/kuis/*/draf
    await page.route('**/api/kuis/*/draf', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, data: { disimpan: true } }),
      });
    });

    // Mock POST /api/kuis/*/kirim (S-21 Kirim & S-22 Hasil)
    await page.route('**/api/kuis/*/kirim', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            percobaan_id: 'percobaan-mock-1',
            percobaan_ke: 1,
            resmi: true,
            nilai: 80,
            jumlah_benar: 4,
            jumlah_soal: 5,
            ringkasan_ct: [
              { komponen: 'dekomposisi', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'abstraksi', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'pengenalan_pola', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'desain_algoritma', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'debugging', jumlah_soal: 1, jumlah_benar: 0, persentase: 0, lemah: true },
            ],
            hasil_soal: [
              {
                soal_id: 'soal-1',
                urutan: 1,
                jenis: 'pilih_tunggal',
                komponen_ct: 'dekomposisi',
                konten: {
                  pertanyaan: 'Faktor apa yang paling memengaruhi amblasnya sepatu pada tanah berlumpur?',
                },
                jawaban_siswa: { pilihan: 'opt_a' },
                benar: true,
                kunci_terungkap: 'opt_a',
                pembahasan: 'Tekanan berbanding lurus dengan gaya dan berbanding terbalik dengan luas penampang.',
                catatan_belajar: null,
              },
              {
                soal_id: 'soal-2',
                urutan: 2,
                jenis: 'pilih_tunggal',
                komponen_ct: 'debugging',
                konten: {
                  pertanyaan: 'Kesalahan konversi 200 cm² ke m²:',
                },
                jawaban_siswa: { pilihan: 'opt_x' },
                benar: false,
                kunci_terungkap: 'opt_y',
                pembahasan: '200 cm² dibagi 10.000 menjadi 0,02 m².',
                catatan_belajar: {
                  id: 'catatan-1',
                  miskonsepsi: 'Membagi 100 bukan 10.000.',
                  penjelasan: '1 m² = 10.000 cm².',
                  materi: {
                    kode: 'M-04',
                    judul: 'Persamaan dan Satuan',
                  },
                },
              },
            ],
          },
        }),
      });
    });

    // Mock GET /api/kuis/*/hasil (S-22 Hasil)
    await page.route('**/api/kuis/*/hasil', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: true,
          data: {
            percobaan_id: 'percobaan-mock-1',
            percobaan_ke: 1,
            resmi: true,
            nilai: 80,
            jumlah_benar: 4,
            jumlah_soal: 5,
            ringkasan_ct: [
              { komponen: 'dekomposisi', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'abstraksi', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'pengenalan_pola', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'desain_algoritma', jumlah_soal: 1, jumlah_benar: 1, persentase: 100, lemah: false },
              { komponen: 'debugging', jumlah_soal: 1, jumlah_benar: 0, persentase: 0, lemah: true },
            ],
            mulai_pada: new Date().toISOString(),
            kirim_pada: new Date().toISOString(),
            hasil_soal: [
              {
                soal_id: 'soal-1',
                urutan: 1,
                jenis: 'pilih_tunggal',
                komponen_ct: 'dekomposisi',
                konten: {
                  pertanyaan: 'Faktor apa yang paling memengaruhi amblasnya sepatu pada tanah berlumpur?',
                },
                jawaban_siswa: { pilihan: 'opt_a' },
                benar: true,
                kunci_terungkap: 'opt_a',
                pembahasan: 'Tekanan berbanding lurus dengan gaya dan berbanding terbalik dengan luas penampang.',
                catatan_belajar: null,
              },
              {
                soal_id: 'soal-2',
                urutan: 2,
                jenis: 'pilih_tunggal',
                komponen_ct: 'debugging',
                konten: {
                  pertanyaan: 'Kesalahan konversi 200 cm² ke m²:',
                },
                jawaban_siswa: { pilihan: 'opt_x' },
                benar: false,
                kunci_terungkap: 'opt_y',
                pembahasan: '200 cm² dibagi 10.000 menjadi 0,02 m².',
                catatan_belajar: {
                  id: 'catatan-1',
                  miskonsepsi: 'Membagi 100 bukan 10.000.',
                  penjelasan: '1 m² = 10.000 cm².',
                  materi: {
                    kode: 'M-04',
                    judul: 'Persamaan dan Satuan',
                  },
                },
              },
            ],
          },
        }),
      });
    });

    // 1. Masuk ke Layar S-20 Pengantar Kuis
    await page.goto('/kuis');
    await expect(page).toHaveURL(/\/kuis/);
    await expect(page.locator('text=S-20 · Kuis Akhir')).toBeVisible({ timeout: 25000 });
    await expect(page.locator('h2:has-text("Evaluasi Mandiri: Kuis Akhir")')).toBeVisible();
    await expect(page.locator('text=Ketentuan Pengerjaan (BR-11)')).toBeVisible();

    // Klik Mulai Kuis
    const btnMulai = page.locator('button:has-text("Mulai Kuis Akhir Sekarang")');
    await expect(btnMulai).toBeVisible();
    await btnMulai.click();

    // 2. Masuk ke Layar S-21 Lembar Pengerjaan Kuis
    await expect(page).toHaveURL(/\/kuis\/kerjakan/, { timeout: 30000 });
    await expect(page.locator('text=S-21 · Kuis Akhir')).toBeVisible({ timeout: 25000 });

    // Verifikasi tombol nomor soal
    await expect(page.locator('button[aria-label="Pindah ke soal nomor 1"]')).toBeVisible();
    await expect(page.locator('button[aria-label="Pindah ke soal nomor 2"]')).toBeVisible();

    // Jawab Soal 1
    const opsiA = page.locator('button:has-text("Luas bidang kontak alas sepatu")');
    await expect(opsiA).toBeVisible();
    await opsiA.click();

    // Pindah ke Soal 2
    const btnBerikutnya = page.locator('button:has-text("Berikutnya")');
    await expect(btnBerikutnya).toBeVisible();
    await btnBerikutnya.click();

    // Tombol Kirim Jawaban Kuis
    const btnKirimKuis = page.locator('button:has-text("Kirim Jawaban Kuis")');
    await expect(btnKirimKuis).toBeVisible();
    await btnKirimKuis.click();

    // 3. Pop-up P-04 Konfirmasi Kirim Kuis
    await expect(page.locator('text=P-04 · Konfirmasi Kuis')).toBeVisible();
    await expect(page.locator('h3:has-text("Kirimkan Hasil Kuis Akhir?")')).toBeVisible();
    await expect(page.locator('text=Pemberitahuan Data Penelitian')).toBeVisible();

    // Konfirmasi kirim di Pop-up
    const btnKonfirmasiP04 = page.locator('button:has-text("Ya, Kirim Sekarang")');
    await expect(btnKonfirmasiP04).toBeVisible();
    await btnKonfirmasiP04.click();

    // 4. Masuk ke Layar S-22 Hasil Kuis Akhir
    await expect(page).toHaveURL(/\/kuis\/hasil/, { timeout: 35000 });
    await expect(page.locator('text=S-22 · Hasil Kuis Akhir')).toBeVisible({ timeout: 25000 });
    await expect(page.locator('h2:has-text("Laporan Hasil Evaluasi Mandiri")')).toBeVisible();

    // Verifikasi Skor Akhir 80 / 100
    await expect(page.locator('text=80')).toBeVisible();
    await expect(page.locator('text=/ 100')).toBeVisible();

    // Verifikasi Analisis 5 Komponen CT (FR-20)
    await expect(page.locator('h3:has-text("Analisis Komponen CT (FR-20)")')).toBeVisible();
    await expect(page.locator('span:has-text("Perlu Latihan")').first()).toBeVisible();

    // Verifikasi Pembahasan & Kunci Terungkap (FR-19, FR-21)
    await expect(page.locator('h3:has-text("Pembahasan & Catatan Belajar")')).toBeVisible();
    await expect(page.locator('text=Kunci Jawaban Resmi:').first()).toBeVisible();

    // Verifikasi Catatan Belajar Miskonsepsi & Tautan Materi
    await expect(page.locator('text=Catatan Belajar: Penguatan Konsep')).toBeVisible();
    await expect(page.locator('text=Miskonsepsi: Membagi 100 bukan 10.000.')).toBeVisible();
    await expect(page.locator('a:has-text("Buka Materi M-04: Persamaan dan Satuan")')).toBeVisible();

    // Verifikasi Tombol Ulangi Kuis (Mode Latihan - BR-11)
    await expect(page.locator('a:has-text("Ulangi Kuis (Mode Latihan)")')).toBeVisible();
  });
});
