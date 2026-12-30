import type { Paint } from '../lang/paint.ts';
import type { Exercise, Place } from '../lang/term.ts';
import type { LinuxWorld } from '../lang/unix/index.ts';
import type { WinWorld } from '../lang/win/index.ts';
import type { MongoWorld } from '../serve/mongosh.ts';
import type { CloudWorld } from '../cloud/cloud.ts';
import type { Door } from '../cloud/door.ts';
import type { Look } from '../three/person.ts';
import type { Real } from '../state/save.ts';

/* ---------------------------------------------------------------- notes */

/* Text may hold **bold**, `code` and {words} of the language. */

/** What belongs to a short demonstration, on Linux or on Windows. */
interface Told {
  start?: string;
  graph?: boolean;
  cap?: string;
  /** Something goes wrong in it, on purpose. */
  oops?: boolean;
}
export type LinuxSession = LinuxWorld & Told & { win?: undefined; mongo?: undefined };
export type WinSession = WinWorld & Told & { win: true; mongo?: undefined };
export type MongoSession = MongoWorld & Told & { win?: undefined; mongo: true };
export type Session = LinuxSession | WinSession | MongoSession;
/** The machine on which a session takes place. */
export const placeOf = (x: Session): Place & { start?: string } => (x.win ? { kind: 'win', ...x } : x.mongo ? { kind: 'mongo', ...x } : { kind: 'linux', ...x });
/** What belongs to a React app besides its App.jsx. It runs in a small browser of its own, see src/box. */
export interface App {
  /** The main file, if it is not App.jsx. */
  name?: string;
  /** Other files next to it: { 'Card.jsx': '…', 'menu.json': '…', 'card.module.css': '…' } */
  files?: Record<string, string>;
  css?: string;
  /** What the server answers, as text: (url, { method, body, n, say }) => data, or a status, or say(status, data, ms). */
  api?: string;
  /** The address at the beginning. */
  path?: string;
  store?: Record<string, string>;
  /** For the tests: what somebody does, one after the other. 'click Add', 'type Name=Ana', 'wait 500', see tests/hands.ts. */
  act?: string[];
  /** A height of its own, if it should be scrolled. */
  h?: number;
  /** A small Firebase: documents, rules, people. See src/cloud. */
  cloud?: CloudWorld;
  /** A server of its own next to it: the app reaches it with fetch, EventSource, WebSocket and socket.io-client. See src/serve. */
  server?: Served & { code: string };
  /** The page, if a task is about the server behind it. See `fillhost`. */
  page?: string;
  /** It stands for an app on a phone, not for a page in the browser. */
  handy?: true;
  /** The same app on more than one phone, next to each other. The app gets its number as `phone`, beginning at 0. */
  phones?: number;
  /** Whose phones they are. */
  names?: string[];
  /** Something goes wrong in it, on purpose. */
  oops?: boolean;
}
/** What belongs to a server besides its server.js. It runs on a small machine of its own, see src/serve. */
export interface Served {
  /** The file that starts everything, if it is not server.js. */
  name?: string;
  /** Other files next to it: { 'routes/games.js': '…', 'public/index.html': '…' } */
  files?: Record<string, string>;
  env?: Record<string, string>;
  /** What can be sent to it, one after the other. See `read` in src/serve/client.ts. */
  asks?: string[];
  /** A small Firebase next to it. */
  cloud?: CloudWorld;
  /** Documents that are in MongoDB at the beginning. */
  docs?: Record<string, Record<string, unknown>[]>;
  /** Something goes wrong in it, on purpose. */
  oops?: boolean;
}
/** One screen of a phone. `sketch` draws it with a pencil. */
export type Screen = { name?: string; html: string; sketch?: true };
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
  /** A conversation with a language model. */
  | { b: 'chat'; says: [who: string, text: string][]; cap?: string }
  /** A question to a database, and what it answers. The database is one of those in db.ts. */
  | { b: 'sql'; q: string; db: string }
  /** A box to write in. It really runs: SQL, JavaScript or a web page. */
  | { b: 'try'; kind: 'sql' | 'js' | 'html' | 'react' | 'serve'; code: string; db?: string; task: string; app?: App; s?: Served }
  /** A React app: the code, and below it what really comes out. */
  | { b: 'react'; code: string; app: App; only?: boolean }
  /** A server: the code, and below it somebody who sends requests. */
  | { b: 'serve'; code: string; s: Served; only?: boolean }
  /** Rules of Firestore, and people who knock at the door. See src/cloud/door.ts. */
  | { b: 'rules'; code: string; door: Door; only?: boolean }
  /** A web page: the code, and next to it what the browser makes of it. */
  | { b: 'web'; html: string; css?: string; js?: string; h?: number; only?: boolean }
  /** A drawing: charts, curves, circles. See draw.ts. */
  | { b: 'draw'; w: number; h: number; svg: string; cap?: string }
  /** The command line of a switch or a router. It really answers. See lang/term.ts. */
  | { b: 'term'; task: string; x: Exercise }
  /** What somebody types on Linux, and what really comes back. With `graph` also a picture of the commits. */
  | { b: 'shell'; lines: string; x: Session }
  /** Something to play with: controls and a drawing. See toys/kit.ts. */
  | { b: 'toy'; task: string; html: string; css?: string; js: string }
  /** The sensor in the student's own phone. See ui/Feel.tsx. */
  | { b: 'feel' }
  /** Screens of phones, next to each other. See phone.ts. */
  | { b: 'phone'; screens: Screen[] }
  /** A processor that runs this program step by step. See lang/cpu.ts. `cells` are the parts of the memory to show. */
  | { b: 'cpu'; code: string; mem?: Record<number, number>; cells?: [from: number, to: number]; stack?: boolean }
  /** Boxes and lines: networks, classes, tables, systems. Places are columns and rows, starting at 0. */
  | { b: 'graph'; nodes: Dot[]; edges: Edge[]; cap?: string };

