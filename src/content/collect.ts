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
  lang: Real;
  code: string;
  out: string;
  input?: string;
}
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

/** Programs in the small language: from notes, from tasks, from the reviewer. */
export function programs(c: Course): Found[] {
  const all: Found[] = c.classes.flatMap((k) => (k.sheet ? [{ where: `${k.id} sheet`, src: k.sheet }] : []));
  for (const { where, page } of pagesOf(c)) {
    for (const b of blocksOf(page, 'java')) if (b.b === 'code') all.push({ where, src: b.src });
    if (page.t === 'out') all.push({ where, src: page.src });
    if (page.t === 'fill' || page.t === 'bug') all.push({ where, src: put(cut(page.src), []) });
  }
  return all;
}
/** Real code with a promise about what it prints. */
export function raws(c: Course): FoundRaw[] {
  const seen = new Set<string>();
  return LANGS.flatMap((lang) =>
    pagesOf(c).flatMap(({ where, page }) =>
      blocksOf(page, lang).flatMap((b) => {
        if (b.b !== 'raw' || b.out === undefined || b.paint !== (lang as Paint)) return [];
        const id = lang + b.code;
        if (seen.has(id)) return [];
        seen.add(id);
        return [{ where, lang, code: b.code, out: b.out, input: b.input }];
      }),
    ),
  );
}
