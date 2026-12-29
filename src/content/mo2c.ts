/** Advanced Mobile Programming, third part: Firebase in the app, and life without network. */
import { API, handy } from './padala.ts';
import { bar, btn, field, item, phones, tx } from './phone.ts';
import { askdoor, careful, fillraw, fillsql, graph, lesson, list, match, mendrules, note, one, order, pick, prints, raw, serve, sort, table, value, type Maker } from './types.ts';

/* ----------------------------------------------------------- questions */

const codes: Maker = (r) => {
  const all = [
    ['`invalid-credential`', '“The address or the password is wrong.”', 'Firebase does not say which of the two. Otherwise, one could find out who has an account.'],
    ['`email-already-in-use`', '“There is already an account with this address. Do you want to sign in?”', 'Offer the way out in the same sentence.'],
    ['`network-request-failed`', '“No network. Are you in the elevator?”', 'Here, trying again helps.'],
    ['`too-many-requests`', '“Too many tries. Please wait a few minutes.”', 'Somebody has tried too often from this phone, or for this account.'],
  ] as const;
  const [code, right, why] = one(r, all);
  return pick(`Firebase Auth gives back ${code}. What does the app say?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], why);
};
const reads: Maker = (r) => {
  const riders = one(r, [10, 20, 40]);
  const list_ = one(r, [20, 25, 50]);
  const changes = one(r, [30, 60]);
  return value(`${riders} riders open the list once in the morning, with \`limit(${list_})\` and \`snapshots()\`. During the day, there are ${changes} changes in it, and everybody has the page open. How many reads are that?`, riders * list_ + riders * changes, `${riders} × ${list_} at the beginning, and ${riders} × ${changes} for the changes: ${riders * list_} + ${riders * changes}. Every change counts once for everybody who is looking.`);
};
const wins: Maker = (r) => {
  const all = [
    ['Two riders write a note for the same parcel, both without network. “The last one wins.”', 'The note of the first one is gone, and nobody is told', 'That is the simplest rule, and it eats data in silence.'],
    ['Cora corrects the address, Jun changes the status. Only the changed **fields** are sent.', 'Both changes survive', 'They have not touched the same thing. So send what has changed, not the whole parcel.'],
    ['Every parcel has a version. Jun sends “status, based on version 3”, but the server is already at 4.', 'The server says 409, and the app has to look first', 'So nobody writes over something that he has never seen.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what} What happens?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right), 'The server mixes both texts'], why);
};

/* ---------------------------------------------------------------- phones */

const FIRE = `import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const app = initializeApp({ projectId: 'padala' });
export const auth = getAuth(app);
export const db = getFirestore(app);`;
const USERS = [
  { uid: 'cora', name: 'Cora', email: 'cora@padala.example', password: 'manggang-hilaw' },
  { uid: 'jun', name: 'Jun', email: 'jun@padala.example', password: 'manggang-hilaw' },
  { uid: 'bea', name: 'Bea', email: 'bea@padala.example', password: 'manggang-hilaw' },
];
const DOCS = {
  'parcels/p1': { to: 'Mika', address: '12 Sampaguita St.', status: 'waiting', rider: null, at: '2026-12-29T00:10:00Z' },
  'parcels/p2': { to: 'Kuya Bong', address: '3 Narra St.', status: 'waiting', rider: null, at: '2026-12-29T00:20:00Z' },
};
const IN = `import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './fire.js';

const SAY = { 'auth/invalid-credential': 'The address or the password is wrong.', 'auth/too-many-requests': 'Too many tries. Please wait a few minutes.' };
export default function App() {
  const [user, setUser] = useState(undefined);
  const [said, setSaid] = useState('');
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  const enter = async (e) => {
    e.preventDefault();
    setSaid('');
    const f = new FormData(e.target);
    try {
      await signInWithEmailAndPassword(auth, f.get('mail'), f.get('password'));
    } catch (x) {
      setSaid(SAY[x.code] ?? x.code);
    }
  };
  if (user === undefined) return <div className="mid"><i className="spin" /></div>;
  if (user) return <><div className="top">Padala <button onClick={() => signOut(auth)}>Sign out</button></div><div className="mid"><h2>Good morning, {user.displayName}!</h2><p>uid: {user.uid}</p></div></>;
  return (
    <>
      <div className="top">Padala</div>
      <form className="pad" onSubmit={enter}>
        <input name="mail" aria-label="E-mail" defaultValue="jun@padala.example" />
        <input name="password" type="password" aria-label="Password" placeholder="Password" />
        <button>Sign in</button>
      </form>
      {said && <p className="snack">{said}</p>}
    </>
  );
}`;
const BOARD = `import { useEffect, useState } from 'react';
import { addDoc, collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from './fire.js';

const NAMES = { waiting: 'Waiting', onTheWay: 'On the way', delivered: 'Delivered' };
const NEXT = { waiting: 'onTheWay', onTheWay: 'delivered' };
const TO = ['Tito Boy', 'Lola Remy', 'Aling Nena', 'Dong'];
export default function App() {
  const [all, setAll] = useState([]);
  useEffect(() => onSnapshot(query(collection(db, 'parcels'), orderBy('at'), limit(20)), (s) => setAll(s.docs.map((d) => ({ id: d.id, ...d.data() })))), []);
  const cora = auth.currentUser?.uid === 'cora';
  return (
    <>
      <div className="top">{cora ? 'The shop' : 'My tour'} {cora && <button onClick={() => addDoc(collection(db, 'parcels'), { to: TO[all.length % 4], status: 'waiting', at: serverTimestamp() })}>+ Parcel</button>}</div>
      <ul className="list">{all.map((p) => (
        <li key={p.id}><b>{p.to}</b>
          {!cora && NEXT[p.status] ? <button onClick={() => updateDoc(doc(db, 'parcels', p.id), { status: NEXT[p.status] })}>{NAMES[NEXT[p.status]]}</button> : <span className={p.status === 'delivered' ? 'tag ok' : 'tag'}>{NAMES[p.status]}</span>}
        </li>))}
      </ul>
    </>
  );
}`;
const TAKE = `import { useEffect, useState } from 'react';
import { doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { auth, db } from './fire.js';

const ref = doc(db, 'parcels', 'p1');
export default function App() {
  const [p, setP] = useState(null);
  const [said, setSaid] = useState('');
  useEffect(() => onSnapshot(ref, (s) => setP(s.data())), []);
  const take = async () => {
    setSaid('…');
    try {
      await runTransaction(db, async (tx) => {
        const now = (await tx.get(ref)).data();
        if (now.rider) throw new Error('Somebody was faster.');
        tx.update(ref, { rider: auth.currentUser.uid });
      });
      setSaid('It is yours!');
    } catch (e) {
      setSaid(e.message);
    }
  };
  if (!p) return null;
  return <><div className="top">Free parcels</div><ul className="list"><li><span><b>{p.to}</b><small>{p.rider ? 'goes with ' + p.rider : 'nobody yet'}</small></span><button onClick={take}>Take it</button></li></ul>{said && <p className="snack">{said}</p>}</>;
}`;
const TUNNEL = `import { useEffect, useRef, useState } from 'react';

const NAMES = { waiting: 'Waiting', onTheWay: 'On the way', delivered: 'Delivered' };
export default function App() {
  const [all, setAll] = useState([]);
  const [box, setBox] = useState([]);
  const [net, setNet] = useState(true);
  const busy = useRef(false);
  useEffect(() => void fetch('/parcels').then((r) => r.json()).then(setAll), []);
  const deliver = (p) => {
    setAll((old) => old.map((x) => (x.id === p.id ? { ...x, status: 'delivered' } : x)));
    setBox((old) => [...old, { id: p.id, status: 'delivered' }]);
  };
  useEffect(() => {
    if (!net || !box.length || busy.current) return;
    busy.current = true;
    const [first] = box;
    fetch('/parcels/' + first.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: first.status }) }).then(() => {
      busy.current = false;
      setBox((old) => old.slice(1));
    });
  }, [net, box]);
  return (
    <>
      <div className="top">My tour {!net && <span className="tag no" style={{ color: '#7a1526' }}>no network</span>}</div>
      <div className="tools"><label><input type="checkbox" checked={!net} onChange={() => setNet(!net)} />In the tunnel</label></div>
      {box.length > 0 && <div className="tools">⏳ {box.length} not sent yet</div>}
      <ul className="list">{all.map((p) => (
        <li key={p.id}><span><b>{p.to}</b><small>{p.address}</small></span>
          {p.status === 'delivered' ? <span className="tag ok">{box.some((b) => b.id === p.id) ? '⏳' : '✓'} {NAMES[p.status]}</span> : <button onClick={() => deliver(p)}>Deliver</button>}
        </li>))}
      </ul>
    </>
  );
}`;

/* ------------------------------------------------------------ the rules */

const DOOR = {
  docs: {
    'parcels/p1': { to: 'Mika', status: 'waiting', rider: 'jun', fee: 60 },
    'parcels/p2': { to: 'Bong', status: 'waiting', rider: 'bea', fee: 45 },
  },
  users: [{ uid: 'jun' }, { uid: 'bea' }, { uid: 'cora', token: { admin: true } }],
};
const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /parcels/{id} {
      allow read: if request.auth != null;
      allow create, delete: if request.auth.token.admin == true;
      allow update: if resource.data.rider == request.auth.uid
        && request.resource.data.diff(resource.data)
          .affectedKeys().hasOnly(['status']);
    }
  }
}`;

export const MO2C = [
  /* ------------------------------------------------------------- 6 */
  lesson(
    'Somebody else guards the door',
    'connect the app with Firebase, let people sign in, also with one tap, and let them leave again',
    [
      note(
        'Renting instead of building',
        'You have now seen how much work a door is: hashes, tickets, refreshing, forgotten passwords, mails. For a small team, there is another way: rent it. **Firebase** is a set of building blocks from Google, made for apps:',
        table(['Part', 'Does'], ['Authentication', 'accounts, forgotten passwords, Google, Apple'], ['Firestore', 'documents that call you when they change'], ['Storage', 'photos and files'], ['Cloud Messaging', 'notifications'], ['Crashlytics', 'tells you when the app has fallen over']),
        'You can also take only **one** of them, and keep your Express server for everything else. That is what many people do: the door from Firebase, the rest is your own.',
      ),
      note(
        'Connecting',
        'You make a project in the console of Firebase. Then two tools do the rest:',
        raw('sh', `npm install -g firebase-tools
