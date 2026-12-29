/** The commands for files and texts. Their answers and complaints are the ones of a real Linux. */
import { awk, AwkOops } from './awk.ts';
import { byName, chmod, last, Oops, parent, rights, type Inode } from './files.ts';
import { bytes, md5, sha1, sha256 } from './hash.ts';
import { Jump, math, pattern, quote, type Call, type Session, type Shell, type Tool } from './shell.ts';
import { HELP } from './help.ts';

/** Stops a command with an exit code. */
class Quit {
  readonly code: number;
  constructor(code: number) {
    this.code = code;
  }
}
const why = (e: unknown): string => {
  if (e instanceof Oops) return e.message;
  throw e;
};
/** -l -a, -la, -n 5, -n5, --all, --lines=5. `valued` are the letters that want something behind them. */
export function take(x: Call, flags: string, valued = '', long: Record<string, string> = {}, code = 1): { o: Map<string, string>; rest: string[] } {
  const o = new Map<string, string>();
  const rest: string[] = [];
  const bad = (what: string): never => {
    x.io.err(`${x.name}: ${what}\nTry '${x.name} --help' for more information.\n`);
    throw new Quit(code);
  };
  for (let i = 0; i < x.a.length; i++) {
    const a = x.a[i]!;
    if (a === '--') return { o, rest: [...rest, ...x.a.slice(i + 1)] };
    if (a === '--help') {
      x.io.out(`${HELP[x.name] ?? x.name}\n`);
      throw new Quit(0);
    }
    if (a.startsWith('--')) {
      const [name, v] = a.slice(2).split(/=(.*)/s) as [string, string | undefined];
      const l = long[name];
      if (l === undefined) return bad(`unrecognized option '${a}'`);
      if (valued.includes(l[0]!) && v === undefined) o.set(l, x.a[++i] ?? '');
      else o.set(l, v ?? '');
    } else if (a.length > 1 && a.startsWith('-')) {
      for (let j = 1; j < a.length; j++) {
        const c = a[j]!;
        if (valued.includes(c)) {
          const v = a.slice(j + 1) || x.a[++i];
          if (v === undefined) return bad(`option requires an argument -- '${c}'`);
          o.set(c, v);
          break;
        }
        if (!flags.includes(c)) return bad(`invalid option -- '${c}'`);
        o.set(c, '');
      }
    } else rest.push(a);
  }
  return { o, rest };
}
const tool = (f: Tool): Tool => (x) => {
  try {
    return f(x);
  } catch (e) {
    if (e instanceof Quit) return e.code;
    throw e;
  }
};
export const lines = (t: string): string[] => (t === '' ? [] : (t.endsWith('\n') ? t.slice(0, -1) : t).split('\n'));
export const size = (n: Inode): number => (n.kind === 'dir' ? 4096 : ((n.extra as { size?: number } | undefined)?.size ?? (n.data.startsWith(PACKED) ? Math.round(bytes(n.data).length * 0.35) + 20 : bytes(n.data).length)));
/** What a packed text begins with, when it came through a pipe: pg_dump shop | gzip > shop.sql.gz */
const PACKED = '\x1f\x8b';
const blocks = (n: Inode): number => (n.kind === 'link' || (n.extra as { hole?: boolean } | undefined)?.hole ? 0 : Math.ceil(size(n) / 4096) * 4);
export const human = (n: number): string => {
  if (n < 1024) return String(n);
  for (const u of 'KMGT') {
    n /= 1024;
    if (n < 1024) return (n < 10 ? (Math.ceil(n * 10) / 10).toFixed(1) : String(Math.ceil(n))) + u;
  }
  return `${Math.ceil(n)}T`;
};

/* -------------------------------------------------------------- time */

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ');
const LONGDAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const LONGMONTHS = 'January February March April May June July August September October November December'.split(' ');
const two = (n: number): string => String(n).padStart(2, '0');
/** Philippine time, eight hours ahead. */
export const local = (t: number): Date => new Date((t + 8 * 3600) * 1000);
export function when(t: number, form: string): string {
  const d = local(t);
  const h = d.getUTCHours();
  const f: Record<string, string> = {
    Y: String(d.getUTCFullYear()), m: two(d.getUTCMonth() + 1), d: two(d.getUTCDate()), e: String(d.getUTCDate()).padStart(2), H: two(h), M: two(d.getUTCMinutes()), S: two(d.getUTCSeconds()), I: two(h % 12 || 12), p: h < 12 ? 'AM' : 'PM',
    a: DAYS[d.getUTCDay()]!, A: LONGDAYS[d.getUTCDay()]!, b: MONTHS[d.getUTCMonth()]!, B: LONGMONTHS[d.getUTCMonth()]!, y: two(d.getUTCFullYear() % 100), Z: 'PST', z: '+0800', s: String(t), u: String(d.getUTCDay() || 7), w: String(d.getUTCDay()), n: '\n', t: '\t', '%': '%', N: '000000000',
    j: String(Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5)).padStart(3, '0'),
  };
  f.F = `${f.Y}-${f.m}-${f.d}`;
  f.T = `${f.H}:${f.M}:${f.S}`;
  f.R = `${f.H}:${f.M}`;
  f.D = `${f.m}/${f.d}/${f.y}`;
  f.c = `${f.a} ${f.b} ${f.e} ${f.T} ${f.Y}`;
  return form.replace(/%-?([a-zA-Z%])/g, (all, c: string) => (all[1] === '-' ? (f[c] ?? all).replace(/^[0 ]+(?=.)/, '') : (f[c] ?? all)));
}
/** What people write for a time: yesterday, 3 days ago, 2027-01-12 02:14. */
const moment = (w: string, now: number): number | undefined => {
  if (w === 'now' || w === 'today') return now;
  if (w === 'yesterday') return now - 86400;
  if (w === 'tomorrow') return now + 86400;
  if (/^@\d+$/.test(w)) return Number(w.slice(1));
  const m = /^([-+]?\d+)\s*(second|minute|hour|day|week)s?(\s+ago)?$/.exec(w);
  if (m) return now + Number(m[1]) * { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 }[m[2]!]! * (m[3] ? -1 : 1);
  const d = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?(Z)?$/.exec(w);
  return d ? Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(d[4] ?? 0), Number(d[5] ?? 0), Number(d[6] ?? 0)) / 1000 - (d[7] ? 0 : 28800) : undefined;
};
const listed = (t: number, now: number): string => when(t, now - t > 15552000 || t > now ? '%b %e  %Y' : '%b %e %H:%M');

/* ------------------------------------------------------------- files */

