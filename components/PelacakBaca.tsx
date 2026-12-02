'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Clock, CheckCircle2, ArrowDownCircle, HelpCircle, Check, AlertCircle } from 'lucide-react';

interface PelacakBacaProps {
  kodeMateri: string;
  batasDetik: number;
  progresAwal: {
    waktu_aktif_detik: number;
    gulir_selesai: boolean;
    cek_benar: boolean;
    dibaca_pada: string | null;
  };
  onStatusUpdate?: (status: {
    waktuAktif: number;
    gulirSelesai: boolean;
    cekBenar: boolean;
    dibacaPada: string | null;
  }) => void;
}

export default function PelacakBaca({
  kodeMateri,
  batasDetik,
  progresAwal,
  onStatusUpdate,
}: PelacakBacaProps) {
  const [waktuAktif, setWaktuAktif] = useState(progresAwal.waktu_aktif_detik);
  const [gulirSelesai, setGulirSelesai] = useState(progresAwal.gulir_selesai);
  const [cekBenar, setCekBenar] = useState(progresAwal.cek_benar);
  const [dibacaPada, setDibacaPada] = useState(progresAwal.dibaca_pada);

  // Status interaksi pengguna (hanya catat waktu aktif jika ada interaksi dalam 30 detik terakhir)
  const lastActivityRef = useRef<number>(Date.now());
  const isTabVisibleRef = useRef<boolean>(true);

  // Perbarui saat prop berubah
  useEffect(() => {
    setCekBenar(progresAwal.cek_benar);
    setGulirSelesai(progresAwal.gulir_selesai);
    setDibacaPada(progresAwal.dibaca_pada);
  }, [progresAwal]);

  // Listener aktivitas & Page Visibility API
  useEffect(() => {
    function catatAktivitas() {
      lastActivityRef.current = Date.now();
    }

    function handleVisibilityChange() {
      isTabVisibleRef.current = document.visibilityState === 'visible';
      if (isTabVisibleRef.current) {
        lastActivityRef.current = Date.now();
      }
    }

    window.addEventListener('scroll', catatAktivitas, { passive: true });
    window.addEventListener('click', catatAktivitas);
    window.addEventListener('keydown', catatAktivitas);
    window.addEventListener('touchstart', catatAktivitas, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('scroll', catatAktivitas);
      window.removeEventListener('click', catatAktivitas);
      window.removeEventListener('keydown', catatAktivitas);
      window.removeEventListener('touchstart', catatAktivitas);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Timer Heartbeat setiap 15 detik (FR-30, Spesifikasi 7.5)
  useEffect(() => {
    if (dibacaPada) return; // Jika sudah selesai, tidak perlu heartbeat intensif

    const interval = setInterval(async () => {
      const now = Date.now();
      const idleMs = now - lastActivityRef.current;

      // Hanya kirim jika tab terlihat dan ada aktivitas dalam 30 detik terakhir
      if (isTabVisibleRef.current && idleMs <= 30000) {
        try {
          const res = await fetch(`/api/materi/${kodeMateri}/heartbeat`, {
            method: 'POST',
          });
          const json = await res.json();
          if (json.ok && json.data) {
            setWaktuAktif(json.data.waktu_aktif_detik);
            if (json.data.dibaca_pada) {
              setDibacaPada(json.data.dibaca_pada);
            }
            onStatusUpdate?.({
              waktuAktif: json.data.waktu_aktif_detik,
              gulirSelesai,
              cekBenar,
              dibacaPada: json.data.dibaca_pada || null,
            });
          }
        } catch (e) {
          console.error('Heartbeat gagal:', e);
        }
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [kodeMateri, dibacaPada, gulirSelesai, cekBenar, onStatusUpdate]);

  // IntersectionObserver untuk mendeteksi gulir sampai akhir materi
  useEffect(() => {
    if (gulirSelesai) return;

    const elemenAkhir = document.getElementById('penanda-akhir-materi');
    if (!elemenAkhir) return;

    const observer = new IntersectionObserver(
      async (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          // Hanya kirim jika waktu aktif sudah berjalan > 0
          if (waktuAktif > 0) {
            try {
              const res = await fetch(`/api/materi/${kodeMateri}/gulir`, {
                method: 'POST',
              });
              const json = await res.json();
              if (json.ok) {
                setGulirSelesai(true);
                if (json.data?.dibaca_pada) {
                  setDibacaPada(json.data.dibaca_pada);
                }
                onStatusUpdate?.({
                  waktuAktif,
                  gulirSelesai: true,
                  cekBenar,
                  dibacaPada: json.data?.dibaca_pada || null,
                });
              }
            } catch (e) {
              console.error('Verifikasi gulir gagal:', e);
            }
          }
        }
      },
      { threshold: 0.8 }
    );

    observer.observe(elemenAkhir);
    return () => observer.disconnect();
  }, [kodeMateri, waktuAktif, gulirSelesai, cekBenar, onStatusUpdate]);

  const waktuCukup = waktuAktif >= batasDetik;
  const sudahSemua = waktuCukup && gulirSelesai && cekBenar;

  return (
    <div className="bg-white rounded-2xl border border-neutral-300 shadow-xs p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-neutral-600" />
          <span>Indikator Bukti Membaca (FR-30)</span>
        </h4>
        {sudahSemua || dibacaPada ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-neutral-900 bg-neutral-100 border border-neutral-300 px-2 py-0.5 rounded-full">
            <Check className="w-3 h-3 stroke-[3]" /> Selesai Dibaca
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-neutral-900 bg-neutral-100 border border-neutral-300 px-2 py-0.5 rounded-full">
            Sedang Membaca
          </span>
        )}
      </div>

      {/* Grid 3 Syarat Membaca */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {/* Syarat 1: Waktu Baca Aktif */}
        <div
          className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-colors ${
            waktuCukup
              ? 'bg-neutral-100 border-neutral-300 text-neutral-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
          }`}
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              waktuCukup ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-600'
            }`}
          >
            {waktuCukup ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Clock className="w-3.5 h-3.5" />}
          </div>
          <div className="text-[11px] leading-tight">
            <span className="font-bold block">1. Waktu Aktif</span>
            <span className="text-neutral-600 font-medium">
              {waktuAktif}s / min {batasDetik}s
            </span>
          </div>
        </div>

        {/* Syarat 2: Gulir Selesai */}
        <div
          className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-colors ${
            gulirSelesai
              ? 'bg-neutral-100 border-neutral-300 text-neutral-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
          }`}
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              gulirSelesai ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-600'
            }`}
          >
            {gulirSelesai ? (
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            ) : (
              <ArrowDownCircle className="w-3.5 h-3.5" />
            )}
          </div>
          <div className="text-[11px] leading-tight">
            <span className="font-bold block">2. Gulir ke Akhir</span>
            <span className="text-neutral-600 font-medium">
              {gulirSelesai ? 'Sudah sampai akhir' : 'Gulir halaman ke bawah'}
            </span>
          </div>
        </div>

        {/* Syarat 3: Soal Cek Pemahaman */}
        <div
          className={`p-2.5 rounded-xl border flex items-start gap-2.5 transition-colors ${
            cekBenar
              ? 'bg-neutral-100 border-neutral-300 text-neutral-900'
              : 'bg-neutral-100 border-neutral-300 text-neutral-900'
          }`}
        >
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              cekBenar ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-600'
            }`}
          >
            {cekBenar ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <HelpCircle className="w-3.5 h-3.5" />}
          </div>
          <div className="text-[11px] leading-tight">
            <span className="font-bold block">3. Soal Cek</span>
            <span className="text-neutral-600 font-medium">
              {cekBenar ? 'Terverifikasi benar' : 'Jawab soal cek di bawah'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
