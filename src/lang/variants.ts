/**
 * Code with holes. The author writes [[right|wrong|wrong]] into a program, and this file finds out
 * where the hole is in each language and what the choices look like there.
 */
import type { Program } from './ast.ts';
import { CodeError, program } from './parse.ts';
import { paint, type Paint } from './paint.ts';
import { print, type LangId, type Line, type Tok } from './print.ts';
import { output } from './run.ts';

export interface Cut {
  /** Text around the holes: always one more than there are holes. */
  text: string[];
  holes: string[][];
}
export function cut(src: string): Cut {
  const text: string[] = [];
  const holes: string[][] = [];
  let at = 0;
  for (const m of src.matchAll(/\[\[(.*?)\]\]/g)) {
    text.push(src.slice(at, m.index));
    holes.push(m[1]!.split('|').map((x) => x.replace(/\u2016/g, '|')));
    at = m.index + m[0].length;
  }
  text.push(src.slice(at));
  return { text, holes };
}
/** Fills the holes with one choice each. */
export const put = ({ text, holes }: Cut, picks: number[]): string => text.reduce((all, t, i) => all + t + (i < holes.length ? holes[i]![picks[i] ?? 0]! : ''), '');

export interface Hole {
  line: number;
  from: number;
  /** Pieces that the right answer takes up. */
  size: number;
  options: Tok[][];
}
export interface Holed {
  lines: Line[];
  holes: Hole[];
}

/** Real code, line by line. */
export const plainLines = (code: string, lang: Paint): Line[] =>
  code
    .replace(/^\n+|\s+$/g, '')
    .split('\n')
    .map((l) => {
      const ind = l.length - l.trimStart().length;
      return { ind: ind / 4, toks: paint(l.slice(ind), lang) };
    });

const same = (a: Line, b: Line) => a.ind === b.ind && a.toks.length === b.toks.length && a.toks.every((t, i) => t.s === b.toks[i]!.s);

export function holed(src: string, show: (src: string) => Line[]): Holed {
  const c = cut(src);
  const right = c.holes.map(() => 0);
  const lines = show(put(c, right));
  const holes = c.holes.map((options, h): Hole => {
    const others = options.map((_, o) => show(put(c, right.map((x, i) => (i === h ? o : x)))));
    let line = -1;
    let head = Infinity;
    let tail = Infinity;
    others.forEach((v, o) => {
      if (!o) return;
      if (v.length !== lines.length) throw new CodeError(`"${options[o]}" changes the number of lines`, 0);
      v.forEach((l, n) => {
        const mine = lines[n]!;
        if (same(l, mine)) return;
        if (line >= 0 && line !== n) throw new CodeError(`"${options[o]}" changes more than one line`, n);
        line = n;
        let a = 0;
        while (a < mine.toks.length && a < l.toks.length && mine.toks[a]!.s === l.toks[a]!.s) a++;
        let b = 0;
        while (b < mine.toks.length - a && b < l.toks.length - a && mine.toks.at(-1 - b)!.s === l.toks.at(-1 - b)!.s) b++;
        head = Math.min(head, a);
        tail = Math.min(tail, b);
      });
    });
    if (line < 0) throw new CodeError(`All choices look the same: ${options.join(' | ')}`, 0);
    return { line, from: head, size: lines[line]!.toks.length - head - tail, options: others.map((v) => v[line]!.toks.slice(head, v[line]!.toks.length - tail)) };
  });
  return { lines, holes };
}

/** A program in the small language, shown in the language of the student. */
export const holedCode = (src: string, lang: LangId, whole = false): Holed => holed(src, (s) => print(program(s), lang, undefined, { whole }));

export interface Ran {
  out: string;
  error?: string;
}
/** Runs a program and gives back what it printed. A program that makes no sense says so. */
export function ran(src: string, lang: LangId): Ran {
  let p: Program;
  try {
    p = program(src);
  } catch (e) {
    if (e instanceof CodeError) return { out: '', error: e.message };
    throw e;
  }
  const r = output(p, lang, 3000);
  return { out: r.out, error: r.error };
}
