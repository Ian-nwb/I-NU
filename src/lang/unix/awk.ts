/**
 * A small awk: patterns, actions, fields, lists with names, functions. No getline and no pipes inside.
 * It is compared with the real one by `npm run check:shell`.
 */

/** A text that came from outside and looks like a number. It is compared like one. */
class Read {
  readonly s: string;
  constructor(s: string) {
    this.s = s;
  }
}
type Value = number | string | Read | undefined;
type List = Map<string, Value>;
type Expr = () => Value;
type Step = () => void;
/** `next`, `exit`, `break`, `continue` and `return` jump out of everything around them. */
class Leap {
  readonly how: 'next' | 'exit' | 'break' | 'continue' | 'return';
  readonly v: Value;
  constructor(how: Leap['how'], v?: Value) {
    this.how = how;
    this.v = v;
  }
}
export class AwkOops extends Error {}

const NUM = /^[ \t\n\r]*[-+]?(\d+\.?\d*([eE][-+]?\d+)?|\.\d+([eE][-+]?\d+)?)/;
const num = (v: Value): number => (typeof v === 'number' ? v : v === undefined ? 0 : Number(NUM.exec(typeof v === 'string' ? v : v.s)?.[0] ?? 0));
const general = (x: number, p: number, big = false): string => {
  if (!isFinite(x)) return isNaN(x) ? 'nan' : x < 0 ? '-inf' : 'inf';
  if (x === 0) return '0';
  const [m, e] = x.toExponential(Math.max(0, p - 1)).split('e') as [string, string];
  const n = Number(e);
  const bare = (t: string) => (t.includes('.') ? t.replace(/\.?0+$/, '') : t);
  const t = n < -4 || n >= p ? `${bare(m)}e${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}` : bare(x.toFixed(Math.max(0, p - 1 - n)));
  return big ? t.toUpperCase() : t;
};
const str = (v: Value): string => (v === undefined ? '' : typeof v === 'number' ? (Number.isInteger(v) && Math.abs(v) < 1e16 ? String(v) : general(v, 6)) : typeof v === 'string' ? v : v.s);
const looks = (s: string): boolean => {
  const m = NUM.exec(s);
  return !!m && !s.slice(m[0].length).trim();
};
const field = (s: string): Value => (looks(s) ? new Read(s) : s);
const like = (v: Value): boolean => typeof v === 'number' || v === undefined || v instanceof Read;
const truth = (v: Value): boolean => (v instanceof Read ? num(v) !== 0 : typeof v === 'number' ? v !== 0 : !!v);
function sprintf(f: string, args: Value[]): string {
  let i = 0;
  return f.replace(/%%|%([-0+ #]*)(\d+|\*)?(?:\.(\d+|\*))?([diouxXcsfeEgG])/g, (all, flags: string | undefined, w: string | undefined, p: string | undefined, k: string | undefined) => {
    if (!k) return '%';
    const width = w === '*' ? num(args[i++]) : Number(w ?? 0);
    const prec = p === '*' ? num(args[i++]) : p === undefined ? undefined : Number(p);
    if (i >= args.length) throw new AwkOops('not enough arguments passed to sprintf');
    const v = args[i++];
    let t: string;
    if (k === 's') t = prec === undefined ? str(v) : str(v).slice(0, prec);
    else if (k === 'c') t = typeof v === 'number' ? String.fromCodePoint(v) : str(v).slice(0, 1);
    else {
      const x = num(v);
      t = 'di'.includes(k) ? String(Math.trunc(x)).padStart(prec ?? 0, '0') : k === 'u' ? String(Math.trunc(x)) : k === 'o' ? Math.trunc(x).toString(8) : k === 'x' ? Math.trunc(x).toString(16) : k === 'X' ? Math.trunc(x).toString(16).toUpperCase() : k === 'f' ? x.toFixed(prec ?? 6) : k === 'g' || k === 'G' ? general(x, prec ?? 6, k === 'G') : x.toExponential(prec ?? 6).replace(/e([-+])(\d)$/, 'e$10$2');
      if (x >= 0 && flags!.includes('+')) t = `+${t}`;
      else if (x >= 0 && flags!.includes(' ')) t = ` ${t}`;
    }
    if (flags!.includes('-')) return t.padEnd(width);
    if (flags!.includes('0') && !'sc'.includes(k)) return /^[-+ ]/.test(t) ? t[0] + t.slice(1).padStart(width - 1, '0') : t.padStart(width, '0');
    return t.padStart(width);
  });
}
const escaped = (t: string): string => t.replace(/\\(n|t|r|a|b|f|v|\\|"|\/|[0-7]{1,3})/g, (_, c: string) => ({ n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', '\\': '\\', '"': '"', '/': '/' })[c] ?? String.fromCharCode(parseInt(c, 8)));

type Tok = { t: 'num' | 'str' | 'ere' | 'name' | 'call' | 'word' | 'op' | 'nl' | 'end'; s: string };
const WORDS = new Set('BEGIN END if else while for do in next exit delete print printf break continue return function getline'.split(' '));
const CALLS = new Set('length substr index split sub gsub match sprintf int sqrt sin cos atan2 exp log rand srand tolower toupper system close'.split(' '));
function read(src: string): Tok[] {
  const all: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const rest = src.slice(i);
    const c = src[i]!;
    let m = /^(?:[ \t\r]|\\\n|#[^\n]*)+/.exec(rest);
    if (m) {
      i += m[0].length;
      continue;
    }
    if (c === '\n') {
      all.push({ t: 'nl', s: '\n' });
      i++;
      continue;
    }
    if (c === '"') {
      m = /^"((?:[^"\\\n]|\\[\s\S])*)"/.exec(rest);
      if (!m) throw new AwkOops(`runaway string constant ${rest.split('\n')[0]!.slice(0, 20)} ...`);
      all.push({ t: 'str', s: escaped(m[1]!) });
      i += m[0].length;
      continue;
    }
    const b = all[all.length - 1];
    // After a value, a slash divides. Anywhere else a pattern begins.
    const value = b && (b.t === 'num' || b.t === 'str' || b.t === 'name' || b.t === 'ere' || b.s === ')' || b.s === ']' || b.s === '$' || b.s === '++' || b.s === '--' || (b.t === 'call' && b.s === 'length'));
    if (c === '/' && !value) {
      m = /^\/((?:[^/\\\n[]|\\.|\[\^?\]?[^\]]*\])*)\//.exec(rest);
      if (!m) throw new AwkOops(`regular expression compile failed (missing '/')`);
      all.push({ t: 'ere', s: m[1]!.replace(/\\\//g, '/') });
      i += m[0].length;
      continue;
    }
    if ((m = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(rest))) all.push({ t: 'num', s: m[0] });
    else if ((m = /^[A-Za-z_]\w*/.exec(rest))) all.push({ t: WORDS.has(m[0]) || m[0] === 'func' ? 'word' : CALLS.has(m[0]) ? 'call' : 'name', s: m[0] === 'func' ? 'function' : m[0] });
    else if ((m = /^(\+\+|--|\+=|-=|\*=|\/=|%=|\^=|\*\*|==|<=|>=|!=|!~|&&|\|\||>>|[-+*/%^!<>|?:~$=,;(){}[\]])/.exec(rest))) all.push({ t: 'op', s: m[0] === '**' ? '^' : m[0] });
    else throw new AwkOops(`unexpected character '${c}'`);
    i += m[0].length;
  }
  all.push({ t: 'end', s: '' });
  return all;
}

export interface Work {
  /** What comes in: names and texts. */
  files: [name: string, text: string][];
  vars: [string, string][];
  out: (t: string) => void;
  /** print > "file" */
  write: (path: string, t: string, add: boolean) => void;
  regex: (ere: string) => RegExp;
}
/** Runs a program, and gives back the exit code. */
export function awk(src: string, w: Work): number {
  const toks = read(src);
  let k = 0;
  const vars = new Map<string, Value>([['FS', ' '], ['OFS', ' '], ['ORS', '\n'], ['RS', '\n'], ['SUBSEP', '\x1c'], ['NR', 0], ['FNR', 0], ['NF', 0], ['FILENAME', '']]);
  const lists = new Map<string, List>();
  const patterns = new Map<string, RegExp>();
  const re = (s: string): RegExp => {
    let r = patterns.get(s);
    if (!r) patterns.set(s, (r = w.regex(s)));
    return r;
  };
  /* The line, and its fields. */
  let line = '';
  let parts: string[] | undefined = [];
  const cut = (t: string, fs: string): string[] => (t === '' ? [] : fs === ' ' ? t.trim().split(/[ \t\n]+/).filter((x) => x !== '') : fs === '' ? [...t] : fs.length === 1 && fs !== ' ' ? t.split(fs) : t.split(re(fs)));
  const fields = (): string[] => {
    if (!parts) {
      parts = cut(line, str(vars.get('FS')));
      vars.set('NF', parts.length);
    }
    return parts;
  };
  const take = (t: string) => {
    line = t;
    parts = undefined;
  };
  const join = () => void (line = parts!.join(str(vars.get('OFS'))));
  const get = (n: number): Value => (n === 0 ? field(line) : n < 0 ? oops(`attempt to access field ${n}`) : fields()[n - 1] === undefined ? undefined : field(fields()[n - 1]!));
  const put = (n: number, v: string) => {
    if (n === 0) return take(v);
    const f = fields();
    while (f.length < n) f.push('');
    f[n - 1] = v;
    vars.set('NF', f.length);
    join();
  };
  const oops = (m: string): never => {
    throw new AwkOops(m);
  };
  /* Functions of the program, with their own variables. */
  const defs = new Map<string, { args: string[]; body: Step }>();
  let own: Map<string, Value | List> | undefined;
  let mine: string[] = [];

  /* ------------------------------------------------------------ reading */

  const now = () => toks[k]!;
  const is = (s: string) => (now().t === 'op' || now().t === 'word') && now().s === s;
  const wrong = (): never => oops(`syntax error at or near ${now().t === 'nl' || now().t === 'end' ? (now().t === 'end' ? 'end of file' : 'end of line') : now().s}`);
  const eat = (s: string) => (is(s) ? void k++ : wrong());
  const maybe = (s: string) => is(s) && !!++k;
  const lines = () => {
    while (now().t === 'nl') k++;
  };
  const ends = () => {
    while (now().t === 'nl' || is(';')) k++;
  };
  type Place = { get: Expr; set: (v: Value) => Value };
  const list = (n: string): List => {
    const l = own?.has(n) ? own.get(n) : undefined;
    if (l instanceof Map) return l;
    if (own?.has(n)) {
      const fresh: List = new Map();
      own.set(n, fresh);
      return fresh;
    }
    if (!lists.has(n)) lists.set(n, new Map());
    return lists.get(n)!;
  };
  const variable = (n: string): Place => {
    const local = mine.includes(n);
    return {
      get: () => (local ? (own!.get(n) as Value) : n === 'NF' ? (fields(), vars.get(n)) : vars.get(n)),
      set: (v) => {
        if (local) own!.set(n, v);
        else {
          if (n === 'NF') {
            const f = fields();
            const c = num(v);
            while (f.length < c) f.push('');
            f.length = c;
            vars.set(n, c);
            join();
          } else vars.set(n, v);
        }
        return v;
      },
    };
  };
  const inside = (): Expr => {
    const all = [expr()];
    while (maybe(',')) all.push(expr());
    eat(']');
    return all.length === 1 ? all[0]! : () => all.map((e) => str(e())).join(str(vars.get('SUBSEP')));
  };
  /** Something that can stand on the left side of an equals sign, or nothing. */
  const place = (): Place | undefined => {
    if (is('$')) {
      k++;
      const inner: Expr = is('++') || is('--') || is('-') || is('!') ? unary() : primary();
      return { get: () => get(num(inner())), set: (v) => (put(num(inner()), str(v)), v) };
    }
    if (now().t !== 'name' || (toks[k + 1]!.s === '(' && toks[k + 1]!.t === 'op' && defs.has(now().s))) return undefined;
    const n = toks[k++]!.s;
    if (!maybe('[')) return variable(n);
    const i = inside();
    return {
      get: () => {
        const l = list(n);
        const key = str(i());
        if (!l.has(key)) l.set(key, undefined);
        return l.get(key);
      },
      set: (v) => (list(n).set(str(i()), v), v),
    };
  };
  const builtin = (n: string): Expr => {
    const args: Expr[] = [];
    let name = '';
    let to: Place | undefined;
    if (maybe('(')) {
      while (!is(')')) {
        lines();
        // split(text, LIST), length(LIST): a name without a value
        if ((n === 'split' && args.length === 1) || (n === 'length' && now().t === 'name' && toks[k + 1]!.s === ')')) {
          name = toks[k++]!.s;
          args.push(() => undefined);
        } else if ((n === 'sub' || n === 'gsub') && args.length === 2) {
          to = place() ?? wrong();
          args.push(to.get);
        } else if (now().t === 'ere' && (toks[k + 1]!.s === ',' || toks[k + 1]!.s === ')') && n !== 'length') {
          const s = toks[k++]!.s;
          args.push(() => s);
        } else args.push(expr());
        lines();
        if (!is(')')) eat(',');
      }
      eat(')');
    } else if (n !== 'length') wrong();
    const [a, b, c] = args;
    const S = (e: Expr | undefined): string => str(e?.());
    const swap = (all: boolean): number => {
      const target = to ?? { get: () => get(0), set: (v: Value) => (put(0, str(v)), v) };
      const t = str(target.get());
      let count = 0;
      const by = S(b);
      const next = t.replace(new RegExp(re(S(a)).source, all ? 'g' : ''), (hit) => (count++, by.replace(/\\\\|\\&|&/g, (x) => (x === '&' ? hit : x === '\\&' ? '&' : '\\'))));
      if (count) target.set(next);
      return count;
    };
    let seed = 0.3;
    switch (n) {
      case 'length':
        return name ? () => (mine.includes(name) ? (own!.get(name) instanceof Map ? list(name).size : [...str(own!.get(name) as Value)].length) : lists.has(name) ? list(name).size : [...str(variable(name).get())].length) : a ? () => [...S(a)].length : () => [...line].length;
      case 'substr':
        return () => {
          const t = [...S(a)];
          const from = Math.round(num(b!()));
          const to2 = c ? from + Math.round(num(c())) : Infinity;
          return t.filter((_, i) => i + 1 >= from && i + 1 < to2).join('');
        };
      case 'index':
        return () => S(a).indexOf(S(b)) + 1;
      case 'split':
        return () => {
          const all = cut(S(a), c ? S(c) : str(vars.get('FS')));
          const l = list(name);
          l.clear();
          all.forEach((x, i) => l.set(String(i + 1), field(x)));
          return all.length;
        };
      case 'sub':
        return () => swap(false);
      case 'gsub':
        return () => swap(true);
      case 'match':
        return () => {
          const m = re(S(b)).exec(S(a));
          vars.set('RSTART', m ? m.index + 1 : 0);
          vars.set('RLENGTH', m ? m[0].length : -1);
          return m ? m.index + 1 : 0;
        };
      case 'sprintf':
        return () => sprintf(S(a), args.slice(1).map((e) => e()));
      case 'int':
        return () => Math.trunc(num(a!()));
      case 'sqrt':
        return () => Math.sqrt(num(a!()));
      case 'exp':
        return () => Math.exp(num(a!()));
      case 'log':
        return () => Math.log(num(a!()));
      case 'sin':
        return () => Math.sin(num(a!()));
      case 'cos':
        return () => Math.cos(num(a!()));
      case 'atan2':
        return () => Math.atan2(num(a!()), num(b!()));
      case 'srand':
        return () => ((seed = a ? num(a()) : 0.3), 0);
      case 'rand':
        return () => (seed = (seed * 9301 + 0.49297) % 1);
      case 'tolower':
        return () => S(a).toLowerCase();
      case 'toupper':
        return () => S(a).toUpperCase();
      case 'close':
        return () => 0;
      default:
        return oops(`${n} does not exist in this small awk`);
    }
  };
  /** Inside of print, > sends the text into a file. */
  let printing = false;
  const primary = (): Expr => {
    const t = now();
    if (t.t === 'num') {
      k++;
      const v = Number(t.s);
      return () => v;
    }
    if (t.t === 'str') return k++, () => t.s;
    if (t.t === 'ere') return k++, () => (re(t.s).test(line) ? 1 : 0);
    if (t.t === 'call') return k++, builtin(t.s);
    if (is('(')) {
      k++;
      const was = printing;
      printing = false;
      const e = expr();
      if (is(',')) {
        // (i, j) in list
        const all = [e];
        while (maybe(',')) all.push(expr());
        eat(')');
        eat('in');
        const n = toks[k++]!.s;
        printing = was;
        return () => (list(n).has(all.map((x) => str(x())).join(str(vars.get('SUBSEP')))) ? 1 : 0);
      }
      eat(')');
      printing = was;
      return e;
    }
    if (t.t === 'name' && toks[k + 1]!.s === '(' && defs.has(t.s)) {
      k += 2;
      const args: (Expr | string)[] = [];
      while (!is(')')) {
        // A bare name may be a list. Lists are handed over themselves, not a copy.
        if (now().t === 'name' && (toks[k + 1]!.s === ',' || toks[k + 1]!.s === ')')) args.push(toks[k++]!.s);
        else args.push(expr());
        if (!is(')')) eat(',');
      }
      eat(')');
      const locals = [...mine];
      return () => {
        const f = defs.get(t.s)!;
        const v = args.map((e) => {
          if (typeof e !== 'string') return e();
          if (locals.includes(e)) return own!.get(e) ?? (own!.set(e, new Map()), own!.get(e));
          return lists.has(e) || !vars.has(e) ? list(e) : vars.get(e);
        });
        const was = own;
        own = new Map(f.args.map((a, i) => [a, v[i]]));
        try {
          f.body();
        } catch (e) {
          if (e instanceof Leap && e.how === 'return') return e.v;
          throw e;
        } finally {
          own = was;
        }
        return undefined;
      };
    }
    const p = place();
    if (!p) return wrong();
    for (const op of ['++', '--']) if (maybe(op)) return () => ((v) => (p.set(v + (op === '++' ? 1 : -1)), v))(num(p.get()));
    lvalues.set(p.get, p);
    return p.get;
  };
  const lvalues = new Map<Expr, Place>();
  const power = (): Expr => {
    const a = primary();
    if (!maybe('^')) return a;
    const b = unary();
    return () => num(a()) ** num(b());
  };
  const unary = (): Expr => {
    if (maybe('!')) return ((a) => () => (truth(a()) ? 0 : 1))(unary());
    if (maybe('-')) return ((a) => () => -num(a()))(unary());
    if (maybe('+')) return ((a) => () => num(a()))(unary());
    for (const op of ['++', '--'])
      if (maybe(op)) {
        const p = place() ?? wrong();
        return () => p.set(num(p.get()) + (op === '++' ? 1 : -1));
      }
    return power();
  };
  const two = (next: () => Expr, ops: Record<string, (a: number, b: number) => number>) => (): Expr => {
    let a = next();
    for (;;) {
      const f = now().t === 'op' ? ops[now().s] : undefined;
      if (!f) return a;
      k++;
      const [x, b] = [a, next()];
      a = () => f(num(x()), num(b()));
    }
  };
  const mul = two(unary, { '*': (a, b) => a * b, '/': (a, b) => (b ? a / b : oops('division by zero')), '%': (a, b) => (b ? a % b : oops('division by zero in %')) });
  const add = two(mul, { '+': (a, b) => a + b, '-': (a, b) => a - b });
  const glue = (): Expr => {
    let a = add();
    for (;;) {
      const t = now();
      const more = t.t === 'num' || t.t === 'str' || t.t === 'name' || t.t === 'call' || t.t === 'ere' || (t.t === 'op' && ['$', '(', '++', '--', '!'].includes(t.s));
      if (!more) return a;
      const [x, b] = [a, add()];
      a = () => str(x()) + str(b());
    }
  };
  const compare = (): Expr => {
    const a = glue();
    const op = now().t === 'op' ? now().s : '';
    if (!['<', '<=', '==', '!=', '>', '>='].includes(op) || (op === '>' && printing)) return a;
    k++;
    const b = glue();
    return () => {
      const [x, y] = [a(), b()];
      const d = like(x) && like(y) ? num(x) - num(y) : str(x) < str(y) ? -1 : str(x) > str(y) ? 1 : 0;
      return (op === '<' ? d < 0 : op === '<=' ? d <= 0 : op === '==' ? d === 0 : op === '!=' ? d !== 0 : op === '>' ? d > 0 : d >= 0) ? 1 : 0;
    };
  };
  const matches = (): Expr => {
    let a = compare();
    while (is('~') || is('!~')) {
      const not = toks[k++]!.s === '!~';
      const x = a;
      if (now().t === 'ere') {
        const r = toks[k++]!.s;
        a = () => (re(r).test(str(x())) !== not ? 1 : 0);
      } else {
        const b = compare();
        a = () => (re(str(b())).test(str(x())) !== not ? 1 : 0);
      }
    }
    return a;
  };
  const member = (): Expr => {
    let a = matches();
    while (is('in') && toks[k + 1]!.t === 'name') {
      k++;
      const n = toks[k++]!.s;
      const x = a;
      a = () => (list(n).has(str(x())) ? 1 : 0);
    }
    return a;
  };
  const and = (): Expr => {
    let a = member();
    while (maybe('&&')) {
      lines();
      const [x, b] = [a, member()];
      a = () => (truth(x()) && truth(b()) ? 1 : 0);
    }
    return a;
  };
  const or = (): Expr => {
    let a = and();
    while (maybe('||')) {
      lines();
      const [x, b] = [a, and()];
      a = () => (truth(x()) || truth(b()) ? 1 : 0);
    }
    return a;
  };
  const expr = (): Expr => {
    const a = or();
    if (maybe('?')) {
      const b = expr();
      eat(':');
      const c = expr();
      return () => (truth(a()) ? b() : c());
    }
    const op = now().t === 'op' ? now().s : '';
    if (!['=', '+=', '-=', '*=', '/=', '%=', '^='].includes(op)) return a;
    const p = lvalues.get(a) ?? wrong();
    k++;
    const b = expr();
    if (op === '=') return () => p.set(b());
    const f = { '+=': (x: number, y: number) => x + y, '-=': (x: number, y: number) => x - y, '*=': (x: number, y: number) => x * y, '/=': (x: number, y: number) => (y ? x / y : oops('division by zero in /=')), '%=': (x: number, y: number) => x % y, '^=': (x: number, y: number) => x ** y }[op as '+='];
    return () => ((y) => p.set(f(num(p.get()), y)))(num(b()));
  };
  const target = (): ((t: string) => void) => {
    if (is('|')) oops('pipes do not exist in this small awk. Put them outside: awk … | sort');
    if (!is('>') && !is('>>')) return w.out;
    const add2 = toks[k++]!.s === '>>';
    const to = primary();
    return (t) => {
      const p = str(to());
      w.write(p, t, add2 || opened.has(p));
      opened.add(p);
    };
  };
  const opened = new Set<string>();
  const simple = (): Step => {
    if (maybe('print')) {
      printing = true;
      const args: Expr[] = [];
      const ended = () => now().t === 'nl' || now().t === 'end' || is(';') || is('}') || is('>') || is('>>') || is('|');
      if (is('(')) {
        // print(a, b) is a list in brackets, print (a) b is not
        let [d, i] = [0, k];
        do {
          if (toks[i]!.t === 'op' && toks[i]!.s === '(') d++;
          if (toks[i]!.t === 'op' && toks[i]!.s === ')') d--;
          i++;
        } while (d && i < toks.length);
        const after = toks[i]!;
        if (after.t === 'nl' || after.t === 'end' || [';', '}', '>', '>>', '|'].includes(after.s)) {
          k++;
          printing = false;
          while (!is(')')) {
            args.push(expr());
            if (!is(')')) eat(',');
          }
          eat(')');
        }
      }
      if (!args.length)
        while (!ended()) {
          args.push(expr());
          if (!ended()) (eat(','), lines());
        }
      printing = false;
      const to = target();
      return () => to((args.length ? args.map((e) => str(e())).join(str(vars.get('OFS'))) : line) + str(vars.get('ORS')));
    }
    if (maybe('printf')) {
      printing = true;
      const inBrackets = maybe('(');
      if (inBrackets) printing = false;
      const args = [expr()];
      while (maybe(',')) (lines(), args.push(expr()));
      if (inBrackets) eat(')');
      printing = false;
      const to = target();
      return () => to(sprintf(str(args[0]!()), args.slice(1).map((e) => e())));
    }
    if (maybe('delete')) {
      const n = toks[k++]!.s;
      if (!maybe('[')) return () => list(n).clear();
      const i = inside();
      return () => void list(n).delete(str(i()));
    }
    const e = expr();
    return () => void e();
  };
  const block = (): Step => {
    eat('{');
    const all: Step[] = [];
    ends();
    while (!is('}')) {
      if (now().t === 'end') wrong();
      all.push(step());
      ends();
    }
    eat('}');
    return () => all.forEach((s) => s());
  };
  const over = () => {
    if (is(';') || now().t === 'nl') k++;
    else if (!is('}') && now().t !== 'end') wrong();
  };
  let steps = 0;
  const loop = (go: () => boolean, body: Step, after?: Step) => {
    while (go()) {
      if (++steps > 200000) oops('this loop never ends');
      try {
        body();
      } catch (e) {
        if (e instanceof Leap && e.how === 'break') return;
        if (!(e instanceof Leap && e.how === 'continue')) throw e;
      }
      after?.();
    }
  };
  const step = (): Step => {
    if (is('{')) return block();
    if (maybe(';')) return () => undefined;
    if (maybe('if')) {
      eat('(');
      const c = expr();
      eat(')');
      lines();
      const yes = step();
      const at = k;
      ends();
      if (!maybe('else')) {
        k = at;
        return () => truth(c()) && yes();
      }
      lines();
      const no = step();
      return () => (truth(c()) ? yes() : no());
    }
    if (maybe('while')) {
      eat('(');
      const c = expr();
      eat(')');
      lines();
      const body = step();
      return () => loop(() => truth(c()), body);
    }
    if (maybe('do')) {
      lines();
      const body = step();
      ends();
      eat('while');
      eat('(');
      const c = expr();
      eat(')');
      over();
      return () => {
        let first = true;
        loop(() => first || truth(c()), () => ((first = false), body()));
      };
    }
    if (maybe('for')) {
      eat('(');
      if (now().t === 'name' && toks[k + 1]!.s === 'in' && toks[k + 3]!.s === ')') {
        const v = variable(toks[k]!.s);
        const n = toks[k + 2]!.s;
        k += 4;
        lines();
        const body = step();
        return () => {
          const keys = [...list(n).keys()];
          let i = 0;
          loop(() => i < keys.length && (v.set(field(keys[i++]!)), true), body);
        };
      }
      const a = is(';') ? undefined : simple();
      eat(';');
      lines();
      const c = is(';') ? undefined : expr();
      eat(';');
      lines();
      const b = is(')') ? undefined : simple();
      eat(')');
      lines();
      const body = is(';') ? (k++, () => undefined) : step();
      return () => {
        a?.();
        loop(() => !c || truth(c()), body, b);
      };
    }
    let s: Step;
    if (maybe('next')) s = () => leap('next');
    else if (maybe('break')) s = () => leap('break');
    else if (maybe('continue')) s = () => leap('continue');
    else if (is('exit') || is('return')) {
      const how = toks[k++]!.s as 'exit' | 'return';
      const e = now().t === 'nl' || now().t === 'end' || is(';') || is('}') ? undefined : expr();
      s = () => leap(how, e?.());
    } else s = simple();
    over();
    return s;
  };
  const leap = (how: Leap['how'], v?: Value): never => {
    throw new Leap(how, v);
  };

  // Functions may be used above the place where they are written.
  toks.forEach((t, i) => t.s === 'function' && t.t === 'word' && defs.set(toks[i + 1]!.s, { args: [], body: () => undefined }));
  const [begin, end]: Step[][] = [[], []];
  const rules: { when: () => boolean; what: Step }[] = [];
  ends();
  while (now().t !== 'end') {
    if (maybe('function')) {
      const f = defs.get(toks[k++]!.s)!;
      eat('(');
      while (!is(')')) {
        f.args.push(toks[k++]!.s);
        if (!is(')')) eat(',');
      }
      eat(')');
      lines();
      mine = f.args;
      f.body = block();
      mine = [];
    } else if (maybe('BEGIN')) begin.push(block());
    else if (maybe('END')) end.push(block());
    else {
      let when: () => boolean = () => true;
      if (!is('{')) {
        const a = expr();
        when = () => truth(a());
        if (maybe(',')) {
          lines();
          const b = expr();
          let on = false;
          when = () => {
            const start = on || truth(a());
            on = start && !truth(b());
            return start;
          };
        }
      }
      rules.push({ when, what: is('{') ? block() : () => w.out(line + str(vars.get('ORS'))) });
    }
    ends();
  }

  /* ------------------------------------------------------------ running */

  for (const [n, v] of w.vars) vars.set(n, field(escaped(v)));
  let code = 0;
  let stop = false;
  const go = (s: Step): 'next' | 'exit' | '' => {
    try {
      s();
      return '';
    } catch (e) {
      if (!(e instanceof Leap)) throw e;
      if (e.how === 'exit') {
        if (e.v !== undefined) code = num(e.v) & 255;
        return 'exit';
      }
      return 'next';
    }
  };
  for (const s of begin) if (go(s) === 'exit') return code;
  if (rules.length || end.length)
    files: for (const [name, text] of w.files) {
      const set = /^([A-Za-z_]\w*)=(.*)$/s.exec(name);
      if (set && text === '\0') {
        vars.set(set[1]!, field(escaped(set[2]!)));
        continue;
      }
      vars.set('FILENAME', name);
      vars.set('FNR', 0);
      const rs = str(vars.get('RS'));
      const all = rs === '' ? text.replace(/^\n+/, '').split(/\n\n+/) : text.split(rs);
      if (all[all.length - 1] === '' || (rs === '' && /^\n*$/.test(all[all.length - 1]!))) all.pop();
      else if (rs === '') all[all.length - 1] = all[all.length - 1]!.replace(/\n$/, '');
      for (const l of all) {
        take(l);
        vars.set('NR', num(vars.get('NR')) + 1);
        vars.set('FNR', num(vars.get('FNR')) + 1);
        for (const r of rules) {
          if (!r.when()) continue;
          const how = go(r.what);
          if (how === 'next') break;
          if (how === 'exit') {
            stop = true;
            break files;
          }
        }
      }
    }
  void stop;
  for (const s of end) if (go(s) === 'exit') return code;
  return code;
}
