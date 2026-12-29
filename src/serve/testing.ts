/** What one needs for tests: `node:test`, `node:assert` and `supertest`. Compared with the real ones in tests/serve.test.ts. */
import type { Ask, Got } from './client.ts';
import type { Inside } from './packages.ts';
import { inspect, trace } from './say.ts';

type Any = any;
class AssertionError extends Error {
  code = 'ERR_ASSERTION';
  constructor(message: string) {
    super(message);
    Object.defineProperty(this, 'name', { value: 'AssertionError', configurable: true });
    Object.defineProperty(this, 'code', { value: 'ERR_ASSERTION', enumerable: false });
    Object.defineProperty(this, 'stack', { value: (this.stack ?? '').replace(/^Error/, 'AssertionError [ERR_ASSERTION]'), configurable: true });
  }
}

/* ------------------------------------------------------------- assert */

const plain = (x: Any): x is object => !!x && typeof x === 'object';
function same(a: Any, b: Any, strict = true): boolean {
  if (Object.is(a, b) || (!strict && a == b)) return true;
  if (!plain(a) || !plain(b)) return false;
  if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof RegExp || b instanceof RegExp) return String(a) === String(b);
  if (a instanceof Map && b instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && same(v, b.get(k), strict));
  if (a instanceof Set && b instanceof Set) return a.size === b.size && [...a].every((v) => [...b].some((w) => same(v, w, strict)));
  if (a instanceof Error && b instanceof Error && (a.message !== b.message || a.name !== b.name)) return false;
  const [k, l] = [Object.keys(a), Object.keys(b)];
  return Array.isArray(a) === Array.isArray(b) && k.length === l.length && k.every((x) => x in b && same((a as Any)[x], (b as Any)[x], strict));
}
/** One line for every field, sorted by name: so that two of them can be compared. */
function lines(x: Any, ind = ''): string[] {
  if (!plain(x) || x instanceof Date || x instanceof RegExp || x instanceof Error || x instanceof Map || x instanceof Set) return [inspect(x === undefined ? undefined : typeof x === 'string' ? [x] : x).replace(/^\[ (.*) \]$/s, typeof x === 'string' ? '$1' : '[ $1 ]')];
  const list = Array.isArray(x);
  const kind = list ? '' : x.constructor && x.constructor !== Object ? `${x.constructor.name} ` : Object.getPrototypeOf(x) === null ? '[Object: null prototype] ' : '';
  const all = list ? (x as Any[]).map((v) => ['', v] as const) : Object.keys(x).sort().map((k) => [`${/^[A-Za-z_]\w*$/.test(k) ? k : `'${k}'`}: `, (x as Any)[k]] as const);
  if (!all.length) return [`${kind}${list ? '[]' : '{}'}`];
  const body = all.flatMap(([k, v], i) => ((l) => l.map((t, n) => `${ind}  ${n ? t.slice(ind.length + 2) : k + t}${n === l.length - 1 && i < all.length - 1 ? ',' : ''}`))(lines(v, `${ind}  `)));
  return [`${kind}${list ? '[' : '{'}`, ...body, `${ind}${list ? ']' : '}'}`];
}
/** What stands only here (+), and what stands only there (-). */
function differ(a: string[], b: string[]): string {
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  // A comma at the end makes no difference.
  const eq = (i: number, j: number) => a[i]!.replace(/,$/, '') === b[j]!.replace(/,$/, '');
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i]![j] = eq(i, j) ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  const out: string[] = [];
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && eq(i, j)) (out.push(`  ${a[i]!.length > b[j]!.length ? a[i] : b[j]}`), i++, j++);
    else if (i < a.length && (j >= b.length || t[i + 1]![j]! >= t[i]![j + 1]!)) out.push(`+ ${a[i++]}`);
    else out.push(`- ${b[j++]}`);
  }
  return out.join('\n');
}
function apart(a: Any, b: Any, deep: boolean, own?: string): string {
  const head = own ?? (deep ? 'Expected values to be strictly deep-equal:' : 'Expected values to be strictly equal:');
  const [x, y] = [lines(a), lines(b)];
  if (own === undefined && !deep && plain(a) && plain(b) && same(a, b)) return `Values have same structure but are not reference-equal:\n\n${x.join('\n')}\n`;
  if (x.length === 1 && y.length === 1) {
    if (x[0]!.length + y[0]!.length <= 40 && !(a == null && b == null)) return `${head}\n\n${x[0]} !== ${y[0]}\n`;
    let i = 0;
    while (x[0]![i] === y[0]![i]) i++;
    return `${head}\n+ actual - expected\n\n+ ${x[0]}\n- ${y[0]}\n${typeof a === 'string' && typeof b === 'string' && i > 2 ? `${' '.repeat(i + 2)}^\n` : ''}`;
  }
  return `${head}\n+ actual - expected\n\n${differ(x, y)}\n`;
}
const bad = (message: Any, text: () => string): never => {
  if (message instanceof Error) throw message;
  throw new AssertionError(message !== undefined ? String(message) : text());
};
/** Is it the mistake that was expected? */
function meant(e: Any, want: Any): void {
  if (want === undefined || typeof want === 'string') return;
  if (want instanceof RegExp) {
    if (!want.test(String(e))) bad(undefined, () => `The input did not match the regular expression ${want}. Input:\n\n${inspect([String(e)]).slice(2, -2)}\n`);
    return;
  }
  if (typeof want === 'function') {
    if (want.prototype !== undefined && e instanceof want) return;
    if (Error.isPrototypeOf(want) || want === Error) bad(undefined, () => `The error is expected to be an instance of "${want.name}". Received "${e?.name}"\n\nError message:\n\n${e?.message}`);
    if (want.call({}, e) !== true) bad(undefined, () => 'The validation function is expected to return "true".');
    return;
  }
  class Comparison {}
  const take = (from: Any) => Object.assign(new Comparison(), Object.fromEntries(Object.keys(want as object).filter((k) => k in Object(from)).map((k) => [k, want[k] instanceof RegExp && typeof from[k] === 'string' && want[k].test(from[k]) ? want[k] : from[k]])));
  const [a, b] = [take(e), Object.assign(new Comparison(), want)];
  if (!same(a, b)) bad(undefined, () => apart(a, b, true));
}
const assert: Any = Object.assign((v: unknown, m?: Any) => assert.ok(v, m), {
  AssertionError,
  ok: (v: unknown, m?: Any) => void (v || bad(m, () => 'The expression evaluated to a falsy value')),
  equal: (a: Any, b: Any, m?: Any) => void (Object.is(a, b) || bad(m instanceof Error ? m : undefined, () => apart(a, b, false, m))),
  notEqual: (a: Any, b: Any, m?: Any) => void (!Object.is(a, b) || bad(m, () => `Expected "actual" to be strictly unequal to: ${inspect(b)}`)),
  deepEqual: (a: Any, b: Any, m?: Any) => void (same(a, b) || bad(m instanceof Error ? m : undefined, () => apart(a, b, true, m))),
  notDeepEqual: (a: Any, b: Any, m?: Any) => void (!same(a, b) || bad(m, () => `Expected "actual" not to be strictly deep-equal to:\n\n${lines(b).join('\n')}`)),
  match: (t: string, r: RegExp, m?: Any) => void (r.test(t) || bad(m, () => `The input did not match the regular expression ${r}. Input:\n\n${inspect([t]).slice(2, -2)}\n`)),
  doesNotMatch: (t: string, r: RegExp, m?: Any) => void (!r.test(t) || bad(m, () => `The input was expected to not match the regular expression ${r}. Input:\n\n${inspect([t]).slice(2, -2)}\n`)),
  fail: (m?: Any) => bad(m, () => 'Failed'),
  throws: (f: () => unknown, want?: Any, m?: Any) => {
    try {
      f();
    } catch (e) {
      return meant(e, want);
    }
    bad(typeof want === 'string' ? want : m, () => 'Missing expected exception.');
  },
  doesNotThrow: (f: () => unknown) => {
    try {
      f();
    } catch (e) {
      bad(undefined, () => `Got unwanted exception.\nActual message: "${(e as Error).message}"`);
    }
  },
  rejects: async (p: Any, want?: Any, m?: Any) => {
    try {
      await (typeof p === 'function' ? p() : p);
    } catch (e) {
      return meant(e, want);
    }
    bad(typeof want === 'string' ? want : m, () => 'Missing expected rejection.');
  },
  doesNotReject: async (p: Any) => void (await (typeof p === 'function' ? p() : p)),
});
Object.assign(assert, { strictEqual: assert.equal, deepStrictEqual: assert.deepEqual, notStrictEqual: assert.notEqual, notDeepStrictEqual: assert.notDeepEqual, strict: assert });

