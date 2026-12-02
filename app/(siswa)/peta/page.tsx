'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Lock,
  Check,
  BookOpen,
  Target,
  Trophy,
  Compass,
  ArrowRight,
} from 'lucide-react';
import ModalTerkunci from '@/components/ModalTerkunci';
import type { PetaBelajarData } from '@/lib/engine/penguncian';
import { Button } from '@/components/ui/button';
import { TpCard, TpProgressBar } from '@/components/ui/tp-components';

export default function PetaBelajarPage() {
  const [data, setData] = useState<PetaBelajarData | null>(null);
  const [loading, setLoading] = useState(true);

  const [modalKunci, setModalKunci] = useState<{
    isOpen: boolean;
    judul: string;
    pesanSyarat: string;
    targetHref?: string;
  }>({
    isOpen: false,
    judul: '',
    pesanSyarat: '',
  });

  async function muatPeta() {
    try {
      setLoading(true);
      const res = await fetch('/api/peta');
      const json = await res.json();
      if (json.ok) {
        setData(json.data);
      }
    } catch (e) {
      console.error('Gagal memuat peta belajar:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatPeta();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-20 bg-accent-soft rounded-md border-2 border-secondary/30" />
        <div className="h-36 bg-accent-soft rounded-md border-2 border-secondary/30" />
        <div className="h-36 bg-accent-soft rounded-md border-2 border-secondary/30" />
        <div className="h-36 bg-accent-soft rounded-md border-2 border-secondary/30" />
      </div>
    );
  }

  if (!data) {
    return (
      <TpCard variant="misi" className="text-center space-y-4 my-6">
        <p className="text-[16px] font-bold text-ink">
          Peta belajar belum bisa dimuat. Yuk coba lagi.
        </p>
        <Button type="button" variant="utama" onClick={() => muatPeta()} className="w-full">
          Muat Ulang
        </Button>
      </TpCard>
    );
  }

  const { materi, misi, kuis, targetLanjutkan, ringkasan } = data;
  const materiSemuaSelesai = ringkasan.materiSelesai === ringkasan.totalMateri;

  function bukaModalTerkunci(judul: string, syarat: string) {
    setModalKunci({
      isOpen: true,
      judul,
      pesanSyarat: syarat,
      targetHref: targetLanjutkan.href,
    });
  }

  // Tentukan satu misi/langkah aktif yang mendapat tombol oranye (utama)
  const adaMisiBerlangsung = misi.find((m) => m.status === 'terbuka');

  return (
    <div className="space-y-5 pb-4">
      {/* Header Peta Belajar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-accent-soft border-2 border-secondary text-secondary flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-[24px] leading-[30px] font-extrabold text-secondary">
              Peta Belajar
            </h2>
            <p className="text-[14px] leading-[20px] font-bold text-ink-muted">
              Ikuti langkah belajar dari materi sampai kuis.
            </p>
          </div>
        </div>
      </div>

      {/* Kartu Materi Dasar */}
      <TpCard variant="misi" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-accent-soft border-2 border-secondary text-[14px] font-extrabold text-secondary">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Materi Dasar</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-secondary">
            {materiSemuaSelesai ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                <span>Selesai</span>
              </>
            ) : (
              <span>Aktif</span>
            )}
          </span>
        </div>

        <h3 className="font-display text-[22px] leading-[28px] font-extrabold text-ink">
          Materi Tekanan Zat Padat
        </h3>

        <TpProgressBar
          nilai={ringkasan.materiSelesai}
          maks={ringkasan.totalMateri || 5}
          keterangan={`${ringkasan.materiSelesai} dari ${ringkasan.totalMateri} bagian dibaca`}
        />

        <div className="space-y-2">
          {materi.map((bagian) => {
            const terbuka = bagian.status !== 'terkunci';
            const selesai = bagian.status === 'selesai';
            return terbuka ? (
              <Link
                key={bagian.kode}
                href={`/materi/${bagian.kode}`}
                className="min-h-[48px] px-3.5 py-2.5 rounded-sm border-2 border-secondary bg-surface hover:bg-accent-soft flex items-center justify-between gap-2 tp-focus-ring"
              >
                <span className="text-[16px] font-bold text-ink">
                  {bagian.kode} · {bagian.judul}
                </span>
                {selesai ? (
                  <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-secondary shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                    Selesai
                  </span>
                ) : (
                  <ArrowRight className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                )}
              </Link>
            ) : (
              <button
                key={bagian.kode}
                type="button"
                onClick={() =>
                  bukaModalTerkunci(
                    `${bagian.kode} Belum Terbuka`,
                    'Selesaikan bagian sebelumnya dulu, ya.'
                  )
                }
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-sm border-2 border-disabled-border bg-disabled-bg text-disabled-text flex items-center justify-between gap-2 text-left tp-focus-ring"
              >
                <span className="text-[16px] font-bold">
                  {bagian.kode} · {bagian.judul}
                </span>
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <Button
          asChild
          variant={!adaMisiBerlangsung && !materiSemuaSelesai ? 'utama' : 'tersier'}
          className="w-full"
        >
          <Link href={materi[0] ? `/materi/${materi[0].kode}` : '/materi/M-01'}>
            <span>Buka Materi</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </Button>
      </TpCard>

      {/* Kartu Misi 1 - 3 */}
      {misi.map((item) => {
        const terkunci = item.status === 'terkunci';
        const selesai = item.status === 'selesai' || item.status === 'dibantu';
        const isUtama = adaMisiBerlangsung?.id === item.id;
        const totalFase = item.fase.length || 5;
        const faseSelesai = item.fase.filter(
          (f) => f.status === 'selesai' || f.status === 'dibantu'
        ).length;

        return (
          <TpCard
            key={item.id}
            variant="misi"
            className={terkunci ? 'bg-disabled-bg border-disabled-border shadow-none' : ''}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-accent-soft border-2 border-secondary text-[14px] font-extrabold text-secondary">
                  <Target className="w-4 h-4" aria-hidden="true" />
                  <span>Misi {item.nomor}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-secondary">
                  {terkunci ? (
                    <>
                      <Lock className="w-4 h-4 text-disabled-text" aria-hidden="true" />
                      <span className="text-disabled-text">Terkunci</span>
                    </>
                  ) : selesai ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                      <span>{item.status === 'dibantu' ? 'Dibantu' : 'Selesai'}</span>
                    </>
                  ) : (
                    <span>Terbuka</span>
                  )}
                </span>
              </div>

              <h3 className="font-display text-[22px] leading-[28px] font-extrabold text-ink">
                {item.judul}
              </h3>

              <TpProgressBar
                nilai={faseSelesai}
                maks={totalFase}
                keterangan={`${faseSelesai} dari ${totalFase} fase selesai`}
              />

              {terkunci ? (
                <Button
                  type="button"
                  variant="nonaktif"
                  onClick={() =>
                    bukaModalTerkunci(
                      `Misi ${item.nomor} Belum Terbuka`,
                      'Selesaikan misi sebelumnya dulu, ya.'
                    )
                  }
                  className="w-full"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>Terkunci</span>
                </Button>
              ) : (
                <Button
                  asChild
                  variant={isUtama ? 'utama' : 'sekunder'}
                  className="w-full"
                >
                  <Link href={`/misi/${item.nomor}`}>
                    <span>{selesai ? 'Lihat Lagi' : 'Mulai Misi'}</span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          </TpCard>
        );
      })}

      {/* Kartu Kuis Akhir */}
      <TpCard
        variant="misi"
        className={kuis.status === 'terkunci' ? 'bg-disabled-bg border-disabled-border shadow-none' : ''}
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-accent-soft border-2 border-secondary text-[14px] font-extrabold text-secondary">
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>Kuis Akhir</span>
            </span>
            <span className="text-[14px] font-extrabold text-ink-muted">
              {kuis.status === 'terkunci'
                ? 'Terkunci'
                : kuis.status === 'selesai'
                ? `Nilai: ${kuis.nilai_resmi ?? '-'}`
                : 'Terbuka'}
            </span>
          </div>

          <h3 className="font-display text-[22px] leading-[28px] font-extrabold text-ink">
            Uji Kemampuan Berpikir Komputasional
          </h3>

          {kuis.status === 'terkunci' ? (
            <Button
              type="button"
              variant="nonaktif"
              onClick={() =>
                bukaModalTerkunci(
                  'Kuis Akhir Belum Terbuka',
                  'Selesaikan Misi 1 sampai Misi 3 dulu, ya.'
                )
              }
              className="w-full"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Terkunci</span>
            </Button>
          ) : (
            <Button
              asChild
              variant={!adaMisiBerlangsung && kuis.status !== 'selesai' ? 'utama' : 'sekunder'}
              className="w-full"
            >
              <Link href="/kuis">
                <span>{kuis.status === 'selesai' ? 'Lihat Hasil Kuis' : 'Mulai Kuis'}</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </TpCard>

      <ModalTerkunci
        isOpen={modalKunci.isOpen}
        judul={modalKunci.judul}
        pesanSyarat={modalKunci.pesanSyarat}
        targetHref={modalKunci.targetHref}
        onClose={() => setModalKunci((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
