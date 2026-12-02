-- ============================================================================
-- MIGRASI 7: FUNGSI STATUS FASE (SERVER ONLY) & TRIGGER PENGUNCI KONTEN
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. FUNGSI SQL status_fase (Hanya bisa dipanggil oleh server / service_role)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION status_fase(p_siswa uuid)
RETURNS TABLE (misi_nomor smallint, fase_nomor smallint, selesai boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.nomor, f.nomor,
         bool_and(COALESCE(ap.status IN ('selesai', 'dibantu'), false))
  FROM misi m
  JOIN fase f ON f.misi_id = m.id
  JOIN aktivitas a ON a.fase_id = f.id AND a.terbit
  LEFT JOIN aktivitas_progres ap ON ap.siswa_id = p_siswa AND ap.aktivitas_id = a.id
  WHERE m.terbit
  GROUP BY m.nomor, f.nomor;
$$;

-- Cabut hak akses dari klien umum dan hanya izinkan service_role (server)
REVOKE EXECUTE ON FUNCTION status_fase(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION status_fase(uuid) TO service_role;

-- ----------------------------------------------------------------------------
-- 2. TRIGGER PENGUNCI KONTEN AKTIVITAS YANG SUDAH PUNYA RESPONS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_kunci_konten_aktivitas()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF EXISTS (SELECT 1 FROM respons_siswa WHERE aktivitas_id = OLD.id) THEN
      RAISE EXCEPTION 'Tidak dapat menghapus aktivitas yang sudah memiliki respons siswa.';
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    IF EXISTS (SELECT 1 FROM respons_siswa WHERE aktivitas_id = OLD.id) THEN
      -- Hanya izinkan ubah kolom terbit
      IF OLD.konten IS DISTINCT FROM NEW.konten OR
         OLD.jenis IS DISTINCT FROM NEW.jenis OR
         OLD.komponen_ct IS DISTINCT FROM NEW.komponen_ct OR
         OLD.urutan IS DISTINCT FROM NEW.urutan OR
         OLD.fase_id IS DISTINCT FROM NEW.fase_id THEN
        RAISE EXCEPTION 'Konten aktivitas yang sudah dijawab siswa tidak boleh diubah.';
      END IF;
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_kunci_konten_aktivitas ON aktivitas;
CREATE TRIGGER trg_kunci_konten_aktivitas
BEFORE UPDATE OR DELETE ON aktivitas
FOR EACH ROW EXECUTE FUNCTION fn_kunci_konten_aktivitas();

CREATE OR REPLACE FUNCTION fn_kunci_aktivitas_kunci()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM respons_siswa WHERE aktivitas_id = OLD.aktivitas_id) THEN
    RAISE EXCEPTION 'Kunci aktivitas yang sudah dijawab siswa tidak boleh diubah atau dihapus.';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_kunci_aktivitas_kunci ON aktivitas_kunci;
CREATE TRIGGER trg_kunci_aktivitas_kunci
BEFORE UPDATE OR DELETE ON aktivitas_kunci
FOR EACH ROW EXECUTE FUNCTION fn_kunci_aktivitas_kunci();

-- ----------------------------------------------------------------------------
-- 3. TRIGGER PENGUNCI KUIS TAMBAHAN YANG SUDAH ADA HASIL (FR-29)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_kunci_kuis_tambahan_soal()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM kuis_tambahan_hasil WHERE materi_id = OLD.materi_id) THEN
    RAISE EXCEPTION 'Soal kuis tambahan yang sudah memiliki hasil pengerjaan tidak boleh diubah atau dihapus (FR-29).';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_kunci_kuis_tambahan_soal ON kuis_tambahan_soal;
CREATE TRIGGER trg_kunci_kuis_tambahan_soal
BEFORE UPDATE OR DELETE ON kuis_tambahan_soal
FOR EACH ROW EXECUTE FUNCTION fn_kunci_kuis_tambahan_soal();

CREATE OR REPLACE FUNCTION fn_kunci_kuis_tambahan_kunci()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM kuis_tambahan_soal s
    JOIN kuis_tambahan_hasil h ON h.materi_id = s.materi_id
    WHERE s.id = OLD.soal_id
  ) THEN
    RAISE EXCEPTION 'Kunci jawaban kuis tambahan yang sudah memiliki hasil pengerjaan tidak boleh diubah atau dihapus (FR-29).';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_kunci_kuis_tambahan_kunci ON kuis_tambahan_kunci;
CREATE TRIGGER trg_kunci_kuis_tambahan_kunci
BEFORE UPDATE OR DELETE ON kuis_tambahan_kunci
FOR EACH ROW EXECUTE FUNCTION fn_kunci_kuis_tambahan_kunci();
