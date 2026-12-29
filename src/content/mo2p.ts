/** Advanced Mobile Programming, the project: the app of Kuya Jun, file by file, with the server behind it. */
import { handy } from './padala.ts';
import { fillraw, fillsql, graph, list, careful, note, pick, project, raw, serve, sort, steps, table } from './types.ts';

/** This has run for real: with Express, with SQLite, and with a tunnel in between. */
const SERVER = `import { randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import express from 'express';
import jwt from 'jsonwebtoken';

const SECRET = process.env.SECRET ?? 'only-for-your-own-desk';
const people = new Map([
  ['jun', await argon2.hash('manggang-hilaw')],
  ['cora', await argon2.hash('sampaguita')],
]);
const parcels = [
  { id: 'p1', to: 'Mika', address: '12 Sampaguita St.', status: 'waiting' },
  { id: 'p2', to: 'Kuya Bong', address: '3 Narra St.', status: 'waiting' },
  { id: 'p3', to: 'Lola Remy', address: '88 Mabini St.', status: 'waiting', note: 'The bell is broken. Please knock.' },
];
const living = new Map();
const answered = new Map();

const app = express();
app.use(express.json());

function tickets(name) {
  const refresh = randomUUID();
  living.set(refresh, name);
  const access = jwt.sign({ name }, SECRET, { expiresIn: '15m' });
  return { access, refresh };
}

app.post('/login', async (req, res) => {
  const { name, password } = req.body ?? {};
  const hash = people.get(name);
  if (!hash || !(await argon2.verify(hash, String(password)))) {
    return res.status(401).json({ error: 'The name or the password is wrong.' });
  }
  res.json(tickets(name));
});

app.post('/refresh', (req, res) => {
  const old = req.body?.refresh;
  const name = living.get(old);
  if (!name) return res.status(401).json({ error: 'Please sign in again.' });
  living.delete(old);
  res.json(tickets(name));
});

app.use((req, res, next) => {
  try {
    const ticket = req.get('Authorization')?.replace('Bearer ', '');
    req.who = jwt.verify(ticket, SECRET).name;
  } catch {
    return res.status(401).json({ error: 'Your ticket has run out.' });
  }
  next();
});

app.get('/tour', (req, res) => res.json(parcels));

app.put('/letters/:id', (req, res) => {
  const { id } = req.params;
  if (!answered.has(id)) answered.set(id, change(req.who, req.body));
  const [status, answer] = answered.get(id);
  res.status(status).json(answer);
});

function change(who, { parcel: id, status } = {}) {
  const parcel = parcels.find((p) => p.id === id);
  if (!parcel) return [404, { error: 'There is no such parcel.' }];
  const may = who === 'cora' ? 'canceled' : 'delivered';
  if (status !== may) return [403, { error: 'You cannot decide that.' }];
  if (parcel.status !== 'waiting') {
    return [409, { error: \`\${parcel.to}: is already \${parcel.status}.\` }];
  }
  parcel.status = status;
  return [200, parcel];
}

app.listen(3000);`;

