/** What Node gives to a server: a request that one can read, a response that one can fill, and a port to listen on. */

export const STATUS: Record<number, string> = {
  100: 'Continue', 101: 'Switching Protocols', 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 205: 'Reset Content', 206: 'Partial Content',
  300: 'Multiple Choices', 301: 'Moved Permanently', 302: 'Found', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect',
  400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable', 408: 'Request Timeout', 409: 'Conflict', 410: 'Gone',
  411: 'Length Required', 412: 'Precondition Failed', 413: 'Payload Too Large', 414: 'URI Too Long', 415: 'Unsupported Media Type', 416: 'Range Not Satisfiable', 418: "I'm a Teapot", 422: 'Unprocessable Entity', 423: 'Locked', 425: 'Too Early', 426: 'Upgrade Required', 428: 'Precondition Required', 429: 'Too Many Requests',
  500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout', 507: 'Insufficient Storage',
};
export const length = (s: string): number => new TextEncoder().encode(s).length;

/** The mistakes of Node have a code, and show it in front of the text. */
export function coded(code: string, text: string, Kind: ErrorConstructor = Error): Error & { code: string } {
  const e = Object.assign(new Kind(text), { code });
  const name = `${e.name} [${code}]`;
  Object.defineProperty(e, 'stack', { value: (e.stack ?? '').replace(/^[^\n]*/, `${name}: ${text}`), configurable: true, writable: true });
  Object.defineProperty(e, 'toString', { value: () => `${name}: ${text}` });
  return e;
}

