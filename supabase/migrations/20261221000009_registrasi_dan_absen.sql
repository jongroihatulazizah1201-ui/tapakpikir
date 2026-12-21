-- ============================================================================
-- MIGRASI 9: PENDAFTARAN MANDIRI, NO. ABSEN, PROFIL LENGKAP, & PANEL GURU
-- ============================================================================

-- 1. Tambahkan kolom no_absen, profil_lengkap, dan email pada tabel profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS no_absen integer,
  ADD COLUMN IF NOT EXISTS profil_lengkap boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS email text;

-- Constraint rentang no_absen (1 s.d. 45, boleh NULL untuk akun uji coba/demo/guru)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_no_absen_check'
  ) THEN
    ALTER TABLE profiles
      ADD CONSTRAINT profiles_no_absen_check
      CHECK (no_absen IS NULL OR (no_absen >= 1 AND no_absen <= 45));
  END IF;
END $$;

-- Amankan seluruh akun eksisting (guru, peneliti, dan akun demo) agar profil_lengkap = true
UPDATE profiles SET profil_lengkap = true WHERE profil_lengkap IS DISTINCT FROM true;

-- Untuk akun baru setelah migrasi ini, default profil_lengkap = false
ALTER TABLE profiles
  ALTER COLUMN profil_lengkap SET DEFAULT false;

-- 2. Unique Partial Index: tidak ada no_absen ganda di kelas yang sama bagi siswa
CREATE UNIQUE INDEX IF NOT EXISTS unique_siswa_kelas_absen
  ON profiles (kelas_id, no_absen)
  WHERE peran = 'siswa' AND no_absen IS NOT NULL;

-- 3. Fungsi RPC (SECURITY DEFINER) untuk cek ketersediaan (kelas, no_absen) sebelum signUp
CREATE OR REPLACE FUNCTION cek_ketersediaan_absen(p_kelas_nama text, p_no_absen integer)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_kelas_id uuid;
  v_terpakai boolean;
BEGIN
  SELECT id INTO v_kelas_id FROM kelas WHERE nama = p_kelas_nama LIMIT 1;
  IF v_kelas_id IS NULL THEN
    RETURN true;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE peran = 'siswa'
      AND kelas_id = v_kelas_id
      AND no_absen = p_no_absen
  ) INTO v_terpakai;

  RETURN NOT v_terpakai;
END;
$$;

