/**
 * Do the small MongoDB and the small Mongoose answer like the real ones? `npm run check:mongo`
 * A real MongoDB is not needed: `mingo` speaks its language, and Mongoose checks documents before it sends them.
 * Both lie in the folder of check-express.ts.
 */
import { createRequire } from 'node:module';
import { inspect } from 'node:util';
import { Base, change, matches, ObjectId, type Doc } from '../src/serve/mongo.ts';
import { makeMongoose } from '../src/serve/mongoose.ts';
import { home } from './home.ts';

type Any = any;
const HOME = home('EXPRESS');
const need = createRequire(`${HOME}/package.json`);
let [same, all] = [0, 0];
/** mingo has an order of its own for the fields. */
const tidy = (v: unknown): unknown => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toFixed(9)) : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);
const plain = (x: unknown): string => JSON.stringify(x, (_, v: unknown) => tidy(v)) ?? 'undefined';
const show = (x: unknown) => inspect(x, { depth: 9, breakLength: 200 });
const compare = (what: string, real: () => unknown, ours: () => unknown) => {
  all++;
  const go = (f: () => unknown) => {
    try {
      return plain(f());
    } catch (e) {
      return `Error: ${(e as Error).message.slice(0, 60)}`;
    }
  };
  const [a, b] = [go(real), go(ours)];
  if (a === b || (a.startsWith('Error') && b.startsWith('Error'))) same++;
  else console.log(`\n${what}\n  real  ${a.slice(0, 400)}\n  ours  ${b.slice(0, 400)}`);
};

/* --------------------------------------------------------------- questions */
const { Query, Aggregator, updateOne } = need('mingo') as Any;
await import(`${HOME}/node_modules/mingo/dist/esm/init/system.js`).catch(() => undefined);
const day = (n: number) => new Date(Date.UTC(2026, 11, n, 10));
const GAMES: Doc[] = [
  { _id: 1, home: 'Habagats', away: 'Bulalos', points: [88, 79], status: 'over', when: day(1), court: { name: 'Main', roof: true }, fans: 120, tags: ['derby', 'live'] },
  { _id: 2, home: 'Tikbalang', away: 'Habagats', points: [70, 91], status: 'over', when: day(3), court: { name: 'Plaza' }, fans: 45, tags: [] },
  { _id: 3, home: 'Bulalos', away: 'Engkantos', points: [66, 66], status: 'over', when: day(8), court: { name: 'Main', roof: true }, fans: 80, tags: ['live'] },
  { _id: 4, home: 'Engkantos', away: 'Habagats', status: 'live', when: day(12), court: { name: 'School', roof: false }, fans: 200 },
  { _id: 5, home: 'Habagats', away: 'Engkantos', status: 'planned', when: day(20), fans: null, players: [{ name: 'Ana', points: 12 }, { name: 'Ben', points: 21 }] },
  { _id: 6, home: 'Bulalos', away: 'Habagats', status: 'planned', when: day(22), players: [{ name: 'Joy', points: 21 }, { name: 'Lia', points: 3 }] },
];
const FILTERS: Doc[] = [
  {}, { home: 'Habagats' }, { status: { $ne: 'over' } }, { fans: { $gt: 80 } }, { fans: { $gte: 80, $lt: 200 } }, { fans: null }, { fans: { $exists: false } }, { fans: { $exists: true } }, { 'court.name': 'Main' }, { court: { name: 'Plaza' } }, { points: 66 }, { points: { $gt: 90 } }, { points: [66, 66] },
  { tags: 'live' }, { tags: [] }, { tags: { $size: 2 } }, { tags: { $all: ['live', 'derby'] } }, { tags: { $in: ['derby', 'x'] } }, { status: { $in: ['live', 'planned'] } }, { status: { $nin: ['live', 'planned'] } }, { home: /^h/i }, { home: { $regex: 'ts$' } }, { home: { $regex: 'TS$', $options: 'i' } }, { home: { $not: /^H/ } },
  { $or: [{ home: 'Habagats' }, { away: 'Habagats' }] }, { $and: [{ home: 'Habagats' }, { status: 'over' }] }, { $nor: [{ home: 'Habagats' }, { away: 'Habagats' }] }, { 'players.name': 'Joy' }, { 'players.points': { $gt: 15 } }, { players: { $elemMatch: { points: { $gt: 15 }, name: 'Ana' } } }, { players: { $elemMatch: { points: { $gt: 15 }, name: 'Ben' } } }, { 'players.0.name': 'Ana' }, { points: { $elemMatch: { $gt: 80, $lt: 90 } } }, { points: { $gt: 80, $lt: 85 } },
  { when: { $gte: day(8) } }, { when: day(3) }, { fans: { $mod: [40, 0] } }, { home: { $type: 'string' } }, { fans: { $type: 'number' } }, { $expr: { $gt: ['$fans', 100] } }, { fans: { $not: { $gt: 80 } } }, { home: { $gt: 'E' } }, { home: { $eq: 'Habagats' } }, { fans: '80' }, { 'court.roof': { $ne: true } }, { home: 'habagats' }, { fans: { $lt: 'a' } }, { home: { $nope: 1 } }, { points: { $size: 2 }, fans: { $gt: 50 } },
];
for (const f of FILTERS) compare(`find(${show(f)})`, () => GAMES.filter((d) => new Query(f).test(d)).map((d) => d['_id']), () => GAMES.filter((d) => matches(d, f)).map((d) => d['_id']));