type Ear = (...a: any[]) => void;
/** node:events */
export class EventEmitter {
  #ears = new Map<string, { f: Ear; once: boolean }[]>();
  on(name: string, f: Ear): this {
    this.#ears.set(name, [...(this.#ears.get(name) ?? []), { f, once: false }]);
    return this;
  }
  once(name: string, f: Ear): this {
    this.#ears.set(name, [...(this.#ears.get(name) ?? []), { f, once: true }]);
    return this;
  }
  off(name: string, f: Ear): this {
    const all = this.#ears.get(name) ?? [];
    const i = all.findLastIndex((e) => e.f === f);
    if (i >= 0) this.#ears.set(name, all.toSpliced(i, 1));
    return this;
  }
  addListener(name: string, f: Ear): this {
    return this.on(name, f);
  }
  removeListener(name: string, f: Ear): this {
    return this.off(name, f);
  }
  removeAllListeners(name?: string): this {
    if (name === undefined) this.#ears.clear();
    else this.#ears.delete(name);
    return this;
  }
  setMaxListeners(): this {
    return this;
  }
  listeners(name: string): Ear[] {
    return (this.#ears.get(name) ?? []).map((e) => e.f);
  }
  listenerCount(name: string): number {
    return this.#ears.get(name)?.length ?? 0;
  }
  emit(name: string, ...a: unknown[]): boolean {
    const all = this.#ears.get(name) ?? [];
    if (!all.length && name === 'error') throw a[0];
    for (const e of all) {
      if (e.once) this.off(name, e.f);
      e.f.apply(this, a);
    }
    return all.length > 0;
  }
}

/** A file that somebody sends along. */
export interface Sent {
  name: string;
  type: string;
  /** What is in it. Only the first letters matter; the rest is `size`. */
  data: string;
  /** The same as numbers, if it is a real file. */
  bytes?: Uint8Array;
  size?: number;
}
export class IncomingMessage extends EventEmitter {
  method: string;
  url: string;
  headers: Record<string, string>;
  httpVersion = '1.1';
  complete = true;
  socket = { remoteAddress: '127.0.0.1', encrypted: false, destroy: () => void 0 };
  /** The body as text, or a form with files. */
  readonly text: string;
  readonly form?: Record<string, string | Sent>;
  constructor(method: string, url: string, headers: Record<string, string>, text = '', form?: Record<string, string | Sent>) {
    super();
    this.method = method;
    this.url = url;
    this.headers = headers;
    this.text = text;
    this.form = form;
  }
  override on(name: string, f: Ear): this {
    super.on(name, f);
    // Whoever listens gets the body, a little later.
    if (name === 'data' && this.text) queueMicrotask(() => f(this.text));
    if (name === 'end') queueMicrotask(() => queueMicrotask(f as () => void));
    return this;
  }
  setEncoding(): this {
    return this;
  }
  async *[Symbol.asyncIterator](): AsyncGenerator<string> {
    if (this.text) yield this.text;
  }
}

export class ServerResponse extends EventEmitter {
  statusCode = 200;
  statusMessage = '';
  headersSent = false;
  writableEnded = false;
  /** Everything that was written, piece by piece. */
  readonly parts: string[] = [];
  readonly #heads = new Map<string, [name: string, value: string | string[]]>();
  readonly #head: boolean;
  constructor(noBody = false) {
    super();
    this.#head = noBody;
  }
  get finished(): boolean {
    return this.writableEnded;
  }
  #open(doing: string): void {
    if (this.headersSent) throw coded('ERR_HTTP_HEADERS_SENT', `Cannot ${doing} headers after they are sent to the client`);
  }
  setHeader(name: string, value: string | number | string[]): this {
    this.#open('set');
    if (value === undefined) throw coded('ERR_HTTP_INVALID_HEADER_VALUE', `Invalid value "undefined" for header "${name}"`, TypeError as unknown as ErrorConstructor);
    for (const v of [value].flat()) if (/[^\t\x20-\x7e\x80-\xff]/.test(String(v))) throw coded('ERR_INVALID_CHAR', `Invalid character in header content ["${name}"]`, TypeError as unknown as ErrorConstructor);
    this.#heads.set(name.toLowerCase(), [name, Array.isArray(value) ? value.map(String) : typeof value === 'number' ? (value as unknown as string) : value]);
    return this;
  }
  appendHeader(name: string, value: string | string[]): this {
    const old = this.getHeader(name);
    return this.setHeader(name, old === undefined ? value : [old, value].flat().map(String));
  }
  getHeader(name: string): string | string[] | undefined {
    return this.#heads.get(name.toLowerCase())?.[1];
  }
  hasHeader(name: string): boolean {
    return this.#heads.has(name.toLowerCase());
  }
  getHeaderNames(): string[] {
    return [...this.#heads.keys()];
  }
  getHeaders(): Record<string, string | string[]> {
    return Object.fromEntries([...this.#heads].map(([k, [, v]]) => [k, v]));
  }
  removeHeader(name: string): void {
    this.#open('remove');
    this.#heads.delete(name.toLowerCase());
  }
  /** Name and value, in the order in which they were set. */
  get lines(): [string, string][] {
    return [...this.#heads.values()].flatMap(([k, v]) => [v].flat().map((x) => [k, String(x)] as [string, string]));
  }
  writeHead(status: number, text?: string | Record<string, string | number>, heads?: Record<string, string | number>): this {
    this.#open('write');
    this.statusCode = status;
    if (typeof text === 'string') this.statusMessage = text;
    for (const [k, v] of Object.entries((typeof text === 'object' ? text : heads) ?? {})) this.setHeader(k, v);
    this.flushHeaders();
    return this;
  }
  flushHeaders(): void {
    if (this.headersSent) return;
    this.headersSent = true;
    this.emit('head');
  }
  write(chunk: string): boolean {
    if (this.writableEnded) throw coded('ERR_STREAM_WRITE_AFTER_END', 'write after end');
    this.flushHeaders();
    if (!this.#head) (this.parts.push(String(chunk)), this.emit('part', String(chunk)));
    return true;
  }
  end(chunk?: string): this {
    if (this.writableEnded) return this;
    if (!this.headersSent && !this.hasHeader('content-length') && !this.hasHeader('transfer-encoding') && this.statusCode !== 204 && this.statusCode !== 304) this.setHeader('Content-Length', chunk === undefined ? 0 : length(String(chunk)));
    this.flushHeaders();
    if (chunk !== undefined && chunk !== '' && !this.#head && this.statusCode !== 204 && this.statusCode !== 304) this.parts.push(String(chunk));
    this.writableEnded = true;
    queueMicrotask(() => (this.emit('finish'), this.emit('close')));
    return this;
  }
}

export type Listener = (req: IncomingMessage, res: ServerResponse) => unknown;
/** Which ports are taken. Every machine has its own. */
export type Ports = Map<number, Server>;
export class Server extends EventEmitter {
  listening = false;
  readonly handler: Listener;
  readonly #ports: Ports;
  #port = 0;
  constructor(handler: Listener, ports: Ports) {
    super();
    this.handler = handler;
    this.#ports = ports;
  }
  listen(...a: unknown[]): this {
    const o = a[0];
    const port = Number(typeof o === 'object' && o !== null ? ((o as { port?: number }).port ?? 0) : (o ?? 0)) || 0;
    const done = a.find((x) => typeof x === 'function') as Ear | undefined;
    this.#port = port || 49152 + this.#ports.size;
    if (this.#ports.has(this.#port)) {
      const e = Object.assign(coded('EADDRINUSE', `listen EADDRINUSE: address already in use :::${port}`), { errno: -98, syscall: 'listen', address: '::', port });
      queueMicrotask(() => this.emit('error', e));
      return this;
    }
    if (done) this.once('listening', done);
    this.#ports.set(this.#port, this);
    this.listening = true;
    queueMicrotask(() => this.emit('listening'));
    return this;
  }
  address(): { address: string; family: string; port: number } | null {
    return this.listening ? { address: '::', family: 'IPv6', port: this.#port } : null;
  }
  close(done?: (e?: Error) => void): this {
    this.#ports.delete(this.#port);
    this.listening = false;
    queueMicrotask(() => (this.emit('close'), done?.()));
    return this;
  }
  closeAllConnections(): void {}
  closeIdleConnections(): void {}
}