/** Names next to each other, as many columns as fit, filled from top to bottom. */
export function columns(names: string[], width = 42): string {
  const n = names.length;
  if (!n) return '';
  for (let cols = n; cols >= 1; cols--) {
    const rows = Math.ceil(n / cols);
    if (Math.ceil(n / rows) !== cols && cols > 1) continue;
    const w = Array.from({ length: cols }, (_, c) => Math.max(...names.slice(c * rows, c * rows + rows).map((x) => x.length)) + (c === cols - 1 ? 0 : 2));
    if (cols > 1 && w.reduce((a, b) => a + b, 0) >= width) continue;
    return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => names[c * rows + r]).flatMap((x, c) => (x === undefined ? [] : [(c + 1) * rows + r < n ? x.padEnd(w[c]!) : x])).join('')).join('\n') + '\n';
  }
  return '';
}
const seen = (name: string, tty: boolean): string => (tty && /[\s'"$&*?()[\]|;<>\\]/.test(name) ? (name.includes("'") ? `"${name}"` : `'${name}'`) : name);

const ls = tool((x) => {
  const { io, s, sh } = x;
  const { fs } = sh;
  const { o, rest } = take(x, 'laAhRrtSd1iFCxgnp', '', { all: 'a', 'almost-all': 'A', 'human-readable': 'h', recursive: 'R', reverse: 'r', directory: 'd', inode: 'i', classify: 'F', color: '_' }, 2);
  let code = 0;
  const show = (list: [string, Inode][]) => {
    list = [...list].sort((a, b) => (o.has('t') ? b[1].time - a[1].time : o.has('S') ? size(b[1]) - size(a[1]) : 0) || byName(a[0], b[0]));
    if (o.has('r')) list.reverse();
    const sign = (n: Inode) => (o.has('p') && n.kind === 'dir' ? '/' : o.has('F') ? (n.kind === 'dir' ? '/' : n.kind === 'link' ? (o.has('l') ? '' : '@') : n.mode & 0o111 ? '*' : '') : '');
    const name = ([n, k]: [string, Inode]) => seen(n, io.tty) + sign(k);
    const ino = Math.max(0, ...list.map(([, k]) => String(k.ino).length));
    const front = (k: Inode) => (o.has('i') ? `${String(k.ino).padStart(ino)} ` : '');
    if (o.has('l') || o.has('g') || o.has('n')) {
      const rows = list.map(([n, k]) => [rights(k), String(k.links), fs.owner(k), fs.groups.has(k.group) ? k.group : fs.owner({ user: k.group }), (k.extra as { nr?: string } | undefined)?.nr ?? (o.has('h') ? human(size(k)) : String(size(k))), listed(k.time, fs.now()), name([n, k]) + (k.kind === 'link' ? ` -> ${k.data}` : '')] as const);
      const w = [1, 2, 3, 4].map((i) => Math.max(0, ...rows.map((r) => r[i]!.length)));
      rows.forEach((r, i) => io.out(`${front(list[i]![1])}${r[0]} ${r[1].padStart(w[0]!)} ${r[2].padEnd(w[1]!)} ${r[3].padEnd(w[2]!)} ${r[4].padStart(w[3]!)} ${r[5]} ${r[6]}\n`));
    } else if ((io.tty || o.has('C')) && !o.has('1')) io.out(columns(list.map((e) => front(e[1]) + name(e))));
    else for (const e of list) io.out(`${front(e[1])}${name(e)}\n`);
  };
  const files: [string, Inode][] = [];
  const dirs: [string, string][] = [];
  for (const p of rest.length ? rest : ['.']) {
    try {
      const abs = fs.abs(p, s.cwd);
      const n = fs.need(abs, s.user, !(o.has('l') || o.has('d') || o.has('F')) || p.endsWith('/'));
      if (n.kind === 'dir' && !o.has('d')) dirs.push([p, abs]);
      else files.push([p, n]);
    } catch (e) {
      io.err(`ls: cannot access '${p}': ${why(e)}\n`);
      code = 2;
    }
  }
  if (files.length) show(files);
  dirs.sort((a, b) => byName(a[0], b[0]));
  let first = !files.length;
  const dir = (p: string, abs: string, head: boolean) => {
    const n = fs.need(abs, s.user);
    if (!fs.may(s.user, n, 4)) {
      io.err(`ls: cannot open directory '${p}': Permission denied\n`);
      code = 2;
      return;
    }
    if (!first) io.out('\n');
    first = false;
    if (head) io.out(`${p}:\n`);
    const kids: [string, Inode][] = [...n.kids].filter(([k]) => o.has('a') || o.has('A') || !k.startsWith('.'));
    if (o.has('a')) kids.push(['.', n], ['..', fs.need(parent(abs))]);
    if (o.has('l')) io.out(`total ${o.has('h') ? human(kids.reduce((t, [, k]) => t + blocks(k), 0) * 1024) : kids.reduce((t, [, k]) => t + blocks(k), 0)}\n`);
    show(kids);
    if (o.has('R')) for (const [k, v] of [...n.kids].sort((a, b) => byName(a[0], b[0]))) if (v.kind === 'dir' && (o.has('a') || o.has('A') || !k.startsWith('.'))) dir(`${p === '/' ? '' : p}/${k}`, `${abs === '/' ? '' : abs}/${k}`, true);
  };
  for (const [p, abs] of dirs) dir(p, abs, dirs.length > 1 || files.length > 0 || o.has('R') || code > 0);
  return code;
});

/** What a list of names stands for: their texts, or what comes in through the pipe. */
function* texts(x: Call, rest: string[], stdin = false): Generator<[string, string]> {
  const { io, s, sh } = x;
  if (!rest.length) {
    if (io.in.s === '' && io.tty && !stdin) void 0;
    yield ['', io.in.s];
    io.in.s = '';
    return;
  }
  for (const p of rest) {
    if (p === '-') {
      yield ['-', io.in.s];
      continue;
    }
    try {
      yield [p, p === '/dev/null' ? '' : sh.fs.read(sh.fs.abs(p, s.cwd), s.user)];
    } catch (e) {
      const m = why(e);
      io.err(x.name === 'head' || x.name === 'tail' ? (m === 'Is a directory' ? `${x.name}: error reading '${p}': ${m}\n` : `${x.name}: cannot open '${p}' for reading: ${m}\n`) : x.name === 'sort' ? `sort: ${m === 'Is a directory' ? 'read failed' : 'cannot read'}: ${p}: ${m}\n` : x.name === 'wc' && !p ? 'wc: invalid zero-length file name\n' : `${x.name}: ${p || (x.name === 'cat' ? "''" : '')}: ${m}\n`);
      s.last = 1;
      broken.add(x);
    }
  }
}
/** Commands of which one file could not be read. They go on with the others, and say 1 in the end. */
const broken = new WeakSet<Call>();
const done = (x: Call, code = 0): number => (broken.has(x) ? Math.max(1, code) : code);

const cat = tool((x) => {
  const { o, rest } = take(x, 'nbAETs', '', { number: 'n' });
  let n = 0;
  for (const [, t] of texts(x, rest)) {
    if (!o.size) x.io.out(t);
    else {
      const l = lines(t).map((y) => ((o.has('n') || (o.has('b') && y) ? `${String(++n).padStart(6)}\t` : '') + (o.has('A') || o.has('T') ? y.replace(/\t/g, '^I') : y) + (o.has('A') || o.has('E') ? '$' : '')));
      x.io.out(l.length ? `${l.join('\n')}${t.endsWith('\n') ? '\n' : ''}` : '');
    }
  }
  return done(x);
});
const headTail = tool((x) => {
  const { io, name } = x;
  // The old way: head -3
  x.a = x.a.flatMap((a, i) => (/^-\d+$/.test(a) && !/^-[nc]$/.test(x.a[i - 1] ?? '') ? ['-n', a.slice(1)] : [a]));
  const { o, rest } = take(x, 'qvf', 'nc', { lines: 'n', bytes: 'c', follow: 'f' });
  const c = o.has('c');
  const v = o.get('c') ?? o.get('n') ?? '10';
  if (!/^[-+]?\d+$/.test(v)) {
    io.err(`${name}: invalid number of ${c ? 'bytes' : 'lines'}: ‘${v}’\n`);
    return 1;
  }
  const n = Math.abs(Number(v));
  let first = true;
  for (const [p, t] of texts(x, rest)) {
    if (rest.length > 1) (io.out(`${first ? '' : '\n'}==> ${p === '-' ? 'standard input' : p} <==\n`), (first = false));
    if (c) io.out(name === 'head' ? t.slice(0, n) : v.startsWith('+') ? t.slice(n - 1) : n ? t.slice(-n) : '');
    else {
      const l = t.split(/(?<=\n)/);
      if (l.length === 1 && l[0] === '') l.pop();
      io.out((name === 'head' ? (v.startsWith('-') ? l.slice(0, Math.max(0, l.length - n)) : l.slice(0, n)) : v.startsWith('+') ? l.slice(Math.max(0, n - 1)) : n ? l.slice(-n) : []).join(''));
    }
  }
  return done(x);
});
const wc = tool((x) => {
  const { o, rest } = take(x, 'lwcmL', '', { lines: 'l', words: 'w', bytes: 'c', chars: 'm' });
  const want = o.size ? 'lwmc'.split('').filter((k) => o.has(k)) : ['l', 'w', 'c'];
  const rows: [number[], string][] = [];
  for (const [p, t] of texts(x, rest)) rows.push([want.map((k) => (k === 'l' ? (t.match(/\n/g) ?? []).length : k === 'w' ? t.split(/\s+/).filter(Boolean).length : k === 'm' ? [...t].length : bytes(t).length)), p]);
  if (rows.length > 1 || rest.length > 1) rows.push([want.map((_, i) => rows.reduce((n, r) => n + r[0][i]!, 0)), 'total']);
  const all = rest.reduce((n, p) => {
    const f = x.sh.fs.is(x.sh.fs.abs(p, x.s.cwd), 'file') ? x.sh.fs.find(x.sh.fs.abs(p, x.s.cwd)) : undefined;
    return n + (f ? size(f) : 0);
  }, 0);
  const w = !rest.length || rest.includes('-') ? 7 : String(all).length;
  for (const [n, p] of rows) x.io.out(`${n.map((k) => (want.length === 1 && rows.length === 1 ? String(k) : String(k).padStart(w))).join(' ')}${p ? ` ${p}` : ''}\n`);
  return done(x);
});

const say = (x: Call, text: string): number => {
  x.io.err(`${x.name}: ${text}\n`);
  return 1;
};
const usage = (x: Call, what = 'missing operand'): number => {
  x.io.err(`${x.name}: ${what}\nTry '${x.name} --help' for more information.\n`);
  return 1;
};
const missing = (x: Call, rest: string[]): number | null => (rest.length === 0 ? usage(x, 'missing file operand') : rest.length === 1 ? usage(x, `missing destination file operand after '${rest[0]}'`) : null);

/** A copy of a file, or of a folder with everything in it. */
function copied(sh: Shell, n: Inode, who: string, keep: boolean): Inode {
  const c = sh.fs.make(n.kind, keep ? n.user : who, n.mode & 0o777, n.data);
  if (keep) (c.group = n.group), (c.time = n.time);
  if (n.extra && !(n.kind === 'dir')) c.extra = n.extra;
  for (const [k, v] of n.kids) {
    c.kids.set(k, copied(sh, v, who, keep));
    if (v.kind === 'dir') c.links++;
  }
  // A copied repository is a repository of its own.
  if (n.kind === 'dir' && n.extra) c.extra = sh.twin?.(n.extra) ?? n.extra;
  return c;
}
const cp = tool((x) => {
  const { io, s, sh } = x;
  const { fs } = sh;
  const { o, rest } = take(x, 'rRavnfpiul', '', { recursive: 'r', archive: 'a', verbose: 'v', link: 'l' });
  const m = missing(x, rest);
  if (m !== null) return m;
  /** -l: no copies, only second names for the same files. */
  const twin = (n: Inode): Inode => {
    if (n.kind !== 'dir') return n.links++, n;
    const d = Object.assign(fs.make('dir', n.user, n.mode), { group: n.group, time: n.time });
    for (const [k, v] of n.kids) d.kids.set(k, twin(v));
    return d;
  };
  const copy = (n: Inode) => (o.has('l') ? twin(n) : copied(sh, n, s.user, o.has('a') || o.has('p')));
  const to = rest.pop()!;
  const into = fs.is(fs.abs(to, s.cwd), 'dir');
  if (rest.length > 1 && !into) return say(x, `target '${to}': ${fs.is(fs.abs(to, s.cwd)) ? 'Not a directory' : 'No such file or directory'}`);
  let code = 0;
  for (const from of rest) {
    try {
      const n = fs.need(fs.abs(from, s.cwd), s.user);
      const at = into ? `${to.replace(/\/$/, '')}/${last(from)}` : to;
      const abs = fs.abs(at, s.cwd);
      if (n.kind === 'dir' && !o.has('r') && !o.has('R') && !o.has('a')) {
        code = say(x, `-r not specified; omitting directory '${from}'`);
        continue;
      }
      if (abs === fs.abs(from, s.cwd)) {
        code = say(x, `'${from}' and '${at}' are the same file`);
        continue;
      }
      if (n.kind === 'dir' && `${abs}/`.startsWith(`${fs.abs(from, s.cwd)}/`)) {
        code = say(x, `cannot copy a directory, '${from}', into itself, '${at}'`);
        continue;
      }
      if (n.kind !== 'dir' && !fs.may(s.user, n, 4)) {
        code = say(x, `cannot open '${from}' for reading: Permission denied`);
        continue;
      }
      if (o.has('n') && fs.is(abs)) continue;
      try {
        if (n.kind === 'file' && fs.is(abs, 'file') && o.has('l')) {
          if (fs.find(abs) !== n) code = say(x, `cannot create hard link '${at}' to '${from}': File exists`);
          continue;
        }
        if (n.kind === 'file' && fs.is(abs, 'file')) {
          const f = fs.write(abs, n.data, s.user);
          f.extra = n.extra;
        } else if (n.kind === 'dir' && fs.is(abs, 'dir')) for (const [k, v] of n.kids) (fs.is(`${abs}/${k}`) && fs.drop(`${abs}/${k}`, s.user), fs.put(`${abs}/${k}`, copy(v), s.user));
        else fs.put(abs, copy(n), s.user);
      } catch (e) {
        code = say(x, `cannot create ${n.kind === 'dir' ? 'directory' : 'regular file'} '${at}': ${why(e)}`);
        continue;
      }
      if (o.has('v')) io.out(`'${from}' -> '${at}'\n`);
    } catch (e) {
      code = say(x, `cannot stat '${from}': ${why(e)}`);
    }
  }
  return code;
});
const mv = tool((x) => {
  const { io, s, sh } = x;
  const { fs } = sh;
  const { o, rest } = take(x, 'vnfiu', '', { verbose: 'v', 'no-clobber': 'n', force: 'f' });
  const m = missing(x, rest);
  if (m !== null) return m;
  const to = rest.pop()!;
  const into = fs.is(fs.abs(to, s.cwd), 'dir');
  if (rest.length > 1 && !into) return say(x, `target '${to}': ${fs.is(fs.abs(to, s.cwd)) ? 'Not a directory' : 'No such file or directory'}`);
  let code = 0;
  for (const from of rest) {
    const src = fs.abs(from, s.cwd);
    const at = into ? `${to.replace(/\/$/, '')}/${last(from)}` : to;
    const abs = fs.abs(at, s.cwd);
    try {
      fs.need(src, s.user, false);
    } catch (e) {
      code = say(x, `cannot stat '${from}': ${why(e)}`);
      continue;
    }
    if (src === abs) {
      code = say(x, `'${from}' and '${at}' are the same file`);
      continue;
    }
    if (`${abs}/`.startsWith(`${src}/`)) {
      code = say(x, `cannot move '${from}' to a subdirectory of itself, '${at}'`);
      continue;
    }
    if (o.has('n') && fs.is(abs)) continue;
    try {
      const n = fs.need(src, s.user, false);
      if (!fs.may(s.user, fs.need(parent(abs), s.user), 2)) throw new Oops('Permission denied');
      fs.drop(src, s.user);
      if (n.kind !== 'dir') n.links++;
      if (fs.is(abs)) fs.drop(abs, s.user);
      fs.put(abs, n, s.user);
      if (o.has('v')) io.out(`renamed '${from}' -> '${at}'\n`);
    } catch (e) {
      code = say(x, `cannot move '${from}' to '${at}': ${why(e)}`);
    }
  }
  return code;
});
const rm = tool((x) => {
  const { io, s, sh } = x;
  const { fs } = sh;
  const { o, rest } = take(x, 'rRfvdiI', '', { recursive: 'r', force: 'f', verbose: 'v', 'no-preserve-root': '_' });
  const all = o.has('r') || o.has('R');
  if (!rest.length) return o.has('f') ? 0 : usage(x);
  let code = 0;
  const gone = (abs: string, p: string): void => {
    const n = fs.need(abs, s.user, false);
    if (n.kind === 'dir') {
      if (!fs.may(s.user, n, 4) || !fs.may(s.user, n, 1)) throw new Oops('Permission denied');
      for (const k of [...n.kids.keys()]) gone(`${abs}/${k}`, `${p}/${k}`);
    }
    fs.drop(abs, s.user);
    if (o.has('v')) io.out(`removed ${n.kind === 'dir' ? 'directory ' : ''}'${p}'\n`);
  };
  for (const p of rest) {
    const abs = fs.abs(p, s.cwd);
    if (abs === '/' && all) {
      io.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n");
      code = 1;
      continue;
    }
    if (/(^|\/)\.\.?\/?$/.test(p)) {
      code = say(x, `refusing to remove '.' or '..' directory: skipping '${p}'`);
      continue;
    }
    try {
      const n = fs.need(abs, s.user, false);
      if (n.kind === 'dir' && !all && !(o.has('d') && !n.kids.size)) throw new Oops('Is a directory');
      gone(abs, p);
    } catch (e) {
      const m = why(e);
      if (!(o.has('f') && m === 'No such file or directory')) code = say(x, `cannot remove '${p}': ${m}`);
    }
  }
  return code;
});
const mkdir = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'pv', 'm', { parents: 'p', verbose: 'v', mode: 'm' });
  if (!rest.length) return usage(x);
  let code = 0;
  for (const p of rest) {
    const abs = sh.fs.abs(p, s.cwd);
    try {
      const n = o.has('p') ? sh.fs.mkdirs(abs, s.user, s.mask) : sh.fs.mkdir(abs, s.user, s.mask);
      if (o.has('m')) n.mode = chmod(n.mode, o.get('m')!, true) ?? n.mode;
      if (o.has('v')) io.out(`mkdir: created directory '${p}'\n`);
    } catch (e) {
      code = say(x, `cannot create directory ‘${p}’: ${why(e)}`);
    }
  }
  return code;
});
const rmdir = tool((x) => {
  const { rest } = take(x, 'pv');
  if (!rest.length) return usage(x);
  let code = 0;
  for (const p of rest) {
    const abs = x.sh.fs.abs(p, x.s.cwd);
    try {
      const n = x.sh.fs.need(abs, x.s.user, false);
      if (n.kind !== 'dir') throw new Oops('Not a directory');
      if (n.kids.size) throw new Oops('Directory not empty');
      x.sh.fs.drop(abs, x.s.user);
    } catch (e) {
      code = say(x, `failed to remove '${p}': ${why(e)}`);
    }
  }
  return code;
});
const touch = tool((x) => {
  const { o, rest } = take(x, 'acm', 'dt', { date: 'd' });
  if (!rest.length) return usage(x, 'missing file operand');
  const at = o.has('d') ? moment(o.get('d')!, x.sh.fs.now()) : undefined;
  if (o.has('d') && at === undefined) return say(x, `invalid date format ‘${o.get('d')}’`);
  let code = 0;
  for (const p of rest) {
    try {
      const abs = x.sh.fs.abs(p, x.s.cwd);
      const n = x.sh.fs.find(abs, x.s.user);
      if (n) {
        if (!x.sh.fs.may(x.s.user, n, 2) && n.user !== x.s.user) throw new Oops('Permission denied');
        n.time = at ?? x.sh.fs.now();
      } else {
        const made = x.sh.fs.write(abs, '', x.s.user, { mask: x.s.mask });
        if (at !== undefined) made.time = at;
      }
    } catch (e) {
      code = say(x, `cannot touch '${p}': ${why(e)}`);
    }
  }
  return code;
});
const ln = tool((x) => {
  const { s, sh } = x;
  const { fs } = sh;
  const { o, rest } = take(x, 'sfvnrT', '', { symbolic: 's', force: 'f', 'no-dereference': 'n' });
  if (!rest.length) return usage(x, 'missing file operand');
  const from = rest[0]!;
  let to = rest[1] ?? last(from);
  // With -n, a link to a folder is a link, and not the folder.
  const old = fs.is(fs.abs(to, s.cwd)) ? fs.find(fs.abs(to, s.cwd), 'root', false) : undefined;
  if (fs.is(fs.abs(to, s.cwd), 'dir') && !(o.has('n') && old?.kind === 'link')) to = `${to.replace(/\/$/, '')}/${last(from)}`;
  const abs = fs.abs(to, s.cwd);
  const kind = o.has('s') ? 'symbolic' : 'hard';
  try {
    if (fs.find(abs, s.user, false)) {
      if (!o.has('f')) return say(x, `failed to create ${kind} link '${to}': File exists`);
      fs.drop(abs, s.user);
    }
    if (o.has('s')) {
      const n = fs.make('link', s.user, 0o777, from);
      fs.put(abs, n, s.user);
      return 0;
    }
    let n: Inode;
    try {
      n = fs.need(fs.abs(from, s.cwd), s.user, false);
    } catch (e) {
      return say(x, `failed to access '${from}': ${why(e)}`);
    }
    if (n.kind === 'dir') return say(x, `${from}: hard link not allowed for directory`);
    n.links++;
    fs.put(abs, n, s.user);
    return 0;
  } catch (e) {
    return say(x, `failed to create ${kind} link '${to}': ${why(e)}`);
  }
});

/* ------------------------------------------------------------- texts */

