import React from 'react';
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame } from 'remotion';

export const C = {
  blue: '#23408f',
  blueDark: '#132356',
  maroon: '#7a1526',
  maroonDark: '#4f0c18',
  gold: '#f2b71f',
  goldBright: '#ffe066',
  pad: '#fff2a3',
  paper: '#ffffff',
  paperSoft: '#eef3fa',
  board: '#151e3b',
  boardDark: '#0d1328',
  ink: '#161d33',
  inkSoft: '#4b5573',
  ok: '#0f7a4d',
  okBg: '#d5f0e2',
};

export const HEAD = '"Liberation Serif", Georgia, serif';
export const SANS = '"DejaVu Sans", system-ui, sans-serif';
export const MONO = '"DejaVu Sans Mono", monospace';
export const HAND = '"FreeSerif", Georgia, serif';

export const PRE = 10;
export const useT = () => useCurrentFrame() - PRE;

export const pop = (t: number, at = 0, damping = 13, stiffness = 175, mass = 0.8) =>
  spring({ frame: t - at, fps: 30, config: { damping, stiffness, mass } });

const soft = Easing.bezier(0.4, 0, 0.2, 1);

export const ramp = (t: number, a: number, b: number, from = 0, to = 1, easing: (x: number) => number = soft) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export const track = (t: number, keys: [number, number][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) return ramp(t, keys[i - 1][0], keys[i][0], keys[i - 1][1], keys[i][1]);
  }
  return keys[keys.length - 1][1];
};

