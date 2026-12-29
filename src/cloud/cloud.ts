/** A small cloud: documents in a tree, people with accounts, rules at the door, and phones that look at it. */
import { Rules, same, Timestamp, type Doc, type Verdict, type Who } from './rules.ts';

type Any = any;
export interface CloudWorld {
  /** Documents by their path: { 'games/g1': { home: 'Kapre' } }. Dates are written like 2026-12-29T10:00:00Z. */
  docs?: Record<string, Doc>;
  /** The text of firestore.rules. Without it, everybody may do everything. */
  rules?: string;
  users?: { uid: string; email?: string; password?: string; name?: string; token?: Doc }[];
  /** Who is signed in at the beginning, on each phone. */
  who?: (string | null)[];
  /** If this is given, questions that need another index fail, as in the real cloud: ['games: court, at desc'] */
  indexes?: string[];
}
export class FirebaseError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    Object.defineProperty(this, 'name', { value: 'FirebaseError', configurable: true });
    Object.defineProperty(this, 'stack', { value: (this.stack ?? '').replace(/^Error/, 'FirebaseError'), configurable: true });
  }
}
export const denied = () => new FirebaseError('permission-denied', 'Missing or insufficient permissions.');

/* ------------------------------------------------------- values */

/** What is only known when it arrives: the time of the server, one more, one more in the list. */
export class Later {
  readonly kind: 'time' | 'add' | 'union' | 'without' | 'gone';
  readonly x: Any;
  constructor(kind: Later['kind'], x?: Any) {
    this.kind = kind;
    this.x = x;
  }
}
export const isMap = (x: unknown): x is Doc => !!x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype;
export const copy = (x: Any): Any => (Array.isArray(x) ? x.map(copy) : isMap(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, copy(v)])) : x instanceof Date ? Timestamp.fromDate(x) : x);
const rank = (x: Any): number => (x === null || x === undefined ? 0 : typeof x === 'boolean' ? 1 : typeof x === 'number' ? 2 : x instanceof Timestamp || x instanceof Date ? 3 : typeof x === 'string' ? 4 : Array.isArray(x) ? 8 : isMap(x) ? 9 : 6);
/** The order of Firestore: first the kind, then the value. */
export function order(a: Any, b: Any): number {
  const [i, j] = [rank(a), rank(b)];
  if (i !== j) return i - j;
  if (i === 0) return 0;
  if (i === 3) return copy(a).toMillis() - copy(b).toMillis();
  if (i === 8) {
    for (let k = 0; k < Math.min(a.length, b.length); k++) if (order(a[k], b[k])) return order(a[k], b[k]);
    return a.length - b.length;
  }
  if (i === 9) return order(Object.entries(a).sort().flat(), Object.entries(b).sort().flat());
  if (i === 6) return String(a.path) < String(b.path) ? -1 : String(a.path) > String(b.path) ? 1 : 0;
  return a < b ? -1 : a > b ? 1 : 0;
}
const at = (d: Doc, path: string): Any => path.split('.').reduce((x: Any, k) => (isMap(x) ? x[k] : undefined), d);
const put = (d: Doc, path: string, v: Any): void => {
  const way = path.split('.');
  let x = d;
  for (const k of way.slice(0, -1)) x = x[k] = isMap(x[k]) ? x[k] : {};
  if (v === undefined) delete x[way.at(-1)!];
  else x[way.at(-1)!] = v;
};

/* ------------------------------------------------------- changes */

