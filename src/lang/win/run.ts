/** Runs what lang.ts has read. */
import { show } from './out.ts';
import { Block, compare, dated, dateOf, Dbl, Hash, list, Moment, num, number, Obj, parse, ParseOops, Secret, Span, str, truth, typeOf, wild, type Arg, type Cmd, type Ex, type St, type Val } from './lang.ts';

/** A mistake that ends what is running, if nobody catches it. */
export class Halt extends Error {
  readonly from: string;
  readonly thrown?: Val;
  constructor(text: string, from = 'RuntimeException', thrown?: Val) {
    super(text);
    this.from = from;
    this.thrown = thrown;
  }
}
class Jump {
  readonly how: 'return' | 'break' | 'continue' | 'exit';
  readonly v: Val[];
  constructor(how: Jump['how'], v: Val[] = []) {
    this.how = how;
    this.v = v;
  }
}
export interface Call {
  name: string;
  /** What came through the pipe. */
  in: Val[];
  piped: boolean;
  has: (n: string) => boolean;
  get: (n: string) => Val;
  /** As a text, or undefined. */
  text: (n: string) => string | undefined;
  sh: Shell;
  /** Says that something went wrong, and goes on. With -ErrorAction Stop, it ends here. */
  bad: (text: string) => void;
  /** -WhatIf: only says what it would do. */
  may: (action: string, target: string) => boolean;
}
export interface Tool {
  /** 'Name:0 Path:1 Recurse?': a number is the place, a question mark means yes or no. */
  spec: string;
  about: string;
  run: (x: Call) => Val[] | void;
}
const COMMON = 'ErrorAction Verbose? Debug? WarningAction ErrorVariable OutVariable WhatIf? Confirm? InformationAction';
const MANY = 6000;
class Scope {
  readonly vars = new Map<string, Val>();
  readonly up?: Scope;
  constructor(up?: Scope) {
    this.up = up;
  }
  find(n: string): Scope | undefined {
    return this.vars.has(n) ? this : this.up?.find(n);
  }
}

export class Shell {
  readonly tools = new Map<string, Tool & { name: string }>();
  readonly aliases = new Map<string, string>();
  readonly fns = new Map<string, Block>();
  readonly top = new Scope();
  scope: Scope = this.top;
  screen = '';
  now: () => number;
  /** How many letters fit into one line. */
  readonly width: number;
  /** Lets time pass. Set by index.ts. */
  sleep: (seconds: number) => void = () => undefined;
  /** $env:COMPUTERNAME */
  readonly env = new Map<string, string>();
  errors: Val[] = [];
  good = true;
  private failed = false;
  private steps = 0;
  private quiet: string[] = [];

  constructor(now: () => number, width = 50) {
    this.now = now;
    this.width = width;
  }
  add(tools: Record<string, Tool>, aliases: Record<string, string> = {}): void {
    for (const [name, t] of Object.entries(tools)) this.tools.set(name.toLowerCase(), { ...t, name });
    for (const [a, n] of Object.entries(aliases)) this.aliases.set(a, n);
  }
  /** One line at the prompt, and what stands on the screen after it. */
  line(src: string): string {
    this.screen = '';
    this.steps = 0;
    this.scope = this.top;
    this.quiet = [];
    try {
      const body = parse(src);
      const out: Val[] = [];
      const flush = () => {
        this.screen += show(out.splice(0), this.width);
      };
      this.flush = flush;
      try {
        for (const s of body) out.push(...this.step(s));
      } finally {
        flush();
      }
    } catch (e) {
      if (e instanceof ParseOops) this.screen += this.wrong(src, e);
      else if (e instanceof Halt) this.oops(e.from, e.message);
      else if (!(e instanceof Jump)) throw e;
    }
    this.flush = () => undefined;
    return this.screen;
  }
  /** Brings what is waiting to the screen before something else is written there. */
  flush: () => void = () => undefined;
  oops(from: string, text: string): void {
    this.flush();
    this.good = false;
    this.errors.unshift(new Obj('ErrorRecord', { Exception: new Obj('Exception', { Message: text }), InvocationInfo: from }));
    this.screen += `${from}: ${text}\n`;
  }
  private wrong(src: string, e: ParseOops): string {
    const lines = src.split('\n');
    const n = src.slice(0, e.at).split('\n').length;
    const from = src.lastIndexOf('\n', e.at - 1) + 1;
    const col = Math.min(e.at - from, lines[n - 1]!.length);
    return `ParserError:\nLine |\n${String(n).padStart(4)} |  ${lines[n - 1]}\n     |  ${' '.repeat(Math.max(0, col - (e.at >= src.length ? 1 : 0)))}${'~'.repeat(Math.max(1, e.len))}\n     | ${e.message}\n`;
  }

  /* ----------------------------------------------------- statements */

