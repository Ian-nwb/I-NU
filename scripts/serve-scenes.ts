/** Small servers and requests, for the comparison with the real Express. See check-express.ts. */
export interface Scene {
  files: Record<string, string>;
  asks: string[];
  env?: Record<string, string>;
}
const app = (body: string, more = '') => `import express, { Router } from 'express';\n${more}const app = express();\n${body}\napp.listen(process.env.PORT ?? 3000, () => console.log('ready'));\n`;

export const SCENES: Record<string, Scene> = {
  answers: {
    files: {
      'server.js': app(`app.get('/', (req, res) => res.send('Kumusta'));
app.get('/html', (req, res) => res.send('<h1>Hi</h1>'));
app.get('/json', (req, res) => res.json({ a: 1, list: [1, 2], no: undefined, when: null }));
app.get('/list', (req, res) => res.send([1, 2]));
app.get('/number', (req, res) => res.send(7));
app.get('/yes', (req, res) => res.send(true));
app.get('/null', (req, res) => res.send(null));
app.get('/nothing', (req, res) => res.send());
app.get('/end', (req, res) => res.end());
app.get('/end2', (req, res) => res.status(202).end('done'));
app.get('/json-null', (req, res) => res.json(null));
app.get('/json-text', (req, res) => res.json('hi'));
app.get('/204', (req, res) => res.status(204).send('hidden'));
app.get('/204b', (req, res) => res.sendStatus(204));
app.get('/404', (req, res) => res.sendStatus(404));
app.get('/teapot', (req, res) => res.status(418).json({ error: 'teapot' }));
app.get('/type', (req, res) => res.type('txt').send('plain'));
app.get('/type2', (req, res) => res.type('application/xml').send('<a/>'));
app.get('/type3', (req, res) => res.set('Content-Type', 'text/csv').send('a,b'));
app.get('/svg', (req, res) => res.type('svg').send('<svg/>'));
app.get('/set', (req, res) => res.set({ 'X-One': '1', 'x-two': 'zwei' }).append('X-One', '2').json({}));
app.get('/loc', (req, res) => res.status(201).location('/games/ab c?x=ü').json({ id: 1 }));
app.get('/go', (req, res) => res.redirect('/html'));
app.get('/gone', (req, res) => res.redirect(301, 'https://luna.example/a b'));
app.get('/bad', (req, res) => res.status('200').send('x'));
app.get('/bad2', (req, res) => res.status(20).send('x'));
app.get('/twice', (req, res) => { res.json({ a: 1 }); res.json({ b: 2 }); });
app.get('/heads', (req, res) => res.json({ host: req.hostname, ip: typeof req.ip, agent: req.get('X-Me') ?? null, path: req.path, url: req.url, original: req.originalUrl, base: req.baseUrl, proto: req.protocol, secure: req.secure }));
app.get('/links', (req, res) => res.links({ next: '/a?page=2', last: '/a?page=5' }).json([]));
app.get('/emoji', (req, res) => res.json({ name: 'Peña 🏀' }));
app.get('/attach', (req, res) => res.attachment('scores.csv').send('a,b'));
app.get('/vary', (req, res) => res.vary('Accept-Language').vary('Accept').json({}));
app.get('/format', (req, res) => res.format({ json: () => res.json({ a: 1 }), html: () => res.send('<p>1</p>') }));`),
    },
    asks: ['GET /', 'HEAD /', 'GET /html', 'GET /json', 'GET /list', 'GET /number', 'GET /yes', 'GET /null', 'GET /nothing', 'GET /end', 'GET /end2', 'GET /json-null', 'GET /json-text', 'GET /204', 'GET /204b', 'GET /404', 'GET /teapot', 'GET /type', 'GET /type2', 'GET /type3', 'GET /svg', 'GET /set', 'GET /loc', 'GET /go', 'GET /go\nAccept: text/html', 'GET /gone', 'GET /bad', 'GET /bad2', 'GET /twice', 'GET /heads?a=1\nX-Me: ana', 'GET /links', 'GET /emoji', 'GET /attach', 'GET /vary', 'GET /format', 'GET /format\nAccept: text/html', 'GET /format\nAccept: image/png', 'GET /nope', 'GET /<script>', 'POST /', 'OPTIONS /', 'OPTIONS /nope', 'GET /json\nIf-None-Match: W/"27-qTAMkmkUTKlqs2+MHXUF6BrmjJ8"', 'GET /JSON/', 'GET //json', 'GET /%zz'],
  },
  routes: {
    files: {
      'server.js': app(`app.use(express.json());
app.get('/games/new', (req, res) => res.send('the form'));
app.get('/games/:id', (req, res) => res.json({ params: req.params, type: typeof req.params.id }));
app.get('/teams{/:id}', (req, res) => res.json({ id: req.params.id ?? null }));
app.get('/files/*path', (req, res) => res.json(req.params.path));
app.get('/from/:a-:b', (req, res) => res.json(req.params));
app.get(/^\\/old(\\d+)$/, (req, res) => res.json(req.params));
app.get(['/x', '/y'], (req, res) => res.send(req.path));
app.get('/next/:n', (req, res, next) => (req.params.n === '0' ? next('route') : res.send('first')), (req, res) => res.send('never'));
app.get('/next/:n', (req, res) => res.send('second'));
app.route('/scores').get((req, res) => res.send('all')).post((req, res) => res.status(201).json(req.body ?? null)).put((req, res) => res.send('put'));
app.all('/any', (req, res) => res.send(req.method));
app.get('/q', (req, res) => res.json(req.query));
app.get('/setq', (req, res) => { req.query = { a: 1 }; res.json(req.query); });
app.get('/three', (req, res, next) => { res.locals.n = 1; next(); }, [(req, res, next) => { res.locals.n++; next(); }], (req, res) => res.json({ n: res.locals.n }));
const teams = Router({ mergeParams: true });
teams.get('/', (req, res) => res.json({ team: req.params.team ?? null, base: req.baseUrl, url: req.url, path: req.path }));
teams.get('/:p', (req, res) => res.json(req.params));
app.use('/league/:team/players', teams);
const plain = Router();
plain.get('/', (req, res) => res.json({ team: req.params.team ?? null }));
app.use('/plain/:team', plain);
const inner = express();
inner.get('/hi', (req, res) => res.json({ base: req.baseUrl, mount: true }));
app.use('/inner', inner);
app.param('player', (req, res, next, id) => (id === '13' ? res.status(400).send('unlucky') : ((req.player = 'P' + id), next())));
app.get('/players/:player', (req, res) => res.send(req.player));`),
    },
    asks: ['GET /games/new', 'GET /games/7', 'GET /games/7/', 'GET /games/a%20b', 'GET /games/%zz', 'GET /games', 'GET /teams', 'GET /teams/4', 'GET /files/a/b.txt', 'GET /files', 'GET /files/', 'GET /from/mnl-ceb', 'GET /old42', 'GET /y', 'GET /next/0', 'GET /next/1', 'GET /scores', 'POST /scores {"a":1}', 'PUT /scores', 'DELETE /scores', 'PATCH /any', 'OPTIONS /scores', 'GET /q?a=1&b=x%20y&a=2&c&d=&e[f]=1', 'GET /q?a+b=c%2Bd', 'GET /setq?x=1', 'GET /three', 'GET /league/hawks/players', 'GET /league/hawks/players/7?x=1', 'GET /plain/hawks', 'GET /inner/hi', 'GET /inner/nope', 'GET /players/13', 'GET /players/7', 'GET /GAMES/7'],
  },
  bodies: {
    files: {
      'server.js': app(`app.get('/none', (req, res) => res.json({ body: req.body === undefined ? 'undefined' : req.body }));
app.post('/before', (req, res) => res.json({ body: req.body === undefined ? 'undefined' : req.body }));
app.use(express.json({ limit: '1kb' }));
app.use(express.urlencoded());
app.post('/echo', (req, res) => res.json({ body: req.body === undefined ? 'undefined' : req.body, type: req.get('content-type') ?? null }));
app.post('/deep', express.urlencoded({ extended: true }), (req, res) => res.json(req.body));
app.post('/text', express.text(), (req, res) => res.json({ body: req.body }));
app.get('/none2', (req, res) => res.json({ body: req.body === undefined ? 'undefined' : req.body }));`),
    },
    asks: ['GET /none', 'POST /before {"a":1}', 'GET /none2', 'POST /echo {"a":1,"b":[true,null]}', 'POST /echo [1,2]', 'POST /echo {"a":', 'POST /echo {a:1}', 'POST /echo {"a":1,}', 'POST /echo\nContent-Type: application/json\n\n"hi"', 'POST /echo\nContent-Type: application/json\n\n12', 'POST /echo\nContent-Type: text/plain\n\n{"a":1}', 'POST /echo a=1&b=2&a=3', 'POST /echo', `POST /echo {"a":"${'x'.repeat(1100)}"}`, 'POST /text hello', 'POST /echo\nContent-Type: application/vnd.api+json\n\n{"a":1}', 'POST /echo {"__proto__":{"admin":true},"a":1}'],
  },
  errors: {
    files: {
      'server.js': app(`app.use((req, res, next) => { req.start = 1; next(); });
app.get('/throw', () => { throw new Error('boom'); });
app.get('/async', async () => { throw new TypeError('late boom'); });
app.get('/reject', async () => { await new Promise((ok) => setTimeout(ok, 5)); return Promise.reject(); });
app.get('/next', (req, res, next) => next(new Error('given on')));
app.get('/text', (req, res, next) => next('just a text'));
app.get('/status', () => { throw Object.assign(new Error('not for you'), { status: 403 }); });
app.get('/status2', (req, res) => { res.status(422); throw new Error('hm'); });
app.get('/odd', () => { throw Object.assign(new Error('odd'), { status: 200 }); });
app.get('/heads', () => { throw Object.assign(new Error('slow down'), { status: 429, headers: { 'Retry-After': '30' } }); });
app.get('/lt', () => { throw new Error('<b>"x"</b> & more'); });
const r = Router();
r.get('/inside', () => { throw new Error('inside'); });
r.use((err, req, res, next) => (err.message === 'inside' ? res.status(400).json({ caught: err.message }) : next(err)));
app.use('/r', r);
app.use('/api', (req, res, next) => next(new Error('api')));
app.use('/api', (err, req, res, next) => res.status(err.status ?? 500).json({ error: err.message }));`),
    },
    asks: ['GET /throw', 'GET /async', 'GET /reject', 'GET /next', 'GET /text', 'GET /status', 'GET /status2', 'GET /odd', 'GET /heads', 'GET /lt', 'GET /r/inside', 'GET /api/x', 'HEAD /throw'],
  },
  production: {
    env: { NODE_ENV: 'production' },
    files: { 'server.js': app(`app.disable('x-powered-by');\napp.set('json spaces', 2);\napp.get('/throw', () => { throw new Error('secret table name'); });\napp.get('/403', () => { throw Object.assign(new Error('secret'), { status: 403 }); });\napp.get('/pretty', (req, res) => res.json({ a: 1, b: [1] }));\napp.set('query parser', 'extended');\napp.get('/q', (req, res) => res.json(req.query));`) },
    asks: ['GET /throw', 'GET /403', 'GET /pretty', 'GET /q?points[gte]=20&team[]=a&team[]=b&a.b=1', 'GET /q?a[b][c]=1'],
  },
  files: {
    files: {
      'server.js': app(`app.use(express.static('public'));
app.use('/pics', express.static('public/img', { maxAge: '1d', index: false }));
app.get('/file', (req, res) => res.sendFile('about.html', { root: 'public' }));
app.get('/rel', (req, res) => res.sendFile('about.html'));
app.get('/miss', (req, res) => res.sendFile('nope.html', { root: 'public' }));
app.get('/up', (req, res) => res.sendFile('../server.js', { root: 'public' }));
app.get('/abs', (req, res) => res.sendFile(import.meta.dirname + '/public/about.html'));`),
      'public/index.html': '<h1>Paliga</h1>\n',
      'public/about.html': '<p>About</p>\n',
      'public/app.js': 'console.log(1);\n',
      'public/style.css': 'body{margin:0}\n',
      'public/data.json': '{"a":1}\n',
      'public/img/logo.svg': '<svg xmlns="http://www.w3.org/2000/svg"/>\n',
      'public/img/index.html': 'index of img\n',
      'public/.secret': 'x\n',
    },
    asks: ['GET /', 'GET /index.html', 'GET /about.html', 'GET /about', 'GET /app.js', 'GET /style.css', 'GET /data.json', 'GET /img/logo.svg', 'GET /img', 'GET /img/', 'GET /pics/logo.svg', 'GET /pics/', 'GET /.secret', 'GET /../server.js', 'GET /%2e%2e/server.js', 'POST /about.html', 'HEAD /about.html', 'GET /file', 'GET /rel', 'GET /miss', 'GET /up', 'GET /abs'],
  },
  cookies: {
    files: {
      'server.js': app(`app.use(cookieParser('salt'));
app.get('/set', (req, res) => res.cookie('sid', 'a b;c', { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 60000 }).cookie('lang', 'fil').json({}));
app.get('/obj', (req, res) => res.cookie('cart', { ube: 2 }, { path: '/shop' }).end());
app.get('/signed', (req, res) => res.cookie('who', 'ana', { signed: true }).end());
app.get('/read', (req, res) => res.json({ cookies: req.cookies, signed: req.signedCookies }));
app.get('/clear', (req, res) => res.clearCookie('sid', { httpOnly: true }).end());`, `import cookieParser from 'cookie-parser';\n`),
    },
    asks: ['GET /set', 'GET /obj', 'GET /read\nCookie: a=1; b=x%20y; j=j:{"n":1}; bad=%zz; a=2', 'GET /clear', 'GET /read'],
  },
  packages: {
    files: {
      'server.js': app(`app.use(helmet());
app.use(cors({ origin: ['https://paliga.example'], credentials: true }));
app.use(express.json());
const limiter = rateLimit({ windowMs: 60000, limit: 2 });
app.get('/limited', limiter, (req, res) => res.send('ok'));
app.get('/limited2', rateLimit({ windowMs: 900000, limit: 1, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'slow down' } }), (req, res) => res.send('ok'));
app.get('/limited3', rateLimit({ windowMs: 60000, limit: 1, standardHeaders: true, legacyHeaders: false }), (req, res) => res.send('ok'));
app.get('/', (req, res) => res.send('hi'));
const Game = z.strictObject({ home: z.string().trim().min(2), away: z.string(), points: z.coerce.number().int().min(0).default(0), when: z.iso.date().optional() });
app.post('/games', (req, res) => { const r = Game.safeParse(req.body); res.status(r.success ? 201 : 400).json(r.success ? r.data : { issues: r.error.issues, flat: z.flattenError(r.error), text: z.prettifyError(r.error) }); });
app.post('/throw', (req, res) => res.json(Game.parse(req.body)));
const KEY = 'a-long-secret-for-tests';
app.get('/token', (req, res) => { const t = jwt.sign({ sub: 'ana', role: 'fan', iat: 1700000000 }, KEY, { expiresIn: '15m' }); res.json({ t }); });
app.get('/verify', (req, res) => { const say = []; for (const t of [undefined, 'x', 'a.b.c', jwt.sign({ a: 1 }, 'other'), jwt.sign({ a: 1, exp: 1 }, KEY), jwt.sign({ a: 1, iat: 5 }, KEY)]) { try { say.push(jwt.verify(t, KEY)); } catch (e) { say.push(e.name + ': ' + e.message); } } res.json(say); });`, `import helmet from 'helmet';\nimport cors from 'cors';\nimport jwt from 'jsonwebtoken';\nimport { z } from 'zod';\nimport { rateLimit } from 'express-rate-limit';\n`),
    },
    asks: ['GET /', 'GET /\nOrigin: https://paliga.example', 'GET /\nOrigin: https://evil.example', 'OPTIONS /games\nOrigin: https://paliga.example\nAccess-Control-Request-Method: POST\nAccess-Control-Request-Headers: content-type', 'GET /limited', 'GET /limited', 'GET /limited', 'GET /limited2', 'GET /limited2', 'GET /limited3', 'GET /limited3', 'POST /games {"home":"Hawks","away":"Bulls"}', 'POST /games {"home":" H ","points":"-3","admin":true}', 'POST /games', 'POST /throw {"home":1}', 'GET /token', 'GET /verify'],
  },
  sessions: {
    files: {
      'server.js': app(`app.use(session({ secret: 'salt', resave: false, saveUninitialized: false, cookie: { sameSite: 'lax' } }));
app.get('/', (req, res) => { res.json({ who: req.session.who ?? null }); });
app.get('/in', (req, res) => req.session.regenerate(() => { req.session.who = 'ana'; res.json({ ok: true }); }));
app.get('/count', (req, res) => { req.session.n = (req.session.n ?? 0) + 1; res.json({ n: req.session.n }); });
app.get('/out', (req, res) => req.session.destroy(() => res.clearCookie('connect.sid').json({ ok: true })));`, `import session from 'express-session';\n`),
    },
    asks: ['GET /', 'GET /in', 'GET /', 'GET /count', 'GET /count', 'GET /out', 'GET /', 'GET /count'],
  },
  uploads: {
    files: {
      'server.js': app(`const up = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5000 }, fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/')) });
app.post('/one', up.single('photo'), (req, res) => res.json({ body: req.body, file: req.file ? { ...req.file, buffer: req.file.buffer.length } : null }));
app.post('/many', up.array('photos', 2), (req, res) => res.json({ n: req.files.length }));
app.post('/none', (req, res) => res.json({ body: req.body === undefined ? 'undefined' : req.body }));
app.use((err, req, res, next) => (err instanceof multer.MulterError ? res.status(400).json({ code: err.code, error: err.message, field: err.field }) : next(err)));`, `import multer from 'multer';\n`),
    },
    asks: ['POST /one form {"title":"Cat","photo":"@cat.jpg image/jpeg 2KB"}', 'POST /one form {"photo":"@big.jpg image/jpeg 9KB"}', 'POST /one form {"photo":"@a.txt text/plain 1KB"}', 'POST /one form {"other":"@cat.jpg image/jpeg 1KB"}', 'POST /one {"title":"Cat"}', 'POST /none form {"title":"Cat"}'],
  },
  node: {
    files: {
      'server.js': `import http from 'node:http';
const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Kumusta');
  } else if (req.url === '/json') {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ method: req.method, agent: req.headers['x-me'] ?? null }));
  } else if (req.url === '/body') {
    let text = '';
    req.on('data', (d) => (text += d));
    req.on('end', () => res.end(text.toUpperCase()));
  } else {
    res.statusCode = 404;
    res.end('Nothing here');
  }
});
server.listen(process.env.PORT ?? 3000, () => console.log('ready'));
`,
    },
    asks: ['GET /', 'GET /json\nX-Me: ana', 'POST /body hello', 'GET /nope'],
  },
};
