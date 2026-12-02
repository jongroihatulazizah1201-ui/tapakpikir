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
import PopUpP04KonfirmasiKuis from '@/components/PopUpP04KonfirmasiKuis';

interface SoalItem {
  id: string;
  urutan: number;
  jenis: string;
  komponen_ct: string;
  konten: any;
}

const NAMA_CT: Record<string, { label: string; icon: any; color: string }> = {
  dekomposisi: { label: 'Dekomposisi', icon: Layers, color: 'text-neutral-600 bg-neutral-100 border-neutral-300' },
  abstraksi: { label: 'Abstraksi', icon: Cpu, color: 'text-neutral-600 bg-neutral-100 border-neutral-300' },
  pengenalan_pola: { label: 'Pengenalan Pola', icon: Search, color: 'text-neutral-600 bg-neutral-100 border-neutral-300' },
  desain_algoritma: { label: 'Desain Algoritma', icon: Workflow, color: 'text-neutral-600 bg-neutral-100 border-neutral-300' },
  debugging: { label: 'Debugging', icon: Bug, color: 'text-neutral-600 bg-neutral-100 border-neutral-300' },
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

  // 1. Inisialisasi Kuis (Mulai atau Ambil Percobaan Aktif)
  useEffect(() => {
    async function inisialisasi() {
      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await fetch('/api/kuis/mulai', { method: 'POST' });
        const json = await res.json();

        if (json.ok && json.data) {
          const { percobaan_id, percobaan_ke, resmi, draf, soal } = json.data;
          setPercobaanId(percobaan_id);
          setPercobaanKe(percobaan_ke);
          setIsResmi(resmi);
          setSoalList(soal || []);
          setJawabanMap(draf || {});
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

  // 2. Fungsi Simpan Draf Otomatis ke Server (NFR-03)
  const simpanDraf = useCallback(
    async (drafTerbaru: Record<string, any>) => {
      if (!percobaanId) return;
      try {
        setStatusSimpanDraf('saving');
        const res = await fetch(`/api/kuis/${percobaanId}/draf`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ draf: drafTerbaru }),
        });
        const json = await res.json();
        if (json.ok) {
          setStatusSimpanDraf('saved');
          setTimeout(() => setStatusSimpanDraf('idle'), 2000);
        } else {
          setStatusSimpanDraf('error');
        }
      } catch (e) {
        console.error('Gagal menyimpan draf kuis:', e);
        setStatusSimpanDraf('error');
      }
    },
    [percobaanId]
  );

  // Trigger simpan draf dengan debounce 1000ms
  function handleJawabanChange(val: any) {
    const currentSoal = soalList[indeksAktif];
    if (!currentSoal) return;

    const baru = {
      ...jawabanMap,
      [currentSoal.id]: val,
    };
    setJawabanMap(baru);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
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
        setShowPopUpP04(false);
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
        <div className="h-16 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-20 bg-neutral-200 rounded-2xl w-full" />
        <div className="h-64 bg-neutral-200 rounded-2xl w-full" />
      </div>
    );
  }

  if (errorMsg && soalList.length === 0) {
    return (
      <div className="max-w-md mx-auto p-4 space-y-4">
        <div className="bg-neutral-100 border border-neutral-300 rounded-2xl p-4 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-neutral-600 mx-auto" />
          <p className="text-xs text-neutral-900 font-medium">{errorMsg}</p>
          <Link
            href="/kuis"
            className="inline-block px-4 py-2 bg-neutral-900 text-white text-xs font-bold rounded-xl min-h-[44px]"
          >
            Kembali ke Pengantar
          </Link>
        </div>
      </div>
    );
  }

  const currentSoal = soalList[indeksAktif];
  const metaCT = currentSoal ? NAMA_CT[currentSoal.komponen_ct] || { label: currentSoal.komponen_ct, icon: HelpCircle, color: 'text-neutral-600 bg-neutral-100 border-neutral-300' } : null;
  const IkonCT = metaCT?.icon || HelpCircle;

  return (
    <div className="max-w-md mx-auto space-y-4 pb-24">
      {/* Header S-21 */}
      <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md border border-neutral-300">
              S-21 · Kuis Akhir
            </span>
            <span
              className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md ${
                isResmi
                  ? 'bg-neutral-100 text-neutral-900 border border-neutral-300'
                  : 'bg-neutral-100 text-neutral-900 border border-neutral-300'
              }`}
            >
              {isResmi ? 'Data Resmi' : `Latihan Ke-${percobaanKe}`}
            </span>
          </div>

          {/* Indikator Status Simpan Draf (NFR-03) */}
          <div className="flex items-center gap-1 text-[11px] text-neutral-600 font-medium">
            {statusSimpanDraf === 'saving' && (
              <span className="text-neutral-600 flex items-center gap-1">
                <Save className="w-3.5 h-3.5 animate-spin" />
                <span>Menyimpan draf...</span>
              </span>
            )}
            {statusSimpanDraf === 'saved' && (
              <span className="text-neutral-600 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Draf tersimpan</span>
              </span>
            )}
            {statusSimpanDraf === 'error' && (
              <span className="text-neutral-600 flex items-center gap-1">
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
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
          {soalList.map((s, idx) => {
            const terjawab = isSoalTerjawab(s.id);
            const isAktif = idx === indeksAktif;

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndeksAktif(idx)}
                className={`min-w-[44px] min-h-[44px] rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all ${
                  isAktif
                    ? 'bg-neutral-900 text-white shadow-xs ring-2 ring-neutral-400 ring-offset-1'
                    : terjawab
                    ? 'bg-neutral-100 text-neutral-900 border border-neutral-300'
                    : 'bg-neutral-100 text-neutral-600 border border-neutral-300 hover:bg-neutral-100'
                }`}
                aria-label={`Pindah ke soal nomor ${idx + 1}`}
              >
                <span>{idx + 1}</span>
                {terjawab && !isAktif && (
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-200 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-neutral-100 border border-neutral-300 rounded-xl text-xs text-neutral-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Lembar Soal Aktif */}
      {currentSoal && (
        <div className="bg-white rounded-2xl border border-neutral-300 p-4 shadow-xs space-y-4">
          {/* Header Butir Soal & Komponen CT */}
          <div className="flex items-center justify-between pb-2 border-b border-neutral-300">
            <span className="text-xs font-black text-neutral-900">
              Soal {indeksAktif + 1} dari {totalSoal}
            </span>
            {metaCT && (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${metaCT.color}`}
              >
                <IkonCT className="w-3.5 h-3.5" />
                <span>{metaCT.label}</span>
              </div>
            )}
          </div>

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
          className="py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold rounded-xl flex items-center gap-1.5 min-h-[44px] transition-colors disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Sebelumnya</span>
        </button>

        {indeksAktif < totalSoal - 1 ? (
          <button
            type="button"
            onClick={() => setIndeksAktif((prev) => Math.min(totalSoal - 1, prev + 1))}
            className="py-2.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 min-h-[44px] transition-colors shadow-xs"
          >
            <span>Berikutnya</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowPopUpP04(true)}
            className="py-2.5 px-4 bg-neutral-900 hover:bg-neutral-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 min-h-[44px] transition-colors shadow-xs"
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
            className="w-full py-2.5 px-4 bg-neutral-100 hover:bg-neutral-100 border border-neutral-300 text-neutral-900 text-xs font-bold rounded-xl flex items-center justify-center gap-2 min-h-[44px] transition-colors"
          >
            <Send className="w-4 h-4 text-neutral-600" />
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
          <div className="h-16 bg-neutral-200 rounded-2xl w-full" />
          <div className="h-20 bg-neutral-200 rounded-2xl w-full" />
          <div className="h-64 bg-neutral-200 rounded-2xl w-full" />
        </div>
      }
    >
      <KerjakanKuisContent />
    </Suspense>
  );
}
