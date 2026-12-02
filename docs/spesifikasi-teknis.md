# **Spesifikasi Teknis Aplikasi dan Database**

Aplikasi Pembelajaran PBL dengan Scaffolding untuk Computational Thinking (Tekanan Zat Padat, SMPN 24 Semarang)

Nov 5, 2026 · @nb

## **1\. Ringkasan dan Ruang Lingkup**

Dokumen ini menerjemahkan PRD menjadi rancangan teknis yang siap diimplementasikan: arsitektur, skema database Supabase, aturan keamanan (RLS), API, dan strategi pengujian. Produk final adalah aplikasi web responsif (Next.js, Supabase, Netlify) yang dibuka lewat Chrome di HP Android atau laptop sekolah, tanpa instalasi.

| Keputusan teknis | Pilihan | Dasar di PRD |
| :---- | :---- | :---- |
| Kerangka aplikasi | Next.js (App Router) \+ TypeScript | Bagian 13 butir 1, NFR-04 |
| Database dan autentikasi | Supabase Postgres \+ Supabase Auth | BR-01, BR-14 |
| Penilaian jawaban | Hanya di server; kunci disimpan di tabel terpisah yang tidak bisa dibaca klien | BR-04, BR-11, FR-21 |
| Penguncian misi, fase, dan materi | Dihitung server dari data progres, bukan dari status di peramban | BR-02, FR-03, FR-09 |
| Petunjuk T2/T3 dan catatan belajar | Hanya dikirim API setelah syarat aturan terpenuhi | BR-06, BR-09 |
| Mode Uji Validasi | Flag di profil, dibaca server tiap request; hasilnya tidak ditulis ke tabel data siswa | BR-01, BR-14, FR-26 |
| Berkas unduhan | Supabase Storage privat \+ tautan sementara (signed URL) | FR-27, FR-31 |
| Hosting | Netlify (Next.js lewat adapter resmi Netlify) | Bagian 13 butir 1 |

Bagian yang belum diatur PRD (misalnya perilaku saat sesi ditutup guru, atau bagian NFR yang dirujuk tetapi tidak ada di berkas) saya beri usulan teknis dan saya kumpulkan di Bagian 13 sebagai pertanyaan terbuka.

## **2\. Arsitektur Sistem**

Aplikasi terdiri dari tiga lapisan: peramban, server Next.js di Netlify, dan Supabase; penilaian, penguncian, dan akses ke kunci hanya terjadi di lapisan tengah.

![arsitektur sistem · 3 lapisan][image1]

arsitektur sistem · 3 lapisan

Peramban hanya mengirim jawaban dan menampilkan hasil; aturan dihitung di lib/engine pada server. Pembacaan data memakai sesi pengguna (dibatasi RLS), sedangkan kunci dan semua penulisan memakai service role. Unggahan PDF langsung ke Storage lewat tautan sementara agar tidak terbentur batas ukuran fungsi serverless.

## **3\. Tech Stack, Struktur Proyek, dan Environment**

Seluruh logika penilaian dan penguncian berjalan di server Next.js; peramban hanya menampilkan dan mengirim jawaban.

| Lapisan | Teknologi | Catatan |
| :---- | :---- | :---- |
| UI | React (Next.js App Router), Tailwind CSS | Mobile-first; lebar uji 360 px sampai laptop |
| Validasi data | Zod | Satu skema dipakai untuk request API dan konten aktivitas |
| Akses data | @supabase/supabase-js, @supabase/ssr | Klien server membawa sesi pengguna (RLS aktif); klien service-role hanya di server |
| Drag-and-drop | @dnd-kit | Mendukung sentuhan dan papan ketik untuk soal urutan dan sortir |
| Simulasi gaya-luas | SVG \+ state React | Tanpa pustaka berat agar ringan di HP |
| Ekspor Excel | ExcelJS | Dijalankan di Route Handler |
| Pengujian | Vitest, Playwright, pgTAP (atau tes SQL Supabase) | Lihat Bagian 13 |
| Hosting | Netlify | Preview deploy per cabang untuk validator |

### **Struktur proyek**

app/  
  (publik)/masuk/  
  (siswa)/beranda, peta, materi/\[kode\], misi/\[nomor\], kuis, progres, tambahan  
  (guru)/guru/...  
  (admin)/admin/akun, konten, ekspor  
  api/...                      Route Handlers (Bagian 8\)  
lib/  
  supabase/{server,service,client}.ts  
  engine/                      logika murni, tanpa akses database  
    evaluasi/                  satu evaluator per jenis interaksi  
    petunjuk.ts                aturan T1-T3, fading, dibantu  
    penguncian.ts              aturan BR-02/BR-03  
    nilai-kuis.ts              rumus BR-11  
  repo/                        fungsi akses database (satu-satunya tempat query)  
  konteks.ts                   siapa pengguna, peran, mode validasi  
supabase/  
  migrations/                  SQL berurutan  
  seed/                        konten misi, materi, kuis  
  tests/                       tes RLS  
Pemisahan engine/ (fungsi murni) dari repo/ (database) membuat aturan BR-05 sampai BR-11 bisa diuji unit tanpa database, dan membuat Mode Uji Validasi mudah: engine tetap berjalan, hanya repo yang melewati penulisan.

### **Variabel lingkungan**

| Variabel | Dipakai di | Rahasia? |
| :---- | :---- | :---- |
| NEXT\_PUBLIC\_SUPABASE\_URL | Klien dan server | Tidak |
| NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY | Klien dan server | Tidak (dilindungi RLS) |
| SUPABASE\_SERVICE\_ROLE\_KEY | Server saja | Ya; tidak pernah diberi awalan NEXT\_PUBLIC\_ |
| USERNAME\_EMAIL\_DOMAIN | Server | Tidak; domain semu untuk memetakan nama pengguna ke email Supabase Auth |
| STORAGE\_BUCKET\_MATERI | Server | Tidak |

Periksa sebelum rilis: kunci service-role tidak muncul di bundel klien (pindai .next/static untuk string kunci) dan hanya terpasang di variabel lingkungan Netlify.

## **4\. Autentikasi dan Otorisasi**

Hanya akun yang dibuat peneliti yang bisa masuk; peran menentukan menu, data yang terlihat, dan endpoint yang boleh dipanggil (BR-01, FR-01).

### **Alur masuk**

1. Pengguna mengisi nama pengguna dan kata sandi di /masuk.  
2. POST /api/auth/masuk memetakan nama pengguna menjadi email semu (\<username\>@\<USERNAME\_EMAIL\_DOMAIN\>) lalu memanggil signInWithPassword.  
3. Sesi disimpan di cookie HTTP-only lewat @supabase/ssr; middleware menyegarkan token pada tiap request, sehingga sesi bertahan setelah halaman dimuat ulang.  
4. Akun salah ditolak dengan pesan yang sama untuk nama pengguna atau kata sandi keliru (tidak membocorkan keberadaan akun).  
5. Akun dengan is\_active \= false ditolak walau kata sandi benar.

### **Pembuatan akun massal (FR-25)**

* Peneliti mengunggah daftar nama dan kelas (xlsx atau csv) ke POST /api/admin/akun/massal.  
* Server membuat pengguna lewat Supabase Admin API (email\_confirm: true), membuat baris profiles, dan membuat kata sandi acak.  
* Respons berupa berkas xlsx berisi nama, nama pengguna, dan kata sandi awal, dikirim sekali dan tidak disimpan dalam bentuk teks.  
* Tidak ada pendaftaran mandiri: pendaftaran publik dimatikan di pengaturan Supabase Auth.

### **Matriks peran**

| Kemampuan | Siswa | Guru | Peneliti/Validator |
| :---- | :---- | :---- | :---- |
| Mengerjakan materi, misi, kuis, refleksi | Ya (data sendiri) | Tidak | Ya, hanya lewat Mode Uji Validasi |
| Melihat progres dan hasil siswa | Hanya diri sendiri | Siswa di kelas yang diampu | Semua |
| Buka atau tutup sesi belajar | Tidak | Kelas yang diampu | Semua kelas |
| Materi tambahan (PDF, video, kuis) | Hanya melihat dan mengunduh untuk kelasnya | Membuat dan menerbitkan untuk kelas yang diampu | Semua |
| Ringkasan kelas (xlsx) | Tidak | Kelasnya | Semua kelas |
| Ekspor penuh dan jawaban lengkap, refleksi | Tidak | Tidak | Ya |
| Kelola akun dan konten misi | Tidak | Tidak | Ya |
| Mode Uji Validasi | Tidak | Tidak | Ya |

### **Tiga lapis pemeriksaan**

1. **Middleware**: mengarahkan pengguna tanpa sesi ke /masuk dan memblokir grup rute yang tidak sesuai peran (/guru/\*, /admin/\*).  
2. **Route Handler dan Server Component**: setiap handler memanggil ambilKonteks() (pengguna, peran, mode validasi, kelas) lalu memeriksa izin dan penguncian sebelum membaca atau menulis.  
3. **RLS di Postgres**: pertahanan terakhir bila ada bug di lapis atas, terutama agar siswa A tidak bisa membaca data siswa B walau memanggil API Supabase langsung (NFR-06).

### **Mode Uji Validasi (FR-26)**

* Disimpan di profiles.validation\_mode. Constraint CHECK di database menolak nilai true untuk peran selain peneliti\_validator.  
* Sakelar mengubah kolom lewat POST /api/admin/mode-validasi; nilai selalu dibaca dari database pada tiap request, bukan dari state peramban.  
* Saat aktif, ambilKonteks() mengembalikan bypassKunci \= true dan simpan \= false. Penguncian BR-02, BR-06, dan FR-30 dilewati; semua fungsi repo yang menulis ke tabel respons, progres, petunjuk, dan kuis menjadi no-op (BR-14).  
* Status jawaban selama mode ini dijaga di memori sesi peramban, sehingga validator tetap melihat umpan balik, petunjuk, dan pembahasan tanpa jejak di data siswa.  
* Indikator "Mode Uji Validasi aktif" selalu tampil di Top App Bar agar tidak lupa dimatikan.

## **5\. Desain Database**

Skema Postgres di Supabase terdiri dari 29 tabel dalam enam kelompok, memetakan sembilan kelompok data di PRD (Bagian 8). Konvensi: nama tabel snake\_case, kunci utama uuid, semua waktu timestamptz (UTC; UI menampilkan WIB), dan kolom rahasia hanya hidup di tabel \*\_kunci atau tabel tanpa policy RLS untuk klien.

| Kelompok | Tabel | Isi |
| :---- | :---- | :---- |
| Akun dan kelas | kelas, profiles, guru\_kelas, sesi\_belajar | Identitas, peran, mode validasi, sesi yang dibuka guru |
| Konten misi | misi, fase, aktivitas, aktivitas\_kunci, petunjuk, catatan\_belajar | Tiga misi, lima fase, aktivitas, kunci, petunjuk T1-T3, catatan belajar |
| Materi | materi\_bagian, materi\_cek, materi\_cek\_kunci | Lima bagian materi dan soal cek pemahaman (FR-30) |
| Data siswa | respons\_siswa, aktivitas\_progres, pemakaian\_petunjuk, progres\_materi, posisi\_terakhir, refleksi | Seluruh data penelitian BR-14 |
| Kuis | kuis\_soal, kuis\_kunci, kuis\_percobaan, kuis\_jawaban | Kuis akhir, percobaan pertama resmi |
| Materi tambahan | materi\_tambahan, materi\_tambahan\_kelas, kuis\_tambahan\_soal, kuis\_tambahan\_kunci, kuis\_tambahan\_hasil | PDF, video, dan kuis oleh guru (FR-27 sampai FR-29) |

