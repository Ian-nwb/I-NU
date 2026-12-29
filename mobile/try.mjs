/** One question for a virtual phone: does it survive the first class? */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const { appId } = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
const TRY = process.env.TRY ?? 'as it is';
const save = readFileSync('mobile/try.json', 'utf8').trim();
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const run = (cmd, args, timeout = 30000) => { try { return execFileSync(cmd, args, { maxBuffer: 1e8, timeout, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return null; } };
const shell = (...a) => run('adb', ['shell', ...a])?.toString().trim() ?? '';
const say = (...a) => console.log('>>', ...a);
const crashes = () => run('sudo', ['-n', 'dmesg'])?.toString().split('\n').filter((l) => /segfault|general protection|trap/i.test(l)).join('\n') ?? '';
const end = (what) => { say('RESULT', `[${TRY}]`, what); say(crashes() || 'no segfault'); process.exit(0); };
process.on('uncaughtException', (e) => end(`DIED: ${String(e?.message ?? e).slice(0, 200)}`));
const picture = () => run('adb', ['exec-out', 'screencap', '-p'], 12000);

run('adb', ['install', '-r', process.argv[2]], 120000);
shell('cmd', 'connectivity', 'airplane-mode', 'enable');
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
  const js = async (code, ms = 20000) => {
    const late = wait(ms).then(() => Promise.reject(new Error('no answer')));
    const r = (await Promise.race([send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }), late])).result;
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (code, what, s = 40) => { for (const end = Date.now() + s * 1000; Date.now() < end; ) { if (await js(code, 4000).catch(() => false)) return say('ok', what); await wait(200); } say('NOT', what); };
  return { js, until, send };
}
const app = await open();
await app.until(`!!document.querySelector('.gate')`, 'gate');
say(await app.js(`navigator.userAgent.match(/Chrome\\/[\\d.]+/)?.[0] + ' ' + (() => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return 'no webgl2'; const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); })()`));
const has = (w) => TRY.includes(w);
const css = [
  has('no tray') && '.tray{display:none!important}',
  has('no animations') && '*,*::before,*::after{animation:none!important;transition:none!important}',
  has('plain sheet') && '.sheet{background:#fff!important;box-shadow:none!important;border-radius:0!important}.sheet::before,.sheet::after{display:none!important}',
  has('no svg') && '.over svg{display:none!important}',
  has('no code') && '.sheet pre,.sheet code,.sheet .code{display:none!important}',
  has('no strong') && '.sheet strong,.sheet mark{background:none!important}',
].filter(Boolean).join('\n');
const js = {
  'no tray, no flip': `Element.prototype.animate = () => ({ finished: Promise.resolve(), cancel() {}, finish() {}, addEventListener() {}, set onfinish(f) { f?.(); } });`,
  'no hidden studio': `const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) && !this.isConnected ? null : get.call(this, t, ...a); };`,
  'no 3D at all': `const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : get.call(this, t, ...a); };`,
}[TRY] ?? '';
await app.send('Page.enable');
await app.send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('ian-nwb-university', ${JSON.stringify(save)}); ${js}; addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = ${JSON.stringify(css)}; document.head.append(s); });` });
await app.js(`localStorage.setItem('ian-nwb-university', ${JSON.stringify(save)}), 1`);
await app.send('Page.reload');
await wait(1500);
await app.until(`!!document.querySelector('.slip')`, 'campus');
await wait(5000);
say('3D canvas:', await app.js(`!!document.querySelector('.sky canvas:not([hidden])')`), 'pictures:', await app.js(`[...document.images].filter((i) => i.src.startsWith('data:image/png')).length`));
say('picture of the campus', picture()?.length ?? 'NONE');
await app.js(`document.querySelector('.slip .btn').click()`);
await app.until(`!!document.querySelector('.chalkboard')`, 'class');
if (TRY === 'straight to the pages') await app.js(`document.querySelector('.foot .btn')?.click()`);
await wait(2500);
const p = picture();
say('picture of the class', p?.length ?? 'NONE');
if (!p) end('DIED at the class');
await wait(4000);
say('second picture', picture()?.length ?? 'NONE');
const robot = readFileSync('mobile/robot.js', 'utf8').replace(/;\s*$/, '').replace('await wait(40)', 'await wait(300)');
await app.js(`window.done = null, (${robot})(120).then((r) => (window.done = r)), 1`);
const where = `JSON.stringify({ n: document.querySelector('.count')?.textContent, h: document.querySelector('.over .sheet h2')?.textContent, in: [...new Set([...document.querySelectorAll('.over .sheet *, .over .says *')].map((e) => e.localName + (e.getAttribute('class') ? '.' + e.getAttribute('class') : '')))].join(' ').slice(0, 700) })`;
let last = '';
for (let i = 0; i < 90; i++) {
  const done = await app.js('window.done && JSON.stringify(window.done)', 6000).catch(() => 'HANG');
  if (done === 'HANG') { say('last page', last); end('DIED in the pages'); }
  if (done) { say('finished', done); break; }
  last = await app.js(where, 6000).catch(() => { say('last page', last); return end('DIED in the pages'); });
  if (!picture()) { say('last page', last); end('DIED in the pages, at a picture'); }
}
const q = picture();
say('picture later', q?.length ?? 'NONE');
end(q ? 'LIVES' : 'DIED after the class');
