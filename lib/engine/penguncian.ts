export type StatusNode = 'terkunci' | 'terbuka' | 'selesai' | 'dibantu';

export interface StatusMateri {
  kode: string;
  judul: string;
  urutan: number;
  status: 'terkunci' | 'terbuka' | 'selesai';
  dibaca: boolean;
}

export interface StatusFaseItem {
  nomor: number;
  jenis: string;
  ct_utama: string[];
  status: StatusNode;
}

export interface StatusMisiItem {
  id: string;
  nomor: number;
  judul: string;
  konteks_masalah: string;
  status: StatusNode;
  fase: StatusFaseItem[];
  refleksi_tersimpan: boolean;
}

export interface StatusKuis {
  status: StatusNode;
  nilai_resmi: number | null;
  nilai_latihan_terbaik: number | null;
}

export interface TargetLanjutkan {
  label: string;
  href: string;
  deskripsi: string;
  isOrientasi: boolean;
}

export interface PetaBelajarData {
  materi: StatusMateri[];
  misi: StatusMisiItem[];
  kuis: StatusKuis;
  targetLanjutkan: TargetLanjutkan;
  ringkasan: {
    materiSelesai: number;
    totalMateri: number;
    misiSelesai: number;
    totalMisi: number;
    kuisSelesai: boolean;
    persentaseTotal: number;
  };
  sesiTerbuka: boolean;
}

export interface EvaluasiPetaParams {
  profil: {
    id: string;
    nama: string;
    orientasi_selesai: boolean;
    validation_mode: boolean;
  };
  sesiTerbuka: boolean;
  daftarMateri: Array<{
    id: string;
    kode: string;
    judul: string;
    urutan: number;
  }>;
  progresMateri: Array<{
    bagian_id: string;
    dibaca_pada: string | null;
  }>;
  daftarMisi: Array<{
    id: string;
    nomor: number;
    judul: string;
    konteks_masalah: string;
  }>;
  daftarFase: Array<{
    id: string;
    misi_id: string;
    nomor: number;
    jenis: string;
    ct_utama: string[];
  }>;
  statusFaseDb: Array<{
    misi_nomor: number;
    fase_nomor: number;
    selesai: boolean;
  }>;
  refleksiMisiIds: string[];
  kuisNilai: {
    nilai_resmi: number | null;
    nilai_latihan_terbaik: number | null;
  } | null;
}

/**
 * Menghitung status setiap simpul peta belajar (Materi, Misi 1-3, Fase 1-5, Kuis)
 * berdasarkan aturan BR-02, BR-03, BR-11, FR-02, FR-03, FR-05, FR-30.
 */