/** A pattern of grep and sed as one of JavaScript. `ext` is the modern kind, with + ? | ( ) that need no backslash. */
export function regex(src: string, ext: boolean, flags = ''): RegExp {
  let r = '';
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (c === '[') {
      let end = src.indexOf(']', i + (src[i + 1] === '^' ? 3 : 2));
      while (end > 0 && /\[:\w+:?$/.test(src.slice(i, end))) end = src.indexOf(']', end + 1);
      if (end < 0) throw new Oops('Unmatched [, [^, [:, [., or [=');
      r += src.slice(i, end + 1).replace(/\\/g, '\\\\').replace(/\[:(\w+):\]/g, (_, k: string) => ({ digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', punct: '!-\\/:-@\\[-`{-~' })[k] ?? '');
      i = end;
    } else if (c === '\\') {
      const n = src[++i];
      if (n === undefined) throw new Oops('Trailing backslash');
      if (!ext && '(){}+?|'.includes(n)) r += n;
      else if (n === '<' || n === '>') r += '\\b';
      else if (/[wWsSbB1-9]/.test(n)) r += `\\${n}`;
      else r += n.replace(/[.*+?^${}()|[\]\\/]/, '\\$&');
    } else if (!ext && '(){}+?|'.includes(c)) r += `\\${c}`;
    else if (c === '*' && (r === '' || r === '^' || r.endsWith('('))) r += '\\*';
    else if (c === '^' && !ext && r !== '' && !r.endsWith('(') && !r.endsWith('|')) r += '\\^';
    else if (c === '$' && !ext && i < src.length - 1 && src[i + 1] !== '\\') r += '\\$';
    else r += c;
  }
  try {
    return new RegExp(r, flags);
  } catch {
    throw new Oops('Invalid regular expression');
  }
}
const fixed = (s: string): string => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const grep = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'ivnclLwxoEFqrRhHs', 'eABCm', { 'ignore-case': 'i', 'invert-match': 'v', 'line-number': 'n', count: 'c', recursive: 'r', 'files-with-matches': 'l', 'word-regexp': 'w', 'only-matching': 'o', 'extended-regexp': 'E', 'fixed-strings': 'F', quiet: 'q', color: '_', include: '#' }, 2);
  const p = o.get('e') ?? rest.shift();
  if (p === undefined) {
    io.err("Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n");
    return 2;
  }
  let re: RegExp;
  try {
    const parts = p.split('\n').map((q) => (o.has('F') ? fixed(q) : regex(q, o.has('E') || x.name === 'egrep').source));
    let src = parts.map((q) => (q === '(?:)' ? '' : q)).join('|');
    if (o.has('w')) src = `(?<!\\w)(?:${src})(?!\\w)`;
    if (o.has('x')) src = `^(?:${src})$`;
    re = new RegExp(src, `g${o.has('i') ? 'i' : ''}`);
  } catch (e) {
    io.err(`grep: ${why(e)}\n`);
    return 2;
  }
  const deep = o.has('r') || o.has('R');
  const list: [string, string][] = [];
  if (deep) {
    for (const top of rest.length ? rest : ['.']) {
      const abs = sh.fs.abs(top, s.cwd);
      if (!sh.fs.is(abs)) {
        io.err(`grep: ${top}: No such file or directory\n`);
        broken.add(x);
        continue;
      }
      for (const [path, n] of sh.fs.all(abs)) {
        if (n.kind !== 'file' || (o.has('#') && !pattern(o.get('#')!).test(last(path)))) continue;
        const name = path === abs ? top : (rest.length ? `${top.replace(/\/$/, '')}/` : '') + path.slice(abs === '/' ? 1 : abs.length + 1);
        if (sh.fs.may(s.user, n, 4)) list.push([name, n.data]);
        else (io.err(`grep: ${name}: Permission denied\n`), broken.add(x));
      }
    }
  } else
    for (const [n, t] of texts(x, rest)) list.push([n, t]);
  const names = !o.has('h') && (o.has('H') || deep || rest.length > 1);
  let hit = false;
  let last_ = -1;
  for (const [name, t] of list) {
    const front = (n: number, sep: string) => (names ? `${name || '(standard input)'}${sep}` : '') + (o.has('n') ? `${n}${sep}` : '');
    const l = lines(t);
    let yes = l.flatMap((y, i) => ((re.lastIndex = 0), re.test(y) !== o.has('v')) ? [i] : []);
    if (o.has('m')) yes = yes.slice(0, Number(o.get('m')));
    if (yes.length) hit = true;
    if (o.has('q')) continue;
    if (o.has('l') || o.has('L')) {
      if (o.has('l') === yes.length > 0) io.out(`${name || '(standard input)'}\n`);
      continue;
    }
    if (o.has('c')) {
      io.out(`${names ? `${name}:` : ''}${yes.length}\n`);
      continue;
    }
    const [before, after] = [Number(o.get('B') ?? o.get('C') ?? 0), Number(o.get('A') ?? o.get('C') ?? 0)];
    last_ = -1;
    let any = false;
    for (const i of yes) {
      const from = Math.max(last_ + 1, i - before);
      if ((before || after) && any && from > last_ + 1) io.out('--\n');
      any = true;
      for (let k = from; k < i; k++) io.out(`${front(k + 1, '-')}${l[k]}\n`);
      if (i > last_) {
        if (o.has('o') && !o.has('v')) for (const m of l[i]!.matchAll(re)) m[0] && io.out(`${front(i + 1, ':')}${m[0]}\n`);
        else io.out(`${front(i + 1, ':')}${l[i]}\n`);
      }
      last_ = Math.max(last_, i);
      for (let k = i + 1; k <= Math.min(l.length - 1, i + after) && !yes.includes(k); k++) if (k > last_) (io.out(`${front(k + 1, '-')}${l[k]}\n`), (last_ = k));
    }
  }
  return broken.has(x) ? 2 : hit ? 0 : 1;
});
const sort = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'rnfubhsV', 'kto', { reverse: 'r', 'numeric-sort': 'n', unique: 'u', key: 'k', 'human-numeric-sort': 'h' }, 2);
  const all: string[] = [];
  for (const [, t] of texts(x, rest)) all.push(...lines(t));
  const k = /^(\d+)(?:\.\d+)?([bnrfh]*)(?:,(\d+)([bnrfh]*))?$/.exec(o.get('k') ?? '');
  const flags = new Set([...o.keys(), ...(k ? (k[2]! + (k[4] ?? '')).split('') : [])]);
  const own = !!k && !!(k[2] || k[4]);
  const has = (f: string) => (own ? flags.has(f) : o.has(f));
  const field = (l: string): string => {
    if (!k) return l;
    const f = o.has('t') ? l.split(o.get('t')!) : (l.match(/\s*\S+/g) ?? []);
    return f.slice(Number(k[1]) - 1, k[3] ? Number(k[3]) : undefined).join(o.get('t') ?? '');
  };
  const num = (t: string) => {
    const m = /^\s*(-?\d*\.?\d+)([KMGT]?)/.exec(t);
    return m ? Number(m[1]) * (has('h') ? 1024 ** ' KMGT'.indexOf(m[2] || ' ') : 1) : 0;
  };
  // The order of a dictionary: capital letters and signs only count if everything else is the same.
  const plain = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const word = (a: string, b: string) => {
    const [p, q] = [plain(a), plain(b)];
    return p < q ? -1 : p > q ? 1 : 0;
  };
  const cmp = (a: string, b: string): number => {
    const [p, q] = [field(a), field(b)];
    const c = has('n') || has('h') ? num(p) - num(q) : word(p, q);
    return has('r') ? -c : c;
  };
  const back = o.has('r') ? -1 : 1;
  const low = (t: string) => t.replace(/[a-zA-Z]/g, (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()));
  all.sort((a, b) => cmp(a, b) || (o.has('s') || o.has('u') ? 0 : back * (word(a, b) || (low(a) < low(b) ? -1 : low(a) > low(b) ? 1 : 0))));
  const out = o.has('u') ? all.filter((l, i) => !i || (k || has('n') ? cmp(all[i - 1]!, l) !== 0 : all[i - 1] !== l)) : all;
  const text = out.map((l) => `${l}\n`).join('');
  if (o.has('o')) sh.fs.write(sh.fs.abs(o.get('o')!, s.cwd), text, s.user, { mask: s.mask });
  else io.out(text);
  return done(x);
});
const uniq = tool((x) => {
  const { o, rest } = take(x, 'cdui', '', { count: 'c', repeated: 'd', unique: 'u' });
  const all: [string, number][] = [];
  for (const [, t] of texts(x, rest.slice(0, 1)))
    for (const l of lines(t)) {
      const z = all[all.length - 1];
      if (z && (o.has('i') ? z[0].toLowerCase() === l.toLowerCase() : z[0] === l)) z[1]++;
      else all.push([l, 1]);
    }
  for (const [l, n] of all) if (!(o.has('d') && n < 2) && !(o.has('u') && n > 1)) x.io.out(`${o.has('c') ? `${String(n).padStart(7)} ` : ''}${l}\n`);
  return done(x);
});
/** 1,3-5 and 2- */
const ranges = (t: string): ((n: number) => boolean) | null => {
  const r = t.split(',').map((p) => /^(\d+)?(-)?(\d+)?$/.exec(p));
  if (r.some((m) => !m || (!m[1] && !m[3]))) return null;
  return (n) => r.some((m) => (m![2] ? n >= Number(m![1] ?? 1) && n <= Number(m![3] ?? 1e9) : n === Number(m![1])));
};
const cut = tool((x) => {
  const { o, rest } = take(x, 's', 'dfcb', { delimiter: 'd', fields: 'f', characters: 'c' });
  const f = ranges(o.get('f') ?? o.get('c') ?? o.get('b') ?? '');
  if (!o.has('f') && !o.has('c') && !o.has('b')) return usage(x, 'you must specify a list of bytes, characters, or fields');
  if (!f) return usage(x, `invalid ${o.has('f') ? 'field' : 'byte/character'} value`);
  const d = o.get('d') ?? '\t';
  for (const [, t] of texts(x, rest)) for (const l of lines(t)) if (o.has('f')) (l.includes(d) || !o.has('s')) && x.io.out(`${l.includes(d) ? l.split(d).filter((_, i) => f(i + 1)).join(d) : l}\n`);
  else x.io.out(`${[...l].filter((_, i) => f(i + 1)).join('')}\n`);
  return done(x);
});
const letters = (t: string): string[] => {
  const range = (a: string, b: string) => Array.from({ length: b.charCodeAt(0) - a.charCodeAt(0) + 1 }, (_, i) => String.fromCharCode(a.charCodeAt(0) + i));
  const out: string[] = [];
  for (let i = 0; i < t.length; i++) {
    const k = /^\[:(\w+):\]/.exec(t.slice(i));
    if (k) {
      out.push(...({ upper: range('A', 'Z'), lower: range('a', 'z'), digit: range('0', '9'), alpha: [...range('A', 'Z'), ...range('a', 'z')], space: [' ', '\t', '\n'], punct: [...'!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'], alnum: [...range('0', '9'), ...range('A', 'Z'), ...range('a', 'z')] }[k[1]!] ?? []));
      i += k[0].length - 1;
    } else if (t[i] === '\\') out.push({ n: '\n', t: '\t', '\\': '\\' }[t[++i] ?? ''] ?? t[i] ?? '\\');
    else if (t[i + 1] === '-' && t[i + 2]) (out.push(...range(t[i]!, t[i + 2]!)), (i += 2));
    else out.push(t[i]!);
  }
  return out;
};
const tr = tool((x) => {
  const { o, rest } = take(x, 'dscC', '', { delete: 'd', 'squeeze-repeats': 's', complement: 'c' });
  if (!rest.length) return usage(x);
  const [a, b] = [letters(rest[0]!), letters(rest[1] ?? '')];
  const not = o.has('c') || o.has('C');
  const is = (c: string) => a.includes(c) !== not;
  let text = [...x.io.in.s];
  if (o.has('d')) text = text.filter((c) => !is(c));
  else if (b.length) text = text.map((c) => (is(c) ? b[Math.min(not ? b.length : a.indexOf(c), b.length - 1)]! : c));
  if (o.has('s')) {
    const set = b.length ? b : a;
    text = text.filter((c, i) => !(i && text[i - 1] === c && (b.length ? set.includes(c) : is(c))));
  }
  x.io.out(text.join(''));
  return 0;
});
const sed = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'nErsiz', 'ef', { quiet: 'n', 'regexp-extended': 'E', 'in-place': 'i', expression: 'e' });
  const src = o.get('e') ?? rest.shift();
  if (src === undefined) return usage(x, 'no script specified');
  const ext = o.has('E') || o.has('r');
  type Step = { from?: (l: string, n: number, end: boolean) => boolean; to?: (l: string, n: number, end: boolean) => boolean; not: boolean; on: boolean; f: string; re?: RegExp; by?: string; flags: string; text: string };
  const steps: Step[] = [];
  let i = 0;
  const bad = (m: string): never => {
    io.err(`sed: -e expression #1, char ${i}: ${m}\n`);
    throw new Quit(1);
  };
  const till = (d: string): string => {
    let t = '';
    for (; i < src.length && src[i] !== d; i++) if (src[i] === '\\' && src[i + 1] === d) (t += d === '/' ? d : `\\${d}`), i++;
    else if (src[i] === '\\') t += src[i]! + (src[++i] ?? '');
    else t += src[i];
    if (src[i] !== d) bad("unterminated `s' command");
    i++;
    return t;
  };
  const address = (): Step['from'] => {
    const m = /^(\d+|\$)/.exec(src.slice(i));
    if (m) {
      i += m[0].length;
      return m[0] === '$' ? (_, __, end) => end : (_, n) => n === Number(m[0]);
    }
    if (src[i] !== '/') return undefined;
    i++;
    const re = regex(till('/'), ext);
    return (l) => re.test(l);
  };
  try {
    while (i < src.length) {
      if (/[\s;]/.test(src[i]!)) {
        i++;
        continue;
      }
      const st: Step = { from: address(), not: false, on: false, f: '', flags: '', text: '' };
      if (src[i] === ',') (i++, (st.to = address()));
      while (src[i] === ' ') i++;
      if (src[i] === '!') (i++, (st.not = true));
      st.f = src[i++] ?? bad('missing command');
      if (st.f === 's' || st.f === 'y') {
        const d = src[i++]!;
        const a = till(d);
        st.by = till(d);
        st.flags = /^[gipI0-9]*/.exec(src.slice(i))![0];
        i += st.flags.length;
        st.re = regex(a, ext, (st.flags.includes('g') ? 'g' : '') + (/i/i.test(st.flags) ? 'i' : ''));
      } else if ('aic'.includes(st.f)) {
        st.text = src.slice(i).replace(/^\\?\s*/, '');
        i = src.length;
      } else if (!'pdq='.includes(st.f)) bad(`unknown command: \`${st.f}'`);
      steps.push(st);
    }
  } catch (e) {
    if (e instanceof Quit) return e.code;
    return say(x, `-e expression #1, char ${src.length}: ${why(e)}`);
  }
  const work = (t: string): string => {
    const l = lines(t);
    let out = '';
    for (const [k, line] of l.entries()) {
      let now = line;
      let gone = false;
      let stop = false;
      let after = '';
      for (const st of steps) {
        const [n, end] = [k + 1, k === l.length - 1];
        let yes: boolean;
        if (!st.from) yes = true;
        else if (!st.to) yes = st.from(now, n, end);
        else if (st.on) {
          yes = true;
          if (st.to(now, n, end)) st.on = false;
        } else {
          yes = st.from(now, n, end);
          if (yes) st.on = !st.to(now, n, end) || src.includes(',/');
        }
        if (yes === st.not) continue;
        if (st.f === 's') {
          const was = now;
          let hit = false;
          now = now.replace(st.re!, (...m) => {
            hit = true;
            return st.by!.replace(/\\(\d)|\\n|\\(.)|&/g, (y, d?: string, c?: string) => (d !== undefined ? String(m[Number(d)] ?? '') : y === '\\n' ? '\n' : c !== undefined ? c : String(m[0])));
          });
          if (hit && st.flags.includes('p')) out += `${now}\n`;
          void was;
        } else if (st.f === 'p') out += `${now}\n`;
        else if (st.f === '=') out += `${n}\n`;
        else if (st.f === 'd') {
          gone = true;
          break;
        } else if (st.f === 'q') stop = true;
        else if (st.f === 'i') out += `${st.text}\n`;
        else if (st.f === 'a') after += `${st.text}\n`;
        else if (st.f === 'c') (now = st.text);
      }
      if (!gone && !o.has('n')) out += now + (k < l.length - 1 || t.endsWith('\n') ? '\n' : '');
      out += after;
      if (stop) break;
    }
    return out;
  };
  if (o.has('i')) {
    let code = 0;
    for (const p of rest) {
      try {
        const abs = sh.fs.abs(p, s.cwd);
        sh.fs.write(abs, work(sh.fs.read(abs, s.user)), s.user);
      } catch (e) {
        code = 4;
        io.err(`sed: can't read ${p}: ${why(e)}\n`);
      }
    }
    return code;
  }
  io.out(work([...texts(x, rest)].map(([, t]) => t).join('')));
  return done(x);
});

const awkTool = tool((x) => {
  const { io, s, sh } = x;
  const vars: [string, string][] = [];
  const a = [...x.a];
  let src: string | undefined;
  const load = (p: string): string => {
    try {
      return sh.fs.read(sh.fs.abs(p, s.cwd), s.user);
    } catch (e) {
      io.err(`awk: cannot open ${p} (${why(e)})\n`);
      throw new Quit(2);
    }
  };
  while (/^-./.test(a[0] ?? '')) {
    const f = a.shift()!;
    if (f === '--') break;
    const m = /^-([Fvf])(.*)$/s.exec(f);
    if (!m) {
      io.err(`awk: not an option: ${f}\n`);
      return 2;
    }
    const v = m[2] || a.shift() || '';
    if (m[1] === 'F') vars.push(['FS', v === 't' ? '\t' : v]);
    else if (m[1] === 'f') src = `${src ?? ''}${load(v)}\n`;
    else vars.push(v.split(/=(.*)/s).slice(0, 2) as [string, string]);
  }
  src ??= a.shift();
  if (src === undefined) return io.err('Usage: awk [-F value] [-v var=value] [--] \'program text\' [file ...]\n'), 2;
  let code = 0;
  const files: [string, string][] = [];
  for (const p of a)
    if (/^[A-Za-z_]\w*=/.test(p)) files.push([p, '\0']);
    else if (p === '-') files.push(['', io.in.s]);
    else
      try {
        files.push([p, sh.fs.read(sh.fs.abs(p, s.cwd), s.user)]);
      } catch (e) {
        io.err(`awk: cannot open "${p}" (${why(e)})\n`);
        code = 2;
        break;
      }
  if (!files.some(([, t]) => t !== '\0') && !code) {
    files.push(['', io.in.s]);
    io.in.s = '';
  }
  try {
    return awk(src, { files, vars, out: io.out, write: (p, t, add) => (p === '/dev/stderr' ? io.err(t) : void sh.fs.write(sh.fs.abs(p, s.cwd), t, s.user, { add, mask: s.mask })), regex: (r) => regex(r, true) }) || code;
  } catch (e) {
    if (!(e instanceof AwkOops) && !(e instanceof Oops)) throw e;
    io.err(`awk: ${e.message}\n`);
    return 2;
  }
});

/** The shortest way from one text to another: [' ' stays, '-' goes, '+' comes], line by line. */
export function compare(a: string[], b: string[]): [' ' | '-' | '+', number, number][] {
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const [n, m] = [a.length - head - tail, b.length - head - tail];
  const t = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i]![j] = a[head + i] === b[head + j] ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  const out: [' ' | '-' | '+', number, number][] = [];
  for (let i = 0; i < head; i++) out.push([' ', i, i]);
  let [i, j] = [0, 0];
  while (i < n || j < m) {
    if (i < n && j < m && a[head + i] === b[head + j]) (out.push([' ', head + i, head + j]), i++, j++);
    else if (i < n && (j >= m || t[i + 1]![j]! >= t[i]![j + 1]!)) (out.push(['-', head + i, head + j]), i++);
    else (out.push(['+', head + i, head + j]), j++);
  }
  for (let k = tail; k > 0; k--) out.push([' ', a.length - k, b.length - k]);
  return out;
}
/** The lines of a change with three lines around it, as `diff -u` and Git show them. */
export function hunks(x: string, y: string, name?: (line: string) => boolean): string {
  const [a, b] = [lines(x), lines(y)];
  const [ea, eb] = [x !== '' && !x.endsWith('\n'), y !== '' && !y.endsWith('\n')];
  const [ka, kb] = [a.map((l, i) => (ea && i === a.length - 1 ? `${l}\0` : l)), b.map((l, i) => (eb && i === b.length - 1 ? `${l}\0` : l))];
  const d = compare(ka, kb);
  const hot = d.flatMap(([k], i) => (k === ' ' ? [] : [i]));
  let out = '';
  for (let h = 0; h < hot.length; ) {
    let e = h;
    while (e + 1 < hot.length && hot[e + 1]! - hot[e]! <= 7) e++;
    const from = Math.max(0, hot[h]! - 3);
    const to = Math.min(d.length - 1, hot[e]! + 3);
    const part = d.slice(from, to + 1);
    const [na, nb] = [part.filter(([k]) => k !== '+').length, part.filter(([k]) => k !== '-').length];
    const [fa, fb] = [part[0]![1] + (na ? 1 : 0), part[0]![2] + (nb ? 1 : 0)];
    const span = (f: number, n: number) => (n === 1 ? String(f) : `${f},${n}`);
    let title = '';
    if (name) for (let i = part[0]![1] - 1; i >= 0; i--) if (name(a[i]!)) (title = ` ${a[i]!.slice(0, 80).trimEnd()}`), (i = -1);
    out += `@@ -${span(fa, na)} +${span(fb, nb)} @@${title}\n`;
    for (const [k, i, j] of part) {
      out += `${k}${k === '+' ? b[j] : a[i]}\n`;
      if ((k !== '+' && ea && i === a.length - 1 && (k === '-' || eb)) || (k === '+' && eb && j === b.length - 1)) out += '\\ No newline at end of file\n';
    }
    h = e + 1;
  }
  return out;
}
const diff = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'uqrwyi', 'U', { unified: 'u', brief: 'q', recursive: 'r', color: '_' }, 2);
  if (rest.length < 2) {
    usage(x, rest.length ? `missing operand after '${rest[0]}'` : "missing operand after 'diff'");
    return 2;
  }
  // Two folders: every file with its partner, in the order of their names.
  const dir = (p: string) => p !== '-' && sh.fs.is(sh.fs.abs(p, s.cwd), 'dir');
  if (dir(rest[0]!) && dir(rest[1]!)) {
    const [p, q] = rest.slice(0, 2).map((y) => y.replace(/(.)\/+$/, '$1')) as [string, string];
    const kids = (y: string) => sh.fs.need(sh.fs.abs(y, s.cwd), s.user).kids;
    const [a, b] = [kids(p), kids(q)];
    let code = 0;
    for (const k of [...new Set([...a.keys(), ...b.keys()])].sort()) {
      const [u, v] = [a.get(k), b.get(k)];
      if (!u || !v) (io.out(`Only in ${u ? p : q}: ${k}\n`), (code = 1));
      else if (u.kind === 'dir' && v.kind === 'dir' && !o.has('r')) io.out(`Common subdirectories: ${p}/${k} and ${q}/${k}\n`);
      else if (u.kind !== v.kind && (u.kind === 'dir' || v.kind === 'dir')) (io.out(`File ${p}/${k} is a ${u.kind === 'dir' ? 'directory' : 'regular file'} while file ${q}/${k} is a ${v.kind === 'dir' ? 'directory' : 'regular file'}\n`), (code = 1));
      else {
        let said = '';
        const c = sh.exec('diff', [...x.a.filter((y) => y.startsWith('-')), `${p}/${k}`, `${q}/${k}`], s, { ...io, out: (t) => void (said += t) });
        if (said && u.kind !== 'dir' && !o.has('q')) io.out(`diff ${x.a.filter((y) => y.startsWith('-')).join(' ')}${x.a.some((y) => y.startsWith('-')) ? ' ' : ''}${p}/${k} ${q}/${k}\n`);
        io.out(said);
        code = Math.max(code, c);
      }
    }
    return code;
  }
  const t: string[] = [];
  for (const p of rest.slice(0, 2)) {
    try {
      t.push(p === '-' ? io.in.s : sh.fs.read(sh.fs.abs(p, s.cwd), s.user));
    } catch (e) {
      say(x, `${p}: ${why(e)}`);
    }
  }
  if (t.length < 2) return 2;
  if (t[0] === t[1]) return 0;
  if (o.has('q')) {
    io.out(`Files ${rest[0]} and ${rest[1]} differ\n`);
    return 1;
  }
  if (o.has('u')) {
    const at = (p: string) => when(sh.fs.need(sh.fs.abs(p, s.cwd)).time, '%F %T.000000000 %z');
    io.out(`--- ${rest[0]}\t${at(rest[0]!)}\n+++ ${rest[1]}\t${at(rest[1]!)}\n${hunks(t[0]!, t[1]!)}`);
    return 1;
  }
  const [a, b] = [lines(t[0]!), lines(t[1]!)];
  const d = compare(a, b);
  for (let i = 0; i < d.length; i++) {
    if (d[i]![0] === ' ') continue;
    let e = i;
    while (e + 1 < d.length && d[e + 1]![0] !== ' ') e++;
    const part = d.slice(i, e + 1);
    const [del, add] = [part.filter(([k]) => k === '-'), part.filter(([k]) => k === '+')];
    const span = (l: number[]) => (l.length > 1 ? `${l[0]! + 1},${l[l.length - 1]! + 1}` : String(l[0]! + 1));
    const [da, db] = [del.map((l) => l[1]), add.map((l) => l[2])];
    io.out(`${da.length ? span(da) : part[0]![1]}${da.length && db.length ? 'c' : da.length ? 'd' : 'a'}${db.length ? span(db) : part[0]![2]}\n`);
    for (const k of da) io.out(`< ${a[k]}\n`);
    if (da.length && db.length) io.out('---\n');
    for (const k of db) io.out(`> ${b[k]}\n`);
    i = e;
  }
  return 1;
});
/** printf: %s %d %5s %-10s %05.2f, and it starts again if there are more words than places. */
function printed(form: string, args: string[]): string {
  const signs = (t: string) => t.replace(/\\(n|t|r|a|\\|0[0-7]{0,3}|x[0-9a-f]{2}|033|e)/gi, (_, c: string) => ({ n: '\n', t: '\t', r: '\r', a: '', '\\': '\\', e: '\x1b' })[c] ?? String.fromCharCode(c[0] === 'x' ? parseInt(c.slice(1), 16) : parseInt(c, 8)));
  let out = '';
  let i = 0;
  do {
    const start = i;
    out += form.replace(/%%|%([-0+ ]*)(\d+|\*)?(?:\.(\d+))?([sdifcxXob])|\\(?:n|t|r|a|\\|0[0-7]{0,3}|x[0-9a-f]{2}|e)/gi, (all, f: string | undefined, w: string | undefined, p: string | undefined, k: string | undefined) => {
      if (all === '%%') return '%';
      if (!k) return signs(all);
      const v = args[i++] ?? '';
      let t = 'di'.includes(k) ? String(Math.trunc(Number(v) || 0)) : k === 'f' ? (Number(v) || 0).toFixed(p === undefined ? 6 : Number(p)) : k === 'x' ? (Number(v) || 0).toString(16) : k === 'X' ? (Number(v) || 0).toString(16).toUpperCase() : k === 'o' ? (Number(v) || 0).toString(8) : k === 'c' ? v.slice(0, 1) : k === 'b' ? signs(v) : p === undefined ? v : v.slice(0, Number(p));
      if ('di'.includes(k) && p !== undefined) t = t.padStart(Number(p), '0');
      const width = Number(w === '*' ? 0 : (w ?? 0));
      return f?.includes('-') ? t.padEnd(width) : f?.includes('0') && !'sc'.includes(k) ? (t.startsWith('-') ? `-${t.slice(1).padStart(width - 1, '0')}` : t.padStart(width, '0')) : t.padStart(width);
    });
    if (i === start) break;
  } while (i < args.length);
  return out;
}

