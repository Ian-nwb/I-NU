/** A whole small Linux: a file system, a shell with its commands, users, processes, and Git. */
import { Files, parent } from './files.ts';
import { gh, git, gitTwin } from './git.ts';
import { Shell, type Session } from './shell.ts';
import { system, type SystemWorld } from './system.ts';
import { TOOLS } from './tools.ts';

export interface LinuxWorld extends SystemWorld {
  name: string;
  /** Who sits in front of it. ana, if nothing is said. */
  user?: string;
  /** Files that are there from the beginning. ~ is the home of the user, a name with / at the end is a folder. */
  files?: Record<string, string>;
}
/** Monday, June 1, 2026, nine o'clock in the morning in Manila. */
const START = Date.UTC(2026, 5, 1, 1, 0, 0) / 1000;
/** This is what an editor sends when somebody saves. */
export const SAVED = '\u0001';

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

  constructor(w: LinuxWorld) {
    this.user = w.user ?? 'ana';
    this.host = w.name;
    this.fs = new Files(() => this.time);
    const { fs } = this;
    this.time = START - 86400 * 30;
    fs.users.set('root', { uid: 0, home: '/root', groups: ['root'], shell: '/bin/bash' });
    fs.groups.set('root', 0);
    for (const d of '/usr/bin /usr/local/bin /usr/share /etc /home /var/log /var/www/html /tmp /dev /proc /opt /srv /mnt /boot /root'.split(' ')) fs.mkdirs(d);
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
        fs.write(abs, text, owner);
      }
    }
    this.ready();
    this.time = START;
  }
  get prompt(): string {
    const { s } = this.sh;
    const home = this.fs.users.get(s.user)?.home ?? '/';
    const at = s.cwd === home ? '~' : s.cwd.startsWith(`${home}/`) ? `~${s.cwd.slice(home.length)}` : s.cwd;
    return `${s.user}@${this.host}:${at}${s.user === 'root' ? '#' : '$'} `;
  }
  /** Without the name, as long as nobody else sits here. On a phone, every letter counts. */
  get small(): string {
    return this.sh.s.user === this.user ? this.prompt.replace(/^[^:]*:/, '') : this.prompt;
  }
  run(line: string): string {
    if (line.startsWith(SAVED)) {
      const o = this.sh.open;
      this.sh.open = undefined;
      return o ? o.save(line.slice(1)).replace(/\n$/, '') : '';
    }
    this.sh.open = undefined;
    this.time += 20;
    if (line.trim()) this.sh.history.push(line);
    return (this.sh.line(line) + this.news()).replace(/\n$/, '');
  }
  tab(line: string): string {
    return this.sh.tab(line);
  }
  /** The file that somebody is editing right now. */
  get open(): { path: string; text: string } | undefined {
    return this.sh.open;
  }
  /** Runs a command somewhere else, so that the student stays where he is. */
  look(command: string): string {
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
      this.time += 20;
      this.sh.line(m[2]!);
      this.sh.stack = mine;
    }
    this.sh.history = [];
  }
}
