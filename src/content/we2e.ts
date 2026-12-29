/** Advanced Web Programming, fifth part: Firebase. A database that calls you back, and the rules at its door. */
import { app, askdoor, careful, fillreact, fillrules, fillserve, graph, lesson, list, match, mendrules, note, one, order, pick, raw, react, rules, serve, sort, table, tells, tryreact, value, type Maker } from './types.ts';
import { PALIGA } from './paliga.ts';

const evenodd: Maker = (r) => {
  const all = [
    ['games', false], ['games/g7', true], ['games/g7/messages', false], ['games/g7/messages/m1', true], ['players', false], ['players/joy', true], ['players/joy/friends', false],
  ] as const;
  const [path, isDoc] = one(r, all);
  return pick(`What is \`${path}\`?`, isDoc ? ['A document', 'A collection', 'A field'] : ['A collection', 'A document', 'A field'], 'Count the parts: collection, document, collection, document. Odd is a collection, even is a document.');
};
const reads: Maker = (r) => {
  const [people, times, docs] = [one(r, [100, 200, 500]), one(r, [2, 4, 5]), one(r, [20, 30, 50])];
  const n = people * times * docs;
  return pick(`${people} people open your page ${times} times a day. Each time, it loads ${docs} documents. How many reads are that per day?`, [n.toLocaleString('en'), (people * times).toLocaleString('en'), (people * docs).toLocaleString('en'), (n * 10).toLocaleString('en')], `${people} × ${times} × ${docs}. Every document counts, not every question. 50,000 a day are free.`);
};

/* ----------------------------------------------------- the small cloud */

const DOCS = Object.fromEntries(PALIGA.games.map(({ _id, ...g }) => [`games/g${_id}`, g]));
const USERS = [
  { uid: 'joy', name: 'Joy', email: 'joy@paliga.example', password: 'manggang-hilaw' },
  { uid: 'ben', name: 'Ben', email: 'ben@paliga.example', password: 'sinigang-na-baboy' },
];
/** For programs without a page: the same start each time. */
const TOP = `import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const db = getFirestore(initializeApp({ projectId: 'paliga' }));`;
const FIREBASE = `import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyC-…',
  authDomain: 'paliga.firebaseapp.com',
  projectId: 'paliga',
});
export const auth = getAuth(app);
export const db = getFirestore(app);`;
const main = { name: 'main.js', files: { 'firebase.js': TOP }, cloud: { docs: DOCS } };

