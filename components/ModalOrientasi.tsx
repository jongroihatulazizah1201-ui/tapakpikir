'use client';

import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, CheckCircle2, Target, Cpu, HelpCircle, Lock } from 'lucide-react';
import MaskotPiki from './MaskotPiki';

interface ModalOrientasiProps {
  isOpen: boolean;
  onClose: () => void;
  onSelesai?: () => void;
}

const SLIDES = [
  {
    nomor: 1,
    judul: 'Belajar Berbasis Masalah (PBL)',
    subjudul: 'Memecahkan Masalah Nyata Tekanan Zat Padat',
    icon: Target,
    warna: 'bg-primary/10 text-primary',
    konten: [
      'Di Tapak Pikir, kamu tidak sekadar menghafal rumus, melainkan berperan sebagai pemecah masalah nyata.',
      'Kamu akan menyelesaikan 3 misi kontekstual: menyelamatkan sepatu dari amblasnya tanah lumpur, merancang papan seluncur salju/pasir, hingga mengevaluasi kekuatan fondasi bangunan.',
      'Semua tantangan berpusat pada konsep fisika dasar: Tekanan adalah perbandingan gaya tekan terhadap luas permukaan (P = F / A).',
    ],
  },
  {
    nomor: 2,
    judul: '5 Fase Berpikir Komputasional (CT)',
    subjudul: 'Melatih Pola Pikir Saintifik dan Terstruktur',
    icon: Cpu,
    warna: 'bg-secondary/10 text-secondary',
    konten: [
      'Setiap misi dirancang melalui 5 fase PBL yang melatih 5 keterampilan Computational Thinking:',
      '1. Fase 1 (Dekomposisi): Memilah masalah besar menjadi sub-pertanyaan yang terfokus.',
      '2. Fase 2 (Abstraksi): Menyaring informasi penting (diketahui & ditanya) dari data tidak relevan.',
      '3. Fase 3 (Pengenalan Pola): Menemukan keteraturan hubungan gaya, luas, dan tekanan melalui simulasi interaktif.',
      '4. Fase 4 (Desain Algoritma): Menyusun langkah komputasi matematis secara logis dan runtut.',
      '5. Fase 5 (Debugging): Menemukan dan memperbaiki letak kesalahan pada penyelesaian berkesalahan.',
    ],
  },
  {
    nomor: 3,
    judul: 'Sistem Petunjuk Otomatis (T1 - T3)',
    subjudul: 'Bantuan Bertingkat Tanpa Membocorkan Jawaban',
    icon: HelpCircle,
    warna: 'bg-warning/10 text-warning',
    konten: [
      'Jangan takut salah! Saat kamu menemui kesulitan, sistem menyediakan bantuan bertingkat (scaffolding):',
      '• Petunjuk T1: Pertanyaan pemantik umum untuk mengarahkan kembali fokus berpikirmu.',
      '• Petunjuk T2: Arahan spesifik mengenai besaran atau rumus yang relevan (terbuka jika pernah salah).',
      '• Petunjuk T3: Contoh langkah penyelesaian analogi serupa (terbuka jika masih salah).',
      '• Bantuan Darurat (Dibantu): Jika kamu mengalami 3 kali salah dan membuka T3, aplikasi akan membuka pembahasan langkah tersebut agar kamu tidak macet.',
    ],
  },
  {
    nomor: 4,
    judul: 'Alur Belajar & Penguncian',
    subjudul: 'Progres Terarah dan Terstruktur',
    icon: Lock,
    warna: 'bg-success/10 text-success',
    konten: [
      '• Materi Pokok Tekanan selalu terbuka dan siap dibaca kapan saja, bahkan dari dalam misi sekalipun.',
      '• Fase dan Misi terbuka secara berurutan: selesaikan fase sebelumnya untuk membuka fase berikutnya.',
      '• Setelah menyelesaikan seluruh fase di suatu misi, isi Refleksi Belajar singkat untuk membuka misi selanjutnya.',
      '• Kuis Akhir terbuka setelah kamu menuntaskan ketiga misi pembelajaran.',
      'Progres belajarmu tersimpan otomatis di server, sehingga kamu dapat melanjutkan kapan saja dari perangkat apa pun!',
    ],
  },
];

export default function ModalOrientasi({ isOpen, onClose, onSelesai }: ModalOrientasiProps) {
  const [slideAktif, setSlideAktif] = useState(0);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const current = SLIDES[slideAktif];
  const isTerakhir = slideAktif === SLIDES.length - 1;

  async function handleSelesai() {
    setLoading(true);
    try {
      await fetch('/api/orientasi/selesai', { method: 'POST' });
      if (onSelesai) onSelesai();
      onClose();
    } catch (e) {
      console.error(e);
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in duration-200">
      <div className="bg-surface rounded-xl shadow-elevation-5 max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between relative bg-gradient-to-r from-surface via-surface to-primary/5">
          <div className="flex items-center gap-3 relative z-10">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${current.warna}`}>
              <current.icon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Layar {slideAktif + 1} dari {SLIDES.length}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-text-primary leading-tight">
                {current.judul}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2 relative z-10">
            <div className="hidden sm:block">
              <MaskotPiki pose="mengintip" size="sm" />
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-text-secondary hover:text-text-primary rounded-full hover:bg-neutral-100 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Isi Slide */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          <h3 className="text-sm font-semibold text-text-secondary border-b border-border/50 pb-2">
            {current.subjudul}
          </h3>
          <div className="space-y-2.5">
            {current.konten.map((paragraf, idx) => (
              <p key={idx} className="text-sm text-text-primary leading-relaxed">
                {paragraf}
              </p>
            ))}
          </div>
        </div>

        {/* Indikator Titik Slide */}
        <div className="flex items-center justify-center gap-2 py-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideAktif(i)}
              className={`h-2 rounded-full transition-all ${
                i === slideAktif ? 'w-6 bg-primary' : 'w-2 bg-neutral-300'
              }`}
              aria-label={`Ke layar ${i + 1}`}
            />
          ))}
        </div>

        {/* Footer Navigasi Slide */}
        <div className="p-4 sm:p-5 border-t border-border bg-neutral-50 flex items-center justify-between gap-3">
          <button
            onClick={() => setSlideAktif((prev) => Math.max(0, prev - 1))}
            disabled={slideAktif === 0}
            className={`px-4 py-2 text-sm font-medium rounded-lg flex items-center gap-1.5 min-h-[44px] transition-colors ${
              slideAktif === 0
                ? 'text-neutral-300 cursor-not-allowed'
                : 'text-text-primary hover:bg-neutral-200'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          {isTerakhir ? (
            <button
              onClick={handleSelesai}
              disabled={loading}
              className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold rounded-lg flex items-center gap-2 min-h-[44px] shadow-elevation-1 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              {loading ? 'Menyimpan...' : 'Mulai Belajar Sekarang'}
            </button>
          ) : (
            <button
              onClick={() => setSlideAktif((prev) => Math.min(SLIDES.length - 1, prev + 1))}
              className="px-5 py-2.5 bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold rounded-lg flex items-center gap-1.5 min-h-[44px] shadow-elevation-1 transition-all"
            >
              Lanjut
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

