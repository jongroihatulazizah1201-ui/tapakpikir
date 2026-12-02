'use client';

import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface PenandaItemProps {
  tepat?: boolean;
  labelTepat?: string;
  labelKeliru?: string;
  size?: 'sm' | 'md';
}

export function PenandaItem({
  tepat,
  labelTepat = 'Benar!',
  labelKeliru = 'Belum tepat',
  size = 'md',
}: PenandaItemProps) {
  if (tepat === undefined) return null;

  const isSmall = size === 'sm';

  if (tepat) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-extrabold text-neutral-900 bg-neutral-100 border-2 border-neutral-300 rounded-sm text-[14px] ${
          isSmall ? 'px-2 py-0.5' : 'px-2.5 py-1'
        }`}
        aria-label={labelTepat}
      >
        <CheckCircle2 className="w-4 h-4 text-neutral-900 stroke-[2.5]" aria-hidden="true" />
        <span>{labelTepat}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-extrabold text-neutral-900 bg-neutral-100 border-2 border-neutral-900 rounded-sm text-[14px] ${
        isSmall ? 'px-2 py-0.5' : 'px-2.5 py-1'
      }`}
      aria-label={labelKeliru}
    >
      <AlertCircle className="w-4 h-4 text-neutral-900 stroke-[2.5]" aria-hidden="true" />
      <span>{labelKeliru}</span>
    </span>
  );
}
