/**
 * Fungsi murni untuk pemformatan ekspor data penelitian (Spesifikasi Bagian 11.2)
 * dan validasi tautan video pembelajaran (FR-28).
 */

/**
 * Mengubah timestamp ISO/Date ke format waktu WIB (Asia/Jakarta): yyyy-mm-dd hh:mm:ss
 */
export function formatWaktuWIB(input: string | Date | null | undefined): string {
  if (!input) return '';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';

  // Konversi ke UTC+7 (WIB) secara deterministik tanpa bergantung lokal OS
  const wibMs = date.getTime() + 7 * 60 * 60 * 1000;
  const wib = new Date(wibMs);

  const yyyy = wib.getUTCFullYear();
  const mm = String(wib.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(wib.getUTCDate()).padStart(2, '0');
  const hh = String(wib.getUTCHours()).padStart(2, '0');
  const min = String(wib.getUTCMinutes()).padStart(2, '0');
  const ss = String(wib.getUTCSeconds()).padStart(2, '0');

  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

/**
 * Membuat kode siswa yang terbaca manusia (mis. S-001, S-002).
 */
export function buatKodeSiswa(urutanSatuBased: number): string {
  return `S-${String(urutanSatuBased).padStart(3, '0')}`;
}

/**
 * Membuat kode aktivitas yang terbaca manusia (mis. M2-F3-A1).
 */
export function buatKodeAktivitas(
  misiNomor: number,
  faseNomor: number,
  aktivitasUrutan: number
): string {
  return `M${misiNomor}-F${faseNomor}-A${aktivitasUrutan}`;
}

/**
 * Meratakan JSON jawaban siswa menjadi teks ringkas sesuai Spesifikasi Bagian 11.2:
 * - isian_angka: nilai|satuan
 * - susun_urutan: a>b>c
 * - sortir_kolom: butir:kolom;...
 * - pilih_tunggal / simulasi_pilih: pilihan
 * - pilih_ganda / tandai_langkah: a,b,c
 */
export function ratakanJawaban(jenis: string, jawaban: unknown): string {
  if (jawaban === null || jawaban === undefined) return '';
  if (typeof jawaban === 'string' || typeof jawaban === 'number' || typeof jawaban === 'boolean') {
    return String(jawaban);
  }
  if (typeof jawaban !== 'object') return '';

  const obj = jawaban as Record<string, unknown>;

  switch (jenis) {
    case 'isian_angka': {
      const nilai = obj.nilai !== undefined && obj.nilai !== null ? String(obj.nilai) : '';
      const satuan = obj.satuan !== undefined && obj.satuan !== null ? String(obj.satuan) : '';
      return satuan ? `${nilai}|${satuan}` : nilai;
    }
    case 'susun_urutan': {
      if (Array.isArray(obj.urutan)) {
        return obj.urutan.map((x) => String(x)).join('>');
      }
      return JSON.stringify(obj);
    }
    case 'sortir_kolom': {
      const peta = (obj.penempatan ?? obj.kolom ?? obj) as Record<string, unknown>;
      if (peta && typeof peta === 'object' && !Array.isArray(peta)) {
        const entries = Object.entries(peta).sort(([a], [b]) => a.localeCompare(b));
        return entries.map(([butir, kolom]) => `${butir}:${String(kolom)}`).join(';');
      }
      return JSON.stringify(obj);
    }
    case 'pilih_tunggal':
    case 'simulasi_pilih': {
      if (obj.pilihan !== undefined) return String(obj.pilihan);
      return JSON.stringify(obj);
    }
    case 'pilih_ganda': {
      if (Array.isArray(obj.pilihan)) {
        return obj.pilihan.map((x) => String(x)).join(',');
      }
      return JSON.stringify(obj);
    }
    case 'tandai_langkah': {
      if (Array.isArray(obj.langkah_keliru)) {
        return obj.langkah_keliru.map((x) => String(x)).join(',');
      }
      if (Array.isArray(obj.pilihan)) {
        return obj.pilihan.map((x) => String(x)).join(',');
      }
      return JSON.stringify(obj);
    }
    default:
      return JSON.stringify(obj);
  }
}

/**
 * Memvalidasi tautan video pembelajaran (FR-28).
 * Hanya menerima skema https/http dengan host video yang valid (YouTube, Vimeo, Loom, Google Drive, atau URL video langsung).
 */
export function validasiTautanVideo(rawUrl: string): { valid: boolean; url?: string; pesan?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, pesan: 'Tautan video wajib diisi.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, pesan: 'Format tautan video tidak valid.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, pesan: 'Tautan video harus menggunakan protokol http atau https.' };
  }

  const host = parsed.hostname.toLowerCase();
  const isKnownVideoHost =
    host === 'youtube.com' ||
    host === 'www.youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtu.be' ||
    host === 'vimeo.com' ||
    host === 'player.vimeo.com' ||
    host === 'www.loom.com' ||
    host === 'loom.com' ||
    host === 'drive.google.com';

  const hasVideoExt = /\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname);

  if (!isKnownVideoHost && !hasVideoExt) {
    return {
      valid: false,
      pesan: 'Tautan harus berasal dari YouTube, Vimeo, Loom, Google Drive, atau berkas video (.mp4/.webm).',
    };
  }

  return { valid: true, url: parsed.toString() };
}
