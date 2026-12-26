/** Marks, unlocking, and the grades of National University. Pure functions, so the tests can play a whole term. */
import type { Course, Item } from '../content/types.ts';
import type { Mark, Save } from './save.ts';

export const PASS = 60;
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
/** How far somebody is, from 0 to 1. */
export const progress = (s: State, c: Course): number => c.plan.filter((p) => done(s, p)).length / c.plan.length;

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

/** The scale of National University: from, points, and what it is called. Below 60 the subject has to be repeated. */
export const SCALE: [from: number, points: string, name: string][] = [
  [96, '4.0', 'Excellent'],
  [90, '3.5', 'Very good'],
  [84, '3.0', 'Good'],
  [78, '2.5', 'Above satisfactory'],
  [72, '2.0', 'Satisfactory'],
  [66, '1.5', 'Fair'],
  [60, '1.0', 'Passed'],
  [0, 'R', 'Repeat'],
];
const on = (p: number) => SCALE.find(([from]) => p >= from) ?? SCALE.at(-1)!;
export const points = (p: number): string => on(p)[1];
export const remark = (p: number): string => on(p)[2];
/** The weighted average over finished subjects. Every subject has three units, so it is a plain average. A subject to repeat counts zero. */
export function gwa(finals: number[]): string | null {
  if (!finals.length) return null;
  return (finals.reduce((n, p) => n + (Number(points(p)) || 0), 0) / finals.length).toFixed(2);
}
