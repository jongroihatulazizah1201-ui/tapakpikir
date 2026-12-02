import { describe, it, expect } from 'vitest';
import {
  hitungNilaiKuis,
  hitungRingkasanCT,
  type ItemSoalCT,
} from '@/lib/engine/nilai-kuis';

describe('Spesifikasi Bagian 7.4: Penilaian Kuis Akhir dan Profil CT (BR-11, FR-20)', () => {
  describe('hitungNilaiKuis()', () => {
    it('membulatkan ke bawah bilangan bulat: 7 benar dari 9 soal harus 77 (kasus uji wajib)', () => {
      const nilai = hitungNilaiKuis(7, 9);
      expect(nilai).toBe(77); // bukan 78
    });

    it('menghasilkan 0 jika benar 0', () => {
      expect(hitungNilaiKuis(0, 9)).toBe(0);
    });

    it('menghasilkan 100 jika semua benar', () => {
      expect(hitungNilaiKuis(9, 9)).toBe(100);
      expect(hitungNilaiKuis(10, 10)).toBe(100);
    });

    it('menghasilkan nilai bulat berurutan sesuai floor(benar * 100 / total)', () => {
      expect(hitungNilaiKuis(8, 9)).toBe(88); // floor(88.888...)
      expect(hitungNilaiKuis(1, 3)).toBe(33); // floor(33.333...)
      expect(hitungNilaiKuis(2, 3)).toBe(66); // floor(66.666...)
      expect(hitungNilaiKuis(5, 8)).toBe(62); // floor(62.5)
    });
  });

  describe('hitungRingkasanCT() (FR-20)', () => {
    it('menghitung capaian per komponen dan menandai komponen terendah sebagai lemah', () => {
      const daftarSoal: ItemSoalCT[] = [
        { komponen_ct: ['dekomposisi'], benar: true },
        { komponen_ct: ['dekomposisi', 'pengenalan_pola'], benar: true },
        { komponen_ct: ['abstraksi'], benar: true },
        { komponen_ct: ['desain_algoritma'], benar: true },
        { komponen_ct: ['debugging'], benar: false }, // debugging salah
      ];

      const ringkasan = hitungRingkasanCT(daftarSoal);

      const dekomposisi = ringkasan.find((r) => r.komponen === 'dekomposisi');
      const pola = ringkasan.find((r) => r.komponen === 'pengenalan_pola');
      const debugging = ringkasan.find((r) => r.komponen === 'debugging');

      expect(dekomposisi?.total).toBe(2);
      expect(dekomposisi?.benar).toBe(2);
      expect(dekomposisi?.persentase).toBe(100);
      expect(dekomposisi?.lemah).toBe(false);

      expect(pola?.total).toBe(1);
      expect(pola?.benar).toBe(1);
      expect(pola?.persentase).toBe(100);

      expect(debugging?.total).toBe(1);
      expect(debugging?.benar).toBe(0);
      expect(debugging?.persentase).toBe(0);
      expect(debugging?.lemah).toBe(true); // Persentase terendah ditandai lemah
    });
  });
});
