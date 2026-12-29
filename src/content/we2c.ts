/** Advanced Web Programming, third part: who are you, and what may you do? Passwords, sessions, tokens, rights. */
import { answers, careful, fillserve, lesson, list, match, mend, note, one, order, pick, raw, serve, served, sort, table, type Maker } from './types.ts';

const cookie: Maker = (r) => {
  const all = [
    ['`HttpOnly`', 'No script can read it', 'If somebody gets a script into your page, at least the cookie stays closed to it.'],
    ['`Secure`', 'It only travels over https', 'In the Wi-Fi of the café, nobody can read along.'],
    ['`SameSite=Lax`', 'It is not sent along with a POST from another website', 'That stops most of CSRF.'],
    ['`Max-Age=3600`', 'It ends after one hour', 'Without it, it ends when the browser is closed. Or not even then.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`A cookie has the attribute ${what}. What does that do?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right)], why);
};
const which: Maker = (r) => {
  const all = [
    ['Nobody has signed in, and the page wants to see the profile.', '401', 'I do not know who you are. Please sign in.'],
    ['A fan wants to change the points of a game.', '403', 'I know who you are. But you may not.'],
    ['The token ended two minutes ago.', '401', 'A ticket that has run out is no ticket.'],
    ['Joy asks for the private notes of Ben. Not even their existence should be known.', '404', 'With 403, she would know that there is something.'],
    ['The referee of game 7 wants to write points into game 8.', '403', 'The right role, but not his game.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what} Which number comes back?`, [right, ...['401', '403', '404', '500'].filter((x) => x !== right)], why);
};
const life: Maker = (r) => {
  const [access, days, after] = [one(r, [5, 10, 15]), one(r, [7, 14, 30]), one(r, [20, 40, 60])];
  return pick(`The access token lives for ${access} minutes, the refresh token for ${days} days. You come back after ${after} minutes. What happens?`, ['The app fetches a new access token, and you notice nothing', 'You have to type your password again', 'Nothing, both tokens are still good', 'All of your data is gone'], `The access token is dead, the refresh token is not. Only after ${days} days without a visit do you have to sign in again.`);
};

/* The people of the league. All three have the same very bad password, so that you can try it out. */
const PEOPLE = `import argon2 from 'argon2';

const hash = await argon2.hash('manggang-hilaw');
export const users = [
  { id: 1, name: 'joy', role: 'player', hash },
  { id: 2, name: 'ben', role: 'referee', hash },
  { id: 3, name: 'liza', role: 'admin', hash },
];`;

export const WE2C = [
  /* ------------------------------------------------------------ 6 */
  lesson(
    'The wristband',
    'let people sign in, and recognize them at the next request, without ever knowing their password',
    [
      note(
        'He forgets everybody',
        'You know it since the first class: the server forgets you after every answer. So how does he know at the next request that you have signed in?',
        'Like at the resort. At the entrance you show your ticket **once**, and you get a wristband with a number. From then on, everybody only looks at the wristband. The list, which number belongs to whom, lies at the entrance.',
        table(['At the resort', 'On the web'], ['showing the ticket', 'name and password'], ['wristband', '**cookie**'], ['the number on it', 'the id of the **session**'], ['the list at the entrance', 'the store of the sessions']),
        'The number has to be long and drawn by chance. If the wristbands were called 1, 2 and 3, everybody would paint one himself.',
      ),
      note(
        'You do not want to know it',
        'First the ticket. One day, somebody will steal your database. That is no bad dream, it happens every week. So do not store any passwords, only a **hash**: you can compute it from the password, but never back.',
        serve(`import argon2 from 'argon2';

const a = await argon2.hash('manggang-hilaw');
const b = await argon2.hash('manggang-hilaw');
console.log(a);
console.log(a === b);

console.log(await argon2.verify(a, 'manggang-hilaw'));
console.log(await argon2.verify(a, 'manggang-hinog'));`),
        'Twice the same password, two different hashes? Yes. Before hashing, a **salt** is mixed in, some letters by chance. They stand in the hash itself, so that `verify` can use them. This way, nobody sees that Joy and Ben have the same password, and no list computed in advance helps the thief.',
      ),
      pick('SHA-256 also makes a hash. Why is it wrong for passwords?', ['It is too fast. A thief can try out billions per second', 'It can be computed back', 'It is too long for the database', 'It only knows numbers'], 'Argon2 is slow on purpose, and it needs a lot of memory. For you, a fifth of a second does not matter. For somebody who wants to try a billion of them, it does.'),
      note(
        'The wristband itself',
        'A cookie is a small text. The server hands it out in a header, and from then on the browser sends it along **by itself**. For the first time, by hand:',
        serve(`import express from 'express';
import cookies from 'cookie-parser';
import { randomBytes } from 'node:crypto';

const app = express();
app.use(cookies());
const sessions = new Map();

app.post('/in', (req, res) => {
  const id = randomBytes(16).toString('hex');
  sessions.set(id, { name: 'Joy' });
  res.cookie('sid', id, {
    httpOnly: true, secure: true, sameSite: 'lax', maxAge: 3_600_000,
  });
  res.json({ ok: true });
});
app.get('/me', (req, res) => {
  const me = sessions.get(req.cookies.sid);
  if (!me) return res.status(401).json({ error: 'Who are you?' });
  res.json(me);
});
app.post('/out', (req, res) => {
  sessions.delete(req.cookies.sid);
  res.clearCookie('sid').json({ ok: true });
});

app.listen(3000);`, { asks: ['GET /me', 'POST /in', 'GET /me', 'POST /out', 'GET /me'] }),
        'Go through it from top to bottom. After `/in`, look at `Set-Cookie`. And at the second `/me`, the number travels along, although nobody has asked for it.',
      ),
      match('Four words behind the cookie. Each one closes a door. Which one?', { '`HttpOnly`': 'Scripts in the page cannot read it', '`Secure`': 'It never travels without https', '`SameSite=Lax`': 'Other websites cannot send it along with a POST', '`Max-Age`': 'At some point it is over' }, 'All four, always. They cost nothing. Without `HttpOnly`, one foreign script is enough, and somebody else wears your wristband.'),
      note(
        'The ready-made one',
        'The package `express-session` does all of this for you. You only fill `req.session`:',
        raw('js', `import session from 'express-session';

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));`),
        'With the `secret`, the cookie is **signed**: whoever changes a letter is not recognized anymore. `saveUninitialized: false` means: no wristband for people who only look over the fence.',
        careful('Without a word about it, the sessions lie in the memory of the program. At every start everybody is signed out, and with two servers it is pure luck. For real use, give it a `store`: Redis, PostgreSQL or MongoDB.'),
      ),
      fillserve('Complete the route for signing in.', `import express from 'express';
import session from 'express-session';
import argon2 from 'argon2';
import { users } from './users.js';

const app = express();
app.use(express.json());
app.use(session({ secret: 'only-for-class', resave: false, saveUninitialized: false }));

app.post('/login', async (req, res) => {
  const { name, password } = req.body;
  const user = users.find((u) => u.name === name);
  const good = user && [[await argon2.verify(user.hash, password)|user.hash === password|argon2.verify(user.hash, password)]];
  if (!good) return res.status([[401|404]]).json({ error: 'Wrong name or password' });

  req.session.regenerate(() => {
    req.session.[[userId = user.id|user = user.hash]];
    res.json({ name: user.name });
  });
});
app.get('/me', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Please sign in' });
  res.json(users.find((u) => u.id === req.session.userId).name);
});

app.listen(3000);`, 'Without `await`, `good` is a promise. And a promise is something, so it is true: **every** password would be accepted. This has really happened to people.', { files: { 'users.js': PEOPLE }, asks: ['POST /login {"name":"joy","password":"1234"}', 'POST /login {"name":"joy","password":"manggang-hilaw"}', 'GET /me'] }),
      note(
        'Two small things',
        'In the route from before stand two things that many people forget:',
        list('**“Wrong name or password.”** Not: “There is no Joy here.” Otherwise anybody can find out who has an account with you. For a basketball league that is boring. For a clinic it is not', '**`regenerate`**: after signing in, there is a **new** number. Otherwise somebody could give you a wristband whose number he knows, wait until you have signed in, and walk in behind you. This trick is called session fixation'),
        'And whoever wants to do it very well also lets the wrong names take as long as the wrong passwords. Otherwise the clock gives it away.',
      ),
      note(
        'Somebody tries them all',
        'Your login is a door, and on the internet there are programs that rattle at every door. All night, with the passwords from the last big theft. So: whoever is wrong too often has to wait.',
        served(`import express from 'express';
import { rateLimit } from 'express-rate-limit';

const app = express();
app.use(express.json());

const slowly = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Take a walk.' },
});

app.post('/login', slowly, (req, res) => {
  if (req.body.password !== 'manggang-hilaw') return res.status(401).json({ error: 'Wrong name or password' });
  res.json({ ok: true });
});

app.listen(3000);`, { asks: ['POST /login {"name":"joy","password":"123456"}', 'POST /login {"name":"joy","password":"password"}', 'POST /login {"name":"joy","password":"joy2026"}', 'POST /login {"name":"joy","password":"qwerty"}', 'wait 16m', 'POST /login {"name":"joy","password":"manggang-hilaw"}'] }),
        raw('js', `const slowly = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Take a walk.' },
});
app.post('/login', slowly, login);`),
        'The fourth attempt gets **429**, without the password even being looked at. In `Retry-After` it says how many seconds are left.',
      ),
      note(
        'A form from somewhere else',
        'You are signed in at Paliga. In another tab you open a page with funny cats. And it contains, invisible, a form that sends a POST to `paliga.example/me/delete`. Your browser is helpful, and sends your cookie along. That is called **CSRF**, cross-site request forgery.',
        'What helps:',
        list('`SameSite=Lax`: the cookie stays at home when another website sends the POST', 'Changing things only with POST, PUT, PATCH, DELETE. Never with GET, because a link takes the cookie along', 'And look who is asking. The browser writes it into `Origin`, and no page can change that'),
        serve(`import express from 'express';
const app = express();
const HOME = 'https://paliga.example';

app.use((req, res, next) => {
  const from = req.get('Origin');
  const reads = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  if (!reads && from && from !== HOME) {
    return res.status(403).json({ error: 'Not from there' });
  }
  next();
});
app.post('/me/delete', (req, res) => res.json({ deleted: true }));

app.listen(3000);`, { asks: ['POST /me/delete\nOrigin: https://funny-cats.example', 'POST /me/delete\nOrigin: https://paliga.example'] }),
      ),
      sort('Is that a good idea?', { Yes: ['At least 15 characters if there is only a password', 'Compare new passwords with a list of stolen ones', 'Allow to paste from a password manager', 'Offer passkeys'], No: ['A new password every 90 days', '“At least one capital letter and one special character”', 'Ask for the name of the first pet', 'Send the old password by e-mail'] }, 'Rules with special characters only lead to `Password1!`. The newest guideline of the American standards office (NIST, 800-63B-4) forbids them. Length counts, and that nobody else has it. And whoever can send you your old password has stored it as text. Run.'),
      mend('Write `signedIn`, the guard for everything behind the entrance. He looks up the person, and puts them into `req.user`. And write `/logout`, which ends the session.', `import express from 'express';
import session from 'express-session';
import { users } from './users.js';

const app = express();
app.use(session({ secret: 'only-for-class', resave: false, saveUninitialized: false }));

app.post('/login/:name', (req, res) => {
  req.session.userId = users.find((u) => u.name === req.params.name)?.id;
  res.json({ ok: true });
});

function signedIn(req, res, next) {

  next();
}

app.get('/me', signedIn, (req, res) => {
  res.json({ name: req.user.name, role: req.user.role });
});

app.listen(3000);`, [
        ['GET /me', '401 {"error":"Please sign in"}'],
        ['POST /login/ben', '200 {"ok":true}'],
        ['GET /me', '200 {"name":"ben","role":"referee"}'],
        ['POST /logout', '200 {"ok":true}'],
        ['GET /me', '401 {"error":"Please sign in"}'],
      ], [["function signedIn(req, res, next) {\n\n  next();\n}", "function signedIn(req, res, next) {\n  req.user = users.find((u) => u.id === req.session.userId);\n  if (!req.user) return res.status(401).json({ error: 'Please sign in' });\n  next();\n}\n\napp.post('/logout', (req, res) => {\n  req.session.destroy(() => res.json({ ok: true }));\n});"]], ['`req.user = users.find((u) => u.id === req.session.userId);`. If nobody is found, it is undefined.', "`if (!req.user) return res.status(401).json({ error: 'Please sign in' });`, and only then `next()`.", '`req.session.destroy(() => res.json({ ok: true }))` throws the session away on the server. Then the wristband is only a piece of plastic.'], 'Signing out has to happen **on the server**. Only deleting the cookie is not enough: whoever has copied the number could still use it.', { files: { 'users.js': PEOPLE } }),
    ],
    ['Store hashes, never passwords. `argon2.hash` and `await argon2.verify`.', 'Session: the server keeps the list, the browser only a long number.', '`HttpOnly`, `Secure`, `SameSite=Lax`, `Max-Age`. All four.', 'A new session number after signing in, and one sentence for both mistakes.', 'Whoever is wrong too often waits: 429.', 'Change nothing with GET, and look at `Origin`.', 'Sign out on the server.'],
    [
      cookie,
      pick('Two people have the same password. Are their hashes the same?', ['No, because each one has its own salt', 'Yes, that is what a hash is for', 'Only with SHA-256 they are different', 'Only on the same day'], 'And because of that, the thief has to try every single one on its own.'),
      pick('`const ok = argon2.verify(hash, word); if (ok) …` What is wrong here?', ['`await` is missing, so it is always true', 'The order of the two is wrong', '`verify` throws if the password is wrong', 'Nothing'], 'A promise is an object, and objects are true.'),
      pick('Where does `express-session` keep the data of the session?', ['On the server', 'In the cookie', 'In the address', 'In localStorage'], 'In the cookie there is only the signed number.'),
      answers('What comes back?', `import express from 'express';
import cookies from 'cookie-parser';
const app = express();
app.use(cookies());
const sessions = new Map([['a1', 'Joy'], ['b2', 'Ben']]);

app.get('/me', (req, res) => {
  const name = sessions.get(req.cookies.sid);
  res.status(name ? 200 : 401).json({ name });
});

app.listen(3000);`, 'GET /me\nCookie: sid=c3', '401 {}', ['200 {"name":"Joy"}', '200 {}', '401 {"name":"c3"}'], 'There is no such wristband. And `name` is undefined, so JSON leaves it out.'),
    ],
  ),

  /* ------------------------------------------------------------ 7 */
  lesson(
    'A ticket with a stamp',
    'sign people in with tokens, and know when a session is the better choice',
    [
      note(
        'When the wristband does not fit',
        'With a session, the server looks at its list for every request. Mostly that is fine. But there are guests for whom it does not fit:',
        list('The app on the phone. It has no browser that takes care of cookies', 'Another server that wants data from you, at night, without a person', 'Ten servers that would all have to look at the same list'),
        'For them there is another idea: a **ticket**. On it stands who you are and until when it is good, and below it is a **stamp** that only you have. Whoever looks at it needs no list. He only checks the stamp.',
        'The most common form of it is called **JWT**, JSON Web Token. People say “jot”.',
      ),
      note(
        'What is in it',
        'A JWT has three parts with dots in between: the head, the content, the stamp.',
        serve(`import jwt from 'jsonwebtoken';

const token = jwt.sign({ sub: 7, role: 'player' }, 'secret', { expiresIn: '15m' });
console.log(token);

const [head, body] = token.split('.');
const open = (t) => JSON.parse(Buffer.from(t, 'base64url'));
console.log(open(head));
console.log(open(body));`),
        'For opening it, we did **not need the secret**. The content is only written in other letters, not locked. Everybody who has the token can read it.',
        table(['Field', 'Means'], ['`sub`', 'about whom it is, the subject'], ['`iat`', 'when it was issued, in seconds since 1970'], ['`exp`', 'when it ends']),
      ),
      pick('What may stand in a token?', ['The id and the role', 'The password', 'The phone number of the mother', 'The secret of the server'], 'Everybody who holds it can read it. And it is sent along with **every** request, so keep it small.'),
      note(
        'Showing it at the door',
        'The client sends the token in a header, `Authorization: Bearer …`. Bearer means: whoever carries it.',
        serve(`import express from 'express';
import jwt from 'jsonwebtoken';

const app = express();
const { SECRET } = process.env;

app.post('/login', (req, res) => {
  // The password has already been checked.
  const user = { sub: 7, role: 'player' };
  res.json({ token: jwt.sign(user, SECRET, { expiresIn: '15m' }) });
});

function guard(req, res, next) {
  const [kind, token] = (req.get('Authorization') ?? '').split(' ');
  if (kind !== 'Bearer') return res.status(401).json({ error: 'No ticket' });
  try {
    req.user = jwt.verify(token, SECRET, { algorithms: ['HS256'] });
    next();
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
}
app.get('/me', guard, (req, res) => res.json(req.user));

app.listen(3000);`, { env: { SECRET: 'only-for-class' }, asks: ['GET /me', 'POST /login > token', 'GET /me\nAuthorization: Bearer {{token}}', 'GET /me\nAuthorization: Bearer {{token}}x', 'wait 16m', 'GET /me\nAuthorization: Bearer {{token}}'] }),
        'With one letter more, the stamp does not fit anymore. And after 16 minutes the ticket has run out. The server has not written down anything at all.',
      ),
      fillserve('A guard with a hole. The second request brings a **forged** token in which somebody calls himself admin. Close the hole.', `import express from 'express';
import jwt from 'jsonwebtoken';
const app = express();
const SECRET = 'only-for-class';

app.post('/login', (req, res) => {
  res.json({ token: jwt.sign({ sub: 7, role: 'player' }, SECRET, { expiresIn: '15m' }) });
});

app.get('/me', (req, res) => {
  const token = req.get('Authorization')?.[[split(' ')[1]|split(' ')[0]]];
  try {
    const user = jwt.[[verify|decode]](token, SECRET);
    res.json({ role: user.role });
  } catch {
    res.[[status(401).json({ error: 'Bad ticket' })|json({ role: 'guest' })]];
  }
});

app.listen(3000);`, '`decode` only opens the letter. `verify` also looks at the stamp. With `decode`, everybody is whoever he says he is. And there is no error, everything seems to work.', { asks: ['POST /login > token', 'GET /me\nAuthorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjcsInJvbGUiOiJhZG1pbiJ9.bm90LWEtcmVhbC1zdGFtcA', 'GET /me\nAuthorization: Bearer {{token}}'] }),
      note(
        'You cannot take it back',
        'That is the price. Joy loses her phone, and wants to be signed out everywhere. With a session, you cross out a line in the list. With a token there is no list. It stays good **until it ends**.',
        'So one takes two of them:',
        table(['', 'Access token', 'Refresh token'], ['lives', '5 to 15 minutes', 'days or weeks'], ['is shown', 'at every request', 'only at `/refresh`'], ['is', 'a JWT, nobody looks it up', 'a long number, in the **list**']),
        'The short one is fast, and if it is stolen, the damage is over soon. The long one has a list again, and there you can cross it out. You see: somewhere you need a list. The trick is only that you look at it rarely.',
      ),
      note(
        'Refreshing',
        'At every use, the refresh token is **exchanged** for a new one. And if an old one comes a second time, one of the two is a thief:',
        serve(`import express from 'express';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';

const app = express();
app.use(express.json());
const { SECRET } = process.env;
const list = new Map();
const hash = (t) => createHash('sha256').update(t).digest('hex');

function tickets(userId, family) {
  const refresh = randomBytes(32).toString('base64url');
  list.set(hash(refresh), { userId, family, used: false });
  return { token: jwt.sign({ sub: userId }, SECRET, { expiresIn: '15m' }), refresh };
}

app.post('/login', (req, res) => {
  res.json(tickets(7, randomBytes(8).toString('hex')));
});
app.post('/refresh', (req, res) => {
  const old = list.get(hash(req.body.refresh ?? ''));
  if (!old) return res.status(401).json({ error: 'Please sign in' });
  if (old.used) {
    // Somebody has a copy. Out with everybody of this family.
    for (const [k, v] of list) if (v.family === old.family) list.delete(k);
    return res.status(401).json({ error: 'Please sign in' });
  }
  old.used = true;
  res.json(tickets(old.userId, old.family));
});

app.listen(3000);`, { env: { SECRET: 'only-for-class' }, asks: ['POST /login > first=refresh', 'POST /refresh {"refresh":"{{first}}"} > second=refresh', 'POST /refresh {"refresh":"{{first}}"}', 'POST /refresh {"refresh":"{{second}}"}'] }),
        'The third request is the thief with his copy. And the fourth one is Joy: she is thrown out as well, and has to type her password again. That is annoying, but the thief cannot do it.',
        'Only the hash of it lies in the list, as with passwords. Here the fast SHA-256 is enough: nobody can guess 32 bytes of chance.',
      ),
      order('The access token has run out while Joy is looking at the games. She does not notice anything. What happens behind it?', ['The app asks for `/games` with the old token', 'The server answers 401', 'The app sends the refresh token to `/refresh`', 'The server crosses out the old one and sends two new ones', 'The app asks for `/games` once more', 'Joy sees the list'], 'In the app this stands in **one** place, around `fetch`. And if ten requests get 401 at the same time, only one of them may refresh, and the others wait. That is a popular bug.'),
      note(
        'Where does it lie?',
        'A token is like cash: whoever has it can use it. So it matters where you put it.',
        table(['Place', 'Good?'], ['`localStorage`', 'No. Every script of the page can read it, also the one that came in with a package'], ['Cookie with `HttpOnly`', 'Yes, on the web. No script gets at it'], ['Keystore, Keychain', 'Yes, on the phone. In Flutter: `flutter_secure_storage`'], ['In the code', 'Never']),
        careful('The secret has to be long and drawn by chance, for example with `openssl rand -base64 32`, and it belongs into the environment. Whoever knows it can stamp tickets for everybody. If it ever stood in a repository, take a new one, also if you have deleted the line.'),
      ),
      sort('Session or token?', { 'A session is fine': ['A website with its own server', 'The page of the clinic, where you must be able to sign people out at once', 'Your first project'], 'A token fits better': ['An app on the phone', 'A script of another company that fetches data at night', 'Twenty services that call each other'] }, 'For a normal website, the good old session is simpler and safer. Many use JWT because everybody uses JWT. That is not a reason.'),
      note(
        'Sign in with …',
        '“Sign in with Google.” Paliga never gets to see your password for that. This is how it goes, with **OAuth 2** and **OpenID Connect**:',
        list('Paliga sends you to Google, with a word of chance in the address', 'You sign in **there**, and agree', 'Google sends you back to Paliga, with a code that works only once', 'The server of Paliga exchanges the code for a token, directly, from server to server', 'In it stands, stamped by Google, who you are'),
        'After that, Paliga makes its own session. The code goes through the browser, the token does not. And the word of chance has to come back the same, otherwise somebody has pushed another answer in between.',
        'Do not build this yourself. Take a library that does nothing else.',
      ),
      answers('The stamp is right, but the time is over. What comes back?', `import express from 'express';
import jwt from 'jsonwebtoken';
const app = express();

app.get('/me', (req, res) => {
  const token = jwt.sign({ sub: 7, exp: 1000 }, 'secret');
  try {
    res.json(jwt.verify(token, 'secret'));
  } catch (e) {
    res.status(401).json({ error: e.message });
  }
});

app.listen(3000);`, 'GET /me', '401 {"error":"jwt expired"}', ['200 {"sub":7,"exp":1000}', '401 {"error":"invalid signature"}', '500 TokenExpiredError: jwt expired'], '`exp` counts seconds since 1970. 1000 seconds after that, it was a quarter past twelve on New Year’s night.'),
      mend('Joy has lost her phone. Write `POST /logout-everywhere`: it needs a good access token, and removes **all** refresh tokens of this person from the list. The others stay.', `import express from 'express';
import jwt from 'jsonwebtoken';
const app = express();
const SECRET = 'only-for-class';

// refresh token => whose it is
const list = new Map([['joy-phone', 7], ['joy-laptop', 7], ['ben-phone', 8]]);

app.post('/login', (req, res) => {
  res.json({ token: jwt.sign({ sub: 7 }, SECRET, { expiresIn: '15m' }) });
});
function guard(req, res, next) {
  try {
    req.user = jwt.verify(req.get('Authorization')?.split(' ')[1], SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Bad ticket' });
  }
}
app.get('/list', (req, res) => res.json([...list.keys()]));

// Here

app.listen(3000);`, [
        ['POST /logout-everywhere', '401 {"error":"Bad ticket"}'],
        ['GET /list', '200 ["joy-phone","joy-laptop","ben-phone"]'],
        ['POST /login > token', '200 {"token":"…"}'],
        ['POST /logout-everywhere\nAuthorization: Bearer {{token}}', '204'],
        ['GET /list', '200 ["ben-phone"]'],
      ], [['// Here', "app.post('/logout-everywhere', guard, (req, res) => {\n  for (const [token, userId] of list) {\n    if (userId === req.user.sub) list.delete(token);\n  }\n  res.sendStatus(204);\n});"]], ["Put the guard in between: `app.post('/logout-everywhere', guard, (req, res) => { … });`", '`for (const [token, userId] of list)` goes through the list. Compare `userId` with `req.user.sub`.', 'In the end `res.sendStatus(204)`: it has worked, and there is nothing to say.'], 'The access token that is on the lost phone still lives for a few minutes. That is why it is short.'),
    ],
    ['A JWT is signed, not locked. Everybody can read it.', '`verify`, never `decode`, to find out who somebody is.', 'Short access token, long refresh token that is exchanged at every use.', 'If an old refresh token comes back, throw out the whole family.', 'Web: `HttpOnly` cookie. Phone: Keystore. Never `localStorage`.', 'For a normal website, a session is enough.'],
    [
      life,
      pick('You open the content of a JWT without knowing the secret. Does that work?', ['Yes, only the stamp needs the secret', 'No, it is encrypted', 'Only if it has run out', 'Only on the server'], 'base64url is an alphabet, not a lock.'),
      pick('Somebody changes `role` from player to admin in his token. What happens at `jwt.verify`?', ['invalid signature', 'jwt expired', 'He is admin', 'jwt malformed'], 'The stamp was made for the old content.'),
      pick('Why does the server only store the hash of a refresh token?', ['Whoever steals the list cannot use it', 'It is shorter', 'So that it can be computed back', 'Because JWT demands it'], 'The same thought as with passwords.'),
      pick('A stolen session, a stolen access token. Which one can you stop at once?', ['The session', 'The access token', 'Both', 'Neither of them'], 'For the token you have to wait until it ends.'),
    ],
  ),

  /* ------------------------------------------------------------ 8 */
  lesson(
    'You may not do that',
    'decide who may do what, and close the hole that is number one in the whole web',
    [
      note(
        'Two questions',
        'At the entrance, somebody asks: **who are you?** At the door to the referees’ room, somebody asks: **may you go in here?** These are two different questions, and you need both.',
        table(['Question', 'Is called', 'If not'], ['Who are you?', 'authentication', '**401**'], ['May you do this?', 'authorization', '**403**']),
        'The number 401 is called “Unauthorized” of all things, although it means the first question. That is a mistake from the nineties, and it will stay.',
      ),
      note(
        'Roles',
        'Paliga knows fans, players, referees and one admin. The simplest guard asks for the **role**:',
        serve(`import express from 'express';
import { signedIn } from './people.js';
const app = express();

const allow = (...roles) => (req, res, next) => {
  if (roles.includes(req.user.role)) return next();
  res.status(403).json({ error: 'You may not do that' });
};

app.use(signedIn);
app.get('/games', (req, res) => res.json(['Kapre – Duwende']));
app.post('/games/1/points', allow('referee', 'admin'), (req, res) => {
  res.json({ points: 2 });
});
app.delete('/games/1', allow('admin'), (req, res) => res.sendStatus(204));

app.listen(3000);`, { files: { 'people.js': WHO() }, asks: ['GET /games', 'GET /games\nX-User: joy', 'POST /games/1/points\nX-User: joy', 'POST /games/1/points\nX-User: ben', 'DELETE /games/1\nX-User: ben', 'DELETE /games/1\nX-User: liza'] }),
        'So that you can slip into other people quickly, the header `X-User` says here who you are. Of course nobody does it like that outside of a classroom.',
      ),
      note(
        'Only one number changed',
        'Joy opens her own profile. In the address it says `/players/1`. She gets curious, and types a 2:',
        serve(`import express from 'express';
import { players, signedIn } from './people.js';
const app = express();
app.use(signedIn);

app.get('/players/:id/contact', (req, res) => {
  const p = players.find((x) => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'No such player' });
  res.json({ name: p.name, phone: p.phone });
});

app.listen(3000);`, { files: { 'people.js': WHO() }, asks: ['GET /players/1/contact\nX-User: joy', 'GET /players/2/contact\nX-User: joy', 'GET /players/3/contact\nX-User: joy'] }),
        'She is signed in, so the guard lets her through. But nobody has asked whether this is **her** number. With a loop from 1 to 5000, she has the phone numbers of the whole barangay.',
        'This hole has the names **IDOR** and **BOLA**. In the list of the most dangerous holes on the web, the OWASP Top 10, “Broken Access Control” stands in first place, also in the newest one of 2025. Not because it is hard to close. Because it is so easy to forget.',
      ),
      fillserve('Close the hole. A person sees the contact of himself, the admin sees all of them, and for everybody else it looks as if there were nothing.', `import express from 'express';
import { players, signedIn } from './people.js';
const app = express();
app.use(signedIn);

app.get('/players/:id/contact', (req, res) => {
  const p = players.find((x) => x.id === Number(req.params.id));
  const mine = [[p?.id === req.user.id|p?.id === req.params.id|!!req.user]];
  if (!mine [[&&|‖‖]] req.user.role !== 'admin') {
    return res.status([[404|200|500]]).json({ error: 'No such player' });
  }
  res.json({ name: p.name, phone: p.phone });
});

app.listen(3000);`, 'The person comes from the session or the token, **never** from the address or the body. What stands in a request, the asker has written himself.', { files: { 'people.js': WHO() }, asks: ['GET /players/1/contact\nX-User: joy', 'GET /players/2/contact\nX-User: joy', 'GET /players/2/contact\nX-User: liza'] }),
      note(
        '403 or 404?',
        'Both mean no. But they say something different:',
        list('**403**: “This exists, but it is not for you.” Good if everybody knows anyway that it exists, like the button for the referee', '**404**: “There is nothing here.” Good if already the existence is a secret: a private note, a medical file, somebody else’s order'),
        'If you are not sure, take 404 for things of other people. And do it with the same sentence as for things that really do not exist. Otherwise the difference gives it away.',
        'Even better is to put the question into the search. Then you cannot forget it:',
        raw('js', `// Not: find it, and then look whose it is
const order = await Order.findById(id);

// But: find only what is mine
const order = await Order.findOne({ _id: id, userId: req.user.id });
if (!order) throw new NotFound('No such order');`),
      ),
      answers('The body says who I am. What could go wrong?', `import express from 'express';
import { signedIn } from './people.js';
const app = express();
app.use(express.json(), signedIn);
const posts = [];

app.post('/posts', (req, res) => {
  const post = { author: req.user.name, ...req.body };
  posts.push(post);
  res.status(201).json(post);
});

app.listen(3000);`, 'POST /posts {"text":"I quit!","author":"ben"}\nX-User: joy', '201 {"author":"ben","text":"I quit!"}', ['201 {"author":"joy","text":"I quit!"}', '403 {"error":"You may not do that"}', '201 {"text":"I quit!"}'], 'Joy has just resigned in the name of Ben. In `{ a, ...body }`, the body wins. `author` belongs **behind** it, or better: take only `text` out of the body.', { files: { 'people.js': WHO() } }),
      note(
        'One place for all rules',
        '“The referee may write points, but only in his own game, and only while it is live.” That does not fit into `allow(…)` anymore. And if such sentences are spread over forty routes, nobody can say what a referee may do. So we write them down like a house order:',
        raw('js', `const rules = {
  'game:read': () => true,
  'game:score': (user, game) =>
    user.role === 'referee' &&
    game.referee === user.id && game.status === 'live',
  'game:delete': (user) => user.role === 'admin',
  'player:contact': (user, player) =>
    user.id === player.id || user.role === 'admin',
};

export const can = (user, what, thing) =>
  rules[what]?.(user, thing) ?? false;`, { file: 'rules.js' }),
        'And in the service, only one line is left:',
        raw('js', `if (!can(user, 'game:score', game)) throw new Forbidden();`),
        'Look at the end: `?? false`. If there is no rule for something, the answer is **no**. If somebody forgets a rule, then somebody complains. The other way round, nobody complains. They just help themselves.',
      ),
      mend('Write the rules. A coach may change the players of his own team (`player:edit`), and also the player himself may. The contracts (`player:contract`) are only for the admin. And what has no rule is forbidden. Marco and Joy play for Kapre, Dino for Duwende. Liza is the admin.', `const rules = {

};

export const can = (user, what, thing) => {
  return true;
};`, [
        ['GET /coach/player:edit/joy', '200 true'],
        ['GET /coach/player:edit/dino', '200 false'],
        ['GET /joy/player:edit/joy', '200 true'],
        ['GET /marco/player:edit/joy', '200 false'],
        ['GET /coach/player:contract/joy', '200 false'],
        ['GET /liza/player:contract/joy', '200 true'],
        ['GET /liza/player:sell/joy', '200 false'],
      ], `const rules = {
  'player:edit': (user, player) =>
    user.id === player.id || (user.role === 'coach' && user.team === player.team),
  'player:contract': (user) => user.role === 'admin',
};

export const can = (user, what, thing) => {
  return rules[what]?.(user, thing) ?? false;
};`, ["Each rule is a function: `'player:contract': (user) => user.role === 'admin',`", "For `player:edit` there are two ways: `user.id === player.id || (user.role === 'coach' && user.team === player.team)`", '`return rules[what]?.(user, thing) ?? false;` calls the rule if there is one.'], 'A teammate may not, the coach of another team may not, and even the admin may not do what nobody has thought of.', {
        file: 'rules.js',
        files: {
          'server.js': `import express from 'express';
import { can } from './rules.js';

const people = {
  joy: { id: 1, role: 'player', team: 'Kapre' },
  dino: { id: 2, role: 'player', team: 'Duwende' },
  marco: { id: 3, role: 'player', team: 'Kapre' },
  coach: { id: 5, role: 'coach', team: 'Kapre' },
  liza: { id: 9, role: 'admin' },
};
const app = express();
app.get('/:who/:what/:thing', (req, res) => {
  const { who, what, thing } = req.params;
  res.json(can(people[who], what, people[thing]));
});

app.listen(3000);`,
        },
      }),
      note(
        'Hidden is not forbidden',
        'In the page, you hide the button “Delete game” from everybody who is not the admin. That is polite. But it protects nothing:',
        raw('sh', `curl -X DELETE https://api.paliga.example/games/7 \\
  -H "Authorization: Bearer $MY_FAN_TOKEN"`),
        'The page decides what one **sees**. The server decides what one **may do**. Both can use the same rules, but the decision is made on the server.',
        'The same with lists. `GET /players` is a harmless address, until somebody notices that every entry has a phone number in it, and the page only does not show it.',
      ),
      sort('Where does the hole lie?', { 'Nobody asks who it is': ['`/admin/export` works without signing in', 'The old version `/v1/users` still answers'], 'Nobody asks whether he may': ['With `/orders/1001`, you see the order of somebody else', 'A fan sends PATCH to `/games/7`, and it works', 'The body contains `userId`, and the server believes it'] }, 'Look for such places in your own project before somebody else does. And only in your own, or where you have permission in writing.'),
      note(
        'Test the no',
        'Everybody tests that the admin can delete. Hardly anybody tests that the fan **cannot**. A table is best for that:',
        raw('js', `const all = [
  [null, 'DELETE /games/1', 401],
  ['fan', 'DELETE /games/1', 403],
  ['referee', 'DELETE /games/1', 403],
  ['admin', 'DELETE /games/1', 204],
  ['joy', 'GET /players/2', 404],
];
for (const [who, what, status] of all) {
  test(\`\${who} → \${what}: \${status}\`, …);
}`),
        'In class 15 you will write this for real. And whoever changes something with force, an admin for example, should leave a trace: who, what, when. A line in a table is enough. It is called an **audit log**, and one day it will save somebody. Maybe you.',
      ),
    ],
    ['401: I do not know you. 403: I know you, but no. 404: as if there were nothing.', 'Signed in is not enough. Always ask: is this **yours**?', 'Who somebody is comes from the session or the token, never from the address or the body.', 'Best of all, search only among the things of this person.', 'All rules in one place, and without a rule the answer is no.', 'Hiding a button protects nothing.', 'Test also what is not allowed.'],
    [
      which,
      pick('The guard has checked the token. Joy asks for `/orders/2002`, which belongs to Ben. What is still missing?', ['A look at whose order it is', 'A longer token', 'A second password', 'HTTPS'], 'Broken access control, number one in the list.'),
      pick('Which value may you trust?', ['`req.user.id` from the checked token', '`req.body.userId`', '`req.params.userId`', '`req.query.userId`'], 'All the others have been written by the one who asks.'),
      pick('For `game:cancel` nobody has written a rule. What should `can` answer?', ['No', 'Yes', 'It depends on the role', 'An error 500'], 'What is not allowed is forbidden. Then somebody will tell you that a rule is missing.'),
      answers('Ben asks. What comes back?', `import express from 'express';
import { signedIn } from './people.js';
const app = express();
const notes = [{ id: 1, by: 1, text: 'secret' }, { id: 2, by: 2, text: 'mine' }];

app.get('/notes/:id', signedIn, (req, res) => {
  const n = notes.find((x) => x.id === +req.params.id && x.by === req.user.id);
  if (!n) return res.status(404).json({ error: 'No such note' });
  res.json(n.text);
});

app.listen(3000);`, 'GET /notes/1\nX-User: ben', '404 {"error":"No such note"}', ['200 "secret"', '200 "mine"', '403 {"error":"You may not do that"}'], 'The note exists, but not for him.', { files: { 'people.js': WHO() } }),
    ],
  ),
];

/** So that one can slip into other people with one header. */
function WHO(): string {
  return `export const players = [
  { id: 1, name: 'joy', role: 'player', phone: '0917 000 0001' },
  { id: 2, name: 'ben', role: 'referee', phone: '0917 000 0002' },
  { id: 3, name: 'liza', role: 'admin', phone: '0917 000 0003' },
];

export function signedIn(req, res, next) {
  req.user = players.find((p) => p.name === req.get('X-User'));
  if (!req.user) return res.status(401).json({ error: 'Please sign in' });
  next();
}`;
}
