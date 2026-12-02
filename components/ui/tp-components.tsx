'use client';

import React from 'react';
import { AlertCircle, Check, Flame, Lock, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/* 1. KOLOM ISIAN + LABEL (DESIGN.md 3.2)                                     */
/* -------------------------------------------------------------------------- */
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
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block font-body text-[16px] leading-[22px] font-extrabold text-ink"
      >
        {label}
      </label>
      <input
        id={id}
        className={cn(
          'w-full min-h-[56px] px-4 rounded-sm border-2 text-[17px] font-semibold text-ink transition-all tp-focus-ring',
          error
            ? 'border-primary bg-primary-soft'
            : 'border-secondary bg-surface',
          className
        )}
        {...props}
      />
      {error && (
        <p
          role="alert"
          className="flex items-center gap-2 text-[15px] leading-[20px] font-bold text-ink"
        >
          <AlertCircle className="w-5 h-5 text-primary shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {!error && helperText && (
        <p className="text-[14px] leading-[20px] font-bold text-ink-muted">
          {helperText}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. KARTU (DESIGN.md 3.4: misi, info, hero)                                 */
/* -------------------------------------------------------------------------- */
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
        className={cn(
          'bg-secondary text-bg border-2 border-secondary rounded-md shadow-card-hero p-5',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (variant === 'info') {
    return (
      <div
        className={cn(
          'bg-accent-soft text-ink border-2 border-secondary rounded-md p-4 flex items-start gap-3',
          className
        )}
        {...props}
      >
        {icon && (
          <div className="w-10 h-10 rounded-full bg-accent text-ink flex items-center justify-center shrink-0 border-2 border-secondary">
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-surface text-ink border-2 border-secondary rounded-md shadow-card p-5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. CHIP, PROGRESS BAR, STEPPER (DESIGN.md 3.5)                             */
/* -------------------------------------------------------------------------- */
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
        'min-h-[48px] px-4 py-2 rounded-pill text-[16px] font-extrabold inline-flex items-center justify-center gap-2 tp-pressable tp-focus-ring border-2 border-secondary',
        aktif
          ? 'bg-secondary text-bg'
          : 'bg-surface text-secondary hover:bg-accent-soft',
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
    <div className="space-y-1.5">
      <div
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-[18px] bg-accent-soft border-2 border-secondary rounded-pill overflow-hidden"
      >
        <div
          className="h-full bg-accent rounded-pill transition-all duration-300"
          style={{ width: `${persen}%` }}
        />
      </div>
      {keterangan && (
        <p className="text-[14px] leading-[20px] font-bold text-ink-muted">
          {keterangan}
        </p>
      )}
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
        <li key={step.nomor} className="flex-1 flex flex-col items-center gap-1.5 text-center">
          <div
            className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center font-display font-extrabold border-2 transition-colors',
              step.status === 'selesai' && 'bg-secondary text-bg border-secondary',
              step.status === 'sedang' && 'bg-primary text-white border-secondary text-[20px]',
              step.status === 'belum' && 'bg-surface text-ink-muted border-ink-muted text-[16px]'
            )}
          >
            {step.status === 'selesai' ? (
              <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
            ) : (
              step.nomor
            )}
          </div>
          <span
            className={cn(
              'text-[14px] leading-[18px]',
              step.status === 'sedang'
                ? 'font-extrabold text-ink'
                : 'font-bold text-ink-muted'
            )}
          >
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. LENCANA, STREAK CHIP, XP CHIP (DESIGN.md 3.7)                           */
/* -------------------------------------------------------------------------- */
export function StreakChip({ hari }: { hari: number }) {
  return (
    <div className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-1.5 rounded-sm bg-primary-soft border-2 border-secondary text-[14px] font-extrabold text-ink">
      <Flame className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
      <span>{hari} hari beruntun</span>
    </div>
  );
}

export function XPChip({ xp }: { xp: number }) {
  return (
    <div className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-1.5 rounded-sm bg-accent-soft border-2 border-secondary text-[14px] font-extrabold text-ink">
      <Star className="w-5 h-5 text-accent fill-accent shrink-0" aria-hidden="true" />
      <span className="font-display text-[16px] font-extrabold">{xp} XP</span>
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
    <div className="flex flex-col items-center text-center gap-2">
      <div
        className={cn(
          'w-20 h-20 rounded-full flex items-center justify-center border-2',
          terbuka
            ? 'bg-secondary border-secondary shadow-card-hero text-bg'
            : 'bg-disabled-bg border-disabled-border text-disabled-text'
        )}
      >
        {terbuka ? (
          <Star className="w-9 h-9 fill-bg text-bg" aria-hidden="true" />
        ) : (
          <Lock className="w-8 h-8" aria-hidden="true" />
        )}
      </div>
      <span className="text-[14px] leading-[18px] font-extrabold text-ink">
        {terbuka ? nama : `${nama} (terkunci)`}
      </span>
    </div>
  );
}
