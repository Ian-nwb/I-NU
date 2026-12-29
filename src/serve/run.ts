/** A machine on which a server runs: files, time, a console, and somebody who knocks at the port. */
import type { Ask, Got } from './client.ts';
import { Clock, turn } from './clock.ts';
import type { Ready } from './compile.ts';
import { Request, Response } from './express.ts';
import { bytes } from '../lang/unix/hash.ts';
import { coded, EventEmitter, length, STATUS, type Listener, type Ports, type Server } from './http.ts';
import { Buffer, shelve, type Inside } from './packages.ts';
import { inspect, line, trace } from './say.ts';
import type { WebSocket, WebSocketServer } from './sockets.ts';

type Any = any;
export interface Line {
  kind: 'log' | 'error';
  t: string;
}
export interface Start extends Ready {
  /** The file that starts everything. Otherwise server.js, or the first one. */
  main?: string;
  env?: Record<string, string>;
}
/** More packages, for lessons that need them. */
export type More = (x: Inside) => Record<string, unknown>;

/** Numbers that look like chance. */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const LOOP = 4000;
/** import { sign } from 'jsonwebtoken' does not work, only import jwt from 'jsonwebtoken'. */
const DEFAULT_ONLY = new Set(['jsonwebtoken', 'cors', 'cookie-parser', 'morgan']);
class Exit extends Error {}

export class Machine {
  readonly clock: Clock;
  readonly ports: Ports = new Map();
  readonly files = new Map<string, string>();
  readonly lines: Line[] = [];
  /** Somebody listens to the console, or to an open answer. */
  hear: (l: Line) => void = () => {};
  part: (text: string) => void = () => {};
  /** Something arrives on a line that is open in both directions: for whom, and what. */
  frame: (who: string, text: string) => void = () => {};
  dead = false;
  readonly #start: Start;
  readonly #shelf: Record<string, unknown>;
  readonly #process: Any;
  readonly #ready = new Map<string, { exports: Record<string, Any> }>();
  readonly #open = new Set<Response>();
  #turns = 0;

