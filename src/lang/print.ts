import type { BinOp, Cls as Class, Expr, Fn, Program, Stmt, Ty } from './ast.ts';
import { eachExpr, eachStmt, exprsOf, lineOf } from './ast.ts';
import { check, fieldOf, key, usedNodes, usesNodes, wayOf, type Info } from './check.ts';
import { MOLD } from './molds.ts';
import { paint } from './paint.ts';
import { CodeError } from './parse.ts';

export type LangId = 'plain' | 'ts' | 'py' | 'go' | 'java' | 'cs' | 'php' | 'rust';
export const LANGS: { id: LangId; name: string }[] = [
  { id: 'plain', name: 'Plain' },
  { id: 'ts', name: 'TypeScript' },
  { id: 'py', name: 'Python' },
  { id: 'go', name: 'Go' },
  { id: 'java', name: 'Java' },
  { id: 'cs', name: 'C#' },
  { id: 'php', name: 'PHP' },
  { id: 'rust', name: 'Rust' },
];

export type Cls = 'kw' | 'num' | 'str' | 'op' | 'var' | 'fn' | 'ty' | 'com' | 'p';
export interface Tok {
  s: string;
  c: Cls;
  /** The part of the program that this piece of text stands for. */
  id?: number;
}
export interface Line {
  ind: number;
  toks: Tok[];
  /** The statement. A closing bracket belongs to none. */
  stmt?: number;
}

const t = (c: Cls) => (s: string, id?: number): Tok => ({ s, c, id });
const kw = t('kw');
const num = t('num');
const str = t('str');
const op = t('op');
const va = t('var');
const fnc = t('fn');
const typ = t('ty');
const p = t('p');
const com = t('com');

