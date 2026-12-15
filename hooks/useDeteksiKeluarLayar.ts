'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseDeteksiKeluarLayarOptions {
  aktif: boolean;
  tipe: 'kuis' | 'aktivitas';
  targetId: string | null | undefined;
  jedaToleransiDetik?: number;
}

export interface PeringatanKeluar {
  jumlahKeluar: number;
  durasiTerakhirDetik: number;
}

export function useDeteksiKeluarLayar({
  aktif,
  tipe,
  targetId,
  jedaToleransiDetik = 1,
}: UseDeteksiKeluarLayarOptions) {
  const [peringatan, setPeringatan] = useState<PeringatanKeluar | null>(null);
  const [totalKeluarSesi, setTotalKeluarSesi] = useState(0);

  const waktuKeluarRef = useRef<number | null>(null);
  const jumlahSesiRef = useRef(0);
  const terakhirKirimRef = useRef<number>(0);

  // Reset counter saat berganti target aktivitas/percobaan
  useEffect(() => {
    waktuKeluarRef.current = null;
    jumlahSesiRef.current = 0;
    terakhirKirimRef.current = 0;
    setTotalKeluarSesi(0);
    setPeringatan(null);
  }, [tipe, targetId]);

  const catatKeluar = useCallback(
    (durasiDetik: number) => {
      if (!targetId) return;
      const sekarang = Date.now();
      if (sekarang - terakhirKirimRef.current < 3000) return;
      terakhirKirimRef.current = sekarang;

      const payload = JSON.stringify({
        tipe,
        target_id: targetId,
        durasi_detik: durasiDetik,
      });

      try {
        if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
          const blob = new Blob([payload], { type: 'application/json' });
          const terkirim = navigator.sendBeacon('/api/integritas/keluar-layar', blob);
          if (terkirim) return;
        }

        void fetch('/api/integritas/keluar-layar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Abaikan galat jaringan sementara agar tidak mengganggu pengerjaan siswa
      }
    },
    [tipe, targetId]
  );

  useEffect(() => {
    if (!aktif || !targetId) return;

    function mulaiKeluar() {
      if (waktuKeluarRef.current === null) {
        waktuKeluarRef.current = Date.now();
      }
    }

    function kembaliKeLayar() {
      if (waktuKeluarRef.current === null) return;
      const selisihMs = Date.now() - waktuKeluarRef.current;
      waktuKeluarRef.current = null;

      if (selisihMs < jedaToleransiDetik * 1000) return;
      const selisihDetik = Math.max(1, Math.round(selisihMs / 1000));

      jumlahSesiRef.current += 1;
      setTotalKeluarSesi(jumlahSesiRef.current);
      setPeringatan({
        jumlahKeluar: jumlahSesiRef.current,
        durasiTerakhirDetik: selisihDetik,
      });

      catatKeluar(selisihDetik);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        mulaiKeluar();
      } else {
        kembaliKeLayar();
      }
    }

    function handleBlur() {
      mulaiKeluar();
    }

    function handleFocus() {
      if (!document.hidden) {
        kembaliKeLayar();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [aktif, targetId, jedaToleransiDetik, catatKeluar]);

  const tutupPeringatan = useCallback(() => {
    setPeringatan(null);
  }, []);

  return {
    peringatan,
    tutupPeringatan,
    totalKeluarSesi,
  };
}
