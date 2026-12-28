/** A Git repository in memory. Everything has the name that the real Git would give it: the SHA-1 of what is in it. */
import { Files, Oops, type Inode } from './files.ts';
import { bytes, join, sha1, unhex } from './hash.ts';
import { pattern } from './shell.ts';
import { compare, lines } from './tools.ts';

export interface Who {
  name: string;
  mail: string;
  at: number;
}
export type Obj =
  | { t: 'blob'; data: string }
  | { t: 'tree'; list: [mode: string, name: string, sha: string][] }
  | { t: 'commit'; tree: string; parents: string[]; author: Who; committer: Who; msg: string }
  | { t: 'tag'; object: string; tag: string; tagger: Who; msg: string };
export type Commit = Extract<Obj, { t: 'commit' }>;
export interface Entry {
  mode: string;
  sha: string;
}
export type Tree = Map<string, Entry>;
/** What is in the middle of being done, when a conflict has stopped it. */
export interface Doing {
  kind: 'merge' | 'cherry-pick' | 'revert' | 'rebase';
  other: string;
  name: string;
  msg: string;
  author?: Who;
  /** Only while rebasing: what comes next, and where it began. */
  todo?: [how: string, sha: string][];
  done?: [how: string, sha: string][];
  branch?: string;
  onto?: string;
  start?: string;
}
const who = (w: Who): string => `${w.name} <${w.mail}> ${w.at} +0800`;

export function encode(o: Obj): Uint8Array {
  if (o.t === 'blob') return bytes(o.data);
  if (o.t === 'tree') return join(...o.list.map(([mode, name, sha]) => join(bytes(`${mode} ${name}\0`), unhex(sha))));
  if (o.t === 'tag') return bytes(`object ${o.object}\ntype commit\ntag ${o.tag}\ntagger ${who(o.tagger)}\n\n${o.msg}`);
  return bytes(`tree ${o.tree}\n${o.parents.map((p) => `parent ${p}\n`).join('')}author ${who(o.author)}\ncommitter ${who(o.committer)}\n\n${o.msg}`);
}
export const nameOf = (o: Obj): string => {
  const b = encode(o);
  return sha1(join(bytes(`${o.t} ${b.length}\0`), b));
};
export const subject = (msg: string): string => msg.split(/\n\s*\n/)[0]!.trim().replace(/\n/g, ' ');

export class Repo {
  objects = new Map<string, Obj>();
  refs = new Map<string, string>();
  /** The branch we are on, like refs/heads/main, or the name of a commit: detached. */
  head = 'refs/heads/main';
  index: Tree = new Map();
  conflicts = new Map<string, { base?: Entry; ours?: Entry; theirs?: Entry }>();
  config = new Map<string, string>();
  /** Where HEAD has been, the newest first. */
  log: { sha: string; msg: string }[] = [];
  stash: { sha: string; msg: string }[] = [];
  doing?: Doing;
  bisect?: { good: string[]; bad?: string; from: string; log: string[] };
  bare = false;
  /** The main branch of a server: refs/remotes/origin/HEAD points to refs/remotes/origin/main. */
  links = new Map<string, string>();
  /** Set for a repository on the server: its address. */
  url = '';

  /* --------------------------------------------------------- objects */

  put(o: Obj): string {
    const sha = nameOf(o);
    if (!this.objects.has(sha)) this.objects.set(sha, o);
    return sha;
  }
  blob = (data: string): string => this.put({ t: 'blob', data });
  /** Files that are not in the repository, but that somebody has asked about. */
  private seen = new Map<string, string>();
  /** The name that a text would have, without storing it. */
  peek(data: string): string {
    const sha = nameOf({ t: 'blob', data });
    if (!this.objects.has(sha)) this.seen.set(sha, data);
    return sha;
  }
  text(sha: string): string {
    const o = this.objects.get(sha);
    return o?.t === 'blob' ? o.data : (this.seen.get(sha) ?? '');
  }
  commit(sha: string): Commit {
    const o = this.objects.get(sha);
    if (o?.t === 'tag') return this.commit(o.object);
    if (o?.t !== 'commit') throw new Oops(`fatal: bad object ${sha}`);
    return o;
  }
  /** All files of a commit, with their whole paths. */
  files(sha: string | undefined): Tree {
    const out: Tree = new Map();
    const go = (tree: string, at: string) => {
      const o = this.objects.get(tree);
      if (o?.t === 'tree') for (const [mode, name, s] of o.list) if (mode === '40000') go(s, `${at}${name}/`);
      else out.set(at + name, { mode, sha: s });
    };
    if (sha) go(this.commit(sha).tree, '');
    return new Map([...out].sort(([a], [b]) => (a < b ? -1 : 1)));
  }
  tree(files: Tree): string {
    const make = (list: [string, Entry][]): string => {
      const here: [string, string, string][] = [];
      const below = new Map<string, [string, Entry][]>();
      for (const [p, e] of list) {
        const i = p.indexOf('/');
        if (i < 0) here.push([e.mode, p, e.sha]);
        else below.set(p.slice(0, i), [...(below.get(p.slice(0, i)) ?? []), [p.slice(i + 1), e]]);
      }
      for (const [d, l] of below) here.push(['40000', d, make(l)]);
      const key = ([mode, name]: [string, string, string]) => (mode === '40000' ? `${name}/` : name);
      here.sort((a, b) => (key(a) < key(b) ? -1 : 1));
      return this.put({ t: 'tree', list: here });
    };
    return make([...files]);
  }