  body(all: St[]): Val[] {
    const out: Val[] = [];
    for (const s of all) out.push(...this.step(s));
    return out;
  }
  private tick(): void {
    if (++this.steps > MANY) throw new Halt('This goes on without an end. Stopped with Ctrl+C.', 'PipelineStoppedException');
  }
  private yes = (s: St): boolean => truth(this.whole(s));
  /** The value of a statement. An expression by itself stays what it is: @() is an empty list, and not nothing. */
  private whole(s: St): Val {
    const e = s.s === 'pipe' && s.parts.length === 1 && s.parts[0]!.k !== 'cmd' ? s.parts[0]! : undefined;
    return e ? this.value(e as Ex) : this.box(this.step(s));
  }
  /** Nothing is $null, one thing is itself, and more are a list. */
  box = (v: Val[]): Val => (v.length === 0 ? null : v.length === 1 ? v[0]! : v);
  private around(body: St[], out: Val[]): boolean {
    this.tick();
    try {
      for (const s of body) out.push(...this.step(s));
    } catch (e) {
      if (!(e instanceof Jump) || (e.how !== 'break' && e.how !== 'continue')) throw e;
      return e.how === 'continue';
    }
    return true;
  }
  step(s: St): Val[] {
    this.tick();
    switch (s.s) {
      case 'pipe': {
        // $? is about the statement before this one.
        this.failed = false;
        const out = this.pipe(s.parts);
        this.good = !this.failed;
        return out;
      }
      case 'set': {
        this.assign(s.to, s.op, this.whole(s.from));
        return [];
      }
      case 'if':
        for (const [c, b] of s.when) if (this.yes(c)) return this.body(b);
        return s.other ? this.body(s.other) : [];
      case 'each': {
        const out: Val[] = [];
        for (const v of this.step(s.of).flatMap(list)) {
          this.set(s.name, v);
          if (!this.around(s.body, out)) break;
        }
        return out;
      }
      case 'while': {
        const out: Val[] = [];
        if (s.after) {
          do if (!this.around(s.body, out)) break;
          while (this.yes(s.test) !== !!s.until);
        } else while (this.yes(s.test)) if (!this.around(s.body, out)) break;
        return out;
      }
      case 'for': {
        const out: Val[] = [];
        if (s.a) this.step(s.a);
        while (!s.b || this.yes(s.b)) {
          if (!this.around(s.body, out)) break;
          if (s.c) this.step(s.c);
        }
        return out;
      }
      case 'switch': {
        const out: Val[] = [];
        for (const v of this.step(s.of).flatMap(list)) {
          let hit = false;
          for (const [c, b] of s.cases) {
            if (c === null) continue;
            if (c.k === 'block' ? truth(this.box(this.call(c.b, { _: v }))) : compare(this.value(c), v) === 0) {
              hit = true;
              if (!this.around(b, out)) break;
            }
          }
          const other = s.cases.find(([c]) => c === null);
          if (!hit && other) this.around(other[1], out);
        }
        return out;
      }
      case 'fn':
        this.fns.set(s.name.toLowerCase(), s.b);
        return [];
      case 'try': {
        const out: Val[] = [];
        try {
          try {
            for (const x of s.body) out.push(...this.step(x));
          } catch (e) {
            if (!(e instanceof Halt) || !s.bad) throw e;
            const r = new Obj('ErrorRecord', { Exception: new Obj('Exception', { Message: e.message }), TargetObject: e.thrown ?? null, FullyQualifiedErrorId: e.from });
            r.text = e.message;
            this.errors.unshift(r);
            const old = this.get('_');
            this.scope.vars.set('_', r);
            out.push(...this.body(s.bad));
            this.scope.vars.set('_', old);
          }
        } finally {
          if (s.end) out.push(...this.body(s.end));
        }
        return out;
      }
      case 'jump': {
        const v = s.v ? this.step(s.v) : [];
        if (s.how === 'throw') throw new Halt(v.length ? str(this.box(v)) : 'ScriptHalted', 'Exception', this.box(v));
        throw new Jump(s.how, v);
      }
    }
  }
  /** Runs { … } with these variables. */
  call(b: Block, vars: Record<string, Val> = {}, fresh = false): Val[] {
    const old = this.scope;
    if (fresh) this.scope = new Scope(old);
    const before = Object.entries(vars).map(([k]) => [k, this.scope.vars.get(k), this.scope.vars.has(k)] as const);
    for (const [k, v] of Object.entries(vars)) this.scope.vars.set(k, v);
    try {
      return this.body(b.body);
    } catch (e) {
      if (e instanceof Jump && e.how === 'return') return e.v;
      throw e;
    } finally {
      if (!fresh) for (const [k, v, had] of before) had ? this.scope.vars.set(k, v!) : this.scope.vars.delete(k);
      this.scope = old;
    }
  }
  private pipe(all: (Cmd | Ex)[]): Val[] {
    let flowing: Val[] = [];
    all.forEach((p, i) => {
      if (p.k === 'cmd') flowing = this.command(p, flowing, i > 0);
      else {
        const v = this.value(p);
        flowing = p.k === 'inc' ? [] : Array.isArray(v) ? v : v === null ? (all.length > 1 ? [null] : []) : [v];
      }
    });
    return flowing;
  }

