-- ============================================================================
-- MIGRASI 6: KEAMANAN DATA, RLS, DAN FUNGSI BANTU (Spesifikasi Bagian 6)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. FUNGSI BANTU KEAMANAN (SECURITY DEFINER)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION auth_peran() RETURNS peran
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT peran FROM profiles WHERE id = auth.uid() AND is_active;
$$;

CREATE OR REPLACE FUNCTION kelas_siswa(s uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT kelas_id FROM profiles WHERE id = s;
$$;

CREATE OR REPLACE FUNCTION guru_mengampu(k uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM guru_kelas
    WHERE guru_id = auth.uid() AND kelas_id = k
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. CABUT SEMUA HAK TABEL DARI ANON & AUTHENTICATED (PRINSIP LEAST PRIVILEGE)
-- ----------------------------------------------------------------------------
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. HAPUS SEMUA KEBIJAKAN TULIS KLIEN (TULIS HANYA LEWAT SERVER / SERVICE ROLE)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS respons_siswa_insert_policy ON respons_siswa;
DROP POLICY IF EXISTS aktivitas_progres_insert_update_policy ON aktivitas_progres;
DROP POLICY IF EXISTS kuis_percobaan_insert_update_policy ON kuis_percobaan;
DROP POLICY IF EXISTS refleksi_insert_policy ON refleksi;
DROP POLICY IF EXISTS profiles_update_admin_policy ON profiles;
DROP POLICY IF EXISTS posisi_terakhir_insert_policy ON posisi_terakhir;
DROP POLICY IF EXISTS posisi_terakhir_update_policy ON posisi_terakhir;

-- ----------------------------------------------------------------------------
-- 4. BERIKAN HAK BACA (SELECT) SESUAI TABEL HAK BACA BAGIAN 6
-- ----------------------------------------------------------------------------
GRANT SELECT ON aktivitas_progres, pemakaian_petunjuk, progres_materi, refleksi,
                respons_siswa, kuis_percobaan, kuis_jawaban, profiles, v_kuis_nilai,
                materi_tambahan, materi_tambahan_kelas, sesi_belajar, posisi_terakhir,
                kelas, guru_kelas, kuis_tambahan_hasil
TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. AKTIFKAN RLS PADA SELURUH 28 TABEL DATABASE
-- ----------------------------------------------------------------------------
ALTER TABLE kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE guru_kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesi_belajar ENABLE ROW LEVEL SECURITY;
ALTER TABLE misi ENABLE ROW LEVEL SECURITY;
ALTER TABLE fase ENABLE ROW LEVEL SECURITY;
ALTER TABLE aktivitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE aktivitas_kunci ENABLE ROW LEVEL SECURITY;
ALTER TABLE petunjuk ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi_bagian ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi_cek ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi_cek_kunci ENABLE ROW LEVEL SECURITY;
ALTER TABLE respons_siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE aktivitas_progres ENABLE ROW LEVEL SECURITY;
ALTER TABLE pemakaian_petunjuk ENABLE ROW LEVEL SECURITY;
ALTER TABLE progres_materi ENABLE ROW LEVEL SECURITY;
ALTER TABLE posisi_terakhir ENABLE ROW LEVEL SECURITY;
ALTER TABLE refleksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_soal ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_kunci ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_percobaan ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_jawaban ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi_tambahan ENABLE ROW LEVEL SECURITY;
ALTER TABLE materi_tambahan_kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_tambahan_soal ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_tambahan_kunci ENABLE ROW LEVEL SECURITY;
ALTER TABLE kuis_tambahan_hasil ENABLE ROW LEVEL SECURITY;
ALTER TABLE catatan_belajar ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 6. KEBIJAKAN BACA (SELECT POLICIES) SESUAI MATRIKS HAK BACA BAGIAN 6
-- CATATAN: TABEL RAHASIA (*_kunci, petunjuk, catatan_belajar) TANPA POLICY
-- SEHINGGA TIDAK DAPAT DIBACA OLEH KLIEN SAMA SEKALI (ZERO LEAKAGE).
-- ----------------------------------------------------------------------------

-- PROFILES
DROP POLICY IF EXISTS profiles_select ON profiles;
CREATE POLICY profiles_select ON profiles FOR SELECT TO authenticated USING (
  id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_id))
  OR auth_peran() = 'peneliti_validator'
);

-- KELAS
DROP POLICY IF EXISTS kelas_select ON kelas;
CREATE POLICY kelas_select ON kelas FOR SELECT TO authenticated USING (true);

