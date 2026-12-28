/** The commands of Git. What they say is what the real ones say, line by line: npm run check:shell compares them. */
import { Oops, parent, type Files, type Inode } from './files.ts';
import { GitGraph } from './graph.ts';
import { HELP } from './help.ts';
import { encode, entry, ignorer, merge3, nameOf, Repo, subject, working, type Doing, type Entry, type Tree, type Who } from './repo.ts';
import type { Call, Session, Shell, Tool } from './shell.ts';
import { compare, hunks, lines, local, when } from './tools.ts';

HELP.git = "git - remember every version\n\n  init, clone     begin\n  status, diff    what has changed?\n  add, commit     save a version\n  log, show       look back\n  switch, branch, merge\n  restore, reset, revert    undo\n  remote, fetch, pull, push";
/** All repositories of the great server, by their address. They belong to a machine. */
const HUBS = new WeakMap<Files, Map<string, Repo>>();
export const hub = (fs: Files): Map<string, Repo> => HUBS.get(fs) ?? HUBS.set(fs, new Map()).get(fs)!;

class Stop {
  readonly code: number;
  constructor(code: number) {
    this.code = code;
  }
}
interface G {
  x: Call;
  a: string[];
  s: Session;
  sh: Shell;
  fs: Files;
  repo: Repo;
  /** The folder of the repository, and where we are in it. */
  top: string;
  here: string;
  out: (t: string) => void;
  err: (t: string) => void;
}
const NONE: Tree = new Map();
const EMPTY = '0'.repeat(40);

/* -------------------------------------------------------- settings */

/** Reads [user] name = Ana, as it stands in .gitconfig. */
export function readIni(text: string): Map<string, string> {
  const out = new Map<string, string>();
  let at = '';
  for (const l of lines(text)) {
    const h = /^\s*\[(\w[\w.-]*)(?:\s+"(.*)")?\]/.exec(l);
    const v = /^\s*([\w-]+)\s*=\s*(.*?)\s*$/.exec(l);
    if (h) at = h[1]!.toLowerCase() + (h[2] === undefined ? '' : `.${h[2]}`);
    else if (v && at) out.set(`${at}.${v[1]!.toLowerCase()}`, v[2]!.replace(/^"(.*)"$/, '$1'));
  }
  return out;
}
const canon = (k: string): string => k.replace(/^[^.]+/, (x) => x.toLowerCase()).replace(/[^.]+$/, (x) => x.toLowerCase());
const NAMES: Record<string, string> = { defaultbranch: 'defaultBranch', autosetupremote: 'autoSetupRemote', autocrlf: 'autocrlf' };
export function writeIni(m: Map<string, string>): string {
  const groups = new Map<string, string[]>();
  for (const [k, v] of m) {
    const i = k.lastIndexOf('.');
    const [sec, key] = [k.slice(0, i), k.slice(i + 1)];
    const j = sec.indexOf('.');
    const head = j < 0 ? `[${sec}]` : `[${sec.slice(0, j)} "${sec.slice(j + 1)}"]`;
    groups.set(head, [...(groups.get(head) ?? []), `\t${NAMES[key] ?? key} = ${v}`]);
  }
  return [...groups].map(([h, l]) => `${h}\n${l.join('\n')}\n`).join('');
}
const home = (s: Session): string => `${s.env.get('HOME') ?? '/root'}/.gitconfig`;
const own = (fs: Files, s: Session): Map<string, string> => (fs.is(home(s), 'file') ? readIni(fs.read(home(s))) : new Map());
const setting = (g: { fs: Files; s: Session; repo?: Repo }, key: string): string | undefined => g.repo?.config.get(key) ?? own(g.fs, g.s).get(key);

/* ------------------------------------------------- where are we? */

function locate(fs: Files, s: Session, cwd = s.cwd): { repo: Repo; top: string } | undefined {
  for (let d = cwd; ; d = parent(d)) {
    const n = fs.is(`${d === '/' ? '' : d}/.git`, 'dir') ? fs.find(`${d === '/' ? '' : d}/.git`) : undefined;
    if (n?.extra instanceof Repo) return { repo: n.extra, top: d === '/' ? '' : d };
    if (d === '/') return undefined;
  }
}
/** Writes into .git what stands there in the real one, too, so that one can look at it. */
function sync(fs: Files, repo: Repo, top: string, who: string): void {
  const dir = `${top}/.git`;
  if (!fs.is(dir, 'dir')) return;
  const put = (p: string, t: string) => {
    fs.mkdirs(parent(`${dir}/${p}`), who);
    if (!fs.is(`${dir}/${p}`) || fs.read(`${dir}/${p}`) !== t) fs.write(`${dir}/${p}`, t);
    fs.find(`${dir}/${p}`)!.user = who;
  };
  put('HEAD', repo.head.startsWith('refs/') ? `ref: ${repo.head}\n` : `${repo.head}\n`);
  put('config', writeIni(new Map([['core.repositoryformatversion', '0'], ['core.filemode', 'true'], ['core.bare', 'false'], ['core.logallrefupdates', 'true'], ...repo.config])));
  if (!fs.is(`${dir}/description`)) {
    put('description', "Unnamed repository; edit this file 'description' to name the repository.\n");
    put('info/exclude', '# git ls-files --others --exclude-from=.git/info/exclude\n');
    for (const d of ['branches', 'hooks', 'objects/info', 'objects/pack', 'refs/heads', 'refs/tags']) fs.mkdirs(`${dir}/${d}`, who);
  }
  for (const k of ['heads', 'remotes', 'tags']) if (fs.is(`${dir}/refs/${k}`)) for (const [p, n] of [...fs.all(`${dir}/refs/${k}`)]) if (n.kind === 'file' && !repo.refs.has(p.slice(dir.length + 1))) fs.drop(p);
  for (const [r, sha] of repo.refs) put(r, `${sha}\n`);
  for (const [sha, o] of repo.objects) {
    const p = `${dir}/objects/${sha.slice(0, 2)}/${sha.slice(2)}`;
    if (fs.is(p)) continue;
    fs.mkdirs(parent(p), who);
    const n = fs.write(p, 'packed');
    n.mode = 0o444;
    n.user = who;
    n.extra = { size: Math.max(15, Math.round(encode(o).length * 0.75 + 12)) };
  }
  if (repo.index.size) put('index', `${[...repo.index].map(([f, e]) => `${e.mode} ${e.sha} ${f}`).join('\n')}\n`);
  if (repo.log.length) put('logs/HEAD', [...repo.log].reverse().map((l, i, all) => `${all[i - 1]?.sha ?? EMPTY} ${l.sha} ${l.msg}\n`).join(''));
  for (const [f, t] of [['MERGE_HEAD', repo.doing?.kind === 'merge' ? repo.doing.other : ''], ['ORIG_HEAD', '']] as const) if (t) put(f, `${t}\n`);
  else if (fs.is(`${dir}/${f}`)) fs.drop(`${dir}/${f}`);
}
/** A copy of a repository, when somebody copies its folder. */
export const gitTwin = (x: unknown): unknown => {
  if (!(x instanceof Repo)) return x;
  const r = new Repo();
  Object.assign(r, { links: new Map(x.links), objects: new Map(x.objects), refs: new Map(x.refs), head: x.head, index: new Map(x.index), config: new Map(x.config), log: [...x.log], stash: [...x.stash], doing: x.doing && { ...x.doing } });
  return r;
};
function person(g: { fs: Files; s: Session; repo?: Repo }): Who | null {
  const [name, mail] = [setting(g, 'user.name'), setting(g, 'user.email')];
  return name && mail ? { name, mail, at: g.fs.now() } : null;
}
function me(g: G): Who {
  const w = person(g);
  if (w) return w;
  g.err(`Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account's default identity.\nOmit --global to set the identity only in this repository.\n\nfatal: unable to auto-detect email address (got '${g.s.user}@laptop.(none)')\n`);
  throw new Stop(128);
}

/* -------------------------------------------------------- changes */

interface Change {
  path: string;
  a?: Entry;
  b?: Entry;
  /** The old name of a file that has been moved, and how much of it is the same. */
  from?: string;
  same?: number;
}
function alike(x: string, y: string): number {
  if (x === y) return 100;
  const count = new Map<string, number>();
  for (const l of x.split(/(?<=\n)/)) count.set(l, (count.get(l) ?? 0) + 1);
  let both = 0;
  for (const l of y.split(/(?<=\n)/)) if ((count.get(l) ?? 0) > 0) (count.set(l, count.get(l)! - 1), (both += l.length));
  const most = Math.max(x.length, y.length);
  return most ? Math.floor((both * 100) / most) : 0;
}
function changes(repo: Repo, a: Tree, b: Tree, moves = true): Change[] {
  const out: Change[] = [];
  for (const path of [...new Set([...a.keys(), ...b.keys()])].sort((x, y) => (x < y ? -1 : 1))) {
    const [x, y] = [a.get(path), b.get(path)];
    if (x?.sha !== y?.sha || x?.mode !== y?.mode) out.push({ path, a: x, b: y });
  }
  if (!moves) return out;
  const [gone, came] = [out.filter((c) => c.a && !c.b), out.filter((c) => !c.a && c.b)];
  const pairs = gone.flatMap((d) => came.map((c) => ({ d, c, n: d.a!.sha === c.b!.sha ? 100 : alike(repo.text(d.a!.sha), repo.text(c.b!.sha)) }))).filter((p) => p.n >= 50 && repo.text(p.d.a!.sha) !== '');
  pairs.sort((x, y) => y.n - x.n || Number(y.d.path.split('/').pop() === y.c.path.split('/').pop()) - Number(x.d.path.split('/').pop() === x.c.path.split('/').pop()));
  const used = new Set<Change>();
  for (const { d, c, n } of pairs) {
    if (used.has(d) || used.has(c)) continue;
    used.add(d).add(c);
    c.from = d.path;
    c.same = n;
    c.a = d.a;
    out.splice(out.indexOf(d), 1);
  }
  return out;
}
/** The files in the folder, as they would go into the index now. */
function onDisk(g: G): Tree {
  const out: Tree = new Map();
  for (const [p, n] of working(g.fs, g.top || '/')) {
    const e = entry(n);
    out.set(p, { mode: e.mode, sha: g.repo.peek(e.data) });
  }
  return out;
}
const tracked = (g: G, disk: Tree): Tree => new Map([...g.repo.index].flatMap(([p]) => (disk.has(p) ? [[p, disk.get(p)!] as const] : [])));

const title = (l: string): boolean => /^[A-Za-z_$]/.test(l);
function patch(repo: Repo, c: Change): string {
  const [old, now] = [c.from ?? c.path, c.path];
  let t = `diff --git a/${old} b/${now}\n`;
  if (!c.a) t += `new file mode ${c.b!.mode}\n`;
  else if (!c.b) t += `deleted file mode ${c.a.mode}\n`;
  else if (c.a.mode !== c.b.mode) t += `old mode ${c.a.mode}\nnew mode ${c.b.mode}\n`;
  if (c.from) t += `similarity index ${c.same}%\nrename from ${c.from}\nrename to ${c.path}\n`;
  if (c.a?.sha === c.b?.sha) return t;
  t += `index ${(c.a?.sha ?? EMPTY).slice(0, 7)}..${(c.b?.sha ?? EMPTY).slice(0, 7)}${c.a && c.b && c.a.mode === c.b.mode ? ` ${c.a.mode}` : ''}\n`;
  const h = hunks(c.a ? repo.text(c.a.sha) : '', c.b ? repo.text(c.b.sha) : '', title);
  return h ? `${t}--- ${c.a ? `a/${old}` : '/dev/null'}\n+++ ${c.b ? `b/${now}` : '/dev/null'}\n${h}` : t;
}
const counted = (repo: Repo, c: Change): [number, number] => {
  const d = compare(lines(c.a ? repo.text(c.a.sha) : ''), lines(c.b ? repo.text(c.b.sha) : ''));
  return [d.filter(([k]) => k === '+').length, d.filter(([k]) => k === '-').length];
};
const total = (files: number, plus: number, minus: number): string => ` ${files} file${files === 1 ? '' : 's'} changed${plus || !minus ? `, ${plus} insertion${plus === 1 ? '' : 's'}(+)` : ''}${minus || !plus ? `, ${minus} deletion${minus === 1 ? '' : 's'}(-)` : ''}\n`;
/** a/{x => y}/b, as the summary writes a move. */
const moved = (a: string, b: string): string => {
  const [p, q] = [a.split('/'), b.split('/')];
  let i = 0;
  while (i < p.length - 1 && i < q.length - 1 && p[i] === q[i]) i++;
  let j = 0;
  while (j < p.length - i && j < q.length - i && p[p.length - 1 - j] === q[q.length - 1 - j]) j++;
  if (!i && !j) return `${a} => ${b}`;
  return `${[...p.slice(0, i)].join('/')}${i ? '/' : ''}{${p.slice(i, p.length - j).join('/')} => ${q.slice(i, q.length - j).join('/')}}${j ? '/' : ''}${p.slice(p.length - j).join('/')}`;
};
function stat(repo: Repo, list: Change[], width = 80): string {
  if (!list.length) return '';
  const rows = list.map((c) => [c.from ? moved(c.from, c.path) : c.path, ...counted(repo, c)] as const);
  const w = Math.max(...rows.map((r) => r[0].length));
  const n = Math.max(...rows.map((r) => String(r[1] + r[2]).length));
  const most = Math.max(...rows.map((r) => r[1] + r[2]));
  const room = Math.max(6, width - w - n - 6);
  const scale = (k: number) => (most <= room || !k ? k : 1 + Math.floor((k * (room - 1)) / most));
  return rows.map(([p, a, d]) => ` ${p.padEnd(w)} | ${String(a + d).padStart(n)}${a + d ? ` ${'+'.repeat(scale(a))}${'-'.repeat(scale(d))}` : ''}\n`).join('') + total(list.length, rows.reduce((t, r) => t + r[1], 0), rows.reduce((t, r) => t + r[2], 0));
}
const summary = (list: Change[]): string => list.map((c) => (c.from ? ` rename ${moved(c.from, c.path)} (${c.same}%)\n` : !c.a ? ` create mode ${c.b!.mode} ${c.path}\n` : !c.b ? ` delete mode ${c.a.mode} ${c.path}\n` : c.a.mode !== c.b.mode ? ` mode change ${c.a.mode} => ${c.b.mode} ${c.path}\n` : '')).join('');

/* --------------------------------------------------------- status */

