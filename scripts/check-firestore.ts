/**
 * Does the small Firestore find, change and complain like the real one? `npm run check:firestore`
 * The real package works without a network as well: then it answers from its own memory. It lies in FIREBASE=/a/folder.
 */
import { createRequire } from 'node:module';
import { inspect } from 'node:util';
import { Cloud } from '../src/cloud/cloud.ts';
import { phone } from '../src/cloud/sdk.ts';
import { home } from './home.ts';

type Any = any;
const HOME = home('FIREBASE');
const need = createRequire(`${HOME}/package.json`);
const real: Any = { ...need('firebase/app'), ...need('firebase/firestore') };
const cloud = new Cloud({}, { now: () => Date.now(), set: (f, ms) => setTimeout(f, Math.min(ms, 1)) });
const box = phone(cloud, { error: () => {}, ms: 1 });
const ours: Any = { ...box['firebase/app'], ...box['firebase/firestore'] };
// Ours answers at once from the cloud. The real one only knows what it has written itself.
ours.getDocsFromCache = ours.getDocs;
ours.getDocFromCache = ours.getDoc;
real.setLogLevel('silent');

const db: Any[] = [];
for (const m of [real, ours]) {
  const d = m.getFirestore(m.initializeApp({ projectId: 'paliga', apiKey: 'x' }));
  if (m === real) await m.disableNetwork(d);
  db.push(d);
}
let [same, all] = [0, 0];
const tidy = (x: Any): Any => (x?.seconds !== undefined ? `T${x.seconds}.${x.nanoseconds}` : x?.path && x?.firestore ? `ref ${x.path}` : Array.isArray(x) ? x.map(tidy) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, tidy(v)])) : x);
async function compare(what: string, f: (m: Any, d: Any) => Any): Promise<void> {
  all++;
  const [a, b] = await Promise.all([real, ours].map(async (m, i) => {
    try {
      return inspect(tidy(await f(m, db[i])), { depth: 9, breakLength: 200 });
    } catch (e) {
      return `${(e as Any).name} ${(e as Any).code}: ${(e as Error).message}`;
    }
  }));
  if (a === b) same++;
  else console.log(`\n${what}\n  real  ${a}\n  ours  ${b}`);
}

