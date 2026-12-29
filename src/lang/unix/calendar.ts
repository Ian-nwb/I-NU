/** When is it the next time? For the lines of cron, and for the OnCalendar= of systemd. */

/** The clock of these machines hangs in Manila. */
const ZONE = 8 * 3600;
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export interface When {
  min: Set<number>;
  hour: Set<number>;
  day: Set<number>;
  mon: Set<number>;
  week: Set<number>;
  /** cron: if both the day of the month and the weekday are given, one of them is enough. */
  either: boolean;
  /** The normal form, as systemd writes it. */
  text?: string;
}
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** One field of cron: *, 5, 1-5, 0,30, star/15, mon-fri. */
function field(t: string, from: number, to: number, names: string[] = []): Set<number> | null {
  const all = new Set<number>();
  const num = (x: string) => {
    const k = names.indexOf(x.toLowerCase().slice(0, 3));
    return k >= 0 ? k + (names === MONTHS ? 1 : 0) : /^\d+$/.test(x) ? Number(x) : NaN;
  };
  for (const p of t.split(',')) {
    const m = /^(\*|\w+)(?:-(\w+))?(?:\/(\d+))?$/.exec(p);
    if (!m) return null;
    const a = m[1] === '*' ? from : num(m[1]!);
    const b = m[1] === '*' ? to : m[2] ? num(m[2]) : m[3] ? to : a;
    if (Number.isNaN(a) || Number.isNaN(b) || a < from || b > to + (names === DAYS ? 1 : 0)) return null;
    for (const n of range(a, b)) if ((n - a) % Number(m[3] ?? 1) === 0) all.add(names === DAYS ? n % 7 : n);
  }
  return all;
}
const SHORT: Record<string, string> = { '@hourly': '0 * * * *', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@weekly': '0 0 * * 0', '@monthly': '0 0 1 * *', '@yearly': '0 0 1 1 *' };
/** The first five fields of a line in a crontab. */
export function cronWhen(t: string): When | null {
  const f = (SHORT[t] ?? t).split(/\s+/);
  const [min, hour, day, mon, week] = [field(f[0]!, 0, 59), field(f[1] ?? '', 0, 23), field(f[2] ?? '', 1, 31), field(f[3] ?? '', 1, 12, MONTHS), field(f[4] ?? '', 0, 6, DAYS)];
  if (!min || !hour || !day || !mon || !week) return null;
  return { min, hour, day, mon, week, either: !f[2]!.startsWith('*') && !f[4]!.startsWith('*') };
}

const two = (n: number) => String(n).padStart(2, '0');
const WORDS: Record<string, string> = { minutely: '*-*-* *:*:00', hourly: '*-*-* *:00:00', daily: '*-*-* 00:00:00', weekly: 'Mon *-*-* 00:00:00', monthly: '*-*-01 00:00:00', yearly: '*-01-01 00:00:00', annually: '*-01-01 00:00:00' };
/** A part of a time of systemd: *, 5, 1..5, 0/15, 1,15 */
function part(t: string, from: number, to: number): [Set<number>, string] | null {
  if (t === '*') return [new Set(range(from, to)), '*'];
  const all = new Set<number>();
  const text: string[] = [];
  for (const p of t.split(',')) {
    const m = /^(\*|\d+)(?:\.\.(\d+))?(?:\/(\d+))?$/.exec(p);
    if (!m) return null;
    const a = m[1] === '*' ? from : Number(m[1]);
    const b = m[2] ? Number(m[2]) : m[3] ? to : a;
    if (a < from || b > to) return null;
    for (const n of range(a, b)) if ((n - a) % Number(m[3] ?? 1) === 0) all.add(n);
    text.push(`${two(a)}${m[2] ? `..${two(b)}` : ''}${m[3] ? `/${m[3]}` : ''}`);
  }
  return [all, text.join(',')];
}
/** What stands behind OnCalendar=. */
export function calendar(t: string): When | null {
  const bits = (WORDS[t.trim().toLowerCase()] ?? t.trim()).split(/\s+/);
  let week: [Set<number>, string] = [new Set(range(0, 6)), ''];
  if (/^[a-z]/i.test(bits[0]!)) {
    const days = new Set<number>();
    const text: string[] = [];
    for (const p of bits.shift()!.split(',')) {
      const [a, b] = p.split('..').map((x) => DAYS.indexOf(x.toLowerCase().slice(0, 3))) as [number, number | undefined];
      if (a < 0 || (b !== undefined && b < 0)) return null;
      // For systemd, the week begins on Monday.
      for (let d = (a + 6) % 7; d <= ((b ?? a) + 6) % 7; d++) days.add((d + 1) % 7);
      const name = (d: number) => DAYS[d]!.replace(/^./, (c) => c.toUpperCase());
      text.push(name(a) + (b === undefined ? '' : `${(b + 6) % 7 === ((a + 6) % 7) + 1 ? ',' : '..'}${name(b)}`));
    }
    week = [days, `${text.join(',')} `];
  }
  const date = bits[0]?.includes('-') ? bits.shift()! : '*-*-*';
  const time = bits.shift() ?? '00:00:00';
  if (bits.length || !/^[\d*./,:]+$/.test(time)) return null;
  const d = date.split('-');
  if (d.length === 2) d.unshift('*');
  const c = time.split(':');
  if (c.length === 2) c.push('00');
  if (d.length !== 3 || c.length !== 3) return null;
  const [mon, day, hour, min] = [part(d[1]!, 1, 12), part(d[2]!, 1, 31), part(c[0]!, 0, 23), part(c[1]!, 0, 59)];
  if (!mon || !day || !hour || !min) return null;
  return { min: min[0], hour: hour[0], day: day[0], mon: mon[0], week: week[0], either: false, text: `${week[1]}${d[0]}-${mon[1]}-${day[1]} ${hour[1]}:${min[1]}:${/^\d+$/.test(c[2]!) ? two(Number(c[2])) : c[2]}` };
}

/** The next moment after `t`, in seconds since 1970. */
export function next(w: When, t: number): number | undefined {
  const local = t + ZONE;
  let day = Math.floor(local / 86400);
  const first = local - day * 86400;
  for (let i = 0; i < 1500; i++, day++) {
    const d = new Date(day * 86400000);
    if (!w.mon.has(d.getUTCMonth() + 1)) continue;
    const [a, b] = [w.day.has(d.getUTCDate()), w.week.has(d.getUTCDay())];
    if (!(w.either ? a || b : a && b)) continue;
    for (const h of [...w.hour].sort((x, y) => x - y)) for (const m of [...w.min].sort((x, y) => x - y)) if (i || h * 3600 + m * 60 > first) return day * 86400 + h * 3600 + m * 60 - ZONE;
  }
  return undefined;
}
/** 17h 21min, 2 days: how systemd says how long it is. */
export function left(n: number): string {
  const [d, h, m] = [Math.floor(n / 86400), Math.floor((n % 86400) / 3600), Math.floor((n % 3600) / 60)];
  return d > 6 ? `${Math.floor(d / 7)} week${d > 13 ? 's' : ''}${d % 7 ? ` ${d % 7} day${d % 7 > 1 ? 's' : ''}` : ''}` : d ? `${d} day${d > 1 ? 's' : ''}${h ? ` ${h}h` : ''}` : h ? `${h}h${m ? ` ${m}min` : ''}` : m ? `${m}min` : `${Math.max(0, Math.round(n))}s`;
}
