import { useEffect, useState } from 'react';
import { FOP } from '../content/fop/index.ts';
import { CANTEEN, type SceneT } from '../content/scenes.ts';
import { next } from '../state/grades.ts';
import { getSave, useSave } from '../state/save.ts';
import type { Place } from '../three/campus.ts';
import { Bar, Icon, type IconName } from './bits.tsx';
import { Campus, SceneView } from './Campus.tsx';
import { Classes, Notes, SubjectPage } from './Classes.tsx';
import { CounterPage, Desk, Paste, type Counter } from './Desk.tsx';
import { Enroll, Gate } from './Enroll.tsx';
import { Exam } from './Exam.tsx';
import { paintBars } from './bars.ts';
import { Player } from './Player.tsx';
import { play } from './sound.ts';
import { useBack } from './back.ts';

type Tab = 'campus' | 'classes' | 'notes' | 'desk';
type View = { v: 'subject'; id: string } | { v: 'item'; id: string } | { v: 'scene'; scene: SceneT } | { v: 'counter'; id: Counter };
const TABS: [Tab, IconName, string][] = [
  ['campus', 'campus', 'Campus'],
  ['classes', 'book', 'Classes'],
  ['notes', 'notes', 'Notes'],
  ['desk', 'id', 'Registrar'],
];

export function App() {
  const save = useSave();
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)');
    const f = () => setDark(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  const night = save.theme === 'night' || (save.theme === 'auto' && dark);
  useEffect(() => paintBars(night), [night]);
  const [door, setDoor] = useState<'gate' | 'enroll' | 'transfer'>('gate');

  if (!save.enrolled) {
    if (door === 'enroll') return <Enroll onOut={() => setDoor('gate')} onIn={() => setDoor('gate')} />;
    if (door === 'transfer') return <Return onClose={() => setDoor('gate')} />;
    return <Gate onEnroll={() => setDoor('enroll')} onTransfer={() => setDoor('transfer')} />;
  }
  return <Inside night={night} />;
}
function Return({ onClose }: { onClose: () => void }) {
  useBack(true, onClose);
  return (
    <div className="page">
      <Bar title="Transferee" onBack={onClose} />
      <div className="scroll">
        <Paste onDone={onClose} />
      </div>
    </div>
  );
}

function Inside({ night }: { night: boolean }) {
  const [tab, setTab] = useState<Tab>('campus');
  const [year, setYear] = useState(1);
  const [views, setViews] = useState<View[]>([]);
  const push = (v: View) => setViews((all) => [...all, v]);
  const pop = () => setViews((all) => all.slice(0, -1));
  useBack(tab !== 'campus' && !views.length, () => setTab('campus'));

  const item = (id: string) => push({ v: 'item', id });
  /** After a class or an exam: straight on to whatever comes next. */
  const onward = () => {
    const n = next(getSave(), FOP);
    setViews((all) => [...all.slice(0, -1), ...(n ? [{ v: 'item', id: n.id } as View] : [])]);
  };
  const place = (p: Place) => {
    if (typeof p === 'number') (setYear(p), setTab('classes'));
    else if (p === 'registrar') setTab('desk');
    else if (p === 'canteen') push({ v: 'scene', scene: CANTEEN });
    else push({ v: 'counter', id: 'capstone' });
  };
  const top = views.at(-1);
  return (
    <>
      <main className={`shell${top ? ' under' : ''}`} inert={!!top}>
        <div className="tab" hidden={tab !== 'campus'}>
          <Campus night={night} active={tab === 'campus' && !top} onItem={item} onScene={(scene) => push({ v: 'scene', scene })} onPlace={place} />
        </div>
        {tab === 'classes' && (
          <div className="tab">
            <Classes year={year} setYear={setYear} onSubject={(id) => push(id === 'cap' ? { v: 'counter', id: 'capstone' } : { v: 'subject', id })} />
          </div>
        )}
        {tab === 'notes' && (
          <div className="tab">
            <Notes onItem={item} />
          </div>
        )}
        {tab === 'desk' && (
          <div className="tab">
            <Desk onOpen={(id) => push({ v: 'counter', id })} />
          </div>
        )}
        <nav className="nav">
          {TABS.map(([id, icon, name]) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => (play('tap'), setTab(id))}>
              <Icon n={icon} s={23} />
              {name}
            </button>
          ))}
        </nav>
      </main>
      {views.map((v, i) => (
        <div key={`${i}${v.v}${'id' in v ? v.id : ''}`} className="over" hidden={i !== views.length - 1}>
          {v.v === 'subject' && <SubjectPage id={v.id} onClose={pop} onItem={item} />}
          {v.v === 'item' && (FOP.tests.find((t) => t.id === v.id)?.pool ? <Exam course={FOP} id={v.id} onClose={pop} onNext={onward} /> : <Player course={FOP} id={v.id} onClose={pop} onNext={onward} />)}
          {v.v === 'scene' && <SceneView scene={v.scene} onClose={pop} />}
          {v.v === 'counter' && <CounterPage id={v.id} onClose={pop} onLeave={() => setViews([])} />}
        </div>
      ))}
    </>
  );
}
