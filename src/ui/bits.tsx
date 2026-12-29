import { Fragment, useEffect, useState, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { say } from '../content/words.ts';
import { useSave } from '../state/save.ts';
import { inuSvg, shieldSvg, type Mood } from './crest.ts';
import { calm } from './motion.ts';
import { play } from './sound.ts';

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  next: 'M9 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  campus: 'M4 21V9l8-5 8 5v12M4 21h16M9 21v-5h6v5M9 11h.01M15 11h.01',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6',
  notes: 'M6 3h12v18H6zM10 8h5M10 12h5M10 16h3M6 7H4M6 12H4M6 17H4',
  id: 'M4 6h16v13H4zM10 3h4v3h-4zM8.5 13.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 16.5c.6-1.6 4.4-1.6 5 0M14 11h4M14 14.5h4',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z',
  person: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c1-5 14-5 15 0',
  dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5',
  play: 'M8 5l11 7-11 7z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21',
  out: 'M14 4h6v6M20 4l-9 9M17 14v6H4V7h6',
  swap: 'M5 8h13l-3-3M19 16H6l3 3',
  chat: 'M4 5h16v11H10l-5 4v-4H4z',
  talk: 'M3 4h12v8H8.5L5 15v-3H3zM18 9h3v8h-2v3l-3.5-3H9v-2',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2',
  sheet: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7',
  flask: 'M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.4 2h11.2A1.5 1.5 0 0 0 19 19L14 9V3M7.5 15h9',
  medal: 'M8 3l4 7 4-7M12 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM12 13.5l.8 1.6 1.7.2-1.3 1.2.4 1.7-1.6-.9-1.6.9.4-1.7-1.3-1.2 1.7-.2z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  mute: 'M9 18V9M9 5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 0 1-3 3M3 3l18 18',
  flip: 'M4 8h3L8.5 5.5h7L17 8h3v11H4zM9.2 14.5a3 3 0 0 0 5.6.6M14.8 12.5a3 3 0 0 0-5.6-.6M15 10.6v2h-2M9 16.4v-2h2',
  turn: 'M5 12a7 7 0 1 1 2.2 5M5 12l-2-2.5M5 12l2.8-1.8',
} as const;
export type IconName = keyof typeof PATHS;
export const Icon = ({ n, s = 22 }: { n: IconName; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[n]} />
  </svg>
);

type Kind = 'main' | 'plain' | 'quiet' | 'blue';
export const Button = ({ kind = 'main', icon, wide, children, onClick, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Kind; icon?: IconName; wide?: boolean }) => (
  <button
    type="button"
    className={`btn ${kind}${wide ? ' wide' : ''}${className ? ` ${className}` : ''}`}
    onClick={(e) => {
      play('tap');
      onClick?.(e);
    }}
    {...rest}
  >
    {icon && <Icon n={icon} s={20} />}
    {children}
  </button>
);

