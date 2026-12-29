/** Advanced Mobile Programming, second part: signing in, and state for apps that have grown. */
import { handy } from './padala.ts';
import { bar, btn, field, phones, snack, tx, wait } from './phone.ts';
import { careful, fillraw, graph, lab, lesson, list, match, note, one, order, pick, prints, raw, served, sort, steps, table, type Maker } from './types.ts';

/* ----------------------------------------------------------- questions */

const life: Maker = (r) => {
  const access = one(r, [10, 15, 30]);
  const days = one(r, [14, 30, 60]);
  const all = [
    [`${access - 5} minutes later`, 'The access token is still good, and the parcels come at once', 'Nothing has run out yet.'],
    ['three hours later', 'The app fetches a new access token, and nobody notices anything', 'The short ticket is dead, the long one is not.'],
    [`${days + 3} days later`, 'He has to sign in again', 'Both tickets have run out. He was away longer than the long one lives.'],
  ] as const;
  const [when, right, why] = one(r, all);
  return pick(`The access token lives for ${access} minutes, the refresh token for ${days} days. Kuya Jun opens the app again ${when}. What happens?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right), 'The app forgets all parcels'], why);
};
const box: Maker = (r) => {
  const all = [
    ['The refresh token', 'flutter_secure_storage', 'It opens the account for a month. So it goes into the safe of the phone.'],
    ['Dark or light', 'shared_preferences', 'If somebody reads that, he knows that you like it dark.'],
    ['4,000 parcels', 'a database (sqflite)', 'Much data that you search in.'],
    ['The photo of a parcel', 'a file', 'Bytes belong into files. The database only remembers the name.'],
    ['The password', 'nowhere', 'The app needs it for one second, at signing in. Then it forgets it.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`Where does it belong? ${what}.`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).slice(0, 3)], why);
};
const ears: Maker = (r) => {
  const all = [
    ['a widget should show the number and stay up to date', '`ref.watch(countProvider)`', '`watch` builds anew whenever it changes.'],
    ['a button should add one when it is pressed', '`ref.read(countProvider.notifier).add()`', 'Once, at this moment. Nobody has to be built anew for that.'],
    ['a message should appear at the bottom as soon as an error comes', '`ref.listen(problemProvider, …)`', 'Not something to draw, but something to do.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`In Riverpod, ${what}. What do you write?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right), '`setState(() {})`'], why);
};

/* --------------------------------------------------------- the servers */

const AUTH = `import { randomUUID } from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';

const SECRET = 'only-for-this-lesson';
const app = express();
app.use(express.json());

const long = new Map();
const give = (name) => {
  const refresh = randomUUID();
  long.set(refresh, name);
  const access = jwt.sign({ name }, SECRET, { expiresIn: '15m' });
  return { access, refresh };
};
app.post('/login', (req, res) => {
  if (req.body.password !== 'manggang-hilaw') return res.status(401).json({ error: 'Wrong name or password' });
  res.json(give(req.body.name));
});
app.post('/refresh', (req, res) => {
  const name = long.get(req.body.refresh);
  long.delete(req.body.refresh);
  if (!name) return res.status(401).json({ error: 'Please sign in' });
  res.json(give(name));
});
app.get('/tour', (req, res) => {
  try {
    const { name } = jwt.verify(req.get('Authorization')?.slice(7), SECRET);
    res.json({ rider: name, parcels: 3 });
  } catch {
    res.status(401).json({ error: 'Your ticket has run out' });
  }
});

app.listen(3000);`;
/** Tickets that are good for a moment only, so that one can see them die. */
const QUICK = AUTH.replace("expiresIn: '15m'", 'expiresIn: 5').replace("app.get('/tour'", "app.get(['/tour', '/news', '/pay']").replace("(req, res) => {\n  try {\n    const", "(req, res) => {\n  try {\n    const");
const THREE = `import { useRef, useState } from 'react';

export default function App() {
  const [ticket, setTicket] = useState(null);
  const [said, setSaid] = useState([]);
  const [smart, setSmart] = useState(false);
  const now = useRef(null);
  const running = useRef(null);
  const post = (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const enter = async () => {
    now.current = await (await post('/login', { name: 'jun', password: 'manggang-hilaw' })).json();
    setTicket(now.current);
    setSaid([]);
  };
  const renew = async () => {
    const res = await post('/refresh', { refresh: now.current.refresh });
    if (!res.ok) throw new Error('out');
    now.current = await res.json();
  };
  const refresh = () => (smart ? (running.current ??= renew().finally(() => (running.current = null))) : renew());
  const ask = async (path) => {
    const go = () => fetch(path, { headers: { Authorization: 'Bearer ' + now.current.access } });
    let res = await go();
    if (res.status === 401) {
      await refresh();
      res = await go();
    }
    return path + ': ' + res.status;
  };
  const all = async () => {
    setSaid(['…']);
    try {
      setSaid(await Promise.all(['/tour', '/news', '/pay'].map(ask)));
    } catch {
      setTicket(null);
      setSaid(['You have been signed out.']);
    }
  };
  return (
    <>
      <div className="top">Padala {ticket && <span className="tag" style={{ color: '#161d33' }}>jun</span>}</div>
      <div className="tools"><label><input type="checkbox" checked={smart} onChange={() => setSmart(!smart)} />One new ticket for all three</label></div>
      <div className="mid">{ticket ? <button onClick={all}>Load tour, news and pay</button> : <button onClick={enter}>Sign in</button>}</div>
      {!!said.length && <p className="snack">{said.map((t) => <span key={t} style={{ display: 'block' }}>{t}</span>)}</p>}
    </>
  );
}`;

