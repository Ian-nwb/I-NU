/** SHA-1, SHA-256 and MD5, the real ones. Git names everything after its SHA-1, so ours get the same names as in the real Git. */

export const bytes = (s: string): Uint8Array => new TextEncoder().encode(s);
export const hex = (b: Uint8Array): string => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
export const unhex = (s: string): Uint8Array => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
export const join = (...list: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(list.reduce((n, l) => n + l.length, 0));
  let at = 0;
  for (const l of list) (out.set(l, at), (at += l.length));
  return out;
};
const left = (x: number, n: number): number => (x << n) | (x >>> (32 - n));
/** The message, a 1, many zeros, and its length at the end. */
function filled(b: Uint8Array, little: boolean): DataView {
  const n = ((b.length + 72) >> 6) << 6;
  const m = new Uint8Array(n);
  m.set(b);
  m[b.length] = 128;
  const v = new DataView(m.buffer);
  v.setUint32(little ? n - 8 : n - 4, b.length * 8, little);
  return v;
}
function written(words: number[], little = false): string {
  const v = new DataView(new ArrayBuffer(words.length * 4));
  words.forEach((w, i) => v.setInt32(i * 4, w, little));
  return hex(new Uint8Array(v.buffer));
}
export function sha1(b: Uint8Array): string {
  const v = filled(b, false);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w: number[] = [];
  for (let o = 0; o < v.byteLength; o += 64) {
    for (let i = 0; i < 80; i++) w[i] = i < 16 ? v.getInt32(o + i * 4) : left(w[i - 3]! ^ w[i - 8]! ^ w[i - 14]! ^ w[i - 16]!, 1);
    let [a, x, c, d, e] = h as [number, number, number, number, number];
    for (let i = 0; i < 80; i++) {
      const [f, k] = i < 20 ? [(x & c) | (~x & d), 0x5a827999] : i < 40 ? [x ^ c ^ d, 0x6ed9eba1] : i < 60 ? [(x & c) | (x & d) | (c & d), 0x8f1bbcdc] : [x ^ c ^ d, 0xca62c1d6];
      const t = (left(a, 5) + f + e + k + w[i]!) | 0;
      [e, d, c, x, a] = [d, c, left(x, 30), a, t];
    }
    [a, x, c, d, e].forEach((y, i) => (h[i] = (h[i]! + y) | 0));
  }
  return written(h);
}
const [K2, H2] = (() => {
  const k: number[] = [];
  const h: number[] = [];
  for (let p = 2; k.length < 64; p++) {
    let prime = true;
    for (let i = 2; i * i <= p; i++) if (p % i === 0) prime = false;
    if (!prime) continue;
    if (h.length < 8) h.push((Math.sqrt(p) * 2 ** 32) | 0);
    k.push((Math.cbrt(p) * 2 ** 32) | 0);
  }
  return [k, h];
})();
export function sha256(b: Uint8Array): string {
  const v = filled(b, false);
  const h = [...H2];
  const r = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  const w: number[] = [];
  for (let o = 0; o < v.byteLength; o += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = v.getInt32(o + i * 4);
      else {
        const [x, y] = [w[i - 15]!, w[i - 2]!];
        w[i] = (w[i - 16]! + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7]! + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) | 0;
      }
    }
    let [a, x, c, d, e, f, g, z] = h as [number, number, number, number, number, number, number, number];
    for (let i = 0; i < 64; i++) {
      const t = (z + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K2[i]! + w[i]!) | 0;
      const u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & x) ^ (a & c) ^ (x & c))) | 0;
      [z, g, f, e, d, c, x, a] = [g, f, e, (d + t) | 0, c, x, a, (t + u) | 0];
    }
    [a, x, c, d, e, f, g, z].forEach((y, i) => (h[i] = (h[i]! + y) | 0));
  }
  return written(h);
}
export function md5(b: Uint8Array): string {
  const v = filled(b, true);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  const turn = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let o = 0; o < v.byteLength; o += 64) {
    let [a, x, c, d] = h as [number, number, number, number];
    for (let i = 0; i < 64; i++) {
      const [f, g] = i < 16 ? [(x & c) | (~x & d), i] : i < 32 ? [(d & x) | (~d & c), (5 * i + 1) % 16] : i < 48 ? [x ^ c ^ d, (3 * i + 5) % 16] : [c ^ (x | ~d), (7 * i) % 16];
      const t = (a + f + ((Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0) + v.getInt32(o + g * 4, true)) | 0;
      [a, d, c, x] = [d, c, x, (x + left(t, turn[(i >> 4) * 4 + (i % 4)]!)) | 0];
    }
    [a, x, c, d].forEach((y, i) => (h[i] = (h[i]! + y) | 0));
  }
  return written(h, true);
}