/** [name, text, column, row, look]. A text with a line in the middle (---) becomes a box with a head. */
/**
 * `a---b` has two parts with a line between them, like a class. A new line stays in the same part.
 * For UML: actor, oval (use case), ask (decision), start, end, bar (fork and join). For data flows: store.
 */
export type Dot = [id: string, text: string, x: number, y: number, kind?: 'blue' | 'red' | 'gold' | 'round' | 'plain' | 'db' | 'actor' | 'oval' | 'ask' | 'start' | 'end' | 'bar' | 'store'];
/** `is` has the hollow arrow of inheritance, `own` the diamond at the side of the owner. */
export type Edge = [from: string, to: string, text?: string, line?: 'dash' | 'both' | 'none' | 'is' | 'own'];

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
  /** The same for code in one fixed language. The first output is the right one, and check:code runs it. */
  | (Ask & { t: 'says'; code: string; paint: Paint; options: string[]; /** The code is typed on our Linux, and the last line is what we ask for. */ x?: Session; /** What a React app shows. */ app?: App; /** Not the page, but its console. */ log?: boolean; /** What a server answers to the last request. */ serve?: Served; /** The options are tests for this program. This is the program without the mistake. */ hunt?: string })
  /** A short answer to type. */
  | (Ask & { t: 'value'; answers: string[]; show?: Block[]; num?: boolean })
  /** Complete the code: [[right|wrong|wrong]] */
  | (Ask & { t: 'fill'; src: string })
  /** The same for code in one fixed language. `out` is what it does when it is right. */
  | (Ask & { t: 'fillraw'; code: string; paint: Paint; file?: string; out?: string; style?: boolean; /** Show the page that it makes. */ web?: { html?: string; css?: string; h?: number }; /** Ask this database. */ db?: string; /** Run it as a React app. */ app?: App; /** Run it as a server. */ serve?: Served; /** Type it into mongosh. */ mongo?: MongoWorld; /** These are rules, and these people knock. */ door?: Door })
  /** Find the mistake: [[right|what stands there|another try]]. Exactly one hole. */
  | (Ask & { t: 'bug'; src: string })
  | (Ask & { t: 'order'; items: string[] })
  | (Ask & { t: 'sort'; bins: [string, string[]][]; /** Who may what? The rules decide. */ code?: string; door?: Door })
  | (Ask & { t: 'match'; pairs: [string, string][] })
  /** Do it yourself, at a command line. Only in classes and labs, not in exams. */
  | (Ask & { t: 'do'; x: Exercise })
  /** Write or repair a server by hand. It is done when it answers everything in `want` like this. See `fits` in src/serve/client.ts. */
  | (Ask & { t: 'mend'; code: string; /** Which file it is, if not the one that starts. */ file?: string; s: Served; want: [ask: string, answer: string][]; hints: string[]; way: string; /** No server, but rules of Firestore. Then the answer is yes or no. */ door?: Door; /** No server, but tests: they have to pass with the first program, and to fail with all the others. */ trap?: [name: string, files: Record<string, string>][] });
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
/** A conversation: chat('you: …', 'ai: …', 'system: …', 'tool: …'). Other names are people: chat('you: …', 'ana: …') */
export const chat = (...says: string[]): Block => ({ b: 'chat', says: says.map((s) => [/^\w+/.exec(s)![0], s.replace(/^\w+: ?/, '')]) });
export const by = (on: Partial<Record<Real, (Block | string)[]>>): Block => ({ b: 'by', on: Object.fromEntries(Object.entries(on).map(([l, x]) => [l, x!.map((y) => (typeof y === 'string' ? { b: 'p', t: y } : y))])) as Partial<Record<Real, Block[]>> });
export const key = (t: string): Block => ({ b: 'key', t });
export const careful = (t: string): Block => ({ b: 'careful', t });
export const table = (head: string[], ...rows: string[][]): Block => ({ b: 'table', head, rows });
export const boxes = (label: string, ...items: [string, string, string?][]): Block => ({ b: 'boxes', label, items });
export const flow = (...steps: ['start' | 'do' | 'ask' | 'io', string][]): Block => ({ b: 'flow', steps });
export const row = (label: string, items: string[], on?: number[]): Block => ({ b: 'row', label, items, on });