![relasi tabel utama · 3 kelompok][image2]

relasi tabel utama · 3 kelompok

Semua tabel data siswa merujuk profiles lewat siswa\_id (garis kiri); tabel progres dan respons merujuk konten lewat aktivitas\_id, misi\_id, atau bagian\_id (garis kanan). posisi\_terakhir dan tabel materi tambahan tidak digambar agar peta tetap terbaca; definisinya ada di 5.3 dan 5.4.

### **5.1 Enum, akun, dan kelas**

create extension if not exists pgcrypto;

create type peran as enum ('siswa','guru','peneliti\_validator');  
create type fase\_pbl as enum ('orientasi','pengorganisasian','penyelidikan',  
                              'pengembangan\_solusi','analisis\_evaluasi');  
create type komponen\_ct as enum ('dekomposisi','pengenalan\_pola','abstraksi',  
                                 'desain\_algoritma','debugging');  
create type jenis\_interaksi as enum ('pilih\_tunggal','pilih\_ganda','susun\_urutan',  
                                     'sortir\_kolom','isian\_angka','tandai\_langkah','simulasi\_pilih');  
create type status\_aktivitas as enum ('berlangsung','selesai','dibantu');  
create type pemicu\_petunjuk as enum ('otomatis','diminta');

create table kelas (  
  id uuid primary key default gen\_random\_uuid(),  
  nama text not null unique,                 \-- mis. 'IX-A'  
  tahun\_ajaran text not null,  
  dibuat\_pada timestamptz not null default now()  
);

create table profiles (  
  id uuid primary key references auth.users(id) on delete cascade,  
  username text not null unique check (username \~ '^\[a-z0-9.\_-\]{3,32}\$'),  
  nama text not null,  
  kelas\_id uuid references kelas(id),  
  peran peran not null,  
  validation\_mode boolean not null default false,  
  is\_active boolean not null default true,  
  dibuat\_pada timestamptz not null default now(),  
  constraint siswa\_wajib\_kelas check (peran \<\> 'siswa' or kelas\_id is not null),  
  constraint validasi\_hanya\_peneliti check (validation\_mode \= false or peran \= 'peneliti\_validator')  
);

create table guru\_kelas (  
  guru\_id uuid references profiles(id) on delete cascade,  
  kelas\_id uuid references kelas(id) on delete cascade,  
  primary key (guru\_id, kelas\_id)  
);

create table sesi\_belajar (  
  kelas\_id uuid primary key references kelas(id) on delete cascade,  
  terbuka boolean not null default false,  
  diubah\_oleh uuid references profiles(id),  
  diubah\_pada timestamptz not null default now()  
);  
Data pribadi dibatasi pada nama dan kelas, sesuai BR-14: tidak ada email asli, nomor telepon, atau NISN di skema.

### **5.2 Konten misi dan materi**

create table misi (  
  id uuid primary key default gen\_random\_uuid(),  
  nomor smallint not null unique check (nomor between 1 and 3),  
  judul text not null,  
  konteks\_masalah text not null,  
  auto\_t1\_setelah\_salah smallint check (auto\_t1\_setelah\_salah in (1,2)),  
                                   \-- BR-07: Misi 1 \= 1, Misi 2 \= 2, Misi 3 \= null (hanya diminta)  
  terbit boolean not null default false  
);

create table fase (  
  id uuid primary key default gen\_random\_uuid(),  
  misi\_id uuid not null references misi(id) on delete cascade,  
  nomor smallint not null check (nomor between 1 and 5),  
  jenis fase\_pbl not null,  
  ct\_utama komponen\_ct\[\] not null,  
  unique (misi\_id, nomor)  
);

create table aktivitas (  
  id uuid primary key default gen\_random\_uuid(),  
  fase\_id uuid not null references fase(id) on delete cascade,  
  urutan smallint not null,  
  jenis jenis\_interaksi not null,  
  komponen\_ct komponen\_ct\[\] not null,  
  konten jsonb not null,                 \-- tanpa kunci; skema di Bagian 9  
  terbit boolean not null default false,  
  unique (fase\_id, urutan)  
);

\-- RAHASIA: RLS aktif, tanpa policy untuk klien  
create table aktivitas\_kunci (  
  aktivitas\_id uuid primary key references aktivitas(id) on delete cascade,  
  kunci jsonb not null,  
  pembahasan jsonb not null              \-- penjelasan langkah untuk BR-08  
);

\-- RAHASIA untuk T2 dan T3: dikirim hanya lewat API  
create table petunjuk (  
  aktivitas\_id uuid references aktivitas(id) on delete cascade,  
  tingkat smallint check (tingkat between 1 and 3),  
  isi text not null,  
  primary key (aktivitas\_id, tingkat)  
);

create table materi\_bagian (  
  id uuid primary key default gen\_random\_uuid(),  
  kode text not null unique,             \-- 'M-01' sampai 'M-05'  
  urutan smallint not null unique check (urutan between 1 and 5),  
  judul text not null,  
  isi\_md text not null,  
  jumlah\_kata integer not null check (jumlah\_kata \<= 200),   \-- FR-05  
  visual\_utama text not null,            \-- id komponen visual, tepat satu  
  unduhan\_path text,                     \-- PDF bagian ini (FR-31)  
  terbit boolean not null default false  
);

create table materi\_cek (                \-- soal cek pemahaman, FR-30 syarat (c)  
  id uuid primary key default gen\_random\_uuid(),  
  bagian\_id uuid not null unique references materi\_bagian(id) on delete cascade,  
  pertanyaan text not null,  
  opsi jsonb not null  
);

\-- RAHASIA  
create table materi\_cek\_kunci (  
  materi\_cek\_id uuid primary key references materi\_cek(id) on delete cascade,  
  opsi\_benar text not null  
);

### **5.3 Data siswa (data penelitian BR-14)**

create table respons\_siswa (  
  id uuid primary key default gen\_random\_uuid(),  
  siswa\_id uuid not null references profiles(id) on delete cascade,  
  aktivitas\_id uuid not null references aktivitas(id),   \-- tanpa CASCADE: data riset tidak ikut terhapus  
  percobaan\_ke smallint not null check (percobaan\_ke \>= 1),  
  jawaban jsonb not null,  
  benar boolean not null,  
  detail\_item jsonb,                     \-- penanda benar/keliru per item (BR-04)  
  dijawab\_pada timestamptz not null default now(),  
  durasi\_detik integer,                  \-- sejak aktivitas dibuka  
  id\_kiriman uuid not null unique,       \-- dibuat klien; kirim ulang tidak menggandakan (NFR-08)  
  unique (siswa\_id, aktivitas\_id, percobaan\_ke)  
);

create table aktivitas\_progres (  
  siswa\_id uuid references profiles(id) on delete cascade,  
  aktivitas\_id uuid references aktivitas(id),  
  status status\_aktivitas not null default 'berlangsung',   \-- 'dibantu' \= BR-08  
  jumlah\_salah smallint not null default 0,  
  tingkat\_tertinggi smallint not null default 0 check (tingkat\_tertinggi between 0 and 3),  
  dibuka\_pada timestamptz not null default now(),  
  selesai\_pada timestamptz,  
  primary key (siswa\_id, aktivitas\_id)  
);

create table pemakaian\_petunjuk (  
  id uuid primary key default gen\_random\_uuid(),  
  siswa\_id uuid not null references profiles(id) on delete cascade,  
  aktivitas\_id uuid not null references aktivitas(id),  
  tingkat smallint not null check (tingkat between 1 and 3),  
  pemicu pemicu\_petunjuk not null,       \-- otomatis (fading) atau diminta  
  setelah\_salah\_ke smallint not null,    \-- jumlah jawaban salah saat dibuka  
  dibuka\_pada timestamptz not null default now(),  
  unique (siswa\_id, aktivitas\_id, tingkat)  
);

create table progres\_materi (  
  siswa\_id uuid references profiles(id) on delete cascade,  
  bagian\_id uuid references materi\_bagian(id),  
  waktu\_aktif\_detik integer not null default 0,  
  heartbeat\_terakhir timestamptz,  
  gulir\_selesai boolean not null default false,       \-- FR-30 (b)  
  cek\_benar boolean not null default false,           \-- FR-30 (c)  
  dibaca\_pada timestamptz,                            \-- terisi saat ketiga syarat terpenuhi  
  primary key (siswa\_id, bagian\_id)  
);

create table posisi\_terakhir (            \-- tombol "Lanjutkan" (FR-02, NFR-08)  
  siswa\_id uuid primary key references profiles(id) on delete cascade,  
  jenis text not null check (jenis in ('materi','aktivitas','kuis')),  
  rujukan\_id uuid not null,  
  diubah\_pada timestamptz not null default now()  
);

create table refleksi (  
  id uuid primary key default gen\_random\_uuid(),  
  siswa\_id uuid not null references profiles(id) on delete cascade,  
  misi\_id uuid not null references misi(id),  
  skala\_keyakinan smallint not null check (skala\_keyakinan between 1 and 5),   \-- skala 1-5: usulan  
  langkah\_sulit text,  
  dibuat\_pada timestamptz not null default now(),  
  unique (siswa\_id, misi\_id)  
);  
Status fase dan misi tidak disimpan sebagai kolom; keduanya dihitung dari aktivitas\_progres dan refleksi lewat fungsi SQL (Bagian 7), sehingga tidak ada dua sumber kebenaran yang bisa saling bertentangan.

### **5.4 Kuis akhir dan materi tambahan**

create table kuis\_soal (  
  id uuid primary key default gen\_random\_uuid(),  
  urutan smallint not null unique,  
  komponen\_ct komponen\_ct\[\] not null,  
  jenis jenis\_interaksi not null,  
  konten jsonb not null,  
  terbit boolean not null default false  
);

\-- RAHASIA  
create table kuis\_kunci (  
  kuis\_soal\_id uuid primary key references kuis\_soal(id) on delete cascade,  
  kunci jsonb not null  
);

create table kuis\_percobaan (  
  id uuid primary key default gen\_random\_uuid(),  
  siswa\_id uuid not null references profiles(id) on delete cascade,  
  percobaan\_ke smallint not null check (percobaan\_ke \>= 1),  
  mulai\_pada timestamptz not null default now(),  
  kirim\_pada timestamptz,  
  jumlah\_soal smallint,  
  jumlah\_benar smallint,  
  nilai smallint check (nilai between 0 and 100),  
  ringkasan\_ct jsonb,                    \-- benar/total per komponen CT (FR-20)  
  draf jsonb,                            \-- jawaban sementara, simpan otomatis (NFR-03)  
  resmi boolean generated always as (percobaan\_ke \= 1\) stored,  
  unique (siswa\_id, percobaan\_ke)  
);

