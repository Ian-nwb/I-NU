/**
 * The shell of MongoDB: what one types there, and what comes back. A question is JavaScript,
 * but nothing of it is run: this file reads it, so that a mistake has its place, and nobody can do any harm.
 */
import type { Machine } from '../lang/term.ts';
import { fillBase, numbering } from './data.ts';
import { Base, type Collection, type Doc, MongoError, ObjectId } from './mongo.ts';
import { inspect } from './say.ts';

type Any = any;
export interface MongoWorld {
  /** The documents, by the name of the collection. Ids are texts of 24 letters, dates are written like 2026-12-29T10:00:00Z. */
  docs: Record<string, Doc[]>;
  /** The name of the database, if it is not paliga. */
  db?: string;
}
const CUSTOM = Symbol.for('nodejs.util.inspect.custom');
const NOW = Date.parse('2026-12-29T08:00:00+08:00');
/** Node leaves some room at the end, so the lines get about 32 letters long. More would be too small to read on a phone. */
const WIDE = 42;

class Wrong extends Error {
  readonly at: number;
  constructor(at: number, text: string) {
    super(text);
    this.at = at;
  }
}
/** What a question gives back before it is asked: one can still sort and limit it. */
class Cursor {
  sort?: Doc;
  skip = 0;
  limit = 0;
  readonly get: (c: Cursor) => Doc[];
  readonly plan?: (c: Cursor) => Doc;
  fields?: Doc;
  constructor(get: (c: Cursor) => Doc[], plan?: (c: Cursor) => Doc) {
    this.get = get;
    this.plan = plan;
  }
}
/** `db.games`, and `db` itself. */
class Name {
  readonly path: string;
  constructor(path = '') {
    this.path = path;
  }
}
/** How mongosh writes ids and dates. */
const dress = (x: Any): Any =>
  x instanceof ObjectId
    ? { [CUSTOM]: () => `ObjectId('${x}')` }
    : x instanceof Date
      ? { [CUSTOM]: () => (isNaN(+x) ? 'Invalid Date' : `ISODate('${x.toISOString()}')`) }
      : Array.isArray(x)
        ? x.map(dress)
        : x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype
          ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, dress(v)]))
          : x;
const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
/** How many brackets are still open. With a wrong one, nobody waits for the rest. */
export function open(t: string): number {
  const ends: string[] = [];
  let quote = '';
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
      else if (c === '\n' && quote !== '`') return 0;
    } else if (/['"`]/.test(c)) quote = c;
    else if (c === '/' && t[i + 1] === '/') i = t.indexOf('\n', i) < 0 ? t.length : t.indexOf('\n', i);
    else if (c in PAIRS) ends.push(PAIRS[c]!);
    else if (/[)\]}]/.test(c) && ends.pop() !== c) return 0;
  }
  return quote ? Number(quote === '`') : ends.length;
}
const need = (x: unknown, what: string): Doc => {
  if (x === undefined) return {};
  if (!x || typeof x !== 'object') throw new MongoError('MongoInvalidArgumentError', `Argument "${what}" must be an object`);
  return x as Doc;
};

