/** Advanced Web Programming, the project: the live page of the league. The whole back end, file by file, and the page in front of it. */
import { app, careful, fillserve, list, match, mend, note, order, pick, project, raw, react, serve, served, steps, table, tells, type Served } from './types.ts';

const ENV = `import { z } from 'zod';

export const env = z.object({
  PORT: z.coerce.number().default(3000),
  MONGO_URL: z.string().startsWith('mongodb'),
  SECRET: z.string().min(32),
}).parse(process.env);`;
const MODELS = `import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true, unique: true },
  hash: { type: String, required: true, select: false },
  role: { type: String, enum: ['fan', 'referee'], default: 'fan' },
}));

export const Game = model('Game', new Schema({
  home: { type: String, required: true },
  away: { type: String, required: true },
  points: {
    home: { type: Number, default: 0 },
    away: { type: Number, default: 0 },
  },
}));

const message = new Schema({
  game: { type: Schema.Types.ObjectId, ref: 'Game', required: true },
  by: { type: String, required: true },
  text: { type: String, required: true, maxlength: 200 },
}, { timestamps: true });
message.index({ game: 1, createdAt: -1 });

export const Message = model('Message', message);`;
const WHO = `import jwt from 'jsonwebtoken';
import { env } from './env.js';

export function whoIs(req, res, next) {
  try {
    const { token } = req.cookies;
    req.user = jwt.verify(token, env.SECRET, { algorithms: ['HS256'] });
  } catch {
    req.user = null;
  }
  next();
}

export function only(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Please sign in' });
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You may not do that' });
    }
    next();
  };
}`;
const PEOPLE_GAPS = `import argon2 from 'argon2';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from './env.js';
import { User } from './models.js';
import { only } from './who.js';

const Form = z.object({
  name: z.string().trim().toLowerCase().min(3).max(20),
  password: z.string().min(12).max(100),
});

function enter(res, { id, name, role }) {
  const token = jwt.sign({ id, name, role }, env.SECRET, { expiresIn: '7d' });
  res.cookie('token', token, {
    [[httpOnly|expires]]: true, secure: true, sameSite: 'lax', maxAge: 7 * 86_400_000,
  });
  res.json({ name, role });
}

export const people = Router();

people.post('/register', async (req, res) => {
  const { name, password } = Form.parse(req.body);
  const user = await User.create({ name, hash: [[await argon2.hash(password)|password]] });
  enter(res.status(201), user);
});

people.post('/login', async (req, res) => {
  const { name, password } = Form.parse(req.body);
  const user = await User.findOne({ name }).select([['+hash'|'hash']]);
  if (!user || !(await argon2.verify(user.hash, password))) {
    return res.status([[401|404]]).json({ error: 'Wrong name or password' });
  }
  enter(res, user);
});

people.post('/logout', (req, res) => {
  res.clearCookie('token').sendStatus(204);
});

people.get('/me', only(), (req, res) => {
  const { name, role } = req.user;
  res.json({ name, role });
});`;
const PEOPLE = PEOPLE_GAPS.replace(/\[\[([^|\]]+)\|[^\]]*\]\]/g, '$1');
const LIVE = `const lines = new Map();

export function listen(req, res) {
  const id = req.game.id;
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
  });
  res.write(': hello\\n\\n');
  if (!lines.has(id)) lines.set(id, new Set());
  lines.get(id).add(res);
  req.on('close', () => lines.get(id).delete(res));
}

export function tell(id, event, data) {
  for (const res of lines.get(id) ?? []) {
    res.write(\`event: \${event}\\ndata: \${JSON.stringify(data)}\\n\\n\`);
  }
}

export function hangUp() {
  for (const all of lines.values()) for (const res of all) res.end();
}`;
const CHAT = `import { Router } from 'express';
import { z } from 'zod';
import { tell } from './live.js';
import { Message } from './models.js';
import { only } from './who.js';

const Text = z.object({ text: z.string().trim().min(1).max(200) });

// Everything here happens in one game: req.game.
export const chat = Router();

chat.get('/', async (req, res) => {
  const all = await Message.find({ game: req.game.id })
    .sort({ createdAt: -1 }).limit(30);
  res.json(all.reverse());
});

chat.post('/', only(), async (req, res) => {
  const { text } = Text.parse(req.body);
  const { id } = req.game;
  const message = await Message.create({ game: id, by: req.user.name, text });
  tell(id, 'chat', message);
  res.status(201).json(message);
});`;
/** With gaps, for the page on which it is written. */
const GAMES_GAPS = `import { Router } from 'express';
import { z } from 'zod';
import { chat } from './chat.js';
import { listen, tell } from './live.js';
import { Game } from './models.js';
import { only } from './who.js';

const Id = z.string().regex(/^[0-9a-f]{24}$/);
const Points = z.object({
  team: z.enum(['home', 'away']),
  n: z.number().int().min(-3).max(3),
});

export const games = Router();

games.param('id', async (req, res, next, id) => {
  req.game = Id.safeParse(id).success && await Game.findById(id);
  if (!req.game) return res.status(404).json({ error: 'No such game' });
  next();
});

games.get('/', async (req, res) => {
  res.json(await Game.find().sort({ _id: 1 }).limit(50));
});
games.get('/:id', (req, res) => res.json(req.game));
games.get('/:id/live', listen);
games.use('/:id/messages', chat);

games.post('/:id/points', [[only('referee')|only()]], async (req, res) => {
  const { team, n } = Points.parse(req.body);
  const game = await Game.findByIdAndUpdate(
    req.game.id,
    { [[$inc|$set]]: { [\`points.\${team}\`]: n } },
    { returnDocument: [['after'|'before']] },
  );
  tell(game.id, 'points', game.points);
  res.json(game);
});`;
const GAMES = GAMES_GAPS.replace(/\[\[([^|\]]+)\|[^\]]*\]\]/g, '$1');
const APP = `import cookies from 'cookie-parser';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { games } from './games.js';
import { people } from './people.js';
import { whoIs } from './who.js';

export function makeApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(express.json({ limit: '20kb' }));
  app.use(cookies());
  app.use(whoIs);

  app.get('/health', (req, res) => res.send('ok'));
  app.use('/api/login', rateLimit({ windowMs: 15 * 60_000, limit: 10 }));
  app.use('/api', people);
  app.use('/api/games', games);
  app.use(express.static('public'));

  app.use((req, res) => {
    res.status(404).json({ error: 'There is nothing here' });
  });
  app.use((err, req, res, next) => {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: err.issues[0].message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This name is taken' });
    }
    if (err.status < 500) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  });
  return app;
}`;
const SERVER = `import mongoose from 'mongoose';
import { makeApp } from './app.js';
import { env } from './env.js';
import { hangUp } from './live.js';

await mongoose.connect(env.MONGO_URL);
const server = makeApp().listen(env.PORT, () => {
  console.log(\`Paliga is listening on \${env.PORT}\`);
});

process.on('SIGTERM', () => {
  hangUp();
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
});`;
const SEED = `import argon2 from 'argon2';
import mongoose from 'mongoose';
import { env } from './env.js';
import { Game, User } from './models.js';

await mongoose.connect(env.MONGO_URL);
const hash = await argon2.hash('manggang-hilaw');
await User.create({ name: 'ben', role: 'referee', hash });
await User.create({ name: 'joy', hash });
await Game.create({ home: 'Kapre', away: 'Duwende', points: { home: 20, away: 18 } });
await Game.create({ home: 'Tikbalang', away: 'Manananggal' });`;
const TESTS = `import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';
import { makeApp } from './app.js';
import { Game, User } from './models.js';

const app = makeApp();
const password = 'manggang-hilaw';
const [joy, ben] = [request.agent(app), request.agent(app)];
let game;

before(async () => {
  await mongoose.connect(process.env.MONGO_URL);
  game = await Game.create({ home: 'Kapre', away: 'Duwende' });
  await joy.post('/api/register').send({ name: 'joy', password }).expect(201);
  await ben.post('/api/register').send({ name: 'ben', password }).expect(201);
  await User.updateOne({ name: 'ben' }, { role: 'referee' });
  await ben.post('/api/login').send({ name: 'ben', password }).expect(200);
});

test('the referee writes points', async () => {
  const res = await ben.post(\`/api/games/\${game.id}/points\`)
    .send({ team: 'home', n: 3 }).expect(200);
  assert.deepEqual(res.body.points, { home: 3, away: 0 });
});

test('a fan does not', async () => {
  await joy.post(\`/api/games/\${game.id}/points\`)
    .send({ team: 'home', n: 3 }).expect(403);
});

test('nobody writes 100 points at once', async () => {
  await ben.post(\`/api/games/\${game.id}/points\`)
    .send({ team: 'home', n: 100 }).expect(400);
});

test('nobody becomes a referee by himself', async () => {
  const res = await request(app).post('/api/register')
    .send({ name: 'dino', password, role: 'referee' }).expect(201);
  assert.equal(res.body.role, 'fan');
});

test('the hash of the password stays inside', async () => {
  const res = await joy.get('/api/me').expect(200);
  assert.deepEqual(res.body, { name: 'joy', role: 'fan' });
});

test('there is no game 99', async () => {
  await request(app).get('/api/games/99').expect(404);
});`;
const ASK = `/** One place for all requests. Whatever goes wrong becomes an error with a text. */
export async function ask(method, path, body) {
  const res = await fetch(\`/api\${path}\`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}`;
