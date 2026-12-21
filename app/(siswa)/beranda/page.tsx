'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import ModalOrientasi from '@/components/ModalOrientasi';
import { Button } from '@/components/ui/button';
import { bacaCache, simpanCache } from '@/lib/client-cache';
import { TpCard, TpProgressBar } from '@/components/ui/tp-components';
import { WelcomeHeroBanner } from '@/components/ui/WelcomeHeroBanner';
import { BerandaSkeleton } from '@/components/ui/skeleton';

interface BerandaData {
  profil: {
    id: string;
    nama: string;
    peran: string;
    kelas: string;
    orientasi_selesai: boolean;
    validation_mode: boolean;
  };
  targetLanjutkan: {
    label: string;
    href: string;
    deskripsi: string;
    isOrientasi: boolean;
  };
  ringkasan: {
    materiSelesai: number;
    totalMateri: number;
    misiSelesai: number;
    totalMisi: number;
    kuisSelesai: boolean;
    persentaseTotal: number;
  };
  sesiTerbuka: boolean;
}

export default function BerandaPage() {
  const [data, setData] = useState<BerandaData | null>(() =>
    bacaCache<BerandaData>('/api/beranda')
  );
  const [loading, setLoading] = useState<boolean>(() => !bacaCache('/api/beranda'));
  const [modalOrientasiBuka, setModalOrientasiBuka] = useState(false);

  async function muatData() {
    const cached = bacaCache<BerandaData>('/api/beranda');
    try {
      if (!cached) setLoading(true);
      const res = await fetch('/api/beranda');
      const json = await res.json();
      if (json.ok) {
        setData(json.data);
        simpanCache('/api/beranda', json.data);
        let sudahBacaLokal = false;
        try {
          sudahBacaLokal =
            localStorage.getItem(`hasCompletedGuide:${json.data.profil.id}`) === 'true';
        } catch {
          sudahBacaLokal = false;
        }
        if (
          !json.data.profil.orientasi_selesai &&
          !json.data.profil.validation_mode &&
          !sudahBacaLokal
        ) {
          setModalOrientasiBuka(true);
        }
      }
    } catch (e) {
      console.error('Gagal memuat data beranda:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatData();
  }, []);

  if (loading) {
    return <BerandaSkeleton />;
  }

  if (!data) {
    return (
      <TpCard variant="misi" className="text-center space-y-4 my-6">
        <p className="text-[16px] font-bold text-foreground">
          Beranda belum bisa dimuat. Yuk coba lagi.
        </p>
        <Button type="button" variant="utama" onClick={() => muatData()} className="w-full">
          Coba Lagi
        </Button>
      </TpCard>
    );
  }

  const { profil, targetLanjutkan, ringkasan, sesiTerbuka } = data;

  let pesanPiki = `Halo ${profil.nama}! Yuk lanjut belajar tekanan zat padat hari ini.`;
  if (!profil.orientasi_selesai) {
    pesanPiki = `Halo ${profil.nama}! Baca dulu petunjuk penggunaan biar makin siap.`;
  } else if (ringkasan.misiSelesai < ringkasan.totalMisi) {
    pesanPiki = `Mantap, ${profil.nama}! Kamu sedang di Misi ${ringkasan.misiSelesai + 1}.`;
  } else if (!ringkasan.kuisSelesai) {
    pesanPiki = `Keren, ${profil.nama}! Semua misi selesai. Yuk coba Kuis Akhir!`;
  }

  return (
    <div className="space-y-5 pb-4">
      <WelcomeHeroBanner namaPengguna={profil.nama} />

      {!sesiTerbuka && (
        <div className="p-4 rounded-md bg-muted border-2 border-primary flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-foreground shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-[18px] font-extrabold text-foreground">
              Sesi Belajar Ditutup Guru
            </h2>
            <p className="text-[15px] leading-[22px] font-semibold text-foreground">
              Kamu tetap bisa membaca materi dan melihat peta belajarmu.
            </p>
          </div>
        </div>
      )}

      {/* Kartu Hero Misi Aktif + SATU Tombol Oranye */}
      <TpCard variant="hero" className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted text-foreground text-[14px] font-extrabold border-2 border-white">
          <span>LANGKAH BERIKUTNYA</span>
        </div>

        <div className="space-y-1">
          <h3 className="text-[24px] leading-[30px] font-extrabold text-white">
            {targetLanjutkan.label}
          </h3>
          <p className="text-[16px] leading-[24px] font-semibold text-bg/90">
            {targetLanjutkan.deskripsi}
          </p>
        </div>

        {targetLanjutkan.isOrientasi ? (
          <Button
            type="button"
            variant="utama"
            onClick={() => setModalOrientasiBuka(true)}
            className="w-full"
          >
            <span>Lanjutkan</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Button>
        ) : (
          <Button asChild variant="utama" className="w-full">
            <Link href={targetLanjutkan.href}>
              <span>Lanjutkan</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          </Button>
        )}
      </TpCard>

      {/* Ringkasan Kemajuan Belajar */}
      <TpCard variant="misi" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[22px] leading-[28px] font-bold text-foreground">
            Kemajuan Belajarmu
          </h3>
          <span className="text-[24px] font-extrabold text-foreground">
            {ringkasan.persentaseTotal}%
          </span>
        </div>

        <TpProgressBar
          nilai={ringkasan.persentaseTotal}
          keterangan={`${ringkasan.materiSelesai} materi & ${ringkasan.misiSelesai} misi selesai`}
        />

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-muted border-2 border-border">
            <div className="flex items-center gap-3 min-w-0">
              <BookOpen className="w-5 h-5 text-foreground shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[16px] font-extrabold text-foreground">Materi Dasar</div>
                <div className="text-[14px] font-bold text-muted-foreground">
                  {ringkasan.materiSelesai} dari {ringkasan.totalMateri} bagian
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-foreground shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {ringkasan.materiSelesai === ringkasan.totalMateri ? 'Selesai' : 'Aktif'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-card border-2 border-border">
            <div className="flex items-center gap-3 min-w-0">
              <Trophy className="w-5 h-5 text-foreground shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[16px] font-extrabold text-foreground">Misi PBL</div>
                <div className="text-[14px] font-bold text-muted-foreground">
                  {ringkasan.misiSelesai} dari {ringkasan.totalMisi} misi
                </div>
              </div>
            </div>
            <span className="text-[14px] font-extrabold text-foreground shrink-0">
              {ringkasan.misiSelesai === ringkasan.totalMisi ? 'Tuntas' : 'Berjalan'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-card border-2 border-border">
            <div className="flex items-center gap-3 min-w-0">
              {ringkasan.misiSelesai === ringkasan.totalMisi ? (
                <CheckCircle2 className="w-5 h-5 text-foreground shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
              )}
              <div>
                <div className="text-[16px] font-extrabold text-foreground">Kuis Akhir</div>
                <div className="text-[14px] font-bold text-muted-foreground">
                  {ringkasan.kuisSelesai ? 'Sudah dikerjakan' : 'Terbuka setelah Misi 3'}
                </div>
              </div>
            </div>
            <span className="text-[14px] font-extrabold text-muted-foreground shrink-0">
              {ringkasan.kuisSelesai ? 'Selesai' : 'Terkunci'}
            </span>
          </div>
        </div>
      </TpCard>

      {/* Kartu Akses Informatif Non-Blocking: Info Media & Glosarium */}
      <TpCard variant="misi" className="space-y-3.5 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#015551]/10 text-[#015551] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <h3 className="text-[16px] leading-[22px] font-extrabold text-foreground">
              Info Media &amp; Glosarium
            </h3>
            <p className="text-[13px] leading-[19px] text-muted-foreground">
              Tujuan belajar (CP/TP), rangkuman materi, glosarium istilah, &amp; referensi.
            </p>
          </div>
        </div>
        <Link
          href="/info-media"
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-muted hover:bg-muted/80 border border-border text-[13px] font-extrabold text-[#015551] flex items-center justify-between transition-colors"
        >
          <span>Buka Info Media &amp; Glosarium</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Link>
      </TpCard>

      <ModalOrientasi
        isOpen={modalOrientasiBuka}
        userId={profil.id}
        onClose={() => setModalOrientasiBuka(false)}
        onSelesai={() => {
          setModalOrientasiBuka(false);
          setData((prev) =>
            prev
              ? { ...prev, profil: { ...prev.profil, orientasi_selesai: true } }
              : prev
          );
        }}
      />
    </div>
  );
}