create table kuis\_jawaban (  
  percobaan\_id uuid references kuis\_percobaan(id) on delete cascade,  
  soal\_id uuid references kuis\_soal(id),  
  jawaban jsonb not null,  
  benar boolean not null,  
  primary key (percobaan\_id, soal\_id)  
);

create view v\_kuis\_nilai with (security\_invoker \= true) as  
select siswa\_id,  
       max(nilai) filter (where percobaan\_ke \= 1\) as nilai\_resmi,  
       max(nilai) filter (where percobaan\_ke \> 1\) as nilai\_latihan\_terbaik  
from kuis\_percobaan  
where kirim\_pada is not null  
group by siswa\_id;

create table materi\_tambahan (  
  id uuid primary key default gen\_random\_uuid(),  
  jenis text not null check (jenis in ('pdf','video','kuis')),  
  judul text not null,  
  keterangan text,  
  storage\_path text,                     \-- jenis pdf  
  ukuran\_byte integer check (ukuran\_byte \<= 10485760),     \-- 10 MB (FR-27)  
  video\_url text,                        \-- jenis video (FR-28)  
  bagian\_syarat\_id uuid references materi\_bagian(id),      \-- unduhan terkunci sampai bagian dibaca (FR-31)  
  status text not null default 'draf' check (status in ('draf','terbit')),  
  dibuat\_oleh uuid not null references profiles(id),  
  dibuat\_pada timestamptz not null default now(),  
  check ((jenis \= 'pdf' and storage\_path is not null)  
      or (jenis \= 'video' and video\_url is not null)  
      or jenis \= 'kuis')  
);

create table materi\_tambahan\_kelas (  
  materi\_id uuid references materi\_tambahan(id) on delete cascade,  
  kelas\_id uuid references kelas(id) on delete cascade,  
  primary key (materi\_id, kelas\_id)  
);

create table kuis\_tambahan\_soal (  
  id uuid primary key default gen\_random\_uuid(),  
  materi\_id uuid not null references materi\_tambahan(id) on delete cascade,  
  urutan smallint not null,  
  pertanyaan text not null,  
  opsi jsonb not null,  
  unique (materi\_id, urutan)  
);

\-- RAHASIA  
create table kuis\_tambahan\_kunci (  
  soal\_id uuid primary key references kuis\_tambahan\_soal(id) on delete cascade,  
  opsi\_benar text not null  
);

create table kuis\_tambahan\_hasil (        \-- bukan data uji efektivitas (Bagian "Fitur tambahan" PRD)  
  id uuid primary key default gen\_random\_uuid(),  
  materi\_id uuid not null references materi\_tambahan(id),  
  siswa\_id uuid not null references profiles(id) on delete cascade,  
  jawaban jsonb not null,  
  nilai smallint not null check (nilai between 0 and 100),  
  dikirim\_pada timestamptz not null default now()  
);

### **5.5 Catatan belajar dan indeks**

Catatan belajar dibuat setelah semua tabel soal agar kunci asingnya valid. Satu baris mewakili satu pilihan salah; tepat satu kolom rujukan soal terisi.

\-- RAHASIA: dikirim hanya sebagai bagian umpan balik jawaban salah (BR-09)  
create table catatan\_belajar (  
  id uuid primary key default gen\_random\_uuid(),  
  aktivitas\_id uuid references aktivitas(id) on delete cascade,  
  kuis\_soal\_id uuid references kuis\_soal(id) on delete cascade,  
  materi\_cek\_id uuid references materi\_cek(id) on delete cascade,  
  kuis\_tambahan\_soal\_id uuid references kuis\_tambahan\_soal(id) on delete cascade,  
  opsi\_id text not null,                 \-- id pilihan salah, atau 'item:\<id\>' untuk soal multi-item  
  miskonsepsi text not null,  
  penjelasan text not null,  
  materi\_bagian\_id uuid references materi\_bagian(id),     \-- tautan bagian materi (FR-19)  
  check (num\_nonnulls(aktivitas\_id, kuis\_soal\_id, materi\_cek\_id, kuis\_tambahan\_soal\_id) \= 1\)  
);  
create unique index catatan\_aktivitas\_uq on catatan\_belajar (aktivitas\_id, opsi\_id) where aktivitas\_id is not null;  
create unique index catatan\_kuis\_uq      on catatan\_belajar (kuis\_soal\_id, opsi\_id) where kuis\_soal\_id is not null;  
create unique index catatan\_cek\_uq       on catatan\_belajar (materi\_cek\_id, opsi\_id) where materi\_cek\_id is not null;  
create unique index catatan\_tambahan\_uq  on catatan\_belajar (kuis\_tambahan\_soal\_id, opsi\_id) where kuis\_tambahan\_soal\_id is not null;

create index on profiles (kelas\_id);  
create index on aktivitas (fase\_id, urutan);  
create index on respons\_siswa (siswa\_id, aktivitas\_id);  
create index on aktivitas\_progres (siswa\_id, status);  
create index on pemakaian\_petunjuk (siswa\_id);  
create index on kuis\_percobaan (siswa\_id);

### **5.6 Catatan desain**

* Konten yang sudah dijawab siswa tidak dihapus; cukup terbit \= false. Kunci dan isi aktivitas yang sudah punya respons dikunci lewat pemeriksaan di aplikasi dan trigger, agar data penelitian tidak berubah makna di tengah uji coba. Kuis tambahan memakai aturan yang sama (FR-29): trigger menolak ubah atau hapus soal bila kuis\_tambahan\_hasil untuk materi itu sudah ada.  
* Nilai kuis dibulatkan ke bawah dengan aritmetika bilangan bulat: floor(jumlah\_benar \* 100 / jumlah\_soal) (BR-11), bukan desimal, supaya tidak ada galat pembulatan.  
* Percobaan kuis pertama otomatis resmi lewat kolom resmi; percobaan berikutnya hanya muncul di nilai\_latihan\_terbaik (BR-11, Bagian 13 butir 4 PRD).  
* Tidak ada kolom is\_validation pada tabel data siswa karena interaksi Mode Uji Validasi memang tidak pernah ditulis (BR-14).

## **6\. Keamanan Data: RLS, Kunci Jawaban, dan Storage**

Semua tabel memakai RLS. Siswa hanya bisa membaca data dirinya, tidak ada klien yang bisa menulis, dan tabel rahasia tidak punya policy sama sekali sehingga hanya server (service role) yang bisa membacanya.

### **Prinsip**

1. **Tulis hanya lewat server.** Tidak ada policy insert, update, atau delete untuk authenticated. Siswa tidak bisa menyisipkan respons atau mengubah progres lewat API Supabase langsung, sehingga aturan penguncian, petunjuk, dan penilaian tidak bisa dilewati.  
2. **Konten dilayani server.** Siswa tidak punya policy baca pada misi, fase, aktivitas, materi\_bagian, materi\_cek, dan kuis\_soal. Server mengirim konten hanya setelah memeriksa penguncian, sehingga misi terkunci tidak terbuka walau alamat atau ID ditebak (FR-03, FR-09).  
3. **Kunci dan catatan tidak pernah ke peramban.** aktivitas\_kunci, kuis\_kunci, materi\_cek\_kunci, kuis\_tambahan\_kunci, petunjuk, dan catatan\_belajar hanya dibaca server; isinya masuk respons API pada saat yang sah saja (FR-21).  
4. **Hak minimum di level SQL.** Selain RLS, hak tabel dicabut lalu diberikan per tabel.

revoke all on all tables in schema public from anon, authenticated;  
\-- lalu per tabel yang memang dibaca klien:  
grant select on aktivitas\_progres, pemakaian\_petunjuk, progres\_materi, refleksi,  
               respons\_siswa, kuis\_percobaan, kuis\_jawaban, profiles, v\_kuis\_nilai,  
               materi\_tambahan, sesi\_belajar to authenticated;

### **Fungsi bantu**

create function auth\_peran() returns peran  
language sql stable security definer set search\_path \= public as  
\$\$ select peran from profiles where id \= auth.uid() and is\_active \$\$;

create function kelas\_siswa(s uuid) returns uuid  
language sql stable security definer set search\_path \= public as  
\$\$ select kelas\_id from profiles where id \= s \$\$;

create function guru\_mengampu(k uuid) returns boolean  
language sql stable security definer set search\_path \= public as  
\$\$ select exists (select 1 from guru\_kelas where guru\_id \= auth.uid() and kelas\_id \= k) \$\$;

### **Pola policy (contoh respons\_siswa)**

alter table respons\_siswa enable row level security;

create policy respons\_baca on respons\_siswa for select to authenticated using (  
  siswa\_id \= auth.uid()  
  or auth\_peran() \= 'peneliti\_validator'  
);  
\-- Guru tidak membaca jawaban mentah; guru memakai ringkasan (BR-01, FR-24).

### **Hak baca per tabel**

| Tabel | Siswa | Guru | Peneliti/Validator |
| :---- | :---- | :---- | :---- |
| profiles | Baris sendiri | Dirinya dan siswa di kelas yang diampu | Semua |
| sesi\_belajar | Kelasnya | Kelas yang diampu | Semua |
| aktivitas\_progres, pemakaian\_petunjuk, progres\_materi | Sendiri | Siswa di kelas yang diampu | Semua |
| kuis\_percobaan, v\_kuis\_nilai, refleksi | Sendiri | Siswa di kelas yang diampu | Semua |
| respons\_siswa, kuis\_jawaban | Sendiri | Tidak ada | Semua |
| posisi\_terakhir | Sendiri | Tidak ada | Semua |
| materi\_tambahan dan turunannya | Yang terbit untuk kelasnya | Milik sendiri dan kelas yang diampu | Semua |
| Tabel konten (misi, fase, aktivitas, materi\_\*, kuis\_soal) | Tidak ada (lewat API) | Pratinjau konten terbit | Semua |
| Tabel rahasia (\*\_kunci, petunjuk, catatan\_belajar) | Tidak ada | Tidak ada | Tidak ada (lewat API admin) |

Peneliti/validator mengubah konten misi lewat endpoint admin yang memeriksa peran lalu memakai service role; peran itu sendiri tidak diberi akses tulis langsung ke tabel.

### **Berkas unduhan (Supabase Storage)**

* Bucket materi-privat berstatus privat, file\_size\_limit 10 MB, hanya application/pdf. Tidak ada policy Storage untuk klien.  
* **Unggah:** fungsi serverless Netlify punya batas ukuran payload sekitar 6 MB (verifikasi di dokumentasi Netlify), jadi PDF sampai 10 MB tidak boleh lewat Route Handler. Alurnya: .../pdf/mulai memeriksa guru dan kelas lalu mengembalikan createSignedUploadUrl; peramban mengunggah langsung ke Storage; .../pdf/selesai memeriksa ukuran dan tipe dari metadata, menyisipkan baris materi\_tambahan, dan menghapus objek bila melanggar batas (FR-27).  
* **Unduh:** GET /api/unduhan/\[id\] memeriksa kelas dan syarat baca FR-31, lalu mengembalikan createSignedUrl(path, 60\) (berlaku 60 detik).

### **Pengujian kebocoran (otomatis)**

