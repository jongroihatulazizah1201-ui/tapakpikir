import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowLeft,
  AtSign,
  BadgeCheck,
  GraduationCap,
  Hash,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import TombolKeluar from '@/components/TombolKeluar';
import TombolInstalPwa from '@/components/TombolInstalPwa';
import { TpCard } from '@/components/ui/tp-components';

export const dynamic = 'force-dynamic';

export default async function HalamanProfilSiswa() {
  const konteks = await ambilKonteks();

  if (!konteks || !konteks.profil || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const { profil, user, bypassKunci } = konteks;

  let namaKelas = 'IX-E';
  let noAbsen: number | null = null;
  let emailProfil: string | null = user?.email ?? null;

  if (profil.id !== 'mock-siswa-id') {
    try {
      const supabaseAdmin = createServiceClient();

      const [{ data: detailProfil }, { data: dataKelas }] = await Promise.all([
        supabaseAdmin
          .from('profiles')
          .select('no_absen, email')
          .eq('id', profil.id)
          .maybeSingle(),
        profil.kelas_id
          ? supabaseAdmin
              .from('kelas')
              .select('nama')
              .eq('id', profil.kelas_id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      if (detailProfil) {
        noAbsen = detailProfil.no_absen ?? null;
        if (detailProfil.email) {
          emailProfil = detailProfil.email;
        }
      }
      if (dataKelas?.nama) {
        namaKelas = dataKelas.nama;
      }
    } catch {}
  }

  const inisial = profil.nama
    ? profil.nama.trim().charAt(0).toUpperCase()
    : 'S';

  const labelPeran =
    profil.peran === 'siswa'
      ? 'Siswa'
      : profil.peran === 'guru'
        ? 'Guru'
        : 'Peneliti / Validator';

  const emailTampil =
    emailProfil && !emailProfil.endsWith('@tapakpikir.local')
      ? emailProfil
      : 'Akun Lokal / Uji Coba';

  const barisData = [
    {
      label: 'Nama Lengkap',
      nilai: profil.nama,
      ikon: User,
    },
    {
      label: 'Nama Pengguna',
      nilai: `@${profil.username}`,
      ikon: AtSign,
    },
    {
      label: 'Kelas',
      nilai: `Kelas ${namaKelas}`,
      ikon: GraduationCap,
    },
    {
      label: 'Nomor Absen',
      nilai:
        noAbsen !== null
          ? `Absen ${String(noAbsen).padStart(2, '0')}`
          : 'Belum diisi',
      ikon: Hash,
    },
    {
      label: 'Email',
      nilai: emailTampil,
      ikon: Mail,
    },
  ];

  return (
    <div className="space-y-5 pt-1">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/beranda"
          prefetch={false}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-full bg-card border-2 border-border text-sm font-extrabold text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali</span>
        </Link>

        <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
          Profil Siswa
        </span>
      </div>

      {/* Kartu Identitas Utama */}
      <TpCard className="p-5 flex flex-col items-center text-center space-y-3">
        <div
          className="w-20 h-20 rounded-full bg-[#015551] text-[#fdfbee] border-2 border-border flex items-center justify-center text-3xl font-extrabold shadow-sm select-none"
          aria-hidden="true"
        >
          {inisial}
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-foreground leading-snug">
            {profil.nama}
          </h2>
          <p className="text-sm font-bold text-muted-foreground">
            @{profil.username} · Kelas {namaKelas}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted border border-border text-xs font-extrabold text-foreground">
            <BadgeCheck className="w-3.5 h-3.5 text-[#015551]" aria-hidden="true" />
            {labelPeran} · Aktif
          </span>

          {bypassKunci && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold text-amber-900">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Mode Uji Validasi
            </span>
          )}
        </div>
      </TpCard>

      {/* Kartu Detail Data Siswa */}
      <TpCard className="p-5 space-y-3.5">
        <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
          <h3 className="text-base font-extrabold text-foreground">
            Data Akun Siswa
          </h3>
          <span className="text-xs font-bold text-muted-foreground">
            SMPN 24 Semarang
          </span>
        </div>

        <dl className="divide-y divide-border/50">
          {barisData.map((item) => {
            const Ikon = item.ikon;
            return (
              <div
                key={item.label}
                className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
              >
                <dt className="flex items-center gap-2 text-sm font-bold text-muted-foreground shrink-0">
                  <Ikon className="w-4 h-4 text-[#015551]" aria-hidden="true" />
                  <span>{item.label}</span>
                </dt>
                <dd className="text-sm font-extrabold text-foreground text-right break-all">
                  {item.nilai}
                </dd>
              </div>
            );
          })}
        </dl>
      </TpCard>

      {/* Kartu Keluar Akun */}
      <TpCard className="p-5 space-y-3">
        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-foreground">
            Sesi Akun
          </h3>
          <p className="text-sm font-medium text-muted-foreground leading-relaxed">
            Jika ingin berganti akun atau selesai menggunakan perangkat ini,
            tekan tombol di bawah untuk keluar.
          </p>
        </div>

        <TombolKeluar varian="penuh" />
      </TpCard>

      <TombolInstalPwa />
    </div>
  );
}
