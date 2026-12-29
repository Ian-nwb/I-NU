/** Everything that is taught. A new subject is one file and one line here. */
import { useSyncExternalStore } from 'react';
import { SUBJECTS } from './curriculum.ts';
import type { Class, Course, Test } from './types.ts';

const FILES: Record<string, () => Promise<Course>> = {
  fop: () => import('./fop/index.ts').then((m) => m.FOP),
  itc: () => import('./itc.ts').then((m) => m.default),
  hsp: () => import('./hsp.ts').then((m) => m.default),
  ipr: () => import('./ipr.ts').then((m) => m.default),
  dis: () => import('./dis.ts').then((m) => m.default),
  oop: () => import('./oop.ts').then((m) => m.default),
  dsa: () => import('./dsa.ts').then((m) => m.default),
  plt: () => import('./plt.ts').then((m) => m.default),
  ite: () => import('./ite.ts').then((m) => m.default),
  ifm: () => import('./ifm.ts').then((m) => m.default),
  spi: () => import('./spi.ts').then((m) => m.default),
  ade: () => import('./ade.ts').then((m) => m.default),
  coa: () => import('./coa.ts').then((m) => m.default),
  dbs: () => import('./dbs.ts').then((m) => m.default),
  ne1: () => import('./ne1.ts').then((m) => m.default),
  wst: () => import('./wst.ts').then((m) => m.default),
  qua: () => import('./qua.ts').then((m) => m.default),
  mm1: () => import('./mm1.ts').then((m) => m.default),
  ne2: () => import('./ne2.ts').then((m) => m.default),
  sia: () => import('./sia.ts').then((m) => m.default),
  ipt: () => import('./ipt.ts').then((m) => m.default),
  pjm: () => import('./pjm.ts').then((m) => m.default),
  sad: () => import('./sad.ts').then((m) => m.default),
  ia1: () => import('./ia1.ts').then((m) => m.default),
  git: () => import('./git.ts').then((m) => m.default),
  os: () => import('./os.ts').then((m) => m.default),
  aip: () => import('./aip.ts').then((m) => m.default),
  hci: () => import('./hci.ts').then((m) => m.default),
  mm2: () => import('./mm2.ts').then((m) => m.default),
  mo1: () => import('./mo1.ts').then((m) => m.default),
  ia2: () => import('./ia2.ts').then((m) => m.default),
  we1: () => import('./we1.ts').then((m) => m.default),
  sam: () => import('./sam.ts').then((m) => m.default),
  we2: () => import('./we2.ts').then((m) => m.default),
  mo2: () => import('./mo2.ts').then((m) => m.default),
};
/** Which subjects can be opened. */
export const OPEN = new Set(Object.keys(FILES));
export const COURSES = new Map<string, Course>();
/** The open subjects, in the order of the curriculum. */
export const TAUGHT: Course[] = [];

const where = new Map<string, Course>();
/** The course that a class or a test belongs to. */
export const courseOf = (item: string): Course => where.get(item)!;
export const itemOf = (c: Course, id: string): Class | Test => c.classes.find((k) => k.id === id) ?? c.tests.find((t) => t.id === id)!;

let ready = false;
const ears = new Set<() => void>();
let once: Promise<void> | null = null;
/** The subjects lie in files of their own, so that the first screen does not have to wait for them. */
export const load = (): Promise<void> =>
  (once ??= Promise.all(Object.values(FILES).map((f) => f())).then((all) => {
    for (const c of all) {
      COURSES.set(c.id, c);
      for (const p of c.plan) where.set(p.id, c);
    }
    TAUGHT.push(...SUBJECTS.flatMap((s) => COURSES.get(s.id) ?? []));
    ready = true;
    ears.forEach((e) => e());
  }));
export const useCourses = (): boolean =>
  useSyncExternalStore(
    (e) => (ears.add(e), () => void ears.delete(e)),
    () => ready,
  );
/** How many classes there are in all open subjects. */
export const CLASSES = (): number => TAUGHT.reduce((n, c) => n + c.classes.length, 0);
