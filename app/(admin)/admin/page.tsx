import React from 'react';
import { redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import { ambilDaftarKelasUntukGuru, ambilRingkasanKelas } from '@/lib/repo/guru';
import SakelarValidasi from '@/components/admin/SakelarValidasi';
import PanelGuruClient from '@/components/guru/PanelGuruClient';

export default async function DasborAdminPage() {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const daftarKelas = await ambilDaftarKelasUntukGuru(konteks);
  const kelasIdAwal = daftarKelas[0]?.id ?? null;
  const siswaAwal = kelasIdAwal ? await ambilRingkasanKelas(kelasIdAwal) : [];

  return (
    <div className="space-y-6">
      {/* A-04: Sakelar Mode Uji Validasi */}
      <SakelarValidasi aktifAwal={konteks.profil.validation_mode} />

      {/* A-01: Semua isi G-01 sampai G-05 untuk seluruh kelas */}
      <PanelGuruClient
        kelasAwal={daftarKelas}
        siswaAwal={siswaAwal}
        kelasIdAwal={kelasIdAwal}
      />
    </div>
  );
}
