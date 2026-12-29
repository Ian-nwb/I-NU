/** The language of PowerShell: values, words, and running them. The commands themselves are in cmds.ts and ad.ts. */

/* -------------------------------------------------------------- values */

/** A thing with properties. Their names are found in any spelling. */
export class Obj {
  readonly type: string;
  readonly props = new Map<string, Val | (() => Val)>();
  /** What it is as a text, if it is not the list of its properties. */
  text?: string;
  /** Changes something behind it: $user.Department = 'IT' does not, but Stop() of a service does. */
  does: Record<string, (...a: Val[]) => Val> = {};
  constructor(type: string, props: Record<string, Val | (() => Val)> = {}) {
    this.type = type;
    for (const [k, v] of Object.entries(props)) this.props.set(k, v);
  }
  name(k: string): string | undefined {
    if (this.props.has(k)) return k;
    const l = k.toLowerCase();
    return [...this.props.keys()].find((n) => n.toLowerCase() === l);
  }
  get(k: string): Val {
    const n = this.name(k);
    const v = n === undefined ? null : this.props.get(n)!;
    return typeof v === 'function' ? v() : v;
  }
  set(k: string, v: Val): void {
    this.props.set(this.name(k) ?? k, v);
  }
  has(k: string): boolean {
    return this.name(k) !== undefined;
  }
}
/** @{a=1} */
export class Hash extends Obj {
  constructor(props: Record<string, Val> = {}) {
    super('Hashtable', props);
  }
}
/** A moment, in seconds of Manila. */
export class Moment {
  readonly t: number;
  constructor(t: number) {
    this.t = t;
  }
}
export class Span {
  readonly s: number;
  constructor(s: number) {
    this.s = s;
  }
}
/** 2.5, or 6.0: a number that may have something behind the point. Tables show it with three digits. */
export class Dbl {
  readonly v: number;
  constructor(v: number) {
    this.v = v;
  }
}
export class Block {
  readonly body: St[];
  readonly src: string;
  readonly params: Param[];
  constructor(body: St[], src: string, params: Param[] = []) {
    this.body = body;
    this.src = src;
    this.params = params;
  }
}
/** A password that nobody can read. */
export class Secret {
  readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
}
export type Val = string | number | boolean | null | Val[] | Obj | Moment | Span | Dbl | Block | Secret;

export const num = (n: number): Val => (Number.isInteger(n) ? n : new Dbl(n));
/** Turns a decimal number into a text, with 15 digits at most. */
const digits = (n: number): string => (Number.isInteger(n) ? String(n) : String(Number(n.toPrecision(15))));

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const parts = (t: number) => {
  const d = new Date((t + 28800) * 1000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), i: d.getUTCMinutes(), s: d.getUTCSeconds(), w: d.getUTCDay() };
};
/** yyyy-MM-dd HH:mm, as in .NET */
export function dated(t: number, form: string): string {
  const p = parts(t);
  const z = (n: number) => String(n).padStart(2, '0');
  const f = ({ d: 'M/d/yyyy', D: 'dddd, MMMM d, yyyy', t: 'h:mm tt', T: 'h:mm:ss tt', g: 'M/d/yyyy h:mm tt', G: 'M/d/yyyy h:mm:ss tt', s: 'yyyy-MM-ddTHH:mm:ss', o: 'yyyy-MM-ddTHH:mm:ss.0000000+08:00', F: 'dddd, MMMM d, yyyy h:mm:ss tt', u: 'yyyy-MM-dd HH:mm:ssZ' } as Record<string, string>)[form] ?? form;
  return f.replace(/yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|tt|'[^']*'/g, (k) => (k[0] === "'" ? k.slice(1, -1) : ({ yyyy: String(p.y), yy: z(p.y % 100), MMMM: MONTHS[p.m]!, MMM: MONTHS[p.m]!.slice(0, 3), MM: z(p.m + 1), M: String(p.m + 1), dddd: DAYS[p.w]!, ddd: DAYS[p.w]!.slice(0, 3), dd: z(p.d), d: String(p.d), HH: z(p.h), H: String(p.h), hh: z(p.h % 12 || 12), h: String(p.h % 12 || 12), mm: z(p.i), m: String(p.i), ss: z(p.s), s: String(p.s), tt: p.h < 12 ? 'AM' : 'PM' })[k]!));
}
export function dateOf(v: Val, now: number): number | undefined {
  if (v instanceof Moment) return v.t;
  const t = str(v).trim();
  if (/^today$/i.test(t)) return now - ((now + 28800) % 86400);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(t);
  if (iso) return Date.UTC(+iso[1]!, +iso[2]! - 1, +iso[3]!, +(iso[4] ?? 0) - 8, +(iso[5] ?? 0), +(iso[6] ?? 0)) / 1000;
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: (\d{1,2}):(\d{2})(?::(\d{2}))?(?: (AM|PM))?)?$/i.exec(t);
  if (us) return Date.UTC(+us[3]!, +us[1]! - 1, +us[2]!, (+(us[4] ?? 0) % (us[7] ? 12 : 24)) + (/pm/i.test(us[7] ?? '') ? 12 : 0) - 8, +(us[5] ?? 0), +(us[6] ?? 0)) / 1000;
  const only = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (only) return now - ((now + 28800) % 86400) + +only[1]! * 3600 + +only[2]! * 60;
  return undefined;
}
export const span = (s: number): string => `${s < 0 ? '-' : ''}${Math.abs(s) >= 86400 ? `${Math.floor(Math.abs(s) / 86400)}.` : ''}${[Math.floor((Math.abs(s) % 86400) / 3600), Math.floor((Math.abs(s) % 3600) / 60), Math.floor(Math.abs(s) % 60)].map((n) => String(n).padStart(2, '0')).join(':')}`;

