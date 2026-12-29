/** A small file system in memory: folders, files, links, owners and rights, with the same complaints as on Linux. */

export interface Inode {
  ino: number;
  kind: 'file' | 'dir' | 'link';
  /** The rights, like 0o644. */
  mode: number;
  user: string;
  group: string;
  /** Seconds since 1970. */
  time: number;
  /** How many names it has. */
  links: number;
  /** What is in it. For a link: where it points to. */
  data: string;
  kids: Map<string, Inode>;
  /** What a program has attached to it, like Git its repository to the folder .git. */
  extra?: unknown;
}
export interface User {
  uid: number;
  home: string;
  groups: string[];
  shell: string;
  /** Who that is, in the fifth field of /etc/passwd. */
  note?: string;
  locked?: boolean;
}
/** What went wrong, in the words of Linux. */
export class Oops extends Error {}
const NOT_THERE = 'No such file or directory';

export const parent = (abs: string): string => abs.replace(/\/[^/]+$/, '') || '/';
export const last = (path: string): string => path.replace(/\/+$/, '').split('/').pop() || '/';

export class Files {
  root: Inode;
  users = new Map<string, User>();
  /** Accounts that have been deleted. Their files stay, and only show a number. */
  gone = new Map<string, number>();
  /** How the owner of a file is shown. */
  owner(n: { user: string }): string {
    return this.users.has(n.user) ? n.user : String(this.gone.get(n.user) ?? n.user);
  }
  groups = new Map<string, number>();
  private count = 2;
  readonly now: () => number;
  /** Set by strace: sees what is opened, written and deleted. */
  watch?: (what: 'read' | 'write' | 'mkdir' | 'drop', abs: string, got: string | Oops) => void;
  /** Is there still room on the disk? */
  room?: (abs: string, isNew: boolean) => boolean;

