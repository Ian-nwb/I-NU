/** How Node writes things into its console: the same breaks, the same blanks, the same three points. tests/serve.test.ts compares it. */

const CUSTOM = Symbol.for('nodejs.util.inspect.custom');
/** Of a list, only the first ones are shown. */
const MOST = 100;
type Any = Record<PropertyKey, unknown>;
interface Pen {
  /** What we are in the middle of. Whoever comes again is a circle. */
  seen: unknown[];
  rings: Map<unknown, number>;
  /** How far the text is moved to the right. */
  ind: number;
  /** The deepest place in what was written last. */
  low: number;
  /** Longer lines are broken. */
  wide: number;
  /** Below that, there is only [Object]. */
  deep: number;
}

const ESC: Record<string, string> = { '\n': '\\n', '\t': '\\t', '\r': '\\r', '\b': '\\b', '\f': '\\f', '\v': '\\v', '\\': '\\\\' };
/** A text in quotes: single ones, unless there are some inside. */
function quote(t: string): string {
  const q = !t.includes("'") ? "'" : !t.includes('"') ? '"' : !t.includes('`') && !t.includes('${') ? '`' : "'";
  // eslint-disable-next-line no-control-regex
  const s = t.replace(/[\x00-\x1f\\\x7f-\x9f]/g, (c) => ESC[c] ?? `\\x${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`);
  return `${q}${q === "'" ? s.replace(/'/g, "\\'") : s}${q}`;
}
const text = (p: Pen, t: string) =>
  t.length > 16 && t.length > p.wide - p.ind - 4
    ? t.split(/(?<=\n)/).map(quote).join(` +\n${' '.repeat(p.ind + 2)}`)
    : quote(t);

/** The name of the class, or null if there is none. */
function kindOf(x: object): string | null {
  for (let o: object | null = x; o; o = Object.getPrototypeOf(o) as object | null) {
    const c = Object.getOwnPropertyDescriptor(o, 'constructor')?.value as unknown;
    if (typeof c === 'function' && c.name && (x instanceof c || c === Object)) return c.name;
  }
  return null;
}
const front = (kind: string | null, tag: string, what: string, size = '') =>
  kind === null ? `[${what}${size}: null prototype] ${tag && tag !== what ? `[${tag}] ` : ''}` : tag && tag.split('.').at(-1) !== kind ? `${kind}${size} [${tag}] ` : `${kind}${size} `;

/** Many short things of a list stand next to each other, in columns. */
function columns(p: Pen, all: string[], x: unknown[]): string[] {
  const n = all.length - (x.length > MOST ? 1 : 0);
  const size = all.slice(0, n).map((t) => t.length);
  const total = size.reduce((a, b) => a + b + 2, 0);
  const widest = Math.max(...size) + 2;
  if (widest * 3 + p.ind >= p.wide || !(total / widest > 5 || widest <= 8)) return all;
  // Short things get more columns, so that the whole looks like a square.
  const wide = Math.max(widest - 3 - Math.sqrt(widest - total / all.length), 1);
  const cols = Math.min(Math.round(Math.sqrt(2.5 * wide * n) / wide), Math.floor((p.wide - p.ind) / widest), 12);
  if (cols <= 1) return all;
  const width = Array.from({ length: cols }, (_, i) => Math.max(...size.filter((_, k) => k % cols === i)) + 2);
  const right = x.slice(0, all.length).every((v) => typeof v === 'number' || typeof v === 'bigint') && all.length <= x.length;
  const out: string[] = [];
  for (let i = 0; i < n; i += cols) {
    const line = all.slice(i, Math.min(i + cols, n));
    out.push(line.map((t, k) => (k < line.length - 1 ? (right ? `${t}, `.padStart(width[k]!) : `${t}, `.padEnd(width[k]!)) : right ? t.padStart(width[k]! - 2) : t)).join(''));
  }
  return n < all.length ? [...out, all[n]!] : out;
}
/** Everything in one line if it is short and not too deep, otherwise a line for each. */
function join(p: Pen, parts: string[], base: string, [a, b]: readonly [string, string], depth: number, list?: unknown[], tall = false): string {
  const out = list && parts.length > 6 ? columns(p, parts, list) : parts;
  const pre = base ? `${base} ` : '';
  if (p.low - depth < 3 && out.length === parts.length && !tall) {
    const length = out.reduce((n, t) => n + t.length, 0) + out.length * 2 + p.ind + a.length + base.length + 10;
    const one = out.join(', ');
    if (length <= p.wide && !base.includes('\n') && !one.includes('\n')) return `${pre}${a} ${one} ${b}`;
  }
  const gap = `\n${' '.repeat(p.ind)}`;
  return `${pre}${a}${gap}  ${out.join(`,${gap}  `)}${gap}${b}`;
}
const func = (f: Any & { name: string }): string => {
  const src = Function.prototype.toString.call(f);
  if (/^class\b/.test(src)) {
    const parent = (Object.getPrototypeOf(f) as { name?: string }).name;
    return `[class ${(Object.hasOwn(f, 'name') && f.name) || '(anonymous)'}${parent ? ` extends ${parent}` : ''}]`;
  }
  return `[${/^async\b/.test(src) ? 'Async' : ''}${/^(async\s+)?function\s*\*/.test(src) ? 'Generator' : ''}Function${f.name ? `: ${f.name}` : ' (anonymous)'}]`;
};