/** What "$x" makes out of a value. */
export function str(v: Val | undefined): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (v instanceof Dbl) return digits(v.v);
  if (Array.isArray(v)) return v.map(str).join(' ');
  if (v instanceof Moment) return dated(v.t, 'MM/dd/yyyy HH:mm:ss');
  if (v instanceof Span) return span(v.s);
  if (v instanceof Block) return v.src;
  if (v instanceof Secret) return 'System.Security.SecureString';
  if (v instanceof Hash) return 'System.Collections.Hashtable';
  if (v.text !== undefined) return v.text;
  if (v.type !== 'PSCustomObject') return v.type;
  return `@{${[...v.props.keys()].map((k) => `${k}=${str(v.get(k))}`).join('; ')}}`;
}
export function number(v: Val): number | undefined {
  if (typeof v === 'number') return v;
  if (v instanceof Dbl) return v.v;
  if (typeof v === 'boolean') return Number(v);
  if (v === null) return 0;
  if (typeof v === 'string') return /^\s*[-+]?(\d+(\.\d*)?|\.\d+)(e[-+]?\d+)?\s*$/i.test(v) ? Number(v) : /^\s*0x[\da-f]+\s*$/i.test(v) ? parseInt(v, 16) : undefined;
  return undefined;
}
export const truth = (v: Val | undefined): boolean => (Array.isArray(v) ? (v.length === 1 ? truth(v[0]) : v.length > 0) : v === null || v === undefined ? false : typeof v === 'string' ? v !== '' : typeof v === 'number' ? v !== 0 : typeof v === 'boolean' ? v : v instanceof Dbl ? v.v !== 0 : true);
export const list = (v: Val | undefined): Val[] => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
export const typeOf = (v: Val): string => (v === null ? '' : typeof v === 'string' ? 'String' : typeof v === 'number' ? 'Int32' : typeof v === 'boolean' ? 'Boolean' : v instanceof Dbl ? 'Double' : Array.isArray(v) ? 'Object[]' : v instanceof Moment ? 'DateTime' : v instanceof Span ? 'TimeSpan' : v instanceof Block ? 'ScriptBlock' : v instanceof Secret ? 'SecureString' : v.type);

