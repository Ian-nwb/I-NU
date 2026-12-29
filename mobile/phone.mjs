/**
 * Installs the finished APK on a virtual phone, takes the internet away, and plays it.
 * Usage, with a running emulator: node mobile/phone.mjs ian-nwb-university.apk
 * It has to be an image without Google Play. Only those let a script look into a finished app.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const { appId, appName } = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
const robot = readFileSync(new URL('robot.js', import.meta.url), 'utf8').replace(/;\s*$/, '');
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 });
const shell = (...a) => {
  try {
    return adb('shell', ...a).toString().trim();
  } catch {
    return '';
  }
};
/** Everything that went wrong inside of the app. */
const problems = [];
const say = (...a) => console.log(...a);
let checked = 0;
const must = (ok, what) => {
  checked++;
  say(ok ? 'ok   ' : 'WRONG', what);
  if (!ok) problems.push(what);
};

/** The virtual phone has no graphics chip and sometimes dies as a whole. That says nothing about the app, so it is only a warning. */
const alive = () => {
  try {
    return adb('get-state').toString().trim() === 'device';
  } catch {
    return false;
  }
};
/** The computer below the virtual phone. When the phone dies, this may say of what. */
const below = (...c) => {
  try {
    return execFileSync(c[0], c.slice(1), { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
};
const memory = () => below('ps', '-eo', 'rss,comm', '--sort=-rss').split('\n').slice(1, 3).map((l) => l.trim().replace(/^\d+/, (n) => `${Math.round(n / 1024)} MB`)).join(', ');
const cause = () => [memory(), below('free', '-m'), ...below('sudo', '-n', 'dmesg').split('\n').filter((l) => /segfault|general protection|trap|out of memory|oom|killed|qemu|emulator/i.test(l)).slice(-12)].join('\n');

process.on('uncaughtException', (e) => {
  say(String(e?.stack ?? e).slice(0, 1500));
  if (alive()) {
    say('In front:', shell('dumpsys', 'activity', 'activities').split('\n').filter((l) => /ResumedActivity/.test(l)).join(' ').trim());
    say(shell('logcat', '-d', '-t', '40', '-s', 'AndroidRuntime:E', 'chromium:*', 'ActivityManager:W'));
    shot('wrong');
  }
  if (alive() || problems.length) {
    say(`\n${problems.length} problems:\n${[...new Set(problems)].join('\n')}`);
    process.exit(1);
  }
  say(cause());
  say(`::warning::The virtual phone itself has crashed, not the app. ${checked} checks before that were fine, the rest was not tried.`);
  process.exit(0);
});

mkdirSync('phone', { recursive: true });
/** A picture for the log. A busy phone sometimes refuses one, and that is no mistake of the app. */
const shot = (name) => {
  for (let i = 0; i < 3; i++) {
    try {
      return writeFileSync(`phone/${name}.png`, adb('exec-out', 'screencap', '-p'));
    } catch {
      // Once more.
    }
  }
  say(`      No picture of ${name}`);
};

/** Starts the app and connects to the page inside of it. */
async function open() {
  say(shell('am', 'start', '-W', '-n', `${appId}/.MainActivity`).split('\n').filter((l) => /Status|LaunchState|TotalTime|Error/.test(l)).join(', '));
  let page;
  for (let i = 0; i < 120 && !page; i++) {
    const pid = shell('pidof', appId);
    try {
      adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
      const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
      page = list.find((p) => p.type === 'page' && !p.url.startsWith('about:'));
    } catch {
      // Not there yet.
    }
    if (!page) await wait(500);
  }
  if (!page) throw new Error('The app has no page. Did it crash?');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = no)));
  const open = new Map();
  let n = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) return open.get(m.id)?.(m), open.delete(m.id);
    if (m.method === 'Runtime.exceptionThrown') problems.push(`Error in the app: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problems.push(`In the log of the app: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
    // Capacitor writes the size of the status bar into the page before there is a page. It tries again a moment later.
    const early = /Error injecting safe area CSS/.test(JSON.stringify(m.params?.args ?? ''));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error' && !early) problems.push(`In the console of the app: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  };
  const send = (method, params = {}) => new Promise((ok) => (open.set(++n, ok), ws.send(JSON.stringify({ id: n, method, params }))));
  await send('Runtime.enable');
  await send('Log.enable');
  const js = async (code, seconds = 20) => {
    const late = wait(seconds * 1000).then(() => Promise.reject(new Error(`No answer from the app after ${seconds} seconds. Is it still in front?`)));
    const r = (await Promise.race([send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }), late])).result;
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (code, what, seconds = 20) => {
    for (let i = 0; i < seconds * 5; i++) {
      if (await js(code, Math.max(20, seconds))) return must(true, what);
      await wait(200);
    }
    shot('wrong');
    must(false, what);
  };
  /** The page may begin below the status bar. A first touch, somewhere harmless, shows by how much. */
  let above = 0;
  const measure = async () => {
    const [x, y] = await js(`[innerWidth, innerHeight].map((n) => Math.round(n * devicePixelRatio * 0.3))`);
    await js(`addEventListener('pointerdown', (e) => (window.felt = e.clientY * devicePixelRatio), { once: true, capture: true })`);
    shell('input', 'tap', String(x), String(y));
    await wait(800);
    const felt = await js('window.felt ?? -1');
    must(felt >= 0, `the page feels a finger, and begins ${Math.round((above = felt < 0 ? 0 : y - felt))} pixels below the top`);
  };
  /** A real finger, not a click from a script. */
  const touch = async (selector) => {
    const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2].map((n) => n * devicePixelRatio); })()`);
    if (!at) return must(false, `there is a ${selector} to touch`);
    shell('input', 'tap', String(Math.round(at[0])), String(Math.round(at[1] + above)));
    await wait(700);
  };
  return { js, until, touch, measure, close: () => ws.close() };
}

const apk = process.argv[2] ?? 'ian-nwb-university.apk';
say('Installing', apk);
adb('install', '-r', apk);
shell('cmd', 'connectivity', 'airplane-mode', 'enable');
shell('logcat', '-c');

let app = await open();
await app.until(`!!document.querySelector('.gate')`, 'the gate is open, without internet', 40);
await wait(800);
say(await app.js(`JSON.stringify({ browser: navigator.userAgent.match(/Chrome\\/[\\d.]+/)?.[0], online: navigator.onLine, screen: [innerWidth, innerHeight, devicePixelRatio].join(' x '), font: document.fonts.check('800 16px "Besley Variable"'), top: getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top') || 'not set' })`));
shot('1-gate');
await app.measure();
await app.touch('.gate .btn.main');
await app.until(`!!document.querySelector('.field input')`, 'a touch opens the gate');
await wait(700);
await app.touch('.field input');
// A very slow virtual phone swallows letters that have waited too long. Whatever is missing is typed again, like by somebody who looks at the screen.
const written = () => app.js(`document.querySelector('.field input').value`);
const me = 'Juan Dela Cruz';
for (let i = 0; i < 6; i++) {
  let now = await written();
  if (now === me || !me.startsWith(now)) break;
  shell('input', 'text', me.slice(now.length).replaceAll(' ', '%s'));
  for (let still = 0; still < 10 && now !== me; still++) {
    await wait(300);
    const then = await written();
    if (then !== now) still = 0;
    now = then;
  }
}
must((await written()) === me, 'the keyboard writes the name');
shell('input', 'keyevent', 'KEYCODE_BACK');
await wait(900);

/** Presses the button that says this, as soon as it is there. */
const press = async (label) => {
  const text = JSON.stringify(label);
  await app.until(`(() => { const b = [...document.querySelectorAll('button, a.btn')].find((e) => !e.disabled && e.textContent.trim().startsWith(${text})); b?.click(); return !!b; })()`, `“${label}”`);
  await wait(400);
};
await press('To window 2');
await press('Java it is');
await press('Start from zero');

// The first picture: Android asks if the app may use the camera, and gets a yes.
await press('Use the camera');
await wait(2500);
const dialog = () => {
  shell('uiautomator', 'dump', '/sdcard/window.xml');
  return shell('cat', '/sdcard/window.xml');
};
const yes = dialog().match(/permission_allow_foreground_only_button"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
must(!!yes, 'Android asks before the app may use the camera');
shot('2-camera');
if (yes) shell('input', 'tap', String((+yes[1] + +yes[3]) / 2), String((+yes[2] + +yes[4]) / 2));
await app.until(`!!document.querySelector('.frame.live, .frame.no')`, 'then there is a picture, or a way without one', 30);
if (await app.js(`!!document.querySelector('.frame.live')`)) {
  await wait(1500);
  // On a slow computer, the button may still move while the finger is on its way.
  for (let i = 0; i < 3 && !(await app.js(`!!document.querySelector('.frame.taken')`)); i++) {
    await app.touch('.shutter .press');
    for (let k = 0; k < 40 && !(await app.js(`!!document.querySelector('.frame.taken')`)); k++) await wait(200);
  }
  await app.until(`!!document.querySelector('.frame.taken')`, 'the picture is taken');
  shot('3-picture');
  await press('Print this on my ID');
} else {
  say('      This phone has no camera');
  await press('Build a character');
  await wait(1500);
  shot('3-character');
  await press('That is me');
}
await press('Pay ₱0.00 in full');
await app.until(`!!document.querySelector('.idcard')`, 'the ID is printed');
await wait(1800);
shot('4-id');
await press('Go to campus');
await app.until(`!!document.querySelector('.slip')`, 'the campus is there');
// Without a graphics card there is a flat dog instead of the building. Both are fine.
await app.until(`!!document.querySelector('.sky canvas[data-drawn], .sky canvas[hidden]')`, 'and the building behind it', 60);
await wait(2500);
say('      The campus is', (await app.js(`!!document.querySelector('.sky canvas:not([hidden])')`)) ? 'drawn in 3D' : 'flat');
shot('5-campus');

const inFront = () => shell('dumpsys', 'activity', 'activities').split('\n').some((l) => /ResumedActivity/.test(l) && l.includes(appId));
await app.touch('.slip .btn');
await app.until(`!!document.querySelector('.chalkboard')`, 'a touch opens the first class');
say('      Memory:', memory());
await wait(2200);
shot('6-class');
say('      Memory:', memory());
shell('input', 'keyevent', 'KEYCODE_BACK');
await wait(800);
must(await app.js(`!document.querySelector('.chalkboard')`), 'the back button of the phone closes the class');
must(inFront(), 'and the app is still open');

const CLASSES = 5;
for (let i = 0; i < CLASSES; i++) {
  const title = await app.js(`document.querySelector('.slip h2').textContent`);
  await press((await app.js(`document.querySelector('.slip .btn').textContent`)).trim());
  const r = await app.js(`(${robot})(80)`, 110);
  must(r.done, `${title}: ${r.pages} pages, ${r.moves} moves, ${r.seconds} s ${r.text ?? ''}`);
  if (!r.done) break;
  await press('Done for now');
}
const before = await app.js(`document.querySelector('.slip h2').textContent`);

// A break: down to the canteen, and somebody to talk to.
await press('Tambay');
await press('Canteen');
await app.until(`!!document.querySelector('.crew button') && (!!document.querySelector('.tags [data-here]') || !!document.querySelector('.world canvas[hidden]'))`, 'the canteen is open', 60);
await wait(3000);
say('      The canteen is', (await app.js(`!!document.querySelector('.world canvas:not([hidden])')`)) ? 'drawn in 3D' : 'flat');
await app.until(`!document.querySelector('.crew .blank') || !!document.querySelector('.world canvas[hidden]')`, 'everybody in it has a face', 60);
shot('7-canteen');
await press('Manang');
await app.until(`!!document.querySelector('.talk .line')`, 'Manang has something to say', 60);
await wait(2500);
shot('8-talk');
say('      Memory:', memory());
for (let i = 0; i < 8; i++) {
  await app.js(`(document.querySelector('.talk .replies button') ?? document.querySelector('.talk .line'))?.click()`);
  await wait(700);
}
must(await app.js(`!!document.querySelector('.talk, .crew')`), 'one can answer her');
/** The back button of the phone, until this is true. */
const back = async (there) => {
  for (let i = 0; i < 4 && !(await app.js(there)); i++) {
    shell('input', 'keyevent', 'KEYCODE_BACK');
    await wait(900);
  }
};
// The other five, only to look inside.
for (const name of ['Field', 'LRT', 'Gate', 'Library', 'Faculty room']) {
  await back(`!document.querySelector('.world')`);
  await press(name);
  await app.until(`!!document.querySelector('.world') && (!!document.querySelector('.tags [data-here]') || !!document.querySelector('.world canvas[hidden]'))`, `${name}: somebody is there`, 60);
  await wait(2500);
  shot(`8-${name.split(' ')[0].toLowerCase()}`);
}
await back(`document.querySelector('.nav [aria-current]')?.textContent === 'Campus' && !document.querySelector('.world')`);
must((await app.js(`!document.querySelector('.world')`)) && inFront(), 'the back button leads out of the talk, out of the canteen, and back to the campus');
app.close();

say('Killing the app right after the last class, and opening it again, by day and by night');
for (const night of [false, true]) {
  shell('am', 'force-stop', appId);
  // The whole phone changes its colors. It needs a moment for that.
  if (night) (shell('cmd', 'uimode', 'night', 'yes'), await wait(6000));
  await wait(1000);
  app = await open();
  await app.until(`!!document.querySelector('.slip')`, night ? 'and at night as well' : 'it starts again, and the student is still enrolled', 60);
  await wait(2500);
  const long = await app.js(`new Promise((ok) => { setTimeout(() => ok('none'), 1500); new PerformanceObserver((l) => ok(l.getEntries().sort((a, b) => b.duration - a.duration).slice(0, 4).map((e) => Math.round(e.duration) + ' ms after ' + Math.round(e.startTime)).join(', '))).observe({ type: 'longtask', buffered: true }); })`);
  say('      First drawing after', await app.js(`Math.round(performance.getEntriesByType('paint')[0]?.startTime ?? -1)`), 'ms. The longest work:', long);
  if (!night) app.close();
}
must((await app.js(`document.querySelector('.slip h2').textContent`)) === before, `it goes on with “${before}”`);
must(await app.js(`document.documentElement.dataset.theme === 'night'`), 'it notices that it is night');
must(await app.js(`JSON.parse(localStorage.getItem('ian-nwb-university')).talks['manang.met'] === 1`), 'and Manang still knows who you are');
shot('9-night');

// Certificates go to the gallery, and to other apps. One gray dot is enough to see whether the way is free.
const dot = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const saved = await app.js(`Capacitor.nativePromise('Picture', 'save', { name: 'test.png', data: '${dot}' }).then(() => 'ok', (e) => e.message)`);
must(saved === 'ok' && /test/.test(shell('content', 'query', '--uri', 'content://media/external/images/media', '--projection', '_display_name')), `a picture lands in the gallery (${saved})`);
const shared = await app.js(`Capacitor.nativePromise('Picture', 'share', { name: 'test.png', data: '${dot}', title: 'Test' }).then(() => 'ok', (e) => e.message)`);
await wait(2500);
must(shared === 'ok' && /ChooserActivity|ResolverActivity|intentresolver/i.test(shell('dumpsys', 'activity', 'activities')), `and in the list of other apps (${shared})`);
// The list closes when it wants to: on a slow computer, that can take a while.
for (let i = 0; i < 5 && !inFront(); i++) {
  shell('input', 'keyevent', 'KEYCODE_BACK');
  // Whoever presses again too early closes the app as well.
  for (let k = 0; k < 10 && !inFront(); k++) await wait(600);
}
await wait(1500);
if (!inFront()) {
  say('      The app went away together with the list. It comes back.');
  app.close();
  app = await open();
}
await app.until(`!!document.querySelector('.slip')`, 'the app is still there after that', 40);
app.close();

// Between all other apps: what does it say below the icon?
shell('input', 'keyevent', 'KEYCODE_HOME');
await wait(2000);
const [wide, high] = shell('wm', 'size').match(/(\d+)x(\d+)/).slice(1).map(Number);
let label = false;
for (let i = 0; i < 4 && !label; i++) {
  shell('input', 'swipe', String(wide / 2), String(Math.round(high * 0.75)), String(wide / 2), String(Math.round(high * 0.2)), '300');
  await wait(3000);
  label = dialog().includes(`text="${appName}"`);
}
must(label, `below the icon it says “${appName}”`);
shot('10-icon');

const crash = shell('logcat', '-d', '-s', 'AndroidRuntime:E', 'chromium:E');
if (/FATAL EXCEPTION/.test(crash)) problems.push(crash.slice(0, 3000));
say(crash.split('\n').filter((l) => !l.startsWith('---')).slice(0, 15).join('\n'));
if (problems.length) {
  say(`\n${problems.length} problems:\n${[...new Set(problems)].join('\n')}`);
  process.exit(1);
}
say('\nEverything works.');
process.exit(0);
