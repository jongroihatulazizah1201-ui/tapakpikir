-- ============================================================================
-- MIGRASI 2: KONTEN MISI, FASE, AKTIVITAS, DAN MATERI (Spesifikasi Bagian 5.2)
-- ============================================================================

-- Tabel Misi PBL (3 Misi Kontekstual)
CREATE TABLE IF NOT EXISTS misi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor smallint NOT NULL UNIQUE CHECK (nomor BETWEEN 1 AND 3),
  judul text NOT NULL,
  konteks_masalah text NOT NULL,
  auto_t1_setelah_salah smallint CHECK (auto_t1_setelah_salah IN (1, 2)),
  -- BR-07: Misi 1 = 1, Misi 2 = 2, Misi 3 = null (hanya diminta)
  terbit boolean NOT NULL DEFAULT false
);

-- Tabel Fase PBL (5 fase per misi)
CREATE TABLE IF NOT EXISTS fase (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  misi_id uuid NOT NULL REFERENCES misi(id) ON DELETE CASCADE,
  nomor smallint NOT NULL CHECK (nomor BETWEEN 1 AND 5),
  jenis fase_pbl NOT NULL,
  ct_utama komponen_ct[] NOT NULL,
  UNIQUE (misi_id, nomor)
);

-- Tabel Aktivitas Interaktif
CREATE TABLE IF NOT EXISTS aktivitas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fase_id uuid NOT NULL REFERENCES fase(id) ON DELETE CASCADE,
  urutan smallint NOT NULL,
  jenis jenis_interaksi NOT NULL,
  komponen_ct komponen_ct[] NOT NULL,
  konten jsonb NOT NULL,                 -- Tanpa kunci jawaban (FR-21)
  terbit boolean NOT NULL DEFAULT false,
  UNIQUE (fase_id, urutan)
);

-- Tabel RAHASIA: Kunci jawaban aktivitas (Hanya dibaca server, tanpa policy klien)
CREATE TABLE IF NOT EXISTS aktivitas_kunci (
  aktivitas_id uuid PRIMARY KEY REFERENCES aktivitas(id) ON DELETE CASCADE,
  kunci jsonb NOT NULL,
  pembahasan jsonb NOT NULL              -- Penjelasan langkah untuk status "dibantu" (BR-08)
);

-- Tabel RAHASIA: Petunjuk T1 s.d. T3 (Hanya dikirim API saat syarat terpenuhi)
CREATE TABLE IF NOT EXISTS petunjuk (
  aktivitas_id uuid REFERENCES aktivitas(id) ON DELETE CASCADE,
  tingkat smallint CHECK (tingkat BETWEEN 1 AND 3),
  isi text NOT NULL,
  PRIMARY KEY (aktivitas_id, tingkat)
);

-- Tabel 5 Bagian Materi Pokok
CREATE TABLE IF NOT EXISTS materi_bagian (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kode text NOT NULL UNIQUE,             -- 'M-01' sampai 'M-05'
  urutan smallint NOT NULL UNIQUE CHECK (urutan BETWEEN 1 AND 5),
  judul text NOT NULL,
  isi_md text NOT NULL,
  jumlah_kata integer NOT NULL CHECK (jumlah_kata <= 200),   -- FR-05
  visual_utama text NOT NULL,            -- ID komponen visual interaktif
  unduhan_path text,                     -- Path PDF materi bagian ini (FR-31)
  terbit boolean NOT NULL DEFAULT false
);

-- Tabel Soal Cek Pemahaman Materi (FR-30 syarat c)
CREATE TABLE IF NOT EXISTS materi_cek (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bagian_id uuid NOT NULL UNIQUE REFERENCES materi_bagian(id) ON DELETE CASCADE,
  pertanyaan text NOT NULL,
  opsi jsonb NOT NULL
);

-- Tabel RAHASIA: Kunci Soal Cek Pemahaman
CREATE TABLE IF NOT EXISTS materi_cek_kunci (
  materi_cek_id uuid PRIMARY KEY REFERENCES materi_cek(id) ON DELETE CASCADE,
  opsi_benar text NOT NULL
);
