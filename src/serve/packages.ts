/** What a server imports: the parts of Node, and the packages of these lessons. The bigger ones are the real ones. */
import cors from 'cors';
import helmet from 'helmet';
import * as zod from 'zod';
import { bytes, hex, join as glue, md5, sha1, sha256, unhex } from '../lang/unix/hash.ts';
import type { Ask, Got } from './client.ts';
import type { Clock } from './clock.ts';
import { httpError, join, makeExpress, parseCookies, span, type House } from './express.ts';
import { coded, EventEmitter, Server, STATUS, type Listener, type Sent } from './http.ts';
import { inspect, trace } from './say.ts';
import { socketIo } from './io.ts';
import { sockets } from './sockets.ts';
import { testing } from './testing.ts';

type Any = any;
export interface Inside extends House {
  clock: Clock;
  files: Map<string, string>;
  log: (text: string) => void;
  /** Numbers that look like chance, and are the same at every start. */
  dice: () => number;
  /** Sends a request to an app that listens nowhere. For tests. */
  knock: (app: Listener, ask: Ask) => Promise<Got>;
  status: (n: number) => string;
}

/* ------------------------------------------------------------------ bytes */

/** Bytes that know how they can be written down. */
export class Buffer extends Uint8Array {
  static override from(x: Any, how: Any = 'utf8'): Buffer {
    const b = typeof x === 'string' ? (how === 'hex' ? unhex(x) : how === 'base64' || how === 'base64url' ? Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)) : bytes(x)) : Uint8Array.from(x as Iterable<number>);
    const out = new Buffer(b.length);
    out.set(b);
    return out;
  }
  static byteLength(x: string): number {
    return bytes(x).length;
  }
  static isBuffer(x: unknown): boolean {
    return x instanceof Buffer;
  }
  static alloc(n: number): Buffer {
    return new Buffer(n);
  }
  static concat(all: Uint8Array[]): Buffer {
    return Buffer.from(glue(...all));
  }
  override toString(how = 'utf8'): string {
    if (how === 'hex') return hex(this);
    if (how.startsWith('base64')) {
      const t = btoa(String.fromCharCode(...this));
      return how === 'base64' ? t : t.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    return new TextDecoder().decode(this);
  }
  equals(b: Uint8Array): boolean {
    return this.length === b.length && this.every((x, i) => x === b[i]);
  }
}
const b64 = (h: string, url = true) => Buffer.from(h, 'hex').toString(url ? 'base64url' : 'base64');
export function hmac(key: string, text: string): string {
  let k = bytes(key);
  if (k.length > 64) k = unhex(sha256(k)) as Uint8Array<ArrayBuffer>;
  const pad = (x: number) => Uint8Array.from({ length: 64 }, (_, i) => (k[i] ?? 0) ^ x);
  return sha256(glue(pad(0x5c), unhex(sha256(glue(pad(0x36), bytes(text))))));
}

/* --------------------------------------------------------- jsonwebtoken */

