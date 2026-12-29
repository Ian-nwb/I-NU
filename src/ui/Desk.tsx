/** The registrar: everything with a stamp on it. */
import { Fragment, useState, type ReactNode } from 'react';
import { CLASSES, COURSES, TAUGHT } from '../content/courses.ts';
import { IAN, SUBJECTS, TERMS } from '../content/curriculum.ts';
import { LANG, ORDER } from '../content/words.ts';
import { grade, gwa, points, remark, SCALE } from '../state/grades.ts';
import { change, dropOut, fromText, getSave, setPhoto, toText, usePhoto, useSave, type Real } from '../state/save.ts';
import { useBack } from './back.ts';
import { Bar, Button, Icon, Inu, Says, type IconName } from './bits.tsx';
import { Face } from './Campus.tsx';
import { Drawer, NEEDED, passed } from './Certificate.tsx';
import { useCopy } from './Code.tsx';
import { IdCard, useFace } from './IdCard.tsx';
import { Booth, Maker } from './IdPhoto.tsx';
import { play } from './sound.ts';

export type Counter = 'papers' | 'tor' | 'language' | 'picture' | 'transfer' | 'capstone' | 'settings' | 'about';
const LIST: [Counter, IconName, string, string][] = [
  ['tor', 'sheet', 'Transcript of records', 'Your grades, and what is still missing'],
  ['papers', 'medal', 'Certificates and diploma', 'One for every subject, and the big one'],
  ['picture', 'camera', 'New ID picture', 'Camera or 3D character'],
  ['language', 'swap', 'Shift to another language', 'Java today, Go tomorrow'],
  ['capstone', 'chat', 'Capstone', 'Talk to Ian'],
  ['transfer', 'out', 'Transfer credentials', 'Take your progress to another phone or to the website'],
  ['settings', 'gear', 'Settings', 'Day and night, music, sounds'],
  ['about', 'book', 'About', 'Who made this, and why'],
];

