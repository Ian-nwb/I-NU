/**
 * Everything that is remembered. It stays on this phone, or in this browser.
 * The page writes its storage to the disk only once a minute or so. If Android ends the app before that, the last class
 * would be gone. So on a phone there is a second copy in the settings of the app, which is written at once.
 */
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { useSyncExternalStore } from 'react';
import type { LangId } from '../lang/print.ts';
import { START } from '../three/looks.ts';
import type { Look } from '../three/person.ts';

export type Real = Exclude<LangId, 'plain'>;
export interface Mark {
  got: number;
  of: number;
  at: number;
  tries: number;
}
export interface Save {
  v: 1;
  /** Goes up with every change, so the newer one of two copies is known. */
  n: number;
  /** The day of enrollment. Null: not a student yet. */
  enrolled: string | null;
  name: string;
  why: string;
  no: string;
  lang: Real;
  look: Look;
  /** What is on the ID. */
  pic: '3d' | 'cam';
  /** Classes that the entrance exam made unnecessary. */
  credited: string[];
  /** Attended classes: how much was right the first time. */
  classes: Record<string, Mark>;
  /** Classes and labs that were left in the middle: the page, and what was right so far. */
  open: Record<string, { page: number; got: number; of: number }>;
  /** Labs, quizzes, exams and projects. The best try counts. */
  marks: Record<string, Mark>;
  /** Scenes on campus: which answer was given. */
  scenes: Record<string, number>;
  /** What was said to whom, as dodong.lent. People remember. */
  talks: Record<string, number>;
  /** How often the language was changed. */
  shifts: number;
  theme: 'auto' | 'day' | 'night';
  sound: boolean;
  music: boolean;
  /** The subject that is open on the desk. */
  at: string;
  /** Certificates and the diploma, with the day they were given. */
  papers: Record<string, number>;
}
export const EMPTY: Save = { v: 1, n: 0, enrolled: null, name: '', why: '', no: '', lang: 'java', look: START, pic: '3d', credited: [], classes: {}, open: {}, marks: {}, scenes: {}, talks: {}, shifts: 0, theme: 'auto', sound: true, music: true, at: 'fop', papers: {} };
const KEY = 'ian-nwb-university';
const PHOTO = 'ian-nwb-university-photo';

const parse = (text: string | null): Save => {
  try {
    const old = JSON.parse(text ?? 'null') as Save | null;
    return old?.v === 1 ? { ...EMPTY, ...old, look: { ...START, ...old.look } } : EMPTY;
  } catch {
    return EMPTY;
  }
};
const local = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const keep = (key: string, value: string | null): void => {
  if (phone) void (value === null ? Preferences.remove({ key }) : Preferences.set({ key, value }));
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* Private mode: it lasts as long as the page is open. */
  }
};
const phone = Capacitor.isNativePlatform();
let save = parse(local(KEY));
let photo = local(PHOTO);

/** Has to run before the first screen. Takes the second copy if it is newer. */
export async function wakeUp(): Promise<void> {
  if (!phone) return;
  const copy = parse((await Preferences.get({ key: KEY })).value);
  if (copy.n > save.n) save = copy;
  photo ??= (await Preferences.get({ key: PHOTO })).value;
}
const ears = new Set<() => void>();
const listen = (e: () => void) => (ears.add(e), () => void ears.delete(e));
const tell = () => ears.forEach((e) => e());
export const onSave = (f: () => void): void => void ears.add(f);

export const getSave = (): Save => save;
export function change(f: (s: Save) => Partial<Save>): void {
  save = { ...save, ...f(save), n: save.n + 1 };
  keep(KEY, JSON.stringify(save));
  tell();
}
export const useSave = (): Save => useSyncExternalStore(listen, getSave, getSave);

/** The photo is big and rarely changes, so it lies in a drawer of its own. It never leaves the phone. */
export const getPhoto = (): string | null => photo;
export function setPhoto(url: string | null): void {
  photo = url;
  keep(PHOTO, url);
  tell();
}
export const usePhoto = (): string | null => useSyncExternalStore(listen, getPhoto, getPhoto);

export const newNumber = (): string => `${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`;
const mark = (old: Mark | undefined, got: number, of: number): Mark => {
  const tries = (old?.tries ?? 0) + 1;
  // The best try counts, whatever it was out of.
  return old && old.got / old.of >= got / of ? { ...old, tries } : { got, of, at: Date.now(), tries };
};
export function attended(id: string, got: number, of: number): void {
  change((s) => {
    const open = { ...s.open };
    delete open[id];
    return { classes: { ...s.classes, [id]: mark(s.classes[id], got, of) }, open };
  });
}
export function graded(id: string, got: number, of: number): void {
  change((s) => {
    const open = { ...s.open };
    delete open[id];
    return { marks: { ...s.marks, [id]: mark(s.marks[id], got, of) }, open };
  });
}
export const bookmark = (id: string, page: number, got: number, of: number): void => change((s) => ({ open: { ...s.open, [id]: { page, got, of } } }));

/** Transfer credentials: progress as one long line of text. The photo stays where it is. */
export const toText = (): string => btoa(unescape(encodeURIComponent(JSON.stringify(save))));
export function fromText(text: string): boolean {
  try {
    const s = JSON.parse(decodeURIComponent(escape(atob(text.trim())))) as Save;
    // A damaged code must not leave a student behind that the app cannot open.
    const same = <T extends object>(x: Partial<T>, like: T) => Object.entries(like).every(([k, v]) => v === null || x[k as keyof T] === undefined || (x[k as keyof T] !== null && typeof x[k as keyof T] === typeof v));
    if (s.v !== 1 || typeof s.enrolled !== 'string' || !same(s, EMPTY) || !same(s.look, START) || !Array.isArray(s.credited) || !Array.isArray(s.look.extra)) return false;
    change(() => ({ ...EMPTY, ...s, look: { ...START, ...s.look }, pic: photo ? s.pic : '3d' }));
    return true;
  } catch {
    return false;
  }
}
export function dropOut(): void {
  setPhoto(null);
  change((s) => ({ ...EMPTY, theme: s.theme, sound: s.sound, music: s.music }));
}
