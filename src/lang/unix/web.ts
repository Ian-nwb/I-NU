/** Who answers on which port, and curl, which asks. */
import { Oops } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import { DEFAULT, Nginx, reason, trouble, type Answer, type Ask } from './nginx.ts';
import type { Services } from './services.ts';
import type { Tool } from './shell.ts';
import type { Proc, Service, SystemWorld } from './system.ts';
import { lines, when } from './tools.ts';

Object.assign(HELP, {
  curl: "curl - get something from the web\n\n  -s  quiet      -I  only the headers\n  -i  headers and text\n  -L  follow redirects\n  -f  an error for 404 and 500\n  -o file   save it\n  -H 'Host: shop.example'\n  -w '%{http_code}\\n'",
  nc: 'nc - does anybody answer on this port?\n\n  nc -zv db1 5432\n  nc -zv -w 3 db1 5432   wait 3 seconds at most\n\n  succeeded   somebody is there\n  refused     the machine is there, but nobody at this port\n  timed out   a wall in between, or no machine',
  nginx: 'nginx - the web server\n\n  sudo nginx -t   are the settings right?\n  sudo systemctl reload nginx\n  /etc/nginx/sites-available   all sites\n  /etc/nginx/sites-enabled     those that count\n  /var/log/nginx/error.log     why',
});

/** Where a name leads to: this machine, another one, or nowhere. */
export type Finds = (host: string) => { m: Linux; ip: string } | undefined;

