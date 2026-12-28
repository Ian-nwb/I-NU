/** Runs what parse.ts has read: variables, patterns, pipes, redirections, loops. The commands themselves are in tools.ts. */
import { Files, Oops, last } from './files.ts';
import { parse, SyntaxOops, type Cmd, type List, type Pipe, type Redir, type Word } from './parse.ts';

export interface Io {
  /** What comes in. Shared by all commands that read from the same place, so that `read` can take one line after the other. */
  in: { s: string };
  out: (s: string) => void;
  err: (s: string) => void;
  /** The output goes to the screen, and not into a pipe or a file. */
  tty: boolean;
}
export interface Session {
  user: string;
  cwd: string;
  env: Map<string, string>;
  exported: Set<string>;
  args: string[];
  last: number;
  mask: number;
  fns: Map<string, List>;
  aliases: Map<string, string>;
  /** What to do at a signal, or at the end: `trap 'rm x' EXIT`. */
  traps?: Map<string, string>;
  /** The name of the script that is running, and the line in it. */
  script?: string;
  line: number;
}
export interface Call {
  name: string;
  a: string[];
  io: Io;
  s: Session;
  sh: Shell;
}
export type Tool = (x: Call) => number | void;
/** `exit`, `return`, `break` and `continue` jump out of everything around them. */
export class Jump {
  readonly how: 'exit' | 'return' | 'break' | 'continue';
  readonly n: number;
  constructor(how: Jump['how'], n: number) {
    this.how = how;
    this.n = n;
  }
}
const MANY = 1500;

export class Shell {
  readonly fs: Files;
  readonly tools: Map<string, Tool>;
  /** Who is signed in. `su` and `sudo -i` put one on top. */
  stack: Session[];
  history: string[] = [];
  /** An editor that has been opened, and what happens after saving. */
  open?: { path: string; text: string; save: (text: string) => string };
  private steps = 0;
  private deep = 0;

  constructor(fs: Files, tools: Map<string, Tool>, user: string) {
    this.fs = fs;
    this.tools = tools;
    this.stack = [this.session(user)];
  }
  get s(): Session {
    return this.stack[this.stack.length - 1]!;
  }
  session(user: string, cwd?: string): Session {
    const home = this.fs.users.get(user)?.home ?? '/';
    const env = new Map(Object.entries({ HOME: home, USER: user, LOGNAME: user, SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'en_US.UTF-8', PWD: cwd ?? home }));
    return { user, cwd: cwd ?? home, env, exported: new Set(env.keys()), args: [], last: 0, mask: 0o022, fns: new Map(), aliases: new Map([['ll', 'ls -l'], ['la', 'ls -A']]), line: 0 };
  }
  /** One line at the prompt. Gives back what stands on the screen after it. */
  line(src: string): string {
    let all = '';
    const io: Io = { in: { s: '' }, out: (t) => void (all += t), err: (t) => void (all += t), tty: true };
    this.steps = 0;
    this.deep = 0;
    this.fresh?.(src);
    try {
      this.s.last = this.run(parse(src), this.s, io);
    } catch (e) {
      if (e instanceof SyntaxOops) {
        all += `bash: ${e.message}\n`;
        this.s.last = 2;
      } else if (e instanceof Jump) {
        if (e.how === 'exit') {
          const n = e.n;
          if (this.stack.length > 1) (this.stack.pop(), (all += 'logout\n'));
          else all += 'logout\nThis is your only session, so it stays open.\n';
          this.s.last = n;
        }
      } else if (e instanceof Oops) {
        all += `${e.message}\n`;
        this.s.last = 130;
      } else throw e;
    }
    return all;
  }
  /** Runs a text in a session of its own: scripts, and what stands in $( ). */
  script(src: string, s: Session, io: Io): number {
    if (++this.deep > 24) throw new Oops('bash: too deep, a script calls itself without an end');
    try {
      return this.run(parse(src), s, io);
    } catch (e) {
      if (e instanceof Jump && e.how === 'exit') return e.n;
      if (e instanceof SyntaxOops) {
        io.err(`${s.script ?? 'bash'}: ${e.message}\n`);
        return 2;
      }
      throw e;
    } finally {
      this.deep--;
    }
  }
  copy(s: Session): Session {
    return { ...s, env: new Map(s.env), exported: new Set(s.exported), fns: new Map(s.fns), aliases: new Map(s.aliases), traps: undefined };
  }
  run(list: List, s: Session, io: Io): number {
    for (const a of list) {
      s.line = a.line;
      if (a.back) {
        const job = this.background?.(a.src, s);
        if (job) io.err(job);
        else this.pipe(a.first, this.copy(s), { ...io, tty: false });
        s.last = 0;
        continue;
      }
      s.last = this.pipe(a.first, s, io);
      for (const [op, p] of a.rest) if ((op === '&&') === (s.last === 0)) s.last = this.pipe(p, s, io);
      if (s.last && s.env.get('-e') === '1' && !a.rest.length) throw new Jump('exit', s.last);
    }
    return s.last;
  }
  /** A copy of what a program has attached to a folder. Set by Git. */
  twin?: (extra: unknown) => unknown;
  /** Brings /proc up to date before somebody looks into it. */
  fresh?: (src: string) => void;
  /** Lets time pass, for `sleep`. */
  wait: (seconds: number) => void = () => undefined;
  /** The number of the last process in the background: $! */
  behind = '';
  /** Set by system.ts: puts a command into the background, and says its number. */
  background?: (src: string, s: Session) => string | undefined;

