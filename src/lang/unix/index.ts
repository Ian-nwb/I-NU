/** A whole small Linux: a file system, a shell with its commands, users, processes, and Git. */
import { Files, parent } from './files.ts';
import { gh, git, gitTwin } from './git.ts';
import type { Answer, Ask } from './nginx.ts';
import { SAVED, STOP } from './keys.ts';
import { unfinished } from './parse.ts';
import { Shell, type Session } from './shell.ts';
import { system, type SystemWorld } from './system.ts';
import { TOOLS } from './tools.ts';

export interface LinuxWorld extends SystemWorld {
  name: string;
  /** Who sits in front of it. ana, if nothing is said. */
  user?: string;
  /** Its address in the network. */
  ip?: string;
  /** Other machines in the same network: ssh, scp, rsync and curl get there. */
  machines?: Record<string, Omit<LinuxWorld, 'name' | 'machines'>>;
  /** It is switched off. */
  off?: boolean;
  /** Files that are there from the beginning. ~ is the home of the user, a name with / at the end is a folder. */
  files?: Record<string, string>;
}
/** Monday, June 1, 2026, nine o'clock in the morning in Manila. */
const START = Date.UTC(2026, 5, 1, 1, 0, 0) / 1000;
export { SAVED, STOP };

export class Linux {
  time = START;
  readonly fs: Files;
  readonly sh: Shell;
  readonly user: string;
  readonly host: string;
  /** What has happened in the background, to be said before the next prompt. */
  news: () => string = () => '';
  /** The number that the next process gets. */
  pid = 2533;
  /** Called when the world is built, so that the disk knows how full it is at the beginning. */
  ready: () => void = () => undefined;
  readonly ip: string;
  off: boolean;
  /** All machines of the network by name, also this one. */
  readonly net: Map<string, Linux>;
  /** Signed in on another machine, with ssh. */
  far?: { to: Linux; name: string };
  /** Its own key, by which others recognize it. */
  key = '';
  /** Set by web.ts: answers to what comes in on a port. `sites`: with real settings of nginx. */
  serve: (a: Ask, inside?: boolean) => Answer | undefined = () => undefined;
  sites = false;
  /** Set by system.ts: does anybody get to this port, and is somebody listening there? */
  door: (port: number, from: string) => 'open' | 'wall' | 'off' = () => 'open';
  /** With `from`, somebody asks from another machine. */
  listens: (port: number, from?: string) => boolean = () => false;
  /** Set by net.ts: may somebody come in with these keys? Undefined means yes, 'password' that one is needed. */
  knock: (user: string, keys: string[], password: boolean) => string | undefined = () => 'Permission denied';
  came: (user: string, from: string, how: string) => void = () => undefined;
  /** Set by server.ts: may this user do that with sudo, and what may he do at all? */
  may: (user: string, cmd: string, args: string[], as: string) => 'all' | 'yes' | 'no' | 'never' = () => 'never';
  rights: (user: string) => string = () => '';
  /** The kernel that is running. A newer one only counts after a restart. */
  release = '6.8.0-52-generic';
  /** The ssh server reads its settings again. */
  sshd: () => void = () => undefined;
  /** Has this account ended? See chage. */
  ended: (user: string) => boolean = () => false;
  /** Somebody has a shell here, from another machine, and goes again. */
  sits: (user: string, from: string) => void = () => undefined;
  leaves: () => void = () => undefined;
  /** Somebody has signed out over there. A tunnel that came with the shell is gone, too. */
  left: () => void = () => undefined;
  /** There are other machines, too. Then this one has a few files more. */
  readonly wide: boolean;
  /** Starting again: it comes back at this moment. */
  back?: number;
  /** Set by system.ts: the machine starts again. */
  start: () => void = () => undefined;
  /** What stands there after signing in. */
  greets: () => string = () => '';

