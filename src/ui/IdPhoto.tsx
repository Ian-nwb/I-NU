/** The picture for the ID: the camera of the phone, or a character that you build yourself. */
import { useEffect, useRef, useState } from 'react';
import { BOTTOMS, BRINGS, EXTRAS, FACES, HAIR_COLORS, LEGS, randomLook, SHOES, SKINS, STYLES, TOPS, WEARS } from '../three/looks.ts';
import type { Look } from '../three/person.ts';
import { portrait, Turntable } from '../three/studio.ts';
import { Button, Icon, Says } from './bits.tsx';
import { play } from './sound.ts';

const W = 480;
const H = 600;
type Source = HTMLVideoElement | HTMLImageElement;

/** Cuts the middle out in the format of the ID. The registrar's own camera is, let us say, older. */
function develop(src: Source, sw: number, sh: number, old: boolean): string {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const k = Math.max(W / sw, H / sh);
  if (old) ctx.filter = 'brightness(1.22) contrast(1.3) saturate(0.65) blur(0.8px)';
  ctx.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);
  if (old) {
    ctx.filter = 'none';
    const g = ctx.createRadialGradient(W / 2, H * 0.36, 40, W / 2, H * 0.36, H * 0.7);
    g.addColorStop(0, '#ffffff66');
    g.addColorStop(1, '#ffffff00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function Booth({ onDone, onMaker }: { onDone: (photo: string) => void; onMaker: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const shot = useRef<HTMLCanvasElement | null>(null);
  const [state, setState] = useState<'wait' | 'live' | 'count' | 'taken' | 'no'>('wait');
  const [n, setN] = useState(3);
  const [tries, setTries] = useState(0);
  const [old, setOld] = useState(false);
  const [photo, setPhoto] = useState('');
  const [flash, setFlash] = useState(false);
  const raw = useRef<HTMLImageElement | null>(null);
  /** The camera in front works like a mirror, the one in the back does not. */
  const [side, setSide] = useState<'user' | 'environment'>('user');
  const [more, setMore] = useState(false);
  const mirror = side === 'user';

  useEffect(() => {
    let stream: MediaStream | null = null;
    let gone = false;
    const media = navigator.mediaDevices as MediaDevices | undefined;
    if (!media?.getUserMedia) setState('no');
    else
      media
        .getUserMedia({ video: { facingMode: side, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
        .then((s) => {
          stream = s;
          if (gone) return s.getTracks().forEach((t) => t.stop());
          if (video.current) video.current.srcObject = s;
          setState('live');
          // Only after the permission the phone tells how many cameras it has.
          void media.enumerateDevices().then((all) => setMore(all.filter((d) => d.kind === 'videoinput').length > 1), () => undefined);
        })
        .catch(() => setState('no'));
    return () => {
      gone = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [side]);

  const take = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext('2d')!;
    // Like a selfie: the picture shows exactly what the preview showed.
    if (mirror) (ctx.translate(c.width, 0), ctx.scale(-1, 1));
    ctx.drawImage(v, 0, 0);
    shot.current = c;
    const img = new Image();
    img.onload = () => {
      raw.current = img;
      setPhoto(develop(img, img.naturalWidth, img.naturalHeight, old));
      setState('taken');
    };
    img.src = c.toDataURL('image/jpeg', 0.92);
    play('shutter');
    setFlash(true);
    setTimeout(() => setFlash(false), 220);
    setTries((x) => x + 1);
  };
  const count = () => {
    setState('count');
    setN(3);
    // Like every school photographer: the first time, nobody gets to one.
    const early = tries === 0;
    play('tap', 1.6);
    setTimeout(() => (setN(2), play('tap', 1.6)), 800);
    if (early) return void setTimeout(take, 1350);
    setTimeout(() => (setN(1), play('tap', 1.6)), 1600);
    setTimeout(take, 2400);
  };
  const upload = (f: File | undefined) => {
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      raw.current = img;
      setPhoto(develop(img, img.naturalWidth, img.naturalHeight, old));
      setState('taken');
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
  const quality = (on: boolean) => {
    setOld(on);
    if (raw.current) setPhoto(develop(raw.current, raw.current.naturalWidth, raw.current.naturalHeight, on));
  };

  return (
    <div className="booth">
      <div className={`frame ${state}`}>
        <video ref={video} className={mirror ? 'mirror' : ''} autoPlay playsInline muted hidden={state === 'taken' || state === 'no'} />
        {state === 'taken' && <img className="fresh" src={photo} alt="Your ID picture" />}
        {(state === 'live' || state === 'count') && <div className="oval" />}
        {state === 'count' && (
          <b className="n" key={n}>
            {n}
          </b>
        )}
        {state === 'wait' && <p>Asking for the camera…</p>}
        {state === 'no' && (
          <div className="nocam">
            <Icon n="camera" s={40} />
            <p>No camera. Either there is none, or it is not allowed. You can allow it in the settings of your phone, choose a picture, or build a character.</p>
          </div>
        )}
        {flash && <div className="flash" />}
      </div>
      {(state === 'live' || state === 'count') && (
        <div className="shutter">
          {more ? (
            <button type="button" className="flipcam" disabled={state === 'count'} aria-label="The other camera" onClick={() => (play('tap'), setState('wait'), setSide(mirror ? 'environment' : 'user'))}>
              <Icon n="flip" s={26} />
            </button>
          ) : (
            <span />
          )}
          <button type="button" className={`press${state === 'count' ? ' busy' : ''}`} disabled={state === 'count'} aria-label="Take my picture" onClick={count}>
            <i />
          </button>
          <span />
        </div>
      )}
      {state === 'taken' && tries === 1 && <Says mood="proud">Three, two, click. It is a tradition.</Says>}
      {state === 'taken' && (
        <label className="check">
          <input type="checkbox" checked={old} onChange={(e) => quality(e.target.checked)} />
          <span>With the registrar’s camera, from 2009</span>
        </label>
      )}
      <div className="stack">
        {state === 'taken' && (
          <>
            <Button wide icon="check" onClick={() => onDone(photo)}>
              Print this on my ID
            </Button>
            <Button
              wide
              kind="plain"
              icon="turn"
              onClick={() => {
                setState(video.current?.srcObject ? 'live' : 'no');
              }}
            >
              Take it again
            </Button>
          </>
        )}
        {state === 'no' && (
          <>
            <label className="btn main wide">
              <Icon n="camera" s={20} />
              Choose a picture
              {/* Without "capture": that would open the camera again, which is just what does not work here. */}
              <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
            </label>
            <Button wide kind="plain" icon="person" onClick={onMaker}>
              Build a character
            </Button>
          </>
        )}
        <p className="small">The picture stays on this phone. Nobody else ever sees it, unless you show them.</p>
      </div>
    </div>
  );
}

/** Pictures of all choices, one per frame, so that nothing gets stuck while they are drawn. */
const line: (() => void)[] = [];
let busy = false;
const draw = (f: () => void) => {
  line.push(f);
  if (busy) return;
  busy = true;
  const step = () => {
    line.shift()?.();
    if (line.length) requestAnimationFrame(step);
    else busy = false;
  };
  requestAnimationFrame(step);
};
type Shot = { close: number; y: number; turn: number };
const HEAD: Shot = { close: 1.28, y: 0.14, turn: 0.32 };
const CHEST: Shot = { close: 0.98, y: -0.28, turn: 0.22 };
const WHOLE: Shot = { close: 0.62, y: -0.52, turn: 0.3 };
const FEET: Shot = { close: 1.15, y: -0.98, turn: 0.5 };
function Thumb({ look, shot, name, on, pick }: { look: Look; shot: Shot; name: string; on: boolean; pick: () => void }) {
  const [src, setSrc] = useState('');
  const ref = useRef<HTMLButtonElement>(null);
  const key = JSON.stringify(look);
  useEffect(() => {
    let gone = false;
    const o = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      o.disconnect();
      draw(() => !gone && setSrc(portrait(look, { w: 150, h: 150, ...shot })));
    });
    o.observe(ref.current!);
    return () => ((gone = true), o.disconnect());
  }, [key]);
  return (
    <button ref={ref} type="button" className={`thumb${on ? ' on' : ''}`} aria-pressed={on} onClick={() => (play('tap'), pick())}>
      <span>{src && <img src={src} alt="" />}</span>
      {name}
    </button>
  );
}
const Thumbs = <T extends string | number>({ list, look, wear, shot, on, pick, name }: { list: [T, string][]; look: Look; wear: (x: T) => Partial<Look>; shot: Shot; on: (x: T) => boolean; pick: (x: T) => void; name: string }) => (
  <div className="thumbs" role="group" aria-label={name}>
    {list.map(([id, label]) => (
      <Thumb key={id} name={label} on={on(id)} pick={() => pick(id)} look={{ ...look, ...wear(id) }} shot={shot} />
    ))}
  </div>
);

const TABS = ['Skin', 'Hair', 'Face', 'Clothes', 'Shoes', 'Extras'] as const;
const Colors = ({ list, on, pick, name }: { list: string[]; on: string; pick: (c: string) => void; name: string }) => (
  <div className="colors" role="radiogroup" aria-label={name}>
    {list.map((c, i) => (
      <button key={c} type="button" role="radio" aria-checked={c === on} aria-label={`${name} ${i + 1}`} style={{ background: c }} onClick={() => (play('tap'), pick(c))} />
    ))}
  </div>
);
export function Maker({ look, onLook, onDone, label = 'That is me' }: { look: Look; onLook: (l: Look) => void; onDone: () => void; label?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const table = useRef<Turntable | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Skin');
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    try {
      table.current = new Turntable(canvas.current!);
    } catch {
      return setFlat(true);
    }
    return () => (table.current?.dispose(), void (table.current = null));
  }, []);
  const first = useRef(true);
  useEffect(() => {
    table.current?.show({ ...look, extra: [...look.extra, 'lace'] }, !first.current);
    first.current = false;
  }, [look]);
  const set = (p: Partial<Look>) => onLook({ ...look, ...p });
  return (
    <div className="maker">
      <div className="stage">
        <canvas ref={canvas} hidden={flat} aria-label="Your character. Drag to turn it." />
        {flat && <p>This phone cannot draw in 3D. You can still choose, and use the camera for your ID.</p>}
        <button type="button" className="round" onClick={() => (play('pop'), onLook(randomLook()))} aria-label="Surprise me">
          <Icon n="dice" />
        </button>
      </div>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => (play('tap'), setTab(t))}>
            {t}
          </button>
        ))}
      </div>
      <div className="options3d">
        {tab === 'Skin' && <Colors name="Skin" list={SKINS} on={look.skin} pick={(skin) => set({ skin })} />}
        {tab === 'Hair' && (
          <>
            <Colors name="Hair color" list={HAIR_COLORS} on={look.hair} pick={(hair) => set({ hair })} />
            <Thumbs name="Hair style" list={STYLES} look={{ ...look, extra: [], face: 3 }} wear={(style) => ({ style })} shot={HEAD} on={(x) => look.style === x} pick={(style) => set({ style })} />
          </>
        )}
        {tab === 'Face' && <Thumbs name="Face" list={FACES} look={{ ...look, extra: [] }} wear={(face) => ({ face })} shot={HEAD} on={(x) => look.face === x} pick={(face) => set({ face })} />}
        {tab === 'Clothes' && (
          <>
            <Colors name="Top" list={TOPS} on={look.top} pick={(top) => set({ top })} />
            <Thumbs name="Clothes" list={WEARS} look={{ ...look, extra: [] }} wear={(wear) => ({ wear, ...BRINGS[wear] })} shot={CHEST} on={(x) => look.wear === x} pick={(wear) => set({ wear, ...BRINGS[wear] })} />
          </>
        )}
        {tab === 'Shoes' && (
          <>
            <Colors name="Pants" list={LEGS} on={look.legs} pick={(legs) => set({ legs })} />
            <Thumbs name="Pants or skirt" list={BOTTOMS} look={{ ...look, extra: [], ...(look.wear === 'dress' || look.wear === 'terno' ? { wear: 'shirt' as const } : {}) }} wear={(bottom) => ({ bottom })} shot={WHOLE} on={(x) => (look.bottom ?? 'long') === x} pick={(bottom) => set({ bottom, ...(look.wear === 'dress' || look.wear === 'terno' ? { wear: 'blouse' as const, ...BRINGS.blouse } : {}) })} />
            <Thumbs name="Shoes" list={SHOES} look={{ ...look, extra: [], bottom: look.bottom ?? 'long' }} wear={(shoes) => ({ shoes })} shot={FEET} on={(x) => (look.shoes ?? 'black') === x} pick={(shoes) => set({ shoes })} />
          </>
        )}
        {tab === 'Extras' && <Thumbs name="Extras" list={EXTRAS} look={{ ...look, extra: [] }} wear={(x) => ({ extra: [x] })} shot={{ ...CHEST, y: 0, close: 0.95 }} on={(x) => look.extra.includes(x)} pick={(x) => set({ extra: look.extra.includes(x) ? look.extra.filter((y) => y !== x) : [...look.extra, x] })} />}
      </div>
      <Button wide icon="check" onClick={onDone}>
        {label}
      </Button>
    </div>
  );
}
