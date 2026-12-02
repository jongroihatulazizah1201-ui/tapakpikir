'use client';

import React from 'react';
import Link from 'next/link';
import { FileLock2, X, ArrowRight, Clock, ArrowDownCircle, HelpCircle, Check } from 'lucide-react';

interface SyaratDetail {
  bagianKode: string;
  bagianJudul: string;
  waktuAktifDetik: number;
  batasDetik: number;
  gulirSelesai: boolean;
  cekBenar: boolean;
}

interface PopUpP02UnduhTerkunciProps {
  isOpen: boolean;
  judulMateri: string;
  syarat: SyaratDetail | null;
  onClose: () => void;
}

/**
 * Pop-up P-02: Pop-up Unduh Terkunci (FR-31, user-flow.md Bagian 2.1)
 * Menampilkan daftar 3 syarat baca FR-30 yang belum terpenuhi sebelum unduhan terbuka.
 */
export default function PopUpP02UnduhTerkunci({
  isOpen,
  judulMateri,
  syarat,
  onClose,
}: PopUpP02UnduhTerkunciProps) {
  if (!isOpen) return null;

  const waktuCukup = (syarat?.waktuAktifDetik || 0) >= (syarat?.batasDetik || 24);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-5 space-y-4 border border-neutral-300">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-300 text-neutral-600 flex items-center justify-center">
            <FileLock2 className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-600 rounded-full hover:bg-neutral-100 min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
            aria-label="Tutup Pop-up"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md">
            P-02 · Unduhan Terkunci
          </span>
          <h3 className="text-base font-extrabold text-neutral-900 mt-1.5 leading-snug">
            {judulMateri || 'Berkas PDF Pengayaan'}
          </h3>
          <p className="text-xs text-neutral-600 mt-1">
            Unduhan ini terkunci sampai kamu menyelesaikan pembacaan materi pokok{' '}
            <strong>{syarat?.bagianKode || 'Materi'}</strong> ({syarat?.bagianJudul || ''}).
          </p>
        </div>

        {/* Status 3 Syarat Membaca FR-30 */}
        <div className="space-y-2 bg-neutral-100 p-3 rounded-xl border border-neutral-300">
          <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider">
            Status 3 Syarat Bukti Baca:
          </p>

          {/* Syarat 1 */}
          <div className="flex items-center justify-between text-xs p-2 bg-white rounded-lg border border-neutral-300">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-neutral-600" />
              <span className="font-semibold text-neutral-900">Waktu Baca Aktif</span>
            </div>
            {waktuCukup ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-900">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> Terpenuhi
              </span>
            ) : (
              <span className="text-[11px] font-bold text-neutral-900">
                {syarat?.waktuAktifDetik || 0}s / {syarat?.batasDetik || 24}s
              </span>
            )}
          </div>

          {/* Syarat 2 */}
          <div className="flex items-center justify-between text-xs p-2 bg-white rounded-lg border border-neutral-300">
            <div className="flex items-center gap-2">
              <ArrowDownCircle className="w-3.5 h-3.5 text-neutral-600" />
              <span className="font-semibold text-neutral-900">Gulir Sampai Akhir</span>
            </div>
            {syarat?.gulirSelesai ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-900">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> Terpenuhi
              </span>
            ) : (
              <span className="text-[11px] font-bold text-neutral-900">Belum Gulir</span>
            )}
          </div>

          {/* Syarat 3 */}
          <div className="flex items-center justify-between text-xs p-2 bg-white rounded-lg border border-neutral-300">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-3.5 h-3.5 text-neutral-600" />
              <span className="font-semibold text-neutral-900">Soal Cek Pemahaman</span>
            </div>
            {syarat?.cekBenar ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-900">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> Terverifikasi
              </span>
            ) : (
              <span className="text-[11px] font-bold text-neutral-900">Belum Dijawab</span>
            )}
          </div>
        </div>

        <div className="pt-1 flex flex-col gap-2">
          {syarat?.bagianKode && (
            <Link
              href={`/materi/${syarat.bagianKode}`}
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all"
            >
              <span>Buka Materi {syarat.bagianKode} Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 font-bold text-xs rounded-xl min-h-[44px] transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
