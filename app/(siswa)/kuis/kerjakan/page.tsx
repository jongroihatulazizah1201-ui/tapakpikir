'use client';

import React, { Suspense, useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Send,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Layers,
  Cpu,
  Search,
  Workflow,
  Bug,
  Save,
  Check,
} from 'lucide-react';
import { RendererAktivitas } from '@/components/misi/RendererAktivitas';
import { IlustrasiSoalKuis } from '@/components/kuis/IlustrasiSoalKuis';
import PopUpP04KonfirmasiKuis from '@/components/PopUpP04KonfirmasiKuis';
import { useDeteksiKeluarLayar } from '@/hooks/useDeteksiKeluarLayar';
import { BannerIntegritas } from '@/components/BannerIntegritas';

interface SoalItem {
  id: string;
  urutan: number;
  jenis: string;
  komponen_ct: string;
  konten: any;
}

const NAMA_CT: Record<string, { label: string; icon: any; color: string }> = {
  dekomposisi: { label: 'Dekomposisi', icon: Layers, color: 'text-muted-foreground bg-muted border-border' },
  abstraksi: { label: 'Abstraksi', icon: Cpu, color: 'text-muted-foreground bg-muted border-border' },
  pengenalan_pola: { label: 'Pengenalan Pola', icon: Search, color: 'text-muted-foreground bg-muted border-border' },
  desain_algoritma: { label: 'Desain Algoritma', icon: Workflow, color: 'text-muted-foreground bg-muted border-border' },
  debugging: { label: 'Debugging', icon: Bug, color: 'text-muted-foreground bg-muted border-border' },
};

function KerjakanKuisContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramPercobaanId = searchParams.get('id');

  const [percobaanId, setPercobaanId] = useState<string | null>(paramPercobaanId);
  const [percobaanKe, setPercobaanKe] = useState<number>(1);
  const [isResmi, setIsResmi] = useState<boolean>(true);
  const [soalList, setSoalList] = useState<SoalItem[]>([]);
  const [jawabanMap, setJawabanMap] = useState<Record<string, any>>({});
  const [indeksAktif, setIndeksAktif] = useState<number>(0);

  const [loading, setLoading] = useState<boolean>(true);
  const [statusSimpanDraf, setStatusSimpanDraf] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showPopUpP04, setShowPopUpP04] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const jawabanMapRef = useRef<Record<string, any>>({});
  jawabanMapRef.current = jawabanMap;

  const { peringatan: peringatanKeluar, tutupPeringatan } = useDeteksiKeluarLayar({
    aktif: !loading && !submitting && Boolean(percobaanId) && soalList.length > 0,
    tipe: 'kuis',
    targetId: percobaanId,
  });

  // 1. Inisialisasi Kuis (Mulai atau Ambil Percobaan Aktif)
  useEffect(() => {
    async function inisialisasi() {
      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await fetch('/api/kuis/mulai', { method: 'POST' });
        const json = await res.json();

        if (json.ok && json.data) {
          const p = json.data.percobaan || json.data;
          const pId = p.id || json.data.percobaan_id || null;
          setPercobaanId(pId);
          setPercobaanKe(p.percobaan_ke ?? 1);
          setIsResmi(p.resmi ?? true);
          setSoalList(json.data.soal || []);
          let drafAwal = p.draf || {};
          if (pId && typeof window !== 'undefined') {
            try {
              const lokal = window.localStorage.getItem(`tp_kuis_draf_${pId}`);
              if (lokal) {
                const parsedLokal = JSON.parse(lokal);
                if (parsedLokal && typeof parsedLokal === 'object') {
                  drafAwal = { ...drafAwal, ...parsedLokal };
                }
              }
            } catch {}
          }
          setJawabanMap(drafAwal);
        } else {
          setErrorMsg(json.error?.pesan || 'Gagal menyiapkan lembar soal kuis.');
        }
      } catch (e: any) {
        console.error(e);
        setErrorMsg('Terjadi kendala jaringan saat memuat soal kuis.');
      } finally {
        setLoading(false);
      }
    }

    inisialisasi();
  }, []);

  // 2. Fungsi Simpan Draf Otomatis ke Server (NFR-03) dengan AbortController
  const drafAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      drafAbortRef.current?.abort();
    };
  }, []);

  const simpanDraf = useCallback(
    async (drafTerbaru: Record<string, any>) => {
      if (!percobaanId) return;
      drafAbortRef.current?.abort();
      const controller = new AbortController();
      drafAbortRef.current = controller;

      try {
        setStatusSimpanDraf('saving');
        const res = await fetch(`/api/kuis/${percobaanId}/draf`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ draf: drafTerbaru }),
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.ok) {
          setStatusSimpanDraf('saved');
          setTimeout(() => setStatusSimpanDraf('idle'), 2000);
        } else {
          setStatusSimpanDraf('error');
        }
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        console.error('Gagal menyimpan draf kuis:', e);
        setStatusSimpanDraf('error');
      }
    },
    [percobaanId]
  );

  // Simpan instan (0 ms) ke localStorage lalu debounce 1000 ms ke Supabase
  function handleJawabanChange(val: any) {
    const currentSoal = soalList[indeksAktif];
    if (!currentSoal) return;

    const baru = {
      ...jawabanMap,
      [currentSoal.id]: val,
    };
    setJawabanMap(baru);

    if (percobaanId && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(`tp_kuis_draf_${percobaanId}`, JSON.stringify(baru));
      } catch {}
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    drafAbortRef.current?.abort();
    debounceTimerRef.current = setTimeout(() => {
      simpanDraf(baru);
    }, 1000);
  }

  // Cek apakah suatu soal sudah dijawab
  function isSoalTerjawab(soalId: string) {
    const jwb = jawabanMap[soalId];
    if (!jwb) return false;
    if (typeof jwb === 'object') {
      if ('pilihan' in jwb) {
        if (Array.isArray(jwb.pilihan)) return jwb.pilihan.length > 0;
        return jwb.pilihan !== '' && jwb.pilihan !== null && jwb.pilihan !== undefined;
      }
      if ('urutan' in jwb) return Array.isArray(jwb.urutan) && jwb.urutan.length > 0;
      if ('peta' in jwb) return Object.keys(jwb.peta || {}).length > 0;
      if ('nilai' in jwb) return jwb.nilai !== '' && jwb.nilai !== null && jwb.nilai !== undefined;
      if ('langkah_terpilih' in jwb) return jwb.langkah_terpilih !== null;
    }
    return true;
  }

  const jumlahTerjawab = soalList.filter((s) => isSoalTerjawab(s.id)).length;
  const totalSoal = soalList.length;

  // 3. Konfirmasi & Kirim Kuis (POST /api/kuis/[percobaanId]/kirim)
  async function handleKonfirmasiKirim() {
    if (!percobaanId) return;
    try {
      setSubmitting(true);
      setErrorMsg(null);

      // Simpan draf terakhir sebelum kirim
      await simpanDraf(jawabanMapRef.current);

      const res = await fetch(`/api/kuis/${percobaanId}/kirim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jawaban: jawabanMapRef.current,
        }),
      });

      const json = await res.json();
      if (json.ok && json.data) {
        if (percobaanId.startsWith('validation-percobaan-')) {
          try {
            sessionStorage.setItem(
              `tp_hasil_validasi:${percobaanId}`,
              JSON.stringify(json.data)
            );
          } catch {}
        }
        setShowPopUpP04(false);
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.removeItem(`tp_kuis_draf_${percobaanId}`);
          } catch {}
        }
        router.push(`/kuis/hasil?id=${percobaanId}`);
      } else {
        setErrorMsg(json.error?.pesan || 'Gagal mengirimkan jawaban kuis.');
        setShowPopUpP04(false);
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Koneksi terputus saat mengirim kuis. Silakan coba kirim ulang.');
      setShowPopUpP04(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto space-y-4 pb-16 animate-pulse">
        <div className="h-16 bg-muted rounded-lg w-full" />
        <div className="h-20 bg-muted rounded-lg w-full" />
        <div className="h-64 bg-muted rounded-lg w-full" />
      </div>
    );
  }

  if (errorMsg && soalList.length === 0) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        <div className="bg-muted border border-border rounded-lg p-4 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto" />
          <p className="text-xs text-foreground font-medium">{errorMsg}</p>
          <Link
            href="/kuis"
            className="inline-block px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-md min-h-[44px]"
          >
            Kembali ke Pengantar
          </Link>
        </div>
      </div>
    );
  }

  const currentSoal = soalList[indeksAktif];
  const ctKey = currentSoal
    ? Array.isArray(currentSoal.komponen_ct)
      ? currentSoal.komponen_ct[0]
      : currentSoal.komponen_ct
    : '';
  const metaCT = currentSoal
    ? NAMA_CT[ctKey] || { label: ctKey, icon: HelpCircle, color: 'text-muted-foreground bg-muted border-border' }
    : null;
  const IkonCT = metaCT?.icon || HelpCircle;

  return (
    <div className="max-w-md mx-auto space-y-4 pb-24">
      {/* Header S-21 */}
      <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-foreground uppercase tracking-wider bg-muted px-2 py-0.5 rounded-md border border-border">
              S-21 · Kuis Akhir
            </span>
            <span
              className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md ${
                isResmi
                  ? 'bg-muted text-foreground border border-border'
                  : 'bg-muted text-foreground border border-border'
              }`}
            >
              {isResmi ? 'Data Resmi' : `Latihan Ke-${percobaanKe}`}
            </span>
          </div>

          {/* Indikator Status Simpan Draf (NFR-03) */}
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-medium">
            {statusSimpanDraf === 'saving' && (
              <span className="text-muted-foreground flex items-center gap-1">
                <Save className="w-3.5 h-3.5 animate-spin" />
                <span>Menyimpan draf...</span>
              </span>
            )}
            {statusSimpanDraf === 'saved' && (
              <span className="text-muted-foreground flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Draf tersimpan</span>
              </span>
            )}
            {statusSimpanDraf === 'error' && (
              <span className="text-muted-foreground flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Gagal simpan draf</span>
              </span>
            )}
            {statusSimpanDraf === 'idle' && (
              <span>
                Terjawab: <strong>{jumlahTerjawab}/{totalSoal}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Bar Navigasi Butir Soal (1..N) Target Sentuh Min 44px */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1.5 no-scrollbar">
          {soalList.map((s, idx) => {
            const terjawab = isSoalTerjawab(s.id);
            const isAktif = idx === indeksAktif;

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndeksAktif(idx)}
                className={`min-w-[44px] min-h-[44px] rounded-lg text-xs font-extrabold flex flex-col items-center justify-center transition-all shrink-0 cursor-pointer ${
                  isAktif
                    ? 'bg-[#fe4f2d] text-white border-2 border-[#fe4f2d] shadow-sm ring-2 ring-[#fe4f2d]/30 ring-offset-1'
                    : terjawab
                    ? 'bg-[#015551] text-white border-2 border-[#015551] shadow-xs hover:opacity-90'
                    : 'bg-card text-muted-foreground border-2 border-dashed border-border hover:border-foreground/40'
                }`}
                aria-label={`Pindah ke soal nomor ${idx + 1}${terjawab ? ' (sudah dijawab)' : ' (belum dijawab)'}`}
              >
                <span>{idx + 1}</span>
                {terjawab && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                      isAktif ? 'bg-white' : 'bg-[#fdfbee]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Legenda Status Nomor Soal */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] font-bold text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#fe4f2d] inline-block" />
            <span>Aktif</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#015551] inline-block" />
            <span>Sudah Dijawab</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-card border border-dashed border-border inline-block" />
            <span>Belum Dijawab</span>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-muted border border-border rounded-md text-xs text-foreground flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <BannerIntegritas peringatan={peringatanKeluar} onTutup={tutupPeringatan} />

      {/* Lembar Soal Aktif */}
      {currentSoal && (
        <div className="bg-card rounded-lg border border-border p-4 shadow-xs space-y-4">
          {/* Header Butir Soal & Komponen CT */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-foreground">
                Soal {indeksAktif + 1} dari {totalSoal}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#fdfbee] border border-[#015551]/25 text-[10px] font-extrabold text-[#015551]">
                10 Poin
              </span>
            </div>
            {metaCT && (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${metaCT.color}`}
              >
                <IkonCT className="w-3.5 h-3.5 shrink-0" />
                <span>{metaCT.label}</span>
              </div>
            )}
          </div>

          {/* Ilustrasi Visual Kontekstual */}
          {currentSoal.konten?.ilustrasi && (
            <IlustrasiSoalKuis ilustrasi={currentSoal.konten.ilustrasi} />
          )}

          {/* Dynamic Activity/Question Renderer */}
          <div className="pt-1">
            <RendererAktivitas
              jenis={currentSoal.jenis}
              konten={currentSoal.konten}
              jawaban={jawabanMap[currentSoal.id]}
              onChange={handleJawabanChange}
            />
          </div>
        </div>
      )}

      {/* Tombol Navigasi Bawah */}
      <div className="flex items-center justify-between gap-2 pt-2">
        <button
          type="button"
          onClick={() => setIndeksAktif((prev) => Math.max(0, prev - 1))}
          disabled={indeksAktif === 0}
          className="py-2.5 px-4 bg-muted hover:bg-muted/80 text-foreground text-xs font-bold rounded-md flex items-center gap-1.5 min-h-[44px] transition-colors disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Sebelumnya</span>
        </button>

        {indeksAktif < totalSoal - 1 ? (
          <button
            type="button"
            onClick={() => setIndeksAktif((prev) => Math.min(totalSoal - 1, prev + 1))}
            className="py-2.5 px-4 bg-primary hover:bg-primary text-primary-foreground text-xs font-bold rounded-md flex items-center gap-1.5 min-h-[44px] transition-colors shadow-xs"
          >
            <span>Berikutnya</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowPopUpP04(true)}
            className="py-2.5 px-4 bg-primary hover:bg-primary text-primary-foreground text-xs font-bold rounded-md flex items-center gap-1.5 min-h-[44px] transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
            <span>Kirim Jawaban Kuis</span>
          </button>
        )}
      </div>

      {/* Tombol Kirim Melayang jika ada di butir selain yang terakhir */}
      {indeksAktif < totalSoal - 1 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowPopUpP04(true)}
            className="w-full py-2.5 px-4 bg-muted hover:bg-muted border border-border text-foreground text-xs font-bold rounded-md flex items-center justify-center gap-2 min-h-[44px] transition-colors"
          >
            <Send className="w-4 h-4 text-muted-foreground" />
            <span>Selesai & Kirimkan Kuis Sekarang ({jumlahTerjawab}/{totalSoal})</span>
          </button>
        </div>
      )}

      {/* Pop-up P-04: Konfirmasi Kirim Kuis Akhir */}
      <PopUpP04KonfirmasiKuis
        isOpen={showPopUpP04}
        totalSoal={totalSoal}
        jumlahTerjawab={jumlahTerjawab}
        loading={submitting}
        onKonfirmasi={handleKonfirmasiKirim}
        onBatal={() => setShowPopUpP04(false)}
      />
    </div>
  );
}

export default function KerjakanKuisPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto space-y-4 pb-16 animate-pulse">
          <div className="h-16 bg-muted rounded-lg w-full" />
          <div className="h-20 bg-muted rounded-lg w-full" />
          <div className="h-64 bg-muted rounded-lg w-full" />
        </div>
      }
    >
      <KerjakanKuisContent />
    </Suspense>
  );
}
