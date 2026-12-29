/** What everybody comes for in the end: a certificate for every subject that is passed, and the degree when there is nothing left. */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { createContext, useContext, useEffect, useState } from 'react';
import { CLASSES, COURSES } from '../content/courses.ts';
import { SUBJECT, SUBJECTS } from '../content/curriculum.ts';
import { grade, gwa, PASS, points, remark } from '../state/grades.ts';
import { change, usePhoto, useSave, type Save } from '../state/save.ts';
import { photo as order } from '../three/studio.ts';
import { useBack } from './back.ts';
import { Bar, Button, Icon, Inu } from './bits.tsx';
import { Face } from './Campus.tsx';
import { confetti, puff } from './motion.ts';
import { drawSheet } from './paper.ts';
import { useShot } from './Photo.tsx';
import { play, useSong } from './sound.ts';

/** Opens a paper from anywhere: the id of a subject, "degree", or "stage" for the ceremony. */
export const Papers = createContext<(id: string) => void>(() => undefined);

export const NEEDED = SUBJECTS.filter((s) => s.id !== 'cap');
export const final = (s: Save, id: string): number | null => {
  const c = COURSES.get(id);
  return c ? grade(s, c).final : null;
};
export const passed = (s: Save, id: string): boolean => (final(s, id) ?? 0) >= PASS;
export const graduated = (s: Save): boolean => NEEDED.every((x) => passed(s, x.id));
const honors = (g: number): string | undefined => (g >= 3.8 ? 'Summa cum laude' : g >= 3.6 ? 'Magna cum laude' : g >= 3.4 ? 'Cum laude' : undefined);

/** Our own small plugin, see mobile/java. */
const Picture = registerPlugin<{ save(o: { name: string; data: string }): Promise<void>; share(o: { name: string; data: string; title: string }): Promise<void> }>('Picture');
const phone = Capacitor.isNativePlatform();

async function keep(url: string, name: string): Promise<boolean> {
  try {
    if (phone) await Picture.save({ name, data: url.slice(url.indexOf(',') + 1) });
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(await (await fetch(url)).blob());
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    return true;
  } catch {
    return false;
  }
}
/** Browsers on phones can share files too, those on computers mostly cannot. */
const shares = phone || !!(matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [new File([''], 'x.png', { type: 'image/png' })] }));
async function share(url: string, name: string): Promise<boolean> {
  try {
    if (phone) await Picture.share({ name, data: url.slice(url.indexOf(',') + 1), title: 'Show it to your mother' });
    else await navigator.share({ files: [new File([await (await fetch(url)).blob()], name, { type: 'image/png' })] });
    return true;
  } catch (e) {
    // Closing the list of apps again is not a mistake.
    return e instanceof Error && /abort|cancel/i.test(`${e.name} ${e.message}`);
  }
}