const WORDS = (c: Change): string => (c.from ? `renamed:    ${c.from} -> ${c.path}` : !c.a ? `new file:   ${c.path}` : !c.b ? `deleted:    ${c.path}` : `modified:   ${c.path}`);
/** Files that Git does not know yet. A folder that is completely new stands there only once. */
function strangers(g: G, disk: Tree): string[] {
  const no = ignorer(g.fs, g.top || '/');
  const known = [...g.repo.index.keys(), ...g.repo.conflicts.keys()];
  const out = new Set<string>();
  for (const p of disk.keys()) {
    if (g.repo.index.has(p) || g.repo.conflicts.has(p) || no(p, false)) continue;
    const parts = p.split('/');
    let name = p;
    for (let i = 1; i < parts.length; i++) {
      const d = `${parts.slice(0, i).join('/')}/`;
      if (!known.some((k) => k.startsWith(d))) {
        name = d;
        break;
      }
    }
    out.add(name);
  }
  return [...out].sort((a, b) => (a < b ? -1 : 1));
}
const relative = (g: G, p: string): string => {
  if (!g.here) return p;
  const [a, b] = [g.here.split('/').filter(Boolean), p.split('/')];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/') || './';
};
const ahead = (repo: Repo, b: string): [up: string, plus: number, minus: number] | null => {
  const up = repo.upstream(b);
  if (!up) return null;
  const [x, y] = [repo.refs.get(`refs/heads/${b}`), repo.refs.get(`refs/remotes/${up}`)];
  if (!x || !y) return null;
  return [up, repo.walk([x], [y]).length, repo.walk([y], [x]).length];
};
function tracking(repo: Repo): string {
  const b = repo.branch;
  const t = b ? ahead(repo, b) : null;
  if (!t) return b && repo.upstream(b) && repo.tip ? `Your branch is based on '${repo.upstream(b)}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)\n` : '';
  const [up, p, m] = t;
  const c = (n: number) => `${n} commit${n === 1 ? '' : 's'}`;
  if (!p && !m) return `Your branch is up to date with '${up}'.\n`;
  if (!m) return `Your branch is ahead of '${up}' by ${c(p)}.\n  (use "git push" to publish your local commits)\n`;
  if (!p) return `Your branch is behind '${up}' by ${c(m)}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n`;
  return `Your branch and '${up}' have diverged,\nand have ${p} and ${m} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)\n`;
}
const both = (c: { base?: Entry; ours?: Entry; theirs?: Entry }): string => (c.ours && c.theirs ? (c.base ? 'both modified:   ' : 'both added:      ') : c.ours ? 'deleted by them: ' : 'deleted by us:   ');
function status(g: G, start = ''): string {
  const { repo } = g;
  const tip = repo.tip;
  const disk = onDisk(g);
  const rel = (c: Change): Change => ({ ...c, path: relative(g, c.path), from: c.from && relative(g, c.from) });
  const staged = changes(repo, repo.files(tip), repo.index).filter((c) => !repo.conflicts.has(c.path)).map(rel);
  const open = changes(repo, repo.index, tracked(g, disk), false).filter((c) => !repo.conflicts.has(c.path)).map(rel);
  const others = strangers(g, disk).map((p) => relative(g, p));
  const d = repo.doing;
  const step = ([how, sha]: [string, string]) => `   ${how} ${repo.short(sha)} ${subject(repo.commit(sha).msg)}\n`;
  const many = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const steps = (r: Doing): string => {
    const [a, b] = [r.done ?? [], r.todo ?? []];
    return `Last command${a.length === 1 ? '' : 's'} done (${many(a.length, 'command')} done):\n${a.slice(-2).map(step).join('')}${b.length ? `Next command${b.length === 1 ? '' : 's'} to do (${many(b.length, 'remaining command')}):\n${b.slice(0, 2).map(step).join('')}  (use "git rebase --edit-todo" to view and edit)\n` : 'No commands remaining.\n'}`;
  };
  let t = repo.branch ? `On branch ${repo.branch}\n` : d?.kind === 'rebase' ? `interactive rebase in progress; onto ${repo.short(d.onto!)}\n${steps(d)}` : `HEAD detached at ${repo.short(tip!)}\n`;
  if (repo.branch) t += tracking(repo) + (tracking(repo) && (d || repo.bisect) ? '\n' : '');
  const left = repo.conflicts.size > 0;
  if (d?.kind === 'merge') t += left ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n' : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n';
  else if (d?.kind === 'rebase') t += `You are currently rebasing branch '${d.branch}' on '${repo.short(d.onto!)}'.\n${left ? '  (fix conflicts and then run "git rebase --continue")\n  (use "git rebase --skip" to skip this patch)\n  (use "git rebase --abort" to check out the original branch)\n' : '  (all conflicts fixed: run "git rebase --continue")\n'}`;
  else if (d) t += `You are currently ${d.kind === 'revert' ? 'reverting' : 'cherry-picking'} commit ${repo.short(d.other)}.\n${left ? `  (fix conflicts and run "git ${d.kind} --continue")\n` : `  (all conflicts fixed: run "git ${d.kind} --continue")\n`}  (use "git ${d.kind} --skip" to skip this patch)\n  (use "git ${d.kind} --abort" to cancel the ${d.kind} operation)\n`;
  if (repo.bisect) t += `You are currently bisecting, started from branch '${repo.bisect.from}'.\n  (use "git bisect reset" to get back to the original branch)\n`;
  if (t.split('\n').length > 2 && (staged.length || open.length || others.length || left || d || repo.bisect || tracking(repo))) t += '\n';
  if (!tip) t += '\nNo commits yet\n\n';
  t += start;
  if (staged.length) t += `Changes to be committed:\n${d?.kind === 'merge' || d?.kind === 'cherry-pick' ? '' : `  (use "git ${tip ? 'restore --staged' : 'rm --cached'} <file>..." to unstage)\n`}${staged.map((c) => `\t${WORDS(c)}\n`).join('')}\n`;
  if (left) t += `Unmerged paths:\n${d?.kind === 'merge' || d?.kind === 'cherry-pick' ? '' : '  (use "git restore --staged <file>..." to unstage)\n'}  (use "git add${[...repo.conflicts.values()].some((c) => !c.ours || !c.theirs) ? '/rm' : ''} <file>..."${[...repo.conflicts.values()].some((c) => !c.ours || !c.theirs) ? ' as appropriate' : ''} to mark resolution)\n${[...repo.conflicts].map(([p, c]) => `\t${both(c)}${relative(g, p)}\n`).join('')}\n`;
  if (open.length) t += `Changes not staged for commit:\n  (use "git add${open.some((c) => !c.b) ? '/rm' : ''} <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n${open.map((c) => `\t${WORDS(c)}\n`).join('')}\n`;
  if (others.length) t += `Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n${others.map((p) => `\t${p}\n`).join('')}\n`;
  if (!staged.length) {
    if (open.length || left) t += 'no changes added to commit (use "git add" and/or "git commit -a")\n';
    else if (others.length) t += 'nothing added to commit but untracked files present (use "git add" to track)\n';
    else if (d?.kind !== 'merge') t += tip ? 'nothing to commit, working tree clean\n' : 'nothing to commit (create/copy files and use "git add" to track)\n';
  }
  return t;
}
function short(g: G, branch: boolean): string {
  const { repo } = g;
  const disk = onDisk(g);
  const rows = new Map<string, string>();
  for (const c of changes(repo, repo.files(repo.tip), repo.index)) rows.set(c.path, `${c.from ? 'R' : !c.a ? 'A' : !c.b ? 'D' : 'M'} `);
  const names = new Map(changes(repo, repo.files(repo.tip), repo.index).filter((c) => c.from).map((c) => [c.path, `${c.from} -> ${c.path}`]));
  for (const c of changes(repo, repo.index, tracked(g, disk), false)) rows.set(c.path, `${rows.get(c.path)?.[0] ?? ' '}${c.b ? 'M' : 'D'}`);
  for (const [p, c] of repo.conflicts) rows.set(p, c.ours && c.theirs ? (c.base ? 'UU' : 'AA') : c.ours ? 'UD' : 'DU');
  let t = '';
  if (branch) {
    const a = repo.branch ? ahead(repo, repo.branch) : null;
    t = `## ${repo.branch ? (repo.tip ? repo.branch : `No commits yet on ${repo.branch}`) : 'HEAD (no branch)'}${a ? `...${a[0]}${a[1] || a[2] ? ` [${[a[1] && `ahead ${a[1]}`, a[2] && `behind ${a[2]}`].filter(Boolean).join(', ')}]` : ''}` : ''}\n`;
  }
  for (const [p, k] of [...rows].sort((a, b) => (a[0] < b[0] ? -1 : 1))) t += `${k} ${relative(g, names.get(p) ?? p)}\n`;
  for (const p of strangers(g, disk)) t += `?? ${relative(g, p)}\n`;
  return t;
}

/* --------------------------------------------- writing the folder */

function put(g: G, path: string, e: Entry | undefined): void {
  const abs = `${g.top}/${path}`;
  if (!e) {
    if (g.fs.is(abs) || (g.fs.is(parent(abs), 'dir') && g.fs.find(abs, 'root', false))) g.fs.drop(abs);
    for (let d = parent(abs); d.length > g.top.length && g.fs.is(d, 'dir') && !g.fs.find(d)!.kids.size; d = parent(d)) g.fs.drop(d);
    return;
  }
  const old = g.fs.is(abs, 'file') ? g.fs.find(abs) : undefined;
  if (old && old.data === g.repo.text(e.sha) && (old.mode & 0o100 ? '100755' : '100644') === e.mode) return;
  g.fs.mkdirs(parent(abs), g.s.user);
  const n = g.fs.write(abs, g.repo.text(e.sha));
  n.user = g.s.user;
  n.group = g.fs.users.get(g.s.user)?.groups[0] ?? g.s.user;
  n.mode = e.mode === '100755' ? 0o755 : 0o644;
}
/** Brings folder and index from one version to another. What somebody has changed and not saved must not be lost. */
function update(g: G, to: Tree, from: Tree, force = false): { local: string[]; strange: string[] } | null {
  const { repo } = g;
  const disk = onDisk(g);
  const [localOnes, strange]: [string[], string[]] = [[], []];
  const todo: [string, Entry | undefined][] = [];
  for (const p of [...new Set([...from.keys(), ...to.keys(), ...(force ? repo.index.keys() : [])])].sort()) {
    const [a, b, i, w] = [from.get(p), to.get(p), repo.index.get(p), disk.get(p)];
    if (force) {
      todo.push([p, b]);
      continue;
    }
    if (a?.sha === b?.sha && a?.mode === b?.mode) continue;
    if (i?.sha === b?.sha && (w?.sha === b?.sha || (!w && !b))) {
      todo.push([p, b]);
      continue;
    }
    if (!i && w && b) {
      if (w.sha !== b.sha) strange.push(p);
      else todo.push([p, b]);
    } else if (i?.sha !== a?.sha || (w && w.sha !== i?.sha)) localOnes.push(p);
    else todo.push([p, b]);
  }
  if (localOnes.length || strange.length) return { local: localOnes, strange };
  for (const [p, e] of todo) {
    put(g, p, e);
    if (e) repo.index.set(p, e);
    else repo.index.delete(p);
  }
  repo.index = new Map([...repo.index].sort(([a], [b]) => (a < b ? -1 : 1)));
  return null;
}
function refuse(g: G, r: { local: string[]; strange: string[] }, what: string, before: string): never {
  if (r.local.length) g.err(`error: Your local changes to the following files would be overwritten by ${what}:\n${r.local.map((p) => `\t${p}\n`).join('')}Please commit your changes or stash them before you ${before}.\n`);
  if (r.strange.length) g.err(`error: The following untracked working tree files would be overwritten by ${what}:\n${r.strange.map((p) => `\t${p}\n`).join('')}Please move or remove them before you ${before}.\n`);
  g.err('Aborting\n');
  throw new Stop(1);
}

/* -------------------------------------------------------- merging */

interface Joined {
  tree: Tree;
  conflicts: Repo['conflicts'];
  texts: Map<string, string>;
  said: string;
}
function join3(repo: Repo, base: Tree, ours: Tree, theirs: Tree, a: string, b: string): Joined {
  const out: Joined = { tree: new Map(), conflicts: new Map(), texts: new Map(), said: '' };
  for (const p of [...new Set([...base.keys(), ...ours.keys(), ...theirs.keys()])].sort()) {
    const [o, x, y] = [base.get(p), ours.get(p), theirs.get(p)];
    const eq = (u?: Entry, v?: Entry) => u?.sha === v?.sha && u?.mode === v?.mode;
    let e: Entry | undefined;
    if (eq(x, y) || eq(o, y)) e = x;
    else if (eq(o, x)) e = y;
    else if (x && y) {
      const m = merge3(o ? repo.text(o.sha) : '', repo.text(x.sha), repo.text(y.sha), a, b);
      out.said += `Auto-merging ${p}\n`;
      if (m.bad) {
        out.said += `CONFLICT (${o ? 'content' : 'add/add'}): Merge conflict in ${p}\n`;
        out.conflicts.set(p, { base: o, ours: x, theirs: y });
        out.texts.set(p, m.text);
        e = x;
      } else e = { mode: x.mode === o?.mode ? y.mode : x.mode, sha: repo.blob(m.text) };
    } else {
      const [gone, kept] = x ? [b, a] : [a, b];
      out.said += `CONFLICT (modify/delete): ${p} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${p} left in tree.\n`;
      out.conflicts.set(p, { base: o, ours: x, theirs: y });
      e = x ?? y;
    }
    if (e) out.tree.set(p, e);
  }
  return out;
}
/** Writes the result of a merge into the folder, with the marks of the conflicts. */
function lay(g: G, j: Joined, what: string): void {
  const r = update(g, j.tree, g.repo.files(g.repo.tip));
  if (r) refuse(g, r, 'merge', what);
  for (const [p, c] of j.conflicts) {
    g.repo.conflicts.set(p, c);
    g.repo.index.delete(p);
    if (j.texts.has(p)) {
      const n = g.fs.write(`${g.top}/${p}`, j.texts.get(p)!);
      n.user = g.s.user;
    }
  }
}
function save(g: G, msg: string, parents: string[], more: { author?: Who; why?: string; files?: Tree } = {}): string {
  const w = me(g);
  const text = `${msg.replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '').replace(/\n{3,}/g, '\n\n')}\n`;
  const sha = g.repo.put({ t: 'commit', tree: g.repo.tree(more.files ?? g.repo.index), parents, author: more.author ?? w, committer: w, msg: text });
  g.repo.move(sha, more.why ?? `commit${parents.length ? (parents.length > 1 ? ' (merge)' : '') : ' (initial)'}: ${subject(text)}`);
  return sha;
}
/** [main 1a2b3c4] First prices, and what has changed. */
function told(g: G, sha: string, date?: boolean): string {
  const c = g.repo.commit(sha);
  const list = changes(g.repo, g.repo.files(c.parents[0]), g.repo.files(sha));
  const other = date ?? c.author.at !== c.committer.at;
  return `[${g.repo.branch ?? 'detached HEAD'}${c.parents.length ? '' : ' (root-commit)'} ${g.repo.short(sha)}] ${subject(c.msg)}\n${c.author.name !== c.committer.name || c.author.mail !== c.committer.mail ? ` Author: ${c.author.name} <${c.author.mail}>\n` : ''}${other ? ` Date: ${day(c.author.at)}\n` : ''}${c.parents.length > 1 ? '' : (list.length ? stat(g.repo, list).split('\n').slice(-2).join('\n') : '') + summary(list)}`;
}
const day = (t: number): string => when(t, `%a %b ${local(t).getUTCDate()} %T %Y %z`);

/* ------------------------------------------------------- the words */

