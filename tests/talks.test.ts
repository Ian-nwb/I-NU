import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { COURSES, load, TAUGHT } from '../src/content/courses.ts';
import { SUBJECT } from '../src/content/curriculum.ts';
import { AT_NIGHT, PLACES } from '../src/content/places.ts';
import { questions } from '../src/content/quiz.ts';
import { Chat, fill, hasNews, holds, type Facts, type Talk } from '../src/content/talk.ts';
import { professor, TALKS } from '../src/content/talks/index.ts';
import { EMPTY, type Save } from '../src/state/save.ts';
import { CAST } from '../src/three/cast.ts';
import { Ground } from '../src/three/place.ts';

const somebody = (over: Partial<Facts> = {}): Facts => ({ name: 'Ana', lang: 'java', langName: 'Java', year: 1, classes: 0, left: 459, subject: 'Fundamentals of Programming', prof: 'Prof. Semi Colonia', night: false, hour: 9, day: 'Monday', done: false, grad: false, told: {}, ...over });
const STUDENTS: Facts[] = [
  somebody(),
  somebody({ classes: 7, hour: 12 }),
  somebody({ classes: 60, year: 2, night: true, hour: 23 }),
  somebody({ classes: 140, year: 2, hour: 17, day: 'Sunday' }),
  somebody({ classes: 260, year: 3, night: true, hour: 19 }),
  somebody({ classes: 400, year: 4, hour: 6 }),
  somebody({ classes: 459, left: 0, year: 4, night: true, hour: 2, done: true, grad: true }),
];
/** The same dice every time. */
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

let everybody: Talk[] = [];
const save = (n: number): Save => {
  const s = structuredClone(EMPTY);
  for (const c of TAUGHT) for (const p of c.plan) if (p.k === 'class' && n-- > 0) s.classes[p.id] = { got: n % 4 ? 3 : 4, of: 4, at: 1, tries: 1 };
  return s;
};
beforeAll(async () => {
  await load();
  const s = save(200);
  everybody = [...TALKS.values(), ...TAUGHT.map((c) => professor(c, s, SUBJECT.get(c.id)!.title, somebody({ classes: 200 })))];
});