/** The same app in small, for trying it out before one builds it. */
const RIDER = `import { useEffect, useState } from 'react';

const JSON_IN = { 'Content-Type': 'application/json' };
const post = (path, body) => fetch(path, { method: 'POST', headers: JSON_IN, body: JSON.stringify(body) });
const fresh = () => 'L' + Math.random().toString(36).slice(2);

async function ask(ticket, method, path, body) {
  const go = () => fetch(path, { method, headers: { ...JSON_IN, Authorization: 'Bearer ' + ticket.access }, body: body && JSON.stringify(body) });
  const res = await go();
  if (res.status !== 401) return res;
  const again = await post('/refresh', { refresh: ticket.refresh });
  if (!again.ok) return res;
  Object.assign(ticket, await again.json());
  return go();
}

export default function App({ phone = 0 }) {
  const [ticket, setTicket] = useState(null);
  if (!ticket) return <Door shop={phone === 1} onIn={setTicket} />;
  return phone === 1 ? <Shop ticket={ticket} /> : <Tour ticket={ticket} onOut={() => setTicket(null)} />;
}

function Door({ shop, onIn }) {
  const [name, setName] = useState(shop ? 'cora' : 'jun');
  const [word, setWord] = useState(shop ? 'sampaguita' : 'manggang-hilaw');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault();
    setBusy(true);
    const res = await post('/login', { name: name.trim(), password: word });
    const answer = await res.json();
    if (res.ok) return onIn(answer);
    setProblem(answer.error);
    setBusy(false);
  };
  return (
    <>
      <div className="top">{shop ? 'Padala, the shop' : 'Padala Rider'}</div>
      <form className="pad" onSubmit={go}>
        <input aria-label="Name" autoCapitalize="none" value={name} onChange={(e) => setName(e.target.value)} />
        <input aria-label="Password" type="password" value={word} onChange={(e) => setWord(e.target.value)} />
        {problem && <p role="alert">{problem}</p>}
        <button disabled={busy}>{busy ? 'One moment …' : 'Sign in'}</button>
      </form>
    </>
  );
}

function Tour({ ticket, onOut }) {
  const [, draw] = useState(0);
  const [my] = useState(() => ({ tour: [], box: [], refused: [], hint: '', net: true, busy: false }));
  const show = (now) => (Object.assign(my, now), draw((n) => n + 1));
  const sync = async () => {
    if (my.busy || !my.net) return;
    my.busy = true;
    do {
      while (my.box.length) {
        const [l] = my.box;
        const res = await ask(ticket, 'PUT', '/letters/' + l.id, { parcel: l.parcel, status: l.status });
        if (res.ok) my.tour = my.tour.map((p) => (p.id === l.parcel ? { ...p, status: l.status } : p));
        else my.refused = [...my.refused, (await res.json()).error];
        my.box = my.box.slice(1);
      }
      my.tour = await (await ask(ticket, 'GET', '/tour')).json();
    } while (my.box.length);
    show({ busy: false });
  };
  useEffect(() => void sync(), []);
  const leave = () => (my.box.length ? show({ hint: my.box.length + ' not sent yet. Find network first.' }) : onOut());
  return (
    <>
      <div className="top">My tour <button onClick={leave}>Sign out</button></div>
      <div className="tools"><label><input type="checkbox" checked={!my.net} onChange={() => (show({ net: !my.net, hint: '' }), void sync())} />In the tunnel</label></div>
      {!my.net && <div className="tools">☁ No network. {my.box.length} not sent yet</div>}
      {my.refused.length > 0 && <div className="tools" style={{ background: '#fbdde0' }}>{my.refused.map((t) => <div key={t}>{t}</div>)}<button onClick={() => show({ refused: [] })}>I have read it</button></div>}
      <ul className="list">{my.tour.map((p) => (
        <li key={p.id}><span><b>{p.to}</b><small>{p.address}</small>{p.note && <small>{p.note}</small>}</span>
          {my.box.some((l) => l.parcel === p.id) ? <span className="tag">⏳</span> : p.status === 'delivered' ? <span className="tag ok">✓ Delivered</span> : p.status === 'canceled' ? <span className="tag no">Canceled</span> : <button onClick={() => (show({ box: [...my.box, { id: fresh(), parcel: p.id, status: 'delivered' }] }), void sync())}>Deliver</button>}
        </li>))}
      </ul>
      {my.hint && <div className="snack">{my.hint}</div>}
    </>
  );
}

function Shop({ ticket }) {
  const [all, setAll] = useState([]);
  const load = async () => setAll(await (await ask(ticket, 'GET', '/tour')).json());
  useEffect(() => void load(), []);
  const cancel = async (p) => {
    await ask(ticket, 'PUT', '/letters/' + fresh(), { parcel: p.id, status: 'canceled' });
    void load();
  };
  return (
    <>
      <div className="top">The shop <button onClick={load}>Load again</button></div>
      <ul className="list">{all.map((p) => (
        <li key={p.id}><span><b>{p.to}</b><small>{p.status}</small></span>{p.status === 'waiting' && <button onClick={() => cancel(p)}>Cancel</button>}</li>))}
      </ul>
    </>
  );
}`;