* Tes Playwright mencegat semua respons jaringan pada alur siswa dan memastikan tidak ada properti kunci, opsi\_benar, pembahasan, atau isi petunjuk T2/T3 sebelum syaratnya terpenuhi (FR-21).  
* Tes SQL (pgTAP) menjalankan query sebagai siswa A terhadap data siswa B untuk setiap tabel dan mengharapkan nol baris (NFR-06).  
* Tes yang sama memastikan insert langsung ke respons\_siswa dengan token siswa ditolak.

## **7\. Logika Bisnis di Server**

Semua aturan BR dihitung di lib/engine (fungsi murni, mudah diuji unit) dan dipanggil dari Route Handler. Setiap jawaban mengubah beberapa tabel sekaligus, jadi perubahannya dijalankan dalam satu fungsi Postgres (rpc) agar atomik: respons, progres aktivitas, dan pemakaian petunjuk tidak pernah setengah tersimpan.

### **7.1 Penguncian (BR-02, BR-03, FR-03, FR-09)**

| Objek | Terbuka bila | Selesai bila |
| :---- | :---- | :---- |
| Aktivitas | Aktivitas sebelumnya di fase yang sama selesai (urutan urutan; usulan) | Status selesai atau dibantu |
| Fase n | n \= 1 pada misi yang terbuka, atau fase n-1 selesai | Semua aktivitas terbit di fase itu selesai |
| Misi m | m \= 1, atau misi m-1 selesai | Fase 5 selesai dan baris refleksi ada |
| Materi M-01, M-02 | Selalu | Tiga syarat FR-30 terpenuhi |
| Materi M-03 sampai M-05 | Bagian sebelumnya sudah dibaca (FR-05, FR-30) | Tiga syarat FR-30 terpenuhi |
| Kuis akhir | Tiga misi selesai (BR-11, FR-18) | Percobaan dikirim |

Status dihitung ulang di server pada setiap request, bukan disimpan sebagai kolom. Fungsi SQL berikut hanya boleh dipanggil oleh server:

create function status\_fase(p\_siswa uuid)  
returns table (misi\_nomor smallint, fase\_nomor smallint, selesai boolean)  
language sql stable security definer set search\_path \= public as \$\$  
  select m.nomor, f.nomor,  
         bool\_and(coalesce(ap.status in ('selesai','dibantu'), false))  
  from misi m  
  join fase f on f.misi\_id \= m.id  
  join aktivitas a on a.fase\_id \= f.id and a.terbit  
  left join aktivitas\_progres ap on ap.siswa\_id \= p\_siswa and ap.aktivitas\_id \= a.id  
  where m.terbit  
  group by m.nomor, f.nomor  
\$\$;  
revoke execute on function status\_fase(uuid) from public, anon, authenticated;  
Akses ke objek terkunci mengembalikan 403 TERKUNCI dengan alasan dan syarat yang belum terpenuhi, juga saat alamat dipanggil langsung.

### **7.2 Penilaian jawaban (BR-04)**

Satu evaluator per jenis interaksi, semuanya di server. Jawaban salah pada soal multi-item tetap dihitung satu kali salah, tetapi detail\_item memuat penanda tiap item (FR-10).

| Jenis | Benar bila | Penanda per item |
| :---- | :---- | :---- |
| pilih\_tunggal | ID pilihan sama dengan kunci | Tidak ada |
| pilih\_ganda | Himpunan ID terpilih sama persis | Tepat / keliru per pilihan |
| susun\_urutan | Urutan sama persis | Posisi tepat / keliru per butir |
| sortir\_kolom | Setiap butir ada di kolom yang benar | Tepat / keliru per butir |
| isian\_angka | Nilai dalam toleransi **dan** satuan ada di daftar sinonim | nilai\_benar dan satuan\_benar terpisah |
| tandai\_langkah | Himpunan langkah keliru sama dan perbaikan tiap langkah benar | Per langkah |
| simulasi\_pilih | Pernyataan terpilih sama dengan kunci; kunci hanya berisi pernyataan yang memuat gaya dan luas sekaligus (FR-11) | Tidak ada |

**Normalisasi isian angka** (BR-04, FR-12): potong spasi; bila ada koma, koma adalah desimal dan titik dibuang sebagai pemisah ribuan; bila hanya ada titik, titik adalah desimal, kecuali polanya ^\[1-9\]\\d{0,2}(\\.\\d{3})+\$ (misalnya 1.500), yang dibaca sebagai ribuan. Hasilnya dibandingkan dengan nilai kunci dalam toleransi (default 0, bilangan pecahan dibandingkan dengan galat relatif 1e-9). Kasus uji wajib: 0,02, 0.02, 1.500, 1.500,5, 2e3 (ditolak).

**Normalisasi satuan**: huruf kecil, spasi dibuang, ² dan ^2 dibaca 2. Daftar sinonim ada di kunci, misalnya \["pa","pascal","n/m2"\]. Kapitalisasi diabaikan karena yang dinilai pemahaman satuan, bukan ejaan simbol.

### **7.3 Mesin petunjuk (BR-05 sampai BR-08, FR-14 sampai FR-17)**

Keadaan per siswa dan aktivitas: jumlah\_salah, tingkat\_tertinggi (0 sampai 3), status. Aturan fading memakai misi.auto\_t1\_setelah\_salah.

| Aturan | Perilaku |
| :---- | :---- |
| T1 | Dapat diminta kapan saja |
| T2 dan T3 | Hanya bila jumlah\_salah \>= 1, dan harus berurutan (T2 setelah T1, T3 setelah T2) |
| Fading otomatis | Misi 1: T1 muncul setelah salah ke-1. Misi 2: setelah salah ke-2. Misi 3: tidak pernah otomatis. Dicatat pemicu \= otomatis |
| Dibantu | Bila jumlah\_salah \>= 3 **dan** T3 sudah dibuka: server mengirim pembahasan langkah, status menjadi dibantu, siswa lanjut |
| Isi petunjuk | Tidak ada tingkat yang memuat jawaban akhir (divalidasi saat terbit, 7.6) |

// lib/engine/petunjuk.ts (fungsi murni, tanpa akses database)  
export function setelahJawaban(k: Keadaan, benar: boolean, misi: { autoT1Setelah: 1 \| 2 \| null }) {  
  if (k.status \!== 'berlangsung') throw new Galat('SUDAH\_SELESAI');  
  if (benar) return { ...k, status: 'selesai', bukaOtomatis: null, pembahasan: false };

  const salah \= k.jumlahSalah \+ 1;  
  const bukaOtomatis \=  
    misi.autoT1Setelah \!== null && salah \>= misi.autoT1Setelah && k.tingkatTertinggi \< 1 ? 1 : null;  
  const tingkat \= bukaOtomatis ?? k.tingkatTertinggi;  
  const dibantu \= salah \>= 3 && tingkat \=== 3;  
  return { jumlahSalah: salah, tingkatTertinggi: tingkat,  
           status: dibantu ? 'dibantu' : 'berlangsung', bukaOtomatis, pembahasan: dibantu };  
}

export function setelahMintaPetunjuk(k: Keadaan, t: 1 \| 2 \| 3\) {  
  if (t \<= k.tingkatTertinggi) return { ...k, baru: false };          // idempoten  
  if (t \!== k.tingkatTertinggi \+ 1\) throw new Galat('PETUNJUK\_BERURUTAN');  
  if (t \>= 2 && k.jumlahSalah \< 1\) throw new Galat('PETUNJUK\_TERKUNCI');  
  const dibantu \= t \=== 3 && k.jumlahSalah \>= 3;  
  return { ...k, tingkatTertinggi: t, status: dibantu ? 'dibantu' : k.status,  
           baru: true, pembahasan: dibantu };  
}  
Setelah aktivitas selesai atau dibantu, ia hanya bisa ditinjau (jawaban lagi ditolak 409 SUDAH\_SELESAI). Umpan balik pada jawaban salah selalu disertai catatan belajar milik pilihan yang dipilih (BR-09), tanpa membuka jawaban.

### **7.4 Kuis akhir (BR-11, FR-18 sampai FR-21)**

1. mulai: periksa tiga misi selesai. Bila ada percobaan belum dikirim, lanjutkan percobaan itu; bila tidak, buat percobaan baru (percobaan\_ke \= terbesar \+ 1). Soal dikirim tanpa kunci.  
2. Selama mengerjakan, jawaban sementara disimpan otomatis ke kuis\_percobaan.draf (NFR-03).  
3. kirim: server memuat kuis\_kunci, menilai tiap soal, menulis kuis\_jawaban, lalu menghitung nilai \= floor(jumlah\_benar \* 100 / jumlah\_soal) dengan bilangan bulat.  
4. ringkasan\_ct: benar dan total per komponen CT (soal berkomponen ganda dihitung di tiap komponennya); komponen dengan persentase terendah ditandai lemah (FR-20).  
5. Respons berisi penjelasan tiap jawaban, catatan belajar untuk pilihan salah dengan tautan ke bagian materi (FR-19), dan baru pada saat itu pilihan benar diungkap.  
6. Percobaan ke-1 bertanda resmi; percobaan berikutnya hanya memperbarui nilai\_latihan\_terbaik.

### **7.5 Syarat bagian materi dibaca (FR-30, FR-31)**

* **Batas waktu**: batas\_detik \= ceil(0.4 × (jumlah\_kata / 200\) × 60\) \= ceil(0.12 × jumlah\_kata). Bagian 200 kata menghasilkan 24 detik.  
* **Waktu aktif**: klien mengirim heartbeat tiap 15 detik (waktu dikumpulkan di klien, demi kuota fungsi Netlify) hanya bila tab terlihat (Page Visibility API) dan ada interaksi dalam 30 detik terakhir (usulan). Server menambahkan min(selisih sejak heartbeat terakhir, 20\) detik, sehingga banyak tab atau skrip tidak menggelembungkan waktu.  
* **Gulir**: IntersectionObserver pada penanda akhir bagian memicu gulir; server menolaknya bila waktu aktif masih nol.  
* **Soal cek**: boleh diulang, memuat catatan belajar; benar satu kali sudah cukup.  
* dibaca\_pada diisi server tepat saat ketiga syarat terpenuhi; ketiganya tercatat per bagian (FR-30). Tombol unduh terkunci sebelum itu dan menampilkan syarat yang belum dipenuhi (FR-31).

### **7.6 Sesi belajar dan validasi konten**

* **Sesi ditutup guru** (PRD hanya menyebut guru dapat mengaktifkan atau menutup sesi): usulan perilakunya, semua endpoint belajar (materi, jawaban, petunjuk, kuis) mengembalikan 423 SESI\_DITUTUP, sedangkan beranda dan progres tetap bisa dilihat. Peneliti/validator tidak terikat sesi.  
* **Pemeriksaan sebelum terbit** (POST /api/admin/konten/periksa, juga menjadi gerbang saat terbit \= true): tiap misi punya lima fase; fase 5 memuat minimal dua jenis kesalahan berbeda (BR-10); tiap aktivitas punya petunjuk T1 sampai T3; tiap pilihan salah punya catatan belajar; teks petunjuk tidak memuat nilai kunci isian angka; materi maksimal 200 kata dengan tepat satu visual (FR-05), dipecah per layar dengan pemisah \--- di isi\_md, peringatan di atas 60 kata per layar dan galat di atas 80 kata (NFR-05; ambang galat usulan); kuis mewakili tiap komponen CT minimal satu soal (FR-18).