  constructor(w: LinuxWorld, net?: Map<string, Linux>) {
    this.user = w.user ?? 'ana';
    this.host = w.name;
    this.ip = w.ip ?? '192.168.1.24';
    this.off = !!w.off;
    this.net = net ?? new Map();
    this.wide = !!net || !!w.machines;
    this.fs = new Files(() => this.time);
    const { fs } = this;
    this.time = START - 86400 * 30;
    fs.users.set('root', { uid: 0, home: '/root', groups: ['root'], shell: '/bin/bash' });
    fs.groups.set('root', 0);
    for (const d of '/usr/bin /usr/local/bin /usr/share /etc /home /var/log /var/www/html /tmp /dev /proc /opt /srv /mnt /boot /root /etc/systemd/system'.split(' ')) fs.mkdirs(d);
    fs.find('/root')!.mode = 0o700;
    fs.find('/tmp')!.mode = 0o1777;
    fs.put('/bin', fs.make('link', 'root', 0o777, 'usr/bin'));
    const tools = new Map(Object.entries({ ...TOOLS, git, gh }));
    this.sh = new Shell(fs, tools, 'root');
    this.sh.twin = gitTwin;
    this.sh.wait = (n) => void (this.time += Math.round(n));
    system(this, w, tools);
    this.sh.stack = [this.sh.session(this.user)];
    for (const n of tools.keys()) if (/^[a-z][\w-]*$/.test(n) && !fs.is(`/usr/bin/${n}`)) fs.write(`/usr/bin/${n}`, '').mode = ['passwd', 'sudo', 'su', 'mount', 'umount'].includes(n) ? 0o4755 : 0o755;
    this.time = START - 86400 * 3;
    const home = fs.users.get(this.user)!.home;
    for (const [name, text] of Object.entries(w.files ?? {})) {
      const abs = fs.abs(name.replace(/^~/, home), home);
      const who = /^\/home\/([^/]+)/.exec(abs)?.[1] ?? 'root';
      const owner = fs.users.has(who) ? who : 'root';
      if (name.endsWith('/')) fs.mkdirs(abs, owner);
      else {
        fs.mkdirs(parent(abs), owner);
        const n = fs.write(abs, text, owner);
        // Programs may be started.
        if (/^\/usr\/(local\/)?s?bin\//.test(abs)) n.mode = 0o755;
      }
    }
    this.ready();
    this.time = START;
    if (w.machines || net) this.net.set(w.name, this);
    for (const [name, x] of Object.entries(w.machines ?? {})) new Linux({ user: this.user, ...x, name }, this.net);
  }
  /** The beginning of something that goes over several lines, for example a text after <<. */
  half = '';
  get prompt(): string {
    if (this.far) return this.far.to.prompt;
    if (this.half) return '> ';
    const { s } = this.sh;
    const home = this.fs.users.get(s.user)?.home ?? '/';
    const at = s.cwd === home ? '~' : s.cwd.startsWith(`${home}/`) ? `~${s.cwd.slice(home.length)}` : s.cwd;
    return `${s.user}@${this.host}:${at}${s.user === 'root' ? '#' : '$'} `;
  }
  /** Without the name, as long as nobody else sits here. On a phone, every letter counts. */
  get small(): string {
    if (this.far) return this.far.to.prompt;
    if (this.half) return '> ';
    return this.sh.s.user === this.user ? this.prompt.replace(/^[^:]*:/, '') : this.prompt;
  }
  run(line: string): string {
    if (this.far) return this.away(line);
    if (line.startsWith(SAVED)) {
      const o = this.sh.open;
      this.sh.open = undefined;
      return o ? o.save(line.slice(1)).replace(/\n$/, '') : '';
    }
    this.sh.open = undefined;
    if (line === STOP) return (this.half = '');
    if (this.half) line = `${this.half}\n${line}`;
    this.half = '';
    if (unfinished(line)) return (this.half = line), '';
    this.sh.wait(20);
    if (line.trim()) this.sh.history.push(line);
    return (this.sh.line(line) + this.news()).replace(/\n$/, '');
  }
  /** Types something on the machine on which somebody has signed in. */
  private away(line: string): string {
    const { to, name } = this.far!;
    to.until(this.time);
    const over = !to.far && !to.half && to.sh.stack.length === 1 && /^\s*(exit|logout)\s*$/.test(line);
    const out = over ? 'logout' : to.run(line);
    this.until(to.time);
    if (to.off) {
      this.far = undefined;
      return `${out ? `${out}\n` : ''}Connection to ${name} closed by remote host.\nConnection to ${name} closed.`;
    }
    if (!over) return out;
    this.left();
    to.leaves();
    this.far = undefined;
    return `logout\nConnection to ${name} closed.`;
  }
  /** It is as late here as over there. What was due on the way happens now. */
  until(t: number): void {
    if (t > this.time) this.sh.wait(t - this.time);
  }
  tab(line: string): string {
    return this.far ? this.far.to.tab(line) : this.sh.tab(line);
  }
  /** The file that somebody is editing right now. */
  get open(): { path: string; text: string } | undefined {
    return this.far ? this.far.to.open : this.sh.open;
  }
  /** Runs a command somewhere else, so that the student stays where he is. `web1: uptime` runs on another machine. */
  look(command: string): string {
    // web1: uptime means: on this machine.
    const there = /^([a-z][\w-]*): (.*)$/s.exec(command);
    const other = there && this.net.get(there[1]!);
    if (other && other !== this) {
      other.until(Math.max(this.time, other.back ?? 0));
      if (other.back) other.start();
      return other.off ? '' : other.look(there[2]!);
    }
    const { sh } = this;
    const [stack, open] = [sh.stack, sh.open];
    const s: Session = sh.session(this.user);
    sh.stack = [s];
    try {
      return sh.line(command);
    } finally {
      sh.stack = stack;
      sh.open = open;
    }
  }
  private others = new Map<string, Session[]>();
  /** Commands that prepare the exercise. A line that begins with @ben is typed by Ben. */
  prepare(lines: string[]): void {
    const { others } = this;
    for (const l of lines) {
      const m = /^@([a-z][\w-]*)\s+(.*)$/.exec(l);
      if (!m) {
        this.run(l);
        continue;
      }
      const mine = this.sh.stack;
      this.sh.stack = others.get(m[1]!) ?? [this.sh.session(m[1]!)];
      others.set(m[1]!, this.sh.stack);
      this.sh.wait(20);
      this.sh.line(m[2]!);
      this.sh.stack = mine;
    }
    this.sh.history = [];
  }
}
