import { describe, it, expect } from 'vitest';
import { tekanan } from '@/lib/engine/tekanan';

describe('lib/engine/tekanan.ts - Perhitungan P = F / A', () => {
  it('menghitung tekanan dengan benar dan mengonversi cm² ke m²', () => {
    // F = 600 N, A = 200 cm² = 0.02 m²
    // P = 600 / 0.02 = 30.000 Pa = 30 kPa
    const res = tekanan(600, 200);
    expect(res.gaya_N).toBe(600);
    expect(res.luas_cm2).toBe(200);
    expect(res.luas_m2).toBeCloseTo(0.02, 5);
    expect(res.tekanan_Pa).toBe(30000);
    expect(res.tekanan_kPa).toBe(30);
    expect(res.tekanan_Pa_formatted).toBe('30.000');
    expect(res.tekanan_kPa_formatted).toBe('30');
  });

  it('menghasilkan nilai kPa null bila tekanan di bawah 1.000 Pa', () => {
    // F = 10 N, A = 500 cm² = 0.05 m²
    // P = 10 / 0.05 = 200 Pa (< 1000 Pa)
    const res = tekanan(10, 500);
    expect(res.tekanan_Pa).toBe(200);
    expect(res.tekanan_kPa).toBeNull();
    expect(res.tekanan_kPa_formatted).toBeNull();
    expect(res.tekanan_Pa_formatted).toBe('200');
  });

  it('skenario 1: gaya sama, luas beda (luas lebih kecil menghasilkan tekanan lebih besar)', () => {
    const F = 400; // Gaya sama
    const kasusA = tekanan(F, 100); // A = 100 cm² = 0.01 m² -> P = 40.000 Pa
    const kasusB = tekanan(F, 400); // A = 400 cm² = 0.04 m² -> P = 10.000 Pa

    expect(kasusA.tekanan_Pa).toBeGreaterThan(kasusB.tekanan_Pa);
    expect(kasusA.tekanan_Pa).toBe(40000);
    expect(kasusB.tekanan_Pa).toBe(10000);
  });

  it('skenario 2: luas sama, gaya beda (gaya lebih besar menghasilkan tekanan lebih besar)', () => {
    const A = 250; // Luas sama: 250 cm² = 0.025 m²
    const kasusA = tekanan(100, A); // F = 100 N -> P = 100 / 0.025 = 4.000 Pa
    const kasusB = tekanan(500, A); // F = 500 N -> P = 500 / 0.025 = 20.000 Pa

    expect(kasusB.tekanan_Pa).toBeGreaterThan(kasusA.tekanan_Pa);
    expect(kasusA.tekanan_Pa).toBe(4000);
    expect(kasusB.tekanan_Pa).toBe(20000);
  });

  it('menolak luas A <= 0 atau gaya F < 0', () => {
    expect(() => tekanan(100, 0)).toThrow('Luas bidang sentuh A harus lebih besar dari nol.');
    expect(() => tekanan(100, -50)).toThrow('Luas bidang sentuh A harus lebih besar dari nol.');
    expect(() => tekanan(-50, 100)).toThrow('Gaya tekan F tidak boleh negatif.');
  });
});
