/** A small Mongoose on top of the small MongoDB: schemas, models, questions, populate. The messages are the real ones. */
import { Base, copy, isPlain, MongoError, ObjectId, order as compare, project, type Collection, type Doc } from './mongo.ts';
import { span } from './express.ts';
import { inspect } from './say.ts';

type Any = any;
type Kind = 'string' | 'Number' | 'Boolean' | 'date' | 'ObjectId' | 'Mixed' | 'Array' | 'Sub' | 'Nested' | 'Map';
interface Field {
  kind: Kind;
  o: Any;
  of?: Field;
  schema?: Any;
  fields?: Map<string, Field>;
}
const CUSTOM = Symbol.for('nodejs.util.inspect.custom');
const isDate = (x: unknown): x is Date => Object.prototype.toString.call(x) === '[object Date]';
const mistake = (name: string, message: string, more: object = {}) => {
  const e = new MongooseError(message);
  Object.defineProperty(e, 'name', { value: name, configurable: true });
  Object.defineProperty(e, 'stack', { value: (e.stack ?? '').replace(/^\w*Error/, name), configurable: true });
  return Object.assign(e, more);
};
class MongooseError extends Error {
  constructor(message: string) {
    super(message);
    Object.defineProperty(this, 'name', { value: 'MongooseError', configurable: true });
  }
}
class ValidationError extends MongooseError {
  static override [Symbol.hasInstance](e: unknown) {
    return (e as { name?: string } | null)?.name === 'ValidationError';
  }
}
class CastError extends MongooseError {
  static override [Symbol.hasInstance](e: unknown) {
    return (e as { name?: string } | null)?.name === 'CastError';
  }
}
const show = (v: unknown) => (typeof v === 'string' ? `"${v}"` : `"${inspect(v)}"`);
const typeName = (v: unknown) => (v === null ? 'null' : typeof v === 'object' ? (v.constructor?.name ?? 'Object') : typeof v);
const wrong = (kind: string, value: unknown, path: string, model?: string, more = '') => mistake('CastError', `Cast to ${kind} failed for value ${show(value)} (type ${typeName(value)}) at path "${path}"${model ? ` for model "${model}"` : ''}${more}`, { kind, value, path, stringValue: show(value) });

/* ---------------------------------------------------------------- schema */

const Types = { ObjectId, Decimal128: Number, String, Number, Boolean, Date, Mixed: Object, Map };
function field(v: Any): Field {
  if (v instanceof Schema) return { kind: 'Sub', o: {}, schema: v };
  if (Array.isArray(v)) return { kind: 'Array', o: {}, of: v.length ? item(v[0]) : { kind: 'Mixed', o: {} } };
  if (typeof v === 'function' || typeof v === 'string') return { kind: basic(v), o: {} };
  if (isPlain(v)) {
    const t = v['type'] as Any;
    if (t !== undefined && !(isPlain(t) && 'type' in t)) return { ...(isPlain(t) ? { kind: 'Sub' as const, schema: new Schema(t, { _id: false }), o: v } : field(t)), o: v };
    if (!Object.keys(v).length) return { kind: 'Mixed', o: {} };
    return { kind: 'Nested', o: {}, fields: new Map(Object.entries(v).map(([k, x]) => [k, field(x)])) };
  }
  return { kind: 'Mixed', o: {} };
}
/** What lies in a list: a plain object becomes a small document with an _id of its own. */
const item = (v: Any): Field => (!(v instanceof Schema) && isPlain(v) && !('type' in v && !(isPlain(v['type']) && 'type' in v['type'])) && Object.keys(v).length ? { kind: 'Sub', o: {}, schema: new Schema(v) } : field(v));
const basic = (t: Any): Kind => {
  const n = typeof t === 'string' ? t : (t?.name as string);
  if (n === 'String') return 'string';
  if (n === 'Number' || n === 'Decimal128') return 'Number';
  if (n === 'Boolean') return 'Boolean';
  if (n === 'ObjectId') return 'ObjectId';
  if (n === 'Map') return 'Map';
  if (n === 'Array') return 'Array';
  // The clock of the machine has a Date of its own.
  if (n === 'Date' || (typeof t === 'function' && t.prototype instanceof Date)) return 'date';
  return 'Mixed';
};
export class Schema {
  static Types = Types;
  readonly fields: Map<string, Field>;
  readonly options: Any;
  readonly hooks: { when: 'pre' | 'post'; name: string; f: Any }[] = [];
  readonly virtuals = new Map<string, { get?: Any; set?: Any; o?: Any }>();
  readonly marks: { key: Doc; o: Any }[] = [];
  methods: Record<string, Any> = {};
  statics: Record<string, Any> = {};
  constructor(def: Any = {}, options: Any = {}) {
    this.fields = new Map(Object.entries(def as object).map(([k, v]) => [k, field(v)]));
    this.options = options;
    Object.assign(this.methods, options.methods);
    Object.assign(this.statics, options.statics);
    for (const [k, v] of Object.entries((options.virtuals ?? {}) as Doc)) this.virtuals.set(k, { get: v.get, set: v.set, o: v.options });
    const marks = (fields: Map<string, Field>, front: string) => {
      for (const [k, f] of fields) {
        const inside = f.schema ? (f.schema as Schema).fields : f.of?.schema ? (f.of.schema as Schema).fields : f.fields;
        if (inside) marks(inside, `${front}${k}.`);
        if (f.o.unique || f.o.index) this.marks.push({ key: { [front + k]: 1 }, o: { ...(f.o.unique ? { unique: true } : {}), ...(f.o.expires === undefined ? {} : { expireAfterSeconds: span(f.o.expires as string) / 1000 }) } });
        else if (f.o.expires !== undefined) this.marks.push({ key: { [front + k]: 1 }, o: { expireAfterSeconds: typeof f.o.expires === 'number' ? f.o.expires : span(f.o.expires as string) / 1000 } });
      }
    };
    marks(this.fields, '');
  }
  index(key: Doc, o: Any = {}): this {
    this.marks.push({ key, o });
    return this;
  }
  pre(name: string | string[], f: Any): this {
    for (const n of [name].flat()) this.hooks.push({ when: 'pre', name: n, f });
    return this;
  }
  post(name: string | string[], f: Any): this {
    for (const n of [name].flat()) this.hooks.push({ when: 'post', name: n, f });
    return this;
  }
  virtual(name: string, o?: Any) {
    const v: { get?: Any; set?: Any; o?: Any } = { o };
    this.virtuals.set(name, v);
    const self = { get: (f: Any) => ((v.get = f), self), set: (f: Any) => ((v.set = f), self) };
    return self;
  }
  method(name: string, f: Any): this {
    this.methods[name] = f;
    return this;
  }
  static(name: string, f: Any): this {
    this.statics[name] = f;
    return this;
  }
  add(def: Any): this {
    for (const [k, v] of Object.entries(def as object)) this.fields.set(k, field(v));
    return this;
  }
  set(k: string, v: Any): this {
    this.options[k] = v;
    return this;
  }
  plugin(f: Any, o?: Any): this {
    f(this, o);
    return this;
  }
  path(k: string): Field | undefined {
    return walk(this.fields, k);
  }
  get stamps(): { createdAt: string; updatedAt: string } | undefined {
    const t = this.options.timestamps;
    return t ? { createdAt: typeof t === 'object' && t.createdAt !== undefined ? t.createdAt : 'createdAt', updatedAt: typeof t === 'object' && t.updatedAt !== undefined ? t.updatedAt : 'updatedAt' } : undefined;
  }
}
/** The field at the end of players.name. */
function walk(fields: Map<string, Field>, path: string): Field | undefined {
  let at: Map<string, Field> | undefined = fields;
  let f: Field | undefined;
  for (const k of path.split('.')) {
    if (/^(\d+|\$(\[\w*\])?)$/.test(k) && f?.kind === 'Array') {
      f = f.of;
      at = f?.schema ? (f.schema as Schema).fields : f?.fields;
      continue;
    }
    f = at?.get(k);
    if (!f) return undefined;
    at = f.kind === 'Nested' ? f.fields : f.kind === 'Sub' ? (f.schema as Schema).fields : f.of?.kind === 'Sub' ? (f.of.schema as Schema).fields : undefined;
  }
  return f;
}

