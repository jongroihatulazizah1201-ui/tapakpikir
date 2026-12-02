import { createServiceClient } from '@/lib/supabase/service';
import type { KonteksPengguna } from '@/lib/konteks';

export interface KelasGuruItem {
  id: string;
  nama: string;
  tahun_ajaran: string;
  sesi_terbuka: boolean;
  diubah_pada: string | null;
}

export interface RingkasanSiswaRow {
  siswa_id: string;
  nama: string;
  username: string;
  is_active: boolean;
  misi1_status: 'belum_mulai' | 'berlangsung' | 'selesai';
  misi2_status: 'belum_mulai' | 'berlangsung' | 'selesai';
  misi3_status: 'belum_mulai' | 'berlangsung' | 'selesai';
  nilai_kuis_resmi: number | null;
  nilai_kuis_terbaik: number | null;
  total_petunjuk: number;
  petunjuk_t1: number;
  petunjuk_t2: number;
  petunjuk_t3: number;
  jumlah_dibantu: number;
  materi_dibaca: number;
  materi_total: number;
  macet: boolean;
}

/**
 * Mengambil daftar kelas yang dapat diakses pengguna (kelas yang diampu guru, atau semua kelas untuk peneliti_validator).
 */
export async function ambilDaftarKelasUntukGuru(
  konteks: KonteksPengguna
): Promise<KelasGuruItem[]> {
  const supabase = createServiceClient();

  let kelasIdsFilter: string[] | null = null;
  if (konteks.profil.peran === 'guru') {
    const { data: gk } = await supabase
      .from('guru_kelas')
      .select('kelas_id')
      .eq('guru_id', konteks.user.id);
    kelasIdsFilter = (gk || []).map((row) => row.kelas_id);
    if (kelasIdsFilter.length === 0) return [];
  }

  let query = supabase
    .from('kelas')
    .select('id, nama, tahun_ajaran, sesi_belajar(terbuka, diubah_pada)')
    .order('nama', { ascending: true });

  if (kelasIdsFilter) {
    query = query.in('id', kelasIdsFilter);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  return data.map((k: any) => {
    const sesi = Array.isArray(k.sesi_belajar) ? k.sesi_belajar[0] : k.sesi_belajar;
    return {
      id: k.id,
      nama: k.nama,
      tahun_ajaran: k.tahun_ajaran,
      sesi_terbuka: Boolean(sesi?.terbuka),
      diubah_pada: sesi?.diubah_pada ?? null,
    };
  });
}

/**
 * Memeriksa apakah pengguna berhak mengakses kelas tertentu (guru mengampu atau peneliti_validator).
 */
export async function cekIzinKelasGuru(
  konteks: KonteksPengguna,
  kelasId: string
): Promise<boolean> {
  if (konteks.profil.peran === 'peneliti_validator') return true;
  if (konteks.profil.peran !== 'guru') return false;

  const supabase = createServiceClient();
  const { data } = await supabase
    .from('guru_kelas')
    .select('kelas_id')
    .eq('guru_id', konteks.user.id)
    .eq('kelas_id', kelasId)
    .maybeSingle();

  return Boolean(data);
}

/**
 * Memanggil fungsi SQL ringkasan_kelas(p_kelas) untuk mendapatkan progres siswa di kelas.
 */
export async function ambilRingkasanKelas(
  kelasId: string
): Promise<RingkasanSiswaRow[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc('ringkasan_kelas', {
    p_kelas: kelasId,
  });

  if (error) {
    throw new Error(error.message || 'Gagal memuat ringkasan kelas.');
  }

  return (data || []).map((row: any) => ({
    siswa_id: row.siswa_id,
    nama: row.nama,
    username: row.username,
    is_active: Boolean(row.is_active),
    misi1_status: row.misi1_status,
    misi2_status: row.misi2_status,
    misi3_status: row.misi3_status,
    nilai_kuis_resmi: row.nilai_kuis_resmi ?? null,
    nilai_kuis_terbaik: row.nilai_kuis_terbaik ?? null,
    total_petunjuk: Number(row.total_petunjuk || 0),
    petunjuk_t1: Number(row.petunjuk_t1 || 0),
    petunjuk_t2: Number(row.petunjuk_t2 || 0),
    petunjuk_t3: Number(row.petunjuk_t3 || 0),
    jumlah_dibantu: Number(row.jumlah_dibantu || 0),
    materi_dibaca: Number(row.materi_dibaca || 0),
    materi_total: Number(row.materi_total || 0),
    macet: Boolean(row.macet),
  }));
}

/**
 * Mengambil detail progres siswa untuk G-02 & G-03 (tanpa jawaban mentah respons_siswa).
 */
export async function ambilDetailSiswaUntukGuru(
  konteks: KonteksPengguna,
  siswaId: string
) {
  const supabase = createServiceClient();

  const { data: siswa, error: errSiswa } = await supabase
    .from('profiles')
    .select('id, nama, username, peran, kelas_id, is_active, kelas:kelas_id(id, nama)')
    .eq('id', siswaId)
    .eq('peran', 'siswa')
    .maybeSingle();

  if (errSiswa || !siswa || !siswa.kelas_id) {
    return null;
  }

  const diizinkan = await cekIzinKelasGuru(konteks, siswa.kelas_id);
  if (!diizinkan) {
    return 'DILARANG' as const;
  }

  const [
    { data: aktivitasList },
    { data: progresAktivitas },
    { data: petunjukList },
    { data: materiList },
    { data: progresMateri },
    { data: refleksiList },
    { data: kuisList },
  ] = await Promise.all([
    supabase
      .from('aktivitas')
      .select('id, urutan, jenis, komponen_ct, fase:fase_id(nomor, jenis, misi:misi_id(nomor, judul))')
      .eq('terbit', true),
    supabase
      .from('aktivitas_progres')
      .select('aktivitas_id, status, jumlah_salah, tingkat_tertinggi, dibuka_pada, selesai_pada')
      .eq('siswa_id', siswaId),
    supabase
      .from('pemakaian_petunjuk')
      .select('id, aktivitas_id, tingkat, pemicu, setelah_salah_ke, dibuka_pada')
      .eq('siswa_id', siswaId)
      .order('dibuka_pada', { ascending: false }),
    supabase
      .from('materi_bagian')
      .select('id, kode, urutan, judul, jumlah_kata')
      .eq('terbit', true)
      .order('urutan', { ascending: true }),
    supabase
      .from('progres_materi')
      .select('bagian_id, waktu_aktif_detik, gulir_selesai, cek_benar, dibaca_pada')
      .eq('siswa_id', siswaId),
    supabase
      .from('refleksi')
      .select('id, skala_keyakinan, langkah_sulit, dibuat_pada, misi:misi_id(nomor, judul)')
      .eq('siswa_id', siswaId),
    supabase
      .from('kuis_percobaan')
      .select('id, percobaan_ke, resmi, nilai, jumlah_benar, jumlah_soal, ringkasan_ct, kirim_pada')
      .eq('siswa_id', siswaId)
      .not('kirim_pada', 'is', null)
      .order('percobaan_ke', { ascending: true }),
  ]);

  const mapAktivitas = new Map<string, any>();
  for (const akt of aktivitasList || []) {
    const fase = Array.isArray(akt.fase) ? akt.fase[0] : akt.fase;
    const misi = fase ? (Array.isArray(fase.misi) ? fase.misi[0] : fase.misi) : null;
    const kode = misi && fase ? `M${misi.nomor}-F${fase.nomor}-A${akt.urutan}` : akt.id;
    mapAktivitas.set(akt.id, {
      id: akt.id,
      kode,
      misiNomor: misi?.nomor ?? 0,
      misiJudul: misi?.judul ?? '',
      faseNomor: fase?.nomor ?? 0,
      urutan: akt.urutan,
      jenis: akt.jenis,
      komponen_ct: akt.komponen_ct,
    });
  }

  const progresMap = new Map((progresAktivitas || []).map((p) => [p.aktivitas_id, p]));
  const aktivitasProgres = Array.from(mapAktivitas.values())
    .sort((a, b) => a.misiNomor - b.misiNomor || a.faseNomor - b.faseNomor || a.urutan - b.urutan)
    .map((meta) => {
      const prog = progresMap.get(meta.id);
      return {
        ...meta,
        status: prog?.status ?? 'belum_mulai',
        jumlah_salah: prog?.jumlah_salah ?? 0,
        tingkat_tertinggi: prog?.tingkat_tertinggi ?? 0,
        selesai_pada: prog?.selesai_pada ?? null,
        macet: prog?.status === 'berlangsung' && (prog?.jumlah_salah ?? 0) >= 3,
      };
    });

  const pemakaianPetunjuk = (petunjukList || []).map((pt) => {
    const meta = mapAktivitas.get(pt.aktivitas_id);
    return {
      id: pt.id,
      kode_aktivitas: meta?.kode ?? pt.aktivitas_id,
      tingkat: pt.tingkat,
      pemicu: pt.pemicu,
      setelah_salah_ke: pt.setelah_salah_ke,
      dibuka_pada: pt.dibuka_pada,
    };
  });

  const progresMateriMap = new Map((progresMateri || []).map((pm) => [pm.bagian_id, pm]));
  const statusMateri = (materiList || []).map((m) => {
    const pm = progresMateriMap.get(m.id);
    return {
      id: m.id,
      kode: m.kode,
      judul: m.judul,
      waktu_aktif_detik: pm?.waktu_aktif_detik ?? 0,
      gulir_selesai: Boolean(pm?.gulir_selesai),
      cek_benar: Boolean(pm?.cek_benar),
      dibaca_pada: pm?.dibaca_pada ?? null,
    };
  });

  const refleksi = (refleksiList || []).map((r: any) => {
    const misi = Array.isArray(r.misi) ? r.misi[0] : r.misi;
    return {
      id: r.id,
      misi_nomor: misi?.nomor ?? 0,
      misi_judul: misi?.judul ?? '',
      skala_keyakinan: r.skala_keyakinan,
      langkah_sulit: r.langkah_sulit,
      dibuat_pada: r.dibuat_pada,
    };
  });

  const kelasObj = Array.isArray(siswa.kelas) ? siswa.kelas[0] : siswa.kelas;

  return {
    siswa: {
      id: siswa.id,
      nama: siswa.nama,
      username: siswa.username,
      is_active: siswa.is_active,
      kelas_id: siswa.kelas_id,
      kelas_nama: kelasObj?.nama ?? '-',
    },
    aktivitasProgres,
    pemakaianPetunjuk,
    statusMateri,
    refleksi,
    kuisPercobaan: kuisList || [],
  };
}
