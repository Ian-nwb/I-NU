/** A small Socket.IO: rooms, answers, a guard at the door. It speaks the real protocol (version 5) over an open line. */
import { EventEmitter, Server as Http, type IncomingMessage, type Ports } from './http.ts';

type Any = any;
type Fn = (...a: Any[]) => unknown;
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

interface Packet {
  /** 0 hello, 1 bye, 2 something happens, 3 an answer, 4 no */
  kind: number;
  id?: number;
  data?: Any;
}
/** 42["chat",{"text":"Hi"}] */
export const pack = (p: Packet): string => `4${p.kind}${p.id ?? ''}${p.data === undefined ? '' : JSON.stringify(p.data)}`;
export function unpack(t: string): Packet | undefined {
  const m = /^4(\d)(\d*)([\s\S]*)$/.exec(t);
  return m ? { kind: Number(m[1]), ...(m[2] ? { id: Number(m[2]) } : {}), ...(m[3] ? { data: JSON.parse(m[3]) as Any } : {}) } : undefined;
}

/** Who hears something? Rooms, and those who are left out. */
class Call {
  protected readonly io: Io;
  readonly #rooms: Set<string>;
  readonly #not: Set<string>;
  constructor(io: Io, rooms: Iterable<string> = [], not: Iterable<string> = []) {
    this.io = io;
    this.#rooms = new Set(rooms);
    this.#not = new Set(not);
  }
  to(room: string | string[]): Call {
    return new Call(this.io, [...this.#rooms, ...[room].flat()], this.#not);
  }
  in(room: string | string[]): Call {
    return this.to(room);
  }
  except(room: string | string[]): Call {
    return new Call(this.io, this.#rooms, [...this.#not, ...[room].flat()]);
  }
  get volatile(): this {
    return this;
  }
  #all(): Talker[] {
    const out = new Set([...this.#not].flatMap((r) => [...(this.io.rooms.get(r) ?? [])]));
    const all = this.#rooms.size ? new Set([...this.#rooms].flatMap((r) => [...(this.io.rooms.get(r) ?? [])])) : new Set(this.io.sockets.sockets.keys());
    return [...all].filter((id) => !out.has(id)).map((id) => this.io.sockets.sockets.get(id)!);
  }
  emit(name: string, ...a: Any[]): boolean {
    for (const s of this.#all()) s.emit(name, ...a);
    return true;
  }
  async fetchSockets(): Promise<Talker[]> {
    return this.#all();
  }
  socketsJoin(room: string): void {
    for (const s of this.#all()) s.join(room);
  }
  disconnectSockets(): void {
    for (const s of this.#all()) s.disconnect(true);
  }
}
/** The one on the other side, as the server sees him. */
export class Talker extends EventEmitter {
  readonly id: string;
  readonly data: Record<string, Any> = {};
  readonly rooms = new Set<string>();
  readonly handshake: Any;
  readonly request: IncomingMessage;
  connected = true;
  readonly #io: Io;
  readonly #out: (t: string) => void;
  readonly #waiting = new Map<number, Fn>();
  #n = 0;
  readonly #ears: Fn[] = [];
  readonly #any: Fn[] = [];
  constructor(io: Io, id: string, req: IncomingMessage, auth: Any, out: (t: string) => void) {
    super();
    [this.#io, this.id, this.request, this.#out] = [io, id, req, out];
    const url = new URL(req.url, 'http://localhost');
    this.handshake = { headers: req.headers, auth, query: Object.fromEntries(url.searchParams), url: req.url, address: '127.0.0.1', time: '' };
  }
  get conn(): Any {
    return { transport: { name: 'websocket' }, on() {} };
  }
  use(f: Fn): this {
    this.#ears.push(f);
    return this;
  }
  onAny(f: Fn): this {
    this.#any.push(f);
    return this;
  }
  override emit(name: string, ...a: Any[]): boolean {
    if (['newListener', 'removeListener'].includes(name)) return super.emit(name, ...a);
    if (!this.connected) return true;
    const ack = typeof a.at(-1) === 'function' ? (a.pop() as Fn) : undefined;
    const id = ack ? this.#n++ : undefined;
    if (ack) this.#waiting.set(id!, ack);
    this.#out(pack({ kind: 2, id, data: [name, ...a] }));
    return true;
  }
  emitWithAck(name: string, ...a: Any[]): Promise<unknown> {
    return new Promise((ok) => void this.emit(name, ...a, ok));
  }
  join(room: string | string[]): void {
    for (const r of [room].flat()) {
      this.rooms.add(r);
      if (!this.#io.rooms.has(r)) this.#io.rooms.set(r, new Set());
      this.#io.rooms.get(r)!.add(this.id);
    }
  }
  leave(room: string): void {
    this.rooms.delete(room);
    const r = this.#io.rooms.get(room);
    r?.delete(this.id);
    if (!r?.size) this.#io.rooms.delete(room);
  }
  to(room: string | string[]): Call {
    return new Call(this.#io, [room].flat(), [this.id]);
  }
  in(room: string | string[]): Call {
    return this.to(room);
  }
  except(room: string | string[]): Call {
    return new Call(this.#io, [], [this.id, ...[room].flat()]);
  }
  get broadcast(): Call {
    return new Call(this.#io, [], [this.id]);
  }
  get volatile(): this {
    return this;
  }
  disconnect(_close?: boolean): this {
    if (this.connected) (this.#out('41'), this.gone('server namespace disconnect'));
    return this;
  }
  /** A word from the other side. */
  heard(p: Packet): unknown {
    if (p.kind === 1) return this.gone('client namespace disconnect');
    if (p.kind === 3) {
      const f = this.#waiting.get(p.id!);
      this.#waiting.delete(p.id!);
      return f?.(...(p.data as Any[]));
    }
    if (p.kind !== 2) return undefined;
    const [name, ...a] = p.data as [string, ...Any[]];
    if (p.id !== undefined) a.push((...b: Any[]) => this.#out(pack({ kind: 3, id: p.id, data: b })));
    for (const f of this.#any) f(name, ...a);
    // Whoever throws in here ends the server, and nobody has to wait for a promise.
    const go = (i: number): void => {
      const f = this.#ears[i];
      if (!f) return void this.tell(name, ...a);
      f([name, ...a], (e?: Error) => (e ? void this.tell('error', e) : go(i + 1)));
    };
    return go(0);
  }
  /** Calls those who listen here. `emit` goes to the other side. */
  tell(name: string, ...a: Any[]): void {
    for (const f of this.listeners(name)) f.apply(this, a);
  }
  gone(why: string): void {
    if (!this.connected) return;
    this.tell('disconnecting', why);
    this.connected = false;
    for (const r of [...this.rooms]) this.leave(r);
    this.#io.sockets.sockets.delete(this.id);
    this.tell('disconnect', why);
  }
}
export class Io extends EventEmitter {
  readonly rooms = new Map<string, Set<string>>();
  readonly sockets = { sockets: new Map<string, Talker>(), adapter: { rooms: this.rooms } };
  readonly #guards: Fn[] = [];
  readonly #dice: () => number;
  #http?: Http;
  constructor(at: Any, _o: Any, ports: Ports, dice: () => number) {
    super();
    this.#dice = dice;
    if (at instanceof Http) this.attach(at);
    else if (typeof at === 'number') this.attach(new Http((_q, r) => void r.writeHead(400).end(), ports).listen(at));
  }
  attach(server: Http): this {
    this.#http = server;
    // A server with Socket.IO understands lines at this address. The rest goes on to Express.
    (server as Http & { wss?: unknown }).wss = { options: { path: '/socket.io/' }, welcome: (req: IncomingMessage, out: (t: string) => void) => this.#welcome(req, out) };
    return this;
  }
  listen(at: Any): this {
    return at instanceof Http ? this.attach(at) : this;
  }
  get engine(): Any {
    return { clientsCount: this.sockets.sockets.size, on() {} };
  }
  use(f: Fn): this {
    this.#guards.push(f);
    return this;
  }
  #id(): string {
    return Array.from({ length: 20 }, () => letters[Math.floor(this.#dice() * 64)]).join('');
  }
  #welcome(req: IncomingMessage, out: (t: string) => void): EventEmitter {
    const line = new EventEmitter() as EventEmitter & { gone: () => void };
    let who: Talker | undefined;
    out(`0${JSON.stringify({ sid: this.#id(), upgrades: [], pingInterval: 25000, pingTimeout: 20000, maxPayload: 1000000 })}`);
    line.on('message', (raw: unknown) => {
      const t = String(raw);
      if (t === '2') return void out('3');
      if (t === '3') return;
      const p = unpack(t);
      if (!p) return;
      if (p.kind !== 0) return who?.heard(p);
      const s = new Talker(this, this.#id(), req, p.data ?? {}, out);
      const go = (i: number): void => {
        const f = this.#guards[i];
        if (f) return void f(s, (e?: Error & { data?: Any }) => (e ? out(pack({ kind: 4, data: { message: e.message, ...(e.data ? { data: e.data as Any } : {}) } })) : go(i + 1)));
        who = s;
        this.sockets.sockets.set(s.id, s);
        s.join(s.id);
        out(pack({ kind: 0, data: { sid: s.id } }));
        this.emitHere('connection', s);
      };
      go(0);
    });
    line.gone = () => (who?.gone('transport close'), line.emit('close'));
    return line;
  }
  emitHere(name: string, ...a: Any[]): void {
    for (const f of [...this.listeners(name), ...(name === 'connection' ? this.listeners('connect') : [])]) f.apply(this, a);
  }
  override emit(name: string, ...a: Any[]): boolean {
    return new Call(this).emit(name, ...a);
  }
  to(room: string | string[]): Call {
    return new Call(this).to(room);
  }
  in(room: string | string[]): Call {
    return this.to(room);
  }
  except(room: string | string[]): Call {
    return new Call(this).except(room);
  }
  fetchSockets(): Promise<Talker[]> {
    return new Call(this).fetchSockets();
  }
  disconnectSockets(): void {
    new Call(this).disconnectSockets();
  }
  close(done?: () => void): Promise<void> {
    this.disconnectSockets();
    this.#http?.close(done);
    return Promise.resolve();
  }
}
export const socketIo = (ports: Ports, dice: () => number): Record<string, Any> => {
  const Own = class extends Io {
    constructor(at?: Any, o?: Any) {
      super(at, o, ports, dice);
    }
  };
  Object.defineProperty(Own, 'name', { value: 'Server' });
  return { 'socket.io': { Server: Own, Socket: Talker, default: Own } };
};
