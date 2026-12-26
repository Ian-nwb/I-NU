import type { AssignOp, BinOp, Cls, Expr, Field, Fn, Part, Program, Stmt, TextWay, Ty } from './ast.ts';
import { check } from './check.ts';

/** One line of a function: a statement without its body, and how deep it stands. The editor works on these. */
export interface Flat {
  ind: number;
  s: Stmt | { s: 'else'; id: number } | { s: 'elif'; id: number; c: Expr } | { s: 'catch'; id: number; v: string };
}

export class CodeError extends Error {
  line: number;
  constructor(message: string, line: number) {
    super(message);
    this.line = line;
  }
}

let nextId = 1;
export const freshId = (): number => nextId++;

const TOKEN = /\s*(?:(\d+\.\d+)|(\d+)|"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([A-Za-z_]\w*)|(\.\.=|\.\.|<<|>>|<=|>=|==|!=|\+=|-=|\*=|->|[-+*/%&|^<>=()[\]{},.:]))/y;
type Tok = { t: 'int' | 'dbl' | 'str' | 'char' | 'name' | 'op'; v: string };

function tokens(text: string, line: number): Tok[] {
  const out: Tok[] = [];
  TOKEN.lastIndex = 0;
  let at = 0;
  while (at < text.length) {
    if (!text.slice(at).trim()) break;
    TOKEN.lastIndex = at;
    const m = TOKEN.exec(text);
    if (!m) throw new CodeError(`Cannot read: ${text.slice(at)}`, line);
    at = TOKEN.lastIndex;
    if (m[1] !== undefined) out.push({ t: 'dbl', v: m[1] });
    else if (m[2] !== undefined) out.push({ t: 'int', v: m[2] });
    else if (m[3] !== undefined) out.push({ t: 'str', v: m[3] });
    else if (m[4] !== undefined) out.push({ t: 'char', v: m[4] });
    else if (m[5] !== undefined) out.push({ t: 'name', v: m[5] });
    else out.push({ t: 'op', v: m[6]! });
  }
  return out;
}

const LEVEL: Record<string, number> = { or: 1, and: 2, '<': 4, '<=': 4, '>': 4, '>=': 4, '==': 4, '!=': 4, in: 4, '|': 5, '^': 6, '&': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };

/** What lists, maps and texts can do. Everything else belongs to a class of the program. */
const WAYS = new Set(['pop', 'top', 'get', 'slice', 'push', 'add', 'remove', 'upper', 'lower', 'trim', 'has', 'split', 'replace', 'starts'] satisfies ('pop' | 'top' | 'get' | 'slice' | 'push' | 'add' | 'remove' | TextWay)[] as string[]);

class Reader {
  at = 0;
  toks: Tok[];
  line: number;
  constructor(toks: Tok[], line: number) {
    this.toks = toks;
    this.line = line;
  }
  peek(v?: string) {
    const t = this.toks[this.at];
    return v === undefined ? t : t && t.t !== 'str' && t.t !== 'char' && t.v === v ? t : undefined;
  }
  eat(v: string) {
    if (!this.peek(v)) throw new CodeError(`Expected ${v} but found ${this.toks[this.at]?.v ?? 'the end of the line'}`, this.line);
    this.at++;
  }
  try(v: string) {
    if (!this.peek(v)) return false;
    this.at++;
    return true;
  }
  name() {
    const t = this.toks[this.at++];
    if (t?.t !== 'name') throw new CodeError(`Expected a name but found ${t?.v ?? 'the end of the line'}`, this.line);
    return t.v;
  }
  type(): Ty {
    const k = this.name();
    if (k === 'map') {
      this.eat('<');
      const key = this.type();
      this.eat(',');
      const of = this.type();
      this.close();
      return { k, key, of };
    }
    if (k === 'arr' || k === 'list' || k === 'stack' || k === 'queue' || k === 'set') {
      this.eat('<');
      const of = this.type();
      this.close();
      return { k, of };
    }
    return /^[A-Z]/.test(k) ? { k: 'obj', n: k } : ({ k } as Ty);
  }
  /** Two closing brackets in a row arrive as one shift. */
  close() {
    if (this.peek('>>')) this.toks.splice(this.at, 1, { t: 'op', v: '>' }, { t: 'op', v: '>' });
    this.eat('>');
  }
  expr(min = 0): Expr {
    let a = this.unary();
    for (;;) {
      const t = this.toks[this.at];
      if (!t || (t.t !== 'op' && t.t !== 'name')) return a;
      let op = t.v;
      let not = false;
      if (op === 'not' && this.toks[this.at + 1]?.v === 'in') {
        op = 'in';
        not = true;
      }
      const level = LEVEL[op];
      if (!level || level <= min) return a;
      this.at += not ? 2 : 1;
      const b = this.expr(level);
      a = op === 'in' ? { id: freshId(), e: 'in', not, a, b } : { id: freshId(), e: 'bin', op: op as BinOp, a, b };
    }
  }
  unary(): Expr {
    if (this.try('not')) return { id: freshId(), e: 'not', a: this.expr(3) };
    if (this.try('-')) {
      const t = this.peek();
      if (t?.t === 'int') {
        this.at++;
        return this.after({ id: freshId(), e: 'int', v: -Number(t.v) });
      }
      if (t?.t === 'dbl') {
        this.at++;
        return this.after({ id: freshId(), e: 'dbl', v: -Number(t.v), raw: `-${t.v}` });
      }
      return { id: freshId(), e: 'neg', a: this.unary() };
    }
    return this.after(this.atom());
  }
  list(end: string): Expr[] {
    const out: Expr[] = [];
    while (!this.try(end)) {
      out.push(this.expr());
      if (!this.peek(end)) this.eat(',');
    }
    return out;
  }
  atom(): Expr {
    const id = freshId();
    const t = this.toks[this.at++];
    if (!t) throw new CodeError('The line stops too early', this.line);
    if (t.t === 'int') return { id, e: 'int', v: Number(t.v) };
    if (t.t === 'dbl') return { id, e: 'dbl', v: Number(t.v), raw: t.v };
    if (t.t === 'str') return { id, e: 'str', v: t.v };
    if (t.t === 'char') return { id, e: 'char', v: t.v };
    if (t.v === '(') {
      const e = this.expr();
      this.eat(')');
      return e;
    }
    if (t.v === '[') return { id, e: 'new', of: 'list', args: this.list(']') };
    if (t.v === '{') return this.eat('}'), { id, e: 'new', of: 'map', args: [] };
    if (t.t !== 'name') throw new CodeError(`Did not expect ${t.v}`, this.line);
    if (t.v === 'true' || t.v === 'false') return { id, e: 'bool', v: t.v === 'true' };
    if (t.v === 'nil') return { id, e: 'nil' };
    if (t.v === 'INF') return { id, e: 'inf' };
    if (t.v === 'this') return { id, e: 'this' };
    if (t.v === 'super' && this.try('.')) {
      const f = this.name();
      this.eat('(');
      return { id, e: 'up', f, args: this.list(')') };
    }
    if (this.try('(')) {
      const args = this.list(')');
      if (t.v === 'dbl' || t.v === 'int') return { id, e: 'cast', to: t.v, a: args[0]! };
      if (t.v === 'min' || t.v === 'max' || t.v === 'abs' || t.v === 'code' || t.v === 'join' || t.v === 'num') return { id, e: 'fn', f: t.v, args };
      const made: Record<string, 'set' | 'stack' | 'queue' | 'arr' | 'grid' | 'node' | 'tree'> = { set: 'set', stack: 'stack', queue: 'queue', arr: 'arr', grid: 'grid', Node: 'node', Tree: 'tree' };
      if (Object.hasOwn(made, t.v)) return { id, e: 'new', of: made[t.v]!, args };
      if (/^[A-Z]/.test(t.v)) return { id, e: 'make', c: t.v, args };
      return { id, e: 'call', f: t.v, args };
    }
    return { id, e: 'var', n: t.v };
  }
  after(a: Expr): Expr {
    for (;;) {
      if (this.try('[')) {
        const i = this.expr();
        this.eat(']');
        a = { id: freshId(), e: 'idx', a, i };
      } else if (this.try('.')) {
        const n = this.name();
        if (n === 'len') a = { id: freshId(), e: 'len', a };
        else if (this.try('(')) a = WAYS.has(n) ? { id: freshId(), e: 'meth', a, m: n as 'pop', args: this.list(')') } : { id: freshId(), e: 'ask', a, f: n, args: this.list(')') };
        else a = { id: freshId(), e: 'field', a, f: n };
      } else return a;
    }
  }
}

/** Cuts "Total: {sum} pesos" into text and values. {avg:2} means two places after the point. */
function parts(text: string, line: number): Part[] {
  const out: Part[] = [];
  let at = 0;
  for (const m of text.matchAll(/\{([^{}]+?)(?::(\d))?\}/g)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const r = new Reader(tokens(m[1]!, line), line);
    const x = r.expr();
    if (r.peek()) throw new CodeError(`Too much inside the curly brackets: ${m[1]}`, line);
    out.push(m[2] === undefined ? { x } : { x, dp: Number(m[2]) });
    at = m.index + m[0].length;
  }
  if (at < text.length || !out.length) out.push(text.slice(at));
  return out;
}

function statement(r: Reader): Flat['s'] {
  const id = freshId();
  for (const word of ['print', 'put']) {
    if (!r.try(word)) continue;
    const t = r.peek();
    if (t?.t === 'str' && r.toks.length === r.at + 1) {
      r.at++;
      return { id, s: 'print', parts: parts(t.v, r.line), nl: word === 'print' };
    }
    return { id, s: 'print', parts: [{ x: r.expr() }], nl: word === 'print' };
  }
  if (r.try('if')) return { id, s: 'if', c: r.expr(), then: [], els: [], elsId: 0, elif: false };
  if (r.try('else')) return r.try('if') ? { id, s: 'elif', c: r.expr() } : { id, s: 'else' };
  if (r.try('while')) return { id, s: 'while', c: r.expr(), body: [] };
  if (r.try('for')) {
    const v = r.name();
    r.eat('in');
    const from = r.expr();
    const down = r.try('downto');
    const incl = down || r.try('..=');
    if (!incl && !r.try('..')) return { id, s: 'each', v, of: from, body: [] };
    const to = r.expr();
    const step = r.try('step') ? r.expr() : null;
    return { id, s: 'range', v, from, to, incl, down, step, body: [], opId: freshId() };
  }
  if (r.try('return')) return { id, s: 'return', v: r.peek() ? r.expr() : null };
  if (r.try('throw')) return { id, s: 'throw', v: r.expr() };
  if (r.try('try')) return { id, s: 'try', body: [], v: 'e', els: [], elsId: 0 };
  if (r.try('catch')) return { id, s: 'catch', v: r.peek() ? r.name() : 'e' };
  if (r.peek('super') && r.toks[r.at + 1]?.v === '(') {
    r.at += 2;
    return { id, s: 'super', args: r.list(')') };
  }
  if (r.try('break')) return { id, s: 'break' };
  if (r.try('continue')) return { id, s: 'continue' };
  if (r.try('swap')) {
    const a = r.expr();
    r.eat(',');
    return { id, s: 'swap', a, b: r.expr() };
  }
  const to = r.expr();
  let hint: Ty | undefined;
  if (r.try(':')) hint = r.type();
  for (const op of ['=', '+=', '-=', '*='] as AssignOp[]) {
    if (r.try(op)) {
      const v = r.expr();
      // The type on the left decides what kind of list it is.
      if (v.e === 'new' && v.of === 'list' && (hint?.k === 'queue' || hint?.k === 'stack')) v.of = hint.k;
      return { id, s: 'assign', op, to, v, hint };
    }
  }
  if (to.e === 'meth') return { id, s: 'do', a: to.a, m: to.m as 'push', args: to.args };
  if (to.e === 'call' || to.e === 'ask' || to.e === 'up') return { id, s: 'do', a: to, m: 'call', args: [] };
  throw new CodeError('This line does nothing', r.line);
}

export interface FlatFn {
  name: string;
  id: number;
  params: Fn['params'];
  ret: Ty;
  lines: Flat[];
}

export function parseFlat(source: string): FlatFn[] {
  const fns: FlatFn[] = [];
  source.split('\n').forEach((raw, n) => {
    const text = raw.trimEnd();
    if (!text.trim() || text.trimStart().startsWith('#')) return;
    const ind = text.length - text.trimStart().length;
    if (ind && text.trimStart().startsWith('//')) {
      fns.at(-1)!.lines.push({ ind: ind / 4 - 1, s: { id: freshId(), s: 'com', t: text.trimStart().slice(2).trim() } });
      return;
    }
    const r = new Reader(tokens(text.trim(), n + 1), n + 1);
    if (ind === 0) {
      r.eat('fn');
      const name = r.name();
      r.eat('(');
      const params: Fn['params'] = [];
      while (!r.try(')')) {
        const p = r.name();
        r.eat(':');
        params.push({ n: p, ty: r.type() });
        if (!r.peek(')')) r.eat(',');
      }
      const ret: Ty = r.try('->') ? r.type() : { k: 'void' };
      fns.push({ name, id: freshId(), params, ret, lines: [] });
      return;
    }
    const s = statement(r);
    if (r.peek()) throw new CodeError(`Too much on this line: ${r.peek()!.v}`, n + 1);
    fns.at(-1)!.lines.push({ ind: ind / 4 - 1, s });
  });
  return fns;
}

/** A line that opens a block. */
export const opens = (f: Flat): boolean => ['if', 'elif', 'else', 'while', 'range', 'each', 'try', 'catch'].includes(f.s.s);

/** Puts lines back together into a function. Says what is wrong with them if they do not fit. */
export function build(f: FlatFn): Fn {
  const { lines } = f;
  let at = 0;
  const block = (ind: number): Stmt[] => {
    const out: Stmt[] = [];
    while (at < lines.length) {
      const line = lines[at]!;
      if (line.ind < ind) return out;
      if (line.ind > ind) throw new CodeError('This line is pushed in, but nothing above it opens a block', at);
      const here = at++;
      const { s } = line;
      if (s.s === 'else' || s.s === 'elif') throw new CodeError('This else has no if right above it', here);
      if (s.s === 'catch') throw new CodeError('This catch has no try right above it', here);
      const inner = () => {
        const body = block(ind + 1);
        if (!body.length) throw new CodeError('There is nothing inside this block', here);
        return body;
      };
      if (s.s === 'try') {
        const body = inner();
        const c = lines[at];
        if (c?.ind !== ind || c.s.s !== 'catch') throw new CodeError('This try has no catch below it', here);
        at++;
        const els = block(ind + 1);
        out.push({ ...s, body, v: c.s.v, els, elsId: c.s.id });
      } else if (s.s === 'while' || s.s === 'range' || s.s === 'each') out.push({ ...s, body: inner() });
      else if (s.s === 'if') {
        const top = { ...s, then: inner(), els: [] as Stmt[], elsId: 0, elif: false };
        out.push(top);
        let last = top;
        while (at < lines.length && lines[at]!.ind === ind && (lines[at]!.s.s === 'elif' || lines[at]!.s.s === 'else')) {
          const e = lines[at++]!.s;
          const opener = at - 1;
          const body = block(ind + 1);
          if (!body.length) throw new CodeError('There is nothing inside this block', opener);
          if (e.s === 'elif') {
            const more = { id: e.id, s: 'if' as const, c: e.c, then: body, els: [] as Stmt[], elsId: 0, elif: false };
            last.els = [more];
            last.elsId = e.id;
            last.elif = true;
            last = more;
          } else {
            last.els = body;
            last.elsId = e.id;
            break;
          }
        }
      } else out.push(s);
    }
    return out;
  };
  const body = block(0);
  if (!body.length) throw new CodeError('The function is empty', 0);
  return { name: f.name, id: f.id, params: f.params, ret: f.ret, body };
}

/** The head of a class: class Scholar(Student) is Payable */
function classOf(block: string[]): Cls {
  const head = block[0]!.match(/^(class|interface) (\w+)(?:\((\w+)\))?(?: is ([\w, ]+))?$/);
  if (!head) throw new CodeError(`Cannot read: ${block[0]}`, 0);
  const fields: Field[] = [];
  const rest: string[] = [];
  const hidden = new Set<string>();
  for (const raw of block.slice(1)) {
    const l = raw.slice(4);
    if (/^private fn /.test(l)) (hidden.add(l.match(/^private fn (\w+)/)![1]!), rest.push(l.slice(8)));
    else if (!l.trim() || l.startsWith(' ') || l.startsWith('fn ')) rest.push(l);
    else {
      const own = l.startsWith('private ');
      const r = new Reader(tokens(own ? l.slice(8) : l, 0), 0);
      const n = r.name();
      r.eat(':');
      const ty = r.type();
      const v = r.try('=') ? r.expr() : null;
      fields.push({ n, ty, hidden: own, v, id: freshId() });
    }
  }
  const face = head[1] === 'interface';
  const ways = parseFlat(rest.join('\n')).map((f): Fn => ({ ...(face ? { name: f.name, id: f.id, params: f.params, ret: f.ret, body: [] } : build(f)), of: head[2], hidden: hidden.has(f.name) }));
  return { name: head[2]!, id: freshId(), face, base: head[3] ?? null, does: head[4]?.split(/, */) ?? [], fields, make: ways.find((w) => w.name === 'new') ?? null, ways: ways.filter((w) => w.name !== 'new') };
}
export function parse(source: string): Program {
  const classes: Cls[] = [];
  const rest: string[] = [];
  let block: string[] | null = null;
  const shut = () => block && (classes.push(classOf(block)), (block = null));
  for (const l of source.split('\n')) {
    if (/^(class|interface) /.test(l)) (shut(), (block = [l]));
    else if (block && (!l.trim() || l.startsWith(' '))) block.push(l);
    else (shut(), rest.push(l));
  }
  shut();
  return { fns: parseFlat(rest.join('\n')).map(build), classes };
}

/** A lesson mostly shows plain lines without any function around them. They become the function `main`. */
export function program(source: string): Program {
  const lines = source.replace(/^\n+|\s+$/g, '').split('\n');
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  const flat = lines.map((l) => l.slice(pad));
  const typed = (p: Program) => (check(p), p);
  if (flat.some((l) => l.startsWith('fn main('))) return typed(parse(flat.join('\n')));
  // Functions come first. What stands at the edge after them is the main part.
  const fns: string[] = [];
  const main: string[] = [];
  let inFn = false;
  for (const l of flat) {
    if (/^(fn|class|interface) /.test(l)) inFn = true;
    else if (l.trim() && !l.startsWith(' ')) inFn = false;
    (inFn ? fns : main).push(inFn ? l : `    ${l}`);
  }
  return typed(parse([...fns, 'fn main()', ...main].join('\n')));
}