const PIPES: Doc[][] = [
  [{ $match: { status: 'over' } }, { $count: 'n' }],
  [{ $group: { _id: '$status', n: { $sum: 1 }, fans: { $sum: '$fans' }, avg: { $avg: '$fans' }, max: { $max: '$fans' }, first: { $first: '$home' }, homes: { $push: '$home' } } }, { $sort: { _id: 1 } }],
  [{ $group: { _id: null, n: { $sum: 1 }, best: { $max: '$when' } } }],
  [{ $group: { _id: { home: '$home', roof: '$court.roof' }, n: { $sum: 1 } } }, { $sort: { n: -1, '_id.home': 1, '_id.roof': 1 } }],
  [{ $sort: { fans: -1 } }, { $limit: 3 }, { $project: { home: 1, fans: 1 } }],
  [{ $sort: { fans: 1, home: 1 } }, { $skip: 1 }, { $limit: 2 }, { $project: { _id: 0, home: 1, name: '$court.name' } }],
  [{ $match: { points: { $exists: true } } }, { $project: { title: { $concat: ['$home', ' - ', '$away'] }, diff: { $abs: { $subtract: [{ $arrayElemAt: ['$points', 0] }, { $arrayElemAt: ['$points', 1] }] } }, total: { $sum: '$points' } } }],
  [{ $unwind: '$tags' }, { $group: { _id: '$tags', n: { $sum: 1 } } }, { $sort: { n: -1, _id: 1 } }],
  [{ $unwind: { path: '$tags', preserveNullAndEmptyArrays: true } }, { $project: { tags: 1 } }],
  [{ $unwind: '$players' }, { $match: { 'players.points': { $gte: 12 } } }, { $sort: { 'players.points': -1, 'players.name': 1 } }, { $project: { _id: 0, name: '$players.name', points: '$players.points' } }],
  [{ $addFields: { big: { $cond: [{ $gte: ['$fans', 100] }, 'yes', 'no'] }, 'court.city': 'Cubao' } }, { $project: { big: 1, court: 1 } }],
  [{ $set: { fans: { $ifNull: ['$fans', 0] } } }, { $group: { _id: null, sum: { $sum: '$fans' } } }, { $project: { _id: 0 } }],
  [{ $project: { who: { $cond: { if: { $eq: ['$home', 'Habagats'] }, then: '$away', else: '$home' } }, y: { $year: '$when' }, m: { $month: '$when' }, d: { $dateToString: { date: '$when', format: '%Y-%m-%d' } } } }],
  [{ $facet: { over: [{ $match: { status: 'over' } }, { $count: 'n' }], first: [{ $sort: { when: 1 } }, { $limit: 1 }, { $project: { home: 1 } }] } }],
  [{ $sortByCount: '$status' }],
  [{ $project: { up: { $toUpper: '$home' }, n: { $size: { $ifNull: ['$players', []] } }, has: { $in: ['live', { $ifNull: ['$tags', []] }] } } }],
  [{ $project: { names: { $map: { input: { $ifNull: ['$players', []] }, as: 'p', in: { $concat: ['$$p.name', '!'] } } }, best: { $filter: { input: { $ifNull: ['$players', []] }, as: 'p', cond: { $gt: ['$$p.points', 20] } } } } }],
  [{ $project: { r: { $round: [{ $divide: ['$fans', 7] }, 2] }, s: { $switch: { branches: [{ case: { $eq: ['$status', 'live'] }, then: 'now' }], default: 'other' } } } }],
  [{ $group: { _id: { $dateToString: { date: '$when', format: '%Y-%m' } }, teams: { $addToSet: '$home' } } }, { $project: { n: { $size: '$teams' } } }],
  [{ $match: { status: 'over' } }, { $project: { home: 1, away: 1, hp: { $arrayElemAt: ['$points', 0] }, ap: { $arrayElemAt: ['$points', 1] } } }, { $project: { rows: [{ team: '$home', win: { $cond: [{ $gt: ['$hp', '$ap'] }, 1, 0] } }, { team: '$away', win: { $cond: [{ $gt: ['$ap', '$hp'] }, 1, 0] } }] } }, { $unwind: '$rows' }, { $group: { _id: '$rows.team', wins: { $sum: '$rows.win' }, games: { $sum: 1 } } }, { $sort: { wins: -1, _id: 1 } }],
  [{ $project: { court: 0, players: 0, tags: 0 } }, { $limit: 2 }],
  [{ $project: { 'players.name': 1 } }, { $match: { players: { $exists: true } } }],
  [{ $replaceRoot: { newRoot: { $mergeObjects: [{ id: '$_id' }, { $ifNull: ['$court', {}] }] } } }],
];
for (const p of PIPES) compare(`aggregate(${show(p)})`, () => new Aggregator(structuredClone(p)).run(structuredClone(GAMES)), () => {
  const b = new Base('x');
  for (const d of GAMES) b.collection('games').insert(d);
  return b.collection('games').aggregate(p);
});

