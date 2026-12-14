'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

export default function BannerKoneksi() {
  const [offline, setOffline] = useState(false);
  const [baruPulih, setBaruPulih] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setOffline(!navigator.onLine);

    const onOffline = () => {
      setOffline(true);
      setBaruPulih(false);
    };

    const onOnline = () => {
      setOffline(false);
      setBaruPulih(true);
      window.setTimeout(() => setBaruPulih(false), 3000);
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!offline && !baruPulih) return null;

  if (baruPulih) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full bg-[#015551] text-white px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 z-50"
      >
        <Wifi className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Koneksi internet tersambung kembali.</span>
      </div>
    );
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="w-full bg-[#fe4f2d] text-white px-4 py-2.5 text-xs font-bold flex flex-wrap items-center justify-between gap-2 z-50 shadow-sm"
    >
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>
          Koneksi internet terputus. Periksa Wi-Fi atau paket datamu, lalu coba lagi.
        </span>
      </div>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/20 hover:bg-white/30 text-white font-extrabold text-[11px] shrink-0 cursor-pointer"
      >
        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Muat Ulang</span>
      </button>
    </div>
  );
}
