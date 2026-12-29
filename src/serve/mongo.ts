/** A small MongoDB in the memory: documents, questions, changes, pipelines, indexes. npm run check:mongo compares it. */
import { bytes, hex, unhex } from '../lang/unix/hash.ts';

type Any = any;
export type Doc = Record<string, Any>;
const CUSTOM = Symbol.for('nodejs.util.inspect.custom');

export class ObjectId {
  readonly #hex: string;
  /** Who makes a new one: the time and some chance. */
  static fresh: () => string = () => Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
  constructor(x?: string | ObjectId | { toString: () => string }) {
    if (x === undefined || x === null) this.#hex = ObjectId.fresh();
    else {
      const t = String(x);
      if (!ObjectId.isValid(t)) throw Object.assign(new Error('input must be a 24 character hex string, 12 byte Uint8Array, or an integer'), { name: 'BSONError' });
      this.#hex = t.length === 12 ? hex(bytes(t)) : t.toLowerCase();
    }
  }
  static isValid(x: unknown): boolean {
    return x instanceof ObjectId || (typeof x === 'string' && (/^[0-9a-f]{24}$/i.test(x) || x.length === 12));
  }
  static createFromHexString(x: string): ObjectId {
    return new ObjectId(x);
  }
  toString(): string {
    return this.#hex;
  }
  toHexString(): string {
    return this.#hex;
  }
  toJSON(): string {
    return this.#hex;
  }
  equals(x: unknown): boolean {
    return x !== null && x !== undefined && String(x) === this.#hex;
  }
  getTimestamp(): Date {
    return new Date(parseInt(this.#hex.slice(0, 8), 16) * 1000);
  }
  get id(): Uint8Array {
    return unhex(this.#hex);
  }
  [CUSTOM](): string {
    return `new ObjectId('${this.#hex}')`;
  }
}
export class MongoError extends Error {
  code?: number;
  constructor(name: string, message: string, more: object = {}) {
    super(message);
    Object.defineProperty(this, 'name', { value: name, configurable: true });
    Object.defineProperty(this, 'stack', { value: (this.stack ?? '').replace(/^Error/, name), configurable: true });
    Object.assign(this, more);
  }
}
const server = (message: string, more: object = {}) => new MongoError('MongoServerError', message, more);

/* ------------------------------------------------------- comparing things */

const isDate = (x: unknown): x is Date => Object.prototype.toString.call(x) === '[object Date]';
export const isPlain = (x: unknown): x is Doc => x !== null && typeof x === 'object' && !Array.isArray(x) && !isDate(x) && !(x instanceof ObjectId) && !(x instanceof RegExp) && !(x instanceof Uint8Array);
/** Values of different kinds have an order, too: nothing, numbers, texts, objects, lists, ids, yes/no, dates. */
const rank = (x: unknown): number => (x === undefined || x === null ? 1 : typeof x === 'number' || typeof x === 'bigint' ? 2 : typeof x === 'string' ? 3 : isPlain(x) ? 4 : Array.isArray(x) ? 5 : x instanceof ObjectId ? 7 : typeof x === 'boolean' ? 8 : isDate(x) ? 9 : 10);
export function order(a: Any, b: Any): number {
  const [i, j] = [rank(a), rank(b)];
  if (i !== j) return i - j;
  if (i === 1) return 0;
  if (i === 2 || i === 8) return a < b ? -1 : a > b ? 1 : 0;
  if (i === 3) return a < b ? -1 : a > b ? 1 : 0;
  if (i === 7) return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
  if (i === 9) return +a - +b;
  const [x, y] = [Object.entries(a as object), Object.entries(b as object)];
  for (let k = 0; k < Math.min(x.length, y.length); k++) {
    const d = (Array.isArray(a) ? 0 : x[k]![0] < y[k]![0] ? -1 : x[k]![0] > y[k]![0] ? 1 : 0) || order(x[k]![1], y[k]![1]);
    if (d) return d;
  }
  return x.length - y.length;
}
export const same = (a: unknown, b: unknown): boolean => rank(a) === rank(b) && order(a, b) === 0;
export const copy = <T>(x: T): T => (Array.isArray(x) ? x.map(copy) : isDate(x) ? new Date(+x) : isPlain(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, copy(v)])) : x) as T;

/* ------------------------------------------------------------- questions */

/** All values at the end of a way like players.name. Lists on the way are opened. */
function reach(x: Any, way: string[]): Any[] {
  if (!way.length) return [x];
  const [k, ...rest] = way as [string, ...string[]];
  if (Array.isArray(x)) {
    const out = /^\d+$/.test(k) && Number(k) < x.length ? reach(x[Number(k)], rest) : [];
    for (const y of x) if (isPlain(y)) out.push(...reach(y, way));
    return out;
  }
  return x !== null && typeof x === 'object' && k in x ? reach(x[k], rest) : [undefined];
}
const KINDS: Record<string, (x: unknown) => boolean> = { double: (x) => typeof x === 'number', int: (x) => Number.isInteger(x), number: (x) => typeof x === 'number', string: (x) => typeof x === 'string', object: isPlain, array: Array.isArray, objectId: (x) => x instanceof ObjectId, bool: (x) => typeof x === 'boolean', date: isDate, null: (x) => x === null };
const isTest = (c: unknown): c is Doc => isPlain(c) && Object.keys(c).some((k) => k.startsWith('$'));
const equal = (values: Any[], c: unknown): boolean =>
  c instanceof RegExp
    ? values.flat().some((v) => typeof v === 'string' && new RegExp(c.source, c.flags.replace('g', '')).test(v))
    : c === null || c === undefined
      ? values.some((v) => v === null || v === undefined || (Array.isArray(v) && v.includes(null)))
      : values.some((v) => same(v, c) || (Array.isArray(v) && v.some((y) => same(y, c))));
function test(values: Any[], op: string, c: Any, all: Doc): boolean {
  // Whoever compares a list means one of the things in it.
  const each = () => values.flatMap((v) => (Array.isArray(v) ? [...v, v] : [v]));
  const than = (f: (n: number) => boolean) => each().some((v) => v !== undefined && rank(v) === rank(c) && f(order(v, c)));
  switch (op) {
    case '$eq':
      return equal(values, c);
    case '$ne':
      return !equal(values, c);
    case '$gt':
      return than((n) => n > 0);
    case '$gte':
      return c === null ? equal(values, null) : than((n) => n >= 0);
    case '$lt':
      return than((n) => n < 0);
    case '$lte':
      return c === null ? equal(values, null) : than((n) => n <= 0);
    case '$in':
    case '$nin': {
      if (!Array.isArray(c)) throw server(`${op} needs an array`, { code: 2 });
      return c.some((x) => equal(values, x)) === (op === '$in');
    }
    case '$exists':
      return values.some((v) => v !== undefined) === !!c;
    case '$regex': {
      const re = new RegExp(c instanceof RegExp ? c.source : String(c), all['$options'] ?? (c instanceof RegExp ? c.flags.replace('g', '') : ''));
      return each().some((v) => typeof v === 'string' && re.test(v));
    }
    case '$options':
      return true;
    case '$not':
      return !(c instanceof RegExp ? equal(values, c) : Object.entries(c as Doc).every(([o, x]) => test(values, o, x, c as Doc)));
    case '$size':
      return values.some((v) => Array.isArray(v) && v.length === c);
    case '$all':
      return (c as Any[]).every((x) => (isPlain(x) && '$elemMatch' in x ? test(values, '$elemMatch', x['$elemMatch'], x) : equal(values, x)));
    case '$elemMatch':
      return values.some((v) => Array.isArray(v) && v.some((y) => (isTest(c) && !Object.keys(c).some((k) => /^\$(and|or|nor)$/.test(k)) ? Object.entries(c).every(([o, x]) => test([y], o, x, c)) : isPlain(y) && matches(y, c as Doc))));
    case '$type':
      return each().some((v) => [c].flat().some((k: string) => KINDS[k]?.(v)));
    case '$mod':
      return each().some((v) => typeof v === 'number' && v % c[0] === c[1]);
    default:
      throw server(`unknown operator: ${op}`, { code: 2 });
  }
}
export function matches(doc: Doc, filter: Doc = {}): boolean {
  return Object.entries(filter).every(([k, c]) => {
    if (k === '$and') return (c as Doc[]).every((f) => matches(doc, f));
    if (k === '$or') return (c as Doc[]).some((f) => matches(doc, f));
    if (k === '$nor') return !(c as Doc[]).some((f) => matches(doc, f));
    if (k === '$expr') return truth(work(c, doc));
    if (k === '$comment') return true;
    if (k.startsWith('$')) throw server(`unknown top level operator: ${k}. If you have a field name that starts with a '$' symbol, consider using $getField or $setField.`, { code: 2 });
    const values = reach(doc, k.split('.'));
    return isTest(c) ? Object.entries(c).every(([op, x]) => test(values, op, x, c)) : equal(values, c);
  });
}
export const sorted = (docs: Doc[], by: Doc): Doc[] => {
  const keys = Object.entries(by) as [string, number][];
  const key = (d: Doc, k: string, way: number) => {
    const all = reach(d, k.split('.')).flatMap((v) => (Array.isArray(v) ? (v.length ? v : [undefined]) : [v]));
    return all.sort((a, b) => order(a, b) * way)[0] as unknown;
  };
  return docs
    .map((d, i) => ({ d, i, k: keys.map(([k, way]) => key(d, k, way)) }))
    .sort((a, b) => {
      for (let n = 0; n < keys.length; n++) {
        const x = order(a.k[n], b.k[n]) * keys[n]![1];
        if (x) return x;
      }
      return a.i - b.i;
    })
    .map((x) => x.d);
};

/* ------------------------------------------------------- fields and ways */

const get = (doc: Any, path: string): Any => {
  const go = (x: Any, way: string[]): Any => {
    if (!way.length) return x;
    if (Array.isArray(x)) {
      if (/^\d+$/.test(way[0]!)) return go(x[Number(way[0])], way.slice(1));
      return x.map((y) => go(y, way)).filter((y) => y !== undefined);
    }
    return x === null || x === undefined ? undefined : go(x[way[0]!], way.slice(1));
  };
  return go(doc, path.split('.'));
};
const put = (doc: Doc, path: string, v: unknown): void => {
  const way = path.split('.');
  let at: Any = doc;
  way.slice(0, -1).forEach((k, i) => {
    if (at[k] === undefined || at[k] === null) at[k] = {};
    else if (typeof at[k] !== 'object') throw server(`Cannot create field '${way[i + 1]}' in element {${k}: ${JSON.stringify(at[k])}}`, { code: 28 });
    at = at[k];
  });
  at[way.at(-1)!] = v;
};
const drop = (doc: Doc, path: string): void => {
  const way = path.split('.');
  const go = (x: Any, i: number): void => {
    if (x === null || typeof x !== 'object') return;
    if (Array.isArray(x) && !/^\d+$/.test(way[i]!)) return x.forEach((y) => go(y, i));
    if (i === way.length - 1) delete x[way[i]!];
    else go(x[way[i]!], i + 1);
  };
  go(doc, 0);
};
/** Only these fields, or all but these. */
export function project(doc: Doc, what: Doc | undefined, vars: Doc = {}): Doc {
  if (!what || !Object.keys(what).length) return doc;
  if (Object.keys(what).some((k) => k.startsWith('$'))) throw server("FieldPath field names may not start with '$'. Consider using $getField or $setField.", { code: 16410 });
  const others = Object.entries(what).filter(([k]) => k !== '_id');
  const out = others.length ? others.every(([, v]) => v === 0 || v === false) : what['_id'] === 0;
  if (others.some(([, v]) => v === 0 || v === false) && others.some(([, v]) => v === 1 || v === true)) throw server(`Cannot do exclusion on field ${others.find(([, v]) => !v)![0]} in inclusion projection`, { code: 31254 });
  if (out) {
    const d = copy(doc);
    for (const [k, v] of Object.entries(what)) if (!v) drop(d, k);
    return d;
  }
  const d: Doc = {};
  if (what['_id'] !== 0 && what['_id'] !== false && '_id' in doc && (what['_id'] === undefined || what['_id'] === 1 || what['_id'] === true)) d['_id'] = doc['_id'];
  const take = (from: Any, to: Any, way: string[]): void => {
    const [k, ...rest] = way as [string, ...string[]];
    if (from === null || typeof from !== 'object' || !(k in from)) return;
    if (!rest.length) return void (to[k] = copy(from[k]));
    if (Array.isArray(from[k])) {
      to[k] ??= from[k].map(() => ({}));
      from[k].forEach((y: Any, i: number) => take(y, to[k][i], rest));
    } else if (isPlain(from[k])) take(from[k], (to[k] ??= {}), rest);
  };
  // The order is the one of the document, and new fields come at the end.
  const plain = others.filter(([, v]) => v === 1 || v === true).map(([k]) => k);
  for (const k of Object.keys(doc)) for (const p of plain) if (p.split('.')[0] === k) take(doc, d, p.split('.'));
  for (const [k, v] of Object.entries(what)) if (v !== 1 && v !== true && v !== 0 && v !== false) {
    const r = work(v, doc, vars);
    if (r !== undefined) put(d, k, r);
  }
  return d;
}

/* --------------------------------------------------------------- changes */

export function change(doc: Doc, what: Doc, o: { filter?: Doc; now?: Date; fresh?: boolean } = {}): Doc {
  const d = copy(doc);
  // players.$.points: the first one in the list that has matched.
  const real = (path: string): string => {
    if (!path.includes('.$')) return path;
    const list = path.slice(0, path.indexOf('.$'));
    const all = get(d, list) as Any[];
    const tests = Object.entries(o.filter ?? {}).filter(([k]) => k === list || k.startsWith(`${list}.`));
    const i = all.findIndex((y) => tests.every(([k, c]) => (k === list ? (isPlain(c) && '$elemMatch' in c ? matches(y as Doc, c['$elemMatch'] as Doc) : equal([y], c)) : matches({ x: y }, { [`x.${k.slice(list.length + 1)}`]: c }))));
    if (i < 0) throw server('The positional operator did not find the match needed from the query.', { code: 2 });
    return path.replace('.$', `.${i}`);
  };
  for (const [op, fields] of Object.entries(what)) {
    if (!op.startsWith('$')) throw new MongoError('MongoInvalidArgumentError', 'Update document requires atomic operators');
    for (const [raw, v] of Object.entries(fields as Doc)) {
      const k = real(raw);
      const old = get(d, k) as Any;
      if (/^_id(\.|$)/.test(k) && op !== '$setOnInsert' && !same(old, v)) throw server("Performing an update on the path '_id' would modify the immutable field '_id'", { code: 66 });
      const list = () => {
        if (old === undefined) return [];
        if (!Array.isArray(old)) throw server(`The field '${k}' must be an array but is of type ${typeof old === 'object' ? 'object' : typeof old} in document {_id: ${JSON.stringify(d['_id'])}}`, { code: 2 });
        return [...(old as Any[])];
      };
      const count = () => {
        if (old !== undefined && typeof old !== 'number') throw server(`Cannot apply ${op} to a value of non-numeric type. {_id: ${JSON.stringify(d['_id'])}} has the field '${k}' of non-numeric type ${old === null ? 'null' : typeof old}`, { code: 14 });
        return (old as number | undefined) ?? 0;
      };
      switch (op) {
        case '$set':
          put(d, k, copy(v));
          break;
        case '$setOnInsert':
          if (o.fresh) put(d, k, copy(v));
          break;
        case '$unset':
          drop(d, k);
          break;
        case '$inc':
          if (typeof v !== 'number') throw server(`Cannot increment with non-numeric argument: {${k}: ${JSON.stringify(v)}}`, { code: 14 });
          put(d, k, count() + v);
          break;
        case '$mul':
          put(d, k, count() * v);
          break;
        case '$min':
          if (old === undefined || order(v, old) < 0) put(d, k, v);
          break;
        case '$max':
          if (old === undefined || order(v, old) > 0) put(d, k, v);
          break;
        case '$rename':
          if (old !== undefined) (drop(d, k), put(d, v as string, old));
          break;
        case '$currentDate':
          put(d, k, o.now ?? new Date());
          break;
        case '$push': {
          const more = isPlain(v) && '$each' in v ? v : { $each: [v] };
          let all = list();
          all.splice(more['$position'] ?? all.length, 0, ...copy(more['$each'] as Any[]));
          if (more['$sort'] !== undefined) all = isPlain(more['$sort']) ? sorted(all, more['$sort']) : all.sort((a, b) => order(a, b) * more['$sort']);
          if (more['$slice'] !== undefined) all = more['$slice'] < 0 ? all.slice(more['$slice']) : all.slice(0, more['$slice']);
          put(d, k, all);
          break;
        }
        case '$addToSet': {
          const all = list();
          for (const y of isPlain(v) && '$each' in v ? (v['$each'] as Any[]) : [v]) if (!all.some((z) => same(z, y))) all.push(copy(y));
          put(d, k, all);
          break;
        }
        case '$pull':
          if (old !== undefined) put(d, k, list().filter((y) => !(isTest(v) ? Object.entries(v).every(([p, c]) => test([y], p, c, v)) : isPlain(v) ? isPlain(y) && matches(y, v) : same(y, v))));
          break;
        case '$pullAll':
          if (old !== undefined) put(d, k, list().filter((y) => !(v as Any[]).some((z) => same(y, z))));
          break;
        case '$pop':
          if (old !== undefined) put(d, k, v < 0 ? list().slice(1) : list().slice(0, -1));
          break;
        default:
          throw server(`Unknown modifier: ${op}. Expected a valid update modifier or pipeline-style update specified as an array`, { code: 9 });
      }
    }
  }
  return d;
}

/* ------------------------------------------------- pipelines: expressions */

const truth = (x: unknown): boolean => x !== false && x !== 0 && x !== null && x !== undefined;
const none = (x: unknown) => x === null || x === undefined;
export function work(e: Any, doc: Doc, vars: Doc = {}): Any {
  if (typeof e === 'string') {
    if (e.startsWith('$$')) {
      const [name = '', ...rest] = e.slice(2).split('.');
      const v: Any = name === 'ROOT' || name === 'CURRENT' ? (vars['ROOT'] ?? doc) : name === 'NOW' ? (vars['NOW'] ?? new Date()) : name === 'REMOVE' ? undefined : vars[name];
      return rest.length ? get(v, rest.join('.')) : v;
    }
    return e.startsWith('$') ? get(doc, e.slice(1)) : e;
  }
  if (Array.isArray(e)) return e.map((x) => work(x, doc, vars) ?? null);
  if (!isPlain(e)) return e;
  const keys = Object.keys(e);
  const op = keys[0];
  if (!op?.startsWith('$')) return Object.fromEntries(keys.map((k) => [k, work(e[k], doc, vars)] as const).filter(([, v]) => v !== undefined));
  const raw = e[op] as Any;
  const go = (x: Any) => work(x, doc, vars);
  const a = () => (Array.isArray(raw) ? raw.map(go) : [go(raw)]) as Any[];
  const num = (f: (...n: number[]) => number) => ((n) => (n.some(none) ? null : f(...(n as number[]))))(a());
  const nums = () => ((x) => (x.length === 1 && Array.isArray(x[0]) ? (x[0] as Any[]) : x))(a()).filter((n): n is number => typeof n === 'number');
  switch (op) {
    case '$literal':
      return raw;
    case '$add': {
      const all = a();
      if (all.some(none)) return null;
      const day = all.find(isDate);
      return day ? new Date(all.reduce((s: number, x) => s + Number(x), 0)) : all.reduce((s: number, x) => s + x, 0);
    }
    case '$subtract': {
      const [x, y] = a();
      return none(x) || none(y) ? null : isDate(x) && !isDate(y) ? new Date(+x - y) : Number(x) - Number(y);
    }
    case '$multiply':
      return num((...n) => n.reduce((s, x) => s * x, 1));
    case '$divide': {
      const [x, y] = a();
      if (y === 0) throw server("PlanExecutor error during aggregation :: caused by :: can't $divide by zero", { code: 2 });
      return none(x) || none(y) ? null : x / y;
    }
    case '$mod':
      return num((x, y) => x! % y!);
    case '$abs':
      return num((x) => Math.abs(x!));
    case '$ceil':
      return num((x) => Math.ceil(x!));
    case '$floor':
      return num((x) => Math.floor(x!));
    case '$round':
      return num((x, p = 0) => {
        // Half goes to the even neighbor.
        const [f, y] = [10 ** p, x! * 10 ** p];
        const r = Math.round(y);
        return (Math.abs(y % 1) === 0.5 && r % 2 ? r - 1 : r) / f;
      });
    case '$sum':
      return nums().reduce((s, x) => s + x, 0);
    case '$avg':
      return ((n) => (n.length ? n.reduce((s, x) => s + x, 0) / n.length : null))(nums());
    case '$min':
    case '$max': {
      const all = ((x) => (x.length === 1 && Array.isArray(x[0]) ? x[0] : x))(a()).filter((x: unknown) => !none(x)) as Any[];
      return all.sort(order).at(op === '$min' ? 0 : -1) ?? null;
    }
    case '$eq':
    case '$ne':
    case '$gt':
    case '$gte':
    case '$lt':
    case '$lte': {
      const [x, y] = a();
      const n = order(x, y);
      return { $eq: n === 0, $ne: n !== 0, $gt: n > 0, $gte: n >= 0, $lt: n < 0, $lte: n <= 0 }[op];
    }
    case '$cmp':
      return Math.sign(order(a()[0], a()[1]));
    case '$and':
      return a().every(truth);
    case '$or':
      return a().some(truth);
    case '$not':
      return !truth(a()[0]);
    case '$cond':
      return Array.isArray(raw) ? go(truth(go(raw[0])) ? raw[1] : raw[2]) : go(truth(go(raw.if)) ? raw.then : raw.else);
    case '$switch': {
      const hit = (raw.branches as Doc[]).find((b) => truth(go(b['case'])));
      return go(hit ? hit['then'] : raw.default);
    }
    case '$ifNull':
      return a().find((x) => !none(x)) ?? null;
    case '$concat':
      return ((t) => (t.some(none) ? null : t.join('')))(a());
    case '$toUpper':
      return String(a()[0] ?? '').toUpperCase();
    case '$toLower':
      return String(a()[0] ?? '').toLowerCase();
    case '$toString':
      return none(a()[0]) ? null : isDate(a()[0]) ? (a()[0] as Date).toISOString() : String(a()[0]);
    case '$toInt':
      return Math.trunc(Number(a()[0]));
    case '$strLenCP':
      return [...String(a()[0])].length;
    case '$split':
      return String(a()[0]).split(a()[1] as string);
    case '$substrCP':
      return [...String(a()[0] ?? '')].slice(a()[1], a()[1] + a()[2]).join('');
    case '$size': {
      const x = a()[0];
      if (!Array.isArray(x)) throw server(`PlanExecutor error during aggregation :: caused by :: The argument to $size must be an array, but was of type: ${x === undefined ? 'missing' : x === null ? 'null' : typeof x}`, { code: 17124 });
      return x.length;
    }
    case '$in':
      return (a()[1] as Any[]).some((y) => same(y, a()[0]));
    case '$arrayElemAt':
      return ((l, n) => (none(l) ? null : l.at(n)))(a()[0] as Any[], a()[1] as number);
    case '$first':
      return (a()[0] as Any[] | undefined)?.[0];
    case '$last':
      return (a()[0] as Any[] | undefined)?.at(-1);
    case '$slice':
      return ((l, n, m) => (m === undefined ? (n < 0 ? l.slice(n) : l.slice(0, n)) : l.slice(n, n + m)))(...(a() as [Any[], number, number?]));
    case '$concatArrays':
      return a().flat();
    case '$setUnion':
      return a().flat().filter((x, i, l) => l.findIndex((y) => same(x, y)) === i);
    case '$filter':
      return (go(raw.input) as Any[]).filter((x) => truth(work(raw.cond, doc, { ...vars, [raw.as ?? 'this']: x })));
    case '$map':
      return (go(raw.input) as Any[]).map((x) => work(raw.in, doc, { ...vars, [raw.as ?? 'this']: x }) ?? null);
    case '$reduce':
      return (go(raw.input) as Any[]).reduce((value: Any, x) => work(raw.in, doc, { ...vars, value, this: x }), go(raw.initialValue));
    case '$mergeObjects':
      return Object.assign({}, ...a().flat());
    case '$year':
    case '$month':
    case '$dayOfMonth':
    case '$dayOfWeek':
    case '$hour':
    case '$minute': {
      const d = isPlain(raw) && 'date' in raw ? go(raw.date) : a()[0];
      if (none(d)) return null;
      const t = local(d as Date, isPlain(raw) ? (raw.timezone as string) : undefined);
      return { $year: t.getUTCFullYear(), $month: t.getUTCMonth() + 1, $dayOfMonth: t.getUTCDate(), $dayOfWeek: t.getUTCDay() + 1, $hour: t.getUTCHours(), $minute: t.getUTCMinutes() }[op];
    }
    case '$dateToString': {
      const d = go(raw.date) as Date | null;
      if (none(d)) return null;
      const t = local(d!, raw.timezone as string);
      const two = (n: number, w = 2) => String(n).padStart(w, '0');
      return ((raw.format as string) ?? '%Y-%m-%dT%H:%M:%S.%LZ').replace(/%([YmdHMSLjuw%])/g, (_, k: string) => ({ Y: two(t.getUTCFullYear(), 4), m: two(t.getUTCMonth() + 1), d: two(t.getUTCDate()), H: two(t.getUTCHours()), M: two(t.getUTCMinutes()), S: two(t.getUTCSeconds()), L: two(t.getUTCMilliseconds(), 3), w: String(t.getUTCDay() + 1), u: String(t.getUTCDay() || 7), '%': '%' })[k] ?? '');
    }
    default:
      throw server(`Unrecognized expression '${op}'`, { code: 168 });
  }
}
/** The same moment as a clock in Manila shows it. */
const local = (d: Date, zone?: string): Date => {
  if (!zone) return d;
  const m = /^([+-])(\d\d):?(\d\d)$/.exec(zone);
  if (m) return new Date(+d + (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) * 60_000);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(d).map((p) => [p.type, Number(p.value)]));
  return new Date(Date.UTC(parts['year']!, parts['month']! - 1, parts['day'], parts['hour'], parts['minute'], parts['second'], d.getMilliseconds()));
};
const name = (x: unknown): string => (x === undefined ? 'nothing' : x instanceof ObjectId ? `id ${x}` : isDate(x) ? `date ${+x}` : Array.isArray(x) ? `[${x.map(name).join()}]` : isPlain(x) ? `{${Object.entries(x).map(([k, v]) => `${k}:${name(v)}`).join()}}` : `${typeof x} ${String(x)}`);