export const pick = (q: string, options: string[], why: string, ...show: Block[]): Task => ({ t: 'pick', q, options, why, show: show.length ? show : undefined });
export const out = (src: string, wrong: string[], why: string, q = 'What does it print?'): Task => ({ t: 'out', q, src, wrong, why });
/** The app that belongs to a piece of code: mostly the page itself, sometimes the server behind it. */
export const inApp = (app: App, code: string): App & { code: string } => (app.page === undefined ? { ...app, code } : { ...app, code: app.page, server: { ...app.server, code } });
/** What does this print? `right` is what the real thing prints; npm run check:code looks after it. */
export const prints = (paint: Paint, code: string, right: string, wrong: string[], why: string, q = 'What does it print?'): Task => ({ t: 'says', q, code, paint, options: [right, ...wrong], why });
export const value = (q: string, answer: string | number | (string | number)[], why: string, ...show: Block[]): Task => {
  const answers = [answer].flat().map(String);
  return { t: 'value', q, answers, why, show: show.length ? show : undefined, num: answers.every((a) => /^-?\d+(\.\d+)?$/.test(a)) };
};
export const fill = (q: string, src: string, why: string): Task => ({ t: 'fill', q, src, why });
export const fillraw = (q: string, paint: Paint, code: string, why: string, more: { file?: string; out?: string; /** The other words would run, too, but the question asks for the better one. */ style?: boolean; web?: { html?: string; css?: string; h?: number }; db?: string } = {}): Task => ({ t: 'fillraw', q, code, paint, why, ...more });
/** Complete a question to a database, and see the answer. */
export const fillsql = (q: string, db: string, code: string, why: string): Task => ({ t: 'fillraw', q, code, paint: 'sql', why, db });
export const sql = (db: string, q: string): Block => ({ b: 'sql', q, db });
export const tryit = (kind: 'js' | 'html', task: string, code: string): Block => ({ b: 'try', kind, code, task });
export const trysql = (db: string, task: string, code: string): Block => ({ b: 'try', kind: 'sql', code, db, task });
/** Complete a web page, and see it. The code is HTML or CSS; the other half comes in `web`. */
export const fillweb = (q: string, paint: 'html' | 'css' | 'js', code: string, why: string, web: { html?: string; css?: string; h?: number } = {}): Task => ({ t: 'fillraw', q, code, paint, why, web });
export const web = (html: string, css?: string, more: { js?: string; h?: number } = {}): Block => ({ b: 'web', html, css, ...more });
/** A React app. Its code stands above it, and it really runs. */
export const react = (code: string, app: App = {}): Block => ({ b: 'react', code, app });
/** Only the app, without its code. */
export const app = (code: string, more: App = {}): Block => ({ b: 'react', code, app: more, only: true });
/** A box to write a React app in. */
export const tryreact = (task: string, code: string, more: App = {}): Block => ({ b: 'try', kind: 'react', code, task, app: more });
/** Complete a React app, and see it run. The wrong words have to lead to something else; the tests do what stands in `act`. */
export const fillreact = (q: string, code: string, why: string, more: App & { style?: boolean; file?: string } = {}): Task => {
  const { style, file = more.name ?? 'App.jsx', ...rest } = more;
  return { t: 'fillraw', q, code, paint: 'jsx', why, file, style, app: rest };
};
/** Complete the server behind a page, and see the page work. */
export const fillhost = (q: string, code: string, why: string, page: string, more: App & { style?: boolean } = {}): Task => {
  const { style, ...rest } = more;
  return { t: 'fillraw', q, code, paint: 'js', why, file: 'server.js', style, app: { ...rest, page } };
};
/** A server that really runs. `asks` are the requests that one can send. */
export const serve = (code: string, s: Served = {}): Block => ({ b: 'serve', code, s });
/** Only the requests and the answers, without the code. */
export const served = (code: string, s: Served = {}): Block => ({ b: 'serve', code, s, only: true });
/** A box to write a server in. */
export const tryserve = (task: string, code: string, s: Served = {}): Block => ({ b: 'try', kind: 'serve', code, task, s });
/** Complete a server, and send requests to it. The wrong words have to lead to other answers to `asks`. */
export const fillserve = (q: string, code: string, why: string, more: Served & { style?: boolean; file?: string; /** Fill the gaps of this file, not of the one that starts. */ } = {}): Task => {
  const { style, file = more.name ?? 'server.js', ...s } = more;
  return { t: 'fillraw', q, code, paint: 'js', why, file, style, serve: s };
};
/** What does this server answer to the last request? Like: 404 {"error":"No such game"} */
export const answers = (q: string, code: string, asks: string | string[], right: string, wrong: string[], why: string, more: Served = {}): Task => ({ t: 'says', q, code, paint: 'js', options: [right, ...wrong], why, serve: { ...more, asks: [asks].flat() } });
/** What does this program print? With the packages of a server, or of Firebase. */
export const tells = (q: string, code: string, right: string, wrong: string[], why: string, more: Served = {}): Task => ({ t: 'says', q, code, paint: 'js', options: [right, ...wrong], why, serve: more });
/**
 * Write a part of a server by hand. `want` is asked one after the other: ['GET /games/9', '404 {"error":"…"}'], and … stands for anything.
 * The solution is the whole file, or only what changes: [[old, new], …].
 */