const find = tool((x) => {
  const { io, s, sh, a } = x;
  const { fs } = sh;
  let k = 0;
  const tops: string[] = [];
  while (k < a.length && !/^[-!(]/.test(a[k]!)) tops.push(a[k++]!);
  type Test = (path: string, n: Inode, abs: string) => boolean;
  let [deep, least] = [99, 0];
  let acts = false;
  const batch: [string[], string[]][] = [];
  const bad = (m: string): never => {
    io.err(`find: ${m}\n`);
    throw new Quit(1);
  };
  const number = (t: string, f: (n: number) => number): ((v: number) => boolean) => {
    const m = /^([-+]?)(\d+)/.exec(t) ?? bad(`invalid argument \`${t}' to a test`);
    const n = f(Number(m[2]));
    return (v) => (m[1] === '+' ? v > n : m[1] === '-' ? v < n : v === n);
  };
  const next = (): string => a[k++] ?? bad(`missing argument to \`${a[k - 2]}'`);
  const one = (): Test => {
    const w = a[k++]!;
    switch (w) {
      case '!':
      case '-not': {
        const t = one();
        return (...y) => !t(...y);
      }
      case '(': {
        const t = or();
        k++;
        return t;
      }
      case '-name':
      case '-iname': {
        const p = next();
        const re = w === '-iname' ? new RegExp(pattern(p).source, 'i') : pattern(p);
        return (path) => re.test(last(path));
      }
      case '-path': {
        const re = pattern(next());
        return (path) => re.test(path);
      }
      case '-type': {
        const t = { f: 'file', d: 'dir', l: 'link' }[next()];
        return (_, n) => n.kind === t;
      }
      case '-size': {
        const t = next();
        const unit = { c: 1, k: 1024, M: 1048576, G: 1073741824 }[t.slice(-1)] ?? 512;
        const f = number(t, (n) => n);
        return (_, n) => n.kind === 'file' && f(Math.ceil(size(n) / unit));
      }
      case '-mtime':
      case '-mmin': {
        const f = number(next(), (n) => n);
        return (_, n) => f(Math.floor((fs.now() - n.time) / (w === '-mtime' ? 86400 : 60)));
      }
      case '-newer': {
        const t = fs.need(fs.abs(next(), s.cwd)).time;
        return (_, n) => n.time > t;
      }
      case '-empty':
        return (_, n) => (n.kind === 'dir' ? !n.kids.size : n.kind === 'file' && !size(n));
      case '-nouser':
        return (_, n) => !fs.users.has(n.user);
      case '-user': {
        const u = next();
        if (!fs.users.has(u)) {
          io.err(`find: ‘${u}’ is not the name of a known user\n`);
          throw new Quit(1);
        }
        return (_, n) => n.user === u;
      }
      case '-group': {
        const g = next();
        return (_, n) => n.group === g;
      }
      case '-perm': {
        const t = next();
        const m = /^([-/]?)([0-7]+)$/.exec(t);
        if (m) {
          const v = parseInt(m[2]!, 8);
          return (_, n) => (m[1] === '-' ? (n.mode & v) === v : m[1] === '/' ? (n.mode & v) !== 0 : (n.mode & 0o7777) === v);
        }
        const v = chmod(0, t.replace(/^[-/]/, '')) ?? bad(`invalid mode '${t}'`);
        return (_, n) => (n.mode & v) === v && v > 0;
      }
      case '-maxdepth':
        deep = Number(next());
        return () => true;
      case '-mindepth':
        least = Number(next());
        return () => true;
      case '-print':
        acts = true;
        return (path) => (io.out(`${path}\n`), true);
      case '-ls':
        acts = true;
        return (path, n) => (io.out(`${n.ino} ${blocks(n)} ${rights(n)} ${n.links} ${n.user} ${n.group} ${size(n)} ${listed(n.time, fs.now())} ${path}\n`), true);
      case '-delete':
        acts = true;
        return (path, _, abs) => {
          try {
            if (fs.need(abs, s.user, false).kids.size) throw new Oops('Directory not empty');
            fs.drop(abs, s.user);
            return true;
          } catch (e) {
            io.err(`find: cannot delete '${path}': ${why(e)}\n`);
            return false;
          }
        };
      case '-exec': {
        acts = true;
        const cmd: string[] = [];
        while (k < a.length && a[k] !== ';' && a[k] !== '+') cmd.push(a[k++]!);
        if (k >= a.length) bad("missing argument to `-exec'");
        if (a[k++] === '+') {
          const list: string[] = [];
          batch.push([cmd, list]);
          return (path) => !!list.push(path);
        }
        return (path) => sh.exec(cmd[0]!, cmd.slice(1).map((c) => c.replace(/\{\}/g, path)), s, io) === 0;
      }
      default:
        return bad(`unknown predicate \`${w}'`);
    }
  };
  const and = (): Test => {
    const all: Test[] = [];
    while (k < a.length && a[k] !== '-o' && a[k] !== '-or' && a[k] !== ')') if (a[k] === '-a') k++;
    else all.push(one());
    return (...y) => all.every((t) => t(...y));
  };
  const or = (): Test => {
    const all = [and()];
    while (a[k] === '-o' || a[k] === '-or') (k++, all.push(and()));
    return (...y) => all.some((t) => t(...y));
  };
  const test = or();
  let code = 0;
  const go = (path: string, abs: string, n: Inode, d: number) => {
    const late = a.includes('-delete');
    const check = () => {
      if (d >= least && test(path, n, abs) && !acts) io.out(`${path}\n`);
    };
    if (!late) check();
    if (n.kind === 'dir' && d < deep) {
      if (!fs.may(s.user, n, 4) || !fs.may(s.user, n, 1)) {
        io.err(`find: ‘${path}’: Permission denied\n`);
        code = 1;
      } else for (const [k2, v] of [...n.kids].sort((p, q) => (p[0] < q[0] ? -1 : 1))) go(`${path.replace(/\/$/, '')}/${k2}`, `${abs === '/' ? '' : abs}/${k2}`, v, d + 1);
    }
    if (late) check();
  };
  for (const t of tops.length ? tops : ['.']) {
    try {
      const abs = fs.abs(t, s.cwd);
      go(t, abs, fs.need(abs, s.user, false), 0);
    } catch (e) {
      io.err(`find: ‘${t}’: ${why(e)}\n`);
      code = 1;
    }
  }
  for (const [cmd, list] of batch) if (list.length) sh.exec(cmd[0]!, cmd.slice(1).flatMap((c) => (c === '{}' ? list : [c])), s, io);
  return code;
});
const xargs = tool((x) => {
  const { io, s, sh } = x;
  let i = 0;
  let n = 0;
  let by = '';
  for (; i < x.a.length && x.a[i]!.startsWith('-'); i++) {
    const t = x.a[i]!;
    if (t.startsWith('-n')) n = Number(t.slice(2) || x.a[++i]);
    else if (t.startsWith('-I')) by = t.slice(2) || x.a[++i]!;
    else if (t === '-0' || t === '-r' || t === '-t') void 0;
    else return usage(x, `invalid option -- '${t.slice(1)}'`);
  }
  const cmd = x.a.slice(i);
  if (!cmd.length) cmd.push('echo');
  const items = by ? lines(io.in.s).map((l) => l.trim()).filter(Boolean) : io.in.s.split(x.a.includes('-0') ? '\0' : /\s+/).filter(Boolean);
  const groups = by ? items.map((t) => [t]) : n ? Array.from({ length: Math.ceil(items.length / n) }, (_, k) => items.slice(k * n, k * n + n)) : [items];
  if (!items.length) return 0;
  let code = 0;
  for (const g of groups) if (sh.exec(cmd[0]!, by ? cmd.slice(1).map((c) => c.replaceAll(by, g[0]!)) : [...cmd.slice(1), ...g], s, { ...io, in: { s: '' } })) code = 123;
  return code;
});
const tree = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'ad', 'L');
  let [dirs, files] = [0, 0];
  const go = (n: Inode, front: string, d: number) => {
    const kids = [...n.kids].filter(([k, v]) => (o.has('a') || !k.startsWith('.')) && (!o.has('d') || v.kind === 'dir')).sort((a, b) => byName(a[0], b[0]));
    kids.forEach(([k, v], i) => {
      const end = i === kids.length - 1;
      io.out(`${front}${end ? '└── ' : '├── '}${k}${v.kind === 'link' ? ` -> ${v.data}` : ''}\n`);
      if (v.kind === 'dir') dirs++;
      else files++;
      if (v.kind === 'dir' && d < Number(o.get('L') ?? 99)) go(v, `${front}${end ? '    ' : '│   '}`, d + 1);
    });
  };
  for (const p of rest.length ? rest : ['.']) {
    const abs = sh.fs.abs(p, s.cwd);
    if (!sh.fs.is(abs, 'dir')) {
      io.out(`${p}  [error opening dir]\n`);
      continue;
    }
    io.out(`${p}\n`);
    go(sh.fs.find(abs)!, '', 1);
  }
  io.out(`\n${dirs} director${dirs === 1 ? 'y' : 'ies'}${o.has('d') ? '' : `, ${files} file${files === 1 ? '' : 's'}`}\n`);
  return 0;
});
const du = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'shacx', 'd', { summarize: 's', 'human-readable': 'h', all: 'a', 'max-depth': 'd' });
  const show = (k: number, p: string) => io.out(`${o.has('h') ? human(k * 1024) : k}\t${p}\n`);
  const deep = o.has('s') ? 0 : Number(o.get('d') ?? 99);
  let code = 0;
  // A file with two names is only counted once.
  const seen = new Set<number>();
  const go = (n: Inode, p: string, d: number): number => {
    let sum = seen.has(n.ino) ? 0 : blocks(n);
    if (n.kind !== 'dir' && n.links > 1 && seen.has(n.ino)) return 0;
    seen.add(n.ino);
    for (const [k, v] of [...n.kids].sort((a, b) => (a[0] < b[0] ? -1 : 1))) sum += go(v, `${p.replace(/\/$/, '')}/${k}`, d + 1);
    if (d === 0 || (d <= deep && (n.kind === 'dir' || o.has('a')))) show(sum, p);
    return sum;
  };
  let all = 0;
  for (const p of rest.length ? rest : ['.']) {
    try {
      all += go(sh.fs.need(sh.fs.abs(p, s.cwd), s.user), p, 0);
    } catch (e) {
      code = say(x, `cannot access '${p}': ${why(e)}`);
    }
  }
  if (o.has('c')) show(all, 'total');
  return code;
});
const stat = tool((x) => {
  const { io, s, sh } = x;
  const { o, rest } = take(x, 'L', 'c', { format: 'c' });
  if (!rest.length) return usage(x);
  let code = 0;
  for (const p of rest) {
    try {
      const n = sh.fs.need(sh.fs.abs(p, s.cwd), s.user, o.has('L'));
      const oct = (n.mode & 0o7777).toString(8);
      const kind = { file: size(n) ? 'regular file' : 'regular empty file', dir: 'directory', link: 'symbolic link' }[n.kind];
      const uid = String(sh.fs.users.get(n.user)?.uid ?? 0);
      const gid = String(sh.fs.groups.get(n.group) ?? 0);
      if (o.has('c')) {
        io.out(`${o.get('c')!.replace(/%([a-zA-Z])/g, (all, c: string) => ({ a: oct, A: rights(n), n: p, s: String(size(n)), U: sh.fs.users.has(n.user) ? n.user : 'UNKNOWN', G: n.group, u: uid, g: gid, i: String(n.ino), h: String(n.links), F: kind, y: when(n.time, '%F %T.000000000 %z'), Y: String(n.time) })[c] ?? all)}\n`);
        continue;
      }
      const t = when(n.time, '%F %T.000000000 %z');
      io.out(`  File: ${p}${n.kind === 'link' ? ` -> ${n.data}` : ''}\n  Size: ${String(size(n)).padEnd(10)}\tBlocks: ${String(blocks(n) * 2).padEnd(10)} IO Block: 4096   ${kind}\nInode: ${String(n.ino).padEnd(11)} Links: ${n.links}\nAccess: (${oct.padStart(4, '0')}/${rights(n)})  Uid: (${uid.padStart(5)}/${n.user.padStart(8)})   Gid: (${gid.padStart(5)}/${n.group.padStart(8)})\nModify: ${t}\n`);
    } catch (e) {
      code = say(x, `cannot statx '${p}': ${why(e)}`);
    }
  }
  return code;
});
const file: Tool = (x) => {
  const { io, s, sh } = x;
  const a = x.a.filter((p) => !p.startsWith('-'));
  const brief = a.length < x.a.length && x.a.some((p) => /^-\w*b/.test(p));
  if (!a.length) {
    io.err('Usage: file [-bchiklLNnprsSvzZ0] file ...\n');
    return 1;
  }
  const w = Math.max(...a.map((p) => p.length));
  for (const p of a) {
    let t: string;
    try {
      const n = sh.fs.need(sh.fs.abs(p, s.cwd), s.user, false);
      const d = n.data;
      t = n.kind === 'dir' ? 'directory' : n.kind === 'link' ? `symbolic link to ${d}` : n.extra || d.startsWith(PACKED) ? `gzip compressed data, from Unix, original size modulo 2^32 ${bytes((n.extra as Packed | undefined)?.text ?? d.slice(3)).length}` : !d ? 'empty' : /^#! ?\S*\b(ba)?sh/.test(d) ? 'Bourne-Again shell script, ASCII text executable' : /^#! ?\S*python/.test(d) ? 'Python script, ASCII text executable' : /^\s*[[{]/.test(d) && /[\]}]\s*$/.test(d) ? 'JSON text data' : /^<!DOCTYPE html/i.test(d) ? 'HTML document, ASCII text' : /^\x89PNG/.test(d) ? 'PNG image data' : /[^\x00-\x7f]/.test(d) ? 'Unicode text, UTF-8 text' : 'ASCII text';
    } catch (e) {
      t = `cannot open \`${p}' (${why(e)})`;
    }
    io.out(brief ? `${t}\n` : `${`${p}:`.padEnd(w + 2)}${t}\n`);
  }
  return 0;
};

