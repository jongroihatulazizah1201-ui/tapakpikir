import { describe, it, expect } from 'vitest';
import {
  hitungBatasWaktuBaca,
  cekMateriTerbuka,
  cekMisiTerbuka,
  cekFaseTerbuka,
  cekKuisTerbuka,
} from '@/lib/engine/penguncian';

describe('Spesifikasi Bagian 7.1 & 7.5: Penguncian dan Batas Baca Materi (BR-02, FR-30)', () => {
  describe('hitungBatasWaktuBaca()', () => {
    it('bagian 200 kata menghasilkan batas 24 detik (kasus uji wajib)', () => {
      const detik = hitungBatasWaktuBaca(200);
      expect(detik).toBe(24);
    });

    it('bagian 100 kata menghasilkan batas 12 detik', () => {
      expect(hitungBatasWaktuBaca(100)).toBe(12);
    });

    it('bagian 55 kata dibulatkan ke atas (ceil)', () => {
      // 0.12 * 55 = 6.6 -> dibulatkan ke 7
      expect(hitungBatasWaktuBaca(55)).toBe(7);
    });

    it('mengembalikan 0 untuk jumlah kata 0 atau negatif', () => {
      expect(hitungBatasWaktuBaca(0)).toBe(0);
      expect(hitungBatasWaktuBaca(-10)).toBe(0);
    });
  });

  describe('cekMateriTerbuka() (BR-02, FR-05, FR-30)', () => {
    it('M-01 dan M-02 selalu terbuka untuk siswa', () => {
      expect(cekMateriTerbuka(1, false)).toBe(true);
      expect(cekMateriTerbuka(2, false)).toBe(true);
    });

    it('M-03 sampai M-05 terkunci jika bagian sebelumnya belum dibaca', () => {
      expect(cekMateriTerbuka(3, false)).toBe(false);
      expect(cekMateriTerbuka(4, false)).toBe(false);
      expect(cekMateriTerbuka(5, false)).toBe(false);
    });

    it('M-03 sampai M-05 terbuka jika bagian sebelumnya sudah dibaca', () => {
      expect(cekMateriTerbuka(3, true)).toBe(true);
      expect(cekMateriTerbuka(4, true)).toBe(true);
      expect(cekMateriTerbuka(5, true)).toBe(true);
    });

    it('seluruh materi terbuka jika bypassKunci aktif (Mode Uji Validasi)', () => {
      expect(cekMateriTerbuka(5, false, true)).toBe(true);
    });
  });

  describe('cekMisiTerbuka() (BR-02, BR-03)', () => {
    it('Misi 1 terbuka jika sesi belajar dibuka oleh guru', () => {
      expect(cekMisiTerbuka(1, false, true)).toBe(true);
      expect(cekMisiTerbuka(1, false, false)).toBe(false); // sesi ditutup
    });

    it('Misi 2 terkunci jika Misi 1 belum selesai', () => {
      expect(cekMisiTerbuka(2, false, true)).toBe(false);
    });

    it('Misi 2 terbuka jika Misi 1 sudah selesai dan sesi terbuka', () => {
      expect(cekMisiTerbuka(2, true, true)).toBe(true);
    });

    it('Misi terbuka jika bypassKunci aktif meski sesi ditutup atau prasyarat belum ada', () => {
      expect(cekMisiTerbuka(3, false, false, true)).toBe(true);
    });
  });

  describe('cekFaseTerbuka() (BR-02)', () => {
    it('Fase 1 terbuka jika misi terbuka', () => {
      expect(cekFaseTerbuka(1, false, true)).toBe(true);
      expect(cekFaseTerbuka(1, false, false)).toBe(false);
    });

    it('Fase 2-5 terkunci jika fase sebelumnya belum selesai', () => {
      expect(cekFaseTerbuka(2, false, true)).toBe(false);
      expect(cekFaseTerbuka(5, false, true)).toBe(false);
    });

    it('Fase 2-5 terbuka jika fase sebelumnya selesai', () => {
      expect(cekFaseTerbuka(2, true, true)).toBe(true);
    });

    it('Fase terbuka jika bypassKunci aktif', () => {
      expect(cekFaseTerbuka(5, false, false, true)).toBe(true);
    });
  });

  describe('cekKuisTerbuka() (BR-11, FR-18)', () => {
    it('Kuis terkunci jika ketiga misi belum selesai', () => {
      expect(cekKuisTerbuka(false)).toBe(false);
    });

    it('Kuis terbuka jika ketiga misi selesai', () => {
      expect(cekKuisTerbuka(true)).toBe(true);
    });

    it('Kuis terbuka jika bypassKunci aktif', () => {
      expect(cekKuisTerbuka(false, true)).toBe(true);
    });
  });
});
