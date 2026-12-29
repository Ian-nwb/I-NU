/** How PowerShell shows things: up to four properties as a table, more as a list, and some types in their own way. */
import { dated, Dbl, Hash, Moment, Obj, Secret, Span, span, str, type Val } from './lang.ts';

export interface Column {
  name: string;
  /** Letters; 0: as many as needed. */
  wide: number;
  right?: boolean;
  get: (o: Val) => Val;
}
/** Already laid out by Format-Table or Format-List. Good to look at, and no longer good for anything else. */
export class Laid extends Obj {
  readonly look: string;
  constructor(look: string) {
    super('Microsoft.PowerShell.Commands.Internal.Format.FormatStartData', { ClassId2e4f51ef21dd47e99d3c952918aff9cd: '033ecb2bc07a4d43b5ef94ed5a35d280', pageHeaderEntry: null, pageFooterEntry: null, autosizeInfo: null, shapeInfo: 'Microsoft.PowerShell.Commands.Internal.Format.TableHeaderInfo', groupingEntry: null });
    this.look = look;
  }
}

/** One value in a table, or in a list. */
export function cell(v: Val, table = true): string {
  if (v instanceof Dbl) return table ? v.v.toFixed(3) : str(v);
  if (v instanceof Moment) return dated(v.t, 'G');
  if (v instanceof Span) return span(v.s);
  if (v instanceof Secret) return 'System.Security.SecureString';
  if (v instanceof Hash) return `{${[...v.props.keys()].slice(0, 4).map((k) => `[${k}, ${cell(v.get(k))}]`).join(', ')}${v.props.size > 4 ? '…' : ''}}`;
  if (Array.isArray(v)) return `{${v.slice(0, 4).map((x) => cell(x)).join(', ')}${v.length > 4 ? '…' : ''}}`;
  return str(v).replace(/\r?\n/g, table ? ' ' : '\n');
}
const cut = (t: string, n: number) => (t.length > n ? `${t.slice(0, Math.max(0, n - 1))}…` : t);

export function tableOf(rows: Val[], cols: Column[], width: number, { wrap = false, bare = false } = {}): string {
  const text = rows.map((r) => cols.map((c) => cell(c.get(r))));
  const right = cols.map((c, i) => c.right ?? (() => {
    const v = rows.map(cols[i]!.get).find((x) => x !== null);
    return typeof v === 'number' || typeof v === 'boolean' || v instanceof Dbl;
  })());
  const w = cols.map((c, i) => c.wide || Math.max(c.name.length, ...text.map((t) => t[i]!.length)));
  // From the right: a column gets smaller until it fits, or it is left out.
  let n = w.length;
  for (;;) {
    const over = w.slice(0, n).reduce((a, b) => a + b, 0) + n - 1 - width;
    if (over <= 0 || n < 1) break;
    if (w[n - 1]! - over >= 5 || n === 1) {
      w[n - 1] = Math.max(1, w[n - 1]! - over);
      break;
    }
    n--;
  }
  const put = (t: string, i: number, last: boolean) => (right[i] ? cut(t, w[i]!).padStart(w[i]!) : last ? cut(t, w[i]!) : cut(t, w[i]!).padEnd(w[i]!));
  const line = (cells: string[]) => cells.slice(0, n).map((t, i) => put(t, i, i === n - 1)).join(' ').trimEnd();
  const out = bare ? [] : [line(cols.map((c) => c.name)), line(cols.map((c, i) => '-'.repeat(Math.min(c.name.length, w[i]!))))];
  for (const t of text) {
    if (!wrap || t[n - 1]!.length <= w[n - 1]!) {
      out.push(line(t));
      continue;
    }
    // Long texts go on in the next line, below themselves.
    const rest = broken(t[n - 1]!, w[n - 1]!).map((l) => l.trimEnd());
    const left = w.slice(0, n - 1).reduce((a, b) => a + b + 1, 0);
    out.push(line([...t.slice(0, n - 1), rest[0]!]), ...rest.slice(1).map((r) => ' '.repeat(left) + r));
  }
  return out.map((l) => `${l}\n`).join('');
}
/** Breaks a text between its words. A word that is longer than a line is cut. */
export function broken(t: string, room: number): string[] {
  const out: string[] = [];
  let now = '';
  for (const w of t.match(/\S* ?/g)!.filter(Boolean)) {
    if (w.length > room) {
      let rest = w;
      while (now.length + rest.length > room) {
        const n = room - now.length;
        out.push(now + rest.slice(0, n));
        rest = rest.slice(n);
        now = '';
      }
      now += rest;
    } else if (now.length + w.length > room) (out.push(now), (now = w));
    else now += w;
  }
  if (now || !out.length) out.push(now);
  return out;
}
export function listOf(o: Val, props: [string, Val][], width: number): string {
  void o;
  const w = Math.max(0, ...props.map(([k]) => k.length));
  return props
    .flatMap(([k, v]) => {
      const t = cell(v, false);
      const room = Math.max(8, width - w - 3);
      const bits = t.split('\n').flatMap((l) => broken(l, room));
      return bits.map((b, i) => `${i ? ' '.repeat(w + 3) : `${k.padEnd(w)} : `}${b}`.trimEnd());
    })
    .map((l) => `${l}\n`)
    .join('');
}