export const MO2B = [
  /* ------------------------------------------------------------- 4 */
  lesson(
    'The ticket in the pocket',
    'sign in, keep the ticket safe, get a new one without anybody noticing, and leave nothing behind',
    [
      note(
        'Two tickets',
        'On the web, the browser carries a cookie around for you. In an app there is no browser. So your app carries its ticket **itself**, and shows it with every question, in a header.',
        'The server gives out two of them. The short one, the **access token**, opens the doors, for 15 minutes. The long one, the **refresh token**, can only do one thing: get a new short one. If somebody steals the short one, the damage is over soon. Go through it from top to bottom:',
        served(AUTH, { asks: ['POST /login {"name":"jun","password":"manggang-hilaw"} > access, refresh', 'GET /tour\nAuthorization: Bearer {{access}}', 'wait 16m', 'GET /tour\nAuthorization: Bearer {{access}}', 'POST /refresh {"refresh":"{{refresh}}"} > access, refresh', 'GET /tour\nAuthorization: Bearer {{access}}'] }),
        'With each exchange, also the long one is replaced. If the same one comes twice, one of the two is a thief.',
      ),
      note(
        'Where do you put it?',
        'You know `shared_preferences` from the class about order. That is a text file. On a phone that somebody has opened up, everybody can read it. For the theme that is fine. For something that opens an account, there is a **safe**:',
        raw('dart', `const _safe = FlutterSecureStorage();

Future<void> keep(Session s) async {
  await _safe.write(key: 'access', value: s.access);
  await _safe.write(key: 'refresh', value: s.refresh);
}

Future<Session?> find() async {
  final access = await _safe.read(key: 'access');
  final refresh = await _safe.read(key: 'refresh');
  if (access == null || refresh == null) return null;
  return Session(access, refresh);
}

Future<void> forget() => _safe.deleteAll();`),
        'The package is called `flutter_secure_storage`. On an iPhone it uses the **Keychain**, on Android the **Keystore**: the key for it lies in a part of the phone that does not even give it to your app.',
        careful('The safe can be empty although you have put something in, for example after moving to a new phone. That is no reason to fall over. An empty safe simply means: please sign in.'),
      ),
      sort('Where does it belong?', { 'The safe': ['the refresh token'], 'shared_preferences': ['dark or light', 'the last open tab'], 'A database': ['the parcels of this month'], Nowhere: ['the password', 'the number of a credit card'] }, 'The best secret is the one that you do not have.'),
      note(
        'When it runs out',
        'After 15 minutes, a 401 comes back. Nobody should have to notice that. So `_send` gets a second chance, and only one:',
        graph([['a', 'Ask, with\nthe short ticket', 0, 0], ['b', 'Get a new one\nwith the long ticket', 0, 1.6], ['c', 'Ask once more', 0, 3.2], ['d', 'Please sign in', 0, 4.8, 'red'], ['y', 'Done', 2.1, 1.6, 'gold']], [['a', 'b', '401'], ['b', 'c', ''], ['c', 'd', 'again 401'], ['a', 'y', 'fine'], ['c', 'y', 'fine']]),
        raw('dart', `Future<http.Response> withTicket(
  Future<http.Response> Function(String access) ask,
) async {
  final first = await ask(session.access);
  if (first.statusCode != 401) return first;

  await tickets.refresh();
  return ask(session.access);
}`),
        'Do not count the minutes in the app. The clock of a phone can be wrong by hours. Only the server knows whether the ticket is good. So simply ask, and listen to the 401.',
      ),
      note(
        'Three at once',
        'And now the mistake that costs one star per week. The start page loads three things at the same time. The short ticket has just run out. So **three** answers with 401 come back, and three times somebody runs off with the same long ticket. Sign in, wait six seconds, and load:',
        handy(THREE, { server: { code: QUICK }, act: ['click Sign in', 'wait 6000', 'click Load tour, news and pay', 'wait 500'] }),
        'The first one gets a new ticket. The second one shows up with a ticket that has already been exchanged, and the server believes: a thief! Out. “It throws me out all the time, and only sometimes.” Now switch on the box, and do the same again.',
      ),
      fillraw('One for all. Whoever comes while somebody is already on the way simply waits for the same answer.', 'dart', `class Tickets {
  int asked = 0;
  Future<String>? _running;

  Future<String> refresh() =>
      _running [[??=|=]] _ask().[[whenComplete|catchError]](() => _running = null);

  Future<String> _ask() async {
    asked++;
    await Future<void>.delayed(const Duration(milliseconds: 10));
    return 'ticket $asked';
  }
}

Future<void> main() async {
  final t = Tickets();
  print(await Future.wait([t.refresh(), t.refresh(), t.refresh()]));
  print(await t.refresh());
}`, '`??=` only fills it if nothing is there yet. A `Future` can be awaited by as many people as you like, and all of them get the same answer. And `whenComplete` also clears it after an error, otherwise nobody ever gets a new ticket again.', { out: '[ticket 1, ticket 1, ticket 1]\nticket 2' }),
      note(
        'The doorman',
        'You know `redirect` from the class about pages. Now it gets a third answer. When the app starts, it has to look into the safe first, and that takes a moment. In this moment, it is neither signed in nor signed out. It **does not know yet**:',
        phones(
          ['I do not know yet', tx('Padala', 'big mid'), wait('')],
          ['Out', bar('Padala'), field('Name', 'jun'), field('Password', '••••••••'), btn('Sign in')],
          ['In', bar('Padala'), tx('Good morning, Jun!', 'big'), tx('3 parcels', 'gray')],
        ),
        raw('dart', `enum Who { unknown, out, inside }

String? doorman(Who who, String at) => switch (who) {
  Who.unknown => '/splash',
  Who.out when at != '/login' => '/login',
  Who.inside when at == '/login' || at == '/splash' => '/',
  _ => null,
};

void main() {
  print(doorman(Who.unknown, '/'));
  print(doorman(Who.out, '/tour'));
  print(doorman(Who.inside, '/login'));
  print(doorman(Who.inside, '/tour'));
}`, { out: '/splash\n/login\n/\nnull' }),
        'Whoever leaves out `unknown` shows the login page for a blink, every morning, to people who are signed in. It looks as if the app had forgotten them.',
      ),
      note(
        'Tell the router',
        'The doorman has to be asked again as soon as something changes. For that, the router listens to your `ChangeNotifier`:',
        raw('dart', `final router = GoRouter(
  refreshListenable: auth,
  redirect: (context, state) =>
      doorman(auth.who, state.matchedLocation),
  routes: [
    GoRoute(path: '/', builder: (context, state) => const ParcelPage()),
    GoRoute(path: '/splash', builder: (context, state) => const Splash()),
    GoRoute(path: '/login', builder: (context, state) => const LoginPage()),
  ],
);`),
        'So nobody writes `context.go(\'/login\')` anywhere. If the last 401 comes in the middle of the night, `auth` changes to `out`, and the router does the rest, no matter which page is open.',
      ),
      pick('Why does no page call `go(\'/login\')` itself when the ticket has run out?', ['Because then you would have to think of it on every page, and one is always forgotten', 'Because `go` only works in main.dart', 'Because the login page has no address', 'Because it would be too fast'], 'One rule in one place. The pages do not even know that there is something like a ticket.'),
      note(
        'Leaving nothing behind',
        'Ate Cora has one phone in the shop, and three people use it. One signs out, the next one signs in, and sees for a second the parcels of the first one. That is not only embarrassing. In the worst case, you have shown somebody an address that he should not know.',
        'Signing out is more than deleting a ticket:',
        steps('Tell the server: this long ticket is over', 'Empty the safe', 'Empty everything that belongs to this person: memory, database, photos', 'No more notifications to this phone', '`auth` changes to `out`, and the doorman does the rest'),
        'And if there is no network for the first step? Then do the other four anyway. A sign-out that can fail is none.',
      ),
      fillraw('Signing out. The server may be unreachable.', 'dart', `Future<void> signOut() async {
  try {
    await api.revoke(session.refresh)
        .[[timeout|then]](const Duration(seconds: 3));
  } [[catch|finally]] (_) {
    // No network. The ticket dies by itself some day.
  }
  await safe.deleteAll();
  repository.[[clear|load]]();
  who = Who.out;
  notifyListeners();
}`, 'Three seconds, and not one more. Nobody wants to wait for a server in order to leave.', { style: true }),
      note(
        'The fingerprint',
        'Many apps open with a finger. That is comfortable, and often misunderstood. The finger does **not** sign you in at the server. The server never sees it. It only says to this phone: the right person is holding me.',
        raw('dart', `final auth = LocalAuthentication();

Future<bool> itIsMe() async {
  if (!await auth.isDeviceSupported()) return true;
  return auth.authenticate(
    localizedReason: 'Open Padala',
  );
}`),
        'So it is a curtain in front of an app that is already signed in. Good for the wallet, too much for a shopping list. And there always has to be another way in: fingers get wet, and people cut onions.',
      ),
      match('Which number, and what does the app do?', { '401, for the first time': 'a new ticket, and ask again', '401, once more': 'to the login page', '403': 'say that this is not allowed', '429': 'wait a while' }, 'After a 403, a new ticket does not help. The server knows exactly who you are. That is the problem.'),
      order('Kuya Jun opens the app in the morning. What happens?', ['A page with the logo: I do not know yet', 'Look into the safe: there are two tickets', 'Ask for the parcels, with the short one', '401: it has run out overnight', 'Get a new one with the long one', 'Ask once more, and show the parcels'], 'Together that takes half a second, and he has only seen the logo.'),
    ],
    [
      'Two tickets: a short one for the doors, a long one for getting a new short one.',
      'They belong into the **safe** of the phone, never into `shared_preferences`. The password belongs nowhere.',
      'After a 401: get a new one, ask **once** more. After the second 401: sign in.',
      'If three questions fail at the same time, only **one** may fetch a new ticket. The others wait for it.',
      'There are three states: in, out, and **I do not know yet**.',
      'One doorman in the router, not one in every page.',
      'Signing out also empties memory, database and notifications. It has to work without network.',
    ],
    [
      life,
      box,
      prints('dart', `Future<int> slow(int n) async {
  await Future<void>.delayed(Duration(milliseconds: n));
  return n;
}

Future<void> main() async {
  Future<int>? running;
  Future<int> once(int n) => running ??= slow(n);

  print(await Future.wait([once(20), once(5), once(10)]));
}`, '[20, 20, 20]', ['[20, 5, 10]', '[5, 5, 5]', '[5, 10, 20]'], 'Only the first one really started something. The others were handed the same `Future`, and so also the same answer.'),
      pick('What does a fingerprint prove to your server?', ['Nothing. The server never hears of it', 'That the user is 18', 'That the password was right', 'Which phone it is'], 'It is checked by the phone, and the app only gets a yes or a no.'),
      pick('Every morning, the login page flashes for a moment, and then the start page comes. What is missing?', ['The state “I do not know yet”', 'A faster server', 'A longer refresh token', '`setState` in the login page'], 'As long as nobody has looked into the safe, “out” is a guess, and mostly a wrong one.'),
      pick('Somebody signs out in the elevator, without network. What is right?', ['Everything on the phone is deleted, and the server hears of it later or never', 'An error: please try again with network', 'He stays signed in until the server has agreed', 'The app deletes itself'], 'The phone may be handed to somebody else a minute later. What counts is what is on it.'),
    ],
  ),
  /* ------------------------------------------------------------- 5 */
  lesson(
    'State for apps that have grown',
    'see where provider ends, and what Riverpod and Bloc do differently',
    [
      note(
        'When does it hurt?',
        '`provider` with a `ChangeNotifier` is enough for most apps. Really. If yours works, do not change anything because of a video. But some day, you may notice one of these:',
        list('A store has 500 lines, because everything needs everything', 'One store needs another one, and you wire them by hand', 'For each list, you write `loading`, `error` and `data` again', '“ProviderNotFoundException”, and only when somebody opens this one page'),
        'For that there are bigger tools. The two that you meet in job offers are **Riverpod** and **Bloc**. Today you look at the first one closely, and at the second one from the outside.',
      ),
      note(
        'Riverpod',
        'It comes from the same man who made `provider`. The letters are even the same, only in another order. The most important difference: a provider is no widget that hangs somewhere in the tree. It is a **recipe**, and it stands at the top of a file:',
        raw('dart', `final apiProvider = Provider(
  (ref) => ParcelApi(http.Client(), base),
);

final parcelsProvider = FutureProvider(
  (ref) => ref.watch(apiProvider).all(),
);

void main() {
  runApp(const ProviderScope(child: PadalaApp()));
}`),
        'Is that a global variable? Only the recipe is global. The cooked thing lives in the `ProviderScope`. In a test, you make a new scope, and everything begins from zero.',
        'And since the recipe is an ordinary name, the compiler finds it, or complains. The error at three in the morning is gone.',
      ),
      note(
        'Loading comes for free',
        'You have built a `sealed class` with loading, there and broken yourself. Riverpod has it built in, and calls it `AsyncValue`. A `ConsumerWidget` is a `StatelessWidget` that also gets a `ref`:',
        raw('dart', `class ParcelPage extends ConsumerWidget {
  const ParcelPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return switch (ref.watch(parcelsProvider)) {
      AsyncValue(:final value?) => ParcelList(value),
      AsyncValue(:final error?) => Trouble(
        error,
        onAgain: () => ref.invalidate(parcelsProvider),
      ),
      _ => const Center(child: CircularProgressIndicator()),
    };
  }
}`),
        '`invalidate` means: throw away what you have cooked, and cook it again. If the value stands **above** the error, an old list stays on the screen when loading a new one fails. That is the fifth face from class 2, for one line.',
        careful('Since version 3, Riverpod tries again by itself when something fails, slower and slower. Mostly that is what you want. If you wonder why there are several requests: it is that.'),
      ),
      note(
        'Something that can change',
        'For state with rules, there is the `Notifier`. `build` says how it begins, and the other functions change `state`:',
        raw('dart', `class Filter extends Notifier<Status?> {
  @override
  Status? build() => null;

  void choose(Status? s) => state = s;
}

final filterProvider = NotifierProvider<Filter, Status?>(Filter.new);`),
        'No `notifyListeners`. The bell rings by itself, as soon as something **new** is put into `state`.',
      ),
      note(
        'Recipes that use recipes',
        'And this is why people take it. One provider can watch others. Then it is cooked anew whenever one of them changes, and nobody has to think of it:',
        graph([['a', 'apiProvider', 0, 0], ['p', 'parcelsProvider', 0, 1.3, 'blue'], ['f', 'filterProvider', 1, 1.3, 'blue'], ['s', 'shownProvider', 0.5, 2.6, 'gold'], ['w', 'ParcelPage', 0.5, 3.9]], [['a', 'p', ''], ['p', 's', ''], ['f', 's', ''], ['s', 'w', 'watch']]),
        raw('dart', `import 'package:riverpod/riverpod.dart';

final parcels = FutureProvider(
  (ref) async => ['Mika waiting', 'Remy done', 'Boy waiting'],
);
class Filter extends Notifier<String> {
  @override
  String build() => '';
  void choose(String s) => state = s;
}
final filter = NotifierProvider<Filter, String>(Filter.new);

final shown = Provider((ref) {
  final all = ref.watch(parcels).value ?? [];
  final only = ref.watch(filter);
  return [for (final p in all) if (p.endsWith(only)) p];
});

Future<void> main() async {
  final scope = ProviderContainer();
  scope.listen(shown, (_, now) => print(now));

  await scope.read(parcels.future);
  await Future<void>.delayed(Duration.zero);
  scope.read(filter.notifier).choose('waiting');
  await Future<void>.delayed(Duration.zero);
  scope.dispose();
}`, { out: '[Mika waiting, Remy done, Boy waiting]\n[Mika waiting, Boy waiting]' }),
        'No widget anywhere. All of the thinking can be tried out in the terminal.',
      ),
      fillraw('The number for the badge: how many parcels are still waiting?', 'dart', `final waitingProvider = Provider((ref) {
  final all = ref.[[watch|read]](parcelsProvider).[[value ?? []|toString()]];
  return all.where((p) => p.status == Status.waiting).[[length|toList()]];
});`, 'With `read`, the badge would be right once, and then never again. Inside of a provider you nearly always take `watch`.', { style: true }),
      note(
        'watch, read, listen',
        table(['Call', 'Means', 'Where'], ['`ref.watch`', 'give it to me, and build me anew when it changes', 'in `build`'], ['`ref.read`', 'give it to me now, once', 'in a button'], ['`ref.listen`', 'call me when it changes', 'for messages, for navigation']),
        raw('dart', `ref.listen(problemProvider, (before, now) {
  if (now == null) return;
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(now)),
  );
});`),
        phones(['listen', bar('Padala'), tx('3 parcels', 'gray'), snack('No network. Are you in the elevator?')]),
        'A message at the bottom is nothing that one draws. It is something that **happens**, once. With `watch`, it would come again with every build.',
      ),
      note(
        'New, not changed',
        'Everybody falls into this one. The list has been changed, and nothing happens on the screen:',
        raw('dart', `import 'package:riverpod/riverpod.dart';

class Cart extends Notifier<List<String>> {
  @override
  List<String> build() => ['rice'];

  void wrong(String x) => state.add(x);
  void right(String x) => state = [...state, x];
}
final cart = NotifierProvider<Cart, List<String>>(Cart.new);

Future<void> main() async {
  final scope = ProviderContainer();
  scope.listen(cart, (_, now) => print('bell: $now'));

  scope.read(cart.notifier).wrong('eggs');
  await Future<void>.delayed(Duration.zero);
  scope.read(cart.notifier).right('milk');
  await Future<void>.delayed(Duration.zero);
}`, { out: 'bell: [rice, eggs, milk]' }),
        'The bell rang only once. `add` changes the old list from the inside, and nobody notices it. Only when a **new** list is put into `state` does it ring. And by the way the eggs show up, a minute too late. Such mistakes are found by customers.',
      ),
      fillraw('One parcel in the list gets another status.', 'dart', `class Parcels extends [[Notifier|ConsumerWidget]]<List<Parcel>> {
  @override
  List<Parcel> build() => [];

  void put(Parcel p) {
    [[state|build]] = [
      for (final x in state)
        [[x.id == p.id ? p : x|x.id == p.id ? x : p]],
    ];
  }
}`, 'A new list, in which one is exchanged. The others are the same objects as before, so that costs nearly nothing.', { style: true }),
      note(
        'One recipe for many',
        'The page of one parcel needs number 7, or 8, or 4711. With `family`, a recipe gets an ingredient. And with `autoDispose`, it is thrown away as soon as nobody is looking any more:',
        raw('dart', `final parcelProvider = FutureProvider.autoDispose
    .family<Parcel, int>(
  (ref, id) => ref.watch(apiProvider).one(id),
);

class OneParcel extends ConsumerWidget {
  const OneParcel(this.id, {super.key});
  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final parcel = ref.watch(parcelProvider(id));
    return Text(parcel.value?.to ?? '…');
  }
}`),
      ),
      note(
        'The other one: Bloc',
        '**Bloc** is older, stricter, and loved in big teams and banks. Its idea: a page does not call functions. It sends an **event**, and gets back a **state**. Everything that ever happens is a line in a protocol. The small brother without events is called `Cubit`:',
        raw('dart', `class Counter extends Cubit<int> {
  Counter() : super(0);

  void add() => emit(state + 1);
}

final view = BlocBuilder<Counter, int>(
  builder: (context, count) => Text('$count'),
);`),
        table(['', 'Riverpod', 'Bloc'], ['It thinks in', 'recipes that use each other', 'events and states'], ['You write', 'little', 'more, but always the same'], ['Good when', 'much depends on much', 'many people have to understand it']),
        'If you know one of them, you learn the other one in a week. The idea is the same everywhere: state outside of the widgets, new objects instead of changed ones, and a bell.',
      ),
      sort('What would you take?', { setState: ['a card that can be opened', 'which tab is open'], provider: ['the cart of a small shop', 'dark or light'], 'Riverpod or Bloc': ['forty pages, eight people, lists that depend on filters that depend on users'] }, 'The smallest one that is enough. Whoever begins a to-do list with Bloc writes four files for one check mark.'),
      pick('A colleague wants to rewrite the finished app with Riverpod, “because everybody does it now”. What do you ask first?', ['Which problem do we have that it solves?', 'How many stars does it have?', 'Can we do it until Friday?', 'Does it also exist for the web?'], 'If the answer is “none”, then you have saved a month.'),
    ],
    [
      '`provider` is enough for most apps. Change only when something hurts.',
      'In **Riverpod**, a provider is a recipe at the top of a file. The state lives in the `ProviderScope`.',
      '`AsyncValue` has loading, value and error built in.',
      'Recipes can `watch` other recipes. Then everything that depends on them follows by itself.',
      '`watch` for drawing, `read` for buttons, `listen` for things that happen once.',
      'Always put something **new** into `state`. `state.add(x)` rings no bell.',
      '**Bloc** sends events and gets states. More to write, always the same pattern.',
    ],
    [
      ears,
      prints('dart', `import 'package:riverpod/riverpod.dart';

final n = Provider((ref) {
  print('cooking');
  return 7;
});

void main() {
  final scope = ProviderContainer();
  print('open');
  print(scope.read(n) + scope.read(n));
  scope.dispose();
}`, 'open\ncooking\n14', ['cooking\nopen\n14', 'open\ncooking\ncooking\n14', 'open\n14'], 'It is cooked only when somebody asks for it, and only once. The second one gets the same plate.'),
      pick('Which sentence about Riverpod is wrong?', ['The state lies in a global variable', 'A provider can watch other providers', 'In a test, a provider can be replaced', '`AsyncValue` knows that something is loading'], 'Only the recipe is global. The state lies in the `ProviderScope`.'),
      pick('`state.sort()` in a Notifier: the list is sorted, but the screen stays the same. Why?', ['It is still the same list. Riverpod only looks whether a new one has come', '`sort` only works with numbers', '`notifyListeners` is missing', 'The widget has no key'], '`state = [...state]..sort();` makes a new one.'),
      match('Which tool uses which word?', { provider: '`notifyListeners()`', Riverpod: '`ref.watch`', Bloc: '`emit`', setState: '`State`' }, 'Four bells, one idea.'),
    ],
  ),
  /* --------------------------------------------------------- Lab 1 */
  lab(
    'One star',
    'The first version of Padala was written by somebody’s cousin. It has 1.3 stars. You read the reviews, and repair one after the other.',
    note(
      'What people write',
      'A review with one star hurts, but it is the most honest test that exists. Nobody writes “there is a race condition in your refresh”. They write what they **see**. Your job is to translate.',
      table(['Stars', 'Review'], ['★', '“It says NO NETWORK but I am watching videos!!”'], ['★', '“turns and turns and turns”'], ['★★', '“nice but throws me out every few days”'], ['★', '“I see the parcels of my SISTER?”'], ['★', '“since yesterday it is only white”'], ['★', '“ordered once, came twice, paid twice”']),
      'Six reviews, six causes. Do not begin with the code. Begin with the question: what must have happened so that somebody sees **exactly this**?',
    ),
    pick('“It says NO NETWORK but I am watching videos!!” You find this in the code. What has probably happened?', ['Something else went wrong, perhaps a 500, and every error becomes the same sentence', 'The phone has two networks', 'Videos need less network than parcels', 'The person is lying'], '`catch (_)` catches **everything**: no network, but also a broken answer and a typing mistake of your own. The sentence is a guess.', raw('dart', `try {
  parcels = await api.all();
} catch (_) {
  problem = 'No network';
}`)),
    fillraw('Repair it: only a real network error is called one.', 'dart', `try {
  parcels = await api.all();
} on [[SocketException|FormatException]] {
  problem = 'No network. Are you in the elevator?';
} on ApiException catch (e) {
  problem = e.status >= [[500|400]]
      ? 'Something is broken at our place.'
      : e.message;
} catch (e, stack) {
  problem = 'That did not work.';
  [[reportError|print]](e, stack);
}`, 'The last one is for everything that you have not thought of. And that has to be **reported** to you, otherwise the next thing that you hear of it is a review. More about that in class 16.', { style: true }),
    pick('“turns and turns and turns”. The app shows a wheel, and nothing else, for minutes. What is missing?', ['A time limit for the request', 'A bigger wheel', 'A faster phone', '`setState` at the beginning'], 'In a tunnel, a connection often does not break. It simply falls silent. Without `.timeout(…)`, the app waits politely for ever.'),
    fillraw('Repair both: the time limit, and the wheel that stays when an error comes.', 'dart', `Future<void> load() async {
  setState(() => loading = true);
  try {
    parcels = await fetchParcels().[[timeout|delayed]](
      const Duration(seconds: 8),
    );
  } catch (e) {
    problem = explain(e);
  } [[finally|then]] {
    if ([[mounted|loading]]) setState(() => loading = false);
  }
}`, 'Three things: a limit, `finally`, and the question whether the page still exists after eight seconds.', { style: true }),
    pick('“nice but throws me out every few days”. The refresh token lives for 30 days. It only happens to people who open the app in the morning, and never to you at your desk. What is it?', ['Several requests fail at the same time, and each one fetches a new ticket', 'The password is too short', 'The phone deletes the safe during the night', 'The server is restarted every night'], 'In the morning, the short ticket has run out, and the start page asks three things at once. At your desk, you never pause for 15 minutes. That is why nobody has ever seen it.'),
    pick('“I see the parcels of my SISTER?” They share one phone. Which line is missing in `signOut`?', ['`repository.clear();`', '`await api.all();`', '`setState(() {});`', '`Navigator.pop(context);`'], 'The ticket was gone, but the list was still in the memory. Whoever signs in next sees it until the new one is there.', raw('dart', `Future<void> signOut() async {
  await safe.deleteAll();
  who = Who.out;
  notifyListeners();
}`)),
    note(
      '“since yesterday it is only white”',
      'Yesterday nobody has touched the app. So look at what has changed **around** it. Kuya Jun says: “On the server, there is a new status now, `returned`. Great thing.”',
      raw('dart', `final status = Status.values.byName(
  j['status'] as String,
);`),
      'One single parcel with an unknown word, and `fromJson` throws an error. For the whole list. On all phones, at the same time.',
      careful('You cannot repair this quickly. A new app needs days until most people have it. So today, the **server** is repaired: it only sends the new word to apps that know it. The app says in a header which version it is.'),
    ),
    fillraw('And in the next version of the app: whoever does not know a word does not fall over. And one broken parcel does not take the others with it.', 'dart', `enum Status { waiting, delivered, unknown }

Status statusOf(Object? name) =>
    Status.values.asNameMap()[name] [[??|==]] Status.unknown;

List<T> each<T>(List<dynamic> list, T Function(dynamic) read) {
  final out = <T>[];
  for (final j in list) {
    try {
      out.add(read(j));
    } catch (e) {
      print('skipped: $j');
      [[continue|rethrow]];
    }
  }
  return out;
}

void main() {
  final list = [
    {'id': 1, 'status': 'returned'},
    {'id': null, 'status': 'waiting'},
    {'id': 3, 'status': 'delivered'},
  ];
  final all = each(list, (j) => (j['id'] as int, statusOf(j['status'])));
  print(all);
}`, 'Nine parcels and a hint are better than a white page. But never skip in silence: whatever is skipped has to be reported.', { out: 'skipped: {id: null, status: waiting}\n[(1, Status.unknown), (3, Status.delivered)]' }),
    order('“ordered once, came twice, paid twice”. What has happened?', ['Mika taps “Order” in the elevator', 'The order arrives at the server', 'The answer does not come back', 'The app says: that did not work', 'Mika taps once more', 'A second order arrives'], 'Nobody has done anything wrong, not even the server. A key that belongs to the order, and not to the tap, would have saved it.'),
    fillraw('The key is made with the draft, not with the attempt.', 'dart', `class Draft {
  Draft(this.item) : key = [[_next()|item]];
  final String item;
  final String key;

  static int _n = 0;
  static String _next() => 'k\${++_n}';
}

void main() {
  final server = <String, int>{};
  int order(Draft d) => server.[[putIfAbsent|update]](d.key, () => server.length + 1);

  final jersey = Draft('Jersey');
  print(order(jersey));
  print(order(jersey));
  print(order(Draft('Jersey')));
}`, 'The same draft: the same number. And if Mika really wants two jerseys, she fills in the form a second time, and gets a new key. With the name as the key, she could never order twice.', { out: '1\n1\n2' }),
    note(
      'Three weeks later',
      'The app now has 4.4 stars. Not because it can do more. It can do exactly the same things as before, only also in the elevator.',
      list('Say what is true, not what you guess', 'Everything that waits has a limit', 'Everything that runs twice is asked: may it?', 'Whoever signs out leaves nothing behind', 'The server may add, but not surprise'),
      'And answer the reviews, the angry ones first. “Thank you. That was our mistake, it is repaired since version 1.4” has turned many one stars into five.',
    ),
  ),
];
