/** Somebody who sends requests, and remembers cookies and tokens, like a browser or curl. */
import type { Sent } from './http.ts';
import { STATUS } from './http.ts';
import { span } from './express.ts';

export interface Ask {
  method: string;
  path: string;
  headers: Record<string, string>;
  body?: string;
  form?: Record<string, string | Sent>;
}
export interface Got {
  status: number;
  text: string;
  headers: [string, string][];
  body: string;
  /** Milliseconds on the clock of the server. */
  ms: number;
  /** Nobody listens, or there was never an answer. */
  none?: 'refused' | 'silent' | 'cut';
  /** The line stays open, and more may come. */
  open?: boolean;
}
export type Step = { do: 'ask'; ask: Ask; keep?: string } | { do: 'wait'; ms: number } | { do: 'stop' } | { do: 'open'; who: string; text: string } | { do: 'say'; who: string; text: string } | { do: 'leave'; who: string };

/**
 * One line, or a line, headers, and a body below an empty line:
 *   GET /games?team=Hawks
 *   POST /login {"name":"ana"} > token      keeps `token` of the answer; later {{token}} stands for it
 *   POST /login > first=token, id          keeps more than one, or under another name
 *   POST /photos form {"title":"Cat","photo":"@cat.jpg image/jpeg 2MB"}
 *   wait 16m        stop
 *   joy opens /chat        joy says {"text":"Hi"}        joy hangs up        a line that goes in both directions
 */
