import { NextResponse } from 'next/server';
import { ambilKonteks } from '@/lib/konteks';
import { createServiceClient } from '@/lib/supabase/service';
import {
  usernameKeEmail,
  validasiUsername,
  buatUsernameOtomatis,
  buatKataSandiAcak,
} from '@/lib/auth/username';
import ExcelJS from 'exceljs';

interface BarisAkun {
  nama: string;
  kelas: string;
  username?: string;
}

interface HasilBaris {
  no: number;
  nama: string;
  kelas: string;
  username: string;
  password: string;
  status: 'Berhasil' | 'Gagal';
  catatan: string;
}

export async function POST(request: Request) {
  try {
    const konteks = await ambilKonteks();

    if (!konteks) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'TIDAK_MASUK',
            pesan: 'Sesi tidak ditemukan atau akun telah keluar.',
          },
        },
        { status: 401 }
      );
    }

    // Hanya peran peneliti_validator yang berhak membuat akun massal (BR-01, FR-25)
    if (konteks.profil.peran !== 'peneliti_validator') {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'DILARANG',
            pesan: 'Hanya peran peneliti_validator yang berhak mengakses endpoint ini.',
          },
        },
        { status: 403 }
      );
    }

    const contentType = request.headers.get('content-type') || '';
    const barisInput: BarisAkun[] = [];

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const berkas = (formData.get('file') as File) || (formData.get('berkas') as File);

      if (!berkas) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              kode: 'VALIDASI',
              pesan: 'Berkas xlsx atau csv wajib diunggah.',
            },
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await berkas.arrayBuffer());
      const namaBerkas = berkas.name.toLowerCase();

      if (namaBerkas.endsWith('.csv')) {
        // Parsing CSV sederhana
        const teks = buffer.toString('utf-8');
        const barisTeks = teks
          .split(/\r?\n/)
          .map((b) => b.trim())
          .filter(Boolean);

        if (barisTeks.length <= 1) {
          return NextResponse.json(
            {
              ok: false,
              error: { kode: 'VALIDASI', pesan: 'Berkas CSV kosong atau tidak memiliki data.' },
            },
            { status: 400 }
          );
        }

        const delimiter = barisTeks[0].includes(';') ? ';' : ',';
        const header = barisTeks[0].split(delimiter).map((h) => h.trim().toLowerCase());
        const idxNama = header.findIndex((h) => h.includes('nama'));
        const idxKelas = header.findIndex((h) => h.includes('kelas'));
        const idxUser = header.findIndex((h) => h.includes('user') || h.includes('pengguna'));

        for (let i = 1; i < barisTeks.length; i++) {
          const kolom = barisTeks[i].split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
          const nama = idxNama >= 0 ? kolom[idxNama] : '';
          const kelas = idxKelas >= 0 ? kolom[idxKelas] : '';
          const username = idxUser >= 0 ? kolom[idxUser] : undefined;

          if (nama || kelas) {
            barisInput.push({ nama, kelas, username });
          }
        }
      } else {
        // Parsing berkas Excel (.xlsx) menggunakan ExcelJS
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer as any);
        const worksheet = workbook.worksheets[0];

        if (!worksheet) {
          return NextResponse.json(
            {
              ok: false,
              error: { kode: 'VALIDASI', pesan: 'Berkas Excel tidak memiliki lembar kerja aktif.' },
            },
            { status: 400 }
          );
        }

        let idxNama = -1;
        let idxKelas = -1;
        let idxUser = -1;

        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber === 1) {
            row.eachCell((cell, colNumber) => {
              const val = String(cell.value || '').trim().toLowerCase();
              if (val.includes('nama') && !val.includes('pengguna')) idxNama = colNumber;
              if (val.includes('kelas')) idxKelas = colNumber;
              if (val.includes('user') || val.includes('pengguna')) idxUser = colNumber;
            });
          } else {
            const nama = idxNama > 0 ? String(row.getCell(idxNama).value || '').trim() : '';
            const kelas = idxKelas > 0 ? String(row.getCell(idxKelas).value || '').trim() : '';
            const username =
              idxUser > 0 ? String(row.getCell(idxUser).value || '').trim() || undefined : undefined;

            if (nama || kelas) {
              barisInput.push({ nama, kelas, username });
            }
          }
        });
      }
    } else if (contentType.includes('application/json')) {
      const body = await request.json();
      const daftar = body.baris || body.data;
      if (Array.isArray(daftar)) {
        for (const item of daftar) {
          barisInput.push({
            nama: String(item.nama || '').trim(),
            kelas: String(item.kelas || '').trim(),
            username: item.username ? String(item.username).trim() : undefined,
          });
        }
      }
    } else {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'VALIDASI',
            pesan: 'Content-Type harus multipart/form-data atau application/json.',
          },
        },
        { status: 400 }
      );
    }

    // Batasan maksimal 50 baris per request (Spesifikasi 11.5)
    if (barisInput.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'VALIDASI',
            pesan: 'Tidak ada baris data siswa yang ditemukan.',
          },
        },
        { status: 400 }
      );
    }

    if (barisInput.length > 50) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            kode: 'VALIDASI',
            pesan: `Maksimal 50 baris per request untuk menghindari batas waktu fungsi serverless (ditemukan: ${barisInput.length} baris).`,
          },
        },
        { status: 400 }
      );
    }

    const supabaseAdmin = createServiceClient();

    // Cache daftar kelas dari database
    const { data: daftarKelas } = await supabaseAdmin.from('kelas').select('id, nama');
    const petaKelas = new Map<string, string>();
    if (daftarKelas) {
      for (const k of daftarKelas) {
        petaKelas.set(k.nama.toUpperCase(), k.id);
      }
    }

    // Cache username yang sudah ada untuk mencegah duplikasi
    const usernameBatchSet = new Set<string>();
    const hasilKredensial: HasilBaris[] = [];

    for (let i = 0; i < barisInput.length; i++) {
      const item = barisInput[i];
      const no = i + 1;

      if (!item.nama) {
        hasilKredensial.push({
          no,
          nama: item.nama,
          kelas: item.kelas,
          username: '-',
          password: '-',
          status: 'Gagal',
          catatan: 'Nama siswa wajib diisi.',
        });
        continue;
      }

      if (!item.kelas) {
        hasilKredensial.push({
          no,
          nama: item.nama,
          kelas: item.kelas,
          username: '-',
          password: '-',
          status: 'Gagal',
          catatan: 'Nama kelas wajib diisi.',
        });
        continue;
      }

      // Pastikan kelas ada di database, jika belum ada, buat kelas baru secara otomatis
      const namaKelasNorm = item.kelas.toUpperCase();
      let kelasId = petaKelas.get(namaKelasNorm);

      if (!kelasId) {
        const { data: kelasBaru, error: errBuatKelas } = await supabaseAdmin
          .from('kelas')
          .insert({ nama: item.kelas, tahun_ajaran: '2026/2027' })
          .select('id')
          .single();

        if (errBuatKelas || !kelasBaru) {
          hasilKredensial.push({
            no,
            nama: item.nama,
            kelas: item.kelas,
            username: '-',
            password: '-',
            status: 'Gagal',
            catatan: 'Gagal memvalidasi atau membuat kelas.',
          });
          continue;
        }
        kelasId = kelasBaru.id;
        petaKelas.set(namaKelasNorm, kelasBaru.id);

        // Buka sesi belajar default untuk kelas baru
        await supabaseAdmin.from('sesi_belajar').upsert({
          kelas_id: kelasId,
          terbuka: true,
        });
      }

      // Tentukan username
      let finalUsername = '';
      if (item.username) {
        finalUsername = item.username.toLowerCase().trim();
        if (!validasiUsername(finalUsername)) {
          hasilKredensial.push({
            no,
            nama: item.nama,
            kelas: item.kelas,
            username: finalUsername,
            password: '-',
            status: 'Gagal',
            catatan: 'Format username tidak valid (hanya huruf kecil, angka, titik, strip, 3-32 kar).',
          });
          continue;
        }

        if (usernameBatchSet.has(finalUsername)) {
          hasilKredensial.push({
            no,
            nama: item.nama,
            kelas: item.kelas,
            username: finalUsername,
            password: '-',
            status: 'Gagal',
            catatan: 'Username duplikat dalam berkas masukan.',
          });
          continue;
        }
        usernameBatchSet.add(finalUsername);
      } else {
        finalUsername = buatUsernameOtomatis(item.nama, usernameBatchSet);
      }

      // Buat kata sandi acak 8 karakter tanpa 0/O/1/l/I
      const passwordAwal = buatKataSandiAcak(8);
      const emailSemu = usernameKeEmail(finalUsername);

      // Buat akun via Supabase Admin API
      const { data: userAuth, error: authErr } = await supabaseAdmin.auth.admin.createUser({
        email: emailSemu,
        password: passwordAwal,
        email_confirm: true,
        user_metadata: {
          nama: item.nama,
          username: finalUsername,
        },
      });

      if (authErr || !userAuth.user) {
        hasilKredensial.push({
          no,
          nama: item.nama,
          kelas: item.kelas,
          username: finalUsername,
          password: '-',
          status: 'Gagal',
          catatan: authErr?.message || 'Gagal membuat pengguna di Auth.',
        });
        continue;
      }

      // Buat baris profiles
      const { error: profileErr } = await supabaseAdmin.from('profiles').insert({
        id: userAuth.user.id,
        username: finalUsername,
        nama: item.nama,
        kelas_id: kelasId as string,
        peran: 'siswa',
        is_active: true,
        validation_mode: false,
      });

      if (profileErr) {
        // Rollback hapus user auth jika pembuatan profil gagal
        await supabaseAdmin.auth.admin.deleteUser(userAuth.user.id);
        hasilKredensial.push({
          no,
          nama: item.nama,
          kelas: item.kelas,
          username: finalUsername,
          password: '-',
          status: 'Gagal',
          catatan: profileErr.message || 'Gagal menyimpan profil siswa.',
        });
        continue;
      }

      // Akun berhasil dibuat!
      hasilKredensial.push({
        no,
        nama: item.nama,
        kelas: item.kelas,
        username: finalUsername,
        password: passwordAwal,
        status: 'Berhasil',
        catatan: 'Akun siap digunakan.',
      });
    }

    // Jika pemanggil meminta JSON (misalnya automated test atau UI ajax)
    const acceptHeader = request.headers.get('accept') || '';
    const url = new URL(request.url);
    if (acceptHeader.includes('application/json') || url.searchParams.get('format') === 'json') {
      return NextResponse.json({
        ok: true,
        data: {
          total: barisInput.length,
          berhasil: hasilKredensial.filter((h) => h.status === 'Berhasil').length,
          gagal: hasilKredensial.filter((h) => h.status === 'Gagal').length,
          kredensial: hasilKredensial,
        },
      });
    }

    // Bentuk berkas Excel (.xlsx) kredensial siswa sekali pakai menggunakan ExcelJS
    const outWorkbook = new ExcelJS.Workbook();
    const sheet = outWorkbook.addWorksheet('Kredensial Siswa');

    sheet.columns = [
      { header: 'No', key: 'no', width: 6 },
      { header: 'Nama Siswa', key: 'nama', width: 30 },
      { header: 'Kelas', key: 'kelas', width: 12 },
      { header: 'Nama Pengguna (Username)', key: 'username', width: 25 },
      { header: 'Kata Sandi Awal', key: 'password', width: 18 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Catatan', key: 'catatan', width: 35 },
    ];

    // Format header baris pertama
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0B1E33' }, // Navy Gelap sesuai palet skripsi
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

    hasilKredensial.forEach((row) => {
      const addedRow = sheet.addRow(row);
      if (row.status === 'Gagal') {
        addedRow.font = { color: { argb: 'FFD32F2F' } };
      }
    });

    const outBuffer = await outWorkbook.xlsx.writeBuffer();

    return new Response(outBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="kredensial-siswa-tapakpikir.xlsx"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Galat internal /api/admin/akun/massal:', err);
    return NextResponse.json(
      {
        ok: false,
        error: {
          kode: 'SERVER_ERROR',
          pesan: 'Terjadi kesalahan sistem saat memproses akun massal.',
        },
      },
      { status: 500 }
    );
  }
}
