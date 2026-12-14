'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  GraduationCap,
  Info,
  Library,
  ListChecks,
  Footprints,
  UserCheck,
} from 'lucide-react';
import { TpCard } from '@/components/ui/tp-components';

type TabKey = 'pendahuluan' | 'rangkuman' | 'referensi';

const TUJUAN_PEMBELAJARAN = [
  {
    kode: 'TP 1',
    ct: 'Decomposition',
    isi: 'Peserta didik mampu mengidentifikasi fenomena tekanan pada zat padat dalam kehidupan sehari-hari serta menguraikan besaran yang diketahui dan ditanyakan dari suatu permasalahan.',
  },
  {
    kode: 'TP 2',
    ct: 'Pattern Recognition',
    isi: 'Peserta didik mampu menemukan pola hubungan antara gaya tekan (F), luas bidang sentuh (A), dan besar tekanan (P) melalui simulasi interaktif dan perbandingan kasus.',
  },
  {
    kode: 'TP 3',
    ct: 'Abstraction',
    isi: 'Peserta didik mampu memilah informasi fisika yang relevan dari narasi masalah kontekstual dan merepresentasikannya ke dalam persamaan tekanan P = F / A.',
  },
  {
    kode: 'TP 4',
    ct: 'Algorithm Design',
    isi: 'Peserta didik mampu menyusun dan menerapkan langkah-langkah penyelesaian secara runtut dan logis untuk menghitung tekanan, gaya tekan, atau luas bidang sentuh dalam satuan Sistem Internasional (SI).',
  },
  {
    kode: 'TP 5',
    ct: 'Debugging',
    isi: 'Peserta didik mampu menelusuri langkah penyelesaian masalah tekanan zat padat, mengidentifikasi letak kesalahan konsep, satuan, maupun perhitungan, serta memperbaikinya secara tepat.',
  },
];

const RANGKUMAN_MATERI = [
  'Tekanan pada zat padat (P) merupakan besarnya gaya tekan tegak lurus (F) dibagi dengan luas bidang sentuh (A), dirumuskan P = F / A dengan satuan SI Pascal (1 Pa = 1 N/m²).',
  'Jika suatu benda diam di atas permukaan datar dan diketahui massanya (m), gaya tekan berasal dari gaya berat benda F = m × g.',
  'Tekanan berbanding lurus dengan gaya tekan (F) dan berbanding terbalik dengan luas bidang sentuh (A).',
  'Untuk memperbesar tekanan pada suatu permukaan, luas bidang sentuh diperkecil (misalnya ujung paku dan mata pisau). Sebaliknya, untuk memperkecil tekanan agar benda tidak mudah terperosok, luas bidang sentuh diperbesar (misalnya tapak fondasi bangunan dan roda traktor).',
];

const GLOSARIUM = [
  {
    istilah: 'Tekanan (P)',
    arti: 'Besar gaya tekan tegak lurus yang bekerja pada setiap satuan luas permukaan bidang sentuh (satuan SI: Pascal / Pa atau N/m²).',
  },
  {
    istilah: 'Gaya Tekan (F)',
    arti: 'Gaya dorong atau gaya tarik yang bekerja tegak lurus terhadap permukaan suatu benda (satuan SI: Newton / N).',
  },
  {
    istilah: 'Gaya Berat (w atau F)',
    arti: 'Gaya tarik gravitasi bumi yang bekerja pada benda bermassa m, dihitung melalui F = m × g (satuan SI: Newton / N).',
  },
  {
    istilah: 'Luas Bidang Sentuh (A)',
    arti: 'Luas permukaan bagian benda yang bersentuhan langsung dengan bidang tekan (satuan SI: m²; 1 m² = 10.000 cm²).',
  },
  {
    istilah: 'Dekomposisi (Decomposition)',
    arti: 'Kemampuan menguraikan suatu masalah yang kompleks menjadi bagian-bagian atau variabel yang lebih sederhana.',
  },
  {
    istilah: 'Pengenalan Pola (Pattern Recognition)',
    arti: 'Kemampuan mengenali keteraturan hubungan antarbesaran (F, A, dan P) dari beberapa situasi berbeda.',
  },
  {
    istilah: 'Abstraksi (Abstraction)',
    arti: 'Kemampuan menyaring informasi fisika yang relevan, mengabaikan detail pengecoh, dan merepresentasikan masalah dalam model matematis.',
  },
  {
    istilah: 'Perancangan Algoritma (Algorithm Design)',
    arti: 'Kemampuan menyusun urutan langkah penyelesaian masalah secara sistematis, runtut, dan logis.',
  },
  {
    istilah: 'Debugging',
    arti: 'Kemampuan menelusuri kembali proses penyelesaian masalah untuk menemukan letak kesalahan dan memperbaikinya secara tepat.',
  },
];