/** Which of the two comes first? Letters big and small are the same, and the kind of the left one counts. */
export function compare(a: Val, b: Val, exact = false): number {
  const n = number(a);
  if (typeof a !== 'string' && n !== undefined && a !== null) {
    const m = number(b);
    if (m !== undefined) return n < m ? -1 : n > m ? 1 : 0;
  }
  if (a instanceof Moment) {
    const m = dateOf(b, 0);
    if (m !== undefined) return a.t < m ? -1 : a.t > m ? 1 : 0;
  }
  if (a instanceof Span && b instanceof Span) return Math.sign(a.s - b.s);
  const [x, y] = [str(a), str(b)];
  const [p, q] = [x.toLowerCase(), y.toLowerCase()];
  if (p !== q) return p < q ? -1 : 1;
  return exact && x !== y ? (x > y ? -1 : 1) : 0;
}
export const wild = (p: string, exact = false): RegExp => new RegExp(`^${p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, exact ? 's' : 'is');

/* --------------------------------------------------------------- words */

export interface Param {
  name: string;
  type?: string;
  or?: Ex;
  must?: boolean;
}
export type Ex =
  | { k: 'lit'; v: Val }
  | { k: 'text'; parts: (string | Ex)[] }
  | { k: 'var'; name: string }
  | { k: 'arr'; items: Ex[] }
  | { k: 'sub'; body: St[]; arr: boolean }
  | { k: 'hash'; pairs: [Ex, Ex][]; ordered?: boolean }
  | { k: 'block'; b: Block }
  | { k: 'bin'; op: string; a: Ex; b: Ex }
  | { k: 'un'; op: string; a: Ex }
  | { k: 'prop'; of: Ex; name: Ex; still: boolean }
  | { k: 'call'; of: Ex; name: Ex; args: Ex[]; still: boolean }
  | { k: 'index'; of: Ex; i: Ex }
  | { k: 'cast'; type: string; a: Ex }
  | { k: 'type'; name: string }
  | { k: 'inc'; of: Ex; by: number; before: boolean };
export type Arg = { p?: string; v?: Ex; splat?: string };
export type Cmd = { k: 'cmd'; name: Ex; args: Arg[]; to?: [op: string, file: Ex] };
export type St = { line: number; at: number; src: string } & (
  | { s: 'pipe'; parts: (Cmd | Ex)[] }
  | { s: 'set'; to: Ex; op: string; from: St }
  | { s: 'if'; when: [St, St[]][]; other?: St[] }
  | { s: 'each'; name: string; of: St; body: St[] }
  | { s: 'while'; test: St; body: St[]; after?: boolean; until?: boolean }
  | { s: 'for'; a?: St; b?: St; c?: St; body: St[] }
  | { s: 'switch'; of: St; cases: [Ex | null, St[]][] }
  | { s: 'fn'; name: string; b: Block }
  | { s: 'try'; body: St[]; bad?: St[]; end?: St[] }
  | { s: 'jump'; how: 'return' | 'break' | 'continue' | 'exit' | 'throw'; v?: St }
);
export class ParseOops extends Error {
  readonly at: number;
  readonly len: number;
  constructor(text: string, at: number, len = 1) {
    super(text);
    this.at = at;
    this.len = len;
  }
}
const OPS = 'eq ne gt ge lt le like notlike match notmatch contains notcontains in notin replace split join is isnot as and or xor band bor f'.split(' ');
const LEVEL: Record<string, number> = { and: 1, or: 1, xor: 1, band: 2, bor: 2, '+': 4, '-': 4, '*': 5, '/': 5, '%': 5, f: 6, '..': 7 };
const level = (op: string) => LEVEL[op] ?? 3;

export function parse(src: string): St[] {
  let i = 0;
  const line = (at: number) => src.slice(0, at).split('\n').length;
  const fail = (text: string, at = i, len = 1): never => {
    throw new ParseOops(text, at, len);
  };
  /** Blanks, comments, and lines that go on after a backtick. */
  const blank = (lines = false) => {
    for (;;) {
      if (/[ \t\r]/.test(src[i] ?? '') || (lines && (src[i] === '\n' || src[i] === ';'))) i++;
      else if (src[i] === '`' && /\r?\n/.test(src[i + 1] ?? '')) i += 2;
      else if (src.startsWith('<#', i)) i = src.indexOf('#>', i) < 0 ? src.length : src.indexOf('#>', i) + 2;
      else if (src[i] === '#') while (i < src.length && src[i] !== '\n') i++;
      else return;
    }
  };
  const newlines = () => {
    for (blank(); src[i] === '\n'; blank()) i++;
  };
  const word = (re: RegExp): string | undefined => {
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) return undefined;
    i = re.lastIndex;
    return m[0];
  };
  const is = (t: string) => src.slice(i, i + t.length).toLowerCase() === t && !/\w/.test(src[i + t.length] ?? '');
  const eat = (t: string, text: string) => {
    if (src[i] !== t) fail(text);
    i++;
  };

  /** "Hi $name, $($x + 1)" */
  const quoted = (): Ex => {
    const from = i++;
    const out: (string | Ex)[] = [];
    const add = (t: string) => (typeof out[out.length - 1] === 'string' ? (out[out.length - 1] += t) : out.push(t));
    for (;;) {
      if (i >= src.length) fail('The string is missing the terminator: ".', from);
      const c = src[i]!;
      if (c === '"') {
        if (src[i + 1] !== '"') break;
        add('"');
        i += 2;
      } else if (c === '`') {
        add(({ n: '\n', t: '\t', r: '\r', '0': '\0' } as Record<string, string>)[src[i + 1]!] ?? src[i + 1]!);
        i += 2;
      } else if (c === '$' && src[i + 1] === '(') {
        i += 2;
        out.push({ k: 'sub', body: body(')', true), arr: false });
        i++;
      } else if (c === '$' && /[\w{]/.test(src[i + 1] ?? '')) out.push(variable());
      else (add(c), i++);
    }
    i++;
    return out.length === 0 ? { k: 'lit', v: '' } : out.length === 1 && typeof out[0] === 'string' ? { k: 'lit', v: out[0] } : { k: 'text', parts: out };
  };
  const single = (): Ex => {
    const from = i++;
    let t = '';
    for (;;) {
      if (i >= src.length) fail("The string is missing the terminator: '.", from);
      if (src[i] === "'") {
        if (src[i + 1] !== "'") break;
        t += "'";
        i += 2;
      } else t += src[i++];
    }
    i++;
    return { k: 'lit', v: t };
  };
  /** @"…"@ over several lines */
  const here = (): Ex => {
    const q = src[i + 1]!;
    const start = src.indexOf('\n', i) + 1;
    const end = src.indexOf(`\n${q}@`, start - 1);
    if (end < 0) fail(`The string is missing the terminator: ${q}@.`);
    const text = src.slice(start, Math.max(start, end));
    i = end + 3;
    if (q === "'") return { k: 'lit', v: text };
    const p = parse(`"${text.replace(/"/g, '""')}"`)[0]!;
    return p.s === 'pipe' ? (p.parts[0] as Ex) : { k: 'lit', v: text };
  };
  const variable = (): Ex => {
    i++;
    if (src[i] === '{') {
      const end = src.indexOf('}', i);
      const name = src.slice(i + 1, end);
      i = end + 1;
      return { k: 'var', name: name.toLowerCase() };
    }
    const n = word(/[\w]+(?::\w+)?|[?$^_]/y);
    if (!n) return fail('Variable reference is not valid. \'$\' was not followed by a valid variable name character.');
    return { k: 'var', name: n.toLowerCase() };
  };
  const block = (): Block => {
    const from = i;
    i++;
    blank(true);
    let params: Param[] = [];
    if (is('param')) {
      i += 5;
      blank();
      params = args2();
    }
    const b = body('}');
    i++;
    return new Block(b, src.slice(from + 1, i - 1), params);
  };
  /** ([string]$Name, [int]$Age = 5) */
  const args2 = (): Param[] => {
    eat('(', "Missing '(' in function parameter list.");
    const out: Param[] = [];
    for (;;) {
      newlines();
      if (src[i] === ')') break;
      const p: Param = { name: '' };
      while (src[i] === '[') {
        const end = src.indexOf(']', i);
        const t = src.slice(i + 1, end);
        // [Parameter(Mandatory)] has brackets of its own.
        const real = /^parameter/i.test(t) ? src.indexOf(')]', i) + 1 : end;
        if (/mandatory/i.test(src.slice(i, real))) p.must = true;
        else if (!/^(parameter|validate|alias|cmdletbinding)/i.test(t)) p.type = t.toLowerCase();
        i = real + 1;
        newlines();
      }
      p.name = (variable() as { name: string }).name;
      blank();
      if (src[i] === '=') {
        i++;
        blank();
        p.or = expr();
      }
      out.push(p);
      newlines();
      if (src[i] === ',') i++;
    }
    i++;
    return out;
  };

  /** One value, with what hangs on it: .Name, .ToUpper(), [0] */
  const one = (): Ex => {
    blank();
    const c = src[i] ?? '';
    let v: Ex;
    if (c === '"') v = quoted();
    else if (c === "'") v = single();
    else if (/^@["']\r?\n/.test(src.slice(i, i + 4))) v = here();
    else if (c === '$' && src[i + 1] === '(') {
      i += 2;
      v = { k: 'sub', body: body(')', true), arr: false };
      i++;
    } else if (c === '$') v = variable();
    else if (c === '@' && src[i + 1] === '(') {
      i += 2;
      v = { k: 'sub', body: body(')', true), arr: true };
      i++;
    } else if (c === '@' && src[i + 1] === '{') v = hash();
    else if (c === '(') {
      i++;
      const b = body(')');
      if (!b.length) fail('An expression was expected after \'(\'.');
      i++;
      v = { k: 'sub', body: b, arr: false };
    } else if (c === '{') v = { k: 'block', b: block() };
    else if (c === '[') {
      const m = word(/\[[\w.]+(\[\])?\]/y);
      if (!m) return fail('Missing type name after \'[\'.');
      const t = m.slice(1, -1).toLowerCase();
      if (src.startsWith('::', i)) v = { k: 'type', name: t };
      else {
        blank();
        if (t === 'ordered' || t === 'pscustomobject') {
          const h = one();
          v = t === 'ordered' ? { ...(h as { k: 'hash'; pairs: [Ex, Ex][] }), ordered: true } : { k: 'cast', type: t, a: h };
        } else if (/["'$@([\w.-]/.test(src[i] ?? '')) return { k: 'cast', type: t, a: unary() };
        else v = { k: 'type', name: t };
      }
    } else {
      const n = word(/0x[\da-f]+|(\d+(\.\d+)?|\.\d+)(e[+-]?\d+)?([kmgt]b)?/iy);
      if (!n) return fail(c ? `Unexpected token '${/^\S+/.exec(src.slice(i))?.[0] ?? c}' in expression or statement.` : 'You must provide a value expression.', i, /^\S+/.exec(src.slice(i))?.[0].length ?? 1);
      const unit = /[kmgt]b$/i.exec(n)?.[0].toLowerCase();
      const x = Number(unit ? n.slice(0, -2) : n) * (unit ? 1024 ** ('kmgt'.indexOf(unit[0]!) + 1) : 1);
      v = { k: 'lit', v: /[.e]/i.test(n) && !/^0x/i.test(n) && !unit ? new Dbl(x) : num(x) };
    }
    return after(v);
  };
  const after = (from: Ex): Ex => {
    let v = from;
    for (;;) {
      if (src[i] === '.' && /[\w"'$({]/.test(src[i + 1] ?? '') && src[i + 1] !== '.') {
        i++;
        const n = member();
        if (src[i] === '(') v = { k: 'call', of: v, name: n, args: inBrackets(), still: false };
        else if (src[i] === '{') v = { k: 'call', of: v, name: n, args: [{ k: 'block', b: block() }], still: false };
        else v = { k: 'prop', of: v, name: n, still: false };
      } else if (src.startsWith('::', i)) {
        i += 2;
        const n = member();
        v = src[i] === '(' ? { k: 'call', of: v, name: n, args: inBrackets(), still: true } : { k: 'prop', of: v, name: n, still: true };
      } else if (src[i] === '[') {
        i++;
        const x = expr();
        blank();
        eat(']', 'Missing \']\' after array index expression.');
        v = { k: 'index', of: v, i: x };
      } else if (src.startsWith('++', i) || src.startsWith('--', i)) {
        const by = src[i] === '+' ? 1 : -1;
        i += 2;
        v = { k: 'inc', of: v, by, before: false };
      } else return v;
    }
  };
  const member = (): Ex => {
    if (src[i] === '$') return variable();
    if (src[i] === '"') return quoted();
    if (src[i] === "'") return single();
    return { k: 'lit', v: word(/\w+/y) ?? fail('Missing property name after reference operator.') };
  };
  const inBrackets = (): Ex[] => {
    i++;
    const out: Ex[] = [];
    for (newlines(); src[i] !== ')'; newlines()) {
      if (i >= src.length) fail("Missing ')' in method call.");
      out.push(expr(0, true));
      newlines();
      if (src[i] === ',') i++;
      else if (src[i] !== ')') fail("Missing ')' in method call.");
    }
    i++;
    return out;
  };
  const hash = (): Ex => {
    i += 2;
    const pairs: [Ex, Ex][] = [];
    for (;;) {
      blank(true);
      if (src[i] === '}') break;
      if (i >= src.length) fail("The hash literal was incomplete.");
      const k: Ex = /[\w]/.test(src[i]!) ? { k: 'lit', v: word(/[\w-]+/y)! } : one();
      blank();
      eat('=', "Missing '=' operator after key in hash literal.");
      newlines();
      const from = statement();
      pairs.push([k, { k: 'sub', body: [from], arr: false }]);
    }
    i++;
    return { k: 'hash', pairs };
  };
  const unary = (): Ex => {
    blank();
    if (src[i] === '!' ) return i++, { k: 'un', op: 'not', a: unary() };
    if (src.startsWith('++', i) || src.startsWith('--', i)) {
      const by = src[i] === '+' ? 1 : -1;
      i += 2;
      return { k: 'inc', of: unary(), by, before: true };
    }
    if (src[i] === ',') return i++, { k: 'arr', items: [unary()] };
    const m = /^-(not|join|split|bnot)\b/i.exec(src.slice(i, i + 8));
    if (m) {
      i += m[0].length;
      return { k: 'un', op: m[1]!.toLowerCase(), a: m[1]!.toLowerCase() === 'not' ? unary() : comma() };
    }
    if (src[i] === '-' && /[\d.$(]/.test(src[i + 1] ?? '')) return i++, { k: 'un', op: '-', a: one() };
    if (src[i] === '+' && /[\d.$(]/.test(src[i + 1] ?? '')) return i++, one();
    return one();
  };
  /** a, b, c */
  const comma = (): Ex => {
    const a = unary();
    const items = [a];
    for (;;) {
      const back = i;
      blank();
      if (src[i] !== ',') {
        i = back;
        break;
      }
      i++;
      newlines();
      items.push(unary());
    }
    return items.length > 1 ? { k: 'arr', items } : a;
  };
  const operator = (): string | undefined => {
    blank();
    const m = /^-([ci]?)([a-z]+)\b/i.exec(src.slice(i, i + 16));
    if (m) {
      const full = (m[1]! + m[2]!).toLowerCase();
      if (OPS.includes(full)) return (i += m[0].length), full;
      if (OPS.includes(m[2]!.toLowerCase()) && m[1]) return (i += m[0].length), m[1].toLowerCase() === 'c' ? `c${m[2]!.toLowerCase()}` : m[2]!.toLowerCase();
    }
    if (src.startsWith('..', i)) return (i += 2), '..';
    if (/[-+*/%]/.test(src[i] ?? '') && src[i + 1] !== '=') return src[i++]!;
    return undefined;
  };
  /** `flat`: in the brackets of a method, the comma separates the arguments. */
  function expr(min = 0, flat = false): Ex {
    let a = flat ? unary() : comma();
    for (;;) {
      const back = i;
      const op = operator();
      if (!op) return (i = back), a;
      const p = level(op.replace(/^c(?=eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|replace|split)/, ''));
      if (p <= min) return (i = back), a;
      newlines();
      a = { k: 'bin', op, a, b: expr(p, flat) };
    }
  }

  /** What a command gets: -Name value, words, @more */
  const command = (): Cmd => {
    const name: Ex = src[i] === '&' || (src[i] === '.' && /\s/.test(src[i + 1] ?? '')) ? (i++, blank(), src[i] === '$' || src[i] === '"' || src[i] === "'" || src[i] === '{' || src[i] === '(' ? one() : { k: 'lit', v: word(/[^\s|;&(){}]+/y) ?? '' }) : { k: 'lit', v: word(/[^\s|;&(){},'"]+/y)! };
    const args: Arg[] = [];
    let to: Cmd['to'];
    for (;;) {
      blank();
      const c = src[i];
      if (c === undefined || /[\n|;)}]/.test(c)) break;
      const redir = word(/\*?\d?>>?(&1)?/y);
      if (redir) {
        if (redir.endsWith('&1')) continue;
        blank();
        to = [redir.replace(/^[\d*]/, ''), bare()];
        continue;
      }
      if (c === '@' && /\w/.test(src[i + 1] ?? '')) {
        i++;
        args.push({ splat: word(/\w+/y)!.toLowerCase() });
        continue;
      }
      const p = word(/-[A-Za-z_]\w*:?/y);
      if (p) {
        args.push({ p: p.replace(/^-|:$/g, '') });
        if (p.endsWith(':')) (blank(), (args[args.length - 1]!.v = values()));
        continue;
      }
      args.push({ v: values() });
    }
    return { k: 'cmd', name, args, to };
  };
  const values = (): Ex => {
    const a = bare();
    const items = [a];
    for (;;) {
      const back = i;
      blank();
      if (src[i] !== ',') {
        i = back;
        break;
      }
      i++;
      newlines();
      items.push(bare());
    }
    return items.length > 1 ? { k: 'arr', items } : a;
  };
  /** A word without quotation marks, or a value. */
  const bare = (): Ex => {
    const c = src[i]!;
    if (/["'({[@]/.test(c) && !(c === '[' && !/^\[\w+\]/.test(src.slice(i)))) return one();
    if (c === '$') {
      const v = after(src[i + 1] === '(' ? one() : variable());
      // $home\notes.txt is one word.
      if (/[^\s|;,)}]/.test(src[i] ?? ' ')) {
        const parts: (string | Ex)[] = [v];
        tail(parts);
        return { k: 'text', parts };
      }
      return v;
    }
    const parts: (string | Ex)[] = [];
    tail(parts);
    if (!parts.length) return fail(`Unexpected token '${c}' in expression or statement.`);
    if (parts.length === 1 && typeof parts[0] === 'string') {
      const n = /^-?\d+(\.\d+)?([kmgt]b)?$/i.exec(parts[0]);
      if (n) {
        const unit = n[2]?.toLowerCase();
        const x = Number(unit ? parts[0].slice(0, -2) : parts[0]) * (unit ? 1024 ** ('kmgt'.indexOf(unit[0]!) + 1) : 1);
        return { k: 'lit', v: num(x) };
      }
      return { k: 'lit', v: parts[0] };
    }
    return { k: 'text', parts };
  };
  const tail = (parts: (string | Ex)[]) => {
    const add = (t: string) => (typeof parts[parts.length - 1] === 'string' ? (parts[parts.length - 1] += t) : parts.push(t));
    while (i < src.length && !/[\s|;,)}(]/.test(src[i]!)) {
      if (src[i] === '$' && /[\w({]/.test(src[i + 1] ?? '')) parts.push(src[i + 1] === '(' ? one() : variable());
      else if (src[i] === '"' || src[i] === "'") {
        const q = src[i] === '"' ? quoted() : single();
        if (q.k === 'lit') add(String(q.v));
        else parts.push(q);
      } else if (src[i] === '`') (add(src[i + 1] ?? ''), (i += 2));
      else add(src[i++]!);
    }
  };

  function statement(): St {
    blank();
    const at = i;
    const done = <T,>(x: T) => ({ ...x, line: line(at), at, src: src.slice(at, i).trimEnd() }) as unknown as St;
    const bodyOf = (): St[] => {
      newlines();
      if (src[i] !== '{') fail("Missing statement block.");
      return block().body;
    };
    const cond = (what: string): St => {
      blank();
      eat('(', `Missing '(' after '${what}' in ${what} statement.`);
      newlines();
      const c = statement();
      newlines();
      if (src[i] !== ')') fail(`${i < src.length ? `Unexpected token '${src[i]}' in expression or statement.\n     | ` : ''}Missing closing ')' after expression in '${what}' statement.`);
      i++;
      return c;
    };
    if (is('if')) {
      i += 2;
      const when: [St, St[]][] = [[cond('if'), bodyOf()]];
      let other: St[] | undefined;
      for (;;) {
        const back = i;
        newlines();
        if (is('elseif')) {
          i += 6;
          when.push([cond('elseif'), bodyOf()]);
        } else if (is('else')) {
          i += 4;
          other = bodyOf();
          break;
        } else {
          i = back;
          break;
        }
      }
      return done({ s: 'if', when, other });
    }
    if (is('foreach') && /^foreach\s*\(/i.test(src.slice(i))) {
      i += 7;
      blank();
      i++;
      blank();
      const name = (variable() as { name: string }).name;
      blank();
      if (!is('in')) fail("Missing 'in' after variable in foreach loop.\n     | The correct form is: foreach ($a in $b) {...}");
      i += 2;
      const of = statement();
      newlines();
      eat(')', "Missing closing ')' after expression in 'foreach' statement.");
      return done({ s: 'each', name, of, body: bodyOf() });
    }
    if (is('while')) {
      i += 5;
      return done({ s: 'while', test: cond('while'), body: bodyOf() });
    }
    if (is('do')) {
      i += 2;
      const b = bodyOf();
      newlines();
      const until = is('until');
      i += 5;
      return done({ s: 'while', test: cond(until ? 'until' : 'while'), body: b, after: true, until });
    }
    if (is('for')) {
      i += 3;
      blank();
      eat('(', "Missing opening '(' after keyword 'for'.");
      const part = (end: string) => {
        blank();
        const s = src[i] === end ? undefined : statement();
        blank();
        eat(end, "Missing closing ')' after expression in 'for' statement.");
        return s;
      };
      const [a, b, c] = [part(';'), part(';'), part(')')];
      return done({ s: 'for', a, b, c, body: bodyOf() });
    }
    if (is('switch')) {
      i += 6;
      const of = cond('switch');
      newlines();
      eat('{', "Missing '{' in switch statement.");
      const cases: [Ex | null, St[]][] = [];
      for (blank(true); src[i] !== '}'; blank(true)) {
        if (i >= src.length) fail("Missing condition in switch statement clause.");
        if (is('default')) (i += 7, cases.push([null, bodyOf()]));
        else {
          const c: Ex = /["'${(\d]/.test(src[i]!) ? one() : { k: 'lit', v: word(/[^\s{]+/y)! };
          cases.push([c, bodyOf()]);
        }
      }
      i++;
      return done({ s: 'switch', of, cases });
    }
    if (is('function')) {
      i += 8;
      blank();
      const name = word(/[\w-]+/y) ?? fail('Missing name after function keyword.');
      blank();
      const params = src[i] === '(' ? args2() : [];
      newlines();
      if (src[i] !== '{') fail("Missing function body in function declaration.");
      const b = block();
      return done({ s: 'fn', name, b: params.length ? new Block(b.body, b.src, params) : b });
    }
    if (is('try')) {
      i += 3;
      const b = bodyOf();
      let bad: St[] | undefined;
      let end: St[] | undefined;
      const back = i;
      newlines();
      if (is('catch')) {
        i += 5;
        blank();
        while (src[i] === '[') (word(/\[[^\]]*\]/y), blank());
        bad = bodyOf();
      } else i = back;
      const back2 = i;
      newlines();
      if (is('finally')) {
        i += 7;
        end = bodyOf();
      } else i = back2;
      if (!bad && !end) fail("The Try statement is missing its Catch or Finally block.");
      return done({ s: 'try', body: b, bad, end });
    }
    for (const how of ['return', 'break', 'continue', 'exit', 'throw'] as const)
      if (is(how)) {
        i += how.length;
        blank();
        const v = src[i] === undefined || /[\n;})]/.test(src[i]!) ? undefined : statement();
        return done({ s: 'jump', how, v });
      }
    // A pipeline. Expressions begin with a quotation mark, a number, a bracket, or $.
    const parts: (Cmd | Ex)[] = [];
    for (;;) {
      const c = src[i] ?? '';
      const value = /["'$([{@+!,]/.test(c) || /^(-?\.?\d|-(not|join|split)\b)/i.test(src.slice(i, i + 7)) || c === '-';
      if (value && !/^\d[\w.-]*[A-Za-z]/.test(src.slice(i).replace(/^(0x[\da-f]+|\d+(\.\d+)?([kmgt]b)?)(?![\w])/i, ''))) {
        const e = expr();
        blank();
        const op = parts.length ? undefined : word(/(\+|-|\*|\/|\?\?)?=(?!=)/y);
        if (op) {
          newlines();
          return done({ s: 'set', to: e, op, from: statement() });
        }
        parts.push(e);
      } else if (!c || /[|;)}]/.test(c)) fail(c === '|' || parts.length ? 'An empty pipe element is not allowed.' : `Unexpected token '${c}' in expression or statement.`);
      else parts.push(command());
      blank();
      // A pipe may also stand at the beginning of the next line.
      const back = i;
      newlines();
      if (src[i] === '|' && src[i + 1] !== '|') {
        i++;
        newlines();
        continue;
      }
      i = back;
      break;
    }
    return done({ s: 'pipe', parts });
  }
  function body(end: string | undefined, sub = false): St[] {
    const out: St[] = [];
    for (;;) {
      blank(true);
      if (i >= src.length) {
        if (end) fail(end === '}' ? "Missing closing '}' in statement block or type definition." : `Missing closing '${end}' in ${sub ? 'subexpression' : 'expression'}.`);
        return out;
      }
      if (src[i] === end) return out;
      if (/[)}]/.test(src[i]!)) fail(`Unexpected token '${src[i]}' in expression or statement.`);
      out.push(statement());
      blank();
      if (i < src.length && !/[\n;]/.test(src[i]!) && src[i] !== end) fail(`Unexpected token '${/^[^\s;]+/.exec(src.slice(i))![0]}' in expression or statement.`, i, /^[^\s;]+/.exec(src.slice(i))![0].length);
    }
  }
  return body(undefined);
}
