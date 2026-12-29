/** Advanced Mobile Programming, first part: an app that talks to a server, and does not fall over. */
import { API, handy } from './padala.ts';
import { bar, btn, item, phones, tx, wait } from './phone.ts';
import { answers, careful, fillraw, flow, lesson, list, match, note, one, order, pick, prints, raw, served, sort, table, value, type Maker } from './types.ts';

/** Only the letter box of the server. */
const BOX = `import express from 'express';

const app = express();
app.use(express.json());

app.post('/parcels', (req, res) => {
  const { to, address } = req.body ?? {};
  if (!to || !address) return res.status(400).json({ error: 'to and address, please' });
  res.status(201).json({ to, address });
});

app.listen(3000);`;

/* ----------------------------------------------------------- questions */

const where: Maker = (r) => {
  const all = [
    ['The Android emulator on your computer', '`http://10.0.2.2:3000`', 'For the emulator, `localhost` is the emulator itself. 10.0.2.2 is the computer around it.'],
    ['The simulator of an iPhone on your Mac', '`http://localhost:3000`', 'The simulator is no computer of its own. It shares the network with the Mac.'],
    ['Your own phone in the same Wi-Fi', '`http://192.168.1.7:3000`', 'The phone needs the address of your computer in this Wi-Fi. `ipconfig` or `ip addr` shows it.'],
    ['The phone of a customer', '`https://api.padala.example`', 'Out there, nobody can reach your desk. The server needs a real address, with https.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what} wants to reach the server that runs on your computer${what.startsWith('The phone of') ? ', or rather, that should run for everybody' : ''}. Which address?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], why);
};
const whose: Maker = (r) => {
  const all = [
    ['The app gets a 404', '“This parcel does not exist (any more).”', 'Trying again does not help.'],
    ['The app gets a 503', '“Something is broken at our place. Please try again in a moment.”', 'Everything that begins with 5 is the fault of the server.'],
    ['The app gets a 401', '“Please sign in again.”', 'The ticket has run out.'],
    ['A SocketException', '“No network. Are you in the elevator?”', 'The question has never reached anybody.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. What does it say to Lola Remy?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).slice(0, 2), '“Exception: null”'], why);
};
const pagesOf: Maker = (r) => {
  const size = one(r, [20, 25, 50]);
  const seen = one(r, [30, 45, 60, 80]);
  return value(`The list loads ${size} parcels at a time. Kuya Jun has scrolled to number ${seen}. How many times has the app asked at least?`, Math.ceil(seen / size), `${seen} ÷ ${size}, rounded up. Loading all 4,000 at once would have been a long wait for things that he never looks at.`);
};
const state4: Maker = (r) => {
  const all = [
    ['The request is on its way, and there is nothing to show yet', 'Loading: gray boxes, or a wheel'],
    ['The answer is an empty list', 'Empty: a sentence, and what one can do now'],
    ['No network, and nothing was loaded before', 'Broken: what is wrong, and a button for trying again'],
    ['No network, but the list from this morning is still there', 'The list from this morning, and a small hint that it is old'],
  ] as const;
  const [what, right] = one(r, all);
  return pick(`${what}. What does the page show?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], 'A page that loads something has at least four faces. Draw all four before you write the code.');
};

/* ---------------------------------------------------------------- phones */

/** One list, and a server that one can switch off. */
const FIRST = `import { useEffect, useState } from 'react';

const NAMES = { waiting: 'Waiting', onTheWay: 'On the way', delivered: 'Delivered' };
export default function App() {
  const [state, setState] = useState({ k: 'loading' });
  const [net, setNet] = useState(true);
  const load = async () => {
    setState({ k: 'loading' });
    try {
      if (!net) throw new Error('No network. Are you in the elevator?');
      const res = await fetch('/parcels');
      setState({ k: 'there', all: await res.json() });
    } catch (e) {
      setState({ k: 'broken', why: e.message });
    }
  };
  useEffect(() => void load(), []);
  return (
    <>
      <div className="top">Padala <button onClick={load}>Reload</button></div>
      <div className="tools"><label><input type="checkbox" checked={net} onChange={() => setNet(!net)} />Network</label></div>
      {state.k === 'loading' && <div className="mid"><i className="spin" /></div>}
      {state.k === 'broken' && <div className="mid"><p>{state.why}</p><button onClick={load}>Try again</button></div>}
      {state.k === 'there' && <ul className="list">{state.all.map((p) => <li key={p.id}><span><b>{p.to}</b><small>{p.address}</small></span><span className={p.status === 'delivered' ? 'tag ok' : 'tag'}>{NAMES[p.status]}</span></li>)}</ul>}
    </>
  );
}`;
/** Short words need longer. So the first answer comes last. */
const STREETS = `import express from 'express';

const app = express();
const streets = ['Mabini St.', 'Magsaysay Ave.', 'Maharlika Hwy.', 'Malvar St.', 'Mango Rd.', 'Manga Ave.', 'Marikit St.', 'Narra St.', 'Rizal Ave.', 'Sampaguita St.'];
app.get('/streets', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  const found = streets.filter((s) => s.toLowerCase().startsWith(q));
  setTimeout(() => res.json(found), q.length === 1 ? 1600 : 250);
});
app.listen(3000);`;
const SEARCH = `import { useRef, useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [found, setFound] = useState([]);
  const [careful, setCareful] = useState(false);
  const last = useRef('');
  const type = async (t) => {
    setText(t);
    last.current = t;
    if (!t) return setFound([]);
    const all = await (await fetch('/streets?q=' + encodeURIComponent(t))).json();
    if (careful && last.current !== t) return;
    setFound(all);
  };
  return (
    <>
      <div className="top">Where to?</div>
      <div className="tools"><label><input type="checkbox" checked={careful} onChange={() => setCareful(!careful)} />Only the newest question counts</label></div>
      <div className="pad"><input aria-label="Street" placeholder="Type man, quickly" value={text} onChange={(e) => type(e.target.value)} /></div>
      <ul className="list">{found.map((s) => <li key={s}>{s}</li>)}</ul>
    </>
  );
}`;
/** Every second change is refused. */
const SHY = API.replace("app.patch('/parcels/:id', (req, res) => {", "let n = 0;\napp.patch('/parcels/:id', (req, res) => {\n  if (++n % 2 === 0) return res.status(409).json({ error: 'Somebody else has already taken it' });");
const TICK = `import { useEffect, useState } from 'react';

export default function App() {
  const [all, setAll] = useState([]);
  const [busy, setBusy] = useState([]);
  const [said, setSaid] = useState('');
  const [brave, setBrave] = useState(true);
  useEffect(() => void fetch('/parcels').then((r) => r.json()).then(setAll), []);
  const put = (id, status) => setAll((old) => old.map((p) => (p.id === id ? { ...p, status } : p)));
  const tick = async (p) => {
    setSaid('');
    const to = p.status === 'delivered' ? 'waiting' : 'delivered';
    setBusy((b) => [...b, p.id]);
    if (brave) put(p.id, to);
    const res = await fetch('/parcels/' + p.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: to }) });
    if (res.ok) put(p.id, to);
    else {
      put(p.id, p.status);
      setSaid((await res.json()).error);
    }
    setBusy((b) => b.filter((x) => x !== p.id));
  };
  return (
    <>
      <div className="top">My tour</div>
      <div className="tools"><label><input type="checkbox" checked={brave} onChange={() => setBrave(!brave)} />Show it at once</label></div>
      <ul className="list">{all.map((p) => (
        <li key={p.id} className={busy.includes(p.id) ? 'wait' : ''}>
          <span><b>{p.to}</b><small>{p.address}</small></span>
          <button disabled={busy.includes(p.id)} onClick={() => tick(p)}>{p.status === 'delivered' ? '✓ Delivered' : 'Deliver'}</button>
        </li>))}
      </ul>
      {said && <p className="snack">{said}</p>}
    </>
  );
}`;

/* ------------------------------------------------------------------ Dart */

const PARCEL = `enum Status {
  waiting('Waiting'),
  onTheWay('On the way'),
  delivered('Delivered');

  const Status(this.label);
  final String label;
}

class Parcel {
  const Parcel({
    required this.id,
    required this.to,
    required this.address,
    required this.status,
    required this.fee,
  });

  factory Parcel.fromJson(Map<String, dynamic> j) => Parcel(
    id: j['id'] as int,
    to: j['to'] as String,
    address: j['address'] as String,
    status: Status.values.byName(j['status'] as String),
    fee: j['fee'] as int,
  );

  final int id;
  final String to;
  final String address;
  final Status status;
  final int fee;
}`;
const APIDART = `import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiException implements Exception {
  const ApiException(this.status, this.message);
  final int status;
  final String message;
}

class ParcelApi {
  ParcelApi(this._client, this._base);
  final http.Client _client;
  final Uri _base;

  Future<List<Parcel>> all() async {
    final list = await _send('GET', '/parcels') as List;
    return [for (final j in list) Parcel.fromJson(j)];
  }

  Future<Parcel> move(int id, Status to) async => Parcel.fromJson(
    await _send('PATCH', '/parcels/$id', {'status': to.name}),
  );

  Future<dynamic> _send(String method, String path, [Object? body]) async {
    final req = http.Request(method, _base.resolve(path));
    if (body != null) {
      req.headers['Content-Type'] = 'application/json';
      req.body = jsonEncode(body);
    }
    final res = await http.Response.fromStream(
      await _client.send(req).timeout(const Duration(seconds: 8)),
    );
    final data = res.body.isEmpty ? null : jsonDecode(res.body);
    if (res.statusCode >= 400) {
      throw ApiException(res.statusCode, data?['error'] ?? 'Error');
    }
    return data;
  }
}`;

export const MO2A = [
  /* ------------------------------------------------------------- 1 */
  lesson(
    'Somebody answers',
    'fetch data from a server, make objects out of it, and survive when nobody answers',
    [
      note(
        'The island',
        'Until now, your apps have lived on an island. Everything that they knew they had invented themselves, or saved on this one phone. Now they get neighbours.',
        'In this subject, you build the app for **Padala**, a small delivery service: Ate Cora takes the parcels, Kuya Jun carries them, and Mika waits at home and wants to know where hers is. Three people, three phones, one truth. And the truth lies on a server:',
        served(API, { asks: ['GET /parcels', 'GET /parcels/1', 'GET /parcels/99', 'POST /parcels {"to":"Tito Boy","address":"5 Acacia St."}'] }),
        'If you have not taken the subject about servers yet: you only need to know that you **ask** (a method and an address), and that a **number** and a text come back. 2xx means yes, 4xx “your mistake”, 5xx “my mistake”.',
      ),
      note(
        'Asking',
        'The package is called `http`, and it is made by the Dart team: `flutter pub add http`.',
        raw('dart', `import 'dart:convert';
import 'package:http/http.dart' as http;

Future<List<Parcel>> fetchParcels() async {
  final url = Uri.parse('http://10.0.2.2:3000/parcels');
  final res = await http.get(url);

  if (res.statusCode != 200) {
    throw Exception('The server says \${res.statusCode}');
  }
  final list = jsonDecode(res.body) as List;
  return [for (final j in list) Parcel.fromJson(j)];
}`),
        'Three steps: ask, look at the number, unpack the text. The second one is forgotten most often. `http.get` does **not** throw an error when a 404 comes. For the package, a 404 is a perfectly good answer.',
      ),
      note(
        'From text to a parcel',
        'What arrives is text. `jsonDecode` makes maps and lists out of it, and nobody knows what is in them. So turn them into real objects right at the door:',
        raw('dart', PARCEL, { file: 'parcel.dart' }),
        'Behind this door, everything has a type. If somebody writes `parcel.adress`, the compiler complains. With `j[\'adress\']` it says nothing, and on the screen stands `null`.',
      ),
      prints('dart', `import 'dart:convert';

void main() {
  const body = '{"id": 7, "to": "Mika", "fee": 60}';
  final j = jsonDecode(body) as Map<String, dynamic>;
  print(j['to']);
  print(j['fee'] + 10);
  print(j['note']);
}`, 'Mika\n70\nnull', ['Mika\n6010\nnull', 'Mika\n70\nError', '"Mika"\n70\nnull'], 'Numbers in JSON become numbers. And a field that is not there is simply `null`, without a word. That is why there is the door.'),
      note(
        'The app that you cannot take back',
        'On the web, you repair a page, and a minute later everybody has the new one. On phones, there are people who have never updated anything. The app that you hand out today will talk to your server **for years**.',
        'So what happens if the server learns a new word next month, `returned`? With `byName`, the old app falls over. Better:',
        raw('dart', `enum Status {
  waiting,
  onTheWay,
  delivered,
  unknown;

  static Status of(Object? name) =>
      values.asNameMap()[name] ?? unknown;
}

void main() {
  print(Status.of('delivered'));
  print(Status.of('returned'));
  print(Status.of(null));
}`, { out: 'Status.delivered\nStatus.unknown\nStatus.unknown' }),
        list('Fields that may be missing get a `?` or a value: `j[\'note\'] as String? ?? \'\'`', 'Fields that you do not know are ignored. So the server may always **add** something', 'But it may never rename or remove anything that an old app still reads'),
      ),
      fillraw('A price can come as `60` or as `60.5`, and the note may be missing.', 'dart', `class Offer {
  const Offer(this.price, this.note);

  factory Offer.fromJson(Map<String, dynamic> j) => Offer(
    (j['price'] as [[num|double|int]]).toDouble(),
    j['note'] as [[String?|String]] ?? 'no note',
  );
  final double price;
  final String note;
}

void main() {
  final a = Offer.fromJson({'price': 60});
  final b = Offer.fromJson({'price': 60.5, 'note': 'fragile'});
  print('\${a.price}, \${a.note}');
  print('\${b.price}, \${b.note}');
}`, '`num` is the family of `int` and `double`. JSON knows only one kind of number, and 60 becomes an `int`. `60 as double` ends with an error, and only on the day when a price is a round one.', { out: '60.0, no note\n60.5, fragile' }),
      note(
        'Where is localhost?',
        'You start the server on your computer and write `localhost:3000` into the app. Connection refused. Of course: on the phone, `localhost` is **the phone**.',
        table(['The app runs on', 'Address'], ['Android emulator', '`10.0.2.2`, the computer around it'], ['iOS simulator', '`localhost`'], ['your phone, same Wi-Fi', 'the address of the computer, like `192.168.1.7`'], ['your phone, on the cable', '`localhost`, after `adb reverse tcp:3000 tcp:3000`']),
        'Before you look for a mistake in Dart: open the address in the **browser of the phone**. If it does not answer there, your code is innocent. Then it is the firewall, the wrong Wi-Fi, or the server is not running.',
        careful('In debug mode, the internet is always allowed. In the finished app it is not, until it says in `android/app/src/main/AndroidManifest.xml`: `<uses-permission android:name="android.permission.INTERNET" />`. This one line has ruined many presentations.'),
      ),
      note(
        'Not in the code',
        'The address is another one at your desk than out in the world. So it does not belong into the code. You hand it over when you build:',
        raw('dart', `const api = String.fromEnvironment(
  'API',
  defaultValue: 'http://10.0.2.2:3000',
);

final base = Uri.parse(api);
final url = base.resolve('/parcels/7');`),
        raw('sh', 'flutter run\nflutter run --dart-define=API=https://api.padala.example'),
        careful('That is good for addresses, and bad for secrets. Whatever is in the app can be taken out of it again. An APK is a ZIP file, and everybody can open it. A key that may do something belongs on the server.'),
      ),
      match('Which address?', { 'Android emulator': '10.0.2.2', 'iOS simulator': 'localhost', 'your phone in the Wi-Fi': '192.168.1.7', 'everybody in the world': 'https and a name' }, 'If it only works on your desk, look at the address first.'),
      note(
        'Nobody answers',
        'On your desk, the network is always there. Kuya Jun drives through underpasses, stands in elevators, and has two bars on a good day. Switch his network off and load again:',
        handy(FIRST, { server: { code: API }, act: ['check Network', 'click Reload', 'check Network', 'click Try again'] }),
        'What can go wrong has names in Dart:',
        table(['Error', 'What has happened'], ['`SocketException`', 'no network, wrong address, nobody is listening'], ['`TimeoutException`', 'somebody is there, but he does not answer'], ['`FormatException`', 'an answer came, but it is no JSON'], ['a status from 400', 'the server says no. That is **not** thrown, you have to look']),
        'And one of them only exists if you ask for it. Without `.timeout(const Duration(seconds: 8))`, the wheel turns until Kuya Jun has grown a beard.',
      ),
      fillraw('Make a sentence for people out of every error.', 'dart', `import 'dart:async';
import 'dart:io';

class ApiException implements Exception {
  const ApiException(this.status);
  final int status;
}

String explain(Object error) => switch (error) {
  [[SocketException|FormatException]]() => 'No network. Are you in the elevator?',
  TimeoutException() => 'Nobody answers. Try again in a moment.',
  ApiException(status: 401) => 'Please sign in again.',
  ApiException(status: [[>= 500|<= 500|500]]) => 'Something is broken at our place.',
  _ => 'That did not work.',
};

void main() {
  print(explain(const SocketException('Failed host lookup')));
  print(explain(const ApiException(503)));
  print(explain(const ApiException(401)));
  print(explain(const ApiException(404)));
}`, 'A switch with patterns reads from top to bottom, and the first one that fits wins. `Exception: null` is no sentence for people.', { out: 'No network. Are you in the elevator?\nSomething is broken at our place.\nPlease sign in again.\nThat did not work.' }),
      note(
        'The page that never stops asking',
        'For something that comes later, Flutter has the `FutureBuilder`. And with it, everybody makes the same mistake once:',
        raw('dart', `// wrong
Widget build(BuildContext context) => FutureBuilder(
  future: fetchParcels(),
  builder: (context, snap) => Text('\${snap.data?.length}'),
);`),
        '`build` runs often: when the keyboard opens, when the phone is turned, when a parent changes. And each time, a **new** request goes out. Remember it in the state instead, once:',
        raw('dart', `class _ParcelPageState extends State<ParcelPage> {
  late Future<List<Parcel>> _parcels = fetchParcels();

  void _again() => setState(() {
    _parcels = fetchParcels();
  });

  @override
  Widget build(BuildContext context) => FutureBuilder(
    future: _parcels,
    builder: (context, snap) => switch (snap) {
      AsyncSnapshot(:final data?) => ParcelList(data),
      AsyncSnapshot(:final error?) => Trouble(error, onAgain: _again),
      _ => const Center(child: CircularProgressIndicator()),
    },
  );
}`),
      ),
      pick('`future: fetchParcels()` stands directly in `build`. The keyboard opens and closes three times. What happens?', ['Several new requests go out, and the page flickers', 'Nothing, Flutter remembers the old Future', 'The app stops with an error', 'Exactly one request, as it should be'], 'While the keyboard moves, `build` can run dozens of times. A `Future` is not a recipe that is cooked later. It has already started when you hold it in your hand.'),
      note(
        'Sending something',
        'The other direction: Ate Cora writes down a new parcel. Now there is a body, and the server has to know what kind of text it is:',
        raw('dart', `final res = await http.post(
  base.resolve('/parcels'),
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({
    'to': 'Tito Boy',
    'address': '5 Acacia St.',
  }),
);
if (res.statusCode == 201) {
  final parcel = Parcel.fromJson(jsonDecode(res.body));
}`),
        'Take the parcel from the **answer**, not the one that you have sent. Only the server knows which number it got, and what it costs.',
      ),
      answers('Somebody forgets both, `jsonEncode` and the header. Then `http` sends it as a form. What does the server say?', BOX, 'POST /parcels to=Tito+Boy&address=5+Acacia+St.', '400 {"error":"to and address, please"}', ['201 {"to":"Tito Boy","address":"5 Acacia St."}', '500 SyntaxError: Unexpected token', '415 Unsupported Media Type'], 'This server only unpacks JSON. The words were all there, only in the wrong envelope. If you send a map as `body` without encoding it, you always get this one.'),
      order('The app does not get any data. In which order do you look?', ['Is the server running on the computer?', 'Does it answer in the browser of the phone?', 'Which status and which text come back in the app?', 'Can `fromJson` read this text?', 'Does the page show it?'], 'From the server to the screen, one step after the other. Whoever begins at the screen guesses.'),
    ],
    [
      'Ask, look at the **status**, unpack. `http.get` does not throw when a 404 comes.',
      '`fromJson` is the door: outside there are maps, inside there are types.',
      'Old apps live for years. The server may add fields, but never rename or remove them.',
      'In the emulator, your computer is `10.0.2.2`. And the finished app needs the INTERNET line in the manifest.',
      'No network, no answer, a no, nonsense: four different errors, four different sentences. And always a `timeout`.',
      'Never start a request in `build`. Remember the `Future` in the state.',
      'Whatever is in the app can be read by everybody. No secrets.',
    ],
    [
      where,
      whose,
      prints('dart', `import 'dart:convert';

void main() {
  final data = jsonDecode('[{"id": 1}, {"id": 2}]') as List;
  final ids = [for (final j in data) j['id'] as int];
  print(ids);
  print(jsonEncode({'ids': ids, 'ok': true}));
}`, '[1, 2]\n{"ids":[1,2],"ok":true}', ['[1, 2]\n{ids: [1, 2], ok: true}', '[{"id": 1}, {"id": 2}]\n{"ids":[1,2],"ok":true}', '["1", "2"]\n{"ids":["1","2"],"ok":true}'], '`print` of a map shows Dart, `jsonEncode` shows JSON: with quotes, and without spaces.'),
      pick('In debug mode the app loads everything. The finished APK shows “No network”, on the same phone. What is missing?', ['The INTERNET permission in the main manifest', 'A faster Wi-Fi', 'The package http in the pubspec', '`setState` after loading'], 'Flutter writes it into the manifest for debugging only. For the finished app, you have to write it yourself.'),
      sort('Does trying again help?', { Yes: ['TimeoutException', 'SocketException', '503'], No: ['404', '400', 'FormatException in fromJson'] }, 'A button “Try again” that can never help is an insult.'),
      pick('The server renames `to` to `receiver`. What happens to the app that people have installed last year?', ['It cannot read the parcels any more, until somebody updates it', 'It updates itself during the night', 'Nothing, JSON finds similar names', 'It shows the old parcels'], 'So the server sends both for a while: `to` for the old ones, `receiver` for the new ones. Cheap, and nobody notices.'),
    ],
  ),
  /* ------------------------------------------------------------- 2 */
  lesson(
    'Loading, empty, broken, there',
    'draw all faces of a page, load long lists piece by piece, and never show the wrong answer',
    [
      note(
        'Four faces',
        'A page that loads something has at least four faces. Most apps have only been drawn with one of them, the beautiful one:',
        phones(
          ['Loading', bar('Padala'), wait('One moment')],
          ['Empty', bar('Padala'), tx('No parcels today', 'big mid'), tx('Enjoy the silence.', 'gray mid')],
          ['Broken', bar('Padala'), tx('No network', 'big mid'), btn('Try again', 'line')],
        ),
        'And the fifth one, which is the most honest: **there, but old**. The list from this morning is still in the memory, and the new one could not be loaded. Then do not throw the old one away! Show it, with a small line above it: “from 8:15”.',
      ),
      note(
        'A type for it',
        'Three variables, `loading`, `error` and `data`, can have eight combinations, and only a few of them make sense. What is `loading: true` with an error **and** data? Better is a type that only knows what really exists:',
        raw('dart', `sealed class Load<T> {
  const Load();
}

class Loading<T> extends Load<T> {
  const Loading();
}

class There<T> extends Load<T> {
  const There(this.data, {this.old = false});
  final T data;
  final bool old;
}

class Broken<T> extends Load<T> {
  const Broken(this.error);
  final Object error;
}`, { file: 'load.dart' }),
        'You know `sealed` from the class about shapes. The point of it: a `switch` over it has to answer **every** case, and the compiler counts along.',
      ),
      fillraw('The page. Nothing may be missing.', 'dart', `Widget build(BuildContext context) => switch (store.state) {
  [[Loading|There]]() => const Center(child: CircularProgressIndicator()),
  Broken(:final error) => Trouble(error, onAgain: load),
  There(:final data) when data.[[isEmpty|isNotEmpty|length]] => const Nobody(),
  There(:final data) => ParcelList(data),
};`, 'The one with `when` has to stand **above** the general one. A switch reads from top to bottom. And did you see? No `if`, no `null`, no exclamation mark.', { style: true }),
      note(
        'Gray boxes instead of a wheel',
        'A wheel says: something is happening. **Gray boxes** in the shape of the list say: here come three lines, in a moment. The same second feels shorter, and nothing jumps when the real lines arrive.',
        phones(
          ['A wheel', bar('Padala'), wait('')],
          ['Gray boxes', bar('Padala'), item('▒▒▒▒▒▒', '▒▒▒▒▒▒▒▒▒▒'), item('▒▒▒▒', '▒▒▒▒▒▒▒▒'), item('▒▒▒▒▒', '▒▒▒▒▒▒▒▒▒')],
        ),
        'And if it is finished in 200 milliseconds? Then show nothing at all first. Something that flashes for a blink looks like a mistake. A simple rule: only after 300 milliseconds, the boxes appear.',
      ),
      note(
        'Pull, and it is fresh',
        'You know `RefreshIndicator` from the class about lists. Now it gets a real job. Two things matter:',
        raw('dart', `RefreshIndicator(
  onRefresh: () => load(quiet: true),
  child: ListView.builder(
    physics: const AlwaysScrollableScrollPhysics(),
    itemCount: data.length,
    itemBuilder: (context, i) => ParcelTile(data[i]),
  ),
)`),
        list('`onRefresh` gives back the **Future**, so the small wheel turns exactly as long as it takes', '`quiet`: the old list stays where it is. Do not jump back to the big wheel', '`AlwaysScrollableScrollPhysics`: otherwise a list with two lines cannot be pulled'),
      ),
      note(
        'Four thousand parcels',
        'In December, the list has 4,000 lines. The server does not send all of them, and that is a good thing. It sends 25, and a word for the next question:',
        raw('json', '{\n  "items": [ … 25 parcels … ],\n  "next": "p_0025"\n}'),
        'The app loads the next piece **shortly before** the end is reached. For that, look at which line is being built right now:',
        raw('dart', `ListView.builder(
  itemCount: items.length + (next == null ? 0 : 1),
  itemBuilder: (context, i) {
    if (i >= items.length - 5) loadMore();
    if (i == items.length) return const LoadingTile();
    return ParcelTile(items[i]);
  },
)`),
        careful('`itemBuilder` runs again and again. So `loadMore` has to notice that it is already loading, and that there is nothing left. Otherwise the same 25 parcels come six times.'),
      ),
      fillraw('`loadMore`, with both guards.', 'dart', `class Pager {
  Pager(this.fetch);
  final Future<(List<int>, String?)> Function(String? from) fetch;

  final items = <int>[];
  String? next = '';
  bool busy = false;

  Future<void> loadMore() async {
    if ([[busy ‖‖ next == null|busy|next == null]]) return;
    busy = true;
    try {
      final (more, after) = await fetch(next);
      items.addAll(more);
      next = [[after|next]];
    } finally {
      busy = [[false|true]];
    }
  }
}

Future<void> main() async {
  var asked = 0;
  final pager = Pager((from) async {
    asked++;
    return from == '' ? ([1, 2, 3], 'b') : ([4, 5], null);
  });
  await Future.wait([pager.loadMore(), pager.loadMore()]);
  await pager.loadMore();
  await pager.loadMore();
  print('\${pager.items}, asked $asked times');
}`, '`finally` also runs when an error comes. Without it, `busy` stays true after the first underpass, and the list never goes on.', { out: '[1, 2, 3, 4, 5], asked 2 times' }),
      note(
        'The answer that comes too late',
        'This one is hard to find, and you have already seen it in many apps. Type `man` **quickly** and then wait two seconds:',
        handy(SEARCH, { server: { code: STREETS }, act: ['type Street=m', 'type Street=ma', 'type Street=man', 'wait 2000'] }),
        'For three letters, three questions go out. For the short word, the server needs longer, because it finds more. So the answer to `m` arrives **last**, and paints over the right one. Now switch on “Only the newest question counts”, and try again.',
        'The network does not promise that answers come in the order of the questions. It never has.',
      ),
      note(
        'Only the newest counts',
        'The repair is three lines: every question gets a number, and whoever comes back with an old one is thrown away.',
        raw('dart', `int _asked = 0;
Timer? _pause;

void onChanged(String text) {
  _pause?.cancel();
  _pause = Timer(const Duration(milliseconds: 300), () => _search(text));
}

Future<void> _search(String text) async {
  final mine = ++_asked;
  final found = await searchStreets(text);
  if (mine != _asked || !mounted) return;
  setState(() => streets = found);
}`),
        'The timer in front of it is called **debounce**: only when nobody has typed for 300 milliseconds, a question goes out. That saves the server work, and the numbers are still needed. A break only makes the mistake rarer.',
      ),
      prints('dart', `Future<String> ask(String word) async {
  final ms = word.length == 1 ? 60 : 10;
  await Future<void>.delayed(Duration(milliseconds: ms));
  return 'streets with $word';
}

Future<void> main() async {
  var shown = '';
  Future<void> type(String word) async {
    shown = await ask(word);
  }

  await Future.wait([type('m'), type('ma')]);
  print(shown);
}`, 'streets with m', ['streets with ma', 'streets with m streets with ma', 'Nothing, because both are finished at the same time'], 'The question about `ma` was asked last and answered first. In the end, the slowest one stands there, and it is the wrong one.'),
      sort('You are in the middle of loading. What may the user still do?', { 'Always': ['go back', 'scroll in the old list', 'type another word'], 'Better not': ['send the same order a second time', 'delete what is just being saved'] }, 'Loading is no reason to lock everything. Only what would be done twice has to wait.'),
      order('What does the page show from the moment it is opened, with a list from yesterday on the phone?', ['The list from yesterday, at once', 'A thin line at the top: it is loading', 'The new list in the same place', 'Or, without network: the old one, with the time'], 'This is called **stale while revalidate**: first the old, then the fresh. The app feels fast, even when the network is not.'),
    ],
    [
      'Loading, empty, broken, there. And “there, but old”. Draw all of them first.',
      'A `sealed` class with a `switch`: then the compiler notices if a face is missing.',
      'Gray boxes instead of a wheel, and only when it really takes a while.',
      'Long lists come in pieces. `loadMore` needs two guards: already loading, and nothing left.',
      'Answers do not come in the order of the questions. Only the **newest** one may be shown.',
      '**Debounce**: ask only when nobody has typed for a moment.',
    ],
    [
      pagesOf,
      state4,
      pick('Which of these can `loading`, `error` and `data` as three variables say, but the sealed class cannot?', ['“I am loading, and there is an error, and there is data”', '“I am loading”', '“There is data, but it is old”', '“Something went wrong”'], 'And that is exactly what we want: what makes no sense cannot even be written down.'),
      pick('Why is the debounce alone not enough against the wrong answer?', ['Also with breaks, an old answer can be slower than a new one', 'Because 300 milliseconds are too short for typing', 'Because the timer does not run in the background', 'It is enough'], 'Between two questions there is a break, but the first one can still take two seconds.'),
      value('4,000 parcels, one of them is 300 bytes as JSON. How many KB would the whole list be? (1 KB = 1000 bytes)', 1200, '1.2 MB, for a list of which somebody looks at ten lines. On mobile data, that also costs money.'),
      pick('A list with two parcels cannot be pulled down for refreshing. Why?', ['It is not longer than the screen, so it does not scroll', 'RefreshIndicator needs at least ten lines', 'The Future was forgotten', 'Only iPhones can do that'], '`physics: const AlwaysScrollableScrollPhysics()` helps.'),
    ],
  ),
  /* ------------------------------------------------------------- 3 */
  lesson(
    'Everybody has one job',
    'split the app so that the page knows nothing about the network, and changes feel instant',
    [
      note(
        'Who knows what?',
        'After the first two classes, `http.get` stands in the page. That works, until the second page needs the same parcels, until somebody wants to test it, and until the address changes. So everybody gets **one** job:',
        table(['Who', 'Knows'], ['`ParcelPage`', 'how it looks'], ['`ParcelStore`', 'what is going on right now, and rings the bell'], ['`ParcelRepository`', 'where parcels come from: network, memory, disk'], ['`ParcelApi`', 'addresses, headers, status, JSON']),
        'Everybody only talks to the one below. The page has never heard of a status 409, and the API has never seen a button. If something changes, exactly one file changes.',
      ),
      note(
        'The one who speaks HTTP',
        raw('dart', APIDART, { file: 'parcel_api.dart' }),
        'Everything that is annoying about HTTP stands in `_send`, **once**: the address, the header, the time limit, the status. The routes above it are one line each.',
        'And look at the constructor: the client is **handed in**. In the app that is `http.Client()`. In a test, it is somebody who only pretends.',
      ),
      fillraw('One more route: `DELETE /parcels/7`. It gives back nothing.', 'dart', `Future<void> cancel(int id) [[async|sync]] {
  [[await|return]] _send('[[DELETE|POST|GET]]', '/parcels/$id');
}`, 'Without `await`, the function would be finished before the server has answered, and nobody would notice an error.', { style: true }),
      note(
        'The one who remembers',
        'The repository answers the question “where do the parcels come from?”. The page does not want to know that. For the beginning, it is a memory with an expiry date:',
        raw('dart', `class ParcelRepository {
  ParcelRepository(this._api);
  final ParcelApi _api;

  List<Parcel>? _all;
  DateTime? _at;

  Future<List<Parcel>> all({bool fresh = false}) async {
    final young = _at != null &&
        DateTime.now().difference(_at!) < const Duration(minutes: 1);
    if (!fresh && young) return _all!;
    _all = await _api.all();
    _at = DateTime.now();
    return _all!;
  }

  Future<Parcel> move(int id, Status to) async {
    final parcel = await _api.move(id, to);
    _all = [for (final p in _all ?? []) p.id == id ? parcel : p];
    return parcel;
  }
}`, { file: 'parcel_repository.dart' }),
        'In class 8, a database on the phone comes in here. And nobody above notices anything. That is what it is for.',
      ),
      sort('Where does it belong?', { Page: ['a green check for “delivered”'], Store: ['which parcel is being saved right now'], Repository: ['the list may be one minute old'], Api: ['a 409 becomes an ApiException', '`Content-Type: application/json`'] }, 'If you are not sure, ask: who would have to change if we used Firebase tomorrow? Only the Api, and perhaps the repository.'),
      note(
        'At once, or after the answer?',
        'Kuya Jun taps “Deliver”. The honest way: wait for the server, then show it. On a bad network, that takes four seconds, for every parcel. So many apps show it **at once**, and take it back if the server says no. Every second change is refused here. Try both ways:',
        handy(TICK, { server: { code: SHY }, act: ['click Deliver', 'wait 500', 'click Deliver', 'wait 500'] }),
        'This is called an **optimistic update**. It is right when it nearly always works, and when taking it back does not hurt: a heart, a check mark, a moved card.',
        careful('Never with money, and never with things that cannot be taken back. “Paid ✓” and three seconds later “sorry, not paid”: at that moment, the driver is already gone.'),
      ),
      note(
        'With a way back',
        raw('dart', `Future<void> move(Parcel p, Status to) async {
  final before = parcels;
  parcels = [for (final x in parcels) x.id == p.id ? p.copyWith(status: to) : x];
  saving.add(p.id);
  notifyListeners();
  try {
    final real = await _repository.move(p.id, to);
    parcels = [for (final x in parcels) x.id == p.id ? real : x];
  } catch (e) {
    parcels = before;
    problem = explain(e);
  } finally {
    saving.remove(p.id);
    notifyListeners();
  }
}`),
        'Remember the old state, show the new one, ask, and then: put in what the server says, or go back. `saving` is for the page: this one line gets a little paler, and its button is locked.',
        'There is one small mistake in it. If two parcels are on their way at the same time, and the first one fails, `parcels = before` also takes back the second one. Better: only put back **this one** parcel.',
      ),
      fillraw('Take back only the one parcel.', 'dart', `class Parcel {
  const Parcel(this.id, this.status);
  final int id;
  final String status;

  @override
  String toString() => '$id $status';
}

var parcels = const [Parcel(1, 'waiting'), Parcel(2, 'waiting')];

void put(Parcel p) {
  parcels = [for (final x in parcels) x.id == [[p.id|x.id|1]] ? p : x];
}

Future<void> move(Parcel p, String to, {bool fails = false}) async {
  put(Parcel(p.id, to));
  await Future<void>.delayed(const Duration(milliseconds: 5));
  if (fails) put([[p|Parcel(p.id, to)]]);
}

Future<void> main() async {
  await Future.wait([
    move(parcels[0], 'delivered', fails: true),
    move(parcels[1], 'delivered'),
  ]);
  print(parcels);
}`, '`p` is still the old parcel. It never changes, because nobody writes into it. That is why classes with `final` are so pleasant.', { out: '[1 waiting, 2 delivered]' }),
      note(
        'The finger that is faster',
        'Ate Cora taps “Create” twice, because nothing seems to happen. Two parcels. You know the first medicine from the class about forms: lock the button. But there is a second case, and no button helps against it:',
        flow(['io', 'The app sends the parcel'], ['do', 'The server writes it down: number 4'], ['io', 'The answer gets lost in the underpass'], ['do', 'The app believes: it did not work'], ['io', 'It sends it once more: number 5']),
        'So the app gives each parcel a **number of its own**, drawn by chance, before it sends it for the first time. It is called an **idempotency key**. If the server sees the same one twice, it does nothing, and only repeats its answer:',
        raw('dart', `final key = const Uuid().v4();

await http.post(
  base.resolve('/parcels'),
  headers: {
    'Content-Type': 'application/json',
    'Idempotency-Key': key,
  },
  body: jsonEncode(draft),
);`),
        'The key belongs to the **draft**, not to the attempt. Whoever makes a new one with every try has gained nothing.',
      ),
      pick('The app sends an order, gets a timeout, and sends it again. Without a key, what can happen?', ['The order exists twice', 'The server notices by itself that it is the same one', 'The second one always fails', 'Nothing, a timeout means that nothing has arrived'], 'A timeout only says: I have heard nothing. Perhaps the question got lost, perhaps only the answer. From outside, both look the same.'),
      note(
        'Hang it up',
        'Everything is created once, at the top, and handed down. With `provider`, as you know it:',
        raw('dart', `void main() {
  final api = ParcelApi(http.Client(), Uri.parse(baseUrl));
  final repository = ParcelRepository(api);

  runApp(
    ChangeNotifierProvider(
      create: (context) => ParcelStore(repository)..load(),
      child: const PadalaApp(),
    ),
  );
}`, { file: 'main.dart' }),
        'This is called **dependency injection**, and it is a very big word for “I hand you what you need, instead of you making it yourself”. In a test, you hand in a repository that knows three parcels and no network. That is class 14.',
      ),
      order('Kuya Jun taps “Deliver”. Who works, in which order?', ['ParcelPage: calls `store.move(…)`', 'ParcelStore: shows it at once', 'ParcelRepository: passes it on', 'ParcelApi: sends PATCH, and reads the answer', 'ParcelStore: puts in what the server says', 'ParcelPage: is built anew'], 'Down with the wish, up with the answer. The page is only the first one and the last one.'),
    ],
    [
      'Page, store, repository, API: everybody has one job, and only talks to the one below.',
      'Everything annoying about HTTP stands in **one** function.',
      'The repository decides where the data comes from. Nobody above wants to know.',
      '**Optimistic update**: show it at once, remember the old one, take it back if the server says no. Not with money.',
      'A timeout does not mean that nothing has arrived. An **idempotency key** protects from doing it twice.',
      'Hand in what somebody needs. Then a test can hand in something else.',
    ],
    [
      pick('Which of these may be shown at once, before the server has answered?', ['A heart below a photo', 'A payment', 'A booked seat on a boat', 'A deleted account'], 'If the heart disappears again, nobody is hurt. With a seat, somebody packs his suitcase.'),
      pick('In which file do you change something if the server moves from `/parcels` to `/v2/parcels`?', ['Only in ParcelApi', 'In every page that shows parcels', 'In ParcelStore', 'In main.dart'], 'That is the whole reason for the layers.'),
      match('Who is it?', { ParcelApi: 'knows status and JSON', ParcelRepository: 'knows whether it is still fresh', ParcelStore: 'rings the bell', ParcelPage: 'knows colors' }, 'Four small files are easier to read than one with 600 lines.'),
      prints('dart', `Future<void> main() async {
  final seen = <String, int>{};
  var last = 3;
  int create(String key) => seen.putIfAbsent(key, () => ++last);

  print(create('a1'));
  print(create('a1'));
  print(create('b2'));
}`, '4\n4\n5', ['4\n5\n6', '4\n4\n4', '3\n3\n4'], 'That is the server with an idempotency key: the second time it only looks up what it has answered the first time.'),
      pick('Two changes are on their way. The first one fails, and the store puts back the whole old list. What is wrong?', ['The second change disappears from the screen, although it worked', 'Nothing, that is right', 'The app crashes', 'The first change stays'], 'Until the next loading, the screen lies. Only put back what has failed.'),
    ],
  ),
];
