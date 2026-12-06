import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import TombolKeluar from '@/components/TombolKeluar';
import AppLogo from '@/components/AppLogo';
import { GraduationCap, LayoutDashboard, FolderPlus, ShieldCheck } from 'lucide-react';

export default async function GuruLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const { profil } = konteks;
  if (profil.peran !== 'guru' && profil.peran !== 'peneliti_validator') {
    redirect('/beranda');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-secondary text-secondary-foreground shadow-sm px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <AppLogo size={42} animated={false} />
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-lg leading-tight truncate">
                Panel Guru — Tapak Pikir
              </h1>
              <p className="text-xs text-secondary-foreground/80 truncate">
                Pemantauan Kelas IX · SMPN 24 Semarang
              </p>
            </div>
          </div>

          <div className="md:hidden shrink-0">
            <TombolKeluar />
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/guru"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dasbor Kelas</span>
            </Link>
            <Link
              href="/guru/tambahan"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Materi Tambahan</span>
            </Link>
            {profil.peran === 'peneliti_validator' && (
              <Link
                href="/admin"
                className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Panel Admin</span>
              </Link>
            )}
            <div className="flex pl-2 border-l border-white/20 items-center gap-2 shrink-0">
              <span className="text-xs font-medium text-secondary-foreground/80">
                {profil.nama}
              </span>
              <TombolKeluar />
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-3 pb-24 md:p-6 md:pb-6">
        {children}
      </main>

      {/* Navigasi Bawah ala Aplikasi Android (khusus mobile) */}
      <nav
        aria-label="Navigasi panel guru"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-card border-t border-border px-2 py-1"
      >
        <div className="flex items-center justify-around">
          <Link
            href="/guru"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dasbor</span>
          </Link>
          <Link
            href="/guru/tambahan"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <FolderPlus className="w-5 h-5" />
            <span>Tambahan</span>
          </Link>
          {profil.peran === 'peneliti_validator' && (
            <Link
              href="/admin"
              className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-primary"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
