'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Sparkles,
  Lock,
  ArrowRight,
  Send,
  RotateCcw,
} from 'lucide-react';
import PelacakBaca from '@/components/PelacakBaca';
import SimulasiGayaLuas from '@/components/SimulasiGayaLuas';
import PopUpP01Terkunci from '@/components/PopUpP01Terkunci';
import PopUpP03SesiDitutup from '@/components/PopUpP03SesiDitutup';

interface OpsiSoal {
  id: string;
  teks: string;
}

interface SoalCek {
  id: string;
  pertanyaan: string;
  opsi: OpsiSoal[];
}

interface MateriData {
  bagian: {
    id: string;
    kode: string;
    urutan: number;
    judul: string;
    isi_md: string;
    visual_utama: string | null;
    jumlah_kata: number;
  };
  progres: {
    waktu_aktif_detik: number;
    gulir_selesai: boolean;
    cek_benar: boolean;
    dibaca_pada: string | null;
  };
  batas_detik: number;
  soal_cek: SoalCek | null;
}

export default function MateriBagianPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = use(params);
  const router = useRouter();

  const [data, setData] = useState<MateriData | null>(null);
  const [loading, setLoading] = useState(true);
  const [layarAktif, setLayarAktif] = useState(0);

  // State Soal Cek Pemahaman
  const [opsiTerpilih, setOpsiTerpilih] = useState<string>('');
  const [submittingCek, setSubmittingCek] = useState(false);
  const [hasilCek, setHasilCek] = useState<{
    benar: boolean;
    pesan?: string;
    catatan?: { miskonsepsi: string; penjelasan: string };
  } | null>(null);

  // State Pop-up
  const [modalTerkunci, setModalTerkunci] = useState<{
    isOpen: boolean;
    judul: string;
    pesan: string;
  }>({ isOpen: false, judul: '', pesan: '' });

  const [modalSesiDitutup, setModalSesiDitutup] = useState(false);

  // Tab simulasi aktif (khusus untuk M-03, M-04, atau materi lain)
  const [bukaSimulasi, setBukaSimulasi] = useState(false);

  async function muatMateri() {
    try {
      setLoading(true);
      const res = await fetch(`/api/materi/${kode}`);
      const json = await res.json();

      if (!json.ok) {
        if (json.error?.kode === 'SESI_DITUTUP') {
          setModalSesiDitutup(true);
        } else if (json.error?.kode === 'TERKUNCI') {
          setModalTerkunci({
            isOpen: true,
            judul: `Materi ${kode.toUpperCase()} Belum Terbuka`,
            pesan: json.error?.pesan || 'Selesaikan materi sebelumnya terlebih dahulu.',
          });
        }
        return;
      }

      setData(json.data);
      if (json.data.progres?.cek_benar) {
        setHasilCek({ benar: true, pesan: 'Soal cek pemahaman telah diverifikasi benar.' });
      }
    } catch (e) {
      console.error('Gagal memuat materi:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muatMateri();
  }, [kode]);

  // Handler kirim soal cek ke server (UI TIDAK MENILAI SENDIRI)
  async function handleKirimCek() {
    if (!opsiTerpilih || submittingCek) return;

    try {
      setSubmittingCek(true);
      const res = await fetch(`/api/materi/${kode}/cek`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opsiId: opsiTerpilih }),
      });
      const json = await res.json();

      if (json.ok && json.data) {
        setHasilCek(json.data);
        if (json.data.benar && data) {
          setData({
            ...data,
            progres: {
              ...data.progres,
              cek_benar: true,
              dibaca_pada: json.data.dibaca_pada || data.progres.dibaca_pada,
            },
          });
        }
      }
    } catch (e) {
      console.error('Gagal mengirim jawaban cek:', e);
    } finally {
      setSubmittingCek(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-md mx-auto py-4 animate-pulse">
        <div className="h-10 bg-neutral-200 rounded-xl w-1/3" />
        <div className="h-32 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-56 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-40 bg-neutral-200 rounded-2xl w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 max-w-md mx-auto space-y-4">
        <p className="text-sm font-bold text-neutral-900">Materi tidak dapat dimuat atau sedang terkunci.</p>
        <Link
          href="/peta"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-900 text-white font-bold text-xs rounded-xl min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Peta Belajar
        </Link>

        <PopUpP01Terkunci
          isOpen={modalTerkunci.isOpen}
          judul={modalTerkunci.judul}
          pesanSyarat={modalTerkunci.pesan}
          targetHref="/peta"
          targetLabel="Buka Peta Belajar"
          onClose={() => {
            setModalTerkunci({ ...modalTerkunci, isOpen: false });
            router.push('/peta');
          }}
        />

        <PopUpP03SesiDitutup
          isOpen={modalSesiDitutup}
          onClose={() => router.push('/beranda')}
        />
      </div>
    );
  }

  const { bagian, progres, batas_detik, soal_cek } = data;

  // Pemecahan teks materi ~60 kata per layar (NFR-05, Spesifikasi Bagian 10)
  // Memecah berdasarkan kalimat atau pemisah paragraf
  const kalimatSemua = bagian.isi_md.split('. ').filter(Boolean);
  const jumlahLayar = Math.max(1, Math.ceil(kalimatSemua.length / 2));
  const teksLayar = kalimatSemua
    .slice(layarAktif * 2, (layarAktif + 1) * 2)
    .join('. ') + (kalimatSemua.length > 0 ? '.' : '');

  // Tab simulasi interaktif (FR-06, S-06) selalu dapat dicoba siswa di materi
  const punyaSimulasi = true;

  return (
    <div className="max-w-md mx-auto space-y-4 pb-16">
      {/* ------------------------------------------------------------- */}
      {/* 1. TOP NAVIGASI MATERI                                         */}
      {/* ------------------------------------------------------------- */}
      <div className="flex items-center justify-between">
        <Link
          href="/peta"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-neutral-900 p-2 -ml-2 rounded-lg hover:bg-neutral-100 transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Peta Belajar</span>
        </Link>
        <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-900 border border-neutral-300">
          Bagian {bagian.urutan} dari 5
        </span>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. HEADER MATERI (S-05)                                       */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-1.5">
        <span className="text-[11px] font-bold text-neutral-600 uppercase tracking-wider">
          Materi Pokok Tekanan Zat Padat
        </span>
        <h2 className="text-lg font-extrabold text-neutral-900 leading-snug">
          {bagian.kode}: {bagian.judul}
        </h2>
        <p className="text-xs text-neutral-600 font-medium">
          Maksimal 200 kata · Layar {layarAktif + 1} dari {jumlahLayar}
        </p>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. KOMPONEN PELACAK BACA (FR-30)                              */}
      {/* ------------------------------------------------------------- */}
      <PelacakBaca
        kodeMateri={bagian.kode}
        batasDetik={batas_detik}
        progresAwal={progres}
        onStatusUpdate={(st) => {
          setData((prev) =>
            prev
              ? {
                  ...prev,
                  progres: {
                    ...prev.progres,
                    waktu_aktif_detik: st.waktuAktif,
                    gulir_selesai: st.gulirSelesai,
                    cek_benar: st.cekBenar,
                    dibaca_pada: st.dibacaPada,
                  },
                }
              : null
          );
        }}
      />

      {/* ------------------------------------------------------------- */}
      {/* 4. KONTEN TEKS PER LAYAR (~60 KATA, S-05)                     */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-300 pb-2.5">
          <span className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-neutral-600" />
            <span>Bacaan Inti (Layar {layarAktif + 1}/{jumlahLayar})</span>
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: jumlahLayar }).map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === layarAktif ? 'w-5 bg-neutral-900' : 'w-2 bg-neutral-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Teks Materi Ringkas (16px base, WCAG AA contrast) */}
        <div className="text-neutral-900 text-sm sm:text-base leading-relaxed font-normal min-h-[90px]">
          <p>{teksLayar}</p>
        </div>

        {/* Navigasi Layar Teks */}
        <div className="flex items-center justify-between pt-2 border-t border-neutral-300">
          <button
            type="button"
            onClick={() => setLayarAktif((p) => Math.max(0, p - 1))}
            disabled={layarAktif === 0}
            className="px-3 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Layar Sebelumnya</span>
          </button>

          {layarAktif < jumlahLayar - 1 ? (
            <button
              type="button"
              onClick={() => setLayarAktif((p) => Math.min(jumlahLayar - 1, p + 1))}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl flex items-center gap-1 min-h-[44px] shadow-xs"
            >
              <span>Layar Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-[11px] font-bold text-neutral-900 bg-neutral-100 px-2 py-1 rounded-md">
              Layar Akhir Tercapai
            </span>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 5. SIMULASI GAYA-LUAS-TEKANAN (S-06, FR-06)                   */}
      {/* ------------------------------------------------------------- */}
      {punyaSimulasi && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setBukaSimulasi(!bukaSimulasi)}
            className="w-full py-3 px-4 bg-neutral-100 text-white font-extrabold text-xs rounded-2xl flex items-center justify-between shadow-xs min-h-[48px] transition-all"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-neutral-400" />
              <span>{bukaSimulasi ? 'Sembunyikan Simulasi Interaktif' : 'Coba Simulasi Gaya, Luas & Tekanan (S-06)'}</span>
            </div>
            <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
              {bukaSimulasi ? 'Tutup' : 'Buka'}
            </span>
          </button>

          {bukaSimulasi && <SimulasiGayaLuas />}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. SOAL CEK PEMAHAMAN (S-07, FR-30 c)                         */}
      {/* ------------------------------------------------------------- */}
      {soal_cek && (
        <div className="bg-white rounded-2xl border border-neutral-300 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-300 pb-2.5">
            <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-neutral-600" />
              <span>Soal Cek Pemahaman (Syarat 3)</span>
            </span>
            {progres.cek_benar && (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm font-bold text-neutral-900 leading-snug">
            {soal_cek.pertanyaan}
          </p>

          {/* Pilihan Jawaban */}
          <div className="space-y-2">
            {soal_cek.opsi.map((op: OpsiSoal) => {
              const dipilih = opsiTerpilih === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  disabled={submittingCek || progres.cek_benar}
                  onClick={() => setOpsiTerpilih(op.id)}
                  className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all min-h-[48px] flex items-start gap-2.5 ${
                    dipilih
                      ? 'bg-neutral-100 border-neutral-300 text-neutral-900 font-bold shadow-xs'
                      : 'bg-neutral-100 border-neutral-300 text-neutral-900 hover:bg-neutral-100 font-medium'
                  } ${progres.cek_benar ? 'opacity-90 cursor-default' : ''}`}
                >
                  <span
                    className={`w-5 h-5 rounded-full border text-[11px] flex items-center justify-center font-bold flex-shrink-0 mt-0.5 ${
                      dipilih
                        ? 'bg-neutral-900 text-white border-neutral-300'
                        : 'border-neutral-300 text-neutral-600 bg-white'
                    }`}
                  >
                    {op.id.toUpperCase()}
                  </span>
                  <span className="leading-relaxed">{op.teks}</span>
                </button>
              );
            })}
          </div>

          {/* Umpan Balik & Catatan Belajar jika Salah (BR-09, FR-19) */}
          {hasilCek && !hasilCek.benar && hasilCek.catatan && (
            <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-300 text-xs space-y-1 animate-in fade-in">
              <div className="flex items-center gap-1.5 text-neutral-900 font-bold">
                <AlertTriangle className="w-4 h-4 text-neutral-600 flex-shrink-0" />
                <span>Catatan Belajar ({hasilCek.catatan.miskonsepsi})</span>
              </div>
              <p className="text-neutral-900 leading-relaxed font-normal pl-5">
                {hasilCek.catatan.penjelasan}
              </p>
              <p className="text-[11px] text-neutral-600 font-medium pl-5 pt-1">
                Silakan baca kembali materi di atas dan pilih jawaban yang lebih tepat.
              </p>
            </div>
          )}

          {/* Konfirmasi Jawaban Benar */}
          {hasilCek && hasilCek.benar && (
            <div className="p-3.5 rounded-xl bg-neutral-100 border border-neutral-300 text-xs flex items-center gap-2 text-neutral-900 font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-neutral-600 flex-shrink-0" />
              <span>{hasilCek.pesan || 'Jawaban tepat! Pemahamanmu sudah terverifikasi.'}</span>
            </div>
          )}

          {/* Tombol Periksa Soal Cek */}
          {!progres.cek_benar && (
            <button
              type="button"
              disabled={!opsiTerpilih || submittingCek}
              onClick={handleKirimCek}
              className="w-full py-2.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              <span>{submittingCek ? 'Memeriksa Jawaban...' : 'Periksa Jawaban Cek'}</span>
            </button>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. PENANDA AKHIR MATERI (INTERSECTION OBSERVER)                */}
      {/* ------------------------------------------------------------- */}
      <div id="penanda-akhir-materi" className="pt-4 text-center">
        <div className="p-4 bg-neutral-100 rounded-2xl border border-neutral-300 space-y-2">
          <p className="text-xs font-bold text-neutral-900">
            {progres.dibaca_pada
              ? 'âœ… Bagian Materi Ini Sudah Lengkap Dibaca'
              : 'Gulir sampai di sini untuk memverifikasi syarat membaca'}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
            <Link
              href="/peta"
              className="w-full sm:w-auto px-4 py-2.5 bg-white border border-neutral-300 text-neutral-900 font-bold text-xs rounded-xl hover:bg-neutral-100 min-h-[44px] flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Peta Belajar</span>
            </Link>
            {bagian.urutan < 5 && (
              <Link
                href={`/materi/M-0${bagian.urutan + 1}`}
                className="w-full sm:w-auto px-4 py-2.5 bg-neutral-900 hover:bg-neutral-900 text-white font-bold text-xs rounded-xl min-h-[44px] flex items-center justify-center gap-1.5 shadow-xs"
              >
                <span>Lanjut ke M-0{bagian.urutan + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