## **8\. Spesifikasi API**

API berupa Route Handler Next.js di /api, berformat JSON, dengan sesi lewat cookie. Halaman memuat data lewat Server Component yang memakai repo dan engine yang sama, jadi aturan hanya ditulis sekali. Semua respons memakai Cache-Control: no-store.

Urutan tiap handler: ambilKonteks() → validasi Zod → izin dan sesi belajar → penguncian → engine → repo.

### **Format respons dan kode galat**

{ "ok": true,  "data": { } }  
{ "ok": false, "error": { "kode": "TERKUNCI", "pesan": "Selesaikan Fase 2 lebih dulu.", "rincian": { } } }

| HTTP | Kode | Kapan |
| :---- | :---- | :---- |
| 400 | VALIDASI | Bentuk request atau jawaban tidak sesuai skema |
| 401 | TIDAK\_MASUK | Tidak ada sesi, atau akun nonaktif |
| 403 | DILARANG | Peran tidak berhak atas endpoint atau data itu |
| 403 | TERKUNCI | Misi, fase, aktivitas, materi, kuis, atau unduhan belum terbuka; rincian memuat syarat yang belum terpenuhi |
| 403 | PETUNJUK\_TERKUNCI | T2/T3 diminta sebelum ada jawaban salah (BR-06) |
| 404 | TIDAK\_ADA | Objek tidak ada atau tidak terlihat oleh pemanggil |
| 409 | PETUNJUK\_BERURUTAN | Tingkat petunjuk diminta melompati tingkat sebelumnya |
| 409 | SUDAH\_SELESAI | Aktivitas sudah selesai atau dibantu |
| 409 | DUPLIKAT | Dua kiriman bersamaan untuk percobaan yang sama (bentrok unique) |
| 413 | BERKAS\_TERLALU\_BESAR | PDF melebihi 10 MB |
| 423 | SESI\_DITUTUP | Guru menutup sesi belajar kelas itu (7.6) |
| 429 | TERLALU\_SERING | Batas laju terlampaui (login, jawaban) |

### **Endpoint siswa**

| Endpoint | Fungsi | Aturan utama |
| :---- | :---- | :---- |
| POST /api/auth/masuk, POST /api/auth/keluar | Masuk dan keluar | FR-01 |
| GET /api/beranda | Sapaan, ringkasan progres, target tombol Lanjutkan | FR-02; siswa baru diarahkan ke petunjuk penggunaan |
| GET /api/peta | Status tiap misi, fase, materi, kuis | FR-03, BR-02 |
| GET /api/materi/\[kode\] | Isi bagian materi, status baca | M-01, M-02 terbuka; lainnya sesuai 7.1 |
| POST /api/materi/\[kode\]/heartbeat | Tambah waktu aktif | 7.5 |
| POST /api/materi/\[kode\]/gulir | Tandai sampai akhir | 7.5 |
| POST /api/materi/\[kode\]/cek | Jawab soal cek pemahaman | Boleh diulang |
| GET /api/misi/\[nomor\] | Konteks masalah, status fase dan aktivitas | Terkunci → 403 |
| GET /api/aktivitas/\[id\] | Konten aktivitas tanpa kunci, status, petunjuk yang sudah terbuka | Penguncian 7.1 |
| POST /api/aktivitas/\[id\]/jawab | Kirim jawaban | 7.2, 7.3 |
| POST /api/aktivitas/\[id\]/petunjuk | Minta petunjuk {tingkat} | 7.3 |
| POST /api/misi/\[nomor\]/refleksi | Simpan refleksi, menyelesaikan misi | BR-03, BR-12 |
| POST /api/kuis/mulai | Mulai atau lanjutkan percobaan | 7.4 |
| PUT /api/kuis/\[percobaanId\]/draf | Simpan jawaban sementara | NFR-03 |
| POST /api/kuis/\[percobaanId\]/kirim | Nilai di server | BR-11, FR-21 |
| GET /api/progres | Progres per komponen CT dan bagian yang dibantu | FR-23 |
| GET /api/tambahan, GET /api/unduhan/\[id\] | Daftar materi tambahan, tautan unduh sementara | FR-27, FR-31 |

### **Endpoint guru**

| Endpoint | Fungsi | Aturan utama |
| :---- | :---- | :---- |
| GET /api/guru/siswa | Daftar siswa kelas, status misi, nilai kuis, jumlah petunjuk, penanda dibantu, status baca | FR-24; hanya kelas yang diampu |
| GET /api/guru/ringkasan.xlsx | Ringkasan kelas ke Excel | FR-24; tanpa jawaban lengkap dan refleksi |
| PUT /api/guru/sesi/\[kelasId\] | Buka atau tutup sesi {terbuka} | Kelas yang diampu |
| POST /api/guru/tambahan/pdf/mulai, .../selesai | Unggah PDF lewat signed upload URL | FR-27, 6 |
| POST /api/guru/tambahan/video | Tambah video dari tautan | FR-28; tautan tidak valid → 400 |
| POST /api/guru/tambahan/kuis, PATCH .../\[id\]/terbit | Buat kuis (draf) lalu terbitkan | FR-29; tidak bisa diubah setelah ada hasil |

### **Endpoint peneliti/validator**

| Endpoint | Fungsi | Aturan utama |
| :---- | :---- | :---- |
| POST /api/admin/akun/massal | Buat akun dari daftar nama | FR-25; mengembalikan xlsx kredensial |
| PATCH /api/admin/akun/\[id\] | Ubah kelas, peran, aktif, atur ulang kata sandi |  |
| POST /api/admin/mode-validasi | Aktif atau nonaktif {aktif} | FR-26 |
| PUT /api/admin/konten/\[jenis\]/\[id\] | Ubah misi, aktivitas, petunjuk, materi, kuis | Ditolak bila sudah ada respons (5.6) |
| POST /api/admin/konten/periksa | Jalankan pemeriksaan sebelum terbit | 7.6 |
| GET /api/admin/ekspor.xlsx | Ekspor seluruh data penelitian | FR-25, bagian 11 |

### **Contoh: kirim jawaban**

POST /api/aktivitas/{id}/jawab

{ "id\_kiriman": "0f8c6d52-7a1e-4b0e-9a64-3c2d1b7e5a10",  
  "jawaban": { "nilai": "0,02", "satuan": "cm2" }, "durasi\_detik": 48 }  
Respons untuk jawaban salah pada Misi 1 (T1 muncul otomatis; tidak ada kunci di dalamnya):

{ "ok": true, "data": {  
  "benar": false,  
  "status": "berlangsung",  
  "jumlah\_salah": 1,  
  "umpan\_balik": "Angkanya sudah tepat, tetapi satuannya belum sesuai dengan luas dalam m2.",  
  "detail\_item": { "nilai\_benar": true, "satuan\_benar": false },  
  "catatan\_belajar": {  
    "miskonsepsi": "Satuan luas belum disesuaikan dengan satuan pada rumus.",  
    "penjelasan": "Pascal berasal dari newton per meter persegi.",  
    "materi": { "kode": "M-04", "judul": "Persamaan dan Satuan" }  
  },  
  "petunjuk\_otomatis": { "tingkat": 1, "isi": "..." },  
  "dapat\_diminta": \[2\],  
  "pembahasan": null  
} }  
dapat\_diminta memberi tahu UI tingkat mana yang boleh dibuka sekarang; UI tidak menebak aturannya sendiri. Bila id\_kiriman yang sama datang lagi (kirim ulang otomatis, NFR-08), server mengembalikan hasil pertama dan tidak menghitung salah dua kali.

## **9\. Skema Konten Aktivitas**

Tujuh jenis interaksi dipakai bersama oleh aktivitas misi, soal kuis, dan soal cek materi. Tiap jenis punya tiga bentuk JSON: konten (dikirim ke peramban, tanpa kunci), kunci (hanya di server), dan jawaban (dikirim siswa). Semuanya divalidasi dengan Zod, baik saat konten dimuat maupun saat jawaban masuk.

| Jenis | konten | kunci | jawaban |
| :---- | :---- | :---- | :---- |
| pilih\_tunggal | pertanyaan, opsi\[{id,teks}\] | benar: id | {pilihan: id} |
| pilih\_ganda | pertanyaan, opsi\[\] | benar: \[id\] | {pilihan: \[id\]} |
| susun\_urutan | instruksi, butir\[{id,teks}\] | urutan: \[id\] | {urutan: \[id\]} |
| sortir\_kolom | instruksi, butir\[\], kolom\[{id,label}\] | peta: {butirId: kolomId} | {peta: {butirId: kolomId}} |
| isian\_angka | instruksi, label, satuan\_dikunci? | nilai, toleransi, satuan: \[sinonim\] | {nilai: string, satuan: string} |
| tandai\_langkah | soal, langkah\[{id,teks,perbaikan\[\]}\], hitung\_ulang | keliru, perbaikan, jenis\_kesalahan, hitung\_ulang | {keliru: \[id\], perbaikan: {id: id}, hitung\_ulang: {nilai, satuan}} |
| simulasi\_pilih | sim{gaya,luas,skenario\[\]}, pertanyaan, pernyataan\[\] | benar: \[id\] | {pilihan: \[id\]} |

Aturan umum konten:

* Teks polos; rumus memakai KaTeX dengan pola \$...\$. HTML mentah tidak diizinkan, sehingga konten tidak bisa menyuntikkan skrip.  
* id opsi dan butir berupa slug pendek (^\[a-z0-9\_-\]{1,16}\$), tidak mengungkap posisi benar (hindari benar1).  
* Urutan opsi dan butir diacak di server per tampilan; urutan acak itu tidak perlu disimpan karena penilaian memakai ID.  
* Tiap pilihan salah (atau tiap item salah, item:\<id\>) wajib punya baris catatan\_belajar (BR-09, FR-19).  
* Tiap aktivitas punya pembahasan pada aktivitas\_kunci untuk status dibantu (BR-08).

### **Skema Zod (ringkas)**

const Id    \= z.string().regex(/^\[a-z0-9\_-\]{1,16}\$/);  
const Butir \= z.object({ id: Id, teks: z.string().min(1).max(300) });

export const KontenAktivitas \= z.discriminatedUnion('jenis', \[  
  z.object({ jenis: z.literal('pilih\_tunggal'), pertanyaan: z.string().max(400),  
             opsi: z.array(Butir).min(2).max(6) }),  
  z.object({ jenis: z.literal('susun\_urutan'), instruksi: z.string().max(300),  
             butir: z.array(Butir).min(3).max(8) }),  
  z.object({ jenis: z.literal('sortir\_kolom'), instruksi: z.string().max(300),  
             butir: z.array(Butir).min(3).max(10),  
             kolom: z.array(z.object({ id: Id, label: z.string() })).min(2).max(4) }),  
  z.object({ jenis: z.literal('isian\_angka'), instruksi: z.string().max(300),  
             label: z.string().max(80), satuan\_dikunci: z.string().optional() }),  
  // ... pilih\_ganda, tandai\_langkah, simulasi\_pilih mengikuti tabel di atas  
\]);

