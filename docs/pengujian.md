# Dokumentasi Pengujian Aplikasi Tapak Pikir (NFR-10)

Dokumen ini mencatat seluruh cakupan pengujian fungsional (`FR-01` s.d. `FR-31`), aturan bisnis (`BR-01` s.d. `BR-14`), dan kebutuhan non-fungsional (`NFR-03` s.d. `NFR-10`, `NFR-U2`) sesuai **Spesifikasi Teknis Bagian 13.2 dan 13.3**. Seluruh hasil dicatat apa adanya sesuai eksekusi aktual.

---

## 1. Ringkasan Eksekusi Pengujian

| Lapisan | Alat / Berkas | Status Eksekusi | Ringkasan Hasil |
| :--- | :--- | :--- | :--- |
| Typecheck | `npx tsc --noEmit` | **LULUS** | 0 galat tipe |
| Lint | `npm run lint` | **LULUS** | 0 galat ESLint (hanya peringatan `<img>` & `useEffect` deps) |
| Unit & Konten | `npx vitest run` | **LULUS** | **10 berkas tes, 106 tes lulus** (`evaluasi`, `normalisasi`, `petunjuk`, `penguncian`, `nilai-kuis`, `tekanan`, `skema`, `username-pemetaan`, `ekspor`, `periksa-konten`) |
| Build Produksi & JS Awal | `npm run build` | **LULUS** | First Load JS terukur **103 kB – 139 kB** (maks `139 kB` di `/misi/[nomor]/fase/[fase]`), di bawah batas **200 KB** |
| Keamanan Bundel Klien | Pemindaian `.next/static` | **LULUS** | 0 kecocokan `SUPABASE_SERVICE_ROLE_KEY` maupun `service_role` di `.next/static` |
| E2E (13.2 & Panel) | `npx playwright test tests/e2e/panel-guru-admin.spec.ts tests/e2e/skripsi-13-2.spec.ts` | **LULUS (Mock Sesi)** | **16/16 skenario lulus** (`chromium` & `mobile-chrome` 360px) dengan cookie sesi uji (`tp_e2e_session`) |
| Database (pgTAP) | `supabase/tests/01_keamanan_rls.test.sql` | **BELUM DIJALANKAN** | `supabase` CLI / Docker lokal belum aktif dan host Supabase Cloud (`ENOTFOUND`) tidak terjangkau |
| Uji Beban | `tests/load/k6-jawab-petunjuk.js` | **BELUM DIJALANKAN** | Biner `k6` tidak terpasang di PATH mesin uji; skrip 40 VU (`p(95) <= 500 ms`) sudah disiapkan |
| Lighthouse Mobile | — | **TIDAK TERSEDIA** | Biner `lighthouse` tidak terpasang; pengukuran sementara via Playwright `PerformanceNavigationTiming` pada `/masuk` (360px, build produksi) mencatat `loadEventEnd = 1.543 ms` (~1,54 detik ≤ 2,5 detik) |

---

## 2. Matriks Pengujian Fungsional (FR-01 s.d. FR-31)