const CHANGES: [Doc, Doc][] = [
  [{}, { $set: { status: 'over', 'court.name': 'New', 'a.b.c': 1 } }], [{}, { $inc: { fans: 5, new: 1 } }], [{}, { $unset: { court: 1, 'players.0.points': 1 } }], [{}, { $push: { tags: 'x' } }], [{}, { $push: { tags: { $each: ['a', 'b'], $slice: -2 } } }], [{}, { $addToSet: { tags: 'live' } }], [{}, { $pull: { tags: 'live' } }], [{}, { $pop: { points: 1 } }], [{}, { $pop: { points: -1 } }], [{}, { $rename: { home: 'host' } }], [{}, { $min: { fans: 50 } }], [{}, { $max: { fans: 500 } }], [{}, { $mul: { fans: 2 } }], [{}, { $set: { 'points.0': 1 } }], [{}, { $push: { points: { $each: [5, 200], $sort: -1 } } }], [{}, { $pull: { players: { points: { $lt: 15 } } } }],
];
// Where a number is null, or a list is missing, mingo is more generous than the real one.
for (const [f, u] of CHANGES) for (const d of [GAMES[0]!, GAMES[4]!].filter((x) => x === GAMES[0] || !/inc|mul|sort/.test(JSON.stringify(u)))) compare(`update(${show(u)}) on ${String(d['_id'])}`, () => ((x) => (updateOne([x], f, structuredClone(u)), x))(structuredClone(d)), () => change(d, u, { filter: f }));