export const MO2P = [
  project(
    'The app of Kuya Jun',
    'A real app for somebody who works with it all day: with a server, tickets, a database, and a tunnel in between.',
    note(
      'Seven o’clock, in front of the shop',
      'Kuya Jun ties forty parcels onto his motorcycle and gets a phone with **your** app. He will be in basements, elevators and underpasses. He wears gloves, it is raining, and he does not want to read anything. If one delivery gets lost, Lola Remy calls. She calls for a long time.',
      'Try the finished thing first, on two phones. The passwords are already typed in, so sign in on both. Send Kuya Jun into the tunnel and deliver to Mika and to Kuya Bong. Meanwhile, Ate Cora cancels the parcel of Kuya Bong. Then let Jun out again:',
      handy(RIDER, { phones: 2, names: ['Kuya Jun', 'Ate Cora'], server: { code: SERVER }, act: ['1: click Sign in', '2: click Sign in', 'check In the tunnel', '1: click Deliver', '1: click Deliver', '1: click Sign out', '2: click Cancel#2', 'check In the tunnel', 'wait 900', '1: click I have read it', '2: click Load again', '1: click Sign out'] }),
      'One check, and one bad news that stays there until he has read it. Nothing got lost, and nobody had to think about the network. That is what you are building now.',
    ),
    note(
      'Fourteen files',
      'Eleven for the app, three for the tests:',
      raw('txt', `lib/
  parcel.dart         a parcel, a letter
  trouble.dart        two kinds of errors
  api.dart            talks to the server
  session_store.dart  who is signed in
  local.dart          the database
  sync.dart           letters out, tour in
  tour_store.dart     rules, bell
  login_page.dart     the door
  parcel_card.dart    one line
  tour_page.dart      the list
  main.dart           plugs it together
test/
  memory_local.dart   pretends
  sync_test.dart
  tour_page_test.dart`),
      'Everybody only knows those that stand below:',
      graph(
        [['lp', 'login_page', 0, 0], ['tp', 'tour_page', 1, 0], ['ss', 'session_store', 0, 1.5], ['ts', 'tour_store', 1, 1.5], ['sy', 'sync', 0.5, 3, 'gold'], ['api', 'api', 0, 4.5, 'blue'], ['db', 'local', 1, 4.5, 'blue']],
        [['lp', 'ss'], ['tp', 'ts'], ['ss', 'api'], ['ts', 'sy'], ['ts', 'db'], ['sy', 'api'], ['sy', 'db']],
      ),
      raw('sh', `flutter create --org ph.padala rider
cd rider
flutter pub add material_ui provider http sqflite uuid flutter_secure_storage connectivity_plus`),
    ),
    note(
      'The other end',
      'First the server, so that there is somebody who answers. It fits into one file. Go through the requests, and look at the last three closely:',
      serve(SERVER, { asks: ['POST /login {"name":"jun","password":"manggang-hilaw"} > access, refresh', 'GET /tour\nAuthorization: Bearer {{access}}', 'PUT /letters/a1 {"parcel":"p1","status":"delivered"}\nAuthorization: Bearer {{access}}', 'PUT /letters/a1 {"parcel":"p1","status":"delivered"}\nAuthorization: Bearer {{access}}', 'PUT /letters/a2 {"parcel":"p1","status":"delivered"}\nAuthorization: Bearer {{access}}'] }),
      list('Every letter has a number. The server remembers its **answer** to it. If the same letter comes again, it gets the same answer, and nothing happens twice', 'A new letter about the same parcel gets a 409, with a sentence that a human being understands', 'The rider may deliver, the shop may cancel. The app cannot decide that, only the server can'),
      careful('The passwords stand in this file because it only runs on your desk. In a real one, people stand in a database, and only their hashes. And parcels that live in a variable are gone after a restart.'),
    ),
    pick('The app sends letter a1. The server writes it down, and its answer gets lost in the elevator. So the app sends a1 once more. What does it get?', ['200, the same answer as the first time', '409, because it is already delivered', '404, because the letter is used up', '201, and the parcel is delivered twice'], 'With a 409, Kuya Jun would read “Mika: is already delivered”, and he would think that somebody else was there. Only the number of the letter shows that it was himself.'),
    fillraw('A parcel, and a letter about it. In half a year, the server may know a status that this app has never heard of.', 'dart', `enum Status { waiting, delivered, canceled, unknown }

class Parcel {
  const Parcel({
    required this.id,
    required this.to,
    required this.address,
    required this.status,
    this.note,
    this.pending = [[false|true]],
  });

  /// From the server, and from the database on the phone.
  factory Parcel.fromJson(Map<String, dynamic> j) => Parcel(
    id: j['id'] as String,
    to: j['to'] as String,
    address: j['address'] as String,
    status: Status.values.asNameMap()[j['status']] ?? Status.[[unknown|waiting]],
    note: j['note'] as String?,
    pending: j['pending'] == 1,
  );

  final String id;
  final String to;
  final String address;
  final Status status;
  final String? note;

  /// The server does not know about it yet.
  final bool pending;
}

/// Something that the server has to be told. The id makes sure
/// that it only counts once, even if it arrives twice.
class Letter {
  const Letter(this.id, this.parcel, this.status);
  final String id;
  final String parcel;
  final Status status;
}`, 'With `waiting`, a parcel that was sent back would suddenly have a button “Deliver”. `unknown` is honest. And `pending` only comes from the database on the phone. The server never sends it, so there it is false.', { file: 'lib/parcel.dart', style: true }),
    note(
      'Later, or never',
      'You know from the class about the tunnel that a letter can have three ends. In code, these are two classes of errors, and the whole app is built on them:',
      table(['What comes back', 'What it means'], ['nobody, 5xx, nonsense', '`Later`: the letter stays'], ['4xx', '`Refused`: the letter goes out, and he is told'], ['2xx', 'no error: it is done']),
      raw('dart', `/// No network, or the server is not well. Later it may work.
class Later implements Exception {
  const Later(this.message);
  final String message;
}

/// The server has understood, and says no. It will say no again.
class Refused implements Exception {
  const Refused(this.status, this.message);
  final int status;
  final String message;
}`, { file: 'lib/trouble.dart' }),
      'Nobody above `api.dart` has to know what a `SocketException` is. They only ask: does it help to try again?',
    ),
    fillraw('Everything that knows the server. Read `_ask` first, at the bottom, then upwards.', 'dart', `import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'parcel.dart';
import 'trouble.dart';

class Session {
  const Session(this.access, this.refresh);
  final String access;
  final String refresh;
}

class Api {
  Api(this.client, this.base);
  final http.Client client;
  final Uri base;

  Session? session;
  void Function(Session? now)? onSession;
  Future<void>? _renewing;

  Future<void> login(String name, String password) async =>
      _keep(await _ask('POST', '/login', {'name': name, 'password': password}));

  void forget() => _keep(null);

  Future<List<Parcel>> tour() async => [
    for (final j in await _withTicket('GET', '/tour') as List)
      Parcel.fromJson(j as Map<String, dynamic>),
  ];

  Future<void> send(Letter l) => _withTicket('PUT', '/letters/\${l.id}', {
    'parcel': l.parcel,
    'status': l.status.name,
  });

  void _keep(dynamic j) {
    session = j == null
        ? null
        : Session(j['access'] as String, j['refresh'] as String);
    onSession?.call(session);
  }

  Future<dynamic> _withTicket(
    String method,
    String path, [
    Object? body,
  ]) async {
    final used = session;
    try {
      return await _ask(method, path, body);
    } on Refused catch (e) {
      if (e.status != 401 || used == null) rethrow;
    }
    // Perhaps somebody else has already brought a new one.
    if (session [[==|!=]] used) {
      await (_renewing [[??=|=]] _renew().whenComplete(() => _renewing = null));
    }
    return _ask(method, path, body);
  }

  Future<void> _renew() async {
    try {
      _keep(await _ask('POST', '/refresh', {'refresh': session!.refresh}));
    } on Refused {
      forget();
      rethrow;
    }
  }

  Future<dynamic> _ask(String method, String path, [Object? body]) async {
    final req = http.Request(method, base.resolve(path));
    req.headers['Content-Type'] = 'application/json';
    if (session case Session(:final access)) {
      req.headers['Authorization'] = 'Bearer $access';
    }
    if (body != null) req.body = jsonEncode(body);
    try {
      final res = await client
          .send(req)
          .then(http.Response.fromStream)
          .[[timeout|then]](const Duration(seconds: 8));
      if (res.statusCode >= [[500|400]]) throw const Later('The server is not well.');
      final answer = jsonDecode(res.body);
      if (res.statusCode < 400) return answer;
      throw Refused(res.statusCode, '\${answer['error']}');
    } on TimeoutException {
      throw const Later('Nobody answers.');
    } on http.ClientException {
      throw const Later('No network.');
    } on FormatException {
      throw const Later('That was not our server.');
    }
  }
}`, 'Three things can fail at the same moment because the ticket has run out. The first one fetches a new one, and the others wait for the same `Future`. Whoever comes even later sees that there is already another session, and simply asks again. And `FormatException` is the Wi-Fi in the hotel, which answers with a page full of advertising.', { file: 'lib/api.dart', style: true }),
    fillraw('Who is signed in? The safe remembers it, also over the next start.', 'dart', `import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'api.dart';

enum Who { unknown, out, inside }

class SessionStore extends ChangeNotifier {
  SessionStore(this.api, [this.safe = const [[FlutterSecureStorage|SharedPreferences]]()]) {
    api.onSession = _changed;
  }
  final Api api;
  final FlutterSecureStorage safe;
  Who who = Who.unknown;

  /// Once, when the app starts: is there still a ticket in the safe?
  Future<void> start() async {
    final access = await safe.read(key: 'access');
    final refresh = await safe.read(key: 'refresh');
    if (access != null && refresh != null) {
      api.session = Session(access, refresh);
    }
    _say();
  }

  Future<void> _changed(Session? now) async {
    _say();
    if (now == null) return safe.[[deleteAll|readAll]]();
    await safe.write(key: 'access', value: now.access);
    await safe.write(key: 'refresh', value: now.refresh);
  }

  void _say() {
    who = api.session == null ? Who.[[out|unknown]] : Who.inside;
    notifyListeners();
  }
}`, 'The API reports every change by itself, also when it exchanges the ticket or when the long one is no longer good. So nobody can forget to write it into the safe. Tickets never belong into the `shared_preferences`.', { file: 'lib/session_store.dart', style: true }),
    note(
      'What he says, and what I did',
      'In the class about the tunnel, one tap changed two tables. Here is a way that needs only one, and it is safer:',
      list('`parcels` contains only what the **server** has said last. When a new tour comes, it may simply replace everything', '`outbox` contains what **I** have done, and what he does not know yet', 'The page shows both on top of each other: my letter wins, as long as it lies there'),
      'So a new list from the server can never wipe out a delivery that is still waiting. For “on top of each other”, SQL has a word: `COALESCE` takes the first value that is not empty.',
    ),
    fillsql('Mika is delivered, but the server does not know it yet. Show the tour as Kuya Jun should see it.', 'rider', `SELECT p.recipient,
  [[COALESCE(o.status, p.status)|p.status]] AS status,
  o.id IS [[NOT NULL|NULL]] AS pending
FROM parcels p [[LEFT JOIN|JOIN]] outbox o ON o.parcel = p.id
ORDER BY p.n;`, 'With `JOIN`, only Mika would be left, because only she has a letter. SQLite has no true and false, so `pending` is 1 or 0.'),
    fillraw('The database. At the top stands what one can expect from it, below how it does that.', 'dart', `import 'package:sqflite/sqflite.dart';

import 'parcel.dart';

/// What this phone knows by itself. The pages only ever look in here.
abstract interface class Local {
  Future<List<Parcel>> parcels();
  Future<void> replace(List<Parcel> tour);
  Future<void> put(Letter letter);
  Future<Letter?> oldest();
  Future<void> sent(Letter letter);
  Future<void> drop(Letter letter);
  Future<void> clear();
}

class SqliteLocal implements Local {
  SqliteLocal(this.db);
  final Database db;

  static Future<SqliteLocal> open([String path = 'rider.db']) async =>
      SqliteLocal(await openDatabase(path, version: 1, onCreate: _create));

  static Future<void> _create(Database db, int version) async {
    await db.execute('''
      CREATE TABLE parcels (
        id TEXT PRIMARY KEY,
        n INTEGER NOT NULL,
        recipient TEXT NOT NULL,
        address TEXT NOT NULL,
        status TEXT NOT NULL,
        note TEXT
      )''');
    await db.execute('''
      CREATE TABLE outbox (
        n INTEGER PRIMARY KEY AUTOINCREMENT,
        id TEXT NOT NULL,
        parcel TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL
      )''');
  }

  @override
  Future<List<Parcel>> parcels() async {
    final rows = await db.rawQuery('''
      SELECT p.id, p.recipient AS "to", p.address, p.note,
        COALESCE(o.status, p.status) AS status,
        o.id IS NOT NULL AS pending
      FROM parcels p LEFT JOIN outbox o ON o.parcel = p.id
      ORDER BY p.n''');
    return rows.map(Parcel.fromJson).toList();
  }

  @override
  Future<void> replace(List<Parcel> tour) => db.[[transaction|batch]]((tx) async {
    await tx.delete('parcels');
    for (final (n, p) in tour.indexed) {
      await tx.insert('parcels', {
        'id': p.id,
        'n': n,
        'recipient': p.to,
        'address': p.address,
        'status': p.status.name,
        'note': p.note,
      });
    }
  });

  @override
  Future<void> put(Letter l) => db.insert('outbox', {
    'id': l.id,
    'parcel': l.parcel,
    'status': l.status.name,
  }, conflictAlgorithm: ConflictAlgorithm.[[replace|ignore]]);

  @override
  Future<Letter?> oldest() async {
    final rows = await db.query('outbox', orderBy: 'n', limit: 1);
    if (rows.[[isEmpty|isNotEmpty]]) return null;
    final r = rows.first;
    return Letter(
      r['id'] as String,
      r['parcel'] as String,
      Status.values.byName(r['status'] as String),
    );
  }

  @override
  Future<void> sent(Letter l) => db.transaction((tx) async {
    await tx.update(
      'parcels',
      {'status': l.status.name},
      where: 'id = ?',
      whereArgs: [l.parcel],
    );
    await tx.delete('outbox', where: 'id = ?', whereArgs: [l.id]);
  });

  @override
  Future<void> drop(Letter l) =>
      db.delete('outbox', where: 'id = ?', whereArgs: [l.id]);

  @override
  Future<void> clear() async {
    await db.delete('outbox');
    await db.delete('parcels');
  }
}`, 'Emptying the table and filling it again belongs into one transaction. Otherwise, the page is empty for a moment, or for ever, if the battery dies in between. And if somebody taps twice, there is only one letter: the new one replaces the old one, because `parcel` is `UNIQUE`.', { file: 'lib/local.dart', style: true }),
    fillraw('The heart of the app: letters out, tour in. In this order, otherwise you would load old news.', 'dart', `import 'api.dart';
import 'local.dart';
import 'trouble.dart';

/// Carries the letters out, and brings the tour back in.
class Sync {
  const Sync(this.api, this.local);
  final Api api;
  final Local local;

  /// Gives back what the server has refused, in its own words.
  Future<List<String>> run() async {
    final refused = <String>[];
    do {
      for (var l = await local.oldest(); l != null; l = await local.oldest()) {
        try {
          await api.send(l);
          await local.[[sent|drop]](l);
        } on [[Refused|Later]] catch (e) {
          if (e.status == [[401|409]]) rethrow;
          refused.add(e.message);
          await local.drop(l);
        }
      }
      await local.replace(await api.tour());
    } while (await local.oldest() [[!=|==]] null);
    return refused;
  }
}`, 'A `Later` flies right through, out of the loop, and all letters that are left stay where they are. A `Refused` takes out only this one. And `do … while`, because he may have delivered something while the tour was being loaded.', { file: 'lib/sync.dart', style: true }),
    pick('The battery dies exactly between `await api.send(l)` and `await local.sent(l)`. What happens after charging?', ['The letter goes out once more, and the server recognizes its number', 'The delivery is lost', 'The server counts two deliveries', 'The app can never start again'], 'First the server, then the own note. The other way round, the letter would be gone from the drawer without anybody having read it. If you have to choose: rather send twice than not at all. For the rest, there is the number.'),
    fillraw('The rules, and the bell for the pages.', 'dart', `import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:uuid/uuid.dart';

import 'local.dart';
import 'parcel.dart';
import 'sync.dart';
import 'trouble.dart';

class TourStore extends ChangeNotifier {
  TourStore(this.local, this.sync);
  final Local local;
  final Sync sync;

  /// null: nobody has looked yet.
  List<Parcel>? parcels;

  /// Goes away by itself as soon as there is network again.
  String? problem;

  /// Stays until somebody has read it.
  final refused = <String>[];
  Future<void>? _running;

  int get pending => parcels?.where((p) => p.pending).length ?? 0;

  Future<void> start() async {
    await _look();
    await refresh();
  }

  /// However often it is called: only one is on the way.
  Future<void> refresh() =>
      _running [[??=|=]] _refresh().whenComplete(() => _running = null);

  Future<void> _refresh() async {
    try {
      refused.addAll(await sync.run());
      problem = null;
    } on [[Later|FormatException]] catch (e) {
      problem = e.message;
    } on Refused catch (e) {
      problem = e.message;
    }
    await _look();
  }

  Future<void> deliver(Parcel p) async {
    await local.put(Letter(const Uuid().v4(), p.id, Status.delivered));
    await _look();
    unawaited(refresh());
  }

  void read() {
    refused.clear();
    notifyListeners();
  }

  /// Not as long as something is still waiting. It would be lost.
  Future<bool> leave() async {
    if (pending [[> 0|== 0]]) return false;
    await local.clear();
    parcels = null;
    return true;
  }

  Future<void> _look() async {
    parcels = await local.parcels();
    notifyListeners();
  }
}`, 'The network comes back, he pulls down the list, and he taps “Deliver”, all in one second. With `??=`, all three get the same `Future`. And whoever signs out while something is still waiting would throw it away with his own hands. So `leave` says no.', { file: 'lib/tour_store.dart', style: true }),
    fillraw('The door. The errors already have sentences, so the page only has to show them.', 'dart', `import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'session_store.dart';
import 'trouble.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _name = TextEditingController();
  final _password = TextEditingController();
  bool _busy = false;
  String? _problem;

  @override
  void dispose() {
    _name.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _go() async {
    final api = context.read<SessionStore>().api;
    setState(() => _busy = true);
    try {
      await api.login(_name.text.trim(), _password.text);
      return;
    } on Refused catch (e) {
      _problem = e.message;
    } on Later catch (e) {
      _problem = e.message;
    }
    if ([[mounted|_busy]]) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Padala Rider')),
    body: SafeArea(
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            controller: _name,
            autofillHints: const [AutofillHints.username],
            decoration: const InputDecoration(labelText: 'Name'),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _password,
            obscureText: [[true|false]],
            autofillHints: const [AutofillHints.password],
            onSubmitted: (_) => _go(),
            decoration: InputDecoration(
              labelText: 'Password',
              errorText: _problem,
            ),
          ),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: _busy ? [[null|_go]] : _go,
            child: Text(_busy ? 'One moment …' : 'Sign in'),
          ),
        ],
      ),
    ),
  );
}`, 'After success, there is nothing to do here: the bell rings, and `main.dart` puts another page in its place. That is why the page may already be gone after the `await`. `null` as `onPressed` makes the button gray.', { file: 'lib/login_page.dart', style: true }),
    fillraw('One line of the tour. Each case gets its own sign.', 'dart', `import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'parcel.dart';

class ParcelCard extends StatelessWidget {
  const ParcelCard(this.parcel, {super.key, required this.onDeliver});
  final Parcel parcel;
  final VoidCallback onDeliver;

  void _tap() {
    HapticFeedback.lightImpact();
    onDeliver();
  }

  @override
  Widget build(BuildContext context) => Card(
    child: ListTile(
      title: Text(parcel.to),
      subtitle: Text([parcel.address, [[?parcel.note|parcel.note!]]].join('\\n')),
      trailing: switch (parcel) {
        Parcel([[pending: true|status: Status.unknown]]) => const Text('⏳'),
        Parcel(status: Status.waiting) => FilledButton(
          onPressed: _tap,
          child: const Text('Deliver'),
        ),
        Parcel(status: Status.delivered) => const Text('✓ Delivered'),
        Parcel(status: Status.canceled) => const Text('Canceled'),
        _ => const Text('Please update'),
      },
    ),
  );
}`, 'The case `pending` has to stand at the top. A parcel with a letter in the drawer also has a status, and the hourglass is the more honest answer. `?parcel.note` only puts the note into the list if there is one.', { file: 'lib/parcel_card.dart', style: true }),
    fillraw('The list, with everything that can happen to it.', 'dart', `import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'parcel_card.dart';
import 'session_store.dart';
import 'tour_store.dart';

class TourPage extends StatefulWidget {
  const TourPage({super.key});

  @override
  State<TourPage> createState() => _TourPageState();
}

class _TourPageState extends State<TourPage> {
  @override
  void initState() {
    super.initState();
    unawaited(context.[[read|watch]]<TourStore>().start());
  }

  Future<void> _leave() async {
    final tour = context.read<TourStore>();
    final session = context.read<SessionStore>();
    final messenger = ScaffoldMessenger.of(context);
    if (await tour.leave()) return session.api.forget();
    messenger.showSnackBar(
      SnackBar(
        content: Text('\${tour.pending} not sent yet. Find network first.'),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = context.[[watch|read]]<TourStore>();
    return Scaffold(
      appBar: AppBar(
        title: const Text('My tour'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'Sign out',
            onPressed: _leave,
          ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            if (store.problem case final problem?)
              ListTile(
                leading: const Icon(Icons.cloud_off),
                title: Text(problem),
                subtitle: Text('\${store.pending} not sent yet'),
              ),
            if (store.refused.isNotEmpty)
              MaterialBanner(
                content: Text(store.refused.join('\\n')),
                actions: [
                  TextButton(
                    onPressed: store.read,
                    child: const Text('I have read it'),
                  ),
                ],
              ),
            Expanded(
              child: RefreshIndicator(
                onRefresh: store.refresh,
                child: _list(store),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _list(TourStore store) => switch (store.parcels) {
    null => const Center(child: CircularProgressIndicator()),
    [] => ListView(
      children: const [
        ListTile(title: Text('Nothing to deliver. Time for coffee.')),
      ],
    ),
    final all => ListView.builder(
      itemCount: [[all.length|store.pending]],
      itemBuilder: (context, i) => ParcelCard(
        all[i],
        key: ValueKey(all[i].id),
        onDeliver: () => store.deliver(all[i]),
      ),
    ),
  };
}`, '`read` in `initState` and in buttons, `watch` in `build`. The four faces from class 2 are all there: loading, empty, a hint above the old list, and the list itself. An empty list is a `ListView`, too, so that he can still pull it down.', { file: 'lib/tour_page.dart', style: true }),
    note(
      'Plugged together',
      'Only here does anybody know who is who. For the test you plug in others, and nobody else notices it:',
      raw('dart', `import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'api.dart';
import 'local.dart';
import 'login_page.dart';
import 'session_store.dart';
import 'sync.dart';
import 'tour_page.dart';
import 'tour_store.dart';

const _base = String.fromEnvironment(
  'API',
  defaultValue: 'http://10.0.2.2:3000',
);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final local = await SqliteLocal.open();
  final api = Api(http.Client(), Uri.parse(_base));
  final session = SessionStore(api);
  final tour = TourStore(local, Sync(api, local));

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: session),
        ChangeNotifierProvider.value(value: tour),
      ],
      child: const RiderApp(),
    ),
  );

  unawaited(session.start());
  Connectivity().onConnectivityChanged.listen((now) {
    final net = !now.contains(ConnectivityResult.none);
    if (net && session.who == Who.inside) unawaited(tour.refresh());
  });
}

class RiderApp extends StatelessWidget {
  const RiderApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Padala Rider',
    theme: ThemeData(colorSchemeSeed: const Color(0xFF22418F)),
    darkTheme: ThemeData(
      colorSchemeSeed: const Color(0xFF22418F),
      brightness: Brightness.dark,
    ),
    home: switch (context.watch<SessionStore>().who) {
      Who.unknown => const Scaffold(),
      Who.out => const LoginPage(),
      Who.inside => const TourPage(),
    },
  );
}`, { file: 'lib/main.dart' }),
      'Three pages do not need a router. One `switch` is enough. And `session.start()` stands **behind** `runApp`: the first picture does not wait for the safe.',
    ),
    note(
      'A phone that pretends',
      'For the tests, there is a second `Local`, without SQLite. It is not pretty, but it does what the interface promises:',
      raw('dart', `import 'package:rider/local.dart';
import 'package:rider/parcel.dart';

/// A phone without a database. It forgets everything after the test.
class MemoryLocal implements Local {
  MemoryLocal({this.tour = const [], List<Letter> outbox = const []})
    : outbox = [...outbox];
  List<Parcel> tour;
  final List<Letter> outbox;

  @override
  Future<List<Parcel>> parcels() async => [
    for (final p in tour)
      Parcel(
        id: p.id,
        to: p.to,
        address: p.address,
        status: _letter(p)?.status ?? p.status,
        pending: _letter(p) != null,
      ),
  ];
  Letter? _letter(Parcel p) =>
      outbox.where((l) => l.parcel == p.id).firstOrNull;

  @override
  Future<void> replace(List<Parcel> now) async => tour = now;
  @override
  Future<void> put(Letter l) async => outbox.add(l);
  @override
  Future<Letter?> oldest() async => outbox.firstOrNull;
  @override
  Future<void> sent(Letter l) async => outbox.remove(l);
  @override
  Future<void> drop(Letter l) async => outbox.remove(l);
  @override
  Future<void> clear() async => outbox.clear();
}`, { file: 'test/memory_local.dart' }),
      'And the server is a `MockClient`. With both, you can produce every misfortune of a rider in a millisecond.',
    ),
    fillraw('The three ends of a letter, as tests.', 'dart', `import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:rider/api.dart';
import 'package:rider/parcel.dart';
import 'package:rider/sync.dart';
import 'package:rider/trouble.dart';

import 'memory_local.dart';

void main() {
  late MemoryLocal local;
  late List<String> arrived;

  /// A server that answers each letter as the test wants it.
  Sync withServer(int Function(String parcel) says) => Sync(
    Api(
      MockClient((req) async {
        if (req.method == 'GET') return http.Response('[]', 200);
        final parcel = jsonDecode(req.body)['parcel'] as String;
        arrived.add(parcel);
        return http.Response('{"error":"$parcel: no"}', says(parcel));
      }),
      Uri.parse('https://padala.example'),
    ),
    local,
  );

  setUp(() {
    arrived = [];
    local = MemoryLocal(
      outbox: [
        for (final p in ['p1', 'p2', 'p3'])
          Letter('for $p', p, Status.delivered),
      ],
    );
  });

  test('the oldest letter goes out first', () async {
    expect(await withServer((_) => 200).run(), isEmpty);
    expect(arrived, ['p1', 'p2', 'p3']);
    expect(local.outbox, isEmpty);
  });

  test('a no is told, and does not block the others', () async {
    final refused = await withServer((p) => p == 'p2' ? [[409|503]] : 200).run();
    expect(refused, ['p2: no']);
    expect(local.outbox, isEmpty);
  });

  test('when the server is ill, the rest stays in the drawer', () async {
    final sync = withServer((p) => p == 'p2' ? 503 : 200);
    await expectLater(sync.run(), [[throwsA|equals]](isA<Later>()));
    expect(local.outbox.map((l) => l.parcel), ['p2', 'p3']);
  });
}`, 'These three sentences are the promise of the whole app. If somebody “simplifies” `sync.dart` in half a year, one of them turns red. A 503 in the second test would leave p2 and p3 in the drawer, and that is the third test.', { file: 'test/sync_test.dart', style: true }),
    fillraw('And one test with the thumb: Kuya Jun in the tunnel.', 'dart', `import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:rider/api.dart';
import 'package:rider/parcel.dart';
import 'package:rider/session_store.dart';
import 'package:rider/sync.dart';
import 'package:rider/tour_page.dart';
import 'package:rider/tour_store.dart';

import 'memory_local.dart';

const mika = Parcel(
  id: 'p1',
  to: 'Mika',
  address: '12 Sampaguita St.',
  status: Status.waiting,
);

void main() {
  testWidgets('in the tunnel, one can deliver', (tester) async {
    final local = MemoryLocal(tour: const [mika]);
    final tunnel = MockClient((_) async => [[throw http.ClientException('dark')|http.Response('[]', 200)]]);
    final api = Api(tunnel, Uri.parse('https://padala.example'));

    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => SessionStore(api)),
          ChangeNotifierProvider(
            create: (_) => TourStore(local, Sync(api, local)),
          ),
        ],
        child: const MaterialApp(home: TourPage()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.[[tap|longPress]](find.text('Deliver'));
    await tester.pumpAndSettle();

    expect(find.text('⏳'), findsOneWidget);
    expect(find.text('1 not sent yet'), findsOneWidget);
    expect(local.outbox.single.parcel, 'p1');
  });
}`, 'The page, the store, the sync and the API are the real ones. Only the two ends are played: the network that throws, and the phone without a database. So this one small test looks at six files at once.', { file: 'test/tour_page_test.dart', style: true }),
    sort('Somebody complains. Which file do you open?', { 'api.dart': ['“It hangs for a minute in the hotel Wi-Fi”', '“After 15 minutes, it throws me out”'], 'parcel_card.dart': ['“I cannot hit the button with gloves”'], 'local.dart': ['“Since the update: no such column”'], 'sync.dart': ['“It loads the new tour before my deliveries are out”'] }, 'If you know at once which file it is, the app is well cut. If it is always all of them, it is not.'),
    note(
      'Before Kuya Jun gets it',
      steps('Start the server on your computer with `node server.js`, and the app on your **phone**: `flutter run --dart-define=API=http://192.168.1.7:3000`, with the address of your computer', 'Switch on airplane mode. Deliver two parcels, throw the app out, open it again. Both still have their ⏳', 'Airplane mode off, and wait. Both get their check, without a tap', 'Stop the server and deliver one more. What does the app say? Start it again', 'The INTERNET line into the manifest, the version, the key, `flutter build apk --release`', 'Put it on the phone of somebody who has never seen it. Be quiet, and watch'),
      'If the second step works, you have built something that most apps in the store cannot do.',
    ),
    note(
      'It is yours now',
      'Copy the files, one after the other. Then build in what is missing. You have already met everything that you need for it:',
      table(['Idea', 'Class'], ['A photo as proof, which also waits in the drawer', '9'], ['The next stop on the map, and the way there', '10'], ['“Two stops away” on Mika’s phone', '12'], ['Several riders: each letter needs a name', '7'], ['Reports when it falls over', '16'], ['A tag, and GitHub builds the APK', '16']),
      'And if you show it to somebody, for a job or for your capstone, do not begin with the login page. Begin in the tunnel.',
    ),
  ),
];