firebase login
dart pub global activate flutterfire_cli
flutterfire configure
flutter pub add firebase_core firebase_auth`),
        '`flutterfire configure` asks which project and which systems, and writes the file `firebase_options.dart`. Then switch it on, **before** the first widget:',
        raw('dart', `Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  runApp(const PadalaApp());
}`),
        '`ensureInitialized` is always needed when you `await` something in front of `runApp`. Without this line, a plugin asks a Flutter that is not awake yet.',
      ),
      pick('In `firebase_options.dart` stands an `apiKey`. It is on GitHub, and everybody can read it. Is that a catastrophe?', ['No. It only says which project is meant. The guard is made of your rules', 'Yes, everybody can now delete everything', 'Yes, but only on Android', 'No, because GitHub hides such lines'], 'It is in every app that you hand out anyway. That is why the rules from class 7 are not optional. But a **service account** key, the JSON file for servers: that one is a catastrophe.'),
      note(
        'In and out',
        'Try it first. The address is already there, the password is `manggang-hilaw`. Begin with a wrong one:',
        handy(IN, { files: { 'fire.js': FIRE }, cloud: { users: USERS }, act: ['wait 100', 'type Password=1234', 'click Sign in', 'wait 300', 'type Password=manggang-hilaw', 'click Sign in', 'wait 300'] }),
        'And in Dart:',
        raw('dart', `final auth = FirebaseAuth.instance;