/* --------------------------------------------------------------- test */

interface Case {
  name: string;
  f?: (t: Any) => unknown;
  skip?: boolean | string;
  todo?: boolean | string;
  kids?: Case[];
  hooks: Record<'before' | 'after' | 'beforeEach' | 'afterEach', ((t: Any) => unknown)[]>;
}
/** The mistake, and the place in the file of the tests. Node shows a longer way to it. */
function tell(e: unknown): string {
  const all = trace(e);
  const at = /\n\s+at /.exec(all)?.index;
  const place = /\(?\/app\/([\w./-]+:\d+):\d+\)?/.exec(at === undefined ? '' : all.slice(at))?.[1];
  const top = (at === undefined ? all : all.slice(0, at)).trimEnd();
  return `${top.startsWith('AssertionError:') ? top.replace(':', ' [ERR_ASSERTION]:') : top.replace(/^(?!Error:)([A-Z]\w*Error):/, '$1 [Error]:')}${place ? `\n    at ${place}` : ''}`;
}
export function testing(x: Inside & { knock: (app: Any, ask: Ask) => Promise<Got> }): Record<string, Any> {
  const none = () => ({ before: [], after: [], beforeEach: [], afterEach: [] }) as Case['hooks'];
  const root: Case = { name: '', kids: [], hooks: none() };
  let now = root;
  let begun = false;
  const sum = { tests: 0, suites: 0, pass: 0, fail: 0, skipped: 0, todo: 0 };
  const failed: [string, unknown][] = [];
  /** Something below it went wrong. That has been told already. */
  const below = new Error('subtest failed');
  const ms = () => `(${(0.2 + x.dice() * 1.6).toFixed(2)}ms)`;

  /* functions that remember how they were called */
  const undo: (() => void)[] = [];
  const fn = (f: Any = () => undefined, better?: Any) => {
    const calls: Any[] = [];
    let does = better ?? f;
    const once: Any[] = [];
    const g = function (this: Any, ...a: unknown[]) {
      const c: Any = { arguments: a, this: this, error: undefined, result: undefined };
      calls.push(c);
      try {
        return (c.result = (once.shift() ?? does).apply(this, a));
      } catch (e) {
        c.error = e;
        throw e;
      }
    };
    return Object.assign(g, { mock: { calls, callCount: () => calls.length, resetCalls: () => void (calls.length = 0), mockImplementation: (h: Any) => void (does = h), mockImplementationOnce: (h: Any) => void once.push(h), restore: () => void (does = f) } });
  };
  const mock = {
    fn,
    method: (o: Any, k: string, better?: Any) => {
      const old = o[k];
      const m = fn(old, better);
      o[k] = m;
      undo.push(() => void (o[k] = old));
      return m;
    },
    timers: {
      enable: (o: { now?: number | Date } = {}) => {
        const at = o.now === undefined ? undefined : Number(o.now);
        if (at !== undefined) void x.clock.jump(Math.max(0, at - x.clock.now()));
      },
      tick: (n: number) => void x.clock.jump(n),
      setTime: (n: number) => void x.clock.jump(Math.max(0, n - x.clock.now())),
      reset: () => {},
    },
    restoreAll: () => undo.splice(0).forEach((f) => f()),
    reset: () => undo.splice(0).forEach((f) => f()),
  };

  const add = (name: Any, o: Any, f: Any, more: Partial<Case> = {}): Case => {
    const [n, opts, g] = typeof name === 'function' ? [name.name || '<anonymous>', {}, name] : typeof o === 'function' ? [name, {}, o] : [name, o ?? {}, f];
    const c: Case = { name: String(n), f: g, skip: opts.skip, todo: opts.todo, hooks: none(), ...more };
    now.kids!.push(c);
    if (!begun) {
      begun = true;
      // Everything in the file is read first, and then it goes.
      x.clock.set(() => void go(), 0);
    }
    return c;
  };
  const test = Object.assign((n: Any, o?: Any, f?: Any) => void add(n, o, f), { skip: (n: Any, o?: Any, f?: Any) => void add(n, o, f, { skip: true }), todo: (n: Any, o?: Any, f?: Any) => void add(n, o, f, { todo: true }), only: (n: Any, o?: Any, f?: Any) => void add(n, o, f) });
  const suite = (n: Any, o?: Any, f?: Any) => {
    const c = add(n, o, f, { kids: [] });
    const up = now;
    now = c;
    try {
      c.f?.({});
    } finally {
      now = up;
    }
  };
  const hook = (k: keyof Case['hooks']) => (f: Any) => void now.hooks[k].push(f);
  const run = async (c: Case, over: Case[], ind: string): Promise<boolean> => {
    if (c.kids) {
      sum.suites++;
      x.log(`${ind}▶ ${c.name}`);
      let good = true;
      for (const h of c.hooks.before) await h({});
      for (const k of c.kids) good = (await run(k, [...over, c], `${ind}  `)) && good;
      for (const h of c.hooks.after) await h({});
      x.log(`${ind}${good ? '✔' : '✖'} ${c.name} ${ms()}`);
      return good;
    }
    sum.tests++;
    if (c.skip) {
      sum.skipped++;
      x.log(`${ind}﹣ ${c.name} ${ms()} # ${typeof c.skip === 'string' ? c.skip : 'SKIP'}`);
      return true;
    }
    const inner: string[] = [];
    let good = true;
    const t: Any = {
      name: c.name,
      mock,
      diagnostic: (m: string) => inner.push(`${ind}ℹ ${m}`),
      skip: () => void (c.skip = true),
      test: async (n: string, f: (t: Any) => unknown) => {
        const k: Case = { name: n, f, hooks: none() };
        if (!inner.length) x.log(`${ind}▶ ${c.name}`);
        inner.push(n);
        good = (await run(k, [], `${ind}  `)) && good;
      },
      assert,
    };
    let error: unknown;
    try {
      for (const o of over) for (const h of o.hooks.beforeEach) await h(t);
      await c.f?.(t);
      if (!good) throw below;
    } catch (e) {
      error = e ?? new Error('undefined');
      good = false;
    }
    for (const o of [...over].reverse()) for (const h of o.hooks.afterEach) await h(t);
    mock.restoreAll();
    const time = ms();
    if (c.todo) {
      sum.todo++;
      x.log(`${ind}${good ? '✔' : '⚠'} ${c.name} ${time} # TODO`);
      return true;
    }
    if (good) sum.pass++;
    else {
      sum.fail++;
      if (error !== below) failed.push([`✖ ${c.name} ${time}`, error]);
    }
    x.log(`${ind}${good ? '✔' : '✖'} ${c.name} ${time}`);
    return good;
  };
  const go = async () => {
    for (const h of root.hooks.before) await h({});
    for (let i = 0; i < root.kids!.length; i++) await run(root.kids![i]!, [root], '');
    for (const h of root.hooks.after) await h({});
    x.log([`ℹ tests ${sum.tests}`, `ℹ pass ${sum.pass}`, `ℹ fail ${sum.fail}`, ...(sum.skipped ? [`ℹ skipped ${sum.skipped}`] : []), ...(sum.todo ? [`ℹ todo ${sum.todo}`] : [])].join('\n'));
    if (failed.length) x.error(`✖ failing tests:\n\n${failed.map(([n, e]) => `${n}\n  ${tell(e).split('\n').join('\n  ')}`).join('\n\n')}`.replace(/[ \t]+$/gm, ''));
  };
  const testPackage = Object.assign(test, { default: test, test, it: test, describe: suite, suite, before: hook('before'), after: hook('after'), beforeEach: hook('beforeEach'), afterEach: hook('afterEach'), mock });

  /* ---------------------------------------------------------- supertest */
  const show = (v: unknown) => inspect(v, { depth: 5 });
  const agent = (app: Any, jar?: Map<string, string>) => {
    const make = (method: string) => (path: string) => {
      const ask: Ask = { method, path, headers: { host: '127.0.0.1', 'accept-encoding': 'gzip, deflate' } };
      const checks: ((r: Any) => void)[] = [];
      const wrong = (m: string) => {
        throw Object.assign(new Error(m), {});
      };
      const self: Any = {
        set: (k: Any, v?: string) => (Object.assign(ask.headers, Object.fromEntries(Object.entries(typeof k === 'object' ? k : { [k]: v }).map(([a, b]) => [a.toLowerCase(), String(b)]))), self),
        auth: (a: string, b?: Any) => self.set('Authorization', typeof b === 'object' ? `Bearer ${a}` : `Basic ${btoa(`${a}:${b}`)}`),
        query: (q: Any) => ((ask.path += (ask.path.includes('?') ? '&' : '?') + (typeof q === 'string' ? q : String(new URLSearchParams(q as Record<string, string>)))), self),
        type: (t: string) => self.set('Content-Type', { json: 'application/json', form: 'application/x-www-form-urlencoded' }[t] ?? t),
        send: (b: unknown) => {
          ask.body = typeof b === 'string' ? b : JSON.stringify(b);
          ask.headers['content-type'] ??= typeof b === 'string' ? 'application/x-www-form-urlencoded' : 'application/json';
          return self;
        },
        field: (k: string, v: string) => ((ask.form ??= {}), (ask.form[k] = String(v)), (ask.headers['content-type'] = 'multipart/form-data; boundary=luna'), self),
        attach: (k: string, b: Any, o: Any) => ((ask.form ??= {}), (ask.form[k] = { name: typeof o === 'string' ? o : (o?.filename ?? String(b).split('/').at(-1)), type: o?.contentType ?? 'application/octet-stream', data: typeof b === 'string' ? '' : new TextDecoder().decode(b as Uint8Array), size: b?.length }), (ask.headers['content-type'] = 'multipart/form-data; boundary=luna'), self),
        expect: (a: Any, b?: Any) => {
          if (typeof a === 'number') {
            checks.push((r) => r.status !== a && wrong(`expected ${a} "${x.status(a)}", got ${r.status} "${x.status(r.status as number)}"`));
            if (b !== undefined && typeof b !== 'function') self.expect(b);
          } else if (typeof a === 'string' && b !== undefined && typeof b !== 'function') checks.push((r) => ((v) => (v === undefined ? wrong(`expected "${a}" header field`) : (b instanceof RegExp ? !b.test(v) : v !== String(b)) && wrong(b instanceof RegExp ? `expected "${a}" matching ${b}, got "${v}"` : `expected "${a}" of "${b}", got "${v}"`)))(r.headers[a.toLowerCase()]));
          else if (typeof a === 'function') checks.push((r) => ((e: Any) => void (e instanceof Error && bad(e, () => '')))(a(r)));
          else if (a instanceof RegExp) checks.push((r) => a.test(r.text as string) || wrong(`expected body ${show(r.text)} to match ${a}`));
          else checks.push((r) => (typeof a === 'string' ? r.text === a : same(r.body, a, false)) || wrong(`expected ${show(a)} response body, got ${show(typeof a === 'string' ? r.text : r.body)}`));
          return self;
        },
        then: (ok: Any, no: Any) => done().then(ok, no),
        catch: (no: Any) => done().catch(no),
      };
      const done = async () => {
        if (jar?.size) ask.headers['cookie'] = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
        const g = await x.knock(typeof app === 'function' ? app : (app.handler ?? app), ask);
        const headers: Record<string, Any> = {};
        for (const [k, v] of g.headers) {
          const n = k.toLowerCase();
          if (n === 'set-cookie') (headers[n] ??= []).push(v);
          else headers[n] = v;
        }
        for (const c of (headers['set-cookie'] ?? []) as string[]) jar?.set(c.split('=')[0]!, c.slice(c.indexOf('=') + 1).split(';')[0]!);
        if (g.none) throw Object.assign(new Error(g.none === 'silent' ? 'Timeout of 5000ms exceeded' : 'socket hang up'), { code: g.none === 'silent' ? 'ECONNABORTED' : 'ECONNRESET' });
        const type = (headers['content-type'] ?? '') as string;
        let body: unknown = {};
        if (/json/.test(type)) body = JSON.parse(g.body);
        const r = { status: g.status, statusCode: g.status, ok: g.status >= 200 && g.status < 300, text: g.body, body, headers, header: headers, type: type.split(';')[0], get: (k: string) => headers[k.toLowerCase()] as Any };
        for (const c of checks) c(r);
        return r;
      };
      return self;
    };
    return Object.fromEntries((['get', 'post', 'put', 'patch', 'delete', 'head', 'options'] as const).map((m) => [m, make(m.toUpperCase())]));
  };
  const supertest = Object.assign((app: Any) => agent(app), { agent: (app: Any) => agent(app, new Map()) });
  return { 'node:test': testPackage, 'node:assert': assert, 'node:assert/strict': assert, supertest: Object.assign(supertest, { default: supertest }) };
}
