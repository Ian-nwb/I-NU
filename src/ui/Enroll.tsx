/** From nobody to student: five windows, like in real life, only without the line. */
import { useMemo, useRef, useState } from 'react';
import { blank, judge, ready, seeded, type Answer } from '../content/judge.ts';
import { FOP } from '../content/fop/index.ts';
import { LANG, ORDER } from '../content/words.ts';
import { change, newNumber, setPhoto, useSave, type Real } from '../state/save.ts';
import { START } from '../three/looks.ts';
import type { Look } from '../three/person.ts';
import { useBack } from './back.ts';
import { Bar, Button, Icon, Inu, Says } from './bits.tsx';
import { sealSvg } from './crest.ts';
import { IdCard } from './IdCard.tsx';
import { Booth, Maker } from './IdPhoto.tsx';
import { calm, confetti, flip } from './motion.ts';
import { play } from './sound.ts';
import { Table } from './Table.tsx';
import { TaskView } from './Tasks.tsx';

export function Gate({ onEnroll, onTransfer }: { onEnroll: () => void; onTransfer: () => void }) {
  const [opening, setOpening] = useState(false);
  const enter = (then: () => void) => {
    if (opening) return;
    play('gate');
    setOpening(true);
    setTimeout(then, calm() ? 0 : 900);
  };
  return (
    <div className={`gate${opening ? ' opening' : ''}`}>
      <Table />
      <i className="leaf l" aria-hidden="true" />
      <i className="leaf r" aria-hidden="true" />
      <svg className="buntings" viewBox="0 0 412 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {[0, 1].map((row) => (
          <g key={row} style={{ animationDelay: `${row * -1.3}s` }}>
            <path d={row ? 'M-10 6Q206 74 422 0' : 'M-10 -6Q100 46 206 14T422 12'} fill="none" stroke="#fff" strokeWidth="1.5" opacity=".7" />
            {Array.from({ length: 15 }, (_, i) => {
              const x = 4 + i * 29;
              const k = (x + 10) / 432;
              const y = row ? 6 * (1 - k) ** 2 + 148 * k * (1 - k) : x < 206 ? -6 * (1 - x / 206) ** 2 + 92 * (x / 206) * (1 - x / 206) + 14 * (x / 206) ** 2 : 14 * (1 - (x - 206) / 216) ** 2 - 36 * ((x - 206) / 216) * (1 - (x - 206) / 216) + 12 * ((x - 206) / 216) ** 2;
              return <path key={i} d={`M${x - 8} ${y}h16l-8 19z`} fill={['#f2b71f', '#e2434f', '#4f8df0', '#2fa866', '#ff8fb0', '#ffffff'][(i + row * 2) % 6]} />;
            })}
          </g>
        ))}
      </svg>
      <div className="front">
        <div className="seal" dangerouslySetInnerHTML={{ __html: sealSvg() }} />
        <h1>Ian-nwb University</h1>
        <p className="tag">Why pay for college?</p>
        <div className="stack">
          <Button wide onClick={() => enter(onEnroll)}>
            Enroll
          </Button>
          <Button wide kind="quiet" onClick={() => enter(onTransfer)}>
            I have a transfer code
          </Button>
        </div>
        <p className="small">A parody. Not connected with any real university. The lessons are real.</p>
      </div>
    </div>
  );
}

const PROGRAMS: [string, string | null][] = [
  ['BS Information Technology, Mobile and Web Applications', null],
  ['BS Business Administration, major in Group Chats', 'Full'],
  ['BS Civil Engineering, minor in Waiting for Cement', 'Full'],
  ['AB Overthinking', 'Full since 1998'],
];
const WHY = ['I want to build things', 'The tuition', 'My mother said so', 'For the ID'];
const BILL: [string, string][] = [
  ['Tuition, 96 units', 'at ₱0.00'],
  ['Laboratory fee', 'your own phone'],
  ['Library fee', 'the internet is right there'],
  ['Development fee', 'we develop you'],
  ['Aircon fee', 'open a window'],
  ['Miscellaneous', 'nobody knows'],
];