await auth.createUserWithEmailAndPassword(
  email: email,
  password: password,
);
await auth.signInWithEmailAndPassword(
  email: email,
  password: password,
);
await auth.sendPasswordResetEmail(email: email);
await auth.signOut();`),
        'No hash, no table, no mail server. The tickets from class 4 also exist here. Firebase keeps them and refreshes them, and you never see them.',
      ),
      fillraw('When it goes wrong, a `FirebaseAuthException` comes, with a word in `code`.', 'dart', `Future<String?> signIn(String email, String password) async {
  try {
    await FirebaseAuth.instance.signInWithEmailAndPassword(
      email: email,
      password: password,
    );
    return null;
  } on [[FirebaseAuthException|SocketException]] catch (e) {
    return switch (e.[[code|message]]) {
      'invalid-credential' => 'The address or the password is wrong.',
      'too-many-requests' => 'Too many tries. Please wait.',
      'network-request-failed' => 'No network.',
      _ => 'That did not work.',
    };
  }
}`, 'Never show `e.message`. It is long, English, and written for you. And did you see that `invalid-credential` does not say which of the two is wrong? You know why.', { style: true }),
      note(
        'Who is there?',
        'Firebase remembers who has signed in, also over the next start. You ask with a **stream**. It tells you at the beginning who is there, and then with every change:',
        raw('dart', `StreamBuilder(
  stream: FirebaseAuth.instance.authStateChanges(),
  builder: (context, snap) => switch (snap) {
    AsyncSnapshot(connectionState: ConnectionState.waiting) =>
      const Splash(),
    AsyncSnapshot(data: final user?) => Home(user),
    _ => const LoginPage(),
  },
)`),
        'Three answers again: I do not know yet, somebody, nobody. The first case has to stand at the top. With `go_router`, you let your `ChangeNotifier` listen to this stream, and the doorman from class 4 stays the same.',
      ),
      note(
        'With one tap',
        'Nobody likes to invent a password in the rain. With Google, it takes one tap:',
        phones(
          ['', bar('Padala'), field('E-mail', ''), field('Password', ''), btn('Sign in'), tx('or', 'mid gray'), btn('G  Continue with Google', 'line')],
          ['', bar('Choose an account'), item('Jun Reyes', 'jun@padala.example'), item('Another account', '')],
        ),
        raw('dart', `// once, in main
await GoogleSignIn.instance.initialize(
  serverClientId: webClientId,
);

Future<void> withGoogle() async {
  final account = await GoogleSignIn.instance.authenticate();
  final ticket = GoogleAuthProvider.credential(
    idToken: account.authentication.idToken,
  );
  await FirebaseAuth.instance.signInWithCredential(ticket);
}`),
        'Google says who it is, and gives you a signed note. You hand it to Firebase, and Firebase makes a user out of it. If somebody closes the window, a `GoogleSignInException` comes. That is no error. He has only changed his mind, so say nothing.',
      ),
      note(
        'It works, and in the store it does not',
        'This one costs everybody an afternoon. Google only gives the note to apps that it knows. It recognizes yours by the **name** and by the **fingerprint of the key** with which it was signed (SHA-1). And you have more keys than you think:',
        table(['Key', 'When'], ['debug key', 'on your desk. Each computer has its own'], ['your upload key', 'for the APK that you hand out yourself'], ['the key of Google Play', 'when people load it from the store']),
        raw('sh', 'cd android\n./gradlew signingReport'),
        'Enter **all** fingerprints in the console of Firebase, also the one of your colleague. The one of the store stands in the Play Console, under app signing.',
      ),
      order('“Continue with Google” works on your computer, but not on the one of your colleague. What do you do?', ['Run `./gradlew signingReport` on his computer', 'Copy the SHA-1 of the debug key', 'Enter it in the console of Firebase', 'Download the new `google-services.json`', 'Build the app once more'], 'Each computer invents its own debug key. For Google, his app is a stranger with the right name.'),
      note(
        'And my own server?',
        'Firebase knows who it is. How does your Express server learn it? The app asks Firebase for a signed note and shows it, exactly like the ticket from class 4:',
        raw('dart', `final user = FirebaseAuth.instance.currentUser!;
