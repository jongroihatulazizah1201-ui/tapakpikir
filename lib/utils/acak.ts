/**
 * Mengacak array secara deterministik berdasarkan identitas item
 * agar aman terhadap SSR/hydration dan tidak tampil berurutan seperti kunci jawaban.
 */
export function acakDeterministik<T extends { id: string; teks?: string }>(
  items: T[],
  hindariUrutanAsli = false
): T[] {
  if (items.length <= 1) return items;

  const kunciSeed = items.map((it) => `${it.id}:${it.teks ?? ''}`).join('|');
  let seed = 2166136261;
  for (let i = 0; i < kunciSeed.length; i++) {
    seed ^= kunciSeed.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const hasil = [...items];
  for (let i = hasil.length - 1; i > 0; i--) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const j = Math.abs(seed) % (i + 1);
    const temp = hasil[i];
    hasil[i] = hasil[j];
    hasil[j] = temp;
  }

  if (hindariUrutanAsli && hasil.every((item, idx) => item.id === items[idx].id)) {
    const temp = hasil[0];
    hasil[0] = hasil[1];
    hasil[1] = temp;
  }

  return hasil;
}
