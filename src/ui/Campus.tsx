import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { COURSES, itemOf, TAUGHT } from '../content/courses.ts';
import { SUBJECT } from '../content/curriculum.ts';
import { NAMES, SCENES, type Choice, type SceneT } from '../content/scenes.ts';
import type { Course } from '../content/types.ts';
import { head, say } from '../content/words.ts';
import { next, PASS } from '../state/grades.ts';
import { change, useSave, type Save } from '../state/save.ts';
import { Campus as World, type Pet, type Place } from '../three/campus.ts';
import { PEOPLE } from '../three/looks.ts';
import type { Look } from '../three/person.ts';
import { portrait } from '../three/studio.ts';
import { useBack } from './back.ts';
import { Bar, Button, Icon, Inu } from './bits.tsx';
import { NEEDED, Papers, passed } from './Certificate.tsx';
import { puff } from './motion.ts';
import { play, type Fx } from './sound.ts';

/** The scene that is waiting. One after every class. */
export const waiting = (s: Pick<Save, 'classes' | 'scenes'>): SceneT | null => {
  const n = Object.keys(s.classes).length;
  return SCENES.find((x) => x.after <= n && s.scenes[x.id] === undefined) ?? null;
};
/** The subject on the desk, or the first one that is not finished yet. */
export const current = (s: Save): Course | null => {
  const at = COURSES.get(s.at);
  if (at && next(s, at)) return at;
  const from = at ? TAUGHT.indexOf(at) : 0;
  return [...TAUGHT.slice(from), ...TAUGHT.slice(0, from)].find((c) => next(s, c)) ?? null;
};

/** What animals and vehicles have to say. */
const NOISE: Record<Pet, [Fx, string[]]> = {
  inu: ['bark', ['Arf!', 'Aral muna!', '♥']],
  cat: ['meow', ['Miming', '♥', 'Pspsps']],
  jeep: ['horn', ['Para po!', 'Bayad po!', 'Isa pa, isa pa!']],
  cart: ['cash', ['Kikiam!', 'Three pesos each', 'Suka or sweet?']],
};
let arrived = false;

