/** A small nginx: reads real settings, finds the same mistakes, and answers like the real one. scripts/check-nginx.ts compares them. */
import { Oops, type Files } from './files.ts';
import type { Linux } from './index.ts';
import { when } from './tools.ts';

export interface Directive {
  name: string;
  args: string[];
  /** What stands in the curly brackets. */
  kids?: Directive[];
  file: string;
  line: number;
}
class Emerg extends Error {}
const wrong = (text: string, file: string, line?: number) => new Emerg(`${text} in ${file}${line === undefined ? '' : `:${line}`}`);

/** Where each word is allowed. Words that this nginx knows but does not need are here, too. */
const WHERE: Record<string, string> = {
  user: 'main', worker_processes: 'main', pid: 'main', error_log: 'main http server location', include: 'main http server location events', events: 'main', worker_connections: 'events', http: 'main',
  server: 'http upstream', upstream: 'http', map: 'http', log_format: 'http', access_log: 'http server location', sendfile: 'http server location', tcp_nopush: 'http server location', types_hash_max_size: 'http server location', types: 'http server location', default_type: 'http server location', gzip: 'http server location', gzip_types: 'http server location', gzip_min_length: 'http server location', keepalive_timeout: 'http server location', server_tokens: 'http server location', limit_req_zone: 'http', limit_req: 'http server location', client_max_body_size: 'http server location',
  listen: 'server', server_name: 'server', ssl_certificate: 'http server', ssl_certificate_key: 'http server', ssl_protocols: 'http server', ssl_prefer_server_ciphers: 'http server', ssl_session_cache: 'http server', ssl_session_timeout: 'http server', ssl_dhparam: 'http server', http2: 'http server',
  root: 'http server location', index: 'http server location', location: 'server location', try_files: 'server location', return: 'server location', rewrite: 'server location', error_page: 'http server location', autoindex: 'http server location', expires: 'http server location', add_header: 'http server location', alias: 'location', deny: 'http server location', allow: 'http server location', auth_basic: 'http server location', auth_basic_user_file: 'http server location', internal: 'location',
  proxy_pass: 'location', proxy_set_header: 'http server location', proxy_http_version: 'http server location', proxy_read_timeout: 'http server location', proxy_buffering: 'http server location', proxy_cache_bypass: 'http server location',
};
const BLOCK = new Set(['events', 'http', 'server', 'location', 'upstream', 'map', 'types']);
/** How many arguments: [at least, at most]. */
const COUNT: Record<string, [number, number]> = { listen: [1, 9], root: [1, 1], server_name: [1, 99], index: [1, 99], proxy_pass: [1, 1], return: [1, 2], try_files: [2, 99], ssl_certificate: [1, 1], ssl_certificate_key: [1, 1], client_max_body_size: [1, 1], alias: [1, 1], error_page: [2, 99], proxy_set_header: [2, 2], access_log: [1, 9], error_log: [1, 2], autoindex: [1, 1], gzip: [1, 1], deny: [1, 1], allow: [1, 1], expires: [1, 2], location: [1, 2], server: [0, 0], include: [1, 1] };

