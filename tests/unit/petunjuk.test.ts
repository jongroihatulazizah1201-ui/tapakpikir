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
    it('T1 dapat diminta kapan saja meski belum pernah salah', () => {
      const hasil = setelahMintaPetunjuk(keadaanAwal, 1);
      expect(hasil.tingkatTertinggi).toBe(1);
      expect(hasil.baru).toBe(true);
      expect(hasil.status).toBe('berlangsung');
    });

    it('T2 ditolak jika belum pernah salah (BR-06)', () => {
      const kT1: KeadaanPetunjuk = {
        jumlahSalah: 0,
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

      it('Salah ke-2: T2 dan T3 dapat dibuka berurutan', () => {
        const k1 = setelahJawaban(keadaanAwal, false, misi1);
        const k2 = setelahJawaban(k1, false, misi1);
        expect(k2.jumlahSalah).toBe(2);
        expect(k2.tingkatTertinggi).toBe(1);

        // Siswa minta T2
        const kT2 = setelahMintaPetunjuk(k2, 2);
        expect(kT2.tingkatTertinggi).toBe(2);

        // Siswa minta T3
        const kT3 = setelahMintaPetunjuk(kT2, 3);
        expect(kT3.tingkatTertinggi).toBe(3);
        // Belum dibantu karena salah masih 2
        expect(kT3.status).toBe('berlangsung');
        expect(kT3.pembahasan).toBe(false);
      });

      it('Salah ke-3 dengan T3 sudah terbuka: memicu status DIBANTU dan pembahasan', () => {
        let k = keadaanAwal;
        k = setelahJawaban(k, false, misi1); // salah 1 (tingkat 1 otomatis)
        k = setelahMintaPetunjuk(k, 2); // minta T2
        k = setelahMintaPetunjuk(k, 3); // minta T3
        k = setelahJawaban(k, false, misi1); // salah 2

        // Jawaban salah ke-3
        const kFinal = setelahJawaban(k, false, misi1);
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

      it('Salah ke-3 dan T3 terbuka memicu dibantu', () => {
        let k: KeadaanPetunjuk = setelahJawaban(keadaanAwal, false, misi2); // salah 1
        k = setelahMintaPetunjuk(k, 1); // siswa minta T1 manual
        k = setelahMintaPetunjuk(k, 2); // siswa minta T2
        k = setelahMintaPetunjuk(k, 3); // siswa minta T3
        k = setelahJawaban(k, false, misi2); // salah 2
        const res = setelahJawaban(k, false, misi2); // salah 3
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

      it('Siswa tetap dapat membuka T1, T2, T3 secara mandiri jika diminta', () => {
        let k: KeadaanPetunjuk = setelahJawaban(keadaanAwal, false, misi3); // salah 1
        k = setelahMintaPetunjuk(k, 1);
        expect(k.tingkatTertinggi).toBe(1);
        k = setelahMintaPetunjuk(k, 2);
        expect(k.tingkatTertinggi).toBe(2);
        k = setelahMintaPetunjuk(k, 3);
        expect(k.tingkatTertinggi).toBe(3);
      });
    });
  });

  describe('hitungDapatDiminta()', () => {
    it('mengembalikan [1] pada awal aktivitas', () => {
      expect(hitungDapatDiminta(keadaanAwal)).toEqual([1]);
    });

    it('mengembalikan [] jika T1 terbuka namun belum pernah salah (T2 belum bisa diminta)', () => {
      const k = { jumlahSalah: 0, tingkatTertinggi: 1 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([]);
    });

    it('mengembalikan [2] jika T1 terbuka dan sudah pernah salah', () => {
      const k = { jumlahSalah: 1, tingkatTertinggi: 1 as const, status: 'berlangsung' as const };
      expect(hitungDapatDiminta(k)).toEqual([2]);
    });

    it('mengembalikan [3] jika T2 terbuka dan sudah pernah salah', () => {
      const k = { jumlahSalah: 1, tingkatTertinggi: 2 as const, status: 'berlangsung' as const };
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