const changed = (code: string, way: [string, string][]): string =>
  way.reduce((all, [from, to]) => {
    if (all.split(from).length !== 2) throw new Error(`This does not stand there exactly once: ${from}`);
    return all.replace(from, () => to);
  }, code);
/** A file with one test in it, for `hunt`. */
export const huntedBy = (line: string): string => `import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('the test from above', async () => {
  ${line.split('\n').join('\n  ')}
});`;
/** Which of these tests would have found the mistake? Only the right one fails with this code, and it passes when the code is repaired. */
export const hunt = (q: string, code: string, repair: [string, string][], right: string, wrong: string[], why: string): Task => ({ t: 'says', q, code, paint: 'js', options: [right, ...wrong], why, hunt: changed(code, repair), serve: { name: 'app.test.js', files: { 'app.js': code }, oops: true } });
/** Write tests that find every one of these mistakes: { 'Everybody may read it': [[old, new]] }. With the good program, they pass. */
export const trap = (q: string, code: string, way: string, good: string, bad: Record<string, [string, string][]>, hints: string[], why: string): Task => ({ t: 'mend', q, code, way, hints, why, want: [], s: { name: 'app.test.js', files: { 'app.js': good } }, trap: [['The good server', { 'app.js': good }], ...Object.entries(bad).map(([k, w]): [string, Record<string, string>] => [k, { 'app.js': changed(good, w) }])] });
export const mend = (q: string, code: string, want: [ask: string, answer: string][], way: string | [string, string][], hints: string[], why: string, more: Served & { file?: string } = {}): Task => {
  const { file, ...s } = more;
  const whole = typeof way === 'string' ? way : changed(code, way);
  return { t: 'mend', q, code, file, s, want, hints, way: whole, why };
};
/** What does this app show, after what stands in `act`? With `log`: what stands in its console? */
export const shows = (q: string, code: string, right: string, wrong: string[], why: string, more: App & { log?: boolean } = {}): Task => {
  const { log, ...rest } = more;
  return { t: 'says', q, code, paint: 'jsx', options: [right, ...wrong], why, app: rest, log };
};
/** Only the picture, without its code. */
export const picture = (html: string, css?: string, h?: number): Block => ({ b: 'web', html, css, h, only: true });
/** A program for the small processor. `mem` is what is in its memory at the start: { 10: [3, 5, 8] } fills the cells 10 to 12. */
export const cpu = (code: string, more: { mem?: Record<number, number[]>; cells?: [number, number]; stack?: boolean } = {}): Block => ({ b: 'cpu', code, ...more, mem: Object.fromEntries(Object.entries(more.mem ?? {}).flatMap(([at, list]) => list.map((n, i) => [Number(at) + i, n]))) });
export const graph = (nodes: Dot[], edges: Edge[], cap?: string): Block => ({ b: 'graph', nodes, edges, cap });
export const bug = (q: string, src: string, why: string): Task => ({ t: 'bug', q, src, why });
export const order = (q: string, items: string[], why: string): Task => ({ t: 'order', q, items, why });
export const sort = (q: string, bins: Record<string, string[]>, why: string): Task => ({ t: 'sort', q, bins: Object.entries(bins), why });
export const match = (q: string, pairs: Record<string, string>, why: string): Task => ({ t: 'match', q, pairs: Object.entries(pairs), why });