const BOARD = `import { useEffect, useState } from 'react';
import { doc, increment, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from './firebase.js';

const ref = doc(db, 'games', 'g7');

export default function App() {
  const [game, setGame] = useState(null);

  useEffect(() => {
    return onSnapshot(ref, (snap) => setGame(snap.data()));
  }, []);

  if (!game) return <p>One moment …</p>;
  return (
    <>
      <h1>{game.home} {game.points.home} : {game.points.away} {game.away}</h1>
      <button onClick={() => updateDoc(ref, { 'points.home': increment(2) })}>
        +2 {game.home}
      </button>
      <button onClick={() => updateDoc(ref, { 'points.away': increment(2) })}>
        +2 {game.away}
      </button>
    </>
  );
}`;
const CHAT = `import { useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase.js';

const chat = collection(db, 'games/g7/messages');

export default function App() {
  const [all, setAll] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const newest = query(chat, orderBy('at', 'desc'), limit(5));
    return onSnapshot(newest, (snap) =>
      setAll(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  async function send(e) {
    e.preventDefault();
    setText('');
    await addDoc(chat, { text, by: auth.currentUser.uid, at: serverTimestamp() });
  }
  async function remove(id) {
    setError('');
    try {
      await deleteDoc(doc(chat, id));
    } catch (e) {
      setError(e.code);
    }
  }
  return (
    <>
      <form onSubmit={send}>
        <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} />
        <button disabled={!text.trim()}>Send</button>
      </form>
      {all.map((m) => (
        <p key={m.id}>
          <b>{m.by}</b>: {m.text} <button onClick={() => remove(m.id)}>×</button>
        </p>
      ))}
      {error && <p role="alert">{error}</p>}
    </>
  );
}`;
const HELLO = { 'games/g7/messages/m1': { text: 'Is it still raining?', by: 'ben', at: '2026-12-29T00:10:00Z' }, 'games/g7/messages/m2': { text: 'Only on the left side', by: 'joy', at: '2026-12-29T00:11:00Z' } };
const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /games/{game} {
      allow read;

      match /messages/{message} {
        allow read: if request.auth != null;
        allow create: if request.auth != null
          && request.resource.data.by == request.auth.uid;
        allow delete: if request.auth != null
          && resource.data.by == request.auth.uid;
      }
    }
  }
}`;
/** What stands around the rules is always the same. */
const inside = (t: string) => `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
${t.split('\n').map((l) => (l ? `    ${l}` : l)).join('\n')}
  }
}`;

export const WE2E = [
  /* ----------------------------------------------------------- 11 */
  lesson(
    'The database that calls you back',
    'build an app without a server of your own, with Firestore and Firebase Auth, and see changes at once',
    [
      note(
        'Somebody else does it',
        'You have learned how to build a server. Now the opposite: you do not build one at all. **Firebase** is a kit from Google. Your page talks to it **directly**:',
        graph([['a', 'Your page', 0, 0, 'blue'], ['b', 'Your app', 1.3, 0, 'blue'], ['f', 'Firebase', 0.65, 1.2, 'gold'], ['s', 'Your server, if you need one', 0.65, 2.2, 'plain']], [['a', 'f'], ['b', 'f'], ['f', 's', '', 'dash']]),
        table(['Part', 'Does'], ['**Auth**', 'signing in, forgotten passwords, Google'], ['**Firestore**', 'documents, and live'], ['**Storage**', 'pictures and files'], ['**Hosting**', 'your page'], ['**Functions**', 'small programs of your own, if there is no other way']),
        'No Express, no login route, no sessions. That sounds too good to be true, and it has a price. You will know it at the end of the next class.',
      ),
      note(
        'A tree of documents',
        'You know documents since MongoDB. In Firestore they stand in a **tree**. A collection only contains documents. And below a document, there may be collections again:',
        raw('txt', `games
  g7        { home: 'Kapre', … }
    messages
      m1    { text: 'Go!', by: 'joy' }
      m2    { … }
  g8        { … }
players
  joy       { name: 'Joy', … }`),
        'So every document has a **path**, like a file: `games/g7/messages/m1`. You may choose the name yourself, like `joy`, or let Firestore throw dice.',
        list('A document has at most **1 megabyte**', 'If you load `games/g7`, its messages do **not** come along', 'Nobody has to create a collection. It is there as soon as it has a document'),
      ),
      match('What is what?', { '`games`': 'all games', '`games/g7`': 'one game', '`games/g7/messages`': 'all messages of one game', '`games/g7/messages/m1`': 'one message' }, 'Collection and document take turns. An odd number of parts is a collection, an even number a document. If you mix them up, Firestore complains with exactly this sentence.'),
      note(
        'Reading',
        'The package is called `firebase`. Everything in it is a small function that you import:',
        serve(`import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { db } from './firebase.js';

const one = await getDoc(doc(db, 'games', 'g7'));
console.log(one.exists(), one.data().home);

const over = query(
  collection(db, 'games'),
  where('status', '==', 'over'),
  orderBy('at', 'desc'),
  limit(3),
);
const snap = await getDocs(over);
console.log(snap.size);
snap.forEach((d) => console.log(d.id, d.data().home));`, main),
        'What comes back is called a **snapshot**: a photo of this moment. `data()` gives you the content, and `id` stands next to it, not in it. If there is no such document, that is no error: `exists()` says false.',
      ),
      fillserve('The games in which the home team made more than 45 points, the one with the most points first, at most two of them.', `import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { db } from './firebase.js';

