/** Advanced Web Programming, first part: what a server is, routes, middleware, and who does what. Every server in here really runs, see src/serve. */
import { answers, careful, fillserve, graph, lesson, list, match, note, one, order, pick, raw, serve, served, shell, sort, table, tryserve, type Maker } from './types.ts';

/* ------------------------------------------------ questions with other numbers each time */

const status: Maker = (r) => {
  const all = [
    ['A new game was written down.', '201 Created', 'Something new exists now. In `Location`, you say where.'],
    ['Here is the list you have asked for.', '200 OK', 'The normal case.'],
    ['It is deleted. There is nothing to say.', '204 No Content', 'It has worked, and the answer is empty.'],
    ['There is no game with this number.', '404 Not Found', 'The address leads to nothing.'],
    ['A field is missing in the form.', '400 Bad Request', 'A 4 in front: the one who asks has made a mistake.'],
    ['You have to sign in first.', '401 Unauthorized', 'I do not know who you are.'],
    ['I know you, but you may not do this.', '403 Forbidden', 'Signing in again would not help.'],
    ['This name is already taken.', '409 Conflict', 'The request is fine, but it does not fit with what is there.'],
    ['Too many requests. Slow down.', '429 Too Many Requests', 'With `Retry-After`, you say how long.'],
    ['A line in our code has crashed.', '500 Internal Server Error', 'A 5 in front: our mistake, not theirs.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`“${what}” Which number belongs to it?`, [right, ...all.map((x) => x[1]).filter((x) => x !== right).sort(() => r() - 0.5).slice(0, 3)], why);
};
const params: Maker = (r) => {
  const id = one(r, [7, 12, 31]);
  const n = one(r, [1, 2, 5]);
  return pick(`The route is \`/teams/:id\`. Somebody asks for \`/teams/${id}\`. What is \`req.params.id + ${n}\`?`, [`"${id}${n}"`, String(id + n), 'NaN', 'undefined'], `Everything in an address is text. "${id}" + ${n} sticks them together. First \`Number(req.params.id)\`.`);
};
const twice: Maker = (r) => {
  const all = [
    ['GET /games', true, 'Reading changes nothing.'],
    ['PUT /games/7 {"home":"Kapre"}', true, 'The second time, the same thing is written over it.'],
    ['DELETE /games/7', true, 'After the second time it is still gone. Maybe the answer is 404, but the state is the same.'],
    ['POST /games {"home":"Kapre"}', false, 'Two times POST, two games.'],
    ['POST /orders {"ube":2}', false, 'Two orders, and one of them nobody wanted.'],
  ] as const;
  const [what, same, why] = one(r, all);
  return pick(`The network was slow, and the browser sends \`${what}\` twice. What is the result?`, same ? ['The same as after one time', 'Two of them'] : ['Two of them', 'The same as after one time'], why);
};
const chain: Maker = (r) => {
  const stop = one(r, ['a', 'b', 'c'] as const);
  const next = (x: string) => (x === stop ? `res.send('${x}')` : 'next()');
  const right = { a: 'a', b: 'a b', c: 'a b c' }[stop];
  return pick('What stands in the console after `GET /`?', [right, ...['a', 'a b', 'a b c', 'c b a', 'nothing'].filter((x) => x !== right).slice(0, 3)], `\`${stop}\` answers and does not call \`next()\`. So nobody comes after it.`, raw('js', ['a', 'b', 'c'].map((x) => `app.use((req, res, next) => {\n  console.log('${x}');\n  ${next(x)};\n});`).join('\n')));
};

export const WE2A = [
  /* ------------------------------------------------------------ 1 */
  lesson(
    'A program that waits',
    'write a server that answers requests, and read what is really sent back and forth',
    [
      note(
        'The other side',
        'In Web Programming, the data came from somewhere. `fetch(\'/api/games\')`, and there they were. Somebody has answered. From today on, this somebody is **you**.',
        graph([['b', 'Browser', 0, 0, 'blue'], ['s', 'Your server', 0, 1.1, 'gold'], ['d', 'Database', 0, 2.2, 'db']], [['b', 's', 'request, response', 'both'], ['s', 'd', 'question, data', 'both']]),
        'A server is not a big box with lights. It is a program that **waits**. Like the auntie behind the counter of a carinderia: somebody comes, says what he wants, gets it, and is forgotten. Next, please.',
        'We build the back end for **Paliga**, the summer basketball league of our barangay. The teams: Kapre, very tall. Duwende, very fast. Tikbalang. And Manananggal, who only play at night, and of whom only half appears.',
      ),
      note(
        'The smallest one',
        'Node can do that without any package. The function in the middle is called **for every request**:',
        serve(`import http from 'node:http';

const server = http.createServer((req, res) => {
  res.end('Kumusta! You want ' + req.url);
});

server.listen(3000);`, { asks: ['GET /', 'GET /games', 'GET /games/7?color=red'] }),
        'It really runs, on a small machine in this app, without internet. Tap on a request, and look at what comes back. Whatever you ask: it is always the same function.',
      ),
      note(
        'What goes over the line',
        'Request and response are only text. This is what the browser sends:',
        raw('txt', `GET /games/7 HTTP/1.1
Host: localhost:3000
Accept: application/json`),
        'And this is what the server sends back:',
        raw('txt', `HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 23

{"id":7,"home":"Kapre"}`),
        table(['Part', 'What it says'], ['**method**', 'what should happen: GET, POST …'], ['**path**', 'with which thing: `/games/7`'], ['**status**', 'how it went: 200, 404 …'], ['**headers**', 'what one has to know about it'], ['**body**', 'the thing itself, below an empty line']),
      ),
      match('What is it?', { '`GET`': 'method', '`/games/7`': 'path', '`404`': 'status', '`Accept: */*`': 'header', '`{"home":"Kapre"}`': 'body' }, 'Every request and every response in the whole web is built from these five parts. There is nothing more behind it.'),
      note(
        'Why nobody does it by hand',
        'With `node:http` you would have to do everything yourself: compare paths, read the body, count letters, write headers. After five pages you would have written your own framework. Better take the one that half of the world uses, **Express**:',
        raw('sh', `mkdir paliga && cd paliga
npm init -y
npm pkg set type=module
npm install express
node --watch server.js`),
        '`type=module` lets you write `import`. And `--watch` starts the server again whenever you save.',
        serve(`import express from 'express';

const app = express();

app.get('/', (req, res) => {
  res.send('<h1>Paliga</h1>');
});

app.get('/games', (req, res) => {
  res.json([{ id: 1, home: 'Kapre', away: 'Duwende' }]);
});

app.listen(3000, () => console.log('http://localhost:3000'));`, { asks: ['GET /', 'GET /games', 'POST /games', 'GET /players'] }),
        'Read one line aloud: **when somebody GETs `/games`, then do this**. That is called a **route**. For everything else, Express answers with 404 by itself.',
      ),
      fillserve('Complete the server, so that `/teams` gives back the list as JSON.', `import express from 'express';

const app = [[express()|express|express.Router()]];
const teams = ['Kapre', 'Duwende', 'Tikbalang', 'Manananggal'];

app.[[get|post|delete]]('/teams', (req, res) => {
  res.[[json|end|type]](teams);
});

app.[[listen|start|use]](3000);`, 'Without `listen`, the program runs through once and is over. Nobody waits, so nobody answers.', { asks: ['GET /teams'] }),
      note(
        'send, json, status',
        'Three functions, and you need them every day:',
        serve(`import express from 'express';
const app = express();

app.get('/text', (req, res) => res.send('Hi!'));
app.get('/data', (req, res) => res.json({ ok: true }));
app.get('/gone', (req, res) => {
  res.status(404).json({ error: 'No such game' });
});
app.get('/short', (req, res) => res.sendStatus(204));

app.listen(3000);`, { asks: ['GET /text', 'GET /data', 'GET /gone', 'GET /short'] }),
        'Look at `Content-Type`. `send` with a text says: this is HTML. `json` says: this is data. And `status` alone sends **nothing**. It only writes the number down. Somebody has to send it.',
      ),
      pick('What happens with `app.get(\'/x\', (req, res) => { res.status(404); })`?', ['The browser waits and waits', 'The browser gets 404', 'The browser gets 200', 'The server crashes'], '`status` only writes down the number. Without `send`, `json` or `end`, nothing goes out.'),
      note(
        'Exactly one answer',
        'Not zero, and not two. Try both mistakes:',
        serve(`import express from 'express';
const app = express();

app.get('/forgotten', (req, res) => {
  const game = { home: 'Kapre' };
});

app.get('/twice', (req, res) => {
  res.json({ first: true });
  res.json({ second: true });
});

app.listen(3000);`, { asks: ['GET /forgotten', 'GET /twice'], oops: true }),
        'Zero answers: the browser turns its little circle until somebody gives up. Two answers: the first one is already on the way, and the second one crashes. **Cannot set headers after they are sent** is the most famous message of Express. You will meet it soon.',
      ),
      fillserve('For a game that does not exist, this server sends 404, and then crashes in the console. One word is missing.', `import express from 'express';
const app = express();
const games = { 1: 'Kapre – Duwende', 2: 'Tikbalang – Kapre' };

app.get('/games/:id', (req, res) => {
  const game = games[req.params.id];
  if (!game) [[return|await|void]] res.status(404).json({ error: 'No such game' });
  res.json({ game });
});

app.listen(3000);`, 'Without `return`, the function simply goes on, and answers a second time. So: whoever answers early also leaves early.', { asks: ['GET /games/9', 'GET /games/2'] }),
      note(
        'Doors with numbers',
        'One computer can run many servers. So that they do not get mixed up, everyone gets a number, its **port**. `localhost` is this computer itself, and `:3000` is door 3000.',
        list('`http://localhost:3000` is only visible to you. That is good, as long as you are building', '**EADDRINUSE** means: somebody is already sitting behind this door. Mostly it is your own server from yesterday', 'On a rented machine, the number comes from outside. So one writes `process.env.PORT ?? 3000`'),
        shell('curl -i localhost:3000/games', { files: { '/srv/server.js': '// Express\n' }, programs: { '/srv/server.js': { port: 3000, web: { '/games': '[{"id":1,"home":"Kapre"}]' } } }, start: 'node /srv/server.js &' }),
        'You do not need a browser to ask. `curl` is enough, and `-i` shows the headers. Remember that: **everybody** can send **anything** to your server. The nice form on your page protects nothing.',
      ),
      order('Somebody taps on “Games”. What happens, in which order?', ['The browser sends GET /games', 'The server looks for a route that fits', 'Your function is called', 'It sends status, headers and body', 'The browser reads the JSON', 'React draws the list'], 'All of this in some thousandths of a second. And afterwards, the server has forgotten everything. That is called **stateless**.'),
      note('Your turn', tryserve('Write your own route. For example `/dice`, which throws a number from 1 to 6. Then ask for it a few times.', `import express from 'express';
const app = express();

app.get('/dice', (req, res) => {
  // Math.floor(Math.random() * 6) + 1
  res.json({ you: 'write this' });
});

app.listen(3000);`, { asks: ['GET /dice'] })),
    ],
    ['A server is a program that waits, and calls a function for every request.', 'Method, path, headers, body. Status, headers, body.', '`res.json(x)` sends data, `res.status(n)` only writes down a number.', 'Exactly one answer. Whoever answers early says `return`.', '`listen(3000)`: door 3000. EADDRINUSE: it is taken.', 'Anybody can send anything with curl.'],
    [status, pick('Your server has answered a request. What does it know about it at the next one?', ['Nothing, unless you have written it down', 'Everything, it is the same browser', 'The name of the user', 'The last page'], 'HTTP is stateless. Cookies, tokens and databases are there because of that.'), pick('`Error: listen EADDRINUSE :::3000`. What does this mean?', ['Another program already uses port 3000', 'Your internet is gone', 'Express is not installed', 'Port 3000 is forbidden'], 'Mostly an old window in which the server is still running.')],
  ),
  /* ------------------------------------------------------------ 2 */
  lesson(
    'Addresses with a meaning',
    'design the addresses of an API, and read numbers, filters and data out of a request',
    [
      note(
        'Things, not actions',
        'An API is used by people who have never seen your code. If they can **guess** the addresses, it is a good one. So an address names a **thing**, and the method says what should happen to it:',
        table(['Not like this', 'Like this'], ['`/getGames`', '`GET /games`'], ['`/newGame`', '`POST /games`'], ['`/game?id=7`', '`GET /games/7`'], ['`/deleteGame?id=7`', '`DELETE /games/7`'], ['`/playersOfTeam/3`', '`GET /teams/3/players`']),
        'This style is called **REST**. Plural, small letters, and whoever knows `/games` also knows how `/teams` will work.',
      ),
      note(
        'Five methods',
        table(['Method', 'Does', 'Twice?'], ['GET', 'reads', 'no harm'], ['POST', 'makes something new', '**two of them**'], ['PUT', 'writes the whole thing anew', 'no harm'], ['PATCH', 'changes some fields', 'mostly no harm'], ['DELETE', 'deletes', 'no harm']),
        'The last column is important in the jeepney. The signal is gone for a second, and the phone sends the request again. If twice is the same as once, it is called **idempotent**. You know this word from the servers.',
        careful('GET never changes anything. Search engines follow every link that they find. Somebody once had a link `/delete?id=7` on his page. The next morning, the list was empty.'),
      ),
      sort('The phone sends it twice. Is that bad?', { 'No harm': ['`GET /games`', '`PUT /games/7`, with all fields', '`DELETE /games/7`'], 'Two of them': ['`POST /games`', '`POST /orders`'] }, 'That is why the button is switched off after the first tap. And good payment APIs want a number of their own with every POST, so that they notice the second one.'),
      note(
        'A whole list, with everything',
        serve(`import express from 'express';
const app = express();
app.use(express.json());

const games = [
  { id: 1, home: 'Kapre', away: 'Duwende' },
  { id: 2, home: 'Tikbalang', away: 'Kapre' },
];
let next = 3;
const find = (req) => games.find((g) => g.id === Number(req.params.id));

app.get('/games', (req, res) => res.json(games));

app.get('/games/:id', (req, res) => {
  const game = find(req);
  if (!game) return res.status(404).json({ error: 'No such game' });
  res.json(game);
});

app.post('/games', (req, res) => {
  const game = { id: next++, ...req.body };
  games.push(game);
  res.status(201).location(\`/games/\${game.id}\`).json(game);
});

app.patch('/games/:id', (req, res) => {
  const game = find(req);
  if (!game) return res.status(404).json({ error: 'No such game' });
  Object.assign(game, req.body);
  res.json(game);
});

app.delete('/games/:id', (req, res) => {
  const i = games.indexOf(find(req));
  if (i < 0) return res.status(404).json({ error: 'No such game' });
  games.splice(i, 1);
  res.sendStatus(204);
});

app.listen(3000);`, { asks: ['GET /games', 'POST /games {"home":"Duwende","away":"Tikbalang"}', 'PATCH /games/3 {"court":"Plaza"}', 'GET /games/3', 'DELETE /games/3', 'GET /games/3'] }),
        'Send them from top to bottom, and then in another order. Everything lies in the memory: start the server again, and your game is gone. Databases come later.',
      ),
      note(
        'The part with the colon',
        '`/games/:id` fits `/games/7` and `/games/banana`. What stands there lies in `req.params.id`. And it is **always text**, because an address is text:',
        raw('js', `req.params.id // "7"
req.params.id === 7 // false
Number(req.params.id) // 7
Number('banana') // NaN`),
        'NaN is equal to nothing, not even to itself. So nothing is found, and the answer is 404. That is just right.',
      ),
      answers('What does this server answer?', `import express from 'express';
const app = express();
const games = [{ id: 7, home: 'Kapre' }];

app.get('/games/:id', (req, res) => {
  const game = games.find((g) => g.id === req.params.id);
  res.json(game ?? { error: 'No such game' });
});

app.listen(3000);`, 'GET /games/7', '200 {"error":"No such game"}', ['200 {"id":7,"home":"Kapre"}', '404 {"error":"No such game"}', '404 Cannot GET /games/7'], '7 === "7" is false. And look at the status: 200 with an error inside. Nobody has said that it should be 404, so Express says that everything is fine.'),
      note(
        'Behind the question mark',
        'The path says **which thing**. Behind the question mark stands **how you want it**: filtered, sorted, page by page. It lies in `req.query`:',
        serve(`import express from 'express';
const app = express();
const games = [
  { id: 1, home: 'Kapre', court: 'Plaza' },
  { id: 2, home: 'Tikbalang', court: 'School' },
  { id: 3, home: 'Kapre', court: 'School' },
  { id: 4, home: 'Duwende', court: 'Plaza' },
];

app.get('/games', (req, res) => {
  const { court, home } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const all = games
    .filter((g) => !court || g.court === court)
    .filter((g) => !home || g.home === home);
  res.json({ total: all.length, page, games: all.slice((page - 1) * 2, page * 2) });
});
app.get('/raw', (req, res) => res.json(req.query));

app.listen(3000);`, { asks: ['GET /games', 'GET /games?page=2', 'GET /games?court=School&home=Kapre', 'GET /games?court=Moon', 'GET /raw?a=1&a=2&b=&c'] }),
        'Again, everything is text. And if a name comes twice, it suddenly is a **list**. An empty result is no error: 200, and an empty list.',
      ),
      answers('The page should show the next page. What comes back?', `import express from 'express';
const app = express();

app.get('/games', (req, res) => {
  res.json({ next: req.query.page + 1 });
});

app.listen(3000);`, 'GET /games?page=2', '200 {"next":"21"}', ['200 {"next":3}', '200 {"next":"3"}', '200 {"next":null}'], 'Text plus number is text. After page 2 comes page 21. With `Number(req.query.page) + 1` it is 3.'),
      note(
        'The first digit says it all',
        table(['Number', 'Means'], ['**2**00, 201, 204', 'it has worked'], ['**3**01, 302, 304', 'look somewhere else'], ['**4**00', 'you have sent nonsense'], ['**4**01', 'who are you?'], ['**4**03', 'I know you, but no'], ['**4**04', 'there is no such thing'], ['**4**09', 'does not fit with what is there'], ['**4**29', 'too often'], ['**5**00', 'our mistake']),
        '4 means: **you** have to change something. 5 means: **we** have to. Whoever answers a wrong form with 500 gets a call from the monitoring at night, because somebody has mistyped his e-mail.',
      ),
      match('Which number fits?', { 'A new team was made': '201', 'It is deleted, nothing more to say': '204', 'There is no team 99': '404', 'A team with this name already exists': '409', 'The database does not answer': '500' }, 'Never 200 with `{"error": …}` inside. `fetch` looks at the number, not at your text.'),
      note(
        'Something new comes in',
        'With POST, the data lie in the **body**. Express does not read it by itself. One line has to stand above the routes:',
        raw('js', `app.use(express.json());`),
        'It reads the text, makes an object out of it, and puts it into `req.body`. Without this line, `req.body` is `undefined`. The same if the other side has forgotten to say `Content-Type: application/json`.',
        'And a good answer to POST has three things: the status **201**, the address of the new thing in `Location`, and the thing itself, with its new number.',
      ),
      fillserve('Teams can be added. Complete the route.', `import express from 'express';
const app = express();
app.use(express.[[json()|text()|static('public')]]);

const teams = [{ id: 1, name: 'Kapre' }];

app.[[post|get|patch]]('/teams', (req, res) => {
  const team = { id: teams.length + 1, name: req.[[body|params|query]].name };
  teams.push(team);
  res.status([[201|200|204]]).location('/teams/' + team.id).json(team);
});

app.listen(3000);`, 'With 204, the body would be thrown away, although you have written it. Try it out: change the number, and send it again.', { asks: ['POST /teams {"name":"Duwende"}'] }),
      note(
        'From top to bottom',
        'Express goes through the routes in the order in which they stand there, and takes the **first one that fits**. `:id` fits everything:',
        serve(`import express from 'express';
const app = express();

app.get('/games/:id', (req, res) => res.send('Game ' + req.params.id));
app.get('/games/today', (req, res) => res.send('Everything for today'));

app.listen(3000);`, { asks: ['GET /games/7', 'GET /games/today'] }),
        'The second route never gets its turn. So: first the exact ones, then the ones with a colon.',
      ),
      answers('What comes back?', `import express from 'express';
const app = express();

app.get('/teams/best', (req, res) => res.send('Kapre'));
app.get('/teams/:id', (req, res) => res.send('Team ' + req.params.id));
app.get('/teams/worst', (req, res) => res.send('Duwende'));

app.listen(3000);`, 'GET /teams/worst', '200 Team worst', ['200 Duwende', '200 Kapre', '404 Cannot GET /teams/worst'], '`/teams/best` stands above the colon, `/teams/worst` below it. The Duwende are not amused.'),
      note(
        'One file for each thing',
        'After 20 routes, `server.js` gets long. A **Router** is a small Express that you put into a file of its own, and hang up somewhere:',
        raw('js', `import { Router } from 'express';

export const games = Router();

games.get('/', (req, res) => res.json(['all games']));
games.get('/:id', (req, res) => res.json({ id: req.params.id }));`, { file: 'routes/games.js' }),
        serve(`import express from 'express';
import { games } from './routes/games.js';

const app = express();
app.use('/games', games);

app.listen(3000);`, { files: { 'routes/games.js': `import { Router } from 'express';

export const games = Router();

games.get('/', (req, res) => res.json(['all games']));
games.get('/:id', (req, res) => res.json({ id: req.params.id }));` }, asks: ['GET /games', 'GET /games/7'] }),
        'In the file, only the rest of the address stands: `/` and `/:id`. If the thing moves to `/api/v2/games` one day, you change **one** line. And do not forget `.js` at the end of your own files: Node is strict about that.',
      ),
      fillserve('The players get a file of their own. Two routes: all players, and one of them.', `import { [[Router|router|express]] } from 'express';

const all = [{ id: 1, name: 'Joy' }, { id: 2, name: 'Marco' }];
export const players = Router();

players.get('[[/|/players|:id]]', (req, res) => res.json(all));

players.get('/:id', (req, res) => {
  const p = all.find((x) => x.id === [[Number(req.params.id)|req.params.id|req.params]]);
  if (!p) return res.sendStatus(404);
  res.json(p);
});`, 'The word `/players` already stands in `server.js`. Whoever writes it here again gets `/players/players`.', { file: 'routes/players.js', files: { 'server.js': `import express from 'express';
import { players } from './routes/players.js';

const app = express();
app.use('/players', players);
app.listen(3000);` }, asks: ['GET /players', 'GET /players/2', 'GET /players/9'] }),
    ],
    ['An address names a thing, the method says what happens.', 'GET never changes anything. POST twice makes two.', '`req.params`, `req.query`, `req.body`. The first two are always text.', '`express.json()` above the routes, otherwise there is no body.', '201 with Location, 204 without a body, 4xx your mistake, 5xx ours.', 'The first route that fits wins. Exact ones above the colon.', 'One Router for each thing.'],
    [status, params, twice, pick('A search finds nothing. What do you answer to `GET /games?court=Moon`?', ['200 and an empty list', '404', '204', '400'], 'The list exists, there is just nothing in it. 404 would mean: there is no such address.')],
  ),
  /* ------------------------------------------------------------ 3 */
  lesson(
    'From window to window',
    'put functions in front of your routes, stop somebody early, and catch every mistake in one place',
    [
      note(
        'At the city hall',
        'You want a certificate. First the **guard** looks into your bag. Then the **information** gives you a number. Then the **cashier** wants 50 pesos. And only then you stand at window 3, where somebody types.',
        'Everyone in this row can do three things: write something on your paper and send you on. Or send you home. Or call the boss, because something is wrong. In Express these people are called **middleware**. They are functions with three parameters:',
        raw('js', `app.use((req, res, next) => {
  // look, write something down …
  next(); // and send on
});`),
        '`next()` means: the next one, please.',
      ),
      note(
        'Who was here?',
        'The first middleware of every server is one that writes down who comes by:',
        serve(`import express from 'express';
const app = express();

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

app.get('/', (req, res) => res.send('Paliga'));
app.get('/games', (req, res) => res.json([]));

app.listen(3000);`, { asks: ['GET /', 'GET /games', 'GET /secret'] }),
        'Look at the console. Also `/secret` stands there, although this address does not exist. `use` without a path means: for **everything** that comes by.',
      ),
      sort('What does this function do?', { 'It sends on': ['`next()`', '`req.start = Date.now(); next();`'], 'It answers': ['`res.sendStatus(401)`', '`res.json({ maintenance: true })`'], 'It hangs': ['`console.log(req.url)`, and nothing more'] }, 'Whoever neither answers nor calls `next()` lets the person stand there for ever. No error, no message. The browser waits.'),
      answers('What comes back?', `import express from 'express';
const app = express();

app.get('/games', (req, res) => res.json({ seen: req.seen ?? false }));

app.use((req, res, next) => {
  req.seen = true;
  next();
});

app.listen(3000);`, 'GET /games', '200 {"seen":false}', ['200 {"seen":true}', 'no answer', '404 Cannot GET /games'], 'From top to bottom! The route answers, and the middleware below it never gets its turn. So everything that is meant for all stands **above** the routes.'),
      note(
        'A guard for some doors',
        'Not everything needs a guard. There are three ways to say for whom he works:',
        raw('js', `app.use(guard);                   // for all
app.use('/admin', guard);         // for all below /admin
app.delete('/games/:id', guard, remove); // for this one`),
        'In the last line stand two functions behind each other. Express calls the first one, and the second one only if the first one says `next()`. You can put in as many as you like.',
      ),
      fillserve('Only somebody with the right key may delete games. Write the guard.', `import express from 'express';
const app = express();

function guard(req, res, [[next|done]]) {
  if (req.get('x-key') !== process.env.KEY) {
    return res.status([[401|200]]).json({ error: 'Who are you?' });
  }
  [[next()|res.json({ ok: true })|return]];
}

app.get('/games', (req, res) => res.json(['Kapre – Duwende']));
app.delete('/games/:id', [[guard, |]](req, res) => res.sendStatus(204));

app.listen(3000);`, 'The key does not stand in the code, but in `process.env`. How to do it with real people instead of a key: that takes three classes, and it begins after the lab.', { style: true, env: { KEY: 'ube' }, asks: ['GET /games', 'DELETE /games/1', 'DELETE /games/1\nX-Key: ube'] }),
      note(
        'A note for the next one',
        'What a middleware finds out, the ones after it want to know. It simply writes it onto `req`, or into the drawer `res.locals`:',
        served(`import express from 'express';
const app = express();
const teams = { 1: 'Kapre', 2: 'Duwende' };

function loadTeam(req, res, next) {
  const name = teams[req.params.id];
  if (!name) return res.status(404).json({ error: 'No such team' });
  req.team = { id: Number(req.params.id), name };
  next();
}

app.get('/teams/:id', loadTeam, (req, res) => res.json(req.team));
app.get('/teams/:id/players', loadTeam, (req, res) => {
  res.json({ team: req.team.name, players: [] });
});

app.listen(3000);`, { asks: ['GET /teams/1', 'GET /teams/2/players', 'GET /teams/9/players'] }),
        raw('js', `function loadTeam(req, res, next) {
  const name = teams[req.params.id];
  if (!name) return res.status(404).json({ error: 'No such team' });
  req.team = { id: Number(req.params.id), name };
  next();
}

app.get('/teams/:id', loadTeam, (req, res) => res.json(req.team));
app.get('/teams/:id/players', loadTeam, …);`),
        'Looking for the team and saying 404 stands in **one** place now, and not in ten routes.',
      ),
      note(
        'The boss: errors',
        'Something will go wrong. If a function **throws**, or an `async` function breaks its promise, Express jumps over all the others, directly to the one middleware that has **four** parameters:',
        serve(`import express from 'express';
const app = express();

app.get('/throw', () => {
  throw new Error('The scoreboard is broken');
});
app.get('/later', async () => {
  await new Promise((ok) => setTimeout(ok, 50));
  throw new Error('Too late');
});

app.use((err, req, res, next) => {
  console.log('Boss:', err.message);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000);`, { asks: ['GET /throw', 'GET /later'], oops: true }),
        'Exactly four. Express counts them, and only so it knows that this one is the boss. He stands at the very end, below all routes.',
        'The reader gets a harmless sentence. The truth goes into the log. A message like “relation users does not exist” tells a stranger more about your house than you would like.',
        careful('In Express 4, a broken promise was not noticed, and the browser waited for ever. In old projects you will find a `try` and a `catch` in every route because of that. Since version 5 it works by itself.'),
      ),
      fillserve('Complete the last two of the row: one for addresses that do not exist, and the boss.', `import express from 'express';
const app = express();

app.get('/games', () => {
  throw Object.assign(new Error('The court is wet'), { status: 503 });
});

app.use((req, res) => {
  res.status([[404|500]]).json({ error: 'There is nothing here' });
});

app.use(([[err, req, res, next|req, res, next, err|err, req, res]]) => {
  res.status(err.status [[??|&&|=]] 500).json({ error: err.message });
});

app.listen(3000);`, 'With three parameters, Express believes that this is a normal middleware, and passes it by. Then the ugly page with the whole way through your code goes out to the world.', { asks: ['GET /nowhere', 'GET /games'], oops: true }),
      note(
        'Guards that you can buy',
        'Many middlewares have already been written:',
        table(['Name', 'Does'], ['`express.json()`', 'reads the body'], ['`express.static(\'public\')`', 'gives out files from a folder'], ['`helmet()`', 'sets headers that protect the page'], ['`cors()`', 'lets pages from other addresses in'], ['`morgan(\'dev\')`', 'writes down each request'], ['`rateLimit()`', 'slows down the ones who are too fast']),
        served(`import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';

const app = express();
app.use(helmet());
app.use(morgan('dev'));
app.use('/login', rateLimit({ windowMs: 60_000, limit: 2 }));
app.use(express.static('public'));

app.post('/login', (req, res) => res.sendStatus(204));
app.get('/games', (req, res) => res.json([]));

app.listen(3000);`, { files: { 'public/index.html': '<h1>Paliga</h1>', 'public/logo.svg': '<svg xmlns="http://www.w3.org/2000/svg"></svg>' }, asks: ['GET /', 'GET /logo.svg', 'GET /games', 'POST /login', 'POST /login', 'POST /login', 'wait 1m', 'POST /login'] }),
        'Tap on **all headers**: helmet has written about a dozen of them. And at the third login within a minute, somebody says stop.',
      ),
      note(
        'Who is asking? CORS',
        'Your page lies on `paliga.example`, your API on `api.paliga.example`. For the browser, these are two different houses. Before a script may read an answer from another house, the browser looks whether the server agrees:',
        served(`import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: 'https://paliga.example' }));
app.use(express.json());
app.post('/games', (req, res) => res.status(201).json(req.body));

app.listen(3000);`, { asks: ['POST /games\nOrigin: https://paliga.example\n\n{"home":"Kapre"}', 'OPTIONS /games\nOrigin: https://paliga.example\nAccess-Control-Request-Method: POST'] }),
        'The answer to the question is the header `Access-Control-Allow-Origin`. For anything that is not a simple request, the browser first sends **OPTIONS**, to be polite. That is why you sometimes see two requests, although you have written only one `fetch`.',
        'CORS protects the **people in the browser**, not your server. `curl` does not care about it at all.',
      ),
      pick('Your React page shows “blocked by CORS policy”. With curl, the same address works. What is wrong?', ['The server does not say that this page may read the answer', 'The server is switched off', 'curl is faster', 'React is not allowed to use fetch'], 'The answer has even arrived. But the browser does not show it to the script, because the permission is missing. The repair is on the **server**.'),
      order('In which order do they stand in `server.js`?', ['`helmet()`, `cors()`', '`morgan()`', '`express.json()`', 'The routes', 'The one for 404', 'The one with four parameters'], 'First what is for everybody, then the routes, then the ones who clean up. 404 is no error, by the way. It is simply the last window: nobody before has felt responsible.'),
    ],
    ['Middleware: (req, res, next). Answer, or next(), or throw.', 'The order in the file is the order of the windows.', 'use for all, use(path), or in the middle of one route.', 'What one has found out lies on `req` for the next ones.', 'The boss has four parameters, and stands at the very end.', 'The reader gets a harmless sentence, the log gets the truth.', 'CORS: the server allows, the browser obeys, curl does not care.'],
    [chain, pick('A route hangs. No error, no answer. What is the most common reason?', ['A middleware has forgotten next()', 'The port is wrong', 'JSON is broken', 'helmet is missing'], 'Every path through every function must end in an answer, in next(), or in an error. Also the path in the `if`.'), pick('How does Express know that a middleware is for errors?', ['It has four parameters', 'It is called errorHandler', 'It stands at the end', 'It uses res.status(500)'], 'It counts the parameters. So also write `next`, if you do not need it.'), status],
  ),
];