-- GURU_KELAS
DROP POLICY IF EXISTS guru_kelas_select ON guru_kelas;
CREATE POLICY guru_kelas_select ON guru_kelas FOR SELECT TO authenticated USING (
  guru_id = auth.uid() OR auth_peran() = 'peneliti_validator'
);

-- SESI_BELAJAR
DROP POLICY IF EXISTS sesi_select ON sesi_belajar;
CREATE POLICY sesi_select ON sesi_belajar FOR SELECT TO authenticated USING (
  kelas_id = kelas_siswa(auth.uid())
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_id))
  OR auth_peran() = 'peneliti_validator'
);

-- RESPONS_SISWA (Guru tidak membaca jawaban mentah, guru memakai ringkasan BR-01)
DROP POLICY IF EXISTS respons_select ON respons_siswa;
CREATE POLICY respons_select ON respons_siswa FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR auth_peran() = 'peneliti_validator'
);

-- AKTIVITAS_PROGRES
DROP POLICY IF EXISTS aktivitas_progres_select ON aktivitas_progres;
CREATE POLICY aktivitas_progres_select ON aktivitas_progres FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_siswa(siswa_id)))
  OR auth_peran() = 'peneliti_validator'
);

-- PEMAKAIAN_PETUNJUK
DROP POLICY IF EXISTS pemakaian_petunjuk_select ON pemakaian_petunjuk;
CREATE POLICY pemakaian_petunjuk_select ON pemakaian_petunjuk FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_siswa(siswa_id)))
  OR auth_peran() = 'peneliti_validator'
);

-- PROGRES_MATERI
DROP POLICY IF EXISTS progres_materi_select ON progres_materi;
CREATE POLICY progres_materi_select ON progres_materi FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_siswa(siswa_id)))
  OR auth_peran() = 'peneliti_validator'
);

-- POSISI_TERAKHIR
DROP POLICY IF EXISTS posisi_terakhir_select ON posisi_terakhir;
CREATE POLICY posisi_terakhir_select ON posisi_terakhir FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR auth_peran() = 'peneliti_validator'
);

-- REFLEKSI
DROP POLICY IF EXISTS refleksi_select ON refleksi;
CREATE POLICY refleksi_select ON refleksi FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_siswa(siswa_id)))
  OR auth_peran() = 'peneliti_validator'
);

-- KUIS_PERCOBAAN
DROP POLICY IF EXISTS kuis_percobaan_select ON kuis_percobaan;
CREATE POLICY kuis_percobaan_select ON kuis_percobaan FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_siswa(siswa_id)))
  OR auth_peran() = 'peneliti_validator'
);

-- KUIS_JAWABAN
DROP POLICY IF EXISTS kuis_jawaban_select ON kuis_jawaban;
CREATE POLICY kuis_jawaban_select ON kuis_jawaban FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM kuis_percobaan kp
    WHERE kp.id = percobaan_id AND kp.siswa_id = auth.uid()
  )
  OR auth_peran() = 'peneliti_validator'
);

-- MATERI_TAMBAHAN
DROP POLICY IF EXISTS materi_tambahan_select ON materi_tambahan;
CREATE POLICY materi_tambahan_select ON materi_tambahan FOR SELECT TO authenticated USING (
  (status = 'terbit' AND EXISTS (
    SELECT 1 FROM materi_tambahan_kelas mtk
    WHERE mtk.materi_id = id AND mtk.kelas_id = kelas_siswa(auth.uid())
  ))
  OR dibuat_oleh = auth.uid()
  OR auth_peran() = 'peneliti_validator'
);

-- MATERI_TAMBAHAN_KELAS
DROP POLICY IF EXISTS materi_tambahan_kelas_select ON materi_tambahan_kelas;
CREATE POLICY materi_tambahan_kelas_select ON materi_tambahan_kelas FOR SELECT TO authenticated USING (true);

-- KUIS_TAMBAHAN_HASIL
DROP POLICY IF EXISTS kuis_tambahan_hasil_select ON kuis_tambahan_hasil;
CREATE POLICY kuis_tambahan_hasil_select ON kuis_tambahan_hasil FOR SELECT TO authenticated USING (
  siswa_id = auth.uid()
  OR (auth_peran() = 'guru' AND guru_mengampu(kelas_siswa(siswa_id)))
  OR auth_peran() = 'peneliti_validator'
);