const best = query(
  collection(db, [['games'|'games/g1']]),
  where('points.home', [['>'|'=='|'<']], 45),
  orderBy('points.home', [['desc'|'asc']]),
  limit(2),
);
const snap = await getDocs(best);
snap.[[forEach|data|exists]]((d) => console.log(d.data().home, d.data().points.home));`, 'A question consists of small blocks: where, how sorted, how many. And with a dot, you reach into the document.', { ...main }),
      note(
        'Writing',
        table(['Function', 'Does'], ['`addDoc`', 'new, with a name by chance'], ['`setDoc`', 'writes the **whole** document anew'], ['`updateDoc`', 'only changes these fields'], ['`deleteDoc`', 'away with it']),
        serve(`import { addDoc, arrayUnion, collection, doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase.js';

await setDoc(doc(db, 'players', 'joy'), { name: 'Joy', points: 61 });
await updateDoc(doc(db, 'players', 'joy'), {
  points: increment(2),
  plays: arrayUnion('guard'),
});
console.log((await getDoc(doc(db, 'players', 'joy'))).data());

const ref = await addDoc(collection(db, 'games/g7/messages'), {
  text: 'Go Kapre!',
  at: serverTimestamp(),
});
console.log(ref.path);`, main),
        '`increment` counts in the cloud, like `$inc`. And `serverTimestamp` takes the clock of the server. The clocks of phones are wrong, sometimes on purpose.',
      ),
      tells('What is left in the end?', `import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase.js';

const ref = doc(db, 'players', 'dino');
await setDoc(ref, { name: 'Dino', points: 55 });
await setDoc(ref, { nick: 'Turbo' });
console.log((await getDoc(ref)).data());`, "{ nick: 'Turbo' }", ["{ name: 'Dino', points: 55, nick: 'Turbo' }", "{ name: 'Dino', points: 55 }", 'undefined'], '`setDoc` writes everything anew, and what is not mentioned is gone. For adding something, there is `updateDoc`, or `setDoc(ref, …, { merge: true })`.', main),
      note(
        'It calls you back',
        'So far, you have asked. Now comes the reason why people love Firestore: with `onSnapshot`, you say **once** what you are interested in. After that, Firestore calls you every time something changes. Here is the same page on two phones. Tap on one of them:',
        react(BOARD, { files: { 'firebase.js': FIREBASE }, cloud: { docs: DOCS }, phones: 2, act: ['wait 200', '1: click +2 Kapre', 'wait 400'] }),
        'No loading, no timer, no server of yours. On your own phone you even see it **at once**, before the cloud has answered. Only the other phone waits a tenth of a second.',
      ),
      fillreact('You switch from one game to another. Without one word, the old game would go on calling. Complete the hook.', `import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase.js';

function Score({ id }) {
  const [game, setGame] = useState(null);

  useEffect(() => {
    const ref = [[doc|onSnapshot]](db, 'games', id);
    [[return|await]] onSnapshot(ref, (snap) => setGame(snap.[[data()|exists()]]));
  }, [[[id]|[]]]);

  return <p>{game ? game.home + ' – ' + game.away : '…'}</p>;
}

export default function App() {
  const [id, setId] = useState('g1');
  return (
    <>
      <button onClick={() => setId('g8')}>The next game</button>
      <Score id={id} />
    </>
  );
}`, '`onSnapshot` gives back a function that stops the calls. If you `return` it, React calls it as soon as the id changes or the part disappears. You know that from Web Programming: whoever subscribes also unsubscribes.', { files: { 'firebase.js': FIREBASE }, cloud: { docs: DOCS }, act: ['wait 200', 'click The next game', 'wait 300'] }),
      note(
        'Who is it?',
        'Signing in is also ready-made. Try it with `joy@paliga.example` and the password `manggang-hilaw`. And first with a wrong one:',
        react(`import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './firebase.js';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState('');
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function enter(form) {
    setError('');
    try {
      await signInWithEmailAndPassword(auth, form.get('mail'), form.get('password'));
    } catch (e) {
      setError(e.code === 'auth/invalid-credential' ? 'Wrong address or password' : e.code);
    }
  }

  if (user === undefined) return <p>One moment …</p>;
  if (user) return (
    <>
      <h1>Hello, {user.displayName}!</h1>
      <button onClick={() => signOut(auth)}>Sign out</button>
    </>
  );
  return (
    <form action={enter}>
      <input name="mail" aria-label="E-mail" defaultValue="joy@paliga.example" />
      <input name="password" type="password" aria-label="Password" />
      <button>Sign in</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}`, { files: { 'firebase.js': FIREBASE }, cloud: { users: USERS }, act: ['wait 100', 'type Password=1234', 'click Sign in', 'wait 300', 'type Password=manggang-hilaw', 'click Sign in', 'wait 300'] }),
        'Three states, not two: **somebody**, **nobody** (`null`) and **I do not know yet** (`undefined`). In the first moment, Firebase is still looking whether you were signed in yesterday. Whoever forgets that shows the login form for a blink to people who are signed in.',
      ),
      note(
        'What it costs',
        'You do not pay for a computer. You pay for **documents**: each one that is read, written or deleted. At the end of 2026, 50,000 reads and 20,000 writes per day are free. That sounds like a lot.',
        list('A list with 40 games: 40 reads, each time somebody opens it', 'A question that finds nothing: one read', '`onSnapshot`: all of them at the beginning, and then one for each change', 'Counting with `getCountFromServer`: one read for up to 1000 documents'),
        'So never load a whole collection in order to count it. And always `limit`. There are stories of students who have written an endless loop on a Friday, and a bill came on Monday. In the console of Firebase, you can set an alarm for that. Do it on the first day.',
      ),
      value('A page shows 40 games. 300 people open it 5 times a day. How many reads is that per day?', '60000', '300 × 5 × 40 = 60,000. That is over the free 50,000, with only 300 people. With `limit(20)`, half of it is left. And the finished games do not change anymore: one single document with the table of the league is enough for all of them.'),
      note(
        'Writing it twice',
        'Firestore knows no join. If the list of messages should show the name of the writer, you would have to fetch one more document for each message. So people write the name **into** the message:',
        raw('js', `await addDoc(chat, {
  text,
  by: user.uid,
  name: user.displayName, // a copy
  at: serverTimestamp(),
});`),
        'In Information Management, somebody would have taken points off for that: the same thing in two places. Here it is normal, because reading is what costs. But if Joy changes her name, you have to change it everywhere. A **batch** does many things at once, all or nothing:',
        raw('js', `const batch = writeBatch(db);
for (const m of mine.docs) {
  batch.update(m.ref, { name: 'Joyful' });
}
await batch.commit();`),
        'Often the honest answer is: then the old messages simply keep the old name.',
      ),
      note(
        'The last seat',
        'One ticket is left, and two people tap in the same second. First looking and then writing goes wrong, you know that. `runTransaction` notices when somebody was faster in between, and simply starts **once more**:',
        serve(`import { doc, getDoc, runTransaction, setDoc } from 'firebase/firestore';
import { db } from './firebase.js';

const seats = doc(db, 'seats', 'g8');
await setDoc(seats, { free: 1, sold: [] });

const buy = (name) => runTransaction(db, async (tx) => {
  const { free, sold } = (await tx.get(seats)).data();
  if (free === 0) return name + ': too late';
  tx.update(seats, { free: free - 1, sold: [...sold, name] });
  return name + ': enjoy the game!';
});

console.log(await Promise.all([buy('Joy'), buy('Ben')]));
console.log((await getDoc(seats)).data());`, main),
        'Because it may run more than once, nothing else may happen in it: no e-mail, no sound, no `setState`.',
      ),
      note(
        'In the tunnel',
        'Phones lose their network, in the elevator, on the ship to Mindoro. Firestore goes on: it reads from its own memory, and keeps what you write until the network is back:',
        serve(`import { addDoc, collection, disableNetwork, enableNetwork, onSnapshot, waitForPendingWrites } from 'firebase/firestore';
import { db } from './firebase.js';

const chat = collection(db, 'games/g7/messages');
onSnapshot(chat, { includeMetadataChanges: true }, (snap) => {
  const waiting = snap.metadata.hasPendingWrites;
  console.log('messages:', snap.size, waiting ? '(waiting)' : '');
});

await disableNetwork(db);
addDoc(chat, { text: 'Can you hear me?' }); // no await!
await new Promise((ok) => setTimeout(ok, 500));
await enableNetwork(db);
await waitForPendingWrites(db);
console.log('Now the others have it as well.');`, main),
        'Do you see why there is no `await` in front of `addDoc`? It would only be over when the cloud has answered. In a tunnel, that means: never. So do not make a button wait for it.',
        careful('In the browser, the memory is empty again after closing the page. If it should last: `initializeFirestore(app, { localCache: persistentLocalCache() })`. In the apps for phones, it is switched on by itself.'),
      ),
      sort('Firestore, or a server of your own?', { 'Firestore fits': ['A chat for the fans', 'A shopping list for the whole family', 'A prototype that has to be ready on Friday'], 'Better your own server': ['Paying with a card', 'A report that connects six kinds of data', 'A search inside of all texts'] }, 'Firestore is wonderful for “everybody sees the same thing, now”. It is weak in everything that has to be computed over many documents. And where money flows, no phone may decide alone.'),
    ],
    ['Collection, document, collection, document. The path tells you which one it is.', '`getDocs` asks once, `onSnapshot` calls you at every change.', 'Always give back the function that ends it: `return onSnapshot(…)`.', '`setDoc` writes everything anew, `updateDoc` only some fields.', '`onAuthStateChanged`: somebody, nobody, or not known yet.', 'You pay for documents, not for questions. So `limit`.', 'No join: store a copy, and live with it.', 'For the last seat: `runTransaction`.'],
    [
      evenodd,
      reads,
      pick('Which function calls you again when something changes?', ['`onSnapshot`', '`getDocs`', '`getDoc`', '`query`'], 'The others take one photo, this one makes a film.'),
      pick('You load `games/g7`. Do its messages come along?', ['No, they are a collection of their own below it', 'Yes, all of them', 'Only the first 20', 'Only if they are small'], 'Loading a document never loads what stands below it.'),
      tells('What is printed?', `import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase.js';

const snap = await getDoc(doc(db, 'games', 'g99'));
console.log(snap.exists(), snap.data());`, 'false undefined', ['true {}', 'FirebaseError: not-found', 'null null'], 'A document that is not there is no error.', main),
    ],
  ),

  /* ----------------------------------------------------------- 12 */
  lesson(
    'The rules at the door',
    'protect a database that everybody can reach, with rules that you can also test',
    [
      note(
        'Everybody has your key',
        'In the last class, this stood in your page:',
        raw('js', `initializeApp({ apiKey: 'AIzaSyC-…', projectId: 'paliga' });`),
        'Everybody can read it: right click, “View source”. And with it, everybody can write a program of his own that asks your database. Without your page, without your buttons, without your `if`.',
        'That is **meant to be like this**. The key is no secret, it is only the address of the house. The one who protects it is a guard at the door. He reads a sheet that you have written: the **security rules**.',
        careful('When you start, Firebase offers you a “test mode”. Then everybody may do everything, for 30 days. Newspapers have written about apps in which this was forgotten, with the private messages of thousands of people.'),
      ),
      note(
        'The sheet of the guard',
        'The rules lie in the file `firestore.rules`. Tap on the people below to see which line has decided:',
        rules(inside(`match /games/{game} {
  allow read;
  allow write: if false;
}
match /messages/{message} {
  allow read, create: if request.auth != null;
}`), { docs: DOCS, users: USERS, asks: ['nobody get games/g7', 'joy update games/g7 {"status":"over"}', 'nobody create messages/m1 {"text":"Hi"}', 'joy create messages/m1 {"text":"Hi"}', 'joy delete messages/m1', 'joy get secrets/s1'] }),
        list('`match` says for which documents it is. `{game}` stands for any name', '`allow … if …` says who may. `request.auth` is `null` if nobody is signed in', 'What is not allowed anywhere is **forbidden**'),
        table(['Word', 'Is'], ['`read`', '`get` (one) and `list` (many)'], ['`write`', '`create`, `update` and `delete`']),
      ),
      askdoor('Somebody has written these rules. Who gets in?', inside(`match /teams/{team} {
  allow get: if true;
  allow list: if request.auth != null;
  allow update: if request.auth.uid == 'liza';
}`), ['nobody get teams/kapre', 'joy list teams', 'liza update teams/kapre {"coach":"Ana"}'], ['nobody list teams', 'joy update teams/kapre {"coach":"Joy"}', 'liza delete teams/kapre'], 'Everybody can look at one team, if he knows its name. The whole list is only for people who are signed in. And even Liza may not delete, because `delete` does not stand there.', { docs: { 'teams/kapre': { coach: 'Dado' } } }),
      note(
        'Before and after',
        'The guard sees both: the document as it **is**, and the document as it **would be**. The names are easily mixed up:',
        table(['Name', 'Is', 'Is missing at'], ['`resource`', 'what lies in the database', 'create'], ['`request.resource`', 'what it would look like afterwards', 'read, delete']),
        rules(inside(`match /posts/{post} {
  allow create: if request.resource.data.by == request.auth.uid;
  allow delete: if resource.data.by == request.auth.uid;
  allow update: if resource.data.by == request.auth.uid
    && request.resource.data.by == resource.data.by;
}`), { docs: { 'posts/p1': { by: 'joy', text: 'Hi' } }, users: USERS, asks: ['joy create posts/p2 {"by":"joy","text":"Me again"}', 'ben create posts/p2 {"by":"joy","text":"I quit!"}', 'ben delete posts/p1', 'joy update posts/p1 {"text":"Hello"}', 'joy update posts/p1 {"by":"ben"}'] }),
        'Two times yes and three times no. Without the last line, Joy could give her post to somebody else, together with everything that it says.',
      ),
      fillrules('Every player has a document with his uid as the name. Everybody who is signed in may read it, but only he himself may change it.', inside(`match /players/{uid} {
  allow read: if request.auth [[!=|==]] null;
  allow [[update|write|read]]: if request.auth.uid == [[uid|request.auth.uid|player]];
}`), 'If the uid is the name of the document, the rule becomes short. With `write`, everybody could also delete himself. And comparing `request.auth.uid` with itself is always true, so that everybody could change everybody.', { docs: { 'players/joy': { nick: 'Joy' }, 'players/ben': { nick: 'Ben' } }, users: USERS, asks: ['nobody get players/joy', 'ben get players/joy', 'joy update players/joy {"nick":"Kidlat"}', 'ben update players/joy {"nick":"Loser"}', 'joy delete players/joy'] }),
      note(
        'Also what is in it',
        'There is no Zod here. If somebody sends a text of ten thousand pages, only the rules can say no. So they also check the **content**, and with a function they stay readable:',
        rules(inside(`match /messages/{message} {
  function good() {
    let m = request.resource.data;
    return m.keys().hasOnly(['by', 'text', 'at'])
      && m.by == request.auth.uid
      && m.text is string
      && m.text.size() > 0 && m.text.size() <= 30
      && m.at == request.time;
  }
  allow create: if request.auth != null && good();
}`), { users: USERS, asks: ['joy create messages/m1 {"by":"joy","text":"Go!","at":"now"}', 'joy create messages/m1 {"by":"joy","text":"","at":"now"}', 'joy create messages/m1 {"by":"joy","text":"Go!","at":"2030-01-01T00:00:00Z"}', 'joy create messages/m1 {"by":"joy","text":"Go!","at":"now","role":"admin"}', 'joy create messages/m1 {"by":"joy","text":["Go!"],"at":"now"}', 'joy create messages/m1 {"by":"joy","text":"This message is much too long for our little chat","at":"now"}'] }),
        '`request.time` is the moment at which it arrives. Only `serverTimestamp()` gives exactly that. So nobody can write a message that comes from the future and stays on top for ever.',
      ),
      askdoor('A list of friends. Who gets through?', inside(`match /friends/{name} {
  allow create: if request.resource.data.keys().hasOnly(['name', 'age'])
    && request.resource.data.name is string
    && request.resource.data.age is int
    && request.resource.data.age >= 13;
}`), ['nobody create friends/a {"name":"Ana","age":20}', 'nobody create friends/b {"name":"","age":13}'], ['nobody create friends/c {"name":"Ana","age":"20"}', 'nobody create friends/d {"name":"Ana"}', 'nobody create friends/e {"name":"Ana","age":20,"vip":true}'], 'An empty name is also a text, nobody has thought of that. And `hasOnly` only forbids too **much**. If something is missing, `age` cannot be found, the rule stops with an error, and an error means no.'),
      mendrules('Write the rules for `players`. Everybody may read. A player may only change his own document, and in it only the field `nick`, which is a text with at most 12 letters. Nobody may create or delete.', inside(`match /players/{uid} {
  allow read, write;
}`), [
        ['nobody get players/joy', 'yes'],
        ['joy update players/joy {"nick":"Kidlat"}', 'yes'],
        ['joy update players/joy {"role":"admin"}', 'no'],
        ['joy update players/joy {"nick":"Kidlat","role":"admin"}', 'no'],
        ['joy update players/joy {"nick":"Kidlat the Magnificent"}', 'no'],
        ['ben update players/joy {"nick":"Loser"}', 'no'],
        ['joy create players/new {"nick":"New"}', 'no'],
        ['joy delete players/joy', 'no'],
      ], [['  allow read, write;', `  allow read;
      allow update: if request.auth.uid == uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['nick'])
        && request.resource.data.nick is string
        && request.resource.data.nick.size() <= 12;`]], ['Begin with `allow read;` and `allow update: if request.auth.uid == uid;`. What you do not mention is forbidden.', "Which fields have changed? `request.resource.data.diff(resource.data).affectedKeys().hasOnly(['nick'])`", '`request.resource.data.nick is string && request.resource.data.nick.size() <= 12`. Put all of it together with `&&`.'], 'This line with `diff` and `affectedKeys` is worth remembering. It is the answer to mass assignment, which you know from class 5.', { docs: { 'players/joy': { nick: 'Joy', role: 'player' }, 'players/ben': { nick: 'Ben', role: 'player' } }, users: USERS }),
      note(
        'Who is the referee?',
        'For roles, there are two ways. The first one: the guard looks it up in another document. The second one: it stands in the token already, as a **custom claim**, and only a server can write it there:',
        rules(inside(`match /games/{game} {
  function role() {
    return get(/databases/$(database)/documents/people/$(request.auth.uid)).data.role;
  }
  allow update: if request.auth != null && role() == 'referee';
  allow delete: if request.auth.token.admin == true;
}`), { docs: { 'games/g7': { status: 'live' }, 'people/ben': { role: 'referee' }, 'people/joy': { role: 'player' } }, users: [...USERS, { uid: 'liza', token: { admin: true } }], asks: ['ben update games/g7 {"status":"over"}', 'joy update games/g7 {"status":"over"}', 'ben delete games/g7', 'liza delete games/g7'] }),
        'Every `get` in the rules costs one read, but it is always up to date. A claim costs nothing, but it only arrives with the next token, and that can take up to an hour. And of course nobody may be allowed to write into `people` himself.',
      ),
      note(
        'He does not sort for you',
        'This is where everybody falls on his nose once. The rule says: you may read what is public. You ask for **all** posts, and expect to get the public ones:',
        serve(`import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase.js';
