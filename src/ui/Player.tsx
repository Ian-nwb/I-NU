/** Goes through a class, a lab or the project, page by page. */
import { useEffect, useRef, useState } from 'react';
import { best, blank, judge, ready, type Answer } from '../content/judge.ts';
import { forLang, type Course, type Note, type Page, type Task } from '../content/types.ts';
import { head, say } from '../content/words.ts';
import { attended, bookmark, getSave, graded, useSave } from '../state/save.ts';
import { next as following } from '../state/grades.ts';
import { portrait } from '../three/studio.ts';
import { useBack } from './back.ts';
import { Bar, Button, Count, Inu, Pen, Rich, Says } from './bits.tsx';
import { Blocks } from './Blocks.tsx';
import { Finale } from './Finale.tsx';
import { confetti, flip } from './motion.ts';
import { play, useSong } from './sound.ts';
import { TaskView, type State } from './Tasks.tsx';

/** What professors say while everybody is still looking for a chair. */
const WORDS = ['Phones away. Except for this one.', 'Late again? I mean everybody.', 'Get your notes out. This will be on the exam.', 'Who can tell me what we did last time? Nobody? Good.', 'You at the back. Yes, you. In front, please.', 'This is the class that people understand years later. You get it today.', 'Is the aircon on? No? Then we learn fast.', 'Questions are free. Silence costs points.', 'I will only say this once. It is written down anyway.'];

export function Player({ course, id, night, onClose, onNext }: { course: Course; id: string; night: boolean; onClose: () => void; onNext: () => void }) {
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
  const sheet = useRef<HTMLElement>(null);
  /** Before the first page the title stands on the board. */
  const [board, setBoard] = useState(far === 0);
  /** This was the last thing that was missing in this subject. */
  const [last, setLast] = useState(false);
  useBack(true, onClose);
  useSong(night ? 'night' : 'campus', 0.5, 1);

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
    flip(sheet.current, to < at);
    play('page');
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
    // A yellow marker goes over what matters, as soon as it can be seen.
    const seen = new IntersectionObserver((all) =>
      all
        .filter((x) => x.isIntersecting)
        .forEach((x, i) => {
          (x.target as HTMLElement).style.setProperty('--wait', `${0.45 + i * 0.3}s`);
          x.target.classList.add('lit');
          seen.unobserve(x.target);
        }),
    );
    sheet.current?.querySelectorAll('p strong, li strong').forEach((x) => seen.observe(x));
    return () => seen.disconnect();
  }, [at, end, board]);

  const next = () => {
    if (at < pages.length - 1) return turn(at + 1);
    const [got, of] = [score.got, Math.max(1, score.of)];
    const before = following(getSave(), course);
    if (cls) attended(id, got, of);
    else graded(id, got, of);
    flip(sheet.current);
    play(cls ? 'bell' : 'cheer');
    if (got / of >= 0.6) setTimeout(() => confetti(got / of >= 0.9 ? 120 : 70), 250);
    setLast(before !== null && following(getSave(), course) === null);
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
      settle(tries === 0 && !((a.k === 'typed' || a.k === 'wrote') && a.help) ? 1 : tries <= 1 ? 0.5 : 0);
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
            <Inu mood={pct >= 60 ? 'proud' : 'think'} cap size={120} does={pct >= 60 ? 'dance' : 'tilt'} />
            <h2>{cls ? 'Class dismissed' : 'Handed in'}</h2>
            <p>
              <strong>
                <Count to={pct} />%
              </strong>{' '}
              right the first time.{' '}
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
          {last && <Finale course={course} />}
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

  if (board)
    return (
      <div className="page">
        <Bar title={title} onBack={onClose} icon="close" />
        <div className="scroll front">
          <section className="chalkboard">
            <h2>{title}</h2>
            <p>{cls ? `After this you can ${say(cls.goal, save.lang)}.` : head(test!.about, save.lang)}</p>
            <i className="tray" aria-hidden="true" />
          </section>
          <div className="podium">
            <img src={portrait(course.prof.look, { w: 420, h: 460, close: 1, turn: 0.28 })} alt="" />
            <p className="bubble">{WORDS[(course.classes.indexOf(cls!) + course.id.length + WORDS.length) % WORDS.length]}</p>
          </div>
        </div>
        <footer className="foot">
          <Button wide onClick={() => (play('page'), setBoard(false))}>
            {cls ? 'Sit down' : 'Start'}
          </Button>
        </footer>
      </div>
    );

  const over = state === 'right' || state === 'shown';
  const runs = page.t === 'fill';
  return (
    <div className="page">
      <Bar title={title} onBack={onClose} icon="close" right={<span className="count">{at + 1}/{pages.length}</span>} />
      <div className="progress pencil" aria-hidden="true">
        <i style={{ width: `${((at + (over || !isTask ? 1 : 0)) / pages.length) * 100}%` }} />
      </div>
      <div className="scroll" ref={top}>
        <section ref={sheet} className={`sheet ${test ? 'lab' : 'binder'}${state === 'wrong' ? ' shake' : ''}${state === 'right' ? ' yes' : ''}`} key={at}>
          {page.t === 'note' ? (
            <>
              <h2>{head(page.title, save.lang)}</h2>
              <Blocks blocks={page.blocks} />
            </>
          ) : (
            <TaskView task={page} a={a} set={change} state={state} crossed={crossed} />
          )}
          {state === 'right' && <Pen ok />}
          {state === 'wrong' && <Pen key={tries} ok={false} />}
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
