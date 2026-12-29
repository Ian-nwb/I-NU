/**
 * The Flutter samples of the lessons, looked at by the real analyzer of Dart. It knows every widget and every parameter.
 *
 *   flutter create look && cd look && flutter pub add provider go_router shared_preferences http
 *   and for mo2 also everything that stands in EXTRA below
 *   FLUTTER_PROJECT=/path/to/look npm run check:flutter [mo1,mo2]
 *
 * A sample may be a piece of a program. Then it is put where it belongs: a method into a class, a widget behind an arrow.
 * What it uses from other pages stands in flutter-context.ts. Files with a name (lib/…, test/…) also have to fit together as a whole app.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { apps, widgets } from '../src/content/collect.ts';
import { COURSES, load } from '../src/content/courses.ts';
import { CONTEXT, MORE } from './flutter-context.ts';

const project = process.env.FLUTTER_PROJECT;
const dart = process.env.DART ?? (process.env.PATH ?? '').split(delimiter).map((p) => join(p, 'dart')).find((p) => existsSync(p));
if (!project || !dart) {
  console.log('skip  flutter: say where a Flutter project is, with FLUTTER_PROJECT=…, and have dart in the path');
  process.exit(0);
}
await load();
const only = process.argv[2]?.split(',');
const courses = [...COURSES.values()].filter((c) => !only || only.includes(c.id));
const all = courses.flatMap((c) => widgets(c)).filter((x) => !/^import '\w+\.dart';$|package:(sanay|rider)\/(?!main\.dart)/m.test(x.code));

const IMPORTS = `import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
`;
/** Packages that only some samples need. Those of state management do not like each other. */
const EXTRA: [RegExp, string][] = [
  [/\b(File|SocketException|Platform|Directory)\b/, 'dart:io'],
  [/\b(compute\(|kDebugMode|kReleaseMode|kIsWeb|debugPrint|PlatformDispatcher)/, 'package:flutter/foundation.dart'],
  [/\bMockClient\b/, 'package:http/testing.dart'],
  [/\bUuid\b/, 'package:uuid/uuid.dart'],
  [/\bFlutterSecureStorage\b/, 'package:flutter_secure_storage/flutter_secure_storage.dart'],
  [/\b(Geolocator|LocationPermission|LocationSettings|AndroidSettings|Position)\b/, 'package:geolocator/geolocator.dart'],
  [/\b(ImagePicker|XFile|ImageSource)\b/, 'package:image_picker/image_picker.dart'],
  [/\b(FlutterMap|TileLayer|MarkerLayer|PolylineLayer|MapController)\b/, 'package:flutter_map/flutter_map.dart'],
  [/\bLatLng\b/, 'package:latlong2/latlong.dart'],
  [/\bFirebase(\.|Options\b)/, 'package:firebase_core/firebase_core.dart'],
  [/\b(FirebaseAuth|FirebaseAuthException|GoogleAuthProvider|UserCredential|User\?)/, 'package:firebase_auth/firebase_auth.dart'],
  [/\b(FirebaseFirestore|FieldValue|Timestamp|DocumentSnapshot|QuerySnapshot|CollectionReference|DocumentReference|Query<)/, 'package:cloud_firestore/cloud_firestore.dart'],
  [/\b(FirebaseMessaging|RemoteMessage)\b/, 'package:firebase_messaging/firebase_messaging.dart'],
  [/\bFirebaseCrashlytics\b/, 'package:firebase_crashlytics/firebase_crashlytics.dart'],
  [/\b(FirebaseStorage|SettableMetadata)\b/, 'package:firebase_storage/firebase_storage.dart'],
  [/\bGoogleSignIn\b/, 'package:google_sign_in/google_sign_in.dart'],
  [/\bConnectivity(Result)?\b/, 'package:connectivity_plus/connectivity_plus.dart'],
  [/\b(accelerometerEvent|userAccelerometerEvent|gyroscopeEvent|magnetometerEvent|barometerEvent|SensorInterval)/, 'package:sensors_plus/sensors_plus.dart'],
  [/\b(FlutterLocalNotificationsPlugin|AndroidNotificationDetails|NotificationDetails|InitializationSettings|AndroidFlutterLocalNotificationsPlugin)\b/, 'package:flutter_local_notifications/flutter_local_notifications.dart'],
  [/\b(openDatabase|Database|ConflictAlgorithm|Batch)\b/, 'package:sqflite/sqflite.dart'],
  [/\b(Cubit|Bloc|BlocBuilder|BlocProvider)\b/, 'package:flutter_bloc/flutter_bloc.dart'],
  [/\bLocalAuthentication\b/, 'package:local_auth/local_auth.dart'],
  [/\bPackageInfo\b/, 'package:package_info_plus/package_info_plus.dart'],
  [/\bMobileScanner\b/, 'package:mobile_scanner/mobile_scanner.dart'],
  [/\blaunchUrl\b/, 'package:url_launcher/url_launcher.dart'],
  [/\bgetApplicationDocumentsDirectory|getDatabasesPath\b/, 'package:path_provider/path_provider.dart'],
];
const RIVERPOD = /\b(Notifier<|WidgetRef|ConsumerWidget|ProviderScope|NotifierProvider|ProviderContainer|AsyncNotifier|FutureProvider|StreamProvider)\b|\bref\.(watch|read|listen|invalidate)\b/;
const pad = (s: string, by = '  ') => s.split('\n').map((l) => (l ? by + l : l)).join('\n');
const TOP = /^(@immutable|((abstract|sealed|final|base|interface|mixin) )*(class|enum|mixin|extension|typedef) |(void|Future<void>) main\(|const \w+ = |final \w+ = (FirebaseFirestore\.instance$|GoRouter|GlobalKey|NumberFormat|DateFormat|\w*Provider\b|[A-Z]\w+(\.\w+)*\(\);$)|((Future|Stream|List|Map|Set|void|int|double|bool|String|Widget|ThemeData|[A-Z]\w*)(<.*>)?\??) \w+\((.*(\{|=>.*|\())?$)/;
/** Declarations, and the rest. */
function apart(code: string): [string, string] {
  const [out, rest]: string[][] = [[], []];
  let to: string[] | null = null;
  let depth = 0;
  for (const l of code.split('\n')) {
    if (!to && TOP.test(l)) (to = out), (depth = 0);
    (to ?? rest).push(l);
    if (!to) continue;
    const bare = l.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\/\/.*$/g, '');
    depth += (bare.match(/[({[]/g) ?? []).length - (bare.match(/[)}\]]/g) ?? []).length;
    if (depth <= 0 && /[;}]\s*$/.test(bare)) to = null;
  }
  return [out.join('\n'), rest.join('\n').trim()];
}
function whole(code: string, where: string): string {
  const CON: Record<string, string> = where.startsWith('mo2') ? { ...CONTEXT, ...MORE } : CONTEXT;
  const imports = (code.match(/^import .*;$/gm) ?? []).filter((i) => !IMPORTS.includes(i.replace(/ show .*;/, ';'))).map((i) => i.replace(/package:rider\/main\.dart/, 'stand_in.dart'));
  const body = code.replace(/^import .*;\n?/gm, '').trim();
  let main: string;
  // Methods with @override, and functions that change the page, stand in a class that is not shown.
  const first = body.split('\n').find((l) => l.trim() && !/^\/\//.test(l)) ?? '';
  const starts = /^(@override|late |bool _|int _|String _|final _|final \w+ = (TextEditingController|FocusNode|AnimationController|GlobalKey))/.test(first);
  const functions = /^((Future|List|Stream)<.*>|void|int|String|bool|double|Widget)\?? \w+\(/.test(first) && !/\bmain\(/.test(body) && !apart(body)[1];
  const member = starts || functions || /^\w+ get \w+ /m.test(body);
  if (member && !/^((abstract|sealed|final) )*(class|enum|mixin) /m.test(body)) {
    const state = /setState|initState|dispose|_\w+|createState|vsync|mounted|context|widget\./.test(body) || functions || /^(int|bool|String|double) \w+( =|;)/m.test(body);
    const built = /Widget build\(/.test(body) ? '' : '\n  @override\n  Widget build(BuildContext context) => const SizedBox();';
    main = /\bnotifyListeners\(/.test(body) ? `class Shown extends ChangeNotifier {\n${pad(body)}\n}` : state ? `class Shown extends StatefulWidget {\n  const Shown({super.key});\n  @override\n  State<Shown> createState() => _ShownState();\n}\nclass _ShownState extends State<Shown> with SingleTickerProviderStateMixin {\n${pad(body)}${built}\n}` : `class Shown extends StatelessWidget {\n  const Shown({super.key});\n${pad(body)}${built}\n}`;
  } else {
    const [out, rest] = apart(body);
    const bare = rest.replace(/^\/\/.*\n?/gm, '').trim();
    const expression = /^(const )?(\[|[A-Z]\w*[.(<]|_\w+\()/.test(bare) && !/;\s*$/.test(bare);
    const uses = /\b(setState|mounted|widget\.)/.test(rest);
    const inside = !bare ? '' : expression ? `Object? shown(BuildContext context) =>\n${pad(rest.replace(/,\s*$/, ''), '    ')};` : `Future<void> shown(BuildContext context) async {\n${pad(rest)}\n}`;
    main = `${out}\n${uses ? `class Shown extends StatefulWidget {\n  const Shown({super.key});\n  @override\n  State<Shown> createState() => _ShownState();\n}\nclass _ShownState extends State<Shown> {\n  @override\n  Widget build(BuildContext context) => const SizedBox();\n${pad(inside)}\n}` : inside}`;
  }
  // A State whose widget is not shown.
  for (const [, state, of] of main.matchAll(/^class (\w+) extends State<(\w+)>/gm))
    if (!new RegExp(`class ${of}\\b`).test(main)) main += `\nclass ${of} extends StatefulWidget {\n  const ${of}({super.key});\n  @override\n  State<${of}> createState() => ${state}();\n}`;
  // What other pages have declared, and what these pieces need themselves.
  let text = main;
  const used = new Set<string>();
  for (let again = true; again; ) {
    again = false;
    for (const [name, piece] of Object.entries(CON)) {
      const word = new RegExp(`(?<![\\w.'])${name}\\b`);
      const type = /^[A-Z]/.test(name);
      if (used.has(name) || !word.test(text) || new RegExp(`(class|enum|typedef|mixin) ${name}\\b`).test(main)) continue;
      if (!type && new RegExp(`(^|\\s)(final|var|const|int|String|bool|double|void|Future<\\w+>|List<\\w+>|late \\w+|Widget) ${name}\\b( =|;|\\()|\\b${name},? in |[(,]\\s*${name}\\)? (=>|\\{)`, 'm').test(main)) continue;
      used.add(name);
      text += `\n${piece}`;
      again = true;
    }
  }
  if (/\b(testWidgets|expect)\(/.test(text)) imports.push("import 'package:flutter_test/flutter_test.dart';");
  for (const [word, from] of EXTRA) if (word.test(text)) imports.push(`import '${from}';`);
  const base = RIVERPOD.test(text) ? IMPORTS.replace('package:provider/provider.dart', 'package:flutter_riverpod/flutter_riverpod.dart') : IMPORTS;
  return `${[...new Set(imports)].filter((i) => !base.includes(i)).join('\n')}\n${base}\n${text}\n`;
}

const at = join(project, 'lib', 'check');
rmSync(at, { recursive: true, force: true });
mkdirSync(at, { recursive: true });
const IGNORE = '// ignore_for_file: unused_import, unused_element, unused_local_variable, unused_field, dead_code, unused_element_parameter, unnecessary_import, use_key_in_widget_constructors, library_private_types_in_public_api, prefer_const_constructors, avoid_print\n';
writeFileSync(join(at, 'stand_in.dart'), 'void main() {}\n');
all.forEach((x, i) => writeFileSync(join(at, `s${i}.dart`), IGNORE + whole(x.code, x.where)));
/* Apps that a student builds file by file. All files together, exactly as they stand there. */
const name = /^name: (\w+)/m.exec(readFileSync(join(project, 'pubspec.yaml'), 'utf8'))![1];
const tests = join(project, 'test', 'check');
rmSync(tests, { recursive: true, force: true });
mkdirSync(tests, { recursive: true });
const built = courses.flatMap((c) => apps(c));
for (const a of built)
  for (const { file, code } of a.files) {
    const id = a.id.replace(/\W/g, '_');
    const to = join(file.startsWith('lib/') ? join(at, id) : join(tests, id), file.replace(/^(lib|test)\//, ''));
    mkdirSync(dirname(to), { recursive: true });
    // The main at the end of a file is only for trying it out.
    const text = file.startsWith('lib/') && file !== 'lib/main.dart' ? code.replace(/\n(Future<void>|void) main\(\)[\s\S]*$/, '\n') : code;
    writeFileSync(to, IGNORE + text.replace(/package:(?!flutter|material_ui|provider|shared_preferences|go_router|http|intl|uuid|image_picker|geolocator|latlong2|firebase|cloud_firestore|sqflite|connectivity_plus|path|sensors_plus|google_sign_in|riverpod)\w+\//g, `package:${name}/check/${id}/`));
  }
let said = '';
try {
  said = execFileSync(dart, ['analyze', '--format=machine', 'lib/check', 'test/check'], { cwd: project, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
} catch (e) {
  said = `${(e as { stdout: string }).stdout}\n${(e as { stderr: string }).stderr}`;
}
const found = new Map<number, string[]>();
for (const l of said.split('\n')) {
  const m = /^(ERROR|WARNING|INFO)\|[^|]*\|([^|]*)\|[^|]*s(\d+)\.dart\|(\d+)\|(\d+)\|\d+\|(.*)$/.exec(l);
  if (m && (m[1] !== 'INFO' || /DEPRECATED/i.test(m[2]!))) found.set(Number(m[3]), [...(found.get(Number(m[3])) ?? []), `${m[2]!.toLowerCase()}, line ${m[4]}: ${m[6]}`]);
}
const bad: string[] = [];
for (const l of said.split('\n')) {
  const m = /^(ERROR|WARNING|INFO)\|[^|]*\|([^|]*)\|(.*?)\|(\d+)\|(\d+)\|\d+\|(.*)$/.exec(l);
  if (m && !/s\d+\.dart$/.test(m[3]!) && (m[1] !== 'INFO' || /DEPRECATED/i.test(m[2]!))) bad.push(`${m[3]!.replace(/^.*check\//, '')}, line ${m[4]}: ${m[6]}`);
}
let right = 0;
let wrong = 0;
all.forEach((x, i) => {
  const f = found.get(i);
  const wanted = /\/\/ (error|must be)/.test(x.code);
  if (x.word === undefined) {
    right++;
    if (f && !wanted) bad.push(`${x.where} (s${i}):\n${x.code}\n  ${f.slice(0, 5).join('\n  ')}`);
    if (!f && wanted) bad.push(`${x.where}: this is supposed to be wrong, but it is not\n${x.code}`);
  } else if (!x.style) {
    wrong++;
    if (!f) bad.push(`${x.where}: the wrong word "${x.word}" is fine, too`);
  }
});
console.log(`${right} samples, ${wrong} wrong words, ${built.length} whole apps with ${built.reduce((n, a) => n + a.files.length, 0)} files`);
console.log(bad.length ? `\n${bad.length} problems\n\n${bad.join('\n\n')}` : 'The analyzer has nothing to say.');
process.exit(bad.length ? 1 : 0);
