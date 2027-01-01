'use client';

import React, { useEffect, useState } from 'react';
import { Download, Smartphone, ChevronDown, ChevronUp } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function TombolInstalPwa() {
  const [mounted, setMounted] = useState(false);
  const [sudahTerpasang, setSudahTerpasang] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [bukaPanduan, setBukaPanduan] = useState(false);

  useEffect(() => {
    setMounted(true);

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone) {
      setSudahTerpasang(true);
      return;
    }

    const win = window as Window & {
      __tpDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
    };

    if (win.__tpDeferredInstallPrompt) {
      setDeferredPrompt(win.__tpDeferredInstallPrompt);
    }

    const handleReady = () => {
      if (win.__tpDeferredInstallPrompt) {
        setDeferredPrompt(win.__tpDeferredInstallPrompt);
      }
    };

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      win.__tpDeferredInstallPrompt = e as BeforeInstallPromptEvent;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setSudahTerpasang(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('tp-pwa-install-ready', handleReady);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('tp-pwa-installed', handleInstalled);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('tp-pwa-install-ready', handleReady);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('tp-pwa-installed', handleInstalled);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (!mounted || sudahTerpasang) {
    return null;
  }

  async function handleKlikInstal() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const pilihan = await deferredPrompt.userChoice;
      if (pilihan.outcome === 'accepted') {
        setSudahTerpasang(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setBukaPanduan((prev) => !prev);
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleKlikInstal}
        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-card/90 hover:bg-card border-2 border-[#015551]/30 text-[#015551] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {deferredPrompt ? (
          <>
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Pasang Aplikasi Tapak Pikir di HP</span>
          </>
        ) : (
          <>
            <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cara Pasang Aplikasi di Layar Utama HP</span>
            {bukaPanduan ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </>
        )}
      </button>

      {bukaPanduan && !deferredPrompt && (
        <div className="mt-2 p-3.5 rounded-xl bg-card border-2 border-border text-xs text-muted-foreground space-y-1.5 leading-relaxed">
          <p className="font-extrabold text-foreground">
            Langkah Pasang Cepat:
          </p>
          <p>
            • <strong className="text-foreground">Android (Chrome):</strong>{' '}
            Ketuk menu <strong>⋮</strong> di pojok kanan atas → pilih{' '}
            <strong>Tambahkan ke layar utama</strong> /{' '}
            <strong>Instal aplikasi</strong>.
          </p>
          <p>
            • <strong className="text-foreground">iPhone (Safari):</strong>{' '}
            Ketuk ikon <strong>Bagikan (Share)</strong> → pilih{' '}
            <strong>Tambahkan ke Layar Utama</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