/* ------------------------------------------------------ rights, archives */

/** Goes through the names, and with -R also through everything below them. */
function each(x: Call, rest: string[], deep: boolean, f: (n: Inode, p: string) => string | void): number {
  let code = 0;
  const { s, sh } = x;
  for (const p of rest) {
    try {
      const abs = sh.fs.abs(p, s.cwd);
      const top = sh.fs.need(abs, s.user);
      for (const [path, n] of deep ? [...sh.fs.all(abs, top)] : ([[abs, top]] as [string, Inode][])) {
        const m = f(n, path === abs ? p : `${p}${path.slice(abs.length)}`);
        if (m) code = say(x, m);
      }
    } catch (e) {
      code = say(x, `cannot access '${p}': ${why(e)}`);
    }
  }
  return code;
}
const chmodTool = tool((x) => {
  const deep = x.a.some((a) => /^-[vcf]*R/.test(a) || a === '--recursive');
  const rest = x.a.filter((a) => !/^-[Rvcf]+$/.test(a) && a !== '--recursive');
  const how = rest.shift();
  if (how === undefined) return usage(x);
  if (!rest.length) return usage(x, `missing operand after ‘${how}’`);
  if (chmod(0, how) === null) return usage(x, `invalid mode: ‘${how}’`);
  return each(x, rest, deep, (n, p) => {
    if (x.s.user !== 'root' && x.s.user !== n.user) return `changing permissions of '${p}': Operation not permitted`;
    n.mode = chmod(n.mode, how, n.kind === 'dir')!;
  });
});
const chown = tool((x) => {
  const { fs } = x.sh;
  const deep = x.a.some((a) => /^-[vcf]*R/.test(a) || a === '--recursive');
  const rest = x.a.filter((a) => !a.startsWith('-'));
  const who = rest.shift();
  if (who === undefined) return usage(x);
  if (!rest.length) return usage(x, `missing operand after ‘${who}’`);
  const [u, g] = x.name === 'chgrp' ? ['', who] : (who.split(/[:.]/) as [string, string | undefined]);
  if (u && !fs.users.has(u)) return say(x, `invalid user: ‘${who}’`);
  if (g && !fs.groups.has(g)) return say(x, `invalid group: ‘${x.name === 'chgrp' ? g : who}’`);
  return each(x, rest, deep, (n, p) => {
    const mine = n.user === x.s.user && !u && g && fs.users.get(x.s.user)!.groups.includes(g);
    if (x.s.user !== 'root' && !mine) return x.name === 'chgrp' ? `changing group of '${p}': Operation not permitted` : `changing ownership of '${p}': Operation not permitted`;
    if (u) n.user = u;
    if (g) n.group = g;
  });
});
interface Packed {
  size: number;
  /** For an archive: what is in it. For a single packed file: itself. */
  list?: [string, Inode][];
  text?: string;
}
const tar = tool((x) => {
  const { io, s, sh } = x;
  const { fs } = sh;
  const a = [...x.a];
  const flags = a.shift()?.replace(/^-/, '') ?? '';
  if (!/[cxt]/.test(flags)) {
    io.err("tar: You must specify one of the '-Acdtrux', '--delete' or '--test-label' options\nTry 'tar --help' or 'tar --usage' for more information.\n");
    return 2;
  }
  const name = flags.includes('f') ? a.shift() : undefined;
  if (!name) {
    io.err('tar: Refusing to write archive contents to terminal (missing -f option?)\ntar: Error is not recoverable: exiting now\n');
    return 2;
  }
  let cwd = s.cwd;
  const c = a.indexOf('-C');
  if (c >= 0) cwd = fs.abs(a.splice(c, 2)[1] ?? '.', s.cwd);
  const abs = fs.abs(name, s.cwd);
  const show = (p: string, n: Inode) => io.out(`${p}${n.kind === 'dir' ? '/' : ''}\n`);
  try {
    if (flags.includes('c')) {
      if (!a.length) {
        io.err('tar: Cowardly refusing to create an empty archive\n');
        return 2;
      }
      const list: [string, Inode][] = [];
      for (const p of a.filter((y) => !y.startsWith('-'))) {
        const top = fs.abs(p, cwd);
        if (!fs.is(top)) {
          io.err(`tar: ${p}: Cannot stat: No such file or directory\ntar: Exiting with failure status due to previous errors\n`);
          return 2;
        }
        if (p.startsWith('/')) io.err("tar: Removing leading `/' from member names\n");
        for (const [path, n] of fs.all(top)) {
          const q = `${p.replace(/^\/+|\/+$/g, '')}${path.slice(top === '/' ? 0 : top.length)}`;
          list.push([q, { ...n, kids: new Map(), extra: n.kind === 'dir' ? undefined : n.extra }]);
          if (flags.includes('v')) show(q, n);
        }
      }
      const big = list.reduce((t, [, n]) => t + 512 + (n.kind === 'file' ? Math.ceil(size(n) / 512) * 512 : 0), 1024);
      const packed: Packed = { size: /z|j|J/.test(flags) ? Math.round(list.reduce((t, [p, n]) => t + p.length + (n.kind === 'file' ? size(n) * 0.35 : 20), 90)) : Math.ceil(big / 10240) * 10240, list };
      const n = fs.write(abs, 'archive', s.user, { mask: s.mask });
      n.extra = packed;
      return 0;
    }
    const n = fs.need(abs, s.user);
    const list = (n.extra as Packed | undefined)?.list;
    if (!list) {
      io.err('tar: This does not look like a tar archive\ntar: Exiting with failure status due to previous errors\n');
      return 2;
    }
    for (const [p, k] of list) {
      if (a.length && !a.some((w) => p === w.replace(/\/$/, '') || p.startsWith(`${w.replace(/\/$/, '')}/`))) continue;
      if (flags.includes('t')) {
        if (flags.includes('v')) io.out(`${rights(k)} ${k.user}/${k.group} ${String(k.kind === 'dir' ? 0 : size(k)).padStart(9)} ${when(k.time, '%F %R')} ${p}${k.kind === 'dir' ? '/' : ''}\n`);
        else show(p, k);
        continue;
      }
      if (flags.includes('v')) show(p, k);
      const to = fs.abs(p, cwd);
      if (k.kind === 'dir') fs.mkdirs(to, s.user, s.mask);
      else {
        fs.mkdirs(parent(to), s.user, s.mask);
        if (fs.is(to)) fs.drop(to, s.user);
        fs.put(to, { ...fs.make(k.kind, s.user, k.mode, k.data), time: k.time, extra: k.extra }, s.user);
      }
    }
    return 0;
  } catch (e) {
    io.err(`tar: ${name}: Cannot open: ${why(e)}\ntar: Error is not recoverable: exiting now\n`);
    return 2;
  }
});
const gzip = tool((x) => {
  const { s, sh, io } = x;
  const { fs } = sh;
  const { o, rest } = take(x, 'dkfvct123456789', '', { decompress: 'd', keep: 'k', stdout: 'c', test: 't' });
  const back = x.name === 'gunzip' || o.has('d') || o.has('t');
  let code = 0;
  const open = (t: string, name: string): string | undefined => {
    const bad = !t.startsWith(PACKED) ? 'not in gzip format' : !t.endsWith('\x03') ? 'unexpected end of file' : '';
    if (bad) return io.err(`\ngzip: ${name}: ${bad}\n`), void (code = 1);
    return t.slice(2, -1);
  };
  if (!rest.length || rest[0] === '-') {
    if (!back && io.tty) return io.err('gzip: compressed data not written to a terminal. Use -f to force compression.\nFor help, type: gzip -h\n'), 1;
    const t = back ? open(io.in.s, 'stdin') : `${PACKED}${io.in.s}\x03`;
    if (t !== undefined && !o.has('t')) io.out(t);
    return code;
  }
  for (const p of rest) {
    const abs = fs.abs(p, s.cwd);
    try {
      const n = fs.need(abs, s.user);
      if (n.kind === 'dir') {
        code = say(x, `${p} is a directory -- ignored`);
        continue;
      }
      const packed = n.extra as Packed | undefined;
      if (o.has('t') || (o.has('c') && back)) {
        const t = packed?.text ?? open(n.data, p);
        if (t !== undefined && !o.has('t')) io.out(t);
        continue;
      }
      if (o.has('c')) {
        if (io.tty) return io.err('gzip: compressed data not written to a terminal. Use -f to force compression.\nFor help, type: gzip -h\n'), 1;
        io.out(`${PACKED}${n.data}\x03`);
        continue;
      }
      if (back !== p.endsWith('.gz')) {
        code = say(x, back ? `${p}: unknown suffix -- ignored` : `${p} already has .gz suffix -- unchanged`);
        continue;
      }
      const to = back ? abs.slice(0, -3) : `${abs}.gz`;
      const text = back ? (packed?.text ?? open(n.data, p)) : 'packed';
      if (text === undefined) continue;
      const made = fs.write(to, text, s.user, { mask: s.mask });
      made.mode = n.mode;
      made.time = n.time;
      made.extra = back ? undefined : ({ size: Math.round(size(n) * 0.35 + p.length + 25), text: n.data } satisfies Packed);
      if (!o.has('k')) fs.drop(abs, s.user);
    } catch (e) {
      code = say(x, `${p}: ${why(e)}`);
    }
  }
  return code;
});
const sums: Tool = (x) => {
  const f = { md5sum: md5, sha1sum: sha1, sha256sum: sha256 }[x.name]!;
  const check = x.a[0] === '-c';
  const rest = x.a.filter((a) => !a.startsWith('-') || a === '-');
  let code = 0;
  if (check) {
    let wrong = 0;
    for (const [, t] of texts(x, rest))
      for (const l of lines(t)) {
        const m = /^([0-9a-f]+)\s+\*?(.+)$/.exec(l);
        if (!m) continue;
        const abs = x.sh.fs.abs(m[2]!, x.s.cwd);
        const ok = x.sh.fs.is(abs, 'file') && f(bytes(x.sh.fs.read(abs))) === m[1];
        x.io.out(`${m[2]}: ${ok ? 'OK' : 'FAILED'}\n`);
        if (!ok) wrong++;
      }
    if (wrong) (x.io.err(`${x.name}: WARNING: ${wrong} computed checksum${wrong > 1 ? 's' : ''} did NOT match\n`), (code = 1));
    return done(x, code);
  }
  for (const [p, t] of texts(x, rest)) x.io.out(`${f(bytes(t))}  ${p || '-'}\n`);
  return done(x);
};

