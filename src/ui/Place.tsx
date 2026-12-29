/** A place with people in it. You walk around, and you talk. Nothing in here changes a grade. */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { CLASSES, COURSES, TAUGHT } from '../content/courses.ts';
import { SUBJECT } from '../content/curriculum.ts';
import { AT_NIGHT, PLACE, type PlaceId } from '../content/places.ts';
import { questions, type Asked } from '../content/quiz.ts';
import { Chat, fill, hasNews, type Facts, type Line, type Talk } from '../content/talk.ts';
import { professor, TALKS } from '../content/talks/index.ts';
import type { Course } from '../content/types.ts';
import { LANG, say } from '../content/words.ts';
import { current } from '../state/now.ts';
import { change, getSave, usePhoto, useSave, type Save } from '../state/save.ts';
import { CAST } from '../three/cast.ts';
import { PlaceWorld, type MakeSet, type Trick } from '../three/place.ts';
import { useBack } from './back.ts';
import { Bar, Button, Inu, Rich } from './bits.tsx';
import { NEEDED, passed } from './Certificate.tsx';
import { useFace } from './IdCard.tsx';
import { calm, puff } from './motion.ts';
import { useShot } from './Photo.tsx';
import { hush, murmur, pace, play, useAir, useSong, type Fx } from './sound.ts';

const SETS: Record<PlaceId, () => Promise<MakeSet>> = {
  canteen: () => import('../three/sets/canteen.ts').then((m) => m.canteen),
  field: () => import('../three/sets/field.ts').then((m) => m.field),
  train: () => import('../three/sets/train.ts').then((m) => m.train),
  gate: () => import('../three/sets/gate.ts').then((m) => m.gate),
  library: () => import('../three/sets/library.ts').then((m) => m.library),
  faculty: () => import('../three/sets/faculty.ts').then((m) => m.faculty),
};

const PICTURES = import.meta.glob<string>('./art/places/*.webp', { eager: true, import: 'default', query: '?url' });
export const postcard = (id: PlaceId, night: boolean): string => PICTURES[`./art/places/${id}${night ? '-night' : ''}.webp`]!;

/** What people know about you. */
export function factsOf(save: Save, night: boolean): Facts {
  const now = new Date();
  const course = current(save);
  const subject = SUBJECT.get(course?.id ?? 'cap')!;
  const classes = new Set([...Object.keys(save.classes), ...save.credited]).size;
  return {
    name: save.name.split(' ')[0]!,
    lang: save.lang,
    langName: LANG[save.lang].name,
    year: subject.year,
    classes,
    left: Math.max(0, CLASSES() - classes),
    subject: subject.title,
    prof: course?.prof.name ?? 'Ian',
    night,
    hour: now.getHours(),
    day: now.toLocaleDateString('en-US', { weekday: 'long' }),
    done: NEEDED.every((s) => passed(save, s.id)),
    grad: !!save.papers.degree,
    told: save.talks,
  };
}
/** Four professors: the one you have right now, then the others of this term, then the ones next door. */
function staff(save: Save): Course[] {
  const now = current(save) ?? TAUGHT.at(-1)!;
  const at = TAUGHT.indexOf(now);
  const term = (c: Course) => SUBJECT.get(c.id)!.year * 3 + SUBJECT.get(c.id)!.term;
  const near = [...TAUGHT].sort((a, b) => Math.abs(term(a) - term(now)) - Math.abs(term(b) - term(now)) || Math.abs(TAUGHT.indexOf(a) - at) - Math.abs(TAUGHT.indexOf(b) - at));
  const names = new Set<string>();
  return [now, ...near].filter((c) => !names.has(c.prof.name) && names.add(c.prof.name)).slice(0, 4);
}
const talkOf = (id: string, facts: Facts): Talk => {
  const c = id.startsWith('prof:') && COURSES.get(id.slice(5));
  return c ? professor(c, getSave(), SUBJECT.get(c.id)!.title, facts) : TALKS.get(id)!;
};

export interface Looking {
  id: string;
  name: string;
  place: PlaceId;
  why: string;
}
/** Who is looking for you, and where. For the campus, and for the list of places. */
export function lookingFor(save: Save, night: boolean): Looking[] {
  // Whoever is new here meets the guard first. That is his job.
  if (!Object.keys(save.talks).length) return [{ id: 'guard', name: TALKS.get('guard')!.name, place: 'gate', why: 'wants to see your ID' }];
  const facts = factsOf(save, night);
  return [...PLACE.values()].flatMap((p) => p.who.filter((id) => (night || !AT_NIGHT.has(id)) && hasNews(TALKS.get(id)!, facts)).map((id) => ({ id, name: TALKS.get(id)!.name, place: p.id, why: 'wants to tell you something' })));
}

