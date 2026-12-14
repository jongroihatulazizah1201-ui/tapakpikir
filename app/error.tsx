'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, LogIn, RefreshCw } from 'lucide-react';

export default function GlobalAppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Terjadi kesalahan pada aplikasi:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl bg-card border border-border p-6 shadow-sm text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#fe4f2d]/10 text-[#fe4f2d] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-extrabold text-foreground">
            Halaman Belum Dapat Dimuat
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Koneksi internet mungkin terputus sementara atau sesi belajarmu sudah berakhir.
            Yuk coba muat ulang atau masuk kembali.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#fe4f2d] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-95"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Coba Muat Ulang</span>
          </button>
          <Link
            href="/masuk"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-muted border border-border text-foreground text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:bg-muted/80"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Halaman Masuk</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
