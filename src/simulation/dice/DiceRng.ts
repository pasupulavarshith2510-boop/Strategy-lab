// xoshiro128** with four domain separated FNV-1a hashes and avalanche mixing.
function seedWord(key: string, index: number) {
  let h = 2166136261 ^ index;
  for (let i = 0; i < key.length; i++)
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return h ^ (h >>> 16);
}
const rotate = (x: number, n: number) => (x << n) | (x >>> (32 - n));
export function dice(seed: string, trial: number) {
  const key = trial + ":" + seed;
  let a = seedWord(key, 0),
    b = seedWord(key, 1),
    c = seedWord(key, 2),
    d = seedWord(key, 3);
  if (!(a | b | c | d)) d = 1;
  return () => {
    let word: number;
    do {
      word = Math.imul(rotate(Math.imul(b, 5), 7), 9) >>> 0;
      const t = b << 9;
      c ^= a;
      d ^= b;
      b ^= c;
      a ^= d;
      c ^= t;
      d = rotate(d, 11);
    } while (word >= 4294960000);
    return (word % 10000) / 100;
  };
}
