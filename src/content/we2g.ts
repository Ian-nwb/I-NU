/** Advanced Web Programming, seventh part: tests, and the way out into the world. */
import { answers, careful, fillserve, hunt, lesson, list, match, mend, note, one, order, pick, raw, serve, served, sort, steps, table, tells, trap, value, type Maker } from './types.ts';

/* ------------------------------------------------------------------ tests */

const borders: Maker = (r) => {
  const [what, a, b] = one(r, [['A nickname needs 3 to 12 letters', 3, 12], ['A password needs 8 to 64 characters', 8, 64], ['A team has 5 to 15 players', 5, 15], ['You may buy 1 to 6 tickets', 1, 6]] as const);
  return pick(`${what}. Which numbers do you test?`, [`${a - 1}, ${a}, ${b} and ${b + 1}`, `${a}, ${Math.round((a + b) / 2)} and ${b}`, `Only ${Math.round((a + b) / 2)}, because the rest behaves the same`, `All numbers from ${a} to ${b}`], 'Mistakes live at the borders: `<` instead of `<=`. So test the last one that works, and the first one that does not, on both sides.');
};
const answer: Maker = (r) => {
  const all = [
    ['Nobody is signed in, and asks for the orders', '401', 'Who are you?'],
    ['Ben asks for the order of Joy', '404', 'Then he does not even learn that it exists. Some people answer 403, that is also possible.'],
    ['Joy orders a jersey in size XXXXL, which does not exist', '400', 'The question itself makes no sense.'],
    ['Joy orders a jersey, and everything is right', '201', 'Something new has come into being.'],
    ['Two people want to sign up with the same address', '409', 'It does not fit together with what is already there.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. Which status does your test expect?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).slice(0, 3)], why);
};

const WINNER = `export function winner({ home, away }) {
  return home > away ? 'home' : 'away';
}`;
const FIRST = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { winner } from './winner.js';

test('the team with more points wins', () => {
  assert.equal(winner({ home: 48, away: 41 }), 'home');
  assert.equal(winner({ home: 30, away: 52 }), 'away');
});

test('a draw has no winner', () => {
  assert.equal(winner({ home: 40, away: 40 }), null);
});`;
const APP = `import express from 'express';

export const app = express();
app.use(express.json());

const games = [
  { id: 1, home: 'Kapre', away: 'Duwende' },
  { id: 2, home: 'Tikbalang', away: 'Kapre' },
];

app.get('/games', (req, res) => res.json(games));

app.get('/games/:id', (req, res) => {
  const game = games.find((g) => g.id === Number(req.params.id));
  if (!game) return res.status(404).json({ error: 'No such game' });
  res.json(game);
});`;
const ASKS = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('gives all games', async () => {
  const res = await request(app).get('/games');
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 2);
});

test('gives one game', async () => {
  await request(app)
    .get('/games/2')
    .expect(200, { id: 2, home: 'Tikbalang', away: 'Kapre' });
});`;
const SHOP = `import express from 'express';

export const app = express();
app.use(express.json());

// In this lesson, a name in a header is enough to be somebody.
app.use((req, res, next) => {
  req.user = req.get('X-User');
  if (!req.user) return res.sendStatus(401);
  next();
});

const orders = [{ id: 1, by: 'joy', item: 'Jersey', size: 'M' }];

app.get('/orders/:id', (req, res) => {
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order || order.by !== req.user) return res.sendStatus(404);
  res.json(order);
});

app.post('/orders', (req, res) => {
  const { item, size } = req.body;
  if (!['S', 'M', 'L'].includes(size)) return res.sendStatus(400);
  const order = { id: orders.length + 1, by: req.user, item, size };
  orders.push(order);
  res.status(201).json(order);
});`;
const NO = `import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

const cases = [
  ['Joy sees her order', 'joy', '/orders/1', 200],
  ['Ben does not', 'ben', '/orders/1', 404],
  ['nobody has to sign in', '', '/orders/1', 401],
  ['there is no order 99', 'joy', '/orders/99', 404],
  ['abc is no number', 'joy', '/orders/abc', 404],
];

for (const [name, user, path, status] of cases) {
  test(name, async () => {
    await request(app).get(path).set('X-User', user).expect(status);
  });
}`;
const LIST = `import express from 'express';

export function makeApp() {
  const app = express();
  app.use(express.json());
  const games = [{ id: 1, home: 'Kapre' }];
  app.get('/games', (req, res) => res.json(games));
  app.post('/games', (req, res) => {
    games.push({ id: games.length + 1, ...req.body });
    res.sendStatus(201);
  });
  return app;
}`;
const TOGETHER = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { makeApp } from './app.js';

const app = makeApp();

test('a new game can be added', async () => {
  await request(app).post('/games').send({ home: 'Duwende' }).expect(201);
});

test('at the beginning there is one game', async () => {
  const res = await request(app).get('/games');
  assert.equal(res.body.length, 1);
});`;
const FORGOT = `import { randomInt } from 'node:crypto';
import express from 'express';

export function makeApp({ mailer, now = Date.now }) {
  const app = express();
  app.use(express.json());
  const codes = new Map();

  app.post('/forgot', async (req, res) => {
    const { email } = req.body;
    const code = String(randomInt(100_000, 1_000_000));
    codes.set(email, { code, until: now() + 10 * 60_000 });
    await mailer.send(email, \`Your code is \${code}\`);
    res.sendStatus(204);
  });

  app.post('/reset', (req, res) => {
    const c = codes.get(req.body.email);
    const good = c?.code === req.body.code && now() < c.until;
    res.sendStatus(good ? 204 : 400);
  });
  return app;
}`;
const LATE = `import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import request from 'supertest';
import { makeApp } from './app.js';

test('the code is only good for ten minutes', async () => {
  const mailer = { send: mock.fn() };
  let time = 0;
  const app = makeApp({ mailer, now: () => time });

  await request(app).post('/forgot').send({ email: 'joy@paliga.example' });
  assert.equal(mailer.send.mock.callCount(), 1);
  const [email, text] = mailer.send.mock.calls[0].arguments;
  const code = text.slice(-6);

  time = 9 * 60_000;
  await request(app).post('/reset').send({ email, code }).expect(204);
  time = 11 * 60_000;
  await request(app).post('/reset').send({ email, code }).expect(400);
});`;

/* ---------------------------------------------------------------- outside */

const trips: Maker = (r) => {
  const ms = one(r, [40, 180, 220]);
  const n = one(r, [4, 5, 6]);
  const where = ms === 40 ? 'in the neighbouring country' : 'on the other side of the world';
  return value(`Your database is ${where}: ${ms} milliseconds for one question and its answer. A route asks it ${n} times, **one after the other**. How many milliseconds are lost only on the way?`, ms * n, `${n} × ${ms} = ${ms * n} ms. Put the server and the database into the same region, and ask at the same time what does not depend on each other.`);
};
const lasts: Maker = (r) => {
  const all = [
    ['A `Set` with all open lines', 'It is empty', 'It was in the memory of the program, and the program is a new one.'],
    ['An uploaded picture in `uploads/`', 'It is gone', 'Most platforms give a fresh disk to every version.'],
    ['A game in MongoDB', 'It is still there', 'The database is another program, on another computer.'],
    ['The counter of a rate limiter without Redis', 'It begins at 0 again', 'It was only counted in the memory.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}. What happens to it when a new version goes online?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).slice(0, 3)], why);
};

const FALLS = `import express from 'express';

const app = express();
app.get('/games', () => {
  throw new Error('No connection to db.paliga.example:27017');
});
app.listen(process.env.PORT ?? 3000);`;
const ENV = `import { z } from 'zod';

const Env = z.object({
  PORT: z.coerce.number().default(3000),
  MONGO_URL: z.url(),
  SECRET: z.string().min(32),
});

const seen = Env.safeParse(process.env);
if (!seen.success) {
  console.error('This does not work like that:');
  console.error(z.prettifyError(seen.error));
  process.exit(1);
}
export const env = seen.data;`;
const STARTS = `import express from 'express';
import { env } from './env.js';

const app = express();
app.get('/', (req, res) => res.send('Hello!'));
app.listen(env.PORT, () => console.log(\`Listening on \${env.PORT}\`));`;
const LOGS = `import { randomUUID } from 'node:crypto';
import express from 'express';
import pino from 'pino';

const log = pino({ redact: ['body.password'] });
const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const start = Date.now();
  req.log = log.child({ id: randomUUID().slice(0, 8) });
  res.on('finish', () => req.log.info({
    method: req.method, path: req.path,
    status: res.statusCode, ms: Date.now() - start,
  }));
  next();
});

app.post('/login', (req, res) => {
  req.log.warn({ body: req.body }, 'wrong password');
  res.sendStatus(401);
});

app.listen(3000);`;
const HEALTH = `import express from 'express';
import { db } from './db.js';

const app = express();

app.get('/health', (req, res) => res.send('ok'));

app.get('/ready', async (req, res) => {
  try {
    await db.ping();
    res.send('ready');
  } catch {
    res.status(503).send('The database does not answer');
  }
});

app.listen(3000);`;
const HEALTHDB = `let n = 0;
// This database falls asleep after the first question.
export const db = {
  async ping() {
    n += 1;
    if (n > 1) throw new Error('timeout');
  },
};`;
const BYE = `import express from 'express';
import { setTimeout as sleep } from 'node:timers/promises';

const app = express();
app.get('/', async (req, res) => {
  await sleep(300);
  res.send('Hello!');
});
const server = app.listen(3000);

process.on('SIGTERM', () => {
  console.log('No new guests, please');
  server.close(async () => {
    console.log('Everybody has been served');
    // await mongoose.disconnect();
    process.exit(0);
  });
});`;
const PROXY = `import express from 'express';

const app = express();
app.set('trust proxy', 1);

app.get('/me', (req, res) => {
  res.json({ ip: req.ip, protocol: req.protocol, secure: req.secure });
});

app.listen(3000);`;

export const WE2G = [
  /* ------------------------------------------------------------ 15 */
  lesson(
    'A machine that clicks for you',
    'write tests that find a mistake before somebody else finds it',
    [
      note(
        'On Friday evening',
        'On Thursday you repair the points table. On Friday evening nobody can sign in any more. You had not tried it, because “I have only touched the points”. Nobody clicks through everything after every change. A machine does it, in two seconds, and it does not get bored.',
        'Node brings everything along. A test is a name and a function. If the function throws an error, the test has failed:',
        serve(FIRST, { name: 'winner.test.js', files: { 'winner.js': WINNER }, oops: true }),
        'With `node --test`, Node runs all files that are called `….test.js`. Read the message slowly. On the left stands what **really** came, `\'away\'`, and on the right what you wanted, `null`. Somebody has forgotten the draw. With bigger things, you see a `+` for what came and a `-` for what was missing.',
      ),
      fillserve('Repair the function, so that both tests pass.', `export function winner({ home, away }) {
  if (home [[===|>|<]] away) return [[null|'home'|undefined]];
  return home > away ? 'home' : 'away';
}`, '`undefined` is not `null`. `assert.equal` from `node:assert/strict` is as strict as `===`.', { name: 'winner.test.js', file: 'winner.js', files: { 'winner.test.js': FIRST } }),
      note(
        'A server without a door',
        'And how do you test an API? You could start the server, and then send requests. But then the port is taken, and somebody forgets to stop it. It is easier: cut your server into two files. The first one builds the app, and the second one opens the door:',
        raw('js', "import { app } from './app.js';\n\napp.listen(process.env.PORT ?? 3000);", { file: 'server.js' }),
        'The tests only take the first one. The package **supertest** knocks at it directly, without any port:',
        serve(ASKS, { name: 'app.test.js', files: { 'app.js': APP } }),
        'You can look at `res.status`, `res.body` and `res.headers`, or write what you expect right behind it: `.expect(404)`.',
      ),
      fillserve('Complete the test.', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('an unknown game gives 404', async () => {
  const res = await request(app).[[get|post]]('/games/99');
  assert.equal(res.[[status|code]], [[404|200]]);
  assert.[[deepEqual|equal]](res.body, { error: 'No such game' });
});`, '`equal` asks whether it is **the same** object. `deepEqual` compares what is in it.', { name: 'app.test.js', files: { 'app.js': APP } }),
      note(
        'Three steps and a sentence',
        'A good test has three parts. In English they are called **arrange, act, assert**:',
        steps('Prepare: Joy has an order', 'Do one thing: Ben asks for it', 'Look: he gets a 404'),
        'And its name is a sentence that can be true or false. If it turns red at night, the name is the first thing that you read:',
        table(['Bad', 'Good'], ['test 7', 'Ben does not see the order of Joy'], ['works', 'a draw has no winner'], ['login', 'a wrong password gives 401']),
      ),
      hunt('In this version, `/games/1` always gives a 404. Which test finds that?', APP.replace('Number(req.params.id)', 'req.params.id'), [['g.id === req.params.id', 'g.id === Number(req.params.id)']], "await request(app).get('/games/1').expect(200);", ["await request(app).get('/games').expect(200);", "await request(app).get('/games/99').expect(404);", "await request(app).get('/games/x').expect(404);"], 'What comes in the address is a text, and `1 === "1"` is false. The two tests with 404 are happy: this server says 404 to everybody. So you always need both, the yes and the no.'),
      note(
        'Test the no',
        'Everybody tests that it works. But the expensive mistakes are the other ones: somebody gets something that he should **not** get. Nobody complains about that. For each route, ask:',
        list('Nobody is signed in: 401', 'Somebody else is signed in: 403 or 404', 'Nonsense: 400', 'It does not exist: 404', 'The same thing twice: 409'),
        'That would be a lot of typing. But a test is only a function, so take a loop:',
        serve(NO, { name: 'orders.test.js', files: { 'app.js': SHOP } }),
        'Five tests in one table. A sixth one is one more line.',
      ),
      trap('Your turn. A small shop has `GET /orders/:id` and `POST /orders`, and the sizes S, M and L. The first test is there. Now three broken servers are waiting: one shows every order to everybody, one accepts every size, and one believes a `by` in the body. Write one test for each.', `import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('Joy sees her order', async () => {
  const res = await request(app)
    .get('/orders/1').set('X-User', 'joy');
  assert.equal(res.status, 200);
  assert.equal(res.body.item, 'Jersey');
});

`, `import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('Joy sees her order', async () => {
  const res = await request(app)
    .get('/orders/1').set('X-User', 'joy');
  assert.equal(res.status, 200);
  assert.equal(res.body.item, 'Jersey');
});

test('Ben does not see it', async () => {
  await request(app)
    .get('/orders/1').set('X-User', 'ben')
    .expect(404);
});

test('there is no size XXXL', async () => {
  await request(app)
    .post('/orders').set('X-User', 'ben')
    .send({ item: 'Jersey', size: 'XXXL' })
    .expect(400);
});

test('Ben cannot order as Joy', async () => {
  const res = await request(app)
    .post('/orders').set('X-User', 'ben')
    .send({ item: 'Cap', size: 'M', by: 'joy' });
  assert.equal(res.body.by, 'ben');
});
`, SHOP, {
        'Everybody may read every order': [['if (!order || order.by !== req.user)', 'if (!order)']],
        'It accepts every size': [["  if (!['S', 'M', 'L'].includes(size)) return res.sendStatus(400);\n", '']],
        'It believes the body': [['by: req.user, item', 'by: req.body.by ?? req.user, item']],
      }, ['Copy the first test and change it: `.set(\'X-User\', \'ben\')` and `.expect(404)`.', 'For a POST: `.post(\'/orders\').set(\'X-User\', \'ben\').send({ item: \'Cap\', size: \'XXXL\' }).expect(400)`.', 'For the third one, Ben sends `by: \'joy\'` along. Then look at `res.body.by`.'], 'You have just tested your tests. That is an idea with a name, **mutation testing**: break something on purpose, and see whether anybody notices.'),
      note(
        'Everybody gets a fresh table',
        'Here somebody has written two harmless tests. The second one is red, although nothing is wrong with the server:',
        serve(TOGETHER, { name: 'list.test.js', files: { 'app.js': LIST }, oops: true }),
        'The first test has left something behind. If you turn them round, both are green. If you delete the first one as well. Such tests make you crazy. So: **every test begins from zero**. That is what `beforeEach` is for. It runs before each one.',
        'With a database, the same is true, and one thing more: tests get a **database of their own**. Never the real one. Somebody always writes `deleteMany({})` into the preparation. For MongoDB, there is the package `mongodb-memory-server`, which only lives as long as the tests.',
      ),
      fillserve('Give every test an app of its own.', `import assert from 'node:assert/strict';
import { [[beforeEach|before]], test } from 'node:test';
import request from 'supertest';
import { makeApp } from './app.js';

let app;
[[beforeEach|before]](() => { app = makeApp(); });

test('a new game can be added', async () => {
  await request(app).post('/games').send({ home: 'Duwende' }).expect(201);
});

test('at the beginning there is one game', async () => {
  const res = await request(app).get('/games');
  assert.equal(res.body.length, 1);
});`, '`before` runs once, for all of them. `beforeEach` runs again and again.', { name: 'list.test.js', files: { 'app.js': LIST } }),
      note(
        'No mail to real people',
        'Your server sends a mail with a code. Should every test send one? Or wait for eleven minutes, to see that the code has run out? No. Things that come **from outside** are handed in from outside: the mail, the payment, the clock. In the test, you hand in something else:',
        serve(LATE, { name: 'forgot.test.js', files: { 'app.js': FORGOT } }),
        '`mock.fn()` is a function that does nothing, but remembers how it was called. And the clock is a variable. The trick is not in the test, but in the first line of the server:',
        raw('js', 'export function makeApp({ mailer, now = Date.now }) {'),
        careful('Do not replace everything. If the database, the check and the router are all fake, you only test whether your fakes are friendly to each other.'),
      ),
      hunt('A nickname needs **at least** three letters. Somebody has made a mistake. Which test finds it?', `import express from 'express';

export const app = express();
app.use(express.json());

app.post('/players', (req, res) => {
  const name = String(req.body.name ?? '').trim();
  if (name.length <= 3) return res.sendStatus(400);
  res.status(201).json({ name });
});`, [['name.length <= 3', 'name.length < 3']], "await request(app).post('/players').send({ name: 'Joy' }).expect(201);", ["await request(app).post('/players').send({ name: 'Jo' }).expect(400);", "await request(app).post('/players').send({ name: 'Benjamin' }).expect(201);", "await request(app).post('/players').send({}).expect(400);"], 'Mistakes live at the **borders**. Test the shortest name that is allowed, and the longest one that is not.'),
      note(
        'How much is enough?',
        'Not every test costs the same:',
        table(['Kind', 'Good for'], ['Small: one function', 'computing, rules, borders. Hundreds of them, in one second'], ['Middle: a request with a database', 'the routes of your API. This is where most of the mistakes are'], ['Big: a real browser, with Playwright', 'signing in, buying, paying. Three or four, because they are slow']),
        'Node also counts which lines have been visited by a test: `node --test --experimental-test-coverage`. If a file has 0 %, you have learned something. If everything has 100 %, you have learned nothing: a line that ran is not a line that was **checked**.',
        'If you find a mistake, first write a test that shows it. Then repair it. It will never come back without a sound.',
      ),
      pick('A project has 100 % coverage, and still an order got the price 0. How is that possible?', ['The line ran in a test, but nobody looked at the result', 'Coverage only counts files that end with .test.js', '100 % is only possible without a database', 'The tests ran in the wrong order'], 'A test without `assert` or `expect` is a walk through the code. It says that nothing has exploded, nothing more.'),
      note(
        'Before anybody sees it',
        'A test that nobody runs is a poem. So let GitHub run it, with every push. You know Actions from the subject about Git:',
        raw('yaml', `name: test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test`, { file: '.github/workflows/test.yml' }),
        'In `package.json` stands `"test": "node --test"`. From now on, there is a red cross or a green check next to every change.',
        careful('Some tests are green in the morning and red in the evening. They are called **flaky**, and mostly the reason is the clock or the order. Repair them or delete them at once. After two weeks with a red cross that means nothing, nobody looks at it any more.'),
      ),
      sort('Which kind of test?', { 'One function': ['the winner of a draw', 'how a price is rounded'], 'A request': ['Ben cannot see the order of Joy', 'a wrong size gives 400'], 'A real browser': ['somebody signs in and buys a ticket'] }, 'Take the smallest one that can find the mistake.'),
    ],
    [
      '`node --test` runs all `….test.js`. A test is a name and a function, and an error means red.',
      'Cut the server into `app.js` and `server.js`. Then **supertest** can ask it without a port.',
      'For every route, test the yes **and the no**: 401, 403, 404, 400, 409.',
      'Every test begins from zero, with `beforeEach` and a database of its own.',
      'What comes from outside is handed in: mail, clock, payment. In the test it is a `mock.fn()`.',
      'Mistakes live at the borders. And a line that ran is not a line that was checked.',
      'The tests run with every push, before anybody sees the new version.',
    ],
    [
      borders,
      answer,
      tells('What does Node say?', `import assert from 'node:assert/strict';

try {
  assert.deepEqual({ home: 48, away: 41 }, { home: 48, away: 42 });
} catch (e) {
  for (const line of e.message.split('\\n')) {
    if (/^[+-] {3}/.test(line)) console.log(line);
  }
}`, '+   away: 41,\n-   away: 42,', ['+   away: 42,\n-   away: 41,', '+   home: 48,\n-   home: 48,', '-   away: 41,\n+   away: 42,'], 'Plus is what really came, minus is what was expected. The first thing in the brackets is what came.'),
      pick('Why does `app.listen` stand in a file of its own?', ['So that a test can import the app without opening a port', 'Because Express wants it like that', 'So that the server starts faster', 'Because a file may only have 100 lines'], 'Whoever imports a file runs it. If it listens, the port is taken.'),
      pick('A test is green when it runs alone, and red when all of them run. What do you suspect first?', ['Another test has left something behind', 'The computer is too slow', 'The test has a wrong name', 'Express has a mistake'], 'Data, a changed clock, a variable that is shared. That is why everybody starts from zero.'),
      match('What does it do?', { '`beforeEach`': 'Runs before every single test', '`mock.fn()`': 'Remembers how it was called', '`.expect(404)`': 'Fails if the status is another one', '`test.skip`': 'Leaves a test out' }, 'And whoever skips a test should write down why.'),
    ],
  ),
  /* ------------------------------------------------------------ 16 */
  lesson(
    'Out of the house',
    'bring a server online so that it says what it needs, tells how it is, and ends politely',
    [
      note(
        'It works on my computer',
        'At home, your server has one guest, and he is friendly: you. Outside there are thousands, somebody pulls the plug now and then, and you only see what the program has written down. The first difference is one word in the environment. Send the request to both:',
        serve(FALLS, { oops: true, asks: ['GET /games'] }),
        'This is what everybody sees who finds a mistake in your server: the address of your database, for example. And now the same server with `NODE_ENV=production`:',
        served(FALLS, { oops: true, env: { NODE_ENV: 'production' }, asks: ['GET /games'] }),
        'The details stay in **your** console. Many packages look at this word, and they are also faster with it. Most platforms set it by themselves, but look whether it is true.',
      ),
      note(
        'Say what you need',
        'A server needs a few things from outside: the address of the database, a secret, a port. If one is missing, it should notice it **at the start**, and not on Sunday at 3 a.m., when the first one signs in. So ask Zod:',
        serve(STARTS, { files: { 'env.js': ENV }, env: { SECRET: 'too short' }, oops: true, asks: ['GET /'] }),
        'The server does not even start, and says why. On good platforms, the **old** version simply goes on, and nobody notices anything. In all other files, you only use `env.SECRET` and never `process.env`.',
        raw('js', ENV, { file: 'env.js' }),
      ),
      mend('Complete the check. `MAIL_KEY` has to be there and begin with `mk_`. `MAX_PLAYERS` is a number, and 12 if nobody says anything. The server shows both with `GET /`.', `import express from 'express';
import { z } from 'zod';

const Env = z.object({
  PORT: z.coerce.number().default(3000),
});
const env = Env.parse(process.env);

const app = express();
app.get('/', (req, res) => {
  res.json({
    players: env.MAX_PLAYERS,
    mail: env.MAIL_KEY?.slice(0, 3),
  });
});
app.listen(env.PORT);`, [['GET /', '200 {"players":12,"mail":"mk_"}']], [['  PORT: z.coerce.number().default(3000),\n', "  PORT: z.coerce.number().default(3000),\n  MAIL_KEY: z.string().startsWith('mk_'),\n  MAX_PLAYERS: z.coerce.number().int().default(12),\n"]], ['Two more lines in the object, next to `PORT`.', 'A text that begins with something: `z.string().startsWith(\'mk_\')`.', 'In the environment, everything is text. `z.coerce.number()` makes a number out of it, and `.default(12)` helps if it is missing.'], 'In the environment there are only texts. `"12" + 1` would be `"121"`, and nobody would notice it for a long time.', { env: { MAIL_KEY: 'mk_4f7a91' } }),
      note(
        'What has happened?',
        'Outside, you cannot look over the shoulder of your server. You only have what it writes. `console.log(\'here\')` does not help anybody at three in the morning. Better is one line per request, as JSON, so that a machine can search in it. The package is called **pino**:',
        serve(LOGS, { asks: ['POST /login {"name":"joy","password":"manggang-hilaw"}'] }),
        list('The same `id` in all lines of one request. So you find what belongs together', '`level` 30 is info, 40 is a warning, 50 is an error', '`redact` crosses out what nobody should read'),
        careful('Passwords, tokens, cookies, whole request bodies: they never belong into a log. Many people can read logs, and they are kept for months. The law about data privacy also counts for them.'),
      ),
      pick('Which of these lines helps at three in the morning?', ['`{"level":50,"id":"7f3a","path":"/orders","msg":"payment timed out","ms":5003}`', '`here 2`', '`ERROR!!!`', '`{"level":30,"body":{"card":"4111 …"}}`'], 'What, where, how long, and an id for finding the rest. The last one is a present for thieves.'),
      note(
        'How are you?',
        'The platform wants to know whether your server is alive. It asks every few seconds. If nothing comes back, it starts it again, or sends the guests to another one. Give it two addresses:',
        serve(HEALTH, { files: { 'db.js': HEALTHDB }, oops: true, asks: ['GET /health', 'GET /ready', 'GET /ready'] }),
        table(['Address', 'Question', 'If not'], ['`/health`', 'Do you breathe?', 'start again'], ['`/ready`', 'Can you work?', 'send nobody for now']),
        'Do not ask the database in `/health`. If the database has a hiccup, the platform would shoot all of your servers at the same time, and starting again does not help the database at all.',
      ),
      note(
        'Please come to an end',
        'With each new version, the old server has to go. The platform says `SIGTERM`: please come to an end. Then it waits a while, mostly 10 to 30 seconds, and then it pulls the plug. If you do not listen, somebody is cut off in the middle of paying. Stop this one:',
        serve(BYE, { asks: ['GET /', 'stop'] }),
        '`server.close` lets nobody in any more, and waits until the last answer has gone out. Then come the connections to the database, and only then the light. You know that from the subject about operating systems, only that it is now your job.',
      ),
      fillserve('Complete the goodbye.', `import express from 'express';

const app = express();
app.get('/', (req, res) => res.send('Hello!'));
const server = app.listen(3000);

process.on('[[SIGTERM|SIGKILL|exit]]', () => {
  console.log('closing');
  server.[[close|stop]](() => {
    console.log('done');
    process.exit([[0|1]]);
  });
});`, '`SIGKILL` cannot be caught, that is the plug. And 0 means: everything is fine. With 1, the platform believes that something has crashed.', { asks: ['GET /', 'stop'] }),
      note(
        'Somebody stands in front',
        'Outside, nobody talks to your server directly. In front of it stands a **proxy**: the one of the platform, or nginx, or Caddy. It speaks HTTPS with the world and plain HTTP with you. So your server only sees one guest, always the same: the proxy. It tells you in a header who it really was:',
        serve(PROXY, { asks: ['GET /me\nX-Forwarded-For: 203.0.113.7\nX-Forwarded-Proto: https'] }),
        'Without `trust proxy`, `req.secure` is always false, and cookies with `secure` are not sent. And your rate limiter believes that everybody is the same person. After the hundredth guest, **all** of them are locked out.',
        careful('The number says how many proxies stand in front of you. Do not write `true`. Then you believe whatever somebody has written into this header himself.'),
      ),
      answers('The same server, but without the line with `trust proxy`. What does it answer?', PROXY.replace("app.set('trust proxy', 1);\n", ''), 'GET /me\nX-Forwarded-For: 203.0.113.7\nX-Forwarded-Proto: https', '200 {"ip":"127.0.0.1","protocol":"http","secure":false}', ['200 {"ip":"203.0.113.7","protocol":"https","secure":true}', '200 {"ip":"203.0.113.7","protocol":"http","secure":false}', '403 Forbidden'], 'It only believes what it sees with its own eyes: the proxy. That is the right thing to do, as long as nobody says that the proxy can be trusted.'),
      note(
        'Into the box',
        'Many platforms only want your repository and find out the rest. If you want to decide it yourself, take a Dockerfile. This one is short, and nothing is missing:',
        raw('docker', `FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
USER node
CMD ["node", "server.js"]`, { file: 'Dockerfile' }),
        list('`npm ci` installs exactly what is in the lock file, and `--omit=dev` leaves out what is only needed for testing', '`USER node`: not as root', '`["node", "server.js"]`, not `npm start`. Otherwise npm gets the `SIGTERM`, and your server perhaps never hears of it', 'In `.dockerignore`: `node_modules`, `.env`, `.git`'),
      ),
      order('What happens when a new version goes online without a break?', ['The platform builds the new version', 'The new version starts, next to the old one', 'The platform asks `/ready` until it says yes', 'New guests go to the new version', 'The old one gets `SIGTERM` and serves the last guests', 'The old one ends'], 'This is called a rolling deployment. For a moment, **both** versions are running, with the same database. So never rename a field and the code in one step.'),
      note(
        'Where to?',
        table(['Place', 'What it is'], ['Render, Railway, Fly.io', 'you give a repository, it runs a server. The simplest way for Express'], ['Vercel, Netlify, Cloudflare', 'functions that wake up for one request. Cheap and huge, but no open lines and no memory'], ['A server of your own (VPS)', 'you get an empty Linux. Cheap, and every update is your job'], ['The database', 'MongoDB Atlas, Neon, Supabase: let somebody else make the backups']),
        'Free plans often fall asleep when nobody comes. The first guest then waits for half a minute. That is no mistake in your code. For a presentation, open the page ten minutes before.',
        'And look at the **region**. Light needs time. From Manila to Singapore and back it takes about 40 milliseconds, to the American east coast more than 200. Take Singapore, for the server **and** for the database.',
      ),
      value('The server is in Singapore, and the database in the USA: 220 ms for one question and its answer. A page needs four questions, one after the other. How many milliseconds does it wait only for the way?', 880, '4 × 220. If the database moves to Singapore as well, it is about 4.'),
      note(
        'One is not enough',
        'If one server is too slow, you start a second one. That only works if a server **remembers nothing** itself. Go through your code and ask for each variable at the top of a file: what if there are two of it?',
        table(['In the memory', 'Belongs into'], ['sessions', 'the database, or Redis'], ['counters of the rate limiter', 'Redis'], ['uploads', 'object storage'], ['who is connected to the chat', 'the adapter of Socket.IO, with Redis'], ['a job for every night', 'a queue, or one single worker']),
        'You do not have to do this on the first day. But if it is true, then a crash is also harmless: one falls over, and the others go on.',
      ),
      sort('A new version starts. What is still there?', { 'Still there': ['the games in MongoDB', 'a session in Redis', 'a picture in the object storage'], Gone: ['a `Map` with codes', 'files in `uploads/`', 'who is connected to the chat'] }, 'Memory and disk belong to the version. Everything that should survive lives somewhere else.'),
      note(
        'When it burns',
        list('Somebody has to call you **before** your guests do: a service that opens your page every minute', 'Errors belong into a list where they are counted, like in Sentry. Not only in the log', '**Backups**: every night, on another account. And once per quarter you really restore one. A backup that nobody has ever tried is a wish', 'Write down how to go back to the version from yesterday. You will need it when you are tired'),
        'And before you send the address to anybody, go through this list:',
        steps('HTTPS, and cookies with `httpOnly`, `secure` and `sameSite`', '`helmet`, a limit for each route that costs something, CORS only for your own page', 'No secrets in Git, also not in the old commits', 'Every route asks who is there, and whether it is his', 'You can say which data you store about people, why, and how they get rid of it'),
      ),
      match('Who helps?', { 'Nobody can sign in since 2 a.m.': 'the logs', 'The page is down and you sleep': 'an alarm from outside', 'Somebody has deleted all games': 'the backup', 'The new version is broken': 'back to the old version' }, 'All four have to be there **before**. In the middle of the night, nobody sets up a backup.'),
    ],
    [
      '`NODE_ENV=production`: details stay in your console, and the guest only sees that something went wrong.',
      'Check the environment **at the start**. If something is missing, the program does not start, and says why.',
      'One line of JSON per request, with an id. Never passwords, tokens or whole bodies.',
      '`/health`: do you breathe? `/ready`: can you work? After `SIGTERM`: nobody new, serve the rest, go.',
      'In front stands a proxy. `trust proxy` tells Express how many there are.',
      'A server remembers nothing itself. Then you can start two, and lose one.',
      'Server and database into the same region. And a backup counts only when somebody has restored it.',
    ],
    [
      trips,
      lasts,
      pick('Your server crashes at the start, because `SECRET` is missing. Why is that good?', ['You notice it at once, and the old version goes on', 'It saves electricity', 'The platform then invents a secret', 'Nobody can attack a server that does not run'], 'The other way would be: it starts, looks healthy, and falls over when the first person signs in.'),
      pick('After the hundredth visitor, the rate limiter blocks everybody. What is missing?', ['`trust proxy`: it sees only the address of the proxy', 'A bigger database', '`express.json()`', 'A second server'], 'For your server, all visitors come from the same computer.'),
      pick('What does `/health` do best?', ['Answer at once, without asking anybody else', 'Ask the database, Redis and the mail service', 'Show the version of all packages', 'Restart the server'], 'It only says: I am alive. Whether the others are alive is the question of `/ready`.'),
      order('The server gets a `SIGTERM`. What is a polite end?', ['Let nobody new in', 'Finish the answers that are still running', 'Close the connection to the database', 'End with code 0'], 'If the database goes first, the last guests get an error instead of an answer.'),
    ],
  ),
];