export const Someone = ({ id, size = 52 }: { id: string; size?: number }) => (id.startsWith('inu') ? <Inu size={size} cap /> : <Person id={id} size={size} />);
function Person({ id, size }: { id: string; size: number }) {
  const course = id.startsWith('prof:') ? COURSES.get(id.slice(5)) : undefined;
  const src = useShot(id === 'miming' ? 'cat' : (course?.prof.look ?? CAST[id]), id === 'miming' ? { w: 160, h: 160 } : { w: 160, h: 160, close: 1.12 });
  if (src) return <img className="face" src={src} width={size} height={size} alt="" />;
  // Until the picture is there, and on phones without 3D, a letter has to do.
  return (
    <span className="face blank" style={{ width: size, height: size, lineHeight: `${size}px` }} aria-hidden="true">
      {(course?.prof.name ?? TALKS.get(id)?.name ?? '?').split(' ').at(-1)![0]}
    </span>
  );
}

export function PlaceView({ id, first, night, active, onClose, onItem }: { id: PlaceId; /** Somebody who wants to talk to you right away. */ first?: string; night: boolean; active: boolean; onClose: () => void; onItem: (id: string) => void }) {
  const save = useSave();
  const place = PLACE.get(id)!;
  const canvas = useRef<HTMLCanvasElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const world = useRef<PlaceWorld | null>(null);
  const [flat, setFlat] = useState(false);
  const [here, setHere] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);
  const [news, setNews] = useState('');
  const [moved, setMoved] = useState(() => Object.keys(save.talks).length > 2);
  // Whoever is in the room when you come in stays until you leave.
  const [cast] = useState(() => (id === 'faculty' ? staff(getSave()) : []));
  const people = [...cast.map((c) => `prof:${c.id}`), ...place.who.filter((w) => night || !AT_NIGHT.has(w))];
  const facts = factsOf(save, night);
  useSong(null, 0.3, 2);
  useAir(active ? (place.outside && night && id === 'field' ? 'night' : place.air) : null);

  const begin = useCallback(
    (who: string) => {
      /** Only for this one talk, like a good round of questions. */
      const flags: Record<string, number> = {};
      const get = (): Facts => {
        const f = factsOf(getSave(), night);
        return { ...f, told: { ...f.told, ...flags } };
      };
      const remember = (keys: string[]) => {
        const real = keys.filter((k) => !/\.(quizgood|goal)$/.test(k));
        keys.filter((k) => !real.includes(k)).forEach((k) => (flags[k] = 1));
        if (real.some((k) => !getSave().talks[k])) change((s) => ({ talks: { ...s.talks, ...Object.fromEntries(real.map((k) => [k, 1])) } }));
      };
      setMoved(true);
      setChat(new Chat(talkOf(who, get()), get, remember, (k) => delete flags[k]));
    },
    [night],
  );
  const end = useCallback(() => {
    hush();
    world.current?.leaveTalk();
    setChat(null);
  }, []);
  const meet = (who: string) => {
    if (chat) return;
    play('tap');
    setMoved(true);
    if (world.current) world.current.go(who);
    else begin(who);
  };
  const meeting = useRef(meet);
  meeting.current = meet;
  useBack(true, () => (chat ? end() : onClose()));

  useEffect(() => {
    let gone = false;
    let quiet: ReturnType<typeof setTimeout> | undefined;
    setHere(false);
    void SETS[id]()
      .then((make) => {
        if (gone) return;
        world.current = new PlaceWorld(canvas.current!, make, {
          look: getSave().look,
          night,
          cast: cast.map((c) => ({ id: `prof:${c.id}`, look: c.prof.look, sign: c.prof.name })),
          told: (what) => !!getSave().talks[what],
          on: {
            tap: (who) => meeting.current(who),
            arrive: begin,
            open: () => {
              setHere(true);
              if (first) setTimeout(() => !gone && meeting.current(first), 700);
            },
            walk: () => setMoved(true),
            news: (text) => {
              setNews(text);
              clearTimeout(quiet);
              quiet = setTimeout(() => setNews(''), 5200);
            },
            noise: (what, speed) => (what === 'speed' ? pace(speed!) : play(what as Fx, speed)),
            shout: (text, x, y) => {
              const r = canvas.current!.getBoundingClientRect();
              puff(text, r.left + x, r.top + y);
            },
          },
        });
      })
      .catch(() => {
        if (gone) return;
        setFlat(true);
        if (first) begin(first);
      });
    return () => {
      gone = true;
      clearTimeout(quiet);
      hush();
      world.current?.dispose();
      world.current = null;
      setChat(null);
    };
  }, [id, night, cast, first, begin]);
  useEffect(() => {
    world.current?.pause(!active);
  }, [active, here]);
  // The people stand in the part of the picture that is not covered.
  useEffect(() => {
    const fit = () => world.current?.leave(news ? 40 : 0, foot.current?.offsetHeight ?? 0);
    const o = new ResizeObserver(fit);
    if (foot.current) o.observe(foot.current);
    fit();
    return () => o.disconnect();
  }, [here, chat, news]);

  const name = (who: string) => TALKS.get(who)?.name ?? COURSES.get(who.slice(5))!.prof.name;
  return (
    <div className={`page place at-${id}${night ? ' dark' : ''}`}>
      <Bar title={place.name} onBack={onClose} icon="close" />
      <div className="world">
        <canvas key={String(night)} ref={canvas} hidden={flat} aria-label={`${place.name}. ${people.map(name).join(', ')} ${people.length === 1 ? 'is' : 'are'} here.`} />
        {(flat || !here) && <img className={`still${flat ? '' : ' yet'}`} src={postcard(id, night)} alt="" />}
        <div className="tags" aria-hidden="true">
          {[...people, ...place.things].map((who) => (
            <button key={who} type="button" tabIndex={-1} ref={(el) => void world.current?.tag(who, el)} onClick={() => meet(who)} data-here={here || undefined}>
              {name(who)}
              {hasNews(talkOf(who, facts), facts) && <i />}
            </button>
          ))}
        </div>
        {news && (
          <p className="speaker" role="status">
            {news}
          </p>
        )}
        <div className="low" ref={foot}>
          {chat ? (
            <Talking key={chat.talk.id} chat={chat} world={world.current} night={night} onEnd={end} onItem={(item) => (end(), onItem(item))} />
          ) : (
            <>
              {!moved && here && <p className="tip">Tap the floor to walk, or somebody to talk</p>}
              <ul className={`crew${here || flat ? ' open' : ''}`}>
                {[...people, ...(flat ? place.things : [])].map((who) => (
                  <li key={who}>
                    <button type="button" onClick={() => meet(who)}>
                      <Someone id={who} />
                      <span>{name(who)}</span>
                      {hasNews(talkOf(who, facts), facts) && <i role="img" aria-label="has something to tell you" />}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const GAP = 0.056;
/** One line, word by word, as fast as somebody speaks. */
function Speech({ line, text, all }: { line: Line; text: string; all: boolean }) {
  if (/\*\*|`/.test(text)) return <p className={`saying${line.face === null ? ' happens' : ''}`}><Rich t={text} /></p>;
  return (
    <p className={`saying${line.face === null ? ' happens' : ''}${all ? ' all' : ''}`}>
      {text.split(' ').map((w, i) => (
        <span key={i} style={{ animationDelay: `${i * GAP}s` }}>
          {w}{' '}
        </span>
      ))}
    </p>
  );
}

function Talking({ chat, world, night, onEnd, onItem }: { chat: Chat; world: PlaceWorld | null; night: boolean; onEnd: () => void; onItem: (id: string) => void }) {
  const save = useSave();
  const [n, step] = useReducer((x: number) => x + 1, 0);
  const [all, setAll] = useState(false);
  const { talk, line, special } = chat;
  const facts = factsOf(save, night);
  const text = line ? say(fill(line.text, facts), save.lang) : '';
  const face = useFace({ look: save.look, photo: usePhoto(), pic: save.pic });
  const how = useRef({ onEnd, world });
  how.current = { onEnd, world };

  // Somebody says something: with a face, a voice, and sometimes with the whole body.
  useEffect(() => {
    if (special) return;
    if (!line) return how.current.onEnd();
    const { world: w } = how.current;
    const long = calm() ? 0 : text.split(' ').length * GAP;
    setAll(!long);
    if (line.face !== null) {
      w?.setFace(talk.id, line.face);
      w?.say(talk.id, long + 0.15);
      murmur(text, talk.pitch, GAP);
    }
    for (const t of line.tricks) {
      const [what, sound] = t.split(' ');
      if (what === 'fx') play(sound as Fx);
      else if (what !== 'id') w?.do(talk.id, what as Trick);
    }
    const timer = setTimeout(() => setAll(true), long * 1000 + 120);
    return () => {
      clearTimeout(timer);
      hush();
      w?.hush(talk.id);
    };
    // One effect for every line, not for every picture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, special, talk.id]);

  const more = () => {
    if (!all) return setAll(true), hush(), world?.hush(talk.id);
    if (chat.replies.length) return;
    play('tap', 1.25);
    chat.more();
    step();
  };
  const go = (to: string) => {
    play('tap');
    if (to.startsWith('@item:')) return onItem(to.slice(6));
    chat.go(to);
    step();
  };
  const back = (flag?: string) => {
    const { then } = chat.special!;
    chat.answer(flag ?? null, then);
    step();
  };
  if (special) {
    const [what, arg] = special.what.split(':');
    const act = (t: Trick) => world?.do(talk.id, t);
    const face = (f: 3 | 4 | 5) => world?.setFace(talk.id, f);
    return (
      <Panel name={talk.name}>
        {what === 'quiz' && <Quiz course={arg} onFace={face} onHop={() => act('hop')} onDone={(good) => back(good ? 'quizgood' : undefined)} />}
        {what === 'dance' && <Dance world={world} onStep={act} onDone={() => back()} />}
        {what === 'penalty' && <Penalty world={world} onDone={(goal) => back(goal ? 'goal' : undefined)} />}
      </Panel>
    );
  }
  if (!line) return null;
  const { replies } = chat;
  return (
    <Panel name={line.face === null && n ? undefined : talk.name} about={n ? undefined : talk.about}>
      <button type="button" className="line" onClick={more} aria-live="polite" aria-label={all && !replies.length ? `${text} Go on` : undefined}>
        {line.tricks.includes('id') && face && <img className="shown" src={face} alt="Your ID picture" />}
        <Speech key={n} line={line} text={text} all={all} />
        {all && !replies.length && <i className="on" aria-hidden="true" />}
      </button>
      {all && replies.length > 0 && (
        <div className="replies">
          {replies.map((r, i) => (
            <button key={r.say} type="button" style={{ animationDelay: `${i * 45}ms` }} onClick={() => go(r.to)}>
              {say(fill(r.say, facts), save.lang)}
            </button>
          ))}
        </div>
      )}
    </Panel>
  );
}
const Panel = ({ name, about, children }: { name?: string; /** What one sees at once. Only in the first moment. */ about?: string; children: ReactNode }) => (
  <section className="talk">
    {name && <h2>{name}</h2>}
    {about && <p className="who">{about}</p>}
    {children}
  </section>
);

/** Five questions from your own classes, asked by somebody who is hungry. */
function Quiz({ course, onFace, onHop, onDone }: { course?: string; onFace: (f: 3 | 4 | 5) => void; onHop: () => void; onDone: (good: boolean) => void }) {
  const [all] = useState<Asked[]>(() => questions(getSave(), course ? [COURSES.get(course)!] : TAUGHT));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const now = all[at];
  const below = useRef<HTMLDivElement>(null);
  // The answer to a long question may be further down than the screen goes. Only the paper moves, not the canteen.
  useEffect(() => {
    const paper = below.current?.closest('.talk');
    paper?.scrollTo({ top: paper.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
  }, [picked]);
  if (!now)
    return (
      <>
        <p className="saying happens">There is nothing to ask yet. Go to your first class, and then come back.</p>
        <div className="replies">
          <button type="button" onClick={() => onDone(false)}>
            Okay
          </button>
        </div>
      </>
    );
  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === 0;
    play(ok ? 'good' : 'bad');
    onFace(ok ? 4 : 5);
    if (ok) (setRight(right + 1), onHop());
  };
  const next = () => {
    play('tap');
    onFace(3);
    if (at + 1 === all.length) return onDone(right / all.length >= 0.75);
    setPicked(null);
    setAt(at + 1);
  };
  return (
    <div className="quiz">
      <p className="count">
        Question {at + 1} of {all.length}
        <span>{right} right</span>
      </p>
      <p className="saying">
        <Rich t={now.task.q} />
      </p>
      <div className={`replies${picked === null ? '' : ' told'}`}>
        {now.order.map((i) => (
          <button key={i} type="button" className={picked === null ? '' : i === 0 ? 'ok' : i === picked ? 'no' : ''} disabled={picked !== null} onClick={() => pick(i)}>
            <Rich t={now.task.options[i]!} />
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="after" ref={below}>
          <p className="why">
            <strong>{picked === 0 ? 'Right.' : 'Not quite.'}</strong> <Rich t={now.task.why} />
          </p>
          <Button wide onClick={next}>
            {at + 1 === all.length ? 'That was the last one' : 'Next question'}
          </Button>
        </div>
      )}
    </div>
  );
}

const STEPS: [Trick, string][] = [
  ['hop', 'Jump'],
  ['spin', 'Turn'],
  ['cheer', 'Arms up'],
  ['left', 'Left'],
  ['right', 'Right'],
  ['wave', 'Wave'],
  ['shake', 'Shake'],
];
/** Four steps, and a loop around them. The first program that wears a bow. */
function Dance({ world, onStep, onDone }: { world: PlaceWorld | null; onStep: (t: Trick) => void; onDone: () => void }) {
  const [steps, setSteps] = useState<Trick[]>([]);
  const [run, setRun] = useState<[round: number, step: number] | null>(null);
  useEffect(() => {
    world?.back(true);
    return () => world?.back(false);
  }, [world]);
  const still = useRef(true);
  useEffect(() => {
    // In strict mode this runs twice.
    still.current = true;
    return () => void (still.current = false);
  }, []);
  const start = async () => {
    for (let round = 0; round < 2; round++)
      for (let i = 0; i < 4; i++) {
        if (!still.current) return;
        setRun([round, i]);
        play(i === 0 ? 'pop' : 'tap', 1 + i * 0.12);
        onStep(steps[i]!);
        await new Promise((r) => setTimeout(r, 640));
      }
    if (!still.current) return;
    onStep('rest');
    play('cheer');
    setTimeout(() => still.current && onDone(), 900);
  };
  const add = (t: Trick) => (play('tap'), setSteps([...steps, t]));
  return (
    <div className="dance">
      <pre aria-label="The dance as a program">
        <b>repeat 2 times{run ? `   # round ${run[0] + 1}` : ''}</b>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={run?.[1] === i ? 'now' : ''}>
            {'\n    '}
            {steps[i] ? `${STEPS.find(([t]) => t === steps[i])![1].toLowerCase()}()` : '…'}
          </span>
        ))}
      </pre>
      {steps.length < 4 ? (
        <div className="words">
          {STEPS.map(([t, name]) => (
            <button key={t} type="button" className="chip" onClick={() => add(t)}>
              {name}
            </button>
          ))}
        </div>
      ) : (
        <div className="pair">
          <Button wide disabled={!!run} onClick={() => void start()}>
            Five, six, seven, eight!
          </Button>
          <Button wide kind="quiet" disabled={!!run} onClick={() => setSteps([])}>
            Other steps
          </Button>
        </div>
      )}
    </div>
  );
}

const SIDES = ['left', 'middle', 'right'] as const;
function Penalty({ world, onDone }: { world: PlaceWorld | null; onDone: (goal: boolean) => void }) {
  const [shot, setShot] = useState(false);
  const still = useRef(true);
  useEffect(() => {
    still.current = true;
    void world?.act('ready');
    return () => {
      still.current = false;
      void world?.act('over');
    };
  }, [world]);
  const kick = async (side: (typeof SIDES)[number]) => {
    setShot(true);
    // On a phone without 3D it is a matter of luck, like everywhere else.
    const how = world ? await world.act(side) : Math.random() < 0.6 ? 'goal' : 'held';
    if (still.current) onDone(how === 'goal');
  };
  return (
    <div className="penalty">
      <p className="saying">{shot ? '…' : 'Inu is ready. His tail is not.'}</p>
      <div className="three">
        {SIDES.map((s) => (
          <Button key={s} disabled={shot} onClick={() => void kick(s)}>
            {s[0]!.toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>
    </div>
  );
}

export const useLooking = (save: Save, night: boolean) => useMemo(() => lookingFor(save, night), [save, night]);
