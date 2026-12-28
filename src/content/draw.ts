/**
 * Drawings for the notes: charts, curves, circles, bars in time. Small pictures as text, in the colors of the theme.
 * Classes: a blue, r red, g gold, s soft, l line, n no fill, t small text, b bold text, w white text on a color.
 */
import type { Block } from './types.ts';

export const draw = (w: number, h: number, svg: string, cap?: string): Block => ({ b: 'draw', w, h, svg, cap });
const safe = (s: string | number): string => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const f = (n: number): string => String(Math.round(n * 10) / 10);
/** Text at a place. x can stick to the left (start), middle or right (end). */
export const txt = (x: number, y: number, s: string | number, cls = 't', at: 'start' | 'middle' | 'end' = 'middle'): string => `<text x="${f(x)}" y="${f(y)}" class="${cls}" text-anchor="${at}">${safe(s)}</text>`;
export const line = (x1: number, y1: number, x2: number, y2: number, cls = 'l'): string => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" class="${cls} n"/>`;
export const rect = (x: number, y: number, w: number, h: number, cls = 's', r = 3): string => `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0, w))}" height="${f(Math.max(0, h))}" rx="${r}" class="${cls}"/>`;
export const dot = (x: number, y: number, r = 4, cls = 'a'): string => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="${cls}"/>`;

/** Two circles that overlap. Which parts are colored: only A, both, only B, neither. And what is written into them. */
export function venn(names: [string, string], on: ('a' | 'ab' | 'b' | 'out')[], inside: Partial<Record<'a' | 'ab' | 'b' | 'out', string | number>> = {}, cap?: string): Block {
  const [y, r, ax, bx] = [82, 54, 104, 172];
  const m = (ax + bx) / 2;
  const d = Math.sqrt(r * r - ((bx - ax) / 2) ** 2);
  const [up, low] = [`${m} ${f(y - d)}`, `${m} ${f(y + d)}`];
  const part = {
    ab: `M${up}A${r} ${r} 0 0 1 ${low}A${r} ${r} 0 0 1 ${up}Z`,
    a: `M${up}A${r} ${r} 0 1 0 ${low}A${r} ${r} 0 0 1 ${up}Z`,
    b: `M${up}A${r} ${r} 0 1 1 ${low}A${r} ${r} 0 0 0 ${up}Z`,
  };
  const c = (k: 'a' | 'ab' | 'b') => (on.includes(k) ? 'g' : 'p');
  const all = [
    `<rect x="2" y="2" width="272" height="154" rx="6" class="${on.includes('out') ? 'g' : 'p'} edge"/>`,
    ...(['a', 'b', 'ab'] as const).map((k) => `<path d="${part[k]}" class="${c(k)}"/>`),
    `<circle cx="${ax}" cy="${y}" r="${r}" class="edge n"/><circle cx="${bx}" cy="${y}" r="${r}" class="edge n"/>`,
    txt(ax - 46, 26, names[0], 'b'),
    txt(bx + 46, 26, names[1], 'b'),
    inside.a !== undefined ? txt(ax - 22, y + 5, inside.a, on.includes('a') ? 'd' : 'b') : '',
    inside.ab !== undefined ? txt(m, y + 5, inside.ab, on.includes('ab') ? 'd' : 'b') : '',
    inside.b !== undefined ? txt(bx + 22, y + 5, inside.b, on.includes('b') ? 'd' : 'b') : '',
    inside.out !== undefined ? txt(252, 146, inside.out, on.includes('out') ? 'd' : 'b') : '',
  ];
  return draw(276, 158, all.join(''), cap);
}

/** Bars next to each other. `mark` colors some of them red. */
export function bars(items: [label: string, n: number][], more: { cap?: string; unit?: string; mark?: number[]; h?: number; top?: number } = {}): Block {
  const H = more.h ?? 130;
  const top = more.top ?? Math.max(...items.map(([, n]) => n));
  const w = 276 / items.length;
  const s = items.map(([label, n], i) => {
    const h = (n / top) * H;
    return rect(i * w + w * 0.14, 18 + H - h, w * 0.72, h, more.mark?.includes(i) ? 'r' : 'a') + txt(i * w + w / 2, 13 + H - h, `${n}${more.unit ?? ''}`, 'b') + txt(i * w + w / 2, 34 + H, label);
  });
  return draw(276, H + 42, s.join('') + line(0, 18 + H, 276, 18 + H), more.cap);
}
/** Bars lying down, for longer names. */
export function lanes(items: [label: string, n: number, text?: string][], more: { cap?: string; mark?: number[]; top?: number } = {}): Block {
  const top = more.top ?? Math.max(...items.map(([, n]) => n));
  const s = items.map(([label, n, text], i) => {
    const y = i * 38;
    const w = Math.max(3, (n / top) * 276);
    const t = text ?? String(n);
    const out = w < t.length * 7.4 + 14;
    return txt(0, y + 12, label, 't', 'start') + rect(0, y + 17, w, 15, more.mark?.includes(i) ? 'r' : 'a') + txt(out ? w + 5 : w - 6, y + 28.5, t, out ? 'b' : 'w', out ? 'start' : 'end');
  });
  return draw(276, items.length * 38 - 2, s.join(''), more.cap);
}

export interface Curve {
  /** Points, or a function of x. */
  of: [number, number][] | ((x: number) => number);
  as?: 'a' | 'r' | 'g' | 'k';
  /** Written at its end. */
  name?: string;
  dash?: boolean;
  /** Only dots, no line. */
  dots?: boolean;
}
/** Curves and dots between two axes. */
export function plot(x: [number, number], y: [number, number], curves: Curve[], more: { cap?: string; xName?: string; yName?: string; h?: number; ticks?: boolean; xs?: [number, string][]; ys?: [number, string][]; extra?: (X: (n: number) => number, Y: (n: number) => number) => string } = {}): Block {
  const H = more.h ?? 150;
  const [L, R, T] = [more.ys ? 34 : 12, 268, 18];
  const X = (n: number) => L + ((n - x[0]) / (x[1] - x[0])) * (R - L);
  const Y = (n: number) => T + H - ((n - y[0]) / (y[1] - y[0])) * H;
  const inside = (n: number) => n >= y[0] - 1e-9 && n <= y[1] + 1e-9;
  const s = curves.map((c) => {
    const cls = { a: 'ca', r: 'cr', g: 'cg', k: 'ck' }[c.as ?? 'a'];
    const pts: [number, number][] = typeof c.of === 'function' ? Array.from({ length: 81 }, (_, i) => x[0] + ((x[1] - x[0]) * i) / 80).map((v): [number, number] => [v, (c.of as (n: number) => number)(v)]) : c.of;
    if (c.dots) return pts.map(([a, b]) => dot(X(a), Y(b), 3.6, { a: 'a', r: 'r', g: 'g', k: 'k' }[c.as ?? 'a'])).join('');
    const ok = pts.filter(([, b]) => inside(b));
    const end = ok.at(-1);
    return `<path d="M${ok.map(([a, b]) => `${f(X(a))} ${f(Y(b))}`).join('L')}" class="${cls} n${c.dash ? ' dash' : ''}"/>${c.name && end ? txt(Math.min(X(end[0]) - 3, R), Y(end[1]) - 6, c.name, 'b', 'end') : ''}`;
  });
  const xs = (more.xs ?? []).map(([n, t]) => txt(X(n), T + H + 15, t));
  const ys = (more.ys ?? []).map(([n, t]) => txt(L - 5, Y(n) + 4, t, 't', 'end') + line(L, Y(n), R, Y(n), 'grid'));
  const low = more.xs ? 15 : 0;
  return draw(276, T + H + (more.xName ? 18 : 4) + low, ys.join('') + (more.extra?.(X, Y) ?? '') + line(L, T + H, R + 4, T + H) + line(L, T - 4, L, T + H) + s.join('') + xs.join('') + (more.xName ? txt(R, T + H + 15 + low, more.xName, 't', 'end') : '') + (more.yName ? txt(more.ys ? 0 : L - 8, 10, more.yName, 't', 'start') : ''), more.cap);
}

/** Who works when: rows with colored pieces, like a Gantt chart or the plan of a processor. */
export function timeline(rows: [name: string, parts: [from: number, to: number, text?: string, cls?: 'a' | 'r' | 'g' | 's'][]][], end: number, more: { cap?: string; step?: number; unit?: string; left?: number } = {}): Block {
  const L = more.left ?? 62;
  const X = (n: number) => L + (n / end) * (270 - L);
  const h = 30;
  const step = more.step ?? Math.max(1, Math.round(end / 8));
  const marks: string[] = [];
  for (let n = 0; n <= end; n += step) marks.push(line(X(n), 0, X(n), rows.length * h, 'grid') + txt(X(n), rows.length * h + 14, `${n}${n === 0 ? '' : (more.unit ?? '')}`));
  const s = rows.map(([name, parts], i) => txt(0, i * h + 19, name, 'b', 'start') + parts.map(([a, b, t, cls = 'a']) => rect(X(a) + 0.7, i * h + 5, X(b) - X(a) - 1.4, h - 10, cls) + (t ? txt((X(a) + X(b)) / 2, i * h + 19.5, t, cls === 'g' ? 'd' : cls === 's' ? 't' : 'w') : '')).join(''));
  return draw(276, rows.length * h + 20, marks.join('') + s.join(''), more.cap);
}

/** Who says what to whom, from top to bottom. A message to oneself is a note at the side. */
export function sequence(names: string[], steps: [from: number, to: number, text: string, line?: 'dash'][], cap?: string): Block {
  const gap = 276 / names.length;
  const X = (i: number) => gap * (i + 0.5);
  const row = 31;
  const H = 34 + steps.length * row + 6;
  const wide = (t: string) => t.length * 5.9 + 6;
  const s = [
    ...names.map((_, i) => line(X(i), 26, X(i), H, 'grid')),
    ...names.map((n, i) => rect(X(i) - gap / 2 + 3, 2, gap - 6, 24, ['a', 'r', 'g', 'a'][i % 4]) + txt(X(i), 18.5, n, i % 4 === 2 ? 'd' : 'w')),
    ...steps.map(([a, b, t, dash], i) => {
      const y = 34 + (i + 1) * row - 7;
      if (a === b) {
        const w = Math.min(272, wide(t) + 8);
        const x = Math.max(1, Math.min(275 - w, X(a) - w / 2));
        return rect(x, y - 16, w, 21, 's') + txt(x + w / 2, y - 1.5, t);
      }
      const d = b > a ? 1 : -1;
      const [x1, x2] = [X(a) + d * 2, X(b) - d * 2];
      const w = wide(t);
      const m = Math.max(w / 2 + 1, Math.min(275 - w / 2, (x1 + x2) / 2));
      return `<path d="M${f(x1)} ${f(y)}L${f(x2)} ${f(y)}" class="l n${dash ? ' dash' : ''}"/><path d="M${f(x2)} ${f(y)}l${-7 * d} -4.5v9z" class="k"/>` + rect(m - w / 2, y - 15, w, 12, 'p', 0) + txt(m, y - 5, t);
    }),
  ];
  return draw(276, H, s.join(''), cap);
}
