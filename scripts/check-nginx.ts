/**
 * Compares our small nginx with the real one: npm run check:nginx [part of a name]
 * Needs nginx, openssl and curl on this computer. Every case gets its own folder and its own ports.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { Linux } from '../src/lang/unix/index.ts';
import { DEFAULT } from '../src/lang/unix/nginx.ts';

interface Case {
  /** /etc/nginx/sites-enabled/shop */
  site: string;
  /** Other files. A number in front of the text is the mode: '000|text'. */
  files?: Record<string, string>;
  /** What curl asks for: '-I http://shop.example/a'. */
  ask?: string[];
}
const FILES = {
  '/srv/site/index.html': '<h1>Kape</h1>\n',
  '/srv/site/menu.html': '<h1>Menu</h1>\n',
  '/srv/site/style.css': 'h1 { color: teal }\n',
  '/srv/site/app.js': 'console.log(1)\n',
  '/srv/site/logo.svg': '<svg/>\n',
  '/srv/site/notes': 'no ending\n',
  '/srv/site/empty/.keep': '',
  '/srv/site/docs/index.html': '<p>Docs</p>\n',
  '/srv/site/secret/index.html': '000|closed\n',
  '/srv/site/404.html': '<p>Nothing here. Coffee?</p>\n',
  '/srv/site/down.html': '<p>Back soon.</p>\n',
  '/srv/pics/a.txt': 'picture\n',
};
const S = (inner: string, name = 'shop.example') => `server {\n    listen 80;\n    server_name ${name};\n    root /srv/site;\n${inner}\n}\n`;
const ALL = ['', 'menu.html', 'style.css', 'app.js', 'logo.svg', 'notes', 'nope', 'empty', 'empty/', 'docs', 'docs/', 'secret/', 'secret/index.html', 'nope/', 'menu', '?a=1', 'menu.html?a=1'].flatMap((p) => [`http://shop.example/${p}`, `-I http://shop.example/${p}`]);
const CASES: Record<string, Case> = {
  plain: { site: S(''), ask: [...ALL, 'http://other.example/', '-I http://other.example/menu.html'] },
  'try files': { site: S('    location / {\n        try_files $uri $uri/ =404;\n    }'), ask: ALL },
  'try files, no slash': { site: S('    location / {\n        try_files $uri =404;\n    }'), ask: ALL },
  'one page app': { site: S('    location / {\n        try_files $uri $uri/ /index.html;\n    }'), ask: ALL },
  'html ending': { site: S('    location / {\n        try_files $uri $uri.html $uri/ =404;\n    }'), ask: ALL },
  'named place': { site: S('    location / {\n        try_files $uri @app;\n    }\n    location @app {\n        proxy_pass http://127.0.0.1:3000;\n    }'), ask: ['http://shop.example/menu.html', 'http://shop.example/orders?x=2', '-I http://shop.example/orders'] },
  'error page': { site: S('    error_page 404 /404.html;\n    error_page 500 502 503 504 /down.html;\n    location /api/ {\n        proxy_pass http://127.0.0.1:3999;\n    }'), ask: ['http://shop.example/nope', '-I http://shop.example/nope', 'http://shop.example/api/x', '-I http://shop.example/api/x', 'http://shop.example/404.html'] },
  'error page is missing': { site: S('    error_page 404 /gone.html;'), ask: ['http://shop.example/nope'] },
  'proxy without slash': { site: S('    location /api/ {\n        proxy_pass http://127.0.0.1:3000;\n    }'), ask: ['http://shop.example/api/orders', 'http://shop.example/api/orders?day=1', 'http://shop.example/api/', 'http://shop.example/api', '-X POST http://shop.example/api/orders', '-I http://shop.example/api/orders'] },
  'proxy with slash': { site: S('    location /api/ {\n        proxy_pass http://127.0.0.1:3000/;\n    }'), ask: ['http://shop.example/api/orders', 'http://shop.example/api/orders?day=1', 'http://shop.example/api/', 'http://shop.example/api'] },
  'proxy with path': { site: S('    location /api/ {\n        proxy_pass http://127.0.0.1:3000/v1/;\n    }'), ask: ['http://shop.example/api/orders'] },
  'proxy for all': { site: S('    location / {\n        proxy_pass http://127.0.0.1:3000;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n    }'), ask: ['http://shop.example/', 'http://shop.example/missing', '-I http://shop.example/missing'] },
  'nobody at home': { site: S('    location / {\n        proxy_pass http://127.0.0.1:3999;\n    }'), ask: ['http://shop.example/', '-I http://shop.example/'] },
  upstream: { site: `upstream app {\n    server 127.0.0.1:3000;\n}\n${S('    location / {\n        proxy_pass http://app;\n    }')}`, ask: ['http://shop.example/x'] },
  'moved': { site: `server {\n    listen 80;\n    server_name www.shop.example;\n    return 301 http://shop.example$request_uri;\n}\n${S('')}`, ask: ['http://www.shop.example/menu.html?a=1', '-I http://www.shop.example/menu.html?a=1', '-L http://www.shop.example/menu.html', '-sIL http://www.shop.example/'] },
  'old addresses': { site: S('    location = /kape { return 301 /menu.html; }\n    location /old/ { return 302 https://new.example/; }\n    location = /health { return 200 "ok\\n"; }\n    location = /gone { return 410; }\n    location = /tea { return 418; }\n    location = /none { return 204; }'), ask: ['http://shop.example/kape', '-I http://shop.example/kape', '-I http://shop.example/old/x', 'http://shop.example/health', '-I http://shop.example/health', '-I http://shop.example/gone', 'http://shop.example/gone', '-I http://shop.example/none'] },
  'which place wins': {
    site: S('    location / { return 200 "root\\n"; }\n    location /a { return 200 "a\\n"; }\n    location /a/b { return 200 "ab\\n"; }\n    location = /a/b { return 200 "exact\\n"; }\n    location ~ \\.txt$ { return 200 "txt\\n"; }\n    location ~* \\.JPG$ { return 200 "jpg\\n"; }\n    location ^~ /raw/ { return 200 "raw\\n"; }'),
    ask: ['/', '/a', '/ab', '/a/b', '/a/b/', '/a/c', '/a/x.txt', '/x.TXT', '/x.jpg', '/raw/x.txt', '/raw', '/b'].map((p) => `http://shop.example${p}`),
  },
  forbidden: { site: S('    location /admin { deny all; }\n    location /docs/ { allow 127.0.0.1; deny all; }\n    location /empty/ { allow 10.9.9.9; deny all; }'), ask: ['http://shop.example/admin', 'http://shop.example/docs/', 'http://shop.example/empty/'] },
  alias: { site: S('    location /pictures/ {\n        alias /srv/pics/;\n    }'), ask: ['http://shop.example/pictures/a.txt', 'http://shop.example/pictures/b.txt', 'http://shop.example/pictures/'] },
  'wrong root': { site: S('').replace('/srv/site;', '/srv/sitee;'), ask: ['http://shop.example/', 'http://shop.example/menu.html'] },
  'another index': { site: S('    index menu.html;'), ask: ['http://shop.example/', 'http://shop.example/docs/'] },
  headers: { site: S('    server_tokens off;\n    add_header X-Frame-Options DENY;\n    add_header X-Shop "Kape" always;'), ask: ['-I http://shop.example/', '-I http://shop.example/nope', 'http://shop.example/nope'] },
  tls: { site: `server {\n    listen 80;\n    server_name shop.example;\n    return 301 https://$host$request_uri;\n}\nserver {\n    listen 443 ssl;\n    server_name shop.example;\n    root /srv/site;\n    ssl_certificate /etc/ssl/shop.pem;\n    ssl_certificate_key /etc/ssl/shop.key;\n}\n`, ask: ['-I http://shop.example/menu.html', '-k https://shop.example/menu.html', '-kI https://shop.example/', '-kL http://shop.example/menu.html', 'http://shop.example:443/', '-kI https://shop.example/docs'] },
  'two sites': { site: `${S('')}server {\n    listen 80;\n    server_name blog.example *.blog.example;\n    root /srv/site/docs;\n}\n`, ask: ['http://blog.example/', 'http://shop.example/', 'http://x.blog.example/', '-H "Host: blog.example" http://shop.example/'] },
  // Mistakes
  'no semicolon': { site: 'server {\n    listen 80\n    server_name shop.example;\n    root /srv/site;\n}\n' },
  'no semicolon at the end': { site: 'server {\n    listen 80;\n    server_name shop.example;\n    root /srv/site\n}\n' },
  'no closing': { site: 'server {\n    listen 80;\n    server_name shop.example;\n    location / {\n        root /srv/site;\n    }\n' },
  'one too many': { site: 'server {\n    listen 80;\n    server_name shop.example;\n}\n}\n' },
  typo: { site: 'server {\n    listen 80;\n    sever_name shop.example;\n}\n' },
  'typo with a block': { site: 'server {\n    listen 80;\n    locaton / {\n    }\n}\n' },
  'wrong place': { site: 'server {\n    listen 80;\n    proxy_pass http://127.0.0.1:3000;\n}\n' },
  'wrong place 2': { site: 'location / {\n    root /srv/site;\n}\n' },
  'root twice': { site: 'server {\n    listen 80;\n    root /srv/site;\n    root /srv/pics;\n}\n' },
  'too many words': { site: 'server {\n    listen 80;\n    root /srv/my site;\n}\n' },
  'no words': { site: 'server {\n    listen 80;\n    root;\n}\n' },
  'no http': { site: S('    location / {\n        proxy_pass 127.0.0.1:3000;\n    }') },
  'unknown host': { site: S('    location / {\n        proxy_pass http://shop-app:3000;\n    }') },
  'no certificate': { site: 'server {\n    listen 443 ssl;\n    server_name shop.example;\n}\n' },
  'certificate is not there': { site: 'server {\n    listen 443 ssl;\n    server_name shop.example;\n    ssl_certificate /etc/ssl/nope.pem;\n    ssl_certificate_key /etc/ssl/nope.key;\n}\n' },
  'two defaults': { site: 'server {\n    listen 80 default_server;\n    server_name shop.example;\n}\n' },
  'place twice': { site: S('    location / {\n    }\n    location / {\n    }') },
  'same name twice': { site: `${S('')}${S('')}` , ask: ['http://shop.example/'] },
  'block without bracket': { site: 'server {\n    listen 80;\n    location /;\n}\n' },
  'bracket after a word': { site: 'server {\n    listen 80;\n    root /srv/site {\n    }\n}\n' },
  'include that is not there': { site: 'server {\n    listen 80;\n    include /etc/nginx/shop.conf;\n}\n' },
  'odd port': { site: 'server {\n    listen eighty;\n    server_name shop.example;\n}\n' },
  'no semicolon after the names': { site: 'server {\n    listen 80;\n    server_name shop.example\n    root /srv/site;\n}\n' },
  'no semicolon after the index': { site: 'server {\n    listen 80;\n    server_name shop.example;\n    index index.html\n    location / {\n    }\n}\n' },
  'no semicolon after the folder': { site: 'server {\n    listen 80;\n    server_name shop.example;\n    root /srv/site\n    index index.html;\n}\n' },
  'comments and quotes': { site: '# My shop\nserver { # all in one line\n    listen 80; server_name "shop.example"; root \'/srv/site\'; # done\n    location = /tag { return 200 "a#b;c\\n"; }\n    location = /x#y { return 200 z; }\n}\n', ask: ['http://shop.example/menu.html', 'http://shop.example/tag'] },
  'an app and its pictures': { site: S('    location / {\n        proxy_pass http://127.0.0.1:3000;\n    }\n    location /docs/ {\n        root /srv/site;\n    }\n    location ~ \\.(css|js|svg)$ {\n        expires 7d;\n        add_header Cache-Control public;\n    }').replace('    root /srv/site;\n', '    root /srv/site;\n'), ask: ['http://shop.example/', 'http://shop.example/docs/', 'http://shop.example/style.css', '-I http://shop.example/docs', 'http://shop.example/orders'] },
  'quote left open': { site: 'server {\n    listen 80;\n    location / { return 200 "hello; }\n}\n' },
  'odd status': { site: S('    location / { return abc; }') },
};
/** What answers behind the proxy, on both sides. */
const APP: Record<string, string | [number, string]> = { '/': '{"shop":"Kape"}\n', '/x': 'x\n', '/orders': '{"path":"/orders"}\n', '/orders?day=1': '{"path":"/orders?day=1"}\n', '/orders?x=2': '{"path":"/orders?x=2"}\n', '/api/orders': '{"path":"/api/orders"}\n', '/api/orders?day=1': '{"path":"/api/orders?day=1"}\n', '/v1/orders': '{"path":"/v1/orders"}\n' };

