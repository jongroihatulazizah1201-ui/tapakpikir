'use client';

import React from 'react';
import { PilihanKartu } from './PilihanKartu';
import { SusunUrutan } from './SusunUrutan';
import { SortirKolom } from './SortirKolom';
import { IsianAngka } from './IsianAngka';
import { TandaiLangkah } from './TandaiLangkah';
import { SimulasiPilih } from './SimulasiPilih';

interface RendererAktivitasProps {
  jenis: string;
  konten: any;
  jawaban: any;
  onChange: (val: any) => void;
  disabled?: boolean;
  detailItem?: Record<string, boolean> | null;
}

export function RendererAktivitas({
  jenis,
  konten,
  jawaban,
  onChange,
  disabled = false,
  detailItem,
}: RendererAktivitasProps) {
  switch (jenis) {
    case 'pilih_tunggal':
      return (
        <PilihanKartu
          isGanda={false}
          instruksi={konten.instruksi}
          pertanyaan={konten.pertanyaan}
          opsi={konten.opsi || []}
          nilaiTerpilih={jawaban?.pilihan || ''}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    case 'pilih_ganda':
      return (
        <PilihanKartu
          isGanda={true}
          instruksi={konten.instruksi}
          pertanyaan={konten.pertanyaan}
          opsi={konten.opsi || []}
          nilaiTerpilih={jawaban?.pilihan || []}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    case 'susun_urutan':
      return (
        <SusunUrutan
          instruksi={konten.instruksi}
          butir={konten.butir || []}
          urutanTerpilih={jawaban?.urutan || []}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    case 'sortir_kolom':
      return (
        <SortirKolom
          instruksi={konten.instruksi}
          kolom={konten.kolom || []}
          butir={konten.butir || []}
          petaTerpilih={jawaban?.peta || {}}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    case 'isian_angka':
      return (
        <IsianAngka
          instruksi={konten.instruksi}
          label={konten.label}
          satuanDikunci={konten.satuan_dikunci}
          nilai={jawaban?.nilai || ''}
          satuan={jawaban?.satuan || ''}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    case 'tandai_langkah':
      return (
        <TandaiLangkah
          soal={konten.soal}
          langkah={konten.langkah || []}
          hitungUlang={konten.hitung_ulang}
          jawaban={jawaban || { keliru: [], perbaikan: {}, hitung_ulang: { nilai: '', satuan: '' } }}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    case 'simulasi_pilih':
      return (
        <SimulasiPilih
          instruksi={konten.instruksi}
          pertanyaan={konten.pertanyaan}
          opsi={konten.opsi || []}
          pilihanTerpilih={jawaban?.pilihan || []}
          isGanda={Boolean(konten.is_ganda)}
          onChange={onChange}
          disabled={disabled}
          detailItem={detailItem}
        />
      );

    default:
      return (
        <div className="p-4 bg-muted rounded-md border border-border text-foreground text-xs">
          Tipe interaksi <span className="font-mono font-bold">{jenis}</span> belum dikenali.
        </div>
      );
  }
}
