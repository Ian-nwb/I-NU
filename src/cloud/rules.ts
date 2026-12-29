/**
 * Security rules of Firestore: reads them, and says who may do what. In truth this happens at Google, before any
 * document is touched. Here it happens in the lesson, and it also says which line has decided.
 */
type Any = any;
export type Doc = Record<string, Any>;
/** A moment in time, as Firestore writes it. */
export class Timestamp {
  readonly seconds: number;
  readonly nanoseconds: number;
  constructor(seconds: number, nanoseconds = 0) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
  static fromMillis(ms: number): Timestamp {
    return new Timestamp(Math.floor(ms / 1000), Math.round((ms - Math.floor(ms / 1000) * 1000) * 1e6));
  }
  static fromDate(d: Date): Timestamp {
    return Timestamp.fromMillis(d.getTime());
  }
  /** Set anew by the box, so that `now` is the time of its clock. */
  static clock: () => number = () => Date.now();
  static now(): Timestamp {
    return Timestamp.fromMillis(Timestamp.clock());
  }
  toMillis(): number {
    return this.seconds * 1000 + this.nanoseconds / 1e6;
  }
  toDate(): Date {
    return new Date(this.toMillis());
  }
  isEqual(x: Timestamp): boolean {
    return x.seconds === this.seconds && x.nanoseconds === this.nanoseconds;
  }
  valueOf(): string {
    return `${String(this.seconds + 62135596800).padStart(12, '0')}.${String(this.nanoseconds).padStart(9, '0')}`;
  }
  toJSON(): object {
    return { seconds: this.seconds, nanoseconds: this.nanoseconds };
  }
  toString(): string {
    return `Timestamp(seconds=${this.seconds}, nanoseconds=${this.nanoseconds})`;
  }
}

/* ------------------------------------------------------------ the words */

interface Tok {
  k: 'name' | 'num' | 'text' | 'op' | 'end';
  t: string;
  at: number;
}
export class RulesError extends Error {
  readonly line: number;
  constructor(line: number, text: string) {
    super(text);
    this.line = line;
  }
}
const lineAt = (s: string, at: number) => s.slice(0, at).split('\n').length;
function words(s: string): Tok[] {
  const out: Tok[] = [];
  const r = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|([A-Za-z_][\w]*)|(\d+(?:\.\d+)?)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")|(=\*\*|&&|\|\||==|!=|<=|>=|\$\(|[{}()[\].,:;?!<>+\-*/%=])/gy;
  for (let i = 0; i < s.length; ) {
    r.lastIndex = i;
    const m = r.exec(s);
    if (!m) throw new RulesError(lineAt(s, i), `Unexpected '${s[i]}'.`);
    if (m[1]) out.push({ k: 'name', t: m[1], at: i });
    else if (m[2]) out.push({ k: 'num', t: m[2], at: i });
    else if (m[3]) out.push({ k: 'text', t: m[3].slice(1, -1).replace(/\\(.)/g, (_, c: string) => ({ n: '\n', t: '\t' })[c] ?? c), at: i });
    else if (m[4]) out.push({ k: 'op', t: m[4], at: i });
    i += m[0].length;
  }
  return [...out, { k: 'end', t: 'the end', at: s.length }];
}

/* ------------------------------------------------------------- the tree */

interface Env {
  vars: Map<string, Any>;
  up?: Env;
  world: World;
}
type Run = (e: Env) => Any;
interface World {
  request: Any;
  resource: Any;
  read: (path: string, after?: boolean) => Doc | undefined;
}
interface Allow {
  can: string[];
  line: number;
  when?: Run;
}
interface Func {
  params: string[];
  lets: [string, Run][];
  body: Run;
}
interface Match {
  path: { text?: string; name?: string; rest?: boolean }[];
  allows: Allow[];
  inside: Match[];
  funcs: Map<string, Func>;
  up?: Match;
}
const CAN: Record<string, string[]> = { read: ['get', 'list'], write: ['create', 'update', 'delete'], get: ['get'], list: ['list'], create: ['create'], update: ['update'], delete: ['delete'] };