/** The real sensor of the student's phone. */
export const feel: Block = { b: 'feel' };
/** A command line to look around in, without a mark. */
export const term = (task: string, x: Exercise): Block => ({ b: 'term', task, x });
/** A short session on Linux, with the real answers. `start` has been typed before, and is not shown. */
export const shell = (lines: string, x: Partial<LinuxSession> = {}): Block => ({ b: 'shell', lines, x: { name: 'laptop', ...x } });
/** The same in PowerShell, on a Windows server. */
export const pwsh = (lines: string, x: Partial<WinSession> = {}): Block => ({ b: 'shell', lines, x: { name: 'SRV1', ...x, win: true } });
/** Only the picture of the commits that these commands make. */
export const commits = (start: string, cap?: string, x: Partial<LinuxSession> = {}): Block => ({ b: 'shell', lines: '', x: { name: 'laptop', graph: true, start, cap, ...x } });
/** What does our Linux answer to the last line? The test knows whether it is right. */
export const asks = (lines: string, right: string, wrong: string[], why: string, x: Partial<LinuxSession> = {}, q = 'What does it print?'): Task => ({ t: 'says', q, code: lines, paint: 'sh', options: [right, ...wrong], why, x: { name: 'laptop', ...x } });
/** What does our PowerShell answer to the last line? */
export const askps = (lines: string, right: string, wrong: string[], why: string, x: Partial<WinSession> = {}, q = 'What does it print?'): Task => ({ t: 'says', q, code: lines, paint: 'ps1', options: [right, ...wrong], why, x: { name: 'SRV1', ...x, win: true } });
/** Rules of Firestore, and what they say to the people in front of the door. */
export const rules = (code: string, door: Door): Block => ({ b: 'rules', code, door });
/** Complete the rules. The wrong words have to let somebody in, or send somebody away. */
export const fillrules = (q: string, code: string, why: string, door: Door): Task => ({ t: 'fillraw', q, code, paint: 'rules', file: 'firestore.rules', why, door });
/** Who may do what? */
export const askdoor = (q: string, code: string, yes: string[], no: string[], why: string, door: Door = {}): Task => ({ t: 'sort', q, why, bins: [['allowed', yes.map((x) => `\`${x}\``)], ['denied', no.map((x) => `\`${x}\``)]], code, door });
/** Write rules, until everybody gets the right answer: ['joy get games/g1', 'yes'] */
export const mendrules = (q: string, code: string, want: [ask: string, answer: 'yes' | 'no'][], way: [string, string][] | string, hints: string[], why: string, door: Door): Task => ({ ...(mend(q, code, want, way, hints, why, { file: 'firestore.rules' }) as Task & { t: 'mend' }), door });
/** What somebody types into the shell of MongoDB, and what really comes back. */
export const mongo = (lines: string, x: Omit<MongoSession, 'mongo'>): Block => ({ b: 'shell', lines, x: { ...x, mongo: true } });
/** What does MongoDB answer to the last line? */
export const asksdb = (lines: string, right: string, wrong: string[], why: string, x: Omit<MongoSession, 'mongo'>, q = 'What comes back?'): Task => ({ t: 'says', q, code: lines, paint: 'js', options: [right, ...wrong], why, x: { ...x, mongo: true } });
/** Complete a question to MongoDB. The wrong words have to find something else. */
export const fillmongo = (q: string, code: string, why: string, x: MongoWorld): Task => ({ t: 'fillraw', q, code, paint: 'js', why, mongo: x });
/** An exercise in the shell of MongoDB. */
export const mongosh = (x: MongoWorld & Omit<Exercise, 'kind' | 'name' | keyof MongoWorld>): Exercise => ({ kind: 'mongo', ...x }) as Exercise;
/** An exercise on Linux. */
export const linux = (x: Partial<LinuxWorld> & Omit<Exercise, 'kind' | 'name' | keyof LinuxWorld>): Exercise => ({ kind: 'linux', name: 'laptop', ...x }) as Exercise;
/** An exercise in PowerShell, on a Windows server. */
export const windows = (x: Partial<WinWorld> & Omit<Exercise, 'kind' | 'name' | keyof WinWorld>): Exercise => ({ kind: 'win', name: 'SRV1', ...x }) as Exercise;
/** The same as a task: it is done when all goals are reached. */
export const cli = (q: string, x: Exercise, why: string): Task => ({ t: 'do', q, x, why });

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
  // The same for {true} or {name}: in a code of its own, that is no word to be translated.
  if (typeof x === 'string') return x.replace(/`([^`]+)`/g, (_, code: string) => `\`${LEAVE}${code.replace(/\{(?=\w+\})/g, `{${LEAVE}`)}\``) as T;
  if (Array.isArray(x)) return x.map(fixed) as T;
  if (typeof x === 'function') return ((...a: unknown[]) => fixed((x as (...a: unknown[]) => unknown)(...a))) as T;
  if (!x || typeof x !== 'object') return x;
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['code', 'src', 'html', 'css', 'js', 'svg', 'x', 'app', 's', 'serve', 'way', 'want', 'mongo', 'door'].includes(k) || (k === 'q' && 'db' in x && 'b' in x) ? v : fixed(v)])) as T;
}

