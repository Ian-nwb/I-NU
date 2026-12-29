/**
 * Do open lines (ws, Socket.IO, EventSource) and tests (node:test, assert, supertest) behave like the real ones? `npm run check:live`
 * The real packages lie in the same folder as those of check-express.ts.
 */
import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { host } from '../src/serve/boot.ts';
import { prepare } from '../src/serve/compile.ts';
import { play } from '../src/serve/play.ts';
import { LINES, TESTS } from './live-scenes.ts';
import { home } from './home.ts';

const HOME = home('EXPRESS');
const only = process.argv[2];
const need = createRequire(`${HOME}/package.json`);
const folder = (files: Record<string, string>): string => {
  const dir = mkdtempSync(join(tmpdir(), 'live-'));
  for (const [k, v] of Object.entries({ ...files, 'package.json': '{"type":"module"}' })) writeFileSync(join(dir, k), v);
  symlinkSync(join(HOME, 'node_modules'), join(dir, 'node_modules'));
  return dir;
};
let [same, all] = [0, 0];
const compare = (name: string, a: string, b: string) => {
  all++;
  if (a === b) return void same++;
  console.log(`\n=== ${name}\n--- real\n${b}\n--- ours\n${a}`);
};

/* tests: what the runner says, without times and without the way through Node */
const tidy = (t: string) =>
  t
    .replace(/\([\d.]+ms\)/g, '(ms)')
    .replace(/ \{\n\s+(?:generatedMessage|actual|expected):[\s\S]*?\n {2}\}/g, '')
    .replace(/^ℹ (suites|cancelled|skipped 0|todo 0|duration_ms).*\n/gm, '')
    .replace(/^test at .*\n/gm, '')
    .replace(/^\s+----\n/gm, '')
    .replace(/^\s+at (?:.*?)(?:file:\/\/)?[^\s()]*?([\w-]+\.test\.js:\d+):\d+\)?$/gm, '    at $1')
    .replace(/^\s+at (?!\w+\.test\.js:\d+$).*\n?/gm, '')
    .replace(/\n(\s+at \S+)(\n\s+at \S+)+/g, '\n$1')
    .replace(/[ \t]+$/gm, '')
    .replace(/^\s+at /gm, 'at ')
    .replace(/\n{2,}/g, '\n')
    .trim();
for (const [name, files] of Object.entries(TESTS)) {
  if (only && !name.includes(only)) continue;
  const main = Object.keys(files).find((f) => f.endsWith('.test.js'))!;
  const dir = folder(files);
  const b = await new Promise<string>((ok) => void execFile(process.execPath, ['--test', '--test-reporter=spec', main], { cwd: dir }, (_e, out, err) => ok(out + err)));
  rmSync(dir, { recursive: true });
  const { [main]: code, ...rest } = files;
  const r = await play(code!, { name: main, files: rest });
  compare(name, tidy(r.lines.filter((l) => !l.t.startsWith('The program has ended')).map((l) => l.t).join('\n')), tidy(b));
}

/* lines: the same page talks to the small server and to the real one */
const wait = (ms: number) => new Promise((ok) => void setTimeout(ok, ms));
for (const [name, { files, page }] of Object.entries(LINES)) {
  if (only && !name.includes(only)) continue;
  const go = async (use: Record<string, unknown>, log: (t: string) => void) => {
    const f = new Function('fetch', 'EventSource', 'WebSocket', 'io', 'log', 'wait', `return (async () => {${page}})()`) as (...a: unknown[]) => Promise<void>;
    await f(use['fetch'], use['EventSource'], use['WebSocket'], use['io'], log, wait);
  };
  const ours: string[] = [];
  const h = host(prepare(files) as never, () => {}, { slow: 4 })(0);
  await go({ ...h.globals, io: (h.packages['socket.io-client'] as { io: unknown }).io }, (t) => ours.push(t));

  const port = 21_000 + Math.floor(Math.random() * 20_000);
  const dir = folder(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.replaceAll('listen(3000', `listen(${port}`)])));
  const real = spawn(process.execPath, ['server.js'], { cwd: dir, env: { PATH: process.env['PATH'] } });
  await new Promise<void>((ok) => (real.stdout.on('data', () => ok()), real.stderr.on('data', (d) => console.log(String(d))), setTimeout(ok, 3000)));
  const { EventSource } = need('eventsource') as { EventSource: new (u: string) => object };
  const { io } = need('socket.io-client') as { io: (u: string, o: object) => unknown };
  const at = (u: unknown) => String(u).replace(/^(?:(https?|wss?):\/\/[^/]+)?/, `http://localhost:${port}`);
  const theirs: string[] = [];
  await go({
    fetch: (u: string, i: RequestInit) => fetch(at(u), i),
    EventSource: class extends (EventSource as never as { new (u: string): { new (): object } }) { constructor(u: string) { super(at(u)); } },
    WebSocket: class extends WebSocket { constructor(u: string) { super(at(u).replace('http', 'ws')); } },
    io: (a?: object) => io(`http://localhost:${port}`, { transports: ['websocket'], forceNew: true, ...a }),
  }, (t) => theirs.push(t));
  real.kill('SIGKILL');
  rmSync(dir, { recursive: true });
  compare(name, ours.join('\n'), theirs.join('\n'));
}
console.log(`\n${same} of ${all} are the same.`);
process.exit(same === all ? 0 : 1);
