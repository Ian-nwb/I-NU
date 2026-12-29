/**
 * The inside of the little browser in which the React apps of the lessons run. vite.config.ts makes one text out of this
 * file, and ui/ReactBox.tsx puts the text into a frame of its own. The tests run the same code in jsdom.
 */
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as Client from 'react-dom/client';
import * as Jsx from 'react/jsx-runtime';

/** What the box tells: a line for the console, a mistake, a call to the server, the address, the name of the page. */
export type Say = { /** A form was sent the old way, or somebody follows a normal link: the browser loads a page. */ reload?: true; go?: string; log?: string; warn?: string; error?: string; net?: string; /** A line in the console of the server. */ server?: string; path?: string; title?: string; store?: Record<string, string> };
export interface Start {
  /** Compiled files by name: App.jsx, parts/Card.jsx. If there is a main.jsx, it starts the app. Otherwise App.jsx is shown. */
  files: Record<string, string>;
  /** What the server answers: the text of a function, see `server`. */
  api?: string;
  path?: string;
  /** What stands in the localStorage at the beginning. */
  store?: Record<string, string>;
  /** The names of the phones, if the app runs on more than one. */
  phones?: string[];
}

/** Packages that can be imported. more.ts puts the bigger ones on the shelf. */
export const shelf: Record<string, unknown> = { react: React, 'react-dom': ReactDOM, 'react-dom/client': Client, 'react/jsx-runtime': Jsx };

const inspect = (x: unknown, deep = 0): string => {
  if (typeof x === 'string') return deep ? `'${x}'` : x;
  if (typeof x === 'function') return `[Function: ${x.name || '(anonymous)'}]`;
  if (x instanceof Error) return deep ? `[${x}]` : String(x);
  if (x === null || typeof x !== 'object') return Object.is(x, -0) ? '-0' : String(x);
  if (typeof Node !== 'undefined' && x instanceof Node) return `<${x.nodeName.toLowerCase()}>`;
  if (x instanceof Date) return x.toISOString();
  if (React.isValidElement(x)) return `<${typeof x.type === 'string' ? x.type : ((x.type as { name?: string }).name ?? '')} />`;
  if (deep > 2) return Array.isArray(x) ? '[Array]' : '[Object]';
  if (x instanceof Map || x instanceof Set) return `${x.constructor.name}(${x.size}) ${inspect(x instanceof Map ? Object.fromEntries(x) : [...x], deep)}`;
  const items = Array.isArray(x) ? x.map((y) => inspect(y, deep + 1)) : Object.entries(x).map(([k, v]) => `${/^\w+$/.test(k) ? k : `'${k}'`}: ${inspect(v, deep + 1)}`);
  const [a, b] = Array.isArray(x) ? '[]' : '{}';
  return items.length ? `${a} ${items.join(', ')} ${b}` : a! + b!;
};
/** The browser fills %s and %o with the other values. */
const line = (all: unknown[]): string => {
  const rest = [...all];
  if (typeof rest[0] === 'string' && /%[sodifc]/.test(rest[0])) {
    const form = rest.shift() as string;
    rest.unshift(form.replace(/%([sodifc])/g, (_, k: string) => (rest.length ? ((v: unknown) => (k === 'c' ? '' : typeof v === 'string' ? v : inspect(v)))(rest.shift()) : '')));
  }
  return rest.map((x) => inspect(x)).join(' ').trimEnd();
};
/** React explains its warnings with a link and a list of components. The first sentences are enough. */
const short = (t: string) => t.split('\n\n')[0]!.replace(/\s*See https:\/\/react\.dev\S*( for more information)?(?: about \w+)?\.?/g, '').replace(/\nVisit https:\/\/\S+[^\n]*/g, '').trim();

class Answer {
  status: number;
  data: unknown;
  ms: number;
  constructor(status: number, data: unknown, ms = 400) {
    this.status = status;
    this.data = data;
    this.ms = ms;
  }
}

/** A loop that never ends would take the whole app with it. See `guard` in compile.ts. */
const later = setTimeout;
let turns = 0;
let since = 0;
let busy = false;
const tick = () => {
  if (++turns % 2000) return true;
  const now = performance.now();
  // As long as a loop runs, no timer gets its turn. So this measures one single loop.
  if (!busy) {
    busy = true;
    since = now;
    later(() => (busy = false));
  } else if (now - since > 1500) throw new Error('This loop never ends.');
  return true;
};
/** The same for a component that contains itself: nobody needs so many parts in such a short time. */
let parts = 0;
let from = 0;
const part = () => {
  if (++parts % 1000) return;
  const now = performance.now();
  if (now - from > 3000) [from, parts] = [now, 0];
  else if (parts > 50_000) {
    parts = 0;
    throw new Error('This page never gets finished. Does a component contain itself?');
  }
};
const jsx: typeof Jsx.jsx = (...a) => (part(), Jsx.jsx(...a));
const jsxs: typeof Jsx.jsxs = (...a) => (part(), Jsx.jsxs(...a));
shelf['react/jsx-runtime'] = { ...Jsx, jsx, jsxs };

