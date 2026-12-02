/**
 * lib/client/antrean-kirim.ts
 *
 * Modul ketahanan koneksi (NFR-08):
 * - Jawaban yang gagal terkirim dikirim ulang otomatis dengan jeda eksponensial (1, 2, 4, 8, 16 detik, maks 5 kali).
 * - Antrean disimpan di sessionStorage agar selamat dari muat ulang peramban.
 * - Setiap kiriman membawa id_kiriman yang sama sehingga idempoten di server.
 */

const STORAGE_KEY_PREFIX = 'tapak_pikir_antrean_';

export interface AntreanItem {
  aktivitasId: string;
  id_kiriman: string;
  jawaban: any;
  durasi_detik: number;
  dibuat_pada: number;
}

export interface StatusKirimUlang {
  sedangKirimUlang: boolean;
  percobaan: number;
  jedaDetik: number;
  pesan: string;
}

export class GalatKirimJawaban extends Error {
  public id_kiriman: string;
  public dapatDicobaLagi: boolean;
  public statusHttp?: number;

  constructor(pesan: string, id_kiriman: string, dapatDicobaLagi = true, statusHttp?: number) {
    super(pesan);
    this.name = 'GalatKirimJawaban';
    this.id_kiriman = id_kiriman;
    this.dapatDicobaLagi = dapatDicobaLagi;
    this.statusHttp = statusHttp;
  }
}

/**
 * Menghasilkan UUID v4 aman baik di lingkungan modern maupun fallback.
 */
export function hasilkanIdKiriman(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Mengambil atau membuat item antrean yang persisten di sessionStorage.
 */
export function ambilAtauBuatItemAntrean(
  aktivitasId: string,
  jawaban: any,
  durasiDetik: number
): AntreanItem {
  const key = `${STORAGE_KEY_PREFIX}${aktivitasId}`;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const tersimpan = window.sessionStorage.getItem(key);
      if (tersimpan) {
        const item: AntreanItem = JSON.parse(tersimpan);
        // Perbarui payload jawaban terbaru namun pertahankan id_kiriman yang sama
        item.jawaban = jawaban;
        item.durasi_detik = durasiDetik;
        window.sessionStorage.setItem(key, JSON.stringify(item));
        return item;
      }
    } catch {
      // Abaikan galat sessionStorage
    }
  }

  const itemBaru: AntreanItem = {
    aktivitasId,
    id_kiriman: hasilkanIdKiriman(),
    jawaban,
    durasi_detik: durasiDetik,
    dibuat_pada: Date.now(),
  };

  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(itemBaru));
    } catch {
      // Abaikan jika quota habis
    }
  }

  return itemBaru;
}

/**
 * Menghapus antrean setelah server berhasil memproses jawaban.
 */
export function bersihkanItemAntrean(aktivitasId: string) {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      window.sessionStorage.removeItem(`${STORAGE_KEY_PREFIX}${aktivitasId}`);
    } catch {
      // Abaikan galat
    }
  }
}

/**
 * Mengirim jawaban ke server dengan mekanisme retry eksponensial (1, 2, 4, 8, 16 detik).
 */
export async function kirimJawabanDenganKetahanan<T = any>(
  aktivitasId: string,
  jawaban: any,
  durasiDetik: number,
  onStatusUpdate?: (status: StatusKirimUlang) => void
): Promise<T> {
  const item = ambilAtauBuatItemAntrean(aktivitasId, jawaban, durasiDetik);
  const jedaEksponensial = [1000, 2000, 4000, 8000, 16000]; // 1, 2, 4, 8, 16 detik
  const maksPercobaan = jedaEksponensial.length;

  for (let percobaan = 0; percobaan <= maksPercobaan; percobaan++) {
    try {
      const res = await fetch(`/api/aktivitas/${aktivitasId}/jawab`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_kiriman: item.id_kiriman,
          jawaban: item.jawaban,
          durasi_detik: item.durasi_detik,
        }),
      });

      const json = await res.json().catch(() => null);

      // Galat HTTP 4xx (validasi, dilarang, sesi ditutup, sudah selesai) bukan kegagalan jaringan
      // Harus langsung diselesaikan agar pengguna mendapatkan umpan balik langsung
      if (!res.ok) {
        if (res.status >= 400 && res.status < 500) {
          // Bersihkan antrean bila ditolak secara bisnis
          bersihkanItemAntrean(aktivitasId);
          throw new GalatKirimJawaban(
            json?.error?.pesan || `Permintaan ditolak server (${res.status}).`,
            item.id_kiriman,
            false,
            res.status
          );
        }
        // Galat 5xx server dianggap sementara dan dapat dicoba ulang
        throw new Error(`Server galat (${res.status})`);
      }

      // Berhasil 200 OK
      bersihkanItemAntrean(aktivitasId);
      if (onStatusUpdate) {
        onStatusUpdate({
          sedangKirimUlang: false,
          percobaan: 0,
          jedaDetik: 0,
          pesan: '',
        });
      }
      return json;
    } catch (err: any) {
      // Jika galat validasi bisnis (4xx), jangan ulangi
      if (err instanceof GalatKirimJawaban && !err.dapatDicobaLagi) {
        throw err;
      }

      // Jika belum mencapai batas 5 kali kirim ulang, tunggu jeda eksponensial
      if (percobaan < maksPercobaan) {
        const jedaMs = jedaEksponensial[percobaan];
        const jedaDetik = jedaMs / 1000;
        const pesan = `Koneksi terganggu. Mengirim ulang otomatis dalam ${jedaDetik} detik... (Percobaan ${percobaan + 1}/${maksPercobaan})`;

        if (onStatusUpdate) {
          onStatusUpdate({
            sedangKirimUlang: true,
            percobaan: percobaan + 1,
            jedaDetik,
            pesan,
          });
        }

        await new Promise((resolve) => setTimeout(resolve, jedaMs));
      } else {
        // Setelah 5 kali percobaan gagal
        if (onStatusUpdate) {
          onStatusUpdate({
            sedangKirimUlang: false,
            percobaan: maksPercobaan,
            jedaDetik: 0,
            pesan: 'Gagal terhubung ke server setelah 5 kali percobaan.',
          });
        }
        throw new GalatKirimJawaban(
          'Jawaban gagal terkirim karena kendala jaringan setelah 5 kali percobaan. Jawabanmu aman tersimpan di peramban. Silakan periksa koneksi internet dan tekan tombol "Coba Lagi".',
          item.id_kiriman,
          true
        );
      }
    }
  }

  throw new GalatKirimJawaban('Gagal mengirim jawaban.', item.id_kiriman, true);
}
