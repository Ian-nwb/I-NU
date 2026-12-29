/** Exercises at a command line: which machine it is, what has to be done there, and how far somebody has come. */
import { Mongosh, type MongoWorld } from '../serve/mongosh.ts';
import { Ios, type World } from './ios.ts';
import { dots, type Dots } from './unix/git.ts';
import { Linux, type LinuxWorld } from './unix/index.ts';
import { unfinished } from './unix/parse.ts';
import { Windows, type WinWorld } from './win/index.ts';

/** What has to be true in the end: in words, the command that shows it, and what has to be found in its answer. */
export type Goal = [text: string, look: string, finds: string];
export type Place = World | ({ kind: 'linux' } & LinuxWorld) | ({ kind: 'win' } & WinWorld) | ({ kind: 'mongo' } & MongoWorld);
export type Exercise = Place & {
  /** Commands that somebody has typed before you came. On Linux, `@ben git push` is typed by Ben. */
  start?: string;
  goals: Goal[];
  /** One way to do it, line by line. */
  way: string;
  /** Draw the commits below the command line, and keep the drawing up to date. */
  graph?: boolean;
};
export interface Machine {
  readonly prompt: string;
  readonly small?: string;
  run(line: string): string;
  tab(line: string): string;
  /** Runs a command without changing where the student is. */
  look(command: string): string;
  /** A file that is open in the editor. */
  readonly open?: { path: string; text: string };
  dots?(): Dots[] | undefined;
}

/** The lines that somebody types. A text after << keeps its blanks and its empty lines. */
export function linesOf(text = ''): string[] {
  const out: string[] = [];
  let end: string | undefined;
  for (const l of text.split('\n')) {
    if (end !== undefined) {
      out.push(l);
      if (l.replace(/^\t+/, '') === end) end = undefined;
      continue;
    }
    const t = l.trim();
    if (!t) continue;
    // The rest of a longer command may stand further to the right.
    out.push(/[|{(,`[]$/.test(out.at(-1)?.trimEnd() ?? '') && /^\s/.test(l) ? l.trimEnd() : t);
    const doc = /(?<!<)<<-?\s*(['"]?)([A-Za-z_]\w*)\1/.exec(t)?.[2];
    // A << in quotes is only a text.
    if (doc && unfinished(t)) end = doc;
  }
  return out;
}
export function machine(x: Place & { start?: string }): Machine {
  if (x.kind === 'win') {
    const m = new Windows(x);
    m.prepare(linesOf(x.start));
    return m;
  }
  if (x.kind === 'linux') {
    const m = new Linux(x);
    m.prepare(linesOf(x.start));
    return Object.assign(m, { dots: () => dots(m.fs, m.sh.s) });
  }
  if (x.kind === 'mongo') {
    const m = new Mongosh(x);
    for (const l of linesOf(x.start)) m.run(l);
    return m;
  }
  const m = new Ios(x);
  for (const l of linesOf(x.start)) m.run(l);
  m.mode = 'user';
  return m;
}
export interface Said {
  prompt: string;
  line: string;
  out: string;
}
/** Types the lines, one after the other. */
export const typed = (m: Machine, lines: string[]): Said[] => lines.map((line) => ({ prompt: m.small ?? m.prompt, line, out: m.run(line) }));
const before = new WeakMap<Exercise, boolean[]>();
const reached = (x: Exercise, m: Machine): boolean[] => x.goals.map(([, look, finds]) => new RegExp(finds, 'im').test(m.look(look)));
/** What is true already at the beginning is no goal, but something that must stay as it is. */
export function kept(x: Exercise): boolean[] {
  if (!before.has(x)) before.set(x, reached(x, machine(x)));
  return before.get(x)!;
}
/** How far somebody has come, from 0 to 1. Breaking what should stay as it is costs half. */
export function far(x: Exercise, lines: string[]): number {
  const { done } = play(x, lines);
  const k = kept(x);
  const own = done.filter((_, i) => !k[i]);
  return (own.length ? own.filter(Boolean).length / own.length : 1) * (done.every((d, i) => d || !k[i]) ? 1 : 0.5);
}
export function play(x: Exercise, lines: string[]): { m: Machine; log: Said[]; done: boolean[] } {
  const m = machine(x);
  const log = typed(m, lines);
  return { m, log, done: reached(x, m) };
}
export type { Dots };