/** Something in a rule that cannot be computed. Then the answer is no. */
class Stop extends Error {}
const kind = (x: Any): string =>
  x === null ? 'null' : typeof x === 'string' ? 'string' : typeof x === 'boolean' ? 'bool' : typeof x === 'number' ? (Number.isInteger(x) ? 'int' : 'float') : Array.isArray(x) ? 'list' : x instanceof Set ? 'set' : x instanceof Timestamp || x instanceof Date ? 'timestamp' : x instanceof Span ? 'duration' : x instanceof Way ? 'path' : x instanceof Diff ? 'map_diff' : 'map';
class Span {
  readonly ms: number;
  constructor(ms: number) {
    this.ms = ms;
  }
}
class Way {
  readonly path: string;
  constructor(path: string) {
    this.path = path;
  }
}
class Diff {
  readonly added: string[];
  readonly removed: string[];
  readonly changed: string[];
  readonly same: string[];
  constructor(a: Doc, b: Doc) {
    this.added = Object.keys(a).filter((k) => !(k in b));
    this.removed = Object.keys(b).filter((k) => !(k in a));
    this.changed = Object.keys(a).filter((k) => k in b && !same(a[k], b[k]));
    this.same = Object.keys(a).filter((k) => k in b && same(a[k], b[k]));
  }
}
const time = (x: Any): number => (x instanceof Date ? x.getTime() : (x as Timestamp).toMillis());
export function same(a: Any, b: Any): boolean {
  if (a === b) return true;
  if (kind(a) === 'timestamp' && kind(b) === 'timestamp') return time(a) === time(b);
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((x) => [...b].some((y) => same(x, y)));
  if (a instanceof Way && b instanceof Way) return a.path === b.path;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (kind(a) === 'map' && kind(b) === 'map') return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return false;
}
const list = (x: Any): Any[] => (x instanceof Set ? [...x] : Array.isArray(x) ? x : fail(`Unsupported operation error. Received: ${kind(x)}. Expected: list.`));
function fail(text: string): never {
  throw new Stop(text);
}
const has = (l: Any, x: Any) => list(l).some((y) => same(x, y));