export interface Write {
  path: string;
  how: 'set' | 'merge' | 'update' | 'delete';
  data?: Doc;
}
/** The document afterwards. `now` is missing on the phone itself: then the time of the server is not known yet. */
export function apply(old: Doc | undefined, w: Write, now?: number): Doc | undefined {
  if (w.how === 'delete') return undefined;
  const d = w.how === 'set' ? {} : copy(old ?? {});
  const real = (v: Any, was: Any): Any => {
    if (!(v instanceof Later)) return isMap(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, real(x, isMap(was) ? was[k] : undefined)]).filter(([, x]) => x !== undefined)) : copy(v);
    if (v.kind === 'time') return now === undefined ? null : Timestamp.fromMillis(now);
    if (v.kind === 'add') return (typeof was === 'number' ? was : 0) + v.x;
    if (v.kind === 'union') return [...(Array.isArray(was) ? was : []), ...(v.x as Any[]).filter((x, i) => !(Array.isArray(was) ? was : []).some((y: Any) => same(x, y)) && v.x.findIndex((y: Any) => same(x, y)) === i).map(copy)];
    if (v.kind === 'without') return (Array.isArray(was) ? was : []).filter((x: Any) => !(v.x as Any[]).some((y) => same(x, y)));
    return undefined;
  };
  const deep = (x: Doc, way: string): void => {
    for (const [k, v] of Object.entries(x)) {
      const path = way + k;
      if (isMap(v) && Object.keys(v).length) deep(v, `${path}.`);
      else put(d, path, real(v, at(old ?? {}, path)));
    }
  };
  if (w.how === 'merge') deep(w.data!, '');
  else for (const [k, v] of Object.entries(w.data!)) (w.how === 'update' ? put : (y: Doc, f: string, x: Any) => (x === undefined ? undefined : void (y[f] = x)))(d, k, real(v, w.how === 'update' ? at(old ?? {}, k) : old?.[k]));
  return d;
}

/* ----------------------------------------------------- questions */

