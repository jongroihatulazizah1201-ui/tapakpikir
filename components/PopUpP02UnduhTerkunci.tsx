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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card rounded-lg shadow-xl max-w-sm w-full p-5 space-y-4 border border-border">
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-lg bg-muted border border-border text-muted-foreground flex items-center justify-center">
            <FileLock2 className="w-6 h-6" />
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
            P-02 · Unduhan Terkunci
          </span>
          <h3 className="text-base font-extrabold text-foreground mt-1.5 leading-snug">
            {judulMateri || 'Berkas PDF Pengayaan'}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Unduhan ini terkunci sampai kamu menyelesaikan pembacaan materi pokok{' '}
            <strong>{syarat?.bagianKode || 'Materi'}</strong> ({syarat?.bagianJudul || ''}).
          </p>
        </div>

        {/* Status 3 Syarat Membaca FR-30 */}
        <div className="space-y-2 bg-muted p-3 rounded-md border border-border">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Status 3 Syarat Bukti Baca:
          </p>

          {/* Syarat 1 */}
          <div className="flex items-center justify-between text-xs p-2 bg-card rounded-lg border border-border">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-semibold text-foreground">Waktu Baca Aktif</span>
            </div>
            {waktuCukup ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> Terpenuhi
              </span>
            ) : (
              <span className="text-[11px] font-bold text-foreground">
                {syarat?.waktuAktifDetik || 0}s / {syarat?.batasDetik || 24}s
              </span>
            )}
          </div>

          {/* Syarat 2 */}
          <div className="flex items-center justify-between text-xs p-2 bg-card rounded-lg border border-border">
            <div className="flex items-center gap-2">
              <ArrowDownCircle className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-semibold text-foreground">Gulir Sampai Akhir</span>
            </div>
            {syarat?.gulirSelesai ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> Terpenuhi
              </span>
            ) : (
              <span className="text-[11px] font-bold text-foreground">Belum Gulir</span>
            )}
          </div>

          {/* Syarat 3 */}
          <div className="flex items-center justify-between text-xs p-2 bg-card rounded-lg border border-border">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="font-semibold text-foreground">Soal Cek Pemahaman</span>
            </div>
            {syarat?.cekBenar ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-foreground">
                <Check className="w-3.5 h-3.5 stroke-[3]" /> Terverifikasi
              </span>
            ) : (
              <span className="text-[11px] font-bold text-foreground">Belum Dijawab</span>
            )}
          </div>
        </div>

        <div className="pt-1 flex flex-col gap-2">
          {syarat?.bagianKode && (
            <Link
              href={`/materi/${syarat.bagianKode}`}
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs rounded-md flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all"
            >
              <span>Buka Materi {syarat.bagianKode} Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 text-muted-foreground hover:text-foreground hover:bg-muted font-bold text-xs rounded-md min-h-[44px] transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