describe('talks', () => {
  test('every answer leads somewhere, and every part can be reached', () => {
    for (const t of everybody) {
      const keys = new Set(t.parts.map((p) => p.key));
      const used = new Set(['hello', 'bye']);
      for (const p of t.parts) {
        const at = `${t.id} # ${p.key}`;
        if (p.key.startsWith('news:')) used.add(p.key);
        expect.soft(p.lines.length, `${at} says nothing`).toBeGreaterThan(0);
        expect.soft(p.replies.length && p.next, `${at} has answers and goes on by itself`).toBeFalsy();
        expect.soft(new Set(p.replies.map((r) => r.say)).size, `${at} offers the same twice`).toBe(p.replies.length);
        for (const to of [...p.replies.map((r) => r.to), ...(p.next ? [p.next] : [])]) {
          if (to.startsWith('@item:')) continue;
          const key = to.startsWith('@') ? (to.split('>')[1] ?? 'menu') : to;
          used.add(key);
          expect.soft(keys.has(key) || key === 'end' || key === 'bye', `${at} leads to ${key}`).toBe(true);
        }
      }
      for (const k of keys) expect.soft(used.has(k), `${t.id} never gets to ${k}`).toBe(true);
    }
  });
  test('whatever is asked for can happen', () => {
    const given = new Set(everybody.flatMap((t) => t.parts.flatMap((p) => [...p.gives, ...(p.key.startsWith('news:') ? [p.key.slice(5)] : [])].map((k) => (k.includes('.') ? k : `${t.id}.${k}`)))));
    for (const t of everybody)
      for (const n of t.parts.flatMap((p) => [...p.need, ...p.replies.flatMap((r) => r.need)])) {
        const k = n.replace(/^!/, '');
        if (/^([yn]\d+|night|early|noon|late|weekend|done|grad|quizgood|goal)$/.test(k)) continue;
        expect.soft(given.has(k.includes('.') ? k : `${t.id}.${k}`), `${t.id} waits for ${k}`).toBe(true);
      }
  });
  test('it fits on the screen of a small phone', () => {
    for (const t of everybody)
      for (const p of t.parts) {
        for (const l of p.lines) expect.soft(l.text.length, `${t.id} # ${p.key}: ${l.text}`).toBeLessThanOrEqual(270);
        for (const r of p.replies) expect.soft(r.say.length, `${t.id} # ${p.key}: ${r.say}`).toBeLessThanOrEqual(64);
        for (const f of STUDENTS) expect.soft(p.replies.filter((r) => r.need.every((n) => holds(n, f, t.id))).length, `${t.id} # ${p.key}`).toBeLessThanOrEqual(5);
      }
  });
  test('nobody gets stuck: hundreds of talks, with students of every year', () => {
    const heard = new Set<string>();
    const name = (t: Talk, p: Talk['parts'][number]) => `${t.id} # ${p.key} ${p.need.join(' ')}`;
    for (const t of everybody)
      // The same person meets many students, until everything that was written down has been said.
      for (let life = 0; life < 400 && (life < STUDENTS.length || t.parts.some((p) => !heard.has(name(t, p)))); life++) {
        const f = { ...STUDENTS[life % STUDENTS.length]!, told: {} as Record<string, number> };
        const roll = dice(life * 1000 + t.id.length + 1);
        for (let round = 0; round < 30; round++) {
          const c = new Chat(
            t,
            () => f,
            (keys) => keys.forEach((k) => (f.told[k] = 1)),
            (k) => delete f.told[k],
          );
          let steps = 0;
          for (; !c.over && steps < 400; steps++) {
            if (c.special) {
              const { what, then } = c.special;
              c.answer(roll() < 0.5 ? (what === 'penalty' ? 'goal' : 'quizgood') : null, then);
              continue;
            }
            heard.add(name(t, c.part!));
            expect(fill(c.line!.text, f), `${t.id} # ${c.part!.key}`).not.toMatch(/\{(name|lang|year|day|greet|prof|subject|n|left)\}/);
            const all = c.replies;
            if (all.length) {
              const r = all[Math.floor(roll() * all.length)]!;
              if (r.to.startsWith('@item:')) break;
              c.go(r.to);
            } else c.more();
          }
          expect(steps, `${t.id} never ends`).toBeLessThan(400);
        }
      }
    expect(everybody.flatMap((t) => t.parts.map((p) => name(t, p))).filter((x) => !heard.has(x))).toEqual([]);
  });
  test('news are told once, and only by people who know you', () => {
    const t = TALKS.get('dodong')!;
    const f = somebody({ classes: 3 });
    const talk = () => new Chat(t, () => f, (keys) => keys.forEach((k) => (f.told[k] = 1)));
    expect(hasNews(t, f)).toBe(false);
    expect(talk().part!.need).toContain('!met');
    expect(hasNews(t, f)).toBe(true);
    expect(talk().part!.key).toBe('news:loan');
    expect(hasNews(t, f)).toBe(false);
    expect(talk().part!.key).toBe('hello');
    // He pays it back. Only if you gave him something, and with a star if it was more.
    f.classes = 6;
    expect(hasNews(t, f)).toBe(false);
    f.told['dodong.lent'] = 1;
    f.told['dodong.star'] = 1;
    expect(talk().part!.need).toContain('star');
  });
  test('a question that was answered goes away, a quiz stays', () => {
    const f = somebody({ classes: 1, told: { 'kaye.met': 1 } });
    const c = new Chat(TALKS.get('kaye')!, () => f, () => undefined);
    c.go('menu');
    expect(c.replies.map((r) => r.to)).toEqual(['quizme', 'how', 'group', 'nothing', 'bye']);
    c.go('nothing');
    c.go('quizme');
    c.go('menu');
    expect(c.replies.map((r) => r.to)).toEqual(['quizme', 'how', 'group', 'bye']);
    // Somebody with more than one answer can be asked again.
    const m = new Chat(TALKS.get('manang')!, () => ({ ...f, told: { 'manang.met': 1 } }), () => undefined);
    for (const left of [true, false]) {
      m.go('how');
      m.go('menu');
      expect(m.replies.some((r) => r.to === 'how')).toBe(left);
    }
  });
  test('you can always say goodbye', () => {
    for (const t of everybody) for (const p of t.parts.filter((x) => x.key === 'menu')) expect.soft(p.replies.some((r) => r.to === 'bye' && !r.need.length), t.id).toBe(true);
  });
  test('everybody in a place has something to say, and a face', () => {
    const ids = PLACES.flatMap((p) => [...p.who, ...p.things]);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...TALKS.keys()].sort()).toEqual([...ids].sort());
    for (const p of PLACES) {
      const set = readFileSync(new URL(`../src/three/sets/${p.id}.ts`, import.meta.url), 'utf8');
      for (const id of [...p.who, ...p.things]) expect.soft(set, `${id} in the ${p.id}`).toContain(`id: '${id}'`);
      for (const id of p.who) expect.soft(!!CAST[id] || id.startsWith('inu') || id === 'miming', id).toBe(true);
    }
    for (const id of AT_NIGHT) expect(ids).toContain(id);
  });
  test('the tricks and sounds exist', () => {
    const sounds = readFileSync(new URL('../src/ui/sound.ts', import.meta.url), 'utf8');
    for (const t of everybody)
      for (const l of t.parts.flatMap((p) => p.lines))
        for (const x of l.tricks) {
          if (x.startsWith('fx ')) expect.soft(sounds, `${t.id}: ${x}`).toContain(`'${x.slice(3)}'`);
          else expect.soft(['hop', 'shake', 'spin', 'wave', 'cheer', 'id'], `${t.id}: ${x}`).toContain(x);
        }
  });
});

