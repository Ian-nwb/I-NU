/** Time in the box. It goes on by itself, and it can jump: "wait 16m" is over at once, and all timers have rung. */

type Real = ReturnType<typeof setTimeout>;
interface Bell {
  id: number;
  due: number;
  f: () => void;
  every?: number;
  real?: Real;
}
/** Tuesday, December 29, 2026, 8 a.m. in Manila. */
export const MORNING = Date.parse('2026-12-29T08:00:00+08:00');
const [REAL_SET, REAL_CLEAR] = [setTimeout, clearTimeout];
/** Lets everything happen that is waiting for its turn. */
export const turn = (): Promise<void> => new Promise((ok) => void REAL_SET(ok, 0));

export class Clock {
  /** In tests, nobody waits for real. */
  readonly fast: boolean;
  #skipped = 0;
  readonly #from = performance.now();
  #bells: Bell[] = [];
  #n = 0;
  /** What to do when a bell of the student throws something. */
  crash: (e: unknown) => void = (e) => {
    throw e;
  };
  readonly Date: DateConstructor;
  constructor(fast = false) {
    this.fast = fast;
    const now = () => this.now();
    this.Date = class extends Date {
      constructor(...a: unknown[]) {
        if (a.length) super(...(a as [number]));
        else super(now());
      }
      static override now() {
        return now();
      }
    } as unknown as DateConstructor;
  }
  now(): number {
    return Math.floor(MORNING + this.#skipped + (this.fast ? 0 : performance.now() - this.#from));
  }
  #ring(b: Bell): void {
    if (!this.#bells.includes(b)) return;
    if (b.every === undefined) this.#bells = this.#bells.filter((x) => x !== b);
    else {
      b.due = this.now() + b.every;
      this.#arm(b);
    }
    try {
      const r = b.f() as unknown;
      if (r instanceof Promise) r.catch((e: unknown) => this.crash(e));
    } catch (e) {
      this.crash(e);
    }
  }
  #arm(b: Bell): void {
    if (this.fast) return;
    REAL_CLEAR(b.real);
    b.real = REAL_SET(() => this.#ring(b), Math.min(2 ** 31 - 1, Math.max(0, b.due - this.now())));
  }
  set(f: () => void, ms = 0, every = false): { id: number; ref: () => unknown; unref: () => unknown; hasRef: () => boolean; [Symbol.toPrimitive]: () => number } {
    const wait = Math.max(1, Number(ms) || 0);
    const b: Bell = { id: ++this.#n, due: this.now() + wait, f, every: every ? wait : undefined };
    this.#bells.push(b);
    this.#arm(b);
    const t = { id: b.id, ref: () => t, unref: () => t, hasRef: () => true, [Symbol.toPrimitive]: () => b.id };
    return t;
  }
  clear(t: unknown): void {
    const id = typeof t === 'number' ? t : (t as { id?: number } | undefined)?.id;
    const b = this.#bells.find((x) => x.id === id);
    if (!b) return;
    REAL_CLEAR(b.real);
    this.#bells = this.#bells.filter((x) => x !== b);
  }
  /** When will the next bell ring? */
  get next(): number | undefined {
    return this.#bells.length ? Math.min(...this.#bells.map((b) => b.due)) : undefined;
  }
  /** Only those that ring once: an interval in the background holds nobody up. */
  get soon(): number | undefined {
    const all = this.#bells.filter((b) => b.every === undefined);
    return all.length ? Math.min(...all.map((b) => b.due)) : undefined;
  }
  /** Jumps, and lets every bell on the way ring in its order. */
  async jump(ms: number): Promise<void> {
    const to = this.now() + ms;
    for (let i = 0; i < 10_000; i++) {
      const b = [...this.#bells].sort((x, y) => x.due - y.due || x.id - y.id)[0];
      if (!b || b.due > to) break;
      this.#skipped += Math.max(0, b.due - this.now());
      this.#ring(b);
      await turn();
    }
    this.#skipped += Math.max(0, to - this.now());
    // The real timers are set again for what is left.
    for (const b of this.#bells) this.#arm(b);
    await turn();
  }
  stop(): void {
    for (const b of this.#bells) REAL_CLEAR(b.real);
    this.#bells = [];
  }
}
