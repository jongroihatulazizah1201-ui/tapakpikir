import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SeedBundleSchema } from '@/supabase/seed/skema-seed';
import {
  hitungKata,
  periksaKontenSebelumTerbit,
  type DataPeriksaKonten,
} from '@/lib/engine/periksa-konten';

function bundleKeDataPeriksa(rawJson: unknown): DataPeriksaKonten {
  const bundle = SeedBundleSchema.parse(rawJson);
  return {
    misi: bundle.misi.map((m) => ({
      id: `misi-${m.nomor}`,
      nomor: m.nomor,
      judul: m.judul,
      terbit: m.terbit,
    })),
    fase: bundle.misi.flatMap((m) =>
      m.fase.map((f) => ({
        id: `misi-${m.nomor}-fase-${f.nomor}`,
        misi_id: `misi-${m.nomor}`,
        nomor: f.nomor,
        jenis: f.jenis,
      }))
    ),
    aktivitas: bundle.misi.flatMap((m) =>
      m.fase.flatMap((f) =>
        f.aktivitas.map((a) => ({
          id: `misi-${m.nomor}-fase-${f.nomor}-akt-${a.urutan}`,
          fase_id: `misi-${m.nomor}-fase-${f.nomor}`,
          urutan: a.urutan,
          jenis: a.jenis,
          konten: a.konten as Record<string, any>,
          kunci: a.kunci,
          petunjuk: a.petunjuk,
          catatan_opsi_ids: a.catatan_belajar.map((c) => c.opsi_id),
        }))
      )
    ),
    materi: bundle.materi.map((mat) => ({
      id: mat.kode,
      kode: mat.kode,
      judul: mat.judul,
      isi_md: mat.isi_md,
      jumlah_kata: hitungKata(mat.isi_md),
      visual_utama: mat.visual_utama,
      cek: {
        id: `cek-${mat.kode}`,
        opsi: mat.cek.opsi,
        opsi_benar: mat.cek.opsi_benar,
        catatan_opsi_ids: mat.cek.catatan_belajar.map((c) => c.opsi_id),
      },
    })),
    kuis_soal: [
      { id: 'k1', urutan: 1, komponen_ct: ['dekomposisi'], terbit: true },
      { id: 'k2', urutan: 2, komponen_ct: ['pengenalan_pola'], terbit: true },
      { id: 'k3', urutan: 3, komponen_ct: ['abstraksi'], terbit: true },
      { id: 'k4', urutan: 4, komponen_ct: ['desain_algoritma'], terbit: true },
      { id: 'k5', urutan: 5, komponen_ct: ['debugging'], terbit: true },
    ],
  };
}

describe('Validasi Seed Misi 1 & Pemeriksaan Konten (7.6)', () => {
  const seedPath = join(process.cwd(), 'supabase', 'seed', 'konten-misi1.json');
  const rawJson = JSON.parse(readFileSync(seedPath, 'utf-8'));

  it('konten-misi1.json lolos validasi Zod dan periksaKontenSebelumTerbit tanpa galat', () => {
    const data = bundleKeDataPeriksa(rawJson);
    const hasil = periksaKontenSebelumTerbit(data);
    expect(hasil.galat).toEqual([]);
    expect(hasil.lolos).toBe(true);
  });

  it('menolak fase 5 jika hanya memiliki 1 jenis kesalahan (BR-10)', () => {
    const data = bundleKeDataPeriksa(rawJson);
    const aktF5 = data.aktivitas.find((a) => a.fase_id === 'misi-1-fase-5')!;
    aktF5.kunci = {
      ...aktF5.kunci,
      jenis_kesalahan: { l2: 'satuan_keliru', l3: 'satuan_keliru' },
    };
    const hasil = periksaKontenSebelumTerbit(data);
    expect(hasil.lolos).toBe(false);
    expect(hasil.galat.some((g) => g.kode === 'JENIS_KESALAHAN_KURANG')).toBe(true);
  });

  it('menolak petunjuk isian_angka yang membocorkan nilai kunci', () => {
    const data = bundleKeDataPeriksa(rawJson);
    const aktIsian = data.aktivitas.find((a) => a.jenis === 'isian_angka')!;
    aktIsian.petunjuk[2].isi = 'Jawabannya adalah 10000 Pa.';
    const hasil = periksaKontenSebelumTerbit(data);
    expect(hasil.lolos).toBe(false);
    expect(hasil.galat.some((g) => g.kode === 'PETUNJUK_BOCOR_KUNCI')).toBe(true);
  });

  it('menolak materi jika melebihi 80 kata per layar atau tanpa visual_utama', () => {
    const data = bundleKeDataPeriksa(rawJson);
    data.materi[0].visual_utama = '';
    data.materi[1].isi_md = Array.from({ length: 85 }, () => 'kata').join(' ');
    const hasil = periksaKontenSebelumTerbit(data);
    expect(hasil.lolos).toBe(false);
    expect(hasil.galat.some((g) => g.kode === 'MATERI_TANPA_VISUAL')).toBe(true);
    expect(hasil.galat.some((g) => g.kode === 'LAYAR_MATERI_TERLALU_PANJANG')).toBe(true);
  });
});
