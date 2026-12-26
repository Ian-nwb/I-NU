/** Everything in a course that can be run, for the tests and for the real compilers. */
import type { Paint } from '../lang/paint.ts';
import { cut, put } from '../lang/variants.ts';
import type { Real } from '../state/save.ts';
import { forLang, type Block, type Course, type Page, type Task } from './types.ts';

export interface Found {
  where: string;
  src: string;
}
export interface FoundRaw {
  where: string;
  lang: Real | Once;
  code: string;
  out: string;
  input?: string;
}
/** Languages of single subjects. Nobody picks them, so their samples run once, together with TypeScript. */
export const ONCE = ['js', 'sh', 'kotlin'] as const;
export type Once = (typeof ONCE)[number];
const once = (p: Paint): p is Once => (ONCE as readonly string[]).includes(p);
const LANGS: Real[] = ['java', 'ts', 'py', 'go', 'cs', 'php', 'rust'];
export const isTask = (p: Page): p is Task => p.t !== 'note' && p.t !== 'per';

export function pagesOf(c: Course): { where: string; page: Page }[] {
  return [...c.classes.flatMap((k) => k.pages.map((page, i) => ({ where: `${k.id} page ${i + 1}`, page }))), ...c.tests.flatMap((t) => (t.pages ?? []).map((page, i) => ({ where: `${t.id} page ${i + 1}`, page })))];
}
export const blocksOf = (p: Page, lang: Real): Block[] => {
  const q = forLang(p, lang);
  const all = q.t === 'note' ? q.blocks : ((q as { show?: Block[] }).show ?? []);
  return all.flatMap((b) => (b.b === 'by' ? (b.on[lang] ?? []) : [b]));
};

/** Programs in the small language: from notes, from tasks, from the reviewer. Some are only for some languages. */
export function programs(c: Course): (Found & { langs: Real[] })[] {
  const all = new Map<string, Found & { langs: Real[] }>();
  const add = (where: string, src: string, lang: Real) => {
    const old = all.get(where + src);
    if (old) return void (old.langs.includes(lang) || old.langs.push(lang));
    all.set(where + src, { where, src, langs: [lang] });
  };
  for (const lang of LANGS) {
    for (const k of c.classes) if (k.sheet) add(`${k.id} sheet`, k.sheet, lang);
    for (const { where, page } of pagesOf(c)) {
      const q = forLang(page, lang);
      for (const b of blocksOf(page, lang)) if (b.b === 'code') add(where, b.src, lang);
      if (q.t === 'out') add(where, q.src, lang);
      if (q.t === 'fill' || q.t === 'bug') add(where, put(cut(q.src), []), lang);
    }
    c.tests.forEach((t) => t.pool?.from.forEach((x, i) => typeof x !== 'function' && x.t === 'out' && add(`${t.id} ${i}`, x.src, lang)));
  }
  return [...all.values()];
}
/** Real code with a promise about what it prints: in notes, and in tasks when the right words are filled in. */
export function raws(c: Course): FoundRaw[] {
  const seen = new Set<string>();
  const all: FoundRaw[] = [];
  const add = (where: string, paint: Paint, lang: Real, code: string, out?: string, input?: string) => {
    if (out === undefined || (paint !== (lang as Paint) && !(once(paint) && lang === 'ts')) || seen.has(paint + code)) return;
    seen.add(paint + code);
    all.push({ where, lang: once(paint) ? paint : lang, code, out, input });
  };
  for (const lang of LANGS)
    for (const { where, page } of [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))]) {
      const q = forLang(page, lang);
      for (const b of blocksOf(page, lang)) if (b.b === 'raw') add(where, b.paint, lang, b.code, b.out, b.input);
      if (q.t === 'fillraw' && !q.db) add(where, q.paint, lang, put(cut(q.code), []).replaceAll('‖', '|'), q.out);
    }
  return all;
}