| Kode | Kebutuhan / Fitur | Kriteria Penerimaan | Metode & Berkas Uji | Hasil | Revisi / Tindak Lanjut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| FR-01 | Masuk dengan username & kata sandi | Username dipetakan ke email semu; pesan galat seragam; akun nonaktif ditolak; sesi bertahan | Vitest (`username-pemetaan.test.ts`: 14 lulus); E2E (`auth-dan-rute.spec.ts`) | Unit **LULUS**; E2E auth langsung butuh koneksi Supabase | Jalankan `auth-dan-rute.spec.ts` saat Supabase aktif |
| FR-02 | Beranda siswa & tombol Lanjutkan | Menampilkan progres dan mengarah ke aktivitas terakhir di DB (`posisi_terakhir`) | E2E (`layar-siswa-360px.spec.ts`), `app/(siswa)/beranda/page.tsx` | Terbangun & terkompilasi; E2E penuh butuh DB | Uji end-to-end dengan akun siswa nyata di Supabase |
| FR-03 | Peta belajar & penguncian berurutan | Misi 1 terbuka saat sesi aktif; Misi 2/3 terkunci sebelum misi sebelumnya selesai | Vitest (`penguncian.test.ts`: 19 lulus); E2E (`skripsi-13-2.spec.ts`) | Unit **LULUS**; E2E cek 403/terkunci **LULUS** | — |
| FR-04 | Petunjuk penggunaan (S-02) | Maks 4 layar saat login pertama, tersimpan `orientasi_selesai` | `app/(siswa)/petunjuk-penggunaan/page.tsx`, `/api/orientasi/selesai` | Terbangun & lolos `tsc`/build | — |
| FR-05 | 5 bagian materi maks 200 kata & 1 visual | Tiap bagian ≤ 200 kata, 1 `visual_utama`, dipecah layar `---` | Vitest (`periksa-konten.test.ts`: 4 lulus) | **LULUS** pada `konten-misi1.json` | Isi konteks `[ISI KONTEKS]` sebelum terbit |
| FR-06 | Simulasi gaya–luas–tekanan (S-06) | Konversi cm² ke m², `P = F/A`, format `Intl.NumberFormat('id-ID')` | Vitest (`tekanan.test.ts`: 5 lulus) | **LULUS** | — |
| FR-07 | Akses materi dari dalam misi | Siswa dapat membuka bagian materi terkait dari catatan belajar / menu | `KartuUmpanBalik.tsx`, `app/(siswa)/materi/[kode]` | Terbangun & lolos `tsc`/build | — |
| FR-08 | Navigasi antar bagian & layar 360px | Target sentuh ≥ 44 px, tata letak mobile-first 360 px | Playwright `mobile-chrome` (360x800) | **LULUS** pada skenario mock | Uji visual manual pada perangkat Android nyata |
| FR-09 | Pengantar misi & 5 fase berurutan | Fase k ≥ 2 terbuka setelah fase k-1 selesai/dibantu | Vitest (`penguncian.test.ts`) | **LULUS** | — |
| FR-10 | Interaksi terstruktur Fase 1–2 | `pilih_tunggal`, `pilih_ganda`, `susun_urutan`, `sortir_kolom` dinilai di server | Vitest (`evaluasi.test.ts`: 15 lulus, `skema.test.ts`: 6 lulus) | **LULUS** | — |
| FR-11 | Interaksi penyelidikan simulasi (Fase 3) | `simulasi_pilih` memeriksa pilihan pernyataan gaya & luas | Vitest (`evaluasi.test.ts`) | **LULUS** | — |
| FR-12 | Isian angka & normalisasi (Fase 4) | `0,02 == 0.02`, `1.500 == 1500`, `2e3` ditolak, `pa`/`pascal`/`n/m2` sama | Vitest (`normalisasi.test.ts`: 13 lulus) | **LULUS** | — |
| FR-13 | Debugging min 2 jenis kesalahan (Fase 5) | `tandai_langkah` + perbaikan + hitung ulang; min 2 jenis kesalahan | Vitest (`evaluasi.test.ts`, `periksa-konten.test.ts`) | **LULUS** | — |
| FR-14 s.d. FR-17 | Petunjuk T1–T3, fading, & status dibantu | Misi 1 T1 salah ke-1, Misi 2 salah ke-2, Misi 3 diminta; T2/T3 berurutan; dibantu jika salah ≥ 3 & T3 terbuka | Vitest (`petunjuk.test.ts`: 21 lulus) | **LULUS** | Jalankan E2E penuh alur siswa sampai `dibantu` saat Supabase aktif |
| FR-18 | Kuis akhir evaluasi CT | Mewakili 5 komponen CT; draf otomatis; ringkasan per CT | Vitest (`periksa-konten.test.ts`), `app/(siswa)/kuis/*` | Terbangun & lolos `tsc`/build | Isi butir soal kuis final sebelum rilis |
| FR-19 | Catatan belajar miskonsepsi | Muncul otomatis saat salah; setiap opsi salah wajib punya catatan | Vitest (`periksa-konten.test.ts`) | **LULUS** | — |
| FR-20 | Ringkasan progres & komponen CT lemah | Menampilkan progres per CT & menandai skor terendah | `app/(siswa)/progres/page.tsx`, `/api/progres` | Terbangun & lolos `tsc`/build | — |
| FR-21 | Kunci jawaban & pembahasan hanya di server | Tidak ada `kunci`, `opsi_benar`, `pembahasan`, T2/T3 sebelum syarat terpenuhi | Playwright Network intercept (`skripsi-13-2.spec.ts`) | **LULUS** (0 kebocoran) | — |
| FR-22 s.d. FR-23 | Refleksi misi & halaman progres | Skala keyakinan 1–5 + teks; menyelesaikan misi | `app/(siswa)/misi/[nomor]/refleksi`, `/api/misi/[nomor]/refleksi` | Terbangun & lolos `tsc`/build | — |
| FR-24 | Panel guru (G-01 s.d. G-05) | `ringkasan_kelas(p_kelas)`, tanda `macet` (`salah >= 3`), refresh 30d, `.xlsx` tanpa jawaban lengkap/refleksi | `PanelGuruClient.tsx`, `/api/guru/*`, `20261202000008_ringkasan_kelas.sql` | Terbangun & proteksi peran **LULUS** | Terapkan migrasi 8 ke Supabase |
| FR-25 | Panel peneliti, akun massal, & ekspor `.xlsx` | Akun massal maks 50 baris; ekspor 9 lembar streaming 1.000 baris, WIB, `?anonim=1`, hanya `siswa` | Vitest (`ekspor.test.ts`: 4 lulus), `/api/admin/*` | Unit **LULUS**; proteksi 403 **LULUS** | Uji unduh `.xlsx` dengan data siswa nyata di Supabase |
| FR-26 | Mode Uji Validasi (Bypass Kunci) | Sakelar DB-backed, banner permanen di semua layar, `simpan=false` | Playwright (`panel-guru-admin.spec.ts`, `skripsi-13-2.spec.ts`) | **LULUS** | Verifikasi hitung baris DB = 0 saat Supabase aktif |
| FR-27 s.d. FR-29 | Materi tambahan (PDF, Video, Kuis) | PDF via `createSignedUploadUrl` maks 10 MB `application/pdf`; video tautan valid; kuis terkunci setelah ada hasil | Playwright (`panel-guru-admin.spec.ts`: 400 untuk >10MB/non-PDF/URL salah), trigger migrasi 7 | **LULUS** | Uji unggah & unduh signed URL 60s ke Storage Supabase nyata |
| FR-30 s.d. FR-31 | Syarat baca materi & unduh terkunci | `ceil(0.12 * kata)` (200 kata = 24 dtk), gulir, soal cek; signed URL 60 detik | Vitest (`penguncian.test.ts`), `/api/unduhan/[id]` | Unit **LULUS** | — |

