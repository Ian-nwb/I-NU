/** Advanced Web Programming, second lab: a back end full of holes. All of it runs only in the lessons. */
import { careful, lab, mend, note, order, pick, sort, steps, table, trap } from './types.ts';

const PEOPLE = `import argon2 from 'argon2';

const hash = await argon2.hash('manggang-hilaw');
export const users = [
  { id: 1, name: 'joy', role: 'fan', hash },
  { id: 2, name: 'ben', role: 'fan', hash },
  { id: 3, name: 'liza', role: 'admin', hash },
];`;
/** The name in a header stands for the session, so that one can be somebody else quickly. */
const WHO = `import { users } from './users.js';

export function signedIn(req, res, next) {
  req.user = users.find((u) => u.name === req.get('X-User'));
  if (!req.user) return res.status(401).json({ error: 'Please sign in' });
  next();
}`;
const BASE = { 'users.js': PEOPLE, 'who.js': WHO };

const ORDERS = `import express from 'express';
import { signedIn } from './who.js';

const orders = [
  { id: 1, userId: 1, item: 'Jersey', address: '12 Mabini St.' },
  { id: 2, userId: 2, item: 'Cap', address: '7 Rizal Ave.' },
];

const app = express();
app.use(signedIn);

app.get('/orders/:id', (req, res) => {
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'No such order' });
  res.json(order);
});

app.listen(3000);`;
const PROFILE = `import express from 'express';
import { signedIn } from './who.js';

const app = express();
app.use(express.json());
app.use(signedIn);

const show = ({ id, name, role, size }) => ({ id, name, role, size });

app.patch('/me', (req, res) => {
  Object.assign(req.user, req.body);
  res.json(show(req.user));
});

app.listen(3000);`;
const DOOR = `import express from 'express';
import mongoose from 'mongoose';

const User = mongoose.model('User', new mongoose.Schema({
  email: String,
  code: String,
  name: String,
}));
await mongoose.connect('mongodb://localhost/shop');

const app = express();
app.use(express.json());

app.post('/login', async (req, res) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email, code });
  if (!user) return res.status(401).json({ error: 'Wrong code' });
  res.json({ hello: user.name });
});

app.listen(3000);`;
const RESET = `import express from 'express';

const app = express();
app.use(express.json());
const codes = new Map([['joy', { code: '4711' }]]);

app.post('/reset', (req, res) => {
  const { name, code } = req.body;
  const entry = codes.get(name);
  if (!entry) return res.status(400).json({ error: 'Wrong code' });
  if (entry.code !== code) {
    return res.status(400).json({ error: 'Wrong code' });
  }
  codes.delete(name);
  res.json({ ok: true });
});

app.listen(3000);`;
const TOKEN = `import express from 'express';
import jwt from 'jsonwebtoken';

const SECRET = 'paliga123';
const app = express();

app.post('/login', (req, res) => {
  res.json({ token: jwt.sign({ name: 'joy' }, SECRET) });
});
app.get('/me', (req, res) => {
  const token = req.get('Authorization')?.replace('Bearer ', '');
  try {
    res.json({ name: jwt.verify(token, SECRET).name });
  } catch {
    res.status(401).json({ error: 'Please sign in' });
  }
});

app.listen(3000);`;
const OPEN = `import express from 'express';

const app = express();

app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (origin) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Access-Control-Allow-Credentials', 'true');
  }
  next();
});
app.get('/me', (req, res) => res.json({ name: 'joy', address: '12 Mabini St.' }));

app.listen(3000);`;
const LISTS = `import express from 'express';

const app = express();
const jerseys = Array.from({ length: 200 }, (_, i) => ({ id: i + 1 }));

app.get('/jerseys', (req, res) => {
  const limit = req.query.limit ?? 20;
  res.json(jerseys.slice(0, limit).map((j) => j.id));
});

app.listen(3000);`;