export function parse(fs: Files, file: string, where = 'main', deep = 0): Directive[] {
  let text: string;
  try {
    text = fs.read(file);
  } catch (e) {
    throw new Emerg(`open() "${file}" failed (${(e as Error).message.startsWith('No such') ? '2: No such file or directory' : `13: ${(e as Error).message}`})`);
  }
  const toks: [string, number, quoted: boolean][] = [];
  let line = 1;
  const end = 1 + (text.match(/\n/g) ?? []).length;
  for (const t of text.matchAll(/(\n)|(#[^\n]*)|([ \t\r]+)|"((?:[^"\\]|\\[^])*)"|'((?:[^'\\]|\\[^])*)'|(["'][^]*)|([{};])|((?:\\.|\$\{\w+\}|[^\s{};])+)/g)) {
    if (t[1]) line++;
    else if (t[4] !== undefined || t[5] !== undefined) (toks.push([(t[4] ?? t[5])!.replace(/\\([nrt"'\\])/g, (_, c: string) => ({ n: '\n', r: '\r', t: '\t' })[c] ?? c), line, true]), (line += (t[0].match(/\n/g) ?? []).length));
    else if (t[6]) {
      // A quote that nobody closed swallows the rest of the file.
      toks.push([t[6], line, true]);
      line = end;
    } else if (t[7] || t[8]) toks.push([t[0], line, false]);
  }
  let i = 0;
  const block = (ctx: string, inside: boolean): Directive[] => {
    const out: Directive[] = [];
    let now: [string, number][] = [];
    while (i < toks.length) {
      const [t, l, quoted] = toks[i++]!;
      if (!quoted && t === '}') {
        if (now.length || !inside) throw wrong('unexpected "}"', file, l);
        return out;
      }
      if (quoted || (t !== ';' && t !== '{')) {
        now.push([t, l]);
        continue;
      }
      if (!now.length) throw wrong(`unexpected "${t}"`, file, l);
      const [name, ...args] = now.map(([x]) => x) as [string, ...string[]];
      now = [];
      if (ctx === 'map' || ctx === 'types') {
        if (t === '{') throw wrong('unexpected "{"', file, l);
        continue;
      }
      if (!WHERE[name]) throw wrong(`unknown directive "${name}"`, file, l);
      if (!WHERE[name].split(' ').includes(ctx)) throw wrong(`"${name}" directive is not allowed here`, file, l);
      const opens = BLOCK.has(name) && !(name === 'server' && ctx === 'upstream');
      if (opens && t === ';') throw wrong(`directive "${name}" has no opening "{"`, file, l);
      if (!opens && t === '{') throw wrong(`directive "${name}" is not terminated by ";"`, file, l);
      const [least, most] = COUNT[name] ?? [0, 99];
      if (!(name === 'server' && ctx === 'upstream') && (args.length < least || args.length > most)) throw wrong(`invalid number of arguments in "${name}" directive`, file, l);
      if (name === 'include') {
        if (deep > 5) continue;
        const pat = args[0]!.startsWith('/') ? args[0]! : `/etc/nginx/${args[0]}`;
        for (const f of files(fs, pat)) {
          if (!/[*?]/.test(pat) && !fs.is(f, 'file')) throw wrong(`open() "${f}" failed (2: No such file or directory)`, file, l);
          out.push(...parse(fs, f, ctx, deep + 1));
        }
        continue;
      }
      out.push({ name, args, file, line: l, kids: opens ? block(name, true) : undefined });
    }
    if (now.length) throw wrong('unexpected end of file, expecting ";" or "}"', file, line);
    if (inside) throw wrong('unexpected end of file, expecting "}"', file, line);
    return out;
  };
  return block(where, false);
}
/** sites-enabled/* */
function files(fs: Files, pat: string): string[] {
  if (!/[*?]/.test(pat)) {
    if (/mime\.types$|snippets\/|modules-enabled|options-ssl-nginx\.conf$/.test(pat) && !fs.is(pat, 'file')) return [];
    return [pat];
  }
  const dir = pat.replace(/\/[^/]*$/, '');
  if (!fs.is(dir, 'dir')) return [];
  const re = new RegExp(`^${pat.slice(dir.length + 1).replace(/[.]/g, '\\.').replace(/\*/g, '[^/]*').replace(/\?/g, '.')}$`);
  return [...fs.find(dir)!.kids.keys()].filter((n) => re.test(n) && !n.startsWith('.')).sort().map((n) => `${dir}/${n}`);
}

const MAIN = '/etc/nginx/nginx.conf';
export const DEFAULT = {
  [MAIN]: `user www-data;
worker_processes auto;
pid /run/nginx.pid;
error_log /var/log/nginx/error.log;

events {
    worker_connections 768;
}

http {
    sendfile on;
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    access_log /var/log/nginx/access.log;
    gzip on;

    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;
}
`,
  '/etc/nginx/sites-available/default': `server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    server_name _;

    location / {
        try_files $uri $uri/ =404;
    }
}
`,
  '/var/www/html/index.html': '<h1>Welcome to nginx!</h1>\n',
};
export interface Conf {
  servers: Directive[];
  ups: Map<string, string[]>;
  http: Directive;
  /** It works, but something is odd. */
  odd: string[];
}
const LISTEN = /^(default_server|ssl|http2|quic|reuseport|deferred|bind|proxy_protocol|(backlog|rcvbuf|sndbuf|setfib|fastopen|so_keepalive|ipv6only)=\S+)$/;
/** Reads everything, and throws an Emerg if something is wrong. */
function build(fs: Files): Conf {
  const all = parse(fs, MAIN);
  const http = all.find((d) => d.name === 'http');
  if (!all.some((d) => d.name === 'events')) throw new Emerg('no "events" section in configuration');
  if (!http) return { servers: [], ups: new Map(), http: { name: 'http', args: [], kids: [], file: MAIN, line: 1 }, odd: [] };
  const odd: string[] = [];
  const taken = new Set<string>();
  const ups = new Map(http.kids!.filter((d) => d.name === 'upstream').map((d) => [d.args[0]!, d.kids!.filter((k) => k.name === 'server').map((k) => k.args[0]!)]));
  const servers = http.kids!.filter((d) => d.name === 'server');
  const first = new Map<string, Directive>();
  for (const s of servers) {
    const seen = new Set<string>();
    for (const d of s.kids!) {
      if (['root', 'index', 'ssl_certificate', 'ssl_certificate_key', 'client_max_body_size'].includes(d.name) && d.name !== 'index') {
        if (seen.has(d.name)) throw wrong(`"${d.name}" directive is duplicate`, d.file, d.line);
        seen.add(d.name);
      }
      if (d.name === 'listen' && d.args.includes('default_server')) {
        const p = d.args[0]!;
        if (first.has(p)) throw wrong(`a duplicate default server for ${p.includes(':') ? p : `0.0.0.0:${p}`}`, d.file, d.line);
        first.set(p, s);
      }
      if (d.name === 'listen' && !/^(\[[\d:a-f]*\]:|[\d.*]+:|localhost:)?\d+$|^[\d.]+$|^unix:/.test(d.args[0]!)) throw wrong(`host not found in "${d.args[0]}" of the "listen" directive`, d.file, d.line);
      const strange = d.name === 'listen' ? d.args.slice(1).find((a) => !LISTEN.test(a)) : undefined;
      if (strange !== undefined) throw wrong(`invalid parameter "${strange}"`, d.file, d.line);
      if (d.name === 'server_name') for (const n of d.args) if (/[/]/.test(n) && !n.startsWith('~')) odd.push(`server name "${n}" has suspicious symbols in ${d.file}:${d.line}`);
    }
    for (const n of new Set(s.kids!.filter((d) => d.name === 'server_name').flatMap((d) => d.args)))
      for (const l of s.kids!.filter((d) => d.name === 'listen').map((d) => d.args[0]!)) {
        const k = `${n} ${l}`;
        if (taken.has(k)) odd.push(`conflicting server name "${n}" on ${l.includes(':') ? l : `0.0.0.0:${l}`}, ignored`);
        taken.add(k);
      }
    const paths = new Set<string>();
    for (const d of s.kids!.filter((k) => k.name === 'location')) {
      const k = d.args.join(' ');
      if (paths.has(k)) throw wrong(`duplicate location "${d.args.at(-1)}"`, d.file, d.line);
      paths.add(k);
    }
    const check = (list: Directive[]) => {
      for (const d of list) {
        if (d.kids) check(d.kids);
        if (d.name === 'return' && d.args.length > 1 ? !/^\d{3}$/.test(d.args[0]!) : d.name === 'return' && !/^\d{3}$|^https?:|^\$/.test(d.args[0]!)) throw wrong(`invalid return code "${d.args[0]}"`, d.file, d.line);
        if (d.name === 'proxy_pass') {
          const m = /^(https?):\/\/([^/:]+)(?::(\d+))?(\/.*)?$/.exec(d.args[0]!);
          if (!m) throw wrong('invalid URL prefix', d.file, d.line);
          if (!/^(localhost|\d+\.\d+\.\d+\.\d+)$/.test(m[2]!) && !ups.has(m[2]!) && !m[2]!.includes('$')) throw wrong(`host not found in upstream "${m[2]}"`, d.file, d.line);
        }
      }
    };
    check(s.kids!);
    const cert = s.kids!.find((d) => d.name === 'ssl_certificate') ?? http.kids!.find((d) => d.name === 'ssl_certificate');
    const ssl = s.kids!.filter((d) => d.name === 'listen' && d.args.includes('ssl'));
    if (ssl.length && !cert) throw wrong('no "ssl_certificate" is defined for the "listen ... ssl" directive', s.file, s.line);
    for (const k of ['ssl_certificate', 'ssl_certificate_key']) {
      const d = s.kids!.find((x) => x.name === k);
      if (d && !fs.is(d.args[0]!, 'file')) throw new Emerg(`cannot load certificate${k.endsWith('key') ? ' key' : ''} "${d.args[0]}": BIO_new_file() failed (SSL: error:80000002:system library::No such file or directory:calling fopen(${d.args[0]}, r) error:10000080:BIO routines::no such file)`);
    }
  }
  return { servers, ups, http, odd };
}
/** What is wrong with the settings, in the words of nginx: one thing that stops it, and what is only odd. */
export function trouble(fs: Files): { bad?: string; odd: string[] } {
  try {
    return { odd: build(fs).odd };
  } catch (e) {
    if (e instanceof Emerg) return { bad: e.message, odd: [] };
    throw e;
  }
}

export interface Answer {
  status: number;
  type?: string;
  body: string;
  head: [string, string][];
  /** It speaks TLS on this port, and shows this file. */
  cert?: string;
}
const SAYS: Record<number, string> = { 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 301: 'Moved Permanently', 302: 'Moved Temporarily', 303: 'See Other', 304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect', 400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found', 405: 'Not Allowed', 409: 'Conflict', 410: 'Gone', 413: 'Request Entity Too Large', 415: 'Unsupported Media Type', 422: '', 429: 'Too Many Requests', 500: 'Internal Server Error', 501: 'Not Implemented', 502: 'Bad Gateway', 503: 'Service Temporarily Unavailable', 504: 'Gateway Time-out' };
export const reason = (n: number): string => SAYS[n] ?? '';
/** On the pages themselves, two of them have other words. */
const TITLE: Record<number, string> = { 302: 'Found', 401: 'Authorization Required' };
const TYPES: Record<string, string> = { html: 'text/html', css: 'text/css', js: 'application/javascript', json: 'application/json', txt: 'text/plain', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', ico: 'image/x-icon', pdf: 'application/pdf' };
const NAME = 'nginx/1.24.0 (Ubuntu)';
const page = (n: number, tokens: boolean, t = `${n} ${TITLE[n] ?? reason(n)}`) => `<html>\r\n<head><title>${t}</title></head>\r\n<body>\r\n<center><h1>${t}</h1></center>\r\n<hr><center>${tokens ? NAME : 'nginx'}</center>\r\n</body>\r\n</html>\r\n`;

export interface Ask {
  host: string;
  port: number;
  path: string;
  method: string;
  ssl: boolean;
  from: string;
  agent: string;
}
export class Nginx {
  conf: Conf = { servers: [], ups: new Map(), http: { name: 'http', args: [], kids: [], file: MAIN, line: 1 }, odd: [] };
  readonly m: Linux;
  /** Who answers behind a port on this machine. */
  readonly behind: (host: string, port: number, path: string) => Answer | undefined;
  constructor(m: Linux, behind: Nginx['behind']) {
    this.m = m;
    this.behind = behind;
  }
  read(): void {
    this.conf = build(this.m.fs);
    this.m.fs.mkdirs('/var/log/nginx');
    for (const f of ['access', 'error']) if (!this.m.fs.is(`/var/log/nginx/${f}.log`)) Object.assign(this.m.fs.write(`/var/log/nginx/${f}.log`, ''), { user: 'www-data', group: 'adm', mode: 0o640 });
  }
  private listens(s: Directive): { port: number; ssl: boolean; first: boolean }[] {
    const l = s.kids!.filter((d) => d.name === 'listen');
    return l.length ? l.map((d) => ({ port: Number(/(\d+)$/.exec(d.args[0]!)?.[1] ?? 80), ssl: d.args.includes('ssl'), first: d.args.includes('default_server') })) : [{ port: 80, ssl: false, first: false }];
  }
  get ports(): number[] {
    return [...new Set(this.conf.servers.flatMap((s) => this.listens(s).map((l) => l.port)))];
  }
  private log(a: Ask, n: number, size: number): void {
    const p = '/var/log/nginx/access.log';
    if (this.m.fs.is(p)) this.m.fs.write(p, `${a.from} - - [${when(this.m.time, '%d/%b/%Y:%T +0800')}] "${a.method} ${a.path} HTTP/1.1" ${n} ${size} "-" "${a.agent}"\n`, 'root', { add: true });
  }
  private error(a: Ask, s: Directive, text: string, up = ''): void {
    const p = '/var/log/nginx/error.log';
    const name = s.kids!.find((d) => d.name === 'server_name')?.args[0] ?? '';
    if (this.m.fs.is(p)) this.m.fs.write(p, `${when(this.m.time, '%Y/%m/%d %T')} [error] 1204#1204: *1 ${text}, client: ${a.from}, server: ${name}, request: "${a.method} ${a.path} HTTP/1.1"${up && `, upstream: "${up}"`}, host: "${a.host}${a.port === 80 || a.port === 443 ? '' : `:${a.port}`}"\n`, 'root', { add: true });
  }
  answer(a: Ask): Answer {
    const here = this.conf.servers.filter((s) => this.listens(s).some((l) => l.port === a.port));
    const names = (s: Directive) => s.kids!.filter((d) => d.name === 'server_name').flatMap((d) => d.args);
    const fits = (s: Directive) => names(s).some((n) => n === a.host || (n.startsWith('*.') && a.host.endsWith(n.slice(1))) || (n.startsWith('.') && (a.host === n.slice(1) || a.host.endsWith(n))) || (n.startsWith('~') && new RegExp(n.slice(1)).test(a.host)));
    const s = here.find(fits) ?? here.find((x) => this.listens(x).some((l) => l.port === a.port && l.first)) ?? here[0]!;
    const cert = this.listens(s).find((l) => l.port === a.port)?.ssl ? s.kids!.find((d) => d.name === 'ssl_certificate')?.args[0] : undefined;
    const r = this.serve(a, s, a.path.replace(/[?#].*$/, ''), 0);
    const tokens = this.get(s.kids!, 'server_tokens')?.args[0] !== 'off';
    r.head.unshift(['Server', tokens ? NAME : 'nginx']);
    for (const h of [...s.kids!, ...this.conf.http.kids!].filter((d) => d.name === 'add_header')) if (r.status < 400 || h.args[2] === 'always') r.head.push([h.args[0]!, h.args[1] ?? '']);
    this.log(a, r.status, a.method === 'HEAD' ? 0 : new TextEncoder().encode(r.body).length);
    return { ...r, cert };
  }
  private get(list: Directive[], name: string): Directive | undefined {
    return list.find((d) => d.name === name) ?? this.conf.http.kids!.find((d) => d.name === name);
  }
  private vars(t: string, a: Ask, uri: string): string {
    const V: Record<string, string> = { uri, request_uri: a.path, host: a.host, http_host: a.host, server_name: a.host, scheme: a.ssl ? 'https' : 'http', remote_addr: a.from, args: a.path.split('?')[1] ?? '', is_args: a.path.includes('?') ? '?' : '', request_method: a.method, proxy_add_x_forwarded_for: a.from };
    return t.replace(/\$\{?(\w+)\}?/g, (all, k: string) => V[k] ?? all);
  }
  /** The location with the longest beginning wins. Patterns come first, if there is no ^~. */
  private place(s: Directive, uri: string): Directive | 'slash' | undefined {
    const all = s.kids!.filter((d) => d.name === 'location').map((d) => ({ d, how: d.args.length > 1 ? d.args[0]! : '', p: d.args.at(-1)! }));
    const same = all.find((l) => l.how === '=' && l.p === uri);
    if (same) return same.d;
    const best = all.filter((l) => (l.how === '' || l.how === '^~') && uri.startsWith(l.p)).sort((x, y) => y.p.length - x.p.length)[0];
    // /api is sent to /api/, if there is a proxy behind /api/.
    if (all.some((l) => l.p === `${uri}/` && l.how === '' && l.d.kids!.some((k) => k.name === 'proxy_pass'))) return 'slash';
    if (best?.how === '^~') return best.d;
    return all.find((l) => /^~\*?$/.test(l.how) && new RegExp(l.p, l.how === '~*' ? 'i' : '').test(uri))?.d ?? best?.d;
  }
  private serve(a: Ask, s: Directive, uri: string, deep: number, named?: string): Answer {
    const fail = (n: number, text?: string, up?: string): Answer => {
      if (text) this.error(a, s, text, up);
      const e = s.kids!.find((d) => d.name === 'error_page' && d.args.slice(0, -1).includes(String(n)));
      if (e && deep < 3) {
        const r = this.serve(a, s, e.args.at(-1)!, deep + 3);
        if (r.status === 200) return { ...r, status: n };
      }
      return { status: n, type: 'text/html', body: page(n, this.get(s.kids!, 'server_tokens')?.args[0] !== 'off'), head: [] };
    };
    if (deep > 9) return fail(500, `rewrite or internal redirection cycle while internally redirecting to "${uri}"`);
    const back = s.kids!.find((d) => d.name === 'return');
    const go = (d: Directive): Answer => {
      const [x, y] = d.args as [string, string | undefined];
      const n = /^\d{3}$/.test(x) ? Number(x) : 302;
      const to = this.vars((/^\d{3}$/.test(x) ? y : x) ?? '', a, uri);
      if (n >= 300 && n < 400) return { status: n, type: 'text/html', body: page(n, this.get(s.kids!, 'server_tokens')?.args[0] !== 'off'), head: [['Location', to.startsWith('/') ? `${a.ssl ? 'https' : 'http'}://${a.host}${a.port === 80 || a.port === 443 ? '' : `:${a.port}`}${to}` : to]] };
      if (n === 204) return { status: 204, body: '', head: [] };
      return y === undefined ? fail(n) : { status: n, type: this.get(s.kids!, 'default_type')?.args[0] ?? 'text/plain', body: to, head: [] };
    };
    if (back && !named) return go(back);
    const l = named ? s.kids!.find((d) => d.name === 'location' && d.args[0] === named) : this.place(s, uri);
    if (l === 'slash') return go({ name: 'return', args: ['301', `${uri}/${a.path.slice(uri.length)}`], file: '', line: 0 });
    const all = l ? [...l.kids!, ...s.kids!.filter((d) => !['location', 'try_files', 'return'].includes(d.name) || (d.name === 'try_files' && !l.kids!.length))] : s.kids!;
    const get = (k: string) => this.get(all, k);
    const stop = all.filter((d) => d.name === 'deny' || d.name === 'allow').find((d) => d.args[0] === 'all' || d.args[0] === a.from || (d.args[0]!.includes('/') && a.from.startsWith(d.args[0]!.replace(/(\.0)+\/.*$/, '.'))));
    if (stop?.name === 'deny') return fail(403, 'access forbidden by rule');
    const mine = l?.kids!.find((d) => d.name === 'return');
    if (mine) return go(mine);
    const pass = l?.kids!.find((d) => d.name === 'proxy_pass');
    if (pass) {
      const m = /^https?:\/\/([^/:]+)(?::(\d+))?(\/.*)?$/.exec(pass.args[0]!)!;
      const to = this.conf.ups.get(m[1]!)?.[0] ?? `${m[1]}:${m[2] ?? 80}`;
      const [host, port] = to.split(':') as [string, string | undefined];
      const start = l!.args.at(-1)!;
      const rest = uri + (a.path.includes('?') ? a.path.slice(a.path.indexOf('?')) : '');
      const path = m[3] === undefined || l!.args.length > 1 ? rest : m[3] + rest.slice(start.length);
      const r = this.behind(host, Number(port ?? 80), path || '/');
      const ip = host === 'localhost' ? '127.0.0.1' : host;
      if (!r) return fail(502, 'connect() failed (111: Connection refused) while connecting to upstream', `http://${ip}:${port ?? 80}${path || '/'}`);
      return r;
    }
    const root = get('root')?.args[0] ?? '/usr/share/nginx/html';
    const alias = l?.kids!.find((d) => d.name === 'alias')?.args[0];
    const path = (u: string) => (alias ? alias + u.slice(l!.args.at(-1)!.length) : `${root.replace(/\/$/, '')}${u}`);
    const { fs } = this.m;
    /** Is it there, for the user www-data? */
    const look = (p: string): 'file' | 'dir' | 'no' | 'closed' => {
      try {
        const n = fs.find(p.replace(/\/+$/, '') || '/', 'www-data');
        return !n ? 'no' : n.kind === 'dir' ? 'dir' : 'file';
      } catch (e) {
        return e instanceof Oops && e.message.startsWith('Perm') ? 'closed' : 'no';
      }
    };
    const give = (u: string): Answer => {
      const p = path(u);
      const what = look(p);
      if (what === 'closed') return fail(403, `"${p}" is forbidden (13: Permission denied)`);
      if (what === 'dir') {
        if (!u.endsWith('/')) return go({ name: 'return', args: ['301', `${u}/`], file: '', line: 0 });
        for (const i of get('index')?.args ?? ['index.html']) {
          const q = `${p}${i}`;
          if (look(q) === 'file') return give(`${u}${i}`);
          if (look(q) === 'closed') return fail(403, `open() "${q}" failed (13: Permission denied)`);
        }
        return fail(403, `directory index of "${p}" is forbidden`);
      }
      if (what === 'no') return fail(404, p.endsWith('/') ? `"${p}${get('index')?.args[0] ?? 'index.html'}" is not found (2: No such file or directory)` : `open() "${p}" failed (2: No such file or directory)`);
      try {
        const body = fs.read(p, 'www-data');
        return { status: 200, type: TYPES[p.split('.').pop()!] ?? get('default_type')?.args[0] ?? 'text/plain', body, head: [] };
      } catch {
        return fail(403, `open() "${p}" failed (13: Permission denied)`);
      }
    };
    const tries = get('try_files');
    if (tries && !named) {
      const list = tries.args.slice(0, -1);
      for (const t of list) {
        const u = this.vars(t, a, uri);
        const k = look(path(u));
        // The slash only asks for a folder. The address goes on without it, so /docs is sent to /docs/.
        if (t.endsWith('/') ? k === 'dir' : k === 'file') return give(t.endsWith('/') ? u.slice(0, -1) || '/' : u);
      }
      const end = this.vars(tries.args.at(-1)!, a, uri);
      if (/^=\d+$/.test(end)) return fail(Number(end.slice(1)));
      if (end.startsWith('@')) return this.serve(a, s, uri, deep + 1, end);
      return this.serve(a, s, end.replace(/\?.*$/, ''), deep + 1);
    }
    return give(uri);
  }
}
