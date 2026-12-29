/** What the page of a lesson uses in order to talk to the server of the lesson: fetch, EventSource, WebSocket, Socket.IO. */
import { Client, type Ask } from './client.ts';
import type { Sent } from './http.ts';
import { pack, unpack } from './io.ts';
import type { Machine } from './run.ts';

type Any = any;
/** Things a page can have ears for: `onmessage = …` and addEventListener. */
class Target {
  readonly #ears: [string, (e: Any) => void][] = [];
  [name: `on${string}`]: ((e: Any) => void) | null | undefined;
  addEventListener(name: string, f: (e: Any) => void): void {
    this.#ears.push([name, f]);
  }
  removeEventListener(name: string, f: (e: Any) => void): void {
    const i = this.#ears.findIndex(([n, g]) => n === name && g === f);
    if (i >= 0) this.#ears.splice(i, 1);
  }
  protected tell(name: string, more: object = {}): void {
    const e = { type: name, target: this, ...more };
    this[`on${name}`]?.(e);
    for (const [n, f] of [...this.#ears]) if (n === name) f(e);
  }
}
const later = (f: () => void, ms: number) => void setTimeout(f, ms);
/** Only the way counts. There is one server. */
const way = (url: unknown) => String(url).replace(/^(https?|wss?):\/\/[^/]+/, '') || '/';

/** `say` writes into the console of the page: GET /games 200. */
export function net(m: Promise<Machine>, o: { say?: (t: string) => void; slow?: number } = {}): { globals: Record<string, unknown>; packages: Record<string, unknown> } {
  const me = new Client();
  const slow = o.slow ?? 60;
  const say = o.say ?? (() => {});
  const id = Math.random().toString(36).slice(2);
  let n = 0;
  const dress = (a: Ask, at: Machine) => me.dress(a, at.clock.now());

  /* ------------------------------------------------------------- fetch */
  const fetch = async (input: Any, init: RequestInit = {}): Promise<Response> => {
    const url = way(typeof input === 'object' && 'url' in input ? input.url : input);
    const method = (init.method ?? 'GET').toUpperCase();
    const ask: Ask = { method, path: url, headers: Object.fromEntries(new Headers(init.headers).entries()) };
    const { body, signal } = init as { body?: Any; signal?: AbortSignal | null };
    if (typeof body === 'string') (ask.body = body), (ask.headers['content-type'] ??= 'text/plain;charset=UTF-8');
    else if (body instanceof URLSearchParams) (ask.body = String(body)), (ask.headers['content-type'] ??= 'application/x-www-form-urlencoded;charset=UTF-8');
    else if (body instanceof FormData) {
      const form: Record<string, string | Sent> = {};
      for (const [k, v] of body as unknown as Iterable<[string, string | File]>) form[k] = typeof v === 'string' ? v : { name: v.name, type: v.type, size: v.size, data: v.name, bytes: new Uint8Array(await v.arrayBuffer()) };
      Object.assign(ask, { form });
      // Whoever writes this header himself forgets the line between the parts, and then nobody can read it.
      ask.headers['content-type'] ??= 'multipart/form-data; boundary=----luna';
    }
    const at = await m;
    const stopped = () => {
      say(`${method} ${url} canceled`);
      return signal!.reason instanceof Error ? signal!.reason : new DOMException('The operation was aborted.', 'AbortError');
    };
    if (signal?.aborted) throw stopped();
    await new Promise<void>((ok) => later(ok, slow));
    if (signal?.aborted) throw stopped();
    const got = await at.ask(dress(ask, at));
    if (got.none) {
      say(`${method} ${url} failed`);
      throw new TypeError('Failed to fetch');
    }
    me.learn(got, undefined, at.clock.now());
    await new Promise<void>((ok) => later(ok, slow));
    if (signal?.aborted) throw stopped();
    say(`${method} ${url} ${got.status}`);
    // JavaScript never sees this header.
    const heads = got.headers.filter(([k]) => k.toLowerCase() !== 'set-cookie');
    return new Response([204, 205, 304].includes(got.status) || method === 'HEAD' ? null : got.body, { status: got.status, statusText: got.text, headers: heads });
  };

  /* ------------------------------------------------------- EventSource */
  const EventSource = class extends Target {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSED = 2;
    readonly url: string;
    readyState = 0;
    #hang?: () => void;
    #last = '';
    #retry = 3000;
    constructor(url: string) {
      super();
      this.url = way(url);
      void this.#open();
    }
    async #open(): Promise<void> {
      const at = await m;
      if (this.readyState === 2) return;
      let rest = '';
      const eat = (t: string) => {
        rest += t;
        for (let i = rest.indexOf('\n\n'); i >= 0; i = rest.indexOf('\n\n')) {
          const block = rest.slice(0, i).split('\n');
          rest = rest.slice(i + 2);
          const f = { event: 'message', data: [] as string[] };
          for (const l of block) {
            const [, k, v = ''] = /^(\w+)(?:: ?(.*))?$/.exec(l) ?? [];
            if (k === 'data') f.data.push(v);
            else if (k === 'event') f.event = v;
            else if (k === 'id') this.#last = v;
            else if (k === 'retry') this.#retry = Number(v) || this.#retry;
          }
          if (f.data.length && this.readyState === 1) this.tell(f.event, { data: f.data.join('\n'), lastEventId: this.#last });
        }
      };
      const early: string[] = [];
      const got = await at.ask(dress({ method: 'GET', path: this.url, headers: { accept: 'text/event-stream', ...(this.#last ? { 'last-event-id': this.#last } : {}) } }, at), undefined, (t) => (this.readyState === 1 ? eat(t) : early.push(t)), (hang) => (this.#hang = hang), () => this.#lost());
      const type = got.headers.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
      if (got.none || got.status !== 200 || !type.startsWith('text/event-stream')) {
        say(`GET ${this.url} ${got.none ? 'failed' : got.status}`);
        // Somebody who says no does not want to be asked again. A line that is gone may come back.
        if (got.none) return this.#lost();
        this.readyState = 2;
        return this.tell('error');
      }
      say(`GET ${this.url} 200, open`);
      if ((this.readyState as number) === 2) return this.#hang?.();
      this.readyState = 1;
      this.tell('open');
      for (const t of early) eat(t);
    }
    #lost(): void {
      if (this.readyState === 2) return;
      this.readyState = 0;
      this.tell('error');
      later(() => void this.#open(), this.#retry);
    }
    close(): void {
      if (this.readyState === 2) return;
      this.readyState = 2;
      this.#hang?.();
    }
  };

  /* --------------------------------------------------------- WebSocket */
  const WebSocket = class extends Target {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;
    readonly url: string;
    readyState = 0;
    readonly #who = `${id}-${++n}`;
    constructor(url: string) {
      super();
      this.url = String(url);
      void this.#open();
    }
    async #open(): Promise<void> {
      const at = await m;
      const early: string[] = [];
      const hear = (t: string) => {
        const end = /^\(closed, (\d+)(?:, ([\s\S]*))?\)$/.exec(t);
        if (this.readyState === 0 && !end) return void early.push(t);
        later(() => (end ? this.#end(Number(end[1]), end[2] ?? '') : this.readyState === 1 && this.tell('message', { data: t })), end ? slow * 2 : slow / 2);
      };
      await new Promise<void>((ok) => later(ok, slow));
      const got = await at.open(this.#who, way(this.url), dress({ method: 'GET', path: way(this.url), headers: {} }, at).headers, hear);
      if (got.status !== 101) {
        this.tell('error');
        return this.#end(1006, '');
      }
      if (this.readyState !== 0) return;
      this.readyState = 1;
      this.tell('open');
      early.forEach(hear);
    }
    #end(code: number, reason: string): void {
      if (this.readyState === 3) return;
      this.readyState = 3;
      this.tell('close', { code, reason, wasClean: code !== 1006 });
    }
    send(t: string): void {
      if (this.readyState === 0) throw new DOMException("Failed to execute 'send' on 'WebSocket': Still in CONNECTING state.", 'InvalidStateError');
      if (this.readyState === 1) later(() => void m.then((at) => at.says(this.#who, t)), slow / 2);
    }
    close(code = 1005, reason = ''): void {
      if (this.readyState >= 2) return;
      this.readyState = 2;
      // What was said before that still arrives.
      later(() => void m.then((at) => at.leaves(this.#who)).then(() => this.#end(code, reason)), slow);
    }
  };

  /* ---------------------------------------------------- Socket.IO */
  const io = (a?: Any, b?: Any) => {
    const opts = { auth: undefined as Any, autoConnect: true, ...(typeof a === 'object' ? a : b) } as { auth?: Any; autoConnect: boolean };
    const ears = new Map<string, ((...x: Any[]) => void)[]>();
    const waiting = new Map<number, (...x: Any[]) => void>();
    let line: InstanceType<typeof WebSocket> | undefined;
    let acks = 0;
    let tries = 0;
    let wish = false;
    let queue: string[] = [];
    const here = (name: string, ...x: Any[]) => [...(ears.get(name) ?? [])].forEach((f) => f(...x));
    const send = (t: string) => void (self.connected ? line!.send(t) : queue.push(t));
    const open = () => {
      if (line || !wish) return;
      const l = (line = new WebSocket('ws://localhost:3000/socket.io/?EIO=4&transport=websocket'));
      l.onmessage = ({ data }: { data: string }) => {
        if (data.startsWith('0')) return l.send(pack({ kind: 0, data: typeof opts.auth === 'function' ? undefined : opts.auth }));
        if (data === '2') return l.send('3');
        const p = unpack(data);
        if (!p) return;
        if (p.kind === 0) {
          self.connected = true;
          self.id = p.data.sid as string;
          tries = 0;
          here('connect');
          queue.splice(0).forEach((t) => l.send(t));
        } else if (p.kind === 4) {
          wish = false;
          line = undefined;
          l.close();
          here('connect_error', Object.assign(new Error(p.data.message as string), { data: p.data.data }));
        } else if (p.kind === 1) {
          wish = false;
          lost('io server disconnect');
          l.close();
        } else if (p.kind === 2) {
          const [name, ...x] = p.data as [string, ...Any[]];
          if (p.id !== undefined) x.push((...y: Any[]) => l.send(pack({ kind: 3, id: p.id, data: y })));
          here(name, ...x);
        } else if (p.kind === 3) {
          const f = waiting.get(p.id!);
          waiting.delete(p.id!);
          f?.(...(p.data as Any[]));
        }
      };
      l.onclose = () => {
        if (line !== l) return;
        line = undefined;
        if (self.connected) lost('transport close');
        else here('connect_error', new Error('websocket error'));
        // It tries again by itself, slower and slower.
        if (wish) later(open, Math.min(5000, 1000 * 2 ** tries++));
      };
    };
    const lost = (why: string) => {
      if (!self.connected) return;
      self.connected = false;
      self.id = undefined;
      line = undefined;
      here('disconnect', why);
    };
    const self: Any = {
      connected: false,
      id: undefined,
      get active() {
        return wish;
      },
      get auth() {
        return opts.auth as Any;
      },
      set auth(x) {
        opts.auth = x;
      },
      on: (name: string, f: (...x: Any[]) => void) => (ears.set(name, [...(ears.get(name) ?? []), f]), self),
      once: (name: string, f: (...x: Any[]) => void) => {
        const g = (...x: Any[]) => (self.off(name, g), f(...x));
        return self.on(name, g);
      },
      off: (name?: string, f?: (...x: Any[]) => void) => (name === undefined ? ears.clear() : ears.set(name, f ? (ears.get(name) ?? []).filter((g) => g !== f) : []), self),
      emit: (name: string, ...x: Any[]) => {
        const ack = typeof x.at(-1) === 'function' ? (x.pop() as (...y: Any[]) => void) : undefined;
        if (ack) waiting.set(acks, ack);
        send(pack({ kind: 2, ...(ack ? { id: acks++ } : {}), data: [name, ...x] }));
        return self;
      },
      emitWithAck: (name: string, ...x: Any[]) => new Promise((ok) => void self.emit(name, ...x, ok)),
      timeout: (ms: number) => ({
        emit: (name: string, ...x: Any[]) => {
          const ack = x.pop() as (e: Error | null, ...y: Any[]) => void;
          let done = false;
          later(() => done || ((done = true), ack(new Error('operation has timed out'))), ms);
          self.emit(name, ...x, (...y: Any[]) => done || ((done = true), ack(null, ...y)));
        },
        emitWithAck: (name: string, ...x: Any[]) => new Promise((ok, no) => void self.timeout(ms).emit(name, ...x, (e: Error | null, y: unknown) => (e ? no(e) : ok(y)))),
      }),
      connect: () => ((wish = true), open(), self),
      open: () => self.connect(),
      disconnect: () => {
        wish = false;
        const l = line;
        if (self.connected) {
          l?.send('41');
          lost('io client disconnect');
        }
        line = undefined;
        l?.close();
        return self;
      },
      close: () => self.disconnect(),
    };
    if (opts.autoConnect) {
      wish = true;
      open();
    }
    return self;
  };
  return { globals: { fetch, EventSource, WebSocket }, packages: { 'socket.io-client': { io, default: io } } };
}