/** Further pages and questions for classes, by the number of the class in its subject: { 1: further([…]) }. */
export type More = Record<number, { pages: Page[]; quiz: (Task | Maker)[] }>;
export const further = (pages: Page[], ...quiz: (Task | Maker)[]): More[number] => ({ pages, quiz });
/** The new pages stand behind the old ones, so that nobody who is in the middle of a class loses the place. */
function grown(written: (ClassPart | LabPart)[], more: More): (ClassPart | LabPart)[] {
  let n = 0;
  const all = written.map((p) => {
    if (p.part !== 'class') return p;
    const x = more[++n];
    return x ? { ...p, pages: [...p.pages, ...x.pages], quiz: [...p.quiz, ...x.quiz] } : p;
  });
  const lost = Object.keys(more).filter((k) => +k < 1 || +k > n);
  if (lost.length) throw new Error(`There is no class ${lost.join(', ')}`);
  return all;
}

/**
 * Makes a whole term out of classes and labs. Quizzes and exams are set by themselves:
 * a quiz after the first third, the midterm in the middle, a second quiz, and the final at the end.
 */
export function subject(id: string, prof: Prof, written: (ClassPart | LabPart)[], { own = false, more = {} }: { /** The code in it follows the language of the student. */ own?: boolean; /** Further pages for some of the classes. */ more?: More } = {}): Course {
  const full = grown(written, more);
  const parts = own ? full : fixed(full);
  const classes: Class[] = [];
  const tests: Test[] = [];
  const plan: Item[] = [];
  const N = parts.filter((p) => p.part === 'class').length;
  const [a, b, c] = [Math.max(2, Math.round(N * 0.3)), Math.round(N * 0.5), Math.round(N * 0.78)];
  /** New questions first, then the ones from class. */
  const exam = (key: string, title: string, paper: Paper, from: number, to: number, most: number) => {
    const some = classes.slice(from, to);
    const pool = [...some.flatMap((k) => k.quiz ?? []), ...some.flatMap((k) => k.pages.filter((p): p is Task => p.t !== 'note' && p.t !== 'per' && p.t !== 'do' && p.t !== 'mend'))];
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
