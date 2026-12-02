# ERD Aplikasi Pembelajaran PBL + Scaffolding CT

Diselaraskan dengan **Spesifikasi Teknis Aplikasi dan Database**, bagian 5 (28 tabel yang didefinisikan; teks dokumen menyebut 29). Nama tabel dan kolom mengikuti dokumen itu. Kolom ditampilkan secara ringkas: kunci, relasi, dan kolom penting saja. Tabel bertanda RAHASIA hanya dibaca server, tanpa policy RLS untuk klien.

## 1. Akun, kelas, dan sesi belajar

```mermaid
erDiagram
  kelas ||--o{ profiles : "isi siswa"
  kelas ||--o{ guru_kelas : "diampu"
  profiles ||--o{ guru_kelas : "mengampu"
  kelas ||--o| sesi_belajar : "sesi"
  profiles ||--o{ sesi_belajar : "diubah_oleh"
  kelas {
    uuid id PK
    text nama UK
    text tahun_ajaran
  }
  profiles {
    uuid id PK "= auth.users.id"
    text username UK
    text nama
    uuid kelas_id FK "wajib bila siswa"
    peran peran "siswa|guru|peneliti_validator"
    boolean validation_mode "hanya peneliti_validator"
    boolean is_active
  }
  guru_kelas {
    uuid guru_id PK, FK
    uuid kelas_id PK, FK
  }
  sesi_belajar {
    uuid kelas_id PK, FK
    boolean terbuka
    uuid diubah_oleh FK
    timestamptz diubah_pada
  }
```

## 2. Konten misi dan materi

```mermaid
erDiagram
  misi ||--|{ fase : "5 fase"
  fase ||--|{ aktivitas : "memuat"
  aktivitas ||--|| aktivitas_kunci : "RAHASIA"
  aktivitas ||--o{ petunjuk : "T1-T3"
  aktivitas ||--o{ catatan_belajar : "pilihan salah"
  materi_bagian ||--o| materi_cek : "soal cek"
  materi_cek ||--|| materi_cek_kunci : "RAHASIA"
  materi_cek ||--o{ catatan_belajar : "pilihan salah"
  materi_bagian ||--o{ catatan_belajar : "tautan baca ulang"
  misi {
    uuid id PK
    smallint nomor UK "1-3"
    text judul
    text konteks_masalah
    smallint auto_t1_setelah_salah "1, 2, null"
    boolean terbit
  }
  fase {
    uuid id PK
    uuid misi_id FK
    smallint nomor "1-5, UK dengan misi_id"
    fase_pbl jenis
    komponen_ct_arr ct_utama
  }
  aktivitas {
    uuid id PK
    uuid fase_id FK
    smallint urutan "UK dengan fase_id"
    jenis_interaksi jenis
    komponen_ct_arr komponen_ct
    jsonb konten "tanpa kunci"
    boolean terbit
  }
  aktivitas_kunci {
    uuid aktivitas_id PK, FK
    jsonb kunci
    jsonb pembahasan "BR-08"
  }
  petunjuk {
    uuid aktivitas_id PK, FK
    smallint tingkat PK "1-3"
    text isi
  }
  materi_bagian {
    uuid id PK
    text kode UK "M-01..M-05"
    smallint urutan UK
    text judul
    text isi_md
    integer jumlah_kata "maks 200"
    text visual_utama
    text unduhan_path
    boolean terbit
  }
  materi_cek {
    uuid id PK
    uuid bagian_id FK, UK
    text pertanyaan
    jsonb opsi
  }
  materi_cek_kunci {
    uuid materi_cek_id PK, FK
    text opsi_benar
  }
  catatan_belajar {
    uuid id PK
    uuid aktivitas_id FK
    uuid materi_cek_id FK
    text opsi_id
    text miskonsepsi
    text penjelasan
    uuid materi_bagian_id FK
  }
```

## 3. Data siswa (data penelitian, BR-14)

```mermaid
erDiagram
  profiles ||--o{ respons_siswa : "menjawab"
  aktivitas ||--o{ respons_siswa : "dijawab"
  profiles ||--o{ aktivitas_progres : "status"
  aktivitas ||--o{ aktivitas_progres : "status"
  profiles ||--o{ pemakaian_petunjuk : "membuka"
  aktivitas ||--o{ pemakaian_petunjuk : "dibuka"
  profiles ||--o{ progres_materi : "membaca"
  materi_bagian ||--o{ progres_materi : "dibaca"
  profiles ||--o| posisi_terakhir : "Lanjutkan"
  profiles ||--o{ refleksi : "menulis"
  misi ||--o{ refleksi : "direfleksikan"
  respons_siswa {
    uuid id PK
    uuid siswa_id FK
    uuid aktivitas_id FK
    smallint percobaan_ke "UK siswa+aktivitas+percobaan"
    jsonb jawaban
    boolean benar
    jsonb detail_item
    timestamptz dijawab_pada
    integer durasi_detik
    uuid id_kiriman UK "idempoten NFR-08"
  }
  aktivitas_progres {
    uuid siswa_id PK, FK
    uuid aktivitas_id PK, FK
    status_aktivitas status "berlangsung|selesai|dibantu"
    smallint jumlah_salah
    smallint tingkat_tertinggi "0-3"
    timestamptz dibuka_pada
    timestamptz selesai_pada
  }
  pemakaian_petunjuk {
    uuid id PK
    uuid siswa_id FK
    uuid aktivitas_id FK
    smallint tingkat "UK siswa+aktivitas+tingkat"
    pemicu_petunjuk pemicu "otomatis|diminta"
    smallint setelah_salah_ke
    timestamptz dibuka_pada
  }
  progres_materi {
    uuid siswa_id PK, FK
    uuid bagian_id PK, FK
    integer waktu_aktif_detik
    timestamptz heartbeat_terakhir
    boolean gulir_selesai
    boolean cek_benar
    timestamptz dibaca_pada
  }
  posisi_terakhir {
    uuid siswa_id PK, FK
    text jenis "materi|aktivitas|kuis"
    uuid rujukan_id "tanpa FK"
    timestamptz diubah_pada
  }
  refleksi {
    uuid id PK
    uuid siswa_id FK
    uuid misi_id FK "UK dengan siswa_id"
    smallint skala_keyakinan "1-5"
    text langkah_sulit
    timestamptz dibuat_pada
  }
```

