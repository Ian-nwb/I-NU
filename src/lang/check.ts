import type { Expr, Fn, Program, Stmt, Ty } from './ast.ts';
import { allFns, eachExpr, eachStmt, exprsOf, lineOf } from './ast.ts';

const INT: Ty = { k: 'int' };
const DBL: Ty = { k: 'dbl' };
const BOOL: Ty = { k: 'bool' };
const CHAR: Ty = { k: 'char' };
const STR: Ty = { k: 'str' };
const ANY: Ty = { k: 'any' };

export interface Info {
  /** What is in reach at the start of each statement. */
  scope: Map<number, Map<string, Ty>>;
  /** Names that are assigned again after they were made. */
  changed: Set<string>;
  /** Parameters whose contents a function changes. Functions of a class are called Class.name, and may change `this`. */
  touched: Map<string, Set<string>>;
}
export const key = (f: Fn): string => (f.of ? `${f.of}.${f.name}` : f.name);
/** The function of a class that is meant by a name. It may stand further up. */
export function wayOf(p: Program, cls: string, name: string): Fn | undefined {
  for (const c of lineOf(p, cls)) {
    const f = c.ways.find((w) => w.name === name) ?? c.does.map((d) => wayOf(p, d, name)).find(Boolean);
    if (f) return f;
  }
  return undefined;
}
export const fieldOf = (p: Program, cls: string, name: string) => lineOf(p, cls).flatMap((c) => c.fields).find((f) => f.n === name);

