/**
 * Music and sounds. Everything in public/sound was made for this app, note by note, so nobody can ask for royalties.
 * Two switches, one for the music and one for the sounds, and silence as soon as the app is not on the screen.
 */
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useEffect } from 'react';
import { getSave, onSave } from '../state/save.ts';

export type Song = 'campus' | 'night' | 'exam' | 'anthem';
export type Fx = 'tap' | 'page' | 'good' | 'bad' | 'bell' | 'stamp' | 'shutter' | 'cash' | 'bark' | 'meow' | 'horn' | 'whistle' | 'cheer' | 'gate' | 'pop' | 'kick' | 'chime' | 'sizzle' | 'boo' | 'shh';
/** What one hears when nobody says anything. */
export type Air = 'train' | 'canteen' | 'field' | 'street' | 'room' | 'night';
const LOUD: Partial<Record<Fx, number>> = { tap: 0.3, page: 0.75, good: 0.6, bad: 0.4, bell: 0.4, stamp: 0.75, horn: 0.42, whistle: 0.35, cheer: 0.7, cash: 0.6, bark: 0.6, meow: 0.55, gate: 0.7, pop: 0.6, kick: 0.6, chime: 0.4, sizzle: 0.5, boo: 0.5, shh: 0.6 };
const SHAKE: Partial<Record<Fx, number>> = { bad: 35, stamp: 45, horn: 30, gate: 25 };

let ctx: AudioContext | null = null;
let songs: GainNode;
let sounds: GainNode;
const files = new Map<string, Promise<AudioBuffer | null>>();

function start(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext({ latencyHint: 'interactive' });
  } catch {
    return null;
  }
  songs = ctx.createGain();
  sounds = ctx.createGain();
  songs.connect(ctx.destination);
  sounds.connect(ctx.destination);
  return ctx;
}
/** A phone that cannot play the file stays quiet. That is no reason to stop. */
const load = (name: string): Promise<AudioBuffer | null> => {
  const old = files.get(name);
  if (old) return old;
  const c = start();
  const p = !c
    ? Promise.resolve(null)
    : fetch(new URL(`sound/${name}.ogg`, document.baseURI))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(name))))
        .then((b) => c.decodeAudioData(b))
        .catch(() => null);
  files.set(name, p);
  return p;
};

export function play(what: Fx, speed = 1): void {
  if (!getSave().sound) return;
  const c = start();
  if (SHAKE[what]) navigator.vibrate?.(SHAKE[what]);
  if (!c) return;
  if (c.state === 'suspended') void c.resume();
  const asked = performance.now();
  void load(what).then((b) => {
    // Better no sound than one that comes too late.
    if (!b || performance.now() - asked > 400) return;
    const s = c.createBufferSource();
    const g = c.createGain();
    s.buffer = b;
    // Never exactly the same twice: a page is not a recording of a page.
    s.playbackRate.value = speed * (what === 'tap' || what === 'page' ? 0.94 + Math.random() * 0.12 : 1);
    g.gain.value = LOUD[what] ?? 0.6;
    s.connect(g).connect(sounds);
    s.start();
  });
}

/* ---------------------------------------------------------------- music */

let want: Song = 'campus';
let soft = 1;
let now: { song: Song; src: AudioBufferSourceNode; gain: GainNode } | null = null;
let turn = 0;

const LEVEL = 0.5;
const slide = (g: GainNode, to: number, sec: number) => {
  const t = ctx!.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(g.gain.value, t);
  g.gain.linearRampToValueAtTime(to, t + sec);
};
function tune(): void {
  const on = getSave().music;
  if (!ctx) return;
  if (now && (!on || now.song !== want)) {
    const old = now;
    now = null;
    slide(old.gain, 0, 0.7);
    old.src.stop(ctx.currentTime + 0.75);
  }
  if (!on) return;
  slide(songs, soft * LEVEL, 0.6);
  if (now) return;
  const mine = ++turn;
  const song = want;
  void load(song).then((b) => {
    if (!b || !ctx || mine !== turn || now || want !== song || !getSave().music) return;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = b;
    src.loop = true;
    gain.gain.value = 0;
    src.connect(gain).connect(songs);
    src.start(ctx.currentTime + 0.05);
    now = { song, src, gain };
    slide(gain, 1, 1.4);
  });
}
/** Several screens may have a wish. The one on top decides. */
interface Wish {
  song: Song | null;
  volume: number;
  level: number;
}
const wishes = new Set<Wish>();
function settle(): void {
  const all = [...wishes].sort((a, b) => b.level - a.level);
  want = all.find((w) => w.song)?.song ?? want;
  soft = all[0]?.volume ?? 1;
  tune();
}
/** Music for as long as this screen is open. Without a song it only changes how loud it is: in class it is softer, so that reading is possible. */
export function useSong(song: Song | null, volume = 1, level = 1): void {
  useEffect(() => {
    const w = { song, volume, level };
    wishes.add(w);
    settle();
    return () => (wishes.delete(w), settle());
  }, [song, volume, level]);
}