/* --------------------------------------------------- from words to values */

const YES = new Set<unknown>([true, 'true', 1, '1', 'yes']);
const NO = new Set<unknown>([false, 'false', 0, '0', 'no']);
/** One value as the schema wants it. */
function cast(f: Field, v: Any, path: string, model?: string): Any {
  if (v === null || v === undefined) return v;
  switch (f.kind) {
    case 'string': {
      if (v?._id && v instanceof Object && !(v instanceof ObjectId)) v = String(v._id);
      if (typeof v === 'object' && (v.toString === Object.prototype.toString || Array.isArray(v))) throw wrong('string', v, path, model);
      let t = String(v);
      if (f.o.trim) t = t.trim();
      if (f.o.lowercase) t = t.toLowerCase();
      if (f.o.uppercase) t = t.toUpperCase();
      return t;
    }
    case 'Number': {
      if (v === '') return null;
      const n = typeof v === 'boolean' ? Number(v) : typeof v === 'object' && !isDate(v) ? NaN : Number(v);
      if (Number.isNaN(n)) throw wrong('Number', v, path, model);
      return n;
    }
    case 'Boolean':
      if (YES.has(v)) return true;
      if (NO.has(v)) return false;
      throw wrong('Boolean', v, path, model, ' because of "CastError"');
    case 'date': {
      if (v === '') return null;
      const d = isDate(v) ? v : new Date(typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : (v as string));
      if (Number.isNaN(+d)) throw wrong('date', v, path, model);
      return d;
    }
    case 'ObjectId': {
      const x = v?._id ?? v;
      if (x instanceof ObjectId) return v instanceof ObjectId || !v?.$__ ? x : v;
      if (!ObjectId.isValid(x)) throw wrong('ObjectId', v, path, model);
      return new ObjectId(x as string);
    }
    default:
      return v;
  }
}
const missing = (v: unknown) => v === undefined || v === null || v === '';
type Bad = Record<string, Any>;
const checked = (f: Field, v: Any, path: string, full: string, bad: Bad, doc: Any): void => {
  const { o } = f;
  const no = (kind: string, message: string) => (bad[full] ??= mistake('ValidatorError', message, { properties: { message, type: kind, path, value: v }, kind, path, value: v }));
  const say = (x: Any, or: string): [Any, string] => (Array.isArray(x) && !(x[1] === undefined) ? [x[0], String(typeof x[1] === 'function' ? x[1]({ path, value: v }) : x[1]).replace(/\{VALUE\}/g, String(v)).replace(/\{PATH\}/g, path)] : [x, or]);
  const [must, why] = say(o.required, `Path \`${path}\` is required.`);
  const needs = typeof must === 'function' ? must.call(doc) : must;
  if (needs && (f.kind === 'Array' ? v === undefined || v === null : missing(v))) return void no('required', typeof o.required === 'string' ? o.required : why);
  if (v === undefined || v === null) return;
  if (f.kind === 'string') {
    if (o.enum) {
      const all = (Array.isArray(o.enum) ? o.enum : (o.enum.values ?? Object.values(o.enum as object))) as Any[];
      if (!all.includes(v)) no('enum', o.enum.message ? String(o.enum.message).replace(/\{VALUE\}/g, String(v)) : `\`${v}\` is not a valid enum value for path \`${path}\`.`);
    }
    const [min, a] = say(o.minlength ?? o.minLength, '');
    if (min !== undefined && v.length < min) no('minlength', a || `Path \`${path}\` (\`${v}\`, length ${v.length}) is shorter than the minimum allowed length (${min}).`);
    const [max, b] = say(o.maxlength ?? o.maxLength, '');
    if (max !== undefined && v.length > max) no('maxlength', b || `Path \`${path}\` (\`${v}\`, length ${v.length}) is longer than the maximum allowed length (${max}).`);
    const [re, c] = say(o.match, '');
    if (re && v !== '' && !(re as RegExp).test(v as string)) no('regexp', c || `Path \`${path}\` is invalid (${v}).`);
  }
  if (f.kind === 'Number' || f.kind === 'date') {
    const text = (x: Any) => (isDate(x) ? `${x}` : String(x));
    const [min, a] = say(o.min, '');
    if (min !== undefined && v < min) no('min', a || `Path \`${path}\` (${text(v)}) is ${f.kind === 'date' ? 'before' : 'less than'} minimum allowed value (${text(min)}).`);
    const [max, b] = say(o.max, '');
    if (max !== undefined && v > max) no('max', b || `Path \`${path}\` (${text(v)}) is ${f.kind === 'date' ? 'after' : 'more than'} maximum allowed value (${text(max)}).`);
    if (o.enum && !((Array.isArray(o.enum) ? o.enum : o.enum.values) as Any[]).includes(v)) no('enum', `\`${v}\` is not a valid enum value for path \`${path}\`.`);
  }
};

/* ------------------------------------------------------------- documents */

