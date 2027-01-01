'use client';

import { useEffect } from 'react';

export default function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const win = window as Window & {
      __tpDeferredInstallPrompt?: Event | null;
    };

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      win.__tpDeferredInstallPrompt = e;
      window.dispatchEvent(new Event('tp-pwa-install-ready'));
    };

    const handleInstalled = () => {
      win.__tpDeferredInstallPrompt = null;
      window.dispatchEvent(new Event('tp-pwa-installed'));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  return null;
}