/** **bold** and `code`, with the words of the language put in. */
export function Rich({ t }: { t: string }) {
  const { lang } = useSave();
  return <>{rich(say(t, lang))}</>;
}
/** A long address, a path or a call without marks. */
const ADDRESS = /(?=\S{10})\S*(?:[A-Za-z0-9][./\\=:(@_][A-Za-z0-9]|@[A-Z])/;
function rich(t: string): ReactNode[] {
  return t.split(/(\*\*.+?\*\*|`[^`]+`)/g).map((x, i) => (x.startsWith('**') ? <strong key={i}>{rich(x.slice(2, -2))}</strong> : x.startsWith('`') && x.length > 1 ? <code key={i}>{breaks(x.slice(1, -1))}</code> : ADDRESS.test(x) ? <Fragment key={i}>{breaks(x)}</Fragment> : / -\S/.test(x) ? <Fragment key={i}>{options(x)}</Fragment> : x));
}
/** Options like --staged stay in one piece. The browser would break them after the first line. */
export const options = (t: string): ReactNode[] =>
  t.split(/((?<=^|\s)-\S{1,24}(?=\s|$))/).map((x, i) =>
    i % 2 ? (
      <span key={i} className="nb">
        {x}
      </span>
    ) : (
      x
    ),
  );
/** Long code stays in one piece as long as it fits into a line. Otherwise it breaks after a dot or a bracket, and long names between their parts, before it breaks in the middle of a word. */
const breaks = (t: string): ReactNode[] =>
  t.split(/(?<=\s)/).flatMap((w, k) => {
    if (w.length < 10 || /^-/.test(w)) return options(w).map((x) => (typeof x === 'string' ? x : { ...(x as ReactElement), key: `o${k}` }));
    const word = w.trimEnd();
    const parts = word.split(word.length > 16 ? /(?<=.[.(,/=\\:?&])/ : /(?<=.[(,/=\\:?&])|(?<=.\.)(?![A-Za-z]{1,4}\W*$)/).flatMap((x) => (x.length > 10 ? x.split(/(?<=_)|(?<=[a-z])(?=[A-Z])/) : [x]));
    if (parts.length < 2) return [w];
    const inner = parts.flatMap((x, i) => (i ? [<wbr key={`${k}.${i}`} />, x] : [x]));
    // An address that is longer than a line anyway flows with the text.
    if (word.length > 26) return [...inner, w.slice(word.length)];
    return [
      <span key={k} className="word">
        {inner}
      </span>,
      w.slice(word.length),
    ];
  });

export const Inu = ({ mood = 'happy', cap, size = 56, does }: { mood?: Mood; cap?: boolean; size?: number; /** jump, tilt or dance */ does?: 'jump' | 'tilt' | 'dance' }) => <span className={`inu ${mood}${does ? ` ${does}` : ''}`} style={{ width: size }} dangerouslySetInnerHTML={{ __html: inuSvg(mood, cap) }} />;
export const Shield = ({ size = 40 }: { size?: number }) => <span className="shield" style={{ width: size }} dangerouslySetInnerHTML={{ __html: shieldSvg(size) }} />;

/** The dog says something. */
export const Says = ({ mood, children }: { mood?: Mood; children: ReactNode }) => (
  <div className={`says ${mood ?? ''}`}>
    <Inu mood={mood} does={mood === 'proud' ? 'jump' : mood === 'think' ? 'tilt' : undefined} />
    <div className="bubble">{children}</div>
  </div>
);
export const Bar = ({ title, onBack, right, icon = 'back' }: { title: ReactNode; onBack?: () => void; right?: ReactNode; icon?: 'back' | 'close' }) => (
  <header className="bar">
    {onBack ? (
      <button type="button" className="ib" onClick={onBack} aria-label={icon === 'back' ? 'Back' : 'Close'}>
        <Icon n={icon} s={24} />
      </button>
    ) : (
      <Shield size={30} />
    )}
    <h1>{title}</h1>
    {right}
  </header>
);
/** The red pen of the teacher. */
export const Pen = ({ ok }: { ok: boolean }) => (
  <svg className={`pen ${ok ? 'ok' : 'no'}`} viewBox="0 0 100 80" aria-hidden="true">
    <path pathLength="1" d={ok ? 'M10 44C20 52 28 62 34 72C46 42 66 18 94 6' : 'M16 12C40 30 62 50 84 72'} />
    {!ok && <path pathLength="1" d="M82 10C62 32 38 54 14 70" />}
  </svg>
);
/** A number that counts up to where it belongs. */
export function Count({ to, ms = 900, dp = 0 }: { to: number; ms?: number; dp?: number }) {
  const [n, setN] = useState(calm() ? to : 0);
  useEffect(() => {
    if (calm()) return setN(to);
    let raf = 0;
    const first = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - first) / ms);
      setN(to * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{n.toFixed(dp)}</>;
}
export const Meter = ({ v, label }: { v: number; label: string }) => (
  <div className="meter" role="img" aria-label={`${label}: ${Math.round(v)} percent`}>
    <i style={{ width: `${v}%` }} />
  </div>
);
