/** Runs what parse.ts has read: variables, patterns, pipes, redirections, loops. The commands themselves are in tools.ts. */
import { Files, Oops, last } from './files.ts';
import { parse, SyntaxOops, type Bit, type Cmd, type List, type Pipe, type Put, type Redir, type Word } from './parse.ts';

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
  /** What `set` has switched on: e, u, x, pipefail … */
  opts: Set<string>;
  /** Above 0: somebody looks at the result, for example `if`. Then a mistake does not end the script. */
  soft: number;
  /** Lists: names=(ana ben). */
  lists: Map<string, string[]>;
  /** Variables that may not change any more. */
  fixed: Set<string>;
  /** One for each function that is running: what its `local` names were before. */
  frames: Map<string, string | undefined>[];
  /** Where the output of the whole script goes, for `exec >file`. */
  top?: Io;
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
/** Only this line ends, for example because of a name that nobody knows, at the prompt. */
class Stop extends Error {}
const MANY = 1500;
const KEEPS = new Set(['read', 'mapfile', 'readarray', 'eval', 'source', '.', 'cd', 'export', 'set', 'shift', 'local', 'declare', 'getopts']);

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
  /** What new files of normal people do not get. On an Ubuntu server, the own group may write. */
  umask = 0o022;
  session(user: string, cwd?: string): Session {
    const home = this.fs.users.get(user)?.home ?? '/';
    const env = new Map(Object.entries({ HOME: home, USER: user, LOGNAME: user, SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'en_US.UTF-8', PWD: cwd ?? home }));
    return { user, cwd: cwd ?? home, env, exported: new Set(env.keys()), args: [], last: 0, mask: user === 'root' ? 0o022 : this.umask, fns: new Map(), aliases: new Map([['ll', 'ls -l'], ['la', 'ls -A']]), line: 0, opts: new Set(), soft: 0, lists: new Map(), fixed: new Set(), frames: [] };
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
      } else if (e instanceof Stop) {
        this.s.last = 1;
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
  /** Whoever starts something by himself, like cron, gets his own patience. */
  rest(): void {
    this.steps = 0;
  }
  /** Runs a text in a session of its own: scripts, and what stands in $( ). */
  script(src: string, s: Session, io: Io): number {
    if (++this.deep > 24) throw new Oops('bash: too deep, a script calls itself without an end');
    const before = s.top;
    // `exec >file` changes this one, and so the rest of the script.
    const mine = (s.top = { ...io });
    const all = (list: List): number => {
      for (const a of list)
        try {
          this.run([a], s, mine);
        } catch (e) {
          if (!(e instanceof Stop) || !s.script) throw e;
          s.last = 1;
        }
      return s.last;
    };
    try {
      return all(parse(src));
    } catch (e) {
      if (e instanceof Jump && e.how === 'exit') return e.n;
      if (e instanceof SyntaxOops) {
        try {
          all(e.done);
        } catch (f) {
          if (f instanceof Jump && f.how === 'exit') return f.n;
          throw f;
        }
        const at = `${s.script ?? 'bash'}: ${s.script && e.line ? `line ${e.line}: ` : ''}`;
        mine.err(`${at}${e.message}\n${e.show && s.script && e.line ? `${at}\`${src.split('\n')[e.line - 1]}'\n` : ''}`);
        return 2;
      }
      throw e;
    } finally {
      s.top = before;
      this.deep--;
    }
  }
  copy(s: Session): Session {
    return { ...s, env: new Map(s.env), exported: new Set(s.exported), fns: new Map(s.fns), aliases: new Map(s.aliases), traps: undefined, opts: new Set(s.opts), lists: new Map(s.lists), fixed: new Set(s.fixed), frames: [], top: undefined };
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
      const all = [a.first, ...a.rest.map(([, p]) => p)];
      let ran = 0;
      s.last = this.softly(s, all.length > 1 || a.first.not, () => this.pipe(a.first, s, io));
      a.rest.forEach(([op, p], i) => {
        if ((op === '&&') !== (s.last === 0)) return;
        ran = i + 1;
        s.last = this.softly(s, i + 1 < a.rest.length || p.not, () => this.pipe(p, s, io));
      });
      if (s.last && ran === all.length - 1 && !s.soft) this.failed(all[ran]!, s, io);
    }
    return s.last;
  }
  /** Runs something whose result somebody looks at: `if`, `while`, `!`, and all but the last of && and ||. */
  private softly<T>(s: Session, yes: boolean, f: () => T): T {
    if (yes) s.soft++;
    try {
      return f();
    } finally {
      if (yes) s.soft--;
    }
  }
  /** Something has failed, and nobody has looked: now `trap … ERR` and `set -e` count. */
  private failed(p: Pipe, s: Session, io: Io): void {
    const c = p.cmds[0]!.c;
    // What is inside of an `if` or of { } has already been seen.
    if (p.not || (p.cmds.length === 1 && !(c === 'simple' || c === 'cond' || c === 'math' || (p.cmds[0] as { sub?: boolean }).sub))) return;
    const code = s.last;
    const text = s.frames.length && !s.opts.has('E') ? undefined : s.traps?.get('ERR');
    if (text) {
      s.traps!.delete('ERR');
      const line = s.line;
      this.now(text, s, io);
      s.line = line;
      s.traps!.set('ERR', text);
      s.last = code;
    }
    if (s.opts.has('e')) throw new Jump('exit', code);
  }
  /** Runs a text that belongs to a trap: the number of the line stays. */
  private now(text: string, s: Session, io: Io): void {
    const l = parse(text);
    for (const a of l) a.line = s.line;
    this.run(l, s, io);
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
    if (p.cmds.length === 1) {
      const code = this.cmd(p.cmds[0]!, s, io);
      s.lists.set('PIPESTATUS', [String(code)]);
      return p.not ? Number(code === 0) : code;
    }
    let input = io.in;
    const codes: number[] = [];
    p.cmds.forEach((c, i) => {
      const end = i === p.cmds.length - 1;
      let buffer = '';
      const mine = this.copy(s);
      const to: Io = { in: input, out: end ? io.out : (t) => void (buffer += t), err: io.err, tty: end && io.tty };
      codes.push(this.script2(() => this.cmd(c, mine, to)));
      input = { s: buffer };
    });
    s.lists.set('PIPESTATUS', codes.map(String));
    const code = (s.opts.has('pipefail') && codes.filter(Boolean).pop()) || codes[codes.length - 1]!;
    return p.not ? Number(code === 0) : code;
  }
  private say(s: Session, io: Io, text: string): void {
    // On Ubuntu, sh is not bash but dash, and uses fewer words.
    if (/^(\/bin\/)?sh$/.test(s.script ?? '')) return void io.err(`${s.script}: ${s.line}: ${text.replace(/: command not found$/, ': not found')}\n`);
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
      if (r.op === '<<<' || r.op === '<<') {
        now.in = { s: r.op === '<<' ? this.words([r.to], s, io, false)[0]! : `${to}\n` };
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
        for (const [test, body] of c.when) if (this.softly(s, true, () => this.run(test, s, io)) === 0) return this.run(body, s, io);
        return c.other ? this.run(c.other, s, io) : 0;
      case 'cond':
        if (s.opts.has('x')) this.trace(s, outer, `[[ ${c.bits.map((b) => ('op' in b ? b.op : quote(this.words([b.w], s, io, false)[0]!))).join(' ')} ]]`);
        return Number(!this.cond(c.bits, s, io));
      case 'math':
        return Number(this.math(c.s, s, io) === 0);
      case 'loop': {
        let code = 0;
        for (this.math(c.parts[0], s, io); !c.parts[1].trim() || this.math(c.parts[1], s, io) !== 0; this.math(c.parts[2], s, io)) if (!loop(() => (code = this.run(c.body, s, io)))) break;
        return code;
      }
      case 'while': {
        let code = 0;
        // `while read line` takes its input line by line.
        while ((this.softly(s, true, () => this.run(c.test, s, io)) === 0) !== c.until) if (!loop(() => (code = this.run(c.body, s, io)))) break;
        return code;
      }
      case 'for': {
        let code = 0;
        const list = c.words ? this.words(c.words, s, io) : s.args;
        for (const w of list) {
          if (s.opts.has('x')) this.trace(s, outer, `for ${c.name} in ${list.map(quote).join(' ')}`);
          if (!this.set(s, c.name, w, io)) return 1;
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
  /** What `set -x` shows. */
  private trace(s: Session, io: Io, text: string): void {
    io.err(`${'+'.repeat(this.inner + 1)} ${text}\n`);
  }
  /** How many $( ) are around what runs now. */
  private inner = 0;
  /** Gives a variable a new value, if that is allowed. */
  set(s: Session, name: string, v: string, io: Io): boolean {
    if (s.fixed.has(name)) {
      this.say(s, io, `${name}: readonly variable`);
      // The whole line is given up, also if it called a function.
      if (s.script) throw new Stop();
      return false;
    }
    s.lists.delete(name);
    s.env.set(name, v);
    return true;
  }
  private put(p: Put, s: Session, io: Io): boolean {
    if (p.list || p.at) {
      if (s.fixed.has(p.name)) return this.set(s, p.name, '', io);
      const old = s.lists.get(p.name) ?? (s.env.has(p.name) ? [s.env.get(p.name)!] : []);
      if (p.list) {
        s.lists.set(p.name, [...(p.more ? old : []), ...this.words(p.list, s, io)]);
        s.env.delete(p.name);
        return true;
      }
      const at = this.math(this.words([p.at!], s, io, false)[0]!, s, io);
      const v = this.words([p.w], s, io, false)[0] ?? '';
      const now = [...old];
      now[at < 0 ? now.length + at : at] = p.more ? (now[at] ?? '') + v : v;
      s.lists.set(p.name, now);
      s.env.delete(p.name);
      return true;
    }
    const v = this.words([p.w], s, io, false).join(' ');
    if (p.more && s.lists.has(p.name)) return (s.lists.get(p.name)![0] = (s.lists.get(p.name)![0] ?? '') + v), true;
    return this.set(s, p.name, p.more ? (s.env.get(p.name) ?? '') + v : v, io);
  }
  private simple(c: Extract<Cmd, { c: 'simple' }>, s: Session, io: Io, outer: Io): number {
    const args = this.words(c.words, s, io);
    // local list=(a b) and declare -a list=(a b)
    const extra = c.set.filter((p) => p.name.startsWith('='));
    const set = c.set.filter((p) => !p.name.startsWith('='));
    if (!args.length) {
      this.sub = 0;
      for (const p of set) {
        const ok = this.put(p, s, io);
        if (s.opts.has('x')) this.trace(s, outer, p.list ? `${p.name}${p.more ? '+' : ''}=(${this.words(p.list, s, io).map(quote).join(' ')})` : `${p.name}=${s.env.get(p.name) ? quote(s.env.get(p.name)!) : ''}`);
        if (!ok) return 1;
      }
      return set.length ? this.sub : 0;
    }
    // An alias is replaced once, and only as the first word.
    const other = !s.script && c.words[0]!.length === 1 && c.words[0]![0]!.k === 'text' && !c.words[0]![0]!.quoted ? s.aliases.get(args[0]!) : undefined;
    if (other) args.splice(0, 1, ...this.words((parse(other)[0]!.first.cmds[0] as Extract<Cmd, { c: 'simple' }>).words, s, io));
    if (s.opts.has('x')) this.trace(s, outer, `${set.map((p) => `${p.name}=${quote(this.words([p.w], s, io, false).join(' '))} `).join('')}${args.map(quote).join(' ')}`);
    // exec >file: from now on, everything goes there.
    if (args[0] === 'exec' && args.length === 1) {
      if (c.redirs.length && s.top) Object.assign(s.top, io);
      return 0;
    }
    let mine = s;
    if (set.length && (KEEPS.has(args[0]!) || s.fns.has(args[0]!))) {
      // These change the shell itself. Only the names in front of them go back to what they were.
      const old = set.map((p) => [p.name, s.env.get(p.name)] as const);
      try {
        for (const p of set) if (!this.put(p, s, io)) return 1;
        return this.exec(args[0]!, args.slice(1), s, io, outer);
      } finally {
        for (const [k, v] of old) v === undefined ? s.env.delete(k) : s.env.set(k, v);
      }
    }
    if (set.length) {
      mine = this.copy(s);
      for (const p of set) if (!this.put(p, mine, io)) return 1;
      set.forEach((p) => mine.exported.add(p.name));
    }
    const code = this.exec(args[0]!, args.slice(1), mine, io, outer);
    for (const p of extra) this.put({ ...p, name: p.name.slice(1) }, s, io);
    if (mine !== s) (s.cwd = mine.cwd, (s.line = mine.line));
    return code;
  }
  /** [[ … ]] */
  private cond(bits: Bit[], s: Session, io: Io): boolean {
    let i = 0;
    const op = (...o: string[]) => bits[i] !== undefined && 'op' in bits[i]! && o.includes((bits[i] as { op: string }).op);
    const text = (skip: boolean) => {
      const b = bits[i++];
      return !b || skip ? '' : 'op' in b ? b.op : this.words([b.w], s, io, false)[0]!;
    };
    const raw = (n = 0) => {
      const b = bits[i + n];
      return b && 'w' in b ? b.s : b && 'op' in b ? b.op : undefined;
    };
    const num = (t: string) => this.math(t || '0', s, io);
    const one = (skip: boolean): boolean => {
      if (op('!')) return i++, !one(skip);
      if (op('(')) {
        i++;
        const v = or(skip);
        i++;
        return v;
      }
      const two = raw(1);
      if (two && /^(=|==|!=|=~|<|>|-eq|-ne|-lt|-le|-gt|-ge|-nt|-ot)$/.test(two)) {
        const a = text(skip);
        i++;
        const b = bits[i];
        if (skip || !b || 'op' in b) return i++, false;
        if (two === '=~') {
          i++;
          const re = b.w.map((p) => (p.quoted && p.k !== 'text' ? this.part(p, s, io).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : p.quoted ? p.s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : this.part(p, s, io))).join('');
          const m = new RegExp(re.replace(/\[:(\w+):\]/g, (_, k: string) => ({ digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s' })[k] ?? '')).exec(a);
          s.lists.set('BASH_REMATCH', m ? [...m].map((x) => x ?? '') : []);
          return !!m;
        }
        if (two === '=' || two === '==' || two === '!=') {
          i++;
          return pattern(this.glob(b.w, s, io)).test(a) === (two !== '!=');
        }
        const v = text(false);
        if (two === '<') return a < v;
        if (two === '>') return a > v;
        if (/^-[no]t$/.test(two)) return this.exec('test', [a, two, v], s, io) === 0;
        const [p, q] = [num(a), num(v)];
        return { '-eq': p === q, '-ne': p !== q, '-lt': p < q, '-le': p <= q, '-gt': p > q, '-ge': p >= q }[two]!;
      }
      const flag = raw();
      if (flag && /^-[a-zA-Z]$/.test(flag) && raw(1) !== undefined && !['&&', '||', ')'].includes(raw(1)!)) {
        i++;
        const v = text(skip);
        if (skip) return false;
        if (flag === '-z') return v === '';
        if (flag === '-n') return v !== '';
        if (flag === '-v') return this.value(v, s) !== undefined;
        return this.exec('test', [flag, v], s, io) === 0;
      }
      return text(skip) !== '';
    };
    const and = (skip: boolean): boolean => {
      let v = one(skip);
      while (op('&&')) (i++, (v = one(skip || !v) && v));
      return v;
    };
    const or = (skip: boolean): boolean => {
      let v = and(skip);
      while (op('||')) (i++, (v = and(skip || v) || v));
      return v;
    };
    return or(false);
  }
  /** What stands in (( )), $(( )) and in the brackets of a list. */
  private math(src: string, s: Session, io: Io): number {
    return math(/[$`]/.test(src) ? this.plain(src, s, io) : src, (n) => this.value(n, s) ?? '0', (n, v) => void this.set(s, n, String(v), io), s);
  }
  /** What the last $( ) gave back, for lines like x=$(false). */
  private sub = 0;

  exec(name: string, a: string[], s: Session, io: Io, outer: Io = io): number {
    const fn = s.fns.get(name);
    if (fn) {
      const old = s.args;
      const frame = new Map<string, string | undefined>();
      s.args = a;
      s.frames.push(frame);
      try {
        return this.run(fn, s, io);
      } catch (e) {
        if (e instanceof Jump && e.how === 'return') return e.n;
        throw e;
      } finally {
        s.args = old;
        s.frames.pop();
        for (const [k, v] of frame) {
          s.lists.delete(k);
          if (v === undefined) s.env.delete(k);
          else s.env.set(k, v);
        }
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
        return this.file(name, n.data, a, s, io, flags(n.data));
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
      if (n && this.fs.may(s.user, n, 1)) return this.file(path, n.data, a, s, io, flags(n.data));
    }
    this.say(s, outer, `${name}: command not found`);
    return 127;
  }
  /** bash -n: can this be read at all? */
  check(name: string, text: string, io: Io): number {
    try {
      parse(text);
      return 0;
    } catch (e) {
      if (!(e instanceof SyntaxOops)) throw e;
      io.err(`${name}: ${e.line ? `line ${e.line}: ` : ''}${e.message}\n${e.show && e.line ? `${name}: line ${e.line}: \`${text.split('\n')[e.line - 1]}'\n` : ''}`);
      return 2;
    }
  }
  /** A script in a file, in a session of its own. Only what was exported goes along. */
  file(name: string, text: string, a: string[], s: Session, io: Io, opts: string[] = []): number {
    const mine: Session = { ...this.copy(s), args: a, script: name, line: 0, fns: new Map(), aliases: new Map(), opts: new Set(opts), soft: 0, lists: new Map(), fixed: new Set() };
    for (const k of [...mine.env.keys()]) if (!mine.exported.has(k)) mine.env.delete(k);
    this.since = this.fs.now();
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
    if (name === 'LINENO') return String(s.line);
    if (name === 'SECONDS') return String(this.fs.now() - this.since);
    if (name === '-') return `h${[...s.opts].filter((o) => o.length === 1).join('')}B`;
    return s.lists.get(name)?.[0] ?? s.env.get(name);
  }
  private since = 0;
  /** "$@" and "${names[@]}" stay separate words, whatever is in them. */
  private many(src: string, s: Session): string[] | undefined {
    const m = /^(!?)(?:@|(\w+)\[@\])(?::(\d+)(?::(\d+))?)?$/.exec(src);
    if (!m) return undefined;
    const all = m[2] === undefined ? s.args : (s.lists.get(m[2]) ?? (s.env.has(m[2]) ? [s.env.get(m[2])!] : []));
    if (m[1]) return Object.keys(all);
    const from = m[3] === undefined ? 0 : Math.max(0, Number(m[3]) - (m[2] === undefined ? 1 : 0));
    return Object.values(all).slice(from, m[4] === undefined ? undefined : from + Number(m[4]));
  }
  /** Nobody has said what this name means, and `set -u` is on. */
  private unknown(name: string, s: Session, io: Io): never {
    this.say(s, io, `${/^\d+$/.test(name) ? '$' : ''}${name}: unbound variable`);
    if (s.script) throw new Jump('exit', 1);
    throw new Stop();
  }
  /** What stands in ${ }. */
  private inside(src: string, s: Session, io: Io): string {
    const long = /^#(\w+\[[^\]@*]+\])$/.exec(src);
    if (long) return String(this.inside(long[1]!, s, io).length);
    const count = /^#(\w+)(\[[@*]\])?$/.exec(src);
    if (count?.[2]) return String(Object.keys(s.lists.get(count[1]!) ?? (s.env.has(count[1]!) ? [1] : [])).length);
    if (count) return String((this.value(count[1]!, s) ?? (s.opts.has('u') ? this.unknown(count[1]!, s, io) : '')).length);
    if (/^!?\w+\[@\]|^@:/.test(src)) return (this.many(src, s) ?? []).join(' ');
    const m = /^(\w+|[?#@*$!-])(\[[^\]]*\])?(.*)$/s.exec(src);
    if (!m) throw new Oops(`bash: \${${src}}: bad substitution`);
    const [, name, at, rest] = m as unknown as [string, string, string | undefined, string];
    const list = at && Object.values(s.lists.get(name) ?? (s.env.has(name) ? [s.env.get(name)!] : []));
    const i = at && at !== '[*]' ? this.math(at.slice(1, -1), s, io) : 0;
    const now = list ? (at === '[*]' ? list.join((s.env.get('IFS') ?? ' ').charAt(0)) : list[i < 0 ? list.length + i : i]) : name === '*' ? s.args.join((s.env.get('IFS') ?? ' ').charAt(0)) : this.value(name, s);
    if (now === undefined && s.opts.has('u') && !/^:?[-=+?]/.test(rest)) this.unknown(at ? `${name}${at}` : name, s, io);
    if (!rest) return now ?? '';
    const text = (t: string) => this.plain(t, s, io);
    const d = /^(:?)([-=+?])(.*)$/s.exec(rest);
    if (d) {
      const none = now === undefined || (d[1] === ':' && now === '');
      if (d[2] === '+') return none ? '' : text(d[3]!);
      if (!none) return now;
      if (d[2] === '?') {
        this.say(s, io, `${name}: ${text(d[3]!) || (d[1] ? 'parameter null or not set' : 'parameter not set')}`);
        if (s.script) throw new Jump('exit', s.script === 'bash' ? 127 : 1);
        throw new Stop();
      }
      if (d[2] === '=') this.set(s, name, text(d[3]!), io);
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
    const mine = this.copy(s);
    // Without this, a mistake in there would not be seen: `set -e` does not count in $( ).
    mine.opts.delete('e');
    this.inner++;
    try {
      this.sub = this.script(src, mine, { in: { s: '' }, out: (t) => void (got += t), err: io.err, tty: false });
    } finally {
      this.inner--;
    }
    return got.replace(/\n+$/, '');
  }
  private holes = 0;
  private part(p: Word[number], s: Session, io: Io): string {
    if (p.k === 'text') return p.s;
    if (p.k === 'var') return this.inside(p.s, s, io);
    if (p.k === 'run') return this.capture(p.s, s, io);
    if (p.k === 'file') {
      // <( ): what a command prints, as if it were a file.
      const path = `/dev/fd/${63 - this.holes++ % 40}`;
      this.fs.mkdirs('/dev/fd');
      const text = this.capture(p.s, s, io);
      this.fs.write(path, text && `${text}\n`).mode = 0o644;
      return path;
    }
    return String(this.math(p.s, s, io));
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
        const many = split && p.k === 'var' && p.quoted ? this.many(p.s, s) : undefined;
        if (many) {
          many.forEach((x, j) => {
            if (j) close();
            add(x, true);
          });
          return;
        }
        const v = this.part(p, s, io);
        if (p.quoted || !split) return add(v, true);
        const ifs = s.env.get('IFS');
        const bits = ifs === undefined ? v.split(/[ \t\n]+/) : ifs ? v.replace(/^\s+|\s+$/g, (t) => ([...t].every((c) => ifs.includes(c)) ? '' : t)).split(new RegExp(`[${ifs.replace(/[\]\\^-]/g, '\\$&')}]${/^\s+$/.test(ifs) ? '+' : ''}`)) : [v];
        bits.forEach((b, j) => {
          if (j) close();
          if (b || (ifs && j && j < bits.length - 1)) add(b, false);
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

/** #!/bin/bash -e */
const flags = (text: string): string[] => [...(/^#! ?\S*\/(?:ba|da)?sh +-([a-z]+)\s*$/m.exec(text.slice(0, 80).split('\n')[0]!)?.[1] ?? '')];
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

/** Puts a word into quotation marks if it needs some, as `set -x` does. */
export const quote = (t: string): string => (/^[\w@%+=:,./-]+$/.test(t) ? t : /[\n\t\x1b]/.test(t) ? `$'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\x1b/g, '\\E')}'` : `'${t.replace(/'/g, "'\\''")}'`);

/** What stands in $(( )): whole numbers only, as in the real shell. */
export function math(src: string, value: (name: string) => string, put: (name: string, v: number) => void = () => undefined, s?: Session): number {
  const toks = src.match(/\d+(?:#\w+)?|[A-Za-z_]\w*|\*\*|\+\+|--|[-+*/%]=|[<>=!]=|&&|\|\||[-+*/%()<>!?:=,]/g) ?? [];
  let i = 0;
  const POWER: Record<string, number> = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6, '**': 8 };
  const of = (n: string) => parseInt(value(n), 10) || 0;
  const count = (op: string, a: number, b: number): number => {
    if ((op === '/' || op === '%') && b === 0) throw new Oops(`${s?.script ? `${s.script}: line ${s.line}` : 'bash'}: ${src.trim()}: division by 0 (error token is "${b}")`);
    return { '+': a + b, '-': a - b, '*': a * b, '/': Math.trunc(a / b), '%': a % b, '**': a ** b, '==': +(a === b), '!=': +(a !== b), '<': +(a < b), '>': +(a > b), '<=': +(a <= b), '>=': +(a >= b), '&&': +(!!a && !!b), '||': +(!!a || !!b) }[op]!;
  };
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
    if (t === '++' || t === '--') {
      const n = toks[i++] ?? '';
      const v = of(n) + (t === '++' ? 1 : -1);
      put(n, v);
      return v;
    }
    const base = /^(\d+)#(\w+)$/.exec(t);
    if (base) return parseInt(base[2]!, Number(base[1]));
    if (/^\d/.test(t)) return parseInt(t, /^0x/i.test(t) ? 16 : /^0\d/.test(t) ? 8 : 10);
    const next = toks[i];
    if (next === '++' || next === '--') {
      i++;
      const v = of(t);
      put(t, v + (next === '++' ? 1 : -1));
      return v;
    }
    if (next !== undefined && /^[-+*/%]?=$/.test(next)) {
      i++;
      const b = all(0);
      const v = next === '=' ? b : count(next[0]!, of(t), b);
      put(t, v);
      return v;
    }
    return of(t);
  };
  const all = (min: number): number => {
    let a = one();
    for (let op = toks[i]; op !== undefined && (POWER[op] ?? 0) > min; op = toks[i]) {
      i++;
      a = count(op, a, all(op === '**' ? POWER[op]! - 1 : POWER[op]!));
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
  let v = all(0);
  while (toks[i] === ',') (i++, (v = all(0)));
  return v;
}
export { last };
