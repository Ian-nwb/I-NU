/** Everything in a course that can be run, for the tests and for the real compilers. */
import type { Door } from '../cloud/door.ts';
import type { Paint } from '../lang/paint.ts';
import type { Exercise } from '../lang/term.ts';
import { cut, put } from '../lang/variants.ts';
import type { Real } from '../state/save.ts';
import { servedBy } from '../serve/fill.ts';
import { forLang, huntedBy, type App, type Block, type Course, type Page, type Served, type Session, type Task } from './types.ts';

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
export const ONCE = ['js', 'sh', 'kotlin', 'c', 'dart'] as const;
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
      if (q.t === 'says' && !q.x && !q.serve) add(where, q.paint, lang, q.code, q.options[0]);
      if (q.t === 'fillraw' && !q.db && !q.mongo) add(where, q.paint, lang, put(cut(q.code), []).replaceAll('‖', '|'), q.out);
    }
  return all;
}
/** Gaps in JavaScript, C, Dart and shell code, filled with a wrong word. If one of them still prints the right thing, the question is unfair. */
export function wrongs(c: Course): (FoundRaw & { word: string })[] {
  const pages = [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))];
  return pages.flatMap(({ where, page: q }) => {
    if (q.t !== 'fillraw' || q.out === undefined || q.style || (q.paint !== 'js' && q.paint !== 'sh' && q.paint !== 'c' && q.paint !== 'dart')) return [];
    const { paint, out } = q;
    const gaps = cut(q.code);
    return gaps.holes.flatMap((options, i) => options.slice(1).map((word, k) => ({ where, word, lang: paint, code: put(gaps, gaps.holes.map((_, j) => (j === i ? k + 1 : 0))).replaceAll('‖', '|'), out })));
  });
}
/** Flutter: Dart code that draws something and prints nothing. The analyzer of Dart looks after it, see scripts/check-flutter.ts. */
export function widgets(c: Course): { where: string; code: string; word?: string; style?: boolean }[] {
  const seen = new Set<string>();
  const pages = [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))];
  const all = LANGS.flatMap((lang) =>
    pages.flatMap(({ where, page }): { where: string; code: string; word?: string; style?: boolean }[] => {
      const q = forLang(page, lang);
      const plain = blocksOf(page, lang).flatMap((b) => (b.b === 'raw' && b.paint === 'dart' && b.out === undefined ? [{ where, code: b.code }] : []));
      if (q.t !== 'fillraw' || q.paint !== 'dart' || q.out !== undefined) return plain;
      const gaps = cut(q.code);
      const right = { where, code: put(gaps, []).replaceAll('‖', '|') };
      return [...plain, right, ...gaps.holes.flatMap((options, i) => options.slice(1).map((word, k) => ({ where, word, style: q.style, code: put(gaps, gaps.holes.map((_, j) => (j === i ? k + 1 : 0))).replaceAll('‖', '|') })))];
    }),
  );
  return all.filter((x) => !seen.has(x.code) && seen.add(x.code));
}

