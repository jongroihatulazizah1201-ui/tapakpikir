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
  Sparkles,
} from 'lucide-react';
import ModalOrientasi from '@/components/ModalOrientasi';
import { Button } from '@/components/ui/button';
import { TpCard, TpProgressBar } from '@/components/ui/tp-components';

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
  const [data, setData] = useState<BerandaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOrientasiBuka, setModalOrientasiBuka] = useState(false);

  async function muatData() {
    try {
      setLoading(true);
      const res = await fetch('/api/beranda');
      const json = await res.json();
      if (json.ok) {
        setData(json.data);
        if (!json.data.profil.orientasi_selesai && !json.data.profil.validation_mode) {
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
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-neutral-100 rounded-md w-full border-2 border-secondary/30" />
        <div className="h-48 bg-neutral-100 rounded-md w-full border-2 border-secondary/30" />
        <div className="h-56 bg-neutral-100 rounded-md w-full border-2 border-secondary/30" />
      </div>
    );
  }

  if (!data) {
    return (
      <TpCard variant="misi" className="text-center space-y-4 my-6">
        <p className="text-[16px] font-bold text-neutral-900">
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
      {!sesiTerbuka && (
        <div className="p-4 rounded-md bg-neutral-100 border-2 border-neutral-900 flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-neutral-900 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-[18px] font-extrabold text-neutral-900">
              Sesi Belajar Ditutup Guru
            </h2>
            <p className="text-[15px] leading-[22px] font-semibold text-neutral-900">
              Kamu tetap bisa membaca materi dan melihat peta belajarmu.
            </p>
          </div>
        </div>
      )}

      {/* Sapaan Siswa */}
      <TpCard variant="info" icon={<Sparkles className="w-5 h-5" aria-hidden="true" />}>
        <h2 className="text-[22px] leading-[28px] font-extrabold text-neutral-900">
          Halo, {profil.nama}!
        </h2>
        <p className="text-[16px] leading-[24px] font-semibold text-neutral-900 mt-0.5">
          {pesanPiki}
        </p>
      </TpCard>

      {/* Kartu Hero Misi Aktif + SATU Tombol Oranye */}
      <TpCard variant="hero" className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-200 text-neutral-900 text-[14px] font-extrabold border-2 border-white">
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
          <h3 className="text-[22px] leading-[28px] font-bold text-neutral-900">
            Kemajuan Belajarmu
          </h3>
          <span className="text-[24px] font-extrabold text-neutral-900">
            {ringkasan.persentaseTotal}%
          </span>
        </div>

        <TpProgressBar
          nilai={ringkasan.persentaseTotal}
          keterangan={`${ringkasan.materiSelesai} materi & ${ringkasan.misiSelesai} misi selesai`}
        />

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-neutral-100 border-2 border-neutral-300">
            <div className="flex items-center gap-3 min-w-0">
              <BookOpen className="w-5 h-5 text-neutral-900 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[16px] font-extrabold text-neutral-900">Materi Dasar</div>
                <div className="text-[14px] font-bold text-neutral-600">
                  {ringkasan.materiSelesai} dari {ringkasan.totalMateri} bagian
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[14px] font-extrabold text-neutral-900 shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {ringkasan.materiSelesai === ringkasan.totalMateri ? 'Selesai' : 'Aktif'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-white border-2 border-neutral-300">
            <div className="flex items-center gap-3 min-w-0">
              <Trophy className="w-5 h-5 text-neutral-900 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[16px] font-extrabold text-neutral-900">Misi PBL</div>
                <div className="text-[14px] font-bold text-neutral-600">
                  {ringkasan.misiSelesai} dari {ringkasan.totalMisi} misi
                </div>
              </div>
            </div>
            <span className="text-[14px] font-extrabold text-neutral-900 shrink-0">
              {ringkasan.misiSelesai === ringkasan.totalMisi ? 'Tuntas' : 'Berjalan'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-sm bg-white border-2 border-neutral-300">
            <div className="flex items-center gap-3 min-w-0">
              {ringkasan.misiSelesai === ringkasan.totalMisi ? (
                <CheckCircle2 className="w-5 h-5 text-neutral-900 shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5 text-neutral-400 shrink-0" aria-hidden="true" />
              )}
              <div>
                <div className="text-[16px] font-extrabold text-neutral-900">Kuis Akhir</div>
                <div className="text-[14px] font-bold text-neutral-600">
                  {ringkasan.kuisSelesai ? 'Sudah dikerjakan' : 'Terbuka setelah Misi 3'}
                </div>
              </div>
            </div>
            <span className="text-[14px] font-extrabold text-neutral-600 shrink-0">
              {ringkasan.kuisSelesai ? 'Selesai' : 'Terkunci'}
            </span>
          </div>
        </div>
      </TpCard>

      <ModalOrientasi
        isOpen={modalOrientasiBuka}
        onClose={() => setModalOrientasiBuka(false)}
        onSelesai={() => {
          setModalOrientasiBuka(false);
          muatData();
        }}
      />
    </div>
  );
}
