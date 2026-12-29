/** Advanced Web Programming, fourth part: MongoDB, Mongoose, and documents that know each other. */
import { answers, asksdb, careful, cli, fillmongo, fillserve, lesson, list, mend, mongo, mongosh, note, one, order, pick, raw, serve, served, sort, table, value, type Maker } from './types.ts';
import { PALIGA } from './paliga.ts';

const LIGA = { docs: PALIGA };
const id = (n: number) => `66f0c0de00000000000000${String(n).padStart(2, '0')}`;

const same: Maker = (r) => {
  const all = [
    ['{ points: { $gte: 60 } }', 'points >= 60', 'gte is “greater than or equal”.'],
    ['{ team: { $in: ["Kapre", "Duwende"] } }', "team IN ('Kapre', 'Duwende')", 'One of the list is enough.'],
    ['{ team: "Kapre", points: { $lt: 50 } }', "team = 'Kapre' AND points < 50", 'Two fields next to each other mean and.'],
    ['{ $or: [{ number: 7 }, { points: { $gt: 60 } }] }', 'number = 7 OR points > 60', 'For or, you need a list.'],
    ['{ team: { $ne: "Kapre" } }', "team <> 'Kapre'", 'ne is “not equal”.'],
  ] as const;
  const [ask, right, why] = one(r, all);
  return pick(`\`db.players.find(${ask})\`. What would be the WHERE in SQL?`, [`\`${right}\``, ...all.map((x) => `\`${x[1]}\``).filter((x) => x !== `\`${right}\``).slice(0, 3)], why);
};
const change: Maker = (r) => {
  const [a, b] = [one(r, [10, 12, 20]), one(r, [2, 3])];
  const all = [
    [`{ $inc: { points: ${b} } }`, String(a + b), '`$inc` counts on from what is there.'],
    [`{ $set: { points: ${b} } }`, String(b), '`$set` writes over what is there.'],
    [`{ $max: { points: ${b} } }`, String(a), '`$max` only writes if the new number is bigger.'],
    [`{ $mul: { points: ${b} } }`, String(a * b), '`$mul` multiplies.'],
  ] as const;
  const [what, right, why] = one(r, all);
  return value(`A document has \`points: ${a}\`. Then comes \`updateOne({ _id: 1 }, ${what})\`. How many points are there now?`, right, why);
};
const looks: Maker = (r) => {
  const n = one(r, [50_000, 200_000, 1_000_000]);
  const hit = one(r, [12, 40, 90]);
  const by = r() < 0.5;
  return pick(`There are ${n.toLocaleString('en')} games, and ${hit} of them belong to Kapre. The index is \`{ ${by ? 'home' : 'at'}: 1 }\`. You search with \`{ home: "Kapre" }\`. How many documents does MongoDB look at?`, by ? [String(hit), n.toLocaleString('en'), '1', String(hit * 2)] : [n.toLocaleString('en'), String(hit), '1', String(hit * 2)], by ? 'The index leads directly to them.' : 'An index by date does not help with a team. So it goes through everything: COLLSCAN.');
};

/* ---------------------------------------------------- with Mongoose */