export function Campus({ night, active, onItem, onSubject, onScene, onPlace }: { night: boolean; active: boolean; onItem: (id: string) => void; onSubject: (id: string) => void; onScene: (s: SceneT) => void; onPlace: (p: Place) => void }) {
  const save = useSave();
  const canvas = useRef<HTMLCanvasElement>(null);
  const papers = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const [flat, setFlat] = useState(false);
  const place = useRef(onPlace);
  place.current = onPlace;
  const paper = useContext(Papers);
  const course = current(save);
  const year = course ? SUBJECT.get(course.id)!.year : 4;
  /** Handed in is not the same as passed. */
  const again = course ? undefined : NEEDED.find((s) => !passed(save, s.id));
  useEffect(() => {
    try {
      world.current = new World(canvas.current!, {
        look: save.look,
        year,
        night,
        arrive: !arrived,
        onPlace: (p) => (play('tap'), place.current(p)),
        onPet: (p, x, y) => {
          const [noise, words] = NOISE[p];
          play(noise);
          puff(words[Math.floor(Math.random() * words.length)]!, x, y);
        },
      });
      arrived = true;
    } catch {
      return setFlat(true);
    }
    const fit = () => world.current?.leave(6, papers.current?.offsetHeight ?? 0);
    const o = new ResizeObserver(fit);
    if (papers.current) o.observe(papers.current);
    fit();
    return () => (o.disconnect(), world.current?.dispose(), void (world.current = null));
  }, [night, save.look, year]);
  useEffect(() => {
    world.current?.pause(!active);
  }, [active, night, save.look, year]);

  const it = course && next(save, course);
  const item = it && itemOf(course, it.id);
  const all = course?.classes.length ?? 1;
  const scene = waiting(save);
  const hour = new Date().getHours();
  const time = night ? 'night' : hour < 8 ? 'dawn' : hour >= 16 && hour < 19 ? 'dusk' : 'day';
  return (
    <div className={`campus ${time}`}>
      <Bar
        title={`${hour < 11 ? 'Good morning' : hour < 13 ? 'Good noon' : hour < 18 ? 'Good afternoon' : 'Good evening'}, ${save.name.split(' ')[0]}`}
        right={
          <button type="button" className="ib last" aria-pressed={save.music} aria-label={save.music ? 'Music off' : 'Music on'} onClick={() => change((s) => ({ music: !s.music }))}>
            <Icon n={save.music ? 'music' : 'mute'} s={22} />
          </button>
        }
      />
      <div className="sky">
        <canvas ref={canvas} hidden={flat} aria-label="The campus. Every floor is a year. Tap a floor to see its subjects." />
        {flat && <Inu cap size={160} />}
        <div className="today" ref={papers}>
          {scene && (
            <button type="button" className="event" onClick={() => (play('tap'), onScene(scene))}>
              <Face who={scene.lines[0]![0]} size={50} />
              <span>
                <b>{scene.title}</b>
                {scene.where}
              </span>
            </button>
          )}
          {course && it && item ? (
            <section className="slip">
              <button type="button" className="about" onClick={() => (play('tap'), onSubject(course.id))}>
                {SUBJECT.get(course.id)!.title}
              </button>
              <h2>{head(item.title, save.lang)}</h2>
              <p>{it.k === 'class' ? `Class ${course.classes.findIndex((c) => c.id === it.id) + 1} of ${all}. After this you can ${say((item as { goal: string }).goal, save.lang)}.` : head((item as { about: string }).about, save.lang)}</p>
              <Button wide onClick={() => onItem(it.id)}>
                {save.open[it.id] ? 'Go on where you stopped' : it.k === 'class' ? 'Go to class' : 'Get it over with'}
              </Button>
            </section>
          ) : again ? (
            <section className="slip">
              <h2>Nearly</h2>
              <p>Everything is handed in, but one subject is below {PASS} percent: {again.title}. Take its exams once more. Only the best try counts.</p>
              <Button wide onClick={() => onSubject(again.id)}>
                Have another look
              </Button>
            </section>
          ) : !save.papers.degree ? (
            <section className="slip">
              <h2>That was the last one</h2>
              <p>All {NEEDED.length} subjects passed. Your mother has been sitting in the first row since six, with a fan and a fully charged phone.</p>
              <Button wide onClick={() => paper('stage')}>
                Walk up on the stage
              </Button>
            </section>
          ) : (
            <section className="slip">
              <h2>Everything is handed in</h2>
              <p>There is nothing left that a teacher without a pulse can give you. Now go and build something, and tell Ian about it.</p>
              <Button wide onClick={() => onPlace('roof')}>
                To the capstone
              </Button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export const Face = ({ who, look, size = 64 }: { who?: keyof typeof NAMES; look?: Look; size?: number }) =>
  who === 'inu' ? <Inu size={size} /> : <img className="face" src={portrait(look ?? PEOPLE[who as keyof typeof PEOPLE], { w: 160, h: 160, close: 1.12 })} width={size} height={size} alt="" />;

/** Words that appear one after the other, as if somebody was saying them. */
function Spoken({ t, onDone }: { t: string; onDone?: () => void }) {
  const words = useMemo(() => t.split(' '), [t]);
  return (
    <p className="spoken" onAnimationEnd={(e) => (e.target as HTMLElement).dataset.last && onDone?.()}>
      {words.map((w, i) => (
        <span key={i} style={{ animationDelay: `${i * 42}ms` }} data-last={i === words.length - 1 || undefined}>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}

export function SceneView({ scene, onClose }: { scene: SceneT; onClose: () => void }) {
  const [shown, setShown] = useState(1);
  const [picked, setPicked] = useState<Choice | null>(null);
  const { look } = useSave();
  const cast = [...new Set(scene.lines.map(([who]) => who))];
  const speaker = picked ? null : scene.lines[Math.min(shown, scene.lines.length) - 1]![0];
  useBack(true, onClose);
  const end = useRef<HTMLDivElement>(null);
  // In braces, because newer browsers give back a promise here.
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [shown, picked]);
  const all = shown >= scene.lines.length;
  const more = () => (play('tap', 1.3), setShown(shown + 1));
  const choose = (c: Choice, i: number) => {
    change((s) => ({ scenes: { ...s.scenes, [scene.id]: i } }));
    if (c.then.includes('dog') || scene.lines.some(([w]) => w === 'inu')) play('bark');
    else play(/₱|peso|money|baon/i.test(c.then + c.say) ? 'cash' : 'pop');
    setPicked(c);
  };
  return (
    <div className="page scene">
      <Bar title={scene.title} onBack={onClose} icon="close" />
      <div className="scroll" onClick={() => !all && more()}>
        <figure className="cast">
          {cast.map((who) => (
            <span key={who} className={`actor${speaker === who ? ' speaks' : ''}`}>
              {who === 'inu' ? <Inu size={92} /> : <img src={portrait(PEOPLE[who], { w: 340, h: 340, turn: 0.35, close: 0.95 })} alt="" />}
            </span>
          ))}
          <span className={`actor me${picked ? ' speaks' : ''}`}>
            <img src={portrait({ ...look, extra: [...look.extra, 'lace'] }, { w: 340, h: 340, turn: -0.45, close: 0.95 })} alt="" />
          </span>
          <figcaption>{scene.where}</figcaption>
        </figure>
        {scene.lines.slice(0, shown).map(([who, text], i) => (
          <div key={i} className="line bubble">
            {scene.lines[i - 1]?.[0] !== who && <b>{NAMES[who]}</b>}
            <Spoken t={text} />
          </div>
        ))}
        {!all && <p className="small center">Tap to go on</p>}
        {all && !picked && (
          <div className="stack answers">
            {scene.choices.map((c, i) => (
              <Button key={c.say} wide kind="plain" onClick={() => choose(c, i)}>
                {c.say}
              </Button>
            ))}
          </div>
        )}
        {picked && (
          <>
            <div className="line bubble mine">
              <p>{picked.say}</p>
            </div>
            <section className="card then">
              <p>{picked.then}</p>
            </section>
          </>
        )}
        <div ref={end} />
      </div>
      {picked && (
        <footer className="foot">
          <Button wide onClick={onClose}>
            Back to campus
          </Button>
        </footer>
      )}
    </div>
  );
}
