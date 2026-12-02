'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, BarChart3, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavDestination {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DESTINATIONS: NavDestination[] = [
  { label: 'Beranda', href: '/beranda', icon: Home },
  { label: 'Misi', href: '/peta', icon: Compass },
  { label: 'Progres', href: '/progres', icon: BarChart3 },
  { label: 'Materi', href: '/tambahan', icon: BookOpen },
];

/**
 * Bilah Navigasi Bawah (DESIGN.md Bagian 3.8):
 * - Empat tab tetap, latar surface, garis atas 2px solid secondary.
 * - Tab aktif: pil accentSoft + border secondary + ikon & label secondary (800).
 * - Label minimal 14 px, target sentuh minimal 48 x 48 px.
 */
export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-0 right-0 z-50 w-full bg-surface border-t-2 border-secondary"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-[480px] mx-auto px-3 py-2 flex items-center justify-around gap-1">
        {DESTINATIONS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/beranda' && pathname?.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center flex-1 min-h-[48px] py-1.5 px-2 rounded-pill transition-colors select-none tp-focus-ring border-2',
                isActive
                  ? 'bg-accent-soft border-secondary text-secondary font-extrabold'
                  : 'border-transparent text-ink-muted hover:text-ink font-bold'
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
