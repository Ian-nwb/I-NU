/** Starts a server, and sends everything to it that stands in `asks`, one after the other. For tests and for the ones who write lessons. */
import type { Served } from '../content/types.ts';
import { Client, read, type Got } from './client.ts';
import { prepare } from './compile.ts';
import { data } from './data.ts';
import { Machine, type Line } from './run.ts';

interface Process {
  listeners(e: string): ((x: unknown) => void)[];
  removeAllListeners(e: string): void;
  on(e: string, f: (x: unknown) => void): void;
}
const process = (globalThis as { process?: Process }).process;

/** What was heard on the open lines after a step: who, and what. */
export type Turn = { text: string; got?: Got; heard?: string[] };
export async function play(code: string, s: Served): Promise<{ lines: Line[]; turns: Turn[] }> {
  let m: Machine;
  try {
    m = new Machine({ ...prepare({ [s.name ?? 'server.js']: code, ...s.files }), main: s.name, env: s.env }, { fast: true, more: data(s.docs, s.cloud) });
  } catch (e) {
    return { lines: [{ kind: 'error', t: (e as Error).message }], turns: [] };
  }
  return calm(() => all(m, s), (e) => m.fell(e));
}
/** A broken promise for which nobody waits ends a real Node, and so does an error in a callback. Here it should only end the small one. */
export async function calm<T>(f: () => Promise<T>, fell: (e: unknown) => void): Promise<T> {
  const kinds = ['unhandledRejection', 'uncaughtException'];
  const old = kinds.map((k) => process?.listeners(k) ?? []);
  for (const k of kinds) {
    process?.removeAllListeners(k);
    process?.on(k, fell);
  }
  try {
    return await f();
  } finally {
    kinds.forEach((k, i) => {
      process?.removeAllListeners(k);
      for (const g of old[i]!) process?.on(k, g);
    });
  }
}
async function all(m: Machine, s: Served): Promise<{ lines: Line[]; turns: Turn[] }> {
  await m.start();
  // A program without requests may still be waiting for something.
  if (!s.asks?.length) for (let i = 0; i < 250 && !m.dead && (i < 8 || m.clock.next !== undefined); i++) await m.wait(20);
  const c = new Client();
  const turns: Turn[] = [];
  let heard: string[] = [];
  m.frame = (who, t) => void heard.push(`${who} hears: ${t}`);
  m.part = (t) => void heard.push(t);
  for (const text of s.asks ?? []) {
    const step = read(text, c.vars);
    heard = [];
    if (step.do === 'wait') await m.wait(step.ms);
    else if (step.do === 'stop') await m.stop();
    else if (step.do === 'open') {
      const got = await m.open(step.who, step.text, c.dress({ method: 'GET', path: step.text, headers: {} }, m.clock.now()).headers);
      turns.push({ text, got, heard });
      continue;
    } else if (step.do === 'say') await m.says(step.who, step.text);
    else if (step.do === 'leave') await m.leaves(step.who);
    else {
      // Whoever asks for something else hangs up first.
      m.hangUp();
      const got = await m.ask(c.dress(step.ask, m.clock.now()));
      c.learn(got, step.keep, m.clock.now());
      turns.push({ text, got, ...(heard.length ? { heard } : {}) });
      continue;
    }
    turns.push({ text, ...(heard.length ? { heard } : {}) });
  }
  m.clock.stop();
  return { lines: m.lines, turns };
}
