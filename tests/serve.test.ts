/** Every server in the lessons really runs here. The questions say what it answers, and a wrong word in a gap has to change something. */
import { format } from 'node:util';
import { describe, expect, it } from 'vitest';
import { knock, rulesOf, type Door } from '../src/cloud/door.ts';
import { doors, hunts, mends, servers } from '../src/content/collect.ts';
import { load, TAUGHT } from '../src/content/courses.ts';
import { huntedBy, type Served } from '../src/content/types.ts';
import { brief, fits } from '../src/serve/client.ts';
import { prepare } from '../src/serve/compile.ts';
import { caught, servedWith } from '../src/serve/fill.ts';
import { play } from '../src/serve/play.ts';
import { line } from '../src/serve/say.ts';
import { trial } from '../src/serve/trial.ts';

await load();
const all = TAUGHT.flatMap((c) => servers(c));
const run = (x: { code: string; s: Served }) => play(x.code, x.s);

describe('Servers in the lessons', () => {
  it.each(all.filter((x) => !x.word).map((x, i) => [`${x.where} (${i + 1})`, x] as const))('%s', async (_, x) => {
    const r = await run(x);
    if (x.right !== undefined) return expect(x.s.asks?.length ? r.turns.at(-1)?.got && brief(r.turns.at(-1)!.got!) : r.lines.filter((l) => l.t !== 'The program has ended.').map((l) => l.t).join('\n')).toBe(x.right);
    if (x.s.oops) return;
    expect(r.lines.filter((l) => l.kind === 'error')).toEqual([]);
    for (const t of r.turns) if (t.got) expect(t.got.none ?? (t.got.status >= 500 ? t.got.status : undefined), `${t.text}: ${brief(t.got)}`).toBeUndefined();
  });
  it.each(all.filter((x) => x.word !== undefined).map((x) => [x.where, x.word!, x] as const))('%s: "%s" leads to something else', async (_, __, x) => {
    if (x.style) return;
    const [a, b] = [await run(x.than!), await run(x)];
    const said = (r: typeof a) => JSON.stringify([r.lines, r.turns.map((t) => [t.got && [t.got.none, t.got.status, t.got.headers, t.got.body], t.heard])]);
    expect(said(b) === said(a), `"${x.word}" does the same`).toBe(false);
  });
  const tasks = TAUGHT.flatMap((c) => mends(c)).filter((x) => !x.task.door && !x.task.trap).map((x) => [x.where, x.task] as const);
  if (tasks.length)
    it.each(tasks)('%s can be written, and is not finished before', async (_, t) => {
      expect(t.hints.length).toBeGreaterThan(0);
      const bad = async (text: string) => {
        const { code, s } = servedWith(t.s, t.file, text);
        const r = await play(code, { ...s, asks: t.want.map(([ask]) => ask) });
        return r.turns.flatMap(({ text: ask, got }, i) => (got && !fits(got, t.want[i]![1]) ? [`${ask} => ${brief(got)}, wanted: ${t.want[i]![1]}`] : []));
      };
      expect(await bad(t.way)).toEqual([]);
      expect(await bad(t.code)).not.toEqual([]);
    });
});

describe('Tests in the lessons', () => {
  const run = (test: string, app: string) => trial({ ...prepare({ 'app.test.js': test, 'app.js': app }), main: 'app.test.js' }, { fast: true });
  const all = TAUGHT.flatMap((c) => hunts(c));
  it.each(all.map((x) => [x.where, x] as const))('%s: only one of them finds the mistake', async (_, x) => {
    const of = async (test: string, app: string) => ((r) => `${r.tests - r.fail} pass, ${r.fail} fail`)(await run(huntedBy(test), app));
    expect([await of(x.right, x.bad), await of(x.right, x.good)]).toEqual(['0 pass, 1 fail', '1 pass, 0 fail']);
    for (const w of x.wrong) expect([w, await of(w, x.bad)]).toEqual([w, '1 pass, 0 fail']);
  });
  const traps = TAUGHT.flatMap((c) => mends(c)).filter((x) => x.task.trap);
  it.each(traps.map((x) => [x.where, x.task] as const))('%s can be written, and is not finished before', async (_, t) => {
    const marks = (text: string) => Promise.all(t.trap!.map(async ([name, files], i) => [name, caught(await run(text, files['app.js']!), i === 0)] as const));
    expect(await marks(t.way)).toEqual(t.trap!.map(([name]) => [name, true]));
    expect((await marks(t.code)).every(([, ok]) => ok)).toBe(false);
  });
});

describe('Rules of Firestore in the lessons', () => {
  const ask = (code: string, door: Door, asks: string[]) => {
    const r = rulesOf(code);
    if (!('rules' in r)) throw new Error(`Line ${r.line}: ${r.why}`);
    return asks.map((t) => knock(r.rules, door, t).ok);
  };
  const all = TAUGHT.flatMap((c) => doors(c));
  it.each(all.map((x) => [`${x.where}${x.word === undefined ? '' : ` with "${x.word}"`}`, x] as const))('%s', (_, x) => {
    const asks = x.asks.map(([t]) => t);
    if (x.word === undefined) return x.asks.forEach(([t, ok], i) => ok !== undefined && expect.soft(ask(x.code, x.door, asks)[i], t).toBe(ok));
    if (x.style) return;
    let mine: unknown;
    try {
      mine = ask(x.code, x.door, asks);
    } catch (e) {
      mine = String(e);
    }
    expect(mine, `"${x.word}" does the same`).not.toEqual(ask(x.than!, x.door, asks));
  });
  const tasks = TAUGHT.flatMap((c) => mends(c)).filter((x) => x.task.door);
  if (tasks.length)
    it.each(tasks.map((x) => [x.where, x.task] as const))('%s can be written, and is not finished before', (_, t) => {
      const want = t.want.map(([, a]) => a === 'yes');
      const asks = t.want.map(([a]) => a);
      expect(ask(t.way, t.door!, asks)).toEqual(want);
      expect(ask(t.code, t.door!, asks)).not.toEqual(want);
    });
});