const listOf = (all: Any[]): Any[] => {
  if (Object.getOwnPropertyDescriptor(all, 'id')) return all;
  for (const [k, f] of Object.entries({
    id: (x: unknown) => all.find((y) => y?._id && String(y._id) === String(x)) ?? null,
    pull: (...x: Any[]) => {
      const drop = x.map((y) => (isPlain(y) && '_id' in y ? String(y['_id']) : String(y)));
      for (let i = all.length - 1; i >= 0; i--) if (drop.includes(String(all[i]?._id ?? all[i]))) all.splice(i, 1);
      return all;
    },
    addToSet: (...x: Any[]) => x.forEach((y) => all.some((z) => compare(z?._id ?? z, y?._id ?? y) === 0) || all.push(y)),
  })) Object.defineProperty(all, k, { value: f, enumerable: false });
  return all;
};
/** Everything a schema makes out of plain values. What does not fit is written down. */
function build(s: Schema, given: Doc, bad: Bad, front: string, model: string | undefined, o: { defaults?: boolean; id?: () => ObjectId; doc?: Any } = {}): Doc {
  const out: Doc = {};
  const late: [string, Any][] = [];
  for (const [k, f] of s.fields) {
    const v = one(f, k in given ? given[k] : undefined, k, front + k, bad, model, o, k in given);
    if (v === undefined) continue;
    if (f.kind === 'Array' && f.of?.kind === 'Sub' && !(k in given)) late.push([k, v]);
    else out[k] = v;
  }
  if (s.options._id !== false && !s.fields.has('_id')) out['_id'] = given['_id'] === undefined ? o.id?.() : one({ kind: 'ObjectId', o: {} }, given['_id'], '_id', `${front}_id`, bad, model, o, true);
  if (out['_id'] === undefined) delete out['_id'];
  for (const [k, v] of late) out[k] = v;
  for (const k of [s.stamps?.createdAt, s.stamps?.updatedAt, s.options.versionKey === false ? undefined : '__v'].filter((x): x is string => !!x)) if (k in given) out[k] = given[k];
  if (s.options.strict === false) for (const k of Object.keys(given)) if (!(k in out)) out[k] = copy(given[k]);
  if (s.options.strict === 'throw') for (const k of Object.keys(given)) if (!s.fields.has(k) && !(k in out) && k !== '_id') throw mistake('StrictModeError', `Field \`${k}\` is not in schema and strict mode is set to throw.`, { path: k });
  return out;
}
function one(f: Field, v: Any, k: string, full: string, bad: Bad, model: string | undefined, o: { defaults?: boolean; id?: () => ObjectId; doc?: Any }, given: boolean): Any {
  const first = () => ((d) => (typeof d === 'function' && !(d.prototype instanceof Object && false) ? (d.name === 'now' ? new Date(d() as number) : d.call(o.doc)) : copy(d)))(f.o.default);
  if (v === undefined) {
    if (f.kind === 'Nested') {
      const x = o.defaults === false ? {} : nest(f, {}, full, bad, model, o);
      return Object.keys(x).length ? x : undefined;
    }
    if (o.defaults === false) return f.kind === 'Array' && f.o.default === undefined && !('default' in f.o) ? listOf([]) : undefined;
    if (f.o.default !== undefined) v = first();
    else if (f.kind === 'Array' && !('default' in f.o)) return listOf([]);
    else return undefined;
  }
  void given;
  if (v === null) return null;
  const catchIt = (go: () => Any): Any => {
    try {
      return go();
    } catch (e) {
      if ((e as Error).name !== 'CastError') throw e;
      bad[full] ??= e;
      return undefined;
    }
  };
  if (f.kind === 'Nested') {
    if (!isPlain(v)) return void (bad[full] ??= mistake('ObjectExpectedError', `Tried to set nested object field \`${k}\` to ${typeof v === 'string' ? 'primitive' : 'array'} value \`${String(v)}\``, { path: full }));
    return nest(f, v, full, bad, model, o);
  }
  if (f.kind === 'Sub') {
    if (!isPlain(v)) return catchIt(() => {
      throw wrong('Embedded', v, full, model, ' because of "ObjectExpectedError"');
    });
    return build(f.schema as Schema, v, bad, `${full}.`, model, o);
  }
  if (f.kind === 'Array') {
    const all = Array.isArray(v) ? v : [v];
    return listOf(all.map((x, i) => one(f.of!, x, f.of!.kind === 'Sub' ? k : k, f.of!.kind === 'Sub' ? `${full}.${i}` : `${full}.${i}`, bad, model, o, true)).filter((x) => x !== undefined));
  }
  if (f.kind === 'Map') return v;
  return catchIt(() => cast(f, v, full.split('.').some((p) => /^\d+$/.test(p)) ? k : full, model));
}
const nest = (f: Field, v: Doc, full: string, bad: Bad, model: string | undefined, o: Any): Doc => {
  const out: Doc = {};
  for (const [k, g] of f.fields!) {
    const x = one(g, v[k], k, `${full}.${k}`, bad, model, o, k in v);
    if (x !== undefined) out[k] = x;
  }
  return out;
};
/** Asks every rule of the schema. */
async function verify(s: Schema | { fields: Map<string, Field> }, d: Doc, front: string, bad: Bad, doc: Any, only?: (path: string) => boolean): Promise<void> {
  const list = [...s.fields];
  // Mongoose asks first for what is there in small documents, then for what is missing, from the last to the first.
  const kids = list.filter(([, f]) => f.kind === 'Sub' || (f.kind === 'Array' && f.of?.kind === 'Sub'));
  const gone = list.filter(([k, f]) => f.o.required && d[k] === undefined).reverse();
  const rest = list.filter((x) => !gone.includes(x));
  for (const [k, f] of [...kids, ...gone, ...rest]) {
    const full = front + k;
    if (only && !only(full)) continue;
    if (bad[full]) continue;
    const v = d[k];
    if (f.kind === 'Nested') {
      await verify({ fields: f.fields! }, (v as Doc | undefined) ?? {}, `${full}.`, bad, doc, only);
      continue;
    }
    checked(f, v, front && !/\d/.test(front) ? full : k, full, bad, doc);
    if (!bad[full] && f.o.validate && v !== undefined && v !== null) for (const r of [f.o.validate].flat() as Any[]) {
      const test = typeof r === 'function' || r instanceof RegExp ? r : (r.validator as Any);
      const ok = test instanceof RegExp ? test.test(v as string) : await test.call(doc, v, { path: k, value: v });
      if (ok || bad[full]) continue;
      const m = typeof r === 'object' && !(r instanceof RegExp) ? r.message : undefined;
      const message = typeof m === 'function' ? String(m({ path: k, value: v })) : typeof m === 'string' ? m.replace(/\{VALUE\}/g, String(v)).replace(/\{PATH\}/g, k) : `Validator failed for path \`${k}\` with value \`${v}\``;
      bad[full] = mistake('ValidatorError', message, { properties: { message, type: 'user defined', path: k, value: v }, kind: 'user defined', path: k, value: v });
    }
    if (f.kind === 'Sub' && isPlain(v)) await verify(f.schema as Schema, v, `${full}.`, bad, doc);
    if (f.kind === 'Array' && f.of?.kind === 'Sub') for (const [i, x] of ((v as Doc[] | undefined) ?? []).entries()) await verify(f.of.schema as Schema, x, `${full}.${i}.`, bad, doc);
    if (f.kind === 'Array' && f.of && f.of.kind !== 'Sub') ((v as Any[] | undefined) ?? []).forEach((x, i) => checked(f.of!, x, `${k}.${i}`, `${full}.${i}`, bad, doc));
  }
}
const failure = (model: string, bad: Bad) => mistake('ValidationError', `${model} validation failed: ${Object.entries(bad).map(([k, e]) => `${k}: ${e.message}`).join(', ')}`, { errors: bad, _message: `${model} validation failed` });

/* --------------------------------------------------------------- the lot */