export function evaluasiPetaBelajar(params: EvaluasiPetaParams): PetaBelajarData {
  const {
    profil,
    sesiTerbuka,
    daftarMateri,
    progresMateri,
    daftarMisi,
    daftarFase,
    statusFaseDb,
    refleksiMisiIds,
    kuisNilai,
  } = params;

  const isValidation = profil.validation_mode;

  // 1. Evaluasi Materi (M-01 sampai M-05)
  // M-01 dan M-02 selalu terbuka. M-03 s.d M-05 terbuka jika bagian sebelumnya sudah dibaca (FR-05, FR-30).
  const mapMateriDibaca = new Set(
    progresMateri.filter((p) => p.dibaca_pada !== null).map((p) => p.bagian_id)
  );

  const materiStatusList: StatusMateri[] = daftarMateri
    .sort((a, b) => a.urutan - b.urutan)
    .map((item, idx, arr) => {
      const dibaca = mapMateriDibaca.has(item.id);
      let status: 'terkunci' | 'terbuka' | 'selesai' = 'terkunci';

      if (dibaca) {
        status = 'selesai';
      } else if (isValidation || item.urutan <= 2) {
        status = 'terbuka';
      } else {
        const prevItem = arr[idx - 1];
        const prevDibaca = prevItem && mapMateriDibaca.has(prevItem.id);
        status = prevDibaca ? 'terbuka' : 'terkunci';
      }

      return {
        kode: item.kode,
        judul: item.judul,
        urutan: item.urutan,
        status,
        dibaca,
      };
    });

  // 2. Evaluasi Misi dan Fase
  // Peta status fase per misi_nomor & fase_nomor
  const mapFaseSelesai = new Map<string, boolean>();
  for (const sf of statusFaseDb) {
    mapFaseSelesai.set(`${sf.misi_nomor}-${sf.fase_nomor}`, sf.selesai);
  }

  const setRefleksiMisi = new Set(refleksiMisiIds);

  const misiStatusList: StatusMisiItem[] = [];
  let misiSebelumnyaSelesai = true; // Misi 1 prasyarat awalnya true

  for (const misi of daftarMisi.sort((a, b) => a.nomor - b.nomor)) {
    const refleksiAda = setRefleksiMisi.has(misi.id);
    const faseMisi = daftarFase
      .filter((f) => f.misi_id === misi.id)
      .sort((a, b) => a.nomor - b.nomor);

    // Misi terbuka jika misi sebelumnya selesai (atau Misi 1) DAN (sesi terbuka OR mode validasi)
    const misiBisaDibuka = isValidation || (misiSebelumnyaSelesai && sesiTerbuka);

    let faseSebelumnyaSelesai = true; // Fase 1 prasyaratnya tergantung keterbukaan misi
    const faseList: StatusFaseItem[] = [];

    for (const f of faseMisi) {
      const isSelesai = mapFaseSelesai.get(`${misi.nomor}-${f.nomor}`) === true;
      let status: StatusNode = 'terkunci';

      if (isSelesai) {
        status = 'selesai';
      } else if (isValidation) {
        status = 'terbuka';
      } else if (misiBisaDibuka && faseSebelumnyaSelesai) {
        status = 'terbuka';
      } else {
        status = 'terkunci';
      }

      faseList.push({
        nomor: f.nomor,
        jenis: f.jenis,
        ct_utama: f.ct_utama,
        status,
      });

      // Update prasyarat untuk fase berikutnya
      faseSebelumnyaSelesai = isSelesai;
    }

    const semuaFaseSelesai = faseMisi.length > 0 && faseMisi.every(
      (f) => mapFaseSelesai.get(`${misi.nomor}-${f.nomor}`) === true
    );

    const misiSelesaiLengkap = semuaFaseSelesai && refleksiAda;

    let misiNodeStatus: StatusNode = 'terkunci';
    if (misiSelesaiLengkap) {
      misiNodeStatus = 'selesai';
    } else if (isValidation || misiBisaDibuka) {
      misiNodeStatus = 'terbuka';
    }

    misiStatusList.push({
      id: misi.id,
      nomor: misi.nomor,
      judul: misi.judul,
      konteks_masalah: misi.konteks_masalah,
      status: misiNodeStatus,
      fase: faseList,
      refleksi_tersimpan: refleksiAda,
    });

    misiSebelumnyaSelesai = misiSelesaiLengkap;
  }

  // 3. Evaluasi Kuis Akhir
  // Kuis akhir terbuka HANYA jika ketiga misi selesai (BR-11)
  const semuaMisiSelesai =
    misiStatusList.length === 3 &&
    misiStatusList.every((m) => m.status === 'selesai');

  let kuisStatus: StatusNode = 'terkunci';
  const sudahKuis = kuisNilai?.nilai_resmi !== null && kuisNilai?.nilai_resmi !== undefined;

  if (sudahKuis) {
    kuisStatus = 'selesai';
  } else if (isValidation || semuaMisiSelesai) {
    kuisStatus = 'terbuka';
  }

  const kuis: StatusKuis = {
    status: kuisStatus,
    nilai_resmi: kuisNilai?.nilai_resmi ?? null,
    nilai_latihan_terbaik: kuisNilai?.nilai_latihan_terbaik ?? null,
  };

  // 4. Hitung Target Lanjutkan (FR-02)
  let targetLanjutkan: TargetLanjutkan;

  if (!profil.orientasi_selesai && !isValidation) {
    // Siswa baru diarahkan pertama kali ke Petunjuk Penggunaan (S-02, FR-02)
    targetLanjutkan = {
      label: 'Buka Petunjuk Penggunaan',
      href: '/petunjuk-penggunaan',
      deskripsi: 'Pelajari pengenalan alur PBL, 5 komponen CT, dan cara meminta petunjuk.',
      isOrientasi: true,
    };
  } else {
    // Cari fase aktif pertama yang belum selesai
    let targetMisi: StatusMisiItem | undefined;
    let targetFase: StatusFaseItem | undefined;

    for (const m of misiStatusList) {
      if (m.status !== 'selesai') {
        targetMisi = m;
        for (const f of m.fase) {
          if (f.status === 'terbuka') {
            targetFase = f;
            break;
          }
        }
        break;
      }
    }

    if (targetMisi && targetFase) {
      targetLanjutkan = {
        label: `Lanjutkan Misi ${targetMisi.nomor} - Fase ${targetFase.nomor}`,
        href: `/misi/${targetMisi.nomor}/fase/${targetFase.nomor}`,
        deskripsi: `${targetMisi.judul} (${targetFase.jenis.replace('_', ' ')})`,
        isOrientasi: false,
      };
    } else if (targetMisi && !targetMisi.refleksi_tersimpan && targetMisi.fase.every((f) => f.status === 'selesai')) {
      targetLanjutkan = {
        label: `Isi Refleksi Misi ${targetMisi.nomor}`,
        href: `/misi/${targetMisi.nomor}/refleksi`,
        deskripsi: 'Tuliskan pemahaman dan tantangan yang kamu temukan.',
        isOrientasi: false,
      };
    } else if (kuis.status === 'terbuka') {
      targetLanjutkan = {
        label: 'Mulai Kuis Akhir',
        href: '/kuis',
        deskripsi: 'Uji pemahaman konsep tekanan dan computational thinking.',
        isOrientasi: false,
      };
    } else if (kuis.status === 'selesai') {
      targetLanjutkan = {
        label: 'Lihat Hasil Kuis',
        href: '/kuis/hasil',
        deskripsi: 'Tinjau pencapaian nilai resmi dan penguasaan CT kamu.',
        isOrientasi: false,
      };
    } else {
      targetLanjutkan = {
        label: 'Lihat Peta Belajar',
        href: '/peta',
        deskripsi: 'Pilih bagian materi atau misi yang ingin kamu pelajari.',
        isOrientasi: false,
      };
    }
  }

  // 5. Ringkasan Progres
  const materiSelesai = materiStatusList.filter((m) => m.status === 'selesai').length;
  const misiSelesai = misiStatusList.filter((m) => m.status === 'selesai').length;
  const kuisSelesai = kuis.status === 'selesai';

  // Total pembagi progres: 5 materi (25%) + 3 misi (60%) + 1 kuis (15%) = 100%
  const skorMateri = (materiSelesai / Math.max(materiStatusList.length, 1)) * 25;
  const skorMisi = (misiSelesai / Math.max(misiStatusList.length, 1)) * 60;
  const skorKuis = kuisSelesai ? 15 : 0;
  const persentaseTotal = Math.min(100, Math.round(skorMateri + skorMisi + skorKuis));

  return {
    materi: materiStatusList,
    misi: misiStatusList,
    kuis,
    targetLanjutkan,
    ringkasan: {
      materiSelesai,
      totalMateri: materiStatusList.length,
      misiSelesai,
      totalMisi: misiStatusList.length,
      kuisSelesai,
      persentaseTotal,
    },
    sesiTerbuka,
  };
}

