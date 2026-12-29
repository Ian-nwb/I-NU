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
  const js = async (code, ms = 90000) => {
    const late = wait(ms).then(() => Promise.reject(new Error('no answer')));
    const r = (await Promise.race([send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }), late])).result;
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const until = async (code, what, s = 90) => { for (const end = Date.now() + s * 1000; Date.now() < end; ) { if (await js(code)) return say('ok', what); await wait(200); } say('NOT', what); };
  return { js, until, send, close: () => ws.close() };
}
const report = async (app, what) => {
  say('==', what);
  say('long work:', await app.js(`window.long.filter((x) => x[1] > 300).map((x) => x[1] + ' ms at ' + x[0]).join(', ')`));
  say('slow calls:', await app.js(`window.slow.map((x) => x[2] + ' ' + x[1] + ' ms at ' + x[0]).join(' | ').slice(0, 1800)`));
  say('sums:', await app.js(`Object.entries(window.sum).sort((a, b) => b[1][1] - a[1][1]).slice(0, 12).map(([k, v]) => k + ' ' + v[0] + 'x ' + Math.round(v[1]) + ' ms').join(' | ')`));
  await app.js(`window.long.length = 0, window.slow.length = 0, Object.keys(window.sum).forEach((k) => delete window.sum[k]), 1`);
};
let app = await open();
await app.until(`!!document.querySelector('.gate')`, 'gate');
await wait(1500);
say(await app.js(`navigator.userAgent.match(/Chrome\\/[\\d.]+/)?.[0]`));
await report(app, 'first start');
await app.js(`localStorage.setItem('ian-nwb-university', ${JSON.stringify(save)}), 1`);
await wait(1500);
await app.js(`localStorage.setItem('ian-nwb-university', ${JSON.stringify(save)}), 1`);
await wait(3000);
app.close();
for (const n of [1, 2]) {
  shell('am', 'force-stop', appId);
  await wait(3000);
  app = await open();
  await app.until(`!!document.querySelector('.slip, .gate')`, 'open');
  await wait(3000);
  await report(app, `cold start ${n}, enrolled: ${await app.js(`!!document.querySelector('.slip')`)}`);
  if (n < 2) app.close();
}
const press = (label) => app.js(`(() => { const b = [...document.querySelectorAll('button')].find((e) => !e.disabled && e.textContent.trim().startsWith(${JSON.stringify(label)})); b?.click(); return !!b; })()`);
await press('Tambay');
await wait(1500);
for (const name of ['Library', 'Faculty room', 'Canteen']) {
  await press(name);
  await app.until(`!!document.querySelector('.world') && (!!document.querySelector('.tags [data-here]') || !!document.querySelector('.world canvas[hidden]'))`, name);
  await wait(2000);
  await report(app, name);
  await app.js(`document.querySelector('.over .bar .ib').click()`);
  await wait(3500);
}
say('END fine');
process.exit(0);