/** Everything that could stand in a console.log. */
const THINGS: (() => unknown)[] = [
  () => [1, 2, 3],
  () => ({ a: 1, b: 'x', c: [1, 2, { d: 1 }] }),
  () => ({ a: { b: { c: { d: 1 } } } }),
  () => ({ a: { b: { c: [1] } } }),
  () => [[[[1]]]],
  () => Array.from({ length: 7 }, (_, i) => i),
  () => Array.from({ length: 30 }, (_, i) => i * 10),
  () => Array.from({ length: 101 }, (_, i) => i),
  () => ['Kapre', 'Duwende', 'Tikbalang', 'Manananggal', 'Joy', 'Marco', 'Liza', 'Ben'],
  () => [{ id: 1, name: 'Joy' }, { id: 2, name: 'Marco' }],
  () => [{ id: 1, name: 'Joy', team: 'Kapre', number: 7 }, { id: 2, name: 'Marco', team: 'Duwende', number: 12 }],
  () => ({ id: 1, name: 'Joy', team: 'Kapre', number: 7, position: 'guard', note: 'plays very well at night' }),
  () => new Map<unknown, unknown>([[1, { a: 1 }], ['b', [2]]]),
  () => new Set(['a', 'b']),
  () => new Date(0),
  () => ({ at: new Date(0) }),
  () => null, () => undefined, () => ({ a: undefined, b: null, c: true }),
  () => "it's", () => ["it's", 'say "hi"', `both ' "`],
  () => 'two\nlines', () => ['two\nlines'],
  () => class Foo {}, () => class extends Error {}, () => function f() {}, () => () => 1, () => ({ f() {}, g: () => 1, h: class A {} }),
  () => new (class Player { name = 'Joy'; })(),
  () => new (class Empty {})(), () => ({}), () => [], () => Object.create(null), () => Object.assign(Object.create(null), { a: 1 }),
  () => new Error('plain'), () => new (class NotFound extends Error {})('lost'), () => new (class NotFoundError extends Error {})('lost2'), () => new TypeError('typ'),
  () => Object.assign(new Error('more'), { status: 503 }), () => Object.assign(new (class Conflict extends Error { status = 409; fields = { a: ['b'] }; })('c')),
  () => { const e = new Error('named'); e.name = 'MyError'; return e; },
  () => { class E extends Error { name = 'E'; } return new E('own name'); },
  () => { class E2 extends Error { get name() { return 'E2'; } } return new E2('own getter'); },
  () => Symbol('x'), () => ({ [Symbol('k')]: 1, a: 2 }), () => 5n, () => -0, () => [1.5, NaN, Infinity], () => /ab+/g, () => [/a/], () => Buffer.from('hi'), () => new Uint8Array([1, 2]),
  () => new Promise(() => {}),
  () => ({ long: 'x'.repeat(90) }), () => ({ 'with-dash': 1, 2: 2, ok_1: 3 }), () => [undefined, null], () => [, 1], () => new WeakMap(),
  () => { const a: { n: number; me?: unknown } = { n: 1 }; a.me = a; return a; }, () => ({ deep: { list: [[1, 2], [3]], o: { p: { q: 1 } } } }),
  () => Array.from({ length: 12 }, (_, i) => `player${i}`), () => Array.from({ length: 8 }, (_, i) => ({ i })),
  () => ({ a: [], b: {}, c: new Map(), d: new Set(), e: '' }), () => [true, false], () => new Array(3), () => ({ text: 'a\tb' }), () => 'x'.repeat(200), () => ['x'.repeat(100)],
  () => Array.from({ length: 27 }, (_, i) => 'abc'.slice(0, (i % 3) + 1)), () => ({ get a() { return 1; }, set b(x: number) {} }), () => new URL('https://paliga.example/a?b=1').href, () => new URLSearchParams('a=1&b=2'),
  () => Object.freeze([1]), () => new Proxy({ a: 1 }, {}), () => [['a', 1], ['b', 2]], () => Object.entries({ a: 1, b: 2 }), () => ({ user: { id: 1, name: 'Joy', roles: ['player', 'captain'], team: { id: 2, name: 'Kapre' } }, ok: true }),
];
describe('The console', () => {
  // Where an error comes from is not the same in both.
  const clean = (t: string) => t.replace(/\n\s+at .*?( \{)?(?=\n|$)/g, '$1');
  it.each(THINGS.map((f) => [String(f).slice(0, 70), f] as const))('writes %s like Node', (_, f) => expect(clean(line([f()]))).toBe(clean(format(f()))));
});
