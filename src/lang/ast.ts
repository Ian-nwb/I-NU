/**
 * The small language that every puzzle function is written in.
 * It is only as big as it has to be: seven real languages have to be able to say the same thing.
 */
export type Ty =
  | { k: 'int' | 'dbl' | 'bool' | 'str' | 'char' | 'void' | 'node' | 'tree' | 'any' | 'err' }
  | { k: 'arr' | 'list' | 'stack' | 'queue' | 'set'; of: Ty }
  /** A class or an interface of the program itself. */
  | { k: 'obj'; n: string }
  | { k: 'map'; key: Ty; of: Ty };

export type CmpOp = '<' | '<=' | '>' | '>=' | '==' | '!=';
export type BinOp = CmpOp | '+' | '-' | '*' | '/' | '%' | '&' | '|' | '^' | '<<' | '>>' | 'and' | 'or';

interface Base {
  id: number;
  ty?: Ty;
}
export type Expr = Base &
  (
    | { e: 'int'; v: number }
    | { e: 'inf' }
    /** A number with a point. The way it was written is kept, so 20.0 stays 20.0. */
    | { e: 'dbl'; v: number; raw: string }
    /** dbl(x) and int(x) */
    | { e: 'cast'; to: 'int' | 'dbl'; a: Expr }
    | { e: 'str'; v: string }
    | { e: 'char'; v: string }
    | { e: 'bool'; v: boolean }
    | { e: 'nil' }
    | { e: 'var'; n: string }
    | { e: 'bin'; op: BinOp; a: Expr; b: Expr }
    | { e: 'not' | 'neg'; a: Expr }
    | { e: 'in'; not: boolean; a: Expr; b: Expr }
    | { e: 'idx'; a: Expr; i: Expr }
    | { e: 'len'; a: Expr }
    | { e: 'field'; a: Expr; f: string }
    | { e: 'call'; f: string; args: Expr[] }
    /** min, max, abs, code, and for texts: join(list, ", ") and num("12") */
    | { e: 'fn'; f: 'min' | 'max' | 'abs' | 'code' | 'join' | 'num'; args: Expr[] }
    /** pop, top, get, slice, and what can be done with texts */
    | { e: 'meth'; a: Expr; m: 'pop' | 'top' | 'get' | 'slice' | TextWay; args: Expr[] }
    /** Student("Ana", 88) */
    | { e: 'make'; c: string; args: Expr[] }
    | { e: 'this' }
    /** s.passed() */
    | { e: 'ask'; a: Expr; f: string; args: Expr[] }
    /** super.passed() */
    | { e: 'up'; f: string; args: Expr[] }
    /** [], {}, set(), stack(), queue(), arr(n, v), grid(r, c, v), Node(v), Tree(v) */
    | { e: 'new'; of: 'list' | 'map' | 'set' | 'stack' | 'queue' | 'arr' | 'grid' | 'node' | 'tree'; args: Expr[] }
  );

export type TextWay = 'upper' | 'lower' | 'trim' | 'has' | 'split' | 'replace' | 'starts';
export type Part = string | { x: Expr; /** Places after the point. */ dp?: number };

export type AssignOp = '=' | '+=' | '-=' | '*=';
export type Stmt = { id: number } & (
  | { s: 'assign'; op: AssignOp; to: Expr; v: Expr; decl?: boolean; hint?: Ty }
  | { s: 'swap'; a: Expr; b: Expr }
  /** push, add, remove, pop without looking at it, or a call that stands alone */
  | { s: 'do'; a: Expr; m: 'push' | 'add' | 'remove' | 'pop' | 'call'; args: Expr[] }
  | { s: 'if'; c: Expr; then: Stmt[]; els: Stmt[]; elsId: number; elif: boolean }
  | { s: 'while'; c: Expr; body: Stmt[] }
  | { s: 'range'; v: string; from: Expr; to: Expr; incl: boolean; down: boolean; step: Expr | null; body: Stmt[]; opId: number }
  | { s: 'each'; v: string; of: Expr; body: Stmt[] }
  | { s: 'return'; v: Expr | null }
  | { s: 'break' }
  /** print "Total: {sum}" or print x. With `put` the line does not end. */
  | { s: 'print'; parts: Part[]; nl: boolean }
  /** A line that starts with two slashes. */
  | { s: 'com'; t: string }
  | { s: 'continue' }
  /** super(name, grade), the first line of a constructor */
  | { s: 'super'; args: Expr[] }
  | { s: 'throw'; v: Expr }
  | { s: 'try'; body: Stmt[]; v: string; els: Stmt[]; elsId: number }
);

