# DESIGN.md — Design System Tapak Pikir

Aplikasi belajar untuk siswa SMP usia 12–15 tahun. Dokumen ini adalah **sumber kebenaran** untuk semua tampilan. Kalau ada keputusan desain yang belum diatur di sini, pilih yang paling sederhana dan paling konsisten dengan aturan di bawah.

---

## 1. Prinsip

1. **Satu layar, satu tujuan.** Siswa langsung tahu harus ngapain.
2. **Satu tombol oranye per layar.** Oranye hanya untuk aksi terpenting.
3. **Salah itu bagian belajar.** Tidak ada merah menakutkan, tidak ada bunyi gagal. Selalu ada langkah berikutnya.
4. **Sedikit teks, banyak ruang.** Paragraf maksimal 3 baris. Sisanya pakai ikon, contoh, atau gambar.
5. **Konsisten dulu, kreatif belakangan.** Pakai komponen yang sudah ada.

---

## 2. Token

### 2.1 Warna

| Token | Hex | Peran |
|---|---|---|
| `bg` | `#FDFBEE` | Latar semua layar (krem) |
| `primary` | `#FE4F2D` | Tombol utama, streak, sorotan penting |
| `secondary` | `#015551` | Judul, border, navigasi, tombol sekunder, status benar |
| `accent` | `#57B4BA` | Isi bar XP, ilustrasi, ikon latar. **Bukan untuk teks** |
| `ink` | `#0B2E2C` | Teks isi |
| `inkMuted` | `#3F6663` | Keterangan, teks kecil |
| `surface` | `#FFFFFF` | Permukaan kartu |
| `accentSoft` | `#E2F2F1` | Kartu info, item terpilih |
| `primarySoft` | `#FFE9E2` | Latar "belum tepat", chip streak |
| `primaryPressed` | `#C93414` | Bayangan tombol utama |
| `disabledBg` | `#E7E4D2` | Latar nonaktif |
| `disabledText` | `#5C6663` | Teks nonaktif |
| `disabledBorder` | `#CFCBB6` | Border nonaktif |

**Takaran per layar (patokan):** krem 60%, teal 20%, aqua 10%, oranye 10%.

### 2.2 Kontras (WCAG)

| Pasangan | Rasio | Boleh untuk |
|---|---|---|
| `ink` di atas `bg` | 14,0 | Semua teks |
| `secondary` di atas `bg` | 8,4 | Semua teks, judul |
| `bg` di atas `secondary` | 8,4 | Semua teks |
| `inkMuted` di atas `bg` | 6,1 | Keterangan, teks kecil |
| `ink` di atas `accent` | 6,0 | Teks di kartu aqua |
| `secondary` di atas `accentSoft` | 7,5 | Semua teks |
| Putih di atas `primary` | 3,3 | **Hanya teks besar/tebal ≥ 19 px** (label tombol) |
| `accent` di atas `bg` | 2,3 | **Dilarang untuk teks**, hanya dekorasi |

### 2.3 Tipografi

