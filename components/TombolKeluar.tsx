'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function TombolKeluar() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleKeluar = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/auth/keluar', { method: 'POST' });
      router.push('/masuk');
      router.refresh();
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleKeluar}
      disabled={isLoading}
      aria-label="Keluar dari akun"
      title="Keluar dari akun"
      className="min-h-[48px] min-w-[48px] px-3 rounded-pill bg-surface border-2 border-secondary text-secondary shadow-btn-tertiary tp-pressable tp-focus-ring inline-flex items-center justify-center gap-1.5 text-[14px] font-extrabold disabled:opacity-50"
    >
      <LogOut className="w-5 h-5" aria-hidden="true" />
      <span className="hidden sm:inline">Keluar</span>
    </button>
  );
}