REVOKE ALL ON FUNCTION cek_ketersediaan_absen(text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cek_ketersediaan_absen(text, integer) TO anon, authenticated;

-- 4. Perbarui ringkasan_kelas(p_kelas) untuk menyertakan no_absen & urut ASC NULLS LAST
DROP FUNCTION IF EXISTS ringkasan_kelas(uuid);

CREATE OR REPLACE FUNCTION ringkasan_kelas(p_kelas uuid)
RETURNS TABLE (
  siswa_id uuid,
  nama text,
  username text,
  no_absen integer,
  email text,
  is_active boolean,
  misi1_status text,
  misi2_status text,
  misi3_status text,
  nilai_kuis_resmi smallint,
  nilai_kuis_terbaik smallint,
  total_petunjuk bigint,
  petunjuk_t1 bigint,
  petunjuk_t2 bigint,
  petunjuk_t3 bigint,
  jumlah_dibantu bigint,
  materi_dibaca bigint,
  materi_total bigint,
  macet boolean
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_peran peran;
BEGIN
  IF v_uid IS NOT NULL THEN
    SELECT p.peran INTO v_peran FROM profiles p WHERE p.id = v_uid AND p.is_active;
    IF v_peran IS NULL THEN
      RAISE EXCEPTION 'AKUN_NONAKTIF';
    END IF;
    IF v_peran <> 'peneliti_validator' THEN
      IF v_peran <> 'guru' OR NOT EXISTS (
        SELECT 1 FROM guru_kelas gk WHERE gk.guru_id = v_uid AND gk.kelas_id = p_kelas
      ) THEN
        RAISE EXCEPTION 'DILARANG';
      END IF;
    END IF;
  END IF;

  RETURN QUERY
  WITH total_materi AS (
    SELECT count(*)::bigint AS jml FROM materi_bagian WHERE terbit = true
  )
  SELECT
    p.id AS siswa_id,
    p.nama,
    p.username,
    p.no_absen,
    p.email,
    p.is_active,
    CASE
      WHEN EXISTS (SELECT 1 FROM refleksi r JOIN misi m ON m.id = r.misi_id WHERE r.siswa_id = p.id AND m.nomor = 1) THEN 'selesai'
      WHEN EXISTS (
        SELECT 1 FROM aktivitas_progres ap
        JOIN aktivitas a ON a.id = ap.aktivitas_id
        JOIN fase f ON f.id = a.fase_id
        JOIN misi m ON m.id = f.misi_id
        WHERE ap.siswa_id = p.id AND m.nomor = 1
      ) THEN 'berlangsung'
      ELSE 'belum_mulai'
    END AS misi1_status,
    CASE
      WHEN EXISTS (SELECT 1 FROM refleksi r JOIN misi m ON m.id = r.misi_id WHERE r.siswa_id = p.id AND m.nomor = 2) THEN 'selesai'
      WHEN EXISTS (
        SELECT 1 FROM aktivitas_progres ap
        JOIN aktivitas a ON a.id = ap.aktivitas_id
        JOIN fase f ON f.id = a.fase_id
        JOIN misi m ON m.id = f.misi_id
        WHERE ap.siswa_id = p.id AND m.nomor = 2
      ) THEN 'berlangsung'
      ELSE 'belum_mulai'
    END AS misi2_status,
    CASE
      WHEN EXISTS (SELECT 1 FROM refleksi r JOIN misi m ON m.id = r.misi_id WHERE r.siswa_id = p.id AND m.nomor = 3) THEN 'selesai'
      WHEN EXISTS (
        SELECT 1 FROM aktivitas_progres ap
        JOIN aktivitas a ON a.id = ap.aktivitas_id
        JOIN fase f ON f.id = a.fase_id
        JOIN misi m ON m.id = f.misi_id
        WHERE ap.siswa_id = p.id AND m.nomor = 3
      ) THEN 'berlangsung'
      ELSE 'belum_mulai'
    END AS misi3_status,
    (SELECT max(kp.nilai) FROM kuis_percobaan kp WHERE kp.siswa_id = p.id AND kp.percobaan_ke = 1 AND kp.kirim_pada IS NOT NULL)::smallint AS nilai_kuis_resmi,
    (SELECT max(kp.nilai) FROM kuis_percobaan kp WHERE kp.siswa_id = p.id AND kp.kirim_pada IS NOT NULL)::smallint AS nilai_kuis_terbaik,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id)::bigint AS total_petunjuk,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id AND pp.tingkat = 1)::bigint AS petunjuk_t1,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id AND pp.tingkat = 2)::bigint AS petunjuk_t2,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id AND pp.tingkat = 3)::bigint AS petunjuk_t3,
    (SELECT count(*) FROM aktivitas_progres ap WHERE ap.siswa_id = p.id AND ap.status = 'dibantu')::bigint AS jumlah_dibantu,
    (SELECT count(*) FROM progres_materi pm WHERE pm.siswa_id = p.id AND pm.dibaca_pada IS NOT NULL)::bigint AS materi_dibaca,
    (SELECT jml FROM total_materi) AS materi_total,
    EXISTS (
      SELECT 1 FROM aktivitas_progres ap
      WHERE ap.siswa_id = p.id
        AND ap.status = 'berlangsung'
        AND ap.jumlah_salah >= 3
    ) AS macet
  FROM profiles p
  WHERE p.peran = 'siswa'
    AND p.kelas_id = p_kelas
  ORDER BY p.no_absen ASC NULLS LAST, p.nama ASC;
END;
$$;