export type Op = '==' | '!=' | '<' | '<=' | '>' | '>=' | 'in' | 'not-in' | 'array-contains' | 'array-contains-any';
export type Filter = { f: string; op: Op; v: Any } | { any: Filter[] } | { all: Filter[] };
export interface Ask {
  /** games, or games/g1/messages. With `group`, all collections of this name. */
  path: string;
  group?: boolean;
  where: Filter[];
  by: [field: string, down: boolean][];
  limit?: number;
  last?: number;
  from?: { v: Any[]; with: boolean };
  to?: { v: Any[]; with: boolean };
}
export const ID = '__name__';
const valueOf = (path: string, d: Doc, f: string) => (f === ID ? path.split('/').at(-1)! : at(d, f));
function fits(path: string, d: Doc, x: Filter): boolean {
  if ('any' in x) return x.any.some((y) => fits(path, d, y));
  if ('all' in x) return x.all.every((y) => fits(path, d, y));
  const v = valueOf(path, d, x.f);
  const w = x.f === ID && x.v?.id ? x.v.id : x.v;
  if (v === undefined) return false;
  if (x.op === '==') return same(v, copy(w));
  if (x.op === '!=') return v !== null && !same(v, copy(w));
  if (x.op === 'in') return (w as Any[]).some((y) => same(v, copy(y)));
  if (x.op === 'not-in') return v !== null && !(w as Any[]).some((y) => same(v, copy(y)));
  if (x.op === 'array-contains') return Array.isArray(v) && v.some((y) => same(y, copy(w)));
  if (x.op === 'array-contains-any') return Array.isArray(v) && v.some((y) => (w as Any[]).some((z) => same(y, copy(z))));
  if (rank(v) !== rank(w)) return false;
  const c = order(v, w);
  return x.op === '<' ? c < 0 : x.op === '<=' ? c <= 0 : x.op === '>' ? c > 0 : c >= 0;
}
const flat = (x: Filter): { f: string; op: Op; v: Any }[] => ('any' in x ? x.any.flatMap(flat) : 'all' in x ? x.all.flatMap(flat) : [x]);
/** By which fields it is really sorted: a field that is compared comes first, and at the end always the name. */
export function sorting(q: Ask): [string, boolean][] {
  const by = [...q.by];
  const ranges = [...new Set(q.where.flatMap(flat).filter((x) => /^([<>]=?|!=|not-in)$/.test(x.op)).map((x) => x.f))].sort();
  const down = by.at(-1)?.[1] ?? false;
  for (const f of ranges) if (!by.some(([k]) => k === f)) by.push([f, down]);
  return by.some(([f]) => f === ID) ? by : [...by, [ID, down]];
}
/** Those that fit, in the right order. */
export function search(docs: Iterable<[string, Doc]>, q: Ask): [string, Doc][] {
  const deep = q.path.split('/').length + 1;
  const mine = (p: string) => ((w) => (q.group ? w.at(-2) === q.path : w.length === deep && p.startsWith(`${q.path}/`)))(p.split('/'));
  const by = sorting(q);
  const compare = (a: Any[], b: Any[]) => {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const c = order(a[i], b[i]) * (by[i]![1] ? -1 : 1);
      if (c) return c;
    }
    return 0;
  };
  const key = ([p, d]: [string, Doc]) => by.map(([f]) => valueOf(p, d, f));
  let all = [...docs].filter(([p, d]) => mine(p) && q.where.every((x) => fits(p, d, x)) && by.every(([f]) => valueOf(p, d, f) !== undefined));
  all.sort((a, b) => compare(key(a), key(b)));
  if (q.from) all = all.filter((x) => ((c) => (q.from!.with ? c >= 0 : c > 0))(compare(key(x), q.from!.v)));
  if (q.to) all = all.filter((x) => ((c) => (q.to!.with ? c <= 0 : c < 0))(compare(key(x), q.to!.v)));
  if (q.last !== undefined) return all.slice(-q.last);
  return q.limit === undefined ? all : all.slice(0, q.limit);
}
/** One field has its index by itself. For equal and sorted, or two different fields, somebody has to make one. */
export function indexFor(q: Ask): string | undefined {
  const all = q.where.flatMap(flat);
  const equal = [...new Set(all.filter((x) => /^(==|in|array-contains(-any)?)$/.test(x.op)).map((x) => x.f))].filter((f) => f !== ID);
  const rest = sorting(q).filter(([f]) => f !== ID && !equal.includes(f));
  if (!rest.length || (!equal.length && rest.length === 1)) return undefined;
  return `${q.path.split('/').at(-1)}: ${[...equal.sort(), ...rest.map(([f, down]) => (down ? `${f} desc` : f))].join(', ')}`;
}

/* --------------------------------------------------------- cloud */

