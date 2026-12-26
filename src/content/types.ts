import type { Paint } from '../lang/paint.ts';
import type { Look } from '../three/person.ts';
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
  /** Something that a person says or writes: a letter, a customer talking, an offer. It wraps like normal text. */
  | { b: 'said'; t: string }
  /** Only for students of one language. */
  | { b: 'by'; on: Partial<Record<Real, Block[]>> }
  | { b: 'key'; t: string }
  | { b: 'careful'; t: string }
  | { b: 'table'; head: string[]; rows: string[][] }
  | { b: 'boxes'; label: string; items: [name: string, value: string, type?: string][] }
  | { b: 'flow'; steps: [kind: 'start' | 'do' | 'ask' | 'io', text: string][] }
  | { b: 'row'; label: string; items: string[]; on?: number[] }
  /** A question to a database, and what it answers. The database is one of those in db.ts. */
  | { b: 'sql'; q: string; db: string }
  /** A box to write in. It really runs: SQL, JavaScript or a web page. */
  | { b: 'try'; kind: 'sql' | 'js' | 'html'; code: string; db?: string; task: string }
  /** A web page: the code, and next to it what the browser makes of it. */
  | { b: 'web'; html: string; css?: string; js?: string; h?: number; only?: boolean }
  /** A drawing: charts, curves, circles. See draw.ts. */
  | { b: 'draw'; w: number; h: number; svg: string; cap?: string }
  /** Screens of phones, next to each other. See phone.ts. */
  | { b: 'phone'; screens: { name?: string; html: string }[] }
  /** A processor that runs this program step by step. See lang/cpu.ts. `cells` are the parts of the memory to show. */
  | { b: 'cpu'; code: string; mem?: Record<number, number>; cells?: [from: number, to: number]; stack?: boolean }
  /** Boxes and lines: networks, classes, tables, systems. Places are columns and rows, starting at 0. */
  | { b: 'graph'; nodes: Dot[]; edges: Edge[]; cap?: string };

/** [name, text, column, row, look]. A text with a line in the middle (---) becomes a box with a head. */
export type Dot = [id: string, text: string, x: number, y: number, kind?: 'blue' | 'red' | 'gold' | 'round' | 'plain' | 'db'];
export type Edge = [from: string, to: string, text?: string, line?: 'dash' | 'both' | 'none' | 'is'];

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
  | (Ask & { t: 'fillraw'; code: string; paint: Paint; file?: string; out?: string; /** Show the page that it makes. */ web?: { html?: string; css?: string; h?: number }; /** Ask this database. */ db?: string })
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
  /** Questions that only come up in quizzes and exams. */
  quiz?: (Task | Maker)[];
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
  prof: Prof;
  classes: Class[];
  tests: Test[];
  /** The order of the term. */
  plan: Item[];
  /** Which marks count how much. Classes are "classes". */
  weights: { name: string; ids: string[] | 'classes'; w: number }[];
  /** For the entrance exam: two questions for every class at the beginning. */
  entrance?: { cls: string; tasks: (Task | Maker)[] }[];
}
export interface Prof {
  look: Look;
  name: string;
  about: string;
  hello: string;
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
export const said = (t: string): Block => ({ b: 'said', t });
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
export const fillraw = (q: string, paint: Paint, code: string, why: string, more: { file?: string; out?: string; web?: { html?: string; css?: string; h?: number }; db?: string } = {}): Task => ({ t: 'fillraw', q, code, paint, why, ...more });
/** Complete a question to a database, and see the answer. */
export const fillsql = (q: string, db: string, code: string, why: string): Task => ({ t: 'fillraw', q, code, paint: 'sql', why, db });
export const sql = (db: string, q: string): Block => ({ b: 'sql', q, db });
export const tryit = (kind: 'js' | 'html', task: string, code: string): Block => ({ b: 'try', kind, code, task });
export const trysql = (db: string, task: string, code: string): Block => ({ b: 'try', kind: 'sql', code, db, task });
/** Complete a web page, and see it. The code is HTML or CSS; the other half comes in `web`. */
export const fillweb = (q: string, paint: 'html' | 'css' | 'js', code: string, why: string, web: { html?: string; css?: string; h?: number } = {}): Task => ({ t: 'fillraw', q, code, paint, why, web });
export const web = (html: string, css?: string, more: { js?: string; h?: number } = {}): Block => ({ b: 'web', html, css, ...more });
/** Only the picture, without its code. */
export const picture = (html: string, css?: string, h?: number): Block => ({ b: 'web', html, css, h, only: true });
/** A program for the small processor. `mem` is what is in its memory at the start: { 10: [3, 5, 8] } fills the cells 10 to 12. */
export const cpu = (code: string, more: { mem?: Record<number, number[]>; cells?: [number, number]; stack?: boolean } = {}): Block => ({ b: 'cpu', code, ...more, mem: Object.fromEntries(Object.entries(more.mem ?? {}).flatMap(([at, list]) => list.map((n, i) => [Number(at) + i, n]))) });
export const graph = (nodes: Dot[], edges: Edge[], cap?: string): Block => ({ b: 'graph', nodes, edges, cap });
export const bug = (q: string, src: string, why: string): Task => ({ t: 'bug', q, src, why });
export const order = (q: string, items: string[], why: string): Task => ({ t: 'order', q, items, why });
export const sort = (q: string, bins: Record<string, string[]>, why: string): Task => ({ t: 'sort', q, bins: Object.entries(bins), why });
export const match = (q: string, pairs: Record<string, string>, why: string): Task => ({ t: 'match', q, pairs: Object.entries(pairs), why });

export const per = (on: Record<Real, Note | Task>): Per => ({ t: 'per', on });

export const int = (r: Rnd, from: number, to: number): number => from + Math.floor(r() * (to - from + 1));
export const one = <T,>(r: Rnd, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;

/* -------------------------------------------------------- whole subjects */

interface ClassPart {
  part: 'class';
  title: string;
  goal: string;
  pages: Page[];
  keys: string[];
  quiz: (Task | Maker)[];
  sheet?: string;
}
interface LabPart {
  part: 'lab' | 'project';
  title: string;
  about: string;
  pages: Page[];
}
/** One class: pages for everybody, what to remember, and questions that only come up in exams. */
export const lesson = (title: string, goal: string, pages: Page[], keys: string[], quiz: (Task | Maker)[] = [], sheet?: string): ClassPart => ({ part: 'class', title, goal, pages, keys, quiz, sheet });
export const lab = (title: string, about: string, ...pages: Page[]): LabPart => ({ part: 'lab', title, about, pages });
export const project = (title: string, about: string, ...pages: Page[]): LabPart => ({ part: 'project', title, about, pages });

/**
 * In PHP the names of variables get a dollar sign, also in the running text. Commands, tables and tags are not variables.
 * So in subjects with a language of their own, everything between backticks gets an invisible mark that says: leave this alone.
 */
export const LEAVE = '\u2060';
function fixed<T>(x: T): T {
  if (typeof x === 'string') return x.replace(/`([^`]+)`/g, `\`${LEAVE}$1\``) as T;
  if (Array.isArray(x)) return x.map(fixed) as T;
  if (typeof x === 'function') return ((...a: unknown[]) => fixed((x as (...a: unknown[]) => unknown)(...a))) as T;
  if (!x || typeof x !== 'object') return x;
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['code', 'src', 'html', 'css', 'js', 'svg'].includes(k) || (k === 'q' && 'db' in x && 'b' in x) ? v : fixed(v)])) as T;
}

