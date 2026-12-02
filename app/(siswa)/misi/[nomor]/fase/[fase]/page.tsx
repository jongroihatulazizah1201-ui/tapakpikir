'use client';

import React, { useEffect, useState, use, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ChevronRight,
  HelpCircle,
  Send,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Lightbulb,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Check,
} from 'lucide-react';
import { StatusNode } from '@/lib/engine/penguncian';
import { StatusAktivitas } from '@/lib/engine/petunjuk';
import { RendererAktivitas } from '@/components/misi/RendererAktivitas';
import { PanelPetunjuk, PetunjukTerbukaItem } from '@/components/misi/PanelPetunjuk';
import { KartuUmpanBalik, CatatanBelajarData } from '@/components/misi/KartuUmpanBalik';
import { PembahasanDibantu } from '@/components/misi/PembahasanDibantu';
import { HalamanTerkunci } from '@/components/misi/HalamanTerkunci';
import PopUpP03SesiDitutup from '@/components/PopUpP03SesiDitutup';
import {
  kirimJawabanDenganKetahanan,
  StatusKirimUlang,
  GalatKirimJawaban,
} from '@/lib/client/antrean-kirim';

interface AktivitasDetail {
  id: string;
  urutan: number;
  jenis: string;
  komponen_ct: string;
  konten: any;
}

interface FaseAktivitasRingkas {
  id: string;
  urutan: number;
  jenis: string;
  status: StatusNode;
}

interface FaseData {
  id: string;
  nomor: number;
  jenis: string;
  ct_utama: string[];
  status: StatusNode;
  aktivitas: FaseAktivitasRingkas[];
}

interface MisiInfo {
  id: string;
  nomor: number;
  judul: string;
  konteks_masalah: string;
  auto_t1_setelah_salah: number;
}

const NAMA_FASE_MAP: Record<number, { judul: string; labelCt: string }> = {
  1: { judul: 'Orientasi Masalah', labelCt: 'Dekomposisi' },
  2: { judul: 'Pengorganisasian Informasi', labelCt: 'Abstraksi & Dekomposisi' },
  3: { judul: 'Penyelidikan Lapangan', labelCt: 'Pengenalan Pola & Abstraksi' },
  4: { judul: 'Pengembangan Solusi', labelCt: 'Desain Algoritma' },
  5: { judul: 'Evaluasi & Debugging', labelCt: 'Debugging' },
};

