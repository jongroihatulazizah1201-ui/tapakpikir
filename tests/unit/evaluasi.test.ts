import { describe, it, expect } from 'vitest';
import { evaluasiJawaban } from '@/lib/engine/evaluasi';

describe('Spesifikasi Bagian 7.2: Tujuh Evaluator Interaksi dengan detail_item', () => {
  describe('1. pilih_tunggal', () => {
    const kunci = { benar: 'opsi_b' };

    it('jawaban benar menghasilkan benar: true tanpa detail_item', () => {
      const res = evaluasiJawaban('pilih_tunggal', kunci, { pilihan: 'opsi_b' });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toBeUndefined();
    });

    it('jawaban salah menghasilkan benar: false', () => {
      const res = evaluasiJawaban('pilih_tunggal', kunci, { pilihan: 'opsi_a' });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toBeUndefined();
    });
  });

  describe('2. pilih_ganda', () => {
    const kunci = { benar: ['gaya', 'luas'] };

    it('himpunan pilihan sama persis menghasilkan benar: true', () => {
      const res = evaluasiJawaban('pilih_ganda', kunci, { pilihan: ['luas', 'gaya'] });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toEqual({
        luas: true,
        gaya: true,
      });
    });

    it('pilihan parsial atau salah menghasilkan penanda per item tepat / keliru', () => {
      const res = evaluasiJawaban('pilih_ganda', kunci, { pilihan: ['gaya', 'massa'] });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toEqual({
        gaya: true,
        massa: false,
        luas: false, // Terlewat
      });
    });
  });

  describe('3. susun_urutan', () => {
    const kunci = { urutan: ['langkah_1', 'langkah_2', 'langkah_3'] };

    it('urutan tepat menghasilkan benar: true dan posisi benar per butir', () => {
      const res = evaluasiJawaban('susun_urutan', kunci, {
        urutan: ['langkah_1', 'langkah_2', 'langkah_3'],
      });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toEqual({
        langkah_1: true,
        langkah_2: true,
        langkah_3: true,
      });
    });

    it('urutan tertukar menandai posisi tepat dan keliru per butir (FR-10)', () => {
      const res = evaluasiJawaban('susun_urutan', kunci, {
        urutan: ['langkah_1', 'langkah_3', 'langkah_2'],
      });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toEqual({
        langkah_1: true,
        langkah_3: false,
        langkah_2: false,
      });
    });
  });

  describe('4. sortir_kolom', () => {
    const kunci = {
      peta: {
        buku: 'padat',
        air: 'cair',
        oksigen: 'gas',
      },
    };

    it('semua butir pada kolom yang benar menghasilkan benar: true', () => {
      const res = evaluasiJawaban('sortir_kolom', kunci, {
        peta: { buku: 'padat', air: 'cair', oksigen: 'gas' },
      });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toEqual({
        buku: true,
        air: true,
        oksigen: true,
      });
    });

    it('butir salah kolom ditandai tepat/keliru per butir (FR-10)', () => {
      const res = evaluasiJawaban('sortir_kolom', kunci, {
        peta: { buku: 'cair', air: 'cair', oksigen: 'padat' },
      });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toEqual({
        buku: false,
        air: true,
        oksigen: false,
      });
    });
  });

  describe('5. isian_angka', () => {
    const kunci = {
      nilai: 30000,
      toleransi: 0,
      satuan: ['pa', 'pascal', 'n/m2'],
    };

    it('nilai dan satuan benar (normalisasi ribuan dan satuan)', () => {
      const res = evaluasiJawaban('isian_angka', kunci, {
        nilai: '30.000',
        satuan: 'N/m²',
      });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toEqual({
        nilai_benar: true,
        satuan_benar: true,
      });
    });

    it('nilai benar namun satuan keliru membedakan penanda nilai_benar dan satuan_benar', () => {
      const res = evaluasiJawaban('isian_angka', kunci, {
        nilai: '30000',
        satuan: 'cm2',
      });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toEqual({
        nilai_benar: true,
        satuan_benar: false,
      });
    });

    it('nilai salah namun satuan benar membedakan penanda', () => {
      const res = evaluasiJawaban('isian_angka', kunci, {
        nilai: '3.000',
        satuan: 'Pa',
      });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toEqual({
        nilai_benar: false,
        satuan_benar: true,
      });
    });
  });

  describe('6. tandai_langkah (debugging)', () => {
    const kunci = {
      keliru: ['l3', 'l4'],
      perbaikan: { l3: 'p3b', l4: 'p4a' },
      jenis_kesalahan: { l3: 'hasil_hitung_salah', l4: 'satuan_keliru' },
      hitung_ulang: { nilai: 30000, toleransi: 0, satuan: ['pa', 'pascal', 'n/m2'] },
    };

    it('semua langkah keliru, perbaikan, dan hitung ulang tepat menghasilkan benar: true', () => {
      const res = evaluasiJawaban('tandai_langkah', kunci, {
        keliru: ['l3', 'l4'],
        perbaikan: { l3: 'p3b', l4: 'p4a' },
        hitung_ulang: { nilai: '30.000', satuan: 'Pa' },
      });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toEqual({
        l3: true,
        l4: true,
        hitung_ulang: true,
      });
    });

    it('salah perbaikan atau salah langkah menghasilkan detail_item per langkah', () => {
      const res = evaluasiJawaban('tandai_langkah', kunci, {
        keliru: ['l3', 'l2'], // l2 sebenarnya benar
        perbaikan: { l3: 'p3a', l2: 'p2a' },
        hitung_ulang: { nilai: '30.000', satuan: 'N' }, // satuan salah
      });
      expect(res.benar).toBe(false);
      expect(res.detail_item?.l3).toBe(false); // perbaikan salah
      expect(res.detail_item?.l2).toBe(false); // salah tandai
      expect(res.detail_item?.l4).toBe(false); // terlewat
      expect(res.detail_item?.hitung_ulang).toBe(false);
    });
  });

  describe('7. simulasi_pilih', () => {
    const kunci = { benar: ['p1', 'p3'] };

    it('pilihan sesuai menghasilkan benar: true tanpa detail_item', () => {
      const res = evaluasiJawaban('simulasi_pilih', kunci, { pilihan: ['p3', 'p1'] });
      expect(res.benar).toBe(true);
      expect(res.detail_item).toBeUndefined();
    });

    it('pilihan tidak sesuai menghasilkan benar: false', () => {
      const res = evaluasiJawaban('simulasi_pilih', kunci, { pilihan: ['p1'] });
      expect(res.benar).toBe(false);
      expect(res.detail_item).toBeUndefined();
    });
  });
});
