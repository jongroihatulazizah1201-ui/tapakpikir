# Panduan Deploy Produksi & Pembungkusan APK Android — Tapak Pikir

Dokumen ini berisi panduan praktis untuk menayangkan aplikasi **Tapak Pikir** ke lingkungan produksi (Netlify + domain Hostinger) serta membungkusnya menjadi file `.apk` Android siap instal untuk uji coba di **SMP Negeri 24 Semarang**.

---

## 1. Variabel Environment Produksi (Netlify)

Pada dashboard Netlify (**Site configuration → Environment variables**), tambahkan seluruh variabel berikut sebelum memicu build produksi:

| Nama Variabel | Wajib | Keterangan |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL proyek Supabase (mis. `https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Public anon key dari Supabase Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya | Service role key rahasia (hanya untuk API server, **jangan** diberi awalan `NEXT_PUBLIC_`) |
| `SUPABASE_PROJECT_REF` | Opsional | ID referensi proyek Supabase |

Pengaturan build di Netlify:
- **Build command:** `npm run build`
- **Publish directory / Runtime:** Next.js Runtime (otomatis terdeteksi oleh `@netlify/plugin-nextjs`)

---

## 2. Pengaturan DNS Subdomain di Hostinger

Misalkan domain utama di Hostinger adalah `domainanda.com` dan aplikasi akan diakses pada subdomain `tapakpikir.domainanda.com`:

1. Pada Netlify (**Domain management → Add domain alias**), masukkan `tapakpikir.domainanda.com`.
2. Salin target CNAME yang diberikan Netlify (mis. `<nama-site>.netlify.app`).
3. Buka **hPanel Hostinger → Domains → DNS / Nameservers → Manage DNS Records**, lalu tambahkan:
   - **Type:** `CNAME`
   - **Name:** `tapakpikir`
   - **Target:** `<nama-site>.netlify.app`
   - **TTL:** `3600` (atau default)
4. Kembali ke Netlify dan klik **Verify DNS configuration** hingga sertifikat SSL/HTTPS (`Let's Encrypt`) aktif.
5. Pastikan pada **Supabase Dashboard → Authentication → URL Configuration**, tambahkan `https://tapakpikir.domainanda.com/**` ke daftar **Redirect URLs** dan perbarui **Site URL**.

---

## 3. Pembungkusan Menjadi File `.apk` Android

Karena Tapak Pikir sudah dilengkapi `app/manifest.ts` (`/manifest.webmanifest`, `display: "standalone"`, `orientation: "portrait"`, `theme_color: "#015551"`) serta ikon PWA (`192x192`, `512x512`, dan `apple-touch-icon`), aplikasi dapat dibungkus dengan dua cara berikut:

### Opsi A: Trusted Web Activity (TWA) dengan Bubblewrap (Direkomendasikan)

1. Pastikan **Node.js (>= 18)** dan **JDK 17** sudah terpasang.
2. Pasang Bubblewrap CLI secara global:
   ```bash
   npm install -g @bubblewrap/cli
   ```
3. Buat folder kerja terpisah (di luar folder repo) dan inisialisasi proyek TWA dari manifest produksi:
   ```bash
   mkdir tapakpikir-twa && cd tapakpikir-twa
   bubblewrap init --manifest="https://tapakpikir.domainanda.com/manifest.webmanifest"
   ```
4. Saat ditanya Bubblewrap:
   - **Package ID:** `id.sch.smpn24smg.tapakpikir` (atau sesuai konvensi Anda)
   - **Display mode:** `standalone`
   - **Orientation:** `portrait`
   - **Status bar / Theme color:** `#015551`
5. Bangun APK & Keystore:
   ```bash
   bubblewrap build
   ```
   Perintah ini menghasilkan `app-release-signed.apk` dan mencetak **SHA-256 fingerprint** keystore.
6. Agar bilah URL Chrome hilang 100% (verifikasi Digital Asset Links):
   - Buat file `public/.well-known/assetlinks.json` berisi `package_name` dan `sha256_cert_fingerprints` dari langkah 5, lalu deploy ulang ke Netlify.

### Opsi B: WebView Wrapper Android Studio (Alternatif Sideload Cepat)

Jika ingin menginstal `.apk` langsung ke tablet/HP uji coba sekolah tanpa ketergantungan Chrome versi tertentu:

1. Buat proyek baru di **Android Studio** (*Empty Views Activity*, bahasa Kotlin, `minSdk = 24`).
2. Tambahkan izin internet pada `AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
   ```
3. Kunci orientasi layar ke portrait pada `<activity>` di `AndroidManifest.xml`:
   ```xml
   android:screenOrientation="portrait"
   ```
4. Konfigurasikan `WebView` di `MainActivity.kt` dengan:
   - `settings.javaScriptEnabled = true`
   - `settings.domStorageEnabled = true`
   - `loadUrl("https://tapakpikir.domainanda.com")`
   - `webViewClient` yang menjaga navigasi internal tetap di dalam `WebView`, serta menangani tombol *Back* (`onBackPressedDispatcher`) untuk memanggil `webView.goBack()`.
5. Pilih **Build → Build Bundle(s) / APK(s) → Build APK(s)** untuk menghasilkan file `.apk` siap pasang di perangkat siswa Kelas IX-E.

---

## 4. Checklist Uji Cepat Sebelum Distribusi ke Siswa

- [ ] URL produksi terbuka lewat HTTPS tanpa peringatan sertifikat.
- [ ] Akses `/manifest.webmanifest` dan `/icons/icon-192x192.png` mengembalikan status `200 OK`.
- [ ] Mode Uji Validasi (A-04) di `/admin` dalam keadaan **OFF**.
- [ ] Sesi Belajar `Kelas IX-E` di `/guru` dalam keadaan **AKTIF**.
- [ ] Coba login sebagai `siswa.baru`, matikan Wi-Fi sebentar untuk memastikan banner peringatan koneksi tampil ramah, lalu nyalakan kembali.