/* ------------------------------------------------------------ collections */

export interface Index {
  name: string;
  key: Doc;
  unique?: boolean;
  expireAfterSeconds?: number;
}
/** How an answer was found. */
export interface Plan {
  stage: 'COLLSCAN' | 'IXSCAN' | 'IDHACK';
  index?: string;
  keys: number;
  docs: number;
  found: number;
  /** The database had to put the answers into an order itself. */
  sorts?: boolean;
}
export class Collection {
  docs: Doc[] = [];
  indexes: Index[] = [{ name: '_id_', key: { _id: 1 } }];
  readonly name: string;
  readonly base: Base;
  constructor(base: Base, title: string) {
    this.base = base;
    this.name = title;
  }
  /* unique fields */
  #check(d: Doc, but?: Doc): void {
    for (const x of this.indexes) {
      if (!x.unique && x.name !== '_id_') continue;
      const keys = Object.keys(x.key);
      const mine = keys.map((k) => get(d, k));
      if (this.docs.some((o) => o !== but && keys.every((k, i) => same(get(o, k) ?? null, mine[i] ?? null)))) {
        const show = (v: unknown) => (typeof v === 'string' ? `"${v}"` : v instanceof ObjectId ? `ObjectId('${v}')` : v === undefined ? 'null' : JSON.stringify(v));
        throw server(`E11000 duplicate key error collection: ${this.base.name}.${this.name} index: ${x.name} dup key: { ${keys.map((k, i) => `${k}: ${show(mine[i])}`).join(', ')} }`, { errorLabels: [], code: 11000, index: 0, keyPattern: { ...x.key }, keyValue: Object.fromEntries(keys.map((k, i) => [k, mine[i] ?? null])) });
      }
    }
  }
  insert(d: Doc): Doc {
    // The id always stands first.
    const x: Doc = { _id: d['_id'] ?? new ObjectId(this.base.id()), ...copy(d) };
    x['_id'] ??= new ObjectId(this.base.id());
    this.#check(x);
    this.docs.push(x);
    this.base.reads.writes++;
    return x;
  }
  find(filter: Doc = {}, o: { sort?: Doc; skip?: number; limit?: number; fields?: Doc } = {}): Doc[] {
    let all = this.docs.filter((d) => matches(d, filter));
    this.base.asked.push({ on: this.name, filter, ...this.explain(filter, o.sort) });
    if (o.sort && Object.keys(o.sort).length) all = sorted(all, o.sort);
    if (o.skip) all = all.slice(o.skip);
    if (o.limit) all = all.slice(0, Math.abs(o.limit));
    return all.map((d) => copy(project(d, o.fields)));
  }
  /** Changes one or many. Gives back what was there before, and after. */
  update(filter: Doc, what: Doc, o: { many?: boolean; upsert?: boolean; replace?: boolean; sort?: Doc } = {}): { matched: number; changed: number; before?: Doc; after?: Doc; upserted?: ObjectId } {
    let hits = this.docs.filter((d) => matches(d, filter));
    if (o.sort) hits = sorted(hits, o.sort);
    if (!o.many) hits = hits.slice(0, 1);
    const now = this.base.now();
    if (!hits.length) {
      if (!o.upsert) return { matched: 0, changed: 0 };
      const from: Doc = {};
      for (const [k, v] of Object.entries(filter)) if (!k.startsWith('$') && !isTest(v)) put(from, k, v);
      else if (isPlain(v) && '$eq' in v) put(from, k, v['$eq']);
      const x = this.insert(o.replace ? { ...what } : change(from, what, { now, fresh: true }));
      return { matched: 0, changed: 0, after: x, upserted: x['_id'] as ObjectId };
    }
    let changed = 0;
    let [before, after]: (Doc | undefined)[] = [];
    for (const d of hits) {
      const x = o.replace ? { _id: d['_id'], ...copy(what) } : change(d, what, { filter, now });
      before ??= copy(d);
      if (order(x, d) !== 0 || name(x) !== name(d)) {
        this.#check(x, d);
        this.docs[this.docs.indexOf(d)] = x;
        changed++;
        this.base.reads.writes++;
      }
      after ??= copy(x);
    }
    return { matched: hits.length, changed, before, after };
  }
  remove(filter: Doc, many = false): Doc[] {
    const hits = this.docs.filter((d) => matches(d, filter)).slice(0, many ? undefined : 1);
    this.docs = this.docs.filter((d) => !hits.includes(d));
    return hits;
  }
  index(key: Doc, o: { unique?: boolean; name?: string; expireAfterSeconds?: number } = {}): string {
    const title = o.name ?? Object.entries(key).map(([k, v]) => `${k}_${v}`).join('_');
    if (this.indexes.some((x) => x.name === title)) return title;
    const x: Index = { name: title, key, ...(o.unique ? { unique: true } : {}), ...(o.expireAfterSeconds === undefined ? {} : { expireAfterSeconds: o.expireAfterSeconds }) };
    if (x.unique) {
      const seen = new Set<string>();
      for (const d of this.docs) {
        const k = Object.keys(key).map((f) => name(get(d, f) ?? null)).join('|');
        if (seen.has(k)) throw server(`E11000 duplicate key error collection: ${this.base.name}.${this.name} index: ${title} dup key: { ${Object.keys(key).map((f) => `${f}: ${JSON.stringify(get(d, f) ?? null)}`).join(', ')} }`, { code: 11000 });
        seen.add(k);
      }
    }
    this.indexes.push(x);
    return title;
  }
  /** Which index helps, and how many documents have to be looked at. */
  explain(filter: Doc = {}, sort?: Doc): Plan {
    const found = this.docs.filter((d) => matches(d, filter)).length;
    const flat = { ...filter, ...Object.assign({}, ...((filter['$and'] as Doc[] | undefined) ?? [])) } as Doc;
    const useful = (k: string) => k in flat && !(isTest(flat[k]) && Object.keys(flat[k] as Doc).every((o) => /^\$(ne|nin|not|exists|regex|options)$/.test(o)) && !(typeof flat[k].$regex === 'string' && flat[k].$regex.startsWith('^')));
    const exact = (k: string) => useful(k) && !(isTest(flat[k]) && !('$eq' in flat[k] || '$in' in flat[k]));
    if (exact('_id') && !isTest(flat['_id'])) return { stage: 'IDHACK', index: '_id_', keys: found, docs: found, found };
    const by = Object.entries(sort ?? {}) as [string, number][];
    let best: (Plan & { score: number }) | undefined;
    for (const x of this.indexes) {
      const keys = Object.keys(x.key);
      let n = 0;
      while (n < keys.length && exact(keys[n]!)) n++;
      const range = n < keys.length && useful(keys[n]!) ? 1 : 0;
      const used = keys.slice(0, n + range);
      const rest = Object.entries(x.key).slice(n) as [string, number][];
      const inOrder = by.length > 0 && by.length <= rest.length && (by.every(([k, w], i) => rest[i]![0] === k && rest[i]![1] === w) || by.every(([k, w], i) => rest[i]![0] === k && rest[i]![1] === -w));
      if (!used.length && !inOrder) continue;
      const looked = this.docs.filter((d) => matches(d, Object.fromEntries(used.map((k) => [k, flat[k]])))).length;
      const p = { stage: 'IXSCAN' as const, index: x.name, keys: looked, docs: looked, found, ...(by.length && !inOrder ? { sorts: true } : {}), score: looked + (by.length && !inOrder ? found : 0) - n / 100 };
      if (!best || p.score < best.score) best = p;
    }
    if (best) {
      const { score, ...p } = best;
      void score;
      return p;
    }
    return { stage: 'COLLSCAN', keys: 0, docs: this.docs.length, found, ...(by.length ? { sorts: true } : {}) };
  }
  aggregate(steps: Doc[]): Doc[] {
    this.base.asked.push({ on: this.name, filter: { pipeline: steps.length }, ...this.explain((steps[0]?.['$match'] as Doc | undefined) ?? {}) });
    return this.base.pipe(this.docs.map(copy), steps);
  }
}
export class Base {
  readonly name: string;
  readonly all = new Map<string, Collection>();
  readonly id: () => string;
  readonly now: () => Date;
  readonly reads = { writes: 0 };
  /** Every question that was asked. */
  asked: ({ on: string; filter: Doc } & Plan)[] = [];
  constructor(title: string, id: () => string = ObjectId.fresh, now: () => Date = () => new Date()) {
    this.name = title;
    this.id = id;
    this.now = now;
  }
  collection(title: string): Collection {
    let c = this.all.get(title);
    if (!c) this.all.set(title, (c = new Collection(this, title)));
    return c;
  }
  pipe(docs: Doc[], steps: Doc[], vars: Doc = {}): Doc[] {
    let all = docs;
    for (const step of steps) {
      const [op, x] = Object.entries(step)[0] as [string, Any];
      const scope = { NOW: this.now(), ...vars };
      switch (op) {
        case '$match':
          all = all.filter((d) => (('$expr' in x ? truth(work(x.$expr, d, scope)) : true) && matches(d, Object.fromEntries(Object.entries(x as Doc).filter(([k]) => k !== '$expr')))));
          break;
        case '$sort':
          all = sorted(all, x as Doc);
          break;
        case '$limit':
          all = all.slice(0, x as number);
          break;
        case '$skip':
          all = all.slice(x as number);
          break;
        case '$project':
          all = all.map((d) => project(d, x as Doc, scope));
          break;
        case '$addFields':
        case '$set':
          all = all.map((d) => {
            const y = copy(d);
            for (const [k, v] of Object.entries(x as Doc)) {
              const r = work(v, d, scope);
              if (r === undefined) drop(y, k);
              else put(y, k, r);
            }
            return y;
          });
          break;
        case '$unset':
          all = all.map((d) => ((y) => ([x].flat().forEach((k: string) => drop(y, k)), y))(copy(d)));
          break;
        case '$count':
          all = all.length ? [{ [x as string]: all.length }] : [];
          break;
        case '$replaceRoot':
        case '$replaceWith':
          all = all.map((d) => work(op === '$replaceRoot' ? x.newRoot : x, d, scope) as Doc);
          break;
        case '$unwind': {
          const path = (typeof x === 'string' ? x : (x.path as string)).slice(1);
          all = all.flatMap((d) => {
            const l = get(d, path) as Any;
            if (Array.isArray(l) && l.length) return l.map((v, i) => ((y) => (put(y, path, v), x.includeArrayIndex && put(y, x.includeArrayIndex as string, i), y))(copy(d)));
            return !none(l) && !Array.isArray(l) ? [d] : x.preserveNullAndEmptyArrays ? [((y) => (Array.isArray(l) && drop(y, path), y))(copy(d))] : [];
          });
          break;
        }
        case '$sortByCount':
          all = this.pipe(all, [{ $group: { _id: x, count: { $sum: 1 } } }, { $sort: { count: -1 } }], vars);
          break;
        case '$facet':
          all = [Object.fromEntries(Object.entries(x as Record<string, Doc[]>).map(([k, s]) => [k, this.pipe(all.map(copy), s, vars)]))];
          break;
        case '$lookup': {
          const from = this.collection(x.from as string).docs;
          all = all.map((d) => {
            let hits = from;
            if (x.localField !== undefined) {
              const mine = [get(d, x.localField as string)].flat();
              hits = from.filter((o) => (mine.length ? mine : [undefined]).some((v) => equal(reach(o, (x.foreignField as string).split('.')), v ?? null)));
            }
            if (x.pipeline) hits = this.pipe(hits.map(copy), x.pipeline as Doc[], Object.fromEntries(Object.entries((x.let ?? {}) as Doc).map(([k, v]) => [k, work(v, d, scope)])));
            return { ...d, [x.as as string]: hits.map(copy) };
          });
          break;
        }
        case '$group': {
          if (!('_id' in x)) throw server('a group specification must include an _id', { code: 15955 });
          const groups = new Map<string, { id: Any; docs: Doc[] }>();
          for (const d of all) {
            const id = work(x._id, d, scope) ?? null;
            const k = name(id);
            if (!groups.has(k)) groups.set(k, { id, docs: [] });
            groups.get(k)!.docs.push(d);
          }
          all = [...groups.values()].map(({ id, docs: g }) => {
            const out: Doc = { _id: id };
            for (const [k, v] of Object.entries(x as Doc)) {
              if (k === '_id') continue;
              if (!isPlain(v) || !Object.keys(v)[0]?.startsWith('$')) throw server(`The field '${k}' must be an accumulator object`, { code: 40234 });
              const [f, e] = Object.entries(v)[0] as [string, Any];
              const each = g.map((d) => work(e, d, scope) as Any);
              const n = each.filter((y): y is number => typeof y === 'number');
              const real = each.filter((y) => !none(y));
              if (f === '$sum') out[k] = n.reduce((s, y) => s + y, 0);
              else if (f === '$avg') out[k] = n.length ? n.reduce((s, y) => s + y, 0) / n.length : null;
              else if (f === '$min') out[k] = [...real].sort(order)[0] ?? null;
              else if (f === '$max') out[k] = [...real].sort(order).at(-1) ?? null;
              else if (f === '$first') out[k] = each[0] ?? null;
              else if (f === '$last') out[k] = each.at(-1) ?? null;
              else if (f === '$push') out[k] = each.filter((y) => y !== undefined);
              else if (f === '$addToSet') out[k] = each.filter((y, i) => y !== undefined && each.findIndex((z) => same(y, z)) === i);
              else if (f === '$count') out[k] = g.length;
              else throw server(`Unknown group operator '${f}'`, { code: 15952 });
            }
            return out;
          });
          break;
        }
        default:
          throw server(`Unrecognized pipeline stage name: '${op}'`, { code: 40324 });
      }
    }
    return all;
  }
}
