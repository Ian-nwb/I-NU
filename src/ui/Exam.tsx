/** Quizzes and exams: no hints, and the result comes when the papers are in. */
import { useMemo, useRef, useState } from 'react';
import { best, blank, judge, mine, ready, seeded, shuffled, type Answer } from '../content/judge.ts';
import type { Course, Task } from '../content/types.ts';
import { head } from '../content/words.ts';
import { grade, pct as part, PASS } from '../state/grades.ts';
import { graded, useSave } from '../state/save.ts';
import { useBack } from './back.ts';
import { Bar, Button, Inu, Rich } from './bits.tsx';
import { play } from './sound.ts';
import { TaskView } from './Tasks.tsx';

export function draw(from: (Task | ((r: () => number) => Task))[], n: number, seed: number): Task[] {
  const r = seeded(seed);
  const all = shuffled(from, r);
  const out: Task[] = [];
  const seen = new Set<string>();
  for (const x of all) {
    if (out.length === n) break;
    const t = typeof x === 'function' ? x(r) : x;
    const id = `${t.q}${'src' in t ? t.src : ''}${t.why}`;
    if (!seen.has(id)) (seen.add(id), out.push(t));
  }
  return out;
}

/** What stood on the paper instead of the right answer. */
function Yours({ t, a }: { t: Task; a: Answer }) {
  const { lang } = useSave();
  const m = mine(t, a, lang);
  if (!ready(t, a)) return <p className="yours">You left it empty. This would have been right.</p>;
  if (!m) return <p className="yours">You had something else. This would have been right.</p>;
  if ('right' in m) return <p className="yours">{`You had ${m.right} of ${m.of}. This is all of it.`}</p>;
  return (
    <div className="yours">
      <span>You had</span>
      {t.t === 'pick' ? (
        <p>
          <Rich t={m.said} />
        </p>
      ) : (
        <pre>{m.said || '(nothing)'}</pre>
      )}
    </div>
  );
}