describe('office hours', () => {
  test('a new student, one in the middle, and one who is done', () => {
    const fop = COURSES.get('fop')!;
    const f = somebody();
    const what = (s: Save, key: string) => professor(fop, s, 'Fundamentals of Programming', f).parts.filter((p) => p.key === key);
    expect(what(EMPTY, 'how')[0]!.lines[0]!.text).toMatch(/not handed in anything/);
    expect(what(EMPTY, 'menu')[0]!.replies.map((r) => r.to)).not.toContain('quizme');
    const s = save(5);
    expect(what(s, 'how')[0]!.lines[0]!.text).toMatch(/percent so far/);
    expect(what(s, 'weak')[0]!.replies.some((r) => r.to.startsWith('@item:'))).toBe(true);
    for (const t of fop.tests) s.marks[t.id] = { got: 9, of: 10, at: 1, tries: 1 };
    for (const k of fop.classes) s.classes[k.id] = { got: 5, of: 5, at: 1, tries: 1 };
    expect(what(s, 'how')[0]!.lines[0]!.text).toMatch(/It is all in/);
    expect(what(s, 'weak')[0]!.lines[0]!.text).toMatch(/^Nothing/);
  });
  test('questions come only from classes that were attended', () => {
    const roll = dice(7);
    expect(questions({ ...save(0) }, TAUGHT, 5, roll)).toEqual([]);
    const s = save(20);
    for (let i = 0; i < 40; i++)
      for (const { task, order, cls } of questions(s, TAUGHT, 5, roll)) {
        expect(s.classes[cls], cls).toBeTruthy();
        expect([...order].sort()).toEqual(task.options.map((_, k) => k));
      }
    // After a whole subject, there is enough to ask in every one of them.
    const all = save(9999);
    for (const c of TAUGHT) expect.soft(questions(all, [c], 5, roll).length, c.id).toBe(5);
  });
});

describe('walking', () => {
  const room = new Ground([0, 0, 6, 6], [
    [0, 2.8, 4.6, 3.2],
    [2, 4.5, 2.4, 4.9],
  ]);
  test('around the table, not through it', () => {
    const way = room.way([1, 1], [1, 5])!;
    expect(way.length).toBeGreaterThan(1);
    let at: [number, number] = [1, 1];
    for (const to of way) {
      for (let k = 0; k <= 40; k++) expect(room.free(at[0] + ((to[0] - at[0]) * k) / 40, at[1] + ((to[1] - at[1]) * k) / 40)).toBe(true);
      at = to;
    }
    expect(Math.hypot(at[0] - 1, at[1] - 5)).toBeLessThan(0.3);
  });
  test('straight on where nothing stands, and next to the table when somebody taps on it', () => {
    expect(room.way([1, 1], [5, 1])).toHaveLength(1);
    const [x, z] = room.nearest(2, 3);
    expect(room.free(x, z)).toBe(true);
    expect(Math.hypot(x - 2, z - 3)).toBeLessThan(0.9);
  });
  test('no way is no way', () => {
    const wall = new Ground([0, 0, 4, 4], [[-1, 1.8, 5, 2.2]]);
    expect(wall.way([1, 0.5], [1, 3.5])).toBeNull();
  });
});
