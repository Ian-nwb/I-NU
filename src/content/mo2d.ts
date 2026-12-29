/** Advanced Mobile Programming, fourth part: camera, place, sensors, notifications. */
import { handy } from './padala.ts';
import { across, bar, btn, icon, item, phones, tx } from './phone.ts';
import { shake, walk } from './toys/hand.ts';
import { careful, feel, fillraw, graph, lesson, list, match, note, one, order, pick, prints, raw, served, sort, table, value, type Maker } from './types.ts';

/* ----------------------------------------------------------- questions */

const rights: Maker = (r) => {
  const all = [
    ['A message with the code for signing in should be shown as a notification', 'Notifications, asked when the first parcel is ordered', 'Only then does somebody see what it is good for.'],
    ['The rider takes a picture of the parcel with the camera app of the phone', 'None on Android, and one sentence in the Info.plist on an iPhone', 'The camera app takes the picture, not yours. It only hands you the result.'],
    ['The customer wants to see which shop is nearest', 'The rough place, while the app is open', 'For “nearest shop”, one kilometer is good enough.'],
    ['The customer follows the rider on the map', 'The exact place of the **rider**, while his tour is running', 'The customer does not have to give anything for it.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. Which permission does the app need?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], why);
};
const zeros: Maker = (r) => {
  const all = [
    [1, '111 km'],
    [2, '11 km'],
    [3, '1.1 km'],
    [4, '110 m'],
    [5, '11 m'],
  ] as const;
  const [, far] = one(r, all.slice(1));
  const n = all.find((x) => x[1] === far)![0] - 1;
  return pick(`A server cuts a latitude off after ${n} ${n === 1 ? 'digit' : 'digits'} behind the point. How exact is it still, roughly?`, [far, ...all.map((x) => x[1]).filter((x) => x !== far).slice(0, 3)], 'One degree of latitude is about 111 km. Each digit behind the point divides that by ten. With four digits, you hit the house, with two only the city.');
};
const pull: Maker = (r) => {
  const [x, y, z, all] = one(r, [[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [6, 6, 7, 11], [4, 4, 7, 9], [2, 10, 11, 15]] as const);
  return value(`The sensor says x = ${x}, y = ${y}, z = ${z}. How strong is the acceleration altogether?`, all, `√(${x}² + ${y}² + ${z}²) = √${x * x + y * y + z * z} = ${all}. This number does not depend on how somebody holds the phone.`);
};
const when: Maker = (r) => {
  const all = [
    ['The app is open, and a message from FCM arrives', '`onMessage` is called, and on Android **you** have to show something', 'The system thinks: he is looking at the app anyway.'],
    ['The app is in the background, and a message with a `notification` arrives', 'The system shows it, and your code does not run', 'Title and text are in the message. Nobody needs to be woken up for that.'],
    ['The app was closed, and somebody taps on the notification', 'The app starts, and `getInitialMessage()` says why', 'Otherwise it would open the start page, and the person would have to search.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. What happens?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right), 'Nothing, messages only arrive when the app is closed'], why);
};

const PHOTO = `import { randomUUID } from 'node:crypto';
import express from 'express';
import multer from 'multer';

const KINDS = { ffd8ff: 'jpg', '89504e': 'png' };
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

app.post('/parcels/:id/photo', upload.single('photo'), (req, res) => {
  const kind = KINDS[req.file?.buffer.subarray(0, 3).toString('hex')];
  if (!kind) return res.status(415).json({ error: 'A JPEG or a PNG, please' });
  res.status(201).json({ parcel: Number(req.params.id), photo: \`\${randomUUID()}.\${kind}\` });
});
app.use((err, req, res, next) => res.status(413).json({ error: 'At most 2 MB, please' }));

app.listen(3000);`;
/** Somebody gets three messages: in the app, in the background, on a closed app. */
const BELL = `import { useState } from 'react';

const MODES = ['The app is open', 'The app is in the background', 'The app is closed'];
const SAY = [
  ['onMessage()', 'Your code gets it. You decide whether something is shown.'],
  ['the system shows it', 'Your code does not run. After a tap: onMessageOpenedApp.'],
  ['the system shows it', 'Your code does not run. After a tap, the app starts, and getInitialMessage() says why.'],
];
export default function App() {
  const [mode, setMode] = useState(0);
  const [got, setGot] = useState(false);
  const [page, setPage] = useState('');
  return (
    <>
      <div className="tools">
        <select aria-label="The app" value={mode} onChange={(e) => { setMode(Number(e.target.value)); setGot(false); setPage(''); }}>{MODES.map((m, i) => <option key={m} value={i}>{m}</option>)}</select>
        <button onClick={() => { setGot(true); setPage(''); }}>Send “Parcel 7 is here”</button>
      </div>
      {got && mode > 0 && <button style={{ display: 'block', width: 'calc(100% - 1.2rem)', margin: '.6rem', textAlign: 'left', background: '#fff', color: '#161d33', boxShadow: '0 2px 8px #0003' }} onClick={() => { setGot(false); setPage('Parcel 7'); }}>🔔 Padala: Parcel 7 is here</button>}
      <div className="top">{page || (mode === 0 ? 'Padala' : mode === 1 ? 'Another app' : 'Home screen')}</div>
      <div className="mid">{got ? <p><b>{SAY[mode][0]}</b><br />{SAY[mode][1]}</p> : page ? <p>Opened from the notification, with <code>data: {'{'} parcel: 7 {'}'}</code></p> : <p>…</p>}</div>
      {got && mode === 0 && <p className="snack">Parcel 7 is here <u>LOOK</u></p>}
    </>
  );
}`;

export const MO2D = [
  /* ------------------------------------------------------------- 9 */
  lesson(
    'Show me a picture of it',
    'ask for permission at the right moment, take a photo, make it small, and send it, also from the basement',
    [
      note(
        'May I?',
        'A phone knows more about somebody than his best friend. So the system asks before it gives anything to your app: camera, place, contacts, notifications. And people are tired of these windows. Compare:',
        phones(
          ['At the start', bar('Padala'), tx('“Padala” wants to use the camera, your place, your contacts, and send messages.', 'mid'), btn('Allow', 'line'), btn('Never', 'line')],
          ['When it is needed', bar('Parcel 7'), tx('Nobody is at home? Take a photo of where you put it.', 'mid'), btn('Take a photo')],
        ),
        'On the left, an app that wants everything and explains nothing. On the right, somebody has tapped “Take a photo”, and **then** the question comes. Everybody says yes, because it is clear what for.',
        list('Ask only when it is needed, and only for what is needed', 'Say one sentence before the system asks', 'A “no” is an answer. The app has to go on: “Then write a note”', 'On an iPhone, the window appears **once**. After a no, there is only the way through the settings'),
      ),
      sort('When do you ask?', { 'At the first start': ['which language?'], 'When somebody taps on it': ['the camera', 'the place, for “near me”', 'the microphone, for a voice note'], Never: ['the contacts, in order to invite friends', 'the calendar, “perhaps we need it later”'] }, 'Whatever you ask for also has to be explained to the store. More about that in class 16.'),
      note(
        'One photo',
        'For one picture, you do not need to build a camera. The phone has one, with an app that is better than anything that you write in a month. The package `image_picker` borrows it:',
        raw('dart', `Future<File?> takePhoto() async {
  final photo = await ImagePicker().pickImage(
    source: ImageSource.camera,
    maxWidth: 1600,
    imageQuality: 80,
  );
  return photo == null ? null : File(photo.path);
}`),
        '`null` means: he has changed his mind. That is no error, so do not show one. And `maxWidth` is not a detail. A phone takes pictures with 4000 pixels and 5 MB. For “the parcel stands behind the flower pot”, 1600 pixels and 300 KB are enough.',
        careful('On an iPhone, a sentence has to stand in `Info.plist`, under `NSCameraUsageDescription`: what you need the camera for. If it is missing, the app does not show an error. It simply closes, as if it had crashed.'),
      ),
      fillraw('From the gallery or from the camera. Then show it.', 'dart', `Future<void> choose([[ImageSource|File|Widget]] from) async {
  final photo = await ImagePicker().pickImage(source: from);
  if (photo == [[null|false]] || !mounted) return;
  setState(() => picture = File(photo.[[path|name]]));
}

Widget preview() => picture == null
    ? const Icon(Icons.photo_camera, size: 64)
    : Image.[[file|network|asset]](picture!, cacheWidth: 800);`, 'Between “tap” and “photo”, minutes may pass. So ask `mounted`, as always after an `await`. And `cacheWidth`, you know why: a picture in full size eats 48 MB of memory.', { style: true }),
      note(
        'The app that was gone in the meantime',
        'Cheap phones have little memory. While the camera is open, Android may throw **your** app out, to make room. Kuya Jun takes his picture, comes back, and your app starts from the beginning. No photo, no page, and he does it all again.',
        raw('dart', `@override
void initState() {
  super.initState();
  findLostPhoto();
}

Future<void> findLostPhoto() async {
  final lost = await ImagePicker().retrieveLostData();
  final photo = lost.file;
  if (photo == null || !mounted) return;
  setState(() => picture = File(photo.path));
}`),
        'You will never see this on your good phone. Try it out: in the developer options of Android there is a switch, “Don’t keep activities”. With it, every phone behaves like a cheap one.',
      ),
      note(
        'Sending it',
        'A picture is no JSON. It travels as a parcel with several parts, `multipart/form-data`. This is what the server gets, and what it says to nonsense:',
        served(PHOTO, { asks: ['POST /parcels/7/photo form {"photo":"@door.jpg image/jpeg 300KB JPEG"}', 'POST /parcels/7/photo form {"photo":"@door.jpg image/jpeg 5MB JPEG"}', 'POST /parcels/7/photo form {"photo":"@door.jpg image/jpeg 1KB hello"}'] }),
        raw('dart', `Future<String> send(int parcel, File photo) async {
  final req = http.MultipartRequest(
    'POST',
    base.resolve('/parcels/$parcel/photo'),
  );
  req.files.add(
    await http.MultipartFile.fromPath('photo', photo.path),
  );
  final res = await http.Response.fromStream(await req.send());
  if (res.statusCode != 201) {
    throw ApiException(res.statusCode, 'The photo did not arrive');
  }
  return jsonDecode(res.body)['photo'] as String;
}`),
        'For big files, there is a second way that you know if you have taken the subject about servers: the server only hands out a **signed address**, and the phone puts the file there itself, with `http.put`.',
      ),
      note(
        'And in the basement?',
        'The photo has to wait in the outbox as well. But never put the picture itself into the database. The letter only says **where** it lies:',
        raw('dart', `Future<String> putAside(File photo) async {
  final dir = await getApplicationDocumentsDirectory();
  final name = '\${const Uuid().v4()}.jpg';
  await photo.copy('\${dir.path}/$name');
  return name;
}`),
        'Why copy it? `image_picker` puts the picture into a folder for temporary things, and the system empties that one whenever it likes. After two days without network, there would only be a letter about a photo that does not exist any more.',
        careful('Remember only the **name**, not the whole path. On an iPhone, the folder of an app gets another name with every update, and all of your paths point into nothing.'),
      ),
      order('Proof of delivery, without network.', ['Take the photo, at most 1600 pixels wide', 'Copy it into the folder of the app', 'Status, name of the photo and letter go into the database', 'The page shows ⏳', 'With network: first send the photo, then the letter', 'Delete the copy, and ⏳ becomes ✓'], 'The photo first. Otherwise, for a while, there is a delivery on the server with a picture that nobody has.'),
      note(
        'What is in it',
        'A photo tells more than you think. In the file stands when and **where** it was taken, exact to a few meters. In the picture there may be a door number, a child, a letter with a name.',
        list('Make it small, and take the hidden data out. The server should do it once more, because it cannot trust the app', 'Do not put it into the gallery of the rider. It is not his holiday', 'Decide how long you keep it. After 90 days, nobody argues about a parcel any more', 'Photograph the parcel, not the person'),
        'In the Philippines, a photo on which somebody can be recognized is **personal data** (RA 10173). That is not forbidden. But you have to know why you have it, and be able to delete it.',
      ),
      note(
        'The camera as a scanner',
        'On every parcel, there is a QR code. Typing in fourteen digits in the rain is a punishment. With the package `mobile_scanner`:',
        raw('dart', `class ScanPage extends StatefulWidget {
  const ScanPage({super.key});
  @override
  State<ScanPage> createState() => _ScanPageState();
}

class _ScanPageState extends State<ScanPage> {
  bool _found = false;

  @override
  Widget build(BuildContext context) => MobileScanner(
    onDetect: (capture) {
      final code = capture.barcodes.first.rawValue;
      if (_found || code == null) return;
      _found = true;
      Navigator.pop(context, code);
    },
  );
}`),
        '`_found` is the most important line. The camera sees the code thirty times per second. Without this guard, thirty pages are closed one after the other, until the app is empty.',
      ),
      pick('The scanner is open, and the page closes together with the two pages behind it. What has happened?', ['The code was recognized several times, and each time `pop` was called', 'The camera has too many pixels', 'The QR code was a virus', 'The permission was missing'], 'What a sensor tells you comes as a flood, not as an event.'),
    ],
    [
      'Ask for permission when somebody taps on it, with one sentence before. A “no” has to be possible.',
      '`image_picker` borrows the camera of the phone. `null` means: changed his mind.',
      'On an iPhone, a missing sentence in `Info.plist` closes the app.',
      'At most 1600 pixels. That is 300 KB instead of 5 MB.',
      'While the camera is open, your app can be thrown out. `retrieveLostData()` brings the photo back.',
      'Copy the photo into your own folder, and remember only its name. First the photo, then the letter.',
      'Photos contain a place and people. Keep them only as long as you need them.',
    ],
    [
      rights,
      value('Kuya Jun makes 40 deliveries per day, each with one photo. 5 MB each, or 0.3 MB if they are made small. How many MB of mobile data does that save per day?', 188, '40 × 5 = 200, and 40 × 0.3 = 12. For him, that is the difference between a small and a big data plan.'),
      pick('Somebody taps “Take a photo” and then goes back without a picture. What does the app do?', ['Nothing. It simply shows the page again', 'It shows “Error: no photo”', 'It opens the camera again', 'It asks for the permission'], 'He knows that he has not taken one.'),
      pick('On the iPhone of the tester, the app closes as soon as he taps “Take a photo”. On Android it works. What is missing?', ['The sentence for the camera in `Info.plist`', 'A newer iPhone', '`setState`', 'The permission INTERNET'], 'An iPhone wants a reason, in words, and does not discuss about it.'),
      match('What helps against it?', { 'The photo is gone after the camera': '`retrieveLostData()`', 'The photo has 5 MB': '`maxWidth: 1600`', 'The page closes three times': 'a guard, `_found`', 'The photo disappears after two days': 'copy it into your own folder' }, 'Four things that you never notice at your desk.'),
    ],
  ),
  /* ------------------------------------------------------------ 10 */
  lesson(
    'Where are you?',
    'find out where the phone is, how far it is to the door, and show both on a map',
    [
      note(
        'How does it know?',
        'High above you, some thirty GPS satellites only say one thing all day: “It is exactly 10:42:07.000000001, and I am here.” Your phone hears four of them. From the tiny differences in time, it computes how far away each one is, and so where it is itself. It sends **nothing** up. It only listens.',
        table(['With', 'Exact to', 'When'], ['satellites', '3 to 15 m', 'outside, open sky'], ['Wi-Fi around you', '20 to 50 m', 'in the city, also inside'], ['cell towers', '500 m to some km', 'nearly everywhere']),
        'The system mixes all three. That is why the blue dot in Google Maps has a **circle** around it. The circle is the honest part: somewhere in here. Your app also gets this number, `accuracy`, and most apps throw it away.',
      ),
      note(
        'Three questions',
        'The package is called `geolocator`. Before the place comes, three things have to be clear, in this order:',
        raw('dart', `Future<Position> whereAmI() async {
  if (!await Geolocator.isLocationServiceEnabled()) {
    throw const NoPlace('Location is switched off on this phone.');
  }
  var may = await Geolocator.checkPermission();
  if (may == LocationPermission.denied) {
    may = await Geolocator.requestPermission();
  }
  if (may == LocationPermission.denied) {
    throw const NoPlace('Then please type in the address.');
  }
  if (may == LocationPermission.deniedForever) {
    throw const NoPlace('You can allow it in the settings.');
  }
  return Geolocator.getCurrentPosition(
    locationSettings: const LocationSettings(
      accuracy: LocationAccuracy.high,
      timeLimit: Duration(seconds: 15),
    ),
  );
}`),
        'After `deniedForever`, asking again does nothing at all. There is only a button that opens the settings: `Geolocator.openAppSettings()`.',
        'And in both systems, somebody can say “only roughly”. Then you get a point that is up to a few kilometers beside the truth. For the weather that is fine. For a door it is not, and then the app has to say so.',
      ),
      order('What does the app ask, before it uses the place?', ['Is the location switched on at all?', 'Do I already have the permission?', 'If not: ask the person', 'If still not: offer another way', 'Fetch the position, with a time limit'], 'In a basement there is no satellite. Without a time limit, the wheel turns there for ever.'),
      note(
        'How far is it?',
        'The earth is a ball, so you cannot simply use Pythagoras with degrees. The formula for it is 200 years old, and called **haversine**. `Geolocator.distanceBetween` does it for you. But once in your life, you should have seen it. From Quiapo Church to the Rizal Monument:',
        raw('dart', `import 'dart:math';

double meters(double lat1, double lon1, double lat2, double lon2) {
  double rad(double d) => d * pi / 180;
  final a = pow(sin(rad(lat2 - lat1) / 2), 2) +
      cos(rad(lat1)) * cos(rad(lat2)) *
          pow(sin(rad(lon2 - lon1) / 2), 2);
  return 2 * 6371000 * asin(sqrt(a));
}

void main() {
  print(meters(14.5988, 120.9837, 14.5818, 120.9770).round());
  print(meters(14, 121, 15, 121).round());
}`, { out: '2023\n111195' }),
        'The second line is worth remembering: **one degree of latitude is about 111 km**, everywhere in the world.',
        careful('That is the way of a bird. Kuya Jun has to go around the river. For real minutes on real streets, you need a service that knows the streets.'),
      ),
      note(
        'A map',
        'There are two ways. `google_maps_flutter` shows the map that everybody knows. It needs a key, and an account with a credit card. `flutter_map` can show the free map of **OpenStreetMap**, which people like you have drawn:',
        raw('dart', `FlutterMap(
  options: const MapOptions(
    initialCenter: LatLng(14.5988, 120.9837),
    initialZoom: 15,
  ),
  children: [
    TileLayer(
      urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      userAgentPackageName: 'ph.padala.app',
    ),
    MarkerLayer(
      markers: [
        for (final s in stops)
          Marker(point: s.place, child: const Icon(Icons.place)),
      ],
    ),
    SimpleAttributionLayer.singleLink(
      text: '© OpenStreetMap contributors',
    ),
  ],
)`),
        phones(['A map', bar('My tour', icon('pin')), across('even', tx('📍', 'big'), tx('  ·  ·  ·  ', 'gray'), tx('📍', 'big')), item('Mika', '12 Sampaguita St.', '400 m'), item('Kuya Bong', '3 Narra St.', '1.2 km')]),
        'A map consists of **tiles**, small pictures of 256 × 256 pixels. For each step of the zoom, there are four times as many. And read the rules: the names of the people who made it have to be visible, and the free server of OpenStreetMap is not meant for an app with thousands of users. For that, there are companies that rent tiles.',
      ),
      value('At zoom 0, the whole world is one tile. With each step there are four times as many. How many tiles are there at zoom 5?', 1024, '4 × 4 × 4 × 4 × 4. At zoom 15 there are more than a billion, and that is why the app only fetches the few that can be seen.'),
      note(
        'A walk',
        'Mika wants to see Kuya Jun coming closer. So the app does not ask once, but gets a **stream**. And here lies a trap that every fitness app has fallen into. Play with it:',
        walk,
        raw('dart', `final way = Geolocator.getPositionStream(
  locationSettings: const LocationSettings(
    accuracy: LocationAccuracy.high,
    distanceFilter: 25,
  ),
).listen((p) {
  if (p.accuracy > 50) return;
  tour.add(LatLng(p.latitude, p.longitude));
});`),
        'Two filters: `distanceFilter` only calls when somebody has really moved, and `accuracy` throws away what is only a guess. And do not forget `way.cancel()`. Nothing empties a battery like a GPS that nobody has switched off.',
      ),
      fillraw('“You are here!”, as soon as he is closer than 50 meters. But without flickering when the GPS jumps back and forth.', 'dart', `class Arrival {
  bool here = false;

  void at(int meters) {
    if (!here && meters < [[50|80]]) {
      here = true;
      print('$meters m: you are here!');
    } else if (here && meters > [[80|50]]) {
      here = [[false|true]];
      print('$meters m: going on.');
    }
  }
}

void main() {
  final a = Arrival();
  for (final m in [120, 60, 48, 53, 47, 55, 90, 110]) {
    a.at(m);
  }
}`, 'In at 50, out only at 80. This gap is called **hysteresis**. Your refrigerator works the same way: otherwise it would switch on and off every second.', { out: '48 m: you are here!\n90 m: going on.' }),
      note(
        'In the pocket',
        'As long as the app is open, that is easy. But Kuya Jun puts the phone into his pocket. The screen goes dark, and the system puts your app to sleep, on purpose, because of the battery. If it should go on, you need:',
        list('Android: a **foreground service**, with a notification that stays visible: “Padala is showing your place to Mika”', 'iPhone: a switch for the background, and a reason that convinces Apple', 'Both: the bigger permission “always”, or a tour that was started while the app was open'),
        'The visible notification is no annoyance. It is the point: nobody should be followed without knowing it.',
        raw('dart', `final tourSettings = AndroidSettings(
  distanceFilter: 25,
  foregroundNotificationConfig: const ForegroundNotificationConfig(
    notificationTitle: 'Your tour is running',
    notificationText: 'Mika can see where you are.',
  ),
);`),
      ),
      note(
        'The way there',
        'Do not build a navigation system. There are three on every phone, and Kuya Jun has a favourite one. Hand it over, with `url_launcher`:',
        raw('dart', `Future<void> drive(LatLng to) => launchUrl(
  Uri.https('www.google.com', '/maps/dir/', {
    'api': '1',
    'destination': '\${to.latitude},\${to.longitude}',
  }),
  mode: LaunchMode.externalApplication,
);`),
      ),
      sort('How exact does it have to be?', { Exactly: ['the last 50 meters to the door', 'which side of the street?'], Roughly: ['the weather', 'shops in this city'], 'Not at all': ['the language of the app', 'the account'] }, 'Take the smallest one that is enough. People notice who wants to know it more exactly than he needs to.'),
      note(
        'Somebody who is always seen',
        'The place of a person is one of the most dangerous pieces of data that exist. From two weeks of places, one can see where somebody lives, where he works, which doctor he visits, and with whom he spends the night.',
        table(['Question', 'Padala says'], ['Who sees Kuya Jun?', 'only the customer whose parcel is next'], ['When?', 'only while the tour is running'], ['How long is it kept?', 'until the evening. Then only “delivered at 4:10 p.m.” is left'], ['Can he switch it off?', 'yes, and then he calls instead']),
        'Write down such answers **before** you build it. It is much harder to take something away again later.',
      ),
    ],
    [
      'A place always has an `accuracy`. Do not throw this number away.',
      'Three questions: switched on? allowed? found in time? And always another way: type in the address.',
      'One degree of latitude is about 111 km. `distanceBetween` measures the way of a bird.',
      'A map consists of tiles. Name the source, and read the rules of whoever hands them out.',
      'GPS jumps, also when nobody moves. Filter by distance and by accuracy, and switch it off when nobody needs it.',
      'In at 50, out at 80: **hysteresis** against flickering.',
      'Whoever is followed must know it, and be able to switch it off.',
    ],
    [
      zeros,
      pick('Kuya Jun stands at a traffic light for one minute, and the app counts 90 meters more. Why?', ['The GPS jumps around the true point, and each jump is counted', 'The traffic light disturbs the satellites', 'The app counts seconds', 'The earth is turning'], 'Fifteen jumps of six meters are 90 meters. That is why the distance filter exists.'),
      pick('Somebody has tapped “Don’t allow” for good. What does `requestPermission()` do now?', ['Nothing. Only the settings of the phone help', 'It asks once more', 'It restarts the phone', 'It takes the place of the last week'], 'So show a button that opens the settings, and a field for typing in the address.'),
      value('The map shows zoom 15. How many times more tiles would the same piece of land need at zoom 17?', 16, 'Four times for each step: 4 × 4.'),
      match('What is it?', { accuracy: 'how big the circle is', distanceFilter: 'be quiet below so many meters', timeLimit: 'give up after so many seconds', LatLng: 'one point on the earth' }, 'If you only take `latitude` and `longitude`, you do not know whether they mean the door or the district.'),
      pick('Which notification is right while the tour is running?', ['“Mika can see where you are”, and it stays there', 'None, so that he does not feel watched', 'A new one every minute', 'One at the end of the month'], 'The system even demands it. And it is also simply fair.'),
    ],
  ),
  /* ------------------------------------------------------------ 11 */
  lesson(
    'What the phone feels',
    'read the sensors, make sense of a flood of numbers, and be polite to the battery',
    [
      note(
        'A box full of senses',
        'A phone knows where down is, whether it is being turned, how bright it is, and whether it lies at an ear. All of that comes from chips that are smaller than a grain of rice.',
        table(['Sensor', 'Feels', 'For'], ['accelerometer', 'pushes, and where down is', 'steps, shaking, turning the picture'], ['gyroscope', 'turning', 'games, quiet videos'], ['magnetometer', 'the north', 'the compass'], ['barometer', 'air pressure', 'which floor?'], ['proximity', 'something near the screen', 'the ear at the phone']),
        'The first one is in every phone, the others are not. So always think: what does the app do when it is missing?',
      ),
      note(
        'Try your own',
        feel,
        'Lay the phone flat on the table. It says z ≈ 9.8, although nothing moves. That is **gravity**: the table pushes against the phone, all the time. Put it upright, and the 9.8 wanders over to y.',
        'And now the funny question: what does it show when it falls? Nearly 0. In free fall, nobody pushes. Please believe it without trying it out.',
      ),
      match('Which sensor helps?', { 'counting steps': 'accelerometer', 'where is north?': 'magnetometer', 'on which floor am I?': 'barometer', 'the phone is at the ear': 'proximity' }, 'The barometer is astonishing: it feels the difference between two floors, because the air above you becomes less.'),
      note(
        'In Dart',
        'The package is `sensors_plus`. It gives you streams, and a second one without gravity:',
        raw('dart', `class _LevelState extends State<Level> {
  StreamSubscription<AccelerometerEvent>? _ear;
  double x = 0, y = 0;

  @override
  void initState() {
    super.initState();
    _ear = accelerometerEventStream(
      samplingPeriod: SensorInterval.uiInterval,
    ).listen((e) => setState(() {
      x = e.x;
      y = e.y;
    }));
  }

  @override
  void dispose() {
    _ear?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      Align(alignment: Alignment(x / 10, -y / 10), child: const Bubble());
}`),
        '`userAccelerometerEventStream()` is the same with gravity taken out: 0 when it lies still. And `uiInterval` means about 15 times per second. That is enough for the eye. A game takes `gameInterval`, and the battery notices it.',
      ),
      note(
        'Direction does not matter',
        'Somebody shakes the phone in order to report a problem. In which direction? You do not know, and you do not care. So make **one** number out of three. Pythagoras also works in space:',
        raw('dart', `import 'dart:math';

double strength(double x, double y, double z) =>
    sqrt(x * x + y * y + z * z);

void main() {
  print(strength(0, 0, 9.8).toStringAsFixed(1));
  print(strength(0, 9.8, 0).toStringAsFixed(1));
  print(strength(2, 3, 6));
}`, { out: '9.8\n9.8\n7.0' }),
        'Flat or upright: still 9.8. So everything that is far away from 9.8 is a push.',
      ),
      note(
        'Where is the line?',
        'Now you have a curve, and need a decision: was that shaking, or only a pothole? Move the line, and then make the phone deaf for a moment after a hit:',
        shake,
        'This is how nearly everything with sensors works: a **threshold**, and a pause. You find both of them not by thinking, but by recording real data. Put the phone into the bag, drive over a bad road, and look at the numbers.',
      ),
      fillraw('Count the shakes. After each one, half a second of rest.', 'dart', `class Shaker {
  int count = 0;
  int _deafUntil = 0;

  void feel(int ms, double strength) {
    if (strength - 9.8 [[<|>]] 12) return;
    if (ms < _deafUntil) return;
    _deafUntil = ms [[+|-]] 500;
    count++;
  }
}

void main() {
  final s = Shaker();
  final felt = {0: 9.9, 100: 15.0, 200: 25.0, 300: 26.0, 650: 9.8, 800: 24.5, 1500: 23.0};
  felt.forEach(s.feel);
  print(s.count);
}`, 'The 15 was a pothole, 25 and 26 belong to the same shake, and the ones at 800 and 1500 are new ones.', { out: '3' }),
      note(
        'The nervous needle',
        'Sensors tremble. A compass that shows the raw numbers jumps like a fly. The oldest medicine: do not believe the new value completely. Take 80 percent of the old one and 20 of the new one:',
        raw('dart', `void main() {
  final raw = [10.0, 14.0, 9.0, 13.0, 11.0, 30.0, 12.0];
  var calm = raw.first;
  for (final x in raw) {
    calm = 0.8 * calm + 0.2 * x;
    print('\${x.round()} -> \${calm.toStringAsFixed(1)}');
  }
}`, { out: '10 -> 10.0\n14 -> 10.8\n9 -> 10.4\n13 -> 11.0\n11 -> 11.0\n30 -> 14.8\n12 -> 14.2' }),
        'This is called a **low-pass filter**. The jump to 30 only gets through a little. The price: it reacts a bit later. More calm or faster? You choose, with one number.',
      ),
      pick('You change the filter to 95 percent old and 5 percent new. What does the needle do?', ['It becomes very calm, but it is always late', 'It trembles more', 'It becomes faster and calmer', 'It stops completely'], 'There is no free calm. For a compass 0.8 is good, for a scale rather 0.95.'),
      note(
        'The phone answers',
        'A phone cannot only feel, it can also **touch**. A tiny knock in the hand, without a package:',
        raw('dart', `void onDelivered() {
  HapticFeedback.lightImpact();
  setState(() => done = true);
}`),
        list('Good: a switch that clicks in, something that is grabbed, “delivered”', 'Bad: every tap, every scroll, every letter', 'Never as the **only** sign. Many people have switched it off'),
      ),
      note(
        'When nobody is looking',
        'Mika calls Kuya Jun. Your app disappears from the screen. Is it still running? For a while, yes: the camera, the sensors, the timer, everything goes on, and nobody sees it. With an `AppLifecycleListener`, you notice it:',
        raw('dart', `late final _life = AppLifecycleListener(
  onHide: () => sensors.pause(),
  onShow: () => sensors.resume(),
  onInactive: () => letter.save(),
);`),
        table(['State', 'What it means'], ['`resumed`', 'in front, everything runs'], ['`inactive`', 'half covered, by a call for example'], ['`hidden` / `paused`', 'nobody sees it. Be quiet, and save'], ['`detached`', 'it is over. Do not rely on being told']),
        careful('The system can end your app in the background at any time, **without a word**. So save when you are hidden, not when you are ended.'),
      ),
      sort('What does the app do when it is hidden?', { 'Stop it': ['the camera', 'the accelerometer for the level', 'the animation'], 'Go on': ['playing music', 'the tour with the visible notification'], 'Do it quickly now': ['save the draft'] }, 'Ask yourself: would somebody miss it if it stopped? With music yes, with the level no.'),
      note(
        'Who has eaten the battery?',
        'At 2 p.m., Kuya Jun has 8 percent left. He opens the settings and looks who it was. If your app stands at the top there, it is deleted.',
        table(['Expensive', 'Cheap'], ['screen at full brightness', 'a dark theme on an OLED screen'], ['GPS every second', 'GPS every 25 meters'], ['one request every ten seconds', 'ten requests at once, every ten minutes'], ['60 pictures per second for a clock', 'one per second']),
        'The third line surprises most people. After each request, the radio stays awake for several seconds. So it is better to send much at once than little all the time.',
      ),
    ],
    [
      'The accelerometer always feels gravity: 9.8 m/s² at rest, 0 in free fall.',
      '√(x² + y² + z²) is the strength, no matter how somebody holds the phone.',
      'From a curve to a decision: a **threshold**, and then a pause. Find both with real data.',
      'A **low-pass filter** makes it calm, and a little late.',
      'Every stream that you open is closed in `dispose`, and paused when nobody is looking.',
      'Save when the app is hidden. Nobody tells you that it will be ended.',
      'Not every phone has every sensor. Always have another way.',
    ],
    [
      pull,
      pick('The phone lies still on the table. What does the accelerometer show altogether?', ['About 9.8 m/s²', '0', '1', 'It depends on the battery'], 'Gravity is always there. The version without it is called `userAccelerometerEventStream`.'),
      prints('dart', `void main() {
  var calm = 0.0;
  for (var i = 0; i < 3; i++) {
    calm = 0.5 * calm + 0.5 * 8;
    print(calm);
  }
}`, '4.0\n6.0\n7.0', ['8.0\n8.0\n8.0', '4.0\n8.0\n12.0', '4.0\n2.0\n1.0'], 'Half of the way each time. It comes closer and closer to 8, but never quite reaches it.'),
      pick('The app counts three shakes, but somebody has shaken it once. What helps?', ['After a hit, be deaf for half a second', 'A lower threshold', 'Only look at the x axis', 'More measurements per second'], 'A hand that shakes goes back and forth several times.'),
      pick('When do you save a draft?', ['As soon as the app is hidden', 'When it is ended', 'Only when somebody taps “Save”', 'Every ten milliseconds'], 'Being ended happens without a word. Being hidden is reported.'),
    ],
  ),
  /* ------------------------------------------------------------ 12 */
  lesson(
    'A tap on the shoulder',
    'send notifications that people are glad about, from the phone itself and from your server',
    [
      note(
        'Glad or annoyed?',
        'A notification interrupts a person, in the middle of a meal, a talk, or sleep. That is a big thing. Most apps have forgotten it:',
        phones(
          ['Annoying', bar('8:14 PM'), item('Padala', 'We miss you! 🥺', ''), item('Padala', 'Have you seen our new colors?', ''), item('Padala', '3 days without a parcel!', '')],
          ['Glad', bar('3:52 PM'), item('Padala', 'Kuya Jun is two stops away.', ''), item('Padala', 'Your parcel stands behind the flower pot. Tap for the photo.', '')],
        ),
        'A simple test: would you call this person on the phone for it? “He is two stops away”: yes. “New colors”: no. Whoever is annoyed switches off **all** messages of your app, also the good ones. You get this permission only once.',
      ),
      sort('Would you send it?', { Yes: ['your parcel is two stops away', 'somebody has signed in from a new phone', 'the delivery failed, please choose a new day'], No: ['we have a new logo', 'you have not opened the app for a week', 'rate us!'] }, 'Good messages are about the person. Bad ones are about the app.'),
      note(
        'From the phone itself',
        'A reminder at 7:30 needs no server. The package is called `flutter_local_notifications`:',
        raw('dart', `final bell = FlutterLocalNotificationsPlugin();

Future<void> ring(Parcel p) => bell.show(
  id: p.id,
  title: 'Your parcel is here',
  body: 'Tap to see the photo.',
  notificationDetails: const NotificationDetails(
    android: AndroidNotificationDetails(
      'deliveries',
      'Deliveries',
      channelDescription: 'When a parcel moves or arrives',
      importance: Importance.high,
    ),
  ),
  payload: '/parcel/\${p.id}',
);`),
        list('The `id`: a second message with the same number **replaces** the first one. So “two stops”, “one stop”, “here” is one line, not three', 'The **channel** (`deliveries`): on Android, people can switch off each one separately. Make one for things that matter, and one for advertising', 'The `payload` travels along, and comes back when somebody taps on it'),
      ),
      fillraw('First set it up, and ask. Since Android 13, notifications need a yes, like on an iPhone.', 'dart', `Future<void> setUp() async {
  await bell.[[initialize|show]](
    settings: const InitializationSettings(
      android: AndroidInitializationSettings('ic_stat_parcel'),
      iOS: DarwinInitializationSettings(),
    ),
    onDidReceiveNotificationResponse: (r) =>
        router.go(r.[[payload|id]] ?? '/'),
  );
}

Future<void> ask() async {
  await bell
      .resolvePlatformSpecificImplementation<
        AndroidFlutterLocalNotificationsPlugin
      >()
      ?.[[requestNotificationsPermission|cancelAll]]();
}`, '`setUp` runs at the start, `ask` does not. Ask after the first order: “Shall we tell you when it is on its way?” At that moment, everybody says yes. And the small icon has to be white on transparent, otherwise a gray square appears at the top.', { style: true }),
      note(
        'From far away',
        'For “Kuya Jun is two stops away”, the message has to come from outside, also when the app is closed. Your server cannot call a phone. Nobody can, except for two companies that have built the system. They keep **one** open line to each phone, for all apps together:',
        graph([['s', 'Your server', 0, 0, 'blue'], ['f', 'Firebase\nCloud Messaging', 0, 1.6, 'gold'], ['a', 'Apple (APNs)', 1, 1.6], ['p', 'Android phone', 0, 3.2], ['i', 'iPhone', 1, 3.2]], [['s', 'f', ''], ['f', 'p', ''], ['f', 'a', ''], ['a', 'i', '']]),
        'You tell **FCM**, and FCM finds the phone. It is free. What your server needs is an address for each phone. The app fetches it and hands it over:',
        raw('dart', `Future<void> register() async {
  final messaging = FirebaseMessaging.instance;
  await messaging.requestPermission();

  messaging.onRegistered.listen(api.rememberPhone);
  await messaging.register();
}`),
        careful('In most tutorials, this address is called **token**, and they fetch it with `getToken()`. That is the old way, and at the end of 2026 it is marked as outdated. The new address is the **installation ID** (FID). For it, one line has to be in the manifest: `firebase_messaging_installation_id_enabled`. If you find an old project with tokens: it still works.'),
      ),
      note(
        'The other side',
        'On your server, with the kit for servers:',
        raw('js', `import { getMessaging } from 'firebase-admin/messaging';

await getMessaging().send({
  fid: phone.fid,
  notification: {
    title: 'Almost there!',
    body: 'Kuya Jun is two stops away.',
  },
  data: { parcel: '7' },
});`),
        list('One person can have three phones, and one phone can change its owner. So the server keeps a **list** of addresses for each person', 'An address dies when the app is deleted. Then sending gives an error, and you throw this address away', '`data` may only contain texts. `7` has to become `\'7\'`'),
        'And when somebody signs out: `unregister()`, and tell the server. Otherwise the next one who uses this phone reads the messages of the last one. You know this mistake by now.',
      ),
      note(
        'Open, behind, closed',
        'The most confusing thing about messages: what happens depends on what the app is doing at the moment. Send one in all three cases:',
        handy(BELL, { act: ['click Send “Parcel 7 is here”', 'wait 100'] }),
        raw('dart', `// The app is open
FirebaseMessaging.onMessage.listen((m) {
  showBanner(m.notification?.title ?? '');
});

// It was in the background, and somebody taps on it
FirebaseMessaging.onMessageOpenedApp.listen(open);

// It was closed, and somebody taps on it
final first = await FirebaseMessaging.instance.getInitialMessage();
if (first != null) open(first);`),
        raw('dart', `void open(RemoteMessage m) {
  final id = m.data['parcel'];
  if (id != null) router.go('/parcel/$id');
}`),
        'Whoever forgets the third one gets this review: “I tap on ‘your parcel is here’, and land on the start page.”',
      ),
      match('Who is called?', { 'the app is open': '`onMessage`', 'tapped, the app was in the background': '`onMessageOpenedApp`', 'tapped, the app was closed': '`getInitialMessage`', 'nobody taps': 'nobody, the system shows it alone' }, 'Three doors, and all three have to lead to the same page.'),
      note(
        'A bell is no truth',
        'Messages can come late, twice, or not at all. The phone was off, the battery saver was on, the network was gone. The makers say so openly: nothing is guaranteed.',
        'So never build something on it that must not get lost. The message only says: **look, something has happened**. What has happened stands on the server. When somebody taps on it, load it fresh:',
        table(['Wrong', 'Right'], ['the message contains the new status, and the app believes it', 'the message contains the number of the parcel, and the app asks the server'], ['“You have won 500 pesos”, and nothing is on the server', 'first on the server, then the message']),
      ),
      fillraw('Nobody wants to be woken up. Between 9 p.m. and 7 a.m., it is quiet, except when it is urgent.', 'dart', `bool mayRing(int hour, {bool urgent = false}) =>
    [[urgent|!urgent]] || (hour >= [[7|21]] [[&&|‖‖]] hour < 21);

void main() {
  print(mayRing(15));
  print(mayRing(22));
  print(mayRing(3, urgent: true));
}`, 'The hour of the **person**, not the one of the server. If your server stands in Singapore that is the same one, by luck. If it stands in the USA, everybody is woken up at 3 a.m.', { out: 'true\nfalse\ntrue' }),
      note(
        'What everybody can read',
        'Notifications also appear when the phone is locked. On the table in the office. On the TV to which somebody is showing holiday photos.',
        phones(['Too much', bar('Locked'), item('Clinic', 'Your HIV test: the result is there', '')], ['Better', bar('Locked'), item('Clinic', 'You have a new message.', '')]),
        'So write as if a stranger were reading along. No amounts, no diagnoses, no codes longer than needed. Whoever wants to know more taps on it and unlocks the phone.',
      ),
      order('From “Delivered” to the photo on Mika’s screen.', ['Jun’s app sends status and photo to your server', 'The server writes it down', 'The server asks: which phones does Mika have?', 'It tells FCM, once for each phone', 'The system shows the notification', 'Mika taps on it, and the app loads parcel 7 from the server'], 'The message is only a tap on the shoulder. The parcel itself always comes from the server.'),
    ],
    [
      'Would you call somebody for it? If not, do not send it.',
      'Reminders come from the phone itself. Everything else goes from your server over FCM (and Apple) to the phone.',
      'The same `id` replaces the old message. Channels let people switch off one kind.',
      'Ask for permission when it is clear what for, not at the first start.',
      'Open, behind, closed: three different ways into your code, and all lead to the same page.',
      'Nothing is guaranteed. The message only says “look”. The truth is on the server.',
      'Everybody can read a locked screen. And after signing out, nothing may ring any more.',
    ],
    [
      when,
      pick('Sending to an address gives the error “not registered”. What does your server do?', ['It deletes this address from its list', 'It tries again every minute', 'It deletes the account', 'It calls the customer'], 'The app was deleted from this phone. There is nobody there any more.'),
      pick('Five messages “one more stop” lie below each other. How do you get one line out of them?', ['Always use the same `id` for the same parcel', 'Send them more slowly', 'Use a shorter text', 'Switch off the sound'], 'The new one then replaces the old one.'),
      pick('Why does the message only contain the number of the parcel, and not the new status?', ['Because messages can come late, twice or not at all', 'Because FCM only knows numbers', 'Because the status is a secret', 'Because it is faster'], 'What counts is what stands on the server at the moment when somebody looks.'),
      sort('From where?', { 'The phone itself': ['remind me at 7:30', 'the timer has run out'], 'Your server over FCM': ['somebody has written to you', 'the parcel is two stops away'] }, 'What the phone already knows, it can say itself. For that, nobody has to wake up a server.'),
    ],
  ),
];