function Entrance({ lang, onDone }: { lang: Real; onDone: (credited: string[]) => void }) {
  const [seed] = useState(() => Date.now());
  const plan = useMemo(() => {
    const r = seeded(seed);
    return FOP.entrance!.map((e) => ({ cls: e.cls, tasks: e.tasks.map((t) => (typeof t === 'function' ? t(r) : t)) }));
  }, [seed]);
  const [started, setStarted] = useState(false);
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [credited, setCredited] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const task = plan[at[0]]?.tasks[at[1]];
  const [a, setA] = useState<Answer>(() => blank(plan[0]!.tasks[0]!));

  if (!started)
    return (
      <>
        <section className="sheet form">
          <h2>Entrance exam</h2>
          <p>Two questions for every class at the beginning. Get both right, and you may skip that class.</p>
          <p>The first class you do not know yet ends the exam. That is not failing. That is where you start.</p>
        </section>
        <Says>Never written a line of code? Then skip this. Class 1 begins with “what is a program”.</Says>
        <div className="stack">
          <Button wide onClick={() => setStarted(true)}>
            Take the exam
          </Button>
          <Button wide kind="plain" onClick={() => onDone([])}>
            Start from zero
          </Button>
        </div>
      </>
    );
  if (over || !task)
    return (
      <>
        <section className="sheet form finish">
          <Inu mood="proud" cap size={110} />
          <h2>{credited.length ? `You may skip ${credited.length === 1 ? 'class 1' : `classes 1 to ${credited.length}`}` : 'Welcome to class 1'}</h2>
          <p>{credited.length ? 'They count as attended. You can still go, and you should have a look at the deeper parts.' : 'Everybody in this building started there. Prof. Colonia too, but that was on paper.'}</p>
        </section>
        <div className="stack">
          <Button wide onClick={() => onDone(credited)}>
            Go on
          </Button>
        </div>
      </>
    );
  const hand = () => {
    const good = judge(task, a, lang) === 1;
    const go = (x: [number, number], c = credited) => {
      setAt(x);
      setCredited(c);
      const t = plan[x[0]]?.tasks[x[1]];
      if (t) setA(blank(t));
      else setOver(true);
    };
    if (!good) return (play('bad'), setOver(true));
    play('good');
    if (at[1] === 0) go([at[0], 1]);
    else go([at[0] + 1, 0], [...credited, plan[at[0]]!.cls]);
  };
  return (
    <>
      <section className="sheet pad" key={at.join()}>
        <TaskView task={task} a={a} set={setA} exam salt={seed} />
      </section>
      <div className="stack">
        <Button wide kind="blue" disabled={!ready(task, a)} onClick={hand}>
          Next
        </Button>
        <Button wide kind="quiet" onClick={() => setOver(true)}>
          I do not know this one
        </Button>
      </div>
    </>
  );
}

