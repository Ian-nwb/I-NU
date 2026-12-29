/**
 * A small Express 5. It really runs in the lessons, without a network. npm run check:express sends the same requests to
 * the real one and compares what comes back.
 */
import { bytes, sha1, unhex } from '../lang/unix/hash.ts';
import { IncomingMessage as Incoming, length, Server, ServerResponse as Outgoing, STATUS, type Ports } from './http.ts';
import { clear, compile } from './path.ts';

type Any = any;
type Next = (e?: unknown) => void;
type Handler = (...a: Any[]) => unknown;
/** What the machine gives to Express: the ports, the files, the time, and where mistakes are written. */
export interface House {
  ports: Ports;
  env: Record<string, string | undefined>;
  file: (path: string) => string | undefined;
  now: () => number;
  /** The first line and our own files: the way through the inside of Express helps nobody. */
  trace: (e: unknown) => string;
  error: (text: string) => void;
}

/* ------------------------------------------------------------- small things */

const TYPES: Record<string, string> = {
  html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', txt: 'text/plain', text: 'text/plain', csv: 'text/csv', md: 'text/markdown', xml: 'text/xml', ics: 'text/calendar',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', ico: 'image/vnd.microsoft.icon', pdf: 'application/pdf', zip: 'application/zip', mp4: 'video/mp4', mp3: 'audio/mpeg', woff2: 'font/woff2', wasm: 'application/wasm', bin: 'application/octet-stream', webmanifest: 'application/manifest+json', form: 'application/x-www-form-urlencoded', urlencoded: 'application/x-www-form-urlencoded', multipart: 'multipart/form-data',
};
const withSet = (t: string) => (/;\s*charset=/i.test(t) || !/^(text\/|application\/(json|javascript|manifest\+json)$)/.test(t) ? t : `${t}; charset=utf-8`);
const typeOf = (t: string): string => (t.includes('/') ? withSet(t) : TYPES[t.replace(/^.*\./, '').toLowerCase()] ? withSet(TYPES[t.replace(/^.*\./, '').toLowerCase()]!) : 'application/octet-stream');
export const escapeHtml = (t: string): string => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const encodeUrl = (u: string) => u.replace(/(?:[^\x21\x23-\x3b\x3d\x3f-\x5f\x61-\x7a\x7c\x7e]|%(?:[^0-9A-Fa-f]|[0-9A-Fa-f][^0-9A-Fa-f]|$))+/g, encodeURI);
const base64 = (h: string) => btoa(String.fromCharCode(...unhex(h)));
export const etag = (body: string): string => `W/"${length(body).toString(16)}-${base64(sha1(bytes(body))).slice(0, 27)}"`;
/** http-errors: an error with a number. */
export function httpError(status: number, message = STATUS[status] ?? 'Error', more: object = {}): Error & { status: number } {
  const name = `${(STATUS[status] ?? 'Error').replace(/\W+/g, '').replace(/Error$/, '')}Error`;
  const e = new Error(message);
  Object.defineProperty(e, 'name', { value: name, configurable: true, writable: true });
  Object.defineProperty(e, 'stack', { value: (e.stack ?? '').replace(/^Error/, name), configurable: true, writable: true });
  return Object.assign(e, { status, statusCode: status, expose: status < 500 }, more) as unknown as Error & { status: number };
}
export function parseCookies(text = ''): Record<string, string> {
  const out: Record<string, string> = Object.create(null) as Record<string, string>;
  for (const p of text.split(';')) {
    const i = p.indexOf('=');
    if (i < 0) continue;
    const k = p.slice(0, i).trim();
    const v = p.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
    if (k in out) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}
/** ?team=Hawks&team=Bulls */
export function simple(text: string): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = Object.create(null) as Record<string, string>;
  const plain = (x: string) => {
    try {
      return decodeURIComponent(x.replace(/\+/g, ' '));
    } catch {
      return x;
    }
  };
  for (const p of text.split('&')) {
    if (!p) continue;
    const i = p.indexOf('=');
    const k = plain(i < 0 ? p : p.slice(0, i));
    const v = i < 0 ? '' : plain(p.slice(i + 1));
    out[k] = k in out ? [out[k]!, v].flat() : v;
  }
  return out;
}
/** The same, but points[gte]=20 becomes an object. */
export function nested(text: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(simple(text))) {
    const way = [...k.matchAll(/([^[\]]+)|\[([^[\]]*)\]/g)].map((m) => m[1] ?? m[2]!);
    let at: Any = out;
    way.forEach((w, i) => {
      if (/^(__proto__|constructor|prototype)$/.test(w)) return;
      if (i === way.length - 1) {
        if (w === '' && Array.isArray(at)) at.push(...[v].flat());
        else at[w] = w in at ? [at[w], v].flat() : v;
      } else at = at[w] ??= way[i + 1] === '' ? [] : {};
    });
  }
  return out;
}
const size = (x: string | number | undefined, or: number): number => {
  if (typeof x === 'number') return x;
  const m = /^([\d.]+)\s*(b|kb|mb|gb)?$/i.exec(x ?? '');
  return m ? Math.floor(Number(m[1]) * { b: 1, kb: 1024, mb: 1048576, gb: 1073741824 }[(m[2] ?? 'b').toLowerCase()]!) : or;
};
/** Does this type of the request belong to those? */
const isType = (req: Incoming, types: string[]): string | false | null => {
  if (req.headers['content-length'] === undefined && req.headers['transfer-encoding'] === undefined) return null;
  const has = (req.headers['content-type'] ?? '').split(';')[0]!.trim().toLowerCase();
  if (!has) return false;
  for (const t of types) {
    const full = t.includes('/') ? t : t.startsWith('+') ? `*/*${t}` : (TYPES[t] ?? t);
    if (full === has || full === '*/*' || (full.startsWith('*/*+') && has.endsWith(full.slice(3))) || (full.endsWith('/*') && has.startsWith(full.slice(0, -1)))) return t.includes('*') || t.startsWith('+') ? has : t;
  }
  return false;
};
const accepted = (text: string | undefined, types: string[]): string | false => {
  if (!text) return types[0] ?? false;
  const asked = text.split(',').map((p, i) => {
    const [t = '', ...rest] = p.trim().split(/\s*;\s*/);
    return { t: t.toLowerCase(), q: Number(rest.find((x) => x.startsWith('q='))?.slice(2) ?? 1), i };
  });
  const best = types
    .map((t, n) => {
      const full = (t.includes('/') ? t : (TYPES[t] ?? t)).toLowerCase();
      const hits = asked.filter((a) => a.t === full || a.t === '*/*' || (a.t.endsWith('/*') && full.startsWith(a.t.slice(0, -1)))).sort((a, b) => Number(b.t === full) - Number(a.t === full) || Number(a.t === '*/*') - Number(b.t === '*/*'));
      return { t, n, q: hits[0]?.q ?? 0, s: hits[0] ? (hits[0].t === full ? 2 : hits[0].t === '*/*' ? 0 : 1) : -1, i: hits[0]?.i ?? 99 };
    })
    .filter((x) => x.q > 0)
    .sort((a, b) => b.q - a.q || b.s - a.s || a.i - b.i || a.n - b.n);
  return best[0]?.t ?? false;
};