/** React apps. `right` is what a question says that they show, `word` a wrong word in a gap: `than` is the app without the mistake. */
export interface FoundApp {
  where: string;
  code: string;
  app: App;
  right?: string;
  log?: boolean;
  word?: string;
  than?: string;
  style?: boolean;
}
export function reacts(c: Course): FoundApp[] {
  const pages = [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))];
  return pages.flatMap(({ where, page: q }): FoundApp[] => {
    const plain = blocksOf(q, 'java').flatMap((b) => (b.b === 'react' ? [{ where, code: b.code, app: b.app }] : b.b === 'try' && b.kind === 'react' ? [{ where, code: b.code, app: b.app ?? {} }] : []));
    if (q.t === 'says' && q.app) return [...plain, { where, code: q.code, app: q.app, right: q.options[0]!, log: q.log }];
    if (q.t !== 'fillraw' || !q.app) return plain;
    const gaps = cut(q.code);
    const than = put(gaps, []);
    return [...plain, { where, code: than, app: q.app }, ...gaps.holes.flatMap((options, i) => options.slice(1).map((word, k) => ({ where, word, than, style: q.style, app: q.app!, code: put(gaps, gaps.holes.map((_, j) => (j === i ? k + 1 : 0))) })))];
  });
}
/** Servers, and what is sent to them. The same as for the apps: `right` is the answer to the last request. */
export interface FoundServer {
  where: string;
  code: string;
  s: Served;
  right?: string;
  word?: string;
  than?: { code: string; s: Served };
  style?: boolean;
}
export function servers(c: Course): FoundServer[] {
  const pages = [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))];
  return pages.flatMap(({ where, page: q }): FoundServer[] => {
    const plain = blocksOf(q, 'java').flatMap((b) => (b.b === 'serve' ? [{ where, code: b.code, s: b.s }] : b.b === 'try' && b.kind === 'serve' ? [{ where, code: b.code, s: b.s ?? {} }] : []));
    if (q.t === 'mend') return plain;
    if (q.t === 'says' && q.hunt) return [...plain, { where, code: huntedBy(q.options[0]!), s: q.serve! }];
    if (q.t === 'says' && q.serve) return [...plain, { where, code: q.code, s: q.serve, right: q.options[0]! }];
    if (q.t !== 'fillraw' || !q.serve) return plain;
    const gaps = cut(q.code);
    const none = gaps.holes.map(() => 0);
    const than = servedBy(q, none);
    return [...plain, { where, ...than }, ...gaps.holes.flatMap((options, i) => options.slice(1).map((word, k) => ({ where, word, than, style: q.style, ...servedBy(q, none.map((_, j) => (j === i ? k + 1 : 0))) })))];
  });
}
/** Rules of Firestore, and who should get in: true, false, or nobody has said it. */
export function doors(c: Course): { where: string; code: string; door: Door; asks: [string, boolean | undefined][]; word?: string; than?: string; style?: boolean }[] {
  const pages = [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))];
  const plain = (t: string) => t.replace(/[`\u2060]/g, '');
  return pages.flatMap(({ where, page: q }) => {
    const all = blocksOf(q, 'java').flatMap((b) => (b.b === 'rules' ? [{ where, code: b.code, door: b.door, asks: (b.door.asks ?? []).map((t): [string, undefined] => [t, undefined]) }] : []));
    if (q.t === 'sort' && q.door) return [...all, { where, code: q.code!, door: q.door, asks: q.bins.flatMap(([, l], i) => l.map((t): [string, boolean] => [plain(t), i === 0])) }];
    if (q.t !== 'fillraw' || !q.door) return all;
    const gaps = cut(q.code);
    const none = gaps.holes.map(() => 0);
    const than = put(gaps, none);
    const asks = (q.door.asks ?? []).map((t): [string, undefined] => [t, undefined]);
    return [...all, { where, code: than, door: q.door, asks }, ...gaps.holes.flatMap((o, i) => o.slice(1).map((word, k) => ({ where, word, than, style: q.style, code: put(gaps, none.map((_, j) => (j === i ? k + 1 : 0))), door: q.door!, asks })))];
  });
}
/** Tests that find a mistake, and some that do not. */
export const hunts = (c: Course): { where: string; bad: string; good: string; right: string; wrong: string[] }[] =>
  [...pagesOf(c), ...c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])))].flatMap(({ where, page: q }) => (q.t === 'says' && q.hunt ? [{ where, bad: q.code, good: q.hunt, right: q.options[0]!, wrong: q.options.slice(1) }] : []));
/** Servers that the student writes. */
export const mends = (c: Course): { where: string; task: Task & { t: 'mend' } }[] => pagesOf(c).flatMap(({ where, page }) => (page.t === 'mend' ? [{ where, task: page }] : []));
/** Whole files of an app, in the order of the pages. Together they have to fit. */
export function apps(c: Course): { id: string; files: { file: string; code: string }[] }[] {
  const all = new Map<string, Map<string, string>>();
  for (const { where, page } of pagesOf(c)) {
    const id = where.replace(/ page .*$/, '');
    const add = (paint: Paint, file: string | undefined, code: string) => {
      if (paint !== 'dart' || !file || !/^(lib|test)\//.test(file)) return;
      all.set(id, (all.get(id) ?? new Map<string, string>()).set(file, code));
    };
    const q = forLang(page, 'java');
    for (const b of blocksOf(page, 'java')) if (b.b === 'raw') add(b.paint, b.file, b.code);
    if (q.t === 'fillraw') add(q.paint, q.file, put(cut(q.code), []).replaceAll('‖', '|'));
  }
  return [...all].filter(([, files]) => files.size > 2).map(([id, files]) => ({ id, files: [...files].map(([file, code]) => ({ file, code })) }));
}