/* ---------------------------------------------------------- questions */
const day = (n: number) => new Date(Date.UTC(2026, 11, n, 10));
const GAMES: Record<string, Any> = {
  g1: { home: 'Kapre', away: 'Duwende', court: 'Plaza', fans: 120, at: day(5), tags: ['derby', 'live'], points: { home: 48, away: 45 } },
  g2: { home: 'Tikbalang', away: 'Kapre', court: 'School', fans: 45, at: day(5), tags: [], points: { home: 39, away: 52 } },
  g3: { home: 'Duwende', away: 'Tikbalang', court: 'Plaza', fans: null, at: day(12), tags: ['live'] },
  g4: { home: 'Manananggal', away: 'Kapre', court: 'School', at: day(12), points: { home: 50, away: 55 } },
  g5: { home: 'kapre', away: 'Tikbalang', court: 'Plaza', fans: 45.5, at: day(19), tags: ['derby'] },
  g6: { home: 'Kapre', away: 'Manananggal', court: 'Moon', fans: '80', at: 'soon' },
};
for (const [i, m] of [real, ours].entries()) {
  for (const [k, v] of Object.entries(GAMES)) void m.setDoc(m.doc(db[i], 'games', k), v);
  void m.setDoc(m.doc(db[i], 'games/g1/messages/m1'), { by: 'joy', text: 'a' });
  void m.setDoc(m.doc(db[i], 'games/g2/messages/m2'), { by: 'ben', text: 'b' });
}
await new Promise((ok) => setTimeout(ok, 300));
const Q: Record<string, (m: Any) => Any[]> = {
  all: () => [],
  equal: (m) => [m.where('home', '==', 'Kapre')],
  not: (m) => [m.where('home', '!=', 'Kapre')],
  'not null': (m) => [m.where('fans', '!=', null)],
  null: (m) => [m.where('fans', '==', null)],
  bigger: (m) => [m.where('fans', '>', 45)],
  'bigger text': (m) => [m.where('fans', '>', '1')],
  range: (m) => [m.where('fans', '>=', 45), m.where('fans', '<', 120)],
  in: (m) => [m.where('court', 'in', ['Plaza', 'Moon'])],
  'not in': (m) => [m.where('court', 'not-in', ['Plaza', 'Moon'])],
  'in list': (m) => [m.where('tags', 'array-contains', 'live')],
  'in list any': (m) => [m.where('tags', 'array-contains-any', ['live', 'derby'])],
  dot: (m) => [m.where('points.home', '>', 45)],
  date: (m) => [m.where('at', '>=', day(12))],
  list: (m) => [m.where('tags', '==', ['live'])],
  map: (m) => [m.where('points', '==', { away: 45, home: 48 })],
  sorted: (m) => [m.orderBy('fans')],
  'sorted down': (m) => [m.orderBy('at', 'desc')],
  'sorted twice': (m) => [m.orderBy('court'), m.orderBy('home', 'desc')],
  limit: (m) => [m.orderBy('home'), m.limit(2)],
  last: (m) => [m.orderBy('home'), m.limitToLast(2)],
  'after value': (m) => [m.orderBy('home'), m.startAfter('Kapre')],
  'at value': (m) => [m.orderBy('home'), m.startAt('Kapre'), m.endAt('Tikbalang')],
  'equal and sorted': (m) => [m.where('court', '==', 'Plaza'), m.orderBy('at', 'desc')],
  'two ranges': (m) => [m.where('fans', '>', 1), m.where('home', '>', 'A')],
  or: (m) => [m.or(m.where('home', '==', 'Kapre'), m.where('away', '==', 'Kapre'))],
  'or and': (m) => [m.and(m.where('court', '==', 'School'), m.or(m.where('home', '==', 'Kapre'), m.where('away', '==', 'Kapre')))],
  id: (m) => [m.where(m.documentId(), '==', 'g3')],
  ids: (m) => [m.where(m.documentId(), 'in', ['g3', 'g1'])],
  'id down': (m) => [m.orderBy(m.documentId(), 'desc'), m.limit(2)],
};
for (const [k, f] of Object.entries(Q)) await compare(k, async (m, d) => (await m.getDocsFromCache(m.query(m.collection(d, 'games'), ...f(m)))).docs.map((x: Any) => x.id));
await compare('after a document', async (m, d) => {
  const c = m.collection(d, 'games');
  const first = await m.getDocsFromCache(m.query(c, m.orderBy('court'), m.limit(2)));
  return (await m.getDocsFromCache(m.query(c, m.orderBy('court'), m.startAfter(first.docs.at(-1)), m.limit(2)))).docs.map((x: Any) => x.id);
});
await compare('group', async (m, d) => (await m.getDocsFromCache(m.collectionGroup(d, 'messages'))).docs.map((x: Any) => x.ref.path));
await compare('sub', async (m, d) => (await m.getDocsFromCache(m.collection(d, 'games', 'g1', 'messages'))).docs.map((x: Any) => [x.id, x.data(), x.ref.parent.path, x.ref.parent.parent.id]));