/** Per-word spring-popping kinetic headline */
export function Big({
  children,
  at = 0,
  out = 9999,
  size = 112,
  color = '#FFFFFF',
  edge = '#0e1429',
  gap = 2.6,
  font = HEAD,
  style,
}: {
  children: string;
  at?: number;
  out?: number;
  size?: number;
  color?: string;
  edge?: string;
  gap?: number;
  font?: string;
  style?: React.CSSProperties;
}) {
  const t = useT();
  if (t < at || t > out + 8) return null;
  const gone = ramp(t, out, out + 8);
  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.06,
        letterSpacing: -size * 0.015,
        color,
        opacity: 1 - gone,
        transform: `translateY(${gone * -48}px)`,
        WebkitTextStroke: `${Math.round(size * 0.11)}px ${edge}`,
        paintOrder: 'stroke fill',
        ...style,
      }}
    >
      {children.split(' ').map((w, i) => {
        const p = pop(t, at + i * gap);
        return (
          <React.Fragment key={i}>
            {i ? ' ' : null}
            <span
              style={{
                display: 'inline-block',
                opacity: Math.min(1, p * 2),
                transform: `translateY(${(1 - p) * size * 0.55}px) rotate(${(1 - p) * (i % 2 ? 4 : -4)}deg) scale(${0.65 + 0.35 * p})`,
              }}
            >
              {w}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** University banner sign with graduation-cap emblem */
export function Sign({
  children,
  sub,
  at = 0,
  out = 9999,
  size = 64,
  x,
  y,
  center,
  bg = C.boardDark,
  border = C.gold,
  color = '#FFFFFF',
  tilt = 0,
}: {
  children: React.ReactNode;
  sub?: React.ReactNode;
  at?: number;
  out?: number;
  size?: number;
  x?: number;
  y: number;
  center?: boolean;
  bg?: string;
  border?: string;
  color?: string;
  tilt?: number;
}) {
  const t = useT();
  if (t < at || t > out + 8) return null;
  const p = pop(t, at, 12, 160);
  const gone = ramp(t, out, out + 8);
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        ...(center ? { left: 0, right: 0, display: 'flex', justifyContent: 'center' } : { left: x }),
      }}
    >
      <div
        style={{
          position: 'relative',
          opacity: Math.min(1, p * 2) * (1 - gone),
          transform: `translateY(${(1 - p) * 110 - gone * 55}px) rotate(${tilt + (1 - p) * 3.5}deg) scale(${0.72 + 0.28 * p})`,
          transformOrigin: '50% 100%',
        }}
      >
        <div
          style={{
            background: bg,
            border: `5px solid ${border}`,
            borderRadius: 26,
            padding: `${size * 0.24}px ${size * 0.56}px ${size * 0.28}px`,
            boxShadow: '0 12px 0 rgba(10, 14, 30, 0.55), 0 32px 68px rgba(8, 12, 28, 0.45)',
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.12, color }}>{children}</div>
          {sub ? (
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size * 0.46, lineHeight: 1.25, color: C.pad, marginTop: 6 }}>
              {sub}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Rounded pop-in chip */
export function Chip({
  children,
  at = 0,
  size = 42,
  bg = C.gold,
  color = C.ink,
  style,
}: {
  children: React.ReactNode;
  at?: number;
  size?: number;
  bg?: string;
  color?: string;
  style?: React.CSSProperties;
}) {
  const p = pop(useT(), at);
  return (
    <div
      style={{
        display: 'inline-block',
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.1,
        background: bg,
        color,
        borderRadius: size,
        padding: `${size * 0.24}px ${size * 0.54}px ${size * 0.28}px`,
        whiteSpace: 'nowrap',
        border: '3px solid rgba(255,255,255,0.8)',
        boxShadow: '0 8px 0 rgba(14, 18, 38, 0.45)',
        opacity: Math.min(1, p * 2),
        transform: `translateY(${(1 - p) * 55}px) scale(${0.6 + 0.4 * p})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Sleek floating phone bezel playing REAL recorded gameplay clips */
export function Phone({
  clip,
  startFrom = 0,
  playbackRate = 1.4,
  w = 430,
  style,
}: {
  clip: string;
  startFrom?: number;
  playbackRate?: number;
  w?: number;
  style?: React.CSSProperties;
}) {
  const h = Math.round(w * (768 / 432));
  const b = Math.round(w * 0.032);
  return (
    <div
      style={{
        width: w + b * 2,
        height: h + b * 2,
        borderRadius: w * 0.12,
        background: 'linear-gradient(145deg, #ffe066, #f2b71f 45%, #b88205)',
        padding: b,
        boxShadow: `0 0 0 3px rgba(255,255,255,0.22), 0 ${w * 0.09}px ${w * 0.22}px rgba(6, 10, 26, 0.55)`,
        ...style,
      }}
    >
      <div
        style={{
          width: w,
          height: h,
          borderRadius: w * 0.095,
          overflow: 'hidden',
          position: 'relative',
          background: '#0d1328',
        }}
      >
        <OffthreadVideo
          src={staticFile(`clips/${clip}.mp4`)}
          startFrom={startFrom}
          playbackRate={playbackRate}
          muted
          style={{ width: w, height: h, objectFit: 'cover', display: 'block' }}
        />
      </div>
    </div>
  );
}

/** Split blue & maroon university sunburst background */
export function SunburstBg({ dark = false, speed = 0.25 }: { dark?: boolean; speed?: number }) {
  const t = useT();
  const angle = t * speed;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: dark ? C.blueDark : C.blue }}>
      <div
        style={{
          position: 'absolute',
          inset: -520,
          background: `
            repeating-conic-gradient(from 0deg at 50% 54%, rgba(255,255,255,${dark ? 0.045 : 0.085}) 0deg 10deg, transparent 10deg 20deg),
            linear-gradient(115deg, ${dark ? C.blueDark : C.blue} 0%, ${C.blueDark} 50%, ${dark ? C.maroonDark : C.maroon} 50%, ${C.maroonDark} 100%)
          `,
          transform: `rotate(${angle}deg)`,
          transformOrigin: '50% 54%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 48%, transparent 40%, rgba(8, 12, 28, 0.45) 100%)',
        }}
      />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 12, background: C.gold }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 12, background: C.gold }} />
    </AbsoluteFill>
  );
}

/** Ruled binder paper background */
export function BinderBg() {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#ffffff',
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 55px, rgba(169, 191, 224, 0.55) 55px, rgba(169, 191, 224, 0.55) 57px)',
      }}
    >
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: 128, width: 4, background: '#e39aa3' }} />
      {[200, 540, 880].map((cy) => (
        <div
          key={cy}
          style={{
            position: 'absolute',
            left: 44,
            top: cy - 22,
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: '#cfdcee',
            boxShadow: 'inset 0 4px 8px rgba(22, 29, 51, 0.22)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
}

/** Explosive star & confetti particle burst */
export function Burst({
  at,
  x,
  y,
  n = 16,
  k = 1,
  colors = [C.gold, C.goldBright, '#ffffff', '#60a5fa', '#fb7185'],
}: {
  at: number;
  x: number;
  y: number;
  n?: number;
  k?: number;
  colors?: string[];
}) {
  const t = useT() - at;
  if (t < 0 || t > 46) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.22;
        const dist = (170 + ((i * 61) % 140)) * k * (1 - Math.exp(-t / 9));
        const grav = t * t * 0.14;
        const px = x + Math.cos(a) * dist * 1.25;
        const py = y + Math.sin(a) * dist + grav;
        const s = (12 + (i % 4) * 5) * k * ramp(t, 28, 46, 1, 0);
        const rot = t * (i % 2 ? 12 : -12) + i * 35;
        return (
          <rect
            key={i}
            x={px - s / 2}
            y={py - s * 0.35}
            width={s}
            height={s * 0.7}
            rx={2}
            fill={colors[i % colors.length]}
            transform={`rotate(${rot} ${px} ${py})`}
          />
        );
      })}
    </svg>
  );
}

/** Circular gold-rimmed iris wipe transition */
export function CapWipe({ at = [960, 540], children }: { at?: [number, number]; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const p = ramp(f, 0, PRE + 8, 0, 1);
  const r = p * 2300;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${at[0]}px ${at[1]}px)` }}>
      {children}
      {p > 0.02 && p < 0.98 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <circle cx={at[0]} cy={at[1]} r={r} fill="none" stroke={C.gold} strokeWidth={28} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
}