const IRREGULAR: Record<string, string> = { person: 'people', child: 'children', man: 'men', woman: 'women', foot: 'feet', tooth: 'teeth', goose: 'geese', mouse: 'mice' };
const plural = (n: string): string => {
  const w = n.toLowerCase();
  if (IRREGULAR[w]) return IRREGULAR[w];
  if (/(news|equipment|information|rice|money|species|series|fish|sheep|media)$/.test(w) || /s$/.test(w) && !/(ss|us|x)$/.test(w)) return w;
  return /[^aeiou]y$/.test(w) ? w.replace(/y$/, 'ies') : /(x|ch|sh|ss)$/.test(w) ? `${w}es` : `${w}s`;
};
export interface Home {
  base: () => Base;
  wait: (ms: number) => Promise<unknown>;
  now: () => number;
  /** For mongoose.set('debug', true). */
  log?: (t: string) => void;
}
export function makeMongoose(home: Home): Any {
  let up = false;
  let ever = false;
  const models = new Map<string, Any>();
  const settings: Any = { bufferTimeoutMS: 10_000 };
  const ready = async (what: string) => {
    if (up) return;
    if (ever) throw new MongooseError('Cannot call this before the connection is there again.');
    for (let i = 0; i < 40 && !up; i++) await home.wait(settings.bufferTimeoutMS / 40);
    if (!up) throw new MongooseError(`Operation \`${what}()\` buffering timed out after ${settings.bufferTimeoutMS}ms`);
  };
  const newId = () => new ObjectId(home.base().id());
  /** mongoose.set('debug', true): every question to the database stands in the console. */
  const print = (c: string, op: string, ...a: unknown[]) => settings.debug && home.log?.(`Mongoose: ${c}.${op}(${a.filter((x) => x !== undefined).map((x) => inspect(x, { depth: 10, breakLength: Infinity }).replace(/\s+/g, ' ')).join(', ')})`);

  /** {points: {$gte: '20'}} with the types of the schema. */
  const castFilter = (s: Schema, f: Doc, model: string): Doc => {
    const out: Doc = {};
    for (const [k, v] of Object.entries(f ?? {})) {
      if (/^\$(and|or|nor)$/.test(k)) {
        out[k] = (v as Doc[]).map((x) => castFilter(s, x, model));
        continue;
      }
      const t: Field | undefined = k === '_id' && !s.fields.has('_id') ? { kind: 'ObjectId', o: {} } : walk(s.fields, k);
      const inner = t?.kind === 'Array' ? t.of! : t;
      const one = (x: Any): Any => (inner === undefined || inner.kind === 'Sub' || inner.kind === 'Nested' || x instanceof RegExp ? x : cast({ ...inner, o: { ...inner.o, trim: false } }, x, k, model));
      if (isPlain(v) && Object.keys(v).some((x) => x.startsWith('$'))) {
        if (settings.sanitizeFilter) {
          out[k] = one(v);
          continue;
        }
        out[k] = Object.fromEntries(Object.entries(v).map(([op, x]) => [op, /^\$(in|nin|all)$/.test(op) ? (Array.isArray(x) ? x : [x]).map(one) : /^\$(eq|ne|gt|gte|lt|lte)$/.test(op) ? one(x) : op === '$not' && isPlain(x) ? castFilter(s, { [k]: x }, model)[k] : x]));
      } else out[k] = Array.isArray(v) && t?.kind !== 'Array' ? one(v) : Array.isArray(v) ? v.map(one) : one(v);
    }
    return out;
  };
  /** {points: 3} means {$set: {points: 3}}, and only what the schema knows stays. */
  const castChange = (s: Schema, u: Doc, model: string, fresh = false): Doc => {
    const out: Doc = {};
    for (const [k, v] of Object.entries(u)) {
      if (!k.startsWith('$')) {
        ((out['$set'] ??= {}) as Doc)[k] = v;
        continue;
      }
      out[k] = { ...(out[k] as Doc | undefined), ...(v as Doc) };
    }
    for (const [op, fields] of Object.entries(out) as [string, Doc][]) {
      for (const [k, v] of Object.entries(fields)) {
        const t = walk(s.fields, k);
        const known = !!t || k === '_id' || k === '__v' || k === s.stamps?.createdAt || k === s.stamps?.updatedAt;
        if (!known && s.options.strict !== false) {
          delete fields[k];
          continue;
        }
        if (!t) continue;
        const bad: Bad = {};
        if (/^\$(set|setOnInsert|min|max|inc|mul)$/.test(op)) fields[k] = one(t, v, k, k, bad, model, { defaults: false, id: newId }, true);
        else if (/^\$(push|addToSet)$/.test(op) && t.of) fields[k] = isPlain(v) && '$each' in v ? { ...v, $each: (v['$each'] as Any[]).map((x) => one(t.of!, x, k, k, bad, model, { id: newId }, true)) } : one(t.of, v, k, k, bad, model, { id: newId }, true);
        else if (op === '$pull' && t.of) fields[k] = isPlain(v) ? (t.of.schema ? castFilter(t.of.schema as Schema, v, model) : v) : cast(t.of, v, k, model);
        const e = Object.values(bad)[0];
        if (e) throw e;
      }
      if (!Object.keys(fields).length) delete out[op];
    }
    if (s.stamps) {
      const now = new Date(home.now());
      if (s.stamps.updatedAt) out['$set'] = { ...(out['$set'] as Doc | undefined), [s.stamps.updatedAt]: now };
      if (fresh && s.stamps.createdAt) out['$setOnInsert'] = { ...(out['$setOnInsert'] as Doc | undefined), [s.stamps.createdAt]: now };
    }
    if (fresh) {
      const d = build(s, {}, {}, '', model, {});
      const has = new Set(Object.values(out).flatMap((x) => Object.keys(x as Doc)));
      const more = Object.fromEntries(Object.entries({ ...d, ...(s.options.versionKey === false ? {} : { __v: 0 }) }).filter(([k]) => !has.has(k)));
      if (Object.keys(more).length) out['$setOnInsert'] = { ...more, ...(out['$setOnInsert'] as Doc | undefined) };
    }
    return out;
  };
  const fieldsOf = (x: Any): Doc | undefined => (typeof x === 'string' ? Object.fromEntries(x.split(/\s+/).filter(Boolean).map((k) => (k.startsWith('-') ? [k.slice(1), 0] : [k, 1]))) : Array.isArray(x) ? Object.fromEntries(x.map((k: string) => [k, 1])) : (x as Doc | undefined));
  const sortOf = (x: Any): Doc => (typeof x === 'string' ? Object.fromEntries(x.split(/\s+/).filter(Boolean).map((k) => (k.startsWith('-') ? [k.slice(1), -1] : [k, 1]))) : Object.fromEntries(Object.entries(x as Doc).map(([k, v]) => [k, v === 'desc' || v === 'descending' || v === -1 || v === '-1' ? -1 : 1])));

  /** Puts the real documents in the place of their ids. */
  const fillIn = async (Model: Any, docs: Doc[], asks: Any[], lean: boolean): Promise<void> => {
    for (const a of asks) {
      const s = Model.schema as Schema;
      const f = walk(s.fields, a.path as string);
      const virtual = s.virtuals.get(a.path as string);
      const ref = (a.model ?? f?.o.ref ?? f?.of?.o.ref ?? virtual?.o?.ref) as Any;
      if (!ref) {
        if (a.strictPopulate === false || settings.strictPopulate === false) continue;
        throw mistake('StrictPopulateError', `Cannot populate path \`${a.path}\` because it is not in your schema. Set the \`strictPopulate\` option to false to override.`, { path: a.path });
      }
      const Other = typeof ref === 'string' ? model(ref) : ref;
      if (virtual?.o?.ref) {
        const [mine, theirs] = [virtual.o.localField as string, virtual.o.foreignField as string];
        const found = (await Other.find({ [theirs]: { $in: docs.map((d) => d[mine]) } }).select(a.select).lean(lean)) as Any[];
        for (const d of docs) {
          const hits = found.filter((x) => String((x._doc ?? x)[theirs]) === String(d[mine]));
          d[a.path] = virtual.o.count ? hits.length : virtual.o.justOne ? (hits[0] ?? null) : hits;
        }
        continue;
      }
      const way = (a.path as string).split('.');
      const ids: Any[] = [];
      const spots: { at: Any; k: string | number }[] = [];
      const go = (x: Any, i: number): void => {
        if (x === null || typeof x !== 'object') return;
        if (Array.isArray(x)) return x.forEach((y, n) => (i === way.length ? spots.push({ at: x, k: n }) && ids.push(y) : go(y, i)));
        const k = way[i]!;
        if (i === way.length - 1) {
          if (Array.isArray(x[k])) go(x[k], i + 1);
          else if (x[k] !== undefined && x[k] !== null) (spots.push({ at: x, k }), ids.push(x[k]));
        } else go(x[k], i + 1);
      };
      for (const d of docs) go(d, 0);
      const unique = [...new Map(ids.filter(Boolean).map((x) => [String(x?._id ?? x), x?._id ?? x])).values()];
      if (!unique.length) continue;
      // 'name -_id': it is still needed to find the right place, and goes away afterwards.
      const { _id: with_, ...fields } = (fieldsOf(a.select) ?? {}) as Doc;
      const found = await Other.find({ _id: { $in: unique }, ...a.match }).select(fields).populate(a.populate).lean(lean);
      const by = new Map((found as Any[]).map((d) => [String(d._id), d]));
      if (with_ === 0) for (const d of found as Any[]) delete (d._doc ?? d)._id;
      const lists = new Set<Any[]>();
      for (const { at, k } of spots) {
        const hit = by.get(String(at[k]?._id ?? at[k]));
        at[k] = hit ?? null;
        if (Array.isArray(at)) lists.add(at);
      }
      // In a list, what is not found simply disappears.
      for (const l of lists) for (let i = l.length - 1; i >= 0; i--) if (l[i] === null) l.splice(i, 1);
    }
  };
  const wishes = (x: Any, select?: Any): Any[] => (!x ? [] : Array.isArray(x) ? x.flatMap((y) => wishes(y)) : typeof x === 'string' ? x.split(/\s+/).filter(Boolean).map((path) => ({ path, select })) : [x]);

  class Query {
    #m: Any;
    #op: string;
    #f: Doc;
    #o: Any = {};
    #u?: Doc;
    #lean = false;
    #fill: Any[] = [];
    #fail?: Any;
    #bad?: Error;
    #done?: Promise<Any>;
    constructor(m: Any, op: string, f: Doc = {}, u?: Doc, o: Any = {}) {
      this.#m = m;
      this.#op = op;
      this.#f = f ?? {};
      if (f && !isPlain(f) && op !== 'countDocuments' && !op.startsWith('findById')) this.#bad = mistake('ObjectParameterError', `Parameter "filter" to ${op}() must be an object, got "${String(f)}" (type ${typeof f})`);
      this.#u = u;
      this.#o = { ...o };
      if (o?.lean) this.#lean = true;
      if (o?.populate) this.#fill.push(...wishes(o.populate));
      if (o?.sort) this.#o.sort = sortOf(o.sort);
    }
    getFilter() {
      return this.#f;
    }
    sort(x: Any) {
      if (x) this.#o.sort = { ...this.#o.sort, ...sortOf(x) };
      return this;
    }
    skip(n: Any) {
      this.#o.skip = Number(n) || 0;
      return this;
    }
    limit(n: Any) {
      this.#o.limit = Number(n) || 0;
      return this;
    }
    /** `+hash` shows a field that is normally hidden, and leaves the others as they are. */
    readonly #plus = new Set<string>();
    select(x: Any) {
      if (!x) return this;
      const text = typeof x === 'string';
      if (text) for (const k of (x as string).split(/\s+/)) if (k.startsWith('+')) this.#plus.add(k.slice(1));
      const rest = text ? (x as string).split(/\s+/).filter((k) => !k.startsWith('+')).join(' ') : x;
      if (rest) this.#o.fields = { ...this.#o.fields, ...fieldsOf(rest) };
      if (Object.entries((this.#o.fields ?? {}) as Doc).some(([k, v]) => v === 1 && k !== '_id')) for (const k of this.#plus) (this.#o.fields as Doc)[k] = 1;
      return this;
    }
    lean(x: Any = true) {
      this.#lean = !!x;
      return this;
    }
    populate(x: Any, select?: Any) {
      this.#fill.push(...wishes(x, select));
      return this;
    }
    where(x: Any, v?: Any) {
      Object.assign(this.#f, typeof x === 'string' ? { [x]: v } : x);
      return this;
    }
    find(f: Doc = {}) {
      Object.assign(this.#f, f);
      return this;
    }
    countDocuments() {
      this.#op = 'countDocuments';
      return this;
    }
    distinct(k: string) {
      this.#op = 'distinct';
      this.#o.key = k;
      return this;
    }
    session() {
      return this;
    }
    maxTimeMS() {
      return this;
    }
    orFail(e?: Any) {
      this.#fail = e ?? (() => mistake('DocumentNotFoundError', `No document found for query "${inspect(this.#f)}" on model "${this.#m.modelName}"`));
      return this;
    }
    async explain() {
      const s = this.#m.schema as Schema;
      const p = this.#m.collection.explain(castFilter(s, this.#f, this.#m.modelName), this.#o.sort);
      return explained(p);
    }
    async #run(): Promise<Any> {
      if (this.#bad) throw this.#bad;
      const M = this.#m;
      const s = M.schema as Schema;
      const f = castFilter(s, this.#f, M.modelName);
      const u = this.#u && castChange(s, this.#u, M.modelName, !!this.#o.upsert);
      await ready(`${M.collection.name}.${this.#op.replace('findById', 'findOne').replace(/^findOneAnd.*/, 'findOneAndUpdate')}`);
      const c = M.collection as Collection;
      print(c.name, this.#op.replace('ById', 'One'), f, u, this.#o.sort || this.#o.limit || this.#o.skip ? Object.fromEntries(['sort', 'skip', 'limit'].filter((k) => this.#o[k]).map((k) => [k, this.#o[k]])) : undefined);
      await home.wait(1);
      if (u && this.#o.runValidators) {
        const bad: Bad = {};
        const d: Doc = {};
        for (const [k, v] of Object.entries({ ...(u['$set'] as Doc), ...(u['$setOnInsert'] as Doc) })) {
          const t = walk(s.fields, k);
          if (t) (checked(t, v, k, k, bad, null), (d[k] = v));
        }
        for (const k of Object.keys((u['$unset'] as Doc | undefined) ?? {})) if (walk(s.fields, k)?.o.required) bad[k] = mistake('ValidatorError', `Path \`${k}\` is required.`, { kind: 'required', path: k });
        if (Object.keys(bad).length) throw mistake('ValidationError', `Validation failed: ${Object.entries(bad).map(([k, e]) => `${k}: ${e.message}`).join(', ')}`, { errors: bad, _message: 'Validation failed' });
      }
      const out = async (d: Doc[] | Doc | null | undefined, many = false): Promise<Any> => {
        const all = many ? (d as Doc[]) : d ? [d as Doc] : [];
        const hidden = [...s.fields].filter(([k, t]) => t.o.select === false && !this.#plus.has(k) && !(this.#o.fields?.[k] === 1)).map(([k]) => k);
        for (const x of all) for (const k of hidden) delete x[k];
        const part = !!this.#o.fields && Object.keys(this.#o.fields as Doc).length > 0;
        const docs = this.#lean ? all : all.map((x) => M.hydrate(x, part));
        if (this.#fill.length) await fillIn(M, this.#lean ? docs : docs.map((x: Any) => x._doc), this.#fill, this.#lean);
        if (!all.length && this.#fail) throw typeof this.#fail === 'function' ? this.#fail() : this.#fail;
        return many ? docs : (docs[0] ?? null);
      };
      switch (this.#op) {
        case 'find':
          return out(c.find(f, this.#o), true);
        case 'findOne':
        case 'findById':
          return out(c.find(f, { ...this.#o, limit: 1 })[0]);
        case 'countDocuments':
          return c.find(f, { skip: this.#o.skip, limit: this.#o.limit }).length;
        case 'exists':
          return ((d) => (d ? { _id: d['_id'] } : null))(c.find(f, { limit: 1 })[0]);
        case 'distinct':
          return ((all) => all.filter((x, i) => all.findIndex((y) => compare(x, y) === 0) === i))(c.find(f).flatMap((d) => ((v) => (Array.isArray(v) ? v : v === undefined ? [] : [v]))((this.#o.key as string).split('.').reduce((x: Any, k) => x?.[k], d) as Any)));
        case 'findOneAndUpdate':
        case 'findByIdAndUpdate': {
          const r = c.update(f, u!, { upsert: this.#o.upsert, sort: this.#o.sort });
          const after = this.#o.new || this.#o.returnDocument === 'after' || this.#o.returnOriginal === false;
          const hit = after ? r.after : r.before;
          return out(hit && copy(project(hit, this.#o.fields as Doc | undefined)));
        }
        case 'findOneAndDelete':
        case 'findByIdAndDelete':
          return out(c.remove(f)[0]);
        case 'updateOne':
        case 'updateMany': {
          const r = c.update(f, u!, { many: this.#op === 'updateMany', upsert: this.#o.upsert });
          return { acknowledged: true, modifiedCount: r.changed, upsertedId: r.upserted ?? null, upsertedCount: r.upserted ? 1 : 0, matchedCount: r.matched };
        }
        case 'deleteOne':
        case 'deleteMany':
          return { acknowledged: true, deletedCount: c.remove(f, this.#op === 'deleteMany').length };
        default:
          throw new MongooseError(`Not in here: ${this.#op}`);
      }
    }
    exec(): Promise<Any> {
      return (this.#done ??= this.#run());
    }
    then(a: Any, b: Any) {
      return this.exec().then(a, b);
    }
    catch(b: Any) {
      return this.exec().catch(b);
    }
    finally(f: Any) {
      return this.exec().finally(f);
    }
  }
  const explained = (p: Any) => ({
    queryPlanner: { winningPlan: { ...(p.sorts ? { stage: 'SORT', inputStage: p.stage === 'COLLSCAN' ? { stage: 'COLLSCAN' } : { stage: 'FETCH', inputStage: { stage: p.stage, indexName: p.index } } } : p.stage === 'COLLSCAN' ? { stage: 'COLLSCAN' } : p.stage === 'IDHACK' ? { stage: 'IDHACK' } : { stage: 'FETCH', inputStage: { stage: 'IXSCAN', indexName: p.index } }) } },
    executionStats: { executionSuccess: true, nReturned: p.found, totalKeysExamined: p.keys, totalDocsExamined: p.docs },
  });

  /** What everything has that comes out of a model. */
  const makeModel = (title: string, s: Schema, into?: string): Any => {
    const c = home.base().collection(into ?? s.options.collection ?? plural(title));
    for (const x of s.marks) c.index(x.key, x.o);
    const run = async (when: 'pre' | 'post', name: string, on: Any, ...a: unknown[]) => {
      for (const h of s.hooks) if (h.when === when && h.name === name) {
        if (h.f.length > a.length && when === 'pre') await new Promise<void>((ok, no) => void h.f.call(on, (e?: unknown) => (e ? no(e) : ok())));
        else await h.f.call(on, ...a);
      }
    };
    class Document {
      declare _doc: Doc;
      declare $__: { bad: Bad; fresh: boolean; before: string; part: boolean };
      constructor(given: Doc = {}, _fields?: unknown, inside?: { raw: Doc; part: boolean }) {
        const bad: Bad = {};
        const hide = (k: string, v: unknown) => Object.defineProperty(this, k, { value: v, enumerable: false, writable: true, configurable: true });
        hide('$__', { bad, fresh: !inside, before: '', part: !!inside?.part });
        hide('_doc', {});
        const plain = given instanceof Document ? given.toObject() : given;
        if (inside) {
          const lists = (x: Any): Any => (Array.isArray(x) ? listOf(x.map(lists)) : isPlain(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, lists(v)])) : x);
          const raw = lists(inside.raw) as Doc;
          // What is missing gets its default, and that stands in front: this is the order of the real one.
          const whole = (fields: Map<string, Field>, from: Doc, way: string): Doc => {
            const d: Doc = {};
            for (const [k, f] of fields) {
              if (f.kind !== 'Nested' || (from[k] !== undefined && !isPlain(from[k]))) continue;
              const x = whole(f.fields!, (from[k] ?? {}) as Doc, `${way}${k}.`);
              if (Object.keys(x).length) d[k] = x;
            }
            for (const [k, f] of fields) if (f.kind !== 'Nested' && from[k] === undefined && (f.o.default !== undefined || f.kind === 'Array')) d[k] = one(f, undefined, k, way + k, bad, title, { id: newId }, false);
            for (const [k, v] of Object.entries(from)) if (!(k in d)) d[k] = v;
            return d;
          };
          this._doc = inside.part ? raw : whole(s.fields, raw, '');
          this.$__.before = JSON.stringify(this._doc);
        } else {
          this._doc = build(s, plain, bad, '', title, { id: newId, doc: this });
          for (const [k, v] of s.virtuals) if (v.set && k in plain) v.set.call(this, plain[k]);
        }
      }
      get id() {
        return this._doc['_id'] === undefined ? undefined : String(this._doc['_id']);
      }
      get _id() {
        return this._doc['_id'] as Any;
      }
      set _id(v: Any) {
        this._doc['_id'] = v;
      }
      get __v() {
        return this._doc['__v'] as Any;
      }
      get isNew() {
        return this.$__.fresh;
      }
      get errors() {
        return Object.keys(this.$__.bad).length ? this.$__.bad : undefined;
      }
      get(path: string) {
        return path.split('.').reduce((x: Any, k) => x?.[k], this._doc);
      }
      set(a: Any, b?: Any) {
        const all = typeof a === 'string' ? { [a]: b } : (a as Doc);
        for (const [k, v] of Object.entries(all)) {
          const t = walk(s.fields, k);
          if (!t) {
            if (s.virtuals.get(k)?.set) s.virtuals.get(k)!.set.call(this, v);
            else if (s.options.strict === 'throw') throw mistake('StrictModeError', `Field \`${k}\` is not in schema and strict mode is set to throw.`, { path: k });
            continue;
          }
          delete this.$__.bad[k];
          const x = v === undefined ? undefined : one(t, v, k.split('.').at(-1)!, k, this.$__.bad, title, { defaults: false, id: newId }, true);
          const way = k.split('.');
          let at: Any = this._doc;
          for (const w of way.slice(0, -1)) at = at[w] ??= {};
          if (x === undefined && !this.$__.bad[k]) delete at[way.at(-1)!];
          else if (!this.$__.bad[k]) at[way.at(-1)!] = x;
        }
        return this;
      }
      isModified(path?: string | string[]) {
        const m = this.modifiedPaths();
        return path === undefined ? m.length > 0 : [path].flat().flatMap((p) => p.split(' ')).some((p) => m.some((x) => x === p || p.startsWith(`${x}.`)));
      }
      modifiedPaths() {
        const old = this.$__.fresh ? {} : (JSON.parse(this.$__.before) as Doc);
        return Object.keys(this._doc).filter((k) => k !== '_id' && JSON.stringify(this._doc[k]) !== JSON.stringify(old[k]) && !(this.$__.fresh && (walk(s.fields, k)?.o.default !== undefined || walk(s.fields, k)?.kind === 'Array')));
      }
      markModified() {}
      async validate() {
        await run('pre', 'validate', this);
        const bad = { ...this.$__.bad };
        await verify(s, this._doc, '', bad, this, this.$__.part ? (p) => p.split('.')[0]! in this._doc : undefined);
        if (Object.keys(bad).length) throw failure(title, bad);
        await run('post', 'validate', this);
      }
      validateSync() {
        const bad = { ...this.$__.bad };
        for (const [k, f] of s.fields) checked(f, this._doc[k], k, k, bad, this);
        return Object.keys(bad).length ? failure(title, bad) : undefined;
      }
      async save() {
        await this.validate();
        await run('pre', 'save', this);
        await ready(`${c.name}.${this.$__.fresh ? 'insertOne' : 'updateOne'}`);
        await home.wait(1);
        const now = new Date(home.now());
        const plain = () => unfill(this._doc, s);
        if (this.$__.fresh) {
          if (s.stamps?.createdAt) this._doc[s.stamps.createdAt] ??= now;
          if (s.stamps?.updatedAt) this._doc[s.stamps.updatedAt] ??= now;
          if (s.options.versionKey !== false) this._doc['__v'] ??= 0;
          print(c.name, 'insertOne', plain());
          c.insert(plain());
        } else {
          const old = JSON.parse(this.$__.before) as Doc;
          const changed = JSON.stringify(this._doc) !== this.$__.before;
          if (changed) {
            if (s.stamps?.updatedAt) this._doc[s.stamps.updatedAt] = now;
            if (s.options.optimisticConcurrency || Object.keys(this._doc).some((k) => Array.isArray(this._doc[k]) && (old[k] as Any[] | undefined)?.length !== undefined && (this._doc[k] as Any[]).length < (old[k] as Any[]).length)) {
              const r = c.find({ _id: this._doc['_id'], __v: this._doc['__v'] }, { limit: 1 });
              if (!r.length) throw mistake('VersionError', `No matching document found for id "${this.id}" version ${this._doc['__v']} modifiedPaths "${this.modifiedPaths().join(', ')}"`);
              this._doc['__v'] = ((this._doc['__v'] as number | undefined) ?? 0) + 1;
            }
            // Only what is different goes out, and new things in a list are pushed. So two who change different things do not get in each other's way.
            const [set, push, gone]: [Doc, Doc, Doc] = [{}, {}, {}];
            const differ = (a: Any, b: Any, way: string): void => {
              for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
                const [x, y, path] = [a[k], b[k], way + k];
                if (path === '_id' || JSON.stringify(x) === JSON.stringify(y)) continue;
                if (y === undefined) gone[path] = 1;
                else if (isPlain(x) && isPlain(y)) differ(x, y, `${path}.`);
                else if (Array.isArray(x) && Array.isArray(y) && y.length > x.length && x.every((v, i) => JSON.stringify(v) === JSON.stringify(y[i]))) push[path] = { $each: y.slice(x.length) };
                else set[path] = y;
              }
            };
            differ(old, plain(), '');
            const more = Object.keys(push).length > 0 && s.options.versionKey !== false && !('__v' in set);
            const change = { ...(Object.keys(set).length ? { $set: set } : {}), ...(Object.keys(push).length ? { $push: push } : {}), ...(Object.keys(gone).length ? { $unset: gone } : {}), ...(more ? { $inc: { __v: 1 } } : {}) };
            print(c.name, 'updateOne', { _id: this._doc['_id'] }, change);
            const r = c.update({ _id: this._doc['_id'] }, change);
            if (more) this._doc['__v'] = ((this._doc['__v'] as number | undefined) ?? 0) + 1;
            if (!r.matched) throw mistake('DocumentNotFoundError', `No document found for query "${inspect({ _id: this._doc['_id'] })}" on model "${title}"`);
          }
        }
        this.$__.fresh = false;
        this.$__.before = JSON.stringify(this._doc);
        await run('post', 'save', this, this);
        return this;
      }
      async deleteOne() {
        await ready(`${c.name}.deleteOne`);
        c.remove({ _id: this._doc['_id'] });
        return { acknowledged: true, deletedCount: 1 };
      }
      async populate(x: Any, select?: Any) {
        await ready(`${c.name}.find`);
        await fillIn(Model, [this._doc], wishes(x, select), false);
        return this;
      }
      populated(path: string) {
        return this._doc[path]?._id;
      }
      equals(o: Any) {
        return String(this._id) === String(o?._id);
      }
      toObject(o: Any = s.options.toObject ?? {}) {
        const plain = (x: Any): Any => (x instanceof Document || x?.$__ ? x.toObject(o) : Array.isArray(x) ? x.map(plain) : isPlain(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, plain(v)])) : x);
        const d = plain(this._doc) as Doc;
        if (o.virtuals || o.getters) {
          for (const [k, v] of s.virtuals) if (v.get) d[k] = v.get.call(this, undefined, v, this);
          if (this.id !== undefined && s.options.id !== false && !('id' in d)) d['id'] = this.id;
        } else for (const [k, v] of s.virtuals) if (v.o?.ref && this._doc[k] !== undefined) d[k] = plain(this._doc[k]);
        if (o.versionKey === false) delete d['__v'];
        if (typeof o.transform === 'function') return (o.transform(this, d, o) ?? d) as Doc;
        return d;
      }
      toJSON(o: Any = s.options.toJSON ?? {}) {
        return this.toObject({ ...o, transform: o.transform });
      }
      toString() {
        return inspect(this._doc);
      }
      [CUSTOM]() {
        return inspect(this._doc);
      }
      static hydrate(raw: Doc, part = false) {
        return new (Model as Any)({}, undefined, { raw, part });
      }
    }
    for (const [k] of s.fields) if (!(k in Document.prototype)) Object.defineProperty(Document.prototype, k, { get(this: Any) {
      return this._doc[k];
    }, set(this: Any, v: unknown) {
      this.set(k, v);
    }, configurable: true });
    for (const k of [s.stamps?.createdAt, s.stamps?.updatedAt]) if (k) Object.defineProperty(Document.prototype, k, { get(this: Any) {
      return this._doc[k];
    }, configurable: true });
    for (const [k, v] of s.virtuals) if (!(k in Document.prototype)) Object.defineProperty(Document.prototype, k, { get(this: Any) {
      return v.get ? v.get.call(this) : this._doc[k];
    }, set(this: Any, x: unknown) {
      v.set?.call(this, x);
    }, configurable: true });
    for (const [k, f] of Object.entries(s.methods)) Object.defineProperty(Document.prototype, k, { value: f, configurable: true, writable: true });

    const Model: Any = Document;
    const q = (op: string) => (f?: Doc, a?: Any, b?: Any) => new Query(Model, op, f, a, b);
    const byId = (id: Any) => ({ _id: id === undefined ? null : id });
    Object.defineProperty(Model, 'name', { value: 'model' });
    Object.assign(Model, {
      modelName: title,
      schema: s,
      collection: c,
      db: mongoose.connection,
      find: (f?: Doc, fields?: Any, o?: Any) => new Query(Model, 'find', f, undefined, o).select(fields),
      findOne: (f?: Doc, fields?: Any, o?: Any) => new Query(Model, 'findOne', f, undefined, o).select(fields),
      findById: (id: Any, fields?: Any, o?: Any) => new Query(Model, 'findById', byId(id), undefined, o).select(fields),
      countDocuments: q('countDocuments'),
      estimatedDocumentCount: q('countDocuments'),
      exists: q('exists'),
      distinct: (k: string, f?: Doc) => new Query(Model, 'distinct', f, undefined, { key: k }),
      findOneAndUpdate: q('findOneAndUpdate'),
      findByIdAndUpdate: (id: Any, u: Any, o?: Any) => new Query(Model, 'findByIdAndUpdate', byId(id), u, o),
      findOneAndDelete: (f: Doc, o?: Any) => new Query(Model, 'findOneAndDelete', f, undefined, o),
      findByIdAndDelete: (id: Any, o?: Any) => new Query(Model, 'findByIdAndDelete', byId(id), undefined, o),
      updateOne: q('updateOne'),
      updateMany: q('updateMany'),
      deleteOne: (f: Doc) => new Query(Model, 'deleteOne', f),
      deleteMany: (f: Doc) => new Query(Model, 'deleteMany', f),
      create: async (a: Any, ...more: Any[]) => {
        if (Array.isArray(a)) {
          const all = [];
          for (const x of a) all.push(await new Model(x).save());
          return all;
        }
        const first = await new Model(a).save();
        if (!more.length) return first;
        const all = [first];
        for (const x of more) all.push(await new Model(x).save());
        return all;
      },
      insertMany: async (all: Any) => {
        const docs = [all].flat().map((x: Doc) => new Model(x));
        for (const d of docs) await d.validate();
        await ready(`${c.name}.insertMany`);
        for (const d of docs) await d.save();
        return docs;
      },
      insertOne: async (x: Any) => new Model(x).save(),
      bulkWrite: async (ops: Any[]) => {
        await ready(`${c.name}.bulkWrite`);
        const n = { insertedCount: 0, matchedCount: 0, modifiedCount: 0, deletedCount: 0, upsertedCount: 0 };
        for (const o of ops) {
          const [k, v] = Object.entries(o as object)[0] as [string, Any];
          if (k === 'insertOne') (await new Model(v.document).save(), n.insertedCount++);
          else if (k.startsWith('update')) {
            const r = await (new Query(Model, k, v.filter, v.update, { upsert: v.upsert }) as Any);
            n.matchedCount += r.matchedCount;
            n.modifiedCount += r.modifiedCount;
            n.upsertedCount += r.upsertedCount;
          } else n.deletedCount += (await (new Query(Model, k, v.filter) as Any)).deletedCount;
        }
        return n;
      },
      aggregate: (steps: Doc[] = []) => {
        const all = [...steps];
        const self: Any = {
          exec: async () => {
            await ready(`${c.name}.aggregate`);
            print(c.name, 'aggregate', all);
            await home.wait(1);
            return c.aggregate(all);
          },
          then: (a: Any, b: Any) => self.exec().then(a, b),
          catch: (b: Any) => self.exec().catch(b),
        };
        for (const k of ['match', 'group', 'sort', 'limit', 'skip', 'project', 'unwind', 'lookup', 'addFields'] as const) self[k] = (x: Any) => (all.push({ [`$${k}`]: k === 'sort' ? sortOf(x) : x }), self);
        return self;
      },
      populate: async (d: Any, x: Any) => {
        await fillIn(Model, [d].flat().map((y: Any) => y._doc ?? y), wishes(x), false);
        return d;
      },
      init: async () => Model,
      syncIndexes: async () => [],
      createIndexes: async () => {},
      startSession: () => mongoose.startSession(),
      watch: () => {
        throw new MongoError('MongoServerError', 'The $changeStream stage is only supported on replica sets', { code: 40573 });
      },
    });
    for (const [k, f] of Object.entries(s.statics)) Model[k] = f;
    return Model;
  };
  /** Only the ids go into the database, not what has been put in their place. */
  const unfill = (d: Doc, s: Schema): Doc => {
    const go = (x: Any, f: Field | undefined): Any => {
      if (x === null || x === undefined) return x;
      if (f?.kind === 'ObjectId') return x._id ?? x;
      if (Array.isArray(x)) return x.map((y) => go(y, f?.of));
      if (isPlain(x)) return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, go(v, f?.schema ? (f.schema as Schema).fields.get(k) : f?.fields?.get(k))]));
      return x;
    };
    return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, go(v, s.fields.get(k))]));
  };
  const model = (title: string, s?: Schema, into?: string): Any => {
    const old = models.get(title);
    if (!s) {
      if (!old) throw mistake('MissingSchemaError', `Schema hasn't been registered for model "${title}".\nUse mongoose.model(name, schema)`);
      return old;
    }
    if (old && old.schema !== s) throw mistake('OverwriteModelError', `Cannot overwrite \`${title}\` model once compiled.`);
    if (old) return old;
    const m = makeModel(title, s instanceof Schema ? s : new Schema(s), into);
    models.set(title, m);
    return m;
  };
  const ears: Record<string, Any[]> = {};
  const connection: Any = {
    get readyState() {
      return up ? 1 : 0;
    },
    get name() {
      return home.base().name;
    },
    host: 'localhost',
    on: (n: string, f: Any) => ((ears[n] ??= []).push(f), connection),
    once: (n: string, f: Any) => connection.on(n, f),
    close: async () => mongoose.disconnect(),
    dropDatabase: async () => home.base().all.forEach((c) => (c.docs = [])),
    collection: (n: string) => home.base().collection(n),
    transaction: async (f: Any) => (await mongoose.startSession()).withTransaction(f),
    get db() {
      return { admin: () => ({ ping: async () => ({ ok: 1 }) }) };
    },
  };
  const mongoose: Any = {
    Schema,
    Types,
    model,
    models: new Proxy({}, { get: (_, k) => models.get(String(k)), has: (_, k) => models.has(String(k)) }),
    connection,
    Error: Object.assign(MongooseError, { ValidationError, CastError, MongooseError }),
    MongooseError,
    set: (k: string, v: Any) => ((settings[k] = v), mongoose),
    get: (k: string) => settings[k] as Any,
    isValidObjectId: (x: unknown) => ObjectId.isValid(x),
    isObjectIdOrHexString: (x: unknown) => x instanceof ObjectId || (typeof x === 'string' && /^[0-9a-f]{24}$/i.test(x)),
    trusted: (x: unknown) => x,
    connect: async (uri: Any) => {
      if (typeof uri !== 'string') throw new MongooseError(`The \`uri\` parameter to \`openUri()\` must be a string, got "${typeof uri}". Make sure the first parameter to \`mongoose.connect()\` or \`mongoose.createConnection()\` is a string.`);
      if (!/^mongodb(\+srv)?:\/\//.test(uri)) throw new MongoError('MongoParseError', 'Invalid scheme, expected connection string to start with "mongodb://" or "mongodb+srv://"');
      const host = /@?([\w.-]+)(?::(\d+))?(?:\/|$|\?)/.exec(uri.replace(/^mongodb(\+srv)?:\/\/(?:[^@/]*@)?/, ''));
      await home.wait(30);
      if (host && /wrong|nowhere/.test(host[1]!)) {
        await home.wait(30_000);
        throw mistake('MongooseServerSelectionError', `getaddrinfo ENOTFOUND ${host[1]}`);
      }
      up = ever = true;
      for (const f of ears['connected'] ?? []) f();
      return mongoose;
    },
    disconnect: async () => {
      up = false;
      for (const f of ears['disconnected'] ?? []) f();
    },
    startSession: async () => {
      // All or nothing: the state from before is kept until everything has worked.
      let kept: [Collection, Doc[]][] = [];
      const s: Any = {
        startTransaction: () => void (kept = [...home.base().all.values()].map((c) => [c, copy(c.docs)])),
        commitTransaction: async () => void (kept = []),
        abortTransaction: async () => void kept.forEach(([c, d]) => (c.docs = d)),
        endSession: async () => {},
        withTransaction: async (f: Any) => {
          s.startTransaction();
          try {
            const r = await f(s);
            await s.commitTransaction();
            return r;
          } catch (e) {
            await s.abortTransaction();
            throw e;
          }
        },
      };
      return s;
    },
  };
  mongoose.mongoose = mongoose;
  mongoose.Schema.Types = Types;
  return mongoose;
}
export { Types };