/* ---------------------------------------------------- built into the shell */

function test(x: Call, a: string[]): boolean {
  const { s, sh } = x;
  const { fs } = sh;
  const node = (p: string, follow = true) => {
    try {
      return p === '/dev/null' ? fs.root : fs.find(fs.abs(p, s.cwd), s.user, follow);
    } catch {
      return undefined;
    }
  };
  let i = 0;
  const num = (t: string | undefined): number => {
    if (t === undefined || !/^\s*[-+]?\d+\s*$/.test(t)) {
      x.io.err(`${s.script ? `${s.script}: line ${s.line}` : 'bash'}: ${x.name}: ${t ?? ''}: integer expression expected\n`);
      throw new Quit(2);
    }
    return Number(t);
  };
  const one = (): boolean => {
    const t = a[i];
    if (t === undefined) return false;
    if (t === '!') return i++, !one();
    if (t === '(') {
      i++;
      const v = or();
      i++;
      return v;
    }
    const op = a[i + 1];
    if (op !== undefined && /^(=|==|!=|=~|<|>|-eq|-ne|-lt|-le|-gt|-ge|-nt|-ot)$/.test(op)) {
      const b = a[i + 2] ?? '';
      i += 3;
      if (op === '=' || op === '==') return x.name === '[[' ? pattern(b).test(t) : t === b;
      if (op === '!=') return x.name === '[[' ? !pattern(b).test(t) : t !== b;
      if (op === '=~') return regex(b, true).test(t);
      if (op === '<') return t < b;
      if (op === '>') return t > b;
      if (op === '-nt') return (node(t)?.time ?? 0) > (node(b)?.time ?? 0);
      if (op === '-ot') return (node(t)?.time ?? 0) < (node(b)?.time ?? 0);
      const [p, q] = [num(t), num(b)];
      return { '-eq': p === q, '-ne': p !== q, '-lt': p < q, '-le': p <= q, '-gt': p > q, '-ge': p >= q }[op]!;
    }
    if (/^-[a-zA-Z]$/.test(t) && op !== undefined && op !== '-a' && op !== '-o') {
      i += 2;
      if (t === '-z') return op === '';
      if (t === '-n') return op !== '';
      const n = node(op, t !== '-L' && t !== '-h');
      if (!n) return false;
      return { e: true, f: n.kind === 'file', d: n.kind === 'dir', L: n.kind === 'link', h: n.kind === 'link', s: size(n) > 0, r: fs.may(s.user, n, 4), w: fs.may(s.user, n, 2), x: fs.may(s.user, n, 1) }[t[1]!] ?? false;
    }
    i++;
    return t !== '';
  };
  const and = (): boolean => {
    let v = one();
    while (a[i] === '-a' || a[i] === '&&') (i++, (v = one() && v));
    return v;
  };
  const or = (): boolean => {
    let v = and();
    while (a[i] === '-o' || a[i] === '||') (i++, (v = and() || v));
    return v;
  };
  const v = or();
  if (i < a.length) {
    x.io.err(`${s.script ? `${s.script}: line ${s.line}` : 'bash'}: ${x.name}: too many arguments\n`);
    throw new Quit(2);
  }
  return v;
}
const testTool = tool((x) => {
  const a = [...x.a];
  if (x.name !== 'test' && a.pop() !== (x.name === '[' ? ']' : ']]')) {
    x.io.err(`bash: ${x.name}: missing \`]'\n`);
    return 2;
  }
  return test(x, a) ? 0 : 1;
});
const where = (sh: Shell, s: Session, name: string): string | undefined => {
  if (BUILT.has(name)) return undefined;
  if (sh.tools.has(name)) return `/usr/bin/${name}`;
  for (const d of (s.env.get('PATH') ?? '').split(':')) if (sh.fs.is(sh.fs.abs(name, d), 'file')) return sh.fs.abs(name, d);
  return undefined;
};
const BUILT = new Set('cd pwd echo printf export unset alias unalias history type exit logout source . read set shift local declare typeset readonly mapfile readarray getopts return break continue eval exec test [ [[ jobs fg bg wait umask : true false trap command let'.split(' '));