export function Desk({ onOpen }: { onOpen: (c: Counter) => void }) {
  const save = useSave();
  const photo = usePhoto();
  // The first year in which something is still missing.
  const year = NEEDED.find((s) => !passed(save, s.id))?.year;
  return (
    <>
      <Bar title="Registrar" />
      <div className="scroll">
        <IdCard d={{ ...save, photo }} sticker={year ? [['1st', '2nd', '3rd', '4th'][year - 1]!, 'year'] : ['Class', `${new Date(save.papers.degree ?? Date.now()).getFullYear()}`]} stripe={year ? 'Student' : 'Graduate'} />
        <div className="services">
          {LIST.map(([id, icon, name, about]) => (
            <button key={id} type="button" onClick={() => (play('tap'), onOpen(id))}>
              <Icon n={icon} />
              <span>
                <b>{name}</b>
                <small>{about}</small>
              </span>
              <Icon n="next" s={17} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

const Page = ({ title, onClose, children, foot }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) => (
  <div className="page">
    <Bar title={title} onBack={onClose} />
    <div className="scroll">{children}</div>
    {foot && <footer className="foot">{foot}</footer>}
  </div>
);

export function CounterPage({ id, onClose, onLeave }: { id: Counter; onClose: () => void; onLeave: () => void }) {
  useBack(true, onClose);
  switch (id) {
    case 'tor':
      return <Tor onClose={onClose} />;
    case 'papers':
      return (
        <Page title="Certificates and diploma" onClose={onClose}>
          <Drawer />
        </Page>
      );
    case 'language':
      return <Shift onClose={onClose} />;
    case 'picture':
      return <Picture onClose={onClose} />;
    case 'transfer':
      return <Transfer onClose={onClose} />;
    case 'capstone':
      return <Capstone onClose={onClose} />;
    case 'settings':
      return <Settings onClose={onClose} onLeave={onLeave} />;
    case 'about':
      return <About onClose={onClose} />;
  }
}

function Tor({ onClose }: { onClose: () => void }) {
  const save = useSave();
  const face = useFace({ ...save, photo: usePhoto() });
  const rows = SUBJECTS.filter((s) => s.id !== 'cap').map((s) => ({ s, g: COURSES.has(s.id) ? grade(save, COURSES.get(s.id)!) : null }));
  const finals = rows.map((r) => r.g?.final).filter((x): x is number => x != null);
  const passed = finals.filter((x) => points(x) !== 'R').length;
  return (
    <Page title="Transcript of records" onClose={onClose}>
      <section className="sheet form tor">
        <header>
          {face && <img src={face} alt="" />}
          <div>
            <h2>{save.name}</h2>
            <p>
              {save.no}
              <br />
              BSIT, Mobile and Web Applications
              <br />
              Enrolled {save.enrolled}
            </p>
          </div>
        </header>
        <div className="average">
          <div>
            <b>{gwa(finals) ?? '–'}</b>
            GWA
          </div>
          <div>
            <b>{passed * 3}</b>
            units earned
          </div>
          <div>
            <b>
              {passed}/{TAUGHT.length}
            </b>
            subjects
          </div>
        </div>
        <table>
          <tbody>
            {[1, 2, 3, 4].flatMap((year) =>
              [1, 2, 3].map((term) => {
                const list = rows.filter((r) => r.s.year === year && r.s.term === term);
                return (
                  !!list.length && (
                    <Fragment key={`${year}${term}`}>
                      <tr>
                        <th colSpan={2}>
                          Year {year}, {TERMS[term - 1]!.toLowerCase()}
                        </th>
                      </tr>
                      {list.map(({ s, g }) => (
                        <tr key={s.id}>
                          <td>
                            {s.title}
                            {g && g.soFar !== null && <small>{g.final === null ? `In progress, ${g.soFar}% so far` : `${remark(g.final)}, ${g.final}%`}</small>}
                          </td>
                          <td>{g?.final != null ? points(g.final) : g?.soFar != null ? 'INC' : '–'}</td>
                        </tr>
                      ))}
                    </Fragment>
                  )
                );
              }),
            )}
          </tbody>
        </table>
        <h3>How we count</h3>
        <table className="scale">
          <tbody>
            {SCALE.map(([from, p, name], i) => (
              <tr key={p}>
                <td>{p}</td>
                <td>{i ? (from ? `${from} to ${SCALE[i - 1]![0] - 1}%` : 'below 60%') : `${from} to 100%`}</td>
                <td>{name}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small">INC means incomplete: something is not handed in yet.</p>
        <p className="small">A parody. Not a real transcript, and good for nothing except your wall.</p>
      </section>
    </Page>
  );
}

function Shift({ onClose }: { onClose: () => void }) {
  const save = useSave();
  const [to, setTo] = useState<Real>(save.lang);
  return (
    <Page
      title="Shifting form"
      onClose={onClose}
      foot={
        <Button
          wide
          disabled={to === save.lang}
          onClick={() => {
            change((s) => ({ lang: to, shifts: s.shifts + 1 }));
            play('stamp');
            onClose();
          }}
        >
          {to === save.lang ? `You are in ${LANG[to].name}` : `Shift to ${LANG[to].name}`}
        </Button>
      }
    >
      <p className="lead">All notes, code and exams change to the new language. Your marks stay. In real life this takes two signatures and three weeks.</p>
      <div className="langs" role="radiogroup" aria-label="Language">
        {ORDER.map((l) => (
          <button key={l} type="button" role="radio" aria-checked={l === to} className={l === to ? 'on' : ''} onClick={() => (play('tap'), setTo(l))}>
            <b>{LANG[l].name}</b>
            <code>{LANG[l].hello}</code>
            <span>{LANG[l].say}</span>
          </button>
        ))}
      </div>
    </Page>
  );
}

function Picture({ onClose }: { onClose: () => void }) {
  const save = useSave();
  const [way, setWay] = useState<'ask' | 'cam' | '3d'>('ask');
  const [look, setLook] = useState(save.look);
  const back = () => (way === 'ask' ? onClose() : setWay('ask'));
  useBack(way !== 'ask', back);
  return (
    <Page title="New ID picture" onClose={back}>
      {way === 'ask' && (
        <div className="ways">
          <button type="button" onClick={() => (play('tap'), setWay('cam'))}>
            <Icon n="camera" s={44} />
            <b>Use the camera</b>
            <span>It will not be better than the last one</span>
          </button>
          <button type="button" onClick={() => (play('tap'), setWay('3d'))}>
            <Icon n="person" s={44} />
            <b>Change your character</b>
            <span>It also walks around on campus</span>
          </button>
        </div>
      )}
      {way === 'cam' && (
        <Booth
          onMaker={() => setWay('3d')}
          onDone={(p) => {
            setPhoto(p);
            change(() => ({ pic: 'cam' }));
            play('stamp');
            onClose();
          }}
        />
      )}
      {way === '3d' && (
        <Maker
          look={look}
          onLook={setLook}
          label="Print it on my ID"
          onDone={() => {
            change(() => ({ look, pic: '3d' }));
            play('stamp');
            onClose();
          }}
        />
      )}
    </Page>
  );
}

function Transfer({ onClose }: { onClose: () => void }) {
  const [copied, copy] = useCopy();
  return (
    <Page title="Transfer credentials" onClose={onClose}>
      <section className="sheet form">
        <h2>Take your progress with you</h2>
        <p>The phone and the website do not know about each other, because there is no server in between. This code carries everything: classes, marks, your character. Only the photo stays here.</p>
        <Button wide icon={copied ? 'check' : 'copy'} onClick={() => copy(toText())}>
          {copied ? 'Copied' : 'Copy my transfer code'}
        </Button>
        <p>Send it to yourself, and paste it on the other side.</p>
      </section>
      <Paste onDone={onClose} />
    </Page>
  );
}
export function Paste({ onDone }: { onDone: () => void }) {
  const [t, setT] = useState('');
  const [bad, setBad] = useState(false);
  return (
    <section className="sheet form">
      <h2>Bring your progress in</h2>
      {getSave().enrolled && <p>It replaces everything that is on this device now.</p>}
      <label className={`field${bad ? ' wrong' : ''}`}>
        <span>Transfer code</span>
        <textarea rows={4} value={t} onChange={(e) => (setT(e.target.value), setBad(false))} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      </label>
      {bad && <p className="error">This is not a complete transfer code. Copy it again, from the first to the last character.</p>}
      <Button
        wide
        kind="blue"
        disabled={!t.trim()}
        onClick={() => {
          if (fromText(t)) (play('stamp'), onDone());
          else (play('bad'), setBad(true));
        }}
      >
        Use this code
      </Button>
    </section>
  );
}

function Capstone({ onClose }: { onClose: () => void }) {
  return (
    <Page title="Capstone Project" onClose={onClose}>
      <section className="sheet binder">
        <h2>No module. A real person.</h2>
        <p>Everything else in this school runs by itself. This one does not. For your capstone you talk to Ian, the one who built all of this. He answers himself, by hand.</p>
        <h3>Before you write to him</h3>
        <ul>
          <li>What do you want to build, in two sentences?</li>
          <li>Who has the problem that it solves?</li>
          <li>What have you finished already, and where are you stuck?</li>
        </ul>
        <a className="btn main wide" href={IAN} target="_blank" rel="noreferrer">
          <Icon n="out" s={20} />
          Contact Ian on GitHub
        </a>
        <p className="small">This opens your browser. It is the only thing in this app that needs the internet.</p>
      </section>
      <Says>He is not a bot. He sleeps sometimes, so give him a day.</Says>
    </Page>
  );
}

function Settings({ onClose, onLeave }: { onClose: () => void; onLeave: () => void }) {
  const save = useSave();
  const [sure, setSure] = useState(false);
  return (
    <Page title="Settings" onClose={onClose}>
      <section className="card set">
        <h2>Light</h2>
        <div className="words" role="radiogroup" aria-label="Light">
          {(['auto', 'day', 'night'] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={save.theme === t} className={`chip${save.theme === t ? ' on' : ''}`} onClick={() => (play('tap'), change(() => ({ theme: t })))}>
              {{ auto: 'Like the phone', day: 'Day class', night: 'Night class' }[t]}
            </button>
          ))}
        </div>
        <h2>Noise</h2>
        <label className="check">
          <input type="checkbox" checked={save.music} onChange={(e) => change(() => ({ music: e.target.checked }))} />
          <span>Music</span>
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={save.sound}
            onChange={(e) => {
              change(() => ({ sound: e.target.checked }));
              play('bark');
            }}
          />
          <span>Sounds</span>
        </label>
      </section>
      <section className="card set">
        <h2>Drop out</h2>
        <p>Deletes everything on this device: your ID, your classes, your marks. There is no way back, except with a transfer code.</p>
        {sure ? (
          <div className="stack">
            <Button
              wide
              kind="blue"
              onClick={() => {
                dropOut();
                onLeave();
              }}
            >
              Yes, delete everything
            </Button>
            <Button wide kind="plain" onClick={() => setSure(false)}>
              No, I will stay
            </Button>
          </div>
        ) : (
          <Button wide kind="plain" onClick={() => setSure(true)}>
            Drop out
          </Button>
        )}
      </section>
    </Page>
  );
}

declare const VERSION: string;
/** Never broken in two at the hyphen. */
const Name = () => <span className="whole">Ian-nwb</span>;

function About({ onClose }: { onClose: () => void }) {
  const majors = SUBJECTS.length - 1;
  return (
    <Page title="About" onClose={onClose}>
      <section className="sheet binder about">
        <Inu cap size={120} mood="happy" />
        <h2>
          <Name /> University
        </h2>
        <p className="big">
          This game is made by <Name /> because the IT industry is dying.
        </p>
        <p>
          {TAUGHT.length} of {majors} subjects are open, with {CLASSES()} classes, for 0 pesos. Every program in the lessons was run with the real tools of all seven languages.
        </p>
        <p>The music and every sound were made for this app. The hymn has no words, because nobody would know them.</p>
        <h3>The small print</h3>
        <p>This is a parody. It is not connected with any real school. All professors and students are invented. You get no degree here, only the knowledge.</p>
        <p>It works without the internet. Nothing you do here leaves your device, and neither does your photo.</p>
        <p className="small">Version {VERSION}. Fonts: Besley, Atkinson Hyperlegible and Kalam, SIL Open Font License.</p>
      </section>
      <div className="prof card">
        <Face who="registrar" size={72} />
        <p>“If you have read this far, you are the first one since 1998.”</p>
      </div>
    </Page>
  );
}