  private pipe(p: Pipe, s: Session, io: Io): number {
    let input = io.in;
    let code = 0;
    p.cmds.forEach((c, i) => {
      const end = i === p.cmds.length - 1;
      let buffer = '';
      code = this.cmd(c, p.cmds.length > 1 ? this.copy(s) : s, { in: input, out: end ? io.out : (t) => void (buffer += t), err: io.err, tty: end && io.tty });
      input = { s: buffer };
    });
    return p.not ? Number(code === 0) : code;
  }
  private say(s: Session, io: Io, text: string): void {
    io.err(`${s.script ? `${s.script}: line ${s.line}` : 'bash'}: ${text}\n`);
  }
  /** Opens the files of > >> < and 2>&1. */
  private redirect(redirs: Redir[], s: Session, io: Io): Io | null {
    let now = { ...io };
    for (const r of redirs) {
      const to = this.words([r.to], s, io)[0] ?? '';
      if (r.op === '>&') {
        if (to === '1') now = { ...now, err: now.out };
        else if (to === '2') now = { ...now, out: now.err };
        continue;
      }
      if (r.op === '<<<') {
        now.in = { s: `${to}\n` };
        continue;
      }
      const path = this.fs.abs(to, s.cwd);
      try {
        if (r.op === '<') now.in = { s: path === '/dev/null' ? '' : this.fs.read(path, s.user) };
        else {
          let put: (t: string) => void = () => undefined;
          if (path !== '/dev/null') {
            const n = this.fs.write(path, '', s.user, { add: r.op === '>>', mask: s.mask });
            put = (t) => {
              n.data += t;
              n.time = this.fs.now();
            };
          }
          now = r.fd === 2 ? { ...now, err: put } : { ...now, out: put, tty: false };
        }
      } catch (e) {
        if (!(e instanceof Oops)) throw e;
        this.say(s, io, `${to}: ${e.message}`);
        return null;
      }
    }
    return now;
  }
  private step(): void {
    if (++this.steps > MANY) throw new Oops('^C');
  }
  private cmd(c: Cmd, s: Session, outer: Io): number {
    this.step();
    const io = this.redirect(c.redirs, s, outer);
    if (!io) return 1;
    const loop = (body: () => void): boolean => {
      this.step();
      try {
        body();
      } catch (e) {
        if (!(e instanceof Jump) || (e.how !== 'break' && e.how !== 'continue')) throw e;
        if (e.n > 1) throw new Jump(e.how, e.n - 1);
        return e.how === 'continue';
      }
      return true;
    };
    switch (c.c) {
      case 'group':
        if (c.sub) {
          const mine = this.copy(s);
          return this.leave(mine, io, this.script2(() => this.run(c.body, mine, io)));
        }
        return this.run(c.body, s, io);
      case 'fn':
        s.fns.set(c.name, c.body);
        return 0;
      case 'if':
        for (const [test, body] of c.when) if (this.run(test, s, io) === 0) return this.run(body, s, io);
        return c.other ? this.run(c.other, s, io) : 0;
      case 'while': {
        let code = 0;
        // `while read line` takes its input line by line.
        while ((this.run(c.test, s, io) === 0) !== c.until) if (!loop(() => (code = this.run(c.body, s, io)))) break;
        return code;
      }
      case 'for': {
        let code = 0;
        for (const w of c.words ? this.words(c.words, s, io) : s.args) {
          s.env.set(c.name, w);
          if (!loop(() => (code = this.run(c.body, s, io)))) break;
        }
        return code;
      }
      case 'case': {
        const word = this.words([c.word], s, io).join(' ');
        for (const [ps, body] of c.of) if (ps.some((p) => pattern(this.glob(p, s, io)).test(word))) return this.run(body, s, io);
        return 0;
      }
      case 'simple':
        return this.simple(c, s, io, outer);
    }
  }
  private script2(f: () => number): number {
    try {
      return f();
    } catch (e) {
      if (e instanceof Jump && e.how === 'exit') return e.n;
      throw e;
    }
  }
  private simple(c: Extract<Cmd, { c: 'simple' }>, s: Session, io: Io, outer: Io): number {
    const args = this.words(c.words, s, io);
    const put = (into: Session) => c.set.forEach(([k, w]) => into.env.set(k, this.words([w], s, io, false).join(' ')));
    if (!args.length) {
      put(s);
      return c.set.length ? this.sub : 0;
    }
    // An alias is replaced once, and only as the first word.
    const other = !s.script && c.words[0]!.length === 1 && c.words[0]![0]!.k === 'text' && !c.words[0]![0]!.quoted ? s.aliases.get(args[0]!) : undefined;
    if (other) args.splice(0, 1, ...this.words((parse(other)[0]!.first.cmds[0] as Extract<Cmd, { c: 'simple' }>).words, s, io));
    let mine = s;
    if (c.set.length) {
      mine = this.copy(s);
      put(mine);
      c.set.forEach(([k]) => mine.exported.add(k));
    }
    const code = this.exec(args[0]!, args.slice(1), mine, io, outer);
    if (mine !== s) (s.cwd = mine.cwd, (s.line = mine.line));
    return code;
  }
  /** What the last $( ) gave back, for lines like x=$(false). */
  private sub = 0;