/* --------------------------------------------------------------- mongoose */
const real = need('mongoose') as Any;
const base = new Base('paliga');
const ours = makeMongoose({ base: () => base, wait: async () => {}, now: () => Date.now() });
await ours.connect('mongodb://localhost/paliga');
const ids = (t: string) => t.replace(/[0-9a-f]{24}/g, 'ID');
const make = (m: Any): Any => {
  const { Schema } = m;
  const player = new Schema({ name: { type: String, required: true }, points: { type: Number, default: 0, min: 0 } });
  const game = new Schema(
    {
      home: { type: String, required: true, trim: true, minlength: 2, maxlength: 20 },
      away: { type: String, required: [true, 'Who plays against them?'] },
      code: { type: String, match: /^[A-Z]{3}$/, uppercase: true },
      status: { type: String, enum: ['planned', 'live', 'over'], default: 'planned' },
      points: { type: Number, min: 0, max: 200 },
      when: Date,
      court: { name: String, roof: Boolean },
      tags: [String],
      players: [player],
      team: { type: Schema.Types.ObjectId, ref: 'Team' },
      odd: { type: Number, validate: { validator: (v: number) => v % 2 === 1, message: (p: Any) => `${p.value} is not odd` } },
      even: { type: Number, validate: (v: number) => v % 2 === 0 },
      n: { type: Number, min: [1, 'At least {VALUE}? No, 1'] },
      email: { type: String, lowercase: true, match: [/@/, 'That is no address'] },
      kind: { type: String, enum: { values: ['a', 'b'], message: '{VALUE} is not known' } },
    },
    { timestamps: true },
  );
  game.virtual('title').get(function (this: Any) {
    return `${this.home} – ${this.away}`;
  });
  return m.model('Game', game);
};
const [A, B] = [make(real), make(ours)];
const GIVEN: Doc[] = [
  { away: 'Bulalos', home: '  Habagats ', extra: 1 }, {}, { home: 'H', away: '', code: 'abcd', status: 'x', points: -3, odd: 2, even: 3 }, { home: 'x'.repeat(25), away: 'B', points: 300 }, { home: 'Habagats', away: 'B', when: 'tomorrow' }, { home: 'Habagats', away: 'B', team: 'abc' }, { home: 'Habagats', away: 'B', points: 'abc', court: { name: 5, roof: 'yes', x: 1 }, when: '2026-12-29' }, { home: 'Habagats', away: 'B', tags: [1, 'b'], players: [{ name: 'Ana' }] }, { home: 'Habagats', away: 'B', points: '12', status: null, team: null }, { home: { a: 1 }, away: ['x'] }, { home: 'Habagats', away: 'B', court: { roof: 'maybe' } }, { home: 'Habagats', away: 'B', n: 0, email: 'ANA', kind: 'c' }, { home: 'Habagats', away: 'B', email: 'ANA@Luna.example', kind: 'a', odd: 3 }, { home: 'Habagats', away: 'B', players: [{ points: -1 }] }, { home: 'Habagats', away: 'B', team: '66f1a2b3c4d5e6f7a8b9c0d1' }, { home: 5, away: true },
];
for (const g of GIVEN) {
  all++;
  const go = async (M: Any) => {
    const d = new M(g);
    try {
      await d.validate();
      return `${JSON.stringify(d)} ${d.title}`;
    } catch (e) {
      const x = e as Any;
      return `${x.name}: ${x.message} ${JSON.stringify(Object.fromEntries(Object.entries(x.errors as Doc).map(([k, v]) => [k, { name: v.name, kind: v.kind, path: v.path, message: v.message }])))}`;
    }
  };
  const [a, b] = [ids(await go(A)), ids(await go(B))];
  if (a === b) same++;
  else console.log(`\nnew Game(${show(g)})\n  real  ${a}\n  ours  ${b}`);
}
for (const [what, f] of Object.entries({ id: (M: Any) => M.findById('abc'), cast: (M: Any) => M.find({ points: { $gt: 'abc' } }), date: (M: Any) => M.findOne({ when: 'x' }), filter: (M: Any) => M.updateOne('abc', { $set: { home: 'x' } }), filter2: (M: Any) => M.find('abc') })) {
  all++;
  const go = async (M: Any) => {
    try {
      await f(M);
      return 'nothing';
    } catch (e) {
      return `${(e as Error).name}: ${(e as Error).message}`;
    }
  };
  const [a, b] = [await go(A), await go(B)];
  if (a === b) same++;
  else console.log(`\n${what}\n  real  ${a}\n  ours  ${b}`);
}
/** What comes out of the database: with the defaults, and in this order. */
for (const d of [{}, { points: { home: 5 } }, { points: { home: 5 }, list: ['a'], status: 'x', deep: { a: { c: 'y' } }, court: { name: 'P' }, extra: 1 }]) {
  all++;
  const go = (m: Any) => {
    const old = m.models['Old'] as Any;
    const M = old ?? m.model('Old', new m.Schema({ home: String, points: { home: { type: Number, default: 0 }, away: { type: Number, default: 0 } }, list: [String], status: { type: String, default: 'planned' }, deep: { a: { b: { type: Number, default: 1 }, c: String } }, court: { name: String } }));
    return JSON.stringify(M.hydrate({ _id: '66f0c0de0000000000000001', home: 'K', ...structuredClone(d) }));
  };
  const [a, b] = [go(real), go(ours)];
  if (a === b) same++;
  else console.log(`\nhydrate\n  real  ${a}\n  ours  ${b}`);
}
void ObjectId;
console.log(`\n${same} of ${all} answers the same`);
process.exit(same === all ? 0 : 1);