/* ------------------------------------------------------- request, response */

/** In its messages, Node calls them by these names. */
class IncomingMessage extends Incoming {
  app!: Any;
  res!: Response;
  next!: Next;
  route?: Any;
  body?: Any;
  params: Record<string, string | string[]> = {};
  baseUrl = '';
  originalUrl = '';
  cookies?: Record<string, string>;
  get(name: string): string | undefined {
    if (!name) throw new TypeError('name argument is required to req.get');
    const k = name.toLowerCase();
    return k === 'referer' || k === 'referrer' ? (this.headers['referrer'] ?? this.headers['referer']) : this.headers[k];
  }
  header(name: string): string | undefined {
    return this.get(name);
  }
  get path(): string {
    return this.url.replace(/\?.*$/s, '') || '/';
  }
  /** It can only be read. Whoever wants to change it gets an error. */
  get query(): Record<string, unknown> {
    const text = /\?(.*)$/s.exec(this.url)?.[1] ?? '';
    const how = this.app?.get('query parser') as string | boolean | ((t: string) => Record<string, unknown>) | undefined;
    if (typeof how === 'function') return how(text);
    return how === false ? {} : how === 'extended' ? nested(text) : simple(text);
  }
  get protocol(): string {
    return this.app?.get('trust proxy') ? (this.headers['x-forwarded-proto']?.split(',')[0]!.trim() ?? 'http') : 'http';
  }
  get secure(): boolean {
    return this.protocol === 'https';
  }
  get ip(): string {
    return this.app?.get('trust proxy') && this.headers['x-forwarded-for'] ? this.headers['x-forwarded-for'].split(',').at(-1)!.trim() : this.socket.remoteAddress;
  }
  get hostname(): string {
    return (this.headers['host'] ?? '').replace(/:\d+$/, '');
  }
  get host(): string {
    return this.headers['host'] ?? '';
  }
  get xhr(): boolean {
    return (this.headers['x-requested-with'] ?? '').toLowerCase() === 'xmlhttprequest';
  }
  is(...types: string[]): string | false | null {
    return isType(this, types.flat());
  }
  accepts(...types: string[]): string | false {
    return accepted(this.headers['accept'], types.flat());
  }
  get fresh(): boolean {
    if (this.method !== 'GET' && this.method !== 'HEAD') return false;
    const s = this.res.statusCode;
    if (!((s >= 200 && s < 300) || s === 304)) return false;
    const want = this.headers['if-none-match'];
    if (!want || /(?:^|,)\s*?no-cache\s*?(?:,|$)/.test(this.headers['cache-control'] ?? '')) return false;
    const tag = String(this.res.get('ETag') ?? '');
    return want === '*' || want.split(',').some((x) => x.trim().replace(/^W\//, '') === tag.replace(/^W\//, ''));
  }
}

export type Request = IncomingMessage;
export const Request = IncomingMessage;

class ServerResponse extends Outgoing {
  app!: Any;
  req!: Request;
  locals: Record<string, Any> = Object.create(null) as Record<string, Any>;
  status(code: number): this {
    if (!Number.isInteger(code)) throw new TypeError(`Invalid status code: ${JSON.stringify(code)}. Status code must be an integer.`);
    if (code < 100 || code > 999) throw new RangeError(`Invalid status code: ${JSON.stringify(code)}. Status code must be greater than 99 and less than 1000.`);
    this.statusCode = code;
    return this;
  }
  set(name: string | Record<string, string | string[]>, value?: Any): this {
    if (typeof name === 'object') {
      for (const [k, v] of Object.entries(name)) this.set(k, v);
      return this;
    }
    const v = Array.isArray(value) ? value.map(String) : String(value);
    return this.setHeader(name, name.toLowerCase() === 'content-type' && typeof v === 'string' ? withSet(v) : v);
  }
  header(name: string | Record<string, string | string[]>, value?: Any): this {
    return this.set(name, value);
  }
  get(name: string): string | string[] | undefined {
    return this.getHeader(name);
  }
  append(name: string, value: string | string[]): this {
    const old = this.get(name);
    return this.set(name, old === undefined ? value : [old, value].flat());
  }
  type(t: string): this {
    return this.set('Content-Type', typeOf(t));
  }
  contentType(t: string): this {
    return this.type(t);
  }
  vary(name: string): this {
    const old = String(this.get('Vary') ?? '');
    return old.toLowerCase().split(/\s*,\s*/).includes(name.toLowerCase()) ? this : this.set('Vary', old ? `${old}, ${name}` : name);
  }
  links(all: Record<string, string>): this {
    const old = this.get('Link');
    return this.set('Link', [...(old ? [String(old)] : []), ...Object.entries(all).map(([k, v]) => `<${v}>; rel="${k}"`)].join(', '));
  }
  send(body?: Any): this {
    let t = body;
    if (typeof t === 'string') {
      const has = this.get('Content-Type');
      if (typeof has === 'string') this.set('Content-Type', has.includes('charset') ? has : `${has}; charset=utf-8`);
      else this.type('html');
    } else if (t === null) t = '';
    else if (/^(boolean|number|object)$/.test(typeof t)) return this.json(t);
    if (t !== undefined) {
      if (!this.get('Transfer-Encoding')) this.set('Content-Length', length(String(t)));
      if (!this.get('ETag') && this.app?.get('etag') !== false) this.set('ETag', etag(String(t)));
    }
    if (this.req.fresh) this.status(304);
    if (this.statusCode === 204 || this.statusCode === 304) {
      for (const h of ['Content-Type', 'Content-Length', 'Transfer-Encoding']) this.removeHeader(h);
      t = '';
    }
    this.end(this.req.method === 'HEAD' ? undefined : t);
    return this;
  }
  json(value?: Any): this {
    const spaces = this.app?.get('json spaces') as number | undefined;
    const body = JSON.stringify(value, this.app?.get('json replacer') as undefined, spaces);
    if (!this.get('Content-Type')) this.set('Content-Type', 'application/json');
    return this.send(body);
  }
  sendStatus(code: number): this {
    this.status(code);
    this.type('txt');
    return this.send(STATUS[code] ?? String(code));
  }
  location(url: string): this {
    return this.set('Location', encodeUrl(String(url)));
  }
  redirect(a: number | string, b?: string): void {
    const status = typeof a === 'number' ? a : 302;
    const to = String(this.location(typeof a === 'number' ? b! : a).get('Location'));
    const kind = this.req.accepts('text', 'html');
    this.vary('Accept');
    const say = STATUS[status] ?? status;
    if (kind) this.set('Content-Type', TYPES[kind]!);
    const body = kind === 'text' ? `${say}. Redirecting to ${to}` : kind === 'html' ? `<!DOCTYPE html><head><title>${say}</title></head><body><p>${say}. Redirecting to ${escapeHtml(to)}</p></body>` : '';
    this.status(status);
    this.set('Content-Length', length(body));
    this.end(this.req.method === 'HEAD' ? undefined : body);
  }
  cookie(name: string, value: Any, o: Any = {}): this {
    const out = [`${name}=${encodeURIComponent(typeof value === 'object' ? `j:${JSON.stringify(value)}` : String(value))}`];
    let { expires } = o as { expires?: Date };
    if (o.maxAge != null) {
      expires = new Date(this.app.house.now() + Number(o.maxAge));
      out.push(`Max-Age=${Math.floor(Number(o.maxAge) / 1000)}`);
    }
    if (o.domain) out.push(`Domain=${o.domain}`);
    out.push(`Path=${o.path ?? '/'}`);
    if (expires) out.push(`Expires=${expires.toUTCString()}`);
    if (o.httpOnly) out.push('HttpOnly');
    if (o.secure) out.push('Secure');
    if (o.partitioned) out.push('Partitioned');
    if (o.sameSite) out.push(`SameSite=${o.sameSite === true ? 'Strict' : String(o.sameSite).replace(/^./, (c) => c.toUpperCase())}`);
    return this.append('Set-Cookie', out.join('; '));
  }
  clearCookie(name: string, o: Any = {}): this {
    const { maxAge, ...rest } = o as { maxAge?: number };
    void maxAge;
    return this.cookie(name, '', { path: '/', ...rest, expires: new Date(1) });
  }
  attachment(name?: string): this {
    if (name) this.type(name);
    return this.set('Content-Disposition', name ? disposition(name.replace(/^.*\//, '')) : 'attachment');
  }
  format(all: Record<string, Handler>): this {
    const kinds = Object.keys(all).filter((k) => k !== 'default');
    const k = kinds.length ? this.req.accepts(kinds as unknown as string) : false;
    this.vary('Accept');
    if (k) {
      this.set('Content-Type', k.includes('/') ? k : (TYPES[k] ?? k));
      all[k]!(this.req, this, this.req.next);
    } else if (all['default']) all['default'](this.req, this, this.req.next);
    else this.req.next(httpError(406));
    return this;
  }
  sendFile(path: string, o: Any = {}, done?: Any): void {
    const back = typeof o === 'function' ? o : done;
    const root = typeof o === 'object' ? o.root : undefined;
    if (!root && !path.startsWith('/')) throw new TypeError('path must be absolute or specify root to res.sendFile');
    const from = root ? (String(root).startsWith('/') ? join(String(root)) : join('/app', String(root))) : '/';
    const sent = /(?:^|\/)\.\.(?:\/|$)/.test(path) ? httpError(403) : give(this.req, this, this.app.house, root ? join(from, path) : path, from, o as Any);
    if (sent === true) return void back?.();
    if (back) back(sent);
    else this.req.next(sent);
  }
  download(path: string, name?: string): void {
    this.set('Content-Disposition', disposition((name ?? path).replace(/^.*\//, '')));
    this.sendFile(path);
  }
  render(): void {
    this.req.next(new Error('No default engine was specified and no extension was provided.'));
  }
}
export type Response = ServerResponse;
export const Response = ServerResponse;
const disposition = (name: string) => `attachment; filename=${/^[\w!#$%&'*+.^`|~-]+$/.test(name) ? name : `"${name}"`}`;
/** A page that only says one thing. */
const page = (title: string, text: string) => `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${title}</title>\n</head>\n<body>\n<pre>${text}</pre>\n</body>\n</html>\n`;
/** /a + ../b */
export const join = (...all: string[]): string => {
  const out: string[] = [];
  for (const p of all.join('/').split('/')) if (p === '..') out.pop();
    else if (p && p !== '.') out.push(p);
  return `${all[0]?.startsWith('/') ? '/' : ''}${out.join('/')}`;
};
/** A file as an answer. True if it was sent, otherwise why not. */
function give(req: Request, res: Response, house: House, path: string, root: string, o: { maxAge?: number | string; dotfiles?: string } = {}): true | Error {
  if (root !== '/' && !`${path}/`.startsWith(`${join(root)}/`)) return httpError(403);
  if (/\/\.[^/]/.test(path.slice(root.length)) && o.dotfiles !== 'allow') return httpError(404);
  const text = house.file(path);
  if (text === undefined) return Object.assign(new Error(`ENOENT: no such file or directory, stat '${path}'`), { status: 404, statusCode: 404, expose: true, code: 'ENOENT', syscall: 'stat', path });
  if (!res.get('Content-Type')) res.set('Content-Type', typeOf(path.replace(/^.*\//, '')));
  res.set('Accept-Ranges', 'bytes');
  if (!res.get('Cache-Control')) res.set('Cache-Control', `public, max-age=${Math.floor((typeof o.maxAge === 'string' ? span(o.maxAge) : (o.maxAge ?? 0)) / 1000)}`);
  res.set('ETag', etag(text));
  if (req.fresh) {
    res.status(304);
    for (const h of ['Content-Type', 'Content-Length']) res.removeHeader(h);
    res.end();
    return true;
  }
  res.set('Content-Length', length(text));
  res.end(req.method === 'HEAD' ? undefined : text);
  return true;
}
/** '15m' in milliseconds, like the package ms. */
export function span(t: string | number): number {
  if (typeof t === 'number') return t;
  const m = /^(-?[\d.]+)\s*(ms|s|sec|seconds?|m|min|minutes?|h|hours?|d|days?|w|weeks?|y|years?)?$/i.exec(t.trim());
  if (!m) return NaN;
  const u = (m[2] ?? 'ms').toLowerCase();
  return Number(m[1]) * (u === 'ms' ? 1 : u.startsWith('s') ? 1e3 : u.startsWith('m') ? 6e4 : u.startsWith('h') ? 36e5 : u.startsWith('d') ? 864e5 : u.startsWith('w') ? 6048e5 : 315576e5);
}

/* ----------------------------------------------------------------- router */

interface Layer {
  match: (at: string) => { path: string; params: Record<string, string | string[]> } | null;
  /** app.use('/') fits every path, and cuts nothing off. */
  slash: boolean;
  route?: Route;
  handle: Handler;
}
interface Route {
  path: Any;
  methods: Set<string>;
  stack: { method: string | null; handle: Handler }[];
}
const METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'] as const;
const flat = (a: unknown[]): Any[] => a.flat(Infinity as 1) as Any[];
const later = (f: () => void) => queueMicrotask(f);
/** Calls a function of the student. If it promises something, a broken promise is an error, too. */
function call(f: Handler, a: unknown[], next: Next): void {
  try {
    const r = f(...a);
    if (r instanceof Promise) r.then(undefined, (e: unknown) => next(e || new Error('Rejected promise')));
  } catch (e) {
    next(e);
  }
}
const run = (route: Route, req: Request, res: Response, done: Next): void => {
  let i = 0;
  const method = req.method === 'HEAD' && !route.methods.has('HEAD') ? 'GET' : req.method;
  const next: Next = (e) => {
    if (e === 'route') return void done();
    if (e === 'router') return void done(e);
    let l: Route['stack'][number] | undefined;
    while ((l = route.stack[i++]) && l.method !== null && l.method !== method);
    if (!l) return void later(() => done(e));
    if (e ? l.handle.length !== 4 : l.handle.length > 3) return next(e);
    call(l.handle, e ? [e, req, res, next] : [req, res, next], next);
  };
  next();
};

export function makeExpress(house: House): Any {
  function Router(o: { mergeParams?: boolean; caseSensitive?: boolean; strict?: boolean } = {}): Any {
    const stack: Layer[] = [];
    const checks: Record<string, Handler[]> = {};
    const router: Any = (req: Request, res: Response, next: Next) => router.handle(req, res, next);
    const matcher = (path: Any, end: boolean): Layer['match'] => {
      const all = (Array.isArray(path) ? flat(path) : [path]).map((p: string | RegExp) => {
        if (p instanceof RegExp) return (at: string) => ((m) => m && { path: m[0], params: Object.fromEntries([...m].slice(1).map((v, i) => [i, clear(v ?? '')]).concat(Object.entries(m.groups ?? {}))) as Record<string, string> })(p.exec(at));
        return compile(o.strict || p === '/' ? p : String(p).replace(/\/+$/, ''), { end, sensitive: o.caseSensitive, strict: o.strict });
      });
      return (at) => {
        for (const f of all) {
          const m = f(at);
          if (m) return m;
        }
        return null;
      };
    };
    router.stack = stack;
    router.use = (...a: unknown[]) => {
      let path: Any = '/';
      const first = flat([a[0]])[0];
      if (typeof first !== 'function' && a.length) path = a.shift();
      const all = flat(a);
      if (!all.length) throw new TypeError('argument handler is required');
      for (const f of all) {
        if (typeof f !== 'function') throw new TypeError('argument handler must be a function');
        stack.push({ match: matcher(path, false), slash: path === '/', handle: f as Handler });
      }
      return router;
    };
    router.route = (path: Any) => {
      const route: Route = { path, methods: new Set(), stack: [] };
      stack.push({ match: matcher(path, true), slash: false, route, handle: (req: Request, res: Response, next: Next) => run(route, req, res, next) });
      const self: Any = { path, stack: route.stack };
      const add = (method: string | null) => (...a: unknown[]) => {
        const all = flat(a);
        if (!all.length) throw new TypeError('argument handler is required');
        for (const f of all) {
          if (typeof f !== 'function') throw new TypeError('argument handler must be a function');
          route.methods.add(method ?? '*');
          route.stack.push({ method, handle: f as Handler });
        }
        return self;
      };
      for (const m of METHODS) self[m] = add(m.toUpperCase());
      self.all = add(null);
      return self;
    };
    for (const m of [...METHODS, 'all'] as const) {
      router[m] = (path: Any, ...a: unknown[]) => (router.route(path)[m](...a), router);
    }
    router.param = (name: string, f: Handler) => ((checks[name] ??= []).push(f), router);
    router.handle = (req: Request, res: Response, out: Next) => {
      const [url, base, params] = [req.url, req.baseUrl, req.params];
      let i = 0;
      let cut = '';
      const seen: Record<string, unknown> = {};
      const options: string[] = [];
      let done: Next = (e) => {
        [req.baseUrl, req.params, req.next] = [base, params, out];
        out(e);
      };
      if (req.method === 'OPTIONS') {
        const old = done;
        done = (e) => {
          if (e || !options.length) return old(e);
          const all = [...new Set(options)].sort().join(', ');
          res.setHeader('Allow', all);
          res.setHeader('Content-Length', length(all));
          res.setHeader('Content-Type', 'text/plain');
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.end(all);
        };
      }
      const next: Next = (given) => {
        let e = given === 'route' ? undefined : given;
        if (cut) [req.url, req.baseUrl, cut] = [url, base, ''];
        if (e === 'router') return later(() => done());
        for (;;) {
          const l = stack[i++];
          if (!l) return later(() => done(e));
          let m: ReturnType<Layer['match']>;
          try {
            m = l.slash && !l.route ? { path: '', params: {} } : l.match(req.path);
          } catch (x) {
            e ??= x;
            continue;
          }
          if (!m) continue;
          if (l.route) {
            if (e) continue;
            const has = l.route.methods.has('*') || l.route.methods.has(req.method) || (req.method === 'HEAD' && l.route.methods.has('GET'));
            if (!has && req.method === 'OPTIONS') options.push(...l.route.methods, ...(l.route.methods.has('GET') ? ['HEAD'] : []));
            if (!has) continue;
            req.route = l.route;
          }
          const hit = m;
          req.next = next;
          req.params = o.mergeParams ? { ...params, ...hit.params } : hit.params;
          const go = () => {
            if (l.route) return l.handle(req, res, next);
            if (hit.path) {
              cut = hit.path;
              const rest = req.url.slice(cut.length);
              req.url = rest.startsWith('/') ? rest : `/${rest}`;
              req.baseUrl = base + cut.replace(/\/$/, '');
            }
            if (e ? l.handle.length !== 4 : l.handle.length > 3) return next(e);
            return call(l.handle, e ? [e, req, res, next] : [req, res, next], next);
          };
          const asks = Object.entries(hit.params).flatMap(([k, v]) => (seen[k] === v ? [] : (checks[k] ?? []).map((f) => [f, v, k] as const)));
          if (!asks.length) return void go();
          let n = 0;
          const ask: Next = (x) => {
            if (x) return next(x);
            const c = asks[n++];
            if (!c) return void go();
            seen[c[2]] = c[1];
            call(c[0], [req, res, ask, c[1], c[2]], ask);
          };
          return ask();
        }
      };
      next();
    };
    return router;
  }

  /** What comes after the last middleware: 404, or the error. */
  const last = (app: Any, req: Request, res: Response): Next => (e) => {
    if (!e && res.headersSent) return;
    let status = 404;
    let text = `Cannot ${req.method} ${encodeUrl((req.originalUrl || req.url).replace(/\?.*$/s, ''))}`;
    if (e) {
      const x = e as { status?: number; statusCode?: number; headers?: Record<string, string> };
      const ok = (n: unknown): n is number => typeof n === 'number' && n >= 400 && n < 600;
      status = ok(x.status) ? x.status : ok(x.statusCode) ? x.statusCode : ok(res.statusCode) ? res.statusCode : 500;
      text = house.env['NODE_ENV'] === 'production' ? (STATUS[status] ?? '') : house.trace(e);
      if (house.env['NODE_ENV'] !== 'test' && app.get('env') !== 'test') house.error(house.trace(e));
      if (res.headersSent) return void (res.writableEnded || (res.emit('broken'), (res.writableEnded = true)));
      for (const [k, v] of Object.entries(x.headers ?? {})) res.setHeader(k, v);
    }
    const body = page('Error', escapeHtml(text).replaceAll('\n', '<br>').replaceAll('  ', ' &nbsp;'));
    res.statusCode = status;
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Length', length(body));
    res.end(req.method === 'HEAD' ? undefined : body);
  };

  function express(): Any {
    const settings: Record<string, Any> = { 'x-powered-by': true, env: house.env['NODE_ENV'] || 'development', etag: 'weak', 'query parser': 'simple', 'jsonp callback name': 'callback', views: '/app/views' };
    let router: Any;
    const mine = () => (router ??= Router({ caseSensitive: !!settings['case sensitive routing'], strict: !!settings['strict routing'] }));
    const app: Any = (req: Request, res: Response, next?: Next) => app.handle(req, res, next);
    app.house = house;
    app.settings = settings;
    app.locals = Object.assign(Object.create(null) as object, { settings });
    app.mountpath = '/';
    app.set = (k: string, ...v: unknown[]) => (v.length ? ((settings[k] = v[0]), app) : settings[k]);
    app.enable = (k: string) => app.set(k, true);
    app.disable = (k: string) => app.set(k, false);
    app.enabled = (k: string) => !!settings[k];
    app.disabled = (k: string) => !settings[k];
    app.handle = (req: Request, res: Response, done?: Next) => {
      if (settings['x-powered-by']) res.setHeader('X-Powered-By', 'Express');
      const outer = [req.app, res.app] as const;
      [req.app, res.app, req.res, res.req] = [app, app, res, req];
      req.originalUrl ||= req.url;
      if (!done) res.locals = Object.create(null) as Record<string, Any>;
      mine().handle(req, res, done ? (e?: unknown) => (([req.app, res.app] = outer), done(e)) : last(app, req, res));
    };
    app.use = (...a: unknown[]) => {
      const first = flat([a[0]])[0];
      const rest = typeof first !== 'function' && a.length ? flat(a.slice(1)) : flat(a);
      if (!rest.length || rest.some((f) => f === undefined)) {
        if (rest.length && a.length > 1) throw new TypeError('argument handler must be a function');
        throw new TypeError('app.use() requires a middleware function');
      }
      mine().use(...a);
      return app;
    };
    app.route = (p: Any) => mine().route(p);
    app.param = (n: string, f: Handler) => (mine().param(n, f), app);
    for (const m of [...METHODS, 'all'] as const) app[m] = (path: Any, ...a: unknown[]) => (m === 'get' && !a.length ? settings[path as string] : (mine()[m](path, ...a), app));
    app.listen = (...a: unknown[]) => {
      const s = new Server((q, r) => app(q, r), house.ports);
      const done = a.find((x) => typeof x === 'function') as ((e?: Error) => void) | undefined;
      // Since Express 5, the function also hears when the port is taken.
      if (done) s.once('error', done);
      return s.listen(...a);
    };
    return app;
  }

  /* ---------------------------------------------------------- the body */

  const body = (o: { type?: Any; limit?: string | number }, or: string, parse: (t: string, req: Request) => unknown): Handler => {
    const types = flat([o.type ?? or]);
    return (req: Request, _res: Response, next: Next) => {
      if (!('body' in req)) req.body = undefined;
      if (req.body !== undefined || !Number(req.headers['content-length'] ?? 0)) return next();
      if (typeof types[0] === 'function' ? !types[0](req) : !isType(req, types as string[])) return next();
      const n = length(req.text);
      const limit = size(o.limit, 102400);
      if (n > limit) return next(httpError(413, 'request entity too large', { expected: n, length: n, limit, type: 'entity.too.large' }));
      try {
        req.body = parse(req.text, req);
      } catch (e) {
        return next(Object.assign(e as Error, { status: 400, statusCode: 400, expose: true, body: req.text, type: 'entity.parse.failed' }));
      }
      // Reading takes a moment.
      later(() => next());
    };
  };
  express.json = (o: { strict?: boolean; limit?: string; type?: Any; reviver?: (k: string, v: unknown) => unknown } = {}) =>
    body(o, 'application/json', (t) => {
      const first = /^[\x20\x09\x0a\x0d]*([^\x20\x09\x0a\x0d])/.exec(t)?.[1];
      if (o.strict !== false && first !== '{' && first !== '[') {
        // It takes the place of the text, so that the message fits.
        try {
          JSON.parse(t.replace(/\S/, '#'));
        } catch (e) {
          throw new SyntaxError((e as Error).message.replace(/#/g, first ?? ''));
        }
      }
      return JSON.parse(t, o.reviver);
    });
  express.urlencoded = (o: { extended?: boolean; limit?: string; type?: Any } = {}) => body(o, 'application/x-www-form-urlencoded', (t) => (o.extended ? nested(t) : simple(t)));
  express.text = (o: { limit?: string; type?: Any } = {}) => body(o, 'text/plain', (t) => t);
  express.raw = (o: { limit?: string; type?: Any } = {}) => body(o, 'application/octet-stream', (t) => t);
  express.static = (root: string, o: { index?: string | false; maxAge?: number | string; fallthrough?: boolean; dotfiles?: string; extensions?: string[] } = {}): Handler => {
    if (!root) throw new TypeError('root path required');
    const at = root.startsWith('/') ? join(root) : join('/app', root);
    return (req: Request, res: Response, next: Next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        if (o.fallthrough !== false) return next();
        res.statusCode = 405;
        res.setHeader('Allow', 'GET, HEAD');
        res.setHeader('Content-Length', '0');
        return void res.end();
      }
      let path: string;
      try {
        path = decodeURIComponent(req.path);
      } catch {
        return next(httpError(400));
      }
      if (/(?:^|[\\/])\.\.(?:[\\/]|$)/.test(path)) return o.fallthrough === false ? next(httpError(403)) : next();
      const full = join(at, path);
      for (const p of path.endsWith('/') ? (o.index === false ? [] : [`${full}/${o.index ?? 'index.html'}`]) : [full, ...(o.extensions ?? []).map((x) => `${full}.${x}`)]) if (house.file(p) !== undefined && give(req, res, house, p, at, o) === true) return;
      if (!path.endsWith('/') && house.file(`${full}/${o.index || 'index.html'}`) !== undefined) {
        // serve-static has a page of its own for this.
        const to = `${req.baseUrl}${req.path}/`;
        const text = page('Redirecting', `Redirecting to ${escapeHtml(to)}`);
        res.statusCode = 301;
        for (const [k, v] of [['Content-Type', 'text/html; charset=UTF-8'], ['Content-Length', String(length(text))], ['Content-Security-Policy', "default-src 'none'"], ['X-Content-Type-Options', 'nosniff'], ['Location', to]] as const) res.setHeader(k, v);
        return void res.end(text);
      }
      return o.fallthrough === false ? next(httpError(404)) : next();
    };
  };
  express.Router = Router;
  express.request = Request.prototype;
  express.response = Response.prototype;
  return express;
}
