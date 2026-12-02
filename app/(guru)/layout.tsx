import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import TombolKeluar from '@/components/TombolKeluar';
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
    <div className="min-h-screen bg-neutral-100 flex flex-col">
      <header className="bg-neutral-900 text-white shadow-sm px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg leading-tight">
                Panel Guru — Tapak Pikir
              </h1>
              <p className="text-xs text-neutral-400">
                Pemantauan Kelas IX · SMPN 24 Semarang
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <Link
              href="/guru"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dasbor Kelas</span>
            </Link>
            <Link
              href="/guru/tambahan"
              className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold text-white hover:bg-white/10 inline-flex items-center gap-1.5"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Materi Tambahan</span>
            </Link>
            {profil.peran === 'peneliti_validator' && (
              <Link
                href="/admin"
                className="min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold bg-neutral-900 text-neutral-900 hover:opacity-90 inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Panel Admin</span>
              </Link>
            )}
            <div className="pl-2 border-l border-white/20 flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-medium text-neutral-400">
                {profil.nama}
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
