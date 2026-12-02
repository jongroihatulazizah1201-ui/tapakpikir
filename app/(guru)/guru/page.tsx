import React from 'react';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import { ambilDaftarKelasUntukGuru, ambilRingkasanKelas } from '@/lib/repo/guru';
import PanelGuruClient from '@/components/guru/PanelGuruClient';

export default async function DasborGuruPage() {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const daftarKelas = await ambilDaftarKelasUntukGuru(konteks);
  const kelasIdAwal = daftarKelas[0]?.id ?? null;
  const siswaAwal = kelasIdAwal ? await ambilRingkasanKelas(kelasIdAwal) : [];

  return (
    <PanelGuruClient
      kelasAwal={daftarKelas}
      siswaAwal={siswaAwal}
      kelasIdAwal={kelasIdAwal}
    />
  );
}
