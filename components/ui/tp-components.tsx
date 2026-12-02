'use client';

import React from 'react';
import { AlertCircle, Check, Flame, Lock, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TpInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string | null;
  helperText?: string;
}

export function TpInput({
  label,
  id,
  error,
  helperText,
  className,
  ...props
}: TpInputProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-neutral-900">
        {label}
      </label>
      <input
        id={id}
        className={cn(
          'w-full min-h-[44px] px-3 rounded border border-neutral-300 bg-white text-sm text-neutral-900',
          className
        )}
        {...props}
      />
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-neutral-900">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs text-neutral-600">{helperText}</p>
      )}
    </div>
  );
}

interface TpCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'misi' | 'info' | 'hero';
  icon?: React.ReactNode;
}

export function TpCard({
  variant = 'misi',
  icon,
  className,
  children,
  ...props
}: TpCardProps) {
  if (variant === 'hero') {
    return (
      <div
        className={cn('bg-neutral-100 text-neutral-900 border border-neutral-300 rounded p-4', className)}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (variant === 'info') {
    return (
      <div
        className={cn('bg-neutral-50 text-neutral-900 border border-neutral-300 rounded p-4 flex items-start gap-3', className)}
        {...props}
      >
        {icon && (
          <div className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={cn('bg-white text-neutral-900 border border-neutral-300 rounded p-4', className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface TpChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  aktif?: boolean;
}

export function TpChip({
  aktif = false,
  className,
  children,
  ...props
}: TpChipProps) {
  return (
    <button
      type="button"
      className={cn(
        'min-h-[40px] px-3 py-1.5 rounded border text-sm font-medium inline-flex items-center justify-center gap-1.5',
        aktif
          ? 'bg-neutral-900 text-white border-neutral-900'
          : 'bg-white text-neutral-900 border-neutral-300',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface TpProgressBarProps {
  nilai: number;
  maks?: number;
  keterangan?: string;
}

export function TpProgressBar({
  nilai,
  maks = 100,
  keterangan,
}: TpProgressBarProps) {
  const persen = maks > 0 ? Math.min(100, Math.max(0, Math.round((nilai / maks) * 100))) : 0;

  return (
    <div className="space-y-1">
      <div
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-3 bg-neutral-200 border border-neutral-300 rounded overflow-hidden"
      >
        <div className="h-full bg-neutral-700" style={{ width: `${persen}%` }} />
      </div>
      {keterangan && <p className="text-xs text-neutral-600">{keterangan}</p>}
    </div>
  );
}

export interface StepItem {
  nomor: number;
  label: string;
  status: 'selesai' | 'sedang' | 'belum';
}

export function TpStepper({ steps }: { steps: StepItem[] }) {
  return (
    <ol className="flex items-center justify-between gap-2" aria-label="Langkah misi">
      {steps.map((step) => (
        <li key={step.nomor} className="flex-1 flex flex-col items-center gap-1 text-center">
          <div
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center border text-sm font-medium',
              step.status === 'selesai' && 'bg-neutral-900 text-white border-neutral-900',
              step.status === 'sedang' && 'bg-neutral-200 text-neutral-900 border-neutral-900',
              step.status === 'belum' && 'bg-white text-neutral-500 border-neutral-300'
            )}
          >
            {step.status === 'selesai' ? <Check className="w-4 h-4" aria-hidden="true" /> : step.nomor}
          </div>
          <span className="text-xs text-neutral-700">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

export function StreakChip({ hari }: { hari: number }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-neutral-300 bg-neutral-50 text-xs font-medium text-neutral-900">
      <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{hari} hari beruntun</span>
    </div>
  );
}

export function XPChip({ xp }: { xp: number }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-neutral-300 bg-neutral-50 text-xs font-medium text-neutral-900">
      <Star className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{xp} XP</span>
    </div>
  );
}

export function TpBadge({
  nama,
  terbuka,
}: {
  nama: string;
  terbuka: boolean;
}) {
  return (
    <div className="flex flex-col items-center text-center gap-1.5">
      <div
        className={cn(
          'w-16 h-16 rounded-full flex items-center justify-center border',
          terbuka
            ? 'bg-neutral-900 border-neutral-900 text-white'
            : 'bg-neutral-100 border-neutral-300 text-neutral-400'
        )}
      >
        {terbuka ? (
          <Star className="w-6 h-6" aria-hidden="true" />
        ) : (
          <Lock className="w-6 h-6" aria-hidden="true" />
        )}
      </div>
      <span className="text-xs font-medium text-neutral-800">
        {terbuka ? nama : `${nama} (terkunci)`}
      </span>
    </div>
  );
}
