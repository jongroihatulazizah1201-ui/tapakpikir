import React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-lg bg-muted/80', className)}
      {...props}
    />
  );
}

export function BerandaSkeleton() {
  return (
    <div className="space-y-5 pb-4" aria-busy="true" aria-label="Memuat beranda">
      {/* Skeleton Welcome Hero Banner */}
      <div className="mt-4 rounded-2xl p-4 sm:p-6 bg-card border border-border/60">
        <div className="flex items-center justify-between gap-4">
          <div className="w-[58%] space-y-2.5">
            <Skeleton className="h-3.5 w-24 rounded-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-11/12 mt-1" />
          </div>
          <Skeleton className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl shrink-0" />
        </div>
      </div>

      {/* Skeleton Kartu Hero Langkah Berikutnya */}
      <div className="rounded-lg p-5 bg-card border border-border space-y-4">
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-12 w-full rounded-lg mt-2" />
      </div>

      {/* Skeleton Ringkasan Belajar */}
      <div className="rounded-lg p-5 bg-card border border-border space-y-3">
        <Skeleton className="h-5 w-40" />
        <div className="space-y-2.5">
          <Skeleton className="h-16 w-full rounded-md" />
          <Skeleton className="h-16 w-full rounded-md" />
          <Skeleton className="h-16 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function PetaMisiSkeleton() {
  return (
    <div className="space-y-4 pb-6" aria-busy="true" aria-label="Memuat peta misi">
      {/* Skeleton Header Peta / Misi */}
      <div className="rounded-lg p-5 bg-card border border-border space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full rounded-full" />
      </div>

      {/* Skeleton Daftar Kartu Misi / Fase */}
      <div className="space-y-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-lg p-4 bg-card border border-border space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="w-11 h-11 rounded-full shrink-0" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3.5 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-6 w-16 rounded-full shrink-0" />
            </div>
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProgresSkeleton() {
  return (
    <div className="space-y-5 pb-6" aria-busy="true" aria-label="Memuat progres belajar">
      {/* Skeleton Ringkasan XP, Streak & Progress Bar */}
      <div className="rounded-lg p-5 bg-card border border-border space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-6 w-36" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-20 rounded-md" />
            <Skeleton className="h-7 w-24 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-3.5 w-full rounded-full" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>

      {/* Skeleton Koleksi Lencana */}
      <div className="rounded-lg p-5 bg-card border border-border space-y-4">
        <Skeleton className="h-5 w-32" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="flex flex-col items-center gap-2">
              <Skeleton className="w-16 h-16 rounded-full" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))}
        </div>
      </div>

      {/* Skeleton Riwayat Misi & Kuis */}
      <div className="rounded-lg p-5 bg-card border border-border space-y-3">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-14 w-full rounded-md" />
        <Skeleton className="h-14 w-full rounded-md" />
      </div>
    </div>
  );
}

export function MateriSkeleton() {
  return (
    <div className="space-y-4 pb-6" aria-busy="true" aria-label="Memuat materi">
      {/* Skeleton Header & Progress Materi */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-24 rounded-md" />
      </div>
      <div className="rounded-lg p-5 bg-card border border-border space-y-3">
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-3 w-full rounded-full" />
      </div>

      {/* Skeleton Kartu Bagian Materi */}
      {[1, 2].map((item) => (
        <div
          key={item}
          className="rounded-lg p-5 bg-card border border-border space-y-3"
        >
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-32 w-full rounded-md mt-2" />
        </div>
      ))}
    </div>
  );
}
