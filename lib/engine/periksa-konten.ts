/**
 * lib/engine/periksa-konten.ts
 *
 * Pemeriksaan konten sebelum terbit (Spesifikasi Teknis Bagian 7.6):
 * - Tiap misi punya 5 fase (1..5)
 * - Fase 5 memuat minimal 2 jenis kesalahan berbeda (BR-10)
 * - Tiap aktivitas punya petunjuk T1 sampai T3
 * - Tiap pilihan salah punya catatan belajar
 * - Teks petunjuk tidak memuat nilai kunci isian angka
 * - Materi maksimal 200 kata dengan tepat 1 visual (FR-05), dipecah per layar `---`,
 *   peringatan > 60 kata dan galat > 80 kata (NFR-05)
 * - Kuis mewakili tiap komponen CT minimal satu soal (FR-18)
 */

export interface TemuanPeriksa {
  tingkat: 'galat' | 'peringatan';
  kode: string;
  lokasi: string;
  pesan: string;
}

export interface DataPeriksaKonten {
  misi: Array<{
    id: string;
    nomor: number;
    judul: string;
    terbit?: boolean;
  }>;
  fase: Array<{
    id: string;
    misi_id: string;
    nomor: number;
    jenis: string;
  }>;
  aktivitas: Array<{
    id: string;
    fase_id: string;
    urutan: number;
    jenis: string;
    konten: Record<string, any>;
    kunci: Record<string, any> | null;
    petunjuk: Array<{ tingkat: number; isi: string }>;
    catatan_opsi_ids: string[];
  }>;
  materi: Array<{
    id: string;
    kode: string;
    judul: string;
    isi_md: string;
    jumlah_kata: number;
    visual_utama: string;
    cek?: {
      id: string;
      opsi: Array<{ id: string; teks: string }>;
      opsi_benar: string | null;
      catatan_opsi_ids: string[];
    } | null;
  }>;
  kuis_soal: Array<{
    id: string;
    urutan: number;
    komponen_ct: string[];
    terbit?: boolean;
  }>;
}

const KOMPONEN_CT_WAJIB = [
  'dekomposisi',
  'pengenalan_pola',
  'abstraksi',
  'desain_algoritma',
  'debugging',
] as const;

export function hitungKata(teks: string): number {
  const bersih = teks.replace(/---/g, ' ').trim();
  if (!bersih) return 0;
  return bersih.split(/\s+/).filter(Boolean).length;
}