const failed = (name: string, message: string, more: object = {}) => {
  const e = Object.assign(new Error(message), { name, ...more });
  Object.defineProperty(e, 'stack', { value: (e.stack ?? '').replace(/^Error/, name), configurable: true });
  return e;
};
function jwt(clock: Clock) {
  const seconds = () => Math.floor(clock.now() / 1000);
  const long = (x: string | number, from: number) => (typeof x === 'number' ? from + x : from + Math.floor(span(x) / 1000));
  class JsonWebTokenError extends Error {}
  class TokenExpiredError extends JsonWebTokenError {}
  class NotBeforeError extends JsonWebTokenError {}
  const make = (Kind: typeof JsonWebTokenError, name: string, text: string, more: object = {}) => {
    const e = new Kind(text);
    Object.defineProperty(e, 'name', { value: name, configurable: true });
    Object.defineProperty(e, 'stack', { value: (e.stack ?? '').replace(/^Error/, name), configurable: true });
    return Object.assign(e, more);
  };
  const decode = (token: string, o: { complete?: boolean } = {}): Any => {
    try {
      const [h, p, signature] = String(token).split('.');
      const header = JSON.parse(Buffer.from(h!, 'base64url').toString()) as object;
      const payload = JSON.parse(Buffer.from(p!, 'base64url').toString()) as object;
      return o.complete ? { header, payload, signature } : payload;
    } catch {
      return null;
    }
  };
  const sign = (payload: Any, key: string, o: Any = {}): string => {
    if (!key) throw new Error('secretOrPrivateKey must have a value');
    if (typeof payload === 'object' && payload.exp !== undefined && o.expiresIn !== undefined) throw new Error('Bad "options.expiresIn" option the payload already has an "exp" property.');
    const body: Any = typeof payload === 'object' ? { ...payload } : payload;
    if (typeof body === 'object') {
      if (!o.noTimestamp) body.iat ??= seconds();
      const from = body.iat ?? seconds();
      if (o.notBefore !== undefined) body.nbf = long(o.notBefore, from);
      if (o.expiresIn !== undefined) {
        body.exp = long(o.expiresIn, from);
        if (Number.isNaN(body.exp)) throw new Error('"expiresIn" should be a number of seconds or string representing a timespan eg: "1d", "20h", 60');
      }
      for (const [k, to] of [['audience', 'aud'], ['issuer', 'iss'], ['subject', 'sub'], ['jwtid', 'jti']] as const) if (o[k] !== undefined) body[to] = o[k];
    }
    const head = b64(hex(bytes(JSON.stringify({ alg: o.algorithm ?? 'HS256', typ: 'JWT', ...o.header }))));
    const text = `${head}.${b64(hex(bytes(JSON.stringify(body))))}`;
    return `${text}.${b64(hmac(key, text))}`;
  };
  const verify = (token: Any, key: string, o: Any = {}): Any => {
    if (!token) throw make(JsonWebTokenError, 'JsonWebTokenError', 'jwt must be provided');
    if (typeof token !== 'string') throw make(JsonWebTokenError, 'JsonWebTokenError', 'jwt must be a string');
    const parts = token.split('.');
    if (parts.length !== 3) throw make(JsonWebTokenError, 'JsonWebTokenError', 'jwt malformed');
    const all = decode(token, { complete: true }) as { header: { alg?: string }; payload: Any } | null;
    if (!all) throw make(JsonWebTokenError, 'JsonWebTokenError', 'invalid token');
    if (!parts[2] && key) throw make(JsonWebTokenError, 'JsonWebTokenError', 'jwt signature is required');
    if (!key) throw make(JsonWebTokenError, 'JsonWebTokenError', 'secret or public key must be provided');
    if (!(o.algorithms ?? ['HS256', 'HS384', 'HS512']).includes(all.header.alg)) throw make(JsonWebTokenError, 'JsonWebTokenError', 'invalid algorithm');
    if (b64(hmac(key, `${parts[0]}.${parts[1]}`)) !== parts[2]) throw make(JsonWebTokenError, 'JsonWebTokenError', 'invalid signature');
    const { payload } = all;
    const now = o.clockTimestamp ?? seconds();
    if (payload.nbf !== undefined && payload.nbf > now + (o.clockTolerance ?? 0)) throw make(NotBeforeError, 'NotBeforeError', 'jwt not active', { date: new Date(payload.nbf * 1000) });
    if (payload.exp !== undefined && !o.ignoreExpiration && now >= payload.exp + (o.clockTolerance ?? 0)) throw make(TokenExpiredError, 'TokenExpiredError', 'jwt expired', { expiredAt: new Date(payload.exp * 1000) });
    for (const [k, at, name] of [['audience', 'aud', 'audience'], ['issuer', 'iss', 'issuer'], ['subject', 'sub', 'subject']] as const) if (o[k] !== undefined && ![o[k]].flat().includes(payload[at])) throw make(JsonWebTokenError, 'JsonWebTokenError', `jwt ${name} invalid. expected: ${[o[k]].flat().join(' or ')}`);
    return payload;
  };
  return { sign, verify, decode, JsonWebTokenError, TokenExpiredError, NotBeforeError };
}

