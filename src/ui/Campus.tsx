import { useEffect, useRef, useState } from 'react';
import { FOP } from '../content/fop/index.ts';
import { NAMES, SCENES, type Choice, type SceneT } from '../content/scenes.ts';
import { head, say } from '../content/words.ts';
import { next, seen } from '../state/grades.ts';
import { change, useSave } from '../state/save.ts';
import { Campus as World, type Place } from '../three/campus.ts';
import { PEOPLE } from '../three/looks.ts';
import { portrait } from '../three/studio.ts';
import { useBack } from './back.ts';
import { Bar, Button, Inu, Meter } from './bits.tsx';
import { play } from './sound.ts';

/** The scene that is waiting. One after every class. */
export const waiting = (s: { classes: Record<string, unknown>; credited: string[]; scenes: Record<string, number> }): SceneT | null => {
  const n = FOP.classes.filter((c) => s.classes[c.id]).length;
  return SCENES.find((x) => x.after <= n && s.scenes[x.id] === undefined) ?? null;
};

export function Campus({ night, active, onItem, onScene, onPlace }: { night: boolean; active: boolean; onItem: (id: string) => void; onScene: (s: SceneT) => void; onPlace: (p: Place) => void }) {
  const save = useSave();
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const [flat, setFlat] = useState(false);
  const place = useRef(onPlace);
  place.current = onPlace;
  useEffect(() => {
    try {
      world.current = new World(canvas.current!, { look: save.look, year: 1, night, onPlace: (p) => (play('tap'), place.current(p)) });
    } catch {
      return setFlat(true);
    }
    return () => (world.current?.dispose(), void (world.current = null));
  }, [night, save.look]);
  useEffect(() => {
    world.current?.pause(!active);
  }, [active, night, save.look]);

  const it = next(save, FOP);
  const item = it && (it.k === 'class' ? FOP.classes.find((c) => c.id === it.id) : FOP.tests.find((t) => t.id === it.id));
  const attended = FOP.classes.filter((c) => seen(save, c.id)).length;
  const scene = waiting(save);
  const hour = new Date().getHours();
  return (
    <div className="campus">
      <Bar title={`${hour < 11 ? 'Good morning' : hour < 13 ? 'Good noon' : hour < 18 ? 'Good afternoon' : 'Good evening'}, ${save.name.split(' ')[0]}`} />
      <div className="sky">
        <canvas ref={canvas} hidden={flat} aria-label="The campus. Every floor is a year. Tap a floor to see its subjects." />
        {flat && <Inu cap size={160} />}
      </div>
      <div className="today">
        {scene && (
          <button type="button" className="event" onClick={() => (play('tap'), onScene(scene))}>
            <Face who={scene.lines[0]![0]} size={52} />
            <span>
              <b>{scene.title}</b>
              {scene.where}
            </span>
          </button>
        )}
        {it && item ? (
          <section className="card nextup">
            <div>
              <h2>{head(item.title, save.lang)}</h2>
              <p>
                {it.k === 'class' ? `Week ${FOP.classes.findIndex((c) => c.id === it.id) + 1} of 12. After this you can ${say((item as { goal: string }).goal, save.lang)}.` : head((item as { about: string }).about, save.lang)}
              </p>
            </div>
            <Button wide onClick={() => onItem(it.id)}>
              {save.open[it.id] ? 'Go on where you stopped' : it.k === 'class' ? 'Go to class' : 'Get it over with'}
            </Button>
          </section>
        ) : (
          <section className="card nextup">
            <h2>Everything is handed in</h2>
            <p>Fundamentals of Programming is done. The next subject is being written. Until then: the canteen is open.</p>
          </section>
        )}
        <section className="life" aria-label="How you are doing">
          <div>
            <span>Classes</span>
            <Meter v={(attended / 12) * 100} label="Classes attended" />
          </div>
          <div>
            <span>Tulog</span>
            <Meter v={save.tulog} label="Sleep" />
          </div>
          <div>
            <span>Baon</span>
            <Meter v={save.baon} label="Money" />
          </div>
          <div>
            <span>Barkada</span>
            <Meter v={save.barkada} label="Friends" />
          </div>
        </section>
      </div>
    </div>
  );
}

export const Face = ({ who, size = 64 }: { who: keyof typeof NAMES; size?: number }) => (who === 'inu' ? <Inu size={size} /> : <img className="face" src={portrait(PEOPLE[who], { w: 160, h: 160, close: 1.12 })} width={size} height={size} alt="" />);

export function SceneView({ scene, onClose }: { scene: SceneT; onClose: () => void }) {
  const [shown, setShown] = useState(1);
  const [picked, setPicked] = useState<Choice | null>(null);
  const { look } = useSave();
  const cast = [...new Set(scene.lines.map(([who]) => who))];
  useBack(true, onClose);
  const all = shown >= scene.lines.length;
  const choose = (c: Choice, i: number) => {
    const to = (old: number, by = 0) => Math.max(0, Math.min(100, old + by));
    change((s) => ({ scenes: { ...s.scenes, [scene.id]: i }, baon: to(s.baon, c.baon), tulog: to(s.tulog, c.tulog), barkada: to(s.barkada, c.barkada) }));
    if (c.then.includes('dog') || scene.lines.some(([w]) => w === 'inu')) play('bark');
    setPicked(c);
  };
  const effects = picked ? ([['Baon', picked.baon], ['Tulog', picked.tulog], ['Barkada', picked.barkada]] as const).filter(([, v]) => v) : [];
  return (
    <div className="page scene">
      <Bar title={scene.title} onBack={onClose} icon="close" />
      <div className="scroll" onClick={() => !all && setShown(shown + 1)}>
        <figure className="cast">
          {cast.map((who) => (who === 'inu' ? <Inu key={who} size={92} /> : <img key={who} src={portrait(PEOPLE[who], { w: 340, h: 340, turn: 0.35, close: 0.95 })} alt="" />))}
          <img src={portrait({ ...look, extra: [...look.extra, 'lace'] }, { w: 340, h: 340, turn: -0.45, close: 0.95 })} alt="" />
          <figcaption>{scene.where}</figcaption>
        </figure>
        {scene.lines.slice(0, shown).map(([who, text], i) => (
          <div key={i} className="line bubble">
            {scene.lines[i - 1]?.[0] !== who && <b>{NAMES[who]}</b>}
            <p>{text}</p>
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
          <section className="card then">
            <p>{picked.then}</p>
            <div className="effects">
              {effects.map(([k, v]) => (
                <span key={k} className={v! > 0 ? 'up' : 'down'}>
                  {k} {v! > 0 ? '+' : '−'}
                  {Math.abs(v!)}
                </span>
              ))}
            </div>
          </section>
        )}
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
