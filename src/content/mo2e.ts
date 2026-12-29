/** Advanced Mobile Programming, fifth part: smooth, tested, signed, and out into the stores. */
import { bar, btn, item, phones, tx } from './phone.ts';
import { frames, icon } from './toys/hand.ts';
import { careful, cli, fillraw, graph, lesson, linux, list, match, note, one, order, pick, prints, raw, sort, steps, table, value, type Maker } from './types.ts';

/* ----------------------------------------------------------- questions */

const lost: Maker = (r) => {
  const [hz, ms] = one(r, [[60, 100], [60, 200], [60, 300], [120, 100], [120, 200], [90, 100]] as const);
  return value(`The screen shows ${hz} pictures per second. For ${ms} milliseconds, your code does something else. How many pictures are missing?`, (hz * ms) / 1000, `${hz} × ${ms} ÷ 1000. ${ms >= 200 ? 'Everybody sees that: the list hangs under the finger.' : 'One notices it as a small jerk.'}`);
};
const pumps: Maker = (r) => {
  const all = [
    ['A button was tapped, and `setState` should now be visible', '`await tester.pump()`', 'One new picture is enough.'],
    ['A page slides in, and the test should go on when it is there', '`await tester.pumpAndSettle()`', 'It draws until nothing moves any more.'],
    ['The search waits 300 milliseconds after the last letter', '`await tester.pump(const Duration(milliseconds: 300))`', 'In a test, the clock belongs to you. It jumps, and nobody waits.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. What do you write in a widget test?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right), '`sleep(const Duration(seconds: 1))`'], why);
};
const number: Maker = (r) => {
  const [a, b, c] = [one(r, [1, 2]), one(r, [2, 3, 4]), one(r, [1, 2, 5])];
  const n = one(r, [17, 23, 41]);
  const all = [
    ['A crash was repaired, nothing else', `${a}.${b}.${c + 1}+${n + 1}`, 'A repair counts at the end.'],
    ['There is a new page with statistics', `${a}.${b + 1}.0+${n + 1}`, 'Something new counts in the middle, and the last one begins at 0 again.'],
    ['Everything looks different, and the old login does not work any more', `${a + 1}.0.0+${n + 1}`, 'Something big that people have to know about.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`In the store there is \`${a}.${b}.${c}+${n}\`. ${what}. What is the next version called?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right), `${a}.${b}.${c + 1}+${n}`], `${why} And the number behind the plus always has to go up. The store only looks at that one.`);
};
const share: Maker = (r) => {
  const people = one(r, [2000, 4000, 10000]);
  const pct = one(r, [5, 10, 20]);
  const bad = one(r, [2, 5]);
  const seen = (people * pct) / 100;
  return value(`${people.toLocaleString('en')} people have the app. The new version goes to ${pct} percent of them first, and it crashes for ${bad} percent of those. How many people are annoyed when you stop it now?`, (seen * bad) / 100, `${pct} percent of ${people.toLocaleString('en')} are ${seen}, and ${bad} percent of them are ${(seen * bad) / 100}. If it had gone to everybody at once: ${(people * bad) / 100}.`);
};

export const MO2E = [
  /* ------------------------------------------------------------ 13 */
  lesson(
    'Sixteen milliseconds',
    'understand why an app jerks, measure it instead of guessing, and move heavy work out of the way',
    [
      note(
        'A flip book',
        'A screen that moves is a flip book: 60 pictures per second, on good phones 120. For each picture, your app has **16.7 milliseconds**, or only 8.3. If one is not finished in time, the old one is shown once more. One such picture nobody notices. Five in a row feel like a stone in the shoe.',
        frames,
        'Flutter works with two hands: the **UI thread** runs your Dart, that is `build` and layout. The **raster thread** paints. Both have to be finished in time, each for itself.',
      ),
      value('A screen with 90 pictures per second. How many milliseconds are there for each one? (one digit behind the point)', ['11.1', '11.11', '11'], '1000 ÷ 90. The better the phone, the less time you have. That is why an app can stutter on an expensive phone and be smooth on a cheap one.'),
      note(
        'Do not guess. Measure.',
        'Everybody has an opinion about what is slow, and nearly everybody is wrong. So first measure, and do it right:',
        steps('On a **real** phone, and take the cheapest one that you can find', 'With `flutter run --profile`. In debug mode, every app is slow, and that means nothing', 'Open the DevTools, page “Performance”, and scroll the list', 'Look at the red bars. Is it the UI, or the raster?', 'Change **one** thing, and measure again'),
        table(['The UI is red', 'The raster is red'], ['too much in `build`', 'big blurred shadows'], ['a list without `builder`', 'half transparent things over everything'], ['JSON, sorting, computing', 'photos in full size']),
      ),
      order('The list jerks. What do you do?', ['Start it with `--profile` on a cheap phone', 'Scroll, and look at the bars in the DevTools', 'Find the one thing that takes the longest', 'Change only this one thing', 'Measure again, and compare'], 'Whoever changes five things at once does not know afterwards which one it was. Often one of them has even made it worse.'),
      note(
        'Build less',
        'You know from the first subject: `setState` builds everything below it anew. So bring the state **down**, close to what really changes, and leave the rest alone. Three tools:',
        raw('dart', `ListenableBuilder(
  listenable: clock,
  builder: (context, child) => Row(
    children: [
      Text(clock.time),
      child!,
    ],
  ),
  child: const BigMap(),
)`),
        list('`const`: this widget never changes, so it is skipped', 'The `child` above: the map is built **once** and handed in, although the clock ticks every second', '`context.select((TourStore t) => t.waiting)`: only when this one number changes, not with everything that the store does'),
      ),
      fillraw('The clock ticks every second. The parcel list below it should not be built again each time.', 'dart', `class TourPage extends StatelessWidget {
  const TourPage({super.key});

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: clock,
    [[child|builder]]: [[const|new]] ParcelPage(),
    builder: (context, child) => Column(
      children: [
        Text(clock.time),
        Expanded(child: [[child!|const ParcelPage()]]),
      ],
    ),
  );
}`, 'What does not depend on the clock is made outside, once, and only put in. A `const` in the builder would also have helped here. But as soon as it needs a value, only `child` works.', { style: true }),
      note(
        'Work for somebody else',
        'Two megabytes of JSON have arrived. `jsonDecode` needs 40 milliseconds for them on a cheap phone. `await` does not help, because nobody is waiting. Somebody is **working**, and it is the same one who should be drawing.',
        'For that there are **isolates**: a second worker with a head of his own. He shares nothing with you. You hand him something, and he hands something back:',
        raw('dart', `import 'dart:isolate';

int sum(int n) {
  var s = 0;
  for (var i = 1; i <= n; i++) {
    s += i;
  }
  return s;
}

Future<void> main() async {
  final later = Isolate.run(() => sum(1000000));
  print('The screen goes on.');
  print(await later);
}`, { out: 'The screen goes on.\n500000500000' }),
        'In Flutter you often read `compute(parse, body)`. That is the same thing with an older name.',
        careful('Hiring somebody also costs time, a few milliseconds, because everything has to be copied over. For ten parcels it is slower. Rule of thumb: only for things that take longer than one picture.'),
      ),
      sort('Does it need an isolate?', { 'Yes, somebody has to compute': ['unpack 5 MB of JSON', 'make a photo smaller', 'search 200,000 lines'], 'No, one only waits': ['a request to the server', 'a timer', 'reading from the safe'] }, 'Waiting costs nothing. While the network is working, your app can draw as much as it likes.'),
      note(
        'Lists, once more',
        'Nine out of ten stuttering apps stutter in a list. Go through these four:',
        table(['Look for', 'Why'], ['`ListView.builder`', 'only builds what can be seen'], ['`itemExtent: 72`', 'if all lines are equally high, nobody has to measure them'], ['`cacheWidth` for photos', 'a photo of 4000 pixels in a circle of 40 pixels eats 48 MB'], ['no `shrinkWrap: true` in long lists', 'with it, **all** lines are built, only to find out how long the list is']),
      ),
      pick('A list of 2,000 parcels stands in a `Column`, and somebody has written `shrinkWrap: true` because of an error. Now the page takes three seconds to open. Why?', ['All 2,000 lines are built, in order to know the height', 'The error is still there, only hidden', '`shrinkWrap` makes the pictures smaller', 'A `Column` can only have 100 children'], 'The right medicine against this error was `Expanded` around the list. You know that from the class about lists.'),
      note(
        'The first second',
        'Between the tap on the icon and the first picture, people decide whether an app is “slow”. Look into your `main`:',
        raw('dart', `// 1.4 seconds: one after the other
await Firebase.initializeApp();
await loadSettings();
await openDatabaseFile();
await loadTour();
runApp(const PadalaApp());`),
        raw('dart', `// 0.5 seconds: together, and the tour later
await Future.wait([
  Firebase.initializeApp(),
  loadSettings(),
  openDatabaseFile(),
]);
runApp(const PadalaApp());
unawaited(loadTour());`),
        'Only what the first picture really needs belongs in front of `runApp`. Everything else can come while somebody is already looking at something.',
      ),
      value('Firebase 300 ms, settings 100 ms, database 200 ms. All three start together. After how many milliseconds does `Future.wait` go on?', 300, 'The slowest one decides. One after the other, it would have been 600.'),
    ],
    [
      '16.7 milliseconds per picture, 8.3 at 120. If one is late, the old one is shown once more.',
      'Two threads: the UI thread runs your Dart, the raster thread paints.',
      'Measure with `--profile`, on a real, cheap phone. Debug says nothing.',
      'Bring the state down. `const`, `child`, `select`: do not build what does not change.',
      'Waiting is harmless, **computing** is not. Heavy computing goes into an isolate.',
      'In front of `runApp` stands only what the first picture needs, and at the same time.',
    ],
    [
      lost,
      pick('Loading takes four seconds because the server is slow. Does an isolate help?', ['No. The app only waits, and that costs nothing', 'Yes, then it only takes two', 'Yes, but only on Android', 'Only with 120 pictures per second'], 'An isolate helps with computing. Against a slow server, only a faster server helps, or a list from yesterday.'),
      prints('dart', `Future<int> after(int ms) =>
    Future.delayed(Duration(milliseconds: ms), () => ms);

Future<void> main() async {
  final watch = Stopwatch()..start();
  await Future.wait([after(60), after(20), after(40)]);
  print(watch.elapsedMilliseconds < 100 ? 'together' : 'in a row');
}`, 'together', ['in a row', 'true', '120'], 'About 60 milliseconds, not 120. All three were started before anybody waited.'),
      pick('The app is slow with `flutter run`, on the cable. What do you do first?', ['Try the same with `--profile`', 'Put everything into isolates', 'Throw out all animations', 'Buy a better phone'], 'In debug mode, thousands of checks run along. Many “slow” apps are only being looked at in the wrong mode.'),
      match('What is it for?', { 'const': 'never build it again', 'Isolate.run': 'somebody else computes', 'cacheWidth': 'small photos in the memory', 'itemExtent': 'nobody has to measure the lines' }, 'And in front of all of them stands: measure.'),
    ],
  ),
  /* ------------------------------------------------------------ 14 */
  lesson(
    'The robot with the thumb',
    'test the parts that talk to the outside, tap through pages by machine, and let all of it run with every push',
    [
      note(
        'What was that again?',
        'In the first subject, you have written two kinds of tests: small ones for the thinking part, and one that taps. Now your app talks to a server, a safe, a database, and a clock. None of them belongs into a test. So you need people who **pretend**.',
        table(['Test', 'How many', 'Time'], ['one class (unit)', 'hundreds', '1 ms'], ['a page (widget)', 'dozens', '0.5 s'], ['the whole app (integration)', 'five', '1 min']),
        'That you have handed everything in through the constructor, in class 3, pays off today.',
      ),
      note(
        'A server that is none',
        'The package `http` brings one along, `MockClient`. You write a function, and it is the whole internet:',
        raw('dart', `import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

Future<int> count(http.Client client) async {
  final res = await client.get(Uri.parse('https://x.example/parcels'));
  if (res.statusCode != 200) throw Exception('\${res.statusCode}');
  return (jsonDecode(res.body) as List).length;
}

Future<void> main() async {
  final good = MockClient(
    (req) async => http.Response('[{"id":1},{"id":2}]', 200),
  );
  final broken = MockClient((req) async => http.Response('oh no', 500));

  print(await count(good));
  await count(broken).catchError((e) {
    print(e);
    return 0;
  });
}`, { out: '2\nException: 500' }),
        'No network, no server, no waiting. And above all, you can make things happen that never happen on your desk: a 500, nonsense instead of JSON, an answer after nine seconds.',
      ),
      fillraw('Two tests for the `ParcelApi` from class 3.', 'dart', `import 'package:flutter_test/flutter_test.dart';

ParcelApi apiThatSays(String body, int status) => ParcelApi(
  [[MockClient|http.Client]]((req) async => http.Response(body, status)),
  Uri.parse('https://padala.example'),
);

void main() {
  test('reads all parcels', () async {
    final api = apiThatSays('[]', 200);
    expect(await api.all(), [[isEmpty|isNull]]);
  });

  test('a 404 becomes an ApiException', () {
    final api = apiThatSays('{"error":"gone"}', 404);
    expect(api.move(9, Status.delivered), [[throwsA|equals]](isA<ApiException>()));
  });
}`, '`throwsA` waits for the `Future` and looks whether it goes wrong in the right way. A test for an error is worth as much as one for success.', { style: true }),
      note(
        'A clock that you hold in your hand',
        'You want to know whether the app gives up after eight seconds. Do you want to wait eight seconds for that, with every test? With `fakeAsync`, time runs when **you** say so:',
        raw('dart', `import 'dart:async';
import 'package:fake_async/fake_async.dart';

void main() {
  fakeAsync((time) {
    var said = 'waiting';
    Completer<void>()
        .future
        .timeout(const Duration(seconds: 8))
        .catchError((_) => said = 'Nobody answers.');

    time.elapse(const Duration(seconds: 7));
    print(said);
    time.elapse(const Duration(seconds: 1));
    print(said);
  });
}`, { out: 'waiting\nNobody answers.' }),
        'The whole thing took one millisecond. In widget tests, this clock is built in: `tester.pump(const Duration(seconds: 8))`.',
      ),
      note(
        'A thumb for the page',
        'For the page, you do not even need a pretended network. It only knows the repository, so you hand it one that knows two parcels, or none, or only errors:',
        raw('dart', `class FakeRepository implements ParcelRepository {
  FakeRepository(this.parcels, {this.fails = false});
  List<Parcel> parcels;
  bool fails;

  @override
  Future<List<Parcel>> all({bool fresh = false}) async {
    if (fails) throw const SocketException('');
    return parcels;
  }

  @override
  dynamic noSuchMethod(Invocation i) => super.noSuchMethod(i);
}`),
        '`noSuchMethod` says: everything else is not needed here. If a test calls it after all, there is a loud error.',
        raw('dart', `testWidgets('no network, then try again', (tester) async {
  final repository = FakeRepository([parcel], fails: true);
  await tester.pumpWidget(appWith(repository));
  await tester.pumpAndSettle();
  expect(find.textContaining('No network'), findsOneWidget);

  repository.fails = false;
  await tester.tap(find.text('Try again'));
  await tester.pumpAndSettle();
  expect(find.text('Mika'), findsOneWidget);
});`),
        'Read it aloud. It is the story of Kuya Jun in the elevator. The best tests are stories that somebody has really lived through.',
      ),
      fillraw('The search waits 300 milliseconds, and asks only once.', 'dart', `testWidgets('types three letters, asks once', (tester) async {
  var asked = 0;
  await tester.pumpWidget(searchPage(onAsk: () => asked++));

  for (final t in ['m', 'ma', 'man']) {
    await tester.[[enterText|tap]](find.byType(TextField), t);
    await tester.pump(const Duration(milliseconds: 100));
  }
  expect(asked, [[0|3]]);

  await tester.pump(const Duration(milliseconds: [[300|30]]));
  expect(asked, 1);
});`, 'After the last letter, 100 milliseconds have passed, so nobody has asked yet. Then 300 more, and exactly one question goes out.', { style: true }),
      pick('On the page, a loading wheel is turning, and `pumpAndSettle` runs into a timeout. Why?', ['The wheel never stops turning, so it never settles', 'The test has found a mistake in Flutter', 'The page is too big', 'It only works with `--profile`'], '`pumpAndSettle` draws until nothing moves any more. Take `pump()` once or twice, as long as something is turning.'),
      note(
        'A photo as a witness',
        'Ma’am Ibon sees two pixels from the other end of the room. A machine can do that too. A **golden test** takes a picture of a widget and compares it with the one from last time:',
        raw('dart', `testWidgets('the card looks like yesterday', (tester) async {
  await tester.pumpWidget(cardOf(parcel));
  await expectLater(
    find.byType(ParcelCard),
    matchesGoldenFile('goldens/parcel_card.png'),
  );
});`),
        'The first picture is made with `flutter test --update-goldens`. After that, every change turns red, until you say: this is on purpose. Good for buttons and cards that nobody should change by accident. Bad for whole pages, because then something is always red.',
        careful('Letters are drawn a little differently on Windows, Mac and Linux. So make the pictures in one place, best on the server that also checks them.'),
      ),
      note(
        'The whole app, on a real phone',
        'And at the very end a few tests that start everything, with a real server for testing. They are slow and touchy, so only for what must never break:',
        raw('dart', `import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:rider/main.dart' as app;

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('sign in and deliver', (tester) async {
    app.main();
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const Key('name')), 'jun');
    await tester.tap(find.text('Sign in'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Deliver').first);
    await tester.pumpAndSettle();
    expect(find.text('✓'), findsOneWidget);
  });
}`, { file: 'integration_test/app_test.dart' }),
        raw('sh', 'flutter test integration_test'),
      ),
      sort('Which kind of test?', { 'One class': ['is 1.10 newer than 1.9?', 'a 404 becomes an ApiException', 'the drawer keeps the order'], 'A page': ['“No network” appears, with a button', 'the button is gray while saving'], 'The whole app': ['sign in, deliver, sign out'] }, 'Always take the smallest one that can find the mistake.'),
      note(
        'With every push',
        'You know GitHub Actions. For Flutter, it looks like this:',
        raw('yaml', `name: check
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          cache: true
      - run: flutter pub get
      - run: dart format --set-exit-if-changed .
      - run: flutter analyze
      - run: flutter test`, { file: '.github/workflows/check.yml' }),
        '`flutter analyze` is the cheapest test that there is. It finds forgotten `await`s and closed doors in two seconds, and you did not have to write anything for it.',
      ),
      order('What runs first, so that you hear of a mistake as early as possible?', ['`dart format`, one second', '`flutter analyze`, a few seconds', 'the tests for classes and pages, one minute', 'building the app, five minutes', 'the tests on a real phone, ten minutes'], 'The fast ones first. Nobody should wait ten minutes in order to hear that a comma is missing.'),
    ],
    [
      'Server, safe, database and clock do not belong into a test. Hand in somebody who pretends.',
      '`MockClient` is the whole internet in one function, also with 500 and nonsense.',
      'In a test, time runs when you say so: `pump(duration)` or `fakeAsync`.',
      'A fake repository makes “no network” possible at the touch of a button. Test what never happens at your desk.',
      '`pump` draws one picture, `pumpAndSettle` until nothing moves. With a turning wheel, that is never.',
      'Golden tests compare pictures. A few tests on a real phone for what must never break.',
      '`format`, `analyze`, `test`: with every push, the fast ones first.',
    ],
    [
      pumps,
      pick('Why is the time limit of eight seconds not tested with `await Future.delayed(Duration(seconds: 8))`?', ['Because then every run takes eight seconds longer. Fake time does the same at once', 'Because `delayed` does not work in tests', 'Because eight is too much for a test', 'Because the server would notice it'], 'And with twenty such tests, nobody would start them any more.'),
      match('Who pretends?', { 'MockClient': 'the internet', 'a fake repository': 'where the parcels come from', 'fakeAsync': 'the clock', 'a golden file': 'the eyes of yesterday' }, 'All of them have one thing in common: they do what you say, and always the same.'),
      pick('A golden test is red after you have changed the font. What do you do?', ['Look at both pictures, and if it was on purpose, update them', 'Delete the test', 'Take the old font again', 'Run it until it is green'], 'Red only means: it looks different than yesterday. Whether that is good, a human being has to decide.'),
      pick('Which of these mistakes does no test find?', ['Nobody understands what the button is for', 'The list is empty after signing in', 'The total is wrong by one centavo', 'The app crashes without network'], 'For that you have to put the phone into somebody’s hand and be quiet. You know that from the subject about people and computers.'),
    ],
  ),
  /* ------------------------------------------------------------ 15 */
  lesson(
    'A name, an icon, a key',
    'turn a project into an app that one can install: with its own name, its own face, and a signature',
    [
      note(
        'Three ways to run',
        'What you have been starting on the cable all the time is a workshop with open walls. Tools lie around, everything can be exchanged, and it is slow. People do not get that:',
        table(['Mode', 'For'], ['debug', 'you. Hot reload, all checks, slow'], ['profile', 'measuring. Fast, but the DevTools can look in'], ['release', 'everybody else. Small, fast, closed']),
        raw('sh', 'flutter build apk --release\n# build/app/outputs/flutter-apk/app-release.apk'),
        'In release mode, Dart is translated into machine code for the phone. Everything in `assert(…)` is gone, and so is what stands behind `if (kDebugMode)`. That is why you should install the finished app on a **real** phone and use it for a day before anybody else does.',
      ),
      note(
        'The name that is for ever',
        'An app has two names. The one below the icon can be changed every week. The other one is its **ID**, and with it the phone, the store and Google recognize the app for ever:',
        raw('kotlin', `android {
    namespace = "ph.padala.rider"

    defaultConfig {
        applicationId = "ph.padala.rider"
    }
}`, { file: 'android/app/build.gradle.kts' }),
        list('It is an address backwards: country or domain, company, app', '`com.example.…` is refused by the store, and thousands of people try it every year', 'After the first release, you can **never** change it. A new ID is a new app, without reviews and without users'),
        'So say it at the beginning: `flutter create --org ph.padala rider`. The name below the icon stands in `AndroidManifest.xml`, as `android:label`. More than about twelve letters are cut off.',
      ),
      pick('After a year, the company is called differently. What can you change without losing the users?', ['The name below the icon, but not the application ID', 'Both', 'Only the ID', 'Neither of them'], 'Many famous apps still have the old name of their company in their ID. Nobody sees it.'),
      note(
        'The number',
        'In `pubspec.yaml` there is one line, and it contains two numbers:',
        raw('yaml', 'version: 1.4.2+17'),
        table(['Part', 'For whom'], ['1.4.2', 'for people'], ['17', 'for the machine. It has to go up **every time**']),
        'The store never looks at the first one. If you upload 1.5.0+17 and 17 was already there, it refuses it. And a phone does not install an app with a smaller number over one with a bigger one. That is why you cannot go back so easily.',
      ),
      fillraw('Is there something newer? Compare versions like a human being, not like a dictionary.', 'dart', `bool older(String mine, String theirs) {
  final a = mine.split('.').map(int.parse).toList();
  final b = theirs.split('.').map(int.parse).toList();
  for (var i = 0; i < 3; i++) {
    if (a[i] != b[i]) return a[i] [[<|>]] b[i];
  }
  return [[false|true]];
}

void main() {
  print(older('1.9.0', '1.10.0'));
  print(older('2.0.0', '1.99.9'));
  print(older('1.4.2', '1.4.2'));
  print('1.9.0'.compareTo('1.10.0') < 0);
}`, 'As texts, “1.9” comes behind “1.10”, because 9 is bigger than 1. That is what the last line shows. This mistake has already made real apps believe that they are up to date.', { out: 'true\nfalse\nfalse\nfalse' }),
      note(
        'The face',
        'The blue icon with the F of Flutter tells everybody: somebody was in a hurry here. An icon consists of two layers, a background and a drawing. And each phone cuts it differently:',
        icon,
        'You draw **one** picture of 1024 × 1024 pixels, and the package `flutter_launcher_icons` makes all sizes out of it:',
        raw('yaml', `flutter_launcher_icons:
  android: true
  ios: true
  image_path: assets/icon.png
  adaptive_icon_background: "#22418F"
  adaptive_icon_foreground: assets/icon_front.png
  adaptive_icon_monochrome: assets/icon_line.png`, { file: 'pubspec.yaml' }),
        'The last line is for phones on which all icons have the color of the wallpaper. For the picture while starting, there is `flutter_native_splash`.',
      ),
      note(
        'The key',
        'Android only installs apps that are **signed**. The signature does not say that the app is good. It says: this update comes from the same person as the last one. For that, you make a key, once in the life of your app:',
        raw('sh', `keytool -genkeypair -v \\
  -keystore ~/keys/padala.jks \\
  -keyalg RSA -keysize 2048 \\
  -validity 10000 -alias upload`),
        'Gradle has to know where it is. The passwords stand in a file of their own:',
        raw('conf', `storeFile=/home/ana/keys/padala.jks
storePassword=…
keyAlias=upload
keyPassword=…`, { file: 'android/key.properties' }),
        raw('kotlin', `import java.util.Properties

val key = Properties().apply {
    load(rootProject.file("key.properties").inputStream())
}

android {
    signingConfigs {
        create("release") {
            storeFile = file(key.getProperty("storeFile"))
            storePassword = key.getProperty("storePassword")
            keyAlias = key.getProperty("keyAlias")
            keyPassword = key.getProperty("keyPassword")
        }
    }
    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("release")
        }
    }
}`, { file: 'android/app/build.gradle.kts' }),
        careful('If you hand out APKs yourself and lose this key, nobody can ever update your app again. They would have to delete it, with all their data. So keep two copies in two places. If you use Google Play, Google keeps the real key, and you can have the upload key reset.'),
      ),
      cli('The key must not get into Git, never. Tell Git to ignore `android/key.properties` and every file that ends with `.jks`, and commit this.', linux({
        start: `git config --global user.name "Ana Reyes"
git config --global user.email ana@mail.example
mkdir -p rider/android rider/lib
cd rider
git init
echo "void main() {}" > lib/main.dart
echo "build/" > .gitignore
git add .
git commit -m "First version"
echo "storePassword=manggang-hilaw" > android/key.properties
echo "(the key)" > android/upload.jks`,
        goals: [
          ['Git does not see the passwords any more', 'cd ~/rider; git check-ignore android/key.properties', 'key\\.properties'],
          ['nor any key', 'cd ~/rider; git check-ignore android/upload.jks', 'upload\\.jks'],
          ['The rule itself is committed', 'cd ~/rider; git show HEAD:.gitignore', 'jks'],
          ['Both files are still there', 'ls ~/rider/android', 'key\\.properties\\s+upload\\.jks'],
        ],
        way: `git status
echo "android/key.properties" >> .gitignore
echo "*.jks" >> .gitignore
git status
git add .gitignore
git commit -m "Keep the key out of Git"`,
      }), 'If it was committed even once, `.gitignore` does not help any more. Then the key is burned, and you need a new one.'),
      note(
        'Two houses',
        'You do not want to test with real parcels. So there are two versions of the app: one for the test server, one for the real one. The differences stand in a file:',
        raw('json', '{\n  "API": "https://test.padala.example",\n  "NAME": "Padala Test"\n}', { file: 'env/test.json' }),
        raw('sh', 'flutter run --dart-define-from-file=env/test.json\nflutter build apk --dart-define-from-file=env/real.json'),
        'If both should live on one phone, next to each other, they need different IDs. For that, Android has **flavors**: `ph.padala.rider` and `ph.padala.rider.test`. Give the test one a red icon. Then nobody deletes the real parcels by accident.',
      ),
      note(
        'APK or AAB?',
        table(['', 'APK', 'AAB'], ['What is it?', 'the finished app, one can install it', 'a building kit for the store'], ['For', 'friends, your own page, GitHub', 'Google Play. There, nothing else is accepted'], ['Size', 'contains everything for all phones', 'each phone only gets its own part']),
        raw('sh', `flutter build appbundle
flutter build apk --split-per-abi`),
        'The second line makes three small APKs instead of a big one, for each kind of processor one. Nearly all phones of the last years need the one with `arm64-v8a`.',
        'And for iPhones? For that you need a Mac, or a rented one in the cloud, and an account with Apple. There is nothing like an APK that you simply hand to somebody. Your testers get the app through **TestFlight**.',
      ),
      note(
        'What everybody can read',
        'An APK is a ZIP file. Rename it, open it, and you see all pictures and texts. The code is machine code, but texts stay texts. In one minute, somebody finds every address and every key that you have hidden “well”.',
        raw('sh', `flutter build apk --obfuscate \\
  --split-debug-info=symbols/1.4.2`),
        '`--obfuscate` makes the names of your classes unreadable. That annoys curious people, and it does **not** protect a secret. And keep the folder `symbols`. Without it, a crash report later only says `aB.c: error in d`.',
      ),
      order('From the project to an app that one can hand over.', ['Raise the version, also the number behind the plus', 'Run all tests', 'Build it in release mode, with the right key and the right server', 'Install it on a real phone, over the old version', 'Use it for a day, also without network', 'Hand it out'], 'The fourth one is forgotten most often. On **your** phone, there has never been an old version with old data.'),
    ],
    [
      'debug is for you, release is for people. Try the finished app on a real phone.',
      'The application ID is for ever. `com.example` is refused.',
      '`1.4.2+17`: the front is for people, the number behind the plus for the machine. It has to go up every time.',
      'Your drawing has to fit into the inner two thirds of the icon.',
      'The key says: this update comes from the same person. Two copies, and never in Git.',
      'APK for handing out yourself, AAB for Google Play.',
      'An APK is a ZIP file. Everybody can read what is in it.',
    ],
    [
      number,
      pick('Kuya Jun gets the new APK from you and sees “App not installed”. On his phone is the version from your desk, in debug mode. What is it?', ['Both are signed with different keys', 'The APK is too new', 'His phone has too little memory', 'He has to restart the phone'], 'For Android, these are two people who claim to be the same one. He has to delete the old one first.'),
      pick('You have lost the key, and you hand out your APK yourself. What now?', ['Nobody can update any more. It has to be a new app with a new ID', 'Google sends you a copy', 'You make a new key with the same name', 'Android asks for the password instead'], 'That is why there are two copies in two places. Today, not tomorrow.'),
      sort('Where does it belong?', { 'Into Git': ['`pubspec.yaml`', '`env/test.json` with an address', 'the icon'], 'Never into Git': ['`padala.jks`', '`key.properties`', 'the service account of Firebase'] }, 'Ask yourself: what could somebody do with it who does not like me?'),
      pick('In release mode, the app shows a gray box instead of the page, in debug mode it was a red one with a text. Why?', ['The error is the same, but people should not see its text', 'Release mode has other mistakes', 'The screen is broken', 'Gray means that it is loading'], 'Look into the log, or start it with `--profile`. The text is only hidden, the mistake is real.'),
    ],
  ),
  /* ------------------------------------------------------------ 16 */
  lesson(
    'Into the store',
    'bring the app to people, tell the truth about it, and stay awake when something breaks',
    [
      note(
        'The ticket',
        'The last step has little to do with code, and it takes longer than you think. Plan **three weeks**, not one evening before the presentation:',
        table(['', 'Google Play', 'App Store'], ['Costs', '25 dollars, once', '99 dollars per year'], ['Before that', 'show who you are', 'show who you are'], ['New private accounts', '12 testers, 14 days', 'nothing like that'], ['Who looks at it', 'mostly machines, some days', 'people, one or two days']),
        'The line with the testers surprises everybody: if you have a new, private account, at least **twelve** people have to be registered for your closed test for fourteen days in a row, before you may even ask to publish it. If one leaves on day ten, the counting begins to wobble. So take fifteen. Classmates are made for this.',
      ),
      order('The way into Google Play, with a new private account.', ['Make the account, pay, show who you are', 'Upload an AAB for the closed test', 'Fifteen people register and install it', 'Fourteen days pass, and you repair what they find', 'Ask for the permission to publish', 'Send it to a small part of the people first'], 'Fourteen days cannot be bought. So begin with this **before** the app is finished.'),
      note(
        'The shop window',
        'People look at your page for about four seconds. In this time they see the icon, the name, and the first two pictures. Nobody reads the long text.',
        phones(
          ['', bar('Padala Rider'), tx('Deliveries, also without network', 'gray'), btn('Install'), item('4.4 ★', '312 reviews', ''), item('▭ ▭ ▭', 'pictures of the app', '')],
        ),
        list('Name: at most 30 characters. Short description: at most 80', 'The pictures show what somebody **gets**, not what he has to tap', 'No “best app”, no stars in the picture, no names of others. That leads to a refusal', 'If your people speak Tagalog or Bisaya, then write like that'),
      ),
      value('“Padala Rider: deliver parcels fast” would be a nice name. How many characters over the limit of 30 is it?', 5, 'It has 35. “Padala Rider: fast deliveries” has 29.'),
      note(
        'The honest page',
        'Before anybody sees your app, you fill in a long form. What it says there is a **promise**, and it is checked:',
        table(['Question', 'Padala Rider'], ['Which data do you collect?', 'name, e-mail, photos of parcels, exact place'], ['What for?', 'so that the app works. Not for advertising'], ['Do others get it?', 'no'], ['Is it encrypted on the way?', 'yes, https'], ['How does one delete it?', 'in the app, and on this web page']),
        'Also count what your **packages** collect: Crashlytics, advertising, statistics. “I do not collect anything” is wrong for most apps, and the people who built them are often the last to know.',
        'Besides, you need a **privacy policy**, a page on the web in normal words: what, why, how long, and how one gets rid of it. That is also what RA 10173 wants. An hour of work, and please do not copy it from somebody who sells shoes.',
      ),
      sort('Does Padala Rider have to say it?', { 'Yes': ['the exact place during the tour', 'photos of parcels', 'crash reports with the kind of phone'], 'No': ['the color theme, which stays on the phone', 'the letters in the outbox before they are sent'] }, 'What counts is what **leaves** the phone.'),
      note(
        'Not to everybody at once',
        'A store has several rooms. An app walks through them one after the other, and so does every update:',
        graph([['a', 'Internal\nup to 100 people', 0, 0], ['b', 'Closed test\ninvited people', 0, 1.5], ['c', 'Open test\neverybody who wants', 0, 3], ['d', 'Everybody\n5 % … 20 % … 100 %', 0, 4.5, 'gold']], [['a', 'b', ''], ['b', 'c', ''], ['c', 'd', '']]),
        'The last room has a door that opens slowly. First 5 percent of the people get the new version. If the crashes do not go up for two days, 20 percent, then all.',
        careful('In the store there is **no way back**. You can stop the distribution, but whoever has the broken version keeps it, until something newer comes. The medicine is always a new version with a higher number.'),
      ),
      pick('The new version crashes for one in twenty, and it is at 10 percent. What do you do first?', ['Stop the rollout, then repair it, then a higher number', 'Send it to 100 percent, so that all have the same one', 'Delete the app from the store', 'Wait whether it gets better'], 'Stopping takes ten seconds and protects 90 percent. Only then do you look for the mistake.'),
      note(
        'Hear it from the machine',
        'Of a hundred people whose app crashes, one writes to you. The other 99 delete it. So let the app report by itself, for example with **Crashlytics**:',
        raw('dart', `Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  final reports = FirebaseCrashlytics.instance;

  FlutterError.onError = reports.recordFlutterFatalError;
  PlatformDispatcher.instance.onError = (error, stack) {
    reports.recordError(error, stack, fatal: true);
    return true;
  };
  runApp(const PadalaApp());
}`),
        'Two doors: the first one for errors while drawing, the second one for everything else, also forgotten `Future`s. What comes out is a list: this error, 214 times, on 180 phones, since version 1.4.2, in `outbox.dart`, line 41.',
        list('Never put names, addresses or tickets into a report', 'Look at the number “people without a crash”. Above 99.5 percent you may sleep', 'A new error in the first hour after an update is always yours'),
      ),
      fillraw('Whoever has a version that is too old gets a friendly page. The server says which one is still good.', 'dart', `class _DoorState extends State<Door> {
  late final _tooOld = _ask();

  Future<bool> _ask() async {
    final info = await PackageInfo.fromPlatform();
    final theirs = await api.minimumVersion();
    return older(info.[[version|appName]], theirs);
  }

  @override
  Widget build(BuildContext context) => FutureBuilder(
    future: _tooOld,
    builder: (context, snap) => switch (snap) {
      AsyncSnapshot(data: [[true|false]]) => const PleaseUpdate(),
      _ => [[const ParcelPage()|const PleaseUpdate()]],
    },
  );
}`, 'If the question fails, for example without network, people may go on. Never lock anybody out because **your** server is asleep. And build this page into version 1.0. In an app that is already out there, you cannot add it any more.', { style: true }),
      note(
        'By itself',
        'After the third update by hand, you forget something. So let a machine do it. As soon as you push a tag, GitHub builds, signs and attaches the APK:',
        raw('yaml', `name: release
on:
  push:
    tags: ['v*']
jobs:
  apk:
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
      - run: flutter test
      - name: The key comes out of the safe
        env:
          KEY: \${{ secrets.KEY_JKS }}
          TEXT: \${{ secrets.KEY_PROPERTIES }}
        run: |
          echo "$KEY" | base64 -d > android/upload.jks
          echo "$TEXT" > android/key.properties
      - run: flutter build apk --release
      - run: gh release create "$GITHUB_REF_NAME" build/app/outputs/flutter-apk/app-release.apk --generate-notes
        env:
          GH_TOKEN: \${{ github.token }}`, { file: '.github/workflows/release.yml' }),
        'The key lies in the **secrets** of the repository, as text (`base64`), and only exists on the machine for five minutes. In `KEY_PROPERTIES`, the path is `../upload.jks`, seen from the folder `app`. By the way: the app that you are holding in your hand right now was built in just this way, only with other tools.',
      ),
      note(
        'Without a store',
        'You may also hand out the APK yourself: on your own page, on GitHub, over a cable. Nobody has to ask anybody. The phone warns, and the person has to agree.',
        'But this is changing at the moment. Google wants to know who is behind **every** app, also behind those that do not come from the store. It began at the end of September 2026, with the big app stores in four countries. In 2027, it is to be true everywhere, and for all apps. For students there is a small account: free, without an ID, for up to 20 devices. And whoever really wants to can still install unknown apps, only with more steps in between.',
        table(['Way', 'Good for'], ['Google Play', 'everybody, with updates by themselves'], ['Internal test', 'your team, up to 100, within minutes'], ['APK by yourself', 'a capstone, a shop with five phones'], ['The web', 'when an app is not needed at all']),
      ),
      match('What does the store say, and what was the reason?', { '“Package name not allowed”': 'an ID with “example” in it', '“Version code already used”': 'the number behind the plus', '“Missing privacy policy”': 'the page on the web', '“Permission not explained”': 'the place in the background' }, 'Read the mail to the end. Mostly it says exactly what is missing. Repair it, answer politely, and send it again.'),
      note(
        'And then?',
        'An app is not finished when it is in the store. It is **born**. Every year, both stores raise the lowest version for which you have to build. Whoever does nothing for two years disappears.',
        steps('Once a week: crashes and reviews', 'Once a month: `flutter pub outdated`, and one small update', 'Once a year: the new Android and the new iOS, before the store demands it', 'And if you do not want to any more: say so, let people take their data along, and switch it off decently'),
      ),
    ],
    [
      'Plan three weeks. New private accounts need twelve testers for fourteen days.',
      'What you say about data is a promise. Also count what your packages collect.',
      'First a few, then everybody: internal, closed, open, 5 percent, 100 percent.',
      'There is no way back. The medicine is a new version with a higher number.',
      'Let the app report its crashes itself, without names and tickets.',
      'Build “please update” into the very first version.',
      'A tag, and a machine builds and signs. The key lies in the secrets.',
    ],
    [
      share,
      pick('Your account is new and private. You have eleven testers for fourteen days. What does Google say?', ['You may not ask for publishing yet', 'You may publish, but only in one country', 'Eleven are enough if they are active', 'You have to pay 25 dollars again'], 'At least twelve, for fourteen days in a row.'),
      pick('Your app only uses Crashlytics, nothing else. Do you have to declare something?', ['Yes: crash reports with data about the phone leave it', 'No, crashes are no data', 'Only if somebody asks', 'No, Google already knows it'], 'What a package sends is also sent by your app.'),
      pick('Why should “please update” already be in version 1.0?', ['An old app can only do what was built into it at that time', 'Because the store demands it', 'Because it looks professional', 'Because otherwise nobody updates'], 'You cannot repair anything in an app that is lying on somebody’s phone. You can only have thought of it in time.'),
      sort('What do you do how often?', { 'Every week': ['look at crashes', 'answer reviews'], 'Every update': ['raise the number behind the plus', 'install it over the old version'], 'Every year': ['build for the new Android'] }, 'Put it into the calendar. Nobody remembers it by himself.'),
    ],
  ),
];
