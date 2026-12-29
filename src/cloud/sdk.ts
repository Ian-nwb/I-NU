/** The packages `firebase/app`, `firebase/auth` and `firebase/firestore`, for one phone that is connected to the small cloud. */
import { apply, type Ask, type Cloud, copy, type Filter, FirebaseError, ID, isMap, Later, type Op, type Person, search, type Write } from './cloud.ts';
import { same, Timestamp, type Doc } from './rules.ts';

type Any = any;
export interface Line {
  /** Where the box writes what nobody has caught. */
  error: (t: string) => void;
  /** Ways to and from the cloud take a moment, in milliseconds. */
  ms?: number;
}
const VERSION = '13.5.1';

export function phone(cloud: Cloud, line: Line, first?: string | null): Record<string, Any> {
  const ms = line.ms ?? 120;
  const wait = (n = ms) => new Promise<void>((ok) => void cloud.clock.set(() => ok(), n));
  let me: Person | null = (first && cloud.people.get(first)) || null;
  const who = () => cloud.who(me?.uid);

  /* ------------------------------------------------------------ app */
  const apps: Any[] = [];
  const initializeApp = (options: Doc = {}, name = '[DEFAULT]') => {
    const old = apps.find((a) => a.name === name);
    if (old) {
      if (JSON.stringify(old.options) !== JSON.stringify(options)) throw new FirebaseError('app/duplicate-app', `Firebase: Firebase App named '${name}' already exists with different options or config (app/duplicate-app).`);
      return old;
    }
    const a = { name, options, automaticDataCollectionEnabled: true };
    apps.push(a);
    return a;
  };
  const app = (name = '[DEFAULT]') => {
    const a = apps.find((x) => x.name === name);
    if (!a) throw new FirebaseError('app/no-app', `Firebase: No Firebase App '${name}' has been created - call initializeApp() first (app/no-app).`);
    return a;
  };

  /* ----------------------------------------------------------- auth */
  const said = (code: string, text = 'Error') => new FirebaseError(code, `Firebase: ${text} (${code}).`);
  const userOf = (p: Person | null): Any =>
    p && {
      uid: p.uid,
      email: p.email,
      displayName: p.displayName,
      emailVerified: p.token['email_verified'] === true,
      isAnonymous: !p.email,
      photoURL: null,
      providerId: 'firebase',
      getIdToken: async () => `eyJhbGciOiJSUzI1NiJ9.${btoa(JSON.stringify({ sub: p.uid, ...p.token }))}.signature`,
      getIdTokenResult: async () => ({ claims: { sub: p.uid, user_id: p.uid, ...p.token }, token: '' }),
      reload: async () => {},
      delete: async () => void (await wait(), cloud.people.delete(p.uid), change(null)),
    };
  const auth: Any = { name: '[DEFAULT]', currentUser: userOf(me), app: undefined, signOut: () => signOut(), onAuthStateChanged: (f: Any, no?: Any) => onAuthStateChanged(auth, f, no), authStateReady: async () => {} };
  const ears = new Set<(u: Any) => void>();
  const change = (p: Person | null) => {
    me = p;
    auth.currentUser = userOf(p);
    for (const f of [...ears]) f(auth.currentUser);
    // Whoever listens has to ask again: maybe he may see something else now.
    for (const l of [...looks]) l.again();
  };
  const onAuthStateChanged = (_: Any, f: Any, _no?: Any): (() => void) => {
    const next = typeof f === 'function' ? f : (u: Any) => f.next?.(u);
    let gone = false;
    const g = (u: Any) => !gone && next(u);
    // The first answer comes a little later: the phone has to look whether somebody was signed in.
    cloud.clock.set(() => {
      if (gone) return;
      g(auth.currentUser);
      ears.add(g);
    }, 30);
    return () => void ((gone = true), ears.delete(g));
  };
  const signOut = async () => void (await wait(10), change(null));
  const good = (email: Any) => typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const enter = async (p: Person) => (change(p), { user: auth.currentUser, providerId: null, operationType: 'signIn' });
  const signUp = async (_: Any, email: string, password: string) => {
    await wait();
    if (!good(email)) throw said('auth/invalid-email');
    if (!password) throw said('auth/missing-password');
    if (password.length < 6) throw said('auth/weak-password', 'Password should be at least 6 characters');
    if ([...cloud.people.values()].some((p) => p.email === email.toLowerCase())) throw said('auth/email-already-in-use');
    const p: Person = { uid: cloud.name(28), email: email.toLowerCase(), password, displayName: null, token: { email: email.toLowerCase(), email_verified: false }, made: cloud.clock.now() };
    cloud.people.set(p.uid, p);
    return enter(p);
  };
  const signIn = async (_: Any, email: string, password: string) => {
    await wait();
    if (!good(email)) throw said('auth/invalid-email');
    if (!password) throw said('auth/missing-password');
    const p = [...cloud.people.values()].find((x) => x.email === email.toLowerCase());
    if (!p || p.password !== password) throw said('auth/invalid-credential');
    return enter(p);
  };
  class Provider {
    readonly providerId: string;
    constructor(id: string) {
      this.providerId = id;
    }
    addScope() {
      return this;
    }
    setCustomParameters() {
      return this;
    }
  }
  const authPackage = {
    getAuth: (a?: Any) => ((auth.app = a ?? app()), auth),
    initializeAuth: (a: Any) => ((auth.app = a), auth),
    connectAuthEmulator: () => {},
    setPersistence: async () => {},
    browserLocalPersistence: { type: 'LOCAL' },
    browserSessionPersistence: { type: 'SESSION' },
    onAuthStateChanged,
    onIdTokenChanged: onAuthStateChanged,
    signOut,
    createUserWithEmailAndPassword: signUp,
    signInWithEmailAndPassword: signIn,
    signInAnonymously: async () => {
      await wait();
      const p: Person = { uid: cloud.name(28), email: null, displayName: null, token: {}, made: cloud.clock.now() };
      cloud.people.set(p.uid, p);
      return enter(p);
    },
    signInWithPopup: async () => {
      await wait(400);
      const p = [...cloud.people.values()].find((x) => !x.password);
      if (!p) throw said('auth/popup-closed-by-user');
      return enter(p);
    },
    signInWithRedirect: async () => {},
    sendPasswordResetEmail: async () => wait(),
    sendEmailVerification: async () => wait(),
    updateProfile: async (u: Any, x: { displayName?: string | null; photoURL?: string | null }) => {
      await wait();
      const p = cloud.people.get(u.uid as string);
      if (!p) return;
      if (x.displayName !== undefined) [p.displayName, p.token['name']] = [x.displayName, x.displayName];
      Object.assign(u, x);
      if (auth.currentUser) Object.assign(auth.currentUser, x);
    },
    getIdToken: (u: Any) => u.getIdToken(),
    GoogleAuthProvider: class extends Provider {
      constructor() {
        super('google.com');
      }
    },
    GithubAuthProvider: class extends Provider {
      constructor() {
        super('github.com');
      }
    },
  };

  /* ------------------------------------------------------ firestore */
  /** What this phone has written, and what the cloud has not confirmed yet. It is already visible here. */
  let mine: { writes: Write[]; done: boolean }[] = [];
  let online = true;
  const looks = new Set<{ tell: () => void; again: () => void }>();
  const tell = () => [...looks].forEach((l) => l.tell());
  cloud.hear(() => cloud.clock.set(tell, ms / 2));
  const view = (): Map<string, Doc> => {
    const all = new Map(cloud.docs);
    for (const m of mine) if (!m.done) for (const w of m.writes) {
      const d = apply(all.get(w.path), w);
      if (d) all.set(w.path, d);
      else all.delete(w.path);
    }
    return all;
  };
  const pending = (path: string) => mine.some((m) => !m.done && m.writes.some((w) => w.path === path));
  let queue = Promise.resolve();
  let connected: (() => void)[] = [];
  const network = () => (online ? Promise.resolve() : new Promise<void>((ok) => void connected.push(ok)));
  const send = (writes: Write[]): Promise<void> => {
    const m = { writes, done: false };
    // On the phone itself, a change of something that is not there is no question for the cloud.
    mine.push(m);
    // First everybody on this phone sees it, then it goes out.
    queueMicrotask(tell);
    const as = who();
    const go = queue.then(async () => {
      await network();
      await wait();
      try {
        cloud.commit(writes, as);
      } finally {
        m.done = true;
        mine = mine.filter((x) => x !== m);
        tell();
      }
    });
    queue = go.catch(() => undefined);
    return go;
  };

  class Metadata {
    readonly fromCache: boolean;
    readonly hasPendingWrites: boolean;
    constructor(p: boolean) {
      this.hasPendingWrites = p;
      this.fromCache = !online;
    }
  }
  const pathOf = (f: string, first: Any, rest: string[], even: boolean): string => {
    const base = first?.path !== undefined && !(first instanceof Firestore) ? `${first.path}/` : '';
    for (const r of rest) {
      if (typeof r !== 'string' || !r) throw new FirebaseError('invalid-argument', `Function ${f}() cannot be called with an empty path.`);
      if (r.includes('//')) throw new FirebaseError('invalid-argument', `Invalid segment (${r}). Paths must not contain // in them.`);
    }
    const path = (base + rest.join('/')).replace(/^\/|\/$/g, '');
    const n = path.split('/').length;
    if ((n % 2 === 0) !== even) throw new FirebaseError('invalid-argument', `Invalid ${even ? 'document' : 'collection'} reference. ${even ? 'Document' : 'Collection'} references must have an ${even ? 'even' : 'odd'} number of segments, but ${path} has ${n}.`);
    return path;
  };
  class Firestore {
    readonly type = 'firestore';
    readonly app: Any;
    constructor(a: Any) {
      this.app = a;
    }
  }
  let store: Firestore | undefined;
  const getFirestore = (a?: Any) => (store ??= new Firestore(a ?? app()));
  class Query {
    readonly type: string = 'query';
    readonly firestore: Firestore;
    readonly ask: Ask;
    constructor(ask: Ask) {
      this.firestore = store!;
      this.ask = ask;
      Object.defineProperty(this, 'ask', { enumerable: false });
    }
  }
  class CollectionReference extends Query {
    override readonly type = 'collection';
    readonly path: string;
    readonly id: string;
    constructor(path: string) {
      super({ path, where: [], by: [] });
      this.path = path;
      this.id = path.split('/').at(-1)!;
    }
    get parent() {
      const up = this.path.split('/').slice(0, -1).join('/');
      return up ? new DocumentReference(up) : null;
    }
  }
  class DocumentReference {
    readonly type = 'document';
    readonly path: string;
    readonly id: string;
    readonly firestore: Firestore;
    constructor(path: string) {
      this.path = path;
      this.id = path.split('/').at(-1)!;
      this.firestore = store!;
      Object.defineProperty(this, 'firestore', { enumerable: false });
    }
    get parent() {
      return new CollectionReference(this.path.split('/').slice(0, -1).join('/'));
    }
  }
  class DocumentSnapshot {
    readonly id: string;
    readonly ref: DocumentReference;
    readonly metadata: Metadata;
    readonly #d?: Doc;
    constructor(path: string, d: Doc | undefined, p = false) {
      this.ref = new DocumentReference(path);
      this.id = this.ref.id;
      this.metadata = new Metadata(p);
      this.#d = d;
    }
    exists() {
      return this.#d !== undefined;
    }
    data() {
      return this.#d && (copy(this.#d) as Doc);
    }
    get(f: string) {
      return f.split('.').reduce((x: Any, k) => x?.[k], this.data());
    }
  }
  class QuerySnapshot {
    readonly docs: DocumentSnapshot[];
    readonly query: Query;
    readonly metadata: Metadata;
    readonly #before: DocumentSnapshot[];
    constructor(q: Query, docs: DocumentSnapshot[], before: DocumentSnapshot[] = []) {
      this.query = q;
      this.docs = docs;
      this.#before = before;
      this.metadata = new Metadata(docs.some((d) => d.metadata.hasPendingWrites));
    }
    get size() {
      return this.docs.length;
    }
    get empty() {
      return !this.docs.length;
    }
    forEach(f: (d: DocumentSnapshot) => void) {
      this.docs.forEach((d) => f(d));
    }
    /** What is different from the last time. */
    docChanges() {
      const [a, b] = [this.#before, this.docs];
      return [
        ...a.flatMap((d, i) => (b.some((x) => x.id === d.id) ? [] : [{ type: 'removed', doc: d, oldIndex: i, newIndex: -1 }])),
        ...b.flatMap((d, i) => ((k) => (k < 0 ? [{ type: 'added', doc: d, oldIndex: -1, newIndex: i }] : same(a[k]!.data(), d.data()) ? [] : [{ type: 'modified', doc: d, oldIndex: k, newIndex: i }]))(a.findIndex((x) => x.id === d.id))),
      ];
    }
  }

  /* what is written has to be something that Firestore knows */
  const checked = (f: string, x: Any, where: string, way = ''): Any => {
    const bad = (what: string) => new FirebaseError('invalid-argument', `Function ${f}() called with invalid data. ${what} (found${way ? ` in field ${way}` : ''} in document ${where})`);
    if (x === undefined) throw bad('Unsupported field value: undefined');
    if (typeof x === 'function') throw bad('Unsupported field value: a function');
    if (Array.isArray(x)) {
      if (x.some((y) => Array.isArray(y))) throw new FirebaseError('invalid-argument', `Function ${f}() called with invalid data. Nested arrays are not supported (found in document ${where})`);
      return x.map((y) => {
        if (y instanceof Later) throw new FirebaseError('invalid-argument', `Function ${f}() called with invalid data. ${y.kind === 'time' ? 'serverTimestamp' : 'This'}() is not currently supported inside arrays (found in document ${where})`);
        return checked(f, y, where, way) as Any;
      });
    }
    if (isMap(x)) return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, checked(f, v, where, way ? `${way}.${k}` : k)]));
    if (x && typeof x === 'object' && !(x instanceof Later || x instanceof Timestamp || x instanceof Date || x instanceof DocumentReference)) throw bad(`Unsupported field value: a custom ${x.constructor?.name ?? 'Object'} object`);
    return x instanceof Date ? Timestamp.fromDate(x) : x;
  };
  const whole = (f: string, x: Any, where: string) => {
    if (!isMap(x)) throw new FirebaseError('invalid-argument', `Function ${f}() called with invalid data. Data must be an object, but it was: ${x === null ? 'null' : Array.isArray(x) ? 'an array' : typeof x === 'string' ? `"${x}"` : String(x)} (found in document ${where})`);
    return checked(f, x, where) as Doc;
  };
  const setting = (ref: DocumentReference, x: Any, o: { merge?: boolean } = {}): Write => ({ path: ref.path, how: o.merge ? 'merge' : 'set', data: whole('setDoc', x, ref.path) });
  const updating = (ref: DocumentReference, x: Any, more: Any[]): Write => ({ path: ref.path, how: 'update', data: whole('updateDoc', typeof x === 'string' ? Object.fromEntries([x, ...more].reduce((all: Any[], v, i) => (i % 2 ? (all.at(-1).push(v), all) : [...all, [v]]), [])) : x, ref.path) });

  const readOne = async (ref: DocumentReference): Promise<DocumentSnapshot> => {
    if (!online && !view().has(ref.path)) throw new FirebaseError('unavailable', 'Failed to get document because the client is offline.');
    if (!online) return new DocumentSnapshot(ref.path, view().get(ref.path), pending(ref.path));
    await wait();
    cloud.get(ref.path, who());
    return new DocumentSnapshot(ref.path, view().get(ref.path), pending(ref.path));
  };
  const found = (q: Ask) => search(view(), q).map(([p, d]) => new DocumentSnapshot(p, d, pending(p)));
  const readAll = async (q: Query): Promise<QuerySnapshot> => {
    if (online) {
      await wait();
      cloud.find(q.ask, who());
    }
    return new QuerySnapshot(q, found(q.ask));
  };
  const listen = (x: Query | DocumentReference, ...a: Any[]): (() => void) => {
    // Whoever wants it is also told when something has arrived in the cloud.
    const also = a[0] && typeof a[0] === 'object' && !('next' in a[0]) ? (a.shift() as { includeMetadataChanges?: boolean }).includeMetadataChanges === true : false;
    const next = typeof a[0] === 'function' ? a[0] : (s: Any) => a[0].next?.(s);
    const no = typeof a[0] === 'function' ? a[1] : a[0].error?.bind(a[0]);
    let over = false;
    let open = false;
    let last: string | undefined;
    let before: DocumentSnapshot[] = [];
    const words = (all: DocumentSnapshot[]) => JSON.stringify(all.map((d) => [d.ref.path, d.data() ?? null, ...(also ? [d.metadata.hasPendingWrites, d.metadata.fromCache] : [])]));
    const show = () => {
      if (over || !open) return;
      const all = x instanceof DocumentReference ? [new DocumentSnapshot(x.path, view().get(x.path), pending(x.path))] : found(x.ask);
      const now = words(all);
      if (now === last) return;
      last = now;
      if (x instanceof DocumentReference) return next(all[0]);
      const s = new QuerySnapshot(x, all, before);
      before = all;
      next(s);
    };
    const start = () => {
      open = false;
      cloud.clock.set(() => {
        if (over) return;
        try {
          if (online) {
            if (x instanceof DocumentReference) cloud.get(x.path, who());
            else cloud.find(x.ask, who());
          }
          open = true;
          show();
        } catch (e) {
          over = true;
          looks.delete(me_);
          if (no) no(e);
          else line.error(`@firebase/firestore: Firestore (${VERSION}): Uncaught Error in snapshot listener: FirebaseError: [code=${(e as FirebaseError).code}]: ${(e as Error).message}`);
        }
      }, ms);
    };
    // Rules can also forbid later what they have allowed at first.
    const me_ = { tell: show, again: () => !over && start() };
    looks.add(me_);
    start();
    return () => void ((over = true), looks.delete(me_));
  };

  type Part = (q: Ask) => Ask;
  const ask = (q: Query, ...parts: Any[]) => new Query(parts.reduce((x: Ask, p: Any) => ('f' in p || 'any' in p || 'all' in p ? { ...x, where: [...x.where, p as Filter] } : (p as { does: Part }).does(x)), q.ask) as Ask);
  const where = (f: Any, op: Op, v: Any): Filter => {
    if (v === undefined) throw new FirebaseError('invalid-argument', 'Function where() called with invalid data. Unsupported field value: undefined');
    if (/in$|any$/.test(op) && !Array.isArray(v)) throw new FirebaseError('invalid-argument', `Invalid Query. A non-empty array is required for '${op}' filters.`);
    return { f: f?.id ?? f, op, v };
  };
  const edge = (side: 'from' | 'to', with_: boolean) => (...v: Any[]) => ({
    does: (q: Ask): Ask => {
      if (!(v[0] instanceof DocumentSnapshot)) return { ...q, [side]: { v, with: with_ } };
      const d = v[0];
      const by = sortingOf(q);
      return { ...q, [side]: { v: by.map(([f]) => (f === ID ? d.id : d.get(f))), with: with_ } };
    },
  });
  const sortingOf = (q: Ask) => (q.by.some(([f]) => f === ID) ? q.by : [...q.by, [ID, q.by.at(-1)?.[1] ?? false] as [string, boolean]]);
  const runTransaction = async (_: Any, f: (tx: Any) => Promise<Any>) => {
    for (let i = 0; i < 5; i++) {
      const seen = new Map<string, string>();
      const writes: Write[] = [];
      const tx: Any = {
        get: async (ref: DocumentReference) => {
          if (writes.length) throw new FirebaseError('invalid-argument', 'Firestore transactions require all reads to be executed before all writes.');
          await wait();
          const d = cloud.get(ref.path, who());
          seen.set(ref.path, JSON.stringify(d ?? null));
          return new DocumentSnapshot(ref.path, d);
        },
        set: (ref: DocumentReference, x: Any, o?: Any) => (writes.push(setting(ref, x, o)), tx),
        update: (ref: DocumentReference, x: Any, ...more: Any[]) => (writes.push(updating(ref, x, more)), tx),
        delete: (ref: DocumentReference) => (writes.push({ path: ref.path, how: 'delete' }), tx),
      };
      const r = await f(tx);
      await wait();
      // Somebody else was faster: everything once more, with the new numbers.
      if ([...seen].some(([p, d]) => JSON.stringify(cloud.docs.get(p) ?? null) !== d)) continue;
      cloud.commit(writes, who());
      return r;
    }
    throw new FirebaseError('failed-precondition', 'the stored version does not match the required base version');
  };
  const sums = async (q: Query, spec: Doc) => {
    await wait();
    const all = cloud.find(q.ask, who()).map(([, d]) => d);
    // Counting costs one read for up to a thousand entries.
    cloud.counts.reads -= Math.max(1, all.length) - 1;
    const of = (f: string) => all.map((d) => f.split('.').reduce((x: Any, k) => x?.[k], d)).filter((x): x is number => typeof x === 'number');
    const data = Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, s.does === 'count' ? all.length : ((n) => (s.does === 'sum' ? n.reduce((a, b) => a + b, 0) : n.length ? n.reduce((a, b) => a + b, 0) / n.length : null))(of(s.f as string))]));
    return { data: () => data };
  };
  const batch = () => {
    const writes: Write[] = [];
    let over = false;
    const add = (w: Write) => {
      if (over) throw new FirebaseError('failed-precondition', 'A write batch can no longer be used after commit() has been called.');
      writes.push(w);
      return b;
    };
    const b: Any = {
      set: (ref: DocumentReference, x: Any, o?: Any) => add(setting(ref, x, o)),
      update: (ref: DocumentReference, x: Any, ...more: Any[]) => add(updating(ref, x, more)),
      delete: (ref: DocumentReference) => add({ path: ref.path, how: 'delete' }),
      commit: () => ((over = true), send(writes)),
    };
    return b;
  };
  const doc = (x: Any, ...rest: string[]) => new DocumentReference(!rest.length && x instanceof CollectionReference ? `${x.path}/${cloud.name()}` : pathOf('doc', x, rest, true));
  const firestorePackage = {
    getFirestore,
    initializeFirestore: (a: Any) => getFirestore(a),
    persistentLocalCache: () => ({ kind: 'persistent' }),
    persistentMultipleTabManager: () => ({}),
    memoryLocalCache: () => ({ kind: 'memory' }),
    connectFirestoreEmulator: () => {},
    collection: (x: Any, ...rest: string[]) => new CollectionReference(pathOf('collection', x, rest, false)),
    collectionGroup: (_: Any, id: string) => new Query({ path: id, group: true, where: [], by: [] }),
    doc,
    getDoc: readOne,
    getDocFromServer: readOne,
    getDocs: readAll,
    getDocsFromServer: readAll,
    onSnapshot: listen,
    addDoc: async (c: CollectionReference, x: Any) => {
      const ref = new DocumentReference(`${c.path}/${cloud.name()}`);
      await send([{ path: ref.path, how: 'set', data: whole('addDoc', x, ref.path) }]);
      return ref;
    },
    setDoc: async (ref: DocumentReference, x: Any, o?: Any) => send([setting(ref, x, o)]),
    updateDoc: async (ref: DocumentReference, x: Any, ...more: Any[]) => send([updating(ref, x, more)]),
    deleteDoc: async (ref: DocumentReference) => send([{ path: ref.path, how: 'delete' }]),
    writeBatch: batch,
    runTransaction,
    query: ask,
    where,
    or: (...any: Filter[]) => ({ any }),
    and: (...all: Filter[]) => ({ all }),
    // Everything that is not 'asc' goes down, also what is misspelled.
    orderBy: (f: Any, how = 'asc') => ({ does: (q: Ask): Ask => ({ ...q, by: [...q.by, [f?.id ?? f, how !== 'asc']] }) }),
    limit: (n: number) => ({ does: (q: Ask): Ask => ({ ...q, limit: n }) }),
    limitToLast: (n: number) => ({ does: (q: Ask): Ask => ({ ...q, last: n }) }),
    startAt: edge('from', true),
    startAfter: edge('from', false),
    endAt: edge('to', true),
    endBefore: edge('to', false),
    documentId: () => ({ id: ID }),
    getCountFromServer: (q: Query) => sums(q, { count: { does: 'count' } }),
    getAggregateFromServer: sums,
    count: () => ({ does: 'count' }),
    sum: (f: string) => ({ does: 'sum', f }),
    average: (f: string) => ({ does: 'avg', f }),
    serverTimestamp: () => new Later('time'),
    increment: (n: number) => new Later('add', n),
    arrayUnion: (...x: Any[]) => new Later('union', x),
    arrayRemove: (...x: Any[]) => new Later('without', x),
    deleteField: () => new Later('gone'),
    disableNetwork: async () => void (online = false),
    enableNetwork: async () => {
      online = true;
      connected.forEach((f) => f());
      connected = [];
      for (const l of [...looks]) l.tell();
    },
    waitForPendingWrites: async () => queue,
    Timestamp,
    FirestoreError: FirebaseError,
    refEqual: (a: Any, b: Any) => a.path === b.path,
  };
  return {
    'firebase/app': { initializeApp, getApp: app, getApps: () => apps, deleteApp: async () => void apps.pop(), FirebaseError, SDK_VERSION: VERSION },
    'firebase/auth': authPackage,
    'firebase/firestore': firestorePackage,
    'firebase/firestore/lite': firestorePackage,
  };
}