/* ----------------------------------------------------------- changes */
const START = { n: 5, name: 'Joy', list: ['a', 'b'], deep: { x: 1, y: { z: 2 } }, at: day(1) };
const CHANGES: Record<string, (m: Any, r: Any) => Any> = {
  set: (m, r) => m.setDoc(r, { name: 'New' }),
  merge: (m, r) => m.setDoc(r, { name: 'New', deep: { x: 9 } }, { merge: true }),
  'merge list': (m, r) => m.setDoc(r, { list: ['c'] }, { merge: true }),
  'merge nothing': (m, r) => m.setDoc(r, { deep: {} }, { merge: true }),
  update: (m, r) => m.updateDoc(r, { name: 'New' }),
  'update map': (m, r) => m.updateDoc(r, { deep: { x: 9 } }),
  'update dot': (m, r) => m.updateDoc(r, { 'deep.x': 9, 'deep.y.q': 1 }),
  'update pairs': (m, r) => m.updateDoc(r, 'name', 'New', 'deep.x', 3),
  add: (m, r) => m.updateDoc(r, { n: m.increment(3), k: m.increment(1), name: m.increment(2) }),
  'add deep': (m, r) => m.updateDoc(r, { 'deep.y.z': m.increment(-1) }),
  'set add': (m, r) => m.setDoc(r, { n: m.increment(3) }),
  'merge add': (m, r) => m.setDoc(r, { n: m.increment(3), deep: { x: m.increment(1) } }, { merge: true }),
  union: (m, r) => m.updateDoc(r, { list: m.arrayUnion('b', 'c', 'c'), other: m.arrayUnion('x') }),
  without: (m, r) => m.updateDoc(r, { list: m.arrayRemove('a', 'q'), name: m.arrayRemove('J') }),
  gone: (m, r) => m.updateDoc(r, { name: m.deleteField(), 'deep.x': m.deleteField() }),
  'merge gone': (m, r) => m.setDoc(r, { name: m.deleteField() }, { merge: true }),
  time: (m, r) => m.updateDoc(r, { at: m.serverTimestamp() }),
};
for (const [k, f] of Object.entries(CHANGES)) await compare(k, async (m, d) => {
  const r = m.doc(d, 'changes', k.replace(' ', '-'));
  void m.setDoc(r, START);
  void f(m, r).catch(() => undefined);
  // On the phone itself, before the cloud has answered.
  const s: Any = await new Promise((ok) => {
    const stop = m.onSnapshot(r, (x: Any) => (setTimeout(() => stop()), ok(x)));
  });
  return s.data();
});

/* -------------------------------------------------------- complaints */
const WRONG: Record<string, (m: Any, d: Any) => Any> = {
  'doc odd': (m, d) => m.doc(d, 'games'),
  'collection even': (m, d) => m.collection(d, 'games', 'g1'),
  'doc empty': (m, d) => m.doc(d, ''),
  'doc slash': (m, d) => m.doc(d, 'a//b'),
  undefined: (m, d) => m.addDoc(m.collection(d, 'games'), { a: undefined }).then(() => 1),
  'undefined deep': (m, d) => m.setDoc(m.doc(d, 'games/x'), { a: { b: undefined } }),
  function: (m, d) => m.setDoc(m.doc(d, 'games/x'), { a: () => 1 }),
  'list in list': (m, d) => m.setDoc(m.doc(d, 'games/x'), { a: [[1]] }),
  text: (m, d) => m.setDoc(m.doc(d, 'games/x'), 'hello'),
  own: (m, d) => m.setDoc(m.doc(d, 'games/x'), { a: new (class Game {})() }),
  'where undefined': (m, d) => m.query(m.collection(d, 'games'), m.where('a', '==', undefined)),
  'in no list': (m, d) => m.query(m.collection(d, 'games'), m.where('a', 'in', 'x')),
  order: (m, d) => m.query(m.collection(d, 'games'), m.orderBy('a', 'down')),
  'time in list': (m, d) => m.setDoc(m.doc(d, 'games/x'), { a: [m.serverTimestamp()] }),
  'no app': (m) => m.getApp('other'),
};
const ids = (t: string) => t.replace(/games\/\w{20}\b/g, 'games/ID');
for (const [k, f] of Object.entries(WRONG)) {
  all++;
  const [a, b] = await Promise.all([real, ours].map(async (m, i) => {
    try {
      const r = f(m, db[i]);
      if (r?.then) await Promise.race([r, new Promise((ok) => setTimeout(ok, 50))]);
      return 'nothing';
    } catch (e) {
      return ids(`${(e as Any).name} ${(e as Any).code}: ${(e as Error).message}`);
    }
  }));
  if (a === b) same++;
  else console.log(`\n${k}\n  real  ${a}\n  ours  ${b}`);
}
console.log(`\n${same} of ${all} answers the same`);
process.exit(same === all ? 0 : 1);
