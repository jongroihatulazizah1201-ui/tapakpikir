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
  Footprints,
} from 'lucide-react';
import { motion } from 'framer-motion';
import ModalTerkunci from '@/components/ModalTerkunci';
import PetaPulauMateri, {
  ALL_PETA_LOTTIE_PATHS,
  LOTTIE_BENDERA_SELESAI,
  LOTTIE_KUIS_SINGGASANA,
  LOTTIE_MASKOT_KAKI,
  LOTTIE_MISI_BIOMA,
} from '@/components/PetaPulauMateri';
import LottieIcon, {
  areAllLottiesCached,
  preloadLottieAssets,
} from '@/components/LottieIcon';
import type { PetaBelajarData } from '@/lib/engine/penguncian';
import { bacaCache, simpanCache } from '@/lib/client-cache';
import { Button } from '@/components/ui/button';
import { TpCard, TpProgressBar } from '@/components/ui/tp-components';
import { PetaMisiSkeleton } from '@/components/ui/skeleton';

export default function PetaBelajarPage() {
  const [data, setData] = useState<PetaBelajarData | null>(() =>
    bacaCache<PetaBelajarData>('/api/peta')
  );
  const [loading, setLoading] = useState<boolean>(() => !bacaCache('/api/peta'));
  const [asetSiap, setAsetSiap] = useState<boolean>(() =>
    areAllLottiesCached(ALL_PETA_LOTTIE_PATHS)
  );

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
    const cached = bacaCache<PetaBelajarData>('/api/peta');
    try {
      if (!cached) setLoading(true);
      // Preload Lottie di latar belakang agar tidak memblokir render peta
      void preloadLottieAssets(ALL_PETA_LOTTIE_PATHS).then(() => setAsetSiap(true));
      const res = await fetch('/api/peta');
      const json = await res.json();
      if (json.ok) {
        setData(json.data);
        simpanCache('/api/peta', json.data);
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
    return <PetaMisiSkeleton />;
  }

  if (!data) {
    return (
      <TpCard variant="misi" className="text-center space-y-4 my-6">
        <p className="text-[16px] font-bold text-foreground">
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
          <div className="w-11 h-11 rounded-full bg-muted border-2 border-border text-foreground flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-[24px] leading-[30px] font-extrabold text-foreground">
              Peta Belajar
            </h2>
            <p className="text-[14px] leading-[20px] font-bold text-muted-foreground">
              Ikuti langkah belajar dari materi sampai kuis.
            </p>
          </div>
        </div>
      </div>

      {/* Kartu Apersepsi Pemantik & Akses Info Media (Non-Blocking) */}
      <TpCard variant="misi" className="rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#015551]/10 text-[#015551] flex items-center justify-center shrink-0">
            <Footprints className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#015551]">
            Apersepsi Pemantik
          </span>
        </div>

        <div className="rounded-lg bg-[#fdfbee] border-l-4 border-[#57b4ba] px-3.5 py-2.5">
          <p className="text-[13.5px] leading-[21px] text-foreground/90">
            &ldquo;Pernahkah kamu berjalan tanpa alas kaki di atas jalan berkerikil tajam dan
            membandingkannya dengan berjalan di atas batu pipih yang lebar? Mengapa menginjak kerikil
            kecil terasa jauh lebih sakit? Ayo selidiki rahasianya bersama Piki!&rdquo;
          </p>
        </div>

        <div className="pt-0.5 flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-muted-foreground">
            Tujuan, rangkuman &amp; istilah
          </span>
          <Link
            href="/info-media"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 border border-border text-[12px] font-extrabold text-[#015551] transition-colors shrink-0"
          >
            <span>Info Media &amp; Glosarium</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </TpCard>

      {/* Kartu Materi Dasar */}
      <TpCard variant="misi" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted border-2 border-border text-[14px] font-extrabold text-foreground">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Materi Dasar</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-foreground">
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

        <h3 className="text-[22px] leading-[28px] font-extrabold text-foreground">
          Materi Tekanan Zat Padat
        </h3>

        <TpProgressBar
          nilai={ringkasan.materiSelesai}
          maks={ringkasan.totalMateri || 5}
          keterangan={`${ringkasan.materiSelesai} dari ${ringkasan.totalMateri} bagian dibaca`}
        />

        <PetaPulauMateri
          materi={materi}
          onKlikTerkunci={(kode) =>
            bukaModalTerkunci(
              `${kode} Belum Terbuka`,
              'Selesaikan bagian sebelumnya dulu, ya.'
            )
          }
        />

        <Button
          asChild
          variant={!adaMisiBerlangsung && !materiSemuaSelesai ? 'utama' : 'tersier'}
          className="w-full"
        >
          <Link href={materi[0] ? `/materi/${materi[0].kode}` : '/materi/M-01'} prefetch={false}>
            <span>Buka Materi</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </Button>
      </TpCard>

      {/* Peta Bioma Lanjutan: Misi 1 – Kuis Akhir (menyambung mulus dari M-05) */}
      <div
        className="relative rounded-3xl border-2 border-border px-3 py-6 overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, #EBF6FA 0%, #F4FAFD 34%, #FDF6EE 68%, #F7D9C4 100%)',
        }}
      >
        {/* Ornamen SVG Statis Tipis per Zona (opacity 15%-25%, tanpa animasi) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none z-0"
          aria-hidden="true"
        >
          {/* Zona Padang Salju / Es (Misi 1 & 2) */}
          <svg
            viewBox="0 0 32 32"
            className="absolute top-12 left-5 w-8 h-8 opacity-20"
          >
            <g stroke="#57B4BA" strokeWidth="1.8" strokeLinecap="round">
              <line x1="16" y1="3" x2="16" y2="29" />
              <line x1="4.7" y1="9.5" x2="27.3" y2="22.5" />
              <line x1="27.3" y1="9.5" x2="4.7" y2="22.5" />
            </g>
          </svg>
          <svg
            viewBox="0 0 32 32"
            className="absolute top-[28%] right-6 w-6 h-6 opacity-20"
          >
            <g stroke="#015551" strokeWidth="1.8" strokeLinecap="round">
              <line x1="16" y1="4" x2="16" y2="28" />
              <line x1="5.6" y1="10" x2="26.4" y2="22" />
              <line x1="26.4" y1="10" x2="5.6" y2="22" />
            </g>
          </svg>

          {/* Zona Ngarai Batu Cadas (Misi 3) */}
          <svg
            viewBox="0 0 360 80"
            preserveAspectRatio="none"
            className="absolute top-[56%] left-0 w-full h-20 opacity-20"
          >
            <path
              d="M 0 54 Q 90 18 185 44 T 360 30"
              fill="none"
              stroke="#D96B43"
              strokeWidth="2.2"
            />
            <path
              d="M 0 70 Q 115 40 220 64 T 360 52"
              fill="none"
              stroke="#FE4F2D"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
          </svg>
          <svg
            viewBox="0 0 44 28"
            className="absolute top-[64%] left-5 w-10 h-7 opacity-20"
          >
            <path d="M 4 24 L 14 6 L 23 16 L 31 4 L 40 24 Z" fill="#D96B43" />
          </svg>

          {/* Zona Singgasana Puncak (Kuis Akhir) */}
          <svg
            viewBox="0 0 360 80"
            preserveAspectRatio="none"
            className="absolute bottom-6 left-0 w-full h-16 opacity-25"
          >
            <path
              d="M 0 46 Q 95 20 180 40 T 360 32 L 360 80 L 0 80 Z"
              fill="#FDFBEE"
            />
          </svg>
          <svg
            viewBox="0 0 44 28"
            className="absolute bottom-24 right-6 w-11 h-7 opacity-15"
          >
            <path d="M 4 24 L 15 5 L 24 15 L 32 7 L 40 24 Z" fill="#015551" />
          </svg>
        </div>

        {!asetSiap ? (
          <div className="relative z-10 space-y-6 animate-pulse" aria-label="Memuat pulau misi...">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="flex flex-col items-center gap-3">
                <div
                  className={`${
                    idx === 4 ? 'w-56 h-56' : 'w-40 h-40'
                  } rounded-full bg-muted/70`}
                />
                <div className="w-full h-40 rounded-2xl bg-card/80 border-2 border-border" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative z-10 space-y-6"
          >
            {/* Misi 1 - 3 dengan Pulau Bioma .lottie */}
            {misi.map((item) => {
              const terkunci = item.status === 'terkunci';
              const selesai = item.status === 'selesai' || item.status === 'dibantu';
              const isUtama = adaMisiBerlangsung?.id === item.id;
              const isAktif = item.status === 'terbuka';
              const totalFase = item.fase.length || 5;
              const faseSelesai = item.fase.filter(
                (f) => f.status === 'selesai' || f.status === 'dibantu'
              ).length;

              const isMisi3 = item.nomor === 3;
              const cardThemeClass = terkunci
                ? 'bg-muted/95 border-border shadow-none'
                : isMisi3
                ? 'bg-[#FDF6EE] border-[#FE4F2D]/60'
                : 'bg-[#F4FAFD] border-[#57B4BA]/70';

              const badgeThemeClass = terkunci
                ? 'bg-muted border-border text-muted-foreground'
                : isMisi3
                ? 'bg-[#FE4F2D]/15 border-[#FE4F2D]/40 text-[#C8371B]'
                : 'bg-[#57B4BA]/20 border-[#57B4BA]/50 text-[#015551]';

              const lottieSrc = LOTTIE_MISI_BIOMA[item.nomor] ?? LOTTIE_MISI_BIOMA[1];

              return (
                <div key={item.id} className="flex flex-col items-center">
                  {/* Pulau Bioma .lottie di atas kartu misi */}
                  <div
                    className={`relative flex items-center justify-center w-44 h-44 overflow-visible ${
                      isAktif ? 'mt-8' : ''
                    }`}
                  >
                    {isAktif && (
                      <div
                        className="absolute inset-4 rounded-full bg-[#57B4BA]/25 blur-xl pointer-events-none z-0"
                        aria-hidden="true"
                      />
                    )}
                    <div
                      className={`relative z-10 w-44 h-44 overflow-visible ${
                        terkunci ? 'grayscale opacity-55' : ''
                      }`}
                    >
                      <LottieIcon
                        src={lottieSrc}
                        autoplay={isAktif}
                        loop={isAktif}
                        className="w-full h-full scale-115 origin-center"
                        ariaLabel={`Pulau bioma untuk Misi ${item.nomor}: ${item.judul}`}
                      />
                    </div>

                    {selesai && (
                      <div className="absolute top-6 right-1 w-14 h-14 z-20 pointer-events-none drop-shadow-sm">
                        <LottieIcon
                          src={LOTTIE_BENDERA_SELESAI}
                          autoplay
                          loop
                          className="w-full h-full"
                          ariaLabel="Bendera misi selesai"
                        />
                      </div>
                    )}

                    {isAktif && (
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
                        <div className="mb-0.5 px-2.5 py-0.5 rounded-full bg-card border border-[#015551] shadow-xs text-[11px] font-semibold leading-tight text-foreground whitespace-nowrap">
                          Misi aktif!
                        </div>
                        <div className="w-20 h-20 drop-shadow-md">
                          <LottieIcon
                            src={LOTTIE_MASKOT_KAKI}
                            autoplay
                            loop
                            className="w-full h-full scale-110 origin-bottom"
                            ariaLabel="Maskot jejak kaki Tapak Pikir"
                          />
                        </div>
                      </div>
                    )}

                    {terkunci && (
                      <span
                        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-7 h-7 rounded-full bg-card/95 text-muted-foreground border-2 border-border flex items-center justify-center shadow-sm"
                        aria-label="Terkunci"
                      >
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <TpCard variant="misi" className={`w-full -mt-4 relative z-20 ${cardThemeClass}`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-[14px] font-extrabold ${badgeThemeClass}`}
                        >
                          <Target className="w-4 h-4" aria-hidden="true" />
                          <span>Misi {item.nomor}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-foreground">
                          {terkunci ? (
                            <>
                              <Lock className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                              <span className="text-muted-foreground">Terkunci</span>
                            </>
                          ) : selesai ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                              <span>{item.status === 'dibantu' ? 'Dibantu' : 'Selesai'}</span>
                            </>
                          ) : (
                            <span className={isMisi3 ? 'text-[#FE4F2D]' : 'text-[#015551]'}>
                              Aktif
                            </span>
                          )}
                        </span>
                      </div>

                      <h3 className="text-[22px] leading-[28px] font-extrabold text-foreground">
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
                          <Link href={`/misi/${item.nomor}`} prefetch={false}>
                            <span>{selesai ? 'Lihat Lagi' : 'Mulai Misi'}</span>
                            <ArrowRight className="w-5 h-5" aria-hidden="true" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TpCard>
                </div>
              );
            })}

            {/* Kuis Akhir: Pulau Singgasana Puncak (1,4x lebih besar + aura radial-gradient) */}
            <div className="flex flex-col items-center pt-2">
              <div
                className={`relative flex items-center justify-center w-[248px] h-[248px] overflow-visible ${
                  kuis.status === 'terbuka' ? 'mt-8' : ''
                }`}
              >
                {/* Aura cahaya lembut oranye-krem pudar (CSS murni tanpa animasi) */}
                <div
                  className="absolute -inset-3 rounded-full pointer-events-none z-0"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(254,79,45,0.24) 0%, rgba(253,251,238,0.65) 48%, rgba(253,251,238,0) 74%)',
                  }}
                  aria-hidden="true"
                />
                <div
                  className={`relative z-10 w-[248px] h-[248px] overflow-visible ${
                    kuis.status === 'terkunci' ? 'grayscale opacity-55' : ''
                  }`}
                >
                  <LottieIcon
                    src={LOTTIE_KUIS_SINGGASANA}
                    autoplay={kuis.status === 'terbuka'}
                    loop={kuis.status === 'terbuka'}
                    className="w-full h-full scale-110 origin-center"
                    ariaLabel="Pulau Singgasana Puncak untuk Kuis Akhir"
                  />
                </div>

                {kuis.status === 'selesai' && (
                  <div className="absolute top-10 right-4 w-16 h-16 z-20 pointer-events-none drop-shadow-sm">
                    <LottieIcon
                      src={LOTTIE_BENDERA_SELESAI}
                      autoplay
                      loop
                      className="w-full h-full"
                      ariaLabel="Bendera kuis selesai"
                    />
                  </div>
                )}

                {kuis.status === 'terbuka' && (
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
                    <div className="mb-0.5 px-2.5 py-0.5 rounded-full bg-[#FDFBEE] border border-[#FE4F2D] shadow-xs text-[11px] font-semibold leading-tight text-[#015551] whitespace-nowrap">
                      Puncak Ekspedisi!
                    </div>
                    <div className="w-20 h-20 drop-shadow-md">
                      <LottieIcon
                        src={LOTTIE_MASKOT_KAKI}
                        autoplay
                        loop
                        className="w-full h-full scale-110 origin-bottom"
                        ariaLabel="Maskot jejak kaki Tapak Pikir"
                      />
                    </div>
                  </div>
                )}

                {kuis.status === 'terkunci' && (
                  <span
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 w-8 h-8 rounded-full bg-card/95 text-muted-foreground border-2 border-border flex items-center justify-center shadow-sm"
                    aria-label="Terkunci"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  </span>
                )}
              </div>

              <TpCard
                variant="misi"
                className={`w-full -mt-5 relative z-20 ${
                  kuis.status === 'terkunci'
                    ? 'bg-muted/95 border-border shadow-none'
                    : 'bg-[#FDFBEE] border-[#FE4F2D]/70'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 text-[14px] font-extrabold ${
                        kuis.status === 'terkunci'
                          ? 'bg-muted border-border text-muted-foreground'
                          : 'bg-[#FE4F2D]/15 border-[#FE4F2D]/50 text-[#015551]'
                      }`}
                    >
                      <Trophy className="w-4 h-4 text-[#FE4F2D]" aria-hidden="true" />
                      <span>Kuis Akhir</span>
                    </span>
                    <span
                      className={`text-[14px] font-extrabold ${
                        kuis.status === 'terkunci'
                          ? 'text-muted-foreground'
                          : 'text-[#015551]'
                      }`}
                    >
                      {kuis.status === 'terkunci'
                        ? 'Terkunci'
                        : kuis.status === 'selesai'
                        ? `Nilai: ${kuis.nilai_resmi ?? '-'}`
                        : 'Terbuka'}
                    </span>
                  </div>

                  <h3 className="text-[22px] leading-[28px] font-extrabold text-foreground">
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
                      <Link href="/kuis" prefetch={false}>
                        <span>{kuis.status === 'selesai' ? 'Lihat Hasil Kuis' : 'Mulai Kuis'}</span>
                        <ArrowRight className="w-5 h-5" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </div>
              </TpCard>
            </div>
          </motion.div>
        )}
      </div>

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