function show(p: Pen, x: unknown, depth: number): string {
  if (typeof x === 'string') return text(p, x);
  if (typeof x === 'bigint') return `${x}n`;
  if (x === null || (typeof x !== 'object' && typeof x !== 'function')) return Object.is(x, -0) ? '-0' : String(x);
  const o = x as Any;
  const own = o[CUSTOM];
  if (typeof own === 'function') {
    const r = (own as (d: number, o: object, f: typeof inspect) => unknown).call(x, p.deep - depth, { depth: p.deep - depth }, inspect);
    if (r !== x) return typeof r === 'string' ? r.replaceAll('\n', `\n${' '.repeat(p.ind)}`) : show(p, r, depth);
  }
  if (p.seen.includes(x)) {
    if (!p.rings.has(x)) p.rings.set(x, p.rings.size + 1);
    return `[Circular *${p.rings.get(x)}]`;
  }

  const kind = kindOf(x);
  const t = o[Symbol.toStringTag];
  const tag = typeof t === 'string' && !Object.prototype.propertyIsEnumerable.call(x, Symbol.toStringTag) ? t : '';
  const isList = Array.isArray(x);
  const view = ArrayBuffer.isView(x) && !(x instanceof DataView) ? (x as unknown as Uint8Array) : undefined;
  if (view && (kind === 'Buffer' || kind === 'FastBuffer')) return `<Buffer ${[...view.subarray(0, 50)].map((b) => b.toString(16).padStart(2, '0')).join(' ')}${view.length > 50 ? ` ... ${view.length - 50} more byte${view.length > 51 ? 's' : ''}` : ''}>`;
  let keys: PropertyKey[] = [...Object.keys(x).filter((k) => !(isList || view) || !/^\d+$/.test(k)), ...Object.getOwnPropertySymbols(x).filter((s) => Object.prototype.propertyIsEnumerable.call(x, s))];
  let base = '';
  let braces: [string, string] = ['{', '}'];
  let inner: (() => string[]) | undefined;
  let list: unknown[] | undefined;
  const nested = (v: unknown, by = 2) => {
    p.ind += by;
    const s = show(p, v, depth + 1);
    p.ind -= by;
    return s;
  };
  if (isList || view) {
    list = view ? [...view] : (x as unknown[]);
    const size = list.length;
    braces = [`${kind === 'Array' && !tag ? '' : front(kind, tag, 'Array', `(${size})`)}[`, ']'];
    if (!size && !keys.length) return `${braces[0]}]`;
    inner = () => {
      const out: string[] = [];
      let i = 0;
      for (; i < size && out.length < MOST; i++) {
        if (view || Object.hasOwn(list!, i)) out.push(nested(list![i]));
        else {
          const from = i;
          while (i + 1 < size && !Object.hasOwn(list!, i + 1)) i++;
          out.push(`<${i - from + 1} empty item${i > from ? 's' : ''}>`);
        }
      }
      if (i < size) out.push(`... ${size - i} more item${size - i > 1 ? 's' : ''}`);
      return out;
    };
  } else if (x instanceof Map || x instanceof Set) {
    const pre = front(kind, tag, x instanceof Map ? 'Map' : 'Set', `(${x.size})`);
    if (!x.size && !keys.length) return `${pre}{}`;
    braces = [`${pre}{`, '}'];
    inner = () => (x instanceof Map ? [...x].map(([k, v]) => `${nested(k)} => ${nested(v)}`) : [...x].map((v) => nested(v)));
  } else if (typeof x === 'function') {
    base = func(x as unknown as Any & { name: string });
    if (!keys.length) return base;
  } else if (x instanceof Date) {
    base = isNaN(+x) ? 'Invalid Date' : x.toISOString();
    if (!keys.length) return base;
  } else if (x instanceof RegExp) {
    base = String(x);
    if (!keys.length) return base;
  } else if (x instanceof Error) {
    [base, keys] = fault(p, x, kind, keys);
    if (!keys.length) return base;
  } else if (x instanceof Promise) {
    // Nobody can look into a promise from outside.
    braces[0] = `${front(kind, tag, 'Promise')}{`;
    inner = () => ['<pending>'];
  } else if (x instanceof WeakMap || x instanceof WeakSet) {
    braces[0] = `${front(kind, tag, 'WeakMap')}{`;
    inner = () => ['<items unknown>'];
  } else if (x instanceof URLSearchParams) {
    if (![...x].length) return 'URLSearchParams {}';
    braces[0] = 'URLSearchParams {';
    inner = () => [...x].map(([k, v]) => `${quote(k)} => ${quote(v)}`);
  } else {
    if (kind !== 'Object' || tag) braces[0] = `${front(kind, tag, 'Object')}{`;
    if (!keys.length) return `${braces[0]}}`;
  }
  if (depth > p.deep) return `[${isList ? 'Array' : front(kind, tag, 'Object').trim()}]`.replace(/^\[\[(.*)\]\]$/, '[$1]');

  p.seen.push(x);
  p.low = depth + 1;
  const parts = [
    ...(inner?.() ?? []),
    ...keys.map((k) => {
      const d = Object.getOwnPropertyDescriptor(x, k)!;
      const name = typeof k === 'symbol' ? String(k) : /^[a-zA-Z_][a-zA-Z_0-9]*$/.test(String(k)) ? String(k) : quote(String(k));
      return `${d.enumerable ? name : `[${name}]`}: ${d.get ? (d.set ? '[Getter/Setter]' : '[Getter]') : d.set ? '[Setter]' : nested(d.value)}`;
    }),
  ];
  p.seen.pop();
  const ring = p.rings.get(x);
  if (ring) base = `<ref *${ring}>${base ? ` ${base}` : ''}`;
  // In truth there are always lines below an error, also if none of them is ours.
  return join(p, parts, base, braces, depth + 1, list, x instanceof Error);
}
/** An error: its text with our own files, and what somebody has written onto it. */
function fault(p: Pen, e: Error, kind: string | null, keys: PropertyKey[]): [string, PropertyKey[]] {
  let s = ways(typeof e.stack === 'string' && e.stack ? e.stack : Error.prototype.toString.call(e));
  const [name, message] = [String(e.name ?? 'Error'), e.message];
  const rest = keys.filter((k) => k !== 'stack' && !(k === 'message' && s.includes(message)) && !(k === 'name' && s.includes(name)));
  for (const k of ['cause', 'errors']) if (Object.hasOwn(e, k) && !rest.includes(k)) rest.push(k);
  if (name.endsWith('Error') && s.startsWith(name) && /^(:|\n|$)/.test(s.slice(name.length)) && kind && kind !== name) s = kind.includes(name) ? `${kind}${s.slice(name.length)}` : `${kind} [${name}]${s.slice(name.length)}`;
  return [s.replaceAll('\n', `\n${' '.repeat(p.ind)}`), rest];
}