export function Certificate({ id, onClose }: { id: string; onClose: () => void }) {
  const save = useSave();
  const photo = usePhoto();
  const [url, setUrl] = useState('');
  const [turned, setTurned] = useState(false);
  const [told, setTold] = useState<'saved' | 'bad' | null>(null);
  const file = `ian-nwb-university-${id === 'degree' ? 'diploma' : id}.png`;
  useBack(true, () => (turned ? setTurned(false) : onClose()));
  useSong('anthem', 0.8, 3);
  const degree = id === 'degree';
  const all = NEEDED.map((s) => final(save, s.id)).filter((x): x is number => x !== null);
  const course = COURSES.get(id);
  const title = degree ? 'Your diploma' : 'Your certificate';
  useEffect(() => {
    let gone = false;
    const average = gwa(all) ?? '';
    const f = final(save, id) ?? 0;
    const date = new Date(save.papers[id] ?? Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    if (!save.papers[id]) change((s) => ({ papers: { ...s.papers, [id]: Date.now() } }));
    const [picture, never] = save.pic === 'cam' && photo ? [Promise.resolve(photo), () => undefined] : order({ ...save.look, wear: 'toga', extra: save.look.extra.filter((x) => x === 'glasses' || x === 'beard'), face: 4 }, { w: 480, h: 600 });
    void picture.then((me) => drawSheet({
      kind: degree ? 'diploma' : 'certificate',
      name: save.name,
      what: degree ? 'BSIT' : SUBJECT.get(id)!.title,
      grade: degree ? average : `${points(f)}, ${remark(f).toLowerCase()}`,
      honors: degree ? honors(Number(average)) : undefined,
      date,
      no: `${save.no}${degree ? '' : `-${id.toUpperCase()}`}`,
      prof: degree ? 'Ian-nwb' : course!.prof.name,
      photo: me,
      subjects: NEEDED.length,
      classes: degree ? CLASSES() : course!.classes.length,
    })).then((u) => {
      if (gone) return;
      setUrl(u);
      play('stamp');
      setTimeout(() => (play('pop'), confetti(80)), 380);
    });
    return () => {
      gone = true;
      never();
    };
  }, [id]);
  return (
    <div className="page certificate">
      <Bar title={title} onBack={onClose} icon="close" />
      <div className="scroll">
        {url ? (
          <button type="button" className="parchment" onClick={() => (play('page'), setTurned(true))} aria-label="Show it big">
            <img src={url} alt={`${title}: ${save.name}, ${degree ? 'Bachelor of Science in Information Technology' : SUBJECT.get(id)!.title}. A parody, not an academic credential.`} />
          </button>
        ) : (
          <div className="card finish">
            <Inu does="dance" size={90} />
            <p>The registrar is looking for the good paper…</p>
          </div>
        )}
        <p className="small center">Tap it to see it big. It is a parody: it says so at the bottom, so nobody gets the wrong idea.</p>
        {told === 'saved' && <p className="card">{phone ? 'Saved. Look for the album “Ian-nwb University” in your gallery.' : 'Saved to your downloads.'}</p>}
        {told === 'bad' && <p className="card">This phone did not let the picture out. Tap it to see it big, and take a screenshot.</p>}
      </div>
      <footer className="foot">
        {shares && (
          <Button kind="plain" icon="out" disabled={!url} onClick={() => void share(url, file).then((ok) => !ok && setTold('bad'))}>
            Share
          </Button>
        )}
        <Button wide icon="check" disabled={!url} onClick={() => void keep(url, file).then((ok) => (ok && play('stamp'), setTold(ok ? 'saved' : 'bad')))}>
          Save the picture
        </Button>
      </footer>
      {turned && (
        <button type="button" className="turned" onClick={() => (play('page'), setTurned(false))} aria-label="Close">
          <img src={url} alt="" />
        </button>
      )}
    </div>
  );
}

/** Everything that was earned, and what is still missing for the degree. */
export function Drawer() {
  const save = useSave();
  const open = useContext(Papers);
  const mine = NEEDED.filter((s) => passed(save, s.id));
  const done = graduated(save);
  return (
    <>
      <section className={`card degree${done ? ' done' : ''}`}>
        <Inu cap size={76} mood={done ? 'proud' : 'happy'} />
        <div>
          <h2>{done ? 'Your diploma is ready' : 'The diploma'}</h2>
          <p>{done ? 'All subjects passed. Come up on the stage.' : `You get it when all ${NEEDED.length} subjects are passed. ${mine.length ? `${mine.length} down, ${NEEDED.length - mine.length} to go.` : 'The first one is the hardest.'}`}</p>
          <div className="meter">
            <i style={{ width: `${(mine.length / NEEDED.length) * 100}%` }} />
          </div>
        </div>
      </section>
      {done && (
        <div className="stack">
          <Button wide onClick={() => open(save.papers.degree ? 'degree' : 'stage')}>
            {save.papers.degree ? 'See my diploma' : 'Walk up on the stage'}
          </Button>
          {save.papers.degree && (
            <Button wide kind="plain" onClick={() => open('stage')}>
              Graduate once more
            </Button>
          )}
        </div>
      )}
      <h2 className="on-desk title">Certificates</h2>
      {!mine.length && <p className="card">None yet. Every subject that you pass gives you one, with your name, your grade and the paw of the dean.</p>}
      <div className="services">
        {mine.map((s) => (
          <button key={s.id} type="button" onClick={() => (play('page'), open(s.id))}>
            <Icon n="sheet" />
            <span>
              <b>{s.title}</b>
              <small>
                {points(final(save, s.id)!)}, {remark(final(save, s.id)!).toLowerCase()}
              </small>
            </span>
            <Icon n="next" s={17} />
          </button>
        ))}
      </div>
    </>
  );
}

/** Graduation. Somebody calls a name, and somebody walks. */
export function Stage({ onClose }: { onClose: () => void }) {
  const save = useSave();
  const open = useContext(Papers);
  const [act, setAct] = useState(0);
  useBack(true, onClose);
  useSong('anthem', 1, 3);
  const me = useShot({ ...save.look, wear: 'toga', face: 4, extra: save.look.extra.filter((x) => x === 'glasses' || x === 'beard') }, { w: 520, h: 640, close: 0.86 });
  const g = gwa(NEEDED.map((s) => final(save, s.id) ?? 0)) ?? '1.00';
  const next = () => {
    if (act === 0) (play('gate'), setAct(1), setTimeout(() => play('whistle'), 700));
    if (act === 1) {
      setAct(2);
      play('cheer');
      confetti(150);
      setTimeout(() => confetti(120), 1100);
      setTimeout(() => play('bark'), 1300);
    }
    if (act === 2) open('degree');
  };
  return (
    <div className={`page stageplay act${act}`}>
      <div className="theater" onClick={(e) => act === 2 && puff(['Congrats!', '♥', 'Anak ko yan!', 'Sana all'][Math.floor(Math.random() * 4)]!, e.clientX, e.clientY)}>
        <div className="crowd left">
          <Face who="registrar" size={86} />
          <Face who="colonia" size={86} />
        </div>
        <div className="crowd right">
          <Face who="kaye" size={76} />
          <Face who="jomar" size={76} />
          <Face who="bea" size={76} />
          <Face who="dodong" size={76} />
        </div>
        {act > 0 && me && <img className="hero" src={me} alt={`${save.name}, in a toga`} />}
        {act > 0 && (
          <span className="dean">
            <Inu cap size={104} mood="proud" does={act === 2 ? 'dance' : undefined} />
          </span>
        )}
        <i className="floor" aria-hidden="true" />
        <i className="leaf l" aria-hidden="true" />
        <i className="leaf r" aria-hidden="true" />
        {act === 0 && (
          <div className="call">
            <h1>Graduation</h1>
            <p>Your mother has been crying since the parking lot.</p>
          </div>
        )}
      </div>
      <section className="sheet form caption">
        {act === 0 && <p>Fix your cap. The tassel goes on the right side. The other right.</p>}
        {act === 1 && (
          <p className="big">
            “{save.name}, Bachelor of Science in Information Technology, Mobile and Web Applications{honors(Number(g)) ? `, ${honors(Number(g))!.toLowerCase()}` : ''}!”
          </p>
        )}
        {act === 2 && (
          <p className="big">
            {NEEDED.length} subjects. {CLASSES()} classes. 0 pesos. You did that.
          </p>
        )}
        <Button wide onClick={next}>
          {['Open the curtain', 'Walk', 'Get my diploma'][act]}
        </Button>
        {act === 0 && (
          <Button wide kind="quiet" onClick={onClose}>
            Not yet
          </Button>
        )}
      </section>
    </div>
  );
}