export const KunciIsianAngka \= z.object({  
  nilai: z.number(), toleransi: z.number().min(0).default(0),  
  satuan: z.array(z.string().min(1)).min(1),  
});

### **Contoh lengkap: tandai\_langkah (fase 5, debugging)**

Contoh ini hanya memperlihatkan bentuk data; konteks soal final harus berbeda dari tes diagnostik, pretest, dan posttest (BR-13). Contoh ini memuat dua jenis kesalahan berbeda, sesuai BR-10.

konten (dikirim ke peramban):

{ "jenis": "tandai\_langkah",  
  "soal": "Sebuah balok bergaya tekan 600 N berada di alas seluas 0,02 m2. Periksa langkah penyelesaiannya.",  
  "langkah": \[  
    { "id": "l1", "teks": "Diketahui F \= 600 N dan A \= 0,02 m2.", "perbaikan": \[\] },  
    { "id": "l2", "teks": "Rumus yang dipakai P \= F / A.",       "perbaikan": \[\] },  
    { "id": "l3", "teks": "P \= 600 / 0,02 \= 3.000",  
      "perbaikan": \[ { "id": "p3a", "teks": "P \= 600 / 0,02 \= 12" },  
                     { "id": "p3b", "teks": "P \= 600 / 0,02 \= 30.000" } \] },  
    { "id": "l4", "teks": "Jadi tekanannya 3.000 N.",  
      "perbaikan": \[ { "id": "p4a", "teks": "Satuan tekanan adalah Pa" },  
                     { "id": "p4b", "teks": "Satuan tekanan adalah N" } \] }  
  \],  
  "hitung\_ulang": { "label": "Tekanan yang benar", "satuan\_dikunci": null }  
}  
kunci (hanya server, tabel aktivitas\_kunci):

{ "keliru": \["l3", "l4"\],  
  "perbaikan": { "l3": "p3b", "l4": "p4a" },  
  "jenis\_kesalahan": { "l3": "hasil\_hitung\_salah", "l4": "satuan\_keliru" },  
  "hitung\_ulang": { "nilai": 30000, "toleransi": 0, "satuan": \["pa", "pascal", "n/m2"\] } }  
Nilai jenis\_kesalahan yang sah: rumus\_terbalik, luas\_keliru, satuan\_keliru, hasil\_hitung\_salah (BR-10). Pemeriksaan sebelum terbit memastikan fase 5 tiap misi memakai minimal dua nilai berbeda.

### **Alur penulisan konten**

Konten ditulis sebagai berkas JSON atau YAML di supabase/seed/, disimpan di Git, lalu dimuat oleh skrip yang memvalidasi dengan Zod dan menulis ke aktivitas, aktivitas\_kunci, petunjuk, dan catatan\_belajar. Dengan begitu perubahan konten tercatat riwayatnya dan bisa ditinjau ahli materi sebelum validasi.

## **10\. Spesifikasi Frontend**

Antarmuka siswa dirancang mobile-first untuk Chrome Android, dengan Top App Bar (judul dan profil) dan Bottom Navigation berisi Beranda, Peta Belajar, Materi Tambahan, dan Progres (FR-03). Laptop sekolah memakai tata letak yang sama, dengan konten dipusatkan pada lebar maksimal.

### **Rute**

| Rute | Peran | Isi | PRD |
| :---- | :---- | :---- | :---- |
| /masuk | Publik | Form masuk | FR-01 |
| /beranda | Siswa | Sapaan, tombol Lanjutkan, ringkasan progres | FR-02 |
| /petunjuk-penggunaan | Siswa | Maksimal 4 layar; tampil saat masuk pertama, dapat dibuka dari menu | FR-04 |
| /peta | Siswa | Peta belajar: lima bagian materi, tiga misi, kuis, dengan status | FR-03, BR-02 |
| /materi/\[kode\] | Siswa | Teks ringkas, satu visual, animasi, contoh berlangkah, soal cek | FR-05 sampai FR-08, FR-30 |
| /misi/\[nomor\] | Siswa | Konteks masalah dan daftar fase | FR-09 |
| /misi/\[nomor\]/fase/\[fase\] | Siswa | Aktivitas berurutan, petunjuk, umpan balik | FR-10 sampai FR-17 |
| /misi/\[nomor\]/refleksi | Siswa | Skala keyakinan dan pertanyaan terbuka | FR-22 |
| /kuis, /kuis/hasil/\[id\] | Siswa | Pengerjaan kuis dan hasil per komponen CT | FR-18 sampai FR-20 |
| /tambahan, /progres | Siswa | Materi tambahan; ringkasan refleksi dan progres CT | FR-23, FR-27 sampai FR-29 |
| /guru, /guru/siswa/\[id\], /guru/tambahan | Guru | Panel kelas, rincian siswa, kelola materi tambahan | FR-24, FR-27 sampai FR-29 |
| /admin, /admin/akun, /admin/konten, /admin/ekspor | Peneliti/Validator | Akun massal, konten, ekspor, sakelar Mode Uji Validasi | FR-25, FR-26 |

Middleware mengarahkan pengguna ke halaman awal sesuai peran setelah masuk, dan menolak rute di luar perannya. Akses langsung ke rute misi atau fase terkunci menampilkan halaman "belum terbuka" yang menyebut syarat yang belum terpenuhi (data dari 403 TERKUNCI).

### **Komponen utama**

| Komponen | Tanggung jawab |
| :---- | :---- |
| PetaBelajar | Simpul bertanda terkunci, terbuka, selesai, atau dibantu; simpul terkunci tidak bisa diketuk |
| RendererAktivitas | Memilih komponen berdasarkan jenis: PilihanKartu, SusunUrutan, SortirKolom, IsianAngka, TandaiLangkah, SimulasiGayaLuas |
| PanelPetunjuk | Tombol T1 sampai T3; tombol terkunci menampilkan alasannya; mengikuti dapat\_diminta dari server |
| KartuUmpanBalik | Benar atau salah, penanda per item, catatan belajar dengan tautan ke bagian materi |
| PembahasanLangkah | Ditampilkan saat status dibantu, lalu tombol Lanjut |
| PelacakBaca | Mengirim heartbeat, mengamati penanda akhir bagian, menampilkan syarat FR-30 yang belum terpenuhi |
| BannerModeValidasi | Pita tetap di Top App Bar selama Mode Uji Validasi aktif |

### **Aturan interaksi**

* **Isian angka**: inputmode="decimal", menerima koma maupun titik; normalisasi dilakukan server (7.2) dan UI tidak menilai sendiri.  
* **Susun urutan dan sortir**: drag-and-drop dengan @dnd-kit plus tombol naik/turun dan pilih-lalu-tempatkan, karena menyeret di layar kecil sulit. Semua operasi bisa dilakukan lewat papan ketik.  
* **Penanda per item** (FR-10): item tepat bertanda hijau dengan ikon centang, item keliru bertanda merah dengan ikon silang; warna tidak menjadi satu-satunya pembeda.  
* **Gagal kirim**: jawaban yang gagal terkirim dikirim ulang otomatis dengan jeda bertahap (NFR-08, lihat Bagian 12\) dan membawa id\_kiriman yang sama. Bila tetap gagal, tampil pesan jelas dan tombol Coba lagi.  
* **Simpan otomatis dan lanjutkan** (NFR-03): tiap jawaban langsung tersimpan lewat API; server memperbarui posisi\_terakhir saat siswa membuka materi atau aktivitas, dan tombol Lanjutkan memakainya.  
* **Teks ringkas** (NFR-05): bagian materi maksimal 200 kata (FR-05) dipecah menjadi layar berisi sekitar 60 kata, huruf dasar 16 px, kontras memenuhi WCAG AA.  
* **Keterjangkauan**: target sentuh minimal 44 px, kontras memenuhi WCAG AA, dan setiap tombol terkunci punya teks alasan.

### **Simulasi gaya-luas-tekanan (FR-06)**

| Aspek | Spesifikasi |
| :---- | :---- |
| Masukan | Gaya F (newton) dan luas bidang sentuh A (cm2); geser atau ketik angka |
| Perhitungan | P \= F / A, dengan A diubah ke m2 (1 m2 \= 10.000 cm2); hasil dalam Pa, ditambah kPa bila di atas 1.000 Pa |
| Skenario | "Gaya sama, luas berbeda" mengunci F; "Luas sama, gaya berbeda" mengunci A; keduanya untuk meluruskan miskonsepsi (K-05) |
| Visual | Balok di atas alas dengan penunjuk tekanan yang berubah mengikuti nilai |
| Angka | Ditampilkan dengan Intl.NumberFormat('id-ID') (koma desimal) |
| Pengujian | Fungsi murni tekanan(F, A) diuji unit terhadap tabel nilai; komponen diuji untuk kedua skenario |
| Batas rentang | Dikonfigurasi per misi di konten.sim (min, maks, langkah); nilai final ditetapkan di tahap Design |

Simulasi tidak menyimpan data; hanya jawaban pada aktivitas simulasi\_pilih yang dikirim ke server.

## **11\. Fitur Riset: Pencatatan, Ekspor, Panel, dan Mode Uji Validasi**

### **11.1 Pencatatan data penelitian (BR-14)**

| Yang dicatat BR-14 | Lokasi di database |
| :---- | :---- |
| Jawaban siswa | respons\_siswa.jawaban, benar, detail\_item |
| Waktu | respons\_siswa.dijawab\_pada, durasi\_detik |
| Percobaan ke- | respons\_siswa.percobaan\_ke |
| Tingkat petunjuk yang dibuka | pemakaian\_petunjuk.tingkat, pemicu, setelah\_salah\_ke; aktivitas\_progres.tingkat\_tertinggi |
| Status "dibantu" | aktivitas\_progres.status |
| Isi refleksi | refleksi.skala\_keyakinan, langkah\_sulit |
| Data pribadi (nama dan kelas saja) | profiles.nama, kelas.nama |

Pencatatan terjadi sebagai efek samping fungsi rpc penilaian (7), sehingga tidak ada jalur yang bisa menilai tanpa mencatat, kecuali Mode Uji Validasi (11.4).

### **11.2 Ekspor Excel (FR-25)**

GET /api/admin/ekspor.xlsx menghasilkan satu berkas dengan lembar berikut. Tiap baris memuat kode\_siswa dan kode\_aktivitas yang terbaca manusia (misalnya M2-F3-A1 \= misi 2, fase 3, aktivitas 1).

| Lembar | Isi |
| :---- | :---- |
| Siswa | Kode siswa, nama, kelas |
| Respons | Satu baris per jawaban: aktivitas, jenis, komponen CT, percobaan, jawaban (diratakan), benar, waktu, durasi |
| Aktivitas | Satu baris per siswa dan aktivitas: status, jumlah salah, tingkat tertinggi, dibantu |
| Petunjuk | Tingkat, pemicu (otomatis atau diminta), jumlah salah saat dibuka, waktu |
| Materi | Waktu aktif, gulir selesai, soal cek benar, waktu dibaca |
| Kuis | Percobaan, resmi atau latihan, nilai, benar per jumlah soal, kolom benar per komponen CT |
| Kuis\_Jawaban | Jawaban per soal untuk tiap percobaan |
| Refleksi | Skala keyakinan dan isi refleksi |
| Kamus | Arti tiap kolom dan daftar kode aktivitas |