  constructor(now: () => number) {
    this.now = now;
    this.root = this.make('dir', 'root', 0o755);
  }
  make(kind: Inode['kind'], user: string, mode: number, data = ''): Inode {
    return { ino: 131070 + this.count++, kind, mode, user, group: this.users.get(user)?.groups[0] ?? user, time: this.now(), links: kind === 'dir' ? 2 : 1, data, kids: new Map() };
  }
  /** The whole path, without . and .. */
  abs(path: string, cwd: string): string {
    // An empty name is no name. Nothing is ever found there.
    if (!path) return '/\u0000';
    const out: string[] = [];
    for (const p of (path.startsWith('/') ? path : `${cwd}/${path}`).split('/')) if (p === '..') out.pop();
    else if (p && p !== '.') out.push(p);
    return `/${out.join('/')}`;
  }
  may(who: string, n: Inode, bit: 4 | 2 | 1): boolean {
    if (who === 'root') return bit !== 1 || n.kind === 'dir' || (n.mode & 0o111) !== 0;
    const shift = n.user === who ? 6 : this.users.get(who)?.groups.includes(n.group) ? 3 : 0;
    return ((n.mode >> shift) & bit) !== 0;
  }
  /** Follows the path, and checks on the way whether somebody may go through. */
  find(abs: string, who = 'root', follow = true, deep = 0): Inode | undefined {
    if (deep > 8) throw new Oops('Too many levels of symbolic links');
    let at = this.root;
    let here = '';
    const parts = abs.split('/').filter(Boolean);
    for (const [i, name] of parts.entries()) {
      if (at.kind !== 'dir') throw new Oops('Not a directory');
      if (!this.may(who, at, 1)) throw new Oops('Permission denied');
      const next = at.kids.get(name);
      if (!next) return undefined;
      if (next.kind === 'link' && (follow || i < parts.length - 1)) return this.find(this.abs([next.data, ...parts.slice(i + 1)].join('/'), here || '/'), who, follow, deep + 1);
      at = next;
      here += `/${name}`;
    }
    return at;
  }
  /** The path without any links in it. */
  real(abs: string, deep = 0): string {
    let here = '';
    const parts = abs.split('/').filter(Boolean);
    for (const [i, name] of parts.entries()) {
      const n = this.find(`${here}/${name}`, 'root', false);
      if (n?.kind === 'link' && deep < 8) return this.real(this.abs([n.data, ...parts.slice(i + 1)].join('/'), here || '/'), deep + 1);
      here += `/${name}`;
    }
    return here || '/';
  }
  need(abs: string, who = 'root', follow = true): Inode {
    const n = this.find(abs, who, follow);
    if (!n) throw new Oops(NOT_THERE);
    return n;
  }
  is(abs: string, kind?: Inode['kind']): boolean {
    try {
      const n = this.find(abs);
      return !!n && (!kind || n.kind === kind);
    } catch {
      return false;
    }
  }
  /** The folder in which something is created or deleted. */
  private folder(abs: string, who: string): Inode {
    if (abs === '/\u0000') throw new Oops(NOT_THERE);
    const dir = this.need(parent(abs), who);
    if (dir.kind !== 'dir') throw new Oops('Not a directory');
    if (!this.may(who, dir, 2) || !this.may(who, dir, 1)) throw new Oops('Permission denied');
    return dir;
  }
  private seen<T>(what: 'read' | 'write' | 'mkdir' | 'drop', abs: string, text: (x: T) => string, f: () => T): T {
    if (!this.watch) return f();
    const w = this.watch;
    this.watch = undefined;
    try {
      const x = f();
      w(what, abs, text(x));
      return x;
    } catch (e) {
      if (e instanceof Oops) w(what, abs, e);
      throw e;
    } finally {
      this.watch = w;
    }
  }
  read(abs: string, who = 'root'): string {
    return this.seen('read', abs, (t) => t, () => this.open(abs, who));
  }
  private open(abs: string, who: string): string {
    const n = this.need(abs, who);
    if (n.kind === 'dir') throw new Oops('Is a directory');
    if (!this.may(who, n, 4)) throw new Oops('Permission denied');
    return n.data;
  }
  write(abs: string, data: string, who = 'root', how: { add?: boolean; mask?: number } = {}): Inode {
    return this.seen('write', abs, () => data, () => this.save(abs, data, who, how));
  }
  private save(abs: string, data: string, who: string, { add = false, mask = 0o022 }: { add?: boolean; mask?: number }): Inode {
    const old = this.find(abs, who);
    if (old) {
      if (old.kind === 'dir') throw new Oops('Is a directory');
      if (!this.may(who, old, 2)) throw new Oops('Permission denied');
      if (data && this.room && !this.room(abs, false)) throw new Oops('No space left on device');
      old.data = add ? old.data + data : data;
      const big = (old.extra as { size?: number } | undefined)?.size;
      if (big !== undefined) old.extra = add ? { ...(old.extra as object), size: big + data.length } : undefined;
      old.time = this.now();
      return old;
    }
    if (abs.endsWith('/')) throw new Oops('Is a directory');
    const dir = this.folder(abs, who);
    if (this.room && !this.room(abs, true)) throw new Oops('No space left on device');
    const n = this.make('file', who, 0o666 & ~mask, data);
    // The s of a folder: what is made in it belongs to its group.
    if (dir.mode & 0o2000) n.group = dir.group;
    dir.kids.set(last(abs), n);
    dir.time = this.now();
    return n;
  }
  mkdir(abs: string, who = 'root', mask = 0o022): Inode {
    return this.seen('mkdir', abs, () => '', () => this.makeDir(abs, who, mask));
  }
  private makeDir(abs: string, who: string, mask: number): Inode {
    if (this.find(abs, who, false)) throw new Oops('File exists');
    const dir = this.folder(abs, who);
    if (this.room && !this.room(abs, true)) throw new Oops('No space left on device');
    const n = this.make('dir', who, 0o777 & ~mask);
    if (dir.mode & 0o2000) (n.group = dir.group), (n.mode |= 0o2000);
    dir.kids.set(last(abs), n);
    dir.links++;
    dir.time = this.now();
    return n;
  }
  /** All folders of a path that are missing. */
  mkdirs(abs: string, who = 'root', mask = 0o022): Inode {
    const old = this.find(abs, who);
    if (old) {
      if (old.kind !== 'dir') throw new Oops('File exists');
      return old;
    }
    this.mkdirs(parent(abs), who, mask);
    return this.mkdir(abs, who, mask);
  }
  /** Puts a file or a link under a name, as it is. */
  put(abs: string, n: Inode, who = 'root'): void {
    const dir = this.folder(abs, who);
    dir.kids.set(last(abs), n);
    if (n.kind === 'dir') dir.links++;
    dir.time = this.now();
  }
  /** Everything that belonged to one name now belongs to another one. */
  rename(old: string, now: string): void {
    const go = (n: Inode) => {
      if (n.user === old) n.user = now;
      if (n.group === old) n.group = now;
      n.kids.forEach(go);
    };
    go(this.root);
  }
  /** Takes away the name. The thing itself is gone when it has no name left. */
  drop(abs: string, who = 'root'): Inode {
    return this.seen('drop', abs, () => '', () => this.cut(abs, who));
  }
  private cut(abs: string, who: string): Inode {
    const n = this.need(abs, who, false);
    const dir = this.folder(abs, who);
    if (dir.mode & 0o1000 && who !== 'root' && n.user !== who && dir.user !== who) throw new Oops('Operation not permitted');
    dir.kids.delete(last(abs));
    if (n.kind === 'dir') dir.links--;
    else n.links--;
    dir.time = this.now();
    return n;
  }
  /** Everything below a folder, with its path: first the folder, then what is in it. */
  *all(abs: string, n = this.need(abs)): Generator<[string, Inode]> {
    yield [abs, n];
    if (n.kind === 'dir') for (const [name, k] of [...n.kids].sort(([a], [b]) => (a < b ? -1 : 1))) yield* this.all(`${abs === '/' ? '' : abs}/${name}`, k);
  }
}