  /* ------------------------------------------------------- commands */

  private binding(t: { name: string; spec: string }, args: Arg[]): Map<string, Val> {
    const spec = `${t.spec} ${COMMON}`.split(/\s+/).filter(Boolean).map((s) => {
      const m = /^(\w+)(?::(\d+))?(\?)?$/.exec(s)!;
      return { name: m[1]!, at: m[2] === undefined ? -1 : Number(m[2]), flag: !!m[3] };
    });
    const got = new Map<string, Val>();
    const rest: Val[] = [];
    const give = (p: string, v: () => Val, given: boolean) => {
      const l = p.toLowerCase();
      const hit = spec.find((s) => s.name.toLowerCase() === l) ?? ((many) => (many.length > 1 ? undefined : many[0]))(spec.filter((s) => s.name.toLowerCase().startsWith(l) && !COMMON.includes(s.name)));
      if (!hit) throw new Halt(`A parameter cannot be found that matches parameter name '${p}'.`, t.name);
      if (hit.flag && !given) return got.set(hit.name.toLowerCase(), true), false;
      got.set(hit.name.toLowerCase(), v());
      return true;
    };
    for (let i = 0; i < args.length; i++) {
      const a = args[i]!;
      if (a.splat) {
        const h = this.get(a.splat);
        if (h instanceof Obj) for (const k of h.props.keys()) give(k, () => h.get(k), true);
        else rest.push(...list(h));
        continue;
      }
      if (a.p === undefined) {
        rest.push(this.value(a.v!));
        continue;
      }
      if (a.v) {
        give(a.p, () => this.value(a.v!), true);
        continue;
      }
      const next = args[i + 1];
      const free = next && next.p === undefined && !next.splat;
      const used = give(a.p, () => {
        if (!free) throw new Halt(`Missing an argument for parameter '${a.p}'. Specify a parameter of type 'System.String' and try again.`, t.name);
        return this.value(next.v!);
      }, false);
      if (used) i++;
    }
    for (const s of spec.filter((q) => q.at >= 0).sort((x, y) => x.at - y.at)) if (rest.length && !got.has(s.name.toLowerCase())) got.set(s.name.toLowerCase(), rest.shift()!);
    if (rest.length) throw new Halt(`A positional parameter cannot be found that accepts argument '${str(rest[0]!)}'.`, t.name);
    return got;
  }
  command(c: Cmd, input: Val[], piped: boolean): Val[] {
    const name = this.value(c.name);
    const to = (out: Val[]): Val[] => {
      if (!c.to) return out;
      const t = this.tools.get(c.to[0] === '>>' ? 'add-content' : 'out-file')!;
      t.run(this.callOf(t, new Map<string, Val>([['path', this.value(c.to[1])], ['filepath', this.value(c.to[1])], ['value', out]]), out, true));
      return [];
    };
    if (name instanceof Block) return to(this.invoke('', name, c.args, input));
    const text = str(name);
    const real = this.aliases.get(text.toLowerCase()) ?? text;
    const fn = this.fns.get(real.toLowerCase());
    if (fn) return to(this.invoke(real, fn, c.args, input));
    const t = this.tools.get(real.toLowerCase());
    if (!t) {
      const run = this.program?.(real, c.args.map((a) => (a.v ? this.value(a.v) : `-${a.p}`)), input);
      if (run) return to(run);
      throw new Halt(`The term '${text}' is not recognized as a name of a cmdlet, function, script file, or executable program.\nCheck the spelling of the name, or if a path was included, verify that the path is correct and try again.`, text);
    }
    const p = this.binding(t, c.args);
    if (p.get('?')) return [];
    const x = this.callOf(t, p, input, piped);
    const act = str(p.get('erroraction') ?? '').toLowerCase();
    this.quiet.push(act);
    try {
      return to(t.run(x) ?? []);
    } finally {
      this.quiet.pop();
    }
  }
  /** A script in a file, or a program like ping. Set by index.ts. */
  program?: (name: string, args: Val[], input: Val[]) => Val[] | undefined;
  callOf(t: { name: string }, p: Map<string, Val>, input: Val[], piped: boolean): Call {
    const text = (n: string) => (p.has(n.toLowerCase()) && p.get(n.toLowerCase()) !== null ? str(p.get(n.toLowerCase())) : undefined);
    return {
      name: t.name,
      in: input,
      piped,
      sh: this,
      has: (n) => p.has(n.toLowerCase()) && p.get(n.toLowerCase()) !== false,
      get: (n) => p.get(n.toLowerCase()) ?? null,
      text,
      bad: (say) => {
        const how = str(p.get('erroraction') ?? '').toLowerCase() || str(this.get('erroractionpreference')).toLowerCase();
        if (how === 'stop') throw new Halt(say, t.name);
        this.good = false;
        this.failed = true;
        if (/^(silentlycontinue|ignore)$/.test(how)) return;
        this.oops(t.name, say);
      },
      may: (action, target) => {
        if (!p.get('whatif')) return true;
        this.flush();
        this.screen += `What if: Performing the operation "${action}" on target "${target}".\n`;
        return false;
      },
    };
  }
  private invoke(name: string, b: Block, args: Arg[], input: Val[]): Val[] {
    const spec = b.params.map((p, i) => `${p.name}:${i}${p.type === 'switch' ? '?' : ''}`).join(' ');
    const vars: Record<string, Val> = { input };
    if (b.params.length) {
      const got = this.binding({ name, spec: spec.replace(/:\d+\?/g, '?') }, args);
      for (const p of b.params) {
        const v = got.get(p.name);
        if (v === undefined && p.must) throw new Halt(`Cannot process command because of one or more missing mandatory parameters: ${p.name}.`, name);
        vars[p.name] = v === undefined ? (p.type === 'switch' ? false : p.or ? this.value(p.or) : p.type === 'int' ? 0 : p.type === 'string' ? '' : null) : p.type ? this.cast(p.type, v) : v;
      }
    } else vars.args = args.map((a) => (a.v ? this.value(a.v) : `-${a.p}`));
    if (input.length) vars._ = input[input.length - 1]!;
    return this.call(b, vars, true);
  }

