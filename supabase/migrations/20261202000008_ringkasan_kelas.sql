-- ============================================================================
-- MIGRASI 8: FUNGSI SQL ringkasan_kelas(p_kelas) (Spesifikasi Bagian 11.3)
-- ============================================================================

CREATE OR REPLACE FUNCTION ringkasan_kelas(p_kelas uuid)
RETURNS TABLE (
  siswa_id uuid,
  nama text,
  username text,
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
  -- Jika dipanggil dengan konteks pengguna (authenticated), periksa izin akses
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
  ),
  misi_aktivitas AS (
    SELECT m.nomor AS misi_nomor, count(a.id)::bigint AS total_akt
    FROM misi m
    JOIN fase f ON f.misi_id = m.id
    JOIN aktivitas a ON a.fase_id = f.id AND a.terbit = true
    WHERE m.terbit = true
    GROUP BY m.nomor
  )
  SELECT
    p.id AS siswa_id,
    p.nama,
    p.username,
    p.is_active,
    -- Status Misi 1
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
    -- Status Misi 2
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
    -- Status Misi 3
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
    -- Nilai Kuis
    (SELECT max(kp.nilai) FROM kuis_percobaan kp WHERE kp.siswa_id = p.id AND kp.percobaan_ke = 1 AND kp.kirim_pada IS NOT NULL)::smallint AS nilai_kuis_resmi,
    (SELECT max(kp.nilai) FROM kuis_percobaan kp WHERE kp.siswa_id = p.id AND kp.kirim_pada IS NOT NULL)::smallint AS nilai_kuis_terbaik,
    -- Pemakaian Petunjuk
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id)::bigint AS total_petunjuk,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id AND pp.tingkat = 1)::bigint AS petunjuk_t1,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id AND pp.tingkat = 2)::bigint AS petunjuk_t2,
    (SELECT count(*) FROM pemakaian_petunjuk pp WHERE pp.siswa_id = p.id AND pp.tingkat = 3)::bigint AS petunjuk_t3,
    -- Jumlah aktivitas dibantu (BR-08)
    (SELECT count(*) FROM aktivitas_progres ap WHERE ap.siswa_id = p.id AND ap.status = 'dibantu')::bigint AS jumlah_dibantu,
    -- Materi dibaca (FR-30)
    (SELECT count(*) FROM progres_materi pm WHERE pm.siswa_id = p.id AND pm.dibaca_pada IS NOT NULL)::bigint AS materi_dibaca,
    (SELECT jml FROM total_materi) AS materi_total,
    -- Tanda macet: ada aktivitas berlangsung dengan jumlah_salah >= 3 (Bagian 11.3)
    EXISTS (
      SELECT 1 FROM aktivitas_progres ap
      WHERE ap.siswa_id = p.id
        AND ap.status = 'berlangsung'
        AND ap.jumlah_salah >= 3
    ) AS macet
  FROM profiles p
  WHERE p.peran = 'siswa'
    AND p.kelas_id = p_kelas
  ORDER BY p.nama ASC;
END;
$$;

REVOKE EXECUTE ON FUNCTION ringkasan_kelas(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION ringkasan_kelas(uuid) TO authenticated, service_role;
