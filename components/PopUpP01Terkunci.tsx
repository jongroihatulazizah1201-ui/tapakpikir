'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, ArrowRight, X } from 'lucide-react';

interface PopUpP01TerkunciProps {
  isOpen: boolean;
  judul: string;
  pesanSyarat: string;
  targetHref?: string;
  targetLabel?: string;
  onClose: () => void;
}

/**
 * Pop-up P-01: Pop-up Terkunci (user-flow.md Bagian 2.1 & FC-01)
 * Muncul saat siswa mengeklik misi, fase, atau kuis yang belum terbuka.
 * Mengarahkan siswa langsung ke item terbuka berikutnya yang sedang aktif.
 */
export default function PopUpP01Terkunci({
  isOpen,
  judul,
  pesanSyarat,
  targetHref,
  targetLabel = 'Menuju Bagian yang Sedang Aktif',
  onClose,
}: PopUpP01TerkunciProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card rounded-lg shadow-xl max-w-sm w-full p-5 space-y-4 border border-border">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-lg bg-muted border border-border text-muted-foreground flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Tutup Pop-up"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <span className="text-[11px] font-bold text-foreground uppercase tracking-wider bg-muted px-2 py-0.5 rounded-md">
            P-01 · Akses Terkunci
          </span>
          <h3 className="text-base font-extrabold text-foreground mt-1.5 leading-snug">
            {judul || 'Bagian Belum Terbuka'}
          </h3>
        </div>

        <div className="bg-muted rounded-md p-3.5 border border-border">
          <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider mb-1">
            Syarat Pembukaan:
          </p>
          <p className="text-xs text-foreground leading-relaxed font-medium">
            {pesanSyarat || 'Selesaikan tahapan atau misi sebelumnya terlebih dahulu.'}
          </p>
        </div>

        <div className="pt-1 flex flex-col gap-2">
          {targetHref && (
            <Link
              href={targetHref}
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs rounded-md flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all"
            >
              <span>{targetLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 text-muted-foreground hover:text-foreground hover:bg-muted font-bold text-xs rounded-md min-h-[44px] transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    </div>
  );
}