function teksMengandungAngkaKunci(teks: string, nilaiKunci: number): boolean {
  const variasi = new Set<string>([
    String(nilaiKunci),
    String(nilaiKunci).replace('.', ','),
  ]);

  // Format ribuan Indonesia (mis. 20.000) untuk bilangan bulat >= 1000
  if (Number.isInteger(nilaiKunci) && Math.abs(nilaiKunci) >= 1000) {
    variasi.add(nilaiKunci.toLocaleString('id-ID'));
  }

  for (const v of variasi) {
    const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^0-9.,])${escaped}([^0-9.,]|$)`, 'i');
    if (regex.test(teks)) {
      return true;
    }
  }
  return false;
}

export function periksaKontenSebelumTerbit(data: DataPeriksaKonten): {
  lolos: boolean;
  galat: TemuanPeriksa[];
  peringatan: TemuanPeriksa[];
} {
  const temuan: TemuanPeriksa[] = [];

  // 1. Periksa setiap misi: wajib punya 5 fase (1..5) & Fase 5 punya >= 2 jenis kesalahan berbeda
  for (const m of data.misi) {
    const faseMisi = data.fase.filter((f) => f.misi_id === m.id);
    const nomorSet = new Set(faseMisi.map((f) => f.nomor));
    for (let n = 1; n <= 5; n++) {
      if (!nomorSet.has(n)) {
        temuan.push({
          tingkat: 'galat',
          kode: 'FASE_TIDAK_LENGKAP',
          lokasi: `Misi ${m.nomor}`,
          pesan: `Misi ${m.nomor} belum memiliki Fase ${n}.`,
        });
      }
    }

    const fase5 = faseMisi.find((f) => f.nomor === 5);
    if (fase5) {
      const aktF5 = data.aktivitas.filter((a) => a.fase_id === fase5.id);
      if (aktF5.length === 0) {
        temuan.push({
          tingkat: 'galat',
          kode: 'FASE5_KOSONG',
          lokasi: `Misi ${m.nomor} Fase 5`,
          pesan: `Misi ${m.nomor} Fase 5 belum memiliki aktivitas debugging.`,
        });
      }
      const jenisKesalahanSet = new Set<string>();
      for (const a of aktF5) {
        if (a.jenis === 'tandai_langkah' && a.kunci?.jenis_kesalahan) {
          for (const jk of Object.values(a.kunci.jenis_kesalahan)) {
            if (typeof jk === 'string' && jk.trim()) {
              jenisKesalahanSet.add(jk.trim());
            }
          }
        }
      }
      if (jenisKesalahanSet.size < 2) {
        temuan.push({
          tingkat: 'galat',
          kode: 'JENIS_KESALAHAN_KURANG',
          lokasi: `Misi ${m.nomor} Fase 5`,
          pesan: `Fase 5 harus memuat minimal 2 jenis kesalahan berbeda (BR-10), ditemukan ${jenisKesalahanSet.size}.`,
        });
      }
    }
  }

  // 2. Periksa setiap aktivitas
  const faseMap = new Map(data.fase.map((f) => [f.id, f]));
  const misiMap = new Map(data.misi.map((m) => [m.id, m]));

  for (const a of data.aktivitas) {
    const f = faseMap.get(a.fase_id);
    const m = f ? misiMap.get(f.misi_id) : undefined;
    const lokasi = m && f ? `M${m.nomor}-F${f.nomor}-A${a.urutan}` : a.id;

    // 2a. Petunjuk T1..T3 wajib lengkap
    const tingkatSet = new Set(a.petunjuk.map((p) => p.tingkat));
    for (const t of [1, 2, 3]) {
      const pt = a.petunjuk.find((p) => p.tingkat === t);
      if (!tingkatSet.has(t) || !pt || !pt.isi.trim()) {
        temuan.push({
          tingkat: 'galat',
          kode: 'PETUNJUK_TIDAK_LENGKAP',
          lokasi,
          pesan: `Aktivitas ${lokasi} belum memiliki petunjuk T${t}.`,
        });
      }
    }

    // 2b. Teks petunjuk tidak boleh memuat nilai kunci isian angka
    const nilaiKunciList: number[] = [];
    if (a.jenis === 'isian_angka' && typeof a.kunci?.nilai === 'number') {
      nilaiKunciList.push(a.kunci.nilai);
    }
    if (
      a.jenis === 'tandai_langkah' &&
      a.kunci?.hitung_ulang &&
      typeof a.kunci.hitung_ulang.nilai === 'number'
    ) {
      nilaiKunciList.push(a.kunci.hitung_ulang.nilai);
    }

    for (const nilaiKunci of nilaiKunciList) {
      for (const pt of a.petunjuk) {
        if (teksMengandungAngkaKunci(pt.isi, nilaiKunci)) {
          temuan.push({
            tingkat: 'galat',
            kode: 'PETUNJUK_BOCOR_KUNCI',
            lokasi,
            pesan: `Petunjuk T${pt.tingkat} pada ${lokasi} memuat nilai kunci isian angka (${nilaiKunci}).`,
          });
        }
      }
    }

    // 2c. Pilihan salah wajib punya catatan belajar
    const catatanSet = new Set(a.catatan_opsi_ids);
    if (a.jenis === 'pilih_tunggal' && Array.isArray(a.konten?.opsi)) {
      const benarId = a.kunci?.benar;
      for (const op of a.konten.opsi) {
        if (op.id !== benarId && !catatanSet.has(op.id)) {
          temuan.push({
            tingkat: 'galat',
            kode: 'CATATAN_BELAJAR_HILANG',
            lokasi,
            pesan: `Pilihan salah "${op.id}" pada ${lokasi} belum memiliki catatan belajar.`,
          });
        }
      }
    } else if (a.jenis === 'pilih_ganda' && Array.isArray(a.konten?.opsi)) {
      const benarSet = new Set<string>(Array.isArray(a.kunci?.benar) ? a.kunci.benar : []);
      for (const op of a.konten.opsi) {
        if (!benarSet.has(op.id) && !catatanSet.has(op.id)) {
          temuan.push({
            tingkat: 'galat',
            kode: 'CATATAN_BELAJAR_HILANG',
            lokasi,
            pesan: `Pilihan salah "${op.id}" pada ${lokasi} belum memiliki catatan belajar.`,
          });
        }
      }
    } else if (a.jenis === 'simulasi_pilih' && Array.isArray(a.konten?.pernyataan)) {
      const benarSet = new Set<string>(Array.isArray(a.kunci?.benar) ? a.kunci.benar : []);
      for (const p of a.konten.pernyataan) {
        if (!benarSet.has(p.id) && !catatanSet.has(p.id)) {
          temuan.push({
            tingkat: 'galat',
            kode: 'CATATAN_BELAJAR_HILANG',
            lokasi,
            pesan: `Pernyataan salah "${p.id}" pada ${lokasi} belum memiliki catatan belajar.`,
          });
        }
      }
    }
  }

  // 3. Periksa 5 bagian materi (FR-05, NFR-05)
  for (const mat of data.materi) {
    if (!mat.visual_utama || !mat.visual_utama.trim()) {
      temuan.push({
        tingkat: 'galat',
        kode: 'MATERI_TANPA_VISUAL',
        lokasi: mat.kode,
        pesan: `Materi ${mat.kode} wajib memiliki tepat satu visual_utama (FR-05).`,
      });
    }

    const totalKata = hitungKata(mat.isi_md);
    if (totalKata > 200 || mat.jumlah_kata > 200) {
      temuan.push({
        tingkat: 'galat',
        kode: 'MATERI_MELEBIHI_200_KATA',
        lokasi: mat.kode,
        pesan: `Materi ${mat.kode} memiliki ${totalKata} kata (maksimal 200 kata, FR-05).`,
      });
    }

    const layarList = mat.isi_md
      .split(/\n?---\n?/)
      .map((s) => s.trim())
      .filter(Boolean);

    layarList.forEach((layar, idx) => {
      const kataLayar = hitungKata(layar);
      if (kataLayar > 80) {
        temuan.push({
          tingkat: 'galat',
          kode: 'LAYAR_MATERI_TERLALU_PANJANG',
          lokasi: `${mat.kode} Layar ${idx + 1}`,
          pesan: `Layar ${idx + 1} pada ${mat.kode} berisi ${kataLayar} kata (batas maksimal 80 kata, NFR-05).`,
        });
      } else if (kataLayar > 60) {
        temuan.push({
          tingkat: 'peringatan',
          kode: 'LAYAR_MATERI_DI_ATAS_60_KATA',
          lokasi: `${mat.kode} Layar ${idx + 1}`,
          pesan: `Layar ${idx + 1} pada ${mat.kode} berisi ${kataLayar} kata (target sekitar 60 kata, NFR-05).`,
        });
      }
    });

    if (mat.cek) {
      const catatanCekSet = new Set(mat.cek.catatan_opsi_ids);
      for (const op of mat.cek.opsi) {
        if (op.id !== mat.cek.opsi_benar && !catatanCekSet.has(op.id)) {
          temuan.push({
            tingkat: 'galat',
            kode: 'CATATAN_CEK_HILANG',
            lokasi: `${mat.kode} Soal Cek`,
            pesan: `Opsi salah "${op.id}" pada soal cek ${mat.kode} belum memiliki catatan belajar.`,
          });
        }
      }
    }
  }

  // 4. Periksa cakupan komponen CT pada kuis (FR-18)
  if (data.kuis_soal.length > 0) {
    const ctTercakup = new Set<string>();
    for (const ks of data.kuis_soal) {
      for (const ct of ks.komponen_ct || []) {
        ctTercakup.add(ct);
      }
    }
    for (const ct of KOMPONEN_CT_WAJIB) {
      if (!ctTercakup.has(ct)) {
        temuan.push({
          tingkat: 'galat',
          kode: 'KUIS_CT_TIDAK_LENGKAP',
          lokasi: 'Kuis Akhir',
          pesan: `Kuis akhir belum mewakili komponen CT "${ct}" (FR-18).`,
        });
      }
    }
  } else {
    temuan.push({
      tingkat: 'peringatan',
      kode: 'KUIS_BELUM_DIISI',
      lokasi: 'Kuis Akhir',
      pesan: 'Belum ada butir soal kuis akhir yang tersimpan.',
    });
  }

  const galat = temuan.filter((t) => t.tingkat === 'galat');
  const peringatan = temuan.filter((t) => t.tingkat === 'peringatan');

  return {
    lolos: galat.length === 0,
    galat,
    peringatan,
  };
}