export function web(m: Linux, w: SystemWorld & { name: string }, T: Record<string, Tool>, svc: Services, procs: Proc[], find: Finds) {
  const { fs } = m;
  const local = (h: string) => /^(localhost|127\.\d+\.\d+\.\d+|::1|\[::1\])$/.test(h);
  /** Where this name leads to, also with /etc/hosts. */
  const place = (host: string): { m: Linux; ip: string } | undefined => {
    const names = lines(fs.is('/etc/hosts') ? fs.read('/etc/hosts') : '').flatMap((l) => ((b) => b.slice(1).map((n) => [n, b[0]!] as const))(l.replace(/#.*/, '').trim().split(/\s+/)));
    const known = names.find(([n]) => n === host)?.[1] ?? host;
    return local(known) ? { m, ip: /^127\./.test(known) ? known : '127.0.0.1' } : known === m.ip || known === w.name ? { m, ip: m.ip } : find(known);
  };
  /** Does anybody take the phone there? */
  const rings = (to: { m: Linux; ip: string }, at: number): 'open' | 'refused' | 'wall' | 'off' => {
    const here = to.m === m;
    const door = here ? 'open' : to.m.door(at, m.ip);
    return door !== 'open' ? door : to.m.listens(at, here && to.ip.startsWith('127.') ? undefined : m.ip) ? 'open' : 'refused';
  };
  const program = (p: Proc, path: string): Answer => {
    const at = path.replace(/[?#].*$/, '');
    const call = p.calls?.[at] ?? p.calls?.['*'];
    if (call) {
      const [host = '', n = ''] = call.split(':');
      const to = place(host);
      const how = to && rings(to, Number(n));
      if (how !== 'open') {
        if (how === 'wall') m.time += 5;
        svc.say(p.svc ?? p.comm, `Error: ${to ? `connect ${how === 'wall' ? 'ETIMEDOUT' : how === 'off' ? 'EHOSTUNREACH' : 'ECONNREFUSED'} ${to.ip}:${n}` : `getaddrinfo ENOTFOUND ${host}`}`, p.pid, p.comm);
        return { status: 500, type: 'application/json', body: '{"error":"something went wrong"}\n', head: [] };
      }
    }
    const hit = p.web![path] ?? p.web![at] ?? p.web!['*'];
    const [status, body] = hit === undefined ? [404, '{"error":"not found"}\n'] : typeof hit === 'string' ? [200, hit] : hit;
    return { status, type: /^\s*[{[]/.test(body) ? 'application/json' : /^\s*</.test(body) ? 'text/html' : 'text/plain', body, head: [] };
  };
  const nginx = new Nginx(m, (host, port, path) => {
    const to = local(host) ? { m, ip: host } : find(host);
    if (!to) return undefined;
    return to.m.serve({ host, port, path, method: 'GET', ssl: false, from: to.m === m ? '127.0.0.1' : m.ip, agent: '' }, true);
  });
  let site: Service | undefined;
  /** Brings the files of nginx, and tells the service where its settings are. */
  const settle = (_: string, s: Service) => {
    if (!s.site) return;
    site = s;
    m.sites = true;
    for (const [p, t] of Object.entries(DEFAULT)) if (!fs.is(p)) (fs.mkdirs(p.replace(/\/[^/]+$/, '')), fs.write(p, t));
    fs.mkdirs('/etc/nginx/sites-enabled');
    fs.mkdirs('/etc/nginx/conf.d');
    if (!fs.is('/etc/nginx/sites-enabled/default')) fs.put('/etc/nginx/sites-enabled/default', fs.make('link', 'root', 0o777, '/etc/nginx/sites-available/default'));
    s.conf = '/etc/nginx/nginx.conf';
    s.test = () => trouble(fs).bad;
    s.reads = () => nginx.read();
  };
  for (const [n, s] of svc.all) settle(n, s);
  svc.near.settle = settle;
  const port = (p: Proc): number[] => (p.svc && svc.all.get(p.svc)?.site ? nginx.ports : [p.port ?? (p.svc ? svc.all.get(p.svc)?.port : undefined)].filter((x): x is number => !!x));

  /** Somebody asks this machine something. `inside`: another program on it, or a proxy. */
  m.serve = (a: Ask, inside = false): Answer | undefined => {
    const p = procs.find((q) => (port(q).includes(a.port) || q.tunnel?.port === a.port) && !/^T/.test(q.stat));
    if (!p) return undefined;
    // It only talks to its own machine.
    if (!inside && a.from !== '127.0.0.1' && p.at?.startsWith('127.')) return undefined;
    if (p.tunnel) return p.tunnel.to.serve({ ...a, port: p.tunnel.at, from: '127.0.0.1' });
    if (p.svc && svc.all.get(p.svc)?.site) return inside && a.port === 80 && a.host === '' ? undefined : nginx.answer(a);
    if (p.web) return program(p, a.path);
    if (p.comm === 'ssh' || p.comm === 'sshd') return undefined;
    const file = `/var/www/html${a.path === '/' ? '/index.html' : a.path}`;
    const body = fs.is(file, 'file') ? fs.read(file) : undefined;
    return { status: body === undefined ? 404 : 200, type: 'text/html', body: body ?? '<h1>404 Not Found</h1>\n', head: [['Server', 'nginx']] };
  };

  T.nginx = (x) => {
    const t = x.a.join(' ');
    if (!site) return x.io.err(`bash: nginx: command not found\n`), 127;
    if (/-v/i.test(t)) return x.io.err('nginx version: nginx/1.24.0 (Ubuntu)\n'), 0;
    if (/-[tT]/.test(t)) {
      const { bad, odd } = trouble(fs);
      const pid = m.pid++;
      const is = (level: string, text: string) => `${when(m.time, '%Y/%m/%d %T')} [${level}] ${pid}#${pid}: ${text}\n`;
      const conf = '/etc/nginx/nginx.conf';
      const root = x.s.user === 'root';
      x.io.err(root ? '' : is('warn', `the "user" directive makes sense only if the master process runs with super-user privileges, ignored in ${conf}:1`));
      x.io.err(odd.map((o) => is('warn', o)).join(''));
      x.io.err(bad ? is('emerg', bad) : `nginx: the configuration file ${conf} syntax is ok\n${root ? '' : is('emerg', 'open() "/run/nginx.pid" failed (13: Permission denied)')}`);
      x.io.err(`nginx: configuration file ${conf} test ${bad || !root ? 'failed' : 'is successful'}\n`);
      return bad || !root ? 1 : 0;
    }
    if (/-s reload/.test(t)) return x.s.user === 'root' ? (T.systemctl!({ ...x, name: 'systemctl', a: ['reload', 'nginx'] }) ?? 0) : (x.io.err('nginx: [alert] kill(1204, 1) failed (1: Operation not permitted)\n'), 1);
    return x.io.err('nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)\n'), 1;
  };

  /** Until when is a certificate good, and for which names? It stands in the file, see certbot in server.ts. */
  const cert = (to: Linux, path: string): { names: string[]; until: number } | undefined => {
    if (!to.fs.is(path, 'file')) return undefined;
    const t = to.fs.read(path);
    const until = /^notAfter=(\d+)/m.exec(t)?.[1];
    return { names: (/^names=(.*)$/m.exec(t)?.[1] ?? '').split(' '), until: until ? Number(until) : Infinity };
  };

  T.nc = (x) => {
    const { io, a } = x;
    const rest = a.filter((t, i) => !t.startsWith('-') && !/^-\w*w$/.test(a[i - 1] ?? ''));
    const has = (c: string) => a.some((t) => new RegExp(`^-\\w*${c}`).test(t));
    if (has('l')) return io.err('Not in here: nc can also listen, but this one only knocks. Try nc -zv db1 5432\n'), 1;
    const [host, port] = rest;
    if (!host) return io.err('usage: nc [-46CDdFhklNnrStUuvZz] [-I length] [-i interval] [-M ttl]\n\t  [destination] [port]\n'), 1;
    if (!port) return io.err('nc: missing port number\n'), 1;
    const to = place(host);
    if (!to) return io.err(`nc: getaddrinfo for host "${host}" port ${port}: Name or service not known\n`), 1;
    const [from, until = from] = port.split('-').map(Number) as [number, number?];
    const name = to.ip === host ? host : `${host} (${to.ip})`;
    const known: Record<number, string> = { 22: 'ssh', 25: 'smtp', 53: 'domain', 80: 'http', 443: 'https', 3306: 'mysql', 5432: 'postgresql', 6379: 'redis' };
    let code = 1;
    for (let p = from; p <= until; p++) {
      const how = rings(to, p);
      if (how === 'open') code = 0;
      if (how === 'wall') m.time += Number(/^\d+$/.exec(a[a.findIndex((t) => /^-\w*w$/.test(t)) + 1] ?? '')?.[0] ?? 130);
      if (how !== 'open') io.err(`nc: connect to ${name} port ${p} (tcp) ${how === 'wall' ? (has('w') ? 'timed out: Operation now in progress' : 'failed: Connection timed out') : how === 'off' ? 'failed: No route to host' : 'failed: Connection refused'}\n`);
      else if (has('v')) io.err(`Connection to ${name} ${p} port [tcp/${known[p] ?? '*'}] succeeded!\n`);
    }
    return code;
  };

  T.curl = (x) => {
    const { io, s } = x;
    const o: Record<string, string> = {};
    const head: Record<string, string> = {};
    const flags = new Set<string>();
    const urls: string[] = [];
    const take: Record<string, string> = { o: 'o', w: 'w', X: 'X', d: 'd', H: 'H', A: 'A', m: 'm', u: 'u' };
    const long: Record<string, string> = { '--silent': 's', '--show-error': 'S', '--head': 'I', '--include': 'i', '--location': 'L', '--fail': 'f', '--insecure': 'k', '--verbose': 'v', '--output': 'o', '--write-out': 'w', '--request': 'X', '--data': 'd', '--header': 'H', '--user-agent': 'A', '--max-time': 'm', '--remote-name': 'O', '--resolve': 'R', '--connect-timeout': 'm', '--user': 'u' };
    const set = (k: string, v: string) => (k === 'H' ? (head[v.split(':')[0]!.toLowerCase()] = v.replace(/^[^:]*:\s*/, '')) : (o[k] = v));
    for (let i = 0; i < x.a.length; i++) {
      const a = x.a[i]!;
      if (a.startsWith('--')) {
        const k = long[a];
        if (!k) return io.err(`curl: option ${a}: is unknown\ncurl: try 'curl --help' or 'curl --manual' for more information\n`), 2;
        if (take[k] || k === 'R') set(k, x.a[++i] ?? '');
        else flags.add(k);
      } else if (/^-./.test(a)) {
        for (let j = 1; j < a.length; j++) {
          const c = a[j]!;
          if (take[c]) {
            set(c, a.slice(j + 1) || (x.a[++i] ?? ''));
            break;
          }
          flags.add(c);
        }
      } else urls.push(a);
    }
    if (!urls.length) return io.err("curl: try 'curl --help' or 'curl --manual' for more information\n"), 2;
    const quiet = flags.has('s') && !flags.has('S');
    const fail = (n: number, t: string) => (quiet || io.err(`curl: (${n}) ${t}\n`), o.w && io.out(o.w.replace(/%\{(http_code|response_code)\}/g, '000').replace(/%\{\w+\}/g, '0').replace(/\\n/g, '\n').replace(/\\t/g, '\t')), n);
    let code = 0;
    for (const first of urls) {
      let url = first;
      let last: Answer | undefined;
      let jumps = 0;
      let text = '';
      for (;;) {
        const u = /^(?:(\w+):\/\/)?([^/:?#]+|\[[^\]]+\])(?::(\d+))?([/?].*)?$/.exec(url);
        if (!u) return fail(3, 'URL using bad/illegal format or missing URL');
        const ssl = u[1] === 'https';
        const host = u[2]!;
        const at = Number(u[3] ?? (ssl ? 443 : 80));
        const path = u[4]?.replace(/^\?/, '/?') ?? '/';
        const forced = o.R?.split(':');
        const names = lines(fs.is('/etc/hosts') ? fs.read('/etc/hosts') : '').flatMap((l) => ((b) => b.slice(1).map((n) => [n, b[0]!] as const))(l.replace(/#.*/, '').trim().split(/\s+/)));
        const known = forced && forced[0] === host ? forced[2]! : (names.find(([n]) => n === host)?.[1] ?? host);
        const own = local(known) || known === m.ip || known === w.name || known === '127.0.1.1';
        const to = own ? { m, ip: '127.0.0.1' } : find(known);
        const old = w.web?.[url] ?? w.web?.[url.replace(/^https?:\/\//, '')];
        if (!to && old === undefined) return fail(6, `Could not resolve host: ${host}`);
        if (to) {
          const door = to.m === m ? 'open' : to.m.door(at, m.ip);
          if (door === 'off') return (m.time += 3), fail(7, `Failed to connect to ${host} port ${at} after 3052 ms: No route to host`);
          if (door === 'wall') {
            const sec = Number(o.m ?? 130);
            m.time += sec;
            return fail(28, o.m ? `Connection timed out after ${sec * 1000 + 1} milliseconds` : `Failed to connect to ${host} port ${at} after ${sec * 1000 + 412} ms: Couldn't connect to server`);
          }
        }
        const a: Ask = { host: head.host ?? host, port: at, path, method: flags.has('I') ? 'HEAD' : (o.X ?? (o.d ? 'POST' : 'GET')), ssl, from: to?.m === m ? '127.0.0.1' : m.ip, agent: o.A ?? 'curl/8.5.0' };
        last = to?.m.serve(a) ?? (old === undefined ? undefined : { status: 200, type: 'text/html', body: old, head: [['Server', 'nginx']] });
        if (old !== undefined && last && last.status === 404 && !to?.m.sites) last = { status: 200, type: 'text/html', body: old, head: [['Server', 'nginx']] };
        if (!last) return fail(7, `Failed to connect to ${host} port ${at} after 0 ms: Couldn't connect to server`);
        if (ssl && to?.m.sites) {
          if (!last.cert) return fail(35, 'OpenSSL/3.0.13: error:0A00010B:SSL routines::wrong version number');
          const c = cert(to.m, last.cert);
          if (c && !flags.has('k')) {
            if (c.until < m.time) return fail(60, `SSL certificate problem: certificate has expired\nMore details here: https://curl.se/docs/sslcerts.html\n\ncurl failed to verify the legitimacy of the server and therefore could not\nestablish a secure connection to it. To learn more about this situation and\nhow to fix it, please visit the web page mentioned above.`);
            if (!c.names.includes(host)) return fail(60, `SSL: no alternative certificate subject name matches target host name '${host}'`);
          }
        } else if (!ssl && last.cert) last = { status: 400, type: 'text/html', body: '<html>\r\n<head><title>400 The plain HTTP request was sent to HTTPS port</title></head>\r\n<body>\r\n<center><h1>400 Bad Request</h1></center>\r\n<center>The plain HTTP request was sent to HTTPS port</center>\r\n<hr><center>nginx/1.24.0 (Ubuntu)</center>\r\n</body>\r\n</html>\r\n', head: last.head };
        const size = new TextEncoder().encode(last.body).length;
        const top = `HTTP/1.1 ${last.status} ${reason(last.status)}\n${last.head.filter(([k]) => k === 'Server').map(([k, v]) => `${k}: ${v}\n`).join('')}${to?.m.sites ? `Date: ${when(m.time - 28800, '%a, %d %b %Y %T GMT')}\n` : ''}${last.type ? `Content-Type: ${last.type}\n` : ''}${to?.m.sites && last.type ? `Content-Length: ${size}\n` : ''}${last.head.filter(([k]) => k !== 'Server').map(([k, v]) => `${k}: ${v}\n`).join('')}\n`;
        const more = last.status >= 300 && last.status < 400 && flags.has('L');
        if (flags.has('I') || flags.has('i')) text += top;
        if (!more) {
          if (!flags.has('I') && !(flags.has('f') && last.status >= 400)) text += last.body.replaceAll('\r\n', '\n');
          break;
        }
        const where = last.head.find(([k]) => k === 'Location')?.[1];
        if (!where) break;
        if (++jumps > 50) return fail(47, 'Maximum (50) redirects followed');
        url = where.startsWith('/') ? `${ssl ? 'https' : 'http'}://${host}${u[3] ? `:${u[3]}` : ''}${where}` : where;
        delete head.host;
      }
      const file = o.o ?? (flags.has('O') ? (url.split('/').pop() || 'curl_response') : undefined);
      if (file === undefined || file === '-') io.out(text);
      else if (file !== '/dev/null')
        try {
          fs.write(fs.abs(file, s.cwd), text, s.user, { mask: s.mask });
        } catch (e) {
          if (!(e instanceof Oops)) throw e;
          io.err(`Warning: Failed to open the file ${file}: ${e.message}\n`);
          return fail(23, 'Failure writing output to destination');
        }
      if (o.w) io.out(o.w.replace(/%\{(\w+)\}/g, (_, k: string) => ({ http_code: String(last!.status), response_code: String(last!.status), url_effective: url, num_redirects: String(jumps), size_download: String(last!.body.length), time_total: '0.004213', redirect_url: last!.head.find(([h]) => h === 'Location')?.[1] ?? '', content_type: last!.type ?? '' })[k] ?? '').replace(/\\n/g, '\n').replace(/\\t/g, '\t'));
      if (flags.has('f') && last!.status >= 400) code = fail(22, `The requested URL returned error: ${last!.status}`);
    }
    return code;
  };
  return { port, nginx };
}