export class Mongosh implements Machine {
  readonly #base: Base;
  #db: string;
  #rest: Doc[] = [];
  #text = '';
  constructor(w: MongoWorld) {
    let seed = 7;
    const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    this.#db = w.db ?? 'paliga';
    this.#base = fillBase(new Base(this.#db, numbering(() => NOW, dice), () => new Date(NOW)), w.docs);
  }
  get prompt(): string {
    return this.#text ? '... ' : `${this.#db}> `;
  }
  run(line: string): string {
    if (line === '\u0003') {
      this.#text = '';
      return '';
    }
    const t = this.#text ? `${this.#text}\n${line}` : line;
    if (open(t) > 0) {
      this.#text = t;
      return '';
    }
    this.#text = '';
    return this.#answer(t);
  }
  look(command: string): string {
    return this.#answer(command, true);
  }
  tab(line: string): string {
    const m = /(\bdb\.(?:\w+\.)?)(\w*)$/.exec(line);
    if (!m) return line;
    const all = m[1] === 'db.' ? [...this.#base.all.keys()] : ['find(', 'findOne(', 'insertOne(', 'insertMany(', 'updateOne(', 'updateMany(', 'deleteOne(', 'deleteMany(', 'countDocuments(', 'aggregate(', 'distinct(', 'createIndex(', 'getIndexes()'];
    const hits = all.filter((x) => x.startsWith(m[2]!));
    if (!hits.length) return line;
    let same = hits[0]!;
    for (const h of hits) while (!h.startsWith(same)) same = same.slice(0, -1);
    return line.slice(0, line.length - m[2]!.length) + same;
  }
  #answer(text: string, quiet = false): string {
    const t = text.trim().replace(/;\s*$/, '');
    if (!t || /^\/\//.test(t)) return '';
    const word = t.split(/\s+/);
    if (word[0] === 'show') {
      if (/^(dbs|databases)$/.test(word[1] ?? '')) return [['admin', '40.00 KiB'], ['config', '72.00 KiB'], ['local', '80.00 KiB'], [this.#base.name, '108.00 KiB']].map(([a, b]) => `${a!.padEnd(8)}${b!.padStart(10)}`).join('\n');
      if (/^(collections|tables)$/.test(word[1] ?? '')) return [...this.#base.all.values()].filter((c) => c.docs.length || c.indexes.length > 1).map((c) => c.name).sort().join('\n');
      return `MongoshInvalidInputError: [COMMON-10001] '${word[1] ?? ''}' is not a valid argument for "show".`;
    }
    if (word[0] === 'use' && word[1]) {
      if (word[1] === this.#db) return `already on db ${word[1]}`;
      this.#db = word[1];
      return `switched to db ${word[1]}`;
    }
    if (/^(cls|clear|console\.clear\(\))$/.test(t)) return '\f';
    if (t === 'exit' || t === 'quit' || t === 'quit()') return '(You can stay here.)';
    if (t === 'it') return this.#more();
    if (t === 'help') return 'show dbs\nshow collections\nuse <name>\ndb.<collection>.find()';
    try {
      const x = new Reader(t, this).all();
      if (quiet && x instanceof Cursor) return inspect(dress(x.get(x)), { depth: 6, breakLength: 200 });
      return quiet && typeof x === 'object' ? inspect(dress(x), { depth: 6, breakLength: 200 }) : this.#show(x);
    } catch (e) {
      return complain(e, t);
    }
  }
  #more(): string {
    if (!this.#rest.length) return 'no cursor';
    const now = this.#rest.splice(0, 20);
    return `${inspect(dress(now), { depth: 6, breakLength: WIDE })}${this.#rest.length ? '\nType "it" for more' : ''}`;
  }
  #show(x: unknown): string {
    if (x instanceof Name) return x.path ? `${this.#db}.${x.path}` : this.#db;
    if (x instanceof Cursor) {
      this.#rest = x.get(x);
      return this.#rest.length ? this.#more() : '';
    }
    if (x === undefined) return '';
    return typeof x === 'string' ? x : inspect(dress(x), { depth: 6, breakLength: WIDE });
  }

  /** db.games.find(…): what is called, on what, and with which arguments. */
  call(on: unknown, f: string, a: Any[], path: string): unknown {
    const no = () => new TypeError(`${path} is not a function`);
    if (on instanceof Cursor) {
      if (f === 'sort') on.sort = need(a[0], 'sort');
      else if (f === 'limit') on.limit = Number(a[0]);
      else if (f === 'skip') on.skip = Number(a[0]);
      else if (f === 'projection' || f === 'project') on.fields = need(a[0], 'projection');
      else if (f === 'pretty') return on;
      else if (f === 'toArray') return on.get(on);
      else if (f === 'explain' && on.plan) return on.plan(on);
      else throw no();
      return on;
    }
    if (Array.isArray(on) && f === 'toArray') return on;
    if (!(on instanceof Name)) throw no();
    if (!on.path) {
      if (f === 'getCollectionNames') return [...this.#base.all.keys()].sort();
      if (f === 'createCollection') return (this.#base.collection(String(a[0])), { ok: 1 });
      if (f === 'dropDatabase') return (this.#base.all.clear(), { ok: 1, dropped: this.#db });
      throw no();
    }
    const c = this.#db === this.#base.name ? this.#base.collection(on.path) : new Base(this.#db).collection(on.path);
    const does = VERBS[f];
    if (!does) throw no();
    return does(c, a);
  }
}

/** Where the way of a question leads: from the plan of our collection to the words of the real one. */
const planOf = (c: Collection, filter: Doc, sort?: Doc): Doc => {
  const p = c.explain(filter, sort);
  const scan: Doc = p.stage === 'COLLSCAN' ? { stage: 'COLLSCAN', direction: 'forward' } : p.stage === 'IDHACK' ? { stage: 'IDHACK' } : { stage: 'FETCH', inputStage: { stage: 'IXSCAN', keyPattern: c.indexes.find((x) => x.name === p.index)?.key, indexName: p.index } };
  const plan = p.sorts ? { stage: 'SORT', sortPattern: sort, inputStage: scan } : scan;
  return {
    queryPlanner: { namespace: `${c.base.name}.${c.name}`, winningPlan: plan },
    executionStats: { executionSuccess: true, nReturned: p.found, executionTimeMillis: 0, totalKeysExamined: p.keys, totalDocsExamined: p.docs },
    ok: 1,
  };
};
const cut = <T,>(all: T[], c: Cursor): T[] => all.slice(c.skip, c.limit ? c.skip + Math.abs(c.limit) : undefined);
const wrote = (r: ReturnType<Collection['update']>) => ({ acknowledged: true, insertedId: r.upserted ?? null, matchedCount: r.matched, modifiedCount: r.changed, upsertedCount: r.upserted ? 1 : 0 });
const atomic = (u: unknown) => {
  if (Array.isArray(u)) throw new MongoError('MongoServerError', 'Pipelines are not known in this small shell');
  if (!u || typeof u !== 'object' || !Object.keys(u).length || !Object.keys(u).every((k) => k.startsWith('$'))) throw new MongoError('MongoInvalidArgumentError', 'Update document requires atomic operators');
  return u as Doc;
};
const VERBS: Record<string, (c: Collection, a: Any[]) => unknown> = {
  find: (c, [f, p]) => {
    const [filter, fields] = [need(f, 'filter'), p as Doc | undefined];
    // A wrong question is wrong at once, also if there is nothing.
    c.explain(filter);
    return new Cursor((x) => c.find(filter, { sort: x.sort, skip: x.skip, limit: x.limit, fields: x.fields ?? fields }), (x) => planOf(c, filter, x.sort));
  },
  findOne: (c, [f, p]) => c.find(need(f, 'filter'), { limit: 1, fields: p as Doc | undefined })[0] ?? null,
  insertOne: (c, [d]) => ({ acknowledged: true, insertedId: c.insert(need(d, 'doc'))['_id'] as unknown }),
  insertMany: (c, [all]) => {
    if (!Array.isArray(all)) throw new MongoError('MongoInvalidArgumentError', 'Argument "docs" must be an array of documents');
    return { acknowledged: true, insertedIds: Object.fromEntries(all.map((d, i) => [i, c.insert(d as Doc)['_id']])) };
  },
  updateOne: (c, [f, u, o]) => wrote(c.update(need(f, 'filter'), atomic(u), { upsert: (o as Doc | undefined)?.['upsert'] === true })),
  updateMany: (c, [f, u, o]) => wrote(c.update(need(f, 'filter'), atomic(u), { many: true, upsert: (o as Doc | undefined)?.['upsert'] === true })),
  replaceOne: (c, [f, d]) => wrote(c.update(need(f, 'filter'), need(d, 'replacement'), { replace: true })),
  findOneAndUpdate: (c, [f, u, o]) => ((r) => ((o as Doc | undefined)?.['returnDocument'] === 'after' ? r.after : r.before) ?? null)(c.update(need(f, 'filter'), atomic(u))),
  findOneAndDelete: (c, [f]) => c.remove(need(f, 'filter'))[0] ?? null,
  deleteOne: (c, [f]) => ({ acknowledged: true, deletedCount: c.remove(need(f, 'filter')).length }),
  deleteMany: (c, [f]) => ({ acknowledged: true, deletedCount: c.remove(need(f, 'filter'), true).length }),
  countDocuments: (c, [f]) => c.find(need(f, 'filter')).length,
  estimatedDocumentCount: (c) => c.docs.length,
  distinct: (c, [k, f]) => {
    const seen = new Map<string, unknown>();
    for (const d of c.find(need(f, 'filter'))) for (const v of [String(k).split('.').reduce((o: Any, p) => (Array.isArray(o) ? o.map((y) => y?.[p]) : o?.[p]), d)].flat(2)) if (v !== undefined) seen.set(String(v), v);
    return [...seen.values()];
  },
  aggregate: (c, a) => {
    const steps = (Array.isArray(a[0]) ? a[0] : a) as Doc[];
    const all = c.aggregate(steps);
    return new Cursor((x) => cut(all, x), () => planOf(c, (steps[0]?.['$match'] as Doc | undefined) ?? {}));
  },
  createIndex: (c, [k, o]) => c.index(need(k, 'keys'), (o ?? {}) as Doc),
  getIndexes: (c) => c.indexes.map((x) => ({ v: 2, key: x.key, name: x.name, ...(x.unique ? { unique: true } : {}), ...(x.expireAfterSeconds === undefined ? {} : { expireAfterSeconds: x.expireAfterSeconds }) })),
  dropIndex: (c, [k]) => {
    const n = typeof k === 'string' ? k : Object.entries(need(k, 'index')).map(([a, b]) => `${a}_${b}`).join('_');
    const i = c.indexes.findIndex((x) => x.name === n);
    if (i < 1) throw new MongoError('MongoServerError', `index not found with name [${n}]`, { code: 27 });
    const was = c.indexes.length;
    c.indexes.splice(i, 1);
    return { nIndexesWas: was, ok: 1 };
  },
  drop: (c) => c.base.all.delete(c.name),
};

/** Reads JavaScript as far as a question to a database needs it. */
class Reader {
  readonly #t: string;
  readonly #shell: Mongosh;
  #i = 0;
  constructor(text: string, shell: Mongosh) {
    this.#t = text;
    this.#shell = shell;
  }
  #gap(): void {
    this.#i += /^(\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*/.exec(this.#t.slice(this.#i))![0].length;
  }
  #see(r: RegExp): string | undefined {
    this.#gap();
    const m = r.exec(this.#t.slice(this.#i));
    if (!m) return undefined;
    this.#i += m[0].length;
    return m[0];
  }
  #want(c: string): void {
    this.#gap();
    if (this.#t[this.#i] !== c) throw new Wrong(this.#i, `Unexpected token, expected "${c === ']' || c === ')' || c === '}' ? ',' : c}"`);
    this.#i++;
  }
  all(): unknown {
    const x = this.#sum();
    this.#gap();
    if (this.#i < this.#t.length) throw new Wrong(this.#i, 'Missing semicolon.');
    return x;
  }
  #sum(): Any {
    let x = this.#chain();
    for (let op; typeof x === 'number' && (op = this.#see(/^[*/+-]/)); ) {
      const y = this.#chain() as number;
      x = op === '*' ? x * y : op === '/' ? x / y : op === '+' ? x + y : x - y;
    }
    return x;
  }
  /** (a, b, c) or [a, b, c] */
  #list(end: string): unknown[] {
    const out: unknown[] = [];
    while (!this.#see(end === ')' ? /^\)/ : /^\]/)) {
      if (out.length) {
        this.#want2(end);
        if (this.#see(end === ')' ? /^\)/ : /^\]/)) break;
      }
      out.push(this.#sum());
    }
    return out;
  }
  #want2(end: string): void {
    this.#gap();
    if (this.#t[this.#i] !== ',') this.#want(end);
    this.#i++;
  }
  #chain(): Any {
    const from = (this.#gap(), this.#i);
    let x = this.#one();
    for (;;) {
      this.#gap();
      const way = () => this.#t.slice(from, this.#i).replace(/\s+/g, '').replace(/\([^]*\)(?=\.)/, '(…)').replace(/'|"/g, "'");
      if (this.#see(/^\?*\.(?!\d)/)) {
        const f = this.#see(/^[\w$]+/);
        if (!f) throw new Wrong(this.#i, 'Unexpected token');
        const path = way();
        if (this.#t[this.#i] === '(') {
          this.#i++;
          x = this.#shell.call(x, f, this.#list(')'), path);
        } else x = this.#field(x, f, path);
      } else if (this.#see(/^\[/)) {
        const k = this.#sum() as string | number;
        this.#want(']');
        x = this.#field(x, String(k), way());
      } else return x;
    }
  }
  #field(x: Any, f: string, path: string): unknown {
    if (x instanceof Name) return new Name(x.path ? `${x.path}.${f}` : f);
    if (x instanceof Cursor) return undefined;
    if (x === undefined || x === null) throw new TypeError(`Cannot read properties of ${x} (reading '${f}')`);
    void path;
    return (Object.hasOwn(Object(x) as object, f) ? x[f] : undefined) as unknown;
  }
  #one(): unknown {
    this.#gap();
    const at = this.#i;
    const c = this.#t[at];
    if (c === undefined) throw new Wrong(at, 'Unexpected token');
    if (c === '{') return (this.#i++, this.#doc());
    if (c === '[') return (this.#i++, this.#list(']'));
    if (c === '(') {
      this.#i++;
      const x = this.#sum();
      this.#want(')');
      return x;
    }
    if (/['"`]/.test(c)) return this.#text();
    if (c === '/') {
      const m = /^\/((?:\\.|\[(?:\\.|[^\]\\])*\]|[^/\\\n])+)\/([a-z]*)/.exec(this.#t.slice(at));
      if (!m) throw new Wrong(at, 'Unterminated regular expression.');
      this.#i += m[0].length;
      return new RegExp(m[1]!, m[2]);
    }
    const n = this.#see(/^[-+]?(\d[\d_]*(\.\d*)?|\.\d+)(e[-+]?\d+)?/i);
    if (n) return Number(n.replaceAll('_', ''));
    const word = this.#see(/^(new\s+)?[A-Za-z_$][\w$]*/);
    if (!word) throw new Wrong(at, 'Unexpected token');
    const w = word.replace(/^new\s+/, '');
    if (w === 'true' || w === 'false') return w === 'true';
    if (w === 'null') return null;
    if (w === 'undefined') return undefined;
    if (w === 'db') return new Name();
    if (this.#t[this.#i] === '(') {
      this.#i++;
      const a = this.#list(')') as Any[];
      if (w === 'ObjectId') return new ObjectId(a[0] as string);
      if (w === 'ISODate' || w === 'Date') return a.length ? new Date(a[0] as string) : new Date(NOW);
      if (/^(NumberInt|NumberLong|Int32|Double|Number)$/.test(w)) return Number(a[0]);
      throw new ReferenceError(`${w} is not defined`);
    }
    throw new ReferenceError(`${w} is not defined`);
  }
  #text(): string {
    const from = this.#i;
    const q = this.#t[from]!;
    let out = '';
    for (this.#i++; ; this.#i++) {
      const c = this.#t[this.#i];
      if (c === undefined || (c === '\n' && q !== '`')) throw new Wrong(from, 'Unterminated string constant.');
      if (c === q) return (this.#i++, out);
      if (c === '\\') {
        const e = this.#t[++this.#i] ?? '';
        out += { n: '\n', t: '\t' }[e] ?? e;
      } else out += c;
    }
  }
  #doc(): Doc {
    const out: Doc = {};
    for (let first = true; ; first = false) {
      if (this.#see(/^\}/)) return out;
      if (!first) {
        this.#want2('}');
        if (this.#see(/^\}/)) return out;
      }
      this.#gap();
      const at = this.#i;
      const c = this.#t[at] ?? '';
      const k = /['"]/.test(c) ? this.#text() : this.#see(/^[\w$]+/);
      if (k === undefined) throw new Wrong(at, 'Unexpected token');
      this.#gap();
      // home.name without quotes is the most common mistake of all.
      if (this.#t[this.#i] !== ':') throw new Wrong(this.#i, 'Unexpected token, expected ","');
      this.#i++;
      out[k] = this.#sum();
    }
  }
}
const CODES: Record<number, string> = { 2: 'BadValue', 9: 'FailedToParse', 14: 'TypeMismatch', 27: 'IndexNotFound' };
/** The way mongosh complains: with the line, and a little hat below the place. */
function complain(e: unknown, text: string): string {
  if (e instanceof Wrong) {
    const before = text.slice(0, e.at).split('\n');
    const [row, col] = [before.length, before.at(-1)!.length];
    const lines = text.split('\n');
    const show = lines.slice(Math.max(0, row - 2), row).map((l, i, a) => ({ l, n: row - a.length + 1 + i }));
    return `SyntaxError: ${e.message} (${row}:${col})\n\n${show.map(({ l, n }) => `${n === row ? '>' : ' '} ${n} | ${l}`).join('\n')}\n    | ${' '.repeat(col)}^`;
  }
  const x = e as MongoError;
  const code = x.name === 'MongoServerError' && x.code !== undefined && x.code !== 11000 ? `[${CODES[x.code] ?? `Location${x.code}`}]` : '';
  return `${x.name}${code}: ${x.message}`;
}