---

## 3. Pengujian Non-Fungsional & Keamanan (NFR & 13.2)

1. **Keamanan Bundel Klien (`.next/static`):**
   - Pemindaian pada seluruh berkas hasil `npm run build` di `.next/static` menghasilkan **0 kemunculan** `SUPABASE_SERVICE_ROLE_KEY` maupun `service_role`.
2. **Ukuran JS Awal (Target ≤ 200 KB gzip):**
   - Seluruh rute berada di rentang **103 kB – 139 kB** First Load JS (terbesar: `/misi/[nomor]/fase/[fase]` = **139 kB**).
3. **Kegagalan / Item yang Belum Dapat Dijalankan di Lingkungan Lokal:**
   - **Koneksi Supabase Cloud (`jdxolwbjthmwyijdrjtv.supabase.co`)** gagal dengan `ENOTFOUND` (lingkungan offline), sehingga `supabase/seed/seed.ts` baru terverifikasi pada tahap Zod + `periksaKontenSebelumTerbit` dan belum menulis ke database.
   - **pgTAP (`supabase/tests/01_keamanan_rls.test.sql`)**, **k6 (`tests/load/k6-jawab-petunjuk.js`)**, dan **Lighthouse CLI** belum dieksekusi karena layanan Docker/Supabase lokal, `k6`, dan `lighthouse` belum terpasang/aktif di mesin ini.
