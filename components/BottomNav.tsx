'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, BarChart3, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavDestination {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DESTINATIONS: (NavDestination & { matchPrefixes?: string[] })[] = [
  { label: 'Beranda', href: '/beranda' },
  { label: 'Misi', href: '/peta', matchPrefixes: ['/peta', '/misi', '/materi', '/kuis'] },
  { label: 'Progres', href: '/progres', matchPrefixes: ['/progres'] },
  { label: 'Materi', href: '/tambahan', matchPrefixes: ['/tambahan'] },
].map((d, idx) => ({
  ...d,
  icon: [Home, Compass, BarChart3, BookOpen][idx],
}));

/**
 * Bilah Navigasi Bawah (DESIGN.md Bagian 3.8):
 * - Empat tab tetap, latar surface, garis atas 2px solid secondary.
 * - Tab aktif: pil accentSoft + border secondary + ikon & label secondary (800).
 * - Label minimal 14 px, target sentuh minimal 48 x 48 px.
 */
export default function BottomNav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const activePath = pendingHref || pathname;

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-0 right-0 z-50 w-full bg-card border-t-2 border-border"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-[480px] mx-auto px-3 py-2 flex items-center justify-around gap-1">
        {DESTINATIONS.map((item) => {
          const Icon = item.icon;
          const isActive =
            activePath === item.href ||
            (item.matchPrefixes
              ? item.matchPrefixes.some((p) => activePath?.startsWith(p))
              : false);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={() => setPendingHref(item.href)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center flex-1 min-h-[48px] py-1.5 px-2 rounded-full transition-all active:scale-95 select-none border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive
                  ? 'bg-muted border-border text-foreground font-extrabold'
                  : 'border-transparent text-muted-foreground hover:text-foreground font-bold'
              )}
            >
              <Icon className="w-5 h-5 mb-0.5 shrink-0" aria-hidden="true" />
              <span className="text-[14px] leading-[18px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
