import { describe, expect, test } from 'vitest';
import { best, blank, judge, outputs, ready, seeded } from '../src/content/judge.ts';
import { blocksOf, exercises, isTask, pagesOf, programs, sessions } from '../src/content/collect.ts';
import initSqlJs from 'sql.js';
import { ask } from '../src/content/ask.ts';
import { COURSES, load } from '../src/content/courses.ts';
import { DB } from '../src/content/db.ts';
import { SUBJECT } from '../src/content/curriculum.ts';
import { MAKERS } from '../src/content/fop/tests.ts';
import { placeOf, forLang, type Page, type Task } from '../src/content/types.ts';
import { LANG, ORDER, say, VARS } from '../src/content/words.ts';
import { runAsm } from '../src/lang/cpu.ts';
import { far, linesOf, machine, play, typed } from '../src/lang/term.ts';
import { cut, holed, holedCode, plainLines, put, ran } from '../src/lang/variants.ts';
import type { Real } from '../src/state/save.ts';

const texts = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(texts) : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : []);

function check(t: Task, where: string, lang: Real): void {
  const at = `${where} (${lang}): ${t.q}`;
  expect.soft(judge(t, best(t, lang), lang), at).toBe(1);
  expect.soft(ready(t, blank(t)), at).toBe(false);
  expect.soft(judge(t, blank(t), lang), at).toBeLessThan(1);
  if (t.t === 'pick') {
    expect.soft(new Set(t.options.map((o) => say(o, lang))).size, at).toBe(t.options.length);
    expect.soft(t.options.length, at).toBeGreaterThanOrEqual(2);
  }
  if (t.t === 'says') {
    expect.soft(t.options.length, at).toBeGreaterThanOrEqual(3);
    expect.soft(new Set(t.options).size, at).toBe(t.options.length);
  }
  if (t.t === 'out') {
    expect.soft(ran(t.src, lang).error, `${at}\n${t.src}`).toBeUndefined();
    expect.soft(outputs(t, lang).length, `${at}\n${t.src}\n${JSON.stringify(outputs(t, lang))}`).toBeGreaterThanOrEqual(3);
  }
  if (t.t === 'fill' || t.t === 'bug') {
    const c = cut(t.src);
    const h = holedCode(t.src, lang);
    expect.soft(h.holes.length, at).toBeGreaterThan(0);
    for (const x of h.holes) {
      const shown = x.options.map((o) => o.map((k) => k.s).join('').trim());
      expect.soft(new Set(shown).size, `${at}: ${shown.join(' | ')}`).toBe(shown.length);
    }
    const right = ran(put(c, []), lang);
    expect.soft(right.error, `${at}\n${put(c, [])}`).toBeUndefined();
    expect.soft(right.out, at).not.toBe('');
    c.holes.forEach((options, i) =>
      options.forEach((o, k) => {
        if (!k) return;
        const wrong = ran(put(c, c.holes.map((_, j) => (j === i ? k : 0))), lang);
        expect.soft(wrong.error || wrong.out !== right.out, `${at}: "${o}" gives the same answer`).toBeTruthy();
      }),
    );
    if (t.t === 'bug') {
      expect.soft(c.holes.length, at).toBe(1);
      expect.soft(c.holes[0]!.length, at).toBeGreaterThanOrEqual(3);
    }
  }
  if (t.t === 'fillraw') expect.soft(holed(t.code, (s) => plainLines(s, t.paint)).holes.length, at).toBeGreaterThan(0);
  if (t.t === 'sort') expect.soft(new Set(t.bins.flatMap(([, i]) => i)).size, at).toBe(t.bins.flatMap(([, i]) => i).length);
  if (t.t === 'match') expect.soft(new Set(t.pairs.map(([, b]) => say(b, lang))).size, at).toBe(t.pairs.length);
}