const PREC: Record<string, number> = { or: 1, and: 2, '==': 4, '!=': 4, '<': 4, '<=': 4, '>': 4, '>=': 4, '|': 5, '^': 6, '&': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const BIT = new Set(['&', '|', '^', '<<', '>>']);

const snake = (n: string) => n.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const pascal = (n: string) => n[0]!.toUpperCase() + n.slice(1);
const join = (parts: Tok[][], sep: Tok[] = [p(', ')]): Tok[] => parts.flatMap((x, i) => (i ? [...sep, ...x] : x));

/** Prints a program in one language. The text stays linked to the program, so a finger on a word finds its meaning. */
export function print(prog: Program, lang: LangId, known?: Info, { whole = false }: { /** With everything a file needs around it. */ whole?: boolean } = {}): Line[] {
  const info = known ?? check(prog);
  const arena = lang === 'rust' && usesNodes(prog);
  const sigs = new Map(prog.fns.map((f) => [f.name, f]));
  const makesNodes = new Set<string>();
  const changesNodes = new Set<string>();
  if (arena) {
    for (let more = true; more; ) {
      more = false;
      for (const f of prog.fns) {
        const note = (set: Set<string>) => !set.has(f.name) && (set.add(f.name), (more = true));
        eachStmt(f.body, (s) => {
          if (s.s === 'assign' && s.to.e === 'field') note(changesNodes);
          for (const e of exprsOf(s))
            eachExpr(e, (x) => {
              if (x.e === 'new' && (x.of === 'node' || x.of === 'tree')) note(makesNodes), note(changesNodes);
              if (x.e === 'call') {
                if (changesNodes.has(x.f)) note(changesNodes);
                if (makesNodes.has(x.f)) note(makesNodes);
              }
            });
        });
      }
    }
  }
  const lines: Line[] = [];
  let ind = 0;
  let cur: Fn = prog.fns[0]!;
  /** Rust: texts that were turned into a list of characters first. */
  let chars = new Set<string>();
  /** Rust: names that already are only a look at something. */
  let refs = new Set<string>();
  /** Rust: arrays of texts in quotes. What comes out of them is a look already. */
  const quoted = new Set<string>();
  const out = (toks: Tok[], stmt?: number) => lines.push({ ind, toks, stmt });
  const semi = lang === 'plain' || lang === 'py' || lang === 'go' ? [] : [p(';')];

  const vname = (n: string) => (lang === 'php' ? `$${n}` : lang === 'py' || lang === 'rust' ? snake(n) : n);
  const fname = (n: string) => (lang === 'py' || lang === 'rust' ? snake(n) : lang === 'cs' ? pascal(n) : n);
  const field = (f: string) => (lang === 'go' || lang === 'cs' ? pascal(f) : f);
  const classes = new Map((prog.classes ?? []).map((c) => [c.name, c]));
  const faces = new Set((prog.classes ?? []).filter((c) => c.face).map((c) => c.name));
  const isFace = (x: Ty | undefined): boolean => x?.k === 'obj' && faces.has(x.n);
  /** Interfaces in C# start with an I. */
  const cname = (n: string) => (lang === 'cs' && faces.has(n) ? `I${n}` : n);
  /** Fields of a class. The private ones look different in some languages. */
  const fieldIn = (cls: string, f: string): string => {
    const own = fieldOf(prog, cls, f)?.hidden;
    if (lang === 'go') return own ? f : pascal(f);
    if (lang === 'cs') return own ? f : pascal(f);
    if (lang === 'py') return own ? `_${snake(f)}` : snake(f);
    return lang === 'rust' ? snake(f) : f;
  };
  const wayName = (cls: string, f: string): string => {
    const own = wayOf(prog, cls, f)?.hidden;
    if (lang === 'go') return own ? f : pascal(f);
    if (lang === 'py') return own ? `_${snake(f)}` : snake(f);
    return fname(f);
  };
  /** Go calls the object by the first letter of its class. */
  const me = (f: Fn): string => {
    const c = f.of![0]!.toLowerCase();
    const taken = new Set(f.params.map((x) => x.n));
    eachStmt(f.body, (s) => (s.s === 'assign' && s.to.e === 'var' && taken.add(s.to.n), (s.s === 'each' || s.s === 'range') && taken.add(s.v)));
    return taken.has(c) ? f.of!.slice(0, 2).toLowerCase() : c;
  };
  const self = (id?: number): Tok => (lang === 'php' ? va('$this', id) : lang === 'py' || lang === 'rust' ? kw('self', id) : lang === 'go' ? va(me(cur), id) : kw('this', id));
  /** Rust and Go have no inheritance. What a class would inherit lies inside of it, in a field with the name of the other one. */
  const inside = (cls: string, has: (c: Class) => boolean): Tok[] => {
    const way: Tok[] = [];
    for (const c of lineOf(prog, cls)) {
      if (has(c)) return way;
      if (c.base) way.push(p('.'), va(snake(c.base).replace(/^_/, '')));
    }
    return way;
  };

  const box = (x: Ty): string => ({ int: 'Integer', dbl: 'Double', bool: 'Boolean', char: 'Character', str: 'String' })[x.k as string] ?? ty(x);
  /** Python reads a class from top to bottom. Inside of it, its own name does not exist yet, so it goes into quotes. */
  let unfinished = '';
  const ty = (x: Ty): string => {
    if (x.k === 'obj' && lang === 'py' && x.n === unfinished) return `"${x.n}"`;
    if (x.k === 'obj') {
      if (lang === 'go') return faces.has(x.n) ? x.n : `*${x.n}`;
      if (lang === 'rust') return faces.has(x.n) ? `Box<dyn ${x.n}>` : x.n;
      return cname(x.n);
    }
    switch (lang) {
      case 'plain':
        return x.k === 'arr' || x.k === 'list' ? `list of ${ty(x.of)}` : 'key' in x ? `map of ${ty(x.key)} to ${ty(x.of)}` : 'of' in x ? `${x.k} of ${ty(x.of)}` : ({ str: 'text', char: 'letter', int: 'number', dbl: 'decimal', bool: 'yes/no', node: 'node', tree: 'node', void: '', any: '' } as Record<string, string>)[x.k]!;
      case 'ts':
        if (x.k === 'map') return `Map<${ty(x.key)}, ${ty(x.of)}>`;
        if (x.k === 'set') return `Set<${ty(x.of)}>`;
        if ('of' in x) return `${ty(x.of)}[]`;
        return ({ int: 'number', dbl: 'number', bool: 'boolean', str: 'string', char: 'string', void: 'void', node: 'ListNode | null', tree: 'TreeNode | null', any: 'unknown' } as Record<string, string>)[x.k]!;
      case 'py':
        if (x.k === 'map') return `dict[${ty(x.key)}, ${ty(x.of)}]`;
        if (x.k === 'set') return `set[${ty(x.of)}]`;
        if (x.k === 'queue') return `deque[${ty(x.of)}]`;
        if ('of' in x) return `list[${ty(x.of)}]`;
        return ({ int: 'int', dbl: 'float', bool: 'bool', str: 'str', char: 'str', void: 'None', node: 'ListNode | None', tree: 'TreeNode | None', any: 'object' } as Record<string, string>)[x.k]!;
      case 'go':
        if (x.k === 'map') return `map[${ty(x.key)}]${ty(x.of)}`;
        if (x.k === 'set') return `map[${ty(x.of)}]bool`;
        if ('of' in x) return `[]${ty(x.of)}`;
        return ({ int: 'int', dbl: 'float64', bool: 'bool', str: 'string', char: 'byte', void: '', node: '*ListNode', tree: '*TreeNode', any: 'any' } as Record<string, string>)[x.k]!;
      case 'java':
        if (x.k === 'map') return `Map<${box(x.key)}, ${box(x.of)}>`;
        if (x.k === 'set') return `Set<${box(x.of)}>`;
        if (x.k === 'arr') return `${ty(x.of)}[]`;
        if (x.k === 'list') return `List<${box(x.of)}>`;
        if (x.k === 'stack' || x.k === 'queue') return `Deque<${box(x.of)}>`;
        return ({ int: 'int', dbl: 'double', bool: 'boolean', str: 'String', char: 'char', void: 'void', node: 'ListNode', tree: 'TreeNode', any: 'Object' } as Record<string, string>)[x.k]!;
      case 'cs':
        if (x.k === 'map') return `Dictionary<${ty(x.key)}, ${ty(x.of)}>`;
        if (x.k === 'set') return `HashSet<${ty(x.of)}>`;
        if (x.k === 'arr') return `${ty(x.of)}[]`;
        if ('of' in x) return `${pascal(x.k)}<${ty(x.of)}>`;
        return ({ int: 'int', dbl: 'double', bool: 'bool', str: 'string', char: 'char', void: 'void', node: 'ListNode?', tree: 'TreeNode?', any: 'object' } as Record<string, string>)[x.k]!;
      case 'php':
        if ('of' in x) return 'array';
        return ({ int: 'int', dbl: 'float', bool: 'bool', str: 'string', char: 'string', void: 'void', node: '?ListNode', tree: '?TreeNode', any: 'mixed' } as Record<string, string>)[x.k]!;
      case 'rust':
        if (x.k === 'map') return `HashMap<${ty(x.key)}, ${ty(x.of)}>`;
        if (x.k === 'set') return `HashSet<${ty(x.of)}>`;
        if (x.k === 'queue') return `VecDeque<${ty(x.of)}>`;
        if ('of' in x) return `Vec<${ty(x.of)}>`;
        return ({ int: 'i64', dbl: 'f64', bool: 'bool', str: 'String', char: 'char', void: '()', node: 'usize', tree: 'usize', any: '_' } as Record<string, string>)[x.k]!;
    }
  };

  /* ---------------------------------------------------------- expressions */

  const nil = (id: number): Tok[] => [kw({ plain: 'nil', ts: 'null', py: 'None', go: 'nil', java: 'null', cs: 'null', php: 'null', rust: 'NIL' }[lang], id)];
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const paren = (x: Tok[]) => [p('('), ...x, p(')')];
  const ix = (e: Expr): Tok[] => {
    // Rust counts places with a type of its own.
    if (lang !== 'rust') return ex(e);
    if (e.e === 'int') return ex(e);
    const simple = e.e === 'var' || e.e === 'idx' || e.e === 'field' || e.e === 'call';
    return [...(simple ? ex(e) : paren(ex(e))), op(' as '), typ('usize')];
  };
  const isLen = (e: Expr) => e.e === 'len';
  /** Rust: a key is only looked at. A text in quotes, and everything that is a look already, needs no sign for that. */
  const byRef = (x: Expr): Tok[] => {
    const look = x.ty?.k === 'str' && (x.e === 'str' || (x.e === 'var' && (refs.has(x.n) || cur.params.some((y) => y.n === x.n))));
    return look ? ex(x) : [op('&'), ...ex(x, 12)];
  };

  const ex = (e: Expr, min = 0): Tok[] => {
    switch (e.e) {
      case 'int':
        return [num(String(e.v), e.id)];
      case 'inf':
        return [num('INF')];
      case 'dbl':
        return [num(e.raw, e.id)];
      case 'cast': {
        const inside = ex(e.a, 12);
        const front = (name: string): Tok[] => (min > 11 ? paren : (y: Tok[]) => y)([p('('), typ(name, e.id), p(lang === 'cs' ? ')' : ') '), ...inside]);
        if (lang === 'java' || lang === 'cs') return front(e.to === 'dbl' ? 'double' : 'int');
        if (lang === 'php') return front(e.to === 'dbl' ? 'float' : 'int');
        if (lang === 'go') return [typ(e.to === 'dbl' ? 'float64' : 'int', e.id), ...paren(ex(e.a))];
        if (lang === 'py') return [fnc(e.to === 'dbl' ? 'float' : 'int', e.id), ...paren(ex(e.a))];
        if (lang === 'rust') return (min > 11 ? paren : (y: Tok[]) => y)([...inside, op(' as ', e.id), typ(e.to === 'dbl' ? 'f64' : 'i64')]);
        if (lang === 'ts') return e.to === 'dbl' ? ex(e.a, min) : [fnc('Math'), p('.'), fnc('trunc', e.id), ...paren(ex(e.a))];
        return ex(e.a, min);
      }
      case 'bool':
        return [kw(lang === 'py' ? (e.v ? 'True' : 'False') : lang === 'plain' ? (e.v ? 'yes' : 'no') : String(e.v), e.id)];
      case 'str':
        return [str(`"${esc(e.v)}"`, e.id)];
      case 'char':
        return [str(lang === 'java' || lang === 'cs' || lang === 'go' || lang === 'rust' ? `'${e.v}'` : `"${esc(e.v)}"`, e.id)];
      case 'nil':
        return nil(e.id);
      case 'var':
        if (e.ty?.k === 'err') {
          if (lang === 'java' || lang === 'php') return [va(vname(e.n), e.id), p(lang === 'php' ? '->' : '.'), fnc('getMessage'), p('()')];
          if (lang === 'cs') return [va(vname(e.n), e.id), p('.'), va('Message')];
          if (lang === 'ts') return [p('('), va(e.n, e.id), kw(' as '), typ('Error'), p(').'), va('message')];
        }
        return [va(vname(e.n), e.id)];
      case 'neg':
        return [op('-'), ...ex(e.a, 11)];
      case 'not': {
        const word = lang === 'py' || lang === 'plain' ? 'not ' : '!';
        const inner = lang === 'py' || lang === 'plain' ? ex(e.a, 3) : ex(e.a, 12);
        const all = [lang === 'py' || lang === 'plain' ? kw(word) : op(word), ...inner];
        return min > 3 && (lang === 'py' || lang === 'plain') ? paren(all) : all;
      }
      case 'bin':
        return bin(e, min);
      case 'in':
        return has(e);
      case 'idx': {
        const a = e.a.ty;
        if (a?.k === 'map') {
          if (lang === 'ts') return [...ex(e.a, 12), p('.'), fnc('get'), ...paren(ex(e.i)), op('!')];
          if (lang === 'java') return [...ex(e.a, 12), p('.'), fnc('get'), ...paren(ex(e.i))];
          if (lang === 'rust') return [...ex(e.a, 12), p('['), ...byRef(e.i), p(']')];
          return [...ex(e.a, 12), p('['), ...ex(e.i), p(']')];
        }
        if (a?.k === 'queue' && (lang === 'java' || lang === 'cs')) return [...ex(e.a, 12), p('.'), fnc(lang === 'java' ? 'peek' : 'Peek'), p('()')];
        if (lang === 'java' && a?.k === 'str') return [...ex(e.a, 12), p('.'), fnc('charAt'), ...paren(ex(e.i))];
        if (lang === 'java' && a?.k === 'list') return [...ex(e.a, 12), p('.'), fnc('get'), ...paren(ex(e.i))];
        // A Rust text is not a row of letters, so it has to be walked.
        if (lang === 'rust' && a?.k === 'str' && !(e.a.e === 'var' && chars.has(e.a.n))) return [...ex(e.a, 12), p('.'), fnc('chars'), p('().'), fnc('nth'), ...paren(ix(e.i)), p('.'), fnc('unwrap'), p('()')];
        return [...ex(e.a, 12), p('['), ...ix(e.i), p(']')];
      }
      case 'len': {
        const a = ex(e.a, 12);
        const k = e.a.ty?.k;
        switch (lang) {
          case 'plain':
            return [...a, p('.'), fnc('size')];
          case 'ts':
            return [...a, p('.'), va(k === 'map' || k === 'set' ? 'size' : 'length')];
          case 'py':
          case 'go':
            return [fnc('len'), ...paren(ex(e.a))];
          case 'java':
            return [...a, p('.'), ...(k === 'arr' ? [va('length')] : [fnc(k === 'str' ? 'length' : 'size'), p('()')])];
          case 'cs':
            return [...a, p('.'), va(k === 'arr' || k === 'str' ? 'Length' : 'Count')];
          case 'php':
            return [fnc(k === 'str' ? 'strlen' : 'count'), ...paren(ex(e.a))];
          case 'rust': {
            const x = [...a, p('.'), fnc('len'), p('() '), op('as '), typ('i64')];
            return min > 4 ? paren(x) : x;
          }
        }
        return a;
      }
      case 'this':
        return [self(e.id)];
      case 'make': {
        const f = lineOf(prog, e.c).find((c) => c.make)?.make;
        const args = e.args.map((x, i) => (f ? handed(x, f, i) : ex(x)));
        if (lang === 'go') return [fnc(`New${e.c}`, e.id), ...paren(join(args))];
        if (lang === 'rust') return [typ(e.c, e.id), p('::'), fnc('new'), ...paren(join(args))];
        if (lang === 'py') return [typ(e.c, e.id), ...paren(join(args))];
        const made = [kw('new '), typ(e.c, e.id), ...paren(join(args))];
        // Before version 8.4, PHP needs brackets around a new object to call something on it.
        return lang === 'php' && min >= 12 ? paren(made) : made;
      }
      case 'ask': {
        const cls = e.a.ty?.k === 'obj' ? e.a.ty.n : '';
        const f = wayOf(prog, cls, e.f);
        const args = e.args.map((x, i) => (f ? handed(x, f, i) : ex(x)));
        const way = lang === 'rust' && cls ? inside(cls, (c) => c.ways.some((w) => w.name === e.f) || c.does.some((d) => !!wayOf(prog, d, e.f))) : [];
        return [...ex(e.a, 12), ...way, p(lang === 'php' ? '->' : '.'), fnc(wayName(cls, e.f), e.id), ...paren(join(args))];
      }
      case 'up': {
        const base = classes.get(cur.of!)!.base!;
        const f = wayOf(prog, base, e.f);
        const args = e.args.map((x, i) => (f ? handed(x, f, i) : ex(x)));
        const front: Tok[] =
          lang === 'cs' ? [kw('base'), p('.')] : lang === 'php' ? [kw('parent'), p('::')] : lang === 'py' ? [fnc('super'), p('().')] : lang === 'go' ? [self(), p('.'), typ(base), p('.')] : lang === 'rust' ? [self(), p('.'), va(snake(base).replace(/^_/, '')), p('.')] : [kw('super'), p('.')];
        return [...front, fnc(wayName(base, e.f), e.id), ...paren(join(args))];
      }
      case 'field':
        if (e.a.ty?.k === 'obj') {
          const cls = e.a.ty.n;
          const way = lang === 'rust' ? inside(cls, (c) => c.fields.some((x) => x.n === e.f)) : [];
          return [...ex(e.a, 12), ...way, p(lang === 'php' ? '->' : '.'), va(fieldIn(cls, e.f), e.id)];
        }
        if (arena) return [va('nodes'), p('['), ...ex(e.a), p('].'), va(e.f, e.id)];
        return [...ex(e.a, 12), p(lang === 'php' ? '->' : '.'), va(field(e.f), e.id)];
      case 'call': {
        const f = sigs.get(e.f);
        const args = e.args.map((x, i) => {
          const want = f?.params[i]?.ty;
          if (want?.k === 'dbl' && isInt(x)) return wide(x, 0);
          if (lang !== 'rust' || !want) return ex(x);
          if (want.k === 'obj') return handed(x, f!, i);
          return pass(x, want, !!info.touched.get(e.f)?.has(f.params[i]!.n));
        });
        // The box with all nodes comes last. By then Rust has read everything else out of it.
        if (arena && needsArena(e.f)) args.push([va('nodes')]);
        return [fnc(fname(e.f)), ...paren(join(args))];
      }
      case 'fn':
        return builtin(e, min);
      case 'meth':
        return method(e);
      case 'new':
        return made(e);
    }
  };
  /** Go and Rust never mix whole numbers and decimals on their own. */
  const wide = (x: Expr, min: number): Tok[] => {
    if (lang !== 'go' && lang !== 'rust') return ex(x, min);
    if (x.e === 'int') return lang === 'rust' ? [num(`${x.v}.0`, x.id)] : ex(x, min);
    return lang === 'go' ? [typ('float64'), ...paren(ex(x))] : [...ex(x, 12), op(' as '), typ('f64')];
  };
  const isInt = (x: Expr) => x.ty?.k === 'int';
  const isDbl = (x: Expr) => x.ty?.k === 'dbl';
  const needsArena = (name: string) => {
    const f = sigs.get(name)!;
    return makesNodes.has(name) || f.params.some((x) => x.ty.k === 'node' || x.ty.k === 'tree');
  };
  /** Rust: does a function keep what it gets, in a field or in a list? Then it needs the thing itself, not a look at it. */
  const keeps = (f: Fn, n: string): boolean => {
    let yes = false;
    const is = (x: Expr | undefined) => x?.e === 'var' && x.n === n;
    eachStmt(f.body, (s) => {
      if (s.s === 'assign' && is(s.v) && s.to.e !== 'var') yes = true;
      if (s.s === 'do' && s.m === 'push' && is(s.args[0])) yes = true;
      if (s.s === 'return' && s.v && is(s.v)) yes = true;
      if (s.s === 'super') {
        const up = lineOf(prog, f.of!).slice(1).find((c) => c.make)?.make;
        s.args.forEach((x, i) => (yes ||= is(x) && !!up && keeps(up, up.params[i]!.n)));
      }
    });
    return yes;
  };
  /** One value on its way into a function of a class. */
  const handed = (x: Expr, f: Fn, i: number): Tok[] => {
    const want = f.params[i]?.ty;
    if (!want) return ex(x);
    if (want.k === 'dbl' && isInt(x)) return wide(x, 0);
    if (lang !== 'rust') return ex(x);
    if (want.k === 'obj') {
      if (keeps(f, f.params[i]!.n)) return isFace(want) && !isFace(x.ty) ? [typ('Box'), p('::'), fnc('new'), ...paren(ex(x))] : ex(x);
      if (x.e === 'var' && (refs.has(x.n) || cur.params.some((y) => y.n === x.n))) return isFace(want) && isFace(x.ty) && refs.has(x.n) && !cur.params.some((y) => y.n === x.n) ? [...ex(x), p('.'), fnc('as_ref'), p('()')] : ex(x);
      if (x.e === 'this') return ex(x);
      return [op(info.touched.get(key(f))?.has(f.params[i]!.n) ? '&mut ' : '&'), ...ex(x)];
    }
    if ('of' in want && keeps(f, f.params[i]!.n)) return ex(x);
    return pass(x, want, !!info.touched.get(key(f))?.has(f.params[i]!.n));
  };
  /** Rust: a text that has to belong to somebody. */
  const owned = (x: Expr, v: Tok[]): Tok[] => {
    if (lang !== 'rust' || x.ty?.k !== 'str') return v;
    if (x.e === 'str' || (x.e === 'var' && (refs.has(x.n) || cur.params.some((y) => y.n === x.n)))) return [...v, p('.'), fnc('to_string'), p('()')];
    if (x.e === 'field' || x.e === 'idx' || x.e === 'var') return [...v, p('.'), fnc('clone'), p('()')];
    return v;
  };
  /** Rust: things in a list or a field of an interface type live in a box. */
  const boxed = (x: Expr, want: Ty | undefined, v: Tok[]): Tok[] => (lang === 'rust' && want && isFace(want) && !isFace(x.ty) ? [typ('Box'), p('::'), fnc('new'), ...paren(v)] : v);
  /** Rust says how a value is handed over. */
  const pass = (x: Expr, want: Ty, change: boolean): Tok[] => {
    if (!('of' in want) && want.k !== 'str') return ex(x);
    const isParam = x.e === 'var' && cur.params.some((y) => y.n === x.n) && !chars.has(x.n);
    if (isParam || x.e === 'str') return ex(x);
    return [op(change ? '&mut ' : '&'), ...ex(x)];
  };

  const bin = (e: Expr & { e: 'bin' }, min: number): Tok[] => {
    const level = PREC[e.op]!;
    const words: Partial<Record<BinOp, string>> = lang === 'py' || lang === 'plain' ? { and: 'and', or: 'or' } : { and: '&&', or: '||' };
    const nilSide = e.a.e === 'nil' || e.b.e === 'nil';
    let sign: string = words[e.op] ?? e.op;
    if ((lang === 'ts' || lang === 'php') && (e.op === '==' || e.op === '!=')) sign += '=';
    if (lang === 'py' && nilSide && e.op === '==') sign = 'is';
    if (lang === 'py' && nilSide && e.op === '!=') sign = 'is not';
    const isText = e.a.ty?.k === 'str' || e.b.ty?.k === 'str';
    if (lang === 'php' && e.op === '+' && isText) sign = '.';
    // Mixing these is read differently in different languages, so they always get brackets.
    const needs = BIT.has(e.op) ? 12 : level;
    let a = ex(e.a, needs);
    let b = ex(e.b, needs + 1);
    if (BIT.has(e.op)) {
      a = e.a.e === 'bin' ? paren(ex(e.a)) : ex(e.a, 11);
      b = e.b.e === 'bin' ? paren(ex(e.b)) : ex(e.b, 11);
    }
    // These languages keep the fraction anyway, so nobody writes a cast there.
    const bare = (x: Expr) => (x.e === 'cast' && x.to === 'dbl' && (lang === 'ts' || lang === 'py' || lang === 'php') ? x.a : x);
    if (e.op === '/' && isDbl(e)) {
      a = ex(bare(e.a), needs);
      b = ex(bare(e.b), needs + 1);
    }
    if (isInt(e.a) && isDbl(e.b)) a = wide(e.a, needs);
    if (isDbl(e.a) && isInt(e.b)) b = wide(e.b, needs + 1);
    let all: Tok[];
    if (e.op === '/' && isDbl(e)) return level < min ? paren([...a, op(' / ', e.id), ...b]) : [...a, op(' / ', e.id), ...b];
    if (e.op === '/' && lang === 'ts') return [fnc('Math'), p('.'), fnc('trunc'), p('('), ...ex(e.a, level), op(' / ', e.id), ...ex(e.b, level + 1), p(')')];
    if (e.op === '/' && lang === 'php') return [fnc('intdiv'), p('('), ...ex(e.a), op(', ', e.id), ...ex(e.b), p(')')];
    if (e.op === '/' && lang === 'py') sign = '//';
    if (e.op === '==' && lang === 'java' && isText) return [...ex(e.a, 12), p('.'), fnc('equals', e.id), ...paren(ex(e.b))];
    if (lang === 'go' && e.op === '+' && isText) {
      const conv = (x: Expr, y: Tok[]) => (x.ty?.k === 'char' ? [typ('string'), ...paren(ex(x))] : y);
      a = conv(e.a, a);
      b = conv(e.b, b);
    }
    if (lang === 'rust' && isLen(e.b) && PREC[e.op] === 4) b = ex(e.b);
    if (lang === 'rust' && isText && e.op === '+') return [fnc('format!'), ...paren(join([[str('"{}{}"')], ex(e.a), ex(e.b)]))];
    // Rust would read "as i64 <" as the beginning of a type.
    if (lang === 'rust' && (e.op === '<' || e.op === '<<') && /^[if]64$/.test(a.at(-1)?.s ?? '')) a = paren(a);
    all = [...a, (words[e.op] ? kw : op)(` ${sign} `, e.id), ...b];
    return level < min || (level === 4 && min === 4) ? paren(all) : all;
  };

  const has = (e: Expr & { e: 'in' }): Tok[] => {
    const box = e.b;
    const isMap = box.ty?.k === 'map';
    const no = e.not ? [op('!', e.id)] : [];
    const word = (s: string) => fnc(s, e.not ? undefined : e.id);
    switch (lang) {
      case 'plain':
      case 'py':
        return [...ex(e.a, 5), kw(e.not ? ' not in ' : ' in ', e.id), ...ex(box, 5)];
      case 'ts':
        return [...no, ...ex(box, 12), p('.'), word('has'), ...paren(ex(e.a))];
      case 'go':
        return isMap ? [va('ok')] : [...no, ...ex(box, 12), p('[', e.not ? undefined : e.id), ...ex(e.a), p(']')];
      case 'java':
        return [...no, ...ex(box, 12), p('.'), word(isMap ? 'containsKey' : 'contains'), ...paren(ex(e.a))];
      case 'cs':
        return [...no, ...ex(box, 12), p('.'), word(isMap ? 'ContainsKey' : 'Contains'), ...paren(ex(e.a))];
      case 'php':
        return [...no, word('isset'), p('('), ...ex(box, 12), p('['), ...ex(e.a), p('])')];
      case 'rust':
        return [...no, ...ex(box, 12), p('.'), word(isMap ? 'contains_key' : 'contains'), p('('), ...byRef(e.a), p(')')];
    }
  };

  const builtin = (e: Expr & { e: 'fn' }, min: number): Tok[] => {
    const args = e.args.map((x) => ex(x));
    if (e.f === 'join') {
      const [l, by] = [args[0]!, args[1]!];
      if (lang === 'java') return [typ('String'), p('.'), fnc('join', e.id), ...paren(join([by, l]))];
      if (lang === 'cs') return [typ('string'), p('.'), fnc('Join', e.id), ...paren(join([by, l]))];
      if (lang === 'py') return [...by, p('.'), fnc('join', e.id), ...paren(l)];
      if (lang === 'go') return [va('strings'), p('.'), fnc('Join', e.id), ...paren(join([l, by]))];
      if (lang === 'php') return [fnc('implode', e.id), ...paren(join([by, l]))];
      return [...ex(e.args[0]!, 12), p('.'), fnc('join', e.id), ...paren(by)];
    }
    if (e.f === 'num') {
      const x = args[0]!;
      if (lang === 'java') return [typ('Integer'), p('.'), fnc('parseInt', e.id), ...paren(x)];
      if (lang === 'cs') return [typ('int'), p('.'), fnc('Parse', e.id), ...paren(x)];
      if (lang === 'py') return [fnc('int', e.id), ...paren(x)];
      if (lang === 'go') return [va('strconv'), p('.'), fnc('Atoi', e.id), ...paren(x)];
      if (lang === 'php') return (min > 11 ? paren : (y: Tok[]) => y)([p('('), typ('int', e.id), p(') '), ...ex(e.args[0]!, 12)]);
      if (lang === 'rust') return [...ex(e.args[0]!, 12), p('.'), fnc('parse', e.id), p('::<'), typ('i64'), p('>().'), fnc('unwrap'), p('()')];
      return [fnc('Number', e.id), ...paren(x)];
    }
    if (e.f === 'code') {
      const x = e.args[0]!;
      const cast = (tyName: string): Tok[] => (min > 10 ? paren : (y: Tok[]) => y)([p('('), typ(tyName), p(')'), ...ex(x, 12)]);
      switch (lang) {
        case 'ts':
          return [...ex(x, 12), p('.'), fnc('charCodeAt'), p('('), num('0'), p(')')];
        case 'go':
          return [typ('int'), ...paren(args[0]!)];
        case 'java':
          return cast('int');
        case 'cs':
          return cast('int');
        case 'rust':
          return paren([...ex(x, 12), op(' as '), typ('i64')]);
        case 'plain':
          return [fnc('code'), ...paren(args[0]!)];
        default:
          return [fnc('ord'), ...paren(args[0]!)];
      }
    }
    switch (lang) {
      case 'ts':
      case 'java':
        return [fnc('Math'), p('.'), fnc(e.f, e.id), ...paren(join(args))];
      case 'cs':
        return [fnc('Math'), p('.'), fnc(pascal(e.f), e.id), ...paren(join(args))];
      case 'rust':
        return [...ex(e.args[0]!, 12), p('.'), fnc(e.f, e.id), ...paren(join(args.slice(1)))];
      default:
        // Go has min and max, but abs only for decimals.
        if (lang === 'go' && e.f === 'abs' && e.args[0]!.ty?.k !== 'dbl') return [fnc('max', e.id), ...paren(join([args[0]!, [op('-'), ...ex(e.args[0]!, 12)]]))];
        return [fnc(e.f, e.id), ...paren(join(args))];
    }
  };

  const method = (e: Expr & { e: 'meth' }): Tok[] => {
    const a = ex(e.a, 12);
    const k = e.a.ty?.k;
    const args = e.args.map((x) => ex(x));
    const dot = (n: string, ...x: Tok[][]) => [...a, p('.'), fnc(n), ...paren(join(x))];
    const [y, z] = [args[0], args[1]];
    const go = (n: string, ...x: Tok[][]) => [va('strings'), p('.'), fnc(n, e.id), ...paren(join([ex(e.a), ...x]))];
    const php = (n: string, ...x: Tok[][]) => [fnc(n, e.id), ...paren(join(x))];
    // Rust looks for a text inside of another one by reference.
    const look = lang === 'rust' && y && e.args[0]!.e !== 'str' && !(e.args[0]!.e === 'var' && cur.params.some((q) => q.n === (e.args[0] as { n: string }).n)) ? [op('&'), ...y] : y;
    if (e.m === 'upper' || e.m === 'lower') {
      const up = e.m === 'upper';
      if (lang === 'go') return go(up ? 'ToUpper' : 'ToLower');
      if (lang === 'php') return php(up ? 'strtoupper' : 'strtolower', ex(e.a));
      return dot({ py: e.m, cs: up ? 'ToUpper' : 'ToLower', rust: up ? 'to_uppercase' : 'to_lowercase' }[lang as string] ?? (up ? 'toUpperCase' : 'toLowerCase'));
    }
    if (e.m === 'trim') {
      if (lang === 'go') return go('TrimSpace');
      if (lang === 'php') return php('trim', ex(e.a));
      if (lang === 'rust') return [...dot('trim'), p('.'), fnc('to_string'), p('()')];
      return dot({ py: 'strip', cs: 'Trim' }[lang as string] ?? 'trim');
    }
    if (e.m === 'has') {
      if (lang === 'py' || lang === 'plain') return [...ex(e.args[0]!, 5), kw(' in ', e.id), ...ex(e.a, 5)];
      if (lang === 'go') return go('Contains', y!);
      if (lang === 'php') return php('str_contains', ex(e.a), y!);
      return dot({ ts: 'includes', cs: 'Contains' }[lang as string] ?? 'contains', look!);
    }
    if (e.m === 'starts') {
      if (lang === 'go') return go('HasPrefix', y!);
      if (lang === 'php') return php('str_starts_with', ex(e.a), y!);
      return dot({ py: 'startswith', cs: 'StartsWith', rust: 'starts_with' }[lang as string] ?? 'startsWith', look!);
    }
    if (e.m === 'split') {
      if (lang === 'go') return go('Split', y!);
      if (lang === 'php') return php('explode', y!, ex(e.a));
      if (lang === 'rust') return [...dot('split', look!), p('.'), fnc('map'), p('(|'), va('x'), p('| '), va('x'), p('.'), fnc('to_string'), p('()).'), fnc('collect'), p('::<'), typ('Vec<String>'), p('>()')];
      return dot(lang === 'cs' ? 'Split' : 'split', y!);
    }
    if (e.m === 'replace') {
      if (lang === 'go') return go('ReplaceAll', y!, z!);
      if (lang === 'php') return php('str_replace', y!, z!, ex(e.a));
      return dot({ ts: 'replaceAll', cs: 'Replace' }[lang as string] ?? 'replace', look!, z!);
    }
    if (e.m === 'get') {
      const [key, d] = [args[0]!, args[1]!];
      switch (lang) {
        case 'ts':
          return paren([...dot('get', key), op(' ?? '), ...d]);
        case 'go':
          return [...a, p('['), ...key, p(']')];
        case 'java':
          return dot('getOrDefault', key, d);
        case 'cs':
          return dot('GetValueOrDefault', key, d);
        case 'php':
          return paren([...a, p('['), ...key, p(']'), op(' ?? '), ...d]);
        case 'rust':
          return [op('*'), ...a, p('.'), fnc('get'), p('('), ...byRef(e.args[0]!), p(').'), fnc('unwrap_or'), p('(&'), ...d, p(')')];
        case 'plain':
          return [...a, p('['), ...key, p(']'), kw(' or '), ...d];
        default:
          return dot('get', key, d);
      }
    }
    if (e.m === 'slice') {
      const [x, y] = [args[0]!, args[1]!];
      switch (lang) {
        case 'ts':
          return dot('slice', x, y);
        case 'java':
          return dot('substring', x, y);
        case 'cs':
          return [...a, p('['), ...x, op('..'), ...y, p(']')];
        case 'php':
          return [fnc('substr'), ...paren(join([a, x, [...ex(e.args[1]!, 9), op(' - '), ...ex(e.args[0]!, 10)]]))];
        case 'rust':
          if (!(e.a.e === 'var' && chars.has(e.a.n))) return [...a, p('['), ...ix(e.args[0]!), op('..'), ...ix(e.args[1]!), p('].'), fnc('to_string'), p('()')];
          return [...a, p('['), ...ix(e.args[0]!), op('..'), ...ix(e.args[1]!), p('].'), fnc('iter'), p('().'), fnc('collect'), p('::<'), typ('String'), p('>()')];
        case 'plain':
          return [...a, p('['), ...x, kw(' to '), ...y, p(']')];
        default:
          return [...a, p('['), ...x, op(':'), ...y, p(']')];
      }
    }
    if (e.m === 'top') {
      switch (lang) {
        case 'ts':
          return [...dot('at', [num('-1')]), op('!')];
        case 'py':
          return [...a, p('['), num('-1'), p(']')];
        case 'go':
          return [...a, p('['), fnc('len'), ...paren(ex(e.a)), op('-'), num('1'), p(']')];
        case 'java':
          return dot('peek');
        case 'cs':
          return dot('Peek');
        case 'php':
          return [fnc('end'), ...paren(a)];
        case 'rust':
          return [op('*'), ...dot('last'), p('.'), fnc('unwrap'), p('()')];
        default:
          return dot('top');
      }
    }
    const q = k === 'queue';
    switch (lang) {
      case 'ts':
        return [...dot(q ? 'shift' : 'pop'), op('!')];
      case 'py':
        return dot(q ? 'popleft' : 'pop');
      case 'java':
        return dot(q ? 'poll' : k === 'list' ? 'removeLast' : 'pop');
      case 'cs':
        return dot(q ? 'Dequeue' : 'Pop');
      case 'php':
        return [fnc(q ? 'array_shift' : 'array_pop'), ...paren(a)];
      case 'rust':
        return [...dot(q ? 'pop_front' : 'pop'), p('.'), fnc('unwrap'), p('()')];
      default:
        return dot(q ? 'takeFirst' : 'pop');
    }
  };

  const made = (e: Expr & { e: 'new' }): Tok[] => {
    const args = e.args.map((x) => ex(x));
    const own = e.ty && 'of' in e.ty ? e.ty : null;
    const nw = (n: string, ...x: Tok[][]) => [kw('new '), typ(n), ...paren(join(x))];
    if (e.of === 'node' || e.of === 'tree') {
      const n = e.of === 'tree' ? 'TreeNode' : 'ListNode';
      if (lang === 'plain') return [kw('new '), typ('Node'), ...paren(join(args))];
      if (lang === 'py') return [typ(n), ...paren(join(args))];
      if (lang === 'go') return [op('&'), typ(n), p('{'), va('Val'), p(': '), ...args[0]!, p('}')];
      if (lang === 'rust') return [fnc('new_node'), ...paren(join([...args, [va('nodes')]]))];
      return nw(n, ...args);
    }
    if (e.of === 'arr' || e.of === 'grid') {
      const [n, second, third] = e.args;
      const v = e.of === 'arr' ? second! : third!;
      const vt = ex(v);
      const zero = (v.e === 'int' && v.v === 0) || (v.e === 'bool' && !v.v);
      const el = ty(v.ty ?? { k: 'int' });
      if (e.of === 'arr') {
        switch (lang) {
          case 'ts':
            return [kw('new '), typ('Array'), p('<'), typ(el), p('>'), ...paren(args[0]!), p('.'), fnc('fill'), ...paren(vt)];
          case 'py':
            return [p('['), ...vt, p('] '), op('* '), ...ex(n!, 11)];
          case 'go':
            return [fnc('make'), ...paren(join([[typ(`[]${el}`)], args[0]!]))];
          case 'java':
            return [kw('new '), typ(el), p('['), ...args[0]!, p(']')];
          case 'cs':
            return zero ? [kw('new '), typ(el), p('['), ...args[0]!, p(']')] : [typ('Enumerable'), p('.'), fnc('Repeat'), ...paren(join([vt, args[0]!])), p('.'), fnc('ToArray'), p('()')];
          case 'php':
            return [fnc('array_fill'), ...paren(join([[num('0')], args[0]!, vt]))];
          case 'rust':
            return [fnc('vec!'), p('['), ...vt, p('; '), ...ix(n!), p(']')];
          default:
            return [kw('list of '), ...args[0]!, kw(' times '), ...vt];
        }
      }
      switch (lang) {
        case 'ts':
          return [typ('Array'), p('.'), fnc('from'), p('({ '), va('length'), p(': '), ...args[0]!, p(' }, () '), op('=> '), kw('new '), typ('Array'), p('<'), typ(el), p('>'), ...paren(args[1]!), p('.'), fnc('fill'), ...paren(vt), p(')')];
        case 'py':
          return [p('[['), ...vt, p('] '), op('* '), ...ex(second!, 11), kw(' for '), va('_'), kw(' in '), fnc('range'), ...paren(args[0]!), p(']')];
        case 'go':
          return [fnc('make'), ...paren(join([[typ(`[][]${el}`)], args[0]!]))];
        case 'java':
          return [kw('new '), typ(el), p('['), ...args[0]!, p(']['), ...args[1]!, p(']')];
        case 'cs':
          return [typ('Enumerable'), p('.'), fnc('Range'), ...paren(join([[num('0')], args[0]!])), p('.'), fnc('Select'), p('('), va('_'), op(' => '), kw('new '), typ(el), p('['), ...args[1]!, p(']).'), fnc('ToArray'), p('()')];
        case 'php':
          return [fnc('array_fill'), ...paren(join([[num('0')], args[0]!, [fnc('array_fill'), ...paren(join([[num('0')], args[1]!, vt]))]]))];
        case 'rust':
          return [fnc('vec!'), p('['), fnc('vec!'), p('['), ...vt, p('; '), ...ix(second!), p(']; '), ...ix(n!), p(']')];
        default:
          return [kw('grid of '), ...args[0]!, kw(' by '), ...args[1]!, kw(' times '), ...vt];
      }
    }
    const kind = e.of;
    switch (lang) {
      case 'plain':
        return kind === 'list' ? [p('['), ...join(args), p(']')] : [kw('new '), typ(kind)];
      case 'ts':
        return kind === 'map' || kind === 'set' ? [kw('new '), typ(own ? ty(own) : pascal(kind)), p('()')] : [p('['), ...join(args), p(']')];
      case 'py':
        return kind === 'map' ? [p('{}')] : kind === 'set' ? [fnc('set'), p('()')] : kind === 'queue' ? [fnc('deque'), p('(['), ...join(args), p('])')] : [p('['), ...join(args), p(']')];
      case 'go':
        return [typ(own ? ty(own) : '[]int'), p('{'), ...join(args), p('}')];
      case 'java':
        if (kind === 'list' && own?.k === 'arr') return [kw('new '), typ(ty(own)), p('{'), ...join(args), p('}')];
        if (kind === 'queue' && args.length) return [kw('new '), typ('ArrayDeque<>'), ...paren([typ('List'), p('.'), fnc('of'), ...paren(join(args))])];
        if (kind === 'list' && args.length) return [typ('List'), p('.'), fnc('of'), ...paren(join(args))];
        return nw({ list: 'ArrayList<>', map: 'HashMap<>', set: 'HashSet<>', stack: 'ArrayDeque<>', queue: 'ArrayDeque<>' }[kind]);
      case 'cs':
        if (kind === 'list' && own?.k === 'arr') return [kw('new'), p('[] { '), ...join(args), p(' }')];
        if (kind === 'list' && args.length) return [kw('new '), typ(own ? ty(own) : 'List<int>'), p(' { '), ...join(args), p(' }')];
        if (kind === 'queue' && args.length) return nw(own ? ty(own) : 'Queue<int>', [kw('new'), p('[] { '), ...join(args), p(' }')]);
        return nw(own ? ty(own) : 'List<int>');
      case 'php':
        return [p('['), ...join(args), p(']')];
      case 'rust':
        return kind === 'list' || kind === 'stack' ? (args.length ? [fnc('vec!'), p('['), ...join(args), p(']')] : [typ('Vec'), p('::'), fnc('new'), p('()')]) : [typ({ map: 'HashMap', set: 'HashSet', queue: 'VecDeque' }[kind]), p('::'), fnc('new'), p('()')];
    }
  };

  /* ----------------------------------------------------------- statements */

  const headOpen: Tok[] = lang === 'plain' ? [] : lang === 'py' ? [p(':')] : [p(' {')];
  const curly = (x: Tok[]) => (lang === 'plain' || lang === 'py' || lang === 'go' || lang === 'rust' ? x : paren(x));
  const close = () => lang !== 'plain' && lang !== 'py' && out([p('}')]);
  const inner = (body: Stmt[]) => {
    ind++;
    body.forEach(stmt);
    ind--;
  };

  const goHas = (c: Expr): Tok[] => {
    // Go looks a key up and asks for a second answer: was it there?
    if (lang !== 'go' || c.e !== 'in' || c.b.ty?.k !== 'map') return curly(ex(c));
    return [va('_'), p(', '), va('ok'), op(' := '), ...ex(c.b), p('['), ...ex(c.a), p(']; '), ...(c.not ? [op('!', c.id)] : []), va('ok', c.not ? undefined : c.id)];
  };

  const setTo = (to: Expr, v: Tok[], sign: Tok, id: number, val: Expr) => {
    if (to.e === 'idx' && to.a.ty?.k === 'map') {
      const a = ex(to.a, 12);
      const k = ex(to.i);
      const plain = sign.s === ' = ';
      if (lang === 'ts' || lang === 'java' || lang === 'rust') {
        const old: Tok[] = plain ? [] : [...ex(to, 9), op(` ${sign.s.trim()[0]} `, sign.id)];
        const full = plain ? v : [...old, ...ex(val, 10)];
        return out([...a, p('.'), fnc({ ts: 'set', java: 'put', rust: 'insert' }[lang]), ...paren(join([owned(to.i, k), full])), ...semi], id);
      }
    }
    if (lang === 'java' && to.e === 'idx' && to.a.ty?.k === 'list') return out([...ex(to.a, 12), p('.'), fnc('set'), ...paren(join([ex(to.i), v])), ...semi], id);
    out([...ex(to), sign, ...v, ...semi], id);
  };

  const declare = (n: string, id: number, x: Ty | undefined, v: Tok[], e: Expr, stmtId: number) => {
    const twice = info.changed.has(n);
    const name = va(vname(n), id);
    const grows = !!x && ('of' in x || x.k === 'str' || x.k === 'obj');
    switch (lang) {
      case 'plain':
        out([name, op(' = '), ...v], stmtId);
        break;
      case 'ts': {
        const bare = ((e.e === 'new' && e.of !== 'map' && e.of !== 'set' && !e.args.length) || e.e === 'nil') && x;
        out([kw(twice ? 'let ' : 'const '), name, ...(bare || (e.e === 'new' && e.of === 'node') ? [p(': '), typ(ty(x!))] : []), op(' = '), ...v, p(';')], stmtId);
        break;
      }
      case 'py': {
        const bare = e.e === 'new' && !e.args.length && x && e.of !== 'queue';
        out([name, ...(bare ? [p(': '), typ(ty(x))] : []), op(' = '), ...v], stmtId);
        break;
      }
      case 'go':
        out(e.e === 'nil' && x ? [kw('var '), name, p(' '), typ(ty(x))] : [name, op(' := '), ...(e.e === 'char' ? [typ('byte'), ...paren(v)] : v)], stmtId);
        break;
      case 'java':
      case 'cs':
        out([typ(ty(x ?? { k: 'int' })), p(' '), name, op(' = '), ...v, p(';')], stmtId);
        break;
      case 'php':
        out([name, op(' = '), ...v, p(';')], stmtId);
        break;
      case 'rust': {
        let changes = twice;
        if (grows) eachStmt(cur.body, (s) => (changes ||= touches(s, n)));
        const bare = e.e === 'new' && !e.args.length && x;
        const text = e.e === 'str' ? [typ('String'), p('::'), fnc(e.v ? 'from' : 'new'), ...paren(e.v ? ex(e) : [])] : v;
        const kind = e.e === 'int' || e.e === 'dbl' || bare ? [p(': '), typ(ty(x!))] : [];
        const queue: Tok[] = e.e === 'new' && e.of === 'queue' && e.args.length ? [typ('VecDeque'), p('::'), fnc('from'), p('(['), ...join(e.args.map((y) => ex(y))), p('])')] : [];
        out([kw(changes ? 'let mut ' : 'let '), name, ...kind, op(' = '), ...(queue.length ? queue : text), p(';')], stmtId);
        break;
      }
    }
  };
  const touches2 = (n: string): boolean => {
    let yes = false;
    eachStmt(cur.body, (s) => (yes ||= touches(s, n)));
    return yes;
  };
  /** Does a statement change what is inside a name? Rust wants to know beforehand. */
  const touches = (s: Stmt, n: string): boolean => {
    const root = (e: Expr): string | null => (e.e === 'var' ? e.n : e.e === 'idx' || e.e === 'field' ? root(e.a) : null);
    if (s.s === 'assign' && s.to.e !== 'var' && root(s.to) === n) return true;
    if (s.s === 'swap' && (root(s.a) === n || root(s.b) === n)) return true;
    if (s.s === 'do' && s.m !== 'call' && root(s.a) === n) return true;
    let yes = false;
    for (const top of exprsOf(s))
      eachExpr(top, (e) => {
        if (e.e === 'meth' && e.m === 'pop' && root(e.a) === n) yes = true;
        if (e.e === 'ask' && e.a.ty?.k === 'obj' && root(e.a) === n) {
          const w = wayOf(prog, e.a.ty.n, e.f);
          if (w && info.touched.get(key(w))?.has('this')) yes = true;
        }
        if (e.e === 'ask' && e.a.ty?.k === 'obj') {
          const w = wayOf(prog, e.a.ty.n, e.f);
          e.args.forEach((x, i) => (yes ||= root(x) === n && !!w && !!info.touched.get(key(w))?.has(w.params[i]?.n ?? '')));
        }
        if (e.e === 'call') e.args.forEach((x, i) => (yes ||= root(x) === n && !!info.touched.get(e.f)?.has(sigs.get(e.f)?.params[i]?.n ?? '')));
      });
    return yes;
  };

  /** Go has no pop. Before a line that takes something off, it is taken off, in lines of their own. */
  let taken = 0;
  const takeFirst = (e: Expr): Expr => {
    if (e.e === 'meth' && e.m === 'pop') {
      const base = e.a.ty?.k === 'queue' ? 'next' : 'last';
      const n = `${base}${++taken > 1 ? taken : ''}`;
      const to: Expr = { id: e.id, e: 'var', n, ty: e.ty };
      stmt({ id: 0, s: 'assign', op: '=', to, v: e, decl: true });
      return to;
    }
    const x = { ...e } as Record<string, unknown>;
    for (const [k, v] of Object.entries(x)) {
      if (Array.isArray(v)) x[k] = v.map((y: Expr) => takeFirst(y));
      else if (v && typeof v === 'object' && 'e' in v) x[k] = takeFirst(v as Expr);
    }
    return x as unknown as Expr;
  };
  const stmt = (s0: Stmt): void => {
    const s = lang === 'go' && s0.s === 'print' ? { ...s0, parts: s0.parts.map((x) => (typeof x === 'string' ? x : { ...x, x: takeFirst(x.x) })) } : s0;
    switch (s.s) {
      case 'assign': {
        // C# takes the last thing off a list in two steps.
        if (lang === 'cs' && s.v.e === 'meth' && s.v.m === 'pop' && s.v.a.ty?.k === 'list') {
          const a = ex(s.v.a, 12);
          out([...(s.decl ? [typ(ty(s.hint ?? s.v.ty ?? { k: 'int' })), p(' ')] : []), ...ex(s.to), op(' = '), ...a, p('[^'), num('1'), p('];')], s.id);
          out([...a, p('.'), fnc('RemoveAt'), p('('), ...a, p('.'), va('Count'), op(' - '), num('1'), p(');')], s.id);
          return;
        }
        // Go takes an item off in two steps.
        if (lang === 'go' && s.v.e === 'meth' && s.v.m === 'pop') {
          const a = ex(s.v.a);
          const q = s.v.a.ty?.k === 'queue';
          const last: Tok[] = q ? [num('0')] : [fnc('len'), ...paren(a), op('-'), num('1')];
          out([...ex(s.to), op(s.decl ? ' := ' : ' = '), ...a, p('['), ...last, p(']')], s.id);
          out([...a, op(' = '), ...a, p('['), ...(q ? [num('1'), op(':')] : [op(':'), ...last]), p(']')], s.id);
          return;
        }
        let v = (s.hint ?? s.to.ty)?.k === 'dbl' && isInt(s.v) ? wide(s.v, 0) : ex(s.v);
        // Where a list is made on the spot, the short form with curly brackets is enough.
        if (s.decl && s.hint?.k === 'arr' && s.v.e === 'new' && s.v.of === 'list') {
          const of = s.hint.of;
          const cell = (x: Expr): Tok[] => {
            if (of.k !== 'arr' || x.e !== 'new') return ex(x);
            const inside = join(x.args.map((y) => ex(y)));
            if (lang === 'cs') return x.args.length ? [kw('new'), p('[] { '), ...inside, p(' }')] : [kw('new '), typ(ty(of.of)), p('['), num('0'), p(']')];
            if (lang === 'rust') return [fnc('vec!'), p('['), ...inside, p(']')];
            return lang === 'java' || lang === 'go' ? [p('{'), ...inside, p('}')] : [p('['), ...inside, p(']')];
          };
          const items = join(s.v.args.map(cell));
          if (lang === 'java') v = [p('{'), ...items, p('}')];
          if (lang === 'go') v = [typ(ty(s.hint)), p('{'), ...items, p('}')];
          if (lang === 'cs') v = [p('{ '), ...items, p(' }')];
          // A table in Rust is a list of lists. The rows may have different lengths, and it can be handed over.
          if (lang === 'rust') v = of.k === 'arr' ? [fnc('vec!'), p('['), ...items, p(']')] : [p('['), ...items, p(']')];
          if (lang === 'rust' && of.k === 'str' && s.v.args.every((x) => x.e === 'str') && s.to.e === 'var') {
            // Whoever gets the list handed over wants texts that belong to somebody.
            const n = s.to.n;
            let given = false;
            eachStmt(cur.body, (y) => exprsOf(y).forEach((top) => eachExpr(top, (e) => (given ||= e.e === 'call' && e.args.some((a) => a.e === 'var' && a.n === n)))));
            if (given) v = [...v, p('.'), fnc('map'), p('('), typ('String'), p('::'), fnc('from'), p(')')];
            else quoted.add(n);
          }
        }
        if (lang === 'go' && s.v.e === 'fn' && s.v.f === 'num') return void out([...ex(s.to), p(', '), va('_'), op(s.decl ? ' := ' : ' = '), ...v], s.id);
        if (lang === 'rust' && (s.v.e === 'field' || (s.v.e === 'idx' && !(s.v.a.e === 'var' && (quoted.has(s.v.a.n) || chars.has(s.v.a.n))))) && s.v.ty?.k === 'str') v = owned(s.v, v);
        else if (lang === 'rust' && s.to.e === 'field' && s.op === '=') v = boxed(s.v, s.to.ty, owned(s.v, v));
        else if (lang === 'rust' && s.v.e === 'var' && s.v.ty?.k === 'str') v = [...v, p('.'), fnc('to_string'), p('()')];
        // Go and TypeScript have to be told when a list may hold different things.
        const mixed = s.hint && 'of' in s.hint && isFace(s.hint.of) && s.v.e === 'new';
        if (mixed && lang === 'rust') {
          const of = (s.hint as { of: Ty }).of;
          const items = (s.v as Expr & { e: 'new' }).args.map((x) => boxed(x, of, ex(x)));
          return void out([kw(info.changed.has((s.to as { n: string }).n) || touches2((s.to as { n: string }).n) ? 'let mut ' : 'let '), ...ex(s.to), p(': '), typ(`Vec<${ty(of)}>`), op(' = '), ...(items.length ? [fnc('vec!'), p('['), ...join(items), p(']')] : [typ('Vec'), p('::'), fnc('new'), p('()')]), p(';')], s.id);
        }
        if (mixed && lang === 'ts' && (s.v as Expr & { e: 'new' }).args.length) return void out([kw('const '), ...ex(s.to), p(': '), typ(ty(s.hint!)), op(' = '), ...v, p(';')], s.id);
        if (s.decl && s.hint?.k === 'obj' && isFace(s.hint)) {
          const n = ex(s.to);
          if (lang === 'ts') return void out([kw(info.changed.has((s.to as { n: string }).n) ? 'let ' : 'const '), ...n, p(': '), typ(ty(s.hint)), op(' = '), ...v, p(';')], s.id);
          if (lang === 'go') return void out([kw('var '), ...n, p(' '), typ(ty(s.hint)), op(' = '), ...v], s.id);
          if (lang === 'py') return void out([...n, p(': '), typ(ty(s.hint)), op(' = '), ...v], s.id);
          if (lang === 'rust') return void out([kw(info.changed.has((s.to as { n: string }).n) ? 'let mut ' : 'let '), ...n, p(': '), typ(ty(s.hint)), op(' = '), ...boxed(s.v, s.hint, v), p(';')], s.id);
        }
        if (s.to.e === 'var' && s.decl) {
          declare(s.to.n, s.to.id, s.hint ?? s.v.ty, v, s.v, s.id);
          fillUp(s.to, s.v, s.id);
          return;
        }
        const text = s.to.ty?.k === 'str';
        if (lang === 'rust' && text && s.op === '+=') return void out([...ex(s.to), p('.'), fnc(s.v.ty?.k === 'char' ? 'push' : 'push_str'), p(s.v.ty?.k === 'char' ? '(' : '(&'), ...v, p(')'), p(';')], s.id);
        if (lang === 'go' && text && s.v.ty?.k === 'char') v = [typ('string'), ...paren(v)];
        const sign = lang === 'php' && text && s.op === '+=' ? '.=' : s.op;
        setTo(s.to, v, op(` ${sign} `, s.op === '=' ? undefined : s.id * -1), s.id, s.v);
        return;
      }
      case 'swap': {
        const [a, b] = [ex(s.a), ex(s.b)];
        if (lang === 'plain') return void out([kw('swap '), ...a, p(', '), ...b], s.id);
        if (lang === 'py' || lang === 'go') return void out([...a, p(', '), ...b, op(' = '), ...b, p(', '), ...a], s.id);
        if (lang === 'ts' || lang === 'php') return void out([p('['), ...a, p(', '), ...b, p(']'), op(' = '), p('['), ...b, p(', '), ...a, p('];')], s.id);
        if (lang === 'cs') return void out([p('('), ...a, p(', '), ...b, p(')'), op(' = '), p('('), ...b, p(', '), ...a, p(');')], s.id);
        if (lang === 'rust' && s.a.e === 'idx' && s.b.e === 'idx') return void out([...ex(s.a.a), p('.'), fnc('swap'), ...paren(join([ix(s.a.i), ix(s.b.i)])), p(';')], s.id);
        if (lang === 'java' && s.a.e === 'idx' && s.b.e === 'idx' && s.a.a.ty?.k === 'list') return void out([typ('Collections'), p('.'), fnc('swap'), ...paren(join([ex(s.a.a), ex(s.a.i), ex(s.b.i)])), p(';')], s.id);
        // Two swaps next to each other need two names.
        let level = ind;
        let n = 1;
        for (let i = lines.length - 1; i >= 0 && level > 0; i--) {
          level = Math.min(level, lines[i]!.ind);
          if (lines[i]!.ind === level && lines[i]!.toks[1]?.s === ' ' && /^temp\d*$/.test(lines[i]!.toks[2]?.s ?? '')) n++;
        }
        const temp = va(n > 1 ? `temp${n}` : 'temp');
        out([typ(ty(s.a.ty ?? ({ k: 'int' } as Ty))), p(' '), temp, op(' = '), ...a, p(';')], s.id);
        out([...a, op(' = '), ...b, p(';')], s.id);
        out([...b, op(' = '), temp, p(';')], s.id);
        return;
      }
      case 'do': {
        const a = ex(s.a);
        if (s.m === 'call') return void out([...a, ...semi], s.id);
        const k = s.a.ty?.k;
        if (s.m === 'pop') {
          const q = k === 'queue';
          if (lang === 'go') return void out([...a, op(' = '), ...a, ...(q ? [p('['), num('1'), op(':'), p(']')] : [p('['), op(':'), fnc('len'), ...paren(a), op('-'), num('1'), p(']')])], s.id);
          if (lang === 'cs' && k === 'list') return void out([...a, p('.'), fnc('RemoveAt'), p('('), ...a, p('.'), va('Count'), op(' - '), num('1'), p(');')], s.id);
          const call = method({ id: s.id, e: 'meth', m: 'pop', a: s.a, args: [] });
          // Nobody looks at what comes out, so nothing has to be unwrapped.
          const plain = lang === 'ts' ? call.slice(0, -1) : lang === 'rust' ? call.slice(0, -3) : call;
          return void out([...plain, ...semi], s.id);
        }
        let v = ex(s.args[0]!);
        const dot = (n: string, amp = false) => out([...a, p('.'), fnc(n), p(amp ? '(&' : '('), ...v, p(')'), ...semi], s.id);
        if (lang === 'rust' && s.args[0]!.ty?.k === 'str') v = owned(s.args[0]!, v);
        if (lang === 'rust' && s.a.ty && 'of' in s.a.ty) v = boxed(s.args[0]!, s.a.ty.of, v);
        if (s.m === 'push') {
          if (lang === 'go') return void out([...a, op(' = '), fnc('append'), ...paren(join([a, v]))], s.id);
          if (lang === 'php') return void out([...a, p('[]'), op(' = '), ...v, p(';')], s.id);
          const names: Record<string, string> = { plain: 'push', ts: 'push', py: 'append', java: k === 'stack' ? 'push' : 'add', cs: k === 'stack' ? 'Push' : k === 'queue' ? 'Enqueue' : 'Add', rust: k === 'queue' ? 'push_back' : 'push' };
          return void dot(names[lang]!);
        }
        if (s.m === 'add') {
          if (lang === 'go' || lang === 'php') return void out([...a, p('['), ...v, p(']'), op(' = '), kw('true'), ...semi], s.id);
          return void dot({ ts: 'add', py: 'add', java: 'add', cs: 'Add', rust: 'insert', plain: 'add' }[lang]);
        }
        if (lang === 'go') return void out([fnc('delete'), ...paren(join([a, v]))], s.id);
        if (lang === 'php') return void out([fnc('unset'), p('('), ...a, p('['), ...v, p(']);')], s.id);
        if (lang === 'py' && k === 'map') return void out([kw('del '), ...a, p('['), ...v, p(']')], s.id);
        dot({ ts: 'delete', py: 'discard', java: 'remove', cs: 'Remove', rust: 'remove', plain: 'remove' }[lang], lang === 'rust');
        return;
      }
      case 'if': {
        out([kw('if '), ...goHas(s.c), ...headOpen], s.id);
        inner(s.then);
        let rest: Stmt & { s: 'if' } = s;
        while (rest.els.length) {
          const shut: Tok[] = lang === 'plain' || lang === 'py' ? [] : [p('} ')];
          if (rest.elif && rest.els[0]!.s === 'if') {
            const next = rest.els[0] as Stmt & { s: 'if' };
            out([...shut, kw(lang === 'py' ? 'elif ' : lang === 'php' ? 'elseif ' : 'else if '), ...goHas(next.c), ...headOpen], next.id);
            inner(next.then);
            rest = next;
          } else {
            out([...shut, kw('else'), ...headOpen], rest.elsId);
            inner(rest.els);
            break;
          }
        }
        close();
        return;
      }
      case 'while':
        out([kw(lang === 'go' ? 'for ' : 'while '), ...curly(ex(s.c)), ...headOpen], s.id);
        inner(s.body);
        close();
        return;
      case 'range':
        range(s);
        inner(s.body);
        close();
        return;
      case 'each':
        each(s);
        inner(s.body);
        close();
        return;
      case 'return': {
        if (!s.v) return void out([kw('return'), ...semi], s.id);
        let v = cur.ret.k === 'dbl' && isInt(s.v) ? wide(s.v, 0) : ex(s.v);
        if (lang === 'go' && s.v.e === 'meth' && s.v.m === 'pop') v = [...ex(s.v.a), p('['), ...(s.v.a.ty?.k === 'queue' ? [num('0')] : [fnc('len'), ...paren(ex(s.v.a)), op('-'), num('1')]), p(']')];
        if (lang === 'java' && cur.ret.k === 'arr' && s.v.e === 'new' && s.v.of === 'list') v = [kw('new '), typ(ty(cur.ret)), p('{'), ...join(s.v.args.map((x) => ex(x))), p('}')];
        if (lang === 'cs' && cur.ret.k === 'arr' && s.v.e === 'new' && s.v.of === 'list') v = [kw('new '), typ(ty(cur.ret)), p(' { '), ...join(s.v.args.map((x) => ex(x))), p(' }')];
        if (lang === 'rust' && cur.ret.k === 'str' && s.v.e === 'field') v = owned(s.v, v);
        if (lang === 'rust' && 'of' in cur.ret && s.v.e === 'var' && refs.has(s.v.n) && cur.params.some((x) => x.n === (s.v as { n: string }).n)) v = [...v, p('.'), fnc('to_vec'), p('()')];
        if (lang === 'rust') v = boxed(s.v, cur.ret, v);
        if (lang === 'rust' && cur.ret.k === 'str' && (s.v.e === 'str' || (s.v.e === 'var' && cur.params.some((x) => x.n === (s.v as { n: string }).n)))) v = [...v, p('.'), fnc('to_string'), p('()')];
        out([kw('return '), ...v, ...semi], s.id);
        return;
      }
      case 'super': {
        const up = lineOf(prog, cur.of!).slice(1).find((c) => c.make)?.make;
        const args = join(s.args.map((x, i) => (up ? handed(x, up, i) : ex(x))));
        if (lang === 'java' || lang === 'ts' || lang === 'plain') out([kw('super'), ...paren(args), ...semi], s.id);
        if (lang === 'php') out([kw('parent'), p('::'), fnc('__construct'), ...paren(args), p(';')], s.id);
        if (lang === 'py') out([fnc('super'), p('().'), fnc('__init__'), ...paren(args)], s.id);
        return;
      }
      case 'throw': {
        const v = ex(s.v);
        if (lang === 'go' || lang === 'rust') throw new CodeError('This language has no exceptions', 0);
        if (lang === 'py') return void out([kw('raise '), typ('ValueError'), ...paren(v)], s.id);
        const kind = { java: 'IllegalArgumentException', cs: 'ArgumentException', php: 'InvalidArgumentException' }[lang as string] ?? 'Error';
        return void out([kw('throw new '), typ(kind), ...paren(v), ...semi], s.id);
      }
      case 'try': {
        if (lang === 'go' || lang === 'rust') throw new CodeError('This language has no exceptions', 0);
        const used = (() => {
          let yes = false;
          eachStmt(s.els, (y) => exprsOf(y).forEach((top) => eachExpr(top, (e) => (yes ||= e.e === 'var' && e.n === s.v))));
          return yes;
        })();
        out([kw('try'), ...headOpen], s.id);
        inner(s.body);
        const v = va(vname(s.v));
        const heads: Partial<Record<LangId, Tok[]>> = {
          java: [p('} '), kw('catch '), p('('), typ('RuntimeException'), p(' '), v, p(') {')],
          cs: [p('} '), kw('catch '), p('('), typ('Exception'), ...(used ? [p(' '), v] : []), p(') {')],
          ts: used ? [p('} '), kw('catch '), p('('), v, p(') {')] : [p('} '), kw('catch'), p(' {')],
          php: [p('} '), kw('catch '), p('('), typ('Throwable'), ...(used ? [p(' '), v] : []), p(') {')],
          py: [kw('except '), typ('Exception'), ...(used ? [kw(' as '), v] : []), p(':')],
          plain: [kw('catch '), v],
        };
        out(heads[lang]!, s.elsId);
        inner(s.els);
        close();
        return;
      }
      case 'break':
      case 'continue':
        out([kw(s.s, s.id * -1), ...semi], s.id);
        return;
      case 'com':
        out([com(lang === 'py' ? `# ${s.t}` : `// ${s.t}`)], s.id);
        return;
      case 'print':
        say(s);
        return;
    }
  };
  /** Every language has its own idea of how to put a value into the middle of a text. */
  const say = (s: Stmt & { s: 'print' }): void => {
    type Value = { x: Expr; dp?: number };
    const parts = s.parts.filter((x) => x !== '');
    const values = parts.filter((x): x is Value => typeof x !== 'string');
    const only = parts.length === 1 && values.length === 1 ? values[0]! : null;
    const points = values.some((x) => x.dp !== undefined);
    const end = s.nl;
    const q = (x: string) => str(`"${esc(x)}"`);
    const line = (...toks: Tok[]): void => void out([...toks, ...semi], s.id);
    const call = (path: string[], args: Tok[][]) => line(...path.flatMap((x, i) => (i ? [p('.'), fnc(x)] : path.length > 1 ? [typ(x)] : [fnc(x)])), ...paren(join(args)));
    /** Text and values as one string with holes. The first and last piece carry the quotes. */
    const holes = (open: string, shut: string, hole: (v: Value) => Tok[], clean: (x: string) => string = esc): Tok[] => {
      const all: Tok[] = [];
      let text = open;
      for (const x of parts) {
        if (typeof x === 'string') text += clean(x);
        else (all.push(str(text)), all.push(...hole(x)), (text = ''));
      }
      return [...all, str(text + shut)];
    };
    /** Format strings: %d and friends. */
    const verbs = (kinds: Record<string, string>) =>
      parts.map((x) => (typeof x === 'string' ? esc(x).replace(/%/g, '%%') : x.dp !== undefined ? `%.${x.dp}f` : (kinds[x.x.ty?.k ?? 'any'] ?? kinds.any!))).join('');
    const yesNo = (x: Expr): Tok[] => [fnc('var_export'), ...paren(join([ex(x), [kw('true')]]))];
    const letter = (x: Expr, min = 0): Tok[] => (lang === 'go' && x.ty?.k === 'char' ? [typ('string'), ...paren(ex(x))] : ex(x, min));

    switch (lang) {
      case 'plain':
        return line(kw('print '), ...(only ? ex(only.x) : holes('"', '"', (v) => [p('{'), ...ex(v.x), p('}')])));
      case 'java': {
        const target = ['System', 'out'];
        if (points) return call([...target, 'printf'], [[str(`"${verbs({ int: '%d', char: '%c', bool: '%b', any: '%s' })}${end ? '%n' : ''}"`)], ...values.map((v) => ex(v.x))]);
        const pieces = parts.map((x) => (typeof x === 'string' ? [q(x)] : ex(x.x, parts.length > 1 ? 10 : 0)));
        // Two numbers next to each other would be added up. An empty text in front prevents that.
        if (typeof parts[0] !== 'string' && parts.length > 1 && typeof parts[1] !== 'string') pieces.unshift([q('')]);
        return call([...target, end ? 'println' : 'print'], pieces.length ? [join(pieces, [op(' + ')])] : []);
      }
      case 'cs': {
        const name = ['Console', end ? 'WriteLine' : 'Write'];
        if (!parts.length) return call(name, []);
        if (only && !points) return call(name, [ex(only.x)]);
        if (!values.length) return call(name, [[q(parts.join(''))]]);
        return call(name, [holes('$"', '"', (v) => [p('{'), ...ex(v.x), ...(v.dp === undefined ? [] : [str(`:F${v.dp}`)]), p('}')])]);
      }
      case 'ts': {
        const fixed = (v: Value): Tok[] => (v.dp === undefined ? ex(v.x) : [...ex(v.x, 12), p('.'), fnc('toFixed'), p('('), num(String(v.dp)), p(')')]);
        const tpl = () => holes('`', '`', (v) => [p('${'), ...fixed(v), p('}')], (x) => x.replace(/[`\\]/g, '\\$&'));
        if (!end) return line(va('process'), p('.'), va('stdout'), p('.'), fnc('write'), ...paren(!values.length ? [q(parts.join(''))] : only?.x.ty?.k === 'str' || only?.x.ty?.k === 'char' ? ex(only.x) : tpl()));
        if (!parts.length) return call(['console', 'log'], []);
        if (only) return call(['console', 'log'], [fixed(only)]);
        return call(['console', 'log'], [!values.length ? [q(parts.join(''))] : tpl()]);
      }
      case 'py': {
        const last: Tok[][] = end ? [] : [[va('end'), op('='), str('""')]];
        if (!parts.length) return call(['print'], []);
        if (only && !points) return call(['print'], [ex(only.x), ...last]);
        if (!values.length) return call(['print'], [[q(parts.join(''))], ...last]);
        return call(['print'], [holes('f"', '"', (v) => [p('{'), ...ex(v.x), ...(v.dp === undefined ? [] : [str(`:.${v.dp}f`)]), p('}')]), ...last]);
      }
      case 'go': {
        if (!parts.length) return call(['fmt', 'Println'], []);
        if (only && !points) return call(['fmt', end ? 'Println' : 'Print'], [letter(only.x)]);
        if (!values.length) return call(['fmt', end ? 'Println' : 'Print'], [[q(parts.join(''))]]);
        // Println puts one blank between its values. If that is exactly what is wanted, it is the shorter way.
        const spaced = parts.every((x, i) => {
          if (typeof x !== 'string') return i === 0 || typeof parts[i - 1] === 'string';
          if (x === ' ') return i > 0 && i < parts.length - 1;
          return (i === 0 || /^ [^ ]/.test(x)) && (i === parts.length - 1 || /[^ ] $/.test(x));
        });
        if (end && !points && spaced) return call(['fmt', 'Println'], parts.filter((x) => x !== ' ').map((x) => (typeof x === 'string' ? [q(x.trim())] : letter(x.x))));
        return call(['fmt', 'Printf'], [[str(`"${verbs({ int: '%d', str: '%s', char: '%c', bool: '%t', any: '%v' })}${end ? '\\n' : ''}"`)], ...values.map((v) => ex(v.x))]);
      }
      case 'php': {
        const br = end ? '\\n' : '';
        if (points) return line(fnc('printf'), ...paren(join([[str(`"${verbs({ int: '%d', any: '%s' })}${br}"`)], ...values.map((v) => (v.x.ty?.k === 'bool' ? yesNo(v.x) : ex(v.x)))])));
        if (!values.length) return line(kw('echo '), str(`"${esc(parts.join(''))}${br}"`));
        const simple = values.every((v) => v.x.e === 'var' && v.x.ty?.k !== 'bool' && v.x.ty?.k !== 'err') && parts.every((x, i) => typeof x !== 'string' || i === 0 || !/^[\w[]|^->/.test(x));
        if (simple && !only) return line(kw('echo '), ...holes('"', `${br}"`, (v) => ex(v.x)));
        const pieces = parts.map((x) => (typeof x === 'string' ? [q(x)] : x.x.ty?.k === 'bool' ? yesNo(x.x) : ex(x.x, 10)));
        if (br) {
          const tail = parts.at(-1);
          if (typeof tail === 'string') pieces[pieces.length - 1] = [str(`"${esc(tail)}${br}"`)];
          else pieces.push([str(`"${br}"`)]);
        }
        return line(kw('echo '), ...join(pieces, [op(' . ')]));
      }
      case 'rust': {
        const later: Tok[][] = [];
        const text = holes('"', '"', (v) => {
          const dp = v.dp === undefined ? [] : [str(`:.${v.dp}`)];
          if (v.x.e === 'var') return [p('{'), va(vname(v.x.n), v.x.id), ...dp, p('}')];
          later.push(ex(v.x));
          return [p('{'), ...dp, p('}')];
        });
        return call([end ? 'println!' : 'print!'], parts.length ? [text, ...later] : []);
      }
    }
  };
  /** Go and Java make an empty list first, and fill it in a second line. */
  const fillUp = (to: Expr, v: Expr, id: number) => {
    if (v.e !== 'new' || (v.of !== 'arr' && v.of !== 'grid')) return;
    const fill = v.of === 'arr' ? v.args[1]! : v.args[2]!;
    const zero = (fill.e === 'int' && fill.v === 0) || (fill.e === 'bool' && !fill.v);
    const n = ex(to);
    if (lang === 'go' && v.of === 'grid') {
      out([kw('for '), va('r'), op(' := '), kw('range '), ...n, p(' {')], id);
      ind++;
      out([...n, p('['), va('r'), p(']'), op(' = '), fnc('make'), ...paren(join([[typ(`[]${ty(fill.ty ?? { k: 'int' })}`)], ex(v.args[1]!)]))], id);
      ind--;
      out([p('}')]);
    } else if (zero) return;
    else if (lang === 'go') {
      out([kw('for '), va('k'), op(' := '), kw('range '), ...n, p(' {')], id);
      ind++;
      out([...n, p('['), va('k'), p(']'), op(' = '), ...ex(fill)], id);
      ind--;
      out([p('}')]);
    } else if (lang === 'java') out([typ('Arrays'), p('.'), fnc('fill'), ...paren(join([n, ex(fill)])), p(';')], id);
  };

  const range = (s: Stmt & { s: 'range' }) => {
    const v = va(vname(s.v));
    const from = ex(s.from);
    const to = ex(s.to);
    const cmp = s.down ? '>=' : s.incl ? '<=' : '<';
    const mark = s.down ? undefined : s.opId;
    if (lang === 'plain') return void out([kw('for '), v, kw(' from '), ...from, kw(s.down ? ' down to ' : s.incl ? ' up to and with ' : ' up to ', mark), ...to, ...(s.step ? [kw(' step '), ...ex(s.step)] : [])], s.id);
    if (lang === 'py') {
      // Python's range always stops before its end.
      const one = (e: Expr, sign: '+' | '-'): Tok[] => (e.e === 'int' ? [num(String(e.v + (sign === '+' ? 1 : -1)), mark ?? e.id)] : [...ex(e, 9), op(` ${sign} `, mark), num('1', mark)]);
      const end = s.down ? one(s.to, '-') : s.incl ? one(s.to, '+') : to;
      const by: Tok[][] = s.down ? [[num('-1')]] : s.step ? [ex(s.step)] : [];
      const zero = s.from.e === 'int' && s.from.v === 0 && !by.length;
      return void out([kw('for '), v, kw(' in '), fnc('range', mark), ...paren(join([...(zero ? [] : [from]), end, ...by])), p(':')], s.id);
    }
    if (lang === 'rust') {
      const rg: Tok[] = s.down ? [...ex(s.to, 5), op('..='), ...ex(s.from, 5)] : [...ex(s.from, 5), op(s.incl ? '..=' : '..', mark), ...ex(s.to, 5)];
      const by: Tok[] = s.down ? [p('.'), fnc('rev'), p('()')] : s.step ? [p('.'), fnc('step_by'), ...paren(ix(s.step))] : [];
      return void out([kw('for '), v, kw(' in '), ...(by.length ? [...paren(rg), ...by] : rg), p(' {')], s.id);
    }
    const first: Tok[] = lang === 'ts' ? [kw('let '), v, op(' = ')] : lang === 'go' ? [v, op(' := ')] : lang === 'php' ? [v, op(' = ')] : [typ('int'), p(' '), v, op(' = ')];
    const by: Tok[] = s.step ? [v, op(s.down ? ' -= ' : ' += '), ...ex(s.step)] : [v, op(s.down ? '--' : '++')];
    const all = [...first, ...from, p('; '), v, op(` ${cmp} `, mark), ...to, p('; '), ...by];
    out([kw('for '), ...curly(all), p(' {')], s.id);
  };

  const each = (s: Stmt & { s: 'each' }) => {
    const v = va(vname(s.v));
    const of = ex(s.of);
    const k = s.of.ty?.k;
    const el = s.of.ty && 'key' in s.of.ty ? s.of.ty.key : s.of.ty && 'of' in s.of.ty ? s.of.ty.of : ({ k: 'char' } as Ty);
    const text = k === 'str';
    switch (lang) {
      case 'plain':
        return void out([kw('for each '), v, kw(' in '), ...of], s.id);
      case 'py':
        return void out([kw('for '), v, kw(' in '), ...of, p(':')], s.id);
      case 'ts':
        return void out([kw('for '), p('('), kw('const '), v, kw(' of '), ...of, ...(k === 'map' ? [p('.'), fnc('keys'), p('()')] : []), p(') {')], s.id);
      case 'go':
        return void out([kw('for '), ...(k === 'map' || k === 'set' ? [v] : [va('_'), p(', '), v]), op(' := '), kw('range '), ...(text ? [typ('[]byte'), ...paren(of)] : of), p(' {')], s.id);
      case 'java':
        return void out([kw('for '), p('('), typ(ty(el)), p(' '), v, op(' : '), ...of, ...(text ? [p('.'), fnc('toCharArray'), p('()')] : k === 'map' ? [p('.'), fnc('keySet'), p('()')] : []), p(') {')], s.id);
      case 'cs':
        return void out([kw('foreach '), p('('), kw('var '), v, kw(' in '), ...of, ...(k === 'map' ? [p('.'), va('Keys')] : []), p(') {')], s.id);
      case 'php':
        return void out([kw('foreach '), p('('), ...(text ? [fnc('str_split'), ...paren(of)] : k === 'map' || k === 'set' ? [fnc('array_keys'), ...paren(of)] : of), kw(' as '), v, p(') {')], s.id);
      case 'rust': {
        const plainEl = el.k === 'int' || el.k === 'bool' || el.k === 'char';
        const own = k === 'map' || (s.of.e === 'var' && ((refs.has(s.of.n) && !chars.has(s.of.n)) || (k === 'arr' && quoted.has(s.of.n))));
        if (!plainEl) refs.add(s.v);
        if (text && !(s.of.e === 'var' && chars.has(s.of.n))) return void out([kw('for '), v, kw(' in '), ...of, p('.'), fnc('chars'), p('() {')], s.id);
        return void out([kw('for '), ...(plainEl ? [op('&')] : []), v, kw(' in '), ...(own ? [] : [op('&')]), ...of, ...(k === 'map' ? [p('.'), fnc('keys'), p('()')] : []), p(' {')], s.id);
      }
    }
  };

  /* ------------------------------------------------------------ functions */

  /** Which functions are replaced further down? C# wants to know at both ends. */
  const over = (c: Class, w: Fn): boolean => lineOf(prog, c.name).slice(1).some((b) => b.ways.some((x) => x.name === w.name));
  const under = (c: Class, w: Fn): boolean => (prog.classes ?? []).some((d) => d !== c && lineOf(prog, d.name).slice(1).includes(c) && d.ways.some((x) => x.name === w.name));
  const promised = (c: Class, w: Fn): string | undefined => c.does.find((d) => !!wayOf(prog, d, w.name));

  /** The parameters of a function. */
  const paramsOf = (f: Fn): Tok[][] =>
    f.params.map((x): Tok[] => {
      const name = va(vname(x.n));
      const ch = !!info.touched.get(key(f))?.has(x.n);
      if (lang === 'plain') return [name];
      if (lang === 'ts' || lang === 'py') return [name, p(': '), typ(ty(x.ty))];
      if (lang === 'go') return [name, p(' '), typ(ty(x.ty))];
      if (lang === 'java' || lang === 'cs') return [typ(ty(x.ty)), p(' '), name];
      if (lang === 'php') return [typ(ty(x.ty)), p(ch && 'of' in x.ty ? ' &' : ' '), name];
      const inn = x.ty;
      const kept = (inn.k === 'obj' || 'of' in inn) && keeps(f, x.n);
      const shape = kept ? ty(inn) : inn.k === 'obj' ? `&${ch ? 'mut ' : ''}${faces.has(inn.n) ? `dyn ${inn.n}` : inn.n}` : inn.k === 'str' ? '&str' : inn.k === 'arr' ? `&${ch ? 'mut ' : ''}[${ty(inn.of)}]` : 'of' in inn ? `&${ch ? 'mut ' : ''}${ty(inn)}` : ty(inn);
      return [...(info.changed.has(x.n) && !('of' in inn) ? [kw('mut ')] : []), name, p(': '), typ(shape)];
    });
  const enter = (f: Fn) => {
    cur = f;
    chars = new Set();
    refs = new Set(f.params.filter((x) => !(lang === 'rust' && (x.ty.k === 'obj' || 'of' in x.ty) && keeps(f, x.n))).map((x) => x.n));
  };
  const start0 = (t: Ty): Tok[] => {
    const zero: Partial<Record<Ty['k'], Tok[]>> = { int: [num('0')], dbl: [num('0.0')], bool: [kw(lang === 'py' ? 'False' : 'false')], str: lang === 'rust' ? [typ('String'), p('::'), fnc('new'), p('()')] : [str('""')] };
    return zero[t.k] ?? ('of' in t ? made({ id: 0, e: 'new', of: t.k === 'arr' ? 'list' : (t.k as 'list'), args: [], ty: t }) : nil(0));
  };

  const interfaceOf = (c: Class) => {
    const sign = (w: Fn): Tok[] => paren(join(paramsOf(w)));
    if (lang === 'java' || lang === 'ts' || lang === 'cs' || lang === 'php') out([kw('interface '), typ(cname(c.name)), p(' {')], c.id);
    if (lang === 'go') out([kw('type '), typ(c.name), kw(' interface'), p(' {')], c.id);
    if (lang === 'rust') out([kw('trait '), typ(c.name), p(' {')], c.id);
    if (lang === 'py') out([kw('class '), typ(c.name), p('('), typ('ABC'), p('):')], c.id);
    if (lang === 'plain') out([kw('interface '), typ(c.name)], c.id);
    ind++;
    c.ways.forEach((w, i) => {
      const n = fnc(wayName(c.name, w.name), w.id);
      const ret = typ(ty(w.ret));
      const none = w.ret.k === 'void';
      if (lang === 'java' || lang === 'cs') out([ret, p(' '), n, ...sign(w), p(';')], w.id);
      if (lang === 'ts') out([n, ...sign(w), p(': '), ret, p(';')], w.id);
      if (lang === 'php') out([kw('public function '), n, ...sign(w), p(': '), ret, p(';')], w.id);
      if (lang === 'go') out([n, ...sign(w), ...(none ? [] : [p(' '), ret])], w.id);
      if (lang === 'rust') out([kw('fn '), n, ...paren(join([[op(info.touched.get(key(w))?.has('this') ? '&mut ' : '&'), kw('self')], ...paramsOf(w)])), ...(none ? [] : [op(' -> '), ret]), p(';')], w.id);
      if (lang === 'plain') out([n, ...sign(w)], w.id);
      if (lang === 'py') {
        if (i) out([]);
        out([op('@'), fnc('abstractmethod')]);
        out([kw('def '), n, ...paren(join([[kw('self')], ...paramsOf(w)])), op(' -> '), ret, p(':')], w.id);
        ind++;
        out([kw('pass')]);
        ind--;
      }
    });
    ind--;
    close();
  };

  /** What a constructor does, sorted: first the class above, then the fields, then everything else. */
  const birth = (c: Class) => {
    const body = c.make?.body ?? [];
    const up = body.find((x): x is Stmt & { s: 'super' } => x.s === 'super');
    const sets = new Map<string, Expr>();
    const rest: Stmt[] = [];
    for (const x of body) {
      if (x === up) continue;
      if (x.s === 'assign' && x.op === '=' && x.to.e === 'field' && x.to.a.e === 'this' && c.fields.some((f) => f.n === (x.to as { f: string }).f) && !rest.length) sets.set(x.to.f, x.v);
      else rest.push(x);
    }
    return { up, sets, rest };
  };

  const classOf = (c: Class) => {
    unfinished = c.name;
    classBody(c);
    unfinished = '';
  };
  const classBody = (c: Class) => {
    if (c.face) return interfaceOf(c);
    const make: Fn = c.make ?? { name: 'new', params: [], ret: { k: 'void' }, body: [], id: c.id, of: c.name };
    const wayHead = (w: Fn): Tok[] => {
      const n = fnc(wayName(c.name, w.name), w.id);
      const list = paren(join(paramsOf(w)));
      const ret = typ(ty(w.ret));
      const none = w.ret.k === 'void';
      const who = w.hidden ? 'private ' : 'public ';
      switch (lang) {
        case 'java':
          return [kw(who), ret, p(' '), n, ...list, p(' {')];
        case 'cs':
          return [kw(`${who}${over(c, w) ? 'override ' : under(c, w) ? 'virtual ' : ''}`), ret, p(' '), n, ...list, p(' {')];
        case 'ts':
          return [...(w.hidden ? [kw('private ')] : []), n, ...list, p(': '), ret, p(' {')];
        case 'php':
          return [kw(`${who}function `), n, ...list, p(': '), ret, p(' {')];
        case 'py':
          return [kw('def '), n, ...paren(join([[kw('self')], ...paramsOf(w)])), op(' -> '), ret, p(':')];
        case 'go':
          return [kw('func '), p('('), va(me(w)), p(' '), typ(`*${c.name}`), p(') '), n, ...list, ...(none ? [] : [p(' '), ret]), p(' {')];
        case 'rust':
          return [kw('fn '), n, ...paren(join([[op(info.touched.get(key(w))?.has('this') ? '&mut ' : '&'), kw('self')], ...paramsOf(w)])), ...(none ? [] : [op(' -> '), ret]), p(' {')];
        default:
          return [n, ...list];
      }
    };
    const ways = (list: Fn[], first: boolean) =>
      list.forEach((w, i) => {
        if (i || !first) out([]);
        enter(w);
        if (lang === 'java' && (over(c, w) || promised(c, w))) out([op('@'), typ('Override')]);
        out(wayHead(w), w.id);
        inner(w.body);
        close();
      });

    if (lang === 'go') {
      const { up, sets, rest } = birth(c);
      out([kw('type '), typ(c.name), kw(' struct'), p(' {')], c.id);
      ind++;
      if (c.base) out([typ(c.base)]);
      const wide0 = Math.max(0, ...c.fields.map((f) => fieldIn(c.name, f.n).length));
      c.fields.forEach((f) => out([va(fieldIn(c.name, f.n)), p(' '.repeat(wide0 - fieldIn(c.name, f.n).length + 1)), typ(ty(f.ty))], f.id));
      ind--;
      out([p('}')]);
      out([]);
      enter(make);
      out([kw('func '), fnc(`New${c.name}`, make.id), ...paren(join(paramsOf(make))), p(' '), typ(`*${c.name}`), p(' {')], make.id);
      ind++;
      const items: Tok[][] = [];
      if (c.base) items.push([va(c.base), p(': '), op('*'), fnc(`New${c.base}`), ...paren(join((up?.args ?? []).map((x, i) => handed(x, lineOf(prog, c.base!).find((k) => k.make)!.make!, i))))]);
      for (const f of c.fields) {
        const v = sets.get(f.n) ?? f.v;
        if (v && !(v.e === 'int' && v.v === 0) && !(v.e === 'new' && !v.args.length && v.of === 'list')) items.push([va(fieldIn(c.name, f.n)), p(': '), ...(f.ty.k === 'dbl' && isInt(v) ? wide(v, 0) : ex(v))]);
      }
      const lit: Tok[] = [op('&'), typ(c.name), p('{'), ...join(items), p('}')];
      if (rest.length) {
        out([va(me(make)), op(' := '), ...lit]);
        rest.forEach(stmt);
        out([kw('return '), va(me(make))]);
      } else out([kw('return '), ...lit]);
      ind--;
      out([p('}')]);
      if (c.ways.length) ways(c.ways, false);
      return;
    }
    if (lang === 'rust') {
      const { up, sets, rest } = birth(c);
      out([kw('struct '), typ(c.name), p(' {')], c.id);
      ind++;
      const part = c.base ? snake(c.base).replace(/^_/, '') : '';
      if (c.base) out([va(part), p(': '), typ(c.base), p(',')]);
      c.fields.forEach((f) => out([va(snake(f.n)), p(': '), typ(ty(f.ty)), p(',')], f.id));
      ind--;
      out([p('}')]);
      out([]);
      const own = c.ways.filter((w) => !promised(c, w));
      out([kw('impl '), typ(c.name), p(' {')]);
      ind++;
      enter(make);
      out([kw('fn '), fnc('new', make.id), ...paren(join(paramsOf(make))), op(' -> '), typ(c.name), p(' {')], make.id);
      ind++;
      rest.forEach(stmt);
      const items: Tok[][] = [];
      if (c.base) items.push([va(part), p(': '), typ(c.base), p('::'), fnc('new'), ...paren(join((up?.args ?? []).map((x, i) => handed(x, lineOf(prog, c.base!).find((k) => k.make)!.make!, i))))]);
      for (const f of c.fields) {
        const v = sets.get(f.n) ?? f.v;
        const n = snake(f.n);
        const val = v ? (v.e === 'new' && !v.args.length ? start0(f.ty) : v.e === 'str' && !v.v ? start0(f.ty) : f.ty.k === 'dbl' && isInt(v) ? wide(v, 0) : boxed(v, f.ty, owned(v, ex(v)))) : start0(f.ty);
        items.push(val.length === 1 && val[0]!.s === n ? [va(n)] : [va(n), p(': '), ...val]);
      }
      out([typ(c.name), p(' { '), ...join(items), p(' }')]);
      ind--;
      out([p('}')]);
      ways(own, false);
      ind--;
      out([p('}')]);
      for (const d of c.does) {
        out([]);
        out([kw('impl '), typ(d), kw(' for '), typ(c.name), p(' {')]);
        ind++;
        ways(c.ways.filter((w) => promised(c, w) === d), true);
        ind--;
        out([p('}')]);
      }
      return;
    }

    const above: Tok[] = (() => {
      const names = (l: string[]) => join(l.map((x) => [typ(cname(x))]));
      if (lang === 'cs') return c.base || c.does.length ? [p(' : '), ...names([...(c.base ? [c.base] : []), ...c.does])] : [];
      if (lang === 'py') return c.base || c.does.length ? paren(names([...(c.base ? [c.base] : []), ...c.does])) : [];
      return [...(c.base ? [kw(' extends '), typ(c.base)] : []), ...(c.does.length ? [kw(' implements '), ...names(c.does)] : [])];
    })();
    out([kw('class '), typ(c.name), ...above, ...headOpen], c.id);
    ind++;
    let empty0 = true;
    if (lang !== 'py')
      for (const f of c.fields) {
        empty0 = false;
        const n = va(lang === 'php' ? `$${f.n}` : fieldIn(c.name, f.n));
        const who = f.hidden ? 'private ' : 'public ';
        // A list has to exist before somebody can put something in.
        const set = c.make?.body.some((x) => x.s === 'assign' && x.to.e === 'field' && x.to.a.e === 'this' && x.to.f === f.n);
        const first: Tok[] = f.v ? [op(' = '), ...ex(f.v)] : 'of' in f.ty && !set ? [op(' = '), ...(lang === 'php' ? [p('[]')] : start0(f.ty))] : [];
        const missing = lang === 'cs' && !f.v && !c.make && f.ty.k === 'str' ? [op(' = '), str('""')] : [];
        if (lang === 'ts') out([...(f.hidden ? [kw('private ')] : []), n, p(': '), typ(ty(f.ty)), ...first, p(';')], f.id);
        else if (lang === 'plain') out([n], f.id);
        else out([kw(who), typ(ty(f.ty)), p(' '), n, ...first, ...missing, p(';')], f.id);
      }
    const needs = c.make || (lang === 'py' && c.fields.length && !c.base);
    if (needs) {
      if (!empty0) out([]);
      enter(make);
      const list = paramsOf(make);
      const up = make.body.find((x): x is Stmt & { s: 'super' } => x.s === 'super');
      if (lang === 'java') out([kw('public '), fnc(c.name, make.id), ...paren(join(list)), p(' {')], make.id);
      if (lang === 'cs') out([kw('public '), fnc(c.name, make.id), ...paren(join(list)), ...(up ? [p(' : '), kw('base'), ...paren(join(up.args.map((x) => ex(x))))] : []), p(' {')], make.id);
      if (lang === 'ts') out([kw('constructor'), ...paren(join(list)), p(' {')], make.id);
      if (lang === 'php') out([kw('public function '), fnc('__construct', make.id), ...paren(join(list)), p(' {')], make.id);
      if (lang === 'py') out([kw('def '), fnc('__init__', make.id), ...paren(join([[kw('self')], ...list])), p(':')], make.id);
      if (lang === 'plain') out([kw('new'), ...paren(join(list))], make.id);
      ind++;
      if (lang === 'py') {
        const set = new Set(make.body.flatMap((x) => (x.s === 'assign' && x.to.e === 'field' && x.to.a.e === 'this' && x.op === '=' ? [x.to.f] : [])));
        if (up) stmt(up);
        for (const f of c.fields) if (!set.has(f.n)) out([kw('self'), p('.'), va(fieldIn(c.name, f.n)), op(' = '), ...(f.v ? ex(f.v) : start0(f.ty))], f.id);
      }
      make.body.forEach((x) => (x === up && (lang === 'py' || lang === 'cs') ? undefined : stmt(x)));
      ind--;
      close();
      empty0 = false;
    }
    if (c.ways.length) ways(c.ways, empty0);
    else if (empty0 && lang === 'py') out([kw('pass')]);
    ind--;
    close();
  };
  const allClasses = () =>
    (prog.classes ?? []).forEach((c, i) => {
      if (i) out([]);
      classOf(c);
    });

  const one = (f: Fn, n: number) => {
    cur = f;
    taken = 0;
    chars = new Set();
    refs = new Set(f.params.map((x) => x.n));
    if (n) out([]);
    const mine = info.touched.get(key(f))!;
    const params = f.params.map((x): Tok[] => {
      const name = va(vname(x.n));
      const ch = mine.has(x.n);
      switch (lang) {
        case 'plain':
          return [name];
        case 'ts':
        case 'py':
          return [name, p(': '), typ(ty(x.ty))];
        case 'go':
          return [name, p(' '), typ(ty(x.ty))];
        case 'java':
        case 'cs':
          return [typ(ty(x.ty)), p(' '), name];
        case 'php':
          return [typ(ty(x.ty)), p(ch && 'of' in x.ty ? ' &' : ' '), name];
        case 'rust': {
          const inn = x.ty;
          const kept = (inn.k === 'obj' || 'of' in inn) && f.of !== undefined && keeps(f, x.n);
          const shape = kept ? ty(inn) : inn.k === 'obj' ? `&${ch ? 'mut ' : ''}${faces.has(inn.n) ? `dyn ${inn.n}` : inn.n}` : inn.k === 'str' ? '&str' : inn.k === 'arr' ? `&${ch ? 'mut ' : ''}[${ty(inn.of)}]` : 'of' in inn ? `&${ch ? 'mut ' : ''}${ty(inn)}` : ty(inn);
          return [...(info.changed.has(x.n) && !('of' in inn) ? [kw('mut ')] : []), name, p(': '), typ(shape)];
        }
      }
    });
    if (arena && needsArena(f.name)) params.push([va('nodes'), p(': '), typ(makesNodes.has(f.name) ? '&mut Vec<Node>' : changesNodes.has(f.name) ? '&mut [Node]' : '&[Node]')]);
    const name = fnc(fname(f.name));
    const list = paren(join(params));
    const ret = ty(f.ret);
    const none = f.ret.k === 'void';
    const tops: Record<LangId, Tok[]> = {
      plain: [kw('function '), name, ...list],
      ts: [kw('function '), name, ...list, p(': '), typ(ret), p(' {')],
      py: [kw('def '), name, ...list, op(' -> '), typ(ret), p(':')],
      go: [kw('func '), name, ...list, ...(none ? [] : [p(' '), typ(ret)]), p(' {')],
      java: [kw('static '), typ(ret), p(' '), name, ...list, p(' {')],
      cs: [kw('static '), typ(ret), p(' '), name, ...list, p(' {')],
      php: [kw('function '), name, ...list, p(': '), typ(ret), p(' {')],
      rust: [kw('fn '), name, ...list, ...(none ? [] : [op(' -> '), typ(ret)]), p(' {')],
    };
    out(tops[lang]);
    if (lang === 'rust') {
      for (const x of f.params) {
        if (x.ty.k !== 'str') continue;
        let byPlace = false;
        eachStmt(f.body, (s) => exprsOf(s).forEach((top) => eachExpr(top, (e) => (byPlace ||= (e.e === 'idx' || e.e === 'len' || (e.e === 'meth' && e.m === 'slice')) && e.a.e === 'var' && e.a.n === x.n))));
        if (!byPlace) continue;
        chars.add(x.n);
        ind++;
        const v = va(vname(x.n));
        out([kw('let '), v, p(': '), typ('Vec<char>'), op(' = '), v, p('.'), fnc('chars'), p('().'), fnc('collect'), p('();')]);
        ind--;
      }
    }
    inner(f.body);
    close();
  };
  const main = prog.fns.find((f) => f.name === 'main' && !f.params.length && f.ret.k === 'void');
  if (!main) {
    prog.fns.forEach(one);
    return lines;
  }
  const others = prog.fns.filter((f) => f !== main);
  const start = () => {
    cur = main;
    taken = 0;
    chars = new Set();
    refs = new Set();
  };
  // These languages want a function called main as soon as there is more than one piece.
  const heads: Partial<Record<LangId, Tok[]>> = {
    java: [kw('public static void '), fnc('main'), p('('), typ('String'), p('[] '), va('args'), p(') {')],
    go: [kw('func '), fnc('main'), p('() {')],
    rust: [kw('fn '), fnc('main'), p('() {')],
  };
  const some = (prog.classes ?? []).length > 0;
  /** What Node(5) and Tree(5) are made from. In the lessons it is shown once, in a whole file always. */
  const molds = (): Line[] => (whole ? usedNodes(prog).flatMap((k, i) => [...(i ? [{ ind: 0, toks: [] }] : []), ...MOLD[lang as Exclude<LangId, 'plain'>][k].split('\n').map((l) => ({ ind: (l.length - l.trimStart().length) / 4, toks: paint(l.trimStart(), lang as Exclude<LangId, 'plain'>) }))]) : []);
  const putMolds = (before: boolean) => {
    const all = molds();
    if (all.length) lines.push(...(before ? [] : [{ ind: 0, toks: [] }]), ...all, ...(before ? [{ ind: 0, toks: [] }] : []));
  };
  /** Rust keeps all nodes in one box, and hands it to whoever needs them. */
  const box0 = () => arena && out([kw('let '), va('nodes'), op(' = '), op('&'), kw('mut '), typ('Vec'), p('::'), fnc('new'), p('();')]);
  if (whole && lang === 'php') (out([kw('<?php')]), out([]));
  const goTop = lines.length;
  if (whole && lang === 'go') (out([kw('package '), va('main')]), out([]), out([kw('import '), str('"fmt"')]), out([]));
  if (whole && lang === 'java') {
    const at = lines.length;
    out([kw('public class '), typ('Main'), p(' {')]);
    ind++;
    others.forEach(one);
    if (others.length) out([]);
    start();
    out(heads.java!);
    inner(main.body);
    close();
    ind--;
    close();
    putMolds(false);
    if (some) (out([]), allClasses());
    if (/\b(List|Map|Set|Deque|Arrays|HashMap|ArrayList|Collections)\b/.test(text(lines))) lines.splice(at, 0, { ind: 0, toks: [kw('import '), va('java.util.*'), p(';')] }, { ind: 0, toks: [] });
    return lines;
  }
  // C# wants the running part first and the classes at the end. Everywhere else they come first.
  const late = lang === 'cs';
  if (!late) putMolds(true);
  if (some && !late) {
    allClasses();
    if (others.length || main.body.length) out([]);
  }
  others.forEach(one);
  if (others.length && main.body.length) out([]);
  start();
  const head = heads[lang];
  if (head && (whole || others.length) && (main.body.length || whole)) {
    out(head);
    ind++;
    box0();
    ind--;
    inner(main.body);
    close();
  } else (box0(), main.body.forEach(stmt));
  if (some && late) {
    if (others.length || main.body.length) out([]);
    allClasses();
  }
  if (late) putMolds(false);
  if (lang === 'go' && whole) {
    const code = text(lines);
    const more = ['strconv', 'strings'].filter((x) => code.includes(`${x}.`));
    if (more.length) lines.splice(goTop + 2, 1, { ind: 0, toks: [kw('import '), p('(')] }, ...['fmt', ...more].map((x) => ({ ind: 1, toks: [str(`"${x}"`)] })), { ind: 0, toks: [p(')')] });
  }
  if (lang === 'rust' && whole) {
    const code = text(lines);
    const more = ['HashMap', 'HashSet', 'VecDeque'].filter((x) => code.includes(x));
    if (more.length) lines.unshift({ ind: 0, toks: [kw('use '), va('std::collections::'), typ(more.length > 1 ? `{${more.join(', ')}}` : more[0]!), p(';')] }, { ind: 0, toks: [] });
  }
  if (lang === 'py' && whole && /\bdeque\(/.test(text(lines))) lines.unshift({ ind: 0, toks: [kw('from '), va('collections'), kw(' import '), va('deque')] }, { ind: 0, toks: [] });
  if (lang === 'py' && whole && /\(ABC\)/.test(text(lines))) lines.unshift({ ind: 0, toks: [kw('from '), va('abc'), kw(' import '), va('ABC'), p(', '), va('abstractmethod')] }, { ind: 0, toks: [] });
  return lines;
}

export const text = (lines: Line[], width = 4): string => lines.map((l) => ' '.repeat(l.ind * width) + l.toks.map((x) => x.s).join('')).join('\n');
