import type { Paint } from '../lang/paint.ts';
import type { PersonId } from '../three/looks.ts';
import type { Real } from '../state/save.ts';

/* ---------------------------------------------------------------- notes */

/** Text may hold **bold**, `code` and {words} of the language. */
export type Block =
  | { b: 'p'; t: string }
  | { b: 'list'; items: string[]; steps?: boolean }
  /** A program in the small language. The student sees it in their own. */
  | { b: 'code'; src: string; out: boolean; cap?: string }
  /** Code exactly as written. */
  | { b: 'raw'; code: string; paint: Paint; file?: string; out?: string; /** What somebody types while it runs. */ input?: string }
  /** Only for students of one language. */
  | { b: 'by'; on: Partial<Record<Real, Block[]>> }
  | { b: 'key'; t: string }
  | { b: 'careful'; t: string }
  | { b: 'table'; head: string[]; rows: string[][] }
  | { b: 'boxes'; label: string; items: [name: string, value: string, type?: string][] }
  | { b: 'flow'; steps: [kind: 'start' | 'do' | 'ask' | 'io', text: string][] }
  | { b: 'row'; label: string; items: string[]; on?: number[] };

export interface Note {
  t: 'note';
  title: string;
  blocks: Block[];
}

/* ---------------------------------------------------------------- tasks */

interface Ask {
  q: string;
  why: string;
}
export type Task =
  /** The first option is the right one. The screen mixes them. */
  | (Ask & { t: 'pick'; options: string[]; show?: Block[] })
  /** What does it print? The right answer is worked out by running it. */
  | (Ask & { t: 'out'; src: string; wrong: string[] })
  /** A short answer to type. */
  | (Ask & { t: 'value'; answers: string[]; show?: Block[]; num?: boolean })
  /** Complete the code: [[right|wrong|wrong]] */
  | (Ask & { t: 'fill'; src: string })
  /** The same for code in one fixed language. `out` is what it does when it is right. */
  | (Ask & { t: 'fillraw'; code: string; paint: Paint; file?: string; out?: string })
  /** Find the mistake: [[right|what stands there|another try]]. Exactly one hole. */
  | (Ask & { t: 'bug'; src: string })
  | (Ask & { t: 'order'; items: string[] })
  | (Ask & { t: 'sort'; bins: [string, string[]][] })
  | (Ask & { t: 'match'; pairs: [string, string][] });
export type Page = Note | Task | Per;
/** A page that is different in every language. */
export interface Per {
  t: 'per';
  on: Record<Real, Note | Task>;
}
export const forLang = (p: Page, lang: Real): Note | Task => (p.t === 'per' ? p.on[lang] : p);

export type Rnd = () => number;
/** A question that is different every time. */
export type Maker = (r: Rnd) => Task;

/* ------------------------------------------------------------- subjects */

export interface Class {
  id: string;
  title: string;
  /** Finishes the sentence "After this class you can". */
  goal: string;
  pages: Page[];
  /** For the reviewer. */
  keys: string[];
  sheet?: string;
}
export type Paper = 'quarter' | 'pad' | 'lab';
export interface Test {
  id: string;
  title: string;
  about: string;
  paper: Paper;
  /** Labs and projects: pages like in a class. They say at once whether it works. */
  pages?: Page[];
  /** Quizzes and exams: so many questions out of a pool. The result comes at the end. */
  pool?: { from: (Task | Maker)[]; n: number };
}
export type Item = { k: 'class'; id: string } | { k: 'test'; id: string };
export interface Course {
  id: string;
  prof: { who: PersonId; name: string; about: string; hello: string };
  classes: Class[];
  tests: Test[];
  /** The order of the term. */
  plan: Item[];
  /** Which marks count how much. Classes are "classes". */
  weights: { name: string; ids: string[] | 'classes'; w: number }[];
  /** For the entrance exam: two questions for every class at the beginning. */
  entrance: { cls: string; tasks: (Task | Maker)[] }[];
}

/* -------------------------------------------------------- short helpers */

export const note = (title: string, ...blocks: (Block | string)[]): Note => ({ t: 'note', title, blocks: blocks.map((x) => (typeof x === 'string' ? { b: 'p', t: x } : x)) });
export const list = (...items: string[]): Block => ({ b: 'list', items });
export const steps = (...items: string[]): Block => ({ b: 'list', items, steps: true });
/** Code and what it prints. */
export const code = (src: string, cap?: string): Block => ({ b: 'code', src, out: true, cap });
/** Code without its output. */
export const quiet = (src: string, cap?: string): Block => ({ b: 'code', src, out: false, cap });
export const raw = (paint: Paint, code: string, more: { file?: string; out?: string; input?: string } = {}): Block => ({ b: 'raw', code, paint, ...more });
export const by = (on: Partial<Record<Real, (Block | string)[]>>): Block => ({ b: 'by', on: Object.fromEntries(Object.entries(on).map(([l, x]) => [l, x!.map((y) => (typeof y === 'string' ? { b: 'p', t: y } : y))])) as Partial<Record<Real, Block[]>> });
export const key = (t: string): Block => ({ b: 'key', t });
export const careful = (t: string): Block => ({ b: 'careful', t });
export const table = (head: string[], ...rows: string[][]): Block => ({ b: 'table', head, rows });
export const boxes = (label: string, ...items: [string, string, string?][]): Block => ({ b: 'boxes', label, items });
export const flow = (...steps: ['start' | 'do' | 'ask' | 'io', string][]): Block => ({ b: 'flow', steps });
export const row = (label: string, items: string[], on?: number[]): Block => ({ b: 'row', label, items, on });

export const pick = (q: string, options: string[], why: string, ...show: Block[]): Task => ({ t: 'pick', q, options, why, show: show.length ? show : undefined });
export const out = (src: string, wrong: string[], why: string, q = 'What does it print?'): Task => ({ t: 'out', q, src, wrong, why });
export const value = (q: string, answer: string | number | (string | number)[], why: string, ...show: Block[]): Task => {
  const answers = [answer].flat().map(String);
  return { t: 'value', q, answers, why, show: show.length ? show : undefined, num: answers.every((a) => /^-?\d+(\.\d+)?$/.test(a)) };
};
export const fill = (q: string, src: string, why: string): Task => ({ t: 'fill', q, src, why });
export const fillraw = (q: string, paint: Paint, code: string, why: string, more: { file?: string; out?: string } = {}): Task => ({ t: 'fillraw', q, code, paint, why, ...more });
export const bug = (q: string, src: string, why: string): Task => ({ t: 'bug', q, src, why });
export const order = (q: string, items: string[], why: string): Task => ({ t: 'order', q, items, why });
export const sort = (q: string, bins: Record<string, string[]>, why: string): Task => ({ t: 'sort', q, bins: Object.entries(bins), why });
export const match = (q: string, pairs: Record<string, string>, why: string): Task => ({ t: 'match', q, pairs: Object.entries(pairs), why });

export const per = (on: Record<Real, Note | Task>): Per => ({ t: 'per', on });

export const int = (r: Rnd, from: number, to: number): number => from + Math.floor(r() * (to - from + 1));
export const one = <T,>(r: Rnd, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;
