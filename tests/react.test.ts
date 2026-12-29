// @vitest-environment jsdom
/** Every React app in the lessons really runs here. The questions say what it shows, and a wrong word in a gap has to change something. */
import { describe, expect, it } from 'vitest';
import { guard } from '../src/box/compile.ts';
import { reacts } from '../src/content/collect.ts';
import { load, TAUGHT } from '../src/content/courses.ts';
import { inApp } from '../src/content/types.ts';
import { run } from './hands.ts';

await load();
const all = TAUGHT.flatMap((c) => reacts(c));

describe('React in the lessons', () => {
  it.each(all.filter((x) => !x.word).map((x, i) => [`${x.where} (${i + 1})`, x] as const))('%s', async (_, x) => {
    const r = await run(inApp(x.app, x.code));
    if (!x.app.oops) expect(r.bad).toEqual([]);
    if (x.right !== undefined) expect(x.log ? r.lines.join('\n') : r.text).toBe(x.right);
    else expect(r.text + r.lines.join('')).not.toBe('');
  });
  it.each(all.filter((x) => x.word !== undefined).map((x) => [x.where, x.word!, x] as const))('%s: "%s" leads to something else', async (_, __, x) => {
    if (x.style) return;
    const [a, b] = [await run(inApp(x.app, x.than!)), await run(inApp(x.app, x.code))];
    const all = (r: typeof a) => JSON.stringify([r.html, r.lines, r.path, r.title, r.bad, r.trail]);
    expect(all(b) === all(a), `"${x.word}" does the same`).toBe(false);
  });
  it('stops what never ends', async () => {
    expect(guard('while (a) b();')).toBe('while (__tick() && (a)) b();');
    expect(guard('for (let i = 0; i < 3; i++) x(";");')).toBe('for (let i = 0; __tick() && (i < 3); i++) x(";");');
    expect(guard('for (;;) {}')).toBe('for (; __tick();) {}');
    expect(guard('for (const x of list) "while (a)";')).toBe('for (const x of list) "while (a)";');
    expect((await run({ code: 'export default function App() { while (true) {} }' })).bad[0]).toContain('This loop never ends');
    expect((await run({ code: 'const A = () => <p><A /></p>; export default A;' })).bad[0]).toContain('contain itself');
  });
});
