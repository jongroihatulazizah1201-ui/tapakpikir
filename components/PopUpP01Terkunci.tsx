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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4 border border-slate-200">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
            aria-label="Tutup Pop-up"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider bg-amber-100/70 px-2 py-0.5 rounded-md">
            P-01 · Akses Terkunci
          </span>
          <h3 className="text-base font-extrabold text-slate-900 mt-1.5 leading-snug">
            {judul || 'Bagian Belum Terbuka'}
          </h3>
        </div>

        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mb-1">
            Syarat Pembukaan:
          </p>
          <p className="text-xs text-slate-800 leading-relaxed font-medium">
            {pesanSyarat || 'Selesaikan tahapan atau misi sebelumnya terlebih dahulu.'}
          </p>
        </div>

        <div className="pt-1 flex flex-col gap-2">
          {targetHref && (
            <Link
              href={targetHref}
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all"
            >
              <span>{targetLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold text-xs rounded-xl min-h-[44px] transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    </div>
  );
}