/** What can be called on a value. */
function call(x: Any, f: string, a: Any[]): Any {
  const k = kind(x);
  const none = (): never => fail(`Function not found error: Name: [${f}].`);
  if (k === 'null') return fail('Null value error.');
  if (f === 'size') return k === 'string' ? [...x].length : k === 'list' ? x.length : k === 'set' ? x.size : k === 'map' ? Object.keys(x).length : none();
  if (k === 'string') {
    if (f === 'matches') return new RegExp(`^(?:${a[0]})$`).test(x);
    if (f === 'lower') return x.toLowerCase();
    if (f === 'upper') return x.toUpperCase();
    if (f === 'trim') return x.trim();
    if (f === 'split') return x.split(new RegExp(a[0]));
    if (f === 'replace') return x.replace(new RegExp(a[0], 'g'), a[1]);
    return none();
  }
  if (k === 'list' || k === 'set') {
    if (f === 'hasAny') return list(a[0]).some((y) => has(x, y));
    if (f === 'hasAll') return list(a[0]).every((y) => has(x, y));
    if (f === 'hasOnly') return list(x).every((y) => has(a[0], y));
    if (f === 'toSet') return new Set(x);
    if (f === 'join') return list(x).join(a[0]);
    if (f === 'concat') return [...list(x), ...list(a[0])];
    if (f === 'removeAll') return list(x).filter((y) => !has(a[0], y));
    if (f === 'difference') return new Set([...x].filter((y) => !has(a[0], y)));
    if (f === 'intersection') return new Set([...x].filter((y) => has(a[0], y)));
    if (f === 'union') return new Set([...x, ...list(a[0])]);
    return none();
  }
  if (k === 'timestamp') {
    const d = new Date(time(x));
    if (f === 'toMillis') return time(x);
    if (f === 'year') return d.getUTCFullYear();
    if (f === 'month') return d.getUTCMonth() + 1;
    if (f === 'day') return d.getUTCDate();
    if (f === 'hours') return d.getUTCHours();
    if (f === 'minutes') return d.getUTCMinutes();
    if (f === 'dayOfWeek') return d.getUTCDay() || 7;
    if (f === 'date') return new Date(Math.floor(time(x) / 86_400_000) * 86_400_000);
    return none();
  }
  if (k === 'duration') return f === 'seconds' ? Math.floor(x.ms / 1000) : none();
  if (k === 'map_diff') {
    const d = x as Diff;
    if (f === 'affectedKeys') return new Set([...d.added, ...d.removed, ...d.changed]);
    if (f === 'addedKeys') return new Set(d.added);
    if (f === 'removedKeys') return new Set(d.removed);
    if (f === 'changedKeys') return new Set(d.changed);
    if (f === 'unchangedKeys') return new Set(d.same);
    return none();
  }
  if (k === 'map') {
    if (f === 'keys') return new Set(Object.keys(x));
    if (f === 'values') return Object.values(x);
    if (f === 'diff') return new Diff(x, a[0]);
    if (f === 'get') {
      let y: Any = x;
      for (const p of Array.isArray(a[0]) ? a[0] : [a[0]]) {
        if (kind(y) !== 'map' || !(p in y)) return a[1];
        y = y[p];
      }
      return y;
    }
  }
  return none();
}
const field = (x: Any, f: string): Any => {
  if (x === null) return fail('Null value error.');
  if (kind(x) !== 'map') return fail(`Property ${f} is undefined on ${kind(x) === 'map' ? 'object' : kind(x)}.`);
  return f in x ? x[f] : fail(`Property ${f} is undefined on object.`);
};
const MS: Record<string, number> = { w: 604_800_000, d: 86_400_000, h: 3_600_000, m: 60_000, s: 1000, ms: 1 };