export const WE2H = [
  lab(
    'Somebody else’s back end',
    'The league has got a shop for jerseys as a present. Whoever wrote it now works in Dubai and does not answer. Tomorrow it goes online. Today you look for the holes.',
    note(
      'A present',
      'Kuya Dado beams. “A whole shop, for free!” You have learned by now that nothing is more expensive than free software from somebody who does not answer.',
      'So you do not begin with the design. You begin with the question that nobody else asks: **what happens if somebody does not play by the rules?** In front of you lie seven small servers, cut out of the shop. Each one works. And each one has a hole.',
      steps('Find out what should not be possible', 'Send the request that proves it', 'Close the hole', 'Send the normal request once more, because Joy still wants her jersey'),
      careful('You may do this here because it is your own server. If you try it on other people’s servers, it is a crime, even if you break nothing and only “wanted to look”. In the Philippines, the Cybercrime Prevention Act (RA 10175) calls it illegal access. If you want to practice on real ones, there are programs for it, called bug bounty, and they write down exactly what is allowed.'),
    ),
    sort('Before you start: who has done something wrong here?', { 'That is a hole': ['Ben sees the address of Joy', 'a fan makes himself an admin', 'somebody may guess a code 10,000 times'], 'That is only annoying': ['a button is on the wrong side', 'the list is sorted badly', 'the page needs three seconds'] }, 'Both have to be repaired. But only one of them ends up in the newspaper.'),
    mend('The orders. Joy types a 2 instead of a 1 and reads where Ben lives. Repair it, without telling her that order 2 exists.', ORDERS, [
      ['GET /orders/1\nX-User: joy', '200 …'],
      ['GET /orders/2\nX-User: joy', '404 {"error":"No such order"}'],
      ['GET /orders/2\nX-User: ben', '200 …'],
      ['GET /orders/3\nX-User: joy', '404 {"error":"No such order"}'],
      ['GET /orders/1', '401 …'],
    ], [["(o) => o.id === Number(req.params.id)", "(o) => o.id === Number(req.params.id)\n    && o.userId === req.user.id"]], ['Whoever is signed in stands in `req.user`, and every order has a `userId`.', 'Put the question into the search: number **and** owner. Then there is only one “not found”.'], 'The most common hole of all. It never shows up when you only test with one account. So always have **two**.', { files: BASE }),
    mend('The profile. Everybody may choose a name and a size for the jersey. And everybody can write `"role": "admin"` next to it. Only `name` and `size` may get through.', PROFILE, [
      ['PATCH /me {"size":"L"}\nX-User: joy', '200 {"id":1,"name":"joy","role":"fan","size":"L"}'],
      ['PATCH /me {"role":"admin","size":"M"}\nX-User: joy', '200 {"id":1,"name":"joy","role":"fan","size":"M"}'],
      ['PATCH /me {"id":3}\nX-User: joy', '200 {"id":1,"name":"joy","role":"fan","size":"M"}'],
      ['PATCH /me {"name":"joyful"}\nX-User: joy', '200 {"id":1,"name":"joyful","role":"fan","size":"M"}'],
    ], [['  Object.assign(req.user, req.body);\n', "  const { name = req.user.name, size = req.user.size } = req.body;\n  Object.assign(req.user, { name, size });\n"]], ['`Object.assign` takes everything that comes. So first take out by name what you want.', '`const { name, size } = req.body;`. And what if only one of them comes? Then the old value should stay.', 'A default in the brackets helps: `const { name = req.user.name, … } = req.body;`'], 'It is called **mass assignment**. With Zod it is one line: `z.object({ name, size })` throws away everything that it does not know.', { files: BASE }),
    mend('Signing in with a code from an e-mail. Look at the second request: instead of a text comes an object, and suddenly it is a question to the database: “the code is not empty”. Only texts may pass, everything else is a 400.', DOOR, [
      ['POST /login {"email":"joy@paliga.example","code":"271828"}', '200 {"hello":"Joy"}'],
      ['POST /login {"email":"joy@paliga.example","code":{"$ne":""}}', '400 …'],
      ['POST /login {"email":"joy@paliga.example","code":"111111"}', '401 {"error":"Wrong code"}'],
      ['POST /login {"email":{"$gt":""},"code":"271828"}', '400 …'],
    ], [['  const { email, code } = req.body;\n', "  const { email, code } = req.body;\n  if (typeof email !== 'string' || typeof code !== 'string') {\n    return res.status(400).json({ error: 'Two texts, please' });\n  }\n"]], ['In JSON, there can be an object where you expect a text. `{ "$ne": "" }` means “not equal to nothing”.', "`typeof code !== 'string'`: then answer with a 400 and leave.", 'Do not forget `email`. The same trick works there.'], 'You know SQL injection from the subject about databases. This is its cousin with the dollar sign. In both cases, something that should be **data** becomes a **command**.', { docs: { users: [{ _id: 1, email: 'joy@paliga.example', code: '271828', name: 'Joy' }] } }),
    mend('A new password, with a code of four digits. There are only 10,000 of them, and a program tries them all in a minute. After three wrong codes, it is over: 429, even if the right one comes.', RESET, [
      ['POST /reset {"name":"joy","code":"0000"}', '400 …'],
      ['POST /reset {"name":"joy","code":"0001"}', '400 …'],
      ['POST /reset {"name":"joy","code":"0002"}', '400 …'],
      ['POST /reset {"name":"joy","code":"0003"}', '429 …'],
      ['POST /reset {"name":"joy","code":"4711"}', '429 …'],
      ['POST /reset {"name":"nobody","code":"4711"}', '400 {"error":"Wrong code"}'],
    ], [["  if (entry.code !== code) {\n", "  if (entry.wrong >= 3) {\n    return res.status(429).json({ error: 'Too often. Ask for a new code' });\n  }\n  if (entry.code !== code) {\n    entry.wrong = (entry.wrong ?? 0) + 1;\n"]], ['Next to the code, there is room for a counter: `entry.wrong`.', 'First ask whether it was too often, and only then compare the code.', '`entry.wrong = (entry.wrong ?? 0) + 1;` stands where the code was wrong.'], 'Count per **code**, not only per address: a thief has thousands of addresses. And better take six digits, and let the code run out after ten minutes.'),
    mend('The ticket. It never runs out, and the secret stands in the code, so it is also in every copy on GitHub. Take `process.env.SECRET`, and let the ticket live for one hour.', TOKEN, [
      ['POST /login > token', '200 …'],
      ['GET /me\nAuthorization: Bearer {{token}}', '200 {"name":"joy"}'],
      ['GET /me\nAuthorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoibGl6YSJ9.DuqmfbOqvxsilkQBTQjQu-U4LMBXb3sPcFCGfH8nTro', '401 …'],
      ['wait 2h', ''],
      ['GET /me\nAuthorization: Bearer {{token}}', '401 …'],
    ], [["const SECRET = 'paliga123';\n", 'const { SECRET } = process.env;\n'], ["jwt.sign({ name: 'joy' }, SECRET)", "jwt.sign({ name: 'joy' }, SECRET, { expiresIn: '1h' })"], ['jwt.verify(token, SECRET)', "jwt.verify(token, SECRET, { algorithms: ['HS256'] })"]], ['The third thing that `jwt.sign` takes is an object with options.', "`{ expiresIn: '1h' }`. And the secret comes from outside: `const { SECRET } = process.env;`", 'The long token in the list was made by somebody who had read the old secret. With a new secret, it is worthless.'], 'A secret that was once in Git stays in Git, also after deleting it. There is only one way: **change it**. The old one is burned.', { env: { SECRET: 'nobody-has-ever-seen-this-one-before' } }),
    mend('This one says to every website in the world: “you may read the data of whoever is signed in”. Only the page of the league may do that.', OPEN, [
      ['GET /me\nOrigin: https://paliga.example', '200 …\nAccess-Control-Allow-Origin: https://paliga.example\nAccess-Control-Allow-Credentials: true'],
      ['GET /me\nOrigin: https://free-load.example', '200 …\n- Access-Control-Allow-Origin\n- Access-Control-Allow-Credentials'],
      ['GET /me', '200 …\n- Access-Control-Allow-Origin'],
    ], [['  if (origin) {', "  if (origin === 'https://paliga.example') {"]], ['At the moment it simply gives back whoever is asking.', 'Compare with exactly one address, with `===`.'], 'Somebody had an error about CORS, looked for it on the internet, and found this. It made the error go away. That is not the same as repairing it. By the way: do not check with `includes`. `https://paliga.example.free-load.example` also contains it.'),
    mend('The list. `?limit=1000000` makes the server sweat, and `?limit=-1` gives nearly everything. Between 1 and 50 is allowed, everything else is a 400. Without a number there are 20.', LISTS, [
      ['GET /jerseys?limit=3', '200 [1,2,3]'],
      ['GET /jerseys?limit=1000000', '400 …'],
      ['GET /jerseys?limit=-1', '400 …'],
      ['GET /jerseys?limit=abc', '400 …'],
      ['GET /jerseys', '200 [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]'],
    ], [['  const limit = req.query.limit ?? 20;\n', "  const limit = Number(req.query.limit ?? 20);\n  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {\n    return res.status(400).json({ error: 'limit is 1 to 50' });\n  }\n"]], ['What comes in the address is a text. First make a number out of it.', '`Number.isInteger(limit)` is also false for `NaN`.'], 'Nobody has stolen anything here. But whoever can make your server work for a minute with one line can also switch it off.'),
    trap('Repaired is not enough: next month somebody rebuilds it, and the hole is back. Write two tests for the orders. One shows that Ben does not get the order of Joy, and one that nobody gets anything without signing in.', `import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('Joy gets her order', async () => {
  await request(app).get('/orders/1')
    .set('X-User', 'joy').expect(200);
});

`, `import { test } from 'node:test';
import request from 'supertest';
import { app } from './app.js';

test('Joy gets her order', async () => {
  await request(app).get('/orders/1')
    .set('X-User', 'joy').expect(200);
});

test('Ben does not get it', async () => {
  await request(app).get('/orders/1')
    .set('X-User', 'ben').expect(404);
});

test('nobody gets nothing', async () => {
  await request(app).get('/orders/1').expect(401);
});
`, `import express from 'express';

export const app = express();
const orders = [{ id: 1, by: 'joy', item: 'Jersey' }];

app.get('/orders/:id', (req, res) => {
  const user = req.get('X-User');
  if (!user) return res.sendStatus(401);
  const order = orders.find((o) => o.id === Number(req.params.id) && o.by === user);
  if (!order) return res.sendStatus(404);
  res.json(order);
});`, { 'Everybody sees everything': [[' && o.by === user', '']], 'The guard at the door sleeps': [['  if (!user) return res.sendStatus(401);\n', '  if (!user) return res.json(orders[0]);\n']] }, ["For Ben: `.set('X-User', 'ben').expect(404)`.", 'For nobody: leave out `.set(…)`, and expect 401.'], 'These two tests are more important than all others. They cost ten lines, and they never get tired.'),
    note(
      'What you tell them',
      'You have found seven holes in one afternoon. Now comes the hard part: saying it. Kuya Dado is proud of his present, and the student in Dubai was not lazy. He simply did not know.',
      table(['Not like that', 'Better'], ['“This is garbage.”', '“It works. These seven things have to be closed before it goes online.”'], ['“Everything is insecure.”', '“Here is the request with which I can read Ben’s address.”'], ['a list of 30 points', 'three that are urgent, the rest for next week']),
      'If real people’s data **was** already readable, it is no longer only your problem. In the Philippines, the National Privacy Commission has to be told within 72 hours if there is a real risk for the people, and the people themselves as well. So look into the logs: has somebody used the hole?',
    ),
    order('A hole in a shop that is already online. What do you do, in which order?', ['Write down the request that proves it', 'Close the hole, or switch the route off', 'Look into the logs whether somebody has used it', 'Tell the people whose data it was', 'Write a test, so that it never comes back'], 'First stop the bleeding. If you cannot repair it in ten minutes, switch the route off: a shop that is closed loses less than a shop without a door.'),
    pick('A friend says: “My shop has no hole. I have looked, everything works.” What do you answer?', ['That everything works only shows that nobody has tried the other things yet', 'Then it is fine', 'Then the hole is in the browser', 'A shop only gets holes when it is big'], 'Holes are not in what a program does, but in what it **also** does.'),
  ),
];
