/**
 * Music and sounds. Everything in public/sound was made for this app, note by note, so nobody can ask for royalties.
 * Two switches, one for the music and one for the sounds, and silence as soon as the app is not on the screen.
 */
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useEffect } from 'react';
import { getSave, onSave } from '../state/save.ts';

export type Song = 'campus' | 'night' | 'exam' | 'anthem';
export type Fx = 'tap' | 'page' | 'good' | 'bad' | 'bell' | 'stamp' | 'shutter' | 'cash' | 'bark' | 'meow' | 'horn' | 'whistle' | 'cheer' | 'gate' | 'pop';
const LOUD: Partial<Record<Fx, number>> = { tap: 0.3, page: 0.75, good: 0.6, bad: 0.4, bell: 0.4, stamp: 0.75, horn: 0.42, whistle: 0.35, cheer: 0.7, cash: 0.6, bark: 0.6, meow: 0.55, gate: 0.7, pop: 0.6 };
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
  if (Capacitor.isNativePlatform()) {
    void App.addListener('appStateChange', ({ isActive }) => void quiet(!isActive));
    // Inside an app nobody has to touch the screen first.
    wake();
  }
}
