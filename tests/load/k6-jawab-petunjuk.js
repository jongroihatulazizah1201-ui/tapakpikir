import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Uji Beban k6 sesuai Spesifikasi Bagian 13.2 & NFR-U2:
 * - 40 pengguna virtual (VUs)
 * - Endpoint target: POST /api/aktivitas/[id]/jawab dan POST /api/aktivitas/[id]/petunjuk
 * - Target: p95 <= 500 ms
 *
 * Cara jalan:
 *   k6 run -e BASE_URL=http://localhost:3000 -e AKTIVITAS_ID=<uuid> -e COOKIE=<sesi> tests/load/k6-jawab-petunjuk.js
 */
export const options = {
  vus: 40,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<=500'],
    http_req_failed: ['rate<0.05'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const AKTIVITAS_ID = __ENV.AKTIVITAS_ID || 'b497f18d-e804-46ce-b346-ab0a05b3ea8f';
const COOKIE = __ENV.COOKIE || '';

export default function () {
  const headers = {
    'Content-Type': 'application/json',
    ...(COOKIE ? { Cookie: COOKIE } : {}),
  };

  const idKiriman = `${__VU}-${__ITER}-${Date.now()}`;
  const resJawab = http.post(
    `${BASE_URL}/api/aktivitas/${AKTIVITAS_ID}/jawab`,
    JSON.stringify({
      id_kiriman: idKiriman,
      jawaban: { pilihan: 'opt1' },
      durasi_detik: 12,
    }),
    { headers }
  );

  check(resJawab, {
    'jawab status bukan 5xx': (r) => r.status < 500,
  });

  const resPetunjuk = http.post(
    `${BASE_URL}/api/aktivitas/${AKTIVITAS_ID}/petunjuk`,
    JSON.stringify({ tingkat: 1 }),
    { headers }
  );

  check(resPetunjuk, {
    'petunjuk status bukan 5xx': (r) => r.status < 500,
  });

  sleep(1);
}