final note = await user.getIdToken();

final res = await http.get(
  base.resolve('/tour'),
  headers: {'Authorization': 'Bearer $note'},
);`),
        'And the server checks the signature, with the kit for servers:',
        serve(`import express from 'express';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

initializeApp();
const app = express();

app.get('/tour', async (req, res) => {
  const note = req.get('Authorization')?.slice(7);
  try {
    const { uid } = await getAuth().verifyIdToken(note);
    res.json({ rider: uid, parcels: 3 });
  } catch {
    res.status(401).json({ error: 'Please sign in' });
  }
});

app.listen(3000);`, { cloud: { users: USERS }, asks: ['GET /tour', 'GET /tour\nAuthorization: Bearer i-am-jun-believe-me'] }),
        careful('Never send the bare `uid` to your server and believe it. A uid is no secret. It stands in documents that others can read.'),
      ),
      sort('With Firebase Auth, who does it?', { Firebase: ['storing passwords safely', 'the mail for a forgotten password', 'refreshing the ticket'], You: ['who may see which parcel', 'deleting the data of somebody who leaves', 'sentences instead of error codes'] }, 'The door is rented. What is allowed behind it is still your business.'),
      note(
        'Leaving',
        'Whoever can make an account in your app must also be able to **delete** it there. That is not only polite. Google Play and the App Store demand it, and without this button, your app is refused.',
        raw('dart', `Future<void> leaveForEver() async {
  final user = FirebaseAuth.instance.currentUser!;
  try {
    await user.delete();
  } on FirebaseAuthException catch (e) {
    if (e.code != 'requires-recent-login') rethrow;
    await signInAgain();
    await user.delete();
  }
}`),
        'For something so big, Firebase wants to see the password once more, if the last time was long ago. Think of the phone that lies unlocked on the table.',
        'And the documents of this person do not disappear by themselves. They need a function on the server, or a list of what has to go. The law about data privacy (RA 10173) also says: whoever asks for it has a right to be forgotten.',
      ),
    ],
    [
      'Firebase is rented: accounts, documents, files, messages. You can also take only one part.',
      '`flutterfire configure` writes the options. The key in it is no secret, a service account is one.',
      '`authStateChanges()` has three answers: waiting, somebody, nobody.',
      'Translate `e.code` into sentences. Never show `e.message`.',
      'Google recognizes your app by the fingerprint of its key. Debug, upload and store: three keys.',
      'Your own server checks the signed note with `verifyIdToken`. Never believe a bare uid.',
      'Whoever can come in must also be able to delete the account, in the app.',
    ],
    [
      codes,
      pick('Which line has to stand in front of `await Firebase.initializeApp(…)` in `main`?', ['`WidgetsFlutterBinding.ensureInitialized();`', '`runApp(const PadalaApp());`', '`setState(() {});`', '`await auth.signOut();`'], 'Plugins need the bridge to the phone, and this line builds it.'),
      pick('Signing in with Google works with the APK from your desk, but not with the app from the store. What is missing?', ['The fingerprint of the key with which Google Play signs', 'A newer phone', 'The permission INTERNET', 'A second Google account'], 'The store signs your app anew, with its own key. For Google, that is a third app.'),
      match('What is it?', { apiKey: 'says which project', 'service account': 'opens everything, only for servers', 'ID token': 'a signed note about who it is', uid: 'the number of a person' }, 'Two of them may be seen by everybody: the apiKey and the uid.'),
      pick('Somebody deletes his account. What does Firebase Auth do with his documents in Firestore?', ['Nothing. You have to delete them yourself', 'It deletes all of them', 'It hides them for 30 days', 'It sends them to him by mail'], 'The door does not know what is in the rooms.'),
    ],
  ),
  /* ------------------------------------------------------------- 7 */
  lesson(
    'The list that moves by itself',
    'show documents live, write them safely, and let two people grab for the same parcel',
    [
      note(
        'Without asking',
        'Until now, the app has asked, and the server has answered. With Firestore, you say **once** what you are interested in, and then it calls you. The left phone belongs to Cora in the shop, the other one to Jun on the road. Give him work:',
        handy(BOARD, { files: { 'fire.js': FIRE }, cloud: { docs: DOCS, users: USERS, who: ['cora', 'jun'] }, phones: 2, act: ['wait 200', 'click + Parcel', 'wait 300', '2: click On the way', 'wait 300'] }),
        'No reload, no timer, no server of yours in between. In Firestore, data lies in **documents**, documents lie in **collections**, and a document has a path: `parcels/p1`. If you know class 11 from the subject about servers, this is old news, only in Dart.',
      ),
      note(
        'The same in Flutter',
        'A `snapshots()` is a stream, and a `StreamBuilder` draws each new picture:',
        raw('dart', `class Tour extends StatefulWidget {
  const Tour({super.key});
  @override
  State<Tour> createState() => _TourState();
}

class _TourState extends State<Tour> {
  final _tour = FirebaseFirestore.instance
      .collection('parcels')
      .where('status', isNotEqualTo: 'delivered')
      .orderBy('at')
      .limit(20)
      .snapshots();

