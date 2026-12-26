/** Marks, unlocking, and the two scales on the transcript. Pure functions, so the tests can play a whole term. */
import type { Course, Item } from '../content/types.ts';
import type { Mark, Save } from './save.ts';

export const PASS = 75;
type State = Pick<Save, 'classes' | 'marks' | 'credited'>;
export const pct = (m: Mark | undefined): number | null => (m && m.of ? Math.round((m.got / m.of) * 100) : null);

/** Attended, or not necessary because of the entrance exam. */
export const seen = (s: State, id: string): boolean => !!s.classes[id] || s.credited.includes(id);
export const done = (s: State, it: Item): boolean => (it.k === 'class' ? seen(s, it.id) : !!s.marks[it.id]);

/** Classes are always open. A test opens when all classes before it are done. */
export function open(s: State, c: Course, id: string): boolean {
  const at = c.plan.findIndex((p) => p.id === id);
  if (c.plan[at]?.k === 'class') return true;
  return c.plan.slice(0, at).every((p) => p.k !== 'class' || seen(s, p.id));
}
/** What comes next. Null when the subject is finished. */
export const next = (s: State, c: Course): Item | null => c.plan.find((p) => !done(s, p)) ?? null;

export interface Part {
  name: string;
  w: number;
  /** Null as long as nothing has been handed in. */
  pct: number | null;
  done: number;
  of: number;
}
export interface Grade {
  parts: Part[];
  /** Over everything that has a mark already. */
  soFar: number | null;
  /** Only when everything has been handed in. */
  final: number | null;
}
export function grade(s: State, c: Course): Grade {
  const parts = c.weights.map(({ name, ids, w }): Part => {
    const all = ids === 'classes' ? c.classes.map((k) => (s.credited.includes(k.id) && !s.classes[k.id] ? 100 : pct(s.classes[k.id]))) : ids.map((id) => pct(s.marks[id]));
    const have = all.filter((x): x is number => x !== null);
    return { name, w, pct: have.length ? Math.round(have.reduce((a, b) => a + b, 0) / have.length) : null, done: have.length, of: all.length };
  });
  const have = parts.filter((p) => p.pct !== null);
  const weight = have.reduce((n, p) => n + p.w, 0);
  const soFar = weight ? Math.round(have.reduce((n, p) => n + p.pct! * p.w, 0) / weight) : null;
  return { parts, soFar, final: parts.every((p) => p.done === p.of) ? soFar : null };
}

/** The scale of the one school: up to 4.00. */
const UP: [number, string][] = [
  [96, '4.00'],
  [90, '3.50'],
  [84, '3.00'],
  [78, '2.50'],
  [72, '2.00'],
  [66, '1.50'],
  [60, '1.00'],
];
/** The scale of the other one: down to 1.00. The best grade here is the worst passing one there. */
const DOWN: [number, string][] = [
  [97, '1.00'],
  [94, '1.25'],
  [91, '1.50'],
  [88, '1.75'],
  [85, '2.00'],
  [82, '2.25'],
  [79, '2.50'],
  [76, '2.75'],
  [75, '3.00'],
];
export const four = (p: number): string => UP.find(([from]) => p >= from)?.[1] ?? 'R';
export const five = (p: number): string => DOWN.find(([from]) => p >= from)?.[1] ?? '5.00';
export const remark = (p: number): string => (p >= 96 ? 'Excellent' : p >= 90 ? 'Very good' : p >= 84 ? 'Good' : p >= PASS ? 'Passed' : 'See you next term');
