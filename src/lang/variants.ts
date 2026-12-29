/**
 * Code with holes. The author writes [[right|wrong|wrong]] into a program, and this file finds out
 * where the hole is in each language and what the choices look like there.
 */
import type { Program } from './ast.ts';
import { CodeError, program } from './parse.ts';
import { paint, people, type Paint } from './paint.ts';
import { print, type LangId, type Line, type Tok } from './print.ts';
import { output } from './run.ts';

export interface Cut {
  /** Text around the holes: always one more than there are holes. */
  text: string[];
  holes: string[][];
}
const level = (s: string): boolean => {
  let n = 0;
  for (const c of s) if ((n += c === '[' ? 1 : c === ']' ? -1 : 0) < 0) return false;
  return n === 0;
};
/** Where the next hole is. Tables look similar, [[1, 2], [3, 4]], but they have no choices in them. */
function next(line: string, from: number): [start: number, end: number, options: string[]] | null {
  for (let at = line.indexOf('[[', from); at >= 0; at = line.indexOf('[[', at + 1)) {
    let first: [number, number, string[]] | null = null;
    for (let end = line.indexOf(']]', at + 2); end >= 0; end = line.indexOf(']]', end + 1)) {
      const options = line.slice(at + 2, end).split('|');
      if (options.length < 2) continue;
      if (options.every(level)) return [at, end + 2, options];
      first ??= [at, end + 2, options];
    }
    // Brackets inside of a text do not have to be in balance.
    if (first && line[at + 2] !== '[') return first;
  }
  return null;
}
export function cut(src: string): Cut {
  const text: string[] = [];
  const holes: string[][] = [];
  let before = '';
  src.split('\n').forEach((line, i) => {
    if (i) before += '\n';
    let at = 0;
    for (let h = next(line, 0); h; h = next(line, at)) {
      text.push(before + line.slice(at, h[0]));
      before = '';
      holes.push(h[2].map((x) => x.replace(/\u2016/g, '|')));
      at = h[1];
    }
    before += line.slice(at);
  });
  text.push(before);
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
export function plainLines(code: string, lang: Paint): Line[] {
  const lines = code
    .replace(/^\n+|\s+$/g, '')
    .split('\n')
    .map((l): Line => {
      const ind = l.length - l.trimStart().length;
      return { ind: ind / 4, toks: paint(l.slice(ind), lang) };
    });
  if (lang !== 'jsx' && lang !== 'tsx') return lines;
  const toks = people(lines.map((l) => l.toks));
  return lines.map((l, i) => ({ ...l, toks: toks[i]! }));
}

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
  const r = output(p, lang);
  return { out: r.out, error: r.error };
}
