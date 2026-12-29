/** Questions for a study round with somebody: short ones, only from classes that you had already. */
import { seen } from '../state/grades.ts';
import type { Save } from '../state/save.ts';
import { isTask } from './collect.ts';
import { forLang, type Course, type Task } from './types.ts';

export type Pick = Extract<Task, { t: 'pick' }>;
export interface Asked {
  task: Pick;
  /** The order in which the options stand there. The first one of the task is the right one. */
  order: number[];
  cls: string;
}
const mixed = <T,>(list: readonly T[], dice: () => number): T[] => {
  const all = [...list];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all;
};
/** Somebody who asks out loud cannot show a program or a drawing. So only questions that one can hear. */
const spoken = (t: Task): t is Pick => t.t === 'pick' && !t.show && t.q.length < 190 && t.options.length < 5 && t.options.every((o) => o.length < 90) && t.why.length < 340;
export function questions(s: Pick2, courses: Course[], many = 5, dice: () => number = Math.random): Asked[] {
  const pool = courses.flatMap((c) =>
    c.classes
      .filter((k) => seen(s, k.id))
      .flatMap((k) =>
        k.pages
          .map((p) => forLang(p, s.lang))
          .filter(isTask)
          .filter(spoken)
          .map((task) => ({ task, cls: k.id })),
      ),
  );
  return mixed(pool, dice)
    .slice(0, many)
    .map((x) => ({ ...x, order: mixed(x.task.options.map((_, i) => i), dice) }));
}
type Pick2 = Parameters<typeof seen>[0] & { lang: Save['lang'] };
