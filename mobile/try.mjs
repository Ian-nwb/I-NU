/** What takes so long in a cold start, and in the faculty room? */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const { appId } = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
const save = readFileSync('mobile/try.json', 'utf8').trim();
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const run = (cmd, args, timeout = 60000) => { try { return execFileSync(cmd, args, { maxBuffer: 1e8, timeout, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return null; } };
const shell = (...a) => run('adb', ['shell', ...a])?.toString().trim() ?? '';
const say = (...a) => console.log('>>', ...a);
process.on('uncaughtException', (e) => { say('END', String(e?.message ?? e).slice(0, 300)); process.exit(0); });
import('node:fs').then(({ mkdirSync }) => mkdirSync('phone', { recursive: true }));
const { writeFileSync } = await import('node:fs');
let shots = 0;
const shot = (n) => { const d = run('adb', ['exec-out', 'screencap', '-p'], 30000); if (d) writeFileSync(`phone/${String(++shots).padStart(2, '0')}-${n}.png`, d); say('picture', n, d?.length ?? 'NONE'); };
run('adb', process.env.TRY === 'granted' ? ['install', '-r', '-g', process.argv[2]] : ['install', '-r', process.argv[2]], 120000);
shell('cmd', 'connectivity', 'airplane-mode', 'enable');
shell('logcat', '-c');
async function open() {
  shell('am', 'start', '-W', '-n', `${appId}/.MainActivity`);
  let page;
  for (let i = 0; i < 120 && !page; i++) {
    const pid = shell('pidof', appId);
    try {
      run('adb', ['forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`]);
      page = (await (await fetch('http://127.0.0.1:9222/json/list')).json()).find((p) => p.type === 'page' && !p.url.startsWith('about:'));
    } catch {}
    if (!page) await wait(500);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => ((ws.onopen = ok), (ws.onerror = no)));
  const open = new Map();
  let n = 0;
  ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) return open.get(m.id)?.(m), open.delete(m.id); if (m.method === 'Runtime.exceptionThrown') say('error', m.params.exceptionDetails.exception?.description); };
  const send = (method, params = {}) => new Promise((ok) => (open.set(++n, ok), ws.send(JSON.stringify({ id: n, method, params }))));
  await send('Runtime.enable');
  const js = async (code, ms = 90000) => {
    const late = wait(ms).then(() => Promise.reject(new Error('no answer')));
    const r = (await Promise.race([send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }), late])).result;
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (code, what, s = 90) => { for (const end = Date.now() + s * 1000; Date.now() < end; ) { if (await js(code)) return say('ok', what); await wait(200); } say('NOT', what); };
  return { js, until, send, close: () => ws.close() };
}
const app = await open();
await app.until(`!!document.querySelector('.gate')`, 'gate');
say(await app.js(`navigator.userAgent.match(/Chrome\\/[\\d.]+/)?.[0]`), process.env.TRY);
const press = async (label) => { await app.until(`(() => { const b = [...document.querySelectorAll('button')].find((e) => !e.disabled && e.textContent.trim().startsWith(${JSON.stringify(label)})); b?.click(); return !!b; })()`, label); await wait(2500); };
await wait(2000); shot('gate');
await press('Enroll'); shot('w1');
await app.js(`(() => { const i = document.querySelector('.field input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'Juan Dela Cruz'); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await wait(500);
await press('To window 2'); shot('w2');
await press('Java it is'); shot('w3');
await press('Start from zero'); shot('w4');
await press('Use the camera'); shot('camera');
shell('uiautomator', 'dump', '/sdcard/window.xml');
const yes = shell('cat', '/sdcard/window.xml').match(/permission_allow_foreground_only_button"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
say('Android asks:', !!yes);
if (yes) { shell('input', 'tap', String((+yes[1] + +yes[3]) / 2), String((+yes[2] + +yes[4]) / 2)); await wait(4000); shot('allowed'); }
await wait(5000); shot('later');
await app.js(`document.querySelector('.over .scroll, .page .scroll')?.scrollBy(0, 40)`); await wait(1500); shot('scrolled');
await app.js(`document.documentElement.style.setProperty('--x', 1), (document.querySelector('.progress i') ?? document.body).style.opacity = 0.99`); await wait(1500); shot('touched');
say(shell('logcat', '-d', '-s', 'chromium:*', 'cr_AwContents:*').split('\n').slice(-12).join('\n>> '));
say('END fine');
process.exit(0);
