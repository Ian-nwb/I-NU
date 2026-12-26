/** The last page of a subject: the grade, and nobody can take it away. */
import { TAUGHT } from '../content/courses.ts';
import { SUBJECT } from '../content/curriculum.ts';
import type { Course } from '../content/types.ts';
import { useContext } from 'react';
import { grade, gwa, PASS, points, remark } from '../state/grades.ts';
import { useSave } from '../state/save.ts';
import { portrait } from '../three/studio.ts';
import { Button } from './bits.tsx';
import { graduated, NEEDED, Papers } from './Certificate.tsx';
import { useSong } from './sound.ts';

export function Finale({ course }: { course: Course }) {
  const save = useSave();
  const open = useContext(Papers);
  useSong('anthem', 1, 3);
  const final = grade(save, course).final ?? 0;
  const all = TAUGHT.map((c) => grade(save, c).final).filter((x): x is number => x !== null);
  const passed = final >= PASS;
  return (
    <section className="sheet form finale">
      <img src={portrait({ ...save.look, face: passed ? 4 : 5, ...(passed ? { wear: 'toga' as const, extra: [] } : {}) }, { w: 420, h: 420, close: 0.95 })} alt="" />
      <h2>{SUBJECT.get(course.id)!.title}</h2>
      <p className={`big ${passed ? 'ok' : 'no'}`}>{points(final)}</p>
      <p>
        {remark(final)}, {final}%. {passed ? `${course.prof.name} shakes your hand. That happens twice a year.` : 'Take the exams again. Only the best try counts, so it can only get better.'}
      </p>
      <p className="small">
        {all.length} of {NEEDED.length} subjects finished. GWA: {gwa(all)}
      </p>
      {graduated(save) ? (
        <Button wide onClick={() => open('stage')}>
          That was the last one. To graduation
        </Button>
      ) : (
        passed && (
          <Button wide onClick={() => open(course.id)}>
            Get your certificate
          </Button>
        )
      )}
    </section>
  );
}