class Parser {
  readonly #s: string;
  readonly #t: Tok[];
  #i = 0;
  constructor(s: string) {
    this.#s = s;
    this.#t = words(s);
  }
  get #now(): Tok {
    return this.#t[this.#i]!;
  }
  #wrong(what?: string): never {
    const t = this.#now;
    throw new RulesError(lineAt(this.#s, t.at), what ?? (t.k === 'end' ? 'Unexpected end. Is a bracket missing?' : `Unexpected '${t.t}'.`));
  }
  #see(t: string): boolean {
    if (this.#now.t !== t || this.#now.k === 'text') return false;
    this.#i++;
    return true;
  }
  #want(t: string): void {
    if (!this.#see(t)) this.#wrong(`Missing '${t}'${this.#now.k === 'end' ? ' at the end' : ` before '${this.#now.t}'`}.`);
  }
  #name(): string {
    if (this.#now.k !== 'name') this.#wrong();
    return this.#t[this.#i++]!.t;
  }

  all(): Match {
    if (this.#see('rules_version')) {
      this.#want('=');
      if (this.#now.t !== '2') this.#wrong("rules_version should be '2'.");
      this.#i++;
      this.#see(';');
    }
    this.#want('service');
    if (this.#name() !== 'cloud') this.#wrong();
    this.#want('.');
    this.#name();
    this.#want('{');
    const top: Match = { path: [], allows: [], inside: [], funcs: new Map() };
    this.#body(top);
    if (this.#now.k !== 'end') this.#wrong();
    return top;
  }
  #body(m: Match): void {
    while (!this.#see('}')) {
      if (this.#see('match')) {
        const k: Match = { path: this.#path(), allows: [], inside: [], funcs: new Map(), up: m };
        this.#want('{');
        this.#body(k);
        m.inside.push(k);
      } else if (this.#now.t === 'allow') {
        const line = lineAt(this.#s, this.#now.at);
        this.#i++;
        const can: string[] = [];
        do {
          const c = this.#name();
          if (!CAN[c]) (this.#i--, this.#wrong(`Unknown method '${c}'. There are read, write, get, list, create, update and delete.`));
          can.push(...CAN[c]!);
        } while (this.#see(','));
        let when: Run | undefined;
        if (this.#see(':')) {
          this.#want('if');
          when = this.#expr();
        }
        if (!this.#see(';')) this.#wrong(`Missing ';' before '${this.#now.t}'.`);
        m.allows.push({ can, line, when });
      } else if (this.#see('function')) {
        const f = this.#name();
        const params: string[] = [];
        this.#want('(');
        while (!this.#see(')')) (params.length && this.#want(','), params.push(this.#name()));
        this.#want('{');
        const lets: [string, Run][] = [];
        while (this.#see('let')) {
          const v = this.#name();
          this.#want('=');
          lets.push([v, this.#expr()]);
          this.#want(';');
        }
        this.#want('return');
        const body = this.#expr();
        this.#see(';');
        this.#want('}');
        m.funcs.set(f, { params, lets, body });
      } else this.#wrong();
    }
  }
  /** /games/{id}/messages/{m=**} */
  #path(): Match['path'] {
    const out: Match['path'] = [];
    if (this.#now.t !== '/') this.#wrong("A path begins with '/'.");
    while (this.#see('/')) {
      if (this.#see('{')) {
        const name = this.#name();
        const rest = this.#see('=**');
        this.#want('}');
        out.push({ name, rest });
      } else if (this.#now.k === 'name' || this.#now.k === 'num') out.push({ text: this.#t[this.#i++]!.t });
      else this.#wrong();
    }
    return out;
  }

  /* expressions, from the loosest to the tightest */
  #expr(): Run {
    const c = this.#or();
    if (!this.#see('?')) return c;
    const a = this.#expr();
    this.#want(':');
    const b = this.#expr();
    return (e) => (c(e) === true ? a(e) : b(e));
  }
  /** One side that is true is enough, even if the other one cannot be computed. */
  #or(): Run {
    let a = this.#and();
    while (this.#see('||')) {
      const [x, y] = [a, this.#and()];
      a = (e) => either(() => x(e), () => y(e), true);
    }
    return a;
  }
  #and(): Run {
    let a = this.#compare();
    while (this.#see('&&')) {
      const [x, y] = [a, this.#compare()];
      a = (e) => either(() => x(e), () => y(e), false);
    }
    return a;
  }
  #compare(): Run {
    let a = this.#sum();
    for (;;) {
      const x = a;
      if (this.#see('==')) ((y) => (a = (e) => same(x(e), y(e))))(this.#sum());
      else if (this.#see('!=')) ((y) => (a = (e) => !same(x(e), y(e))))(this.#sum());
      else if (this.#see('in')) ((y) => (a = (e) => ((l: Any) => (kind(l) === 'map' ? (x(e) as string) in l : has(l, x(e))))(y(e))))(this.#sum());
      else if (this.#see('is')) {
        const k = this.#name();
        a = (e) => ((t) => t === k || (k === 'number' && (t === 'int' || t === 'float')) || (k === 'float' && t === 'int'))(kind(x(e)));
      } else {
        const op = ['<=', '>=', '<', '>'].find((o) => this.#see(o));
        if (!op) return a;
        const y = this.#sum();
        a = (e) => {
          const [p, q] = [x(e), y(e)];
          const [u, v] = [kind(p), kind(q)].map((k) => (k === 'int' || k === 'float' ? 'number' : k));
          if (u !== v || !/^(number|string|timestamp|duration)$/.test(u!)) return fail(`Unsupported operation error. Received: ${kind(p)} ${op} ${kind(q)}.`);
          const [m, n] = u === 'timestamp' ? [time(p), time(q)] : u === 'duration' ? [p.ms, q.ms] : [p, q];
          return op === '<' ? m < n : op === '>' ? m > n : op === '<=' ? m <= n : m >= n;
        };
      }
    }
  }
  #sum(): Run {
    let a = this.#product();
    for (;;) {
      const plus = this.#see('+');
      if (!plus && !this.#see('-')) return a;
      const [x, y] = [a, this.#product()];
      a = (e) => {
        const [p, q] = [x(e), y(e)];
        const [k, l] = [kind(p), kind(q)];
        if (typeof p === 'number' && typeof q === 'number') return plus ? p + q : p - q;
        if (k === 'string' && l === 'string' && plus) return p + q;
        if (k === 'timestamp' && l === 'duration') return new Date(time(p) + (plus ? q.ms : -q.ms));
        if (k === 'timestamp' && l === 'timestamp' && !plus) return new Span(time(p) - time(q));
        if (k === 'duration' && l === 'duration') return new Span(plus ? p.ms + q.ms : p.ms - q.ms);
        if (k === 'list' && l === 'list' && plus) return [...p, ...q];
        return fail(`Unsupported operation error. Received: ${k} ${plus ? '+' : '-'} ${l}.`);
      };
    }
  }
  #product(): Run {
    let a = this.#not();
    for (;;) {
      const op = ['*', '/', '%'].find((o) => this.#see(o));
      if (!op) return a;
      const [x, y] = [a, this.#not()];
      a = (e) => ((p: Any, q: Any) => (typeof p !== 'number' || typeof q !== 'number' ? fail(`Unsupported operation error. Received: ${kind(p)} ${op} ${kind(q)}.`) : op === '*' ? p * q : op === '%' ? p % q : Number.isInteger(p) && Number.isInteger(q) ? Math.trunc(p / q) : p / q))(x(e), y(e));
    }
  }
  #not(): Run {
    if (this.#see('!')) {
      const x = this.#not();
      return (e) => ((v: Any) => (typeof v === 'boolean' ? !v : fail(`Unsupported operation error. Received: !${kind(v)}.`)))(x(e));
    }
    if (this.#see('-')) {
      const x = this.#not();
      return (e) => -(x(e) as number);
    }
    return this.#chain();
  }
  #args(end = ')'): Run[] {
    const out: Run[] = [];
    while (!this.#see(end)) {
      if (out.length) this.#want(',');
      out.push(this.#expr());
    }
    return out;
  }
  #chain(): Run {
    let a = this.#one();
    for (;;) {
      const x = a;
      if (this.#see('.')) {
        const f = this.#name();
        if (this.#see('(')) {
          const args = this.#args();
          a = (e) => call(x(e), f, args.map((g) => g(e)));
        } else a = (e) => field(x(e), f);
      } else if (this.#see('[')) {
        const i = this.#expr();
        if (this.#see(':')) {
          const j = this.#expr();
          this.#want(']');
          a = (e) => ((v: Any) => (typeof v === 'string' || Array.isArray(v) ? v.slice(i(e) as number, j(e) as number) : fail('This cannot be cut.')))(x(e));
          continue;
        }
        this.#want(']');
        a = (e) => {
          const [v, k] = [x(e), i(e)];
          if (Array.isArray(v)) return typeof k === 'number' && k < v.length ? v[k] : fail('Index out of bounds.');
          return field(v, String(k));
        };
      } else return a;
    }
  }
  #one(): Run {
    const t = this.#now;
    if (t.k === 'num') return (this.#i++, () => Number(t.t));
    if (t.k === 'text') return (this.#i++, () => t.t);
    if (this.#see('(')) {
      const x = this.#expr();
      this.#want(')');
      return x;
    }
    if (this.#see('[')) {
      const all = this.#args(']');
      return (e) => all.map((x) => x(e));
    }
    if (this.#see('{')) {
      const all: [string, Run][] = [];
      while (!this.#see('}')) {
        if (all.length) this.#want(',');
        const k = this.#now.k === 'text' || this.#now.k === 'name' ? this.#t[this.#i++]!.t : this.#wrong();
        this.#want(':');
        all.push([k, this.#expr()]);
      }
      return (e) => Object.fromEntries(all.map(([k, x]) => [k, x(e)]));
    }
    // /databases/$(database)/documents/users/$(request.auth.uid)
    if (t.t === '/') {
      const parts: Run[] = [];
      while (this.#see('/')) {
        if (this.#see('$(')) {
          const x = this.#expr();
          this.#want(')');
          parts.push((e) => ((v: Any) => (typeof v === 'string' || typeof v === 'number' ? v : fail('A part of the path is no text.')))(x(e)));
        } else {
          const s = this.#now.k === 'name' || this.#now.k === 'num' ? this.#t[this.#i++]!.t : this.#see('(') ? (this.#name(), this.#want(')'), '(default)') : this.#wrong();
          parts.push(() => s);
        }
      }
      return (e) => new Way(parts.map((p) => p(e) as string).join('/'));
    }
    if (t.k !== 'name') this.#wrong();
    this.#i++;
    if (t.t === 'true' || t.t === 'false') return () => t.t === 'true';
    if (t.t === 'null') return () => null;
    if (this.#see('(')) {
      const args = this.#args();
      return (e) => ask(e, t.t, args.map((x) => () => x(e)));
    }
    // timestamp.date(…), duration.value(…), math.abs(…)
    if (/^(timestamp|duration|math)$/.test(t.t) && this.#now.t === '.') {
      this.#i++;
      const f = this.#name();
      this.#want('(');
      const args = this.#args();
      return (e) => {
        const a = args.map((x) => x(e) as Any);
        if (t.t === 'timestamp') return f === 'date' ? new Date(Date.UTC(a[0], a[1] - 1, a[2])) : f === 'value' ? new Date(a[0]) : fail(`Function not found error: Name: [${f}].`);
        if (t.t === 'duration') return f === 'value' ? new Span(a[0] * (MS[a[1] as string] ?? fail('This unit does not exist.'))) : f === 'time' ? new Span(a[0] * 3_600_000 + a[1] * 60_000 + a[2] * 1000) : fail(`Function not found error: Name: [${f}].`);
        return ({ abs: Math.abs, ceil: Math.ceil, floor: Math.floor, round: Math.round, sqrt: Math.sqrt } as Record<string, (n: number) => number>)[f]?.(a[0]) ?? fail(`Function not found error: Name: [${f}].`);
      };
    }
    return (e) => {
      for (let x: Env | undefined = e; x; x = x.up) if (x.vars.has(t.t)) return x.vars.get(t.t);
      if (t.t === 'request') return e.world.request;
      if (t.t === 'resource') return e.world.resource;
      return fail(`Variable not found error: Name: [${t.t}].`);
    };
  }
}
/** a || b and a && b: if one side decides it alone, a mistake on the other side does not matter. */
function either(a: () => Any, b: () => Any, wins: boolean): boolean {
  const go = (f: () => Any): boolean => ((v: Any) => (typeof v === 'boolean' ? v : fail(`Unsupported operation error. Received: ${kind(v)}. Expected: bool.`)))(f());
  let first: boolean;
  try {
    first = go(a);
  } catch (e) {
    if (e instanceof Stop && go(b) === wins) return wins;
    throw e;
  }
  return first === wins ? wins : go(b);
}
/** The place where a rule stands, with everything that is known there. */
const SCOPE = Symbol('scope');
function ask(e: Env, f: string, args: (() => Any)[]): Any {
  if (f === 'get' || f === 'exists' || f === 'getAfter' || f === 'existsAfter') {
    const p = args[0]?.() as Any;
    if (!(p instanceof Way)) return fail(`${f} wants a path.`);
    const d = e.world.read(p.path.replace(/^databases\/[^/]+\/documents\//, ''), f.endsWith('After'));
    if (f.startsWith('exists')) return !!d;
    return d ? { data: d, id: p.path.split('/').at(-1), __name__: p } : null;
  }
  if (f === 'debug') return args[0]?.();
  if (f === 'string') return String(args[0]?.());
  if (f === 'int') return Math.trunc(Number(args[0]?.()));
  if (f === 'float') return Number(args[0]?.());
  if (f === 'path') return new Way(String(args[0]?.()).replace(/^\//, ''));
  for (let x: Env | undefined = e; x; x = x.up) {
    const m = (x as Env & { [SCOPE]?: Match })[SCOPE];
    for (let k = m; k; k = k.up) {
      const fn = k.funcs.get(f);
      if (!fn) continue;
      // A function sees its own parameters, and what stands around it.
      const own: Env = { vars: new Map(fn.params.map((p, i) => [p, args[i]?.() as Any])), up: x, world: e.world };
      for (const [n, v] of fn.lets) own.vars.set(n, v(own));
      return fn.body(own);
    }
  }
  return fail(`Function not found error: Name: [${f}].`);
}

/* ----------------------------------------------------------- the answer */

export interface Who {
  uid: string;
  /** What stands in the token: email, email_verified, and everything that the server has written into it. */
  token?: Doc;
}
export interface Wish {
  method: 'get' | 'list' | 'create' | 'update' | 'delete';
  /** games/g1/messages/m7 */
  path: string;
  who?: Who | null;
  /** The document as it is now. */
  old?: Doc;
  /** The document as it would be afterwards. */
  next?: Doc;
  now: number;
  /** For lists. */
  limit?: number;
  read?: (path: string, after?: boolean) => Doc | undefined;
}
export interface Verdict {
  ok: boolean;
  /** The line of the rule that has said yes, or the one that came closest. */
  line?: number;
  why: string;
}
export class Rules {
  readonly #top: Match;
  constructor(text: string) {
    this.#top = new Parser(text).all();
  }
  may(w: Wish): Verdict {
    const full = ['databases', '(default)', 'documents', ...w.path.split('/').filter(Boolean)];
    const id = full.at(-1);
    const doc = (d: Doc | undefined) => (d ? { data: d, id, __name__: new Way(full.join('/')) } : null);
    const world: World = {
      request: {
        auth: w.who ? { uid: w.who.uid, token: { ...(w.who.token ?? {}) } } : null,
        method: w.method,
        path: new Way(full.join('/')),
        time: Timestamp.fromMillis(w.now),
        resource: doc(w.next),
        query: { limit: w.limit ?? null, offset: 0, orderBy: null },
      },
      resource: doc(w.old),
      read: (p, after) => w.read?.(p, after),
    };
    const found: { a: Allow; e: Env }[] = [];
    const go = (m: Match, rest: string[], e: Env): void => {
      const vars = new Map<string, Any>();
      let left = rest;
      for (const p of m.path) {
        if (p.rest) {
          vars.set(p.name!, new Way(left.join('/')));
          left = [];
        } else {
          const [first, ...more] = left;
          if (first === undefined || (p.text !== undefined && p.text !== first)) return;
          if (p.name) vars.set(p.name, first);
          left = more;
        }
      }
      const own: Env & { [SCOPE]?: Match } = { vars, up: e, world, [SCOPE]: m };
      if (!left.length) for (const a of m.allows) if (a.can.includes(w.method)) found.push({ a, e: own });
      for (const k of m.inside) if (left.length || k.path.every((p) => p.rest)) go(k, left, own);
    };
    go(this.#top, full, { vars: new Map(), world, [SCOPE]: this.#top } as Env);
    if (!found.length) return { ok: false, why: `No rule says anything about '${w.method}' here.` };
    let no: Verdict | undefined;
    for (const { a, e } of found) {
      try {
        const v = a.when ? a.when(e) : true;
        if (v === true) return { ok: true, line: a.line, why: `Line ${a.line} says yes.` };
        no ??= { ok: false, line: a.line, why: `false for '${w.method}' @ L${a.line}` };
      } catch (x) {
        if (!(x instanceof Stop)) throw x;
        no = { ok: false, line: a.line, why: `${x.message} for '${w.method}' @ L${a.line}` };
      }
    }
    return no!;
  }
}