const GAME = `import mongoose from 'mongoose';

const game = new mongoose.Schema({
  home: { type: String, required: true, trim: true },
  away: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['planned', 'live', 'over'],
    default: 'planned',
  },
  points: {
    home: { type: Number, default: 0, min: 0 },
    away: { type: Number, default: 0, min: 0 },
  },
  at: Date,
}, { timestamps: true });

export const Game = mongoose.model('Game', game);`;
const SMALL = `import mongoose from 'mongoose';

export const Game = mongoose.model('Game', new mongoose.Schema({
  home: { type: String, required: true },
  away: { type: String, required: true },
  status: { type: String, enum: ['planned', 'live', 'over'], default: 'planned' },
  at: Date,
}, { versionKey: false }));`;
const DOCS = {
  games: [
    { _id: id(1), home: 'Kapre', away: 'Duwende', status: 'over', at: '2026-12-05T10:00:00Z' },
    { _id: id(2), home: 'Tikbalang', away: 'Kapre', status: 'live', at: '2026-12-29T10:00:00Z' },
  ],
};
const PLAYER = `import mongoose from 'mongoose';

export const Player = mongoose.model('Player', new mongoose.Schema({
  name: String,
  password: String,
}));`;
/** Teams and players that point at them. */
const TEAMS = {
  teams: [
    { _id: id(11), name: 'Kapre', coach: 'Kuya Dado' },
    { _id: id(12), name: 'Duwende', coach: 'Ate Beth' },
  ],
  players: [
    { _id: id(21), name: 'Joy', number: 7, team: id(11) },
    { _id: id(22), name: 'Marco', number: 12, team: id(11) },
    { _id: id(23), name: 'Dino', number: 3, team: id(12) },
  ],
};
const MODELS = `import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const Team = model('Team', new Schema({
  name: String,
  coach: String,
}));
export const Player = model('Player', new Schema({
  name: String,
  number: Number,
  team: { type: Schema.Types.ObjectId, ref: 'Team' },
}));`;