  /* --------------------------------------------------------- values */

  get(name: string): Val {
    if (name === 'true') return true;
    if (name === 'false') return false;
    if (name === 'null') return null;
    if (name === '?') return this.good;
    if (name === 'error') return this.errors;
    const env = /^env:(.*)$/.exec(name);
    if (env) return [...this.env].find(([k]) => k.toLowerCase() === env[1])?.[1] ?? null;
    const n = name.replace(/^(global|script|local|using):/, '');
    return this.scope.find(n)?.vars.get(n) ?? null;
  }
  set(name: string, v: Val): void {
    if (/^(true|false|null|\?)$/.test(name)) {
      if (name === 'null') return;
      throw new Halt(`Cannot overwrite variable ${name} because it is read-only or constant.`, 'WriteError');
    }
    const g = /^(global|script):(.*)$/.exec(name);
    (g ? this.top : this.scope).vars.set(g ? g[2]! : name, v);
  }
  private assign(to: Ex, op: string, v: Val): void {
    const next = (old: () => Val): Val => (op === '=' ? v : op === '??=' ? (old() ?? v) : this.count(op[0]!, old(), v));
    if (to.k === 'var') {
      if (to.name.startsWith('env:')) return void this.env.set(to.name.slice(4), str(v));
      return this.set(to.name, next(() => this.get(to.name)));
    }
    if (to.k === 'cast') return this.assign(to.a, op, this.cast(to.type, v));
    if (to.k === 'arr') {
      const all = list(v);
      to.items.forEach((x, i) => this.assign(x, '=', i === to.items.length - 1 && all.length > to.items.length ? all.slice(i) : (all[i] ?? null)));
      return;
    }
    if (to.k === 'prop') {
      const o = this.value(to.of);
      const n = str(this.value(to.name));
      if (!(o instanceof Obj)) throw new Halt(`The property '${n}' cannot be found on this object. Verify that the property exists and can be set.`, 'InvalidOperation');
      if (!(o instanceof Hash) && !o.has(n)) throw new Halt(`The property '${n}' cannot be found on this object. Verify that the property exists and can be set.`, 'InvalidOperation');
      return o.set(n, next(() => o.get(n)));
    }
    if (to.k === 'index') {
      const o = this.value(to.of);
      const i = this.value(to.i);
      if (o instanceof Obj) return o.set(str(i), next(() => o.get(str(i))));
      if (Array.isArray(o)) {
        const at = (number(i) ?? 0) < 0 ? o.length + number(i)! : number(i)!;
        if (at >= o.length) throw new Halt('Index was outside the bounds of the array.', 'OperationStopped');
        o[at] = next(() => o[at]!);
        return;
      }
    }
    throw new Halt('The assignment expression is not valid.', 'ParserError');
  }
  count(op: string, a: Val, b: Val): Val {
    if (op === '+') {
      if (Array.isArray(a)) return [...a, ...list(b)];
      if (a === null) return b;
      if (typeof a === 'string') return a + str(b);
      if (a instanceof Hash && b instanceof Hash) return Object.assign(new Hash(), { props: new Map([...a.props, ...b.props]) });
      if (a instanceof Moment && b instanceof Span) return new Moment(a.t + b.s);
    }
    if (a instanceof Moment && op === '-') return b instanceof Span ? new Moment(a.t - b.s) : new Span(a.t - (dateOf(b, this.now()) ?? 0));
    if (a instanceof Span && b instanceof Span) return new Span(op === '+' ? a.s + b.s : a.s - b.s);
    if (op === '*' && typeof a === 'string') return a.repeat(Math.max(0, number(b) ?? 0));
    if (op === '*' && Array.isArray(a)) return Array.from({ length: number(b) ?? 0 }, () => a).flat();
    const [x, y] = [number(a), number(b)];
    if (x === undefined || y === undefined) {
      const odd = x === undefined ? a : b;
      if (typeof odd === 'string') throw new Halt(`Cannot convert value "${odd}" to type "System.Int32". Error: "The input string '${odd}' was not in a correct format."`, 'InvalidArgument');
      throw new Halt(`Method invocation failed because [${typeOf(a) === 'PSCustomObject' ? 'System.Management.Automation.PSObject' : `System.${typeOf(a)}`}] does not contain a method named 'op_${{ '+': 'Addition', '-': 'Subtraction', '*': 'Multiply', '/': 'Division', '%': 'Modulus' }[op]}'.`, 'InvalidOperation');
    }
    if ((op === '/' || op === '%') && y === 0) throw new Halt('Attempted to divide by zero.');
    const r = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y;
    return (a instanceof Dbl || b instanceof Dbl) && op !== '/' ? (Number.isInteger(r) ? new Dbl(r) : new Dbl(r)) : num(r);
  }
  cast(type: string, v: Val): Val {
    const t = type.replace(/^system\./, '');
    const no = (kind: string): never => {
      throw new Halt(`Cannot convert value "${str(v)}" to type "System.${kind}". Error: "The input string '${str(v)}' was not in a correct format."`, 'InvalidArgument');
    };
    if (t.endsWith('[]')) return list(v).map((x) => this.cast(t.slice(0, -2), x));
    if (/^(int|int32|int64|long)$/.test(t)) {
      const n = number(v);
      if (n === undefined) return no('Int32');
      // Banker's rounding: 2.5 becomes 2, 3.5 becomes 4.
      const r = Math.round(n);
      return Math.abs(n % 1) === 0.5 && r % 2 ? r - 1 : r;
    }
    if (/^(double|decimal|single|float)$/.test(t)) return ((n) => (n === undefined ? no('Double') : new Dbl(n)))(number(v));
    if (t === 'string') return str(v);
    if (t === 'bool' || t === 'boolean' || t === 'switch') return truth(v);
    if (t === 'datetime') return ((d) => (d === undefined ? no('DateTime') : new Moment(d)))(dateOf(v, this.now()));
    if (t === 'pscustomobject') {
      if (!(v instanceof Hash)) return v;
      const o = new Obj('PSCustomObject');
      for (const [k, x] of v.props) o.props.set(k, x);
      return o;
    }
    if (t === 'void') return null;
    if (t === 'array') return list(v);
    return v;
  }
  private name(e: Ex): string {
    return str(this.value(e));
  }
  value(e: Ex): Val {
    this.tick();
    switch (e.k) {
      case 'lit':
        return e.v;
      case 'text':
        return e.parts.map((p) => (typeof p === 'string' ? p : str(this.value(p)))).join('');
      case 'var':
        return this.get(e.name);
      case 'arr':
        return e.items.map((x) => this.value(x));
      case 'sub': {
        if (!e.arr && e.body.length === 1) return this.whole(e.body[0]!);
        const v = this.body(e.body);
        return e.arr ? v : this.box(v);
      }
      case 'hash': {
        const h = new Hash();
        for (const [k, v] of e.pairs) h.props.set(str(this.value(k)), this.value(v));
        return h;
      }
      case 'block':
        return e.b;
      case 'type':
        return new Obj(`[${e.name}]`);
      case 'cast':
        return this.cast(e.type, this.value(e.a));
      case 'inc': {
        const old = this.value(e.of);
        const v = this.count('+', old ?? 0, e.by);
        this.assign(e.of, '=', v);
        return e.before ? v : old;
      }
      case 'un': {
        const v = this.value(e.a);
        if (e.op === 'not') return !truth(v);
        if (e.op === '-') return this.count('-', 0, v);
        if (e.op === 'join') return list(v).map(str).join('');
        if (e.op === 'split') return str(v).trim().split(/\s+/);
        return ~number(v)!;
      }
      case 'bin':
        return this.binary(e.op, e.a, e.b);
      case 'index': {
        const o = this.value(e.of);
        const i = this.value(e.i);
        if (o === null) throw new Halt('Cannot index into a null array.', 'InvalidOperation');
        if (o instanceof Obj && !Array.isArray(i)) return o.get(str(i));
        const all: Val[] = typeof o === 'string' ? [...o] : Array.isArray(o) ? o : [o];
        const at = (k: Val) => all[(number(k) ?? 0) < 0 ? all.length + number(k)! : number(k)!] ?? null;
        return Array.isArray(i) ? i.map(at) : at(i);
      }
      case 'prop':
        return e.still ? this.constant(e.of, this.name(e.name)) : this.prop(this.value(e.of), this.name(e.name));
      case 'call':
        return e.still ? this.still(e.of, this.name(e.name), e.args.map((a) => this.value(a))) : this.method(this.value(e.of), this.name(e.name), e.args.map((a) => this.value(a)));
    }
  }
  /** What stands behind a point. A list gives the property of all of its things. */
  prop(o: Val, n: string): Val {
    const l = n.toLowerCase();
    if (o === null) return null;
    if (Array.isArray(o)) {
      if (l === 'count' || l === 'length') return o.length;
      const all = o.flatMap((x) => (x instanceof Obj && !x.has(n) ? [] : list(this.prop(x, n))));
      return this.box(all);
    }
    if (typeof o === 'string') return l === 'length' ? o.length : l === 'count' ? 1 : null;
    if (o instanceof Moment) {
      const [y, m, d, h, i, s] = dated(o.t, 'yyyy M d H m s').split(' ').map(Number) as [number, number, number, number, number, number];
      return ({ year: y, month: m, day: d, hour: h, minute: i, second: s, dayofweek: dated(o.t, 'dddd'), dayofyear: Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000), date: new Moment(o.t - ((o.t + 28800) % 86400)) } as Record<string, Val>)[l] ?? null;
    }
    if (o instanceof Span) return ({ days: Math.trunc(o.s / 86400), hours: Math.trunc(o.s / 3600) % 24, minutes: Math.trunc(o.s / 60) % 60, seconds: Math.trunc(o.s) % 60, totaldays: new Dbl(o.s / 86400), totalhours: new Dbl(o.s / 3600), totalminutes: new Dbl(o.s / 60), totalseconds: new Dbl(o.s) } as Record<string, Val>)[l] ?? null;
    if (o instanceof Obj) {
      if (o.has(n)) return o.get(n);
      if (o instanceof Hash) return l === 'count' ? o.props.size : l === 'keys' ? [...o.props.keys()] : l === 'values' ? [...o.props.keys()].map((k) => o.get(k)) : null;
      return l === 'count' || l === 'length' ? 1 : null;
    }
    return l === 'count' || l === 'length' ? 1 : null;
  }
  private method(o: Val, n: string, a: Val[]): Val {
    const l = n.toLowerCase();
    if (o === null) throw new Halt('You cannot call a method on a null-valued expression.', 'InvalidOperation');
    const none = (): never => {
      throw new Halt(`Method invocation failed because [${typeOf(o) === 'PSCustomObject' ? 'System.Management.Automation.PSCustomObject' : `System.${typeOf(o)}`}] does not contain a method named '${n}'.`, 'InvalidOperation');
    };
    if (l === 'gettype') return new Obj('RuntimeType', { IsPublic: true, IsSerial: true, Name: typeOf(o), BaseType: 'System.Object' });
    if (l === 'tostring' && !(o instanceof Moment) && !(typeof o === 'number' || o instanceof Dbl)) return str(o);
    if (typeof o === 'string') {
      const [x, y] = a;
      const T: Record<string, () => Val> = {
        toupper: () => o.toUpperCase(), tolower: () => o.toLowerCase(), trim: () => (x === undefined ? o.trim() : o.replace(new RegExp(`^[${str(x).replace(/[\]\\^-]/g, '\\$&')}]+|[${str(x).replace(/[\]\\^-]/g, '\\$&')}]+$`, 'g'), '')), trimstart: () => o.trimStart(), trimend: () => o.trimEnd(),
        split: () => o.split(x === undefined ? /\s/ : str(x)), replace: () => o.replaceAll(str(x), str(y)), contains: () => o.includes(str(x)), startswith: () => o.startsWith(str(x)), endswith: () => o.endsWith(str(x)), indexof: () => o.indexOf(str(x)),
        substring: () => {
          const [f, k] = [number(x!)!, y === undefined ? undefined : number(y)!];
          if (f > o.length || (k !== undefined && f + k > o.length)) throw new Halt('Exception calling "Substring" with "2" argument(s): "Index and length must refer to a location within the string. (Parameter \'length\')"', 'MethodInvocationException');
          return o.slice(f, k === undefined ? undefined : f + k);
        },
        padleft: () => o.padStart(number(x!)!, y === undefined ? ' ' : str(y)), padright: () => o.padEnd(number(x!)!, y === undefined ? ' ' : str(y)), insert: () => o.slice(0, number(x!)!) + str(y) + o.slice(number(x!)!), remove: () => o.slice(0, number(x!)!),
      };
      return T[l] ? T[l]() : none();
    }
    if (o instanceof Moment) {
      const by = number(a[0] ?? 0) ?? 0;
      const unit = { adddays: 86400, addhours: 3600, addminutes: 60, addseconds: 1 }[l];
      if (unit) return new Moment(o.t + by * unit);
      if (l === 'addmonths' || l === 'addyears') {
        const d = new Date((o.t + 28800) * 1000);
        const day = d.getUTCDate();
        d.setUTCDate(1);
        d.setUTCMonth(d.getUTCMonth() + by * (l === 'addyears' ? 12 : 1));
        d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
        return new Moment(d.getTime() / 1000 - 28800);
      }
      if (l === 'tostring') return dated(o.t, a.length ? str(a[0]) : 'G');
      if (l === 'toshortdatestring') return dated(o.t, 'd');
      return none();
    }
    if (typeof o === 'number' || o instanceof Dbl) return l === 'tostring' ? (a.length ? formatted(o, str(a[0]!)) : str(o)) : none();
    if (Array.isArray(o)) {
      if (l === 'contains') return o.some((x) => compare(x, a[0]!) === 0);
      if (l === 'where' && a[0] instanceof Block) return o.filter((x) => truth(this.box(this.call(a[0] as Block, { _: x }))));
      if (l === 'foreach' && a[0] instanceof Block) return o.flatMap((x) => this.call(a[0] as Block, { _: x }));
      return this.box(o.flatMap((x) => list(this.method(x, n, a))));
    }
    if (o instanceof Hash) {
      if (l === 'containskey' || l === 'contains') return o.has(str(a[0]!));
      if (l === 'add') return o.set(str(a[0]!), a[1]!), null;
      if (l === 'remove') return o.props.delete(o.name(str(a[0]!)) ?? ''), null;
      if (l === 'getenumerator') return [...o.props.keys()].map((k) => new Obj('DictionaryEntry', { Name: k, Key: k, Value: o.get(k) }));
    }
    if (o instanceof Obj) {
      const f = Object.keys(o.does).find((k) => k.toLowerCase() === l);
      if (f) return o.does[f]!(...a);
    }
    return none();
  }
  private constant(of: Ex, n: string): Val {
    const t = of.k === 'type' ? of.name.replace(/^system\./, '') : '';
    const l = n.toLowerCase();
    if (t === 'datetime') return l === 'now' ? new Moment(this.now()) : l === 'today' ? this.prop(new Moment(this.now()), 'Date') : null;
    if (t === 'math' && l === 'pi') return new Dbl(Math.PI);
    if (t === 'int' && l === 'maxvalue') return 2147483647;
    if (t === 'environment') return l === 'machinename' ? this.get('env:computername') : l === 'username' ? this.get('env:username') : null;
    return null;
  }
  private still(of: Ex, n: string, a: Val[]): Val {
    const t = of.k === 'type' ? of.name.replace(/^system\./, '') : '';
    const l = n.toLowerCase();
    const x = a.map((v) => number(v) ?? 0);
    if (t === 'math') {
      if (l === 'round') {
        const f = 10 ** (x[1] ?? 0);
        const k = x[0]! * f;
        const r = Math.abs(Math.abs(k % 1) - 0.5) < 1e-9 ? 2 * Math.round(k / 2) : Math.round(k);
        return new Dbl(r / f);
      }
      if (l === 'max' || l === 'min') return num(Math[l](...x));
      const f = { floor: Math.floor, ceiling: Math.ceil, abs: Math.abs, sqrt: Math.sqrt, pow: Math.pow, truncate: Math.trunc }[l] as ((...n: number[]) => number) | undefined;
      if (f) return l === 'abs' ? num(f(...x)) : new Dbl(f(...x));
    }
    if (t === 'string') {
      if (l === 'isnullorempty') return a[0] === null || a[0] === '';
      if (l === 'isnullorwhitespace') return a[0] === null || !str(a[0]!).trim();
      if (l === 'join') return a.slice(1).flat().map(str).join(str(a[0]!));
      if (l === 'format') return format(str(a[0]!), a.slice(1));
    }
    if (t === 'datetime' && l === 'parse') return this.cast('datetime', a[0]!);
    if (t === 'guid' && l === 'newguid') return '3f2504e0-4f89-41d3-9a0c-0305e82c3301';
    throw new Halt(`Method invocation failed because [${t || 'System.Object'}] does not contain a method named '${n}'.`, 'InvalidOperation');
  }
  private binary(op: string, x: Ex, y: Ex): Val {
    if (op === 'and') return truth(this.value(x)) && truth(this.value(y));
    if (op === 'or') return truth(this.value(x)) || truth(this.value(y));
    const a = this.value(x);
    const b = this.value(y);
    if (op === 'xor') return truth(a) !== truth(b);
    if (op === '..') {
      const [p, q] = [number(a) ?? 0, number(b) ?? 0];
      return Array.from({ length: Math.min(5000, Math.abs(q - p) + 1) }, (_, i) => (p <= q ? p + i : p - i));
    }
    if (/^[-+*/%]$/.test(op)) return this.count(op, a, b);
    if (op === 'f') return format(str(a), list(b));
    if (op === 'join') return list(a).map(str).join(str(b));
    if (op === 'band') return number(a)! & number(b)!;
    if (op === 'bor') return number(a)! | number(b)!;
    if (op === 'is' || op === 'isnot') {
      const t = (y.k === 'type' ? y.name : '').replace(/^system\./, '');
      const real = typeOf(a).toLowerCase().replace('int32', 'int').replace('boolean', 'bool').replace('object[]', 'array').replace('hashtable', 'hashtable');
      return (real === t) === (op === 'is');
    }
    if (op === 'as') return y.k === 'type' ? this.cast(y.name, a) : a;
    const exact = /^c(eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|replace|split)$/.test(op);
    const o = exact ? op.slice(1) : op;
    if (o === 'in' || o === 'notin') return list(b).some((v) => compare(v, a, exact) === 0) === (o === 'in');
    if (o === 'contains' || o === 'notcontains') return list(a).some((v) => compare(v, b, exact) === 0) === (o === 'contains');
    if (o === 'replace') {
      const [from, to = ''] = list(b).map(str);
      const re = new RegExp(from!, exact ? 'g' : 'gi');
      const f = (v: Val) => str(v).replace(re, to.replace(/\$\{(\w+)\}/g, '$<$1>'));
      return Array.isArray(a) ? a.map(f) : f(a);
    }
    if (o === 'split') return list(a).flatMap((v) => str(v).split(new RegExp(str(list(b)[0]!), exact ? '' : 'i')));
    const test = (v: Val): boolean => {
      switch (o) {
        case 'eq':
          return v === null || b === null ? v === b : compare(v, b, exact) === 0;
        case 'ne':
          return v === null || b === null ? v !== b : compare(v, b, exact) !== 0;
        case 'gt':
          return compare(v, b, exact) > 0;
        case 'ge':
          return compare(v, b, exact) >= 0;
        case 'lt':
          return compare(v, b, exact) < 0;
        case 'le':
          return compare(v, b, exact) <= 0;
        case 'like':
          return wild(str(b), exact).test(str(v));
        case 'notlike':
          return !wild(str(b), exact).test(str(v));
        default: {
          const m = new RegExp(str(b).replace(/\(\?<(\w+)>/g, '(?<$1>'), exact ? '' : 'i').exec(str(v));
          if (m && !Array.isArray(a)) this.scope.vars.set('matches', new Hash({ ...Object.fromEntries([...m].map((t, i) => [String(i), t ?? ''])), ...(m.groups ?? {}) }));
          return !!m === (o === 'match');
        }
      }
    };
    return Array.isArray(a) ? a.filter(test) : test(a);
  }
}