const posts = collection(db, 'posts');

try {
  const all = await getDocs(posts);
  console.log(all.size);
} catch (e) {
  console.log(e.code);
}
const open = await getDocs(query(posts, where('public', '==', true)));
console.log(open.size);`, { ...main, cloud: { docs: { 'posts/p1': { public: true }, 'posts/p2': { public: false }, 'posts/p3': { public: true } }, rules: inside(`match /posts/{post} {
  allow read: if resource.data.public == true;
}`) } }),
        '**Rules are no filter.** The guard does not walk through the shelf and pick out what is meant for you. He only looks at your question: could it find something forbidden? Then it is no, for all of it. So the question has to say itself what the rule demands.',
      ),
      fillserve('The rule for `orders` says `resource.data.owner == request.auth.uid`. Joy is signed in. Complete the question so that the guard agrees.', `import { getAuth } from 'firebase/auth';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase.js';

const me = getAuth().currentUser;
try {
  const mine = await getDocs(query(
    collection(db, 'orders'),
    where([['owner'|'item']], [['=='|'!=']], me.[[uid|email]]),
  ));
  mine.forEach((d) => console.log(d.data().item));
} catch (e) {
  console.log(e.code);
}`, 'The question says the same thing as the rule. Then the guard knows, without looking at a single document, that nothing forbidden can come out.', { name: 'main.js', files: { 'firebase.js': TOP }, cloud: { users: USERS, who: ['joy'], docs: { 'orders/o1': { owner: 'joy', item: 'Jersey' }, 'orders/o2': { owner: 'ben', item: 'Whistle' } }, rules: inside(`match /orders/{order} {
  allow read: if resource.data.owner == request.auth.uid;
}`) } }),
      note(
        'A chat with a door',
        'Everything together: two people, one chat, and the rules from this class. Write something. Then try to delete a message of the **other** one:',
        app(CHAT, { files: { 'firebase.js': FIREBASE }, cloud: { docs: { ...DOCS, ...HELLO }, users: USERS, who: ['joy', 'ben'], rules: RULES }, phones: 2, act: ['wait 300', '1: type Message=Go Kapre!', '1: click Send', 'wait 500', '2: click ×#2', 'wait 500'] }),
        raw('rules', RULES, { file: 'firestore.rules' }),
        'Watch closely: the message disappears for a moment, and then it comes back. Your phone did not want to wait and has already deleted it. Then the guard said no.',
        careful('In a real app, you would hide the × at messages of others. But you know since class 8: hiding is politeness, not protection.'),
      ),
      note(
        'With a server after all',
        'Some things no phone may decide: who is admin, who has paid. For that you take a small server with `firebase-admin`. It has the master key: **no rule stops it**.',
        serve(`import express from 'express';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { phoneOf } from './class.js';