const only = process.argv[2];
// The real one behind the proxy runs beside us, because we wait for curl.
const app = new Worker(
  `const { createServer } = require('node:http'); const { workerData: A } = require('node:worker_threads');
   createServer((q, r) => { const h = A[q.url] ?? A[q.url.replace(/[?#].*$/, '')]; const [n, b] = h === undefined ? [404, '{"error":"not found"}\\n'] : typeof h === 'string' ? [200, h] : h;
   r.writeHead(n, { 'Content-Type': /^\\s*[{[]/.test(b) ? 'application/json' : 'text/plain', 'Content-Length': Buffer.byteLength(b) }); r.end(b); }).listen(13000, '127.0.0.1');`,
  { eval: true, workerData: APP },
);
void createServer;
await new Promise((ok) => setTimeout(ok, 400));
let wrong = 0;
let all = 0;
const say = (name: string, what: string, real: string, ours: string): void => {
  all++;
  if (real === ours) return;
  wrong++;
  console.log(`\n--- ${name}: ${what}\nreal: ${JSON.stringify(real)}\nours: ${JSON.stringify(ours)}`);
};
for (const [name, c] of Object.entries(CASES)) {
  if (only && !name.includes(only)) continue;
  const top = mkdtempSync(join(tmpdir(), 'uni-nginx-'));
  chmodSync(top, 0o755);
  const files: Record<string, string> = { ...DEFAULT, ...FILES, ...c.files, '/etc/nginx/sites-available/shop': c.site };
  const out = (t: string) => t.replace(/(?<![\w.])\/(etc\/nginx|etc\/ssl|srv|var\/www|var\/log|run)\b/g, `${top}/$1`).replace(/\blisten 80\b/g, 'listen 18080').replace(/\blisten 443\b/g, 'listen 18443').replace(/127\.0\.0\.1:3(\d{3})/g, '127.0.0.1:13$1');
  const back = (t: string) => t.replaceAll(top, '').replace(/(https?:\/\/[^\s/:]+|host: "[\w.]+):18(080|443)\b/g, '$1').replace(/:18080\b/g, ':80').replace(/:18443\b/g, ':443').replace(/127\.0\.0\.1:13(\d{3})/g, '127.0.0.1:3$1').replace(/^\d{4}\/\d\d\/\d\d [\d:]+ (\[\w+\]) \d+#\d+: /gm, '$1 ');
  for (const d of ['etc/nginx/sites-enabled', 'etc/nginx/conf.d', 'etc/ssl', 'var/log/nginx', 'run']) mkdirSync(join(top, d), { recursive: true });
  for (const [p, t] of Object.entries(files)) {
    const [, mode, text] = /^(?:(\d{3})\|)?([\s\S]*)$/.exec(t)!;
    mkdirSync(dirname(join(top, p)), { recursive: true });
    writeFileSync(join(top, p), p.startsWith('/etc/nginx') ? out(text!) : text!);
    if (mode) chmodSync(join(top, p), parseInt(mode, 8));
  }
  // Ubuntu brings this file, too.
  writeFileSync(join(top, 'etc/nginx/mime.types'), readFileSync('/etc/nginx/mime.types'));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '30', '-subj', '/CN=shop.example', '-addext', 'subjectAltName=DNS:shop.example', '-keyout', join(top, 'etc/ssl/shop.key'), '-out', join(top, 'etc/ssl/shop.pem')], { stdio: 'ignore' });
  for (const n of ['default', 'shop']) symlinkSync(join(top, 'etc/nginx/sites-available', n), join(top, 'etc/nginx/sites-enabled', n));
  const conf = ['-p', top, '-c', join(top, 'etc/nginx/nginx.conf')];
  const test = spawnSync('nginx', ['-t', ...conf], { encoding: 'utf8' });

  const m = new Linux({
    name: 'web1',
    machines: {},
    services: { nginx: { about: 'web', site: true, user: 'root', on: false } },
    programs: { '/srv/app.js': { port: 3000, web: APP } },
    files: { '/usr/bin/node': '', '/srv/app.js': 'x\n', '/etc/systemd/system/app.service': '[Unit]\nDescription=x\n[Service]\nExecStart=/usr/bin/node /srv/app.js\n', ...Object.fromEntries(Object.entries(files).map(([p, t]) => [p, t.replace(/^\d{3}\|/, '')])), '/etc/ssl/shop.pem': 'names=shop.example\nnotAfter=1900000000\n', '/etc/ssl/shop.key': 'x\n' },
  });
  m.run('echo "127.0.0.1 shop.example www.shop.example blog.example x.blog.example other.example" | sudo tee -a /etc/hosts; sudo systemctl daemon-reload; sudo systemctl start app');
  for (const [p, t] of Object.entries(files)) if (/^\d{3}\|/.test(t)) m.run(`sudo chmod ${t.slice(0, 3)} ${p}`);
  m.run('sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/shop');
  const plain = (t: string) => t.replace(/\n+$/, '');
  say(name, 'nginx -t', plain(back(test.stderr)), plain(back(m.run('sudo nginx -t'))));
  if (test.status === 0) {
    // It stays, and would keep our end of a pipe.
    const start = spawnSync('nginx', conf, { stdio: 'ignore' });
    if (start.status !== 0) {
      console.log(`${name}: the real one does not start`);
      wrong++;
      continue;
    }
    const ours = m.run('sudo systemctl start nginx');
    if (ours) console.log(`${name}: ours does not start: ${ours}`);
    const hosts = ['shop.example', 'www.shop.example', 'blog.example', 'x.blog.example', 'other.example'];
    for (const a of c.ask ?? []) {
      const real = spawnSync(`curl -s --noproxy '*' ${hosts.flatMap((h) => [80, 443].map((p) => `--connect-to ${h}:${p}:127.0.0.1:${p + (p === 80 ? 18000 : 18000)}`)).join(' ')} ${a}`, { encoding: 'utf8', shell: true });
      const look = (t: string) => plain(back(t).replaceAll('\r', '')).split('\n').filter((l) => !/^(Date|Last-Modified|ETag|Connection|Accept-Ranges|Transfer-Encoding|Vary|Keep-Alive): /.test(l)).join('\n');
      say(name, `curl ${a}`, look(real.stdout), look(m.run(`curl -s ${a}`)));
    }
    const pid = Number(readFileSync(join(top, 'run/nginx.pid'), 'utf8'));
    // Only the one that was started here.
    process.kill(pid, 'SIGTERM');
    for (let i = 0; i < 50 && existsSync(join(top, 'run/nginx.pid')); i++) spawnSync('sleep', ['0.05']);
    const err = existsSync(join(top, 'var/log/nginx/error.log')) ? back(readFileSync(join(top, 'var/log/nginx/error.log'), 'utf8')) : '';
    const lines = (t: string) => plain(t).split('\n').filter((l) => /\[error\]/.test(l)).map((l) => l.replace(/^.*?\*\d+ /, ''));
    say(name, 'error.log', lines(err).join('\n'), lines(m.run('sudo cat /var/log/nginx/error.log')).join('\n'));
  }
  rmSync(top, { recursive: true, force: true });
}
await app.terminate();
console.log(`\n${all - wrong} of ${all} answers the same`);
process.exit(wrong ? 1 : 0);
