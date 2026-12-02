'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, Map, X } from 'lucide-react';

interface PopUpP03SesiDitutupProps {
  isOpen: boolean;
  onClose?: () => void;
}

/**
 * Pop-up P-03: Pop-up Sesi Belajar Ditutup Guru (user-flow.md Bagian 2.1)
 * Menampilkan pemberitahuan resmi bahwa guru sedang mengunci sesi pengerjaan aktif.
 * Seluruh data jawaban siswa aman tersimpan di server.
 */
export default function PopUpP03SesiDitutup({ isOpen, onClose }: PopUpP03SesiDitutupProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4 border border-slate-200">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
              aria-label="Tutup Pop-up"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div>
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider bg-amber-100/70 px-2 py-0.5 rounded-md">
            P-03 · Sesi Ditutup
          </span>
          <h3 className="text-base font-extrabold text-slate-900 mt-1.5 leading-snug">
            Sesi Belajar Sedang Ditutup Guru
          </h3>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            Guru kelasmu sedang mengunci sesi pembelajaran aktif. Jangan khawatir, seluruh jawaban dan progres yang sudah kamu kerjakan telah <strong>tersimpan aman di server</strong>.
          </p>
        </div>

        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 text-xs text-slate-700 space-y-1">
          <p className="font-semibold text-slate-800">Apa yang masih bisa kamu lakukan?</p>
          <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-0.5 font-normal">
            <li>Membaca seluruh materi pokok tekanan</li>
            <li>Mencoba simulasi interaktif gaya dan luas</li>
            <li>Melihat progres dan peta perjalanan belajar</li>
          </ul>
        </div>

        <div className="pt-1 flex flex-col gap-2">
          <Link
            href="/beranda"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/peta"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors"
          >
            <Map className="w-4 h-4" />
            <span>Lihat Peta Belajar</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