await load();
describe.each([...COURSES.values()].map((c) => [SUBJECT.get(c.id)!.title, c] as const))('%s', (_, COURSE) => {
  const makers = [...(COURSE.id === 'fop' ? MAKERS : []), ...COURSE.classes.flatMap((c) => (c.quiz ?? []).filter((x) => typeof x === 'function'))];
  test('every program runs in every language', () => {
    for (const { where, src } of programs(COURSE)) for (const lang of ORDER) expect.soft(ran(src, lang).error, `${where}\n${src}`).toBeUndefined();
  });
  test('every task can be solved, and only the right way', () => {
    for (const { where, page } of pagesOf(COURSE))
      for (const lang of ORDER) {
        const p = forLang(page, lang);
        if (isTask(p)) check(p, where, lang);
      }
  });
  test('quizzes and exams: every question, two hundred times', () => {
    for (const t of COURSE.tests.filter((x) => x.pool)) {
      expect.soft(t.pool!.from.length, t.id).toBeGreaterThanOrEqual(t.pool!.n);
      t.pool!.from.forEach((x, i) => typeof x !== 'function' && ORDER.forEach((lang) => check(x, `${t.id} question ${i + 1}`, lang)));
    }
    makers.forEach((m, i) => {
      for (let s = 0; s < 200; s++) check(m(seeded(s * 7 + i)), `maker ${i + 1} seed ${s}`, ORDER[s % ORDER.length]!);
    });
    COURSE.entrance?.forEach((e) => e.tasks.forEach((x) => typeof x !== 'function' && check(x, `entrance ${e.cls}`, 'java')));
  });
  const prose = (p: Page, lang: Real): string[] => {
    const q = forLang(p, lang);
    const own = q.t === 'note' ? [q.title] : [q.q, q.why, ...(q.t === 'pick' ? q.options : [])];
    return [...own, ...blocksOf(p, lang).filter((b) => !['raw', 'code', 'sql', 'try', 'web', 'react', 'serve', 'rules', 'shell', 'session'].includes(b.b)).flatMap(texts)];
  };
  test('every word in curly brackets exists in every language', () => {
    const known = new Set([...Object.keys(LANG.java), 'lang', 'hello']);
    for (const { where, page } of pagesOf(COURSE)) for (const lang of ORDER) for (const t of prose(page, lang)) for (const m of t.matchAll(/\{([a-z]+)\}/g)) if (!known.has(m[1]!)) expect.soft(m[0], `${where}: ${t}`).toBe('a known word');
  });
  test.runIf(SUBJECT.get(COURSE.id)!.own)('variables in the running text get a dollar sign in PHP', () => {
    // Everything that is a variable somewhere in the programs of this subject.
    const vars = new Set(programs(COURSE).flatMap((p) => [...p.src.matchAll(/^\s*([a-zA-Z]\w*)(?=(: [\w<>, ]+)? = )|\bfor (\w+)(?: in)|\((?:self, )?(\w+)(?=: )|, (\w+)(?=: )/gm)].flatMap((m) => [m[1], m[3], m[4], m[5]])).filter((x): x is string => !!x));
    const spans = (x: unknown): string[] => {
      if (typeof x === 'string') return [...x.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
      if (Array.isArray(x)) return x.flatMap(spans);
      if (!x || typeof x !== 'object') return [];
      const o = x as { b?: string; t?: string };
      if (o.b === 'by' || o.b === 'raw' || o.b === 'code' || o.t === 'per') return [];
      return Object.entries(x).flatMap(([k, v]) => (k === 'src' || k === 'code' ? [] : spans(v)));
    };
    const all = [...COURSE.classes.flatMap((c) => spans([c.pages, c.keys])), ...COURSE.tests.flatMap((t) => spans([t.pages, t.pool?.from.filter((x) => typeof x !== 'function')])), ...makers.flatMap((m, i) => spans(m(seeded(i))))];
    for (const s of all) for (const m of s.replace(/^~.*|\{\w+\}|"[^"]*"|\\./g, ' ').matchAll(/(?<![\w.])[A-Za-z]\w*(?!\w|\()/g)) if (!VARS.has(m[0]) && vars.has(m[0])) expect.soft(m[0], s).toBe('in the list VARS, or behind a ~');
    expect(say('`~{a: 1}` and `~/a`', 'php')).toBe('`{a: 1}` and `~/a`');
    expect(say('`{not}(age < 18)` and `if`', 'php')).toBe('`!($age < 18)` and `if`');
    expect(say('An {arr}. {fns} and an **{arr}** of `x`', 'py')).toBe('A list. Functions and a **list** of `x`');
  });
  test('databases answer every question, and a wrong choice changes the answer', async () => {
    const engine = await initSqlJs();
    const same = (db: string, q: string) => {
      const a = ask(engine, DB[db]!, q);
      return a.error ? `error ${a.error}` : JSON.stringify([a.cols, a.rows, a.changed]);
    };
    const all = [...pagesOf(COURSE), ...COURSE.classes.flatMap((c) => (c.quiz ?? []).filter((x) => typeof x !== 'function').map((page) => ({ where: `${c.id} quiz`, page: page as Page })))];
    for (const { where, page } of all) {
      for (const b of blocksOf(page, 'java')) {
        if (b.b === 'sql' || (b.b === 'try' && b.kind === 'sql')) {
          const q = b.b === 'sql' ? b.q : b.code;
          expect.soft(DB[b.db!], `${where}: ${b.db}`).toBeTruthy();
          if (!/-- error/.test(q)) expect.soft(same(b.db!, q), `${where}\n${q}`).not.toMatch(/^error/);
          else expect.soft(same(b.db!, q), `${where}\n${q}`).toMatch(/^error/);
        }
      }
      const t = page as Task;
      if (t.t !== 'fillraw' || !t.db) continue;
      const c = cut(t.code);
      const right = same(t.db, put(c, []));
      expect.soft(right, `${where}\n${put(c, [])}`).not.toMatch(/^error/);
      c.holes.forEach((options, i) => options.forEach((o, k) => k && expect.soft(same(t.db!, put(c, c.holes.map((_, j) => (j === i ? k : 0)))), `${where}: "${o}" gives the same answer\n${t.code}`).not.toBe(right)));
    }
  });
  test('the small processor runs every program to its end', () => {
    const all = [...pagesOf(COURSE), ...COURSE.classes.flatMap((c) => (c.quiz ?? []).map((x, i) => ({ where: `${c.id} quiz ${i + 1}`, page: (typeof x === 'function' ? x(seeded(i + 1)) : x) as Page })))];
    const prints = (code: string, mem?: Record<number, number>) => {
      try {
        return runAsm(code, mem).out.join('\n');
      } catch (e) {
        return `error: ${(e as Error).message}`;
      }
    };
    for (const { where, page } of all) {
      for (const b of blocksOf(page, 'java')) {
        if (b.b === 'cpu') expect.soft(prints(b.code, b.mem), `${where}\n${b.code}`).not.toMatch(/^error/);
        if (b.b === 'raw' && b.paint === 'asm' && b.out !== undefined) expect.soft(prints(b.code), `${where}\n${b.code}`).toBe(b.out);
      }
      const t = page as Task;
      if (t.t !== 'fillraw' || t.paint !== 'asm') continue;
      const c = cut(t.code);
      const right = prints(put(c, []));
      expect.soft(right, `${where}\n${put(c, [])}`).not.toMatch(/^error/);
      if (t.out !== undefined) expect.soft(right, where).toBe(t.out);
      c.holes.forEach((options, i) => options.forEach((o, k) => k && expect.soft(prints(put(c, c.holes.map((_, j) => (j === i ? k : 0)))), `${where}: "${o}" gives the same answer\n${t.code}`).not.toBe(right)));
    }
  });
  test('text that may not wrap is short enough for a phone', () => {
    const all = [...pagesOf(COURSE), ...COURSE.classes.flatMap((c) => (c.quiz ?? []).filter((x) => typeof x !== 'function').map((page) => ({ where: `${c.id} quiz`, page: page as Page })))];
    for (const { where, page } of all) for (const lang of ORDER) for (const b of blocksOf(page, lang)) if (b.b === 'raw' && b.paint === 'txt') for (const l of b.code.split('\n')) expect.soft(l.length, `${where}: ${l}`).toBeLessThanOrEqual(42);
  });
  test('exercises at a command line can be done, and are not done before', () => {
    for (const { where, x } of exercises(COURSE)) {
      if (x.goals.length) expect.soft(far(x, []), `${where} is done before it begins`).toBeLessThan(1);
      expect.soft(x.goals.length ? play(x, []).done.every(Boolean) : false, where).toBe(false);
      const { log, done } = play(x, linesOf(x.way));
      done.forEach((d, i) => expect.soft(d, `${where}, the solution does not reach: ${x.goals[i]![0]}`).toBe(true));
      const { oops } = x as { oops?: boolean };
      if (x.kind !== 'linux' || !oops) for (const l of log) expect.soft(l.out, `${where}: ${l.prompt}${l.line}`).not.toMatch(/% (Invalid|Incomplete|Ambiguous|There is|First|OSPF:|This is|Bad)|command not found|^(fatal|usage|bash|error: (pathspec|unknown))/m);
      // Sometimes the first step is to see what is wrong.
      if (x.kind === 'win' && !oops) for (const l of log) expect.soft(l.out, `${where}: ${l.prompt}${l.line}`).not.toMatch(/^(\w+-\w+|ParserError|Exception|RuntimeException|Invalid\w+): /m);
    }
  });
  test('what is said about Linux and Git is what they say', () => {
    for (const { where, x, lines, right } of sessions(COURSE)) {
      const log = typed(machine(placeOf(x)), linesOf(lines));
      // PowerShell puts empty lines around its tables. In an answer, they would only be in the way.
      if (right !== undefined) expect.soft((log[log.length - 1]?.out ?? '').replace(x.win ? /^\n+|\n+$/g : /$^/, ''), `${where}:\n${lines}`).toBe(right);
      else if (x.win && !x.oops) for (const l of log) expect.soft(l.out, `${where}: ${l.line}`).not.toMatch(/^(\w+-\w+|ParserError|Exception|RuntimeException|Invalid\w+): /m);
      else if (x.mongo && !x.oops) for (const l of log) expect.soft(l.out, `${where}: ${l.line}`).not.toMatch(/^\w*Error/);
      else if (!x.oops) for (const l of log) expect.soft(l.out, `${where}: ${l.line}`).not.toMatch(/command not found|^(fatal|error|bash|usage|CONFLICT)[: ]/m);
    }
  });
  test('questions to MongoDB are answered, and the wrong words find something else', () => {
    for (const { where, page: q } of pagesOf(COURSE)) {
      if (q.t !== 'fillraw' || !q.mongo) continue;
      const gaps = cut(q.code);
      const none = gaps.holes.map(() => 0);
      const ask = (picks: number[]) => typed(machine({ kind: 'mongo', ...q.mongo! }), linesOf(put(gaps, picks))).at(-1)?.out;
      const right = ask(none);
      expect.soft(right, where).not.toMatch(/^\w*Error/);
      gaps.holes.forEach((all, i) => all.slice(1).forEach((word, k) => expect.soft(ask(none.map((_, j) => (j === i ? k + 1 : 0))), `${where}: "${word}" does the same`).not.toBe(right)));
    }
  });
  test('toys are programs without spelling mistakes', () => {
    for (const { where, page } of pagesOf(COURSE)) for (const b of blocksOf(page, 'java')) if (b.b === 'toy') expect.soft(() => new Function(b.js), where).not.toThrow();
  });
  test('titles are plain text', () => {
    for (const c of COURSE.classes) expect.soft(c.title + c.goal, c.id).not.toMatch(/`|\*\*/);
    for (const { where, page } of pagesOf(COURSE)) if (page.t === 'note') expect.soft(page.title, where).not.toMatch(/`|\*\*/);
  });
  test('what stands out has two stars, one alone would be shown', () => {
    const lone = /(?<![\w*/)\]])\*[A-Za-z“][^*\n]{1,50}[A-Za-z.!?”…]\*(?![\w*/(])/;
    for (const { where, page } of pagesOf(COURSE)) for (const t of prose(page, 'java')) expect.soft(t.replace(/`[^`]*`/g, '').replaceAll('**', ''), where).not.toMatch(lone);
  });
  test('the plan holds together', () => {
    const ids = [...COURSE.classes.map((c) => c.id), ...COURSE.tests.map((t) => t.id)];
    expect.soft([...COURSE.plan.map((p) => p.id)].sort()).toEqual([...ids].sort());
    expect.soft(COURSE.weights.reduce((n, w) => n + w.w, 0)).toBe(100);
    for (const c of COURSE.classes) {
      expect.soft(c.keys.length, c.id).toBeGreaterThanOrEqual(3);
      expect.soft(c.pages.filter(isTask).length, c.id).toBeGreaterThanOrEqual(4);
    }
  });
});