function names(g: G, paths: string[]): string[] {
  return paths.map((p) => g.fs.abs(p, g.s.cwd)).map((abs) => (abs === (g.top || '/') ? '' : abs.slice(g.top.length + 1)));
}
/** Which files does somebody mean with a name, a folder or a pattern? */
const meant = (list: Iterable<string>, want: string): string[] => [...list].filter((p) => want === '' || p === want || p.startsWith(`${want}/`) || (/[*?[]/.test(want) && new RegExp(`^${want.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`).test(p)));
function flags(g: G, valued: string[] = []): { has: (...f: string[]) => boolean; get: (...f: string[]) => string | undefined; rest: string[]; paths: string[] | undefined } {
  const o = new Map<string, string>();
  const rest: string[] = [];
  let paths: string[] | undefined;
  const { a } = g;
  for (let i = 0; i < a.length; i++) {
    const t = a[i]!;
    if (paths) paths.push(t);
    else if (t === '--') paths = [];
    else if (t.startsWith('--')) {
      const [k, v] = t.split(/=(.*)/s) as [string, string | undefined];
      o.set(k, v ?? (valued.includes(k) ? (a[++i] ?? '') : ''));
    } else if (/^-\d+$/.test(t)) o.set('-n', t.slice(1));
    else if (t.startsWith('-') && t.length > 1) {
      for (let j = 1; j < t.length; j++) {
        const k = `-${t[j]}`;
        if (valued.includes(k)) {
          const more = t.slice(j + 1) || (a[++i] ?? '');
          o.set(k, k === '-m' && o.has('-m') ? `${o.get('-m')}\n\n${more}` : more);
          break;
        }
        o.set(k, '');
      }
    } else rest.push(t);
  }
  return { has: (...f) => f.some((k) => o.has(k)), get: (...f) => f.map((k) => o.get(k)).find((v) => v !== undefined), rest, paths };
}
const fatal = (g: G, t: string, code = 128): never => {
  g.err(`fatal: ${t}\n`);
  throw new Stop(code);
};
const free = (n: string): boolean => /^[^\s~^:?*[\\]+$/.test(n) && !/^[-/.]|\.\.|\/$|\.lock$|@\{|\/\//.test(n);

/** (HEAD -> main, tag: v1.0, origin/main) */
function badges(repo: Repo, sha: string): string[] {
  const out: string[] = [];
  const at = (p: string) => [...repo.refs, ...[...repo.links].map(([l, to]) => [l, repo.refs.get(to) ?? ''] as [string, string])].filter(([r, s]) => r.startsWith(p) && (s === sha || (repo.objects.get(s) as { object?: string } | undefined)?.object === sha)).map(([r]) => r.slice(p.length)).sort().reverse();
  if (repo.tip === sha) out.push(repo.branch ? `HEAD -> ${repo.branch}` : 'HEAD');
  out.push(...at('refs/tags/').map((t) => `tag: ${t}`), ...at('refs/remotes/'), ...at('refs/heads/').filter((b) => b !== repo.branch));
  if (repo.stash[0]?.sha === sha) out.push('refs/stash');
  return out;
}
const ago = (n: number): string => {
  const f = (k: number, w: string) => `${k} ${w}${k === 1 ? '' : 's'} ago`;
  return n < 90 ? f(n, 'second') : n < 5400 ? f(Math.round(n / 60), 'minute') : n < 129600 ? f(Math.round(n / 3600), 'hour') : n < 1209600 ? f(Math.round(n / 86400), 'day') : f(Math.round(n / 604800), 'week');
};
function form(g: G, sha: string, how: string, dates: string | undefined): string {
  const { repo } = g;
  const c = repo.commit(sha);
  const b = badges(repo, sha);
  const d = (t: number) => (dates === 'short' ? when(t, '%F') : dates === 'relative' ? ago(g.fs.now() - t) : dates === 'iso' ? when(t, '%F %T %z') : day(t));
  const f: Record<string, string> = {
    H: sha, h: repo.short(sha), T: c.tree, t: repo.short(c.tree), P: c.parents.join(' '), p: c.parents.map(repo.short).join(' '), an: c.author.name, ae: c.author.mail, ad: d(c.author.at), ar: ago(g.fs.now() - c.author.at), as: when(c.author.at, '%F'), ai: when(c.author.at, '%F %T %z'), at: String(c.author.at),
    cn: c.committer.name, ce: c.committer.mail, cd: d(c.committer.at), cr: ago(g.fs.now() - c.committer.at), cs: when(c.committer.at, '%F'), s: subject(c.msg), b: c.msg.split(/\n\s*\n/).slice(1).join('\n\n'), B: c.msg.trimEnd(), d: b.length ? ` (${b.join(', ')})` : '', D: b.join(', '), n: '\n', '%': '%',
  };
  return how.replace(/%C\([^)]*\)|%C(?:red|green|blue|yellow|reset|bold|cyan|magenta)/g, '').replace(/%(a[neadrsit]|c[nedrs]|[HhTtPpsbBdDn%])/g, (_, k: string) => f[k]!);
}
/** The head of a commit in `git log` and `git show`. */
function head(g: G, sha: string, tty: boolean, dates?: string, one = false): string {
  const { repo } = g;
  const c = repo.commit(sha);
  const b = tty ? badges(repo, sha) : [];
  const more = b.length ? ` (${b.join(', ')})` : '';
  if (one) return `${repo.short(sha)}${more} ${subject(c.msg)}\n`;
  const at = dates ? form(g, sha, '%ad', dates) : day(c.author.at);
  return `commit ${sha}${more}\n${c.parents.length > 1 ? `Merge: ${c.parents.map(repo.short).join(' ')}\n` : ''}Author: ${c.author.name} <${c.author.mail}>\nDate:   ${at}\n\n${lines(c.msg).map((l) => (l ? `    ${l}` : '')).join('\n')}\n`;
}

/* ------------------------------------------------ moving commits around */

const HINT = {
  'cherry-pick': (k: string) => `hint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git ${k} --continue".\nhint: You can instead skip this commit with "git ${k} --skip".\nhint: To abort and get back to the state before "git ${k}",\nhint: run "git ${k} --abort".\n`,
  rebase: () => 'hint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".\n',
};
/** Does the change of one commit again, here. Returns false if there is a conflict. */
function redo(g: G, sha: string, back = false): Joined {
  const { repo } = g;
  const c = repo.commit(sha);
  const label = `${repo.short(sha)} (${subject(c.msg)})`;
  const [base, theirs] = back ? [repo.files(sha), repo.files(c.parents[0])] : [repo.files(c.parents[0]), repo.files(sha)];
  return join3(repo, base, repo.files(repo.tip), theirs, 'HEAD', back ? `parent of ${label}` : label);
}
function clean(g: G, what: string): void {
  const { repo } = g;
  const disk = onDisk(g);
  const open = changes(repo, repo.index, tracked(g, disk), false).length > 0;
  const staged = changes(repo, repo.files(repo.tip), repo.index).length > 0;
  if (!open && !staged) return;
  g.err(`error: cannot ${what}: ${open ? 'You have unstaged changes' : 'Your index contains uncommitted changes'}.\n${open && staged ? 'error: additionally, your index contains uncommitted changes.\n' : ''}error: Please commit or stash them.\n`);
  throw new Stop(1);
}
/** Goes through the list of a rebase until it is empty, or until something does not fit. */
function onward(g: G): number {
  const { repo } = g;
  const d = repo.doing!;
  while (d.todo!.length) {
    const [how, sha] = d.todo!.shift()!;
    (d.done ??= []).push([how, sha]);
    const c = repo.commit(sha);
    if (how === 'drop') continue;
    // Nothing has changed below it: it stays the same commit.
    if (how === 'pick' && c.parents[0] === repo.tip) {
      const r = update(g, repo.files(sha), repo.files(repo.tip));
      if (r) refuse(g, r, 'checkout', 'switch branches');
      repo.move(sha, `rebase (pick): ${subject(c.msg)}`);
      continue;
    }
    const j = redo(g, sha);
    lay(g, j, 'merge');
    d.other = sha;
    d.msg = c.msg;
    d.author = c.author;
    d.name = how;
    if (j.conflicts.size) {
      g.out(j.said);
      g.err(`error: could not apply ${repo.short(sha)}... ${subject(c.msg)}\n${HINT.rebase()}Could not apply ${repo.short(sha)}... ${subject(c.msg)}\n`);
      return 1;
    }
    if (how === 'squash' || how === 'fixup') {
      const old = repo.commit(repo.tip!);
      const files = repo.index;
      repo.head = old.parents[0] ?? repo.head;
      save(g, how === 'fixup' ? old.msg : `${old.msg}\n${c.msg}`, old.parents, { author: old.author, files, why: `rebase (${how}): ${subject(old.msg)}` });
      g.out(how === 'squash' ? told(g, repo.tip!, true) : '');
      continue;
    }
    if (nameOf({ t: 'tree', list: [] }) && repo.tree(repo.index) === repo.commit(repo.tip!).tree) {
      g.err(`dropping ${sha} ${subject(c.msg)} -- patch contents already upstream\n`);
      continue;
    }
    save(g, c.msg, [repo.tip!], { author: c.author, why: `rebase (${how}): ${subject(c.msg)}` });
    if (how === 'reword') {
      const at = repo.tip!;
      g.sh.open = {
        path: 'COMMIT_EDITMSG',
        text: c.msg,
        save: (t) => {
          const o = repo.commit(at);
          repo.head = at;
          let said = '';
          const h: G = { ...g, out: (y) => void (said += y), err: (y) => void (said += y) };
          save(h, note(t) || o.msg, o.parents, { author: o.author, why: `rebase (reword): ${subject(note(t))}` });
          said += told(h, repo.tip!, true);
          onward(h);
          sync(g.fs, repo, g.top, g.s.user);
          return said;
        },
      };
      return 0;
    }
  }
  const at = repo.tip!;
  repo.doing = undefined;
  if (d.branch) {
    repo.refs.set(`refs/heads/${d.branch}`, at);
    repo.head = `refs/heads/${d.branch}`;
    repo.log.unshift({ sha: at, msg: `rebase (finish): returning to refs/heads/${d.branch}` });
  }
  g.err(`Successfully rebased and updated ${d.branch ? `refs/heads/${d.branch}` : 'detached HEAD'}.\n`);
  return 0;
}
/** The message without the lines that begin with # */
const note = (t: string): string => lines(t).filter((l) => !l.startsWith('#')).join('\n').trim();

function combine(g: G, other: string, name: string, o: { ff?: boolean; only?: boolean; squash?: boolean; msg?: string; stay?: boolean; why?: string }): number {
  const { repo } = g;
  const tip = repo.tip;
  if (!tip) {
    repo.move(other, `initial pull`);
    update(g, repo.files(other), NONE);
    return 0;
  }
  if (repo.has(other, tip)) return g.out('Already up to date.\n'), 0;
  const from = repo.files(tip);
  if (repo.has(tip, other) && o.ff !== false) {
    const r = update(g, repo.files(other), from);
    g.out(`Updating ${repo.short(tip)}..${repo.short(other)}\n`);
    if (r) refuse(g, r, 'merge', 'merge');
    const list = changes(repo, from, repo.files(other));
    g.out(`Fast-forward\n${o.squash ? 'Squash commit -- not updating HEAD\n' : ''}${stat(repo, list)}${summary(list)}`);
    if (!o.squash) repo.move(other, `${o.why ?? `merge ${name}`}: Fast-forward`);
    return 0;
  }
  if (o.only) {
    g.err('hint: Diverging branches can\'t be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nhint:\nhint: Disable this message with "git config advice.diverging false"\n');
    return fatal(g, 'Not possible to fast-forward, aborting.');
  }
  me(g);
  const base = repo.base(tip, other);
  const j = join3(repo, repo.files(base), from, repo.files(other), 'HEAD', name);
  lay(g, j, 'merge');
  g.out(j.said);
  if (j.conflicts.size) {
    if (!o.squash) repo.doing = { kind: 'merge', other, name, msg: `${o.msg ?? ''}\n\n# Conflicts:\n${[...j.conflicts.keys()].map((p) => `#\t${p}\n`).join('')}` };
    g.out('Automatic merge failed; fix conflicts and then commit the result.\n');
    return 1;
  }
  if (o.squash) return g.out('Squash commit -- not updating HEAD\nAutomatic merge went well; stopped before committing as requested\n'), 0;
  if (o.stay) {
    repo.doing = { kind: 'merge', other, name, msg: o.msg ?? '' };
    return g.out('Automatic merge went well; stopped before committing as requested\n'), 0;
  }
  save(g, o.msg ?? '', [tip, other], { why: `${o.why ?? `merge ${name}`}: Merge made by the 'ort' strategy.` });
  const list = changes(repo, from, repo.files(repo.tip));
  g.out(`Merge made by the 'ort' strategy.\n${stat(repo, list)}${summary(list)}`);
  return 0;
}
const mergeName = (g: G, what: string, kind = 'branch'): string => `Merge ${kind} '${what}'${g.repo.branch && !['main', 'master'].includes(g.repo.branch) ? ` into ${g.repo.branch}` : ''}`;

/** Goes to another commit or branch, and says so. */
function go(g: G, name: string, o: { make?: boolean; force?: boolean; detach?: boolean; how: 'switch' | 'checkout'; from?: string }): number {
  const { repo } = g;
  const old = repo.tip;
  const was = repo.branch;
  let ref = `refs/heads/${name}`;
  if (o.make) {
    if (!free(name)) return fatal(g, `'${name}' is not a valid branch name`);
    if (repo.refs.has(ref) && !o.force) return fatal(g, `a branch named '${name}' already exists`);
    const at = o.from ? repo.find(o.from) : old;
    if (o.from && !at) return fatal(g, o.how === 'switch' ? `invalid reference: ${o.from}` : `'${o.from}' is not a commit and a branch '${name}' cannot be created from it`);
    if (at) {
      const r = update(g, repo.files(at), repo.files(old));
      if (r) refuse(g, r, 'checkout', 'switch branches');
      repo.refs.set(ref, at);
    }
    repo.head = ref;
    if (at) repo.log.unshift({ sha: at, msg: `checkout: moving from ${was ?? old ?? 'main'} to ${name}` });
    if (o.from && repo.refs.has(`refs/remotes/${o.from}`)) (follow(repo, name, o.from), g.out(`branch '${name}' set up to track '${o.from}'.\n`));
    g.err(`Switched to a new branch '${name}'\n`);
    return 0;
  }
  if (name === '-') {
    const m = repo.log.map((l) => /^checkout: moving from (\S+) to /.exec(l.msg)?.[1]).find(Boolean);
    if (!m || !repo.find(m)) return fatal(g, 'invalid reference: @{-1}');
    name = m;
    ref = `refs/heads/${name}`;
  }
  const branch = repo.refs.has(ref) && !o.detach;
  if (!branch && !o.detach && !repo.find(name)) {
    const far = [...repo.refs.keys()].find((r) => new RegExp(`^refs/remotes/[^/]+/${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`).test(r));
    if (far) return go(g, name, { ...o, make: true, from: far.slice(13) });
    if (o.how === 'switch') return fatal(g, `invalid reference: ${name}`);
    g.err(`error: pathspec '${name}' did not match any file(s) known to git\n`);
    return 1;
  }
  const sha = branch ? repo.refs.get(ref)! : repo.need(name);
  if (!branch && !o.detach && o.how === 'switch') return fatal(g, `a branch is expected, got ${repo.refs.has(`refs/tags/${name}`) ? 'tag' : repo.refs.has(`refs/remotes/${name}`) ? 'remote branch' : 'commit'} '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`);
  if (o.how === 'switch' && repo.doing && !o.force) return fatal(g, `cannot switch branch while ${{ merge: 'merging', rebase: 'rebasing', 'cherry-pick': 'cherry-picking', revert: 'reverting' }[repo.doing.kind]}\nConsider "git ${repo.doing.kind} --quit" or "git worktree add".`);
  if (repo.conflicts.size && !o.force) {
    g.err(`${[...repo.conflicts.keys()].map((p) => `${p}: needs merge\n`).join('')}error: you need to resolve your current index first\n`);
    return 1;
  }
  if (branch && was === name) {
    g.err(`Already on '${name}'\n`);
    g.out(tracking(repo));
    return 0;
  }
  const r = update(g, repo.files(sha), repo.files(old), o.force);
  if (r) refuse(g, r, 'checkout', 'switch branches');
  if (o.force) repo.conflicts.clear();
  repo.log.unshift({ sha, msg: `checkout: moving from ${was ?? old} to ${name}` });
  const left = !was && old ? repo.walk([old], [...repo.refs.values(), sha]) : [];
  repo.head = branch ? ref : sha;
  const disk = onDisk(g);
  const open = new Map<string, string>();
  for (const c of [...changes(repo, repo.files(sha), repo.index, false), ...changes(repo, repo.index, tracked(g, disk), false)]) open.set(c.path, !c.a ? 'A' : !c.b ? 'D' : 'M');
  g.out([...open].sort().map(([p, k]) => `${k}\t${p}\n`).join(''));
  if (!was && old && old !== sha) {
    if (left.length) g.err(`Warning: you are leaving ${left.length} commit${left.length === 1 ? '' : 's'} behind, not connected to\nany of your branches:\n\n${left.slice(0, 4).map((k) => `  ${repo.short(k)} ${subject(repo.commit(k).msg)}\n`).join('')}\nIf you want to keep ${left.length === 1 ? 'it' : 'them'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${repo.short(old)}\n\n`);
    else g.err(`Previous HEAD position was ${repo.short(old)} ${subject(repo.commit(old).msg)}\n`);
  }
  if (branch) {
    g.err(`Switched to branch '${name}'\n`);
    g.out(tracking(repo));
  } else {
    if (was && o.how === 'checkout') g.err(`Note: switching to '${name}'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n\nIf you want to create a new branch to retain commits you create, you may\ndo so (now or later) by using -c with the switch command. Example:\n\n  git switch -c <new-branch-name>\n\nOr undo this operation with:\n\n  git switch -\n\nTurn off this advice by setting config variable advice.detachedHead to false\n\n`);
    g.err(`HEAD is now at ${repo.short(sha)} ${subject(repo.commit(sha).msg)}\n`);
  }
  return 0;
}
const follow = (repo: Repo, branch: string, up: string): void => {
  const i = up.indexOf('/');
  repo.config.set(`branch.${branch}.remote`, up.slice(0, i));
  repo.config.set(`branch.${branch}.merge`, `refs/heads/${up.slice(i + 1)}`);
};

/* -------------------------------------------------------- the server */

const far = (g: { fs: Files; repo?: Repo }, url: string): Repo | undefined => hub(g.fs).get(url.replace(/^git@([^:]+):/, 'https://$1/').replace(/\.git$/, '').replace(/\/$/, ''));
const lost = (g: G | { err: (t: string) => void }, url: string): never => {
  g.err(`remote: Repository not found.\nfatal: repository '${url}/' not found\n`);
  throw new Stop(128);
};
function fetch(g: G, name: string, quiet = false): Repo {
  const { repo } = g;
  const url = repo.config.get(`remote.${name}.url`);
  if (!url) {
    g.err(`fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.\n`);
    throw new Stop(128);
  }
  const there = far(g, url) ?? lost(g, url);
  const rows: string[] = [];
  const news = there.heads().filter((b) => repo.refs.get(`refs/remotes/${name}/${b}`) !== there.refs.get(`refs/heads/${b}`));
  const w = Math.max(10, ...there.heads().map((b) => b.length));
  for (const b of news) {
    const [old, now] = [repo.refs.get(`refs/remotes/${name}/${b}`), there.refs.get(`refs/heads/${b}`)!];
    there.share(repo, [now]);
    repo.refs.set(`refs/remotes/${name}/${b}`, now);
    const force = old && !repo.has(old, now);
    rows.push(old ? ` ${force ? '+' : ' '} ${repo.short(old)}${force ? '...' : '..'}${repo.short(now)}  ${b.padEnd(w)} -> ${name}/${b}${force ? '  (forced update)' : ''}` : ` * [new branch]      ${b.padEnd(w)} -> ${name}/${b}`);
  }
  for (const [r, sha] of there.refs) {
    if (!r.startsWith('refs/tags/') || repo.refs.has(r)) continue;
    const o = there.objects.get(sha);
    if (!repo.objects.has(o?.t === 'tag' ? o.object : sha)) continue;
    there.share(repo, [sha]);
    repo.refs.set(r, sha);
    rows.push(` * [new tag]         ${r.slice(10).padEnd(w)} -> ${r.slice(10)}`);
  }
  if (rows.length && !quiet) g.err(`From ${url.replace(/\.git$/, '')}\n${rows.join('\n')}\n`);
  return there;
}

/* ------------------------------------------------------- the commands */

type Command = (g: G) => number | void;
const C: Record<string, Command> = {
  status(g) {
    const f = flags(g);
    g.out(f.has('-s', '--short', '--porcelain') ? short(g, f.has('-b', '--branch')) : status(g));
  },
  add(g) {
    const { repo } = g;
    const f = flags(g);
    const all = f.has('-A', '--all', '-u', '--update');
    const list = [...f.rest, ...(f.paths ?? [])];
    if (f.has('-p', '--patch')) return g.err('Not in here: git add -p asks about every single change, and wants to be typed in a real terminal.\n'), 1;
    if (!list.length && !all) return g.err("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?\nhint: Turn this message off by running\nhint: \"git config advice.addEmptyPathspec false\"\n"), 0;
    const disk = onDisk(g);
    const no = ignorer(g.fs, g.top || '/');
    const known = [...new Set([...disk.keys(), ...repo.index.keys(), ...repo.conflicts.keys()])];
    const todo: string[] = [];
    const bad: string[] = [];
    for (const [i, want] of (list.length ? names(g, list) : ['']).entries()) {
      const hit = meant(known, want);
      const ok = hit.filter((p) => repo.index.has(p) || repo.conflicts.has(p) || f.has('-f', '--force') || !no(p, false));
      if (!hit.length && want !== '' && !(g.fs.is(`${g.top}/${want}`, 'dir') && !/[*?]/.test(want))) return fatal(g, `pathspec '${list[i]}' did not match any files`);
      if (hit.length && !ok.length && want !== '') bad.push(list[i]!);
      todo.push(...ok);
    }
    for (const p of todo) {
      if (f.has('-u', '--update') && !repo.index.has(p)) continue;
      const w = disk.get(p);
      repo.conflicts.delete(p);
      if (w) repo.index.set(p, { mode: w.mode, sha: repo.blob(repo.text(w.sha)) });
      else repo.index.delete(p);
    }
    repo.index = new Map([...repo.index].sort(([a], [b]) => (a < b ? -1 : 1)));
    if (bad.length) return g.err(`The following paths are ignored by one of your .gitignore files:\n${bad.join('\n')}\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: "git config advice.addIgnoredFile false"\n`), 1;
    return 0;
  },
  commit(g) {
    const { repo } = g;
    const f = flags(g, ['-m', '--message', '-F', '--author', '--date', '-C', '--fixup']);
    if (f.has('-a', '--all')) C.add!({ ...g, a: ['-u'] });
    if (repo.conflicts.size) {
      g.err(`error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n`);
      g.out([...repo.conflicts.keys()].map((p) => `U\t${p}\n`).join(''));
      return 128;
    }
    const paths = [...f.rest, ...(f.paths ?? [])];
    if (paths.length) C.add!({ ...g, a: paths });
    const tip = repo.tip;
    const amend = f.has('--amend');
    if (amend && !tip) return fatal(g, 'You have nothing to amend.');
    const old = amend ? repo.commit(tip!) : undefined;
    const d = repo.doing;
    if (d?.kind === 'rebase') return C.rebase!({ ...g, a: ['--continue'] });
    if (old?.parents.length === 1 && !f.has('--allow-empty') && repo.tree(repo.index) === repo.commit(old.parents[0]!).tree) return g.err('You asked to amend the most recent commit, but doing so would make\nit empty. You can repeat your command with --allow-empty, or you can\nremove the commit entirely with "git reset HEAD^".\n'), g.out(`On branch ${repo.branch}\nNo changes\n`), 1;
    const same = tip ? repo.tree(repo.index) === repo.commit(tip).tree : repo.index.size === 0;
    if (same && !amend && !f.has('--allow-empty') && d?.kind !== 'merge') return g.out(status(g)), 1;
    const given = f.get('-m', '--message') ?? (f.has('--fixup') ? `fixup! ${subject(repo.commit(repo.need(f.get('--fixup')!)).msg)}` : f.has('-F') ? g.fs.read(g.fs.abs(f.get('-F')!, g.s.cwd), g.s.user) : undefined);
    const who = f.get('--author');
    const a = who ? /^(.*?)\s*<(.*)>$/.exec(who) : null;
    const finish = (h: G, msg: string): number => {
      if (!msg.trim()) return h.err('Aborting commit due to empty commit message.\n'), 1;
      h.fs.write(`${h.top}/.git/COMMIT_EDITMSG`, `${msg.trimEnd()}\n`).user = h.s.user;
      const w = me(h);
      const author = a ? { name: a[1]!, mail: a[2]!, at: w.at } : amend && !f.has('--reset-author') ? old!.author : d && d.kind !== 'merge' ? d.author : undefined;
      if (amend) {
        const back = repo.log[0];
        void back;
        save(h, msg, old!.parents, { author, why: `commit (amend): ${subject(msg)}` });
      } else save(h, msg, tip ? [tip, ...(d?.kind === 'merge' ? [d.other] : [])] : [], { author, why: d?.kind === 'merge' ? `commit (merge): ${subject(msg)}` : d ? `commit (${d.kind}): ${subject(msg)}` : undefined });
      repo.doing = undefined;
      if (!f.has('-q', '--quiet')) h.out(told(h, repo.tip!, amend));
      return 0;
    };
    const ready = given ?? (f.has('--no-edit') ? (old?.msg ?? d?.msg ?? '') : undefined);
    if (ready !== undefined) return finish(g, ready);
    me(g);
    const text = `${old?.msg ?? (d?.msg ? `${d.msg}\n` : '\n')}\n# Please enter the commit message for your changes. Lines starting\n# with '#' will be ignored, and an empty message aborts the commit.\n#\n${lines(status(g)).map((l) => (l ? `# ${l}`.replace(/^# \t/, '#\t') : '#')).join('\n')}\n`;
    g.sh.open = {
      path: 'COMMIT_EDITMSG',
      text,
      save: (t) => {
        let said = '';
        const h: G = { ...g, out: (y) => void (said += y), err: (y) => void (said += y) };
        finish(h, note(t));
        sync(g.fs, repo, g.top, g.s.user);
        return said;
      },
    };
    return 0;
  },
  log(g) {
    const { repo } = g;
    const f = flags(g, ['-n', '--max-count', '--author', '--since', '--after', '--until', '--before', '--grep', '--format', '--date', '-S', '-G', '-L']);
    const tty = g.x.io.tty || f.has('--decorate');
    if (!repo.tip && !f.rest.length) return fatal(g, `your current branch '${repo.branch}' does not have any commits yet`);
    const [from, not]: [string[], string[]] = [[], []];
    const paths = [...(f.paths ?? [])];
    for (const r of f.rest) {
      const m = /^(.*?)\.\.(\.?)(.*)$/.exec(r);
      if (m) {
        const [a, b] = [repo.need(m[1] || 'HEAD'), repo.need(m[3] || 'HEAD')];
        if (m[2]) (from.push(a, b), not.push(repo.base(a, b) ?? a));
        else (from.push(b), not.push(a));
      } else if (r.startsWith('^')) not.push(repo.need(r.slice(1)));
      else if (!repo.find(r) && (g.fs.is(g.fs.abs(r, g.s.cwd)) || meant(repo.files(repo.tip).keys(), names(g, [r])[0]!).length)) paths.push(r);
      else from.push(repo.need(r));
    }
    if (f.has('--all')) from.push(...[...repo.refs.values()].map((s) => repo.need(s)), ...(repo.tip ? [repo.tip] : []), ...(repo.stash[0] ? [repo.stash[0].sha] : []));
    if (f.has('--branches')) from.push(...repo.heads().map((b) => repo.refs.get(`refs/heads/${b}`)!));
    if (!from.length) from.push(repo.tip!);
    let list = repo.walk(from, not, f.has('--graph', '--topo-order'));
    const want = names(g, paths);
    const touched = (s: string) => changes(repo, repo.files(repo.commit(s).parents[0]), repo.files(s), false).filter((c) => !want.length || want.some((w) => meant([c.path], w).length));
    if (want.length) list = list.filter((s) => repo.commit(s).parents.length < 2 && touched(s).length);
    const time = (t: string): number => {
      const m = /^(\d+)[. ](second|minute|hour|day|week|month|year)s?([. ]ago)?$/.exec(t);
      if (m) return g.fs.now() - Number(m[1]) * { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 }[m[2]!]!;
      if (t === 'yesterday') return g.fs.now() - 86400;
      const n = Date.parse(`${t.replace(' ', 'T')}${t.length <= 10 ? 'T00:00:00' : ''}+08:00`) / 1000;
      return Number.isNaN(n) ? g.fs.now() : n;
    };
    const [since, until] = [f.get('--since', '--after'), f.get('--until', '--before')];
    list = list.filter((s) => {
      const c = repo.commit(s);
      return (
        (!f.has('--author') || new RegExp(f.get('--author')!).test(`${c.author.name} <${c.author.mail}>`)) &&
        (!f.has('--grep') || new RegExp(f.get('--grep')!, f.has('-i') ? 'i' : '').test(c.msg)) &&
        (!since || c.committer.at >= time(since)) &&
        (!until || c.committer.at <= time(until)) &&
        (!f.has('--merges') || c.parents.length > 1) &&
        (!f.has('--no-merges') || c.parents.length < 2) &&
        (!f.has('-S') || touched(s).some((d) => (d.a ? repo.text(d.a.sha).split(f.get('-S')!).length : 1) !== (d.b ? repo.text(d.b.sha).split(f.get('-S')!).length : 1)))
      );
    });
    if (f.has('--first-parent')) {
      const line: string[] = [];
      for (let s: string | undefined = from[0]; s; s = repo.commit(s).parents[0]) line.push(s);
      list = line.filter((s) => list.includes(s));
    }
    const n = f.get('-n', '--max-count');
    const shown = new Set(list);
    if (n !== undefined) list = list.slice(0, Number(n));
    if (f.has('--reverse')) list.reverse();
    const how = f.get('--format', '--pretty');
    const one = f.has('--oneline') || how === 'oneline';
    const own = how && !['oneline', 'short', 'medium', 'full', 'fuller'].includes(how) ? how.replace(/^(t?format):/, '') : undefined;
    const joined = how?.startsWith('format:');
    const graph = f.has('--graph') ? new GitGraph() : undefined;
    const details = (s: string): string => {
      const c = repo.commit(s);
      if (c.parents.length > 1 && !f.has('-m', '--first-parent')) return '';
      const d = changes(repo, repo.files(c.parents[0]), repo.files(s)).filter((k) => !want.length || want.some((w) => meant([k.path], w).length));
      if (f.has('--stat')) return stat(repo, d);
      if (f.has('--name-only')) return d.map((k) => `${k.path}\n`).join('');
      if (f.has('--name-status')) return d.map((k) => `${k.from ? `R${String(k.same).padStart(3, '0')}\t${k.from}` : !k.a ? 'A' : !k.b ? 'D' : 'M'}\t${k.path}\n`).join('');
      if (f.has('-p', '--patch', '-u')) return d.map((k) => patch(repo, k)).join('');
      return '';
    };
    // Parents that are not shown themselves: the next ones that are.
    const visible = (s: string): string[] => {
      const out: string[] = [];
      const todo = [...repo.commit(s).parents];
      const seen = new Set<string>();
      while (todo.length) {
        const p = todo.shift()!;
        if (seen.has(p)) continue;
        seen.add(p);
        if (shown.has(p)) out.push(p);
        else if (want.length || f.has('--author', '--grep')) todo.unshift(...repo.commit(p).parents);
      }
      return [...new Set(out)];
    };
    list.forEach((s, i) => {
      const extra = details(s);
      const t = own !== undefined ? `${form(g, s, own, f.get('--date'))}\n` : head(g, s, tty, f.get('--date'), one);
      const below = extra ? `${one || own !== undefined ? '' : '\n'}${extra}` : '';
      if (!graph) {
        g.out((i && !one && own === undefined ? '\n' : '') + (joined && i === list.length - 1 && !below ? t.slice(0, -1) : t) + below);
        return;
      }
      const plain = one || own !== undefined;
      graph.next(s, visible(s));
      const text = lines(t);
      let k = 0;
      for (;;) {
        const [l, star] = graph.line();
        if (star) {
          g.out(`${l}${text[k++]}\n`);
          break;
        }
        g.out(`${l}\n`);
      }
      while (k < text.length) g.out(`${graph.line()[0]}${text[k++]}\n`);
      while (!graph.finished) g.out(`${graph.line()[0]}\n`);
      for (const l of lines(below)) g.out(`${graph.line()[0]}${l}\n`);
      if (!plain && i < list.length - 1) g.out(`${graph.line()[0]}\n`);
    });
    return 0;
  },
  show(g) {
    const { repo } = g;
    const f = flags(g, ['--format', '--date']);
    for (const r of f.rest.length ? f.rest : ['HEAD']) {
      const m = /^([^:]*):(.+)$/.exec(r);
      if (m) {
        const files = m[1] ? repo.files(repo.need(m[1])) : repo.index;
        const p = m[2]!.replace(/^\.\//, g.here ? `${g.here}/` : '');
        const e = files.get(p);
        if (!e) return fatal(g, `path '${p}' does not exist in '${m[1] || 'the index'}'`);
        g.out(repo.text(e.sha));
        continue;
      }
      const sha = repo.find(r);
      const o = sha ? repo.objects.get(sha) : undefined;
      if (o?.t === 'blob') {
        g.out(o.data);
        continue;
      }
      if (o?.t === 'tag') g.out(`tag ${o.tag}\nTagger: ${o.tagger.name} <${o.tagger.mail}>\nDate:   ${day(o.tagger.at)}\n\n${o.msg}\n`);
      const s = repo.need(r);
      const c = repo.commit(s);
      const how = f.get('--format', '--pretty')?.replace(/^(t?format):/, '');
      g.out(how === '' ? '' : how !== undefined && how !== 'oneline' ? `${form(g, s, how, f.get('--date'))}\n` : head(g, s, g.x.io.tty, f.get('--date'), f.has('--oneline') || how === 'oneline'));
      if (c.parents.length > 1 || f.has('-s', '--no-patch')) continue;
      const d = changes(repo, repo.files(c.parents[0]), repo.files(s));
      const gap = f.has('--oneline') || how === '' || how === 'oneline' ? '' : '\n';
      if (d.length) g.out(gap + (f.has('--stat') ? stat(repo, d) : f.has('--name-only') ? d.map((k) => `${k.path}\n`).join('') : d.map((k) => patch(repo, k)).join('')));
    }
    return 0;
  },
  diff(g) {
    const { repo } = g;
    const f = flags(g, ['-U', '--unified']);
    const revs: string[] = [];
    const paths = [...(f.paths ?? [])];
    for (const r of f.rest) {
      const m = /^(.*?)\.\.(\.?)(.*)$/.exec(r);
      if (m) {
        const [a, b] = [repo.need(m[1] || 'HEAD'), repo.need(m[3] || 'HEAD')];
        revs.push(m[2] ? (repo.base(a, b) ?? a) : a, b);
      } else if (!paths.length && repo.find(r)) revs.push(repo.need(r));
      else if (g.fs.is(g.fs.abs(r, g.s.cwd)) || repo.index.has(names(g, [r])[0]!)) paths.push(r);
      else repo.need(r);
    }
    const disk = onDisk(g);
    const cached = f.has('--staged', '--cached');
    let [a, b]: [Tree, Tree] = revs.length === 2 ? [repo.files(revs[0]), repo.files(revs[1])] : revs.length === 1 ? [repo.files(revs[0]), cached ? repo.index : tracked(g, disk)] : cached ? [repo.files(repo.tip), repo.index] : [repo.index, tracked(g, disk)];
    let front = '';
    if (!revs.length && repo.conflicts.size) for (const [p, c] of repo.conflicts) front += cached ? `* Unmerged path ${p}\n` : c.ours && c.theirs && disk.has(p) ? woven(repo, p, c.ours, c.theirs, disk.get(p)!) : `* Unmerged path ${p}\n`;
    if (cached && repo.conflicts.size) a = new Map([...a].filter(([p]) => !repo.conflicts.has(p)));
    let list = changes(repo, a, b, revs.length > 0 || cached);
    const want = names(g, paths);
    if (want.length) list = list.filter((c) => want.some((w) => meant([c.path], w).length));
    g.out(front);
    if (f.has('--stat')) g.out(stat(repo, list));
    else if (f.has('--shortstat')) g.out(lines(stat(repo, list)).slice(-1).map((l) => `${l}\n`).join(''));
    else if (f.has('--name-only')) g.out(list.map((c) => `${c.path}\n`).join(''));
    else if (f.has('--name-status')) g.out(list.map((c) => `${c.from ? `R${String(c.same).padStart(3, '0')}\t${c.from}` : !c.a ? 'A' : !c.b ? 'D' : 'M'}\t${c.path}\n`).join(''));
    else if (!f.has('--quiet')) g.out(list.map((c) => patch(repo, c)).join(''));
    return f.has('--quiet', '--exit-code') && list.length ? 1 : 0;
  },
  restore(g) {
    const { repo } = g;
    const f = flags(g, ['--source']);
    // -s wants a value, but -S is something else.
    const i = g.a.indexOf('-s');
    const source = f.get('--source') ?? (i >= 0 ? g.a[i + 1] : undefined);
    const list = [...f.rest, ...(f.paths ?? [])].filter((x) => !(i >= 0 && x === g.a[i + 1]));
    if (!list.length) return fatal(g, 'you must specify path(s) to restore');
    const staged = f.has('--staged', '-S');
    const tree = source ? repo.files(repo.need(source)) : staged ? repo.files(repo.tip) : repo.index;
    if (staged && !repo.tip && !source) return fatal(g, 'could not resolve HEAD');
    for (const [k, want] of names(g, list).entries()) {
      const hit = meant(new Set([...tree.keys(), ...repo.index.keys(), ...repo.conflicts.keys()]), want);
      if (!hit.length && !(want === '' && !repo.index.size)) return g.err(`error: pathspec '${list[k]}' did not match any file(s) known to git\n`), 1;
      for (const p of hit) {
        if (repo.conflicts.has(p) && !staged) {
          const c = repo.conflicts.get(p)!;
          const side = f.has('--ours') ? c.ours : f.has('--theirs') ? c.theirs : undefined;
          if (!side) return g.err(`error: path '${p}' is unmerged\n`), 1;
          put(g, p, side);
          continue;
        }
        const e = tree.get(p);
        if (staged) (repo.conflicts.delete(p), e ? repo.index.set(p, e) : repo.index.delete(p));
        if (!staged || f.has('--worktree', '-W')) put(g, p, e);
      }
    }
    repo.index = new Map([...repo.index].sort(([a], [b]) => (a < b ? -1 : 1)));
    return 0;
  },
  switch(g) {
    const f = flags(g, ['-c', '-C', '--create']);
    const name = f.get('-c', '-C', '--create');
    if (name !== undefined) return go(g, name, { make: true, force: f.has('-C'), how: 'switch', from: f.rest[0] });
    const to = f.rest[0] ?? (g.a.includes('-') ? '-' : undefined);
    if (to === undefined) return fatal(g, 'missing branch or commit argument');
    return go(g, to, { how: 'switch', detach: f.has('--detach', '-d'), force: f.has('-f', '--force', '--discard-changes') });
  },
  checkout(g) {
    const { repo } = g;
    const f = flags(g, ['-b', '-B']);
    const name = f.get('-b', '-B');
    if (name !== undefined) return go(g, name, { make: true, force: f.has('-B'), how: 'checkout', from: f.rest[0] });
    const first = f.rest[0] ?? (g.a.includes('-') ? '-' : undefined);
    const paths = f.paths ?? (first && (f.rest.length > 1 || (!repo.find(first) && first !== '-')) ? f.rest.slice(repo.find(first) ? 1 : 0) : undefined);
    const rev = first && first !== '-' && repo.find(first) ? first : undefined;
    if (paths?.length) {
      const known = meant(new Set([...repo.index.keys(), ...repo.conflicts.keys(), ...(rev ? repo.files(repo.need(rev)).keys() : [])]), names(g, [paths[0]!])[0]!);
      if (!known.length) {
        if (!f.paths && f.rest.length === 1) return go(g, first!, { how: 'checkout' });
        return g.err(`error: pathspec '${paths[0]}' did not match any file(s) known to git\n`), 1;
      }
      const disk = onDisk(g);
      const from = rev ? repo.files(repo.need(rev)) : repo.index;
      const n = known.filter((p) => repo.conflicts.has(p) || disk.get(p)?.sha !== from.get(p)?.sha).length;
      const code = C.restore!({ ...g, a: [...(rev ? ['--source', rev, '--staged', '--worktree'] : []), ...(f.has('--ours') ? ['--ours'] : f.has('--theirs') ? ['--theirs'] : []), '--', ...paths] });
      if (!code && !f.paths) g.err(`Updated ${n} path${n === 1 ? '' : 's'} from ${rev ? repo.short(repo.need(rev)) : 'the index'}\n`);
      return code;
    }
    if (!first) return g.out(short(g, false).replace(/^\?\?.*\n/gm, '').replace(/^ ?(\w) ?/gm, '$1\t')), 0;
    return go(g, first, { how: 'checkout', detach: f.has('--detach'), force: f.has('-f', '--force') });
  },
  branch(g) {
    const { repo } = g;
    const f = flags(g, ['-u', '--set-upstream-to', '--contains', '--sort']);
    const cur = repo.branch;
    const [a, b] = f.rest;
    if (f.has('--show-current')) return g.out(cur ? `${cur}\n` : ''), 0;
    if (f.has('-u', '--set-upstream-to')) {
      const up = f.get('-u', '--set-upstream-to')!;
      if (!repo.refs.has(`refs/remotes/${up}`)) return fatal(g, `the requested upstream branch '${up}' does not exist`);
      follow(repo, a ?? cur!, up);
      return g.out(`branch '${a ?? cur}' set up to track '${up}'.\n`), 0;
    }
    if (f.has('-d', '-D', '--delete')) {
      let code = 0;
      for (const n of f.rest) {
        const r = f.has('-r') ? `refs/remotes/${n}` : `refs/heads/${n}`;
        const sha = repo.refs.get(r);
        if (!sha) (g.err(`error: branch '${n}' not found\n`), (code = 1));
        else if (n === cur && !f.has('-r')) (g.err(`error: cannot delete branch '${n}' used by worktree at '${g.top}'\n`), (code = 1));
        else if (!f.has('-D') && !f.has('-f') && !f.has('-r') && !repo.has(sha, repo.refs.get(`refs/remotes/${repo.upstream(n)}`) ?? repo.tip!)) (g.err(`error: the branch '${n}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${n}'\n`), (code = 1));
        else {
          repo.refs.delete(r);
          repo.config.delete(`branch.${n}.remote`);
          repo.config.delete(`branch.${n}.merge`);
          g.out(`Deleted ${f.has('-r') ? 'remote-tracking ' : ''}branch ${n} (was ${repo.short(sha)}).\n`);
        }
      }
      return code;
    }
    if (f.has('-m', '-M', '--move')) {
      const [from, to] = b ? [a!, b] : [cur!, a!];
      if (!to || !free(to)) return fatal(g, `'${to}' is not a valid branch name`);
      if (repo.refs.has(`refs/heads/${to}`) && !f.has('-M') && from !== to) return fatal(g, `a branch named '${to}' already exists`);
      const sha = repo.refs.get(`refs/heads/${from}`);
      if (!sha && from !== cur) return fatal(g, `no branch named '${from}'`);
      repo.refs.delete(`refs/heads/${from}`);
      if (sha) repo.refs.set(`refs/heads/${to}`, sha);
      if (from === cur) repo.head = `refs/heads/${to}`;
      for (const k of ['remote', 'merge']) {
        const v = repo.config.get(`branch.${from}.${k}`);
        if (v) (repo.config.delete(`branch.${from}.${k}`), repo.config.set(`branch.${to}.${k}`, v));
      }
      return 0;
    }
    if (a && !f.has('--list', '-l', '--contains', '--merged', '--no-merged')) {
      if (!free(a)) return fatal(g, `'${a}' is not a valid branch name`);
      if (repo.refs.has(`refs/heads/${a}`) && !f.has('-f')) return fatal(g, `a branch named '${a}' already exists`);
      if (!b && !repo.tip) return fatal(g, `not a valid object name: '${cur}'`);
      if (b && !repo.find(b)) return fatal(g, `not a valid object name: '${b}'`);
      repo.refs.set(`refs/heads/${a}`, repo.need(b ?? 'HEAD'));
      if (b && repo.refs.has(`refs/remotes/${b}`)) (follow(repo, a, b), g.out(`branch '${a}' set up to track '${b}'.\n`));
      return 0;
    }
    type Row = [mark: string, name: string, sha: string, up: string];
    const rows: Row[] = [];
    if (!cur && !f.has('-r')) rows.push(['* ', repo.doing?.kind === 'rebase' ? `(no branch, rebasing ${repo.doing.branch})` : `(HEAD detached at ${repo.short(repo.tip!)})`, repo.tip!, '']);
    const tip = repo.tip;
    const wanted = (sha: string) => (!f.has('--merged') || repo.has(sha, a ? repo.need(a) : tip!)) && (!f.has('--no-merged') || !repo.has(sha, a ? repo.need(a) : tip!)) && (!f.has('--contains') || repo.has(repo.need(f.get('--contains')!), sha));
    if (!f.has('-r'))
      for (const n of repo.heads()) {
        const sha = repo.refs.get(`refs/heads/${n}`)!;
        const t = ahead(repo, n);
        const more = t ? [t[1] && `ahead ${t[1]}`, t[2] && `behind ${t[2]}`].filter(Boolean).join(', ') : '';
        if (wanted(sha)) rows.push([n === cur ? '* ' : '  ', n, sha, f.has('-v') && g.a.some((x) => /^-\w*vv/.test(x)) ? (t ? `[${t[0]}${more ? `: ${more}` : ''}] ` : '') : more ? `[${more}] ` : '']);
      }
    if (f.has('-a', '-r', '--all')) for (const [r, sha] of [...repo.refs, ...[...repo.links].map(([l, to]) => [`${l} -> ${to.slice(13)}`, repo.refs.get(to) ?? ''] as [string, string])].filter(([k, v]) => k.startsWith('refs/remotes/') && v).sort()) rows.push(['  ', (f.has('-r') ? '' : 'remotes/') + r.slice(13), sha, '']);
    if (f.has('--list', '-l') && a) rows.splice(0, rows.length, ...rows.filter((r) => f.rest.some((w) => new RegExp(`^${w.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`).test(r[1]))));
    const w = Math.max(0, ...rows.map((r) => r[1].length));
    for (const [m, n, sha, up] of rows) g.out(f.has('-v') ? `${m}${n.padEnd(w)} ${repo.short(sha)} ${up}${subject(repo.commit(sha).msg)}\n` : `${m}${n}\n`);
    return 0;
  },
  merge(g) {
    const { repo } = g;
    const f = flags(g, ['-m', '--message', '-s', '-X']);
    if (f.has('--abort', '--quit')) {
      if (repo.doing?.kind !== 'merge') return fatal(g, 'There is no merge to abort (MERGE_HEAD missing).');
      repo.doing = undefined;
      return reset(g, repo.tip!, true), 0;
    }
    if (f.has('--continue')) {
      if (repo.doing?.kind !== 'merge') return fatal(g, 'There is no merge in progress (MERGE_HEAD missing).');
      repo.doing.msg = note(repo.doing.msg);
      return C.commit!({ ...g, a: ['--no-edit'] });
    }
    if (repo.doing?.kind === 'merge') {
      if (repo.conflicts.size) g.err('error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use \'git add/rm <file>\'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n');
      else g.err('fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.\n');
      return 128;
    }
    const name = f.rest[0] ?? (repo.branch ? repo.upstream(repo.branch) : undefined);
    if (!name) return fatal(g, `No remote for the current branch.`);
    if (!repo.find(name)) return g.err(`merge: ${name} - not something we can merge\n`), 1;
    const kind = repo.refs.has(`refs/heads/${name}`) ? 'branch' : repo.refs.has(`refs/remotes/${name}`) ? 'remote-tracking branch' : repo.refs.has(`refs/tags/${name}`) ? 'tag' : 'commit';
    return combine(g, repo.need(name), name, { ff: f.has('--no-ff') ? false : undefined, only: f.has('--ff-only'), squash: f.has('--squash'), stay: f.has('--no-commit'), msg: f.get('-m', '--message') ?? mergeName(g, name, kind) });
  },
  rebase(g) {
    const { repo } = g;
    const f = flags(g, ['--onto']);
    const d = repo.doing;
    if (f.has('--abort', '--continue', '--skip')) {
      if (d?.kind !== 'rebase') return fatal(g, 'No rebase in progress?');
      if (f.has('--abort')) {
        repo.head = d.branch ? `refs/heads/${d.branch}` : d.start!;
        repo.doing = undefined;
        reset(g, d.start!, true);
        repo.log.unshift({ sha: d.start!, msg: `rebase (abort): returning to ${repo.head}` });
        return 0;
      }
      if (f.has('--skip')) {
        reset(g, repo.tip!, true);
        return onward(g);
      }
      if (repo.conflicts.size) return g.err(`${[...repo.conflicts.keys()].map((p) => `${p}: needs merge\n`).join('')}You must edit all merge conflicts and then\nmark them as resolved using git add\n`), 1;
      if (repo.tree(repo.index) !== repo.commit(repo.tip!).tree) {
        const squash = d.name === 'squash' || d.name === 'fixup';
        const old = repo.commit(repo.tip!);
        if (squash) repo.head = old.parents[0]!;
        save(g, squash ? old.msg : d.msg, squash ? old.parents : [repo.tip!], { author: squash ? old.author : d.author, why: `rebase (continue): ${subject(d.msg)}` });
        g.out(told(g, repo.tip!, false));
      }
      return onward(g);
    }
    if (d) return fatal(g, `It seems that there is already a ${d.kind} in progress.`);
    const inter = f.has('-i', '--interactive');
    const name = f.rest[0] ?? (repo.branch ? repo.upstream(repo.branch) : undefined);
    if (!name) return g.err(`There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n\n`), 1;
    if (f.rest[1]) go(g, f.rest[1], { how: 'checkout' });
    if (!repo.find(name)) return fatal(g, `invalid upstream '${name}'`);
    clean(g, 'rebase');
    me(g);
    const [tip, up] = [repo.tip!, repo.need(name)];
    const onto = f.has('--onto') ? repo.need(f.get('--onto')!) : up;
    const list = repo.walk([tip], [up]).filter((s) => repo.commit(s).parents.length < 2).reverse();
    if (!inter && onto === up && repo.has(up, tip) && !repo.walk([tip], [up]).some((s) => repo.commit(s).parents.length > 1)) return g.out(`Current branch ${repo.branch ?? 'HEAD'} is up to date.\n`), 0;
    const begin = (h: G, todo: [string, string][]): number => {
      const r = update(h, repo.files(onto), repo.files(tip));
      if (r) refuse(h, r, 'checkout', 'switch branches');
      repo.doing = { kind: 'rebase', other: onto, name: 'pick', msg: '', todo, branch: repo.branch, onto, start: tip };
      repo.head = onto;
      repo.log.unshift({ sha: onto, msg: `rebase (start): checkout ${name}` });
      return onward(h);
    };
    if (!inter) return begin(g, list.map((s) => ['pick', s]));
    const text = `${list.map((s) => `pick ${repo.short(s)} ${subject(repo.commit(s).msg)}`).join('\n')}\n\n# Rebase ${repo.short(up)}..${repo.short(tip)} onto ${repo.short(onto)} (${list.length} command${list.length === 1 ? '' : 's'})\n#\n# Commands:\n# p, pick <commit> = use commit\n# r, reword <commit> = use commit, but edit the commit message\n# s, squash <commit> = use commit, but meld into previous commit\n# f, fixup <commit> = like "squash", but keep only the previous message\n# d, drop <commit> = remove commit\n#\n# These lines can be re-ordered; they are executed from top to bottom.\n# If you remove a line here THAT COMMIT WILL BE LOST.\n`;
    g.sh.open = {
      path: 'git-rebase-todo',
      text,
      save: (t) => {
        let said = '';
        const h: G = { ...g, out: (y) => void (said += y), err: (y) => void (said += y) };
        const all: [string, string][] = [];
        for (const l of lines(t)) {
          const m = /^\s*(p|pick|r|reword|s|squash|f|fixup|d|drop|e|edit)\s+([0-9a-f]{4,40})/.exec(l);
          if (m) all.push([{ p: 'pick', r: 'reword', s: 'squash', f: 'fixup', d: 'drop', e: 'pick', edit: 'pick' }[m[1]!] ?? m[1]!, repo.need(m[2]!)]);
          else if (l.trim() && !l.startsWith('#')) return `error: invalid command '${l.trim().split(' ')[0]}'\n`;
        }
        if (!all.length) return 'error: nothing to do\n';
        if (['squash', 'fixup'].includes(all[0]![0])) return `error: cannot '${all[0]![0]}' without a previous commit\n`;
        try {
          begin(h, all);
        } catch (e) {
          if (!(e instanceof Stop)) throw e;
        }
        sync(g.fs, repo, g.top, g.s.user);
        return said;
      },
    };
    return 0;
  },
  'cherry-pick'(g) {
    return again(g, 'cherry-pick');
  },
  revert(g) {
    return again(g, 'revert');
  },
  reset(g) {
    const { repo } = g;
    const f = flags(g);
    const first = f.rest[0];
    const isRev = first !== undefined && repo.find(first) !== undefined;
    const paths = [...f.rest.slice(isRev ? 1 : 0), ...(f.paths ?? [])];
    if (first !== undefined && !isRev && !f.paths && !g.fs.is(g.fs.abs(first, g.s.cwd)) && !repo.index.has(names(g, [first])[0]!)) repo.need(first);
    const files = (from: Tree) => {
      const disk = onDisk(g);
      const open = changes(repo, repo.index, tracked(g, disk), false);
      void from;
      if (open.length) g.out(`Unstaged changes after reset:\n${open.map((c) => `${c.b ? 'M' : 'D'}\t${c.path}\n`).join('')}`);
    };
    if (paths.length) {
      const t = repo.files(isRev ? repo.need(first!) : repo.tip);
      for (const w of names(g, paths)) for (const p of meant(new Set([...t.keys(), ...repo.index.keys(), ...repo.conflicts.keys()]), w)) (repo.conflicts.delete(p), t.has(p) ? repo.index.set(p, t.get(p)!) : repo.index.delete(p));
      repo.index = new Map([...repo.index].sort(([a], [b]) => (a < b ? -1 : 1)));
      return files(t), 0;
    }
    if (!repo.tip) {
      repo.index = new Map();
      return 0;
    }
    const sha = repo.need(first ?? 'HEAD');
    repo.doing = undefined;
    if (f.has('--hard')) {
      reset(g, sha, true);
      repo.move(sha, `reset: moving to ${first ?? 'HEAD'}`);
      return g.out(`HEAD is now at ${repo.short(sha)} ${subject(repo.commit(sha).msg)}\n`), 0;
    }
    if (f.has('--soft')) return repo.move(sha, `reset: moving to ${first ?? 'HEAD'}`), 0;
    repo.index = repo.files(sha);
    repo.conflicts.clear();
    repo.move(sha, `reset: moving to ${first ?? 'HEAD'}`);
    return files(repo.index), 0;
  },
  rm(g) {
    const { repo } = g;
    const f = flags(g);
    const list = [...f.rest, ...(f.paths ?? [])];
    if (!list.length) return fatal(g, 'No pathspec was given. Which files should I remove?');
    const disk = onDisk(g);
    const hit: string[] = [];
    for (const [i, w] of names(g, list).entries()) {
      const h = meant(new Set([...repo.index.keys(), ...repo.conflicts.keys()]), w);
      if (!h.length) return fatal(g, `pathspec '${list[i]}' did not match any files`);
      if (!f.has('-r') && !h.includes(w) && !/[*?]/.test(w)) return fatal(g, `not removing '${list[i]}' recursively without -r`);
      hit.push(...h);
    }
    const headTree = repo.files(repo.tip);
    const dirty = hit.filter((p) => repo.index.has(p) && disk.has(p) && disk.get(p)!.sha !== repo.index.get(p)!.sha);
    const fresh = hit.filter((p) => repo.index.has(p) && !dirty.includes(p) && headTree.get(p)?.sha !== repo.index.get(p)!.sha);
    if (!f.has('-f', '--force') && !f.has('--cached') && (dirty.length || fresh.length)) {
      if (dirty.length) g.err(`error: the following file${dirty.length > 1 ? 's have' : ' has'} local modifications:\n${dirty.map((p) => `    ${p}\n`).join('')}(use --cached to keep the file, or -f to force removal)\n`);
      if (fresh.length) g.err(`error: the following file${fresh.length > 1 ? 's have' : ' has'} changes staged in the index:\n${fresh.map((p) => `    ${p}\n`).join('')}(use --cached to keep the file, or -f to force removal)\n`);
      return 1;
    }
    for (const p of [...new Set(hit)]) {
      repo.index.delete(p);
      repo.conflicts.delete(p);
      if (!f.has('--cached')) put(g, p, undefined);
      g.out(`rm '${p}'\n`);
    }
    return 0;
  },
  mv(g) {
    const { repo } = g;
    const f = flags(g);
    const [a, b] = names(g, f.rest) as [string, string];
    if (!b && b !== '') return g.err('usage: git mv [-v] [-f] [-n] [-k] <source> <destination>\n'), 129;
    const into = g.fs.is(`${g.top}/${b}`, 'dir') ? `${b ? `${b}/` : ''}${a.split('/').pop()}` : b;
    const hit = meant(repo.index.keys(), a);
    if (!hit.length) return fatal(g, `${g.fs.is(`${g.top}/${a}`) ? 'not under version control' : 'bad source'}, source=${a}, destination=${into}`);
    if (g.fs.is(`${g.top}/${into}`) && !f.has('-f')) return fatal(g, `destination exists, source=${a}, destination=${into}`);
    const n = g.fs.drop(`${g.top}/${a}`);
    g.fs.mkdirs(parent(`${g.top}/${into}`), g.s.user);
    if (n.kind !== 'dir') n.links++;
    g.fs.put(`${g.top}/${into}`, n);
    for (const p of hit) (repo.index.set(into + p.slice(a.length), repo.index.get(p)!), repo.index.delete(p));
    repo.index = new Map([...repo.index].sort(([x], [y]) => (x < y ? -1 : 1)));
    return 0;
  },
  stash(g) {
    const { repo } = g;
    const [what = 'push', ...more] = g.a[0]?.startsWith('-') ? ['push', ...g.a] : g.a;
    const h = { ...g, a: more };
    const f = flags(h, ['-m', '--message']);
    const n = Number(/^(?:stash@\{)?(\d+)\}?$/.exec(f.rest[0] ?? '0')?.[1] ?? 0);
    const it = repo.stash[n];
    if (what === 'list') return g.out(repo.stash.map((s, i) => `stash@{${i}}: ${s.msg}\n`).join('')), 0;
    if (what === 'clear') return (repo.stash = []), 0;
    if (what === 'push' || what === 'save') {
      if (!repo.tip) return g.err('You do not have the initial commit yet\n'), 1;
      const disk = onDisk(g);
      const others = f.has('-u', '--include-untracked') ? [...disk.keys()].filter((p) => !repo.index.has(p) && !ignorer(g.fs, g.top || '/')(p, false)) : [];
      const now = tracked(g, disk);
      const extra: Tree = new Map(others.map((p) => [p, disk.get(p)!]));
      const tip = repo.tip;
      if (!changes(repo, repo.files(tip), repo.index).length && !changes(repo, repo.index, now).length && !others.length) return g.out('No local changes to save\n'), 0;
      for (const e of [...now.values(), ...extra.values()]) repo.blob(repo.text(e.sha));
      const w = me(g);
      const m = f.get('-m', '--message') ?? (what === 'save' ? f.rest.join(' ') || undefined : undefined);
      const base = `${repo.branch ?? '(no branch)'}: ${m ?? `${repo.short(tip)} ${subject(repo.commit(tip).msg)}`}`;
      const idx = repo.put({ t: 'commit', tree: repo.tree(repo.index), parents: [tip], author: w, committer: w, msg: `index on ${repo.branch ?? '(no branch)'}: ${repo.short(tip)} ${subject(repo.commit(tip).msg)}\n` });
      const third = others.length ? [repo.put({ t: 'commit', tree: repo.tree(extra), parents: [], author: w, committer: w, msg: `untracked files on ${repo.branch ?? '(no branch)'}: ${repo.short(tip)} ${subject(repo.commit(tip).msg)}\n` })] : [];
      const msg = `${m ? 'On' : 'WIP on'} ${base}`;
      const sha = repo.put({ t: 'commit', tree: repo.tree(new Map([...now].sort(([a], [b]) => (a < b ? -1 : 1)))), parents: [tip, idx, ...third], author: w, committer: w, msg });
      repo.stash.unshift({ sha, msg });
      for (const p of others) put(g, p, undefined);
      reset(g, tip, true);
      return g.out(`Saved working directory and index state ${msg}\n`), 0;
    }
    if (!it) return f.rest[0] === undefined ? (g.err('No stash entries found.\n'), 1) : (g.err(`error: stash@{${n}} is not a valid reference\n`), 1);
    const dropped = () => {
      repo.stash.splice(n, 1);
      g.out(`Dropped refs/stash@{${n}} (${it.sha})\n`);
    };
    if (what === 'drop') return dropped(), 0;
    if (what === 'show') {
      const d = changes(repo, repo.files(repo.commit(it.sha).parents[0]), repo.files(it.sha));
      return g.out(f.has('-p') ? d.map((c) => patch(repo, c)).join('') : stat(repo, d)), 0;
    }
    if (what === 'pop' || what === 'apply') {
      const j = join3(repo, repo.files(repo.commit(it.sha).parents[0]), repo.files(repo.tip), repo.files(it.sha), 'Updated upstream', 'Stashed changes');
      const old = repo.index;
      const r = update(g, j.tree, repo.files(repo.tip));
      if (r) refuse(g, r, 'merge', 'merge');
      const third = repo.commit(it.sha).parents[2];
      if (third) for (const [p, e] of repo.files(third)) put(g, p, e);
      g.out(j.said);
      if (j.conflicts.size) {
        for (const [p, c] of j.conflicts) (repo.conflicts.set(p, c), repo.index.delete(p), j.texts.has(p) && g.fs.write(`${g.top}/${p}`, j.texts.get(p)!));
        g.out(status(g));
        if (what === 'pop') g.err('The stash entry is kept in case you need it again.\n');
        return 1;
      }
      // What was changed is changed again, but nothing is marked for the next commit, except new files.
      const t = repo.files(repo.tip);
      repo.index = new Map([...repo.index].flatMap(([p, e]) => (t.has(p) ? [[p, t.get(p)!]] : [[p, e]]) as [string, Entry][]));
      for (const p of old.keys()) if (t.has(p) && !repo.index.has(p)) repo.index.set(p, t.get(p)!);
      repo.index = new Map([...repo.index].sort(([a], [b]) => (a < b ? -1 : 1)));
      g.out(status(g));
      if (what === 'pop') dropped();
      return 0;
    }
    return g.err(`error: unknown subcommand: \`${what}'\n`), 129;
  },
  tag(g) {
    const { repo } = g;
    const f = flags(g, ['-m', '--message']);
    const [name, at] = f.rest;
    if (f.has('-d', '--delete')) {
      let code = 0;
      for (const n of f.rest) {
        const sha = repo.refs.get(`refs/tags/${n}`);
        if (!sha) (g.err(`error: tag '${n}' not found.\n`), (code = 1));
        else (repo.refs.delete(`refs/tags/${n}`), g.out(`Deleted tag '${n}' (was ${repo.short(sha)})\n`));
      }
      return code;
    }
    if (!name || f.has('-l', '--list')) {
      const all = [...repo.refs].filter(([r]) => r.startsWith('refs/tags/')).sort();
      for (const [r, sha] of all) if (!name || new RegExp(`^${name.replace(/\./g, '\\.').replace(/\*/g, '.*')}$`).test(r.slice(10))) g.out(f.has('-n') ? `${r.slice(10).padEnd(15)} ${subject((repo.objects.get(sha) as { msg: string }).msg)}\n` : `${r.slice(10)}\n`);
      return 0;
    }
    if (repo.refs.has(`refs/tags/${name}`) && !f.has('-f', '--force')) return fatal(g, `tag '${name}' already exists`);
    if (!repo.tip) return fatal(g, "Failed to resolve 'HEAD' as a valid ref.");
    if (at && !repo.find(at)) return fatal(g, `Failed to resolve '${at}' as a valid ref.`);
    const sha = repo.need(at ?? 'HEAD');
    const m = f.get('-m', '--message');
    repo.refs.set(`refs/tags/${name}`, f.has('-a', '-s') || m !== undefined ? repo.put({ t: 'tag', object: sha, tag: name, tagger: me(g), msg: `${m ?? name}\n` }) : sha);
    return 0;
  },
  remote(g) {
    const { repo } = g;
    const f = flags(g);
    const [what, name, url] = f.rest;
    const all = [...repo.config.keys()].flatMap((k) => /^remote\.(.+)\.url$/.exec(k)?.[1] ?? []).sort();
    if (!what || (what === 'show' && !name)) return g.out(all.map((n) => (f.has('-v') ? `${n}\t${repo.config.get(`remote.${n}.url`)} (fetch)\n${n}\t${repo.config.get(`remote.${n}.url`)} (push)\n` : `${n}\n`)).join('')), 0;
    if (what === 'add') {
      if (!name || !url) return g.err('usage: git remote add [<options>] <name> <url>\n'), 129;
      if (all.includes(name)) return g.err(`error: remote ${name} already exists.\n`), 3;
      repo.config.set(`remote.${name}.url`, url);
      repo.config.set(`remote.${name}.fetch`, `+refs/heads/*:refs/remotes/${name}/*`);
      return 0;
    }
    if (!name || !all.includes(name)) return g.err(`error: No such remote${what === 'get-url' || what === 'set-url' ? '' : ':'} '${name ?? ''}'\n`), 2;
    if (what === 'show') {
      const there = far(g, repo.config.get(`remote.${name}.url`)!);
      const mine = repo.heads().filter((b) => repo.upstream(b)?.startsWith(`${name}/`));
      const state = (b: string) => (ahead(repo, b)?.[2] ? 'local out of date' : ahead(repo, b)?.[1] ? 'fast-forwardable' : 'up to date');
      return g.out(`* remote ${name}\n  Fetch URL: ${repo.config.get(`remote.${name}.url`)}\n  Push  URL: ${repo.config.get(`remote.${name}.url`)}\n  HEAD branch: ${there?.branch ?? 'main'}\n  Remote branch${there?.heads().length === 1 ? '' : 'es'}:\n${(there?.heads() ?? []).map((b) => `    ${b} tracked\n`).join('')}${mine.length ? `  Local branch${mine.length > 1 ? 'es' : ''} configured for 'git pull':\n${mine.map((b) => `    ${b} merges with remote ${b}\n`).join('')}  Local ref${mine.length > 1 ? 's' : ''} configured for 'git push':\n${mine.map((b) => `    ${b} pushes to ${b} (${state(b)})\n`).join('')}` : ''}`), 0;
    }
    if (what === 'get-url') return g.out(`${repo.config.get(`remote.${name}.url`)}\n`), 0;
    if (what === 'set-url') return repo.config.set(`remote.${name}.url`, url!), 0;
    if (what === 'remove' || what === 'rm') {
      for (const k of [...repo.config.keys()]) if (k.startsWith(`remote.${name}.`) || (/^branch\..*\.(remote|merge)$/.test(k) && repo.config.get(k.replace(/merge$/, 'remote')) === name && k.endsWith('merge'))) repo.config.delete(k);
      for (const k of [...repo.config.keys()]) if (/^branch\..*\.remote$/.test(k) && repo.config.get(k) === name) repo.config.delete(k);
      for (const r of [...repo.refs.keys()]) if (r.startsWith(`refs/remotes/${name}/`)) repo.refs.delete(r);
      repo.links.delete(`refs/remotes/${name}/HEAD`);
      return 0;
    }
    if (what === 'rename') {
      for (const [k, v] of [...repo.config]) if (k.startsWith(`remote.${name}.`)) (repo.config.delete(k), repo.config.set(k.replace(`remote.${name}.`, `remote.${url}.`), v.replace(`remotes/${name}/`, `remotes/${url}/`)));
      else if (/\.remote$/.test(k) && v === name) repo.config.set(k, url!);
      for (const [r, s] of [...repo.refs]) if (r.startsWith(`refs/remotes/${name}/`)) (repo.refs.delete(r), repo.refs.set(r.replace(`/${name}/`, `/${url}/`), s));
      for (const [l, to] of [...repo.links]) (repo.links.delete(l), repo.links.set(l.replace(`/${name}/`, `/${url}/`), to.replace(`/${name}/`, `/${url}/`)));
      return 0;
    }
    return g.err(`error: unknown subcommand: \`${what}'\n`), 129;
  },
  fetch(g) {
    const f = flags(g);
    const names2 = [...g.repo.config.keys()].flatMap((k) => /^remote\.(.+)\.url$/.exec(k)?.[1] ?? []);
    const name = f.rest[0] ?? (g.repo.branch && g.repo.config.get(`branch.${g.repo.branch}.remote`)) ?? 'origin';
    if (!f.rest[0] && !names2.length) return 0;
    for (const n of f.has('--all') ? names2 : [name]) {
      const there = fetch(g, n);
      if (f.has('-p', '--prune'))
        for (const r of [...g.repo.refs.keys()]) {
          const b = r.startsWith(`refs/remotes/${n}/`) ? r.slice(`refs/remotes/${n}/`.length) : undefined;
          if (b && b !== 'HEAD' && !there.refs.has(`refs/heads/${b}`)) (g.repo.refs.delete(r), g.err(` - [deleted]         (none)     -> ${n}/${b}\n`));
        }
    }
    return 0;
  },
  pull(g) {
    const { repo } = g;
    const f = flags(g);
    const b = repo.branch;
    const [r, rb] = [f.rest[0] ?? (b && repo.config.get(`branch.${b}.remote`)), f.rest[1] ?? (b && repo.config.get(`branch.${b}.merge`)?.replace('refs/heads/', ''))];
    if (repo.conflicts.size) return g.err("error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n"), 128;
    if (!r || !rb) {
      const o = [...repo.config.keys()].flatMap((k) => /^remote\.(.+)\.url$/.exec(k)?.[1] ?? [])[0];
      if (o) fetch(g, r || o);
      g.err(`There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=${o ?? '<remote>'}/<branch> ${b}\n\n`);
      return 1;
    }
    fetch(g, r);
    if (f.rest[1]) g.err(` * branch            ${rb.padEnd(10)} -> FETCH_HEAD\n`);
    const up = repo.refs.get(`refs/remotes/${r}/${rb}`);
    if (!up) return fatal(g, `couldn't find remote ref ${rb}`, 1);
    const mode = f.has('--rebase', '-r') ? 'true' : f.has('--no-rebase') ? 'false' : setting(g, 'pull.rebase');
    if (repo.tip && !repo.has(up, repo.tip) && !repo.has(repo.tip, up)) {
      if (f.has('--ff-only') || (!mode && setting(g, 'pull.ff') === 'only')) return combine(g, up, `${r}/${rb}`, { only: true });
      if (mode === undefined && !f.has('--no-ff', '--ff')) {
        g.err('hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint:\nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint:\nhint: You can replace "git config" with "git config --global" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\n');
        return fatal(g, 'Need to specify how to reconcile divergent branches.');
      }
    }
    if (mode === 'true') {
      if (repo.tip && repo.has(repo.tip, up)) return combine(g, up, `${r}/${rb}`, { why: 'pull' });
      return C.rebase!({ ...g, a: [`${r}/${rb}`] });
    }
    return combine(g, up, up, { why: 'pull', msg: `${mergeName(g, rb).replace(/('[^']*')/, `$1 of ${repo.config.get(`remote.${r}.url`)!.replace(/\.git$/, '')}`)}` });
  },
  push(g) {
    const { repo } = g;
    const f = flags(g, ['--delete', '-d']);
    const b = repo.branch;
    const all = [...repo.config.keys()].flatMap((k) => /^remote\.(.+)\.url$/.exec(k)?.[1] ?? []);
    const del = f.get('--delete', '-d');
    const rest = del !== undefined && all.includes(del) ? [del, ...f.rest.map((x) => `:${x}`)] : del !== undefined ? [...f.rest, `:${del}`] : f.rest;
    const name = rest[0] ?? (b && repo.config.get(`branch.${b}.remote`)) ?? (all.length === 1 ? all[0]! : 'origin');
    if (!all.includes(name)) {
      if (!rest[0]) return fatal(g, 'No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n');
      g.err(`fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.\n`);
      return 128;
    }
    const url = repo.config.get(`remote.${name}.url`)!;
    const there = far(g, url) ?? lost(g, url);
    let specs = rest.slice(1);
    if (!specs.length && !f.has('--tags', '--all')) {
      if (!b) return fatal(g, 'You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n');
      if (!repo.upstream(b) && !f.has('-u', '--set-upstream') && setting(g, 'push.autosetupremote') !== 'true') return fatal(g, `The current branch ${b} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${name} ${b}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`);
      specs = [b];
    }
    if (f.has('--all')) specs = repo.heads();
    if (f.has('--tags')) specs.push(...[...repo.refs.keys()].filter((r) => r.startsWith('refs/tags/')).map((r) => r.slice(10)));
    const dry = f.has('--dry-run', '-n');
    const [good, bad]: [string[], string[]] = [[], []];
    const later: string[] = [];
    const w = 0;
    void w;
    let hint = '';
    for (const spec of specs) {
      const [src, dst] = spec.replace(/^\+/, '').split(':') as [string, string | undefined];
      const force = f.has('-f', '--force', '--force-with-lease') || spec.startsWith('+');
      if (src === '') {
        if (!there.refs.has(`refs/heads/${dst}`)) (g.err(`error: unable to delete '${dst}': remote ref does not exist\nerror: failed to push some refs to '${url}'\n`), bad.push(''));
        else (dry || (there.refs.delete(`refs/heads/${dst}`), repo.refs.delete(`refs/remotes/${name}/${dst}`)), good.push(` - [deleted]         ${dst}`));
        continue;
      }
      const tag = repo.refs.has(`refs/tags/${src}`) && !repo.refs.has(`refs/heads/${src}`);
      const sha = tag ? repo.refs.get(`refs/tags/${src}`) : repo.find(src);
      if (!sha) return g.err(`error: src refspec ${src} does not match any\nerror: failed to push some refs to '${url}'\n`), 1;
      const to = dst ?? (src === 'HEAD' ? b! : src);
      const ref = tag ? `refs/tags/${to}` : `refs/heads/${to}`;
      const old = there.refs.get(ref);
      const from = src === 'HEAD' ? 'HEAD' : src;
      const track = () => {
        if (dry) return;
        if (!tag) repo.refs.set(`refs/remotes/${name}/${to}`, sha);
        if (!tag && f.has('-u', '--set-upstream') || (!tag && setting(g, 'push.autosetupremote') === 'true' && !repo.upstream(src))) {
          follow(repo, src === 'HEAD' ? b! : src, `${name}/${to}`);
          later.push(`branch '${src === 'HEAD' ? b : src}' set up to track '${name}/${to}'.\n`);
        }
      };
      if (old === sha) {
        track();
        continue;
      }
      if (old && !force && (!repo.objects.has(old) || !repo.has(old, repo.need(sha)))) {
        const known = repo.objects.has(old);
        bad.push(tag ? ` ! [rejected]        ${from} -> ${to} (already exists)` : ` ! [rejected]        ${from} -> ${to} (${known ? 'non-fast-forward' : 'fetch first'})`);
        hint = tag ? 'hint: Updates were rejected because the tag already exists in the remote.\n' : known ? "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n" : "hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n";
        continue;
      }
      if (old && force && f.has('--force-with-lease') && !repo.has(old, repo.need(sha)) && repo.refs.get(`refs/remotes/${name}/${to}`) !== old) {
        bad.push(` ! [rejected]        ${from} -> ${to} (stale info)`);
        continue;
      }
      if (!dry) (repo.share(there, [sha]), there.refs.set(ref, sha));
      const forced = old && !tag && !repo.has(old, sha);
      good.push(old ? ` ${forced ? '+' : ' '} ${repo.short(old)}${forced ? '...' : '..'}${repo.short(sha)} ${from} -> ${to}${forced ? ' (forced update)' : ''}`.replace(/^(  {2}\S+) /, '$1  ') : tag ? ` * [new tag]         ${from} -> ${to}` : ` * [new branch]      ${from} -> ${to}`);
      track();
    }
    if (good.length || bad.length) {
      if (bad.filter(Boolean).length || good.length) g.err(`To ${url}\n${[...good, ...bad].filter(Boolean).join('\n')}\n`);
      if (bad.filter(Boolean).length) g.err(`error: failed to push some refs to '${url}'\n${hint}`);
    } else g.err('Everything up-to-date\n');
    g.out(later.join(''));
    return bad.length ? 1 : 0;
  },
  reflog(g) {
    const { repo } = g;
    const n = Number(flags(g, ['-n']).get('-n') ?? 99);
    repo.log.slice(0, n).forEach((l, i) => {
      const b = g.x.io.tty ? badges(repo, l.sha) : [];
      g.out(`${repo.short(l.sha)}${b.length ? ` (${b.join(', ')})` : ''} HEAD@{${i}}: ${l.msg}\n`);
    });
  },
  blame(g) {
    const { repo } = g;
    const f = flags(g, ['-L']);
    const name = f.rest[f.rest.length - 1] ?? f.paths?.[0];
    if (!name) return g.err('usage: git blame [<options>] [<rev-opts>] [<rev>] [--] <file>\n'), 129;
    const p = names(g, [name])[0]!;
    const start = f.rest.length > 1 ? repo.need(f.rest[0]!) : repo.tip;
    const e = repo.files(start).get(p);
    if (!e) return fatal(g, `no such path '${p}' in HEAD`);
    // For every line: the oldest commit from which on it stood there.
    const text = lines(repo.text(e.sha));
    const by: string[] = text.map(() => '');
    let at = start!;
    let now = text.map((_, i) => i);
    let cur = text;
    for (;;) {
      const c = repo.commit(at);
      const older = c.parents.map((q) => [q, repo.files(q).get(p)] as const).find(([, x]) => x);
      if (!older) {
        now.forEach((i) => by[i] ||= at);
        break;
      }
      const old = lines(repo.text(older[1]!.sha));
      const next: number[] = [];
      for (const [k, i, j] of compare(old, cur)) {
        if (k === '+') by[now[j]!] ||= at;
        else if (k === ' ') next[i] = now[j]!;
      }
      now = old.map((_, i) => next[i] ?? -1);
      cur = old;
      at = older[0];
      if (!now.some((i) => i >= 0)) break;
      now = now.map((i) => (i < 0 ? text.length : i));
    }
    const w = Math.max(...by.slice(0, text.length).map((s) => repo.commit(s).author.name.length));
    const range = /^(\d+),(\d+)$/.exec(f.get('-L') ?? '');
    text.forEach((l, i) => {
      if (range && (i + 1 < Number(range[1]) || i + 1 > Number(range[2]))) return;
      const c = repo.commit(by[i]!);
      g.out(`${c.parents.length ? by[i]!.slice(0, 8) : `^${by[i]!.slice(0, 7)}`} (${c.author.name.padEnd(w)} ${when(c.author.at, '%F %T %z')} ${String(i + 1).padStart(String(text.length).length)}) ${l}\n`);
    });
    return 0;
  },
  bisect(g) {
    const { repo } = g;
    const [what, rev] = g.a;
    if (what === 'start') {
      repo.bisect = { good: [], from: repo.branch ?? repo.tip!, log: [] };
      if (g.a[1]) repo.bisect.bad = repo.need(g.a[1]);
      if (g.a[2]) repo.bisect.good.push(...g.a.slice(2).map((r) => repo.need(r)));
    }
    const b = repo.bisect;
    if (!b) return g.err('You need to start by "git bisect start"\n'), 1;
    if (what === 'reset') {
      repo.bisect = undefined;
      return go(g, b.from, { how: 'checkout' });
    }
    if (what === 'log') return g.out(b.log.map((l) => `${l}\n`).join('')), 0;
    if (what === 'bad' || what === 'new') b.bad = repo.need(rev ?? 'HEAD');
    else if (what === 'good' || what === 'old') b.good.push(repo.need(rev ?? 'HEAD'));
    else if (what !== 'start') return g.err('usage: git bisect start | good | bad | reset | log\n'), 1;
    b.log.push(`git bisect ${g.a.join(' ')}`);
    if (!b.bad || !b.good.length) return g.out(`status: waiting for ${!b.bad && !b.good.length ? 'both good and bad commits' : b.bad ? 'good commit(s), bad commit known' : `bad commit, ${b.good.length} good commit${b.good.length > 1 ? 's' : ''} known`}\n`), 0;
    const left = repo.walk([b.bad], b.good);
    if (left.length === 1) {
      g.out(`${b.bad} is the first bad commit\n${head(g, b.bad, false)}`);
      const d = changes(repo, repo.files(repo.commit(b.bad).parents[0]), repo.files(b.bad));
      return g.out(`\n${stat(repo, d)}${summary(d)}`), 0;
    }
    // The one that cuts the rest into two halves.
    const all = left.length;
    const score = (s: string) => {
      const n = repo.walk([s], b.good).length;
      return Math.min(n, all - n);
    };
    const best = Math.max(...left.map(score));
    const size = (s: string) => repo.walk([s], b.good).length;
    // Like the real one: from old to new, the first one that lies halfway. It does not stop at a single commit.
    const old = [...left].sort((p, q) => size(p) - size(q));
    const mid = old.find((s) => size(s) > 1 && Math.abs(2 * size(s) - all) < 2 && s !== b.bad) ?? old.find((s) => score(s) === best && s !== b.bad)!;
    const r2 = all - size(mid) - 1;
    const e = Math.floor(Math.log2(all));
    const steps = all < 3 ? 0 : 2 ** e < 3 * (all - 2 ** e) ? e : e - 1;
    g.out(`Bisecting: ${Math.max(r2, 0)} revision${r2 === 1 ? '' : 's'} left to test after this (roughly ${steps} step${steps === 1 ? '' : 's'})\n`);
    const u = update(g, repo.files(mid), repo.files(repo.tip));
    if (u) refuse(g, u, 'checkout', 'switch branches');
    repo.log.unshift({ sha: mid, msg: `checkout: moving from ${repo.branch ?? repo.tip} to ${mid}` });
    repo.head = mid;
    return g.out(`[${mid}] ${subject(repo.commit(mid).msg)}\n`), 0;
  },
  clean(g) {
    const f = flags(g);
    if (!f.has('-n', '--dry-run', '-f', '--force')) return fatal(g, 'clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean');
    for (const p of strangers(g, onDisk(g))) {
      if (p.endsWith('/') && !f.has('-d')) continue;
      if (f.has('-n', '--dry-run')) g.out(`Would remove ${p}\n`);
      else {
        g.out(`Removing ${p}\n`);
        g.fs.drop(`${g.top}/${p.replace(/\/$/, '')}`);
      }
    }
    return 0;
  },
  'ls-files'(g) {
    const f = flags(g);
    if (f.has('-s', '--stage')) for (const [p, e] of g.repo.index) g.out(`${e.mode} ${e.sha} 0\t${p}\n`);
    else for (const p of g.repo.index.keys()) if (!g.here || p.startsWith(`${g.here}/`)) g.out(`${relative(g, p)}\n`);
  },
  'cat-file'(g) {
    const [f, r = ''] = g.a;
    const m = /^([^:]*):(.+)$/.exec(r);
    const sha = m ? g.repo.files(g.repo.need(m[1] || 'HEAD')).get(m[2]!)?.sha : g.repo.find(r);
    const o = sha ? g.repo.objects.get(sha) : undefined;
    if (!o) return fatal(g, `Not a valid object name ${r}`);
    if (f === '-t') return g.out(`${o.t}\n`), 0;
    if (f === '-s') return g.out(`${encode(o).length}\n`), 0;
    g.out(o.t === 'blob' ? o.data : o.t === 'tree' ? o.list.map(([mode, n, s]) => `${mode.padStart(6, '0')} ${mode === '40000' ? 'tree' : 'blob'} ${s}\t${n}\n`).join('') : new TextDecoder().decode(encode(o)));
    return 0;
  },
  'ls-tree'(g) {
    const f = flags(g);
    const sha = g.repo.need(f.rest[0] ?? 'HEAD');
    if (f.has('-r')) for (const [p, e] of g.repo.files(sha)) g.out(f.has('--name-only') ? `${p}\n` : `${e.mode} blob ${e.sha}\t${p}\n`);
    else if (f.has('--name-only')) g.out((g.repo.objects.get(g.repo.commit(sha).tree) as { list: [string, string, string][] }).list.map((l) => `${l[1]}\n`).join(''));
    else return C['cat-file']!({ ...g, a: ['-p', g.repo.commit(sha).tree] });
    return 0;
  },
  'rev-parse'(g) {
    const f = flags(g);
    if (f.has('--show-toplevel')) return g.out(`${g.top || '/'}\n`), 0;
    if (f.has('--abbrev-ref')) return g.out(`${g.repo.branch ?? 'HEAD'}\n`), 0;
    for (const r of f.rest) {
      const m = /^([^:]*):(.+)$/.exec(r);
      const sha = m ? g.repo.files(g.repo.need(m[1] || 'HEAD')).get(m[2]!)?.sha : g.repo.find(r);
      if (!sha) return g.repo.need(r), 128;
      g.out(`${f.has('--short') ? g.repo.short(sha) : sha}\n`);
    }
    return 0;
  },
  shortlog(g) {
    const f = flags(g);
    const by = new Map<string, string[]>();
    for (const s of g.repo.walk([g.repo.need(f.rest[0] ?? 'HEAD')]).reverse()) {
      const c = g.repo.commit(s);
      if (f.has('--no-merges') && c.parents.length > 1) continue;
      by.set(c.author.name, [...(by.get(c.author.name) ?? []), subject(c.msg)]);
    }
    const rows = [...by].sort((a, b) => (f.has('-n') ? b[1].length - a[1].length : 0) || (a[0] < b[0] ? -1 : 1));
    for (const [n, l] of rows) g.out(f.has('-s') ? `${String(l.length).padStart(6)}\t${n}\n` : `${n} (${l.length}):\n${l.map((x) => `      ${x}\n`).join('')}\n`);
    return 0;
  },
  describe(g) {
    const { repo } = g;
    const f = flags(g);
    const tip = repo.need(f.rest[0] ?? 'HEAD');
    const tags = [...repo.refs].filter(([r, s]) => r.startsWith('refs/tags/') && (f.has('--tags') || repo.objects.get(s)?.t === 'tag')).map(([r]) => [r.slice(10), repo.need(r.slice(5))] as const);
    const best = tags.filter(([, s]) => repo.has(s, tip)).map(([n, s]) => [n, repo.walk([tip], [s]).length] as const).sort((a, b) => a[1] - b[1])[0];
    if (!best) return fatal(g, tags.length ? `No tags can describe '${tip}'.\nTry --always, or create some tags.` : 'No names found, cannot describe anything.');
    g.out(best[1] && f.get('--abbrev') !== '0' ? `${best[0]}-${best[1]}-g${repo.short(tip)}\n` : `${best[0]}\n`);
    return 0;
  },
  'check-ignore'(g) {
    const no = ignorer(g.fs, g.top || '/');
    const hit = flags(g).rest.filter((p) => no(names(g, [p])[0]!, g.fs.is(g.fs.abs(p, g.s.cwd), 'dir')));
    g.out(hit.map((p) => `${p}\n`).join(''));
    return hit.length ? 0 : 1;
  },
  'merge-base'(g) {
    const [a, b] = flags(g).rest as [string, string];
    const s = g.repo.base(g.repo.need(a), g.repo.need(b));
    if (s) g.out(`${s}\n`);
    return s ? 0 : 1;
  },
  'count-objects': (g) => g.out(`${g.repo.objects.size} objects, ${g.repo.objects.size * 4} kilobytes\n`),
  gc: () => 0,
  fsck: () => 0,
};
/** `git diff` in the middle of a conflict: two columns of signs, one for each side. */
function woven(repo: Repo, p: string, ours: Entry, theirs: Entry, now: Entry): string {
  const [a, b, w] = [ours, theirs, now].map((e) => lines(repo.text(e.sha))) as [string[], string[], string[]];
  const rows: [string, string][] = [];
  const [x, y] = [compare(a, w), compare(b, w)];
  let [i, j] = [0, 0];
  for (let k = 0; k <= w.length; k++) {
    const gone = (l: typeof x, at: number, from: string[]): [string[], number] => {
      const out: string[] = [];
      while (at < l.length && l[at]![0] === '-') out.push(from[l[at++]![1]]!);
      return [out, at];
    };
    let u: string[];
    let v: string[];
    [u, i] = gone(x, i, a);
    [v, j] = gone(y, j, b);
    for (const l of u) if (v.includes(l)) (rows.push(['--', l]), v.splice(v.indexOf(l), 1));
    else rows.push(['- ', l]);
    for (const l of v) rows.push([' -', l]);
    if (k === w.length) break;
    rows.push([`${x[i]![0]}${y[j]![0]}`, w[k]!]);
    i++;
    j++;
  }
  const head_ = `diff --cc ${p}\nindex ${ours.sha.slice(0, 7)},${theirs.sha.slice(0, 7)}..${EMPTY.slice(0, 7)}\n--- a/${p}\n+++ b/${p}\n`;
  const hot = rows.flatMap(([k], q) => (k === '  ' ? [] : [q]));
  if (!hot.length) return head_;
  const [from, to] = [Math.max(0, hot[0]! - 3), Math.min(rows.length - 1, hot[hot.length - 1]! + 3)];
  const part = rows.slice(from, to + 1);
  const span = (s: string[], test: (k: string) => boolean) => {
    void s;
    const n = part.filter(([k]) => test(k)).length;
    const f = rows.slice(0, from).filter(([k]) => test(k)).length + (n ? 1 : 0);
    return `${f},${n}`;
  };
  return `${head_}@@@ -${span(a, (k) => k[0] !== '+' && k !== ' -')} -${span(b, (k) => k[1] !== '+' && k !== '- ')} +${span(w, (k) => !k.includes('-'))} @@@\n${part.map(([k, l]) => `${k}${l}\n`).join('')}`;
}
/** Folder and index as they were in a commit, whatever has happened since. */
function reset(g: G, sha: string, _hard: boolean): void {
  const { repo } = g;
  const marked = [...repo.conflicts.keys()];
  repo.conflicts.clear();
  const to = repo.files(sha);
  for (const p of marked) if (!to.has(p)) put(g, p, undefined);
  update(g, to, repo.files(repo.tip), true);
  repo.index = to;
}
function again(g: G, kind: 'cherry-pick' | 'revert'): number {
  const { repo } = g;
  const f = flags(g, ['-m']);
  const d = repo.doing;
  const next = (h: G, todo: [string, string][]): number => {
    while (todo.length) {
      const [, sha] = todo.shift()!;
      const c = repo.commit(sha);
      const back = kind === 'revert';
      if (c.parents.length > 1 && !f.has('-m')) return h.err(`error: commit ${sha} is a merge but no -m option was given.\nfatal: ${kind} failed\n`), 128;
      const msg = back ? (/^Revert "/.test(c.msg) ? `Reapply "${subject(c.msg).slice(8)}\n\nThis reverts commit ${sha}.\n` : `Revert "${subject(c.msg)}"\n\nThis reverts commit ${sha}.\n`) : `${c.msg}${f.has('-x') ? `\n(cherry picked from commit ${sha})\n` : ''}`;
      const j = redo(h, sha, back);
      lay(h, j, 'merge');
      h.out(j.said);
      if (j.conflicts.size) {
        repo.doing = { kind, other: sha, name: sha, msg, author: back ? undefined : c.author, todo };
        h.err(`error: could not ${back ? 'revert' : 'apply'} ${repo.short(sha)}... ${subject(c.msg)}\n${HINT['cherry-pick'](kind)}`);
        return 1;
      }
      if (repo.tree(repo.index) === repo.commit(repo.tip!).tree) {
        if (back) return h.out(status(h)), 1;
        repo.doing = { kind, other: sha, name: sha, msg, author: c.author, todo };
        h.err(`The previous cherry-pick is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git cherry-pick --skip'\n`);
        h.out(status(h));
        return 1;
      }
      if (f.has('-n', '--no-commit')) continue;
      save(h, msg, [repo.tip!], { author: back ? undefined : c.author, why: `${kind}: ${subject(msg)}` });
      h.out(told(h, repo.tip!, true));
    }
    return 0;
  };
  if (f.has('--abort', '--quit')) {
    if (d?.kind !== kind) return g.err(`error: no cherry-pick or revert in progress\nfatal: ${kind} failed\n`), 128;
    repo.doing = undefined;
    return reset(g, repo.tip!, true), 0;
  }
  if (f.has('--continue', '--skip')) {
    if (d?.kind !== kind) return g.err(`error: no cherry-pick or revert in progress\nfatal: ${kind} failed\n`), 128;
    if (f.has('--continue')) {
      if (repo.conflicts.size) return C.commit!({ ...g, a: ['--no-edit'] }) as number;
      save(g, d.msg, [repo.tip!], { author: d.author, why: `commit (${kind}): ${subject(d.msg)}` });
      g.out(told(g, repo.tip!));
    } else reset(g, repo.tip!, true);
    repo.doing = undefined;
    return next(g, d.todo ?? []);
  }
  if (!f.rest.length) return g.err(`usage: git ${kind} [--edit] [-n] [-m <parent-number>] [-s] [-x] <commit>...\n`), 129;
  const list = f.rest.flatMap((r): string[] => {
    const m = /^(.*?)\.\.(.*)$/.exec(r);
    return m ? repo.walk([repo.need(m[2] || 'HEAD')], [repo.need(m[1] || 'HEAD')]).reverse() : [repo.find(r) ? repo.need(r) : fatal(g, `bad revision '${r}'`)];
  });
  if (changes(repo, repo.files(repo.tip), repo.index).length) {
    g.err(`error: your local changes would be overwritten by ${kind}.\nhint: commit your changes or stash them to proceed.\nfatal: ${kind} failed\n`);
    return 128;
  }
  return next(g, list.map((s) => ['pick', s]));
}

/** What works without a repository. */
const FREE: Record<string, (x: Call, a: string[], out: (t: string) => void, err: (t: string) => void) => number> = {
  init(x, a, out) {
    const { fs } = x.sh;
    const b = a.findIndex((y) => y === '-b' || y.startsWith('--initial-branch'));
    const branch = b >= 0 ? (a[b]!.split('=')[1] ?? a[b + 1]) : undefined;
    const dir = a.find((y, i) => !y.startsWith('-') && !(b >= 0 && i === b + 1 && !a[b]!.includes('=')));
    const top = fs.abs(dir ?? '.', x.s.cwd);
    fs.mkdirs(top, x.s.user);
    const at = `${top === '/' ? '' : top}/.git`;
    if (fs.is(at)) return out(`Reinitialized existing Git repository in ${at}/\n`), 0;
    const n: Inode = fs.mkdir(at, x.s.user);
    const repo = new Repo();
    repo.head = `refs/heads/${branch ?? own(fs, x.s).get('init.defaultbranch') ?? 'main'}`;
    n.extra = repo;
    sync(fs, repo, top === '/' ? '' : top, x.s.user);
    if (!a.includes('-q')) out(`Initialized empty Git repository in ${at}/\n`);
    return 0;
  },
  clone(x, a, out, err) {
    const { fs } = x.sh;
    const [url, dir] = a.filter((y) => !y.startsWith('-')) as [string | undefined, string | undefined];
    if (!url) return err('fatal: You must specify a repository to clone.\n'), 128;
    const name = dir ?? url.replace(/\/+$/, '').replace(/\.git$/, '').split(/[/:]/).pop()!;
    const top = fs.abs(name, x.s.cwd);
    const there = far({ fs }, url);
    if (fs.is(top) && (!fs.is(top, 'dir') || fs.find(top)!.kids.size)) return err(`fatal: destination path '${name}' already exists and is not an empty directory.\n`), 128;
    err(`Cloning into '${name}'...\n`);
    if (!there) return err(`remote: Repository not found.\nfatal: repository '${url}/' not found\n`), 128;
    fs.mkdirs(top, x.s.user);
    const n = fs.mkdir(`${top}/.git`, x.s.user);
    const repo = new Repo();
    n.extra = repo;
    repo.config.set('remote.origin.url', url);
    repo.config.set('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
    there.share(repo, [...there.refs.values()]);
    const heads = there.heads();
    for (const b of heads) repo.refs.set(`refs/remotes/origin/${b}`, there.refs.get(`refs/heads/${b}`)!);
    if (heads.length) repo.links.set('refs/remotes/origin/HEAD', `refs/remotes/origin/${there.branch && heads.includes(there.branch) ? there.branch : heads.includes('main') ? 'main' : heads[0]}`);
    for (const [r, s] of there.refs) if (r.startsWith('refs/tags/')) repo.refs.set(r, s);
    const main = there.branch && heads.includes(there.branch) ? there.branch : (heads.find((b) => b === 'main') ?? heads[0]);
    if (!main) err('warning: You appear to have cloned an empty repository.\n');
    else err(`remote: Enumerating objects: ${there.objects.size}, done.\nremote: Total ${there.objects.size} (delta 0), reused 0 (delta 0)\nReceiving objects: 100% (${there.objects.size}/${there.objects.size}), done.\n`);
    const b = main ?? there.branch ?? 'main';
    repo.head = `refs/heads/${b}`;
    follow(repo, b, `origin/${b}`);
    if (main) {
      const sha = there.refs.get(`refs/heads/${main}`)!;
      repo.refs.set(`refs/heads/${main}`, sha);
      repo.log.unshift({ sha, msg: `clone: from ${url}` });
      const g: G = { x, a: [], s: { ...x.s, cwd: top }, sh: x.sh, fs, repo, top, here: '', out, err };
      update(g, repo.files(sha), NONE, true);
    }
    sync(fs, repo, top, x.s.user);
    return 0;
  },
  config(x, a, out, err) {
    const { fs } = x.sh;
    const at = locate(fs, x.s);
    const all = a.filter((y) => !['--global', '--local', '--system', '--get', '--add', '--type=bool'].includes(y));
    const global = a.includes('--global');
    const mine = own(fs, x.s);
    const put = (m: Map<string, string>) => {
      if (global) fs.write(home(x.s), writeIni(m)).user = x.s.user;
    };
    if (all[0] === '--list' || all[0] === '-l' || all[0] === 'list') {
      const show = (m: Map<string, string>) => [...m].map(([k, v]) => `${k}=${v}\n`).join('');
      if (!a.includes('--local')) out(show(mine));
      if (!global && at) out(show(at.repo.config));
      return 0;
    }
    if (!global && !at && (all[1] !== undefined || all[0] === '--unset')) return err('fatal: not in a git directory\n'), 128;
    const m = global ? mine : (at?.repo.config ?? mine);
    if (all[0] === '--unset') {
      const k = canon(all[1] ?? '');
      if (!m.delete(k)) return 5;
      put(m);
      if (!global && at) sync(fs, at.repo, at.top, x.s.user);
      return 0;
    }
    const k = canon(all[0] ?? '');
    if (!k) return err('usage: git config [<options>]\n'), 129;
    if (!k.includes('.')) return err(`error: key does not contain a section: ${k}\n`), 2;
    if (all[1] === undefined) {
      const v = global ? mine.get(k) : (at?.repo.config.get(k) ?? mine.get(k));
      return v === undefined ? 1 : (out(`${v}\n`), 0);
    }
    m.set(k, all[1]);
    put(m);
    if (!global && at) sync(fs, at.repo, at.top, x.s.user);
    return 0;
  },
  'hash-object'(x, a, out, err) {
    const { fs } = x.sh;
    const at = locate(fs, x.s);
    const p = a.filter((y) => !y.startsWith('-'))[0];
    try {
      const t = a.includes('--stdin') ? x.io.in.s : fs.read(fs.abs(p ?? '', x.s.cwd), x.s.user);
      out(`${nameOf({ t: 'blob', data: t })}\n`);
      if (a.includes('-w') && at) (at.repo.blob(t), sync(fs, at.repo, at.top, x.s.user));
      return 0;
    } catch (e) {
      if (!(e instanceof Oops)) throw e;
      return err(`fatal: could not open '${p}' for reading: ${e.message}\n`), 128;
    }
  },
};
const near = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + Number(a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2]![j - 2]! + 1 : 99);
  return d[a.length]![b.length]!;
};

export const git: Tool = (x) => {
  const { io, s, sh } = x;
  const a = [...x.a];
  const mine: Session = { ...s };
  while (a[0] === '-C' || a[0] === '-c' || a[0] === '--no-pager') {
    const k = a.shift();
    if (k === '-C') mine.cwd = sh.fs.abs(a.shift() ?? '.', mine.cwd);
    else if (k === '-c') a.shift();
  }
  const cmd = a.shift();
  if (!cmd || cmd === 'help' || cmd === '--help') return io.out(`${HELP.git}\n`), cmd ? 0 : 1;
  if (cmd === '--version' || cmd === 'version' || cmd === '-v') return io.out('git version 2.43.0\n'), 0;
  const y: Call = { ...x, s: mine, a };
  try {
    if (FREE[cmd]) return FREE[cmd]!(y, a, io.out, io.err);
    const alias = own(sh.fs, mine).get(`alias.${cmd}`);
    if (alias && !C[cmd]) return alias.startsWith('!') ? sh.script(alias.slice(1), mine, io) : git({ ...x, s: mine, a: [...(alias.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((w) => w.replace(/^(["'])(.*)\1$/, '$2')), ...a] }) || 0;
    if (!C[cmd]) {
      const best = [...Object.keys(C), ...Object.keys(FREE)].map((c) => [near(cmd, c), c] as const).sort((p, q) => p[0] - q[0]);
      const hit = best.filter((b) => b[0] === best[0]![0] && b[0] <= Math.max(1, Math.floor(cmd.length / 2)));
      io.err(`git: '${cmd}' is not a git command. See 'git --help'.\n${hit.length ? `\nThe most similar command${hit.length > 1 ? 's are' : ' is'}\n${hit.map((h) => `\t${h[1]}\n`).join('')}` : ''}`);
      return 1;
    }
    const at = locate(sh.fs, mine);
    if (!at) return io.err('fatal: not a git repository (or any of the parent directories): .git\n'), 128;
    // Quiet: only what went wrong is said.
    const quiet = a.some((t) => /^-[a-z]*q[a-z]*$/.test(t) || t === '--quiet') && !['log', 'show', 'diff', 'commit', 'status', 'tag'].includes(cmd);
    const g: G = { x: y, a, s: mine, sh, fs: sh.fs, repo: at.repo, top: at.top, here: mine.cwd === (at.top || '/') ? '' : mine.cwd.slice(at.top.length + 1), out: (t) => (!quiet || /^(Auto-merging|CONFLICT|Automatic merge failed)/.test(t)) && io.out(t), err: (t) => (!quiet || /^(error|fatal|hint|warning)/i.test(t)) && io.err(t) };
    try {
      return C[cmd]!(g) ?? 0;
    } finally {
      sync(sh.fs, at.repo, at.top, s.user);
    }
  } catch (e) {
    if (e instanceof Stop) return e.code;
    if (e instanceof Oops && !e.message.startsWith('^C')) {
      io.err(`${e.message.startsWith('fatal') ? '' : 'fatal: '}${e.message}\n`);
      return 128;
    }
    throw e;
  }
};
/** Makes an empty repository on the server, like `gh repo create shop`. */
export const gh: Tool = (x) => {
  const { io, sh, s } = x;
  const a = x.a.filter((y) => !y.startsWith('-'));
  if (a[0] !== 'repo' || a[1] !== 'create' || !a[2]) return io.err('Usage: gh repo create NAME --public\n'), 1;
  const name = a[2].includes('/') ? a[2] : `${s.user}/${a[2]}`;
  const url = `https://github.com/${name}`;
  if (hub(sh.fs).has(url)) return io.err('GraphQL: Name already exists on this account (createRepository)\n'), 1;
  const r = new Repo();
  r.bare = true;
  r.url = url;
  hub(sh.fs).set(url, r);
  io.out(`✓ Created repository ${name} on GitHub\n${url}\n`);
  return 0;
};

/* ---------------------------------------------------------- the picture */

export interface Dots {
  sha: string;
  msg: string;
  parents: string[];
  names: string[];
  here: boolean;
}
/** All commits that a name leads to, the newest first, for the drawing below the command line. */
export function dots(fs: Files, s: Session): Dots[] | undefined {
  const at = locate(fs, s);
  if (!at) return undefined;
  const { repo } = at;
  const from = [...new Set([...[...repo.refs].map(([r]) => repo.need(r.slice(5))), ...(repo.tip ? [repo.tip] : [])])];
  if (!from.length) return [];
  return repo.walk(from, [], true).slice(0, 14).map((sha) => ({ sha: repo.short(sha), msg: subject(repo.commit(sha).msg), parents: repo.commit(sha).parents.map(repo.short), names: badges(repo, sha), here: repo.tip === sha }));
}
export type { Doing };
