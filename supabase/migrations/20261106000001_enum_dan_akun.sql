-- ============================================================================
-- MIGRASI 1: ENUM, AKUN, KELAS, DAN SESI BELAJAR (Spesifikasi Bagian 5.1)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enum peran pengguna (BR-01)
CREATE TYPE peran AS ENUM ('siswa', 'guru', 'peneliti_validator');

-- Enum lima fase pembelajaran berbasis masalah (PBL)
CREATE TYPE fase_pbl AS ENUM (
  'orientasi',
  'pengorganisasian',
  'penyelidikan',
  'pengembangan_solusi',
  'analisis_evaluasi'
);

-- Enum lima komponen Computational Thinking (CT)
CREATE TYPE komponen_ct AS ENUM (
  'dekomposisi',
  'pengenalan_pola',
  'abstraksi',
  'desain_algoritma',
  'debugging'
);

-- Enum jenis interaksi aktivitas siswa (BR-04, Bagian 9)
CREATE TYPE jenis_interaksi AS ENUM (
  'pilih_tunggal',
  'pilih_ganda',
  'susun_urutan',
  'sortir_kolom',
  'isian_angka',
  'tandai_langkah',
  'simulasi_pilih'
);

-- Enum status penyelesaian aktivitas
CREATE TYPE status_aktivitas AS ENUM ('berlangsung', 'selesai', 'dibantu');

-- Enum pemicu pembukaan petunjuk
CREATE TYPE pemicu_petunjuk AS ENUM ('otomatis', 'diminta');

-- Tabel kelas siswa
CREATE TABLE IF NOT EXISTS kelas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL UNIQUE,                 -- mis. 'IX-A'
  tahun_ajaran text NOT NULL,
  dibuat_pada timestamptz NOT NULL DEFAULT now()
);

-- Tabel profil pengguna (terhubung ke auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9._-]{3,32}$'),
  nama text NOT NULL,
  kelas_id uuid REFERENCES kelas(id),
  peran peran NOT NULL,
  validation_mode boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  orientasi_selesai boolean NOT NULL DEFAULT false,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT siswa_wajib_kelas CHECK (peran <> 'siswa' OR kelas_id IS NOT NULL),
  CONSTRAINT validasi_hanya_peneliti CHECK (validation_mode = false OR peran = 'peneliti_validator')
);

-- Tabel relasi guru mengampu kelas
CREATE TABLE IF NOT EXISTS guru_kelas (
  guru_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  kelas_id uuid REFERENCES kelas(id) ON DELETE CASCADE,
  PRIMARY KEY (guru_id, kelas_id)
);

-- Tabel kontrol sesi belajar kelas (BR-14, FR-24)
CREATE TABLE IF NOT EXISTS sesi_belajar (
  kelas_id uuid PRIMARY KEY REFERENCES kelas(id) ON DELETE CASCADE,
  terbuka boolean NOT NULL DEFAULT false,
  diubah_oleh uuid REFERENCES profiles(id),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);
