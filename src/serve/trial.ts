/** Runs a file with tests, and counts what has failed. */
import { Machine, type More, type Start } from './run.ts';
import type { Tried } from './fill.ts';

export async function trial(start: Start, o: { fast?: boolean; more?: More } = {}): Promise<Tried> {
  const m = new Machine(start, o);
  await m.start();
  const over = () => m.dead || m.lines.some((l) => /^ℹ tests \d/m.test(l.t));
  for (let i = 0; i < 400 && !over(); i++) await m.wait(10);
  m.clock.stop();
  const all = m.lines.map((l) => l.t).join('\n');
  const count = (name: string) => Number(new RegExp(`^ℹ ${name} (\\d+)`, 'm').exec(all)?.[1] ?? 0);
  return { tests: count('tests'), fail: count('fail'), lines: m.lines.filter((l) => l.t !== 'The program has ended.') };
}