/* ---------------------------------------------------------------- places */

const BREATH: Record<Air, number> = { train: 0.42, canteen: 0.3, field: 0.34, street: 0.34, room: 0.3, night: 0.3 };
let air: { src: AudioBufferSourceNode; gain: GainNode; name: Air } | null = null;
let blowing: Air | null = null;
function blow(name: Air | null): void {
  blowing = name;
  const c = name ? start() : ctx;
  if (!c) return;
  if (air && air.name !== name) {
    slide(air.gain, 0, 0.5);
    air.src.stop(c.currentTime + 0.55);
    air = null;
  }
  if (!name || air || !getSave().sound) return;
  void load(`air-${name}`).then((b) => {
    if (!b || !ctx || blowing !== name || air || !getSave().sound) return;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = b;
    src.loop = true;
    gain.gain.value = 0;
    src.connect(gain).connect(sounds);
    src.start();
    air = { src, gain, name };
    slide(gain, BREATH[name], 1.2);
  });
}
/** What the place sounds like, for as long as one is there. */
export function useAir(name: Air | null): void {
  useEffect(() => {
    blow(name);
    return () => blow(null);
  }, [name]);
}
/** The train sings higher when it is fast, and keeps quiet when it stands. */
export function pace(speed: number): void {
  if (air?.name !== 'train' || !ctx) return;
  air.src.playbackRate.setTargetAtTime(0.35 + speed * 0.65, ctx.currentTime, 0.2);
  air.gain.gain.setTargetAtTime(BREATH.train * (0.12 + speed * 0.88), ctx.currentTime, 0.25);
}

let voice: GainNode | null = null;
/** Stops in the middle of the word. */
export function hush(): void {
  if (voice && ctx) voice.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
  voice = null;
}
/** How somebody talks, without saying anything: one tone for every syllable, higher at the end of a question. */
export function murmur(text: string, pitch: number, gap: number): void {
  hush();
  const c = ctx;
  if (!pitch || !getSave().sound || !c || c.state !== 'running') return;
  const out = c.createGain();
  const soften = c.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = 900 + pitch * 3;
  out.gain.value = 0.2;
  soften.connect(out).connect(sounds);
  voice = out;
  const words = text.split(' ');
  words.slice(0, 44).forEach((w, i) => {
    const n = Math.max(1, Math.min(3, w.match(/[aeiouy]+/gi)?.length ?? 1));
    const asks = i > words.length - 4 && text.endsWith('?');
    for (let k = 0; k < n; k++) {
      const at = c.currentTime + 0.04 + (i + k / n) * gap;
      const o = c.createOscillator();
      const g = c.createGain();
      const f = pitch * (0.9 + Math.random() * 0.26) * (asks ? 1.18 : 1);
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, at);
      o.frequency.linearRampToValueAtTime(f * (0.94 + Math.random() * 0.14), at + 0.06);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.5, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.004, at + Math.min(0.085, (gap / n) * 1.1));
      o.connect(g).connect(soften);
      o.start(at);
      o.stop(at + 0.1);
    }
  });
}

/** Browsers only allow sound after the first touch. From then on everything is ready. */
let awake = false;
const wake = () => {
  const c = start();
  if (!c) return;
  if (c.state === 'suspended' && !document.hidden) void c.resume();
  if (awake) return;
  awake = true;
  for (const f of ['tap', 'page', 'good', 'bad', 'pop', 'stamp', 'bell'] as Fx[]) void load(f);
  tune();
  // The rare ones can wait until the phone has nothing to do.
  setTimeout(() => (['shutter', 'cash', 'bark', 'meow', 'horn', 'whistle', 'cheer', 'gate'] as Fx[]).forEach((f) => void load(f)), 2500);
};
const quiet = (yes: boolean) => ctx && (yes ? ctx.suspend() : ctx.resume()).catch(() => undefined);

export function soundCheck(): void {
  addEventListener('pointerdown', wake, { capture: true });
  addEventListener('keydown', wake, { capture: true });
  document.addEventListener('visibilitychange', () => void quiet(document.hidden));
  onSave(tune);
  onSave(() => blow(blowing));
  if (Capacitor.isNativePlatform()) {
    void App.addListener('appStateChange', ({ isActive }) => void quiet(!isActive));
    // Inside an app nobody has to touch the screen first.
    wake();
  }
}
