'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronRight, ChevronLeft, CheckCircle2, Target, Cpu, HelpCircle, Lock } from 'lucide-react';

interface ModalOrientasiProps {
  isOpen: boolean;
  onClose: () => void;
  onSelesai?: () => void;
  userId?: string;
}

const SLIDES = [
  {
    nomor: 1,
    judul: 'Belajar Berbasis Masalah (PBL)',
    subjudul: 'Memecahkan Masalah Nyata Tekanan Zat Padat',
    icon: Target,
    warna: 'bg-muted text-foreground',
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
    warna: 'bg-muted text-foreground',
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

export default function ModalOrientasi({ isOpen, onClose, onSelesai, userId }: ModalOrientasiProps) {
  const [slideAktif, setSlideAktif] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setSlideAktif(0);
    }
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const current = SLIDES[slideAktif];
  const isTerakhir = slideAktif === SLIDES.length - 1;

  async function handleSelesai() {
    setLoading(true);
    try {
      const key = userId ? `hasCompletedGuide:${userId}` : 'hasCompletedGuide';
      localStorage.setItem(key, 'true');
      localStorage.setItem('tp_petunjuk_popup_tutup', '1');
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }

    try {
      await Promise.race([
        fetch('/api/orientasi/selesai', { method: 'POST' }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      if (onSelesai) onSelesai();
      onClose();
    }
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      style={{
        backgroundColor: 'color-mix(in oklch, var(--foreground) 55%, transparent)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6"
    >
      <div className="bg-card text-card-foreground border border-border rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[82dvh] animate-in fade-in duration-200">
        {/* Header Modal */}
        <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between relative bg-muted">
          <div className="flex items-center gap-3 relative z-10">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${current.warna}`}>
              <current.icon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Langkah {slideAktif + 1} dari {SLIDES.length}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-foreground leading-tight">
                {current.judul}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2 relative z-10">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-background/60 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Isi Slide */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground border-b border-border/50 pb-2">
            {current.subjudul}
          </h3>
          <div className="space-y-2.5">
            {current.konten.map((paragraf, idx) => (
              <p key={idx} className="text-sm text-foreground leading-relaxed">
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
              type="button"
              onClick={() => setSlideAktif(i)}
              className={`h-2 rounded-full transition-all ${
                i === slideAktif ? 'w-6 bg-primary' : 'w-2 bg-muted'
              }`}
              aria-label={`Ke langkah ${i + 1}`}
            />
          ))}
        </div>

        {/* Footer Navigasi Slide */}
        <div className="p-4 sm:p-5 border-t border-border bg-muted/40 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSlideAktif((prev) => Math.max(0, prev - 1))}
            disabled={slideAktif === 0}
            className={`px-4 py-2 text-sm font-medium rounded-lg flex items-center gap-1.5 min-h-[44px] transition-colors ${
              slideAktif === 0
                ? 'text-muted-foreground/40 cursor-not-allowed'
                : 'text-foreground hover:bg-muted/80'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Kembali
          </button>

          {isTerakhir ? (
            <button
              type="button"
              onClick={handleSelesai}
              disabled={loading}
              className="px-5 py-2.5 bg-primary hover:opacity-90 text-primary-foreground text-sm font-semibold rounded-lg flex items-center gap-2 min-h-[44px] transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {loading ? 'Menyimpan...' : 'Mulai Belajar'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSlideAktif((prev) => Math.min(SLIDES.length - 1, prev + 1))}
              className="px-5 py-2.5 bg-primary hover:opacity-90 text-primary-foreground text-sm font-semibold rounded-lg flex items-center gap-1.5 min-h-[44px] transition-all"
            >
              Lanjut
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