/** Things of which every phone has its own: who is signed in, what it has already seen, the way to the server. */
export interface Own {
  packages: Record<string, unknown>;
  /** Names that are simply there, like fetch. */
  globals?: Record<string, unknown>;
}
export function boot(start: Start, say: (s: Say) => void, root: HTMLElement, own?: (phone: number) => Own): () => void {
  const undo: (() => void)[] = [];
  const swap = <K extends string>(on: object, name: K, value: unknown) => {
    const old = Object.getOwnPropertyDescriptor(on, name);
    Object.defineProperty(on, name, { value, configurable: true, writable: true });
    undo.push(() => (old ? Object.defineProperty(on, name, old) : delete (on as Record<string, unknown>)[name]));
  };
  const hear = (on: EventTarget, name: string, f: (e: never) => void) => {
    on.addEventListener(name, f as EventListener);
    undo.push(() => on.removeEventListener(name, f as EventListener));
  };

  for (const k of ['log', 'info', 'debug'] as const) swap(console, k, (...a: unknown[]) => void (String(a[0]).includes('React DevTools') || say({ log: line(a) })));
  swap(console, 'warn', (...a: unknown[]) => say({ warn: short(line(a)) }));
  swap(console, 'error', (...a: unknown[]) => say({ error: short(line(a)) }));
  hear(window, 'error', (e: ErrorEvent) => (e.preventDefault(), say({ error: `Uncaught ${e.error instanceof Error ? e.error : e.message}` })));
  hear(window, 'unhandledrejection', (e: PromiseRejectionEvent) => (e.preventDefault(), say({ error: `Uncaught (in promise) ${inspect(e.reason)}` })));
  swap(window, 'alert', (t: unknown) => say({ log: `alert: ${String(t)}` }));
  swap(window, 'confirm', (t: unknown) => (say({ log: `confirm: ${String(t)} OK` }), true));

  // A form that nobody stops loads the page again. The box may not do that, so it only says so.
  const form = (e: SubmitEvent) => {
    let asked = false;
    const stop = e.preventDefault.bind(e);
    stop();
    Object.defineProperty(e, 'preventDefault', { value: () => void (asked = true) });
    Object.defineProperty(e, 'defaultPrevented', { get: () => asked });
    setTimeout(() => asked || say({ reload: true }));
  };
  window.addEventListener('submit', form, true);
  undo.push(() => window.removeEventListener('submit', form, true));
  hear(window, 'click', (e: MouseEvent) => {
    const to = e.target instanceof Element ? e.target.closest('a[href]')?.getAttribute('href') : null;
    if (!to || to.startsWith('#') || e.defaultPrevented) return;
    e.preventDefault();
    if (/^\w+:/.test(to)) say({ log: `The browser leaves the page: ${to}` });
    else say({ go: to });
  });
  if (!('randomUUID' in crypto)) Object.defineProperty(crypto, 'randomUUID', { value: () => '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (Number(c) ^ (Math.random() * 16 >> (Number(c) / 4))).toString(16)) });

  /* the storage: a frame of its own may not use the real one */
  const kept = new Map(Object.entries(start.store ?? {}));
  const keep = () => say({ store: Object.fromEntries(kept) });
  swap(window, 'localStorage', {
    getItem: (k: string) => kept.get(String(k)) ?? null,
    setItem: (k: string, v: unknown) => (kept.set(String(k), String(v)), keep()),
    removeItem: (k: string) => (kept.delete(String(k)), keep()),
    clear: () => (kept.clear(), keep()),
    key: (i: number) => [...kept.keys()][i] ?? null,
    get length() {
      return kept.size;
    },
  });

  /* the server: (url, { method, body, headers, n, say }) => data, a number, or say(status, data, ms). 0 means: no network. */
  const server = start.api ? (new Function(`return (${start.api})`)() as (url: string, more: object) => unknown) : undefined;
  let n = 0;
  swap(window, 'fetch', (input: string | URL | Request, init: RequestInit = {}) => {
    const url = typeof input === 'string' ? input : 'url' in input ? input.url : String(input);
    const method = (init.method ?? 'GET').toUpperCase();
    let body: unknown = init.body;
    try {
      if (typeof body === 'string') body = JSON.parse(body);
      else if (body instanceof FormData) body = Object.fromEntries(body);
    } catch {
      /* then it stays a text */
    }
    const headers = Object.fromEntries(new Headers(init.headers).entries());
    const said = server ? server(url, { method, body, headers, n: ++n, say: (status: number, data?: unknown, ms?: number) => new Answer(status, data, ms) }) : 404;
    const a = said instanceof Answer ? said : said === undefined ? new Answer(404, { error: 'Not found' }) : typeof said === 'number' ? new Answer(said, said >= 400 ? { error: `Error ${said}` } : null) : new Answer(200, said);
    return new Promise<Response>((ok, no) => {
      const { signal } = init;
      const stop = () => {
        clearTimeout(clock);
        say({ net: `${method} ${url} canceled` });
        no(signal!.reason instanceof Error ? signal!.reason : new DOMException('The operation was aborted.', 'AbortError'));
      };
      const clock = setTimeout(() => {
        signal?.removeEventListener('abort', stop);
        if (!a.status) return void (say({ net: `${method} ${url} failed` }), no(new TypeError('Failed to fetch')));
        say({ net: `${method} ${url} ${a.status}` });
        ok(new Response(a.status === 204 || a.status === 304 ? null : JSON.stringify(a.data ?? null), { status: a.status, headers: { 'content-type': 'application/json' } }));
      }, a.ms);
      if (signal?.aborted) stop();
      else signal?.addEventListener('abort', stop, { once: true });
    });
  });

  /* the name of the page */
  const eye = new MutationObserver(() => say({ title: document.title }));
  eye.observe(document.head, { childList: true, subtree: true, characterData: true });
  undo.push(() => eye.disconnect());

  /* the files */
  const roots: Client.Root[] = [];
  const createRoot = (el: Element, o?: Client.RootOptions) => {
    if (!el) throw new Error('Target container is not a DOM element.');
    const r = Client.createRoot(el, o);
    roots.push(r);
    return r;
  };
  const files = Object.fromEntries(Object.entries(start.files).map(([k, v]) => [k.replace(/^(\.\/)?(src\/)?/, ''), v]));
  const find = (name: string, from: string): string | undefined => {
    const path = name.startsWith('.') ? from.split('/').slice(0, -1) : [];
    for (const p of name.split('/')) if (p === '..') path.pop();
      else if (p !== '.' && p) path.push(p);
    const full = path.join('/').replace(/^src\//, '');
    return Object.keys(files).find((f) => f === full || f.replace(/\.\w+$/, '') === full || f.replace(/\/index\.\w+$/, '') === full);
  };
  /** Files that are only loaded when somebody needs them. */
  const arrive = (name: string) => new Promise<void>((ok) => void setTimeout(() => (say({ net: `GET ${name.replace(/^\.\//, '/')} 200` }), ok()), 900));
  /** Every phone reads the files for itself. */
  const reader = ({ packages: mine, globals = {} }: Own) => {
    const ready = new Map<string, { exports: Record<string, unknown> }>();
    const load = (name: string, from = ''): unknown => {
      if (name === 'react-dom/client') return { ...Client, createRoot };
      if (name in mine) return mine[name];
      if (name in shelf) return shelf[name];
      const file = find(name, from);
      if (!file) {
        if (/\.css$/.test(name)) return {};
        if (/\.(svg|png|jpe?g|webp|avif)$/.test(name)) return { __esModule: true, default: name };
        throw new Error(name.startsWith('.') ? `There is no file ${name}.` : `The package ${name} is not here.`);
      }
      const old = ready.get(file);
      if (old) return old.exports;
      const m = { exports: {} as Record<string, unknown> };
      ready.set(file, m);
      new Function('require', 'module', 'exports', '__tick', '__late', ...Object.keys(globals), files[file]!)((x: string) => load(x, file), m, m.exports, tick, arrive, ...Object.values(globals));
      return m.exports;
    };
    return load;
  };
  try {
    const main = Object.keys(files).find((f) => /^main\.\w+$/.test(f));
    const all = start.phones ?? [''];
    all.forEach((name, i) => {
      const load = reader(own?.(i) ?? { packages: {} });
      if (main && all.length === 1) return void load(main);
      const app = Object.keys(files).find((f) => /^App\.\w+$/.test(f)) ?? Object.keys(files)[0]!;
      const { default: App } = load(app) as { default?: React.ComponentType<{ phone?: number }> };
      if (!App) throw new Error(`${app} has no export default.`);
      let at = root;
      if (all.length > 1) {
        const phone = document.createElement('section');
        phone.className = 'phone';
        phone.setAttribute('aria-label', name);
        root.append(Object.assign(phone, { innerHTML: '<div></div>' }));
        at = phone.firstElementChild as HTMLElement;
      }
      createRoot(at).render(React.createElement(App, all.length > 1 ? { phone: i } : null));
    });
  } catch (e) {
    say({ error: `Uncaught ${String(e)}` });
  }
  return () => {
    for (const r of roots) r.unmount();
    for (const f of undo.reverse()) f();
  };
}
