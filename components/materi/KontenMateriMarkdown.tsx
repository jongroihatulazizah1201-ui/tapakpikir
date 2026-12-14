'use client';

import React from 'react';

function renderInlineMarkdown(teks: string): React.ReactNode[] {
  // Pisahkan pola **tebal** dan *miring* secara berurutan
  const tokens = teks.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic text-muted-foreground">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function isBarisRumusUtama(baris: string): boolean {
  const trimmed = baris.trim();
  return /^\*\*(F\s*=|P\s*=|A\s*=)/.test(trimmed);
}

export default function KontenMateriMarkdown({ isi }: { isi: string }) {
  const blokParagraf = isi
    .split(/\r?\n\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3.5 text-[15px] leading-[1.7] text-foreground/90">
      {blokParagraf.map((blok, bIdx) => {
        const barisList = blok.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

        // Kelompokkan baris menjadi segmen: bullet list, kartu rumus, atau teks paragraf
        const elemen: React.ReactNode[] = [];
        let bufferPoin: string[] = [];

        const flushPoin = (keyPrefix: string) => {
          if (bufferPoin.length === 0) return;
          elemen.push(
            <ul key={`${keyPrefix}-ul`} className="space-y-2 pl-0.5">
              {bufferPoin.map((poin, pIdx) => (
                <li key={pIdx} className="flex items-start gap-2.5 text-[15px] leading-[1.7] text-foreground/90">
                  <span
                    className="w-2 h-2 rounded-full bg-[#015551] mt-[9px] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="flex-1 min-w-0">{renderInlineMarkdown(poin)}</span>
                </li>
              ))}
            </ul>
          );
          bufferPoin = [];
        };

        barisList.forEach((baris, lIdx) => {
          if (baris.startsWith('• ')) {
            bufferPoin.push(baris.slice(2).trim());
          } else {
            flushPoin(`${bIdx}-${lIdx}`);
            if (isBarisRumusUtama(baris)) {
              elemen.push(
                <div
                  key={`${bIdx}-${lIdx}-rumus`}
                  className="bg-[#015551]/8 border border-[#015551]/20 rounded-xl px-3.5 py-2.5 text-[15px] leading-[1.6] text-foreground"
                >
                  {renderInlineMarkdown(baris)}
                </div>
              );
            } else {
              elemen.push(
                <p key={`${bIdx}-${lIdx}-p`} className="text-[15px] leading-[1.7] text-foreground/90">
                  {renderInlineMarkdown(baris)}
                </p>
              );
            }
          }
        });

        flushPoin(`${bIdx}-end`);

        return (
          <div key={bIdx} className="space-y-2">
            {elemen}
          </div>
        );
      })}
    </div>
  );
}