  exec(name: string, a: string[], s: Session, io: Io, outer: Io = io): number {
    const fn = s.fns.get(name);
    if (fn) {
      const old = s.args;
      s.args = a;
      try {
        return this.run(fn, s, io);
      } catch (e) {
        if (e instanceof Jump && e.how === 'return') return e.n;
        throw e;
      } finally {
        s.args = old;
      }
    }
    const tool = name.includes('/') ? undefined : this.tools.get(name);
    if (tool) return tool({ name, a, io, s, sh: this }) ?? 0;
    if (name.includes('/')) {
      try {
        const path = this.fs.abs(name, s.cwd);
        const n = this.fs.need(path, s.user);
        if (n.kind === 'dir') throw new Oops('Is a directory');
        if (!this.fs.may(s.user, n, 1)) throw new Oops('Permission denied');
        const known = /^\/(usr\/)?(local\/)?s?bin\/([\w.-]+)$/.exec(path);
        if (known && this.tools.has(known[3]!) && !n.data) return this.tools.get(known[3]!)!({ name: known[3]!, a, io, s, sh: this }) ?? 0;
        if (!this.fs.may(s.user, n, 4)) throw new Oops('Permission denied');
        return this.file(name, n.data, a, s, io);
      } catch (e) {
        if (!(e instanceof Oops) || e.message.startsWith('^C') || e.message.startsWith('bash:')) throw e;
        this.say(s, outer, `${name}: ${e.message}`);
        return e.message === 'No such file or directory' ? 127 : 126;
      }
    }
    // A script in one of the folders of PATH.
    for (const dir of (s.env.get('PATH') ?? '').split(':')) {
      const path = this.fs.abs(name, dir || s.cwd);
      const n = this.fs.is(path, 'file') ? this.fs.find(path) : undefined;
      if (n && this.fs.may(s.user, n, 1)) return this.file(path, n.data, a, s, io);
    }
    this.say(s, outer, `${name}: command not found`);
    return 127;
  }
  /** A script in a file, in a session of its own. Only what was exported goes along. */
  file(name: string, text: string, a: string[], s: Session, io: Io): number {
    const mine: Session = { ...this.copy(s), args: a, script: name, line: 0, fns: new Map(), aliases: new Map() };
    for (const k of [...mine.env.keys()]) if (!mine.exported.has(k)) mine.env.delete(k);
    return this.leave(mine, io, this.script(text, mine, io));
  }
  /** The end of a script or of a pair of brackets: now comes what `trap … EXIT` has asked for. */
  private leave(s: Session, io: Io, code: number): number {
    const last = s.traps?.get('EXIT');
    if (!last) return code;
    s.traps!.delete('EXIT');
    s.last = code;
    this.script(last, s, io);
    return code;
  }

