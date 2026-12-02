import { z } from 'zod';
import {
  IdSchema,
  KontenAktivitasSchema,
  KunciIsianAngkaSchema,
  KunciPilihGandaSchema,
  KunciPilihTunggalSchema,
  KunciSimulasiPilihSchema,
  KunciSortirKolomSchema,
  KunciSusunUrutanSchema,
  KunciTandaiLangkahSchema,
} from '@/lib/engine/skema';

export const KomponenCTSchema = z.enum([
  'dekomposisi',
  'pengenalan_pola',
  'abstraksi',
  'desain_algoritma',
  'debugging',
]);

export const FasePBLSchema = z.enum([
  'orientasi',
  'pengorganisasian',
  'penyelidikan',
  'pengembangan_solusi',
  'analisis_evaluasi',
]);

export const SeedMateriBagianSchema = z.object({
  kode: z.string().regex(/^M-0[1-5]$/),
  urutan: z.number().int().min(1).max(5),
  judul: z.string().min(1).max(150),
  isi_md: z.string().min(1),
  visual_utama: z.string().min(1).max(80),
  terbit: z.boolean().default(true),
  cek: z.object({
    pertanyaan: z.string().min(1).max(400),
    opsi: z
      .array(
        z.object({
          id: IdSchema,
          teks: z.string().min(1).max(300),
        })
      )
      .min(2)
      .max(5),
    opsi_benar: IdSchema,
    catatan_belajar: z.array(
      z.object({
        opsi_id: IdSchema,
        miskonsepsi: z.string().min(1),
        penjelasan: z.string().min(1),
      })
    ),
  }),
});

export const SeedCatatanBelajarSchema = z.object({
  opsi_id: z.string().min(1).max(64),
  miskonsepsi: z.string().min(1),
  penjelasan: z.string().min(1),
  materi_kode: z.string().regex(/^M-0[1-5]$/).optional(),
});

export const SeedAktivitasSchema = z
  .object({
    urutan: z.number().int().min(1),
    jenis: z.enum([
      'pilih_tunggal',
      'pilih_ganda',
      'susun_urutan',
      'sortir_kolom',
      'isian_angka',
      'tandai_langkah',
      'simulasi_pilih',
    ]),
    komponen_ct: z.array(KomponenCTSchema).min(1),
    terbit: z.boolean().default(true),
    konten: KontenAktivitasSchema,
    kunci: z.record(z.string(), z.any()),
    pembahasan: z.object({
      ringkasan: z.string().min(1),
      langkah: z.array(z.string().min(1)).min(1),
    }),
    petunjuk: z
      .array(
        z.object({
          tingkat: z.union([z.literal(1), z.literal(2), z.literal(3)]),
          isi: z.string().min(1),
        })
      )
      .length(3),
    catatan_belajar: z.array(SeedCatatanBelajarSchema).default([]),
  })
  .superRefine((akt, ctx) => {
    if (akt.konten.jenis !== akt.jenis) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Jenis konten (${akt.konten.jenis}) tidak sama dengan jenis aktivitas (${akt.jenis}).`,
      });
      return;
    }

    const kunciSchemaMap = {
      pilih_tunggal: KunciPilihTunggalSchema,
      pilih_ganda: KunciPilihGandaSchema,
      susun_urutan: KunciSusunUrutanSchema,
      sortir_kolom: KunciSortirKolomSchema,
      isian_angka: KunciIsianAngkaSchema,
      tandai_langkah: KunciTandaiLangkahSchema,
      simulasi_pilih: KunciSimulasiPilihSchema,
    } as const;

    const resKunci = kunciSchemaMap[akt.jenis].safeParse(akt.kunci);
    if (!resKunci.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Kunci tidak valid untuk ${akt.jenis}: ${resKunci.error.message}`,
      });
    }
  });

export const SeedFaseSchema = z.object({
  nomor: z.number().int().min(1).max(5),
  jenis: FasePBLSchema,
  ct_utama: z.array(KomponenCTSchema).min(1),
  aktivitas: z.array(SeedAktivitasSchema).min(1),
});

export const SeedMisiSchema = z.object({
  nomor: z.number().int().min(1).max(3),
  judul: z.string().min(1).max(160),
  konteks_masalah: z.string().min(1),
  auto_t1_setelah_salah: z.union([z.literal(1), z.literal(2)]).nullable(),
  terbit: z.boolean().default(true),
  fase: z.array(SeedFaseSchema).length(5),
});

export const SeedBundleSchema = z.object({
  materi: z.array(SeedMateriBagianSchema).length(5),
  misi: z.array(SeedMisiSchema).min(1),
});

export type SeedBundle = z.infer<typeof SeedBundleSchema>;
