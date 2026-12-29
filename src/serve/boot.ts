/**
 * The inside of the hidden frame in which the servers of the lessons run. vite.config.ts makes one text out of this file,
 * and ui/ServeBox.tsx puts it into a frame that may not reach anything outside. The tests use the Machine directly.
 */
import type { Ask, Got } from './client.ts';
import type { CloudWorld } from '../cloud/cloud.ts';
import { data } from './data.ts';
import type { Doc } from './mongo.ts';
import { net } from './net.ts';
import { Machine, type Line, type Start } from './run.ts';
import type { Tried } from './fill.ts';
import { trial } from './trial.ts';

export type Order = { n: number; ask: Ask } | { n: number; wait: number } | { n: number; stop: true } | { n: number; open: string; ask: Ask } | { n: number; say: string; text: string } | { n: number; leave: string } | { hang: true };
export interface Tell {
  /** It has started, or it has ended while doing so. */
  up?: boolean;
  line?: Line;
  part?: string;
  /** Something arrives on an open line: for whom, and what. */
  frame?: [who: string, text: string];
  n?: number;
  got?: Got;
  /** The time in the box. */
  now?: number;
  dead?: boolean;
}
export type Boot = Start & { docs?: Record<string, Doc[]>; cloud?: CloudWorld };

/** For an app in the same frame: the server runs next to the page, and every phone has a way of its own to it. */
export function host(start: Boot, tell: (t: { server?: string; error?: string; net?: string }) => void, o: { slow?: number; fast?: boolean } = {}): ((phone: number) => ReturnType<typeof net>) & { machine: Machine; ready: Promise<Machine> } {
  const m = new Machine(start, { fast: o.fast, more: data(start.docs, start.cloud) });
  m.hear = ({ kind, t }) => tell(kind === 'error' ? { error: t } : { server: t });
  const ready = m.start().then(() => m);
  return Object.assign(() => net(ready, { say: (t) => tell({ net: t }), slow: o.slow }), { machine: m, ready });
}
/** The same tests with several programs, one after the other. */
export async function trials(starts: Boot[], tell: (t: { tried: Tried; i: number }) => void): Promise<void> {
  addEventListener('unhandledrejection', (e) => e.preventDefault());
  addEventListener('error', (e) => e.preventDefault());
  for (const [i, s] of starts.entries()) tell({ i, tried: await trial(s, { more: data(s.docs, s.cloud) }) });
}
export function boot(start: Boot, tell: (t: Tell) => void, orders: (f: (o: Order) => void) => void): void {
  const m = new Machine(start, { more: data(start.docs, start.cloud) });
  m.hear = (line) => tell({ line, dead: m.dead });
  m.part = (part) => tell({ part });
  m.frame = (...frame) => tell({ frame });
  addEventListener('error', (e) => (e.preventDefault(), m.fell(e.error ?? e.message)));
  addEventListener('unhandledrejection', (e) => (e.preventDefault(), m.fell(e.reason)));
  const ready = m.start().then(() => tell({ up: m.ports.size > 0, dead: m.dead, now: m.clock.now() }));
  orders(async (o) => {
    await ready;
    if ('hang' in o) return m.hangUp();
    if ('open' in o) return tell({ n: o.n, got: await m.open(o.open, o.ask.path, o.ask.headers), now: m.clock.now(), dead: m.dead });
    if ('ask' in o) {
      const got = await m.ask(o.ask);
      return tell({ n: o.n, got, now: m.clock.now(), dead: m.dead });
    }
    if ('say' in o) await m.says(o.say, o.text);
    else if ('leave' in o) await m.leaves(o.leave);
    else if ('wait' in o) await m.wait(o.wait);
    else await m.stop();
    tell({ n: o.n, now: m.clock.now(), dead: m.dead });
  });
}
