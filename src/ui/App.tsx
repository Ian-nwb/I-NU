import { useEffect, useRef, useState } from 'react';
import { courseOf, load, useCourses } from '../content/courses.ts';
import type { PlaceId } from '../content/places.ts';
import type { SceneT } from '../content/scenes.ts';
import { next } from '../state/grades.ts';
import { change, getSave, useSave } from '../state/save.ts';
import type { Place } from '../three/campus.ts';
import { Bar, Icon, Shield, type IconName } from './bits.tsx';
import { Campus, SceneView } from './Campus.tsx';
import { Certificate, Papers, Stage } from './Certificate.tsx';
import { Classes, Notes, SubjectPage } from './Classes.tsx';
import { CounterPage, Desk, Paste, type Counter } from './Desk.tsx';
import { Enroll, Gate } from './Enroll.tsx';
import { Exam } from './Exam.tsx';
import { paintBars } from './bars.ts';
import { openCover } from './motion.ts';
import { PlaceView } from './Place.tsx';
import { Player } from './Player.tsx';
import { play, useSong } from './sound.ts';
import { Table } from './Table.tsx';
import { Tambay } from './Tambay.tsx';
import { useBack } from './back.ts';

type Tab = 'campus' | 'classes' | 'tambay' | 'notes' | 'desk';
type View = { v: 'subject'; id: string } | { v: 'paper'; id: string } | { v: 'item'; id: string } | { v: 'scene'; scene: SceneT } | { v: 'place'; id: PlaceId; first?: string } | { v: 'counter'; id: Counter };
const TABS: [Tab, IconName, string][] = [
  ['campus', 'campus', 'Campus'],
  ['classes', 'book', 'Classes'],
  ['tambay', 'talk', 'Tambay'],
  ['notes', 'notes', 'Notes'],
  ['desk', 'id', 'Registrar'],
];

export function App() {
  const save = useSave();
  const ready = useCourses();
  useEffect(() => void load(), []);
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
  const [came, setCame] = useState(false);
  useSong(!save.enrolled && door === 'gate' ? 'anthem' : night ? 'night' : 'campus', 1, 0);

  if (!save.enrolled) {
    if (door === 'enroll' && ready) return <Enroll onOut={() => setDoor('gate')} onIn={() => (setCame(true), setDoor('gate'))} />;
    if (door === 'transfer') return <Return onClose={() => setDoor('gate')} />;
    return <Gate onEnroll={() => setDoor('enroll')} onTransfer={() => setDoor('transfer')} />;
  }
  if (!ready)
    return (
      <div className="wait">
        <Shield size={150} />
      </div>
    );
  return <Inside night={night} fresh={came} />;
}
function Return({ onClose }: { onClose: () => void }) {
  useBack(true, onClose);
  return (
    <div className="page">
      <Table />
      <Bar title="Transferee" onBack={onClose} />
      <div className="scroll">
        <Paste onDone={onClose} />
      </div>
    </div>
  );
}

function Inside({ night }: { night: boolean; fresh: boolean }) {
  const [tab, setTab] = useState<Tab>('campus');
  const [year, setYear] = useState(1);
  const [views, setViews] = useState<View[]>([]);
  const push = (v: View) => setViews((all) => [...all, v]);
  const pop = () => setViews((all) => all.slice(0, -1));
  useBack(tab !== 'campus' && !views.length, () => setTab('campus'));
  const at = TABS.findIndex(([t]) => t === tab);
  const nav = useRef<HTMLElement>(null);

  const item = (id: string) => {
    // Whoever opens a class has this subject on the desk from now on.
    const c = courseOf(id).id;
    if (getSave().at !== c) change(() => ({ at: c }));
    push({ v: 'item', id });
  };
  const subject = (id: string, el?: HTMLElement | null) => {
    if (el) (openCover(el), play('page', 0.8));
    push(id === 'cap' ? { v: 'counter', id: 'capstone' } : { v: 'subject', id });
  };
  /** After a class or an exam: straight on to whatever comes next in this subject. */
  const onward = (from: string) => {
    const n = next(getSave(), courseOf(from));
    setViews((all) => [...all.slice(0, -1), ...(n ? [{ v: 'item', id: n.id } as View] : [])]);
  };
  const place = (p: Place) => {
    if (typeof p === 'number') (setYear(p), setTab('classes'));
    else if (p === 'registrar') setTab('desk');
    else if (p === 'roof') push({ v: 'counter', id: 'capstone' });
    else push({ v: 'place', id: p });
  };
  /** The diploma takes the place of the stage. Going back from it does not lead to a second graduation. */
  const paper = (id: string) => setViews((all) => [...all.filter((v) => v.v !== 'paper'), { v: 'paper', id }]);
  const top = views.at(-1);
  return (
    <Papers value={paper}>
      <Table />
      <main className={`shell${top ? ' under' : ''}`} inert={!!top}>
        <div className="tab" hidden={tab !== 'campus'}>
          <Campus night={night} active={tab === 'campus' && !top} onItem={item} onSubject={subject} onScene={(scene) => push({ v: 'scene', scene })} onPlace={place} onMeet={(id, first) => push({ v: 'place', id, first })} />
        </div>
        {tab === 'classes' && (
          <div className="tab">
            <Classes year={year} setYear={setYear} onSubject={subject} />
          </div>
        )}
        {tab === 'tambay' && (
          <div className="tab">
            <Tambay night={night} onPlace={(id, first) => push({ v: 'place', id, first })} />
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
        <nav className="nav" ref={nav} style={{ '--at': at } as React.CSSProperties}>
          <i className="spot" aria-hidden="true" />
          {TABS.map(([id, icon, name]) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => (tab !== id && play('page', 1.25), setTab(id))}>
              <Icon n={icon} s={24} />
              {name}
            </button>
          ))}
        </nav>
      </main>
      {views.map((v, i) => (
        <div key={`${i}${v.v}${'id' in v ? v.id : ''}`} className={`over ${v.v}`} hidden={i !== views.length - 1}>
          <Table />
          {v.v === 'subject' && <SubjectPage id={v.id} onClose={pop} onItem={item} />}
          {v.v === 'item' && (courseOf(v.id).tests.find((t) => t.id === v.id)?.pool ? <Exam course={courseOf(v.id)} id={v.id} onClose={pop} onNext={() => onward(v.id)} /> : <Player course={courseOf(v.id)} id={v.id} night={night} onClose={pop} onNext={() => onward(v.id)} />)}
          {v.v === 'paper' && (v.id === 'stage' ? <Stage onClose={pop} /> : <Certificate id={v.id} onClose={pop} />)}
          {v.v === 'scene' && <SceneView scene={v.scene} onClose={pop} />}
          {v.v === 'place' && <PlaceView id={v.id} first={v.first} night={night} active={i === views.length - 1} onClose={pop} onItem={item} />}
          {v.v === 'counter' && <CounterPage id={v.id} onClose={pop} onLeave={() => setViews([])} />}
        </div>
      ))}
    </Papers>
  );
}
