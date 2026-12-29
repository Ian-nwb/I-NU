/** Where somebody is right now: the subject on the desk, and what is about to happen. */
import { COURSES, TAUGHT } from '../content/courses.ts';
import { SCENES, type SceneT } from '../content/scenes.ts';
import type { Course } from '../content/types.ts';
import { next } from './grades.ts';
import type { Save } from './save.ts';

/** The scene that is waiting. One after every class. */
export const waiting = (s: Pick<Save, 'classes' | 'scenes'>): SceneT | null => {
  const n = Object.keys(s.classes).length;
  return SCENES.find((x) => x.after <= n && s.scenes[x.id] === undefined) ?? null;
};
/** The subject on the desk, or the first one that is not finished yet. */
export const current = (s: Save): Course | null => {
  const at = COURSES.get(s.at);
  if (at && next(s, at)) return at;
  const from = at ? TAUGHT.indexOf(at) : 0;
  return [...TAUGHT.slice(from), ...TAUGHT.slice(0, from)].find((c) => next(s, c)) ?? null;
};