  /* ----------------------------------------------------------- names */

  get branch(): string | undefined {
    return this.head.startsWith('refs/heads/') ? this.head.slice(11) : undefined;
  }
  get tip(): string | undefined {
    return this.head.startsWith('refs/') ? this.refs.get(this.head) : this.head;
  }
  /** Moves the branch, or HEAD itself if there is none, and remembers it. */
  move(sha: string, why: string): void {
    if (this.head.startsWith('refs/')) this.refs.set(this.head, sha);
    else this.head = sha;
    this.log.unshift({ sha, msg: why });
  }
  short = (sha: string): string => sha.slice(0, 7);
  heads(): string[] {
    return [...this.refs.keys()].filter((r) => r.startsWith('refs/heads/')).map((r) => r.slice(11)).sort();
  }
  /** main, origin/main, v1.0, 1a2b3c4, HEAD~2, main^2, stash@{0}, HEAD@{1}, @{u} */
  find(rev: string): string | undefined {
    const kind = /^(.+)\^\{(tree|commit)?\}$/.exec(rev);
    if (kind) {
      const c = this.find(kind[1]!);
      return c && kind[2] === 'tree' ? this.commit(c).tree : c && this.objects.get(c)?.t === 'tag' ? (this.objects.get(c) as { object: string }).object : c;
    }
    const m = /^(.*?)((?:[~^]\d*)*)$/.exec(rev)!;
    let sha = this.one(m[1] || 'HEAD');
    for (const [, k, n] of m[2]!.matchAll(/([~^])(\d*)/g)) {
      if (!sha) return undefined;
      const c: Commit = this.commit(sha);
      if (k === '^') sha = n === '0' ? sha : c.parents[Number(n || 1) - 1];
      else for (let i = 0; i < Number(n || 1) && sha; i++) sha = this.commit(sha).parents[0];
    }
    return sha;
  }
  private one(name: string): string | undefined {
    if (name === 'HEAD' || name === '@') return this.tip;
    const at = /^(.*)@\{(\d+)\}$/.exec(name);
    if (at) return at[1] === 'stash' ? this.stash[Number(at[2])]?.sha : this.log[Number(at[2])]?.sha;
    const up = /^(.*)@\{(?:u|upstream)\}$/.exec(name);
    if (up) return this.refs.get(`refs/remotes/${this.upstream(up[1] || this.branch || '') ?? ''}`);
    if (name === 'stash') return this.stash[0]?.sha;
    for (const p of ['', 'refs/', 'refs/tags/', 'refs/heads/', 'refs/remotes/']) if (this.refs.has(p + name)) return this.refs.get(p + name);
    if (name === 'MERGE_HEAD' && this.doing?.kind === 'merge') return this.doing.other;
    const link = this.links.get(`refs/remotes/${name}/HEAD`) ?? this.links.get(`refs/remotes/${name}`);
    if (link) return this.refs.get(link);
    if (/^[0-9a-f]{4,40}$/.test(name)) {
      const hit = [...this.objects.keys()].filter((k) => k.startsWith(name));
      if (hit.length === 1) return hit[0];
      return hit.find((h) => this.objects.get(h)!.t === 'commit');
    }
    return undefined;
  }
  need(rev: string): string {
    const sha = this.find(rev);
    const o = sha ? this.objects.get(sha) : undefined;
    if (!sha || !o || (o.t !== 'commit' && o.t !== 'tag')) throw new Oops(`fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`);
    return o.t === 'tag' ? o.object : sha;
  }
  /** Which branch of which server belongs to this one: origin/main */
  upstream(branch: string): string | undefined {
    const [r, b] = [this.config.get(`branch.${branch}.remote`), this.config.get(`branch.${branch}.merge`)];
    return r && b ? `${r}/${b.replace('refs/heads/', '')}` : undefined;
  }

  /* --------------------------------------------------------- history */