export interface Fn {
  name: string;
  params: { n: string; ty: Ty }[];
  ret: Ty;
  body: Stmt[];
  id: number;
  /** The class it belongs to, and whether only this class may call it. */
  of?: string;
  hidden?: boolean;
}
export interface Field {
  n: string;
  ty: Ty;
  hidden: boolean;
  /** What it is at the beginning, if the constructor does not say. */
  v: Expr | null;
  id: number;
}
export interface Cls {
  name: string;
  id: number;
  /** An interface has no fields, and its functions have no bodies. */
  face: boolean;
  base: string | null;
  does: string[];
  fields: Field[];
  make: Fn | null;
  ways: Fn[];
}
export interface Program {
  fns: Fn[];
  classes: Cls[];
}
/** Every function in it, also those inside of classes. */
export const allFns = (p: Program): Fn[] => [...p.classes.flatMap((c) => [...(c.make ? [c.make] : []), ...c.ways]), ...p.fns];
/** A class and everything above it, the class itself first. */
export function lineOf(p: Program, name: string): Cls[] {
  const c = p.classes.find((x) => x.name === name);
  return c ? [c, ...(c.base ? lineOf(p, c.base) : [])] : [];
}

export const tyText = (t: Ty): string =>
  t.k === 'obj' ? t.n : t.k === 'map' ? `map<${tyText(t.key)}, ${tyText(t.of)}>` : 'of' in t ? `${t.k}<${tyText(t.of)}>` : t.k;

export const same = (a: Ty | undefined, b: Ty | undefined): boolean =>
  !!a && !!b && (a.k === 'any' || b.k === 'any' || tyText(a) === tyText(b));

/** Visits every expression below one, itself first. */
export function eachExpr(e: Expr, f: (e: Expr) => void): void {
  f(e);
  switch (e.e) {
    case 'bin':
    case 'in':
      eachExpr(e.a, f);
      eachExpr(e.b, f);
      break;
    case 'not':
    case 'neg':
    case 'len':
    case 'field':
    case 'cast':
      eachExpr(e.a, f);
      break;
    case 'idx':
      eachExpr(e.a, f);
      eachExpr(e.i, f);
      break;
    case 'meth':
      eachExpr(e.a, f);
      e.args.forEach((x) => eachExpr(x, f));
      break;
    case 'ask':
      eachExpr(e.a, f);
      e.args.forEach((x) => eachExpr(x, f));
      break;
    case 'call':
    case 'fn':
    case 'new':
    case 'make':
    case 'up':
      e.args.forEach((x) => eachExpr(x, f));
      break;
  }
}

/** The expressions of one statement, without those of the statements inside it. */
export function exprsOf(s: Stmt): Expr[] {
  switch (s.s) {
    case 'assign':
      return [s.to, s.v];
    case 'swap':
      return [s.a, s.b];
    case 'do':
      return [s.a, ...s.args];
    case 'if':
    case 'while':
      return [s.c];
    case 'range':
      return s.step ? [s.from, s.to, s.step] : [s.from, s.to];
    case 'each':
      return [s.of];
    case 'return':
      return s.v ? [s.v] : [];
    case 'super':
      return s.args;
    case 'throw':
      return [s.v];
    case 'print':
      return s.parts.flatMap((x) => (typeof x === 'string' ? [] : [x.x]));
    default:
      return [];
  }
}
export function eachStmt(body: Stmt[], f: (s: Stmt, depth: number) => void, depth = 0): void {
  for (const s of body) {
    f(s, depth);
    if (s.s === 'if') {
      eachStmt(s.then, f, depth + 1);
      eachStmt(s.els, f, depth + 1);
    } else if (s.s === 'try') {
      eachStmt(s.body, f, depth + 1);
      eachStmt(s.els, f, depth + 1);
    } else if (s.s === 'while' || s.s === 'range' || s.s === 'each') eachStmt(s.body, f, depth + 1);
  }
}
