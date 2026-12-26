/** Goes through a class, a lab or the project, page by page. */
import { useEffect, useRef, useState } from 'react';
import { best, blank, judge, ready, type Answer } from '../content/judge.ts';
import { forLang, type Course, type Note, type Page, type Task } from '../content/types.ts';
import { head } from '../content/words.ts';
import { attended, bookmark, graded, useSave } from '../state/save.ts';
import { useBack } from './back.ts';
import { Bar, Button, Inu, Rich, Says } from './bits.tsx';
import { Blocks } from './Blocks.tsx';
import { play } from './sound.ts';
import { TaskView, type State } from './Tasks.tsx';

export function Player({ course, id, onClose, onNext }: { course: Course; id: string; onClose: () => void; onNext: () => void }) {
  const save = useSave();
  const cls = course.classes.find((c) => c.id === id);
  const test = course.tests.find((t) => t.id === id);
  const title = head((cls ?? test)!.title, save.lang);
  const pages: Page[] = cls?.pages ?? test?.pages ?? [];
  /** The first page that is not done yet. Everything before it can be read again, and does not count twice. */
  const [far, setFar] = useState(() => Math.min(save.open[id]?.page ?? 0, pages.length));
  const [at, setAt] = useState(() => Math.min(far, pages.length - 1));
  const [score, setScore] = useState(() => ({ got: save.open[id]?.got ?? 0, of: save.open[id]?.of ?? 0 }));
  const [end, setEnd] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useBack(true, onClose);

  const page = forLang(pages[at]!, save.lang);
  const isTask = page.t !== 'note';
  const fresh = (p: Note | Task, old: boolean): Answer => (p.t === 'note' ? { k: 'text', s: '' } : old ? best(p, save.lang) : blank(p));
  const [a, setA] = useState<Answer>(() => fresh(page, at < far));
  const [state, setState] = useState<State>(isTask && at < far ? 'shown' : 'open');
  const [tries, setTries] = useState(0);
  const [crossed, setCrossed] = useState<number[]>([]);

  /** Everything up to here is done, and it stays done when the class is left now. */
  const reach = (n: number, s = score) => {
    if (n <= far) return;
    setFar(n);
    bookmark(id, n, s.got, s.of);
  };
  const turn = (to: number) => {
    const p = forLang(pages[to]!, save.lang);
    setAt(to);
    setA(fresh(p, to < far));
    setState(to < far && p.t !== 'note' ? 'shown' : 'open');
    setTries(0);
    setCrossed([]);
    reach(to);
  };
  // In braces: newer browsers return a promise from scrollTo, and React would take it for a clean-up.
  useEffect(() => {
    top.current?.scrollTo({ top: 0 });
  }, [at, end]);

  const next = () => {
    if (at < pages.length - 1) return turn(at + 1);
    const [got, of] = [score.got, Math.max(1, score.of)];
    if (cls) attended(id, got, of);
    else graded(id, got, of);
    play('done');
    setEnd(true);
  };
  const settle = (points: number) => {
    if (at < far) return;
    const s = { got: score.got + points, of: score.of + 1 };
    setScore(s);
    reach(at + 1, s);
  };
  const check = () => {
    if (page.t === 'note') return;
    if (judge(page, a, save.lang) === 1) {
      play('good');
      setState('right');
      settle(tries === 0 ? 1 : tries === 1 ? 0.5 : 0);
      return;
    }
    play('bad');
    setState('wrong');
    setTries(tries + 1);
    if (a.k === 'pick') setCrossed([...crossed, a.i]);
    if (a.k === 'bug' && a.fix !== null) setCrossed([...crossed, a.fix]);
  };
  const reveal = () => {
    if (page.t === 'note') return;
    setA(best(page, save.lang));
    setState('shown');
    settle(0);
  };
  const change = (x: Answer) => {
    setA(x);
    if (state === 'wrong') setState('open');
  };

  if (end) {
    const pct = Math.round((score.got / Math.max(1, score.of)) * 100);
    return (
      <div className="page">
        <Bar title={title} onBack={onClose} icon="close" />
        <div className="scroll" ref={top}>
          <section className={`sheet ${cls ? 'binder' : 'lab'} finish`}>
            <Inu mood={pct >= 60 ? 'proud' : 'think'} cap size={120} />
            <h2>{cls ? 'Class dismissed' : 'Handed in'}</h2>
            <p>
              {pct}% right the first time.{' '}
              {pct >= 90 ? 'Did you do this before?' : pct >= 60 ? 'That will do nicely.' : 'The point is that you know it now. Do it once more tomorrow, and it stays.'}
            </p>
            {cls && (
              <>
                <h3>What to remember</h3>
                <ul>
                  {cls.keys.map((k) => (
                    <li key={k}>
                      <Rich t={k} />
                    </li>
                  ))}
                </ul>
                <p className="small">It is all in your notes, ready for the exam.</p>
              </>
            )}
          </section>
        </div>
        <footer className="foot">
          <Button kind="plain" onClick={onClose}>
            Done for now
          </Button>
          <Button onClick={onNext}>What is next?</Button>
        </footer>
      </div>
    );
  }

  const over = state === 'right' || state === 'shown';
  const runs = page.t === 'fill';
  return (
    <div className="page">
      <Bar title={title} onBack={onClose} icon="close" right={<span className="count">{at + 1}/{pages.length}</span>} />
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${((at + (over || !isTask ? 1 : 0)) / pages.length) * 100}%` }} />
      </div>
      <div className="scroll" ref={top}>
        <section className={`sheet ${test ? 'lab' : 'binder'}`} key={at}>
          {page.t === 'note' ? (
            <>
              <h2>{head(page.title, save.lang)}</h2>
              <Blocks blocks={page.blocks} />
            </>
          ) : (
            <TaskView task={page} a={a} set={change} state={state} crossed={crossed} />
          )}
        </section>
        {page.t !== 'note' && state !== 'open' && (
          <Says mood={state === 'right' ? 'proud' : state === 'wrong' ? 'think' : 'happy'}>
            {state === 'wrong' ? (
              <p>{tries < 2 ? (runs ? 'It runs, but look at what it prints. Not yet.' : 'Not quite. Have another look.') : 'Still not. Try once more, or let me show you.'}</p>
            ) : (
              <p>
                {state === 'right' && <strong>{tries ? 'Now it is right. ' : 'Right. '}</strong>}
                <Rich t={page.why} />
              </p>
            )}
          </Says>
        )}
      </div>
      <footer className="foot">
        {at > 0 && (
          <Button kind="plain" className="narrow" icon="back" aria-label="Previous page" onClick={() => turn(at - 1)} />
        )}
        {!isTask || over ? (
          <Button wide onClick={() => next()}>
            {at === pages.length - 1 ? 'Finish' : 'Next'}
          </Button>
        ) : (
          <>
            {state === 'wrong' && tries >= 2 && (
              <Button kind="plain" onClick={reveal}>
                Show me
              </Button>
            )}
            <Button wide kind="blue" icon={runs ? 'play' : undefined} disabled={!ready(page, a) || state === 'wrong'} onClick={check}>
              {runs ? 'Run it' : 'Check'}
            </Button>
          </>
        )}
      </footer>
    </div>
  );
}