export const WE2D = [
  /* ------------------------------------------------------------ 9 */
  lesson(
    'A drawer full of documents',
    'store documents in MongoDB, find and change them, and give them a shape with Mongoose',
    [
      note(
        'No table',
        'In Database Systems, everything had to fit into tables: a game here, its points there, and a join in between. **MongoDB** does it differently. It stores a game the way your program sees it, as **one document**:',
        mongo('db.games.findOne()', LIGA),
        table(['SQL', 'MongoDB'], ['table', '**collection**'], ['row', '**document**'], ['column', '**field**'], ['primary key', '`_id`, always there'], ['join', 'mostly not needed, because it already lies inside']),
        'Nobody has said before which fields a game has. The next one may look different. That is wonderful on Monday, when you are building. And terrible in a year, when half of the games have `points` and the others `score`. Keep that in mind, we will come back to it.',
      ),
      note(
        'Asking',
        'A question is a document as well: **show me all that look like this one**. The second document says which fields you want to see:',
        mongo(`db.games.find({ court: 'Plaza', status: 'over' }, { home: 1, _id: 0 })
db.players.find({ points: { $gte: 60 } }, { name: 1, points: 1, _id: 0 }).sort({ points: -1 })
db.games.countDocuments({ 'points.home': { $gt: 47 } })`, LIGA),
        'With a dot you reach into the document, and then the name needs quotes. For everything that is more than “is equal”, there are words with a dollar sign:',
        table(['MongoDB', 'SQL'], ['`$gt` `$gte` `$lt` `$lte`', '> >= < <='], ['`$ne`', '<>'], ['`$in: [a, b]`', 'IN (a, b)'], ['`$or: [{…}, {…}]`', 'OR'], ['`$exists: true`', 'the field is there at all']),
        'Normally `_id` is a long number, drawn by chance. Here it is short, so that it fits on your phone.',
      ),
      asksdb("db.players.find({ plays: 'guard' }, { name: 1, _id: 0 })", "[\n  { name: 'Joy' },\n  { name: 'Dino' },\n  { name: 'Ana' }\n]", ["[ { name: 'Joy' }, { name: 'Dino' } ]", '[]', "TypeError: plays is a list"], 'Ana plays `[ "guard", "forward" ]`. If a field is a list, it fits as soon as **one** of its entries fits. In SQL, you would need a second table for that.', LIGA, 'Every player has a list `plays`. Who comes back?'),
      fillmongo('Everybody from Kapre or Tikbalang with more than 50 points, the best one first. Complete the question.', `db.players.find(
  { team: { [[$in|$or|$all]]: ['Kapre', 'Tikbalang'] }, points: { [[$gt|$lt]]: 50 } },
  { name: 1, points: 1, _id: 0 },
).sort({ points: [[-1|1]] })`, '`$in` belongs to one field, `$or` to whole conditions. And −1 means from big to small.', LIGA),
      note(
        'Changing',
        'The first document says **which ones**, the second one says **what** should happen:',
        mongo(`db.players.updateOne({ name: 'Joy' }, { $inc: { points: 3 } })
db.players.updateMany({ team: 'Kapre' }, { $set: { captain: false } })
db.players.updateOne({ name: 'Joy' }, { $set: { captain: true }, $push: { plays: 'forward' } })
db.players.findOne({ name: 'Joy' })`, LIGA),
        table(['Word', 'Does'], ['`$set`', 'writes a field, or makes it'], ['`$unset`', 'throws a field away'], ['`$inc`', 'counts on, also backwards with −1'], ['`$push` `$pull`', 'puts something into a list, takes it out']),
        careful('`matchedCount: 0` is no error. Then simply nobody was found, and nothing has happened. Whoever does not look at it believes that he has saved something.'),
      ),
      cli('Now you. The game with the number 8 begins: its `status` becomes `live`, and it gets `points` with 0 for both. Then the home team scores a three. And Bea finally gets a nickname, `Kidlat`, in the field `nick`.', mongosh({
        docs: PALIGA,
        goals: [
          ['Game 8 is live', 'db.games.find({ _id: 8 })', "status: 'live'"],
          ['Game 8 stands at 3 to 0', 'db.games.find({ _id: 8 })', 'points: \\{ home: 3, away: 0 \\}'],
          ['Bea is called Kidlat', "db.players.find({ name: 'Bea' })", "nick: 'Kidlat'"],
          ['Nobody else was changed', "db.players.countDocuments({ nick: 'Kidlat' })", '^[01]$'],
        ],
        way: `db.games.updateOne({ _id: 8 }, { $set: { status: 'live', points: { home: 0, away: 0 } } })
db.games.updateOne({ _id: 8 }, { $inc: { 'points.home': 3 } })
db.players.updateOne({ name: 'Bea' }, { $set: { nick: 'Kidlat' } })`,
      }), 'First ask with `find`, then change with the same filter. So you never change more than you have seen.'),
      note(
        'A shape after all',
        'Freedom is nice, but somebody has to say what a game is. In MongoDB this somebody is your **program**, with the package Mongoose:',
        raw('js', GAME, { file: 'game.js' }),
        list('`required`, `enum`, `min`: whatever does not fit is not saved', '`default`: what stands there if nobody says anything', '`trim`, `Date`, `Number`: it is brought into the right form', '`timestamps`: `createdAt` and `updatedAt`, for free'),
        '`mongoose.model(\'Game\', …)` looks for the collection `games`: small letters, plural. That happens by itself, and every beginner has once searched for an hour because of it.',
      ),
      note(
        'With Express',
        serve(`import express from 'express';
import mongoose from 'mongoose';
import { Game } from './game.js';

const app = express();
app.use(express.json());

app.get('/games', async (req, res) => {
  res.json(await Game.find().sort({ at: -1 }).limit(20));
});
app.get('/games/:id', async (req, res) => {
  const game = await Game.findById(req.params.id);
  if (!game) return res.status(404).json({ error: 'No such game' });
  res.json(game);
});
app.post('/games', async (req, res) => {
  const { home, away, at } = req.body;
  const game = await Game.create({ home, away, at });
  res.status(201).json(game);
});

await mongoose.connect(process.env.MONGO_URL);
app.listen(3000);`, { files: { 'game.js': GAME }, env: { MONGO_URL: 'mongodb://localhost/paliga' }, docs: DOCS, asks: ['GET /games', `GET /games/${id(1)}`, 'POST /games {"home":" Manananggal ","away":"Duwende"}', 'GET /games'] }),
        'First connect, then listen. Otherwise the first guests arrive while the drawer is still locked. And look at what comes back from POST: the blanks are gone, and `status` and `points` are there, although nobody has sent them.',
      ),
      note(
        'Three errors, three numbers',
        'Mongoose throws errors with names. So the boss at the end of the row can tell them apart:',
        serve(`import express from 'express';
import mongoose from 'mongoose';
import { Game } from './game.js';

const app = express();
app.use(express.json());
app.get('/games/:id', async (req, res) => res.json(await Game.findById(req.params.id)));
app.post('/games', async (req, res) => res.status(201).json(await Game.create(req.body)));

app.use((err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(404).json({ error: 'No such game' });
  }
  if (err.name === 'ValidationError') {
    const fields = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: 'Please check this', fields });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'That already exists' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, { files: { 'game.js': SMALL }, docs: DOCS, asks: ['GET /games/banana', 'POST /games {"home":"Kapre","status":"cancelled"}', `POST /games {"_id":"${id(1)}","home":"Kapre","away":"Duwende"}`] }),
        '**CastError**: “banana” cannot be an id at all. **ValidationError**: the schema says no. **11000**: something that has to be unique is there twice. You will learn how to say that in the next class.',
      ),
      fillserve('Complete the route that changes a game. The new version should come back, and the rules of the schema should count here as well.', `import express from 'express';
import mongoose from 'mongoose';
import { Game } from './game.js';
const app = express();
app.use(express.json());

app.patch('/games/:id', async (req, res) => {
  const { status } = req.body;
  const game = await Game.[[findByIdAndUpdate|updateOne|findById]](
    req.params.id,
    { $set: { status } },
    { returnDocument: '[[after|before]]', runValidators: [[true|false]] },
  );
  if (!game) return res.status(404).json({ error: 'No such game' });
  res.json(game);
});
app.use((err, req, res, next) => res.status(400).json({ error: err.message }));

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, 'Without a word, you get the version from **before**, and the schema is only asked when you use `save()` or `create()`. Both have surprised everybody once.', { files: { 'game.js': SMALL }, docs: DOCS, asks: [`PATCH /games/${id(2)} {"status":"over"}`, `PATCH /games/${id(2)} {"status":"banana"}`] }),
      note(
        'Two at the same time',
        'Two helpers sit at the table and write down points. In the same second, both tap on their button. Once the points are read, changed and saved. Once the database counts by itself:',
        serve(`import mongoose from 'mongoose';
import { Player } from './player.js';
await mongoose.connect('mongodb://localhost/paliga');

const joy = await Player.create({ name: 'Joy', points: 10 });

async function slowly(more) {
  const p = await Player.findById(joy.id);
  p.points += more;
  await p.save();
}
await Promise.all([slowly(2), slowly(3)]);
console.log((await Player.findById(joy.id)).points);

const count = (more) =>
  Player.updateOne({ _id: joy.id }, { $inc: { points: more } });
await Promise.all([count(2), count(3)]);
console.log((await Player.findById(joy.id)).points);`, { files: { 'player.js': `import mongoose from 'mongoose';

export const Player = mongoose.model('Player', new mongoose.Schema({
  name: String,
  points: Number,
}));` } }),
        '10 plus 2 plus 3 is 15. The first way says 13: both have read a 10, and the second one has written over the first. This is called a **lost update**. With `$inc` there is no gap between reading and writing: from 13 it goes to 18, as it should.',
      ),
      note(
        'A question instead of a password',
        'You know SQL injection. MongoDB has no SQL. But it has documents, and a request can also contain documents:',
        serve(`import express from 'express';
import mongoose from 'mongoose';
import { Player } from './player.js';
const app = express();
app.use(express.json());

app.post('/open', async (req, res) => {
  const { name, password } = req.body;
  const p = await Player.findOne({ name, password });
  res.json({ hello: p?.name ?? 'nobody' });
});
app.post('/closed', async (req, res) => {
  const { name, password } = req.body;
  if (typeof name !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Text, please' });
  }
  const p = await Player.findOne({ name, password });
  res.json({ hello: p?.name ?? 'nobody' });
});

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, { files: { 'player.js': PLAYER }, docs: { players: [{ _id: id(31), name: 'joy', password: 'manggang-hilaw' }] }, asks: ['POST /open {"name":"joy","password":"1234"}', 'POST /open {"name":"joy","password":{"$ne":""}}', 'POST /closed {"name":"joy","password":{"$ne":""}}'] }),
        '`{ "$ne": "" }` means: any password that is not empty. And Joy’s is not empty. The repair is the one from class 5: a schema that wants a **text**. And of course no passwords in the database, only hashes.',
      ),
      mend('For the page of a team: `GET /teams/:name/games` gives the finished games of this team, at home **or** away, the newest one first, at most two.', `import express from 'express';
import mongoose from 'mongoose';
import { Game } from './game.js';
const app = express();

app.get('/teams/:name/games', async (req, res) => {
  const { name } = req.params;
  const games = await Game.find({ home: name });

  res.json(games.map((g) => \`\${g.home} – \${g.away}\`));
});

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, [
        ['GET /teams/Kapre/games', '200 ["Kapre – Tikbalang","Manananggal – Kapre"]'],
        ['GET /teams/Duwende/games', '200 ["Duwende – Manananggal","Duwende – Tikbalang"]'],
        ['GET /teams/Nobody/games', '200 []'],
      ], [['await Game.find({ home: name });', "await Game.find({\n    status: 'over',\n    $or: [{ home: name }, { away: name }],\n  }).sort({ at: -1 }).limit(2);"]], ["`$or: [{ home: name }, { away: name }]`. And next to it, in the same document: `status: 'over'`.", '`.sort({ at: -1 })`: the newest one has the biggest date, so from big to small.', 'Behind it `.limit(2)`.'], 'The database does the work, not your program. Never fetch everything and then use `filter`: today there are eight games, in five years eighty thousand.', { files: { 'game.js': SMALL }, docs: { games: PALIGA.games.map((g) => ({ ...g, _id: id(g._id) })) } }),
    ],
    ['Collection, document, field. `_id` is always there.', 'The filter is a document: `{ status: "over", points: { $gte: 60 } }`.', 'Change with `$set`, `$inc`, `$push`, `$pull`. And look at `matchedCount`.', 'Mongoose is the shape: `required`, `enum`, `default`, `timestamps`.', '`returnDocument: "after"` and `runValidators: true` when you update directly.', 'Read, change, save: that loses something when two do it at once. `$inc` does not.', 'CastError 404, ValidationError 400, code 11000 is 409.', 'Only let texts into a filter, never whole objects from the request.'],
    [
      same,
      change,
      pick('Where does MongoDB write down which fields a game has?', ['Nowhere. Your program has to take care of it', 'In the first document', 'In the collection', 'In the file schema.json'], 'That is what Mongoose is for.'),
      pick('`mongoose.model("Player", schema)`. Which collection is it?', ['players', 'Player', 'player', 'Players'], 'Small letters and plural.'),
      pick('Two people tap on “+1” in the same moment. Which way counts right?', ['`updateOne({ _id }, { $inc: { n: 1 } })`', '`doc.n++; await doc.save()`', '`updateOne({ _id }, { $set: { n: doc.n + 1 } })`', '`replaceOne({ _id }, { ...doc, n: doc.n + 1 })`'], 'All the others first read, and then write something that may be old already.'),
    ],
  ),

  /* ----------------------------------------------------------- 10 */
  lesson(
    'Documents that know each other',
    'decide what lies inside of a document and what lies next to it, compute whole tables, and keep it fast',
    [
      note(
        'Into it, or next to it?',
        'The most important question with MongoDB comes before the first line of code: does something lie **inside** of the document, or in a **collection of its own**?',
        raw('js', `// Inside: the points of each quarter
{ home: 'Kapre', quarters: [[12, 9], [11, 15], …] }

// Next to it: the team is only named by its id
{ name: 'Joy', team: ObjectId('66f0…') }`),
        table(['Inside, if', 'Next to it, if'], ['it is always shown together', 'it is also needed alone'], ['it belongs to only one', 'many use the same one'], ['it stays small', 'it grows and grows'], ['it rarely changes', 'it changes often, and in many places']),
        'A document may have at most **16 megabytes**. If you ever get close to that, something should have been lying next to it.',
      ),
      sort('Inside of it, or a collection of its own?', { 'Inside of it': ['The points of the four quarters of a game', 'The address of the court', 'The two or three positions of a player'], 'Next to it': ['The team of a player', 'The 40,000 comments below a video', 'The people who have bought a ticket'] }, 'The team is the same for twelve players: if the coach changes, you want to change it once. And comments never stop growing.'),
      note(
        'Fetching the other one',
        'In the player there is only the id of his team. With `ref`, Mongoose knows where to look, and with `populate` it puts the real document in its place:',
        serve(`import express from 'express';
import mongoose from 'mongoose';
import { Player } from './models.js';
const app = express();

app.get('/players', async (req, res) => {
  res.json(await Player.find().select('-_id'));
});
app.get('/players/full', async (req, res) => {
  const all = await Player.find()
    .select('-_id')
    .populate('team', 'name coach -_id');
  res.json(all);
});

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, { files: { 'models.js': MODELS }, docs: TEAMS, asks: ['GET /players', 'GET /players/full'] }),
        'It looks like a join. But it is a **second question**: first the players, then all teams whose ids were found. If the team was deleted in the meantime, `null` stands there. MongoDB does not look after that, unlike the foreign keys that you know from SQL.',
      ),
      note(
        'A hundred and one questions',
        'Here is a mistake that nobody sees while there are only three players. With `debug`, Mongoose shows every question it asks:',
        serve(`import mongoose from 'mongoose';
import { Player, Team } from './models.js';
await mongoose.connect('mongodb://localhost/paliga');
mongoose.set('debug', true);

// One question for the list, and one for each player
for (const p of await Player.find()) {
  const team = await Team.findById(p.team);
}
console.log('— and now with populate —');
await Player.find().populate('team');`, { files: { 'models.js': MODELS }, docs: TEAMS }),
        'Four questions against two. With a hundred players it is **101 against 2**. This is called the **N + 1** problem, and it exists in every database. The sign is an `await` inside of a loop.',
      ),
      value('A page shows 50 games. For each game, a loop fetches the two teams, one by one. How many questions does the database get altogether?', '101', 'One for the list, and two for each of the 50 games. On your own computer you do not notice it. On the way to a database in another city, each one costs a few milliseconds.'),
      note(
        'The assembly line',
        'For everything that has to be computed, there is `aggregate`. The documents run over an assembly line, and at each station something happens to them:',
        mongo(`db.players.aggregate([
  { $match: { points: { $gte: 45 } } },
  { $group: { _id: '$team', sum: { $sum: '$points' } } },
  { $sort: { sum: -1 } },
])`, LIGA),
        table(['Station', 'Like in SQL'], ['`$match`', 'WHERE, and later HAVING'], ['`$group`', 'GROUP BY'], ['`$sort` `$limit`', 'ORDER BY, LIMIT'], ['`$project` `$set`', 'which columns, computed ones'], ['`$lookup`', 'LEFT JOIN'], ['`$unwind`', 'makes one document for each entry of a list']),
        'With `\'$team\'` in quotes and a dollar sign, you mean the **value** of the field. Without the dollar, it would be the word “team”. And put `$match` first: whatever leaves the line early does not have to be carried along.',
      ),
      fillmongo('How many games have been played on each court, and how many points did the home teams make on average? Only finished games count.', `db.games.aggregate([
  { [[$match|$group|$project]]: { status: 'over' } },
  { $group: {
    _id: [['$court'|'court'|null]],
    games: { $sum: [[1|'$games']] },
    average: { [[$avg|$sum|$max]]: '$points.home' },
  } },
  { $sort: { _id: 1 } },
])`, '`$sum: 1` counts: a one for every document. And without the dollar sign, all of them would land in one group with the name “court”.', LIGA),
      note(
        'The table of the league',
        'One game gives **two** lines of the table: one for the winner, one for the loser. So first two entries are made out of each game, and `$unwind` takes them apart:',
        mongo(`db.games.aggregate([
  { $match: { status: 'over' } },
  { $project: { rows: [
    { team: '$home', won: { $gt: ['$points.home', '$points.away'] } },
    { team: '$away', won: { $gt: ['$points.away', '$points.home'] } },
  ] } },
  { $unwind: '$rows' },
  { $group: {
    _id: '$rows.team',
    wins: { $sum: { $cond: ['$rows.won', 1, 0] } },
  } },
  { $sort: { wins: -1, _id: 1 } },
])`, LIGA),
        'If you do not understand a line like this, do what everybody does: take away the last stations, look at what comes out, and put them back one by one.',
      ),
      asksdb(`db.games.aggregate([
  { $match: { status: 'over', court: 'Plaza' } },
  { $group: { _id: null, best: { $max: '$points.home' } } },
])`, '[ { _id: null, best: 48 } ]', ["[ { _id: 'Plaza', best: 48 } ]", '[ { _id: null, best: 50 } ]', '48'], '`_id: null` puts everything into one group. The 50 was made at the School, and that one has already left the line at the first station.', LIGA),
      note(
        'Turning pages, or knowing where',
        'Without help, MongoDB reads the **whole** collection for every question, from the first to the last document. `explain` tells you how much it looked at:',
        mongo(`db.games.find({ home: 'Kapre' }).explain('executionStats').executionStats
db.games.createIndex({ home: 1, at: -1 })
db.games.find({ home: 'Kapre' }).explain('executionStats').executionStats`, LIGA),
        'Look at `totalDocsExamined`: first all 8, then only the 3 that fit. With eight games, nobody cares. With eight million, it is the difference between ten seconds and nothing.',
        'You know it from Database Systems. In Mongoose it stands in the schema: `game.index({ home: 1, at: -1 })`.',
      ),
      order('An index over several fields. In which order do they stand best?', ['Fields that are compared with “is equal”', 'The field by which is sorted', 'Fields with a range, like `$gt`'], 'People remember it as ESR: equality, sort, range. For “the games of Kapre, newest first”, that is `{ home: 1, at: -1 }`. The same index also helps if you only ask for `home`. For `at` alone it does not.'),
      note(
        'Only once',
        'Two players of Kapre with the number 7? A `findOne` before saving is not enough: between looking and writing there is a gap, you know that. Only the database can really promise it, with a **unique** index:',
        mongo(`db.players.createIndex({ team: 1, number: 1 }, { unique: true })
db.players.insertOne({ name: 'Liza', team: 'Kapre', number: 7 })
db.players.insertOne({ name: 'Liza', team: 'Duwende', number: 7 }).acknowledged`, { ...LIGA, oops: true }),
        'There it is, the 11000 from the last class. In Mongoose, `unique: true` in the schema is **no check**, but exactly this index. And it cannot be built if there already are two.',
        'There is another special one: `{ expireAfterSeconds: 3600 }` on a date throws documents away by itself. Good for sessions.',
      ),
      note(
        'Page by page',
        '`skip(40).limit(20)` is page 3. Simple, but with two weak spots: for page 5000, a hundred thousand documents are counted off first. And if somebody adds something at the front in the meantime, everything moves, and you see one of them twice.',
        'Better for long lists: remember **where you were**, and go on from there.',
        raw('js', `const { before } = req.query;
const games = await Game.find(before ? { _id: { $lt: before } } : {})
  .sort({ _id: -1 })
  .limit(20);
const next = games.at(-1)?.id;`),
        'An ObjectId begins with the time at which it was made. So sorted by `_id` means sorted by age. This is how the endless lists on your phone work: “load more” instead of page 7.',
      ),
      note(
        'All or nothing',
        'Marco moves from Kapre to Duwende. One list gets shorter, the other one longer. If the power goes off in between, he plays for nobody, or for both. For that there are transactions, in MongoDB as well:',
        raw('js', `await mongoose.connection.transaction(async () => {
  await Team.updateOne({ _id: old }, { $pull: { players: marco } });
  await Team.updateOne({ _id: next }, { $push: { players: marco } });
});`),
        'If one of them throws, it is as if nothing had happened. But often there is something better: if only the **player** knows his team, moving is one single change in one single document. And that one is always all or nothing, without any transaction.',
        careful('Transactions only work with a replica set, that means with several copies of the database. In the cloud of MongoDB you always have that. On your laptop, it has to be switched on.'),
      ),
      mend('The page with the best scorers: `GET /scorers` gives for each team the best player and his points, the team with the best one first. Use `aggregate`.', `import express from 'express';
import mongoose from 'mongoose';
const app = express();
const Player = mongoose.model('Player', new mongoose.Schema({
  name: String, team: String, points: Number,
}));

app.get('/scorers', async (req, res) => {
  res.json(await Player.aggregate([
    { $sort: { points: -1 } },

  ]));
});

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, [
        ['GET /scorers', '200 [{"_id":"Tikbalang","name":"Tomas","points":72},{"_id":"Manananggal","name":"Ana","points":66},{"_id":"Kapre","name":"Joy","points":61},{"_id":"Duwende","name":"Dino","points":55}]'],
      ], [['    { $sort: { points: -1 } },\n\n', "    { $sort: { points: -1 } },\n    { $group: {\n      _id: '$team',\n      name: { $first: '$name' },\n      points: { $first: '$points' },\n    } },\n    { $sort: { points: -1 } },\n"]], ["After sorting, the first one of each team is the best one: `{ $group: { _id: '$team', name: { $first: '$name' }, … } }`.", "`points: { $first: '$points' }` in the same `$group`.", 'After `$group`, the order is gone. So sort once more.'], 'Sorting, grouping, taking the first one. This little trick comes back all the time.', { docs: { players: PALIGA.players.map((p) => ({ ...p, _id: id(40 + p._id) })) } }),
      note(
        'Mongo or Postgres?',
        'An honest table, because on the internet there are only fans:',
        table(['Take documents, if', 'Take tables, if'], ['the thing is mostly read and written as a whole', 'you always want to combine it in new ways'], ['every one looks a little different', 'the shape is clear, and mistakes are expensive'], ['you want to spread it over many machines', 'money, stocks, bookings']),
        'A PostgreSQL can also store JSON, and a MongoDB can also do transactions. The border is not a wall. But if you do not know which one to take: with tables, you rarely go wrong.',
      ),
    ],
    ['Inside: shown together, small, belongs to one. Next to it: shared, growing, changing.', '`populate` asks a second question. An `await` in a loop asks a hundred.', '`aggregate`: `$match`, `$group`, `$sort`. `\'$team\'` is the value of the field.', 'An index saves reading everything. Order: equal, sort, range.', 'What may exist only once needs a unique index.', 'For long lists, go on from the last `_id` instead of `skip`.', 'Best of all, one change in one document. Otherwise a transaction.'],
    [
      looks,
      pick('Which sign tells you that a piece of code has the N + 1 problem?', ['An `await` for the database inside of a loop', 'More than one `populate`', 'A `$group` without `$match`', 'A missing `try`'], 'One question for the list, and then one more for each entry.'),
      pick('A document of a game holds a list with every message of the fans. What will go wrong?', ['It grows without end, and at 16 MB it is over', 'Lists cannot be sorted', 'The fans can delete the game', 'Nothing'], 'What grows without end needs a collection of its own.'),
      asksdb(`db.players.aggregate([
  { $group: { _id: 'team', n: { $sum: 1 } } },
])`, "[ { _id: 'team', n: 6 } ]", ["[ { _id: 'Kapre', n: 2 } ]", '[]', "[ { _id: null, n: 6 } ]"], 'Without the dollar sign it is only a word. So all six land in the group with the name “team”.', LIGA),
      answers('Dino’s team was deleted. What does `populate` make of it?', `import express from 'express';
import mongoose from 'mongoose';
import { Player } from './models.js';
const app = express();

app.get('/dino', async (req, res) => {
  const p = await Player.findOne({ name: 'Dino' }).populate('team');
  res.json({ name: p.name, team: p.team });
});

await mongoose.connect('mongodb://localhost/paliga');
app.listen(3000);`, 'GET /dino', '200 {"name":"Dino","team":null}', ['200 {"name":"Dino"}', '404 {"error":"No such team"}', '500 CastError'], 'MongoDB does not watch over ids that point to nowhere. Your code has to live with `null`.', { files: { 'models.js': MODELS }, docs: { ...TEAMS, teams: TEAMS.teams.slice(0, 1) } }),
    ],
  ),
];
void served;