Aturan teknis:

* Jawaban diratakan menjadi teks: isian angka nilai\|satuan, urutan a\>b\>c, sortir butir:kolom;....  
* Waktu ditulis dalam WIB (yyyy-mm-dd hh:mm:ss) sebagai teks tanggal Excel, angka sebagai angka, baris judul dibekukan dan dicetak tebal agar kolom rapi (FR-25).  
* Query dibaca per kelompok 1.000 baris dan ditulis dengan penulis aliran ExcelJS agar memori dan waktu fungsi Netlify tidak terlampaui. Bila ekspor tetap terlalu lama, jalankan scripts/ekspor.ts secara lokal dengan kunci service-role sebagai cadangan.  
* Hanya peran \= 'siswa' yang diekspor, sehingga akun peneliti tidak pernah mengotori data (lapis kedua setelah 11.4).  
* Parameter ?anonim=1 mengganti nama dengan kode siswa pada semua lembar kecuali Siswa, berguna untuk lampiran skripsi.

**Ringkasan guru** (GET /api/guru/ringkasan.xlsx): satu lembar per kelas yang diampu, berisi status Misi 1 sampai 3, nilai kuis resmi, jumlah petunjuk, jumlah aktivitas dibantu, dan status baca materi (FR-24). Tidak memuat jawaban lengkap maupun refleksi.

### **11.3 Panel guru dan peneliti (FR-24)**

* Tabel kelas: siswa, status tiap misi, nilai kuis, total petunjuk, jumlah dibantu, bagian materi yang sudah dibaca.  
* Tanda **macet** (usulan definisi): ada aktivitas berstatus berlangsung dengan jumlah\_salah \>= 3\. Definisi ini menjawab US-09 dan mudah diubah di satu fungsi SQL.  
* Data dimuat dari fungsi SQL ringkasan\_kelas(p\_kelas) yang memeriksa dulu bahwa pemanggil mengampu kelas itu atau berperan peneliti/validator. Panel memuat ulang tiap 30 detik selama terbuka; Supabase Realtime tidak diperlukan.  
* Guru melihat daftar petunjuk dan status dibantu, bukan jawaban mentah, sesuai matriks akses di Bagian 6\.

### **11.4 Mode Uji Validasi (FR-26, BR-01, BR-14)**

| Aspek | Perilaku saat mode aktif |
| :---- | :---- |
| Penguncian | BR-02, BR-06, dan FR-30 dilewati: seluruh materi, tiga misi, lima fase, petunjuk T1 sampai T3, catatan belajar, dan kuis terbuka langsung |
| Penulisan | Fungsi repo penulis menjadi no-op: tidak ada baris baru di respons\_siswa, aktivitas\_progres, pemakaian\_petunjuk, progres\_materi, kuis\_\*, refleksi, atau posisi\_terakhir |
| Penilaian | engine tetap berjalan, sehingga umpan balik, catatan belajar, dan pembahasan identik dengan yang dilihat siswa |
| Keadaan sementara | Peramban menyimpan {jumlahSalah, tingkatTertinggi, status} per aktivitas di memori dan mengirimnya pada tiap request; engine murni memakainya, jadi aturan fading (BR-07) dan dibantu (BR-08) tetap bisa diuji validator tanpa menyentuh database |
| Unduhan | Tombol unduh PDF bisa diuji tanpa syarat FR-30 |
| Kuis | Dinilai dan hasilnya tampil, tanpa baris kuis\_percobaan |
| Penanda | BannerModeValidasi selalu terlihat; sakelar default mati; nilai dibaca dari database pada tiap request |

Pengaman tambahan:

* Keadaan sementara dari peramban **hanya diterima bila validation\_mode \= true di database**; untuk siswa, parameter itu diabaikan sehingga siswa tidak bisa memalsukan jumlah salah.  
* Akun peneliti/validator hanya bisa memakai halaman belajar (materi, misi, kuis) saat Mode Uji Validasi aktif. Bila mode mati, halaman itu menampilkan ajakan mengaktifkannya (usulan; mencegah data peneliti tercatat sebagai data siswa).  
* Keluar dari akun (POST /api/auth/keluar) mengembalikan validation\_mode ke false.

### **11.5 Akun massal (FR-25)**

* Berkas masukan: kolom nama, kelas, dan username (opsional). Bila kosong, nama pengguna dibuat dari nama (huruf kecil, tanpa spasi) ditambah dua digit; duplikat ditolak per baris.  
* Kata sandi awal: 8 karakter acak tanpa karakter yang mudah tertukar (0/O, 1/l/I).  
* Pembuatan berlangsung per kelompok maksimal 50 baris per request untuk menghindari batas waktu fungsi; UI mengulang request sampai selesai dan menampilkan hasil tiap baris (berhasil atau alasan gagal).  
* Berkas kredensial dikirim sekali dan tidak disimpan di server.

## **12\. Kebutuhan Non-Fungsional**

Bagian ini mengikuti NFR-03 sampai NFR-10 pada PRD asli (dicocokkan 5 November 2026). Kode berawalan **U** adalah usulan tambahan saya; angka targetnya perlu Anda setujui.

| Kode | Kebutuhan | Spesifikasi teknis | Cara uji |
| :---- | :---- | :---- | :---- |
| NFR-03 | Sesi pendek dan dapat dilanjutkan di perangkat mana pun | Tiap jawaban langsung tersimpan; posisi\_terakhir disimpan di database (bukan di peramban) agar siswa bisa lanjut dari HP ke laptop; kuis menyimpan draf | Jawab di satu perangkat, masuk di perangkat lain, tombol Lanjutkan mengarah ke titik terakhir |
| NFR-04 | Akses tanpa pemasangan | Dibuka lewat tautan; akun yang sama sah di HP dan laptop (beberapa sesi bersamaan diizinkan); responsif 360 sampai 1920 px; Chrome dua versi mayor terakhir | Uji di Android nyata dan laptop sekolah |
| NFR-05 | Keterbacaan | Bahasa Indonesia sederhana; teks sekitar 60 kata per layar (bagian materi maksimal 200 kata dipecah menjadi beberapa layar geser); huruf isi minimal 16 px; kontras WCAG AA | Pemeriksaan jumlah kata per layar saat terbit (7.6); uji keterbacaan pada uji coba terbatas |
| NFR-06 | Keamanan dan hak akses | RLS di database; kunci jawaban dan petunjuk yang belum terbuka tidak dikirim ke peramban; kunci layanan hanya di variabel lingkungan server (Bagian 3, 6\) | Tes pgTAP lintas siswa; tes jaringan Playwright; pemindaian bundel klien |
| NFR-07 | Privasi | Data pribadi hanya nama dan kelas; ekspor anonim tersedia; data dipakai untuk penelitian dengan izin sekolah; retensi dan penghapusan data ditetapkan bersama pembimbing dan sekolah | Tinjauan skema dan lembar ekspor |
| NFR-08 | Ketahanan koneksi | Jawaban yang gagal terkirim dikirim ulang otomatis (jeda 1, 2, 4, 8, 16 detik, maksimal 5 kali; antrean disimpan di sessionStorage agar selamat dari muat ulang); setiap kiriman membawa id\_kiriman unik sehingga kirim ulang tidak menggandakan jawaban atau jumlah salah; bila tetap gagal, pesan jelas dan tombol Coba lagi | Putuskan jaringan di tengah jawaban lalu sambungkan lagi: satu respons tercatat; simulasi galat 5xx |
| NFR-09 | Data penelitian | Ekspor xlsx oleh peneliti/validator dengan kolom BR-14 (Bagian 11.2) | Tes kolom ekspor |
| NFR-10 | Dapat diuji | Tiap FR punya kasus uji pada matriks (13.3); hasil dan revisi dicatat di docs/pengujian.md pada tahap Development | Tinjauan dokumen sebelum validasi ahli |
| NFR-U1 | Kinerja halaman | LCP \<= 2,5 detik di Android kelas menengah dengan 4G; JavaScript awal per halaman \<= 200 KB (gzip) | Lighthouse mobile pada halaman utama |
| NFR-U2 | Kinerja API | p95 \<= 500 ms untuk jawab dan petunjuk dengan 40 pengguna bersamaan (satu kelas) | Uji beban k6 dengan 40 pengguna virtual |
| NFR-U3 | Ketersediaan saat jam pakai | Supabase gratis menjeda proyek yang tanpa lalu lintas 7 hari berturut-turut: fungsi terjadwal Netlify memanggil /api/sehat tiap hari, dan cek manual sebelum tiap sesi uji coba | /api/sehat hijau sebelum sesi |
| NFR-U4 | Cadangan data | Ekspor Excel dan pg\_dump mingguan serta sebelum tiap uji coba; kebijakan cadangan paket gratis belum diverifikasi, jadi jangan mengandalkannya | Simulasi pemulihan sekali sebelum uji coba |
| NFR-U5 | Keamanan aplikasi | HTTPS; cookie HttpOnly, Secure, SameSite=Lax; Route Handler memeriksa header Origin; header CSP, X-Content-Type-Options, Referrer-Policy; pembatasan laju login; tidak ada kata sandi atau jawaban lengkap di log | Pemindaian header dan tes percobaan masuk berulang |
| NFR-U6 | Kemudahan pemantauan | Log galat server di Netlify dan Supabase; kode galat API konsisten (Bagian 8\) | Simulasi galat pada deploy pratinjau |
| NFR-U7 | Kuota paket gratis | Supabase: 500 MB database, 5 GB transfer per bulan. Netlify: 100 GB transfer, 300 menit build, 125 ribu pemanggilan fungsi per bulan. Estimasi kasar saya sekitar 400 pemanggilan fungsi per siswa (halaman SSR, jawaban, petunjuk, heartbeat 15 detik): 26 siswa kira-kira 10 ribu, 300 siswa kira-kira 120 ribu, mendekati batas. Halaman statis dan data teks tidak menjadi masalah | Hitung pemanggilan nyata di dasbor Netlify setelah satu kelas uji; pantau sebelum memperluas ke kelas lain |

## **13\. Deployment, Pengujian, Keterlacakan, dan Pertanyaan Terbuka**

### **13.1 Lingkungan dan deployment**

* **Pengembangan lokal**: Supabase CLI (Docker) menjalankan Postgres, Auth, dan Storage lokal; migrasi SQL di supabase/migrations/ dijalankan berurutan lalu supabase/seed/ memuat konten.  
* **Produksi dan uji coba**: satu proyek Supabase hosted dan satu situs Netlify dari cabang main. Cabang lain menjadi deploy pratinjau di Netlify. Pratinjau yang memakai database produksi aman bila hanya dipakai validator dalam Mode Uji Validasi, karena mode itu tidak menulis data siswa. Bila paket Supabase mengizinkan proyek kedua, pakai sebagai staging.  
* **Urutan rilis**: migrasi → seed konten → pemeriksaan konten (7.6) → buat akun massal → cek /api/sehat → buka sesi belajar untuk kelas.  
* **Catatan verifikasi**: batas paket gratis sudah Anda periksa pada 5 November 2026 (rinciannya di NFR-U7). Dua hal yang belum terverifikasi: batas payload fungsi Netlify (sekitar 6 MB, dasar alur unggah PDF di Bagian 6\) dan kebijakan cadangan Supabase paket gratis.

