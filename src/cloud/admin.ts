/** `firebase-admin`: the same cloud, but seen by your own server. It has the master key, so no rule stops it. */
import { type Ask, type Cloud, copy, FirebaseError, Later, type Op, search, type Write } from './cloud.ts';
import { Timestamp, type Doc } from './rules.ts';

type Any = any;
export function admin(cloud: Cloud): Record<string, Any> {
  const apps: Any[] = [];
  const open = (t: string): Doc => {
    try {
      return JSON.parse(atob(t.split('.')[1]!)) as Doc;
    } catch {
      throw new FirebaseError('auth/argument-error', 'Decoding Firebase ID token failed. Make sure you passed the entire string JWT which represents an ID token.');
    }
  };
  const of = (uid: string) => {
    const p = cloud.people.get(uid);
    if (!p) throw new FirebaseError('auth/user-not-found', 'There is no user record corresponding to the provided identifier.');
    return p;
  };
  const record = (p: ReturnType<typeof of>) => ({ uid: p.uid, email: p.email ?? undefined, displayName: p.displayName ?? undefined, disabled: false, customClaims: Object.fromEntries(Object.entries(p.token).filter(([k]) => !/^(email|email_verified|name)$/.test(k))) });
  const auth = {
    verifyIdToken: async (t: Any) => {
      if (typeof t !== 'string' || !t) throw new FirebaseError('auth/argument-error', 'First argument to verifyIdToken() must be a Firebase ID token string.');
      const x = open(t);
      if (t.split('.')[2] !== 'signature' || !cloud.people.has(x['sub'] as string)) throw new FirebaseError('auth/argument-error', 'Firebase ID token has invalid signature. See https://firebase.google.com/docs/auth/admin/verify-id-tokens for details on how to retrieve an ID token.');
      return { ...x, uid: x['sub'] };
    },
    setCustomUserClaims: async (uid: string, claims: Doc | null) => {
      const p = of(uid);
      for (const k of Object.keys(p.token)) if (!/^(email|email_verified|name)$/.test(k)) delete p.token[k];
      Object.assign(p.token, claims);
    },
    getUser: async (uid: string) => record(of(uid)),
    getUserByEmail: async (email: string) => record([...cloud.people.values()].find((p) => p.email === email) ?? of('?')),
    deleteUser: async (uid: string) => void (of(uid), cloud.people.delete(uid)),
  };
  class Snapshot {
    readonly id: string;
    readonly ref: Doc_;
    readonly exists: boolean;
    readonly #d?: Doc;
    constructor(path: string, d?: Doc) {
      this.ref = new Doc_(path);
      this.id = this.ref.id;
      this.exists = !!d;
      this.#d = d;
    }
    data() {
      return this.#d && (copy(this.#d) as Doc);
    }
    get(f: string) {
      return f.split('.').reduce((x: Any, k) => x?.[k], this.data());
    }
  }
  const go = async (...w: Write[]) => (await Promise.resolve(), cloud.commit(w, null, true), { writeTime: Timestamp.fromMillis(cloud.clock.now()) });
  class Doc_ {
    readonly path: string;
    readonly id: string;
    constructor(path: string) {
      this.path = path;
      this.id = path.split('/').at(-1)!;
    }
    collection(id: string) {
      return new Collection(`${this.path}/${id}`);
    }
    async get() {
      cloud.counts.reads++;
      return new Snapshot(this.path, cloud.docs.get(this.path));
    }
    set(data: Doc, o: { merge?: boolean } = {}) {
      return go({ path: this.path, how: o.merge ? 'merge' : 'set', data });
    }
    update(data: Doc) {
      return go({ path: this.path, how: 'update', data });
    }
    delete() {
      return go({ path: this.path, how: 'delete' });
    }
  }
  class Query {
    readonly ask: Ask;
    constructor(ask: Ask) {
      this.ask = ask;
      Object.defineProperty(this, 'ask', { enumerable: false });
    }
    where(f: string, op: Op, v: Any) {
      return new Query({ ...this.ask, where: [...this.ask.where, { f, op, v }] });
    }
    orderBy(f: string, how = 'asc') {
      return new Query({ ...this.ask, by: [...this.ask.by, [f, how !== 'asc']] });
    }
    limit(n: number) {
      return new Query({ ...this.ask, limit: n });
    }
    async get() {
      const docs = search(cloud.docs, this.ask).map(([p, d]) => new Snapshot(p, d));
      cloud.counts.reads += Math.max(1, docs.length);
      return { docs, size: docs.length, empty: !docs.length, forEach: (f: (d: Snapshot) => void) => docs.forEach(f) };
    }
  }
  class Collection extends Query {
    readonly path: string;
    readonly id: string;
    constructor(path: string) {
      super({ path, where: [], by: [] });
      this.path = path;
      this.id = path.split('/').at(-1)!;
    }
    doc(id = cloud.name()) {
      return new Doc_(`${this.path}/${id}`);
    }
    async add(data: Doc) {
      const d = this.doc();
      await d.set(data);
      return d;
    }
  }
  const db = {
    collection: (p: string) => new Collection(p),
    doc: (p: string) => new Doc_(p),
    batch: () => {
      const all: Write[] = [];
      const b: Any = { set: (d: Doc_, data: Doc, o: { merge?: boolean } = {}) => (all.push({ path: d.path, how: o.merge ? 'merge' : 'set', data }), b), update: (d: Doc_, data: Doc) => (all.push({ path: d.path, how: 'update', data }), b), delete: (d: Doc_) => (all.push({ path: d.path, how: 'delete' }), b), commit: () => go(...all) };
      return b;
    },
    runTransaction: async (f: (tx: Any) => Promise<Any>) => {
      const all: Write[] = [];
      const tx: Any = { get: (d: Doc_) => d.get(), set: (d: Doc_, data: Doc) => (all.push({ path: d.path, how: 'set', data }), tx), update: (d: Doc_, data: Doc) => (all.push({ path: d.path, how: 'update', data }), tx), delete: (d: Doc_) => (all.push({ path: d.path, how: 'delete' }), tx) };
      const r = await f(tx);
      await go(...all);
      return r;
    },
  };
  return {
    'firebase-admin/app': { initializeApp: (o: Any = {}) => (apps.push({ name: '[DEFAULT]', options: o }), apps.at(-1)), getApps: () => apps, cert: (x: Any) => x, applicationDefault: () => ({}) },
    'firebase-admin/auth': { getAuth: () => auth },
    'firebase-admin/firestore': { getFirestore: () => db, Timestamp, FieldValue: { serverTimestamp: () => new Later('time'), increment: (n: number) => new Later('add', n), arrayUnion: (...x: Any[]) => new Later('union', x), arrayRemove: (...x: Any[]) => new Later('without', x), delete: () => new Later('gone') } },
  };
}