/** Works out types and marks first assignments. Never fails: a broken line simply has no type. */
export function check(p: Program): Info {
  const info: Info = { scope: new Map(), changed: new Set(), touched: new Map() };
  const fns = new Map(p.fns.map((f) => [f.name, f]));

  const type = (e: Expr, env: Map<string, Ty>): Ty => {
    const go = (x: Expr) => type(x, env);
    const t = ((): Ty => {
      switch (e.e) {
        case 'int':
        case 'inf':
          return INT;
        case 'dbl':
          return DBL;
        case 'cast':
          go(e.a);
          return e.to === 'dbl' ? DBL : INT;
        case 'str':
          return STR;
        case 'char':
          return CHAR;
        case 'bool':
          return BOOL;
        case 'nil':
          return ANY;
        case 'var':
          return env.get(e.n) ?? ANY;
        case 'bin': {
          const a = go(e.a);
          const b = go(e.b);
          if (['<', '<=', '>', '>=', '==', '!=', 'and', 'or'].includes(e.op)) return BOOL;
          return a.k === 'str' || b.k === 'str' ? STR : a.k === 'dbl' || b.k === 'dbl' ? DBL : INT;
        }
        case 'in':
          go(e.a), go(e.b);
          return BOOL;
        case 'not':
          go(e.a);
          return BOOL;
        case 'neg':
          return go(e.a);
        case 'idx': {
          const a = go(e.a);
          go(e.i);
          return a.k === 'str' ? CHAR : 'of' in a ? a.of : ANY;
        }
        case 'len':
          go(e.a);
          return INT;
        case 'field': {
          const a = go(e.a);
          if (a.k === 'obj') return fieldOf(p, a.n, e.f)?.ty ?? ANY;
          return e.f === 'val' ? INT : a;
        }
        case 'this':
          return env.get('this') ?? ANY;
        case 'make':
          e.args.forEach(go);
          return { k: 'obj', n: e.c };
        case 'ask': {
          const a = go(e.a);
          e.args.forEach(go);
          return a.k === 'obj' ? (wayOf(p, a.n, e.f)?.ret ?? ANY) : ANY;
        }
        case 'up': {
          const me = env.get('this');
          e.args.forEach(go);
          return me?.k === 'obj' ? (lineOf(p, me.n).slice(1).map((c) => wayOf(p, c.name, e.f)).find(Boolean)?.ret ?? ANY) : ANY;
        }
        case 'call':
          e.args.forEach(go);
          return fns.get(e.f)?.ret ?? ANY;
        case 'fn': {
          const args = e.args.map(go);
          if (e.f === 'join') return STR;
          return e.f !== 'code' && args.some((x) => x.k === 'dbl') ? DBL : INT;
        }
        case 'meth': {
          const a = go(e.a);
          e.args.forEach(go);
          // A class of the program may have a function called add or pop, too.
          if (a.k === 'obj') {
            Object.assign(e, { e: 'ask', f: e.m });
            return wayOf(p, a.n, e.m)?.ret ?? ANY;
          }
          if (e.m === 'has' || e.m === 'starts') return BOOL;
          if (e.m === 'split') return { k: 'arr', of: STR };
          if (e.m === 'upper' || e.m === 'lower' || e.m === 'trim' || e.m === 'replace') return STR;
          if (e.m === 'slice') return a;
          return 'of' in a ? a.of : ANY;
        }
        case 'new': {
          const args = e.args.map(go);
          if (e.of === 'node' || e.of === 'tree') return { k: e.of };
          if (e.of === 'arr') return { k: 'arr', of: args[1] ?? INT };
          if (e.of === 'grid') return { k: 'arr', of: { k: 'arr', of: args[2] ?? INT } };
          if (e.of === 'map') return e.ty?.k === 'map' ? e.ty : ANY;
          return { k: e.of, of: args[0] ?? ANY };
        }
      }
    })();
    e.ty = t;
    return t;
  };

  let gives: Ty = ANY;
  /** x = nil says nothing about x. The next thing that is put into it does. */
  let empty = new Map<string, Stmt & { s: 'assign' }>();
  let again = false;
  const walk = (body: Stmt[], outer: Map<string, Ty>) => {
    const env = new Map(outer);
    for (const s of body) {
      info.scope.set(s.id, new Map(env));
      switch (s.s) {
        case 'assign': {
          if (s.v.e === 'new' && s.hint) s.v.ty = s.hint;
          const v = type(s.v, env);
          s.decl = s.to.e === 'var' && s.op === '=' && !env.has(s.to.n);
          if (s.to.e === 'var') {
            if (s.decl) {
              if (s.v.e === 'nil' && !s.hint) empty.set(s.to.n, s);
              const own = s.hint ?? v;
              env.set(s.to.n, own);
              if (s.v.e === 'new') s.v.ty = own;
            } else {
              info.changed.add(s.to.n);
              const first = empty.get(s.to.n);
              if (first && !first.hint && (v.k === 'node' || v.k === 'tree')) (first.hint = v), (again = true);
            }
          }
          type(s.to, env);
          break;
        }
        case 'swap':
          type(s.a, env), type(s.b, env);
          break;
        case 'do':
          type(s.a, env);
          s.args.forEach((x) => type(x, env));
          if (s.m !== 'call' && s.a.ty?.k === 'obj') {
            const ask: Expr = { id: s.id * -1, e: 'ask', a: s.a, f: s.m, args: s.args };
            Object.assign(s, { a: ask, m: 'call', args: [] });
            type(ask, env);
          }
          break;
        case 'super':
          s.args.forEach((x) => type(x, env));
          break;
        case 'throw':
          type(s.v, env);
          break;
        case 'try':
          walk(s.body, env);
          walk(s.els, new Map(env).set(s.v, { k: 'err' }));
          break;
        case 'if':
          type(s.c, env);
          walk(s.then, env);
          walk(s.els, env);
          break;
        case 'while':
          type(s.c, env);
          walk(s.body, env);
          break;
        case 'range':
          type(s.from, env), type(s.to, env);
          if (s.step) type(s.step, env);
          walk(s.body, new Map(env).set(s.v, INT));
          break;
        case 'each': {
          const t = type(s.of, env);
          walk(s.body, new Map(env).set(s.v, t.k === 'map' ? t.key : t.k === 'str' ? CHAR : 'of' in t ? t.of : ANY));
          break;
        }
        case 'print':
          for (const x of s.parts) if (typeof x !== 'string') type(x.x, env);
          break;
        case 'return':
          if (s.v) type(s.v, env);
          if (s.v?.e === 'new' && s.v.of === 'list' && !s.v.args.length) s.v.ty = gives;
          break;
      }
    }
  };
  for (const c of p.classes) for (const f of c.fields) if (f.v) (type(f.v, new Map()), f.v.e === 'new' && (f.v.ty = f.ty));
  for (const f of allFns(p)) {
    gives = f.ret;
    do {
      again = false;
      empty = new Map();
      walk(f.body, new Map([...f.params.map((x) => [x.n, x.ty] as const), ...(f.of ? [['this', { k: 'obj', n: f.of } as Ty] as const] : [])]));
    } while (again);
  }

  // Who changes what they were given? Repeats, because functions pass things on.
  const root = (e: Expr): string | null => (e.e === 'var' ? e.n : e.e === 'this' ? 'this' : e.e === 'idx' || e.e === 'field' ? root(e.a) : null);
  const every = allFns(p);
  for (const f of every) info.touched.set(key(f), new Set());
  for (let more = true; more; ) {
    more = false;
    for (const f of every) {
      const mine = info.touched.get(key(f))!;
      const known = (n: string) => n === 'this' || f.params.some((x) => x.n === n);
      const mark = (e: Expr) => {
        const n = root(e);
        if (n && e.e !== 'var' && known(n) && !mine.has(n)) (mine.add(n), (more = true));
      };
      const markWhole = (e: Expr) => {
        const n = root(e);
        if (n && known(n) && !mine.has(n)) (mine.add(n), (more = true));
      };
      eachStmt(f.body, (s) => {
        if (s.s === 'assign') mark(s.to);
        if (s.s === 'swap') mark(s.a), mark(s.b);
        if (s.s === 'do' && s.m !== 'call') markWhole(s.a);
        for (const top of exprsOf(s))
          eachExpr(top, (e) => {
            if (e.e === 'call') e.args.forEach((x, i) => info.touched.get(e.f)?.has(fns.get(e.f)?.params[i]?.n ?? '') && markWhole(x));
            if (e.e === 'meth' && e.m === 'pop') markWhole(e.a);
            if (e.e === 'ask' && e.a.ty?.k === 'obj') {
              const cls = e.a.ty.n;
              // Behind an interface may be anybody.
              const ways = [cls, ...p.classes.filter((c) => c.does.includes(cls) || lineOf(p, c.name).some((x) => x.name === cls)).map((c) => c.name)].flatMap((c) => wayOf(p, c, e.f) ?? []);
              for (const w of ways) {
                const t = info.touched.get(key(w));
                if (t?.has('this')) markWhole(e.a);
                e.args.forEach((x, i) => t?.has(w.params[i]?.n ?? '') && markWhole(x));
              }
            }
            if (e.e === 'up' && f.of) {
              const w = lineOf(p, f.of).slice(1).map((c) => wayOf(p, c.name, e.f)).find(Boolean);
              if (w && info.touched.get(key(w))?.has('this') && !mine.has('this')) (mine.add('this'), (more = true));
            }
          });
      });
    }
  }
  for (const c of p.classes.filter((x) => x.face))
    for (const w of c.ways)
      for (const d of p.classes.filter((x) => x.does.includes(c.name))) {
        const mine = info.touched.get(key(w))!;
        info.touched.get(`${d.name}.${w.name}`)?.forEach((n) => mine.add(n));
      }
  return info;
}

/** Which kinds of nodes a program works with. */
export const usedNodes = (p: Program): ('node' | 'tree')[] => {
  const all = new Set<'node' | 'tree'>();
  const look = (t?: Ty) => t && (t.k === 'node' || t.k === 'tree') && all.add(t.k);
  allFns(p).forEach((f: Fn) => {
    f.params.forEach((x) => look(x.ty));
    look(f.ret);
    eachStmt(f.body, (s) => exprsOf(s).forEach((e) => eachExpr(e, (x) => x.e === 'new' && (x.of === 'node' || x.of === 'tree') && all.add(x.of))));
  });
  return [...all];
};
export const usesNodes = (p: Program): boolean => usedNodes(p).length > 0;