  /* ------------------------------------------------------ words */

  private value(name: string, s: Session): string | undefined {
    if (name === '?') return String(s.last);
    if (name === '#') return String(s.args.length);
    if (name === '@' || name === '*') return s.args.join(' ');
    if (name === '0') return s.script ?? 'bash';
    if (name === '$') return '2417';
    if (name === '!') return this.behind;
    if (/^\d+$/.test(name)) return s.args[Number(name) - 1];
    if (name === 'PWD') return s.cwd;
    if (name === 'RANDOM') return String((this.fs.now() * 7919) % 32768);
    return s.env.get(name);
  }
  /** What stands in ${ }. */
  private inside(src: string, s: Session, io: Io): string {
    if (/^#\w+$/.test(src)) return String((this.value(src.slice(1), s) ?? '').length);
    const m = /^(\w+|[?#@*$!])(.*)$/s.exec(src);
    if (!m) throw new Oops(`bash: \${${src}}: bad substitution`);
    const [, name, rest] = m as unknown as [string, string, string];
    const now = this.value(name, s);
    if (!rest) return now ?? '';
    const text = (t: string) => this.plain(t, s, io);
    const d = /^(:?)([-=+?])(.*)$/s.exec(rest);
    if (d) {
      const none = now === undefined || (d[1] === ':' && now === '');
      if (d[2] === '+') return none ? '' : text(d[3]!);
      if (!none) return now;
      if (d[2] === '?') {
        io.err(`${s.script ?? 'bash'}: ${name}: ${text(d[3]!) || 'parameter null or not set'}\n`);
        throw new Jump('exit', 1);
      }
      if (d[2] === '=') s.env.set(name, text(d[3]!));
      return text(d[3]!);
    }
    const v = now ?? '';
    const cut = /^(%%|%|##|#)(.*)$/s.exec(rest);
    if (cut) {
      const p = pattern(text(cut[2]!));
      const all = Array.from({ length: v.length + 1 }, (_, i) => i);
      const front = cut[1]!.startsWith('#');
      const long = cut[1]!.length === 2;
      const at = (front === long ? all.reverse() : all).find((i) => p.test(front ? v.slice(0, i) : v.slice(i)));
      return at === undefined ? v : front ? v.slice(at) : v.slice(0, at);
    }
    const r = /^\/(\/?)([^/]+)\/?(.*)$/s.exec(rest);
    if (r) return v.replace(new RegExp(source(text(r[2]!)), r[1] ? 'g' : ''), () => text(r[3]!));
    const sub = /^:\s*(-?\d+)(?::(\d+))?$/.exec(rest);
    if (sub) return v.substr(Number(sub[1]), sub[2] === undefined ? undefined : Number(sub[2]));
    if (rest === '^^') return v.toUpperCase();
    if (rest === ',,') return v.toLowerCase();
    if (rest === '^') return v.charAt(0).toUpperCase() + v.slice(1);
    throw new Oops(`bash: \${${src}}: bad substitution`);
  }
  /** Replaces variables in a text that is not split into words. */
  private plain(t: string, s: Session, io: Io): string {
    const l = parse(`: "${t.replace(/"/g, '\\"')}"`)[0]!.first.cmds[0] as Extract<Cmd, { c: 'simple' }>;
    return this.words(l.words.slice(1), s, io).join(' ');
  }
  /** What a command prints, without the last line break: $( ). */
  capture(src: string, s: Session, io: Io): string {
    let got = '';
    this.sub = this.script(src, this.copy(s), { in: { s: '' }, out: (t) => void (got += t), err: io.err, tty: false });
    return got.replace(/\n+$/, '');
  }
  private part(p: Word[number], s: Session, io: Io): string {
    if (p.k === 'text') return p.s;
    if (p.k === 'var') return this.inside(p.s, s, io);
    if (p.k === 'run') return this.capture(p.s, s, io);
    return String(math(p.s.replace(/\$\{?(\w+)\}?/g, (_, n: string) => this.value(n, s) ?? '0'), (n) => this.value(n, s) ?? '0'));
  }
  /** A word as a pattern for `case`: what stands in quotation marks has no special meaning. */
  private glob(w: Word, s: Session, io: Io): string {
    return w.map((p) => (p.quoted ? this.part(p, s, io).replace(/[*?[\]\\]/g, '\\$&') : this.part(p, s, io))).join('');
  }
  /** Turns words into the arguments that a command gets. */
  words(list: Word[], s: Session, io: Io, split = true): string[] {
    const out: string[] = [];
    for (const w of split ? list.flatMap(braces) : list) {
      type Field = { s: string; g: string; any: boolean };
      const fields: Field[] = [];
      let now: Field | null = null;
      const add = (t: string, quoted: boolean) => {
        now ??= { s: '', g: '', any: false };
        now.s += t;
        now.g += quoted ? t.replace(/[*?[\]\\]/g, '\\$&') : t;
        if (!quoted && /[*?[]/.test(t)) now.any = true;
      };
      const close = () => {
        if (now) fields.push(now);
        now = null;
      };
      w.forEach((p, i) => {
        if (p.k === 'text') {
          let t = p.s;
          if (i === 0 && !p.quoted && t.startsWith('~')) {
            const m = /^~([\w-]*)/.exec(t)!;
            const home = m[1] ? this.fs.users.get(m[1])?.home : s.env.get('HOME');
            if (home && (t.length === m[0].length || t[m[0].length] === '/')) (add(home, true), (t = t.slice(m[0].length)));
          }
          if (t || p.quoted) add(t, p.quoted);
          return;
        }
        if (p.k === 'var' && p.s === '@' && p.quoted) {
          s.args.forEach((x, j) => {
            if (j) close();
            add(x, true);
          });
          return;
        }
        const v = this.part(p, s, io);
        if (p.quoted || !split) return add(v, true);
        const bits = v.split(/[ \t\n]+/);
        bits.forEach((b, j) => {
          if (j) close();
          if (b) add(b, false);
        });
      });
      close();
      for (const f of fields) {
        const hits = split && f.any ? this.match(f.g, s) : [];
        out.push(...(hits.length ? hits : [f.s]));
      }
    }
    return out;
  }
  /** Files that fit a pattern like *.txt or src/?.js. */
  private match(glob: string, s: Session): string[] {
    const abs = glob.startsWith('/');
    let found = [abs ? '/' : ''];
    for (const part of glob.split('/').filter(Boolean)) {
      const any = /(^|[^\\])[*?[]/.test(part);
      const next: string[] = [];
      for (const f of found) {
        const dir = this.fs.abs(f || '.', s.cwd);
        const join = (n: string) => (f && !f.endsWith('/') ? `${f}/${n}` : f + n);
        if (!this.fs.is(dir, 'dir')) continue;
        if (!any) {
          const n = part.replace(/\\(.)/g, '$1');
          if (n === '..' || n === '.' || this.fs.find(this.fs.abs(n, dir), 'root', false)) next.push(join(n));
          continue;
        }
        const d = this.fs.find(dir)!;
        if (!this.fs.may(s.user, d, 4)) continue;
        const p = pattern(part);
        next.push(...[...d.kids.keys()].filter((n) => p.test(n) && (!n.startsWith('.') || part.startsWith('.'))).sort((x, y) => (x.toLowerCase() < y.toLowerCase() ? -1 : x.toLowerCase() > y.toLowerCase() ? 1 : x < y ? 1 : -1)).map(join));
      }
      found = next;
    }
    return found;
  }
  /** What the Tab key makes out of an unfinished line. */
  tab(line: string): string {
    const m = /^(.*?)((?:\\.|[^\s\\|;&<>])*)$/s.exec(line)!;
    const [before, word] = [m[1]!, m[2]!];
    let names: string[];
    let head = '';
    if (!before.trim() || /[|;&]\s*$/.test(before) || (/^\s*sudo\s+$/.test(before) && !word.includes('/'))) {
      if (word.includes('/')) names = [];
      else return this.finish(before, '', word, [...this.tools.keys(), ...this.s.aliases.keys()].filter((n) => n.startsWith(word) && /^[a-z]/.test(n)).map((n) => `${n} `));
    }
    const at = word.lastIndexOf('/');
    head = word.slice(0, at + 1);
    const dir = this.fs.abs((head || '.').replace(/^~(?=\/)/, this.s.env.get('HOME') ?? '/'), this.s.cwd);
    if (!this.fs.is(dir, 'dir')) return line;
    const d = this.fs.find(dir)!;
    if (!this.fs.may(this.s.user, d, 4)) return line;
    const start = word.slice(at + 1).replace(/\\(.)/g, '$1');
    names = [...d.kids].filter(([n]) => n.startsWith(start) && (start || !n.startsWith('.'))).map(([n, k]) => n.replace(/[ ()'&$]/g, '\\$&') + (k.kind === 'dir' ? '/' : ' '));
    return this.finish(before, head, word.slice(at + 1), names);
  }
  private finish(before: string, head: string, word: string, names: string[]): string {
    const all = [...new Set(names)].sort();
    if (!all.length) return `${before}${head}${word}`;
    if (all.length === 1) return `${before}${head}${all[0]}`;
    let same = all[0]!.trimEnd();
    for (const n of all) while (!n.startsWith(same)) same = same.slice(0, -1);
    return `${before}${head}${same.length > word.length ? same : word}`;
  }
}

/** {a,b} and {1..5}, before anything else happens. */
function braces(w: Word): Word[] {
  for (const [i, p] of w.entries()) {
    if (p.k !== 'text' || p.quoted) continue;
    const m = /\{([^{}]*,[^{}]*)\}|\{(-?\d+)\.\.(-?\d+)\}|\{([a-z])\.\.([a-z])\}/i.exec(p.s);
    if (!m) continue;
    let bits: string[];
    if (m[1] !== undefined) bits = m[1].split(',');
    else if (m[2] !== undefined) {
      const [a, b] = [Number(m[2]), Number(m[3])];
      const wide = /^0\d/.test(m[2]) ? m[2].length : 0;
      bits = Array.from({ length: Math.min(500, Math.abs(b - a) + 1) }, (_, k) => String(a <= b ? a + k : a - k).padStart(wide, '0'));
    } else {
      const [a, b] = [m[4]!.charCodeAt(0), m[5]!.charCodeAt(0)];
      bits = Array.from({ length: Math.abs(b - a) + 1 }, (_, k) => String.fromCharCode(a <= b ? a + k : a - k));
    }
    return bits.flatMap((b) => braces([...w.slice(0, i), { ...p, s: p.s.slice(0, m.index) + b + p.s.slice(m.index + m[0].length) }, ...w.slice(i + 1)]));
  }
  return [w];
}
/** A pattern of the shell as a regular expression. */
export function source(glob: string): string {
  let r = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]!;
    const set = c === '[' ? /^\[(!|\^)?(\]?[^\]]*)\]/.exec(glob.slice(i)) : null;
    if (c === '*') r += '.*';
    else if (c === '?') r += '.';
    else if (set) {
      r += `[${set[1] ? '^' : ''}${set[2]!.replace(/\[:(\w+):\]/g, (_, k: string) => ({ digit: '0-9', alpha: 'A-Za-z', upper: 'A-Z', lower: 'a-z' })[k] ?? '').replace(/\\/g, '\\\\')}]`;
      i += set[0].length - 1;
    } else if (c === '\\') r += (glob[++i] ?? '\\').replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    else r += c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  }
  return r;
}
export const pattern = (glob: string): RegExp => new RegExp(`^${source(glob)}$`, 's');

/** What stands in $(( )): whole numbers only, as in the real shell. */
export function math(src: string, value: (name: string) => string): number {
  const toks = src.match(/\d+|[A-Za-z_]\w*|\*\*|[<>=!]=|&&|\|\||[-+*/%()<>!?:]/g) ?? [];
  let i = 0;
  const POWER: Record<string, number> = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6, '**': 8 };
  const one = (): number => {
    const t = toks[i++];
    if (t === undefined) return 0;
    if (t === '(') {
      const v = all(0);
      i++;
      return v;
    }
    if (t === '-') return -one();
    if (t === '+') return one();
    if (t === '!') return Number(!one());
    if (/^\d/.test(t)) return parseInt(t, /^0\d/.test(t) ? 8 : 10);
    return parseInt(value(t), 10) || 0;
  };
  const all = (min: number): number => {
    let a = one();
    for (let op = toks[i]; op !== undefined && (POWER[op] ?? 0) > min; op = toks[i]) {
      i++;
      const b = all(op === '**' ? POWER[op]! - 1 : POWER[op]!);
      if ((op === '/' || op === '%') && b === 0) throw new Oops(`bash: ${src.trim()}: division by 0 (error token is "${b}")`);
      a = { '+': a + b, '-': a - b, '*': a * b, '/': Math.trunc(a / b), '%': a % b, '**': a ** b, '==': +(a === b), '!=': +(a !== b), '<': +(a < b), '>': +(a > b), '<=': +(a <= b), '>=': +(a >= b), '&&': +(!!a && !!b), '||': +(!!a || !!b) }[op]!;
    }
    if (!min && toks[i] === '?') {
      i++;
      const b = all(0);
      i++;
      const c = all(0);
      return a ? b : c;
    }
    return a;
  };
  return all(0);
}
export { last };
