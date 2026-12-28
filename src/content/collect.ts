/** Everything in a course that can be run, for the tests and for the real compilers. */
import type { Paint } from '../lang/paint.ts';
import type { Exercise } from '../lang/term.ts';
import { cut, put } from '../lang/variants.ts';
import type { Real } from '../state/save.ts';
import { forLang, type Block, type Course, type Page, type Session, type Task } from './types.ts';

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
export const ONCE = ['js', 'sh', 'kotlin', 'c'] as const;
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

/** Sessions on our Linux that stand in the notes, and questions about them: what is typed, and what should come out in the end. */
export function sessions(c: Course): { where: string; x: Session; lines: string; right?: string }[] {
  return pagesOf(c).flatMap(({ where, page }) => {
    const all = blocksOf(page, 'java').flatMap((b) => (b.b === 'shell' ? [{ where, x: b.x, lines: b.lines }] : []));
    return page.t === 'says' && page.x ? [...all, { where, x: page.x, lines: page.code, right: page.options[0]! }] : all;
  });
}
/** Everything that somebody does at a command line. */
export function exercises(c: Course): { where: string; x: Exercise }[] {
  return pagesOf(c).flatMap(({ where, page }) => {
    const all = blocksOf(page, 'java').flatMap((b) => (b.b === 'term' ? [{ where, x: b.x }] : []));
    return page.t === 'do' ? [...all, { where, x: page.x }] : all;
  });
}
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
      if (q.t === 'says' && !q.x) add(where, q.paint, lang, q.code, q.options[0]);
      if (q.t === 'fillraw' && !q.db) add(where, q.paint, lang, put(cut(q.code), []).replaceAll('‖', '|'), q.out);
    }
  return all;
}
/** Gaps in JavaScript, C and shell code, filled with a wrong word. If one of them still prints the right thing, the question is unfair. */
export function wrongs(c: Course): (FoundRaw & { word: string })[] {
  const pages = [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))];
  return pages.flatMap(({ where, page: q }) => {
    if (q.t !== 'fillraw' || q.out === undefined || q.style || (q.paint !== 'js' && q.paint !== 'sh' && q.paint !== 'c')) return [];
    const { paint, out } = q;
    const gaps = cut(q.code);
    return gaps.holes.flatMap((options, i) => options.slice(1).map((word, k) => ({ where, word, lang: paint, code: put(gaps, gaps.holes.map((_, j) => (j === i ? k + 1 : 0))).replaceAll('‖', '|'), out })));
  });
}
