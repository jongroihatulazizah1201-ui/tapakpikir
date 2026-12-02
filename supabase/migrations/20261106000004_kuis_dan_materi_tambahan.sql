-- ============================================================================
-- MIGRASI 4: KUIS AKHIR DAN MATERI TAMBAHAN (Spesifikasi Bagian 5.4)
-- ============================================================================

-- Tabel Soal Kuis Akhir Evaluasi CT (10 Butir Instrumen)
CREATE TABLE IF NOT EXISTS kuis_soal (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  urutan smallint NOT NULL UNIQUE,
  komponen_ct komponen_ct[] NOT NULL,
  jenis jenis_interaksi NOT NULL,
  konten jsonb NOT NULL,
  terbit boolean NOT NULL DEFAULT false
);

-- Tabel RAHASIA: Kunci Kuis Akhir (Tanpa Policy Klien)
CREATE TABLE IF NOT EXISTS kuis_kunci (
  kuis_soal_id uuid PRIMARY KEY REFERENCES kuis_soal(id) ON DELETE CASCADE,
  kunci jsonb NOT NULL
);

-- Tabel Percobaan Pengerjaan Kuis Akhir
CREATE TABLE IF NOT EXISTS kuis_percobaan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  percobaan_ke smallint NOT NULL CHECK (percobaan_ke >= 1),
  mulai_pada timestamptz NOT NULL DEFAULT now(),
  kirim_pada timestamptz,
  jumlah_soal smallint,
  jumlah_benar smallint,
  nilai smallint CHECK (nilai BETWEEN 0 AND 100),
  ringkasan_ct jsonb,                    -- Benar/total per komponen CT (FR-20)
  draf jsonb,                            -- Jawaban sementara / auto-save (NFR-03)
  resmi boolean GENERATED ALWAYS AS (percobaan_ke = 1) STORED,
  UNIQUE (siswa_id, percobaan_ke)
);

-- Tabel Jawaban Per Butir Soal Kuis
CREATE TABLE IF NOT EXISTS kuis_jawaban (
  percobaan_id uuid REFERENCES kuis_percobaan(id) ON DELETE CASCADE,
  soal_id uuid REFERENCES kuis_soal(id),
  jawaban jsonb NOT NULL,
  benar boolean NOT NULL,
  PRIMARY KEY (percobaan_id, soal_id)
);

-- View Nilai Kuis (Resmi vs Latihan Terbaik)
CREATE OR REPLACE VIEW v_kuis_nilai WITH (security_invoker = true) AS
SELECT siswa_id,
       max(nilai) FILTER (WHERE percobaan_ke = 1) AS nilai_resmi,
       max(nilai) FILTER (WHERE percobaan_ke > 1) AS nilai_latihan_terbaik
FROM kuis_percobaan
WHERE kirim_pada IS NOT NULL
GROUP BY siswa_id;

-- Tabel Materi Tambahan Guru (PDF, Video, Kuis Latihan - FR-27 s.d. FR-29)
CREATE TABLE IF NOT EXISTS materi_tambahan (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  jenis text NOT NULL CHECK (jenis IN ('pdf', 'video', 'kuis')),
  judul text NOT NULL,
  keterangan text,
  storage_path text,                     -- Jenis PDF
  ukuran_byte integer CHECK (ukuran_byte <= 10485760),     -- Maks 10 MB (FR-27)
  video_url text,                        -- Jenis Video (FR-28)
  bagian_syarat_id uuid REFERENCES materi_bagian(id),      -- Prasyarat membaca materi (FR-31)
  status text NOT NULL DEFAULT 'draf' CHECK (status IN ('draf', 'terbit')),
  dibuat_oleh uuid NOT NULL REFERENCES profiles(id),
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (jenis = 'pdf' AND storage_path IS NOT NULL) OR
    (jenis = 'video' AND video_url IS NOT NULL) OR
    (jenis = 'kuis')
  )
);

-- Tabel Relasi Materi Tambahan ke Kelas Siswa
CREATE TABLE IF NOT EXISTS materi_tambahan_kelas (
  materi_id uuid REFERENCES materi_tambahan(id) ON DELETE CASCADE,
  kelas_id uuid REFERENCES kelas(id) ON DELETE CASCADE,
  PRIMARY KEY (materi_id, kelas_id)
);

-- Tabel Soal Kuis Tambahan Buatan Guru
CREATE TABLE IF NOT EXISTS kuis_tambahan_soal (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  materi_id uuid NOT NULL REFERENCES materi_tambahan(id) ON DELETE CASCADE,
  urutan smallint NOT NULL,
  pertanyaan text NOT NULL,
  opsi jsonb NOT NULL,
  UNIQUE (materi_id, urutan)
);

-- Tabel RAHASIA: Kunci Kuis Tambahan
CREATE TABLE IF NOT EXISTS kuis_tambahan_kunci (
  soal_id uuid PRIMARY KEY REFERENCES kuis_tambahan_soal(id) ON DELETE CASCADE,
  opsi_benar text NOT NULL
);

-- Tabel Hasil Kuis Tambahan Siswa
CREATE TABLE IF NOT EXISTS kuis_tambahan_hasil (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  materi_id uuid NOT NULL REFERENCES materi_tambahan(id),
  siswa_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  jawaban jsonb NOT NULL,
  nilai smallint NOT NULL CHECK (nilai BETWEEN 0 AND 100),
  dikirim_pada timestamptz NOT NULL DEFAULT now()
);