initializeApp();
const app = express();

async function guard(req, res, next) {
  const token = req.get('Authorization')?.split(' ')[1];
  try {
    req.user = await getAuth().verifyIdToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Please sign in' });
  }
}
app.post('/referees/:uid', guard, async (req, res) => {
  if (!req.user.admin) return res.status(403).json({ error: 'Only for the admin' });
  await getAuth().setCustomUserClaims(req.params.uid, { role: 'referee' });
  res.sendStatus(204);
});
app.get('/me', guard, (req, res) => res.json({ uid: req.user.uid, role: req.user.role }));
app.post('/token/:uid', phoneOf); // only here, instead of a phone

app.listen(3000);`, { files: { 'class.js': `import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

const auth = getAuth(initializeApp({ projectId: 'paliga' }));
// Signs in like a phone would do it, and gives back the token.
export async function phoneOf(req, res) {
  const { user } = await signInWithEmailAndPassword(auth, req.params.uid + '@paliga.example', 'secret-of-the-class');
  res.json({ token: await user.getIdToken() });
}` }, cloud: { users: [{ uid: 'liza', name: 'Liza', email: 'liza@paliga.example', password: 'secret-of-the-class', token: { admin: true } }, { uid: 'ben', name: 'Ben', email: 'ben@paliga.example', password: 'secret-of-the-class' }] }, asks: ['GET /me', 'POST /token/liza > token', 'POST /referees/ben\nAuthorization: Bearer {{token}}', 'POST /token/ben > token', 'GET /me\nAuthorization: Bearer {{token}}', 'POST /referees/ben\nAuthorization: Bearer {{token}}'] }),
        'The page signs in at Firebase, and sends its token along with every request. Your server looks at the stamp, exactly like in class 7. The file with the master key never leaves the server, and never lands in Git.',
      ),
      note(
        'Try it before others do',
        'Rules are code, and code has bugs. Firebase gives you an **emulator**, a small cloud on your own computer, and a package with which you test the no as well as the yes:',
        raw('js', `import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';

