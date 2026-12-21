import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ambilKonteks } from '@/lib/konteks';
import { ambilDetailSiswaUntukGuru } from '@/lib/repo/guru';
import EditBiodataSiswaModal from '@/components/guru/EditBiodataSiswaModal';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquareText,
} from 'lucide-react';

export default async function DetailSiswaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const konteks = await ambilKonteks();
  if (!konteks || !konteks.profil.is_active) {
    redirect('/masuk');
  }

  const { id } = await params;
  const detail = await ambilDetailSiswaUntukGuru(konteks, id);

  if (detail === null) {
    notFound();
  }
  if (detail === 'DILARANG') {
    redirect('/guru');
  }

  const { siswa, aktivitasProgres, pemakaianPetunjuk, statusMateri, refleksi, kuisPercobaan } =
    detail;

  const totalT1 = pemakaianPetunjuk.filter((p) => p.tingkat === 1).length;
  const totalT2 = pemakaianPetunjuk.filter((p) => p.tingkat === 2).length;
  const totalT3 = pemakaianPetunjuk.filter((p) => p.tingkat === 3).length;
  const totalOtomatis = pemakaianPetunjuk.filter((p) => p.pemicu === 'otomatis').length;
  const totalDiminta = pemakaianPetunjuk.filter((p) => p.pemicu === 'diminta').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/guru"
            className="min-h-[44px] px-3 py-2 rounded-md bg-card border border-border hover:bg-muted text-foreground text-sm font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dasbor</span>
          </Link>
          <div>
            <h2 className="text-xl font-extrabold text-foreground">{siswa.nama}</h2>
            <p className="text-xs text-muted-foreground">
              {siswa.no_absen !== null && siswa.no_absen !== undefined
                ? `Absen ${String(siswa.no_absen).padStart(2, '0')} · Kelas ${siswa.kelas_nama}`
                : `@${siswa.username} · Kelas ${siswa.kelas_nama}`}
              {siswa.email ? ` · ${siswa.email}` : ''}
            </p>
          </div>
        </div>
        <EditBiodataSiswaModal
          siswaId={siswa.id}
          namaAwal={siswa.nama}
          kelasAwal={siswa.kelas_nama}
          noAbsenAwal={siswa.no_absen ?? null}
        />
      </div>

      {/* G-03: Ringkasan Pemakaian Petunjuk */}
      <section className="bg-card rounded-lg border border-border p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-foreground" />
          <h3 className="font-bold text-base text-foreground">
            Pemakaian Petunjuk Scaffolding (G-03)
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 rounded-md bg-muted border border-border">
            <div className="text-xs text-muted-foreground font-semibold">Petunjuk T1</div>
            <div className="text-xl font-extrabold text-foreground">{totalT1}</div>
          </div>
          <div className="p-3 rounded-md bg-muted border border-border">
            <div className="text-xs text-muted-foreground font-semibold">Petunjuk T2</div>
            <div className="text-xl font-extrabold text-foreground">{totalT2}</div>
          </div>
          <div className="p-3 rounded-md bg-muted border border-border">
            <div className="text-xs text-muted-foreground font-semibold">Petunjuk T3</div>
            <div className="text-xl font-extrabold text-foreground">{totalT3}</div>
          </div>
          <div className="p-3 rounded-md bg-muted border border-border">
            <div className="text-xs text-foreground font-semibold">Otomatis (Fading)</div>
            <div className="text-xl font-extrabold text-foreground">{totalOtomatis}</div>
          </div>
          <div className="p-3 rounded-md bg-muted border border-border">
            <div className="text-xs text-foreground font-semibold">Diminta Siswa</div>
            <div className="text-xl font-extrabold text-foreground">{totalDiminta}</div>
          </div>
        </div>

        {pemakaianPetunjuk.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-muted-foreground uppercase text-xs">
                  <th className="py-2 pr-3">Aktivitas</th>
                  <th className="py-2 px-2">Tingkat</th>
                  <th className="py-2 px-2">Pemicu</th>
                  <th className="py-2 px-2">Setelah Salah Ke-</th>
                  <th className="py-2 pl-2">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pemakaianPetunjuk.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 font-bold text-foreground">{p.kode_aktivitas}</td>
                    <td className="py-2 px-2">T{p.tingkat}</td>
                    <td className="py-2 px-2 capitalize">{p.pemicu}</td>
                    <td className="py-2 px-2">{p.setelah_salah_ke}</td>
                    <td className="py-2 pl-2 text-muted-foreground">
                      {new Date(p.dibuka_pada).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* G-02: Progres Misi & Aktivitas */}
      <section className="bg-card rounded-lg border border-border p-4 sm:p-5 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-foreground">
          Progres Aktivitas Misi (G-02)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground uppercase text-xs">
                <th className="py-2 pr-3">Kode</th>
                <th className="py-2 px-2">Jenis</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 px-2 text-center">Salah</th>
                <th className="py-2 px-2 text-center">Petunjuk Tertinggi</th>
                <th className="py-2 pl-2 text-center">Keluar Layar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aktivitasProgres.map((a) => (
                <tr key={a.id}>
                  <td className="py-2 pr-3 font-bold text-foreground">{a.kode}</td>
                  <td className="py-2 px-2 text-muted-foreground">{a.jenis}</td>
                  <td className="py-2 px-2">
                    {a.status === 'selesai' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-foreground">
                        <CheckCircle2 className="w-3 h-3" /> Selesai
                      </span>
                    )}
                    {a.status === 'dibantu' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-foreground">
                        Dibantu
                      </span>
                    )}
                    {a.status === 'berlangsung' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-foreground">
                        <Clock className="w-3 h-3" /> Berlangsung
                        {a.macet && (
                          <AlertTriangle className="w-3 h-3 text-muted-foreground ml-1" />
                        )}
                      </span>
                    )}
                    {a.status === 'belum_mulai' && (
                      <span className="text-xs text-muted-foreground/70">Belum mulai</span>
                    )}
                  </td>
                  <td className="py-2 px-2 text-center font-semibold">{a.jumlah_salah}</td>
                  <td className="py-2 px-2 text-center">
                    {a.tingkat_tertinggi > 0 ? `T${a.tingkat_tertinggi}` : '-'}
                  </td>
                  <td className="py-2 pl-2 text-center">
                    {(a.jumlah_keluar_layar ?? 0) > 0 ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-[#FDF6EE] text-[#C8371B] border border-[#FE4F2D]/40">
                        {a.jumlah_keluar_layar}x ({a.durasi_keluar_detik ?? 0} dtk)
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Status Baca Materi (FR-30, FR-31) & Nilai Kuis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-card rounded-lg border border-border p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-foreground" />
            <h3 className="font-bold text-base text-foreground">Status Baca Materi</h3>
          </div>
          <ul className="divide-y divide-slate-100 text-sm">
            {statusMateri.map((m) => (
              <li key={m.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-foreground">
                    {m.kode} · {m.judul}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Waktu: {m.waktu_aktif_detik}d · Gulir: {m.gulir_selesai ? 'Ya' : 'Belum'} · Cek:{' '}
                    {m.cek_benar ? 'Benar' : 'Belum'}
                  </div>
                </div>
                {m.dibaca_pada ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-muted text-foreground shrink-0">
                    Sudah Dibaca
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-muted text-muted-foreground shrink-0">
                    Belum
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-card rounded-lg border border-border p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-foreground" />
            <h3 className="font-bold text-base text-foreground">Refleksi &amp; Kuis</h3>
          </div>

          {kuisPercobaan.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-muted-foreground">Riwayat Kuis</div>
              {kuisPercobaan.map((k: any) => (
                <div
                  key={k.id}
                  className="p-3 rounded-md bg-muted border border-border flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div className="space-y-0.5">
                    <div>
                      Percobaan #{k.percobaan_ke} ({k.resmi ? 'Resmi' : 'Latihan'})
                    </div>
                    <div className="text-xs">
                      {(k.jumlah_keluar_layar ?? 0) > 0 ? (
                        <span className="font-bold text-[#C8371B]">
                          Keluar layar: {k.jumlah_keluar_layar}x ({k.durasi_keluar_detik ?? 0} dtk)
                        </span>
                      ) : (
                        <span className="text-muted-foreground">Keluar layar: 0x</span>
                      )}
                    </div>
                  </div>
                  <span className="font-extrabold text-foreground">
                    Nilai: {k.nilai} ({k.jumlah_benar}/{k.jumlah_soal})
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 pt-2">
            <div className="text-xs font-bold uppercase text-muted-foreground">Refleksi Misi (BR-12)</div>
            {refleksi.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada refleksi yang dikirim.</p>
            ) : (
              refleksi.map((r: any) => (
                <div
                  key={r.id}
                  className="p-3 rounded-md bg-muted border border-border space-y-1 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground">
                      Misi {r.misi_nomor}: {r.misi_judul}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-muted text-foreground">
                      Keyakinan: {r.skala_keyakinan}/5
                    </span>
                  </div>
                  <p className="text-xs text-foreground">
                    {r.langkah_sulit || '(Tidak ada catatan langkah sulit)'}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
