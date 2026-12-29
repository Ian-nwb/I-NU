/** Advanced Web Programming, second part: who does what, checking what comes in, and a server to repair. */
import { answers, careful, fillserve, graph, lab, lesson, list, mend, note, one, order, pick, raw, serve, served, sort, table, type Maker } from './types.ts';

const layer: Maker = (r) => {
  const all = [
    ['`res.status(201).json(game)`', 'controller', 'Status numbers and JSON are the language of the web.'],
    ['`Number(req.params.id)`', 'controller', 'It takes the request apart.'],
    ['`if (home === away) throw new Conflict(…)`', 'service', 'That is a rule of the league, with or without the web.'],
    ['`if (game.status === "over") throw …`', 'service', 'A finished game may not be changed: a rule.'],
    ['`Game.find({ status: "live" })`', 'repository', 'That is a question to the database.'],
    ['`db.query("SELECT …")`', 'repository', 'Only this layer knows which database there is.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return pick(`${what}: where does this line belong?`, [right, ...['controller', 'service', 'repository'].filter((x) => x !== right)], why);
};
const coerced: Maker = (r) => {
  const all = [
    ['z.coerce.number()', '?page=', '0', 'An empty text becomes 0. So put `.min(1)` behind it.'],
    ['z.coerce.number()', '?page=2', '2', 'This is what it was made for.'],
    ['z.coerce.boolean()', '?live=false', 'true', 'Every text that is not empty is true. `z.stringbool()` understands “false”.'],
    ['z.stringbool()', '?live=false', 'false', 'It knows true, false, yes, no, on, off, 1 and 0.'],
  ] as const;
  const [schema, query, right, why] = one(r, all);
  return pick(`\`${schema}\` looks at \`${query}\`. What comes out?`, [right, ...['0', '2', 'true', 'false', 'an error'].filter((x) => x !== right).slice(0, 3)], why);
};
const fails: Maker = (r) => {
  const all = [
    ['name: z.string().min(1)', '{"name":""}', 'Zero letters are less than one.'],
    ['number: z.int().max(99)', '{"number":100}', 'It is one too many.'],
    ['number: z.int()', '{"number":"7"}', '"7" is a text. In JSON, somebody could have sent a number.'],
    ['position: z.enum(["guard", "center"])', '{"position":"Guard"}', 'Capital letters count.'],
    ['mail: z.email()', '{"mail":"joy@"}', 'Behind the @ something is missing.'],
  ] as const;
  const [schema, body, why] = one(r, all);
  const good: Record<string, string> = { name: '{"name":"Joy"}', number: '{"number":7}', position: '{"position":"guard"}', mail: '{"mail":"joy@paliga.example"}' };
  const right = good[schema.split(':')[0]!]!;
  return pick(`\`z.object({ ${schema} })\`. Which body is turned away?`, [body, right, right.replace('}', ',"x":1}')], `${why} Fields that nobody knows are simply dropped, that is no reason to turn it away.`);
};

/* ------------------------------------------------ the league, in memory */

const ERRORS = `export class NotFound extends Error {}
export class Conflict extends Error {}

const STATUS = new Map([[NotFound, 404], [Conflict, 409]]);

export function boss(err, req, res, next) {
  const status = STATUS.get(err.constructor) ?? err.status ?? 500;
  if (status >= 500) console.error(err);
  const error = status < 500 ? err.message : 'Something went wrong';
  res.status(status).json({ error });
}`;
const REPO = `const games = new Map();
let next = 1;

export const all = async () => [...games.values()];

export const byId = async (id) => games.get(id) ?? null;

export async function save(game) {
  const made = { ...game, id: game.id ?? next++ };
  games.set(made.id, made);
  return made;
}`;
const SERVICE = `import { Conflict, NotFound } from '../errors.js';
import * as repo from './repo.js';

export async function getGame(id) {
  const game = await repo.byId(id);
  if (!game) throw new NotFound('No such game');
  return game;
}

export async function newGame({ home, away }) {
  if (home === away) throw new Conflict('A team cannot play against itself');
  return repo.save({ home, away, points: [0, 0], status: 'planned' });
}

export async function startGame(id) {
  const game = await getGame(id);
  if (game.status !== 'planned') throw new Conflict('Too late for that');
  return repo.save({ ...game, status: 'live' });
}`;
const CONTROLLER = `import * as service from './service.js';

export async function create(req, res) {
  const game = await service.newGame(req.body);
  res.status(201).location(\`/games/\${game.id}\`).json(game);
}

export async function one(req, res) {
  res.json(await service.getGame(Number(req.params.id)));
}

export async function start(req, res) {
  res.json(await service.startGame(Number(req.params.id)));
}`;
const ROUTES = `import { Router } from 'express';
import * as c from './controller.js';

export const games = Router();

games.post('/', c.create);
games.get('/:id', c.one);
games.post('/:id/start', c.start);`;
const SERVER = `import express from 'express';
import { boss } from './errors.js';
import { games } from './games/routes.js';

const app = express();
app.use(express.json());
app.use('/games', games);
app.use(boss);

app.listen(3000);`;
const LEAGUE = { 'errors.js': ERRORS, 'games/repo.js': REPO, 'games/service.js': SERVICE, 'games/controller.js': CONTROLLER, 'games/routes.js': ROUTES };

/* ------------------------------------------------ last year's server */

const OLD = (): Record<string, string> => ({
  'data.js': `export const all = [
  { id: 1, home: 'Kapre', away: 'Duwende', day: 'today' },
  { id: 2, home: 'Tikbalang', away: 'Kapre', day: 'today' },
  { id: 3, home: 'Duwende', away: 'Manananggal', day: 'sunday' },
  { id: 4, home: 'Kapre', away: 'Manananggal', day: 'sunday' },
];`,
  'games.js': `import { Router } from 'express';
import { all } from './data.js';

export const games = Router();

games.get('/:id', (req, res) => {
  const game = all.find((g) => g.id === req.params.id);
  if (!game) res.status(404);
  else res.json(game);
});

games.get('/today', (req, res) => {
  res.json(all.filter((g) => g.day === 'today'));
});

games.get('/', (req, res) => {
  const page = req.query.page ?? 1;
  const from = (page - 1) * 2;
  res.json({ next: page + 1, games: all.slice(from, from + 2) });
});

games.post('/', (req, res) => {
  const game = { id: all.length + 1, ...req.body };
  all.push(game);
  res.json(game);
});`,
  'boss.js': `export function boss(err, req, res) {
  res.status(500).json({ error: err.stack });
}`,
});
const GOOD_GAMES = `import { Router } from 'express';
import { all } from './data.js';

export const games = Router();

games.get('/today', (req, res) => {
  res.json(all.filter((g) => g.day === 'today'));
});

games.get('/:id', (req, res) => {
  const game = all.find((g) => g.id === Number(req.params.id));
  if (!game) return res.status(404).json({ error: 'No such game' });
  res.json(game);
});

games.get('/', (req, res) => {
  const page = Number(req.query.page ?? 1);
  const from = (page - 1) * 2;
  res.json({ next: page + 1, games: all.slice(from, from + 2) });
});

games.post('/', (req, res) => {
  const { home, away } = req.body;
  const game = { id: all.length + 1, home, away };
  all.push(game);
  res.status(201).json(game);
});`;
const GOOD_SERVER = `import express from 'express';
import { boss } from './boss.js';
import { games } from './games.js';

const app = express();
app.use(express.json());
app.use('/games', games);
app.use(boss);

app.listen(3000);`;

export const WE2B = [
  /* ------------------------------------------------------------ 4 */
  lesson(
    'Counter, kitchen, fridge',
    'split a back end into layers, so that every rule stands in exactly one place',
    [
      note(
        'One function does it all',
        'Kapre has scored. Somebody taps on “+2”, and this route answers:',
        raw('js', `app.post('/games/:id/points', async (req, res) => {
  const id = Number(req.params.id);
  const { points } = req.body;
  if (![1, 2, 3].includes(points)) {
    return res.status(400).json({ error: 'Points?' });
  }
  const { rows: [game] } = await db.query(
    'SELECT * FROM games WHERE id = $1', [id]);
  if (!game) {
    return res.status(404).json({ error: 'No such game' });
  }
  if (game.status !== 'live') {
    return res.status(409).json({ error: 'Not live' });
  }
  await db.query('UPDATE games SET …', [points, id]);
  res.json(game);
});`),
        'It works. But three languages are mixed in it: the one of the **web** (`req`, `res`, 404), the **rules** of the league, and the one of the **database**.',
        'Next week, a scoreboard on the wall should send points as well, in another way. You copy the rule. And in March you change it, in one of the two places.',
      ),
      note(
        'Three people, three jobs',
        'In a carinderia, the one at the **counter** takes the order and brings the plate. The **cook** knows the recipes. And somebody has the key to the **fridge**. The cook never talks to the guests, and the counter never opens the fridge.',
        graph([['c', 'Controller', 0, 0, 'blue'], ['s', 'Service', 0, 1, 'gold'], ['r', 'Repository', 0, 2, 'db']], [['c', 's', 'please do this', 'both'], ['s', 'r', 'get, save', 'both']]),
        table(['Layer', 'Its question'], ['**controller**', 'What was asked, and how do I answer?'], ['**service**', 'What are the rules?'], ['**repository**', 'Where does it lie?']),
        'Each one only knows the next one below. Never the one above.',
      ),
      sort('Where does this line belong?', { controller: ['`res.status(201).json(game)`', '`Number(req.params.id)`'], service: ['`if (home === away) throw …`', '`if (game.status === "over") throw …`'], repository: ['`games.set(game.id, game)`', '`db.query("SELECT …")`'] }, 'Ask yourself: would this line still be there if there were no web? Then it is no controller. Would it still be there with another database? Then it is no repository.'),
      note(
        'The fridge',
        'The repository gets things out and puts them back. It has **no opinion** about them:',
        raw('js', REPO, { file: 'games/repo.js' }),
        'For now everything lies in memory. Why is there `async` in front, although nobody has to wait? Because tomorrow a real database will sit here, and that takes time. Then only this one file changes, and nobody else notices.',
      ),
      note(
        'The kitchen',
        'The service holds the rules. Read it aloud, it almost sounds like the rule book of the league:',
        raw('js', SERVICE, { file: 'games/service.js' }),
        'Look for what is **not** there: no `req`, no `res`, no 404. The kitchen does not know that there is a web. So the scoreboard on the wall can use the same functions.',
      ),
      note(
        'Errors with a name',
        'The service says **what** is wrong. Which number belongs to it, the boss knows. He is the only one who has to:',
        raw('js', ERRORS, { file: 'errors.js' }),
        '`class NotFound extends Error {}` is an empty class. All it has is its name, and the name is all we need.',
        'Everything that is not in the list is our own mistake: 500, a harmless sentence for the guest, and the whole truth for the log.',
      ),
      note(
        'The counter',
        'And now the controllers. Taking apart, handing over, answering. Two lines each:',
        raw('js', CONTROLLER, { file: 'games/controller.js' }),
        raw('js', ROUTES, { file: 'games/routes.js' }),
        'If a controller has an `if` in it, look twice. Mostly it is a rule that has got lost.',
      ),
      note(
        'All of them together',
        serve(SERVER, { files: LEAGUE, asks: ['POST /games {"home":"Kapre","away":"Duwende"}', 'POST /games/1/start', 'POST /games/1/start', 'GET /games/1', 'GET /games/9', 'POST /games {"home":"Kapre","away":"Kapre"}'] }),
        'Start the game twice: the second time, the rule says no. The service throws, the controller never gets a result, and the boss makes a 409 out of it. Nobody has written `try`.',
      ),
      fillserve('A game can also be cancelled, but only before it has started. Complete the function in the service.', `import { Conflict, NotFound } from '../errors.js';
import * as repo from './repo.js';

export async function getGame(id) {
  const game = await repo.byId(id);
  if (!game) throw new NotFound('No such game');
  return game;
}

export async function cancelGame(id) {
  const game = [[await getGame|getGame|await repo.byId]](id);
  if (game.status !== 'planned') {
    [[throw|return]] new Conflict('It has already started');
  }
  return repo.save({ [[...game, |]]status: 'cancelled' });
}`, 'Without `await` you hold a promise in your hand, and its `status` is undefined. With `return`, the error goes out as if it were a game, with 200. And without `...game`, a new game is saved that has no teams.', {
        file: 'games/service.js',
        files: {
          'server.js': SERVER,
          'errors.js': ERRORS,
          'games/repo.js': REPO.replace('new Map()', "new Map([\n  [1, { id: 1, home: 'Kapre', status: 'planned' }],\n  [2, { id: 2, home: 'Tikbalang', status: 'live' }],\n])").replace('next = 1', 'next = 3'),
          'games/routes.js': `import { Router } from 'express';
import { cancelGame } from './service.js';

export const games = Router();
games.post('/:id/cancel', async (req, res) => {
  res.json(await cancelGame(Number(req.params.id)));
});`,
        },
        asks: ['POST /games/1/cancel', 'POST /games/2/cancel', 'POST /games/9/cancel'],
      }),
      answers('Nobody in this chain says that something is missing. What comes back?', `import express from 'express';
const app = express();
const games = new Map([[1, { id: 1, home: 'Kapre' }]]);

const findGame = async (id) => games.get(id) ?? null;

app.get('/games/:id', async (req, res) => {
  const game = await findGame(Number(req.params.id));
  res.json(game);
});

app.listen(3000);`, 'GET /games/9', '200 null', ['404 {"error":"No such game"}', '500 {"error":"Something went wrong"}', 'no answer'], 'Everything is fine, says the server, and sends nothing. Then the page asks for `null.home` and crashes. So the service throws: **somebody** has to notice it.'),
      mend('Points! Write `addPoints` in the service. Only live games get points, and only teams that play in it.', `import { Conflict, NotFound } from '../errors.js';
import * as repo from './repo.js';

export async function getGame(id) {
  const game = await repo.byId(id);
  if (!game) throw new NotFound('No such game');
  return game;
}

// points: { "Kapre": 0, "Duwende": 0 }
export async function addPoints(id, team, more) {
  const game = await getGame(id);

  return repo.save(game);
}`, [
        ['POST /games/1/points {"team":"Kapre","points":2}', '200 {"id":1,"status":"live","points":{"Kapre":2,"Duwende":0}}'],
        ['POST /games/1/points {"team":"Kapre","points":3}', '200 {"id":1,"status":"live","points":{"Kapre":5,"Duwende":0}}'],
        ['POST /games/2/points {"team":"Tikbalang","points":2}', '409 {"error":"This game is not live"}'],
        ['POST /games/1/points {"team":"Tikbalang","points":2}', '404 {"error":"No such team in this game"}'],
        ['POST /games/9/points {"team":"Kapre","points":2}', '404 {"error":"No such game"}'],
      ], [["const game = await getGame(id);\n\n  return repo.save(game);", `const game = await getGame(id);
  if (game.status !== 'live') throw new Conflict('This game is not live');
  if (!(team in game.points)) throw new NotFound('No such team in this game');
  const points = { ...game.points, [team]: game.points[team] + more };
  return repo.save({ ...game, points });`]], ["First the two rules: `if (game.status !== 'live') throw new Conflict('This game is not live');`, and `team in game.points` tells you whether the team plays.", '`{ ...game.points, [team]: game.points[team] + more }` is a new object with one number changed.', 'In the end: `return repo.save({ ...game, points });`'], 'First everything that can go wrong, then the work. That is the order in nearly every service.', {
        file: 'games/service.js',
        files: {
          'server.js': SERVER,
          'errors.js': ERRORS,
          'games/repo.js': REPO.replace('new Map()', "new Map([\n  [1, { id: 1, status: 'live', points: { Kapre: 0, Duwende: 0 } }],\n  [2, { id: 2, status: 'over', points: { Kapre: 41, Tikbalang: 40 } }],\n])").replace('next = 1', 'next = 3'),
          'games/routes.js': `import { Router } from 'express';
import { addPoints } from './service.js';

export const games = Router();
games.post('/:id/points', async (req, res) => {
  const { team, points } = req.body;
  res.json(await addPoints(Number(req.params.id), team, points));
});`,
        },
      }),
      note(
        'A fridge of cardboard',
        'You want to test the rule, without a server and without a database. That works if the kitchen gets its fridge **handed in**, instead of fetching it:',
        raw('js', `const makeService = (repo) => ({
  async start(id) {
    const game = await repo.byId(id);
    if (game.status !== 'planned') {
      throw new Error('Too late for that');
    }
    return repo.save({ ...game, status: 'live' });
  },
});

// For the test: always the same game, nothing is saved.
const fake = {
  byId: async () => ({ id: 1, status: 'over' }),
  save: async (game) => game,
};

makeService(fake).start(1)
  .catch((e) => console.log(e.message));`, { out: 'Too late for that' }),
        'This has the big name **dependency injection**. In truth it is a parameter.',
      ),
      note(
        'What leaves the house',
        'In the database there is more than the guests should see. So before something goes out, somebody chooses what:',
        serve(`import express from 'express';
const app = express();
const joy = {
  id: 7, name: 'Joy', team: 'Kapre',
  phone: '0917 000 0001', passwordHash: '$argon2id$v=19$…',
};

const toPublic = ({ id, name, team }) => ({ id, name, team });

app.get('/raw/7', (req, res) => res.json(joy));
app.get('/players/7', (req, res) => res.json(toPublic(joy)));

app.listen(3000);`, { asks: ['GET /raw/7', 'GET /players/7'] }),
        'What goes over the line is often called a **DTO**, a data transfer object. Whoever has the browser open sees every field in it, also the ones that your page does not show.',
      ),
      answers('Somebody wants to do the same with a trick. What goes out?', `import express from 'express';
const app = express();
const joy = { id: 7, name: 'Joy', phone: '0917 000 0001', password: 'x' };

app.get('/players/7', (req, res) => {
  const { password, ...rest } = joy;
  res.json(rest);
});

app.listen(3000);`, 'GET /players/7', '200 {"id":7,"name":"Joy","phone":"0917 000 0001"}', ['200 {"id":7,"name":"Joy"}', '200 {"password":"x"}', '200 {}'], 'The password is gone, the phone number is not. Next month somebody adds `birthday`, and that goes out as well. Choose what may go **out**, not what has to stay in.'),
      note(
        'Folders',
        'One folder for each thing, not one for each layer. Whoever works on the games then works in **one** place:',
        raw('txt', `src/
  server.js        listens
  app.js           builds the app
  errors.js
  games/
    routes.js
    controller.js
    service.js
    repo.js
  players/
    …`),
        '`app.js` and `server.js` are two files, so that a test can take the app without a port being opened. You will be glad about that in class 15.',
        careful('For three routes, one file is enough. If a service only says `return repo.byId(id)` in every function, it is a cook who only carries things. Layers are a tool, not a religion.'),
      ),
      order('Somebody starts a game. Who works, in which order?', ['`express.json()` reads the body', 'The route calls the controller', 'The controller takes the number out of the address', 'The service looks whether that is allowed', 'The repository writes it down', 'The controller sends the JSON'], 'Down through the layers, and up again. If a rule says no in the middle, the way up is shorter: directly to the boss.'),
    ],
    ['Controller: takes the request apart and answers. No rules.', 'Service: the rules. No `req`, no `res`, no status numbers.', 'Repository: gets and saves. No opinion.', 'The service throws errors with names, and one middleware turns them into numbers.', 'Hand things in instead of fetching them, then you can test without a database.', 'Choose what goes out: `toPublic`.'],
    [
      layer,
      pick('The service throws `NotFound`. Who makes a 404 out of it?', ['The middleware for errors', 'The controller', 'The repository', 'The browser'], 'In one place, for all routes.'),
      pick('Your league moves from MongoDB to PostgreSQL. Which files change?', ['The repositories', 'The services', 'The controllers', 'All of them'], 'That is what the layers are for.'),
      pick('A script at night should finish all old games. It has no `req` and no `res`. What can it use?', ['The service', 'The controller', 'The routes', 'Nothing, copy the code'], 'The kitchen does not care who orders.'),
      answers('What comes back?', `import express from 'express';
const app = express();
class Conflict extends Error {}

app.post('/start', async () => {
  throw new Conflict('Too late');
});
app.use((err, req, res, next) => {
  const status = err instanceof Conflict ? 409 : 500;
  res.status(status).json({ error: err.message });
});

app.listen(3000);`, 'POST /start', '409 {"error":"Too late"}', ['500 {"error":"Too late"}', '404 Cannot POST /start', 'no answer'], 'Express 5 waits for the promise, and gives the error to the boss.'),
    ],
  ),

  /* ------------------------------------------------------------ 5 */
  lesson(
    'Never trust a form',
    'describe what may come in, and turn everything else away politely',
    [
      note(
        'What people send',
        'Your page has a beautiful form with `required` and a red star. But a request does not have to come from your page. Look at what this server believes:',
        serve(`import express from 'express';
const app = express();
app.use(express.json());
const players = [];

app.post('/players', (req, res) => {
  players.push(req.body);
  res.status(201).json(req.body);
});
app.get('/names', (req, res) => {
  res.json(players.map((p) => p.name.toUpperCase()));
});

app.listen(3000);`, { asks: ['POST /players {"name":"Joy","number":7}', 'GET /names', 'POST /players {"number":"seven"}', 'POST /players {"name":["a","b"],"number":-3}', 'GET /names'], oops: true }),
        'The nonsense was sent at two, and accepted. The crash comes later, somewhere else, for somebody who has done nothing wrong. That is the worst thing about bad data: **it does not hurt where it comes in**.',
      ),
      note(
        'By hand',
        'You could check everything yourself:',
        raw('js', `const wrong = {};
if (typeof body.name !== 'string' || !body.name.trim()) {
  wrong.name = 'A name, please';
} else if (body.name.length > 40) {
  wrong.name = 'That is too long';
}
if (!Number.isInteger(body.number)
  || body.number < 0 || body.number > 99) {
  wrong.number = 'A number from 0 to 99';
}`),
        'Two fields, ten lines. With fifteen fields nobody reads this anymore, and somebody forgets one. Better: do not write down **how** to check, but **what** you want.',
      ),
      note(
        'Zod',
        'A **schema** is a description. `npm install zod`, and then:',
        serve(`import express from 'express';
import { z } from 'zod';
const app = express();
app.use(express.json());

const Player = z.object({
  name: z.string().trim().min(1).max(40),
  number: z.int().min(0).max(99),
  position: z.enum(['guard', 'forward', 'center']).optional(),
});

app.post('/players', (req, res) => {
  const got = Player.safeParse(req.body);
  if (!got.success) {
    const fields = z.flattenError(got.error).fieldErrors;
    return res.status(400).json({ error: 'Please check this', fields });
  }
  res.status(201).json(got.data);
});

app.listen(3000);`, { asks: ['POST /players {"name":"  Joy ","number":7}', 'POST /players {"name":"","number":100}', 'POST /players {"number":"7","position":"boss"}', 'POST /players {"name":"Joy","number":7,"admin":true}'] }),
        '`safeParse` gives back either `data` or `error`, and never throws. In `data` everything is clean: the blanks around the name are gone. And look at the last request: `admin` was not in the description, so it is **dropped**.',
        '`fields` is made for the page: it can write each message below the right field.',
      ),
      fillserve('Complete the schema for a new team. The name is needed, the coach is not, and there are at most twelve players.', `import express from 'express';
import { z } from 'zod';
const app = express();
app.use(express.json());

const Team = z.[[object|array|string]]({
  name: z.string().min(2),
  coach: z.string()[[.optional()|.min(0)]],
  players: z.array(z.string()).[[max|min|length]](12),
});

app.post('/teams', (req, res) => {
  const got = Team.[[safeParse|parse]](req.body);
  if (!got.success) return res.status(400).json(z.flattenError(got.error).fieldErrors);
  res.status(201).json(got.data);
});

app.listen(3000);`, '`parse` gives back the data itself, and throws when something is wrong. `got.success` is then always undefined.', { asks: ['POST /teams {"name":"Kapre","players":["Joy","Marco"]}', 'POST /teams {"name":"K","players":[]}'] }),
      note(
        'A middleware out of it',
        'Eight routes, eight times the same `if`? No. We write a function that **makes** a middleware:',
        raw('js', `export const body = (schema) => (req, res, next) => {
  const got = schema.safeParse(req.body);
  if (!got.success) {
    const fields = z.flattenError(got.error).fieldErrors;
    return res.status(400).json({ error: 'Please check this', fields });
  }
  req.body = got.data;
  next();
};`, { file: 'valid.js' }),
        raw('js', `games.post('/', body(NewGame), c.create);
players.post('/', body(Player), c.create);`),
        'Now you see in the list of routes what each one wants. And the controller gets data that is always right. It never has to ask again.',
        careful('In Express 5, `req.query` can be read, but not written. `req.query = got.data` fails with an error. For the query, put the clean data somewhere else: `res.locals.query = got.data`.'),
      ),
      note(
        'Numbers in the address',
        'From the address, everything comes as text. `z.coerce` turns it into what you want first, and then checks:',
        serve(`import express from 'express';
import { z } from 'zod';
const app = express();

const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  live: z.coerce.boolean().optional(),
  open: z.stringbool().optional(),
});

app.get('/games', (req, res) => {
  const got = Query.safeParse(req.query);
  res.json(got.success ? got.data : z.flattenError(got.error).fieldErrors);
});

app.listen(3000);`, { asks: ['GET /games', 'GET /games?page=3', 'GET /games?page=banana', 'GET /games?page=', 'GET /games?live=false', 'GET /games?open=false'] }),
        'Two traps. An empty text becomes **0**, so say `min(1)`. And `coerce.boolean()` asks: is there anything? “false” is something, so it is **true**. `stringbool()` really reads the word.',
      ),
      answers('Somebody wants page zero point five. What comes back?', `import express from 'express';
import { z } from 'zod';
const app = express();
const Page = z.coerce.number().int().min(1);

app.get('/games', (req, res) => {
  const got = Page.safeParse(req.query.page);
  if (!got.success) return res.status(400).json({ error: 'page?' });
  res.json({ skip: (got.data - 1) * 20 });
});

app.listen(3000);`, 'GET /games?page=0.5', '400 {"error":"page?"}', ['200 {"skip":-10}', '200 {"skip":0}', '500 Error'], 'Without the check, the database would have been asked to skip minus ten games. Databases do not like that.'),
      note(
        'One field too many',
        'This is one of the oldest holes in the web. It even has a name, **mass assignment**. The page has a form for the nickname. But who says that only the nickname comes?',
        serve(`import express from 'express';
import { z } from 'zod';
const app = express();
app.use(express.json());
const joy = { id: 7, nick: 'Joy', role: 'player' };
const ben = { id: 8, nick: 'Ben', role: 'player' };

app.patch('/open', (req, res) => {
  Object.assign(joy, req.body);
  res.json(joy);
});

const Change = z.strictObject({ nick: z.string().min(1).max(20) });
app.patch('/closed', (req, res) => {
  const got = Change.safeParse(req.body);
  if (!got.success) return res.status(400).json(z.flattenError(got.error));
  res.json({ ...ben, ...got.data });
});

app.listen(3000);`, { asks: ['PATCH /open {"nick":"Joyful"}', 'PATCH /open {"role":"admin"}', 'PATCH /closed {"nick":"Benji"}', 'PATCH /closed {"role":"admin"}'] }),
        '`z.object` drops unknown fields silently, `z.strictObject` complains. Both are fine. Putting `req.body` directly into your data is not.',
      ),
      answers('What is stored now?', `import express from 'express';
import { z } from 'zod';
const app = express();
app.use(express.json());
const Player = z.object({ name: z.string(), number: z.int() });

app.post('/players', (req, res) => {
  const data = Player.parse(req.body);
  res.status(201).json({ role: 'player', ...data });
});

app.listen(3000);`, 'POST /players {"name":"Joy","number":7,"role":"admin"}', '201 {"role":"player","name":"Joy","number":7}', ['201 {"role":"admin","name":"Joy","number":7}', '400 {"error":"role"}', '500 ZodError'], '`role` was not in the description, so it never got in. With `...req.body` instead of `...data`, we would have a new admin.'),
      note(
        'Two fields together',
        'Some rules look at more than one field. For that there is `refine`:',
        serve(`import { z } from 'zod';

const NewGame = z.object({
  home: z.string(),
  away: z.string(),
  at: z.iso.datetime(),
}).refine((g) => g.home !== g.away, {
  path: ['away'],
  error: 'A team cannot play against itself',
});

const got = NewGame.safeParse({
  home: 'Kapre', away: 'Kapre', at: '2026-12-30T08:00:00Z',
});
console.log(got.error.issues[0].message);
console.log(got.error.issues[0].path);`),
        'Now the border between the two is important. The schema only looks at **what was sent**. Whether there is a team with this name, only the database knows. That is a question for the service.',
      ),
      sort('Who finds this out?', { 'the schema': ['The number is negative', 'The mail has no @', 'The end is before the beginning', 'The name has 500 letters'], 'the service': ['The number 7 is already taken in this team', 'The game is already over', 'There is no team with this id'] }, 'If you can see it on the paper that was handed in, it is for the schema. If you have to go and look in the cabinet, it is for the service.'),
      note(
        'Too big, too deep, too much',
        'A name with ten million letters is also a text. Everything that comes in needs an upper limit, also the whole body:',
        serve(`import express from 'express';
const app = express();
app.use(express.json({ limit: '50b' }));

app.post('/players', (req, res) => res.sendStatus(201));
app.use((err, req, res, next) => {
  res.status(err.status ?? 500).json({ error: err.type });
});

app.listen(3000);`, { asks: ['POST /players {"name":"Joy"}', 'POST /players {"name":"Joooooooooooooooooooooooooooooooooooooooooooooy"}', 'POST /players {"name":"Joy"'] }),
        'Without a word from you, the limit is 100 kilobytes. For most routes, much less is enough. And broken JSON never even reaches your route: 400, said by `express.json()` itself.',
        list('Texts: `.max(…)`', 'Lists: `.max(…)`, otherwise somebody orders a million things', 'Pages: at most 50 or 100 per page, whatever is asked for'),
      ),
      note(
        'One shape for all errors',
        'Whoever writes the page wants to handle errors **once**. So all of them should look the same. There is even a standard, RFC 9457:',
        raw('txt', `HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{
  "title": "Please check this",
  "status": 400,
  "detail": "Two fields are wrong",
  "errors": {
    "name": ["Too short"]
  }
}`),
        'You do not have to take exactly this one. But decide on **one**, and keep to it. The worst API is the one that says `error` here, `message` there, and `msg` on Fridays.',
        'And in TypeScript, you get the type for free: `type Player = z.infer<typeof Player>`. One description, checked while you type and while it runs.',
      ),
      mend('A new route for the trainer: he can sign up for a training. Write the schema. `day` is one of `sat` and `sun`, `players` a whole number from 5 to 12, and `note` may be missing, but has at most 20 letters.', `import express from 'express';
import { z } from 'zod';
const app = express();
app.use(express.json());

const Training = z.object({

});

app.post('/trainings', (req, res) => {
  const got = Training.safeParse(req.body);
  if (!got.success) {
    const wrong = Object.keys(z.flattenError(got.error).fieldErrors);
    return res.status(400).json({ wrong });
  }
  res.status(201).json(got.data);
});

app.listen(3000);`, [
        ['POST /trainings {"day":"sat","players":8}', '201 {"day":"sat","players":8}'],
        ['POST /trainings {"day":"sun","players":12,"note":"Bring water","role":"admin"}', '201 {"day":"sun","players":12,"note":"Bring water"}'],
        ['POST /trainings {"day":"mon","players":8}', '400 {"wrong":["day"]}'],
        ['POST /trainings {"day":"sat","players":4}', '400 {"wrong":["players"]}'],
        ['POST /trainings {"day":"sat","players":7.5}', '400 {"wrong":["players"]}'],
        ['POST /trainings {"day":"sat","players":13}', '400 {"wrong":["players"]}'],
        ['POST /trainings {"day":"sat","players":8,"note":"This is much too long for it"}', '400 {"wrong":["note"]}'],
      ], [['z.object({\n\n});', "z.object({\n  day: z.enum(['sat', 'sun']),\n  players: z.int().min(5).max(12),\n  note: z.string().max(20).optional(),\n});"]], ["A choice between fixed words is `z.enum(['sat', 'sun'])`.", 'A whole number is `z.int()`, and behind it come `.min(5)` and `.max(12)`.', 'What may be missing gets `.optional()` at the end.'], 'Three lines, seven cases. Send a few of your own and try to get something past it.'),
    ],
    ['The page helps people. The server checks. Both, always.', 'Describe with a schema what you want, instead of checking field by field.', '`safeParse`: `success`, then `data` or `error`.', 'From the address everything is text: `z.coerce.number().min(1)`, and `stringbool` for yes and no.', 'Never `Object.assign(thing, req.body)`. Only what the schema has let through.', 'What was sent: schema. What is there: service.', 'Upper limits for everything, and one shape for all errors.'],
    [
      coerced,
      fails,
      pick('Your React form already checks everything. Why check again on the server?', ['A request does not have to come from your page', 'The server is faster at it', 'React sometimes makes mistakes', 'Otherwise CORS blocks it'], 'One line of `curl`, and your form was never there.'),
      pick('Somebody sends broken JSON. Which number comes back from `express.json()`?', ['400', '422', '500', '200'], 'The one who has sent it has made the mistake, so it begins with a 4.'),
      pick('“There is already a player with the number 7.” Where is that checked?', ['In the service', 'In the schema', 'In the browser', 'In the router'], 'The schema only sees the request, not the other players.'),
    ],
  ),

  /* -------------------------------------------------------- Lab 1 */
  lab(
    'Last year’s server',
    'Last summer, somebody’s cousin has written the server of the league in one night. It has run for a whole season. Now it is yours, together with all the complaints.',
    note(
      'The box of complaints',
      'Kuya Dado hands you a stick with three files, and a sheet of paper. He says: “It works. Mostly.”',
      list('“When I look for a game that does not exist, the page turns and turns.”', '“The list of today’s games says that there is no such game.”', '“After page 1 comes page 11.”', '“I have added a game. Now there is one without any teams.”', '“I mistyped an address, and suddenly I saw the folders of your computer.”', '“Somebody has entered a game with the number 1, and now the old one is gone.”'),
      'Do not start typing. First find out for each complaint **what is really going on**.',
      served(`import express from 'express';
import { boss } from './boss.js';
import { games } from './games.js';

const app = express();
app.use('/games', games);
app.use(boss);
app.use(express.json());

app.listen(3000);`, {
        files: OLD(),
        asks: ['GET /games/99', 'GET /games/today', 'GET /games?page=1', 'POST /games {"home":"Kapre","away":"Duwende"}', 'GET /gmaes'],
        oops: true,
      }),
      'Try all five. Not one of them does what it should.',
    ),
    order('You get a complaint. What do you do, in which order?', ['Send the same request yourself', 'Read the status and the body of the answer', 'Look into the console of the server', 'Find the line that has answered', 'Change one thing', 'Send the same request once more'], 'The first step and the last one are the same. If you cannot repeat a mistake, you will never know whether you have repaired it.'),
    pick('“After page 1 comes page 11.” You read `const page = req.query.page ?? 1;` and below it `next: page + 1`. What is going on?', ['`page` is a text, so + sticks them together', '`??` returns true', 'The list is sorted the wrong way', 'Express counts pages from 10'], 'And without `?page=`, it even works, because then `page` is the number 1. Mistakes that only appear sometimes are the nicest ones.', raw('js', `const page = req.query.page ?? 1;
res.json({ next: page + 1 });`)),
    mend('Start with `server.js`. Something about the order is wrong: a new game has to come in, and addresses that nobody knows should be answered with JSON.', `import express from 'express';
import { boss } from './boss.js';
import { games } from './games.js';

const app = express();
app.use('/games', games);
app.use(boss);
app.use(express.json());

app.listen(3000);`, [
      ['POST /games {"home":"Kapre","away":"Duwende"}', '201 {"id":5,"home":"Kapre","away":"Duwende"}'],
      ['GET /nothing', '404 {"error":"There is nothing here"}'],
      ['GET /games/2', '200 {"id":2,"home":"Tikbalang","away":"Kapre","day":"today"}'],
    ], `import express from 'express';
import { boss } from './boss.js';
import { games } from './games.js';

const app = express();
app.use(express.json());
app.use('/games', games);
app.use((req, res) => {
  res.status(404).json({ error: 'There is nothing here' });
});
app.use(boss);

app.listen(3000);`, ['`express.json()` fills `req.body`. So it has to stand above everybody who wants to read it.', 'For unknown addresses: a middleware without a path, below the routes and above the boss.', "`app.use((req, res) => res.status(404).json({ error: 'There is nothing here' }));`"], 'First what is for everybody, then the routes, then 404, then the boss.', { files: { ...OLD(), 'games.js': GOOD_GAMES } }),
    mend('Now `games.js`. Four complaints live in here. Repair them one by one, and run it in between.', OLD()['games.js']!, [
      ['GET /games/1', '200 {"id":1,"home":"Kapre","away":"Duwende","day":"today"}'],
      ['GET /games/99', '404 {"error":"No such game"}'],
      ['GET /games/today', '200 [{"id":1,"home":"Kapre","away":"Duwende","day":"today"},{"id":2,"home":"Tikbalang","away":"Kapre","day":"today"}]'],
      ['GET /games?page=2', '200 {"next":3,"games":[{"id":3,"home":"Duwende","away":"Manananggal","day":"sunday"},{"id":4,"home":"Kapre","away":"Manananggal","day":"sunday"}]}'],
      ['POST /games {"id":1,"home":"Kapre","away":"Duwende"}', '201 {"id":5,"home":"Kapre","away":"Duwende"}'],
    ], GOOD_GAMES, ['`req.params.id` and `req.query.page` are texts. `Number(…)` helps in both places.', '`res.status(404)` alone sends nothing. And whoever answers early also leaves early: `return`.', '`/today` fits `/:id`. So it has to stand above it.', 'In `{ id: 5, ...req.body }`, the later one wins. Take `home` and `away` out of the body by name, and say 201.'], 'Text instead of number, no answer, wrong order, trusting the body. These four make up half of all mistakes in young servers.', { file: 'games.js', files: { ...OLD(), 'server.js': GOOD_SERVER } }),
    pick('Now the one with the folders of the computer. Why did the stranger see them?', ['The error goes out together with its `stack`', 'Express always shows them', 'The port was open', 'He had guessed the password'], 'The stack is for you, and it belongs into the console. The names of folders, packages and tables are a map for burglars.'),
    mend('The last file: `boss.js`. At the moment Express does not even recognize him as the boss. Our own mistakes should be 500 and harmless, and the ones with a `status` below 500 may say what they are.', OLD()['boss.js']!, [
      ['GET /broken', '500 {"error":"Something went wrong"}'],
      ['GET /wet', '409 {"error":"The court is wet"}'],
      ['POST /games {"home":', '400 …'],
    ], `export function boss(err, req, res, next) {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  const error = status < 500 ? err.message : 'Something went wrong';
  res.status(status).json({ error });
}`, ['Express counts: a middleware for errors has **four** parameters.', '`err.status ?? 500` takes the number of the error, if it has one.', "Only show `err.message` if the status is below 500. Otherwise: 'Something went wrong'."], 'The guest gets a sentence, the console gets the truth.', {
      file: 'boss.js',
      files: {
        'server.js': `import express from 'express';
import { boss } from './boss.js';

const app = express();
app.use(express.json());
app.get('/broken', () => {
  throw new Error('Cannot open /home/dado/liga/secret.db');
});
app.get('/wet', () => {
  throw Object.assign(new Error('The court is wet'), { status: 409 });
});
app.use(boss);

app.listen(3000);`,
      },
      oops: true,
    }),
    note(
      'All of them again',
      'The same server, repaired. Go through the list of complaints, and cross them out:',
      served(GOOD_SERVER, {
        files: { 'games.js': GOOD_GAMES, 'data.js': OLD()['data.js']!, 'boss.js': `export function boss(err, req, res, next) {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  const error = status < 500 ? err.message : 'Something went wrong';
  res.status(status).json({ error });
}` },
        asks: ['GET /games/99', 'GET /games/today', 'GET /games?page=1', 'POST /games {"id":1,"home":"Kapre","away":"Duwende"}', 'GET /games/1', 'POST /games {"home":'],
      }),
      'Kuya Dado nods. “I said that it works.”',
      careful('One thing is still open: `POST /games {"home":[1,2]}` is accepted. You know since class 5 what is missing here. Look at what else you can get past it.'),
    ),
  ),
];