const TITLES = ['Application', 'Your language', 'Entrance exam', 'ID picture', 'Cashier'];
export function Enroll({ onOut, onIn }: { onOut: () => void; onIn: () => void }) {
  const save = useSave();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(save.name);
  const [why, setWhy] = useState('');
  const [lang, setLang] = useState<Real>(save.lang);
  const [credited, setCredited] = useState<string[]>([]);
  const [look, setLook] = useState<Look>(START);
  const [pic, setPic] = useState<'3d' | 'cam'>('3d');
  const [photo, setShot] = useState<string | null>(null);
  const [way, setWay] = useState<'ask' | 'cam' | '3d'>('ask');
  const [paid, setPaid] = useState(false);
  const [no] = useState(newNumber);
  const back = () => (step === 3 && way !== 'ask' ? setWay('ask') : step ? setStep(step - 1) : onOut());
  useBack(!paid, back);
  const tidy = name.trim().replace(/\s+/g, ' ');

  const pay = () => {
    play('cash');
    setTimeout(() => play('stamp'), 120);
    setPaid(true);
    setPhoto(photo);
    setTimeout(() => {
      setStep(5);
      play('cheer');
      confetti(110);
    }, 1300);
  };
  const enter = () => {
    change(() => ({ name: tidy, why, lang, credited, look, pic, no, enrolled: new Date().toISOString().slice(0, 10) }));
    onIn();
  };

  /** To the next window, with a stamp. */
  const scroll = useRef<HTMLDivElement>(null);
  const go = (n: number) => {
    flip(scroll.current?.querySelector<HTMLElement>('.sheet') ?? null);
    play('stamp');
    setStep(n);
  };
  return (
    <div className="page">
      <Table />
      <Bar title={step < 5 ? `Window ${step + 1}: ${TITLES[step]}` : 'Welcome to INU'} onBack={paid ? undefined : back} />
      {step < 5 && (
        <div className="progress" aria-hidden="true">
          <i style={{ width: `${((step + 1) / 5) * 100}%` }} />
        </div>
      )}
      <div className="scroll" ref={scroll} key={`${step}${way}`}>
        {step === 0 && (
          <>
            <section className="sheet form">
              <h2>Application for admission</h2>
              <label className="field">
                <span>Your name, the way it should stand on the diploma</span>
                <input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} autoComplete="name" enterKeyHint="done" />
              </label>
              <fieldset>
                <legend>Program</legend>
                {PROGRAMS.map(([p, full], i) => (
                  <label key={p} className={`pick${full ? ' full' : ''}`}>
                    <input type="radio" name="program" defaultChecked={!i} disabled={!!full} />
                    <span>{p}</span>
                    {full && <em>{full}</em>}
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>Why college?</legend>
                <div className="words">
                  {WHY.map((w) => (
                    <button key={w} type="button" className={`chip${why === w ? ' on' : ''}`} aria-pressed={why === w} onClick={() => (play('tap'), setWhy(w))}>
                      {w}
                    </button>
                  ))}
                </div>
              </fieldset>
            </section>
            <div className="stack">
              <Button wide disabled={!tidy} onClick={() => go(1)}>
                {tidy ? 'To window 2' : 'Fill in your name'}
              </Button>
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <p className="lead">All programming subjects will be taught in this language. The curriculum says Java. You may say something else, and change it later.</p>
            <div className="langs" role="radiogroup" aria-label="Language">
              {ORDER.map((l) => (
                <button key={l} type="button" role="radio" aria-checked={l === lang} className={l === lang ? 'on' : ''} onClick={() => (play('tap'), setLang(l))}>
                  <b>{LANG[l].name}</b>
                  <code>{LANG[l].hello}</code>
                  <span>{LANG[l].say}</span>
                </button>
              ))}
            </div>
            <Says>Web subjects stay with HTML, CSS and JavaScript, mobile subjects with Kotlin and Flutter. A browser does not care what you like.</Says>
            <div className="stack">
              <Button
                wide
                onClick={() => {
                  // The exam shows code, so the choice has to be known before.
                  change(() => ({ lang }));
                  go(2);
                }}
              >
                {LANG[lang].name} it is
              </Button>
            </div>
          </>
        )}
        {step === 2 && <Entrance lang={lang} onDone={(c) => (setCredited(c), go(3))} />}
        {step === 3 && way === 'ask' && (
          <>
            <p className="lead">Every student needs an ID. The guard will look at it, and so will you, for four years. Choose well.</p>
            <div className="ways">
              <button type="button" onClick={() => (play('tap'), setWay('cam'))}>
                <Icon n="camera" s={44} />
                <b>Use the camera</b>
                <span>Your real face, in the light of a school hallway</span>
              </button>
              <button type="button" onClick={() => (play('tap'), setWay('3d'))}>
                <Icon n="person" s={44} />
                <b>Build a character</b>
                <span>Skin, hair, face, clothes, in 3D</span>
              </button>
            </div>
            <p className="small center">You can change it any time at the registrar.</p>
          </>
        )}
        {step === 3 && way === 'cam' && (
          <Booth
            onMaker={() => setWay('3d')}
            onDone={(p) => {
              setShot(p);
              setPic('cam');
              setStep(4);
            }}
          />
        )}
        {step === 3 && way === '3d' && (
          <Maker
            look={look}
            onLook={setLook}
            onDone={() => {
              setPic('3d');
              setStep(4);
            }}
          />
        )}
        {step === 4 && (
          <>
            <section className="sheet form bill">
              <h2>Assessment</h2>
              <p>
                {tidy}
                <br />
                {no}
              </p>
              <table>
                <tbody>
                  {BILL.map(([x, n]) => (
                    <tr key={x}>
                      <th>
                        {x}
                        <small>{n}</small>
                      </th>
                      <td>₱0.00</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <td>₱0.00</td>
                  </tr>
                </tfoot>
              </table>
              {paid && <div className="stamp">Paid</div>}
            </section>
            <div className="stack">
              <Button wide disabled={paid} onClick={pay}>
                Pay ₱0.00 in full
              </Button>
              <Button wide kind="quiet" disabled={paid} onClick={pay}>
                Pay in four installments of ₱0.00
              </Button>
            </div>
          </>
        )}
        {step === 5 && (
          <div className="welcome">
            <IdCard print d={{ name: tidy, no, look, photo, pic }} />
            <p className="small center">Tap your ID to turn it around.</p>
            <div className="stack">
              <Button wide onClick={enter}>
                Go to campus
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