  constructor(start: Start, o: { fast?: boolean; more?: More } = {}) {
    this.#start = start;
    this.clock = new Clock(o.fast);
    this.clock.crash = (e) => this.#crash(e);
    for (const [k, v] of Object.entries({ ...start.text, ...Object.fromEntries(Object.keys(start.code).map((k) => [k, ''])) })) this.files.set(`/app/${k}`, v);
    const env: Record<string, string | undefined> = { NODE_ENV: undefined, ...start.env };
    if (env['NODE_ENV'] === undefined) delete env['NODE_ENV'];
    const signals = new (class extends EventEmitter {
      override on(name: string, f: (...a: unknown[]) => void): this {
        // Nobody can catch these two.
        if (name === 'SIGKILL' || name === 'SIGSTOP') throw Object.assign(new Error('uv_signal_start EINVAL'), { errno: -22, code: 'EINVAL', syscall: 'uv_signal_start' });
        return super.on(name, f);
      }
    })();
    this.#process = Object.assign(signals, {
      env,
      argv: ['node', '/app/server.js'],
      version: 'v24.12.0',
      pid: 4711,
      platform: 'linux',
      cwd: () => '/app',
      uptime: () => (this.clock.now() - from) / 1000,
      memoryUsage: () => ({ rss: 71_303_168, heapUsed: 18_874_368 }),
      hrtime: { bigint: () => BigInt(this.clock.now()) * 1_000_000n },
      nextTick: (f: (...a: unknown[]) => void, ...a: unknown[]) => queueMicrotask(() => f(...a)),
      exitCode: undefined as number | undefined,
      exit: (code = 0) => {
        this.#end(code ?? this.#process.exitCode ?? 0);
        throw new Exit();
      },
    });
    const from = this.clock.now();
    const inside: Inside = {
      ports: this.ports,
      env,
      files: this.files,
      file: (p) => (p.startsWith('/app/') && !(p.slice(5) in start.code) ? this.files.get(p) : p.slice(5) in start.code ? '// the code of the server' : this.files.get(p)),
      now: () => this.clock.now(),
      trace,
      error: (t) => this.#say('error', t),
      log: (t) => this.#say('log', t),
      clock: this.clock,
      dice: dice(20261229),
      knock: (app, ask) => this.#knock(app, ask),
      status: (n) => STATUS[n] ?? '',
    };
    this.#shelf = { ...shelve(inside), ...o.more?.(inside) };
    this.#shelf['node:process'] = this.#shelf['process'] = this.#process;
  }
  #say(kind: Line['kind'], t: string): void {
    const l = { kind, t };
    this.lines.push(l);
    if (this.lines.length > 400) this.lines.shift();
    this.hear(l);
  }
  /** Node has nobody who catches this. The program ends. */
  #crash(e: unknown): void {
    if (e instanceof Exit || this.dead) return;
    this.#say('error', `${e instanceof Error ? inspect(e) : `[UnhandledPromiseRejection: ${inspect(e)}]`}\n\nNode.js v24.12.0`);
    this.#end(1);
  }
  #end(code: number): void {
    if (this.dead) return;
    this.dead = true;
    this.ports.clear();
    this.clock.stop();
    for (const r of this.#open) if (!r.writableEnded) r.emit('broken');
    this.#say(code ? 'error' : 'log', code ? `The program has ended, with code ${code}.` : 'The program has ended.');
  }
  /** Mistakes that nobody has caught, from outside. */
  fell(e: unknown): void {
    this.#crash(e);
  }

  /* --------------------------------------------------------- the files */

  #find(name: string, from: string): string {
    const way = from.split('/').slice(0, -1);
    for (const p of name.split('/')) if (p === '..') way.pop();
      else if (p !== '.') way.push(p);
    return way.join('/');
  }
  #globals(file: string): Record<string, unknown> {
    const { clock } = this;
    const say = (kind: Line['kind']) => (...a: unknown[]) => this.#say(kind, line(a));
    const timer = (every: boolean) => (f: Any, ms?: number, ...a: unknown[]) => clock.set(() => f(...a), ms, every);
    const clear = (t: unknown) => clock.clear(t);
    return {
      process: this.#process,
      console: { log: say('log'), info: say('log'), debug: say('log'), warn: say('error'), error: say('error'), table: (x: unknown) => this.#say('log', inspect(x)), time: () => {}, timeEnd: (n: string) => this.#say('log', `${n}: 3.21ms`) },
      Buffer,
      Date: clock.Date,
      setTimeout: timer(false),
      setInterval: timer(true),
      setImmediate: (f: Any, ...a: unknown[]) => clock.set(() => f(...a), 0),
      clearTimeout: clear,
      clearInterval: clear,
      crypto: { randomUUID: (this.#shelf['node:crypto'] as Any).randomUUID, getRandomValues: (b: Uint8Array) => b.map(() => Math.floor(Math.random() * 256)) },
      fetch: this.#shelf['fetch'] ?? (async (url: unknown) => {
        throw Object.assign(new TypeError('fetch failed'), { cause: coded('ENOTFOUND', `getaddrinfo ENOTFOUND ${String(url).replace(/^\w+:\/\/|[/:?].*$/g, '')}`) });
      }),
      __dirname: `/app/${file}`.replace(/\/[^/]*$/, ''),
      __filename: `/app/${file}`,
      __main: file === this.main,
      __tick: () => {
        if (++this.#turns % LOOP) return true;
        const now = performance.now();
        if (now - this.#since > 1500 && this.#busy) throw new Error('This loop never ends.');
        if (!this.#busy) {
          this.#busy = true;
          this.#since = now;
          void turn().then(() => (this.#busy = false));
        }
        return true;
      },
      __late: () => Promise.resolve(),
    };
  }
  #busy = false;
  #since = 0;
  get main(): string {
    const all = Object.keys(this.#start.code);
    return this.#start.main ?? all.find((f) => /^(src\/)?server\.\w+$/.test(f)) ?? all[0]!;
  }
  /** Compiles a file into a function. The one that starts may wait for things at the top. */
  #make(file: string, wait: boolean): { run: (...a: unknown[]) => unknown; names: string[]; values: unknown[] } {
    const g = this.#globals(file);
    const names = ['require', 'module', 'exports', ...Object.keys(g)];
    const Kind = (wait ? Object.getPrototypeOf(async function () {}).constructor : Function) as FunctionConstructor;
    const run = new Kind(...names, `${this.#start.code[file]!}\n//# sourceURL=/app/${file}`) as (...a: unknown[]) => unknown;
    return { run, names, values: Object.values(g) };
  }
  #load(name: string, from: string): unknown {
    if (!name.startsWith('.') && !name.startsWith('/')) {
      if (name in this.#shelf) return this.#shelf[name];
      throw coded('ERR_MODULE_NOT_FOUND', `Cannot find package '${name}' imported from /app/${from}`);
    }
    const file = this.#find(name, from);
    if (/\.json$/.test(file) && this.#start.text[file] !== undefined) return { __esModule: true, default: JSON.parse(this.#start.text[file]!) as unknown };
    if (!(file in this.#start.code)) throw coded('ERR_MODULE_NOT_FOUND', `Cannot find module '/app/${file}' imported from /app/${from}`);
    const old = this.#ready.get(file);
    if (old) return old.exports;
    const m = { exports: {} as Record<string, Any> };
    this.#ready.set(file, m);
    const { run, values } = this.#make(file, false);
    run((n: string) => this.#want(n, file), m, m.exports, ...values);
    return m.exports;
  }
  #want(name: string, file: string): unknown {
    const x = this.#load(name, file) as Record<string, unknown>;
    for (const [n, from] of this.#start.wants[file] ?? []) {
      if (from !== name || (n === 'default' && !name.startsWith('.'))) continue;
      // Packages of the old kind only show what Node can guess from outside.
      if (n in Object(x) && !(DEFAULT_ONLY.has(name) && !name.startsWith('.'))) continue;
      throw new SyntaxError(name.startsWith('.') || name.startsWith('node:') || /^(zod|helmet)$/.test(name) ? `The requested module '${from}' does not provide an export named '${n}'` : `Named export '${n}' not found. The requested module '${from}' is a CommonJS module, which may not support all module.exports as named exports.`);
    }
    return x;
  }
  /** Everything that a file needs runs before it. Each one may wait for something at the top. */
  async #run(file: string, seen = new Set<string>()): Promise<void> {
    seen.add(file);
    for (const n of this.#start.needs?.[file] ?? []) {
      const f = this.#find(n, file);
      if (f in this.#start.code && !seen.has(f)) await this.#run(f, seen);
    }
    if (this.#ready.has(file) || this.dead) return;
    const m = { exports: {} as Record<string, Any> };
    this.#ready.set(file, m);
    const { run, values } = this.#make(file, true);
    const r = run((n: string) => this.#want(n, file), m, m.exports, ...values) as Promise<unknown>;
    let done = false;
    r.then(() => (done = true), () => (done = true));
    await this.#until(() => done, 20_000);
    if (done) await r;
  }
  /** node server.js */
  async start(): Promise<this> {
    try {
      await this.#run(this.main);
    } catch (e) {
      // In modules, `await` is a word of its own everywhere.
      if (e instanceof SyntaxError && e.message.startsWith('await is only valid')) e.message = 'Unexpected reserved word';
      if (!(e instanceof Exit)) this.#crash(e);
    }
    await turn();
    return this;
  }
  /** What the file that starts gives to others. For tests. */
  get exports(): Record<string, Any> {
    return this.#ready.get(this.main)?.exports ?? {};
  }

  /** Waits until something is so. In a hurry, the clock jumps to the next bell. */
  async #until(done: () => boolean, most: number): Promise<void> {
    const from = this.clock.now();
    for (let quiet = 0; !done() && !this.dead; ) {
      await turn();
      if (done()) return;
      if (this.clock.fast) {
        if (++quiet < 4) continue;
        const next = this.clock.soon;
        if (next === undefined || next - from > most) return;
        await this.clock.jump(next - this.clock.now());
        quiet = 0;
      } else {
        await new Promise((ok) => void setTimeout(ok, 12));
        const next = this.clock.soon;
        // Nothing is going on any more, and still no answer.
        if (this.clock.now() - from > (next === undefined ? 1600 : most)) return;
      }
    }
  }

  #server(port?: number): Server | undefined {
    return this.dead ? undefined : port ? this.ports.get(port) : [...this.ports.values()][0];
  }
  /** Somebody sends a request. */
  async ask(a: Ask, port?: number, part?: (t: string) => void, hold?: (hang: () => void) => void, over?: () => void): Promise<Got> {
    const server = this.#server(port);
    return server ? this.#knock(server.handler, a, part, hold, over) : { status: 0, text: '', headers: [], body: '', ms: 0, none: 'refused' };
  }
  /** `hold` gets a function for hanging up, if the line stays open. `over` is called when the server ends it. */
  async #knock(handler: Listener, a: Ask, part?: (t: string) => void, hold?: (hang: () => void) => void, over?: () => void): Promise<Got> {
    const from = this.clock.now();
    const none = (why: NonNullable<Got['none']>): Got => ({ status: 0, text: '', headers: [], body: '', ms: this.clock.now() - from, none: why });
    const headers = Object.fromEntries(Object.entries(a.headers).map(([k, v]) => [k.toLowerCase(), v]));
    if (a.body !== undefined) headers['content-length'] ??= String(length(a.body));
    if (a.form) headers['content-length'] ??= String(Object.values(a.form).reduce((n, f) => n + 150 + (typeof f === 'string' ? bytes(f).length : (f.size ?? f.data.length)), 60));
    const req = new Request(a.method, a.path.startsWith('/') ? a.path : `/${a.path}`, headers, a.body, a.form);
    const res = new Response(a.method === 'HEAD');
    let broken = false;
    res.on('broken', () => (broken = true));
    res.on('part', part ?? ((t: string) => this.part(t)));
    this.#open.add(res);
    try {
      const r = handler(req, res);
      if (r instanceof Promise) r.catch((e: unknown) => this.#crash(e));
    } catch (e) {
      this.#crash(e);
    }
    const given = () => res.writableEnded || broken;
    // A line that stays open has begun to answer. Then nobody waits for the end.
    await this.#until(() => given() || (res.headersSent && res.parts.length > 0 && !given()), 30_000);
    if (this.dead && !res.writableEnded) return none('cut');
    if (broken) return { ...none('cut'), status: res.statusCode, headers: res.lines, body: res.parts.join('') };
    if (!res.headersSent) {
      if (!this.clock.fast || this.clock.soon === undefined) req.emit('close');
      return none('silent');
    }
    const open = !res.writableEnded;
    if (!open) this.#open.delete(res);
    else {
      this.#lines.set(res, req);
      hold?.(() => this.#hang(res));
      if (over) (res.on('finish', over), res.on('broken', over));
    }
    return { status: res.statusCode, text: res.statusMessage || (STATUS[res.statusCode] ?? ''), headers: res.lines, body: res.parts.join(''), ms: this.clock.now() - from, ...(open ? { open } : {}) };
  }
  readonly #lines = new Map<Response, Request>();
  /** Whoever was listening goes away. */
  hangUp(): void {
    for (const res of [...this.#lines.keys()]) this.#hang(res);
  }
  #hang(res: Response): void {
    const req = this.#lines.get(res);
    this.#lines.delete(res);
    req?.emit('close');
    if (req && !res.writableEnded) res.emit('close');
  }

  /* ------------------------------------------- lines in both directions */

  readonly #talks = new Map<string, WebSocket>();
  /** new WebSocket(…): 101 if the server agrees. */
  async open(who: string, path: string, headers: Record<string, string> = {}, hear: (t: string) => void = (t) => this.frame(who, t)): Promise<Got> {
    const got = (status: number, more: Partial<Got> = {}): Got => ({ status, text: STATUS[status] ?? '', headers: [], body: '', ms: 0, ...more });
    const server = this.#server() as (Server & { wss?: WebSocketServer }) | undefined;
    if (!server) return got(0, { none: 'refused' });
    const req = new Request('GET', path, { host: 'localhost:3000', connection: 'Upgrade', upgrade: 'websocket', ...headers });
    const { wss } = server;
    let line: WebSocket | undefined;
    let refused = '';
    if (server.listenerCount('upgrade')) {
      const socket = { out: hear, taken: undefined as WebSocket | undefined, write: (t: string) => void (refused = t), end: (t = '') => void (refused ||= t || 'HTTP/1.1 400'), destroy: () => void (refused ||= 'HTTP/1.1 400'), on: () => socket, removeListener: () => socket };
      server.emit('upgrade', req, socket, '');
      await this.#until(() => !!socket.taken || !!refused, 5000);
      line = socket.taken;
      if (!line) return refused ? got(Number(/ (\d{3})/.exec(refused)?.[1] ?? 400)) : got(0, { none: 'silent' });
    } else if (!wss) return got(...(await this.ask({ method: 'GET', path, headers }).then((g) => [g.status, g] as const)));
    else {
      if (wss.options.path && wss.options.path !== path.split('?')[0]) return got(400);
      try {
        line = wss.welcome(req, hear);
      } catch (e) {
        this.#crash(e);
        return got(0, { none: 'cut' });
      }
    }
    this.#talks.set(who, line);
    line.on('close', () => this.#talks.get(who) === line && this.#talks.delete(who));
    for (let i = 0; i < 3; i++) await turn();
    return got(101);
  }
  async says(who: string, text: string): Promise<boolean> {
    const line = this.#talks.get(who);
    if (!line) return false;
    try {
      const r = line.emit('message', Buffer.from(text), false) as unknown;
      if (r instanceof Promise) await r;
    } catch (e) {
      this.#crash(e);
    }
    for (let i = 0; i < 4; i++) await turn();
    return true;
  }
  async leaves(who: string): Promise<void> {
    this.#talks.get(who)?.gone();
    this.#talks.delete(who);
    for (let i = 0; i < 3; i++) await turn();
  }
  /** docker stop, Ctrl+C, a new version: please come to an end. */
  async stop(signal = 'SIGTERM'): Promise<void> {
    if (this.dead) return;
    this.#say('log', `(${signal})`);
    try {
      if (!(this.#process as EventEmitter).listenerCount(signal)) this.#end(0);
      else {
        (this.#process as EventEmitter).emit(signal, signal);
        await this.#until(() => this.dead, 15_000);
        // With nothing left to do, Node ends by itself.
        if (!this.dead && !this.ports.size && this.clock.next === undefined) this.#end(0);
      }
    } catch (e) {
      if (!(e instanceof Exit)) this.#crash(e);
    }
  }
  async wait(ms: number): Promise<void> {
    await this.clock.jump(ms);
    for (let i = 0; i < 3; i++) await turn();
  }
}
