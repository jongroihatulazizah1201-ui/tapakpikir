-- ============================================================================
-- MIGRASI 3: DATA SISWA / DATA PENELITIAN SKRIPSI (Spesifikasi Bagian 5.3)
-- ============================================================================

-- Tabel Respons Mentah Siswa (Data Uji Efektivitas BR-14)
CREATE TABLE IF NOT EXISTS respons_siswa (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  aktivitas_id uuid NOT NULL REFERENCES aktivitas(id),   -- Tanpa CASCADE: data riset tidak hilang
  percobaan_ke smallint NOT NULL CHECK (percobaan_ke >= 1),
  jawaban jsonb NOT NULL,
  benar boolean NOT NULL,
  detail_item jsonb,                     -- Penanda benar/keliru per sub-item (BR-04)
  dijawab_pada timestamptz NOT NULL DEFAULT now(),
  durasi_detik integer,                  -- Sejak aktivitas dibuka
  id_kiriman uuid NOT NULL UNIQUE,       -- Dibuat klien untuk menjamin idempoten (NFR-08)
  UNIQUE (siswa_id, aktivitas_id, percobaan_ke)
);

-- Tabel Status Progres Aktivitas Siswa
CREATE TABLE IF NOT EXISTS aktivitas_progres (
  siswa_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  aktivitas_id uuid REFERENCES aktivitas(id),
  status status_aktivitas NOT NULL DEFAULT 'berlangsung',   -- 'dibantu' = BR-08
  jumlah_salah smallint NOT NULL DEFAULT 0,
  tingkat_tertinggi smallint NOT NULL DEFAULT 0 CHECK (tingkat_tertinggi BETWEEN 0 AND 3),
  dibuka_pada timestamptz NOT NULL DEFAULT now(),
  selesai_pada timestamptz,
  PRIMARY KEY (siswa_id, aktivitas_id)
);

-- Tabel Riwayat Pemakaian Petunjuk Scaffolding
CREATE TABLE IF NOT EXISTS pemakaian_petunjuk (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  aktivitas_id uuid NOT NULL REFERENCES aktivitas(id),
  tingkat smallint NOT NULL CHECK (tingkat BETWEEN 1 AND 3),
  pemicu pemicu_petunjuk NOT NULL,       -- Otomatis (fading) atau diminta
  setelah_salah_ke smallint NOT NULL,    -- Jumlah jawaban salah saat dibuka
  dibuka_pada timestamptz NOT NULL DEFAULT now(),
  UNIQUE (siswa_id, aktivitas_id, tingkat)
);

-- Tabel Progres Membaca Materi Pokok (FR-30)
CREATE TABLE IF NOT EXISTS progres_materi (
  siswa_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  bagian_id uuid REFERENCES materi_bagian(id),
  waktu_aktif_detik integer NOT NULL DEFAULT 0,
  heartbeat_terakhir timestamptz,
  gulir_selesai boolean NOT NULL DEFAULT false,       -- FR-30 (b)
  cek_benar boolean NOT NULL DEFAULT false,           -- FR-30 (c)
  dibaca_pada timestamptz,                            -- Terisi saat ketiga syarat terpenuhi
  PRIMARY KEY (siswa_id, bagian_id)
);

-- Tabel Posisi Terakhir Siswa untuk Tombol "Lanjutkan" (FR-02, NFR-08)
CREATE TABLE IF NOT EXISTS posisi_terakhir (
  siswa_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  jenis text NOT NULL CHECK (jenis IN ('materi', 'aktivitas', 'kuis')),
  rujukan_id uuid NOT NULL,
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

-- Tabel Jurnal Refleksi Misi (Fase Pasca Misi)
CREATE TABLE IF NOT EXISTS refleksi (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  misi_id uuid NOT NULL REFERENCES misi(id),
  skala_keyakinan smallint NOT NULL CHECK (skala_keyakinan BETWEEN 1 AND 5),   -- Likert 1-5
  langkah_sulit text,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  UNIQUE (siswa_id, misi_id)
);
