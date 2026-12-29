/** Somebody stands in front of the rules of Firestore: may he? One line, one wish. */
import { apply, type CloudWorld } from './cloud.ts';
import { Rules, Timestamp, type Doc, type Verdict, type Wish } from './rules.ts';

export interface Door extends Pick<CloudWorld, 'docs' | 'users'> {
  /**
   * joy get games/g1            nobody list games
   * joy create posts/p9 {"text":"Hi","by":"joy","at":"now"}
   * ben update posts/p1 {"text":"New"}       liza delete posts/p1
   * joy list posts where by == joy limit 20
   */
  asks?: string[];
}
const NOW = Date.parse('2026-12-29T08:00:00+08:00');
const METHODS = ['get', 'list', 'create', 'update', 'delete'] as const;
const real = (x: unknown): unknown =>
  x === 'now' ? Timestamp.fromMillis(NOW) : typeof x === 'string' && /^\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-]\d\d:\d\d)$/.test(x) ? Timestamp.fromMillis(Date.parse(x)) : Array.isArray(x) ? x.map(real) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, real(v)])) : x;
const literal = (t: string): unknown => {
  try {
    return JSON.parse(t) as unknown;
  } catch {
    return t;
  }
};

export interface Asked {
  who: string | null;
  method: (typeof METHODS)[number];
  path: string;
  data?: Doc;
  known?: Doc;
  limit?: number;
}
export function read(text: string): Asked {
  const m = /^(\S+)\s+(get|list|create|update|delete)\s+(\S+)(?:\s+([\s\S]+))?$/.exec(text.trim());
  if (!m) throw new Error(`Nobody understands: ${text}`);
  const [, who = '', method = 'get', path = '', rest = ''] = m;
  const out: Asked = { who: who === 'nobody' ? null : who, method: method as Asked['method'], path: path.replace(/^\/|\/$/g, '') };
  if (rest.startsWith('{')) out.data = real(JSON.parse(rest)) as Doc;
  else {
    out.limit = Number(/\blimit\s+(\d+)/.exec(rest)?.[1]) || undefined;
    // What the question says itself is known about every document that it could find.
    out.known = Object.fromEntries([...rest.matchAll(/\b(?:where|and)\s+(\S+)\s*==\s*("[^"]*"|\S+)/g)].map((x) => [x[1]!, real(literal(x[2]!))]));
  }
  return out;
}
export function knock(rules: Rules, door: Door, text: string): Verdict {
  const a = read(text);
  const docs = new Map(Object.entries(door.docs ?? {}).map(([k, v]) => [k, real(v) as Doc]));
  const u = door.users?.find((x) => x.uid === a.who);
  const who = a.who === null ? null : { uid: a.who, token: { ...(u?.email ? { email: u.email, email_verified: true } : {}), ...(u?.name ? { name: u.name } : {}), ...u?.token } };
  const base = { method: a.method, who, now: NOW, limit: a.limit } satisfies Partial<Wish>;
  if (a.method === 'list') {
    const mine = [...docs].filter(([p]) => p.startsWith(`${a.path}/`) && p.split('/').length === a.path.split('/').length + 1 && Object.entries(a.known ?? {}).every(([k, v]) => docs.get(p)![k] === v));
    // It has to hold for every document that could be there, not only for the ones that are there today.
    const all = [[`${a.path}/any`, a.known ?? {}] as const, ...mine];
    const verdicts = all.map(([path, old]) => rules.may({ ...base, path, old, read: (p) => docs.get(p) }));
    return verdicts.find((v) => !v.ok) ?? verdicts[0]!;
  }
  const old = docs.get(a.path);
  const next = a.method === 'create' ? a.data : a.method === 'update' ? apply(old, { path: a.path, how: 'update', data: a.data ?? {} }, NOW) : undefined;
  return rules.may({ ...base, path: a.path, old, next, read: (p, after) => (after && p === a.path ? next : docs.get(p)) });
}
/** Whether the text can be read at all. */
export function rulesOf(text: string): { rules: Rules } | { line: number; why: string } {
  try {
    return { rules: new Rules(text) };
  } catch (e) {
    return { line: (e as { line?: number }).line ?? 1, why: (e as Error).message };
  }
}
