/** Is it right? Everything here is a pure function, so the tests can sit every exam. */
import { linesOf, far, play } from '../lang/term.ts';
import { cut, put, ran } from '../lang/variants.ts';
import type { Real } from '../state/save.ts';
import type { Rnd, Task } from './types.ts';
import { say } from './words.ts';

export const seeded = (seed: number): Rnd => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const seedOf = (text: string): number => [...text].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 7);
export function shuffled<T>(list: readonly T[], r: Rnd): T[] {
  const all = [...list];
  for (let i = all.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [all[i], all[k]] = [all[k]!, all[i]!];
  }
  return all;
}

/** What a student has done so far. Which kind it is depends on the task. */
export type Answer =
  | { k: 'pick'; i: number }
  | { k: 'text'; s: string }
  | { k: 'holes'; picks: (number | null)[] }
  | { k: 'bug'; line: number | null; fix: number | null }
  | { k: 'order'; at: number[] }
  | { k: 'sort'; bin: Record<string, number> }
  | { k: 'match'; to: (number | null)[] }
  /** At a command line. `help` is how many lines of the solution were shown. */
  | { k: 'typed'; lines: string[]; help: number }
  /** A server, written by hand. `ok` when this text has answered everything. `help` counts the hints. */
  | { k: 'wrote'; text: string; ok: boolean; help: number };

export const blank = (t: Task): Answer => {
  switch (t.t) {
    case 'pick':
    case 'out':
    case 'says':
      return { k: 'pick', i: -1 };
    case 'value':
      return { k: 'text', s: '' };
    case 'fill':
      return { k: 'holes', picks: cut(t.src).holes.map(() => null) };
    case 'fillraw':
      return { k: 'holes', picks: cut(t.code).holes.map(() => null) };
    case 'bug':
      return { k: 'bug', line: null, fix: null };
    case 'order':
      return { k: 'order', at: [] };
    case 'sort':
      return { k: 'sort', bin: {} };
    case 'match':
      return { k: 'match', to: t.pairs.map(() => null) };
    case 'do':
      return { k: 'typed', lines: [], help: 0 };
    case 'mend':
      return { k: 'wrote', text: t.code, ok: false, help: 0 };
  }
};

/** The outputs to choose from, the right one first. The same text twice would be unfair, so doubles fall out. */
export function outputs(t: Task & { t: 'out' }, lang: Real): string[] {
  const r = ran(t.src, lang);
  const right = r.error ? `${r.out}Error: ${r.error}` : r.out;
  const clean = (s: string) => s.replace(/\n+$/, '');
  return [...new Set([clean(right), ...t.wrong.map((w) => clean(say(w, lang)))])];
}
/** The lines of a program with a mistake, and where the mistake is. */
export const wrongSrc = (src: string): string => put(cut(src), [1]);

export function ready(t: Task, a: Answer): boolean {
  switch (a.k) {
    case 'pick':
      return a.i >= 0;
    case 'text':
      return a.s.trim() !== '';
    case 'holes':
      return a.picks.every((p) => p !== null);
    case 'bug':
      return a.line !== null && a.fix !== null;
    case 'order':
      return t.t === 'order' && a.at.length === t.items.length;
    case 'sort':
      return t.t === 'sort' && t.bins.every(([, items]) => items.every((x) => a.bin[x] !== undefined));
    case 'match':
      return a.to.every((x) => x !== null);
    case 'typed':
      return t.t === 'do' && play(t.x, a.lines).done.every(Boolean);
    case 'wrote':
      return a.ok;
  }
}

const tidy = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^["'`]|["'`]$/g, '');

/** How much of it is right, from 0 to 1. */
export function judge(t: Task, a: Answer, lang: Real): number {
  switch (t.t) {
    case 'pick':
    case 'out':
    case 'says':
      return a.k === 'pick' && a.i === 0 ? 1 : 0;
    case 'value':
      return a.k === 'text' && t.answers.some((x) => (t.num ? Number(a.s.replace(',', '.')) === Number(x) && a.s.trim() !== '' : tidy(say(x, lang)) === tidy(a.s))) ? 1 : 0;
    case 'fill':
    case 'fillraw': {
      if (a.k !== 'holes') return 0;
      const good = a.picks.filter((p) => p === 0).length / a.picks.length;
      if (good === 1 || t.t === 'fillraw') return good;
      // Another way that does the same thing is right as well.
      const c = cut(t.src);
      if (!ready(t, a)) return good;
      const mine = ran(put(c, a.picks as number[]), lang);
      const want = ran(put(c, c.holes.map(() => 0)), lang);
      return !mine.error && mine.out === want.out ? 1 : good;
    }
    case 'bug':
      return a.k === 'bug' && a.fix === 0 ? 1 : 0;
    case 'order':
      return a.k === 'order' && a.at.length === t.items.length && a.at.every((x, i) => t.items[x] === t.items[i]) ? 1 : 0;
    case 'sort': {
      if (a.k !== 'sort') return 0;
      const all = t.bins.flatMap(([, items], b) => items.map((x) => a.bin[x] === b));
      return all.filter(Boolean).length / all.length;
    }
    case 'match':
      return a.k === 'match' ? a.to.filter((x, i) => x === i).length / t.pairs.length : 0;
    case 'do':
      return a.k === 'typed' ? far(t.x, a.lines) : 0;
    case 'mend':
      return a.k === 'wrote' && a.ok ? 1 : 0;
  }
}
/** What the student had, for the review: in their own words, or how many parts were right. */
export function mine(t: Task, a: Answer, lang: Real): { said: string } | { right: number; of: number } | null {
  if (a.k === 'pick') return a.i < 0 ? null : { said: t.t === 'out' ? outputs(t, lang)[a.i]! : t.t === 'says' ? t.options[a.i]! : say((t as Task & { t: 'pick' }).options[a.i]!, lang) };
  if (a.k === 'text') return a.s.trim() ? { said: a.s.trim() } : null;
  if (a.k === 'bug' || a.k === 'order' || a.k === 'typed' || a.k === 'wrote') return null;
  const of = a.k === 'holes' ? a.picks.length : t.t === 'match' ? t.pairs.length : t.t === 'sort' ? t.bins.reduce((n, [, x]) => n + x.length, 0) : 1;
  return { right: Math.round(judge(t, a, lang) * of), of };
}
/** The answer that gets everything right. */
export const best = (t: Task, lang: Real, wrongLine = 0): Answer => {
  const b = blank(t);
  switch (b.k) {
    case 'pick':
      return { ...b, i: 0 };
    case 'text':
      return { ...b, s: say((t as Task & { t: 'value' }).answers[0]!, lang) };
    case 'holes':
      return { ...b, picks: b.picks.map(() => 0) };
    case 'bug':
      return { ...b, line: wrongLine, fix: 0 };
    case 'order':
      return { ...b, at: (t as Task & { t: 'order' }).items.map((_, i) => i) };
    case 'sort':
      return { ...b, bin: Object.fromEntries((t as Task & { t: 'sort' }).bins.flatMap(([, items], i) => items.map((x) => [x, i]))) };
    case 'match':
      return { ...b, to: b.to.map((_, i) => i) };
    case 'typed':
      return { ...b, lines: linesOf((t as Task & { t: 'do' }).x.way) };
    case 'wrote':
      return { ...b, text: (t as Task & { t: 'mend' }).way, ok: true };
  }
};