const HOOK = `import { useEffect, useState } from 'react';
import { ask } from './ask.js';

export function useGame() {
  const [game, setGame] = useState(null);
  const [chat, setChat] = useState([]);

  useEffect(() => {
    let line;
    let gone = false;
    (async () => {
      const [first] = await ask('GET', '/games');
      const old = await ask('GET', \`/games/\${first._id}/messages\`);
      if (gone) return;
      setGame(first);
      setChat(old);
      line = new EventSource(\`/api/games/\${first._id}/live\`);
      line.addEventListener('points', (e) => {
        const points = JSON.parse(e.data);
        setGame((g) => ({ ...g, points }));
      });
      line.addEventListener('chat', (e) => {
        const message = JSON.parse(e.data);
        setChat((all) => [...all, message]);
      });
    })();
    return () => {
      gone = true;
      line?.close();
    };
  }, []);

  return { game, chat };
}`;
const PAGE = `import { useEffect, useState } from 'react';
import { ask } from './ask.js';
import { useGame } from './useGame.js';

export default function App() {
  const [me, setMe] = useState(undefined);
  useEffect(() => {
    ask('GET', '/me').then(setMe, () => setMe(null));
  }, []);

  if (me === undefined) return <p>One moment …</p>;
  return me ? <Court me={me} /> : <Login onIn={setMe} />;
}

function Login({ onIn }) {
  const [error, setError] = useState('');
  async function send(e) {
    e.preventDefault();
    try {
      const form = Object.fromEntries(new FormData(e.target));
      onIn(await ask('POST', '/login', form));
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <form onSubmit={send}>
      <h1>Paliga</h1>
      <input name="name" aria-label="Name" placeholder="Name" />
      <input name="password" type="password" aria-label="Password"
        placeholder="Password" />
      <button>Sign in</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Court({ me }) {
  const { game, chat } = useGame();
  if (!game) return <p>One moment …</p>;

  const points = (team) =>
    ask('POST', \`/games/\${game._id}/points\`, { team, n: 2 });
  async function say(e) {
    e.preventDefault();
    const { text } = e.target.elements;
    await ask('POST', \`/games/\${game._id}/messages\`, { text: text.value });
    text.value = '';
  }

  return (
    <>
      <h1>{game.home} {game.points.home} : {game.points.away} {game.away}</h1>
      {me.role === 'referee' && (
        <p>
          <button onClick={() => points('home')}>+2 {game.home}</button>
          <button onClick={() => points('away')}>+2 {game.away}</button>
        </p>
      )}
      <ul>
        {chat.map((m) => <li key={m._id}><b>{m.by}:</b> {m.text}</li>)}
      </ul>
      <form onSubmit={say}>
        <input name="text" aria-label="Message" maxLength="200" required />
        <button>Send</button>
      </form>
    </>
  );
}`;

