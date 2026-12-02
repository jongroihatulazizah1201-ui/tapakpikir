import { describe, it, expect } from 'vitest';
import {
  normalisasiAngka,
  bandingkanNilai,
  normalisasiSatuan,
  bandingkanSatuan,
} from '@/lib/engine/evaluasi/normalisasi';

describe('Spesifikasi Bagian 7.2: Normalisasi Isian Angka dan Satuan', () => {
  describe('normalisasiAngka()', () => {
    it('memproses 0,02 dan 0.02 menjadi 0.02 (kasus uji wajib)', () => {
      expect(normalisasiAngka('0,02')).toBe(0.02);
      expect(normalisasiAngka('0.02')).toBe(0.02);
    });

    it('membaca 1.500 sebagai ribuan (seribu lima ratus) (kasus uji wajib)', () => {
      expect(normalisasiAngka('1.500')).toBe(1500);
      expect(normalisasiAngka('12.500')).toBe(12500);
      expect(normalisasiAngka('1.500.000')).toBe(1500000);
    });

    it('memproses 1.500,5 sebagai seribu lima ratus koma lima (kasus uji wajib)', () => {
      expect(normalisasiAngka('1.500,5')).toBe(1500.5);
      expect(normalisasiAngka('12.500,75')).toBe(12500.75);
    });

    it('menolak notasi ilmiah seperti 2e3 (kasus uji wajib)', () => {
      expect(normalisasiAngka('2e3')).toBeNull();
      expect(normalisasiAngka('2E3')).toBeNull();
      expect(normalisasiAngka('1.5e-2')).toBeNull();
    });

    it('memproses angka bulat tanpa titik dan koma', () => {
      expect(normalisasiAngka('1500')).toBe(1500);
      expect(normalisasiAngka('0')).toBe(0);
      expect(normalisasiAngka('-250')).toBe(-250);
    });

    it('memotong spasi di awal dan akhir', () => {
      expect(normalisasiAngka('   0,02   ')).toBe(0.02);
      expect(normalisasiAngka('  1.500  ')).toBe(1500);
    });

    it('menolak format teks bukan angka atau koma/titik ganda tak beraturan', () => {
      expect(normalisasiAngka('abc')).toBeNull();
      expect(normalisasiAngka('12,34,56')).toBeNull();
      expect(normalisasiAngka('12.34.56.7')).toBeNull();
      expect(normalisasiAngka('')).toBeNull();
    });
  });

  describe('bandingkanNilai()', () => {
    it('membandingkan nilai dengan toleransi 0 (galat pecahan 1e-9)', () => {
      expect(bandingkanNilai('0,02', 0.02, 0)).toBe(true);
      expect(bandingkanNilai('0.02', 0.02, 0)).toBe(true);
      expect(bandingkanNilai('1.500', 1500, 0)).toBe(true);
      expect(bandingkanNilai('1.500,5', 1500.5, 0)).toBe(true);
    });

    it('menolak nilai yang salah di luar toleransi', () => {
      expect(bandingkanNilai('0,03', 0.02, 0)).toBe(false);
      expect(bandingkanNilai('1.501', 1500, 0)).toBe(false);
    });

    it('mendukung toleransi numerik kustom bila ditentukan', () => {
      expect(bandingkanNilai('10.2', 10, 0.5)).toBe(true);
      expect(bandingkanNilai('9.8', 10, 0.5)).toBe(true);
      expect(bandingkanNilai('10.6', 10, 0.5)).toBe(false);
    });
  });

  describe('normalisasiSatuan() dan bandingkanSatuan()', () => {
    it('menormalisasi ² dan ^2 menjadi 2 (kasus uji wajib)', () => {
      expect(normalisasiSatuan('m²')).toBe('m2');
      expect(normalisasiSatuan('m^2')).toBe('m2');
      expect(normalisasiSatuan('N/m²')).toBe('n/m2');
      expect(normalisasiSatuan('N/m^2')).toBe('n/m2');
    });

    it('mengabaikan kapitalisasi dan membuang spasi', () => {
      expect(normalisasiSatuan('  Pascal  ')).toBe('pascal');
      expect(normalisasiSatuan('PA')).toBe('pa');
      expect(normalisasiSatuan('N / m ^ 2')).toBe('n/m2');
    });

    it('mencocokkan sinonim satuan pa, pascal, n/m2 (kasus uji wajib)', () => {
      const sinonim = ['pa', 'pascal', 'n/m2'];

      expect(bandingkanSatuan('Pa', sinonim)).toBe(true);
      expect(bandingkanSatuan('PASCAL', sinonim)).toBe(true);
      expect(bandingkanSatuan('pascal', sinonim)).toBe(true);
      expect(bandingkanSatuan('N/m2', sinonim)).toBe(true);
      expect(bandingkanSatuan('N/m^2', sinonim)).toBe(true);
      expect(bandingkanSatuan('N/m²', sinonim)).toBe(true);
      expect(bandingkanSatuan(' n / m² ', sinonim)).toBe(true);

      // Satuan keliru
      expect(bandingkanSatuan('N', sinonim)).toBe(false);
      expect(bandingkanSatuan('Joule', sinonim)).toBe(false);
      expect(bandingkanSatuan('kg', sinonim)).toBe(false);
    });
  });
});