  ancestors(from: (string | undefined)[]): Set<string> {
    const seen = new Set<string>();
    const todo = from.filter((x): x is string => !!x);
    while (todo.length) {
      const s = todo.pop()!;
      if (seen.has(s)) continue;
      seen.add(s);
      todo.push(...this.commit(s).parents);
    }
    return seen;
  }
  has(older: string, newer: string): boolean {
    return this.ancestors([newer]).has(older);
  }
  /** The last commit that both have in common. */
  base(a: string, b: string): string | undefined {
    const both = [...this.ancestors([a])].filter((x) => this.ancestors([b]).has(x));
    const best = both.filter((x) => !both.some((y) => y !== x && this.has(x, y)));
    return best.sort((x, y) => this.commit(y).committer.at - this.commit(x).committer.at)[0];
  }
  /** Commits that can be reached from here but not from there, the newest first. With `topo`, never a parent before its child. */
  walk(from: string[], not: string[] = [], topo = false): string[] {
    const stop = this.ancestors(not);
    const all = this.ancestors(from);
    const out: string[] = [];
    if (topo) {
      // Like Git: one line of history after the other, the newest line first.
      const kids = new Map<string, number>();
      for (const s of all) if (!stop.has(s)) for (const p of this.commit(s).parents) kids.set(p, (kids.get(p) ?? 0) + 1);
      const tips = [...new Set(from)].filter((s) => !stop.has(s) && !kids.get(s)).sort((a, b) => this.commit(a).committer.at - this.commit(b).committer.at);
      while (tips.length) {
        const s = tips.pop()!;
        out.push(s);
        for (const p of this.commit(s).parents) {
          if (stop.has(p)) continue;
          kids.set(p, kids.get(p)! - 1);
          if (!kids.get(p)) tips.push(p);
        }
      }
      return out;
    }
    const queue = [...new Set(from)].filter((s) => !stop.has(s));
    const seen = new Set(queue);
    while (queue.length) {
      let best = 0;
      queue.forEach((s, i) => {
        if (this.commit(s).committer.at > this.commit(queue[best]!).committer.at) best = i;
      });
      const [s] = queue.splice(best, 1) as [string];
      out.push(s);
      for (const p of this.commit(s).parents) if (!seen.has(p) && !stop.has(p)) (seen.add(p), queue.push(p));
    }
    return out;
  }
  /** Everything that somebody else needs to have these commits, too. */
  share(to: Repo, from: string[]): void {
    const give = (sha: string) => {
      const o = this.objects.get(sha);
      if (!o || to.objects.has(sha)) return;
      to.objects.set(sha, o);
      if (o.t === 'tree') o.list.forEach(([, , s]) => give(s));
      if (o.t === 'commit') (give(o.tree), o.parents.forEach(give));
      if (o.t === 'tag') give(o.object);
    };
    from.forEach(give);
  }
}

/* ---------------------------------------------------- the working tree */

