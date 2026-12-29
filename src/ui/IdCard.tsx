import { useState } from 'react';
import type { Look } from '../three/person.ts';
import { Inu, Shield } from './bits.tsx';
import { useShot } from './Photo.tsx';
import { play } from './sound.ts';

/** Code 39, the barcode on every real ID. Wide and narrow, bar and gap. */
const BARS: Record<string, string> = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn' };
function Barcode({ text }: { text: string }) {
  let x = 0;
  const bars: [number, number][] = [];
  for (const c of `*${text}*`) {
    [...(BARS[c] ?? BARS['*']!)].forEach((w, i) => {
      const size = w === 'w' ? 2.6 : 1;
      if (i % 2 === 0) bars.push([x, size]);
      x += size;
    });
    x += 1;
  }
  return (
    <svg className="barcode" viewBox={`0 0 ${x} 22`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map(([at, w], i) => (
        <rect key={i} x={at} width={w} height="22" />
      ))}
    </svg>
  );
}

export interface IdData {
  name: string;
  no: string;
  look: Look;
  photo: string | null;
  pic: '3d' | 'cam';
}
/** The picture on the ID. Null as long as the studio is still busy with it. */
export const useFace = (d: Pick<IdData, 'look' | 'photo' | 'pic'>): string | null => {
  const own = d.pic === 'cam' && d.photo;
  const drawn = useShot(own ? null : d.look, { w: 480, h: 600 });
  return own || drawn;
};

/** The ID. Tap it, and it turns around. The sticker says how far somebody has come. */
export function IdCard({ d, print, sticker = ['1st', 'year'], stripe = 'Student' }: { d: IdData; print?: boolean; sticker?: [string, string]; stripe?: string }) {
  const [back, setBack] = useState(false);
  const face = useFace(d);
  return (
    <div className="lace">
    <svg className="ribbon" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M14 0L46 52L50 60L54 52L34 0Z" fill="#23408f" />
      <path d="M86 0L54 52L50 60L46 52L66 0Z" fill="#7a1526" />
      <path d="M19 0L48 49M81 0L52 49" stroke="#f2b71f" strokeWidth="1.4" />
    </svg>
    <i className="clip" aria-hidden="true" />
    <button type="button" className={`idcard${back ? ' back' : ''}${print ? ' printing' : ''}`} onClick={() => (play('page', 1.3), setBack(!back))} aria-label={back ? 'Back of your ID. Turn around.' : `ID of ${d.name}. Turn around.`}>
      <span className="side front">
        <i className="slot" />
        <span className="top">
          <Shield size={42} />
          <b>
            Ian-nwb
            <br />
            University
          </b>
        </span>
        <span className="photo">{face ? <img src={face} alt="" /> : face === '' && <Inu size={120} />}</span>
        <strong>{d.name}</strong>
        <em>BSIT, Mobile and Web Applications</em>
        <Barcode text={d.no} />
        <span className="no">{d.no}</span>
        <span className="stripe">{stripe}</span>
        <span className="sticker">
          {sticker[0]}
          <br />
          {sticker[1]}
        </span>
      </span>
      <span className="side rear">
        <i className="slot" />
        <b>If found</b>
        <p>Give it back. The owner is standing at the gate right now, explaining something to the guard.</p>
        <b>If lost</b>
        <p>A new one costs 0 pesos and takes three working days, or one tap at the registrar.</p>
        <b>In an emergency</b>
        <p>Search for the error message first. Then ask a friend.</p>
        <span className="inuspot">
          <Inu cap size={64} />
        </span>
        <small>A parody. Opens no doors, gives no discounts.</small>
      </span>
    </button>
    </div>
  );
}
