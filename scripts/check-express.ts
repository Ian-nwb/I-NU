/**
 * Does the small Express of the lessons answer like the real one? `npm run check:express`
 * The real packages lie in a folder of their own: EXPRESS=/path/to/a/folder with node_modules. See README.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { Client, read, type Ask, type Got } from '../src/serve/client.ts';
import { prepare } from '../src/serve/compile.ts';
import { Machine } from '../src/serve/run.ts';
import { SCENES, type Scene } from './serve-scenes.ts';
import { home } from './home.ts';

const HOME = home('EXPRESS');
const only = process.argv[2];

function send(a: Ask, port: number): Promise<Got> {
  return new Promise((ok) => {
    const headers: Record<string, string> = { ...a.headers };
    let body: Buffer | string | undefined = a.body;
    if (a.form) {
      const b = '----luna';
      body = Buffer.concat([...Object.entries(a.form).flatMap(([k, v]) => (typeof v === 'string' ? [Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`)] : [Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="${k}"; filename="${v.name}"\r\nContent-Type: ${v.type}\r\n\r\n`), Buffer.alloc(v.size ?? v.data.length, 1), Buffer.from('\r\n')])), Buffer.from(`--${b}--\r\n`)]);
    }
    if (body !== undefined) headers['content-length'] = String(Buffer.byteLength(body));
    const q = http.request({ port, host: '127.0.0.1', method: a.method, path: a.path, headers, timeout: 700 }, (r) => {
      let t = '';
      r.setEncoding('utf8');
      r.on('data', (d: string) => (t += d));
      const done = (none?: Got['none']) => {
        const heads: [string, string][] = [];
        for (let i = 0; i < r.rawHeaders.length; i += 2) heads.push([r.rawHeaders[i]!, r.rawHeaders[i + 1]!]);
        ok({ status: r.statusCode!, text: r.statusMessage!, headers: heads, body: t, ms: 0, ...(none ? { none } : {}) });
      };
      r.on('end', () => done());
      r.on('error', () => done('cut'));
    });
    q.on('timeout', () => (q.destroy(), ok({ status: 0, text: '', headers: [], body: '', ms: 0, none: 'silent' })));
    q.on('error', () => ok({ status: 0, text: '', headers: [], body: '', ms: 0, none: 'cut' }));
    q.end(body);
  });
}
/** What may be different: the date, the way through the code, numbers of chance. */
const clean = (g: Got): string => {
  if (g.none === 'silent') return 'no answer';
  const heads = g.headers
    .map(([k, v]) => [k.toLowerCase(), v] as const)
    .filter(([k]) => !/^(date|connection|keep-alive|last-modified|transfer-encoding)$/.test(k))
    .filter(([k]) => !(k === 'etag' && g.headers.some(([n]) => n.toLowerCase() === 'accept-ranges')))
    .filter(([k]) => !(k === 'content-length' && (/<title>Error</.test(g.body) || (g.status >= 500 && !g.body))))
    .map(([k, v]) => `${k}: ${v.replace(/Expires=[^;]*20(2[4-9]|[3-9]\d)[^;]*/, 'Expires=soon').replace(/connect\.sid=s%3A[^;]*/, 'connect.sid=…').replace(/^(\d{10})$/, 'time').replace(/t=\d+$/, 't=n').replace(/pk=:[^:]*:/, 'pk').replace(/reset=\d+/, 'reset')}`)
    .sort();
  const body = g.body.replace(/\/tmp\/express-\w+/g, '/app').replace(/(<pre>.*?)(?:<br>[\s\S]*?)<\/pre>/s, '$1</pre>');
  return `${g.status} ${g.text}\n${heads.join('\n')}\n\n${body}`;
};

let [same, all] = [0, 0];
async function scene(name: string, s: Scene): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), 'express-'));
  for (const [k, v] of Object.entries(s.files)) {
    mkdirSync(dirname(join(dir, k)), { recursive: true });
    writeFileSync(join(dir, k), v);
  }
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  symlinkSync(join(HOME, 'node_modules'), join(dir, 'node_modules'));
  const port = 21_000 + Math.floor(Math.random() * 20_000);
  const real = spawn(process.execPath, ['server.js'], { cwd: dir, env: { PATH: process.env['PATH'], PORT: String(port), ...s.env } });
  let said = '';
  real.stderr.on('data', (d: Buffer) => (said += String(d)));
  await new Promise<void>((ok) => {
    real.stdout.on('data', () => ok());
    real.on('exit', () => ok());
    setTimeout(ok, 4000);
  });
  const mine = await new Machine({ ...prepare(s.files), env: { PORT: String(port), ...s.env } }, { fast: true }).start();
  const [a, b] = [new Client(), new Client()];
  for (const line of s.asks) {
    const [x, y] = [read(line, a.vars), read(line, b.vars)];
    if (x.do !== 'ask' || y.do !== 'ask') break;
    all++;
    const g = await send(a.dress({ ...x.ask, headers: { ...x.ask.headers } }, Date.now()), port);
    a.learn(g, x.keep, Date.now());
    const h = await mine.ask(b.dress(y.ask, mine.clock.now()));
    b.learn(h, y.keep, mine.clock.now());
    const [p, q] = [clean(g), clean(h)];
    if (p === q) same++;
    else {
      const [u, v] = [p.split('\n'), q.split('\n')];
      console.log(`\n${name}: ${line.split('\n').join(' | ').slice(0, 120)}\n${u.filter((l) => !v.includes(l)).map((l) => `  real  ${l.slice(0, 300)}`).join('\n')}\n${v.filter((l) => !u.includes(l)).map((l) => `  ours  ${l.slice(0, 300)}`).join('\n')}`);
    }
  }
  real.kill();
  if (process.env['LOUD']) console.log(said.slice(0, 2000));
  rmSync(dir, { recursive: true, force: true });
}
for (const [k, s] of Object.entries(SCENES)) if (!only || k.startsWith(only)) await scene(k, s);
console.log(`\n${same} of ${all} answers the same`);
process.exitCode = same === all ? 0 : 1;