- **Display:** [Baloo 2](https://fonts.google.com/specimen/Baloo+2) — bobot 700, 800. Untuk judul, skor, XP, rumus.
- **Body:** [Nunito](https://fonts.google.com/specimen/Nunito) — bobot 600, 700, 800. Untuk soal, isi, tombol.
- **Cadangan:** `sans-serif` bawaan sistem.

| Gaya | Font | Bobot | Ukuran / tinggi baris |
|---|---|---|---|
| Display | Baloo 2 | 800 | 36 / 42 |
| Judul 1 | Baloo 2 | 800 | 28 / 34 |
| Judul 2 | Baloo 2 | 700 | 22 / 28 |
| Soal | Nunito | 600 | 18 / 28 |
| Isi | Nunito | 600 | 16 / 25 |
| Tombol | Nunito | 800 | 19 / 24 |
| Rumus | Baloo 2 | 800 | 30 / 36 |
| Keterangan | Nunito | 700 | 14 / 20 |

Aturan: tidak ada teks di bawah **14 px**; teks isi tidak di bawah **16 px**; judul maksimal 2 baris per kartu.

### 2.4 Spasi, sudut, garis

- **Spasi (kelipatan 4):** 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48
  - 20 = margin kiri-kanan layar · 16 = jarak antar kartu di HP · 24 = jarak antar kartu di layar lebar · 32 = jarak antar bagian
- **Radius:** 12 (kolom isian, chip kecil) · 20 (kartu) · 28 (kartu besar, lembar bawah) · 999 (tombol, badge, progress)
- **Garis:** selalu `2px solid secondary`. Pilihan terpilih memakai 3 px.
- **Bayangan timbul (padat, tanpa blur):**
  - kartu: `0 5px 0 secondary`
  - tombol utama: `0 4px 0 primaryPressed`
  - tombol sekunder: `0 4px 0 ink`
  - tombol tersier dan pilihan jawaban: `0 4px 0 secondary`
- **Efek tekan:** elemen turun 4 px (`translateY(4px)`) dan bayangan jadi `0`, durasi 100 ms.

### 2.5 Implementasi token (web)

```css
:root {
  --bg: #FDFBEE;
  --primary: #FE4F2D;
  --primary-pressed: #C93414;
  --primary-soft: #FFE9E2;
  --secondary: #015551;
  --accent: #57B4BA;
  --accent-soft: #E2F2F1;
  --ink: #0B2E2C;
  --ink-muted: #3F6663;
  --surface: #FFFFFF;
  --disabled-bg: #E7E4D2;
  --disabled-text: #5C6663;
  --disabled-border: #CFCBB6;

  --radius-sm: 12px;
  --radius-md: 20px;
  --radius-lg: 28px;
  --radius-pill: 999px;

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-12: 48px;

  --font-display: 'Baloo 2', sans-serif;
  --font-body: 'Nunito', sans-serif;
}
```

Muat font: `https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Nunito:wght@600;700;800&display=swap`

Tailwind (jika proyek memakainya):

```js
// tailwind.config
theme: { extend: {
  colors: {
    bg: '#FDFBEE', primary: '#FE4F2D', 'primary-pressed': '#C93414', 'primary-soft': '#FFE9E2',
    secondary: '#015551', accent: '#57B4BA', 'accent-soft': '#E2F2F1',
    ink: '#0B2E2C', 'ink-muted': '#3F6663', surface: '#FFFFFF',
  },
  fontFamily: { display: ['"Baloo 2"', 'sans-serif'], body: ['Nunito', 'sans-serif'] },
  borderRadius: { sm: '12px', md: '20px', lg: '28px' },
}}
```

---

## 3. Komponen

Semua target sentuh **minimal 48 × 48 px**, jarak antar target minimal 8 px. Setiap status punya **ikon atau kata**, bukan hanya warna.

### 3.1 Tombol

| Varian | Latar | Teks | Border | Bayangan | Dipakai untuk |
|---|---|---|---|---|---|
| Utama | `primary` | Putih, 19 px / 800 | 2px `secondary` | `0 4px 0 primaryPressed` | Satu aksi terpenting per layar |
| Sekunder | `secondary` | `bg`, 18 px / 800 | 2px `secondary` | `0 4px 0 ink` | Aksi pendukung |
| Tersier | `surface` | `secondary`, 18 px / 800 | 2px `secondary` | `0 4px 0 secondary` | Aksi opsional (Lihat Petunjuk) |
| Nonaktif | `disabledBg` | `disabledText` | 2px `disabledBorder` | tanpa | Beri alasan di dekatnya |
| Ikon | `accentSoft` | `secondary` | 2px `secondary` | `0 4px 0 secondary` | Kembali, tutup. Wajib `aria-label` |

Tinggi 56 px (standar), 48 px (ringkas). Bentuk pil (`radius-pill`).

### 3.2 Kolom isian

- Label **selalu terlihat** di atas kolom (16 px / 800). Placeholder hanya contoh, bukan pengganti label.
- Tinggi 56 px, radius 12, border 2 px `secondary`, latar `surface`, teks 17 px.
- **Fokus:** tambah cincin `0 0 0 4px accent`.
- **Galat:** border `primary`, latar `primarySoft`, pesan di bawah dengan ikon seru dan teks `ink` 15 px / 700 (teks oranye tidak dipakai).
- Jawaban angka memunculkan papan ketik angka.

### 3.3 Pilihan jawaban

Kartu min. tinggi 60 px, radius 16, bayangan `0 4px 0 secondary`, berisi lingkaran huruf (A, B, C).

| Status | Tampilan | Penanda non-warna |
|---|---|---|
| Biasa | `surface`, border 2 px | Lingkaran huruf kosong |
| Dipilih | `accentSoft`, border 3 px, lingkaran isi `secondary` | Tulisan "Dipilih" |
| Benar | `accentSoft`, lingkaran `secondary` berisi centang | Tulisan "Benar!" |
| Belum tepat | `primarySoft`, border `primary`, lingkaran `primary` berisi seru | Tulisan "Belum tepat" |

### 3.4 Kartu

- Kartu misi: `surface`, border 2 px, radius 20, bayangan `0 5px 0 secondary`, padding 20. Isi: chip nama misi → judul (Baloo 2, 24 px) → bar progres → keterangan → tombol utama.
- Kartu info ("Tahukah kamu?"): `accentSoft`, tanpa bayangan, ikon bulat `accent` di kiri.
- Kartu hero (beranda): latar `secondary`, teks `bg`, bayangan `0 5px 0 accent`.

### 3.5 Chip, progres, langkah

- **Chip:** tinggi 44, pil, 16 px / 800. Aktif: `secondary` + teks `bg`. Tidak aktif: `surface` + border 2 px.
- **Bar XP / progres:** tinggi 16–20, border 2 px, track `accentSoft`, isi `accent`. Selalu ada angka atau keterangan teks di dekatnya.
- **Langkah misi (stepper):** lingkaran 40 px. Selesai = `secondary` + centang. Sedang = `primary` + angka (20 px) + label tebal. Belum = `surface` + border `inkMuted`.

### 3.6 Petunjuk bertingkat

Tiga chip: Petunjuk 1, 2, 3. Yang sudah dibuka berisi centang, yang belum dibuka terlihat biasa, yang terkunci memakai gaya nonaktif + ikon gembok. Isi petunjuk muncul di panel putih di dalam kartu `accentSoft`. Memakai petunjuk hanya mengurangi XP bonus, tidak ada hukuman.

### 3.7 Lencana dan hadiah

- Chip streak: `primarySoft`, ikon api `primary`, teks "5 hari beruntun".
- Chip XP: `accentSoft`, ikon bintang `accent`, teks "124 XP".
- Lencana terbuka: lingkaran 80 px `secondary`, bintang `bg`, bayangan `0 5px 0 accent`, nama di bawah.
- Lencana terkunci: lingkaran `disabledBg` + ikon gembok + teks "terkunci".

### 3.8 Bilah navigasi bawah

Empat tab tetap: **Beranda, Misi, Peringkat, Profil**. Latar `surface`, garis atas 2 px `secondary`. Tab aktif: pil `accentSoft` + border `secondary` + ikon dan label `secondary` (800). Tab lain: ikon dan label `inkMuted` (700). Label 14 px.

---

## 4. Tata letak

- Lebar acuan **390 px**. Margin kiri-kanan 20 px.
- Aksi utama menempel di **bawah layar** (zona jempol), jarak aman 16 px dari tepi.
- Gulir ke bawah saja. Hindari gulir menyamping dan layar bertumpuk.
- Maksimal **satu** tombol utama dan **satu** tombol sekunder per layar.
- Urutan layar soal: kemajuan → konteks → pertanyaan → jawaban → aksi.
- Di layar lebar (laptop sekolah): bungkus konten di kolom tengah maksimal 480 px, latar tetap `bg`.

---

## 5. Gamifikasi yang sehat

- Warna tetap: XP = aqua, streak = oranye, lencana = teal.
- XP **tidak pernah berkurang** saat jawaban belum tepat.
- Petunjuk boleh dipakai, imbalannya hanya XP bonus lebih kecil.
- Tampilkan kemajuan pribadi lebih dulu ("naik 20 XP dari kemarin"), peringkat kelas belakangan.
- Perayaan singkat saat misi selesai: lencana + satu kalimat pujian spesifik.
- Streak putus diberi jalan kembali ("Mulai lagi hari ini, yuk"), tanpa rasa bersalah.

---

## 6. Gerak dan suara

- Transisi 120–240 ms, ease-out.
- Angka XP naik dengan hitungan sekitar 600 ms. Satu elemen bergerak pada satu waktu.
- Efek perayaan maksimal 1 detik, hanya saat misi selesai.
- Hormati `prefers-reduced-motion`: matikan efek perayaan, ganti dengan perubahan warna atau fade.
- Tidak ada kedipan lebih dari 3 kali per detik.
- Suara pendek dan lembut, mudah dimatikan. Tidak ada bunyi "gagal".

---

## 7. Bahasa dan nada

Bicara seperti kakak kelas yang sabar. Pakai "kamu", kalimat pendek (sekitar 12 kata maksimal), kata kerja ajakan.

| Hindari | Pakai |
|---|---|
| Jawaban salah. | Hampir! Coba lagi, ya. |
| Submit | Cek Jawaban |
| Error: input tidak valid. | Tulis angkanya saja ya, tanpa satuan. |
| Kamu gagal menyelesaikan misi. | Belum selesai. Lanjutkan dari langkah 2. |
| Bagus sekali! | Kamu berhasil memecah masalahnya jadi tiga bagian. |

Pesan "belum tepat" selalu berisi: apa yang perlu dilihat lagi + catatan belajar singkat + tombol **Coba Lagi**.

---

## 8. Aksesibilitas

- Pasangan warna sesuai tabel kontras (bagian 2.2). Teks di atas oranye wajib ≥ 19 px tebal.
- **Jangan mengandalkan warna saja:** benar dan belum tepat selalu punya ikon dan kata.
- Teks mengikuti ukuran font sistem sampai 130% tanpa terpotong. Kartu boleh bertambah tinggi.
- Setiap ikon dan tombol ikon punya deskripsi (`aria-label` / `contentDescription`).
- Gambar penjelas punya teks alternatif.
- Urutan fokus mengikuti urutan baca. Gunakan elemen asli (`<button>`, `<a>`, `<input>` + `<label>`).

---

## 9. Checklist sebelum selesai

- [ ] Hanya ada **satu** tombol oranye di layar ini.
- [ ] Semua warna berasal dari token, tidak ada hex yang ditulis langsung di komponen.
- [ ] Semua teks ≥ 14 px, teks isi ≥ 16 px.
- [ ] Semua target sentuh ≥ 48 × 48 px.
- [ ] Benar dan belum tepat punya ikon + kata.
- [ ] Label kolom isian terlihat (bukan hanya placeholder).
- [ ] Tidak ada merah menakutkan, tidak ada istilah "salah" atau "gagal" di antarmuka siswa.
- [ ] Efek tekan dan fokus tampil di semua tombol dan kolom isian.
- [ ] Tampilan nyaman di lebar 360 px dan 390 px, dan rapi di layar laptop.
- [ ] `prefers-reduced-motion` dihormati.
