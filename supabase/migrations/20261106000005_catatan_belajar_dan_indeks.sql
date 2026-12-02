-- ============================================================================
-- MIGRASI 5: CATATAN BELAJAR DAN INDEKS (Spesifikasi Bagian 5.5)
-- ============================================================================

-- Tabel RAHASIA: Catatan Belajar Miskonsepsi Siswa (BR-09, FR-19)
-- Dikirim ke peramban HANYA saat jawaban salah sebagai umpan balik otomatis
CREATE TABLE IF NOT EXISTS catatan_belajar (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aktivitas_id uuid REFERENCES aktivitas(id) ON DELETE CASCADE,
  kuis_soal_id uuid REFERENCES kuis_soal(id) ON DELETE CASCADE,
  materi_cek_id uuid REFERENCES materi_cek(id) ON DELETE CASCADE,
  kuis_tambahan_soal_id uuid REFERENCES kuis_tambahan_soal(id) ON DELETE CASCADE,
  opsi_id text NOT NULL,                 -- ID pilihan salah, atau 'item:<id>'
  miskonsepsi text NOT NULL,
  penjelasan text NOT NULL,
  materi_bagian_id uuid REFERENCES materi_bagian(id),     -- Tautan bagian materi terkait
  CHECK (num_nonnulls(aktivitas_id, kuis_soal_id, materi_cek_id, kuis_tambahan_soal_id) = 1)
);

-- Indeks Unik Catatan Belajar Per Soal & Opsi
CREATE UNIQUE INDEX IF NOT EXISTS catatan_aktivitas_uq ON catatan_belajar (aktivitas_id, opsi_id) WHERE aktivitas_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS catatan_kuis_uq      ON catatan_belajar (kuis_soal_id, opsi_id) WHERE kuis_soal_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS catatan_cek_uq       ON catatan_belajar (materi_cek_id, opsi_id) WHERE materi_cek_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS catatan_tambahan_uq  ON catatan_belajar (kuis_tambahan_soal_id, opsi_id) WHERE kuis_tambahan_soal_id IS NOT NULL;

-- Indeks Performa Query untuk Skalabilitas Sistem
CREATE INDEX IF NOT EXISTS idx_profiles_kelas_id ON profiles (kelas_id);
CREATE INDEX IF NOT EXISTS idx_aktivitas_fase_urutan ON aktivitas (fase_id, urutan);
CREATE INDEX IF NOT EXISTS idx_respons_siswa_siswa_aktivitas ON respons_siswa (siswa_id, aktivitas_id);
CREATE INDEX IF NOT EXISTS idx_aktivitas_progres_siswa_status ON aktivitas_progres (siswa_id, status);
CREATE INDEX IF NOT EXISTS idx_pemakaian_petunjuk_siswa_id ON pemakaian_petunjuk (siswa_id);
CREATE INDEX IF NOT EXISTS idx_kuis_percobaan_siswa_id ON kuis_percobaan (siswa_id);