/** The order of `ls`: letters first, without looking at capital letters or dots. */
export const byName = (a: string, b: string): number => {
  const k = (s: string) => s.replace(/^\.+/, '').toLowerCase();
  return k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : a < b ? -1 : a > b ? 1 : 0;
};
/** A device in /dev: c gives one letter after the other, b whole blocks. */
export interface Device {
  dev?: 'b' | 'c';
  nr?: string;
}
/** 0o644 → rw-r--r-- */
export function rights(n: Inode): string {
  const r = [6, 3, 0].map((s) => ((n.mode >> s) & 4 ? 'r' : '-') + ((n.mode >> s) & 2 ? 'w' : '-') + ((n.mode >> s) & 1 ? 'x' : '-'));
  if (n.mode & 0o4000) r[0] = r[0]!.slice(0, 2) + (r[0]!.endsWith('x') ? 's' : 'S');
  if (n.mode & 0o2000) r[1] = r[1]!.slice(0, 2) + (r[1]!.endsWith('x') ? 's' : 'S');
  if (n.mode & 0o1000) r[2] = r[2]!.slice(0, 2) + (r[2]!.endsWith('x') ? 't' : 'T');
  return ((n.extra as Device | undefined)?.dev ?? { file: '-', dir: 'd', link: 'l' }[n.kind]) + r.join('');
}
/** The new mode after `chmod u+x,go-w` or `chmod 640`. Returns null if nobody understands it. */
export function chmod(mode: number, how: string, dir = false): number | null {
  // The s of a folder survives a number, unless there are five digits.
  if (/^[0-7]{1,5}$/.test(how)) return parseInt(how, 8) | (dir && how.length < 5 ? mode & 0o6000 : 0);
  for (const part of how.split(',')) {
    const m = /^([ugoa]*)([-+=])([rwxXst]*)$/.exec(part);
    if (!m) return null;
    const who = m[1] || 'a';
    let bits = 0;
    for (const c of m[3]!) bits |= c === 'r' ? 4 : c === 'w' ? 2 : c === 'x' ? 1 : c === 'X' ? (dir || mode & 0o111 ? 1 : 0) : 0;
    let mask = 0;
    if (/[ua]/.test(who)) mask |= bits << 6;
    if (/[ga]/.test(who)) mask |= bits << 3;
    if (/[oa]/.test(who)) mask |= bits;
    if (m[3]!.includes('t')) mask |= 0o1000;
    if (m[3]!.includes('s')) mask |= (/[ua]/.test(who) ? 0o4000 : 0) | (/[ga]/.test(who) ? 0o2000 : 0);
    const all = (/[ua]/.test(who) ? 0o700 | (dir ? 0 : 0o4000) : 0) | (/[ga]/.test(who) ? 0o070 | (dir ? 0 : 0o2000) : 0) | (/[oa]/.test(who) ? 0o1007 : 0);
    mode = m[2] === '+' ? mode | mask : m[2] === '-' ? mode & ~mask : (mode & ~all) | mask;
  }
  return mode;
}
