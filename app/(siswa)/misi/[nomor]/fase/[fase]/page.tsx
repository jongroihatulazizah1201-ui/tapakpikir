'use client';

import React, { useEffect, useState, use, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Compass,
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
import { StatusAktivitas, hitungDapatDiminta } from '@/lib/engine/petunjuk';
import { RendererAktivitas } from '@/components/misi/RendererAktivitas';
import { PanelPetunjuk, PetunjukTerbukaItem } from '@/components/misi/PanelPetunjuk';
import {
  playCorrectSound,
  playWrongSound,
  siapkanAudio,
} from '@/lib/sound-feedback';
import { KartuUmpanBalik, CatatanBelajarData } from '@/components/misi/KartuUmpanBalik';
import { PembahasanDibantu } from '@/components/misi/PembahasanDibantu';
import { HalamanTerkunci } from '@/components/misi/HalamanTerkunci';
import PopUpP03SesiDitutup from '@/components/PopUpP03SesiDitutup';
import { useDeteksiKeluarLayar } from '@/hooks/useDeteksiKeluarLayar';
import { BannerIntegritas } from '@/components/BannerIntegritas';
import { IlustrasiTantanganMisi } from '@/components/misi/IlustrasiTantanganMisi';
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
  const [loadingAktivitas, setLoadingAktivitas] = useState(false);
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
  const [jawabanSalahTerakhir, setJawabanSalahTerakhir] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<Record<string, boolean> | null>(null);
  const [umpanBalik, setUmpanBalik] = useState<{
    benar: boolean;
    pesan?: string;
    catatanBelajar?: CatatanBelajarData | null;
  } | null>(null);

  // Bottom Sheet Petunjuk (S-15)
  const [panelPetunjukBuka, setPanelPetunjukBuka] = useState(false);

  // Toggle kartu pengingat Tantangan Masalah di tiap fase
  const [tantanganTerbuka, setTantanganTerbuka] = useState(true);

  // Jeda baca pembahasan singkat (6 detik) saat aktivitas masuk status 'dibantu'
  const [jedaDibantuDetik, setJedaDibantuDetik] = useState(0);

  useEffect(() => {
    if (statusAktivitas !== 'dibantu') {
      setJedaDibantuDetik(0);
      return;
    }

    setJedaDibantuDetik(6);
    const timer = window.setInterval(() => {
      setJedaDibantuDetik((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [statusAktivitas, aktivitas?.id]);

  // Ketahanan Pengiriman (NFR-08)
  const [statusKirimUlang, setStatusKirimUlang] = useState<StatusKirimUlang | null>(null);
  const [galatKirim, setGalatKirim] = useState<string | null>(null);

  // Pencatatan waktu pengerjaan (durasi_detik)
  const waktuMulaiRef = useRef<number>(Date.now());

  const { peringatan: peringatanKeluar, tutupPeringatan } = useDeteksiKeluarLayar({
    aktif:
      !loading &&
      !errorTerkunci &&
      !sesiDitutup &&
      statusAktivitas === 'berlangsung' &&
      Boolean(aktivitas?.id),
    tipe: 'aktivitas',
    targetId: aktivitas?.id,
  });

  // Cache lokal fase & aktivitas agar perpindahan tab Aktivitas 1 <-> 2 instan tanpa skeleton ulang
  const loadedFaseKeyRef = useRef<string | null>(null);
  const aktivitasCacheRef = useRef<Map<string, any>>(new Map());

  function terapkanDataAktivitas(dataAkt: any) {
    const {
      aktivitas: akt,
      progres: prog,
      dapat_diminta: dd,
      petunjuk_terbuka: pt,
      pembahasan: pemb,
    } = dataAkt;

    setAktivitas(akt);
    setStatusAktivitas(prog.status);
    setJumlahSalah(prog.jumlah_salah);
    setTingkatTertinggi(prog.tingkat_tertinggi);
    setDapatDiminta(dd || []);
    setPetunjukTerbuka(pt || []);
    setPembahasan(pemb || null);

    // Pulihkan draf jawaban lokal jika masih berlangsung, atau reset saat selesai
    let drafLokal: any = null;
    if (prog.status === 'berlangsung' && typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(`tp_aktivitas_draf_${akt.id}`);
        if (raw) drafLokal = JSON.parse(raw);
      } catch {}
    }
    setJawaban(drafLokal);
    setJawabanSalahTerakhir(null);
    setDetailItem(null);
    setUmpanBalik(null);
    waktuMulaiRef.current = Date.now();
  }

  useEffect(() => {
    if (!aktivitas?.id || statusAktivitas !== 'berlangsung' || typeof window === 'undefined') return;
    try {
      if (jawaban === null || jawaban === undefined) {
        window.localStorage.removeItem(`tp_aktivitas_draf_${aktivitas.id}`);
      } else {
        window.localStorage.setItem(`tp_aktivitas_draf_${aktivitas.id}`, JSON.stringify(jawaban));
      }
    } catch {}
  }, [aktivitas?.id, statusAktivitas, jawaban]);

  async function ambilDanCacheAktivitas(aktId: string) {
    const resAkt = await fetch(`/api/aktivitas/${aktId}`);
    const jsonAkt = await resAkt.json();
    if (resAkt.ok && jsonAkt.ok && jsonAkt.data) {
      aktivitasCacheRef.current.set(aktId, jsonAkt.data);
    }
    return { resAkt, jsonAkt };
  }

  // Muat data Misi dan Fase
  async function muatFaseDanAktivitas(targetAktId?: string | null) {
    const faseKey = `${nomorMisi}-${nomorFase}`;
    const hanyaGantiTabAktivitas =
      loadedFaseKeyRef.current === faseKey && Boolean(targetAktId);

    // Jika fase sudah dimuat dan hanya berpindah tab (?akt=), baca dari cache lokal / fetch ringan tanpa skeleton
    if (hanyaGantiTabAktivitas && targetAktId) {
      const cached = aktivitasCacheRef.current.get(targetAktId);
      if (cached) {
        terapkanDataAktivitas(cached);
        return;
      }

      try {
        setLoadingAktivitas(true);
        setErrorTerkunci(null);
        setGalatKirim(null);
        const { resAkt, jsonAkt } = await ambilDanCacheAktivitas(targetAktId);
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
        terapkanDataAktivitas(jsonAkt.data);
      } catch (err: any) {
        setErrorTerkunci({
          pesan: err?.message || 'Terjadi kesalahan saat memuat aktivitas.',
        });
      } finally {
        setLoadingAktivitas(false);
      }
      return;
    }

    try {
      setLoading(true);
      setErrorTerkunci(null);
      setSesiDitutup(false);
      setGalatKirim(null);

      // 1. Jika targetAktId sudah ada di URL, paralelkan fetch misi & aktivitas sekaligus!
      const misiPromise = fetch(`/api/misi/${nomorMisi}`).then(async (res) => ({
        res,
        json: await res.json(),
      }));
      const aktAwalPromise = targetAktId
        ? ambilDanCacheAktivitas(targetAktId)
        : Promise.resolve(null);

      const [{ res: resMisi, json: jsonMisi }, aktAwalHasil] = await Promise.all([
        misiPromise,
        aktAwalPromise,
      ]);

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
      loadedFaseKeyRef.current = faseKey;

      // 2. Tentukan aktivitas yang akan dimuat
      let chosenAktId = targetAktId;
      if (!chosenAktId) {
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

      // 3. Gunakan hasil paralel jika sudah ada, atau ambil detail aktivitas
      const hasilAkt =
        aktAwalHasil && targetAktId === chosenAktId
          ? aktAwalHasil
          : await ambilDanCacheAktivitas(chosenAktId);

      const { resAkt, jsonAkt } = hasilAkt;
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

      terapkanDataAktivitas(jsonAkt.data);

      // 4. Prefetch aktivitas lain di fase yang sama (jika sudah terbuka) di background secara paralel
      const siblingIds = targetFase.aktivitas
        .filter(
          (a) =>
            a.id !== chosenAktId &&
            a.status !== 'terkunci' &&
            !aktivitasCacheRef.current.has(a.id)
        )
        .map((a) => a.id);

      if (siblingIds.length > 0) {
        Promise.all(siblingIds.map((id) => ambilDanCacheAktivitas(id).catch(() => null)));
      }
    } catch (err: any) {
      setErrorTerkunci({
        pesan: err?.message || 'Terjadi kesalahan jaringan.',
      });
    } finally {
      setLoading(false);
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

  function normalisasiKunciJawaban(val: unknown): string {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') return val.trim().toLowerCase();
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (Array.isArray(val)) {
      return JSON.stringify(val.map((item) => normalisasiKunciJawaban(item)));
    }
    if (typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      const entries = Object.keys(obj)
        .sort()
        .map((k) => [k, normalisasiKunciJawaban(obj[k])]);
      return JSON.stringify(entries);
    }
    return String(val);
  }

  const kunciJawabanAktif = normalisasiKunciJawaban(jawaban);
  const samaDenganSalahTerakhir =
    jawabanSalahTerakhir !== null && kunciJawabanAktif === jawabanSalahTerakhir;

  // Kirim Jawaban (dengan ketahanan koneksi NFR-08)
  async function handlePeriksaJawaban() {
    if (!aktivitas || submitting) return;
    if (!isJawabanTerisi() || samaDenganSalahTerakhir) return;
    siapkanAudio();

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
        if (isBenar) {
          void playCorrectSound();
        } else {
          void playWrongSound();
        }

        const tingkatMaks = Math.max(
          tingkatTertinggi,
          Number(d.tingkat_tertinggi ?? 0)
        ) as 0 | 1 | 2 | 3;
        const salahMaks = isBenar
          ? Math.max(jumlahSalah, Number(d.jumlah_salah ?? 0))
          : Math.max(jumlahSalah + 1, Number(d.jumlah_salah ?? 0));
        const statusBaru: StatusAktivitas =
          statusAktivitas === 'dibantu' ||
          d.status === 'dibantu' ||
          (tingkatMaks === 3 && salahMaks >= 3)
            ? 'dibantu'
            : d.status === 'selesai'
            ? 'selesai'
            : 'berlangsung';
        const dapatDimintaBaru = hitungDapatDiminta({
          jumlahSalah: salahMaks,
          tingkatTertinggi: tingkatMaks,
          status: statusBaru,
        });

        // Update status lokal (pertahankan tingkatTertinggi agar tidak ter-reset saat Mode Validasi)
        setStatusAktivitas(statusBaru);
        setJumlahSalah(salahMaks);
        setTingkatTertinggi(tingkatMaks);
        setDapatDiminta(dapatDimintaBaru);
        setJawabanSalahTerakhir(isBenar ? null : normalisasiKunciJawaban(jawaban));
        if (d.pembahasan) setPembahasan(d.pembahasan);

        setDetailItem(d.detail_item || null);
        setUmpanBalik({
          benar: isBenar,
          pesan: d.umpan_balik,
          catatanBelajar: d.catatan_belajar || null,
        });

        // Trigger Auto-T1 jika server mengirim petunjuk_otomatis (Misi 1 & 2) langsung ke state lokal
        if (d.petunjuk_otomatis) {
          setPetunjukTerbuka((prev) => {
            const sudahAda = prev.some((p) => p.tingkat === d.petunjuk_otomatis.tingkat);
            if (sudahAda) return prev;
            return [...prev, d.petunjuk_otomatis].sort((a, b) => a.tingkat - b.tingkat);
          });
          setPanelPetunjukBuka(true);
        }

        // Hapus cache aktivitas ini agar sinkron saat berpindah tab kembali
        aktivitasCacheRef.current.delete(aktivitas.id);

        // Jika berhasil, perbarui status fase & buka aktivitas berikutnya di navigasi
        if (statusBaru === 'selesai' || statusBaru === 'dibantu') {
          if (typeof window !== 'undefined') {
            try {
              window.localStorage.removeItem(`tp_aktivitas_draf_${aktivitas.id}`);
            } catch {}
          }
          setFase((prev) => {
            if (!prev) return prev;
            const idxAkt = prev.aktivitas.findIndex((a) => a.id === aktivitas.id);
            return {
              ...prev,
              aktivitas: prev.aktivitas.map((a, idx) => {
                if (a.id === aktivitas.id) return { ...a, status: statusBaru };
                if (idx === idxAkt + 1 && a.status === 'terkunci') {
                  return { ...a, status: 'terbuka' };
                }
                return a;
              }),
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
        aktivitasCacheRef.current.delete(aktivitas.id);
        const d = json.data;
        const tingkatMaks = Math.max(
          tingkatTertinggi,
          Number(d.tingkat_tertinggi ?? 0),
          tingkat
        ) as 0 | 1 | 2 | 3;
        const statusBaru: StatusAktivitas =
          d.status === 'selesai'
            ? 'selesai'
            : d.status === 'dibantu' || (tingkatMaks === 3 && jumlahSalah >= 3)
            ? 'dibantu'
            : 'berlangsung';
        const dapatDimintaBaru = hitungDapatDiminta({
          jumlahSalah,
          tingkatTertinggi: tingkatMaks,
          status: statusBaru,
        });

        setStatusAktivitas(statusBaru);
        setTingkatTertinggi(tingkatMaks);
        setPetunjukTerbuka((prev) => {
          const peta = new Map<number, PetunjukTerbukaItem>();
          prev.forEach((p) => peta.set(p.tingkat, p));
          if (Array.isArray(d.petunjuk_terbuka)) {
            d.petunjuk_terbuka.forEach((p: PetunjukTerbukaItem) => peta.set(p.tingkat, p));
          }
          if (d.tingkat && d.isi) {
            peta.set(d.tingkat, { tingkat: d.tingkat, isi: d.isi });
          }
          return Array.from(peta.values()).sort((a, b) => a.tingkat - b.tingkat);
        });
        setDapatDiminta(dapatDimintaBaru);

        if (d.pembahasan) {
          setPembahasan(d.pembahasan);
        }

        // Jika status beralih ke dibantu, tutup panel petunjuk agar pembahasan S-17 terlihat
        if (statusBaru === 'dibantu') {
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
        <div className="h-6 w-36 bg-muted rounded animate-pulse" />
        <div className="h-8 w-2/3 bg-muted rounded animate-pulse" />
        <div className="h-64 bg-muted rounded-3xl animate-pulse" />
        <div className="h-14 bg-muted rounded-lg animate-pulse" />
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
          className="inline-flex items-center gap-2 text-[14px] font-extrabold text-foreground hover:bg-muted min-h-[48px] px-3 rounded-full border-2 border-border bg-card"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Misi {nomorMisi}</span>
        </Link>

        {/* Indikator Status Aktivitas */}
        <div className="flex items-center gap-1.5">
          {statusAktivitas === 'selesai' && (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-foreground bg-muted border-2 border-border px-3 py-1 rounded-full">
              <CheckCircle2 className="w-4 h-4 text-foreground" aria-hidden="true" />
              Selesai
            </span>
          )}
          {statusAktivitas === 'dibantu' && (
            <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-foreground bg-muted border-2 border-primary px-3 py-1 rounded-full">
              <HelpCircle className="w-4 h-4 text-foreground" aria-hidden="true" />
              Dibantu
            </span>
          )}
          {statusAktivitas === 'berlangsung' && (
            <span className="text-[14px] font-extrabold text-foreground bg-muted px-3 py-1 rounded-full border-2 border-border">
              Percobaan {jumlahSalah + 1}
            </span>
          )}
        </div>
      </div>

      <BannerIntegritas peringatan={peringatanKeluar} onTutup={tutupPeringatan} />

      {/* 2. Judul Fase & Badge CT */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[14px] font-extrabold text-muted-foreground uppercase tracking-wider">
            Fase {nomorFase} dari 5
          </span>
          <span className="text-[14px] font-extrabold px-3 py-0.5 rounded-full bg-muted text-foreground border-2 border-border">
            CT: {infoFase.labelCt}
          </span>
        </div>
        <h1 className="text-[24px] leading-[30px] font-extrabold text-foreground">
          {infoFase.judul}
        </h1>
      </div>

      {/* Pengingat Tantangan Masalah Misi (agar siswa tidak perlu bolak-balik halaman) */}
      {misi.konteks_masalah && (
        <div className="rounded-xl border-2 border-[#57B4BA]/60 bg-[#F4FAFD] overflow-hidden">
          <button
            type="button"
            onClick={() => setTantanganTerbuka((prev) => !prev)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#EBF6FA] transition-colors"
            aria-expanded={tantanganTerbuka}
          >
            <span className="inline-flex items-center gap-2 text-[13px] font-extrabold text-[#015551]">
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tantangan Masalah: {misi.judul}</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#015551] shrink-0 transition-transform ${
                tantanganTerbuka ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          {tantanganTerbuka && (
            <div className="px-3.5 pb-3 pt-1.5 space-y-2.5 text-[13px] leading-[20px] font-semibold text-foreground border-t border-[#57B4BA]/30">
              <p>{misi.konteks_masalah}</p>
              <IlustrasiTantanganMisi nomorMisi={misi.nomor} kompak />
            </div>
          )}
        </div>
      )}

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
                className={`flex-1 py-2 px-3 rounded-full text-[15px] font-extrabold flex items-center justify-center gap-1.5 min-h-[48px] border-2 border-border ${
                  isAktif
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-foreground hover:bg-muted'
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
        <div className="p-3 bg-muted border border-border rounded-md flex items-center gap-2 text-foreground text-xs font-medium animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin text-muted-foreground flex-shrink-0" />
          <span>{statusKirimUlang.pesan}</span>
        </div>
      )}

      {/* Banner Galat Jaringan */}
      {galatKirim && (
        <div className="p-3 bg-muted border border-border rounded-md flex items-start gap-2 text-foreground text-xs font-medium">
          <AlertTriangle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p>{galatKirim}</p>
            <button
              type="button"
              onClick={handlePeriksaJawaban}
              className="text-xs font-bold text-foreground underline hover:no-underline"
            >
              Coba Kirim Ulang Sekarang
            </button>
          </div>
        </div>
      )}

      {/* 5. Komponen Renderer Aktivitas Dinamis (atau skeleton ringan saat pindah tab) */}
      <div className="bg-card p-5 rounded-md border-2 border-border space-y-4">
        {loadingAktivitas ? (
          <div className="space-y-3 py-4 animate-pulse">
            <div className="h-4 w-3/4 bg-muted rounded" />
            <div className="h-28 bg-muted rounded-md" />
            <div className="h-12 bg-muted rounded-md" />
          </div>
        ) : (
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
        )}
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
          jedaDetik={jedaDibantuDetik}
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
            disabled={statusAktivitas === 'dibantu' && jedaDibantuDetik > 0}
            onClick={handleLanjut}
            className="w-full min-h-[56px] px-6 py-3 bg-primary text-surface border-2 border-border disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none rounded-full font-extrabold text-[19px] leading-[24px] flex items-center justify-center gap-2"
          >
            <span>
              {statusAktivitas === 'dibantu' && jedaDibantuDetik > 0
                ? `Baca Pembahasan (${jedaDibantuDetik} dtk)...`
                : isAktivitasTerakhirDiFase
                ? nomorFase < 5
                  ? `Lanjut ke Fase ${nomorFase + 1}`
                  : 'Lanjut ke Refleksi Misi'
                : 'Lanjut ke Aktivitas Berikutnya'}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="space-y-2">
            {(jumlahSalah > 0 || samaDenganSalahTerakhir) && (
              <div className="flex items-center justify-between gap-2 px-1 text-xs font-bold text-muted-foreground">
                <span>Percobaan salah: {jumlahSalah}×</span>
                {samaDenganSalahTerakhir && (
                  <span className="text-[#fe4f2d]">
                    Ubah jawabanmu dulu sebelum cek ulang.
                  </span>
                )}
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => setPanelPetunjukBuka(true)}
                className="min-h-[56px] px-5 py-3 bg-card text-foreground border-2 border-border rounded-full font-extrabold text-[18px] leading-[24px] flex items-center justify-center gap-2 relative"
              >
                <Lightbulb className="w-5 h-5 text-foreground" aria-hidden="true" />
                <span>
                  {tingkatTertinggi > 0 ? `Petunjuk ${tingkatTertinggi}` : 'Lihat Petunjuk'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePeriksaJawaban}
                disabled={submitting || !isJawabanTerisi() || samaDenganSalahTerakhir}
                className="flex-1 min-h-[56px] px-6 py-3 bg-primary text-surface border-2 border-border disabled:bg-muted disabled:text-muted-foreground disabled:border-border disabled:shadow-none rounded-full font-extrabold text-[19px] leading-[24px] flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        jumlahSalah={jumlahSalah}
      />

      {/* Pop-up P-03 Sesi Ditutup */}
      <PopUpP03SesiDitutup
        isOpen={sesiDitutup}
        onClose={() => router.push('/peta')}
      />
    </div>
  );
}
