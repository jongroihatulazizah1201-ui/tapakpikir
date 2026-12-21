'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { LogOut, RefreshCw, X } from 'lucide-react';
import { hapusSemuaCache } from '@/lib/client-cache';

interface TombolKeluarProps {
  varian?: 'ikon' | 'penuh';
}

export default function TombolKeluar({ varian = 'ikon' }: TombolKeluarProps) {
  const router = useRouter();
  const [modalBuka, setModalBuka] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!modalBuka) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        setModalBuka(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalBuka, isLoading]);

  const handleKeluar = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      hapusSemuaCache();
      await fetch('/api/auth/keluar', { method: 'POST' });
      window.location.assign('/masuk');
    } catch {
      setIsLoading(false);
    }
  };

  const modalKonfirmasi =
    modalBuka && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-foreground/55 animate-in fade-in duration-150"
            onClick={() => {
              if (!isLoading) setModalBuka(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="judul-konfirmasi-keluar"
              aria-describedby="deskripsi-konfirmasi-keluar"
              className="w-full max-w-sm bg-card text-card-foreground border-2 border-border rounded-2xl shadow-xl p-5 space-y-4 animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center shrink-0">
                    <LogOut className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2
                    id="judul-konfirmasi-keluar"
                    className="text-lg font-extrabold text-foreground leading-snug"
                  >
                    Yakin ingin keluar?
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setModalBuka(false)}
                  disabled={isLoading}
                  aria-label="Tutup konfirmasi keluar"
                  className="w-11 h-11 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <p
                id="deskripsi-konfirmasi-keluar"
                className="text-sm text-muted-foreground font-medium leading-relaxed"
              >
                Kamu perlu masuk lagi untuk melanjutkan progres belajarmu.
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setModalBuka(false)}
                  disabled={isLoading}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-muted hover:bg-muted/80 text-foreground border-2 border-border text-sm font-bold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleKeluar}
                  disabled={isLoading}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-destructive hover:bg-destructive/90 text-destructive-foreground border-2 border-border text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Keluar...</span>
                    </>
                  ) : (
                    <span>Ya, Keluar</span>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setModalBuka(true)}
        disabled={isLoading}
        aria-label="Keluar dari akun"
        title="Keluar dari akun"
        className={
          varian === 'penuh'
            ? 'w-full min-h-[48px] px-4 py-3 rounded-full bg-destructive hover:bg-destructive/90 text-destructive-foreground border-2 border-border inline-flex items-center justify-center gap-2 text-[15px] font-extrabold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            : 'min-h-[48px] min-w-[48px] px-3 rounded-full bg-card border-2 border-border text-foreground inline-flex items-center justify-center gap-1.5 text-[14px] font-extrabold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
        }
      >
        <LogOut className="w-5 h-5" aria-hidden="true" />
        <span className={varian === 'penuh' ? 'inline' : 'hidden sm:inline'}>
          {varian === 'penuh' ? 'Keluar dari Akun' : 'Keluar'}
        </span>
      </button>

      {modalKonfirmasi}
    </>
  );
}