const BACK = { 'env.js': ENV, 'models.js': MODELS, 'who.js': WHO, 'people.js': PEOPLE, 'live.js': LIVE, 'chat.js': CHAT, 'games.js': GAMES, 'app.js': APP };
const env = { MONGO_URL: 'mongodb://localhost/paliga', SECRET: 'a-very-long-secret-that-nobody-knows', NODE_ENV: 'production' };
/** The whole back end, with two people and two games in it. */
const WHOLE: Served & { code: string } = { name: 'start.js', code: "import './seed.js';\nimport './server.js';", files: { ...BACK, 'seed.js': SEED, 'server.js': SERVER }, env };
const FRONT = { 'ask.js': ASK, 'useGame.js': HOOK };
const G7 = '66f0c0de0000000000000007';
/** Only one part of it, and a small server around it. With `/in/ben` one is somebody else quickly. */
const part = (file: string, name: string, at: string): Served => ({
  file,
  env,
  docs: { games: [{ _id: G7, home: 'Kapre', away: 'Duwende', points: { home: 20, away: 18 }, __v: 0 }] },
  files: {
    'env.js': ENV, 'models.js': MODELS, 'who.js': WHO, 'live.js': LIVE, 'chat.js': CHAT,
    'server.js': `import argon2 from 'argon2';
import cookies from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from './env.js';
import { ${name} } from './${file}';
import { Game, User } from './models.js';
import { whoIs } from './who.js';

await mongoose.connect(env.MONGO_URL);
await User.create({ name: 'ben', role: 'referee', hash: await argon2.hash('manggang-hilaw') });

const app = express();
app.use(express.json(), cookies(), whoIs);
app.post('/in/:name', (req, res) => {
  const { name } = req.params;
  res.cookie('token', jwt.sign({ name, role: name === 'ben' ? 'referee' : 'fan' }, env.SECRET)).sendStatus(204);
});
app.param('id', async (req, res, next, id) => {
  req.game = await Game.findById(id);
  next();
});
app.use('${at}', ${name});
app.use((err, req, res, next) => {
  if (err.name === 'ZodError') return res.status(400).json({ error: err.issues[0].message });
  if (err.code === 11000) return res.status(409).json({ error: 'This name is taken' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});
app.listen(3000);`,
  },
} as Served);
const LOGIN = (name: string) => `POST /api/login {"name":"${name}","password":"manggang-hilaw"}`;
const ACT = ['type Name=ben', 'type Password=manggang-hilaw', 'click Sign in', '2: type Name=joy', '2: type Password=manggang-hilaw', '2: click Sign in', 'click +2 Kapre', '2: type Message=Go Kapre!', '2: click Send'];