## 4. Kuis akhir dan materi tambahan

```mermaid
erDiagram
  kuis_soal ||--|| kuis_kunci : "RAHASIA"
  kuis_soal ||--o{ catatan_belajar : "pilihan salah"
  profiles ||--o{ kuis_percobaan : "mengerjakan"
  kuis_percobaan ||--o{ kuis_jawaban : "rincian"
  kuis_soal ||--o{ kuis_jawaban : "dijawab"
  profiles ||--o{ materi_tambahan : "dibuat_oleh"
  materi_bagian ||--o{ materi_tambahan : "bagian_syarat_id"
  materi_tambahan ||--o{ materi_tambahan_kelas : "boleh diakses"
  kelas ||--o{ materi_tambahan_kelas : "mengakses"
  materi_tambahan ||--o{ kuis_tambahan_soal : "jenis kuis"
  kuis_tambahan_soal ||--|| kuis_tambahan_kunci : "RAHASIA"
  kuis_tambahan_soal ||--o{ catatan_belajar : "pilihan salah"
  materi_tambahan ||--o{ kuis_tambahan_hasil : "dikerjakan"
  profiles ||--o{ kuis_tambahan_hasil : "mengerjakan"
  kuis_soal {
    uuid id PK
    smallint urutan UK
    komponen_ct_arr komponen_ct
    jenis_interaksi jenis
    jsonb konten
    boolean terbit
  }
  kuis_kunci {
    uuid kuis_soal_id PK, FK
    jsonb kunci
  }
  kuis_percobaan {
    uuid id PK
    uuid siswa_id FK
    smallint percobaan_ke "UK dengan siswa_id"
    smallint jumlah_soal
    smallint jumlah_benar
    smallint nilai "0-100"
    jsonb ringkasan_ct
    jsonb draf
    boolean resmi "percobaan_ke = 1 (generated)"
  }
  kuis_jawaban {
    uuid percobaan_id PK, FK
    uuid soal_id PK, FK
    jsonb jawaban
    boolean benar
  }
  materi_tambahan {
    uuid id PK
    text jenis "pdf|video|kuis"
    text judul
    text storage_path
    integer ukuran_byte "maks 10 MB"
    text video_url
    uuid bagian_syarat_id FK
    text status "draf|terbit"
    uuid dibuat_oleh FK
  }
  materi_tambahan_kelas {
    uuid materi_id PK, FK
    uuid kelas_id PK, FK
  }
  kuis_tambahan_soal {
    uuid id PK
    uuid materi_id FK
    smallint urutan "UK dengan materi_id"
    text pertanyaan
    jsonb opsi
  }
  kuis_tambahan_kunci {
    uuid soal_id PK, FK
    text opsi_benar
  }
  kuis_tambahan_hasil {
    uuid id PK
    uuid materi_id FK
    uuid siswa_id FK
    jsonb jawaban
    smallint nilai
    timestamptz dikirim_pada
  }
  catatan_belajar {
    uuid id PK
    uuid kuis_soal_id FK
    uuid kuis_tambahan_soal_id FK
  }
```

## Catatan

| Hal | Keterangan |
| --- | --- |
| `catatan_belajar` | Empat FK nullable (`aktivitas_id`, `kuis_soal_id`, `materi_cek_id`, `kuis_tambahan_soal_id`); CHECK `num_nonnulls = 1`. Muncul di tiga diagram, ini satu tabel yang sama. |
| `komponen_ct` | Enum Postgres dan kolom array (`ct_utama`, `komponen_ct`), bukan tabel; karena itu tidak ada relasi ke tabel CT. |
| Status fase dan misi | Tidak disimpan; dihitung dari `aktivitas_progres` + `refleksi` lewat fungsi SQL. |
| Nilai kuis | View `v_kuis_nilai` (nilai resmi vs nilai latihan terbaik); bukan tabel. |
| Mode Uji Validasi | Hanya `profiles.validation_mode`; interaksinya tidak pernah ditulis ke tabel data siswa. |
| `posisi_terakhir.rujukan_id` | Rujukan polimorfik (materi/aktivitas/kuis) tanpa FK. |
| Tanpa CASCADE ke konten | `respons_siswa`, `aktivitas_progres`, `pemakaian_petunjuk`, `progres_materi`, `refleksi` merujuk konten tanpa cascade agar data riset tidak ikut terhapus. |