export interface Clock {
  now: () => number;
  set: (f: () => void, ms: number) => unknown;
}
export interface Person {
  uid: string;
  email: string | null;
  password?: string;
  displayName: string | null;
  token: Doc;
  made: number;
}
const real = (x: Any): Any => (typeof x === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(x) ? Timestamp.fromMillis(Date.parse(x)) : Array.isArray(x) ? x.map(real) : isMap(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, real(v)])) : x);
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export class Cloud {
  readonly docs = new Map<string, Doc>();
  readonly people = new Map<string, Person>();
  readonly rules?: Rules;
  readonly clock: Clock;
  readonly counts = { reads: 0, writes: 0, deletes: 0 };
  readonly #dice: () => number;
  readonly #indexes?: Set<string>;
  readonly #ears = new Set<() => void>();
  constructor(w: CloudWorld, clock: Clock, dice: () => number = Math.random) {
    this.clock = clock;
    this.#dice = dice;
    for (const [k, v] of Object.entries(w.docs ?? {})) this.docs.set(k, real(v) as Doc);
    for (const u of w.users ?? []) this.people.set(u.uid, { uid: u.uid, email: u.email ?? null, password: u.password, displayName: u.name ?? null, token: { ...(u.email ? { email: u.email, email_verified: true } : {}), ...(u.name ? { name: u.name } : {}), ...u.token }, made: clock.now() });
    if (w.rules) this.rules = new Rules(w.rules);
    if (w.indexes) this.#indexes = new Set(w.indexes);
  }
  /** Names like Firestore makes them: 20 letters by chance. */
  name(n = 20): string {
    return Array.from({ length: n }, () => LETTERS[Math.floor(this.#dice() * LETTERS.length)]).join('');
  }
  who(uid: string | null | undefined): Who | null {
    const p = uid ? this.people.get(uid) : undefined;
    return p ? { uid: p.uid, token: p.token } : null;
  }
  hear(f: () => void): () => void {
    this.#ears.add(f);
    return () => this.#ears.delete(f);
  }
  may(method: 'get' | 'list' | 'create' | 'update' | 'delete', path: string, who: Who | null, more: { old?: Doc; next?: Doc; limit?: number; after?: Map<string, Doc | undefined> } = {}): Verdict {
    if (!this.rules) return { ok: true, why: 'There are no rules.' };
    return this.rules.may({ method, path, who, now: this.clock.now(), old: more.old, next: more.next, limit: more.limit, read: (p, after) => (after && more.after?.has(p) ? more.after.get(p) : this.docs.get(p)) });
  }
  get(path: string, who: Who | null): Doc | undefined {
    const d = this.docs.get(path);
    if (!this.may('get', path, who, { old: d }).ok) throw denied();
    this.counts.reads++;
    return d && copy(d);
  }
  /**
   * Rules are no filter: a question is only allowed if it could never find anything that is forbidden.
   * So the rule is also asked about a document of which nothing is known, except what the question itself says.
   */
  find(q: Ask, who: Who | null): [string, Doc][] {
    const missing = this.#indexes && indexFor(q);
    if (missing && !this.#indexes!.has(missing)) throw new FirebaseError('failed-precondition', `The query requires an index. You can create it here: https://console.firebase.google.com/v1/r/project/paliga/firestore/indexes?create_composite=…`);
    const hits = search(this.docs, q);
    if (this.rules) {
      const known: Doc = {};
      for (const x of q.where) if ('f' in x && x.f !== ID && /^(==|<=?|>=?|array-contains)$/.test(x.op)) put(known, x.f, x.op === '==' ? copy(x.v) : x.op === 'array-contains' ? [x.v] : typeof x.v === 'number' ? x.v + (x.op === '<' ? -1 : x.op === '>' ? 1 : 0) : copy(x.v));
      const id = q.where.find((x) => 'f' in x && x.f === ID && x.op === '==') as { v: Any } | undefined;
      const path = `${q.group ? `any/${this.name()}/${q.path}` : q.path}/${id ? (id.v?.id ?? id.v) : this.name()}`;
      const limit = q.limit ?? q.last;
      if (!this.may('list', path, who, { old: known, limit }).ok || hits.some(([p, d]) => !this.may('list', p, who, { old: d, limit }).ok)) throw denied();
    }
    this.counts.reads += Math.max(1, hits.length);
    return hits.map(([p, d]) => [p, copy(d) as Doc]);
  }
  /** All or nothing. */
  commit(all: Write[], who: Who | null, admin = false): void {
    const now = this.clock.now();
    const after = new Map<string, Doc | undefined>();
    for (const w of all) {
      const old = after.has(w.path) ? after.get(w.path) : this.docs.get(w.path);
      if (w.how === 'update' && !old) throw new FirebaseError('not-found', `No document to update: projects/paliga/databases/(default)/documents/${w.path}`);
      after.set(w.path, apply(old, w, now));
    }
    if (!admin) for (const [path, next] of after) {
      const old = this.docs.get(path);
      if (!this.may(!next ? 'delete' : old ? 'update' : 'create', path, who, { old, next, after }).ok) throw denied();
    }
    for (const [path, next] of after) {
      if (next) (this.docs.set(path, next), this.counts.writes++);
      else (this.docs.delete(path), this.counts.deletes++);
    }
    for (const f of [...this.#ears]) f();
  }
}