  @override
  Widget build(BuildContext context) => StreamBuilder(
    stream: _tour,
    builder: (context, snap) => switch (snap) {
      AsyncSnapshot(:final data?) => ListView(
        children: [
          for (final d in data.docs)
            ListTile(title: Text(d.data()['to'] as String)),
        ],
      ),
      AsyncSnapshot(:final error?) => Text('$error'),
      _ => const Center(child: CircularProgressIndicator()),
    },
  );
}`),
        'The stream stands in the **state**, not in `build`. It is the same mistake as with the `Future`, only more expensive: every new stream reads all documents again, and you pay for it.',
      ),
      note(
        'With types, please',
        '`d.data()[\'to\']` is a map again, without types. You already have a door for that, `fromJson`. Hang it into the collection, and you never see a map any more:',
        raw('dart', `final parcels = FirebaseFirestore.instance
    .collection('parcels')
    .withConverter<Drop>(
      fromFirestore: (doc, _) => Drop.fromDoc(doc.id, doc.data()!),
      toFirestore: (drop, _) => drop.toJson(),
    );

Stream<List<Drop>> waiting() => parcels
    .where('status', isEqualTo: 'waiting')
    .limit(20)
    .snapshots()
    .map((s) => [for (final d in s.docs) d.data()]);`),
        'The rest of the app gets a `Stream<List<Drop>>` and does not know where it comes from. That is your repository from class 3. The pages stay as they are.',
      ),
      fillraw('All parcels of Jun that are on their way, the newest first.', 'dart', `FirebaseFirestore.instance
    .collection('parcels')
    .[[where|orderBy]]('rider', isEqualTo: uid)
    .where('status', [[isEqualTo|arrayContains]]: 'onTheWay')
    .orderBy('at', [[descending|limit]]: true)
    .limit(10)
    .[[snapshots|toList]]()`, 'Two conditions and an order: for that Firestore needs an **index**. The first time, an error comes with a long link in it. Tap on it, wait two minutes, done. Do not read past this line in the console.', { style: true }),
      note(
        'The date that is not there yet',
        'When Cora writes a parcel, the time should come from the server, because the clocks of phones lie:',
        raw('dart', `await FirebaseFirestore.instance.collection('parcels').add({
  'to': 'Tito Boy',
  'status': 'waiting',
  'at': FieldValue.serverTimestamp(),
});`),
        'And then the app crashes, but **only on the phone of Cora**, and only sometimes. Her own app shows the new parcel at once, before the server has answered. At this moment, there is no time yet. The field is `null`:',
        raw('dart', `final at = (doc['at'] as Timestamp?)?.toDate();
Text(at == null ? 'just now' : clockOf(at));`),
        'The one question mark behind `Timestamp` is worth a review with one star. A blink later the real time comes, and the stream calls once more.',
      ),
      pick('A new parcel appears on Cora’s phone at once, on Jun’s phone a moment later. Why?', ['Her own app shows what she has written, before the cloud has confirmed it', 'Her phone is faster', 'Jun has to load the page again', 'The cloud sorts by age'], 'That is an optimistic update, built in. If the rules refuse it, the parcel disappears again from her list.'),
      note(
        'The guard',
        'With Firestore, the app talks to the database **directly**. So everybody who takes your app apart can do that as well. What keeps him from it are the **rules**. They lie in the cloud, not in the app:',
        list('Everybody who is signed in may read', 'Only an admin, that is Cora, may create and delete', 'A rider may only change **his** parcels, and only the **status**'),
        'Which of these get through?',
      ),
      askdoor('Look closely at the last condition. `diff` compares the old document with the new one.', RULES, ['jun update parcels/p1 {"status":"delivered"}', 'cora delete parcels/p2', 'bea get parcels/p1'], ['jun update parcels/p2 {"status":"delivered"}', 'jun update parcels/p1 {"fee":1}', 'nobody get parcels/p1'], 'Jun may do something, but only with his own parcel, and only with the status. The fee is none of his business.', DOOR),
      mendrules('Before you put it online: a rider may set the status only to `onTheWay` or `delivered`. At the moment he can write anything into it.', RULES, [
        ['jun update parcels/p1 {"status":"delivered"}', 'yes'],
        ['jun update parcels/p1 {"status":"onTheWay"}', 'yes'],
        ['jun update parcels/p1 {"status":"eaten"}', 'no'],
        ['jun update parcels/p1 {"status":"delivered","fee":1}', 'no'],
        ['bea update parcels/p1 {"status":"delivered"}', 'no'],
      ], [[".affectedKeys().hasOnly(['status']);", ".affectedKeys().hasOnly(['status'])\n        && request.resource.data.status in ['onTheWay', 'delivered'];"]], ['`request.resource.data` is the document as it would be **afterwards**.', 'A list with `in`: `x in [\'a\', \'b\']`. It is one more line, with `&&`.'], 'The buttons in your app only offer these two. But the rules do not know your buttons. They only see what arrives.', DOOR),
      note(
        'Two hands, one parcel',
        'Jun and Bea both see “free”. Both tap at the same second. If the app first looks and then writes, both of them drive off. Tap quickly on both phones:',
        handy(TAKE, { files: { 'fire.js': FIRE }, cloud: { docs: DOCS, users: USERS, who: ['jun', 'bea'] }, phones: 2, act: ['wait 200', 'click Take it', '2: click Take it', 'wait 900'] }),
        raw('dart', `final ref = db.collection('parcels').doc('p1');

await db.runTransaction((tx) async {
  final now = await tx.get(ref);
  if (now.data()?['rider'] != null) {
    throw Exception('Somebody was faster');
  }
  tx.update(ref, {'rider': uid});
});`),
        'A **transaction** looks and writes in one piece. If somebody was faster in between, it begins again from the start, and then it sees that the parcel is gone. That needs network. Without it, a transaction fails, and that is right: in the tunnel, nobody can promise you a parcel.',
      ),
      note(
        'What it costs',
        'You pay per document that is read, written or deleted. Mistakes in an app are multiplied with the number of phones:',
        table(['Mistake', 'What it costs'], ['`snapshots()` in `build`', 'the whole list, with every build'], ['no `limit`', 'the whole collection, also what nobody sees'], ['a listener that is never closed', 'every change, also when the page is long gone'], ['counting by loading', '4,000 reads for one number']),
        'For counting there is `.count().get()`. And a `StreamBuilder` closes its stream by itself when the page goes away. If you call `listen` by hand, you have to `cancel` it by hand, in `dispose`.',
      ),
      sort('Firestore, or your own server?', { Firestore: ['a list that everybody sees change', 'a chat between two people', 'working without network'], 'Your own server': ['how much does this delivery cost?', 'paying with GCash', 'a report over all parcels of the year'] }, 'What a phone must not decide itself belongs onto a server. For small things, a Cloud Function is enough: a piece of server that wakes up when a document changes.'),
    ],
    [
      '`snapshots()` is a stream: say once what interests you, and it calls you.',
      'The stream belongs into the state, never into `build`. Always with `limit`.',
      '`withConverter` hangs your types into the collection. Behind the repository, nobody knows Firestore.',
      '`serverTimestamp()` is `null` on the own phone at first. So `Timestamp?`.',
      'The **rules** are the guard. They look at who it is, and at what would stand there afterwards.',
      'Look and write in one piece: `runTransaction`. It needs network.',
      'You pay per document, times the number of phones.',
    ],
    [
      reads,
      pick('The app crashes with `type Null is not a subtype of type Timestamp`, only for the person who has just written something. What helps?', ['`as Timestamp?`, and a text for the moment without a time', 'A faster network', '`DateTime.now()` in the rules', 'Deleting the document'], 'Until the server has answered, `serverTimestamp()` is empty.'),
      pick('Where do the rules of Firestore run?', ['In the cloud, for every request', 'In the app, before sending', 'On the computer of the developer', 'In the browser'], 'What runs in the app can be taken out of it by whoever has the app.'),
      pick('Jun is in the tunnel and taps “Take it”. What should the app say?', ['“For this you need network.”', '“It is yours!”', 'Nothing', '“Somebody was faster.”'], 'A status can wait in line. But a promise that somebody else could also get needs the server.'),
      order('A new parcel, from Cora’s finger to Jun’s screen.', ['Cora taps “+ Parcel”', 'Her own list shows it at once', 'It arrives in the cloud', 'The rules say yes', 'The cloud calls everybody who is listening', 'Jun’s `StreamBuilder` draws it'], 'If the rules said no, it would disappear again from Cora’s list, and Jun would never have seen it.'),
    ],
  ),
  /* ------------------------------------------------------------- 8 */
  lesson(
    'In the tunnel',
    'build an app that works without network, and catches up as soon as it is back',
    [
      note(
        'A day of Kuya Jun',
        '7:30 in the shop, Wi-Fi. 8:10 the underpass, nothing. 9:00 the elevator in the mall, nothing. 9:05 the basement with the goods, nothing. And exactly there, he has to tap “Delivered”.',
        'There are three kinds of apps:',
        table(['Kind', 'Without network'], ['only online', 'a sad cloud, and a button “Try again”'], ['reads offline', 'shows what it loaded last, but nothing can be changed'], ['**offline first**', 'everything works. It is sent later']),
        'The third one is a lot of work, and for most apps too much. For a rider it is the difference between a tool and a toy. Go into the tunnel, deliver two parcels, and come out again:',
        handy(TUNNEL, { server: { code: API }, act: ['check In the tunnel', 'click Deliver', 'click Deliver', 'check In the tunnel', 'wait 600'] }),
      ),
      note(
        'One truth on the phone',
        'The trick is not in the network, but in the order. The page does **not** read from the server any more. It reads only from a small **database on the phone**. And somebody else, in the background, takes care that both become the same:',
        graph([['p', 'Page', 0, 0], ['d', 'Database\non the phone', 0, 1.7, 'gold'], ['s', 'Sync', 1, 1.7, 'blue'], ['v', 'Server', 1, 3.2]], [['p', 'd', 'reads and writes', 'both'], ['d', 's', '', 'both'], ['s', 'v', 'with network', 'both']]),
        'So the page is always equally fast, with and without network. It never waits. And it cannot even see whether there is network.',
        'If you use Firestore: on phones, it does exactly this by itself. This class shows you what happens inside, and how you do it with a server of your own.',
      ),
      note(
        'A database in your pocket',
        'SQLite is on every phone in the world. The package is called `sqflite`, and you already know the language:',
        raw('dart', `Future<Database> open() => openDatabase(
  'padala.db',
  version: 1,
  onCreate: (db, version) async {
    await db.execute('''
      CREATE TABLE parcels (
        id TEXT PRIMARY KEY,
        recipient TEXT NOT NULL,
        status TEXT NOT NULL
      )''');
    await db.execute('''
      CREATE TABLE outbox (
        n INTEGER PRIMARY KEY AUTOINCREMENT,
        parcel TEXT NOT NULL,
        status TEXT NOT NULL,
        tries INTEGER NOT NULL DEFAULT 0
      )''');
  },
);`),
        '`parcels` is what the page shows. And `outbox` is the drawer with the letters that have not been sent yet. If you do not want to write SQL by hand, look at the package **drift**. It checks your questions while you are typing, and gives you streams.',
      ),
      fillsql('The page shows everything that is not delivered yet. Behind it stands whether something of it is still waiting in the drawer.', 'padala', `SELECT p.recipient, p.status, COUNT(o.n) AS waiting
FROM parcels p
[[LEFT JOIN|JOIN]] outbox o ON o.parcel = p.id
WHERE p.status [[<>|=]] 'delivered'
[[GROUP BY|ORDER BY]] p.id;`, 'With a normal `JOIN`, you would only see parcels that have something in the drawer. The question comes from the subject about databases. On a phone, it is exactly the same.'),
      note(
        'Next year, with one more column',
        'In the next version, a parcel gets a note. You add a column to `CREATE TABLE`, and on your phone it works, because you have installed it anew. On all other phones, the **old** table is still there, full of data. So the database has a version:',
        raw('dart', `Future<Database> open() => openDatabase(
  'padala.db',
  version: 2,
  onCreate: (db, version) async {
    // … the tables, as they look today
  },
  onUpgrade: (db, from, to) async {
    if (from < 2) {
      await db.execute('ALTER TABLE parcels ADD COLUMN note TEXT');
    }
  },
);`),
        careful('Never change what stands in an old step. Somebody on version 1 will still walk through it in three years. And try the update on a phone with **old** data before you hand it out. This is the mistake after which people lose everything.'),
      ),
      note(
        'The drawer',
        'Kuya Jun taps “Delivered”. Two things are written, and they belong together: the new status, and the letter to the server. Both or none, so in one transaction:',
        raw('dart', `Future<void> deliver(Database db, String id) =>
    db.transaction((tx) async {
      await tx.update(
        'parcels',
        {'status': 'delivered'},
        where: 'id = ?',
        whereArgs: [id],
      );
      await tx.insert('outbox', {
        'parcel': id,
        'status': 'delivered',
      });
    });`),
        'It takes three milliseconds, also in the basement. Even if the battery dies now, the letter lies in the drawer tomorrow.',
      ),
      note(
        'Emptying it',
        'As soon as there is network, the letters go out, the oldest first. And for each one there are three possible ends:',
        table(['Answer', 'What happens with the letter'], ['2xx', 'throw it away, it has arrived'], ['no network, 5xx', 'keep it, stop, and try later'], ['4xx', 'it will never work. Take it out, and **tell** the person']),
        'The last one is forgotten nearly always. If the server says 409 to the first letter, and the app only knows “try again”, this one letter blocks all others behind it. For ever.',
      ),
      fillraw('Empty the drawer. `send` gives back the status, or null without network.', 'dart', `Future<List<String>> empty(
  List<String> outbox,
  Future<int?> Function(String letter) send,
) async {
  final refused = <String>[];
  while (outbox.[[isNotEmpty|isEmpty]]) {
    final status = await send(outbox.first);
    if (status == null || status >= 500) [[break|continue]];
    if (status >= 400) refused.add(outbox.first);
    outbox.[[removeAt(0)|clear()]];
  }
  return refused;
}

Future<void> main() async {
  final outbox = ['p1', 'p2', 'p3', 'p4'];
  final answers = <String, int?>{'p1': 200, 'p2': 409, 'p3': 200, 'p4': null};
  final refused = await empty(outbox, (l) async => answers[l]);
  print('refused: $refused');
  print('still there: $outbox');
}`, 'With `continue` instead of `break`, the phone would ask as fast as it can, until the battery is empty. In the underpass, that takes about ten minutes.', { out: 'refused: [p2]\nstill there: [p4]' }),
      prints('dart', `import 'dart:math';

void main() {
  for (var tries = 0; tries < 6; tries++) {
    final seconds = min(30, pow(2, tries).toInt());
    print(seconds);
  }
}`, '1\n2\n4\n8\n16\n30', ['1\n2\n4\n8\n16\n32', '0\n2\n4\n6\n8\n10', '30\n16\n8\n4\n2\n1'], 'Wait longer and longer, but never longer than 30 seconds. This is called **exponential backoff**. And add a little chance to it. Otherwise all phones in the bus ask at the same moment when it leaves the tunnel.'),
      note(
        'Is there network?',
        'The package `connectivity_plus` tells you when something changes:',
        raw('dart', `Connectivity().onConnectivityChanged.listen((now) {
  if (now.contains(ConnectivityResult.none)) return;
  sync.start();
});`),
        'But be careful: it says “there is Wi-Fi”. It does **not** say “there is internet”. At the airport you have Wi-Fi, and first a page wants your room number. So take it as a hint: now it could be worth a try. Whether it works, only the try itself shows.',
        list('When the app is opened', 'When the network changes', 'When somebody pulls the list down', 'In the background now and then, with `workmanager`. Android allows it every 15 minutes at the earliest, and an iPhone decides itself'),
      ),
      note(
        'Two people, two truths',
        'In the tunnel, Jun marks parcel 7 as delivered. In the same minute, Cora cancels it in the shop. Both are right, each for himself. When Jun comes out of the tunnel, somebody has to decide:',
        table(['Rule', 'Good for'], ['The last one wins', 'things that are not important, like a draft'], ['Only send what has changed', 'different fields: address here, status there'], ['With a version: 409 if somebody was faster', 'things that count'], ['Ask the person', 'when no machine can know it']),
        'For the third one, every parcel has a number that goes up with each change. The app says “based on version 3”. If the server is already at 4, it refuses. Then the app loads the new one, and shows it.',
        careful('Do not compare the **clocks** of phones. There are people who set them forward by three days in order to win in a game.'),
      ),
      fillraw('The server, in small. Who may write?', 'dart', `class Server {
  String status = 'waiting';
  int version = 1;

  (int, String) write(String to, {required int basedOn}) {
    if (basedOn [[!=|==|>]] version) return (409, status);
    status = to;
    [[version++|version]];
    return (200, status);
  }
}

void main() {
  final server = Server();
  final jun = server.version;
  final cora = server.version;
  print(server.write('canceled', basedOn: cora));
  print(server.write('delivered', basedOn: jun));
}`, 'Cora was first. Jun gets a 409, and sees why. Now a human being has to decide what happens with a delivered parcel that was canceled.', { out: '(200, canceled)\n(409, canceled)' }),
      note(
        'Names from the phone',
        'If Cora writes down a new parcel in the basement, it needs a name, although no server is there to give it a number. So the app draws one itself, a **UUID**: 36 letters and digits, drawn by chance. That two phones ever draw the same one is less likely than a coconut that hits you while you win in the lottery.',
        raw('dart', `final id = const Uuid().v4();
// 3f1c9a52-7f0e-4c1b-9d1e-5b8f2a6c77d0`),
        'And it solves a second problem in passing: if the letter arrives twice, the server sees that this parcel already exists. You know that from class 3.',
      ),
      note(
        'Say it',
        'An app that works offline must be **honest**. A green check for something that lies in a drawer is a lie, and one day it leads to a fight at the door.',
        phones(['Not yet', bar('My tour'), tx('⏳ 2 not sent yet', 'gray'), item('Mika', '12 Sampaguita St.', '⏳'), item('Kuya Bong', '3 Narra St.', '⏳')], ['Arrived', bar('My tour'), item('Mika', '12 Sampaguita St.', '✓'), item('Kuya Bong', '3 Narra St.', '✓')]),
        'And try it yourself, really: switch the phone to airplane mode, work for ten minutes, kill the app, open it again, switch the network on. If everything is right then, you have built something that most apps cannot do.',
      ),
      order('Kuya Jun delivers a parcel in the basement.', ['He taps “Delivered”', 'Status and letter go into the database, in one piece', 'The page shows ⏳', 'He drives out, and the network is back', 'The letter goes to the server', 'The letter is thrown away, and ⏳ becomes ✓'], 'From tapping to the green check, twenty minutes have passed. He has not waited for a single second.'),
    ],
    [
      '**Offline first**: the page only reads from the database on the phone. Somebody else synchronizes.',
      'SQLite with `sqflite`. The database has a version, and `onUpgrade` leads old phones step by step.',
      'Change and letter are written in **one** transaction. The letter waits in the outbox.',
      '2xx: away with it. No network or 5xx: keep, wait, longer and longer. 4xx: take it out and tell the person.',
      'Wi-Fi is not internet. Only the try shows it.',
      'When two people change the same thing: by field, by version with 409, or ask. Never by the clock of the phone.',
      'New things get a UUID from the phone. And ⏳ is not ✓.',
    ],
    [
      wins,
      pick('The first letter in the drawer always gets a 422. Behind it wait 40 others, for days. What is wrong?', ['The app never throws away what can never work', 'The server is too slow', '40 letters are too many', 'The phone has no network'], 'A 4xx means: this letter is wrong. Sending it again does not make it better.'),
      pick('You have added a column to `CREATE TABLE`. New people are happy, everybody else gets “no such column”. What is missing?', ['A higher `version` and a step in `onUpgrade`', 'Another package', '`setState` after opening', 'More space on the phone'], '`onCreate` only runs when there is no database yet.'),
      value('Waiting times 1, 2, 4, 8, 16, 30, 30, 30 … seconds. After the seventh failed try, how many seconds have passed at least?', 91, '1 + 2 + 4 + 8 + 16 + 30 + 30.'),
      sort('What may be done in the tunnel?', { 'Do it, send it later': ['write a note', 'mark as delivered'], 'Needs network': ['take a free parcel', 'pay', 'the last seat on the boat'] }, 'Everything that somebody else could also get, or that costs money, needs a yes from the server.'),
      pick('`connectivity_plus` says “Wi-Fi”, but nothing arrives. How is that possible?', ['There is Wi-Fi, but behind it no internet', 'The package is broken', 'The app is in debug mode', 'Wi-Fi only works for downloads'], 'Hotels, airports, a router without a paid bill.'),
    ],
  ),
];