### **13.2 Strategi pengujian**

| Lapisan | Alat | Cakupan wajib |
| :---- | :---- | :---- |
| Unit | Vitest | Evaluator tiap jenis interaksi; normalisasi angka dan satuan; mesin petunjuk (tabel keputusan: misi 1-3 × salah ke-1 sampai ke-4 × tingkat petunjuk); penguncian; batas\_detik; rumus nilai kuis |
| Database | pgTAP | RLS tiap tabel (siswa A terhadap siswa B), constraint (validasi\_hanya\_peneliti, siswa\_wajib\_kelas), trigger kuis tambahan |
| API | Vitest \+ Supabase lokal | Tiap endpoint, termasuk setiap kode galat di Bagian 8 |
| E2E | Playwright | Alur siswa dari masuk sampai dibantu; akses langsung ke misi terkunci; kebocoran kunci di jaringan; Mode Uji Validasi tidak menambah baris pada tabel data siswa (hitung baris sebelum dan sesudah) |
| Beban | k6 | 40 pengguna virtual pada jawab dan petunjuk (NFR-U2) |
| Perangkat | Manual | Chrome Android nyata, laptop sekolah, jaringan lambat |

Kasus uji yang wajib lulus sebelum validasi ahli:

* Fading: Misi 1 membuka T1 setelah salah ke-1, Misi 2 setelah salah ke-2, Misi 3 tidak pernah otomatis (BR-07).  
* Dibantu hanya bila salah \>= 3 **dan** T3 terbuka (BR-08).  
* Isian 0,02 dan 0.02 dinilai sama; 1.500 dibaca seribu lima ratus (BR-04).  
* Nilai kuis dibulatkan ke bawah: 7 benar dari 9 soal menghasilkan 77, bukan 78 (BR-11).  
* Bagian 200 kata punya batas baca 24 detik (FR-30).  
* Siswa A mendapat nol baris saat membaca data siswa B lewat API Supabase langsung (NFR-06). Kirim ulang dengan id\_kiriman yang sama tidak menambah jumlah salah (NFR-08).

### **13.3 Matriks keterlacakan**

| Aturan dan fitur PRD | Dirancang di | Diuji dengan |
| :---- | :---- | :---- |
| BR-01, FR-01, FR-26 | Bagian 4, 6, 11.4 | E2E per peran; pgTAP |
| BR-02, BR-03, FR-03, FR-09 | 7.1, fungsi status\_fase | E2E akses langsung ke alamat terkunci; unit penguncian |
| BR-04, FR-10 sampai FR-13 | 7.2, Bagian 9 | Unit evaluator dan normalisasi |
| BR-05 sampai BR-08, FR-14 sampai FR-17 | 7.3 | Unit tabel keputusan; E2E |
| BR-09, FR-19 | catatan\_belajar, 7.2 | Pemeriksaan konten sebelum terbit; E2E |
| BR-10, FR-13 | 7.6, Bagian 9 | Tes pemeriksaan konten (dua jenis kesalahan per misi) |
| BR-11, FR-18 sampai FR-21 | 7.4, 5.4 | Unit nilai; E2E pemeriksaan tab Network |
| BR-12, FR-22, FR-23 | refleksi, Bagian 6 | pgTAP; E2E |
| BR-13 | Alur penulisan konten (Bagian 9\) | Tinjauan manual terhadap konteks tes diagnostik, pretest, dan posttest |
| BR-14, FR-24, FR-25 | 11.1 sampai 11.3 | Tes kolom ekspor; tes panel guru |
| FR-27 sampai FR-29 | 5.4, Storage di Bagian 6 | E2E unggah dan unduh; pgTAP kuis tambahan |
| FR-30, FR-31 | 7.5 | Unit batas\_detik; E2E tombol unduh |
| FR-02, FR-04 sampai FR-08 | Bagian 10 | E2E; uji komponen simulasi |
| NFR-03 sampai NFR-10 | Bagian 12 | Sesuai kolom "Cara uji" |

### **13.4 Urutan pengerjaan yang disarankan**

Proposal menargetkan seluruh rangkaian selesai paling lambat Desember 2026, jadi irisan vertikal Misi 1 sebaiknya selesai lebih dulu agar ahli bisa mulai menilai lebih awal.

1. Fondasi: proyek Next.js, Supabase lokal, migrasi 5.1 sampai 5.5, Auth dan profil, middleware, ambilKonteks().  
2. RLS dan tes pgTAP (Bagian 6), karena semua fitur berikutnya bergantung padanya.  
3. engine: evaluator, mesin petunjuk, penguncian, nilai kuis, lengkap dengan tes unit.  
4. API jawab dan petunjuk dengan fungsi rpc atomik, plus Mode Uji Validasi (agar validator bisa mencoba sejak awal).  
5. UI siswa dan **Misi 1 end-to-end**: peta, RendererAktivitas, PanelPetunjuk, umpan balik.  
6. Materi: simulasi gaya-luas, PelacakBaca, soal cek, unduhan.  
7. Misi 2 dan 3, refleksi, kuis akhir.  
8. Panel guru, materi tambahan, ekspor Excel, akun massal.  
9. Uji beban, uji perangkat, dokumentasi pengujian (NFR-10), lalu bekukan versi untuk validasi ahli.

### **13.5 Pertanyaan terbuka dan keputusan yang perlu Anda setujui**

| No | Pertanyaan | Usulan saya | Bagian terdampak |
| :---- | :---- | :---- | :---- |
| 1 | BR-02 menyebut materi selalu terbuka, tetapi FR-05 dan FR-30 mengunci bagian setelah M-02 | M-01 dan M-02 selalu terbuka; M-03 sampai M-05 terbuka setelah bagian sebelumnya dibaca; samakan redaksi BR-02 | 7.1 |
| 2 | Apakah misi mensyaratkan materi sudah dibaca? | Tidak, PRD tidak menyatakannya; materi tetap bisa dibuka dari dalam misi (FR-07) | 7.1 |
| 3 | Apa yang terjadi saat guru menutup sesi? | Endpoint belajar mengembalikan 423; beranda dan progres tetap bisa dilihat | 7.6 |
| 4 | Bila T3 baru dibuka setelah salah ke-3, apakah pembahasan langsung tampil? | Ya, begitu T3 terbuka dan salah \>= 3 (alternatif: menunggu satu jawaban lagi) | 7.3 |
| 5 | Apakah aktivitas dalam satu fase berurutan? | Ya, menurut urutan (alternatif: bebas) | 7.1 |
| 6 | Bagian NFR tidak ada di berkas PRD | Selesai: Bagian 12 sudah disesuaikan dengan PRD asli (5 Nov 2026); NFR-08 ternyata ketahanan koneksi, bukan lanjut dari titik terakhir | 12 |
| 7 | Apa yang boleh dilakukan peneliti tanpa Mode Uji Validasi? | Halaman belajar terkunci dengan ajakan mengaktifkan mode | 11.4 |
| 8 | Skala keyakinan pada refleksi | Skala 1 sampai 5 | 5.3 |
| 9 | Definisi siswa "macet" untuk panel guru | Ada aktivitas berlangsung dengan salah \>= 3 | 11.3 |
| 10 | Kriteria penerimaan FR-02 dan FR-03 di PRD tampak tertukar: kriteria penguncian misi tertulis pada FR-03 (desain navigasi) | Terkonfirmasi: penguncian peta belajar memang kriteria FR-03; PRD asli sempat tertukar | 7.1, 10 |
| 11 | Jumlah soal kuis dan pengacakan urutan soal belum ditetapkan (kisi-kisi tahap Design) | Skema mendukung berapa pun soal; urutan soal dan opsi diacak di server | 7.4, 9 |
| 12 | Batas paket gratis Supabase dan Netlify | Terverifikasi 5 Nov 2026; lihat NFR-U3 dan NFR-U7 | 12, 13 |

Status 5 November 2026: keputusan nomor 1 sampai 5, 7 sampai 9, dan 11 mengikuti usulan di atas. Nomor 6, 10, dan 12 sudah Anda periksa; hasilnya sudah masuk ke Bagian 12, 7.5, dan 10\. Langkah berikutnya: berkas migrasi SQL lengkap dan kerangka proyek Next.js.

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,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LKToiy++8PihCkTv3r0vX77Mm08//TSVavXVlh944AHyU3rx+LPKjh07DDMNPvnkkyRXn376Ke9InoyMDKwbNmxIOyYnJ3MReTDGQjDAwKgIngcffJCOBZBvOeoEw46AYfrF15ENjJdJZv744w+tSBUw8rRt23bWrFlk9+nTh/0YybI9efLkTz75BJsnTpyglskPQ32ghE3kDi5F1kCi+cSEnOoMrF69epA68t93330wRowYwaWCTdS7a+nSpbz5888/82XXqmFGjmSBe151ekx4/KsK2CuvvMKRg01M1LAmhViwYIF6RA4Ahjcx7v73v//NTlXAyOBHiLyLp2gBAz/88ANVI7TQgg0x5pik6QJPEDETpaagzRgRJiQkYJMqq6ktLS3N37x30zq/jE1wKd58802s+cEM5igcOfCfOnUKAvb++++zx2pAk7h3MHXGmuqfPXuWq4GPPvpoyZIlvBcJ2N69eymrkIJCwJYvX851/Lsajz76qMeE3+Z6ChMwisDXX3/dY04Q1RYMJeoEw46AYfpFnUHQrYWeo4En9Yqh9F9gAevYsSP7e/bsSbbHfIlCXXhbAQMYqvBmXwXDL2BIlLRj586duSlkAdp9/vz5/vaE0OELC9555x1s0mX/+9//rl52NugJXq9evd599111X+z13nvvUddglsYCBj+9BqDKSBk8S8P6X//615dffkk2jmi9/3kTUhcXF8dOOwKGieCrr77Kp8SooYU1bg2OScSzxxz7c2XaF+stW7YsXLjQY4lhjzlhVevjevJmLEOXTn0U1KlTJ359AOe+ffsgYOg7tb5moAf5akOWPGZfGxYBe/vtt2maRXuhpppVWMD4cbe6L6kUuHjxIpdaBYx6mQRMTYyECJhK6AKGizhgwACykYMwuDDMGRgGtpR3uFpRhipgCC/409PTYdP0OTU1lWrifoZx/PjxwAJGYUTPFZs1a4bKVIQhleEXsLFjx1ILQ4YMIcPj1y2PjGcdgvuoYsWKsKE61stO1dBlMPhhsvaKW62J4REJWE5OjurHevr06R4z+5DH4x+Ga9UY3qRHl+y0Cpiag5AByWjRooVVwAo9lqdgaHn8z6aQnhCT9MxKFTB8wAYNGqhN0QfBTIJi2GMRMDorgS9amTJlPvvsM8P8zip/gYhKAwvYc889xzaudgABQ2JRJ+6oifBu3ry5YYb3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>