export const WE2P = [
  project(
    'Paliga live',
    'Three hundred people at the court, six hundred at home, and all of them see the same score. The whole back end, seven files and a page.',
    note(
      'Saturday, 4 p.m.',
      'The final. Three hundred people stand around the court at the plaza, and six hundred sit at home and ask in the group chat every minute: “What is the score?” This project answers them.',
      'Try the finished thing first. Phone 1 belongs to `ben`, the referee, and phone 2 to `joy`. The password of both is `manggang-hilaw`:',
      app(PAGE, { phones: 2, files: FRONT, server: WHOLE, act: ACT }),
      'No trick: below runs the whole server that you are going to write now, with a database, passwords and an open line. Everything comes from the sixteen classes. New is only that it all comes together.',
    ),
    note(
      'The plan',
      'First the list of what the server can do. It fits on one page, and everybody in the team can read it, also those who do not write code:',
      table(['Route', 'Who'], ['POST `/api/register`', 'everybody'], ['POST `/api/login`', 'everybody, ten times'], ['GET `/api/me`', 'signed in'], ['GET `/api/games`', 'everybody'], ['GET `/api/games/:id/live`', 'everybody'], ['POST `/api/games/:id/points`', 'the referee'], ['GET `/api/games/:id/messages`', 'everybody'], ['POST `/api/games/:id/messages`', 'signed in']),
      'And the files. Each one has one job, and nobody needs to know what the others look like inside:',
      table(['File', 'Job'], ['`env.js`', 'what we need from outside'], ['`models.js`', 'what our data looks like'], ['`who.js`', 'who is there, and may he do that?'], ['`people.js`', 'signing up, in and out'], ['`live.js`', 'the open lines'], ['`games.js`, `chat.js`', 'the routes'], ['`app.js`, `server.js`', 'putting it together, switching it on']),
    ),
    pick('A new wish: everybody should also see the list of all players. In which order do you work?', ['Write the route into the plan, then the test, then the code', 'Write the code, and look tomorrow whether it fits', 'Start with the color of the list', 'Give everybody access to the database'], 'A line in the plan costs one minute. And while you write it, you notice the questions: everybody? Also the phone numbers?'),
    note(
      'What we need, and what it looks like',
      raw('js', ENV, { file: 'env.js' }),
      'If something is missing, the program does not start. That is class 16. Now the data:',
      raw('js', MODELS, { file: 'models.js' }),
      list('`hash` has `select: false`. It only comes along if somebody asks for it by name', 'The points lie **inside** the game. The messages do not, because there may be thousands of them', 'The index fits to the only question that we have about messages: the newest ones of one game'),
    ),
    tells('What does this print, with these models?', `import mongoose from 'mongoose';
import { User } from './models.js';

await mongoose.connect('mongodb://localhost/test');
await User.create({ name: 'joy', hash: '$argon2id$…' });

const found = await User.findOne({ name: 'joy' });
console.log(found.name, found.role, found.hash);`, 'joy fan undefined', ['joy fan $argon2id$…', 'joy undefined undefined', 'joy referee undefined'], 'The role comes from the `default`, and the hash stays hidden. So it cannot slip into an answer by accident, not even if somebody writes `res.json(user)` in a hurry.', { files: { 'models.js': MODELS } }),
    mend('`who.js`. `whoIs` reads the cookie and fills `req.user`. Now write `only`: nobody is there → 401, the wrong role → 403, otherwise go on. `only()` without a role means: signed in is enough.', WHO.replace(/export function only[\s\S]*$/, `export function only(...roles) {
  return (req, res, next) => {
    next();
  };
}`), [
      ['GET /me', '401 {"error":"Please sign in"}'],
      ['POST /in/joy', '204'],
      ['GET /me', '200 {"name":"joy"}'],
      ['GET /whistle', '403 …'],
      ['POST /in/ben', '204'],
      ['GET /whistle', '200 {"sound":"Prrt!"}'],
    ], WHO, ['`if (!req.user) return res.status(401).json({ error: \'Please sign in\' });` stands first.', '`roles` is a list. If it is empty, everybody who is signed in may pass: `roles.length && …`', '`if (roles.length && !roles.includes(req.user.role))`: then 403. And do not forget the `return`.'], 'A function that gives back a middleware. With it, you can read in one word at every route who may use it.', {
      file: 'who.js',
      files: {
        'env.js': ENV,
        'server.js': `import cookies from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import { env } from './env.js';
import { only, whoIs } from './who.js';

const app = express();
app.use(cookies(), whoIs);
app.post('/in/:name', (req, res) => {
  const { name } = req.params;
  const role = name === 'ben' ? 'referee' : 'fan';
  res.cookie('token', jwt.sign({ name, role }, env.SECRET)).sendStatus(204);
});
app.get('/me', only(), (req, res) => res.json({ name: req.user?.name }));
app.get('/whistle', only('referee'), (req, res) => res.json({ sound: 'Prrt!' }));

app.listen(3000);`,
      },
      env,
    }),
    fillserve('`people.js`: signing up, in and out. Fill the gaps.', PEOPLE_GAPS, 'Look at `enter`: it only takes `id`, `name` and `role` out of the user. And `register` never reads a `role` from the body. The first referee is made by a small program of our own, `seed.js`.', { ...part('people.js', 'people', '/api'), asks: ['POST /api/register {"name":"Dino","password":"manggang-hinog","role":"referee"}', 'GET /api/me', 'POST /api/login {"name":"dino","password":"manggang-hinog"}', LOGIN('nobody'), LOGIN('ben')] }),
    note(
      'The open lines',
      'For each game a `Set` of people who are listening. You know it from class 14, only that now it is tidy:',
      raw('js', LIVE, { file: 'live.js' }),
      'Three functions, and nobody outside knows that there is a `Map`. If there is a second server one day, only this file changes: then `tell` speaks to Redis, and Redis to all of them.',
      '`: hello` is a comment. The browser ignores it, but now the line is really open. And `hangUp` is for the goodbye: a line that never ends would keep `server.close` waiting for ever.',
    ),
    fillserve('`games.js`. A fan tries to write points, and then the referee does. Fill the gaps.', GAMES_GAPS, '`games.param` runs before every route with `:id`. So “No such game” stands there only once. And `$inc` counts in the database: if two referees tap at the same time, both count.', { ...part('games.js', 'games', '/api/games'), asks: ['POST /in/joy', `POST /api/games/${G7}/points {"team":"home","n":2}`, 'POST /in/ben', `POST /api/games/${G7}/points {"team":"home","n":2}`, `POST /api/games/${G7}/points {"team":"home","n":100}`, 'GET /api/games/7'] }),
    mend('`chat.js`. Reading works. Now write the sending: only for people who are signed in, the text is checked with `Text`, the name comes from `req.user`, everybody who listens gets it with `tell(id, \'chat\', message)`, and the answer is 201.', CHAT.replace(/\n\nchat\.post[\s\S]*$/, '\n\n// chat.post(…)'), [
      ['POST /in/joy', '204'],
      [`POST /games/${G7}/messages {"text":"  Go Kapre!  ","by":"ben"}`, `201 {"game":"${G7}","by":"joy","text":"Go Kapre!","_id":"…","createdAt":"…","updatedAt":"…","__v":0}`],
      [`POST /games/${G7}/messages {"text":"   "}`, '400 …'],
      [`GET /games/${G7}/messages`, `200 [{"game":"${G7}","by":"joy","text":"Go Kapre!","_id":"…","createdAt":"…","updatedAt":"…","__v":0}]`],
    ], CHAT, ['The first line: `chat.post(\'/\', only(), async (req, res) => {`.', '`const { text } = Text.parse(req.body);` If it does not fit, Zod throws, and the boss makes a 400 out of it.', '`await Message.create({ game: req.game.id, by: req.user.name, text })`, then `tell`, then `res.status(201).json(message)`.'], 'Joy has sent `"by": "ben"` along. It did not help her: nobody has asked for it.', part('chat.js', 'chat', '/games/:id/messages')),
    note(
      'Putting it together',
      'All parts lie on the table. `app.js` screws them together, and here the **order** counts:',
      raw('js', APP, { file: 'app.js' }),
      'The boss at the end knows three kinds of mistakes that are not ours: Zod says no, a name is already taken, or the request itself was broken. Everything else is our fault: it goes into the console, and the guest only reads one sentence.',
      careful('The limit stands on `/api/login` **above** the routes. If it stood below them, it would never be reached: whoever answers first ends the matter.'),
    ),
    order('In which order do these things stand in `app.js`?', ['read the body and the cookies', '`whoIs`: who is there?', 'the limit for signing in', 'the routes', 'the answer for unknown addresses', 'the boss for all errors'], '`whoIs` needs the cookies, the routes need `whoIs`, and “There is nothing here” is only true when nobody else has answered.'),
    note(
      'Switching it on',
      raw('js', SERVER, { file: 'server.js' }),
      'First the database, then the door. If the database cannot be reached, the server does not even begin to listen, and the platform keeps the old version. Send something, and then stop it:',
      served(WHOLE.code, { ...WHOLE, asks: ['GET /api/games', LOGIN('ben'), 'GET /api/nothing', 'stop'] }),
      'The first referee does not fall from the sky. For him there is a small program that you start once by hand, `node seed.js`:',
      raw('js', SEED, { file: 'seed.js' }),
      careful('This password stands in a lesson that thousands of people read. In your version it comes from the environment, and Ben changes it at the first login.'),
    ),
    note(
      'Six sentences',
      'Before the page, the tests. They are written like the rules of the league: six sentences that always have to be true, also in a year, also when somebody else rebuilds it.',
      serve(TESTS, { name: 'app.test.js', files: BACK, env }),
      '`request.agent` is a guest who keeps his cookies. So Joy and Ben can be there at the same time. And look at the fourth test: he sends `role: \'referee\'` along, and it does not help him.',
    ),
    match('Which mistake would each test notice?', { 'a fan does not': '`only()` without a role', 'nobody writes 100 points': 'the check with Zod is gone', 'nobody becomes a referee': '`User.create(req.body)`', 'there is no game 99': 'a wrong id makes a 500' }, 'Go through your own project like that: for every test one mistake, and for every mistake that hurts one test.'),
    note(
      'The page in front',
      'The page has three files. The first one is the only one that knows `fetch`:',
      raw('js', ASK, { file: 'src/ask.js' }),
      'The second one is a hook. It loads once, and then it listens. Whoever uses it does not know that there is an open line:',
      raw('js', HOOK, { file: 'src/useGame.js' }),
      '`gone` is for impatient people: if somebody leaves before everything has been loaded, nothing may be opened any more. In development, React does exactly that on purpose.',
    ),
    pick('Joy sends a message. In `App.jsx`, nobody puts it into the list after sending. Why does she see it nevertheless?', ['It comes back over the open line, like for everybody else', 'React notices that something has been sent', 'The page loads itself again', 'The input field shows it'], 'There is only **one** way into the list. If you also put it in by hand, she would see it twice. It is slower by a blink, and it is never wrong.'),
    note(
      'Everything',
      'And now `App.jsx`, with everything behind it. Sign in as `ben` and as `joy`, with `manggang-hilaw`. Then type a wrong password on purpose, because that is also part of it:',
      react(PAGE, { phones: 2, files: FRONT, server: WHOLE, act: [...ACT, 'click +2 Duwende'] }),
      'On your computer, the page and the server run on two ports. One entry in `vite.config.js` makes one address out of it, and then the cookies also work:',
      raw('js', `export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: { outDir: '../public' },
});`, { file: 'vite.config.js' }),
      'With `npm run build`, the finished page lies in `public/`, and Express hands it out. One server, one address, no CORS.',
    ),
    note(
      'Now it is yours',
      'Take it with you: every file has a button for copying. Then make something of your own out of it. A few ideas, from easy to hard:',
      steps('A page with **all** games, and each one has an address', 'The status of a game: planned, live, over. And after the end, nobody may write points any more', 'The table of the league, computed from the games', 'A picture of each team, with everything from class 13', 'The points also as a list with the time, so that a mistake can be taken back', 'A second server, with Redis in between'),
      'And then bring it online, really: Atlas for the data, Render or Railway for the server, both in Singapore. Send the address to three people, and look at what they do. You will learn more in this evening than in the whole semester.',
      careful('As soon as real people sign up, real rules are true: say what you store and why, delete it if somebody asks for it, and never collect what you do not need. This project knows no phone number, no birthday and no e-mail address. That was on purpose.'),
    ),
  ),
];