/**
 * Makes a whole term out of classes and labs. Quizzes and exams are set by themselves:
 * a quiz after the first third, the midterm in the middle, a second quiz, and the final at the end.
 */
export function subject(id: string, prof: Prof, written: (ClassPart | LabPart)[], { own = false }: { /** The code in it follows the language of the student. */ own?: boolean } = {}): Course {
  const parts = own ? written : fixed(written);
  const classes: Class[] = [];
  const tests: Test[] = [];
  const plan: Item[] = [];
  const N = parts.filter((p) => p.part === 'class').length;
  const [a, b, c] = [Math.max(2, Math.round(N * 0.3)), Math.round(N * 0.5), Math.round(N * 0.78)];
  /** New questions first, then the ones from class. */
  const exam = (key: string, title: string, paper: Paper, from: number, to: number, most: number) => {
    const some = classes.slice(from, to);
    const pool = [...some.flatMap((k) => k.quiz ?? []), ...some.flatMap((k) => k.pages.filter((p): p is Task => p.t !== 'note' && p.t !== 'per'))];
    const n = Math.min(most, Math.floor(pool.length * 0.75));
    const count = { 8: 'Eight', 9: 'Nine', 10: 'Ten', 15: 'Fifteen', 20: 'Twenty', 25: 'Twenty-five', 30: 'Thirty' }[n] ?? String(n);
    tests.push({ id: `${id}-${key}`, title, about: `${to - from === N ? 'Everything' : `Classes ${from + 1} to ${to}`}. ${count} questions.`, paper, pool: { from: pool, n } });
    plan.push({ k: 'test', id: `${id}-${key}` });
  };
  const labs: string[] = [];
  const projects: string[] = [];
  for (const p of parts) {
    if (p.part === 'class') {
      const { part: _, ...k } = p;
      classes.push({ ...k, id: `${id}${classes.length + 1}` });
      plan.push({ k: 'class', id: `${id}${classes.length}` });
      if (classes.length === a) exam('q1', 'Quiz 1', 'quarter', 0, a, 10);
      if (classes.length === b) exam('mid', 'Midterm exam', 'pad', 0, b, 20);
      if (classes.length === c) exam('q2', 'Quiz 2', 'quarter', b, c, 10);
      continue;
    }
    const mine = p.part === 'lab' ? labs : projects;
    const key = `${id}-${p.part === 'lab' ? `lab${labs.length + 1}` : 'proj'}`;
    mine.push(key);
    tests.push({ id: key, title: p.part === 'lab' ? `Lab ${labs.length}: ${p.title}` : `Project: ${p.title}`, about: p.about, paper: 'lab', pages: p.pages });
    plan.push({ k: 'test', id: key });
  }
  exam('fin', 'Final exam', 'pad', 0, N, 30);
  const weights: Course['weights'] = [
    { name: 'Classes', ids: 'classes', w: labs.length ? 10 : 20 },
    { name: 'Quizzes', ids: [`${id}-q1`, `${id}-q2`], w: labs.length ? 20 : 30 },
    ...(labs.length ? [{ name: 'Labs', ids: labs, w: projects.length ? 10 : 20 }] : []),
    { name: 'Midterm', ids: [`${id}-mid`], w: 25 },
    ...(projects.length ? [{ name: 'Project', ids: projects, w: 10 }] : []),
    { name: 'Final', ids: [`${id}-fin`], w: 25 },
  ];
  // Labs before a quiz stay where they were written, but the exam of the same day comes after them.
  return { id, prof, classes, tests, plan, weights };
}