const by = (name: string, wide = 0, get?: (o: Obj) => Val, right?: boolean): Column => ({ name, wide, right, get: (o) => (get ? get(o as Obj) : (o as Obj).get(name)) });
/** Types that have a table of their own. `head`: a line above each group. The times are a little shorter than outside, so that they fit on a phone. */
export const VIEWS: Record<string, { cols: Column[]; head?: (o: Obj) => string }> = {
  Service: { cols: [by('Status', 8), by('Name', 18), by('DisplayName', 38)] },
  Process: { cols: [by('WS(M)', 7, (o) => (Number(str(o.get('WS'))) / 1048576).toFixed(2), true), by('CPU(s)', 8, (o) => Number(str(o.get('CPU'))).toFixed(2), true), by('Id', 6, undefined, true), by('ProcessName')] },
  File: {
    cols: [by('Mode', 5), by('LastWriteTime', 17, (o) => dated((o.get('LastWriteTime') as Moment).t, 'M/d/yyyy h:mm tt').replace(/ (?=\d+:)/, (_, at: number) => ' '.repeat(Math.max(1, 17 - dated((o.get('LastWriteTime') as Moment).t, 'M/d/yyyy h:mm tt').length)) + (at ? '' : ''))), by('Length', 8, (o) => (o.get('PSIsContainer') ? '' : o.get('Length')), true), by('Name')],
    head: (o) => `    Directory: ${str(o.get('DirectoryName'))}`,
  },
  Event: { cols: [by('TimeCreated', 21), by('Id', 5, undefined, true), by('LevelDisplayName', 11), by('Message')], head: (o) => `   ProviderName: ${str(o.get('ProviderName'))}` },
  Group: { cols: [by('Count', 5, undefined, true), by('Name', 25), by('Group')] },
  GroupNoElement: { cols: [by('Count', 5, undefined, true), by('Name', 25)] },
  MemberDefinition: { cols: [by('Name'), by('MemberType'), by('Definition')], head: (o) => `   TypeName: ${str(o.get('TypeName'))}` },
  Command: { cols: [by('CommandType', 11), by('Name', 26), by('Source')] },
};
const propsOf = (o: Obj): string[] => [...o.props.keys()];

/** Everything that comes out of a line, one after the other. */
export function show(all: Val[], width: number): string {
  let out = '';
  let i = 0;
  /** A table that was already there goes on without its headings. */
  let before = '';
  const kind = (o: Obj) => o.type.replace('GroupNoElement', 'Group');
  const gap = () => {
    if (out && !out.endsWith('\n\n')) out += '\n';
    else if (!out) out = '\n';
  };
  while (i < all.length) {
    const v = all[i]!;
    if (v === null) {
      i++;
      continue;
    }
    if (v instanceof Laid) {
      gap();
      out += `${v.look}\n`;
      i++;
      continue;
    }
    if (v instanceof Moment) {
      gap();
      out += `${dated(v.t, 'F')}\n\n`;
      i++;
      continue;
    }
    if (v instanceof Span) {
      gap();
      const s = v.s;
      out += `${listOf(v, [['Days', Math.trunc(s / 86400)], ['Hours', Math.trunc(s / 3600) % 24], ['Minutes', Math.trunc(s / 60) % 60], ['Seconds', Math.trunc(s) % 60], ['Milliseconds', 0], ['Ticks', s * 1e7], ['TotalDays', new Dbl(s / 86400)], ['TotalHours', new Dbl(s / 3600)], ['TotalMinutes', new Dbl(s / 60)], ['TotalSeconds', new Dbl(s)], ['TotalMilliseconds', new Dbl(s * 1000)]], width)}\n`;
      i++;
      continue;
    }
    if (v instanceof Hash) {
      gap();
      out += `${tableOf([...v.props.keys()], [{ name: 'Name', wide: 30, get: (k) => k, right: false }, { name: 'Value', wide: 0, get: (k) => v.get(k as string), right: false }], width)}\n`;
      i++;
      continue;
    }
    if (v instanceof Obj && v.type === 'MatchInfo') {
      gap();
      for (; i < all.length && all[i] instanceof Obj && (all[i] as Obj).type === 'MatchInfo'; i++) out += `${str(all[i]!)}\n`;
      out += '\n';
      continue;
    }
    if (!(v instanceof Obj) || (v.text !== undefined && !v.props.size)) {
      out += `${Array.isArray(v) ? v.map(str).join('\n') : str(v)}\n`;
      i++;
      continue;
    }
    // All of the same kind come into one table.
    const same: Obj[] = [];
    while (i < all.length && all[i] instanceof Obj && !(all[i] instanceof Hash) && !(all[i] instanceof Laid) && kind(all[i] as Obj) === kind(v)) same.push(all[i++] as Obj);
    if (kind(v) !== before) gap();
    const view = VIEWS[v.type];
    const names = propsOf(v);
    if (view) {
      let from = 0;
      while (from < same.length) {
        const h = view.head?.(same[from]!);
        let to = from;
        while (to < same.length && view.head?.(same[to]!) === h) to++;
        out += `${h === undefined ? '' : `${h}\n\n`}${tableOf(same.slice(from, to), view.cols, width)}\n`;
        from = to;
      }
    } else if (names.length <= 4) out += `${tableOf(same, names.map((n) => by(n)), width, { bare: kind(v) === before })}\n`;
    else out += same.map((o) => `${listOf(o, propsOf(o).map((n) => [n, o.get(n)]), width)}\n`).join('');
    before = !view && names.length <= 4 ? kind(v) : '';
  }
  return out;
}