/* ------------------------------------------------------------ the shelf */

const ALPHABET = '0123456789abcdef';
export function shelve(x: Inside): Record<string, unknown> {
  const { clock, dice } = x;
  const letters = (n: number) => Array.from({ length: n }, () => ALPHABET[Math.floor(dice() * 16)]).join('');
  const randomBytes = (n: number) => Buffer.from(letters(n * 2), 'hex');
  const randomUUID = () => ((h) => `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${'89ab'[parseInt(h[16]!, 16) % 4]}${h.slice(17, 20)}-${h.slice(20, 32)}`)(letters(32));
  const digest = (h: string, how?: string) => (how === undefined ? Buffer.from(h, 'hex') : how === 'hex' ? h : b64(h, how === 'base64url'));
  const hashing = (f: (t: string) => string) => {
    let all = '';
    const self = { update: (t: string | Uint8Array) => ((all += typeof t === 'string' ? t : new TextDecoder().decode(t)), self), digest: (how?: string) => digest(f(all), how) };
    return self;
  };
  const crypto = {
    randomUUID,
    randomBytes,
    randomInt: (a: number, b?: number) => (b === undefined ? Math.floor(dice() * a) : a + Math.floor(dice() * (b - a))),
    createHash: (kind: string) => hashing((t) => (kind === 'md5' ? md5 : kind === 'sha1' ? sha1 : sha256)(bytes(t))),
    createHmac: (_: string, key: string) => hashing((t) => hmac(key, t)),
    timingSafeEqual: (a: Uint8Array, b: Uint8Array) => {
      if (a.length !== b.length) throw coded('ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH', 'Input buffers must have the same byte length', RangeError as unknown as ErrorConstructor);
      return a.every((v, i) => v === b[i]);
    },
  };

  /* files */
  const at = (p: unknown) => ((t) => (t.startsWith('/') ? join(t) : join('/app', t)))(String(p).replace(/^file:\/\//, ''));
  const gone = (doing: string, p: unknown) => Object.assign(new Error(`ENOENT: no such file or directory, ${doing} '${String(p)}'`), { errno: -2, code: 'ENOENT', syscall: doing.split(' ')[0], path: String(p) });
  const reading = (p: unknown, how?: Any) => {
    const t = x.files.get(at(p));
    if (t === undefined) throw gone('open', p);
    return how ? t : Buffer.from(t);
  };
  const under = (p: unknown) => [...new Set([...x.files.keys()].filter((f) => f.startsWith(`${at(p)}/`)).map((f) => f.slice(at(p).length + 1).split('/')[0]!))].sort();
  const fsp = {
    readFile: async (p: unknown, how?: Any) => reading(p, how),
    writeFile: async (p: unknown, t: unknown) => void x.files.set(at(p), typeof t === 'string' ? t : new TextDecoder().decode(t as Uint8Array)),
    appendFile: async (p: unknown, t: string) => void x.files.set(at(p), (x.files.get(at(p)) ?? '') + t),
    unlink: async (p: unknown) => {
      if (!x.files.delete(at(p))) throw gone('unlink', p);
    },
    rename: async (a: unknown, b: unknown) => {
      const t = x.files.get(at(a));
      if (t === undefined) throw gone('rename', a);
      x.files.delete(at(a));
      x.files.set(at(b), t);
    },
    rm: async (p: unknown) => void [...x.files.keys()].filter((f) => f === at(p) || f.startsWith(`${at(p)}/`)).forEach((f) => x.files.delete(f)),
    mkdir: async () => undefined,
    access: async (p: unknown) => {
      if (!x.files.has(at(p)) && !under(p).length) throw gone('access', p);
    },
    readdir: async (p: unknown) => {
      const all = under(p);
      if (!all.length) throw gone('scandir', p);
      return all;
    },
    stat: async (p: unknown) => {
      const t = x.files.get(at(p));
      if (t === undefined) throw gone('stat', p);
      return { size: bytes(t).length, isFile: () => true, isDirectory: () => false };
    },
  };
  const fs = { promises: fsp, readFileSync: reading, existsSync: (p: unknown) => x.files.has(at(p)) || under(p).length > 0, writeFileSync: (p: unknown, t: string) => void x.files.set(at(p), t), mkdirSync: () => undefined };
  const ext = (p: string) => /[^/](\.[^./]*)$/.exec(p)?.[1] ?? '';
  const base = (p: string, e = '') => ((n) => (e && n.endsWith(e) ? n.slice(0, -e.length) : n))(p.replace(/\/+$/, '').replace(/^.*\//, ''));
  const path = { join: (...a: string[]) => join(...a) || '.', resolve: (...a: string[]) => a.reduce((p, q) => (q.startsWith('/') ? join(q) : join(p, q)), '/app'), extname: ext, basename: base, dirname: (p: string) => p.replace(/\/[^/]*$/, '') || (p.startsWith('/') ? '/' : '.'), sep: '/', isAbsolute: (p: string) => p.startsWith('/') };

  /* middleware */
  const cookieParser = (secret?: string) => (req: Any, _res: Any, next: () => void) => {
    if (req.cookies) return next();
    req.secret = secret;
    req.cookies = parseCookies(req.headers.cookie);
    req.signedCookies = Object.create(null);
    for (const [k, v] of Object.entries(req.cookies as Record<string, string>)) {
      if (secret && v.startsWith('s:')) {
        const i = v.lastIndexOf('.');
        req.signedCookies[k] = v.slice(i + 1) === b64(hmac(secret, v.slice(2, i)), false).replace(/=+$/, '') ? v.slice(2, i) : false;
        delete req.cookies[k];
      } else if (v.startsWith('j:')) {
        try {
          req.cookies[k] = JSON.parse(v.slice(2));
        } catch {
          /* then it stays a text */
        }
      }
    }
    next();
  };
  const morgan = (form = 'dev') => (req: Any, res: Any, next: () => void) => {
    const from = clock.now();
    const url = req.originalUrl || req.url;
    res.on('finish', () => {
      const ms = (clock.now() - from + 0.4 + dice()).toFixed(3);
      const n = res.getHeader('content-length') ?? '-';
      const t = new Date(clock.now()).toUTCString();
      x.log(form === 'tiny' ? `${req.method} ${url} ${res.statusCode} ${n} - ${ms} ms` : form === 'dev' ? `${req.method} ${url} ${res.statusCode} ${ms} ms - ${n}` : `${req.ip} - - [${t}] "${req.method} ${url} HTTP/1.1" ${res.statusCode} ${n}${form === 'combined' ? ` "${req.get('referrer') ?? '-'}" "${req.get('user-agent') ?? '-'}"` : ''}`);
    });
    next();
  };
  const rateLimit = (o: Any = {}) => {
    const [windowMs, statusCode, message] = [o.windowMs ?? 60_000, o.statusCode ?? 429, o.message ?? 'Too many requests, please try again later.'];
    const hits = new Map<string, { n: number; ends: number }>();
    return async (req: Any, res: Any, next: () => void) => {
      if (await o.skip?.(req, res)) return next();
      const limit = typeof (o.limit ?? o.max) === 'function' ? await (o.limit ?? o.max)(req, res) : (o.limit ?? o.max ?? 5);
      const k = o.keyGenerator ? await o.keyGenerator(req, res) : req.ip;
      const now = clock.now();
      let h = hits.get(k);
      if (!h || h.ends <= now) hits.set(k, (h = { n: 0, ends: now + windowMs }));
      h.n++;
      const left = Math.max(0, limit - h.n);
      const wait = Math.max(0, Math.ceil((h.ends - now) / 1000));
      req.rateLimit = { limit, used: h.n, remaining: left, resetTime: new Date(h.ends) };
      if (o.legacyHeaders !== false) {
        res.setHeader('X-RateLimit-Limit', String(limit));
        res.setHeader('X-RateLimit-Remaining', String(left));
        res.setHeader('X-RateLimit-Reset', String(Math.ceil(h.ends / 1000)));
      }
      if (o.standardHeaders) {
        const w = Math.ceil(windowMs / 1000);
        if (o.standardHeaders === 'draft-7') {
          res.setHeader('RateLimit-Policy', `${limit};w=${w}`);
          res.setHeader('RateLimit', `limit=${limit}, remaining=${left}, reset=${wait}`);
        } else if (o.standardHeaders === 'draft-8') {
          const name = `${limit}-in-${w % 3600 === 0 ? `${w / 3600}hrs` : w % 60 === 0 ? `${w / 60}min` : `${w}sec`}`.replace('1hrs', '1hr');
          const pk = b64(sha256(bytes(String(k))).slice(0, 24), false);
          res.append('RateLimit-Policy', `"${name}"; q=${limit}; w=${w}; pk=:${pk}:`);
          res.append('RateLimit', `"${name}"; r=${left}; t=${wait}`);
        } else {
          res.setHeader('RateLimit-Policy', `${limit};w=${w}`);
          res.setHeader('RateLimit-Limit', String(limit));
          res.setHeader('RateLimit-Remaining', String(left));
          res.setHeader('RateLimit-Reset', String(wait));
        }
      }
      if (o.skipSuccessfulRequests) res.on('finish', () => res.statusCode < 400 && h.n--);
      if (h.n <= limit) return next();
      if (o.legacyHeaders !== false || o.standardHeaders) res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
      if (o.handler) return o.handler(req, res, next, { limit, windowMs, statusCode, message });
      res.status(statusCode);
      res.send(typeof message === 'function' ? await message(req, res) : message);
    };
  };
  const session = (o: Any) => {
    const name = o.name ?? 'connect.sid';
    const secret = [o.secret].flat()[0] as string;
    if (!secret) throw new Error('secret option required for sessions');
    const store = new Map<string, { data: string; ends?: number }>();
    const cookie = { path: '/', httpOnly: true, ...o.cookie };
    class Session {
      declare req: Any;
      declare id: string;
      constructor(req: Any, id: string, data: object = {}) {
        Object.defineProperty(this, 'req', { value: req, enumerable: false });
        Object.defineProperty(this, 'id', { value: id, enumerable: false });
        Object.assign(this, data);
      }
      regenerate(done: (e?: Error) => void) {
        store.delete(this.id);
        this.req.session = new Session(this.req, randomBytes(24).toString('base64url'));
        queueMicrotask(() => done());
        return this;
      }
      destroy(done?: (e?: Error) => void) {
        store.delete(this.id);
        delete this.req.session;
        queueMicrotask(() => done?.());
        return this;
      }
      save(done?: (e?: Error) => void) {
        const old = store.get(this.id);
        store.set(this.id, { data: JSON.stringify(this), ends: cookie.maxAge ? clock.now() + cookie.maxAge : undefined, ...(old && !cookie.maxAge ? { ends: old.ends } : {}) });
        queueMicrotask(() => done?.());
        return this;
      }
    }
    return (req: Any, res: Any, next: () => void) => {
      const raw = parseCookies(req.headers.cookie)[name];
      const i = raw?.lastIndexOf('.') ?? -1;
      const id = raw?.startsWith('s:') && raw.slice(i + 1) === b64(hmac(secret, raw.slice(2, i)), false).replace(/=+$/, '') ? raw.slice(2, i) : undefined;
      const had = id ? store.get(id) : undefined;
      const good = had && (had.ends === undefined || had.ends > clock.now()) ? had : undefined;
      const first = (req.session = good ? new Session(req, id!, JSON.parse(good.data) as object) : new Session(req, randomBytes(24).toString('base64url')));
      const before = JSON.stringify(first);
      // The cookie is only written when the answer goes out.
      const end = res.end;
      res.end = (...a: unknown[]) => {
        const s = req.session as Session | undefined;
        if (s) {
          const fresh = s !== first || !good;
          const changed = JSON.stringify(s) !== before || s !== first;
          if (changed || (fresh && o.saveUninitialized !== false) || o.resave !== false) if (changed || good || o.saveUninitialized !== false) s.save();
          if ((fresh && (changed || o.saveUninitialized !== false)) || (o.rolling && good)) if (!res.headersSent && !(cookie.secure === true && !req.secure)) res.cookie(name, `s:${s.id}.${b64(hmac(secret, s.id), false).replace(/=+$/, '')}`, cookie);
        }
        return end.apply(res, a);
      };
      next();
    };
  };
  /** Numbers in front of a file say what it really is. */
  const multer = (o: Any = {}) => {
    const take = (fields: { name: string; max: number }[] | null, single: boolean) => (req: Any, _res: Any, next: (e?: unknown) => void) => {
      if (!String(req.headers['content-type'] ?? '').startsWith('multipart/form-data')) return next();
      if (!/boundary=/.test(String(req.headers['content-type']))) return next(new Error('Multipart: Boundary not found'));
      const fail = (code: string, text: string, field?: string) => {
        const e = failed('MulterError', text, { code, field });
        return next(e);
      };
      req.body = Object.create(null);
      const all = Object.entries((req.form ?? {}) as Record<string, string | Sent>);
      for (const [k, v] of all) if (typeof v === 'string') req.body[k] = v;
      const files = all.filter(([, v]) => typeof v !== 'string') as [string, Sent][];
      let i = 0;
      const one = (): unknown => {
        const f = files[i++];
        if (!f) return queueMicrotask(() => next());
        const [field, s] = f;
        const want = fields?.find((y) => y.name === field);
        if (fields && !want) return fail('LIMIT_UNEXPECTED_FILE', 'Unexpected file field', field);
        const n = s.size ?? s.data.length;
        const file: Any = { fieldname: field, originalname: s.name, encoding: '7bit', mimetype: s.type };
        const go = (e?: unknown, ok?: boolean): unknown => {
          if (e) return next(e);
          if (ok) {
            if (o.limits?.fileSize !== undefined && n > o.limits.fileSize) return fail('LIMIT_FILE_SIZE', 'File too large', field);
            const magic: Record<string, string> = { JPEG: 'ffd8ffe000104a464946', PNG: '89504e470d0a1a0a', GIF: '474946383961', PDF: '255044462d312e37', WEBP: '52494646246000005745425056503820' };
            const buffer = Buffer.alloc(Math.min(n, 65536));
            buffer.set((s.bytes ?? (magic[s.data] ? Buffer.from(magic[s.data]!, 'hex') : Buffer.from(s.data))).subarray(0, buffer.length));
            if (o.dest) {
              const filename = randomBytes(16).toString('hex');
              x.files.set(at(`${o.dest}/${filename}`), s.data);
              Object.assign(file, { destination: o.dest, filename, path: `${String(o.dest).replace(/\/$/, '')}/${filename}`, size: n });
            } else Object.assign(file, { buffer, size: n });
            if (single) req.file = file;
            else if (fields && fields.length > 1) ((req.files ??= Object.create(null))[field] ??= []).push(file);
            else (req.files ??= []).push(file);
          }
          return one();
        };
        if (o.fileFilter) return o.fileFilter(req, file, go);
        return go(undefined, true);
      };
      one();
    };
    return { single: (name: string) => take([{ name, max: 1 }], true), array: (name: string, max = Infinity) => take([{ name, max }], false), fields: (all: { name: string; maxCount?: number }[]) => take(all.map((f) => ({ name: f.name, max: f.maxCount ?? Infinity })), false), none: () => take([], false), any: () => take(null, false) };
  };
  const MulterError = class MulterError extends Error {
    static [Symbol.hasInstance](e: unknown) {
      return (e as { name?: string } | null)?.name === 'MulterError';
    }
  };
  const argon2 = {
    argon2id: 2,
    hash: async (word: string) => {
      const salt = randomBytes(16);
      return `$argon2id$v=19$m=65536,t=3,p=4$${b64(salt.toString('hex'), false).replace(/=+$/, '')}$${b64(hmac(salt.toString('hex'), word), false).replace(/=+$/, '')}`;
    },
    verify: async (hash: string, word: string) => {
      const [, , , , salt, end] = hash.split('$');
      if (!salt || !end) throw new TypeError('pchstr must contain a $ as first char');
      return b64(hmac(Buffer.from(salt, 'base64').toString('hex'), word), false).replace(/=+$/, '') === end;
    },
  };
  const LEVELS = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 } as const;
  const pino = (o: Any = {}, extra: object = {}): Any => {
    const from = LEVELS[(o.level ?? 'info') as keyof typeof LEVELS] ?? 30;
    const hide = [o.redact?.paths ?? o.redact ?? []].flat() as string[];
    const clean = (v: Any): Any => {
      const c = structuredClone(v);
      for (const p of hide) {
        const way = p.split('.');
        let y = c;
        for (const w of way.slice(0, -1)) y = y?.[w];
        if (y && way.at(-1)! in y) y[way.at(-1)!] = '[Redacted]';
      }
      return c;
    };
    const out: Any = { level: o.level ?? 'info', child: (more: object) => pino(o, { ...extra, ...more }) };
    for (const [k, n] of Object.entries(LEVELS)) {
      out[k] = (a: Any, b?: string) => {
        if (n < from) return;
        const err = a instanceof Error ? { err: { type: a.name, message: a.message, stack: trace(a) } } : typeof a === 'object' ? a : {};
        const msg = typeof a === 'string' ? a : (b ?? (a instanceof Error ? a.message : undefined));
        x.log(JSON.stringify(clean({ level: n, time: clock.now(), ...extra, ...(err.err instanceof Error ? { ...err, err: { type: err.err.name, message: err.err.message } } : err), ...(msg === undefined ? {} : { msg }) })));
      };
    }
    return out;
  };

  const http = { createServer: (a: Any, b?: Any) => new Server(((q, r) => (typeof a === 'function' ? a : b)(q, r)) as Listener, x.ports), STATUS_CODES: STATUS, Server };
  const waiting = (ms: number, v?: unknown) => new Promise((ok) => void clock.set(() => ok(v), ms));
  const express = makeExpress(x);
  const all: Record<string, unknown> = {
    express, zod, helmet, cors, 'cookie-parser': cookieParser, morgan, 'express-rate-limit': Object.assign(rateLimit, { rateLimit, default: rateLimit }), 'express-session': session, jsonwebtoken: jwt(clock), argon2, multer: Object.assign(multer, { memoryStorage: () => ({}), MulterError }), pino: Object.assign(pino, { pino }), 'http-errors': (n: number, t?: string) => httpError(n, t),
    'node:http': http, 'node:fs': fs, 'node:fs/promises': fsp, 'node:path': path, 'node:crypto': crypto, 'node:events': Object.assign(EventEmitter, { EventEmitter, once: (e: EventEmitter, n: string) => new Promise((ok) => void e.once(n, (...a) => ok(a))) }), 'node:timers/promises': { setTimeout: waiting }, 'node:util': { inspect, promisify: (f: Any) => (...a: unknown[]) => new Promise((ok, no) => void f(...a, (e: unknown, v: unknown) => (e ? no(e) : ok(v)))) }, 'node:buffer': { Buffer }, 'node:process': undefined,
  };
  Object.assign(all, testing(x), sockets(x.ports), socketIo(x.ports, x.dice));
  for (const k of Object.keys(all)) if (k.startsWith('node:')) all[k.slice(5)] = all[k];
  return all;
}