test('Ben cannot delete the message of Joy', async () => {
  const ben = env.authenticatedContext('ben').firestore();
  await assertFails(deleteDoc(doc(ben, 'messages/m1')));
});
test('Joy can', async () => {
  const joy = env.authenticatedContext('joy').firestore();
  await assertSucceeds(deleteDoc(doc(joy, 'messages/m1')));
});`, { file: 'rules.test.js' }),
        raw('sh', `firebase emulators:start
firebase deploy --only firestore:rules`),
        'And with **App Check**, Firebase also looks whether a request comes from your real app at all. That does not replace the rules. It only keeps the bored ones away.',
      ),
      order('In which order do you build something new with Firestore?', ['Think about who may see and change it', 'Write the rules, everything closed at first', 'Test the yes and the no in the emulator', 'Send the rules to the cloud', 'Then build the page for it'], 'Most people do it the other way round, and then the last step is never done.'),
    ],
    ['The key in the page is public. Only the rules protect the data.', 'What is not allowed is forbidden. Never leave the test mode on.', '`resource` is before, `request.resource` is afterwards.', 'Also check the content: `hasOnly`, `is string`, `size()`, `request.time`.', '`diff(…).affectedKeys()` tells you which fields have changed.', 'Rules are no filter: the question has to say the same as the rule.', 'Roles: `get(…)` in the rules, or a claim that only a server can write.', 'Test the no in the emulator.'],
    [
      askdoor('Who may do it?', inside(`match /notes/{note} {
  allow read, delete: if resource.data.owner == request.auth.uid;
}`), ['joy get notes/n1', 'joy delete notes/n1'], ['ben get notes/n1', 'nobody get notes/n1', 'joy update notes/n1 {"text":"x"}'], 'If nobody is signed in, `request.auth` is null, `.uid` fails, and that means no. And nobody has said anything about `update`.', { docs: { 'notes/n1': { owner: 'joy', text: 'secret' } } }),
      pick('Your `apiKey` of Firebase stands in the page. Somebody finds it. Is that bad?', ['No, if your rules are good', 'Yes, take a new one at once', 'Yes, he can read all passwords', 'No, it only works on your domain'], 'It is only the address of the project. What one may do there, the rules say.'),
      pick('In a rule for `create`: what is `resource`?', ['null, because there is nothing yet', 'The new document', 'The collection', 'The user'], 'The new one is `request.resource`.'),
      pick('The rule: `allow read: if resource.data.public == true`. What does `getDocs(collection(db, "posts"))` give back?', ['An error: permission-denied', 'Only the public ones', 'All of them', 'An empty list'], 'Rules are no filter. Add `where("public", "==", true)`.'),
    ],
  ),
];
void [tryreact];