export function Exam({ course, id, onClose, onNext }: { course: Course; id: string; onClose: () => void; onNext: () => void }) {
  const save = useSave();
  const test = course.tests.find((t) => t.id === id)!;
  const quarter = test.paper === 'quarter';
  const [seed, setSeed] = useState(() => Date.now());
  const tasks = useMemo(() => draw(test.pool!.from, test.pool!.n, seed), [test, seed]);
  const [stage, setStage] = useState<'door' | 'write' | 'result'>('door');
  const [at, setAt] = useState(0);
  const [all, setAll] = useState<Answer[]>([]);
  const [sure, setSure] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useBack(true, () => (stage === 'write' ? setSure(true) : onClose()));

  const begin = (s = seed) => {
    setSeed(s);
    setAll(draw(test.pool!.from, test.pool!.n, s).map(blank));
    setAt(0);
    setStage('write');
  };
  const old = save.marks[id];

  if (stage === 'door')
    return (
      <div className="page">
        <Bar title={test.title} onBack={onClose} icon="close" />
        <div className="scroll">
          <section className={`sheet ${quarter ? 'quarter' : 'pad'}`}>
            <h2>{quarter ? 'Get one fourth sheet of paper' : 'Get one whole sheet of yellow pad'}</h2>
            <p>{head(test.about, save.lang)}</p>
            <ul>
              <li>Put your name on it. {save.name && <em>{save.name}, it is already there.</em>}</li>
              <li>You can go back and change answers until you pass your paper.</li>
              <li>Nobody tells you what is right until the end.</li>
              <li>You pass with {PASS}%. If not, you may come back. The questions will be different ones.</li>
            </ul>
            {old && (
              <p>
                Your best so far: <strong>{part(old)}%</strong>. Only the best try counts.
              </p>
            )}
          </section>
        </div>
        <footer className="foot">
          <Button wide onClick={() => begin(Date.now())}>
            Start
          </Button>
        </footer>
      </div>
    );

  if (stage === 'result') {
    const points = tasks.map((t, i) => judge(t, all[i]!, save.lang));
    const got = points.reduce((a, b) => a + b, 0);
    const pct = Math.round((got / tasks.length) * 100);
    const g = grade(save, course);
    return (
      <div className="page">
        <Bar title={test.title} onBack={onClose} icon="close" />
        <div className="scroll" ref={top}>
          <section className={`sheet ${quarter ? 'quarter' : 'pad'} finish`}>
            <div className={`mark ${pct >= PASS ? 'ok' : 'no'}${Number.isInteger(got) ? '' : ' long'}`}>
              <b>{Number.isInteger(got) ? got : got.toFixed(1)}</b>
              <span>/{tasks.length}</span>
            </div>
            <h2>{pct >= 95 ? 'Perfect, or close to it' : pct >= PASS ? 'Passed' : 'Not this time'}</h2>
            <p>
              {pct}%. {pct >= PASS ? `${course.prof.name} writes “OK” next to it. From this professor, that is a hug.` : 'Look at the ones below, read the notes again, and come back. Everybody has one of these.'}
              {g.soFar !== null && ` Your grade so far: ${g.soFar}%.`}
            </p>
          </section>
          {tasks.map((t, i) => (
            <section key={i} className={`sheet review ${points[i] === 1 ? 'ok' : 'no'}`}>
              <header>
                <b>{i + 1}</b>
                <span>{points[i] === 1 ? 'Right' : points[i]! > 0 ? 'Partly right' : 'Wrong'}</span>
              </header>
              <TaskView task={t} a={points[i] === 1 ? all[i]! : best(t, save.lang)} set={() => undefined} state="shown" exam salt={seed} />
              {points[i] !== 1 && <Yours t={t} a={all[i]!} />}
              <p className="why">
                <Rich t={t.why} />
              </p>
            </section>
          ))}
        </div>
        <footer className="foot">
          <Button kind="plain" onClick={() => begin(Date.now())}>
            Take another one
          </Button>
          <Button onClick={onNext}>What is next?</Button>
        </footer>
      </div>
    );
  }

  const t = tasks[at]!;
  const empty = tasks.filter((x, i) => !ready(x, all[i]!)).length;
  const finish = () => {
    const got = tasks.reduce((n, x, i) => n + judge(x, all[i]!, save.lang), 0);
    graded(id, got, tasks.length);
    play(got / tasks.length >= PASS / 100 ? 'done' : 'bad');
    setSure(false);
    setStage('result');
  };
  return (
    <div className="page">
      <Bar title={test.title} onBack={() => setSure(true)} icon="close" right={<span className="count">{at + 1}/{tasks.length}</span>} />
      <div className="dots" role="group" aria-label="Questions">
        {tasks.map((x, i) => (
          <button key={i} type="button" className={`${i === at ? 'on' : ''}${ready(x, all[i]!) ? ' full' : ''}`} onClick={() => setAt(i)} aria-label={`Question ${i + 1}`} />
        ))}
      </div>
      <div className="scroll" key={at}>
        <section className={`sheet ${quarter ? 'quarter' : 'pad'}`}>
          <TaskView task={t} a={all[at]!} set={(a) => setAll(all.map((x, i) => (i === at ? a : x)))} exam salt={seed} />
        </section>
      </div>
      <footer className="foot">
        <Button kind="plain" className="narrow" icon="back" aria-label="Previous question" disabled={!at} onClick={() => setAt(at - 1)} />
        {at < tasks.length - 1 ? (
          <Button wide kind="blue" onClick={() => setAt(at + 1)}>
            {ready(t, all[at]!) ? 'Next' : 'Skip for now'}
          </Button>
        ) : (
          <Button wide onClick={() => setSure(true)}>
            Pass your paper
          </Button>
        )}
      </footer>
      {sure && (
        <div className="veil" onClick={() => setSure(false)}>
          <div className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <Inu mood="think" size={72} />
            <h2>{empty ? `${empty} still empty` : 'Pass your paper?'}</h2>
            <p>{empty ? 'An empty answer is always wrong. A guess is sometimes right.' : 'After this you cannot change anything.'}</p>
            <Button wide onClick={finish}>
              Pass it now
            </Button>
            <Button wide kind="plain" onClick={() => setSure(false)}>
              Keep writing
            </Button>
            <Button wide kind="quiet" onClick={onClose}>
              Leave without handing it in
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