/**
 * Menghitung batas waktu minimal membaca suatu bagian materi (Spesifikasi Bagian 7.5, FR-30).
 * Rumus: batas_detik = ceil(0.4 * (jumlah_kata / 200) * 60) = ceil(0.12 * jumlah_kata).
 * Contoh wajib: bagian 200 kata menghasilkan batas 24 detik.
 */
export function hitungBatasWaktuBaca(jumlahKata: number): number {
  if (jumlahKata <= 0) return 0;
  return Math.ceil(0.12 * jumlahKata);
}

/**
 * Memeriksa keterbukaan suatu bagian materi (BR-02, FR-05, FR-30).
 * - M-01 dan M-02 selalu terbuka.
 * - M-03 sampai M-05 terbuka bila bagian materi sebelumnya sudah dibaca.
 * - Selalu terbuka bila bypassKunci / Mode Uji Validasi aktif.
 */
export function cekMateriTerbuka(
  urutan: number,
  sebelumnyaDibaca: boolean,
  bypassKunci = false
): boolean {
  if (bypassKunci) return true;
  if (urutan <= 2) return true;
  return sebelumnyaDibaca;
}

/**
 * Memeriksa keterbukaan fase dalam suatu misi (BR-02, BR-03).
 * - Fase 1 terbuka jika misi terbuka.
 * - Fase 2 sampai 5 terbuka jika fase sebelumnya sudah selesai (atau dibantu).
 * - Selalu terbuka bila bypassKunci aktif.
 */
export function cekFaseTerbuka(
  nomorFase: number,
  faseSebelumnyaSelesai: boolean,
  misiTerbuka: boolean,
  bypassKunci = false
): boolean {
  if (bypassKunci) return true;
  if (!misiTerbuka) return false;
  if (nomorFase === 1) return true;
  return faseSebelumnyaSelesai;
}

/**
 * Memeriksa keterbukaan misi (BR-02, BR-03).
 * - Misi 1 terbuka jika sesi belajar dibuka oleh guru (atau mode validasi).
 * - Misi 2 terbuka jika Misi 1 selesai (fase 5 selesai & refleksi tersimpan) DAN sesi terbuka.
 * - Misi 3 terbuka jika Misi 2 selesai DAN sesi terbuka.
 * - Selalu terbuka bila bypassKunci aktif.
 */
export function cekMisiTerbuka(
  nomorMisi: number,
  misiSebelumnyaSelesai: boolean,
  sesiTerbuka: boolean,
  bypassKunci = false
): boolean {
  if (bypassKunci) return true;
  if (!sesiTerbuka) return false;
  if (nomorMisi === 1) return true;
  return misiSebelumnyaSelesai;
}

/**
 * Memeriksa keterbukaan kuis akhir (BR-11, FR-18).
 * - Kuis terbuka hanya jika ketiga misi (Misi 1, 2, 3) telah selesai seluruhnya.
 * - Selalu terbuka bila bypassKunci aktif.
 */
export function cekKuisTerbuka(
  semuaMisiSelesai: boolean,
  bypassKunci = false
): boolean {
  if (bypassKunci) return true;
  return semuaMisiSelesai;
}