const editor: Tool = ({ a, s, sh, io, name }) => {
  const p = a.find((y) => !/^[-+]/.test(y));
  if (!p) {
    io.err(`Which file? For example: ${name} notes.txt\n`);
    return 1;
  }
  const abs = sh.fs.abs(p, s.cwd);
  let text = '';
  try {
    if (sh.fs.is(abs, 'dir')) {
      io.err(`"${p}" is a directory\n`);
      return 1;
    }
    if (sh.fs.is(abs)) text = sh.fs.read(abs, s.user);
  } catch (e) {
    io.err(`Error reading ${p}: ${why(e)}\n`);
    return 1;
  }
  sh.open = {
    path: p,
    text,
    save: (t) => {
      const all = t === '' || t.endsWith('\n') ? t : `${t}\n`;
      try {
        sh.fs.write(abs, all, s.user, { mask: s.mask });
      } catch (e) {
        return `[ Error writing ${p}: ${why(e)} ]\n`;
      }
      const n = lines(all).length;
      return `[ Wrote ${n} line${n === 1 ? '' : 's'} ]\n`;
    },
  };
  return 0;
};

export const TOOLS: Record<string, Tool> = {
  ls, cat, head: headTail, tail: headTail, wc, cp, mv, rm, mkdir, rmdir, touch, ln, grep, egrep: grep, sort, uniq, cut, tr, sed, diff, find, xargs, tree, du, stat, file, tar, gzip, gunzip: gzip, md5sum: sums, sha1sum: sums, sha256sum: sums, chmod: chmodTool, chown, chgrp: chown, test: testTool, '[': testTool, '[[': testTool,
  nano: editor, vim: editor, vi: editor,
  dir: ls,
  less: cat,
  more: cat,
  pwd: ({ s, io }) => io.out(`${s.cwd}\n`),
  cd: (x) => {
    const { a, s, sh, io } = x;
    const say2 = (m: string) => (io.err(`${s.script ? `${s.script}: line ${s.line}` : 'bash'}: cd: ${m}\n`), 1);
    if (a.length > 1) return say2('too many arguments');
    let to = a[0] ?? s.env.get('HOME') ?? '/';
    // cd "" stays where it is, and says that all is well.
    if (!to) return s.env.set('OLDPWD', s.cwd), 0;
    if (to === '-') {
      const old = s.env.get('OLDPWD');
      if (!old) return say2('OLDPWD not set');
      to = old;
      io.out(`${old}\n`);
    }
    const abs = sh.fs.abs(to, s.cwd);
    try {
      const n = sh.fs.need(abs, s.user);
      if (n.kind !== 'dir') throw new Oops('Not a directory');
      if (!sh.fs.may(s.user, n, 1)) throw new Oops('Permission denied');
    } catch (e) {
      return say2(`${to}: ${why(e)}`);
    }
    s.env.set('OLDPWD', s.cwd);
    s.cwd = abs;
    return 0;
  },
  echo: ({ a, io }) => {
    let i = 0;
    let [nl, esc] = [true, false];
    for (; /^-[neE]+$/.test(a[i] ?? ''); i++) (a[i]!.includes('n') && (nl = false), a[i]!.includes('e') && (esc = true));
    const t = a.slice(i).join(' ');
    io.out((esc ? printed(t.replace(/%/g, '%%'), []) : t) + (nl ? '\n' : ''));
  },
  printf: ({ a: all, io }) => {
    const a = all[0] === '--' ? all.slice(1) : all;
    if (!a.length) return io.err('printf: usage: printf [-v var] format [arguments]\n'), 2;
    io.out(printed(a[0]!, a.slice(1)));
    return 0;
  },
  true: () => 0,
  false: () => 1,
  ':': () => 0,
  tee: (x) => {
    const add = x.a.includes('-a');
    const t = x.io.in.s;
    x.io.out(t);
    let code = 0;
    for (const p of x.a.filter((a) => !a.startsWith('-'))) {
      try {
        x.sh.fs.write(x.sh.fs.abs(p, x.s.cwd), t, x.s.user, { add, mask: x.s.mask });
      } catch (e) {
        code = say(x, `${p}: ${why(e)}`);
      }
    }
    return code;
  },
  nl: (x) => {
    let n = 0;
    for (const [, t] of texts(x, x.a.filter((a) => !a.startsWith('-')))) for (const l of lines(t)) x.io.out(l ? `${String(++n).padStart(6)}\t${l}\n` : '       \n');
    return done(x);
  },
  tac: (x) => {
    for (const [, t] of texts(x, x.a)) x.io.out(lines(t).reverse().map((l) => `${l}\n`).join(''));
    return done(x);
  },
  comm: tool((x) => {
    const { o, rest } = take(x, '123');
    const [p, q] = [...texts(x, rest)].map(([, t]) => lines(t));
    if (!p || !q) return done(x, 1);
    const show = (col: 1 | 2 | 3, l: string) => o.has(String(col)) || x.io.out(`${'\t'.repeat([1, 2, 3].slice(0, col - 1).filter((c) => !o.has(String(c))).length)}${l}\n`);
    let [i, j] = [0, 0];
    while (i < p.length || j < q.length) {
      if (j >= q.length || (i < p.length && p[i]! < q[j]!)) show(1, p[i++]!);
      else if (i >= p.length || q[j]! < p[i]!) show(2, q[j++]!);
      else (show(3, p[i++]!), j++);
    }
    return done(x);
  }),
  rev: (x) => {
    for (const [, t] of texts(x, x.a)) x.io.out(lines(t).map((l) => `${[...l].reverse().join('')}\n`).join(''));
    return done(x);
  },
  paste: tool((x) => {
    const { o, rest } = take(x, 's', 'd');
    const all = [...texts(x, rest)].map(([, t]) => lines(t));
    const d = o.get('d') ?? '\t';
    if (o.has('s')) for (const l of all) x.io.out(`${l.join(d)}\n`);
    else for (let i = 0; i < Math.max(0, ...all.map((l) => l.length)); i++) x.io.out(`${all.map((l) => l[i] ?? '').join(d)}\n`);
    return done(x);
  }),
  column: tool((x) => {
    const { o, rest } = take(x, 't', 'soNcR');
    const all = [...texts(x, rest)].flatMap(([, t]) => lines(t)).filter((l) => l.trim());
    if (!all.length) return done(x);
    if (!o.has('t')) {
      // Filled up from top to bottom, with tabs in between.
      const w = (Math.floor(Math.max(...all.map((l) => l.length)) / 8) + 1) * 8;
      const n = Math.max(1, Math.floor(Number(o.get('c') ?? 48) / w));
      const rows = Math.ceil(all.length / n);
      for (let i = 0; i < rows; i++) {
        const cells = all.filter((_, k) => k % rows === i);
        x.io.out(`${cells.map((c, k) => (k === cells.length - 1 ? c : c + '\t'.repeat(Math.ceil((w - c.length) / 8)))).join('')}\n`);
      }
      return done(x);
    }
    // With -s, two of them in a row are an empty cell. Without it, many blanks are one.
    const sep = o.get('s');
    const table = all.map((l) => (sep ? l.split(new RegExp(`[${sep.replace(/[\]\\^-]/g, '\\$&')}]`)) : l.trim().split(/\s+/)));
    if (o.has('N')) table.unshift(o.get('N')!.split(','));
    const n = Math.max(...table.map((r) => r.length));
    const wide = Array.from({ length: n }, (_, i) => Math.max(...table.map((r) => (r[i] ?? '').length)));
    const right = new Set((o.get('R') ?? '').split(',').map(Number));
    for (const r of table) x.io.out(`${wide.map((w, i) => (right.has(i + 1) ? (r[i] ?? '').padStart(w) : i === n - 1 ? (r[i] ?? '') : (r[i] ?? '').padEnd(w))).join(o.get('o') ?? '  ')}\n`);
    return done(x);
  }),
  seq: tool((x) => {
    const { o, rest } = take({ ...x, a: x.a.map((a) => (/^-\d/.test(a) ? ` ${a}` : a)) }, 'w', 's');
    const n = rest.map(Number);
    if (!n.length || n.some(Number.isNaN)) return n.length ? usage(x, `invalid floating point argument: ‘${rest[n.findIndex(Number.isNaN)]}’`) : usage(x);
    const [from, by, to] = n.length === 1 ? [1, 1, n[0]!] : n.length === 2 ? [n[0]!, 1, n[1]!] : (n as [number, number, number]);
    const out: string[] = [];
    for (let i = from; by > 0 ? i <= to : by < 0 && i >= to; i += by) if (out.push(String(i)) > 1000) break;
    const w = Math.max(...out.map((t) => t.length));
    if (out.length) x.io.out(`${out.map((t) => (o.has('w') ? t.padStart(w, '0') : t)).join(o.get('s') ?? '\n')}\n`);
    return 0;
  }),
  yes: ({ a, io }) => io.out(`${a.join(' ') || 'y'}\n`.repeat(200)),
  sleep: (x) => {
    const n = parseFloat(x.a[0] ?? '');
    if (Number.isNaN(n)) return usage(x);
    x.sh.wait(n * ({ m: 60, h: 3600, d: 86400 }[x.a[0]!.slice(-1)] ?? 1));
    return 0;
  },
  basename: ({ a, io }) => io.out(`${last(a[0] ?? '').replace(new RegExp(`(?<=.)${fixed(a[1] ?? '')}$`), '')}\n`),
  dirname: ({ a, io }) => io.out(`${(a[0] ?? '').includes('/') ? parent((a[0] ?? '').replace(/\/+$/, '')) : '.'}\n`),
  realpath: (x) => {
    let code = 0;
    for (const p of x.a) {
      let abs = x.sh.fs.abs(p, x.s.cwd);
      for (let i = 0; i < 8; i++) {
        const n = x.sh.fs.is(abs) ? x.sh.fs.find(abs, 'root', false) : undefined;
        if (n?.kind !== 'link') break;
        abs = x.sh.fs.abs(n.data, parent(abs));
      }
      if (x.sh.fs.is(parent(abs), 'dir')) x.io.out(`${abs}\n`);
      else code = say(x, `${p}: No such file or directory`);
    }
    return code;
  },
  readlink: ({ a, s, sh, io }) => {
    const p = a.filter((y) => !y.startsWith('-'))[0] ?? '';
    const abs = sh.fs.abs(p, s.cwd);
    const n = sh.fs.is(abs) || sh.fs.is(parent(abs), 'dir') ? sh.fs.find(abs, 'root', false) : undefined;
    if (a.includes('-f')) return io.out(`${n?.kind === 'link' ? sh.fs.abs(n.data, parent(abs)) : abs}\n`), 0;
    return n?.kind === 'link' ? (io.out(`${n.data}\n`), 0) : 1;
  },
  cmp: (x) => {
    const [p, q] = x.a.filter((y) => !y.startsWith('-')) as [string, string];
    try {
      const [a, b] = [p, q].map((y) => x.sh.fs.read(x.sh.fs.abs(y, x.s.cwd), x.s.user)) as [string, string];
      if (a === b) return 0;
      const i = [...a].findIndex((c, k) => c !== b[k]);
      if (!x.a.includes('-s')) x.io.out(i < 0 || i >= b.length ? '' : `${p} ${q} differ: byte ${i + 1}, line ${a.slice(0, i).split('\n').length}\n`);
      return 1;
    } catch (e) {
      return say(x, why(e)) + 1;
    }
  },
  base64: tool((x) => {
    const { o, rest } = take(x, 'di', 'w', { decode: 'd' });
    for (const [, t] of texts(x, rest)) {
      if (o.has('d')) {
        try {
          x.io.out(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), (c) => c.charCodeAt(0))));
        } catch {
          x.io.err('base64: invalid input\n');
          return 1;
        }
      } else x.io.out(`${(btoa(String.fromCharCode(...bytes(t))).match(/.{1,76}/g) ?? []).join('\n')}\n`);
    }
    return done(x);
  }),
  date: ({ a, io, sh, s }) => {
    let t = sh.fs.now();
    const d = a.indexOf('-d');
    if (d >= 0) {
      const w = moment(a[d + 1] ?? '', t);
      if (w === undefined) return io.err(`date: invalid date ‘${a[d + 1] ?? ''}’\n`), 1;
      t = w;
    }
    const f = a.find((y) => y.startsWith('+'));
    // Its own time: date -u, or TZ=Asia/Tokyo date.
    const zone = a.includes('-u') ? 'UTC' : (s.env.get('TZ') ?? '');
    const [short, off] = ({ UTC: ['UTC', 0], 'Etc/UTC': ['UTC', 0], 'Asia/Dubai': ['+04', 4], 'Asia/Tokyo': ['JST', 9], 'Asia/Singapore': ['+08', 8], 'America/New_York': ['EDT', -4], 'Europe/London': ['BST', 1] } as Record<string, [string, number]>)[zone] ?? ['', 8];
    const utc = !!short;
    const form = f ? f.slice(1) : '%a %b %e %T %Z %Y';
    io.out(`${utc ? when(t + (off - 8) * 3600, form.replace(/%Z/g, short).replace(/%z/g, `${off < 0 ? '-' : '+'}${String(Math.abs(off)).padStart(2, '0')}00`)) : when(t, form)}\n`);
    return 0;
  },
  clear: ({ io }) => io.out('\f'),
  history: ({ sh, io, a }) => {
    const all = sh.history.map((l, i) => `${String(i + 1).padStart(5)}  ${l}\n`);
    io.out(all.slice(a[0] ? -Number(a[0]) : 0).join(''));
  },
  env: (x) => {
    const a = [...x.a];
    const s = x.sh.copy(x.s);
    // -i: a naked room, without any variable from outside.
    if (a[0] === '-i' || a[0] === '-') {
      a.shift();
      s.env = new Map([['PWD', s.cwd]]);
      s.exported = new Set();
    }
    while (/^\w+=/.test(a[0] ?? '')) {
      const [k, v] = a.shift()!.split(/=(.*)/s) as [string, string];
      s.env.set(k, v);
      s.exported.add(k);
    }
    if (a.length) return x.sh.exec(a[0]!, a.slice(1), s, x.io);
    for (const [k, v] of s.env) if (s.exported.has(k)) x.io.out(`${k}=${k === 'PWD' ? s.cwd : v}\n`);
    return 0;
  },
  printenv: ({ a, s, io }) => {
    if (!a.length) return x0(s, io);
    const v = s.exported.has(a[0]!) ? s.env.get(a[0]!) : undefined;
    return v === undefined ? 1 : (io.out(`${v}\n`), 0);
  },
  export: ({ a, s, sh, io }) => {
    if (!a.length) for (const k of [...s.exported].sort()) io.out(`declare -x ${k}="${s.env.get(k) ?? ''}"\n`);
    for (const p of a) {
      const m = /^([A-Za-z_]\w*)(?:=(.*))?$/s.exec(p);
      if (!m) return io.err(`bash: export: \`${p}': not a valid identifier\n`), 1;
      if (m[2] !== undefined && !sh.set(s, m[1]!, m[2], io)) return 1;
      s.exported.add(m[1]!);
    }
    return 0;
  },
  unset: ({ a, s, sh, io }) => {
    let code = 0;
    for (const k of a.filter((y) => !/^-[vf]$/.test(y))) {
      if (s.fixed.has(k)) (io.err(`${s.script ? `${s.script}: line ${s.line}` : 'bash'}: unset: ${k}: cannot unset: readonly variable\n`), (code = 1));
      else (s.env.delete(k), s.exported.delete(k), s.fns.delete(k), s.lists.delete(k));
    }
    void sh;
    return code;
  },
  /** local, declare, typeset and readonly: names with a property. */
  local: (x) => {
    const { a, s, sh, io } = x;
    const own = x.name === 'local' || (x.name !== 'readonly' && s.frames.length);
    if (x.name === 'local' && !s.frames.length) return io.err(`${s.script ? `${s.script}: line ${s.line}` : 'bash'}: local: can only be used in a function\n`), 1;
    const flags = a.filter((p) => /^-/.test(p)).join('') + (x.name === 'readonly' ? 'r' : '');
    let code = 0;
    for (const p of a.filter((y) => !y.startsWith('-'))) {
      const [k, v] = p.split(/=(.*)/s) as [string, string | undefined];
      const frame = s.frames[s.frames.length - 1];
      if (own && frame && !frame.has(k)) {
        frame.set(k, s.env.get(k));
        if (v === undefined) (s.env.delete(k), s.lists.delete(k));
      }
      if (v !== undefined && !sh.set(s, k, flags.includes('i') ? String(math(v, (n) => s.env.get(n) ?? '0')) : v, io)) code = 1;
      if (flags.includes('r')) s.fixed.add(k);
      if (flags.includes('x')) s.exported.add(k);
    }
    return code;
  },
  set: ({ a, s, io }) => {
    const LONG: Record<string, string> = { errexit: 'e', nounset: 'u', xtrace: 'x', noexec: 'n', noglob: 'f', noclobber: 'C', errtrace: 'E' };
    if (!a.length) for (const [k, v] of [...s.env].sort()) io.out(`${k}=${quote(v)}\n`);
    for (let i = 0; i < a.length; i++) {
      const f = a[i]!;
      if (f === '--') return void (s.args = a.slice(i + 1));
      if (!/^[-+]\w/.test(f)) return void (s.args = a.slice(i));
      const on = f[0] === '-';
      for (const c of f.slice(1)) {
        let k = c;
        if (c === 'o') {
          const n = a[++i];
          if (n === undefined) return void [...Object.keys(LONG), 'pipefail'].sort().forEach((o) => io.out(`${o.padEnd(15)}\t${s.opts.has(LONG[o] ?? o) ? 'on' : 'off'}\n`));
          if (!LONG[n] && n !== 'pipefail') return io.err(`bash: set: ${n}: invalid option name\n`), 2;
          k = LONG[n] ?? n;
        }
        if (on) s.opts.add(k);
        else s.opts.delete(k);
      }
    }
    return 0;
  },
  getopts: ({ a, s, io }) => {
    const [spec, name] = a as [string, string];
    const args = a.length > 2 ? a.slice(2) : s.args;
    let i = Number(s.env.get('OPTIND') ?? 1);
    let at = Number(s.env.get(' at') ?? 1);
    s.env.delete('OPTARG');
    const w = args[i - 1];
    if (!w || !/^-./.test(w) || w === '--') {
      if (w === '--') s.env.set('OPTIND', String(i + 1));
      s.env.set(name, '?');
      s.env.delete(' at');
      return 1;
    }
    const c = w[at++]!;
    const quiet = spec.startsWith(':');
    const k = c === ':' ? -1 : spec.indexOf(c, quiet ? 1 : 0);
    let got = c;
    if (k < 0) {
      if (quiet) s.env.set('OPTARG', c);
      else io.err(`${s.script ?? 'bash'}: illegal option -- ${c}\n`);
      got = '?';
    } else if (spec[k + 1] === ':') {
      const v = at < w.length ? w.slice(at) : args[i++];
      if (v === undefined) {
        if (quiet) s.env.set('OPTARG', c);
        else io.err(`${s.script ?? 'bash'}: option requires an argument -- ${c}\n`);
        got = quiet ? ':' : '?';
      } else s.env.set('OPTARG', v);
      at = w.length;
    }
    if (at >= w.length) {
      i++;
      at = 1;
    }
    s.env.set(' at', String(at));
    s.env.set('OPTIND', String(i));
    s.env.set(name, got);
    return 0;
  },
  mapfile: ({ a, s, io }) => {
    const n = a.find((y) => !y.startsWith('-')) ?? 'MAPFILE';
    s.lists.set(n, lines(io.in.s).map((l) => (a.some((y) => /^-\w*t/.test(y)) ? l : `${l}\n`)));
    s.env.delete(n);
    io.in.s = '';
  },
  shift: ({ a, s }) => {
    const n = Number(a[0] ?? 1);
    if (n > s.args.length) return 1;
    s.args = s.args.slice(n);
    return 0;
  },
  let: ({ a, sh, s, io }) => {
    for (const t of a) {
      const m = /^(\w+)\s*([-+*/%]?)=(.*)$/.exec(t) ?? /^(\w+)(\+\+|--)$/.exec(t);
      const v = (e: string) => sh.words([[{ k: 'math', s: e, quoted: true }]], s, io)[0] ?? '0';
      if (m) s.env.set(m[1]!, m[2] === '++' || m[2] === '--' ? v(`${m[1]} ${m[2][0]} 1`) : v(m[2] ? `${m[1]} ${m[2]} (${m[3]})` : m[3]!));
      else v(t);
    }
  },
  read: ({ a, s, io }) => {
    const names: string[] = [];
    for (let i = 0; i < a.length; i++) if (a[i] === '-p') io.err(a[++i] ?? '');
    else if (!a[i]!.startsWith('-')) names.push(a[i]!);
    if (io.in.s === '') {
      names.forEach((n) => s.env.set(n, ''));
      return 1;
    }
    const end = io.in.s.indexOf('\n');
    const l = (end < 0 ? io.in.s : io.in.s.slice(0, end)).replace(s.env.get('IFS') === '' ? /$^/ : /^\s+|\s+$/g, '');
    io.in.s = end < 0 ? '' : io.in.s.slice(end + 1);
    if (!names.length) names.push('REPLY');
    const sep = s.env.get('IFS');
    let left_ = l;
    names.forEach((n, i) => {
      if (i === names.length - 1) return void s.env.set(n, left_);
      const m = sep && /\S/.test(sep) ? left_.split(sep) : /^(\S*)\s*(.*)$/s.exec(left_)!.slice(1);
      s.env.set(n, m[0] ?? '');
      left_ = sep && /\S/.test(sep) ? m.slice(1).join(sep) : (m[1] ?? '');
    });
    return 0;
  },
  exit: ({ a, s }) => {
    throw new Jump('exit', Number(a[0] ?? s.last) || 0);
  },
  logout: ({ s }) => {
    throw new Jump('exit', s.last);
  },
  return: ({ a, s }) => {
    throw new Jump('return', Number(a[0] ?? s.last) || 0);
  },
  break: ({ a }) => {
    throw new Jump('break', Number(a[0] ?? 1));
  },
  continue: ({ a }) => {
    throw new Jump('continue', Number(a[0] ?? 1));
  },
  eval: ({ a, sh, s, io }) => sh.script(a.join(' '), s, io),
  trap: ({ a, s, io }) => {
    s.traps ??= new Map();
    const names = (l: string[]) => l.map((n) => ({ '0': 'EXIT', '2': 'INT', '15': 'TERM', '1': 'HUP' })[n] ?? n.replace(/^SIG/, ''));
    if (!a.length || a[0] === '-p') {
      for (const [n, t] of s.traps) io.out(`trap -- '${t}' ${n === 'EXIT' ? n : `SIG${n}`}\n`);
      return 0;
    }
    if (a.length === 1 || a[0] === '-') for (const n of names(a.slice(a[0] === '-' ? 1 : 0))) s.traps.delete(n);
    else for (const n of names(a.slice(1))) s.traps.set(n, a[0]!);
    return 0;
  },
  wait: () => 0,
  source: (x) => {
    try {
      const t = x.sh.fs.read(x.sh.fs.abs(x.a[0] ?? '', x.s.cwd), x.s.user);
      return x.sh.script(t, x.s, x.io);
    } catch (e) {
      x.io.err(`bash: ${x.a[0] ?? 'source'}: ${why(e)}\n`);
      return 1;
    }
  },
  bash: (x) => {
    const { s, sh, io } = x;
    const a = [...x.a];
    const opts: string[] = [];
    let c = false;
    while (/^-[a-zA-Z]/.test(a[0] ?? '')) {
      const f = a.shift()!;
      for (const o of f.slice(1)) if (o === 'c') c = true;
      else if (o === 'o') opts.push(a.shift() ?? '');
      else if (o !== 's' && o !== 'l') opts.push(o);
    }
    if (c) return sh.file(a[1] ?? x.name, a[0] ?? '', a.slice(2), s, io, opts);
    const p = a[0];
    if (!p) return io.in.s ? sh.file('bash', io.in.s, [], s, io, opts) : 0;
    try {
      const text = sh.fs.read(sh.fs.abs(p, s.cwd), s.user);
      // -n: only read it, and say if it can be read.
      if (opts.includes('n')) return sh.check(p, text, io);
      return sh.file(p, text, a.slice(1), s, io, opts);
    } catch (e) {
      io.err(`bash: ${p}: ${why(e)}\n`);
      return 127;
    }
  },
  alias: ({ a, s, io }) => {
    let code = 0;
    if (!a.length) for (const [k, v] of [...s.aliases].sort()) io.out(`alias ${k}='${v}'\n`);
    for (const p of a) {
      const [k, v] = p.split(/=(.*)/s) as [string, string | undefined];
      if (v !== undefined) s.aliases.set(k, v);
      else if (s.aliases.has(k)) io.out(`alias ${k}='${s.aliases.get(k)}'\n`);
      else (io.err(`bash: alias: ${k}: not found\n`), (code = 1));
    }
    return code;
  },
  unalias: ({ a, s }) => a.forEach((k) => s.aliases.delete(k)),
  which: ({ a, sh, s, io }) => {
    let code = 0;
    for (const n of a) {
      const p = where(sh, s, n) ?? (BUILT.has(n) && /^(echo|pwd|test|true|false|printf|\[)$/.test(n) ? `/usr/bin/${n}` : undefined);
      if (p) io.out(`${p}\n`);
      else code = 1;
    }
    return code;
  },
  type: ({ a, sh, s, io }) => {
    let code = 0;
    for (const n of a) {
      const p = where(sh, s, n);
      if (s.aliases.has(n)) io.out(`${n} is aliased to \`${s.aliases.get(n)}'\n`);
      else if (s.fns.has(n)) io.out(`${n} is a function\n`);
      else if (BUILT.has(n)) io.out(`${n} is a shell builtin\n`);
      else if (p) io.out(`${n} is ${p}\n`);
      else (io.err(`bash: type: ${n}: not found\n`), (code = 1));
    }
    return code;
  },
  command: (x) => (x.a[0] === '-v' ? (where(x.sh, x.s, x.a[1] ?? '') ?? (BUILT.has(x.a[1] ?? '') ? x.a[1] : undefined) ? (x.io.out(`${where(x.sh, x.s, x.a[1]!) ?? x.a[1]}\n`), 0) : 1) : x.sh.exec(x.a[0] ?? ':', x.a.slice(1), x.s, x.io)),
  exec: (x) => {
    throw new Jump('exit', x.a.length ? x.sh.exec(x.a[0]!, x.a.slice(1), x.s, x.io) : 0);
  },
  time: (x) => {
    const c = x.sh.exec(x.a[0] ?? ':', x.a.slice(1), x.s, x.io);
    x.io.err('\nreal\t0m0.012s\nuser\t0m0.004s\nsys\t0m0.006s\n');
    return c;
  },
  man: ({ a, io }) => {
    const n = a.filter((y) => !/^\d$/.test(y))[0];
    if (!n) return io.err("What manual page do you want?\nFor example, try 'man man'.\n"), 1;
    if (!HELP[n]) return io.err(`No manual entry for ${n}\n`), 16;
    io.out(`${HELP[n]}\n`);
    return 0;
  },
  help: ({ io }) => io.out(`This is a small Linux. It knows these commands, and more:\n${columns(Object.keys(HELP).sort())}Type man and a name to read about one.\n`),
};
TOOLS['.'] = TOOLS.source!;
TOOLS.declare = TOOLS.local!;
TOOLS.typeset = TOOLS.local!;
TOOLS.readonly = TOOLS.local!;
TOOLS.readarray = TOOLS.mapfile!;
TOOLS.awk = awkTool;
/** Compressed logs are read without unpacking them first. */
TOOLS.zcat = (x) => TOOLS.gzip!({ ...x, name: 'gzip', a: ['-dc', ...x.a.filter((y) => y !== '-f')] });
TOOLS.zgrep = (x) => {
  const i = x.a.findIndex((y) => !y.startsWith('-'));
  const names = x.a.slice(i + 1);
  let code = 1;
  for (const n of names) {
    let got = '';
    const c = n.endsWith('.gz') ? TOOLS.gzip!({ ...x, name: 'gzip', a: ['-dc', n], io: { ...x.io, out: (t) => void (got += t), tty: false } }) : TOOLS.cat!({ ...x, name: 'cat', a: [n], io: { ...x.io, out: (t) => void (got += t), tty: false } });
    if (c) continue;
    let hits = '';
    if ((TOOLS.grep!({ ...x, name: 'grep', a: x.a.slice(0, i + 1), io: { ...x.io, in: { s: got }, out: (t) => void (hits += t), tty: false } }) ?? 0) === 0) code = 0;
    x.io.out(names.length > 1 ? hits.replace(/^(?=.)/gm, `${n}:`) : hits);
  }
  return code;
};
TOOLS.sh = TOOLS.bash!;
function x0(s: Session, io: Call['io']): number {
  for (const [k, v] of s.env) if (s.exported.has(k)) io.out(`${k}=${k === 'PWD' ? s.cwd : v}\n`);
  return 0;
}