type Rule = { at: string; re: RegExp; no: boolean; dir: boolean };
/** What .gitignore says: patterns, folders with a slash at the end, and ! for exceptions. */
export function ignorer(fs: Files, top: string): (path: string, dir: boolean) => boolean {
  const rules: Rule[] = [];
  const add = (text: string, at: string) => {
    for (const raw of lines(text)) {
      let l = raw.replace(/\s+$/, '');
      if (!l || l.startsWith('#')) continue;
      const no = l.startsWith('!');
      if (no) l = l.slice(1);
      const dir = l.endsWith('/');
      l = l.replace(/\/$/, '');
      const fixed = l.includes('/');
      const body = l.replace(/^\//, '').split('**').map((p) => pattern(p).source.slice(1, -1).replaceAll('.*', '[^/]*')).join('.*').replaceAll('/.*/', '/(?:.*/)?');
      rules.push({ at, re: new RegExp(`^${fixed ? '' : '(?:.*/)?'}${body}$`), no, dir });
    }
  };
  const info = `${top}/.git/info/exclude`;
  if (fs.is(info, 'file')) add(fs.read(info), '');
  for (const [p, n] of fs.all(top)) if (p.endsWith('/.gitignore') && n.kind === 'file' && !p.includes('/.git/')) add(n.data, p.slice(top.length + 1, -'.gitignore'.length));
  const one = (path: string, dir: boolean) => {
    let hit = false;
    for (const r of rules) if (path.startsWith(r.at) && (dir || !r.dir) && r.re.test(path.slice(r.at.length))) hit = !r.no;
    return hit;
  };
  return (path, dir) => {
    const parts = path.split('/');
    for (let i = 1; i < parts.length; i++) if (one(parts.slice(0, i).join('/'), true)) return true;
    return one(path, dir);
  };
}
/** All files in the folder, without .git. */
export function working(fs: Files, top: string): Map<string, Inode> {
  const out = new Map<string, Inode>();
  const go = (n: Inode, at: string) => {
    for (const [k, v] of n.kids) {
      if (k === '.git') continue;
      if (v.kind === 'dir') go(v, `${at}${k}/`);
      else out.set(at + k, v);
    }
  };
  go(fs.need(top), '');
  return new Map([...out].sort(([a], [b]) => (a < b ? -1 : 1)));
}
export const entry = (n: Inode): { mode: string; data: string } => ({ mode: n.kind === 'link' ? '120000' : n.mode & 0o100 ? '100755' : '100644', data: n.data });

/* ---------------------------------------------------------- merging */

/** Puts two changed texts together. Where both have changed the same place, the marks of a conflict stand in it. */
export function merge3(base: string, ours: string, theirs: string, a: string, b: string): { text: string; bad: boolean } {
  if (ours === theirs || base === theirs) return { text: ours, bad: false };
  if (base === ours) return { text: theirs, bad: false };
  const [o, x, y] = [lines(base), lines(ours), lines(theirs)];
  type Change = [from: number, to: number, a: number, b: number];
  const changes = (n: string[]): Change[] => {
    const out: Change[] = [];
    for (const [k, i, j] of compare(o, n)) {
      if (k === ' ') continue;
      const z = out[out.length - 1];
      if (z && z[1] === i && z[3] === j) (z[1] = i + (k === '-' ? 1 : 0)), (z[3] = j + (k === '+' ? 1 : 0));
      else out.push([i, i + (k === '-' ? 1 : 0), j, j + (k === '+' ? 1 : 0)]);
    }
    return out;
  };
  const [p, q] = [changes(x), changes(y)];
  type Bit = { same: string[] } | { ours: string[]; theirs: string[] };
  const bits: Bit[] = [];
  const same = (l: string[]) => {
    if (!l.length) return;
    const z = bits[bits.length - 1];
    if (z && 'same' in z) z.same.push(...l);
    else bits.push({ same: l });
  };
  let at = 0;
  let [i, j] = [0, 0];
  while (i < p.length || j < q.length) {
    const [c, d] = [p[i], q[j]];
    if (c && (!d || c[1] < d[0])) (same([...o.slice(at, c[0]), ...x.slice(c[2], c[3])]), (at = c[1]), i++);
    else if (d && (!c || d[1] < c[0])) (same([...o.slice(at, d[0]), ...y.slice(d[2], d[3])]), (at = d[1]), j++);
    else {
      // They touch. Take everything that hangs together.
      const from = Math.min(c![0], d![0]);
      let to = Math.max(c![1], d![1]);
      const [fi, fj] = [i, j];
      i++;
      j++;
      for (;;) {
        if (p[i] && p[i]![0] <= to) to = Math.max(to, p[i++]![1]);
        else if (q[j] && q[j]![0] <= to) to = Math.max(to, q[j++]![1]);
        else break;
      }
      const side = (n: string[], l: Change[], f: number, e: number) => n.slice(l[f]![2] - (l[f]![0] - from), l[e - 1]![3] + (to - l[e - 1]![1]));
      const [ox, ty] = [side(x, p, fi, i), side(y, q, fj, j)];
      same(o.slice(at, from));
      at = to;
      if (ox.join('\n') === ty.join('\n') && ox.length === ty.length) same(ox);
      else {
        // What is the same on both sides does not belong into the conflict.
        const d2 = compare(ox, ty);
        let now: { ours: string[]; theirs: string[] } | null = null;
        for (const [k, u, v] of d2) {
          if (k === ' ') (now = null), same([ox[u]!]);
          else {
            if (!now) bits.push((now = { ours: [], theirs: [] }));
            if (k === '-') now.ours.push(ox[u]!);
            else now.theirs.push(ty[v]!);
          }
        }
      }
    }
  }
  same(o.slice(at));
  // Two conflicts with hardly anything in between become one.
  for (let k = 0; k + 2 < bits.length; ) {
    const [u, v, w] = [bits[k]!, bits[k + 1]!, bits[k + 2]!];
    if ('ours' in u && 'same' in v && 'ours' in w && v.same.length <= 3) bits.splice(k, 3, { ours: [...u.ours, ...v.same, ...w.ours], theirs: [...u.theirs, ...v.same, ...w.theirs] });
    else k++;
  }
  const bad = bits.some((k) => 'ours' in k);
  const all = bits.flatMap((k) => ('same' in k ? k.same : [`<<<<<<< ${a}`, ...k.ours, '=======', ...k.theirs, `>>>>>>> ${b}`]));
  return { text: all.length ? `${all.join('\n')}\n` : '', bad };
}