export default function AktivitasFasePage({
  params,
}: {
  params: Promise<{ nomor: string; fase: string }>;
}) {
  const resolvedParams = use(params);
  const nomorMisi = parseInt(resolvedParams.nomor, 10);
  const nomorFase = parseInt(resolvedParams.fase, 10);
  const router = useRouter();
  const searchParams = useSearchParams();
  const aktIdQuery = searchParams.get('akt');

  // State Memuat Data
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadingPetunjuk, setLoadingPetunjuk] = useState(false);
  const [errorTerkunci, setErrorTerkunci] = useState<{
    pesan: string;
    rincian?: any;
  } | null>(null);
  const [sesiDitutup, setSesiDitutup] = useState(false);

  // State Data Misi & Fase
  const [misi, setMisi] = useState<MisiInfo | null>(null);
  const [fase, setFase] = useState<FaseData | null>(null);
  const [faseList, setFaseList] = useState<FaseData[]>([]);
  const [aktivitas, setAktivitas] = useState<AktivitasDetail | null>(null);

  // State Progres Aktivitas
  const [statusAktivitas, setStatusAktivitas] = useState<StatusAktivitas>('berlangsung');
  const [jumlahSalah, setJumlahSalah] = useState(0);
  const [tingkatTertinggi, setTingkatTertinggi] = useState(0);
  const [dapatDiminta, setDapatDiminta] = useState<number[]>([]);
  const [petunjukTerbuka, setPetunjukTerbuka] = useState<PetunjukTerbukaItem[]>([]);
  const [pembahasan, setPembahasan] = useState<string | null>(null);

  // State Jawaban Siswa
  const [jawaban, setJawaban] = useState<any>(null);
  const [detailItem, setDetailItem] = useState<Record<string, boolean> | null>(null);
  const [umpanBalik, setUmpanBalik] = useState<{
    benar: boolean;
    pesan?: string;
    catatanBelajar?: CatatanBelajarData | null;
  } | null>(null);

  // Bottom Sheet Petunjuk (S-15)
  const [panelPetunjukBuka, setPanelPetunjukBuka] = useState(false);

  // Ketahanan Pengiriman (NFR-08)
  const [statusKirimUlang, setStatusKirimUlang] = useState<StatusKirimUlang | null>(null);
  const [galatKirim, setGalatKirim] = useState<string | null>(null);

  // Pencatatan waktu pengerjaan (durasi_detik)
  const waktuMulaiRef = useRef<number>(Date.now());

  // Muat data Misi dan Fase
  async function muatFaseDanAktivitas(targetAktId?: string | null) {
    try {
      setLoading(true);
      setErrorTerkunci(null);
      setSesiDitutup(false);
      setGalatKirim(null);

      // 1. Ambil data misi & fase
      const resMisi = await fetch(`/api/misi/${nomorMisi}`);
      const jsonMisi = await resMisi.json();

      if (resMisi.status === 423) {
        setSesiDitutup(true);
        return;
      }

      if (resMisi.status === 403) {
        setErrorTerkunci({
          pesan: jsonMisi?.error?.pesan || `Misi ${nomorMisi} belum terbuka.`,
          rincian: jsonMisi?.error?.rincian || null,
        });
        return;
      }

      if (!jsonMisi.ok || !jsonMisi.data) {
        setErrorTerkunci({
          pesan: jsonMisi?.error?.pesan || 'Gagal memuat misi.',
        });
        return;
      }

      const misiData = jsonMisi.data.misi;
      const daftarFase: FaseData[] = jsonMisi.data.fase;
      setMisi(misiData);
      setFaseList(daftarFase);

      const targetFase = daftarFase.find((f) => f.nomor === nomorFase);
      if (!targetFase) {
        setErrorTerkunci({
          pesan: `Fase ${nomorFase} tidak ditemukan dalam Misi ${nomorMisi}.`,
        });
        return;
      }

      if (targetFase.status === 'terkunci') {
        const faseSebelum = daftarFase.find((f) => f.nomor === nomorFase - 1);
        setErrorTerkunci({
          pesan: `Fase ${nomorFase} (${NAMA_FASE_MAP[nomorFase]?.judul || targetFase.jenis}) masih terkunci.`,
          rincian: {
            fase_sebelum: nomorFase - 1,
            syarat: `Selesaikan seluruh aktivitas pada Fase ${nomorFase - 1}${
              faseSebelum ? ` (${NAMA_FASE_MAP[faseSebelum.nomor]?.judul})` : ''
            } terlebih dahulu.`,
          },
        });
        return;
      }

      setFase(targetFase);

      // 2. Tentukan aktivitas yang akan dimuat
      let chosenAktId = targetAktId;
      if (!chosenAktId) {
        // Cari aktivitas pertama yang terbuka atau belum tuntas
        const aktTerbuka =
          targetFase.aktivitas.find((a) => a.status === 'terbuka') ||
          targetFase.aktivitas.find((a) => a.status !== 'selesai' && a.status !== 'dibantu') ||
          targetFase.aktivitas[0];

        chosenAktId = aktTerbuka?.id;
      }

      if (!chosenAktId) {
        setErrorTerkunci({
          pesan: 'Tidak ada aktivitas pada fase ini.',
        });
        return;
      }

      // 3. Ambil detail aktivitas
      await muatDetailAktivitas(chosenAktId);
    } catch (err: any) {
      setErrorTerkunci({
        pesan: err?.message || 'Terjadi kesalahan jaringan.',
      });
    } finally {
      setLoading(false);
    }
  }

  async function muatDetailAktivitas(aktId: string) {
    try {
      const resAkt = await fetch(`/api/aktivitas/${aktId}`);
      const jsonAkt = await resAkt.json();

      if (resAkt.status === 423) {
        setSesiDitutup(true);
        return;
      }

      if (resAkt.status === 403) {
        setErrorTerkunci({
          pesan: jsonAkt?.error?.pesan || 'Aktivitas ini belum terbuka.',
          rincian: jsonAkt?.error?.rincian || null,
        });
        return;
      }

      if (!jsonAkt.ok || !jsonAkt.data) {
        setErrorTerkunci({
          pesan: jsonAkt?.error?.pesan || 'Gagal memuat aktivitas.',
        });
        return;
      }

      const {
        aktivitas: akt,
        progres: prog,
        dapat_diminta: dd,
        petunjuk_terbuka: pt,
        pembahasan: pemb,
      } = jsonAkt.data;

      setAktivitas(akt);
      setStatusAktivitas(prog.status);
      setJumlahSalah(prog.jumlah_salah);
      setTingkatTertinggi(prog.tingkat_tertinggi);
      setDapatDiminta(dd || []);
      setPetunjukTerbuka(pt || []);
      setPembahasan(pemb || null);

      // Reset form jawaban saat berganti aktivitas
      setJawaban(null);
      setDetailItem(null);
      setUmpanBalik(null);
      waktuMulaiRef.current = Date.now();
    } catch (err: any) {
      setErrorTerkunci({
        pesan: err?.message || 'Terjadi kesalahan saat memuat aktivitas.',
      });
    }
  }

  useEffect(() => {
    muatFaseDanAktivitas(aktIdQuery);
  }, [nomorMisi, nomorFase, aktIdQuery]);

  // Periksa apakah jawaban sudah terisi sesuai jenis aktivitas
  function isJawabanTerisi(): boolean {
    if (!jawaban || !aktivitas) return false;
    switch (aktivitas.jenis) {
      case 'pilih_tunggal':
        return Boolean(jawaban.pilihan && typeof jawaban.pilihan === 'string');
      case 'pilih_ganda':
      case 'simulasi_pilih':
        return Array.isArray(jawaban.pilihan) && jawaban.pilihan.length > 0;
      case 'susun_urutan':
        return Array.isArray(jawaban.urutan) && jawaban.urutan.length > 0;
      case 'sortir_kolom':
        if (!jawaban.peta || typeof jawaban.peta !== 'object') return false;
        const butirCount = aktivitas.konten?.butir?.length || 0;
        return Object.keys(jawaban.peta).length === butirCount;
      case 'isian_angka':
        return Boolean(jawaban.nilai && String(jawaban.nilai).trim().length > 0);
      case 'tandai_langkah':
        return (
          Array.isArray(jawaban.keliru) &&
          jawaban.keliru.length > 0 &&
          jawaban.hitung_ulang?.nilai !== undefined &&
          String(jawaban.hitung_ulang?.nilai).trim().length > 0
        );
      default:
        return false;
    }
  }

  // Kirim Jawaban (dengan ketahanan koneksi NFR-08)
  async function handlePeriksaJawaban() {
    if (!aktivitas || submitting) return;
    if (!isJawabanTerisi()) return;

    try {
      setSubmitting(true);
      setGalatKirim(null);

      const durasiDetik = Math.max(
        1,
        Math.round((Date.now() - waktuMulaiRef.current) / 1000)
      );

      const res = await kirimJawabanDenganKetahanan(
        aktivitas.id,
        jawaban,
        durasiDetik,
        setStatusKirimUlang
      );

      if (res.ok && res.data) {
        const d = res.data;
        const isBenar = Boolean(d.benar);

        // Update status lokal
        setStatusAktivitas(d.status);
        setJumlahSalah(d.jumlah_salah);
        setTingkatTertinggi(d.tingkat_tertinggi);
        setDapatDiminta(d.dapat_diminta || []);
        if (d.pembahasan) setPembahasan(d.pembahasan);

        setDetailItem(d.detail_item || null);
        setUmpanBalik({
          benar: isBenar,
          pesan: d.umpan_balik,
          catatanBelajar: d.catatan_belajar || null,
        });

        // Trigger Auto-T1 jika server mengirim petunjuk_otomatis (Misi 1 & 2)
        if (d.petunjuk_otomatis) {
          // Muat ulang daftar petunjuk agar T1 langsung terlihat di panel
          await perbaruiDaftarPetunjuk();
          setPanelPetunjukBuka(true);
        }

        // Jika berhasil, perbarui status fase di navigasi
        if (d.status === 'selesai' || d.status === 'dibantu') {
          setFase((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              aktivitas: prev.aktivitas.map((a) =>
                a.id === aktivitas.id ? { ...a, status: d.status } : a
              ),
            };
          });
        }
      }
    } catch (err: any) {
      if (err instanceof GalatKirimJawaban) {
        setGalatKirim(err.message);
      } else {
        setGalatKirim(err?.message || 'Gagal mengirim jawaban.');
      }
    } finally {
      setSubmitting(false);
      setStatusKirimUlang(null);
    }
  }

  async function perbaruiDaftarPetunjuk() {
    if (!aktivitas) return;
    try {
      const res = await fetch(`/api/aktivitas/${aktivitas.id}`);
      const json = await res.json();
      if (json.ok && json.data) {
        setPetunjukTerbuka(json.data.petunjuk_terbuka || []);
        setTingkatTertinggi(json.data.progres?.tingkat_tertinggi || 0);
        setDapatDiminta(json.data.dapat_diminta || []);
        if (json.data.pembahasan) setPembahasan(json.data.pembahasan);
      }
    } catch {
      // Abaikan
    }
  }

  // Minta Petunjuk Baru dari Panel (S-15)
  async function handleMintaPetunjuk(tingkat: number) {
    if (!aktivitas || loadingPetunjuk) return;

    try {
      setLoadingPetunjuk(true);
      const res = await fetch(`/api/aktivitas/${aktivitas.id}/petunjuk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tingkat }),
      });

      const json = await res.json();

      if (json.ok && json.data) {
        const d = json.data;
        setStatusAktivitas(d.status);
        setTingkatTertinggi(d.tingkat_tertinggi);
        setPetunjukTerbuka(d.petunjuk_terbuka || []);
        setDapatDiminta(d.dapat_diminta || []);

        if (d.pembahasan) {
          setPembahasan(d.pembahasan);
        }

        // Jika status beralih ke dibantu, tutup panel petunjuk agar pembahasan S-17 terlihat
        if (d.status === 'dibantu') {
          setPanelPetunjukBuka(false);
        }
      } else {
        alert(json?.error?.pesan || 'Gagal meminta petunjuk.');
      }
    } catch (err: any) {
      alert(err?.message || 'Terjadi kesalahan jaringan.');
    } finally {
      setLoadingPetunjuk(false);
    }
  }

  // Navigasi ke aktivitas berikutnya atau fase berikutnya
  function handleLanjut() {
    if (!fase || !aktivitas) return;

    const currentIndex = fase.aktivitas.findIndex((a) => a.id === aktivitas.id);
    const nextAkt = fase.aktivitas[currentIndex + 1];

    if (nextAkt) {
      // Masih ada aktivitas di fase ini
      router.push(`/misi/${nomorMisi}/fase/${nomorFase}?akt=${nextAkt.id}`);
    } else {
      // Seluruh aktivitas fase ini telah selesai
      if (nomorFase < 5) {
        router.push(`/misi/${nomorMisi}/fase/${nomorFase + 1}`);
      } else {
        // Fase 5 tuntas -> Lanjut ke Refleksi Misi (S-18)
        router.push(`/misi/${nomorMisi}/refleksi`);
      }
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 py-6 max-w-lg mx-auto">
        <div className="h-6 w-36 bg-slate-200 rounded animate-pulse" />
        <div className="h-8 w-2/3 bg-slate-200 rounded animate-pulse" />
        <div className="h-64 bg-slate-100 rounded-3xl animate-pulse" />
        <div className="h-14 bg-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (errorTerkunci) {
    return (
      <HalamanTerkunci
        judul={`Fase ${nomorFase} Belum Terbuka`}
        pesan={errorTerkunci.pesan}
        rincian={errorTerkunci.rincian}
        targetHref={`/misi/${nomorMisi}`}
        targetLabel="Kembali ke Pengantar Misi"
      />
    );
  }

  if (!aktivitas || !fase || !misi) return null;

  const infoFase = NAMA_FASE_MAP[nomorFase] || {
    judul: fase.jenis,
    labelCt: fase.ct_utama?.join(', ') || 'CT',
  };

  const isSudahTuntas = statusAktivitas === 'selesai' || statusAktivitas === 'dibantu';
  const currentIndex = fase.aktivitas.findIndex((a) => a.id === aktivitas.id);
  const isAktivitasTerakhirDiFase = currentIndex === fase.aktivitas.length - 1;

  return (
    <div className="space-y-4 pb-12 max-w-lg mx-auto">
      {/* 1. Header & Navigasi Misi */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/misi/${nomorMisi}`}
          className="inline-flex items-center gap-2 text-[14px] font-extrabold text-secondary hover:bg-accent-soft min-h-[48px] px-3 rounded-pill border-2 border-secondary bg-surface shadow-btn-tertiary tp-pressable tp-focus-ring"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Misi {nomorMisi}</span>
        </Link>

        {/* Indikator Status Aktivitas */}
        <div className="flex items-center gap-1.5">
          {statusAktivitas === 'selesai' && (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-secondary bg-accent-soft border-2 border-secondary px-3 py-1 rounded-pill">
              <CheckCircle2 className="w-4 h-4 text-secondary" aria-hidden="true" />
              Selesai
            </span>
          )}
          {statusAktivitas === 'dibantu' && (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-ink bg-primary-soft border-2 border-primary px-3 py-1 rounded-pill">
              <HelpCircle className="w-4 h-4 text-primary" aria-hidden="true" />
              Dibantu
            </span>
          )}
          {statusAktivitas === 'berlangsung' && (
            <span className="text-[14px] font-extrabold text-secondary bg-accent-soft px-3 py-1 rounded-pill border-2 border-secondary">
              Percobaan {jumlahSalah + 1}
            </span>
          )}
        </div>
      </div>

      {/* 2. Judul Fase & Badge CT */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[14px] font-extrabold text-ink-muted uppercase tracking-wider">
            Fase {nomorFase} dari 5
          </span>
          <span className="text-[14px] font-extrabold px-3 py-0.5 rounded-pill bg-accent-soft text-secondary border-2 border-secondary">
            CT: {infoFase.labelCt}
          </span>
        </div>
        <h1 className="font-display text-[24px] leading-[30px] font-extrabold text-secondary">
          {infoFase.judul}
        </h1>
      </div>

      {/* 3. Stepper Multi-Aktivitas jika fase memiliki > 1 aktivitas (mis. Fase 4) */}
      {fase.aktivitas.length > 1 && (
        <div className="flex items-center gap-2">
          {fase.aktivitas.map((aktItem, idx) => {
            const isAktif = aktItem.id === aktivitas.id;
            const isDone = aktItem.status === 'selesai' || aktItem.status === 'dibantu';

            return (
              <button
                key={aktItem.id}
                type="button"
                onClick={() => {
                  router.push(`/misi/${nomorMisi}/fase/${nomorFase}?akt=${aktItem.id}`);
                }}
                className={`flex-1 py-2 px-3 rounded-pill text-[15px] font-extrabold flex items-center justify-center gap-1.5 min-h-[48px] border-2 border-secondary tp-pressable tp-focus-ring ${
                  isAktif
                    ? 'bg-secondary text-bg'
                    : 'bg-surface text-secondary hover:bg-accent-soft'
                }`}
              >
                <span>Aktivitas {idx + 1}</span>
                {isDone && <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      {/* 4. Banner Retry Ketahanan Jaringan (NFR-08) */}
      {statusKirimUlang?.sedangKirimUlang && (
        <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-center gap-2 text-amber-900 text-xs font-medium animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin text-amber-600 flex-shrink-0" />
          <span>{statusKirimUlang.pesan}</span>
        </div>
      )}

      {/* Banner Galat Jaringan */}
      {galatKirim && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-rose-800 text-xs font-medium">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>{galatKirim}</p>
            <button
              type="button"
              onClick={handlePeriksaJawaban}
              className="text-xs font-bold text-rose-900 underline hover:no-underline"
            >
              Coba Kirim Ulang Sekarang
            </button>
          </div>
        </div>
      )}

      {/* 5. Komponen Renderer Aktivitas Dinamis */}
      <div className="bg-surface p-5 rounded-md border-2 border-secondary shadow-card space-y-4">
        <RendererAktivitas
          jenis={aktivitas.jenis}
          konten={aktivitas.konten}
          jawaban={jawaban}
          onChange={(val) => {
            setJawaban(val);
            if (detailItem) setDetailItem(null);
          }}
          disabled={submitting || isSudahTuntas}
          detailItem={detailItem}
        />
      </div>

      {/* 6. Umpan Balik & Catatan Belajar */}
      {umpanBalik && (
        <KartuUmpanBalik
          benar={umpanBalik.benar}
          umpanBalik={umpanBalik.pesan}
          catatanBelajar={umpanBalik.catatanBelajar}
        />
      )}

      {/* 7. Pembahasan "Dibantu" */}
      {statusAktivitas === 'dibantu' && pembahasan && (
        <PembahasanDibantu
          pembahasan={pembahasan}
          onLanjutkan={handleLanjut}
          labelTombol={
            isAktivitasTerakhirDiFase
              ? nomorFase < 5
                ? `Lanjut ke Fase ${nomorFase + 1}`
                : 'Lanjut ke Refleksi Misi'
              : 'Lanjut ke Aktivitas Berikutnya'
          }
        />
      )}

      {/* 8. Action Controls Bar (Target sentuh min 48 px, 1 tombol oranye utama) */}
      <div className="pt-2 space-y-3">
        {isSudahTuntas ? (
          <button
            type="button"
            onClick={handleLanjut}
            className="w-full min-h-[56px] px-6 py-3 bg-primary text-surface border-2 border-secondary shadow-btn-primary tp-pressable tp-focus-ring rounded-pill font-extrabold text-[19px] leading-[24px] flex items-center justify-center gap-2"
          >
            <span>
              {isAktivitasTerakhirDiFase
                ? nomorFase < 5
                  ? `Lanjut ke Fase ${nomorFase + 1}`
                  : 'Lanjut ke Refleksi Misi'
                : 'Lanjut ke Aktivitas Berikutnya'}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => setPanelPetunjukBuka(true)}
              className="min-h-[56px] px-5 py-3 bg-surface text-secondary border-2 border-secondary shadow-btn-tertiary tp-pressable tp-focus-ring rounded-pill font-extrabold text-[18px] leading-[24px] flex items-center justify-center gap-2 relative"
            >
              <Lightbulb className="w-5 h-5 text-secondary" aria-hidden="true" />
              <span>
                {tingkatTertinggi > 0 ? `Petunjuk ${tingkatTertinggi}` : 'Lihat Petunjuk'}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePeriksaJawaban}
              disabled={submitting || !isJawabanTerisi()}
              className="flex-1 min-h-[56px] px-6 py-3 bg-primary text-surface border-2 border-secondary shadow-btn-primary tp-pressable tp-focus-ring disabled:bg-disabled-bg disabled:text-disabled-text disabled:border-disabled-border disabled:shadow-none rounded-pill font-extrabold text-[19px] leading-[24px] flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>Mengecek...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" aria-hidden="true" />
                  <span>Cek Jawaban</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 9. Bottom Sheet Petunjuk (S-15) */}
      <PanelPetunjuk
        isOpen={panelPetunjukBuka}
        onClose={() => setPanelPetunjukBuka(false)}
        tingkatTertinggi={tingkatTertinggi}
        dapatDiminta={dapatDiminta}
        petunjukTerbuka={petunjukTerbuka}
        onRequestPetunjuk={handleMintaPetunjuk}
        loadingRequest={loadingPetunjuk}
      />

      {/* Pop-up P-03 Sesi Ditutup */}
      <PopUpP03SesiDitutup
        isOpen={sesiDitutup}
        onClose={() => router.push('/peta')}
      />
    </div>
  );
}