/** {0:N2}, {1,-10}, {2:yyyy-MM-dd} */
export function formatted(v: Val, form: string): string {
  if (v instanceof Moment) return dated(v.t, form);
  const n = number(v);
  const m = /^([NFPCDX])(\d*)$/i.exec(form);
  if (n === undefined || typeof v === 'string') return str(v);
  const comma = (t: string) => t.replace(/\B(?<!\.\d*)(?=(\d{3})+(?!\d))/g, ',');
  if (m) {
    const k = m[1]!.toUpperCase();
    const d = m[2] === '' ? undefined : Number(m[2]);
    if (k === 'N') return comma(n.toFixed(d ?? 3));
    if (k === 'F') return n.toFixed(d ?? 3);
    if (k === 'P') return `${comma((n * 100).toFixed(d ?? 3))}%`;
    if (k === 'C') return `$${comma(n.toFixed(d ?? 2))}`;
    if (k === 'D') return String(n).padStart(d ?? 0, '0');
    return n.toString(16).toUpperCase().padStart(d ?? 0, '0');
  }
  const z = /^([#,]*)(0*)(?:\.(0*)(#*))?$/.exec(form);
  if (z) {
    const fixed = n.toFixed(Math.min(10, (z[3]?.length ?? 0) + (z[4]?.length ?? 0)));
    const [w, f = ''] = fixed.split('.') as [string, string?];
    const tail = f.slice(0, z[3]?.length ?? 0) + f.slice(z[3]?.length ?? 0).replace(/0+$/, '');
    return (z[1]!.includes(',') ? comma(w.padStart(z[2]!.length, '0')) : w.padStart(z[2]!.length, '0')) + (tail ? `.${tail}` : '');
  }
  return str(v);
}
export const format = (t: string, a: Val[]): string =>
  t.replace(/\{\{|\}\}|\{(\d+)(?:,(-?\d+))?(?::([^}]*))?\}/g, (all, i?: string, w?: string, f?: string) => {
    if (i === undefined) return all[0]!;
    if (Number(i) >= a.length) throw new Halt('Error formatting a string: Index (zero based) must be greater than or equal to zero and less than the size of the argument list..', 'OperationStopped');
    const s = f ? formatted(a[Number(i)]!, f) : str(a[Number(i)]!);
    return w === undefined ? s : Number(w) < 0 ? s.padEnd(-Number(w)) : s.padStart(Number(w));
  });
void Secret;