const DAFTAR_PUSTAKA = [
  'Maryana, O. F. T., Inabuy, V., Sutia, C., Hardanie, B. D., & Lestari, S. H. (2024). Ilmu Pengetahuan Alam untuk SMP/MTs Kelas VIII (Edisi Revisi). Jakarta: Pusat Perbukuan Kemdikbudristek.',
  'Pusat Kurikulum dan Pembelajaran. (2025). Panduan Mata Pelajaran Ilmu Pengetahuan Alam (IPA) Fase D. Jakarta: Kemendikdasmen.',
  'Urone, P. P., & Hinrichs, R. (2022). College Physics 2e. Houston: OpenStax.',
];

export default function InfoMediaPage() {
  const [tab, setTab] = useState<TabKey>('pendahuluan');

  return (
    <div className="space-y-4 pb-6">
      {/* Navigasi Kembali */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/beranda"
          className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-foreground hover:underline"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Beranda</span>
        </Link>
        <Link
          href="/peta"
          className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-foreground hover:underline"
        >
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Peta Belajar</span>
        </Link>
      </div>

      {/* Judul Halaman */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-muted border-2 border-border text-foreground flex items-center justify-center shrink-0">
          <Info className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[22px] leading-[28px] font-extrabold text-foreground">
            Info Media &amp; Glosarium
          </h2>
          <p className="text-[13px] leading-[18px] font-bold text-muted-foreground">
            Tujuan pembelajaran, rangkuman, istilah penting, &amp; referensi.
          </p>
        </div>
      </div>

      {/* Navigasi 3 Tab Responsif (360px-440px tanpa overflow) */}
      <div
        role="tablist"
        aria-label="Bagian Info Media"
        className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted border-2 border-border"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pendahuluan'}
          onClick={() => setTab('pendahuluan')}
          className={`px-2 py-2 rounded-lg text-[12px] font-extrabold transition-colors text-center cursor-pointer ${
            tab === 'pendahuluan'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-foreground hover:bg-card'
          }`}
        >
          Pendahuluan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'rangkuman'}
          onClick={() => setTab('rangkuman')}
          className={`px-2 py-2 rounded-lg text-[12px] font-extrabold transition-colors text-center cursor-pointer ${
            tab === 'rangkuman'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-foreground hover:bg-card'
          }`}
        >
          Rangkuman
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'referensi'}
          onClick={() => setTab('referensi')}
          className={`px-2 py-2 rounded-lg text-[12px] font-extrabold transition-colors text-center cursor-pointer ${
            tab === 'referensi'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-foreground hover:bg-card'
          }`}
        >
          Referensi
        </button>
      </div>

      {/* TAB 1: PENDAHULUAN & TUJUAN */}
      {tab === 'pendahuluan' && (
        <div className="space-y-4">
          <TpCard variant="misi" className="space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-wider text-[#015551]">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Identitas Media</span>
            </div>
            <p className="text-[14px] leading-[21px] font-bold text-foreground">
              Tapak Pikir — Media Pembelajaran IPA Berbasis Problem Based Learning (PBL) dengan
              Strategi Scaffolding untuk Memfasilitasi Computational Thinking Siswa SMP Kelas IX
              (Fase D) pada Materi Tekanan Zat Padat (Kelas IX-E SMP Negeri 24 Semarang).
            </p>
          </TpCard>

          <TpCard variant="misi" className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider text-muted-foreground">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Capaian Pembelajaran (CP IPA Fase D)</span>
            </div>
            <p className="text-[14px] leading-[21px] text-foreground">
              Peserta didik memahami konsep gerak, gaya, dan tekanan, serta mampu menerapkannya
              untuk menganalisis fenomena alam dan menyelesaikan permasalahan kontekstual dalam
              kehidupan sehari-hari secara sistematis.
            </p>
          </TpCard>

          <TpCard variant="misi" className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider text-muted-foreground">
              <ListChecks className="w-4 h-4" aria-hidden="true" />
              <span>5 Tujuan Pembelajaran (TP 1–5)</span>
            </div>
            <div className="space-y-2.5">
              {TUJUAN_PEMBELAJARAN.map((tp) => (
                <div
                  key={tp.kode}
                  className="p-3 rounded-lg bg-muted/60 border border-border space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[11px] font-extrabold">
                      {tp.kode}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-card border border-border text-[11px] font-extrabold text-foreground">
                      {tp.ct}
                    </span>
                  </div>
                  <p className="text-[13px] leading-[19px] text-foreground">{tp.isi}</p>
                </div>
              ))}
            </div>
          </TpCard>

          <TpCard variant="misi" className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#015551]/10 text-[#015551] flex items-center justify-center shrink-0">
                <Footprints className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#015551]">
                Apersepsi Pemantik
              </span>
            </div>
            <div className="rounded-lg bg-[#fdfbee] border-l-4 border-[#57b4ba] px-3.5 py-2.5">
              <p className="text-[14px] leading-[22px] text-foreground/90">
                &ldquo;Pernahkah kamu berjalan tanpa alas kaki di atas jalan berkerikil tajam dan
                membandingkannya dengan berjalan di atas batu pipih yang lebar? Meskipun berat tubuhmu
                sama persis, menginjak kerikil kecil terasa jauh lebih sakit di telapak kaki. Mengapa
                hal itu bisa terjadi? Ayo selidiki rahasianya bersama Piki!&rdquo;
              </p>
            </div>
          </TpCard>
        </div>
      )}

      {/* TAB 2: RANGKUMAN & GLOSARIUM */}
      {tab === 'rangkuman' && (
        <div className="space-y-4">
          <TpCard variant="misi" className="space-y-3">
            <h3 className="text-[16px] font-extrabold text-foreground">
              Rangkuman Materi Tekanan Zat Padat
            </h3>
            <ol className="space-y-2.5">
              {RANGKUMAN_MATERI.map((poin, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/60 border border-border"
                >
                  <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-[12px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-[13px] leading-[20px] text-foreground">{poin}</p>
                </li>
              ))}
            </ol>
          </TpCard>

          <TpCard variant="misi" className="space-y-3">
            <h3 className="text-[16px] font-extrabold text-foreground">
              Glosarium Istilah Penting (9 Istilah)
            </h3>
            <div className="space-y-2.5">
              {GLOSARIUM.map((item) => (
                <div
                  key={item.istilah}
                  className="p-3 rounded-lg bg-card border-2 border-border space-y-1"
                >
                  <div className="text-[14px] font-extrabold text-foreground">{item.istilah}</div>
                  <p className="text-[13px] leading-[19px] text-muted-foreground">{item.arti}</p>
                </div>
              ))}
            </div>
          </TpCard>
        </div>
      )}

      {/* TAB 3: REFERENSI & PROFIL PENGEMBANG */}
      {tab === 'referensi' && (
        <div className="space-y-4">
          <TpCard variant="misi" className="space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider text-muted-foreground">
              <Library className="w-4 h-4" aria-hidden="true" />
              <span>Daftar Pustaka &amp; Referensi Materi</span>
            </div>
            <ul className="space-y-2.5">
              {DAFTAR_PUSTAKA.map((ref, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-lg bg-muted/60 border border-border text-[13px] leading-[19px] text-foreground"
                >
                  {ref}
                </li>
              ))}
            </ul>
          </TpCard>

          <TpCard variant="info" className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider text-muted-foreground">
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>Profil Pengembang Media</span>
            </div>
            <div className="space-y-1.5 text-[13px] leading-[20px] text-foreground">
              <p>
                <span className="font-extrabold">Nama Pengembang:</span> Roihatul Azizah (NIM
                1102421022)
              </p>
              <p>
                <span className="font-extrabold">Program Studi:</span> S1 Kurikulum dan Teknologi
                Pendidikan, Fakultas Ilmu Pendidikan dan Psikologi, Universitas Negeri Semarang
                (UNNES)
              </p>
              <p>
                <span className="font-extrabold">Dosen Pembimbing:</span> Nida Hanifa, S.Fil.,
                M.Phil.
              </p>
              <p>
                <span className="font-extrabold">Tahun Pengembangan:</span> 2026
              </p>
            </div>
          </TpCard>
        </div>
      )}
    </div>
  );
}