export function read(text: string, vars: ReadonlyMap<string, string> = new Map()): Step {
  const t = text.trim().replace(/\{\{(\w+)\}\}/g, (all, k: string) => vars.get(k) ?? all);
  const wait = /^wait\s+(\S+)$/.exec(t);
  if (wait) return { do: 'wait', ms: span(wait[1]!) };
  if (t === 'stop') return { do: 'stop' };
  const talk = /^([a-z]+) (opens|says|hangs up)(?: ([\s\S]+))?$/.exec(t);
  if (talk) return talk[2] === 'hangs up' ? { do: 'leave', who: talk[1]! } : { do: talk[2] === 'opens' ? 'open' : 'say', who: talk[1]!, text: talk[3] ?? '' };
  const [top = '', ...rest] = t.split('\n');
  const keep = /\s>\s*([\w=]+(?:,\s*[\w=]+)*)\s*$/.exec(top);
  const first = keep ? top.slice(0, keep.index) : top;
  const m = /^([A-Z]+)\s+(\S+)(?:\s+([\s\S]+))?$/.exec(first.trim());
  if (!m) throw new Error(`This is no request: ${first}`);
  const gap = rest.findIndex((l) => !l.trim());
  const heads = gap < 0 ? rest : rest.slice(0, gap);
  let body: string | undefined = gap < 0 ? m[3] : rest.slice(gap + 1).join('\n');
  const headers: Record<string, string> = {};
  for (const h of heads) {
    const i = h.indexOf(':');
    if (i > 0) headers[h.slice(0, i).trim().toLowerCase()] = h.slice(i + 1).trim();
  }
  let form: Ask['form'];
  if (body?.startsWith('form ')) {
    form = Object.fromEntries(
      Object.entries(JSON.parse(body.slice(5)) as Record<string, string>).map(([k, v]) => {
        const f = /^@(\S+)(?:\s+(\S+\/\S+))?(?:\s+([\d.]+\s*[kKmM]?[bB]))?(?:\s+(.*))?$/s.exec(v);
        const [n, u] = f?.[3] ? [parseFloat(f[3]), f[3].replace(/[\d.\s]/g, '').toLowerCase()] : [0, 'b'];
        return [k, f ? { name: f[1]!, type: f[2] ?? 'application/octet-stream', data: f[4] ?? '', size: f[3] ? Math.round(n * { b: 1, kb: 1024, mb: 1048576 }[u]!) : (f[4] ?? '').length } : v];
      }),
    );
    headers['content-type'] ??= 'multipart/form-data; boundary=----luna';
    body = undefined;
  }
  if (body !== undefined && !headers['content-type']) headers['content-type'] = /^\s*[[{]/.test(body) ? 'application/json' : /^[^\s=]+=[^\s]*$/.test(body) ? 'application/x-www-form-urlencoded' : 'text/plain';
  return { do: 'ask', keep: keep?.[1], ask: { method: m[1]!, path: m[2]!, headers, body, form } };
}

export class Client {
  readonly jar = new Map<string, { value: string; ends?: number; attrs: string }>();
  readonly vars = new Map<string, string>();
  /** The request as it goes out: with the cookies. */
  dress(ask: Ask, now: number): Ask {
    for (const [k, c] of this.jar) if (c.ends !== undefined && c.ends <= now) this.jar.delete(k);
    const cookies = [...this.jar].map(([k, c]) => `${k}=${c.value}`).join('; ');
    return { ...ask, headers: { host: 'localhost:3000', accept: '*/*', ...(cookies && !ask.headers['cookie'] ? { cookie: cookies } : {}), ...ask.headers } };
  }
  /** What the answer leaves behind. */
  learn(got: Got, keep: string | undefined, now: number): void {
    for (const [k, v] of got.headers) {
      if (k.toLowerCase() !== 'set-cookie') continue;
      const [pair = '', ...attrs] = v.split(/;\s*/);
      const i = pair.indexOf('=');
      const age = attrs.find((a) => /^max-age=/i.test(a))?.slice(8);
      const expires = attrs.find((a) => /^expires=/i.test(a))?.slice(8);
      const ends = age !== undefined ? now + Number(age) * 1000 : expires ? Date.parse(expires) : undefined;
      if (ends !== undefined && ends <= now) this.jar.delete(pair.slice(0, i));
      else this.jar.set(pair.slice(0, i), { value: pair.slice(i + 1), ends, attrs: attrs.join('; ') });
    }
    if (!keep) return;
    try {
      const all = JSON.parse(got.body) as Record<string, unknown>;
      for (const k of keep.split(/,\s*/)) {
        const [name, field = name] = k.split('=') as [string, string?];
        if (all[field] !== undefined) this.vars.set(name, String(all[field]));
      }
    } catch {
      /* nothing to keep */
    }
  }
}

/** An answer in one line: 404 {"error":"…"} */
export function brief(g: Got): string {
  if (g.none === 'refused') return 'Connection refused';
  if (g.none === 'silent') return 'no answer';
  if (g.none === 'cut') return 'The connection breaks off';
  const type = g.headers.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';
  const to = g.headers.find(([k]) => k.toLowerCase() === 'location')?.[1];
  const pre = /<title>Error<\/title>[\s\S]*<pre>([\s\S]*?)(?:<br>|<\/pre>)/.exec(g.body)?.[1];
  let body = pre !== undefined ? pre.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/ &nbsp;/g, '  ').replace(/&amp;/g, '&') : g.body;
  if (/json/.test(type)) {
    try {
      body = JSON.stringify(JSON.parse(body));
    } catch {
      /* then as it is */
    }
  }
  return `${g.status}${to && g.status >= 300 && g.status < 400 ? ` → ${to}` : body ? ` ${body.trim()}` : ''}`;
}
/** The same data, whatever the order of the fields. In texts, … stands for anything. */
function same(a: unknown, want: unknown): boolean {
  if (typeof want === 'string') return typeof a === 'string' && like(a, want);
  if (Array.isArray(want)) return Array.isArray(a) && a.length === want.length && want.every((w, i) => same(a[i], w));
  if (!want || typeof want !== 'object') return a === want;
  if (!a || typeof a !== 'object' || Array.isArray(a)) return false;
  const [x, w] = [a as Record<string, unknown>, want as Record<string, unknown>];
  return Object.keys(x).length === Object.keys(w).length && Object.entries(w).every(([k, v]) => k in x && same(x[k], v));
}
const like = (t: string, want: string) => new RegExp(`^${want.split('…').map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*')}$`).test(t);
/**
 * Is this the answer that was wanted? `404 {"error":"…"}`, where … stands for anything, or `404 …` if only the number counts.
 * Below it headers that have to be there (`Location: /games/3`) or must not be there (`- X-Powered-By`).
 */
export function fits(got: Got, want: string): boolean {
  const [top = '', ...rest] = want.split('\n');
  const [is, m] = [brief(got), /^(\d{3}) ([\s\S]+)$/.exec(top)];
  const good = () => {
    if (m?.[2] === '…') return got.status === Number(m[1]);
    if (m && got.status === Number(m[1])) {
      try {
        return same(JSON.parse(got.body), JSON.parse(m[2]!));
      } catch {
        /* then as text */
      }
    }
    return like(is, top);
  };
  return !!good() && rest.every((l) => {
    const [name, ...v] = l.replace(/^- /, '').split(':');
    const mine = got.headers.filter(([k]) => k.toLowerCase() === name!.trim().toLowerCase());
    return l.startsWith('- ') ? !mine.length : mine.some(([, x]) => like(x, v.join(':').trim()));
  });
}
export const statusText = (n: number): string => STATUS[n] ?? '';
