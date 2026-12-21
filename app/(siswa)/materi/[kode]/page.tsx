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
import { MateriSkeleton } from '@/components/ui/skeleton';
import SimulasiGayaLuas from '@/components/SimulasiGayaLuas';
import IlustrasiMateri from '@/components/materi/IlustrasiMateri';
import KontenMateriMarkdown from '@/components/materi/KontenMateriMarkdown';
import PopUpP01Terkunci from '@/components/PopUpP01Terkunci';
import {
  playCorrectSound,
  playWrongSound,
  siapkanAudio,
} from '@/lib/sound-feedback';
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

const MISI_SIMULASI_BY_KODE: Record<string, string> = {
  'M-01':
    'Buka Lab Virtual, lalu bandingkan preset Ujung Paku dan Kepala Paku pada gaya tekan yang sama. Amati mana yang amblas lebih dalam!',
  'M-02':
    'Buka Lab Virtual, pilih tab 2. Luas Sama, Gaya Beda, lalu ubah besar Gaya Tekan dari 100 N ke 1.200 N. Perhatikan perubahan nilai tekanan dan kedalaman amblasnya!',
  'M-03':
    'Buka Lab Virtual, bandingkan preset Kaki Ayam dan Kaki Bebek dengan gaya tekan yang sama. Mana yang menghasilkan tekanan paling kecil di lumpur?',
  'M-04':
    'Uji hitunganmu di Lab Virtual! Pilih Gaya Tekan 600 N dan Luas Bidang Sentuh 250 cm², lalu cocokkan hasil langkah matematisnya dengan rumus P = F / A.',
  'M-05':
    'Bandingkan preset Ujung Paku dengan Balok Uji di Lab Virtual. Perhatikan bagaimana luas bidang sentuh yang lebih sempit membuat tekanan dan kedalaman amblas melonjak drastis!',
};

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
    setLayarAktif(0);
    muatMateri();
  }, [kode]);

  // Handler kirim soal cek ke server (UI TIDAK MENILAI SENDIRI)
  async function handleKirimCek() {
    if (!opsiTerpilih || submittingCek) return;
    siapkanAudio();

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
        if (json.data.benar) {
          void playCorrectSound();
        } else {
          void playWrongSound();
        }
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
    return <MateriSkeleton />;
  }

  if (!data) {
    return (
      <div className="text-center py-12 max-w-md mx-auto space-y-4">
        <p className="text-sm font-bold text-foreground">Materi tidak dapat dimuat atau sedang terkunci.</p>
        <Link
          href="/peta"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground font-bold text-xs rounded-md min-h-[44px]"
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

  // Pemecahan teks materi per layar berdasarkan pemisah '---' (~60 kata/layar, NFR-05)
  const daftarLayar = bagian.isi_md
    .split(/\r?\n\s*---\s*\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const jumlahLayar = Math.max(1, daftarLayar.length);
  const indeksLayarAman = Math.min(layarAktif, jumlahLayar - 1);
  const teksLayar = daftarLayar[indeksLayarAman] ?? '';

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
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground p-2 -ml-2 rounded-lg hover:bg-muted transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Peta Belajar</span>
        </Link>
        <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-muted text-foreground border border-border">
          Bagian {bagian.urutan} dari 5
        </span>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. HEADER MATERI (S-05)                                       */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-1.5">
        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
          Materi Pokok Tekanan Zat Padat
        </span>
        <h2 className="text-lg font-extrabold text-foreground leading-snug">
          {bagian.kode}: {bagian.judul}
        </h2>
        <p className="text-xs text-muted-foreground font-medium">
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
      <div className="bg-card rounded-lg border border-border p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-muted-foreground" />
            <span>Bacaan Inti (Layar {layarAktif + 1}/{jumlahLayar})</span>
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: jumlahLayar }).map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === layarAktif ? 'w-5 bg-primary' : 'w-2 bg-muted'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Ilustrasi Diagram Kontekstual per Materi & Layar */}
        <IlustrasiMateri kode={bagian.kode} layar={indeksLayarAman + 1} />

        {/* Teks Materi Terstruktur (15px, leading 1.7, WCAG AA contrast) */}
        <div className="min-h-[90px]">
          <KontenMateriMarkdown isi={teksLayar} />
        </div>

        {/* Navigasi Layar Teks */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <button
            type="button"
            onClick={() => setLayarAktif((p) => Math.max(0, p - 1))}
            disabled={layarAktif === 0}
            className="px-3 py-2 text-xs font-bold text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Layar Sebelumnya</span>
          </button>

          {layarAktif < jumlahLayar - 1 ? (
            <button
              type="button"
              onClick={() => setLayarAktif((p) => Math.min(jumlahLayar - 1, p + 1))}
              className="px-4 py-2 bg-primary hover:bg-primary text-primary-foreground text-xs font-bold rounded-md flex items-center gap-1 min-h-[44px] shadow-xs"
            >
              <span>Layar Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-[11px] font-bold text-foreground bg-muted px-2 py-1 rounded-md">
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
            className="w-full py-3 px-4 bg-muted text-foreground border border-border font-extrabold text-xs rounded-lg flex items-center justify-between shadow-xs min-h-[48px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{bukaSimulasi ? 'Sembunyikan Simulasi Interaktif' : 'Coba Simulasi Gaya, Luas & Tekanan'}</span>
            </div>
            <span className="text-[11px] font-bold bg-card/20 px-2 py-0.5 rounded-full">
              {bukaSimulasi ? 'Tutup' : 'Buka'}
            </span>
          </button>

          {bukaSimulasi && (
            <SimulasiGayaLuas
              petunjukEksplorasi={MISI_SIMULASI_BY_KODE[bagian.kode]}
            />
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. SOAL CEK PEMAHAMAN (S-07, FR-30 c)                         */}
      {/* ------------------------------------------------------------- */}
      {soal_cek && (
        <div className="bg-card rounded-lg border border-border p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-muted-foreground" />
              <span>Soal Cek Pemahaman (Syarat 3)</span>
            </span>
            {progres.cek_benar && (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-foreground bg-muted px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm font-bold text-foreground leading-snug">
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
                  className={`w-full text-left p-3.5 rounded-md border text-xs sm:text-sm transition-all min-h-[48px] flex items-start gap-2.5 ${
                    dipilih
                      ? 'bg-muted border-border text-foreground font-bold shadow-xs'
                      : 'bg-muted border-border text-foreground hover:bg-muted font-medium'
                  } ${progres.cek_benar ? 'opacity-90 cursor-default' : ''}`}
                >
                  <span
                    className={`w-5 h-5 rounded-full border text-[11px] flex items-center justify-center font-bold flex-shrink-0 mt-0.5 ${
                      dipilih
                        ? 'bg-primary text-primary-foreground border-border'
                        : 'border-border text-muted-foreground bg-card'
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
            <div className="p-3.5 rounded-md bg-muted border border-border text-xs space-y-1 animate-in fade-in">
              <div className="flex items-center gap-1.5 text-foreground font-bold">
                <AlertTriangle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span>Catatan Belajar ({hasilCek.catatan.miskonsepsi})</span>
              </div>
              <p className="text-foreground leading-relaxed font-normal pl-5">
                {hasilCek.catatan.penjelasan}
              </p>
              <p className="text-[11px] text-muted-foreground font-medium pl-5 pt-1">
                Silakan baca kembali materi di atas dan pilih jawaban yang lebih tepat.
              </p>
            </div>
          )}

          {/* Konfirmasi Jawaban Benar */}
          {hasilCek && hasilCek.benar && (
            <div className="p-3.5 rounded-md bg-muted border border-border text-xs flex items-center gap-2 text-foreground font-semibold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span>{hasilCek.pesan || 'Jawaban tepat! Pemahamanmu sudah terverifikasi.'}</span>
            </div>
          )}

          {/* Tombol Periksa Soal Cek */}
          {!progres.cek_benar && (
            <button
              type="button"
              disabled={!opsiTerpilih || submittingCek}
              onClick={handleKirimCek}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs rounded-md flex items-center justify-center gap-2 min-h-[44px] shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
        <div className="p-4 bg-muted rounded-lg border border-border space-y-2">
          <p className="text-xs font-bold text-foreground flex items-center justify-center gap-1.5">
            {progres.dibaca_pada ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>Bagian Materi Ini Sudah Lengkap Dibaca</span>
              </>
            ) : (
              <span>Gulir sampai di sini untuk memverifikasi syarat membaca</span>
            )}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
            <Link
              href="/peta"
              className="w-full sm:w-auto px-4 py-2.5 bg-card border border-border text-foreground font-bold text-xs rounded-md hover:bg-muted min-h-[44px] flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Peta Belajar</span>
            </Link>
            {bagian.urutan < 5 && (
              <Link
                href={`/materi/M-0${bagian.urutan + 1}`}
                className="w-full sm:w-auto px-4 py-2.5 bg-primary hover:bg-primary text-primary-foreground font-bold text-xs rounded-md min-h-[44px] flex items-center justify-center gap-1.5 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