/** What `util.inspect` makes of it. */
export function inspect(x: unknown, o: { depth?: number | null; breakLength?: number } = {}): string {
  return show({ seen: [], rings: new Map(), ind: 0, low: 0, wide: o.breakLength ?? 80, deep: o.depth === null ? Infinity : (o.depth ?? 2) }, x, 0);
}
/** console.log('%s is %d', …) */
export function line(all: unknown[]): string {
  const rest = [...all];
  if (typeof rest[0] === 'string' && /%[sdifjoOc%]/.test(rest[0]) && rest.length > 1) {
    const form = rest.shift() as string;
    rest.unshift(form.replace(/%([sdifjoOc%])/g, (t, k: string) => (k === '%' ? '%' : !rest.length ? t : ((v: unknown) => (k === 'c' ? '' : k === 'd' ? String(Number(v)) : k === 'i' ? String(parseInt(String(v))) : k === 'f' ? String(parseFloat(String(v))) : k === 'j' ? JSON.stringify(v) : typeof v === 'string' && k === 's' ? v : inspect(v)))(rest.shift()))));
  }
  return rest.map((x) => (typeof x === 'string' ? x : inspect(x))).join(' ');
}
/** The text of an error with the lines of our own files. What happens inside of Express helps nobody. */
function ways(all: string): string {
  const at = all.search(/\n\s+at /);
  if (at < 0) return all;
  const mine = all
    .slice(at + 1)
    .split('\n')
    .filter((l) => l.includes('/app/') && !l.includes('node_modules'))
    // The code runs inside of a function that adds two lines in front.
    .map((l) => l.replace(/^\s+at (?:async )?(?:(?:Object|Server|Function|Module)\.)?/, (t) => (t.includes('async') ? '    at async ' : '    at ')).replace(/\beval \((?=\/app)|<anonymous> \((?=\/app)/, '(').replace(/(\/app\/[^:)]+):(\d+):(\d+)/, (_, f: string, n: string, c: string) => `${f}:${Number(n) - 2}:${c}`))
    .map((l) => l.replace(/at \((\/app[^)]*)\)/, 'at $1'));
  return [all.slice(0, at), ...mine.slice(0, 4)].join('\n');
}
/** `e.stack`, for those who only print that. */
export function trace(e: unknown): string {
  if (e && typeof e === 'object' && 'stack' in e) return ways(typeof e.stack === 'string' ? e.stack : String(e));
  return typeof e === 'string' ? e : inspect(e);
}
