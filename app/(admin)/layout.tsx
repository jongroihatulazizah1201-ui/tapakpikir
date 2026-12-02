import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import TombolKeluar from '@/components/TombolKeluar';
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
    <div className="min-h-screen bg-neutral-100 flex flex-col">
      <header className="bg-neutral-900 text-white shadow-sm px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                Panel Peneliti &amp; Validator
              </h1>
              <p className="text-xs text-neutral-400">
                Tapak Pikir · Pengelolaan Riset &amp; Validasi
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Link
              href="/admin"
              className="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dasbor</span>
            </Link>
            <Link
              href="/admin/akun"
              className="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <Users className="w-4 h-4" />
              <span>Akun</span>
            </Link>
            <Link
              href="/admin/konten"
              className="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <Database className="w-4 h-4" />
              <span>Konten</span>
            </Link>
            <Link
              href="/admin/ekspor"
              className="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Ekspor</span>
            </Link>
            <Link
              href="/guru/tambahan"
              className="min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Tambahan</span>
            </Link>

            <div className="pl-2 border-l border-white/20 flex items-center gap-2">
              <span className="hidden md:inline text-xs font-medium text-neutral-400">
                {konteks.profil.nama}
              </span>
              <TombolKeluar />
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6">
        {children}
      </main>
    </div>
  );
}
