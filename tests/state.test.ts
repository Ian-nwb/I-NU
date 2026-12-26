import { beforeEach, describe, expect, test, vi } from 'vitest';
import { OPEN, SUBJECT, SUBJECTS } from '../src/content/curriculum.ts';
import { FOP } from '../src/content/fop/index.ts';
import { NAMES, SCENES } from '../src/content/scenes.ts';
import { done, five, four, grade, next, open, PASS } from '../src/state/grades.ts';
import { attended, bookmark, change, dropOut, EMPTY, fromText, getSave, graded, setPhoto, toText } from '../src/state/save.ts';

vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
beforeEach(() => dropOut());

describe('A whole term', () => {
  test('playing what comes next leads through everything, once, and never to a locked door', () => {
    const way: string[] = [];
    for (let n = next(getSave(), FOP); n; n = next(getSave(), FOP)) {
      expect(open(getSave(), FOP, n.id), n.id).toBe(true);
      way.push(n.id);
      expect(way.length).toBeLessThanOrEqual(FOP.plan.length);
      if (n.k === 'class') attended(n.id, 8, 10);
      else graded(n.id, 9, 10);
    }
    expect(way).toEqual(FOP.plan.map((p) => p.id));
    // Classes count 10, everything else 90.
    expect(grade(getSave(), FOP).final).toBe(89);
  });
  test('there is no final grade while something is missing', () => {
    for (const p of FOP.plan.slice(0, -1)) (p.k === 'class' ? attended : graded)(p.id, 10, 10);
    const g = grade(getSave(), FOP);
    expect(g.soFar).toBe(100);
    expect(g.final).toBeNull();
  });
  test('exams stay shut until the classes before them are done, and the entrance exam counts as well', () => {
    const quiz = FOP.plan.find((p) => p.k === 'test')!;
    expect(open(getSave(), FOP, quiz.id)).toBe(false);
    const before = FOP.plan.slice(0, FOP.plan.indexOf(quiz)).map((p) => p.id);
    change(() => ({ credited: before }));
    expect(open(getSave(), FOP, quiz.id)).toBe(true);
    expect(done(getSave(), FOP.plan[0]!)).toBe(true);
  });
  test('the best try counts, and a bookmark goes away with the end of the class', () => {
    graded('fop-q1', 4, 10);
    graded('fop-q1', 9, 10);
    graded('fop-q1', 6, 10);
    expect(getSave().marks['fop-q1']).toMatchObject({ got: 9, of: 10, tries: 3 });
    bookmark('fop1', 3, 2, 2);
    expect(getSave().open['fop1']).toEqual({ page: 3, got: 2, of: 2 });
    attended('fop1', 5, 5);
    expect(getSave().open['fop1']).toBeUndefined();
  });
  test('both scales agree on who passes', () => {
    for (let p = 0; p <= 100; p++) expect(Number(five(p)) <= 3, String(p)).toBe(p >= PASS);
    expect([four(100), five(100)]).toEqual(['4.00', '1.00']);
    // One goes up, the other goes down.
    for (let p = 61; p <= 100; p++) expect(Number(four(p))).toBeGreaterThanOrEqual(Number(four(p - 1)));
    for (let p = 1; p <= 100; p++) expect(Number(five(p))).toBeLessThanOrEqual(Number(five(p - 1)));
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
    const when = (id: string) => SUBJECT.get(id)!.year * 10 + SUBJECT.get(id)!.term;
    for (const s of SUBJECTS) for (const n of s.needs) expect(when(n), `${s.id} needs ${n}`).toBeLessThan(when(s.id));
    expect(SUBJECTS.filter((s) => s.minor).map((s) => s.id)).toEqual(['ite']);
    for (const id of OPEN) expect(SUBJECT.has(id)).toBe(true);
    for (const s of SUBJECTS) if (s.id !== 'cap') expect(s.topics.length, s.id).toBeGreaterThanOrEqual(8);
  });
  test('there is a scene for every class, and everybody in it has a name', () => {
    expect(SCENES.map((s) => s.after)).toEqual(FOP.classes.map((_, i) => i + 1));
    for (const s of SCENES) {
      expect(s.choices.length).toBe(3);
      for (const [who] of s.lines) expect(NAMES[who]).toBeTruthy();
    }
  });
});
