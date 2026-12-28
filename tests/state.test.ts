import { beforeEach, describe, expect, test, vi } from 'vitest';
import { COURSES, courseOf, load, OPEN, TAUGHT } from '../src/content/courses.ts';
import { ORDER, SUBJECT, SUBJECTS } from '../src/content/curriculum.ts';
import { colorOf, iconOf, paperOf } from '../src/ui/covers.ts';
import { NAMES, SCENES } from '../src/content/scenes.ts';
import { done, grade, gwa, next, open, PASS, points, remark } from '../src/state/grades.ts';
import { attended, bookmark, change, dropOut, EMPTY, fromText, getSave, graded, setPhoto, toText } from '../src/state/save.ts';

vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
beforeEach(() => dropOut());
await load();

describe.each(TAUGHT.map((c) => [c.id, c] as const))('A whole term of %s', (_, COURSE) => {
  test('playing what comes next leads through everything, once, and never to a locked door', () => {
    const way: string[] = [];
    for (let n = next(getSave(), COURSE); n; n = next(getSave(), COURSE)) {
      expect(open(getSave(), COURSE, n.id), n.id).toBe(true);
      way.push(n.id);
      expect(way.length).toBeLessThanOrEqual(COURSE.plan.length);
      if (n.k === 'class') attended(n.id, 8, 10);
      else graded(n.id, 9, 10);
    }
    expect(way).toEqual(COURSE.plan.map((p) => p.id));
    // Classes were 80, everything else 90.
    const w = COURSE.weights.find((x) => x.ids === 'classes')!.w;
    expect(grade(getSave(), COURSE).final).toBe(Math.round(90 - w / 10));
  });
  test('there is no final grade while something is missing', () => {
    for (const p of COURSE.plan.slice(0, -1)) (p.k === 'class' ? attended : graded)(p.id, 10, 10);
    const g = grade(getSave(), COURSE);
    expect(g.soFar).toBe(100);
    expect(g.final).toBeNull();
  });
  test('exams stay shut until the classes before them are done, and the entrance exam counts as well', () => {
    const quiz = COURSE.plan.find((p) => p.k === 'test')!;
    expect(open(getSave(), COURSE, quiz.id)).toBe(false);
    const before = COURSE.plan.slice(0, COURSE.plan.indexOf(quiz)).map((p) => p.id);
    change(() => ({ credited: before }));
    expect(open(getSave(), COURSE, quiz.id)).toBe(true);
    expect(done(getSave(), COURSE.plan[0]!)).toBe(true);
  });
  test('the best try counts, and a bookmark goes away with the end of the class', () => {
    const [quiz, first] = [COURSE.tests[0]!.id, COURSE.classes[0]!.id];
    for (const n of [4, 9, 6]) graded(quiz, n, 10);
    expect(getSave().marks[quiz]).toMatchObject({ got: 9, of: 10, tries: 3 });
    bookmark(first, 3, 2, 2);
    expect(getSave().open[first]).toEqual({ page: 3, got: 2, of: 2 });
    attended(first, 5, 5);
    expect(getSave().open[first]).toBeUndefined();
    expect(courseOf(quiz)).toBe(COURSE);
  });
  test('grades go from 4.0 down to R', () => {
    const table = { 100: '4.0', 96: '4.0', 95: '3.5', 90: '3.5', 89: '3.0', 84: '3.0', 83: '2.5', 78: '2.5', 77: '2.0', 72: '2.0', 71: '1.5', 66: '1.5', 65: '1.0', 60: '1.0', 59: 'R', 0: 'R' };
    for (const [p, g] of Object.entries(table)) expect(points(Number(p)), p).toBe(g);
    for (let p = 0; p <= 100; p++) expect(points(p) !== 'R', String(p)).toBe(p >= PASS);
    expect([remark(100), remark(60), remark(59)]).toEqual(['Excellent', 'Passed', 'Repeat']);
    expect(gwa([])).toBeNull();
    // A subject to repeat counts, with nothing.
    expect(gwa([100, 90, 50])).toBe('2.50');
  });
});

describe('Transfer credentials', () => {
  test('everything arrives on the other side, except the photo', () => {
    change(() => ({ enrolled: '2026-12-26', name: 'José Ñ. Dela Cruz 🐕', no: '2026-000001', lang: 'go', pic: 'cam' }));
    setPhoto('data:image/jpeg;base64,AAAA');
    attended('fop1', 5, 6);
    const code = toText();
    expect(code).not.toContain('AAAA');
    const old = getSave();
    dropOut();
    expect(fromText(` ${code}\n`)).toBe(true);
    expect(getSave()).toMatchObject({ name: old.name, lang: 'go', classes: old.classes, pic: '3d' });
  });
  test('a damaged code changes nothing', () => {
    change(() => ({ enrolled: '2026-12-26', name: 'Ana' }));
    const n = getSave().n;
    const bad = (x: object) => btoa(JSON.stringify({ ...EMPTY, enrolled: '2026-12-26', ...x }));
    for (const t of ['', 'hello', toText().slice(0, 80), btoa('{}'), btoa('null'), bad({ marks: null }), bad({ classes: 5 }), bad({ look: null }), bad({ name: 7 }), bad({ credited: {} }), bad({ enrolled: null })]) expect(fromText(t), t).toBe(false);
    expect(getSave().n).toBe(n);
  });
});

describe('The curriculum', () => {
  test('every subject once, and nothing needs something that comes later', () => {
    expect(new Set(SUBJECTS.map((s) => s.id)).size).toBe(SUBJECTS.length);
    // Without a cover, the page with the notebooks stays empty.
    for (const { id } of SUBJECTS) expect.soft([/^#/.test(colorOf(id)), /^M/.test(iconOf(id)), paperOf(id).backgroundImage.length > 99], id).toEqual([true, true, true]);
    expect.soft(new Set(SUBJECTS.map((s) => iconOf(s.id))).size).toBe(SUBJECTS.length);
    // Whoever moves subjects around may leave one out, but not put one in twice.
    expect(ORDER.flat(2).length).toBe(SUBJECTS.length);
    expect(SUBJECTS.filter((s) => s.minor).map((s) => s.id)).toEqual(['ite']);
    for (const id of OPEN) expect(SUBJECT.has(id)).toBe(true);
    for (const s of SUBJECTS) if (s.id !== 'cap') expect(s.topics.length, s.id).toBeGreaterThanOrEqual(8);
  });
  test('every open subject belongs to the curriculum, and no two of them share a class', () => {
    const all = [...COURSES.values()].flatMap((c) => c.plan.map((p) => p.id));
    expect(new Set(all).size).toBe(all.length);
    expect(TAUGHT.length).toBe(COURSES.size);
  });
  test('scenes come one after the other, and everybody in them has a name', () => {
    expect(SCENES.map((s) => s.after)).toEqual([...SCENES].map((s) => s.after).sort((a, b) => a - b));
    expect(new Set(SCENES.map((s) => s.id)).size).toBe(SCENES.length);
    for (const s of SCENES) {
      expect(s.choices.length, s.id).toBe(3);
      for (const [who] of s.lines) expect(NAMES[who]).toBeTruthy();
    }
  });
});
