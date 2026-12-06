import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import TombolKeluar from '@/components/TombolKeluar';
import AppLogo from '@/components/AppLogo';
import {
  Database,
  FileSpreadsheet,
  FolderPlus,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  if (konteks.profil.peran !== 'peneliti_validator') {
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
                Panel Peneliti &amp; Validator
              </h1>
              <p className="text-xs text-secondary-foreground/80 truncate">
                Tapak Pikir · Pengelolaan Riset &amp; Validasi
              </p>
            </div>
          </div>

          <div className="md:hidden shrink-0">
            <TombolKeluar />
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/admin"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dasbor</span>
            </Link>
            <Link
              href="/admin/akun"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Users className="w-4 h-4" />
              <span>Akun</span>
            </Link>
            <Link
              href="/admin/konten"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              <span>Konten</span>
            </Link>
            <Link
              href="/admin/ekspor"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Ekspor</span>
            </Link>
            <Link
              href="/guru/tambahan"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-secondary-foreground hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Tambahan</span>
            </Link>

            <div className="flex pl-2 border-l border-white/20 items-center gap-2 shrink-0">
              <span className="text-xs font-medium text-secondary-foreground/80">
                {konteks.profil.nama}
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
        aria-label="Navigasi panel peneliti"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-card border-t border-border px-1 py-1"
      >
        <div className="flex items-center justify-around">
          <Link
            href="/admin"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dasbor</span>
          </Link>
          <Link
            href="/admin/akun"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <Users className="w-5 h-5" />
            <span>Akun</span>
          </Link>
          <Link
            href="/admin/konten"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <Database className="w-5 h-5" />
            <span>Konten</span>
          </Link>
          <Link
            href="/admin/ekspor"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <FileSpreadsheet className="w-5 h-5" />
            <span>Ekspor</span>
          </Link>
          <Link
            href="/guru/tambahan"
            className="flex-1 min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-foreground hover:text-primary"
          >
            <FolderPlus className="w-5 h-5" />
            <span>Tambahan</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
