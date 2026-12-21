import { describe, it, expect } from 'vitest';
import {
  setelahJawaban,
  setelahMintaPetunjuk,
  hitungDapatDiminta,
  type KeadaanPetunjuk,
} from '@/lib/engine/petunjuk';
import { GalatEngine } from '@/lib/engine/galat';

describe('Spesifikasi Bagian 7.3: Mesin Petunjuk (Fading, Scaffolding, Dibantu)', () => {
  const keadaanAwal: KeadaanPetunjuk = {
    jumlahSalah: 0,
    tingkatTertinggi: 0,
    status: 'berlangsung',
  };

  describe('Aturan Dasar Minta Petunjuk', () => {
    it('T1 ditolak jika belum pernah salah (wrongAttempts = 0)', () => {
      expect(() => setelahMintaPetunjuk(keadaanAwal, 1)).toThrowError(GalatEngine);
      try {
        setelahMintaPetunjuk(keadaanAwal, 1);
      } catch (e: any) {
        expect(e.kode).toBe('PETUNJUK_TERKUNCI');
      }
    });

    it('T1 dapat diminta setelah 1 kali salah', () => {
      const kSalah1: KeadaanPetunjuk = {
        jumlahSalah: 1,
        tingkatTertinggi: 0,
        status: 'berlangsung',
      };
      const hasil = setelahMintaPetunjuk(kSalah1, 1);
      expect(hasil.tingkatTertinggi).toBe(1);
      expect(hasil.baru).toBe(true);
      expect(hasil.status).toBe('berlangsung');
    });

    it('T2 ditolak jika salah masih < 2 meski T1 terbuka', () => {
      const kT1: KeadaanPetunjuk = {
        jumlahSalah: 1,
        tingkatTertinggi: 1,
        status: 'berlangsung',
      };
      expect(() => setelahMintaPetunjuk(kT1, 2)).toThrowError(GalatEngine);
      try {
        setelahMintaPetunjuk(kT1, 2);
      } catch (e: any) {
        expect(e.kode).toBe('PETUNJUK_TERKUNCI');
      }
    });

    it('T3 ditolak jika melompati urutan (mis. dari T0 atau T1 langsung ke T3)', () => {
      const kSalah: KeadaanPetunjuk = {
        jumlahSalah: 1,
        tingkatTertinggi: 0,
        status: 'berlangsung',
      };
      expect(() => setelahMintaPetunjuk(kSalah, 3)).toThrowError(GalatEngine);
      try {
        setelahMintaPetunjuk(kSalah, 3);
      } catch (e: any) {
        expect(e.kode).toBe('PETUNJUK_BERURUTAN');
      }
    });

    it('idempoten: meminta petunjuk yang sudah dibuka tidak galat dan baru=false', () => {
      const kTerbuka: KeadaanPetunjuk = {
        jumlahSalah: 1,
        tingkatTertinggi: 2,
        status: 'berlangsung',
      };
      const hasil = setelahMintaPetunjuk(kTerbuka, 2);
      expect(hasil.tingkatTertinggi).toBe(2);
      expect(hasil.baru).toBe(false);
    });
  });

  describe('Jawaban Benar', () => {
    it('jawaban benar mengubah status menjadi selesai', () => {
      const hasil = setelahJawaban(keadaanAwal, true, { autoT1Setelah: 1 });
      expect(hasil.status).toBe('selesai');
      expect(hasil.bukaOtomatis).toBeNull();
      expect(hasil.pembahasan).toBe(false);
    });

    it('jawaban benar tetap mempertahankan status dibantu jika T3 sudah dibuka dengan >= 3 salah', () => {
      const kDibantu: KeadaanPetunjuk = {
        jumlahSalah: 3,
        tingkatTertinggi: 3,
        status: 'berlangsung',
      };
      const hasil = setelahJawaban(kDibantu, true, { autoT1Setelah: 1 });
      expect(hasil.status).toBe('dibantu');
      expect(hasil.pembahasan).toBe(true);
    });

    it('jawaban pada aktivitas yang sudah selesai/dibantu menolak dengan SUDAH_SELESAI', () => {
      const kSelesai: KeadaanPetunjuk = {
        jumlahSalah: 1,
        tingkatTertinggi: 1,
        status: 'selesai',
      };
      expect(() => setelahJawaban(kSelesai, true, { autoT1Setelah: 1 })).toThrowError(
        GalatEngine
      );
      try {
        setelahJawaban(kSelesai, true, { autoT1Setelah: 1 });
      } catch (e: any) {
        expect(e.kode).toBe('SUDAH_SELESAI');
      }
    });
  });

  // =========================================================================
  // TABEL KEPUTUSAN LENGKAP: MISI 1-3 X SALAH 1-4 X TINGKAT PETUNJUK
  // =========================================================================
  describe('Tabel Keputusan Petunjuk: Misi 1, 2, 3 x Salah ke-1 s.d ke-4', () => {
    describe('Misi 1 (Fading Kuat: autoT1Setelah = 1)', () => {
      const misi1 = { autoT1Setelah: 1 as const };

      it('Salah ke-1: T1 otomatis terbuka (bukaOtomatis = 1, tingkat = 1)', () => {
        const k1 = setelahJawaban(keadaanAwal, false, misi1);
        expect(k1.jumlahSalah).toBe(1);
        expect(k1.bukaOtomatis).toBe(1);
        expect(k1.tingkatTertinggi).toBe(1);
        expect(k1.status).toBe('berlangsung');
        expect(k1.pembahasan).toBe(false);
      });

      it('Salah ke-2: T2 terbuka jika T1 sudah dibuka, namun T3 masih terkunci sampai salah ke-3', () => {
        const k1 = setelahJawaban(keadaanAwal, false, misi1);
        const k2 = setelahJawaban(k1, false, misi1);
        expect(k2.jumlahSalah).toBe(2);
        expect(k2.tingkatTertinggi).toBe(1);

        // Siswa minta T2
        const kT2 = setelahMintaPetunjuk(k2, 2);
        expect(kT2.tingkatTertinggi).toBe(2);
        expect(kT2.status).toBe('berlangsung');

        // T3 masih terkunci karena salah baru 2
        expect(() => setelahMintaPetunjuk(kT2, 3)).toThrowError(GalatEngine);
      });

      it('Salah ke-3 setelah T2 terbuka: T3 terbuka dan langsung memicu status DIBANTU', () => {
        let k = keadaanAwal;
        k = setelahJawaban(k, false, misi1); // salah 1 (tingkat 1 otomatis)
        k = setelahJawaban(k, false, misi1); // salah 2
        k = setelahMintaPetunjuk(k, 2); // minta T2
        k = setelahJawaban(k, false, misi1); // salah 3

        const kFinal = setelahMintaPetunjuk(k, 3);
        expect(kFinal.jumlahSalah).toBe(3);
        expect(kFinal.tingkatTertinggi).toBe(3);
        expect(kFinal.status).toBe('dibantu');
        expect(kFinal.pembahasan).toBe(true);
      });

      it('Salah ke-3 namun T3 baru dibuka belakangan: langsung memicu status DIBANTU', () => {
        let k = keadaanAwal;
        k = setelahJawaban(k, false, misi1); // salah 1 (tingkat 1)
        k = setelahJawaban(k, false, misi1); // salah 2
        k = setelahJawaban(k, false, misi1); // salah 3 (tingkat masih 1)
        expect(k.status).toBe('berlangsung');

        k = setelahMintaPetunjuk(k, 2); // minta T2 -> masih berlangsung
        expect(k.status).toBe('berlangsung');

        const kT3 = setelahMintaPetunjuk(k, 3); // minta T3 saat salah >= 3
        expect(kT3.status).toBe('dibantu');
        expect(kT3.pembahasan).toBe(true);
      });

      it('Salah ke-4 (jika belum dibantu karena belum T3)', () => {
        let k = keadaanAwal;
        for (let i = 0; i < 4; i++) {
          k = setelahJawaban(k, false, misi1);
        }
        expect(k.jumlahSalah).toBe(4);
        expect(k.tingkatTertinggi).toBe(1);
        expect(k.status).toBe('berlangsung');
      });
    });

    describe('Misi 2 (Fading Sedang: autoT1Setelah = 2)', () => {
      const misi2 = { autoT1Setelah: 2 as const };

      it('Salah ke-1: T1 TIDAK otomatis terbuka (bukaOtomatis = null, tingkat = 0)', () => {
        const k1 = setelahJawaban(keadaanAwal, false, misi2);
        expect(k1.jumlahSalah).toBe(1);
        expect(k1.bukaOtomatis).toBeNull();
        expect(k1.tingkatTertinggi).toBe(0);
        expect(k1.status).toBe('berlangsung');
      });

      it('Salah ke-2: T1 otomatis terbuka (bukaOtomatis = 1, tingkat = 1)', () => {
        let k = setelahJawaban(keadaanAwal, false, misi2); // salah 1
        k = setelahJawaban(k, false, misi2); // salah 2
        expect(k.jumlahSalah).toBe(2);
        expect(k.bukaOtomatis).toBe(1);
        expect(k.tingkatTertinggi).toBe(1);
      });

      it('Salah ke-3 dan T3 dibuka memicu dibantu', () => {
        let k: KeadaanPetunjuk = setelahJawaban(keadaanAwal, false, misi2); // salah 1
        k = setelahMintaPetunjuk(k, 1); // siswa minta T1 manual
        k = setelahJawaban(k, false, misi2); // salah 2
        k = setelahMintaPetunjuk(k, 2); // siswa minta T2
        k = setelahJawaban(k, false, misi2); // salah 3
        const res = setelahMintaPetunjuk(k, 3); // siswa minta T3 -> dibantu
        expect(res.status).toBe('dibantu');
        expect(res.pembahasan).toBe(true);
      });
    });

    describe('Misi 3 (Fading Total: autoT1Setelah = null, Tanpa Bantuan Otomatis)', () => {
      const misi3 = { autoT1Setelah: null };

      it('Salah ke-1 sampai ke-4 tidak pernah membuka T1 secara otomatis', () => {
        let k: KeadaanPetunjuk = keadaanAwal;
        for (let i = 1; i <= 4; i++) {
          const res = setelahJawaban(k, false, misi3);
          k = res;
          expect(res.jumlahSalah).toBe(i);
          expect(res.bukaOtomatis).toBeNull();
          expect(res.tingkatTertinggi).toBe(0);
        }
      });

      it('Siswa dapat membuka T1, T2, T3 berjenjang sesuai jumlah salah (1, 2, 3)', () => {
        let k: KeadaanPetunjuk = setelahJawaban(keadaanAwal, false, misi3); // salah 1
        k = setelahMintaPetunjuk(k, 1);
        expect(k.tingkatTertinggi).toBe(1);
        k = setelahJawaban(k, false, misi3); // salah 2
        k = setelahMintaPetunjuk(k, 2);
        expect(k.tingkatTertinggi).toBe(2);
        k = setelahJawaban(k, false, misi3); // salah 3
        k = setelahMintaPetunjuk(k, 3);
        expect(k.tingkatTertinggi).toBe(3);
        expect(k.status).toBe('dibantu');
      });
    });
  });

  describe('hitungDapatDiminta()', () => {
    it('mengembalikan [] pada awal aktivitas (wrongAttempts = 0)', () => {
      expect(hitungDapatDiminta(keadaanAwal)).toEqual([]);
    });

    it('mengembalikan [1] setelah 1 kali salah dan T1 belum terbuka', () => {
      const k = { jumlahSalah: 1, tingkatTertinggi: 0 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([1]);
    });

    it('mengembalikan [] jika T1 terbuka namun salah masih 1 (T2 butuh 2 salah)', () => {
      const k = { jumlahSalah: 1, tingkatTertinggi: 1 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([]);
    });

    it('mengembalikan [2] jika T1 terbuka dan salah >= 2', () => {
      const k = { jumlahSalah: 2, tingkatTertinggi: 1 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([2]);
    });

    it('mengembalikan [] jika T2 terbuka namun salah masih 2 (T3 butuh 3 salah)', () => {
      const k = { jumlahSalah: 2, tingkatTertinggi: 2 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([]);
    });

    it('mengembalikan [3] jika T2 terbuka dan salah >= 3', () => {
      const k = { jumlahSalah: 3, tingkatTertinggi: 2 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([3]);
    });

    it('mengembalikan [] jika T3 sudah terbuka atau aktivitas selesai/dibantu', () => {
      expect(
        hitungDapatDiminta({
          jumlahSalah: 2,
          tingkatTertinggi: 3,
          status: 'berlangsung',
        })
      ).toEqual([]);
      expect(
        hitungDapatDiminta({
          jumlahSalah: 1,
          tingkatTertinggi: 1,
          status: 'selesai',
        })
      ).toEqual([]);
      expect(
        hitungDapatDiminta({
          jumlahSalah: 3,
          tingkatTertinggi: 3,
          status: 'dibantu',
        })
      ).toEqual([]);
    });
  });
});
