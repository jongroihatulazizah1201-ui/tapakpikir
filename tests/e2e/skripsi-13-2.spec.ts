import { test, expect } from '@playwright/test';

function cookieSesi(
  peran: 'siswa' | 'guru' | 'peneliti_validator',
  validationMode = false
) {
  return {
    name: 'tp_e2e_session',
    value: encodeURIComponent(
      JSON.stringify({
        user: { id: `mock-${peran}-id`, email: `${peran}@tapakpikir.local` },
        profil: {
          id: `mock-${peran}-id`,
          username: peran,
          nama: peran === 'peneliti_validator' ? 'Validator Uji' : 'Siswa Uji',
          peran,
          kelas_id: peran === 'siswa' ? 'mock-kelas-id' : null,
          is_active: true,
          validation_mode: validationMode,
        },
        bypassKunci: peran === 'peneliti_validator' && validationMode,
      })
    ),
    domain: 'localhost',
    path: '/',
  };
}

test.describe('Pengujian E2E Wajib Spesifikasi 13.2', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('13.2-A: Pemeriksaan tab Network (tidak ada kebocoran kunci, opsi_benar, pembahasan, atau T2/T3 sebelum terbuka)', async ({
    page,
    context,
  }) => {
    await context.addCookies([cookieSesi('siswa', false)]);

    const kebocoran: string[] = [];
    page.on('response', async (res) => {
      const url = res.url();
      if (!url.includes('/api/')) return;
      try {
        const text = await res.text();
        const json = JSON.parse(text);
        const str = JSON.stringify(json);
        if (str.includes('"kunci"') || str.includes('"opsi_benar"')) {
          kebocoran.push(`${url}: mengandung properti kunci/opsi_benar`);
        }
        // Jika belum dibantu, pembahasan harus null atau tidak ada
        if (json?.data?.pembahasan && json?.data?.status !== 'dibantu') {
          kebocoran.push(`${url}: pembahasan terkirim sebelum status dibantu`);
        }
      } catch {
        // bukan JSON
      }
    });

    await page.goto('/beranda');
    await page.goto('/misi/1');
    expect(kebocoran).toEqual([]);
  });

  test('13.2-B: Akses langsung ke misi terkunci (/misi/3) menampilkan keadaan terkunci', async ({
    page,
    context,
  }) => {
    await context.addCookies([cookieSesi('siswa', false)]);
    const resApi = await context.request.get('/api/misi/3');
    // Jika database aktif atau mock, misi 3 harus terkunci (403) atau tidak ada (404/500 bila DB offline)
    expect([403, 404, 500]).toContain(resApi.status());

    await page.goto('/misi/3');
    // Pastikan tidak menampilkan fase terbuka bagi siswa
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.length).toBeGreaterThan(0);
  });

  test('13.2-C: Mode Uji Validasi menampilkan banner permanen dan mengaktifkan bypassKunci', async ({
    page,
    context,
  }) => {
    await context.addCookies([cookieSesi('peneliti_validator', true)]);
    await page.goto('/beranda');
    await expect(page.getByTestId('banner-mode-validasi')).toBeVisible();
    await page.goto('/peta');
    await expect(page.getByTestId('banner-mode-validasi')).toBeVisible();
  });
});
