/** A Windows server with PowerShell, services, files, and Active Directory. scripts/check-pwsh.ts compares the language with the real one. */
import { STOP } from '../unix/keys.ts';
import { ad, Directory, type AdWorld } from './ad.ts';
import { ALIASES, TOOLS } from './cmds.ts';
import { Block, dateOf, list, Obj, parse, ParseOops, str, type St, type Val } from './lang.ts';
import { Halt, Shell } from './run.ts';
import { Disk, server, type WinEvent, type WinService } from './server.ts';

/** Is more to come? An open bracket or quote, or a pipe, a comma or a ` at the end of the line. */
export function open(src: string): boolean {
  let deep = 0;
  let q = '';
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (q) {
      if (q === '"' && c === '`') i++;
      else if (q === '"' && c === '$' && src[i + 1] === '(') {
        // What stands in $( ) has its own quotes.
        let k = 1;
        for (i += 2; i < src.length && k; i++) k += src[i] === '(' ? 1 : src[i] === ')' ? -1 : 0;
        if (k) return true;
        i--;
      } else if (c === q) q = '';
    } else if (c === '`') i++;
    else if (c === '"' || c === "'") q = c;
    else if (c === '#' && (i === 0 || /\s/.test(src[i - 1]!))) while (i + 1 < src.length && src[i + 1] !== '\n') i++;
    else if ('({['.includes(c)) deep++;
    else if (')}]'.includes(c)) deep--;
  }
  return !!q || deep > 0 || /[^|`,\s][ \t]*(\||,|`)[ \t]*$/.test(src);
}
export interface WinWorld {
  name: string;
  user?: string;
  ip?: string;
  domain?: string;
  /** PowerShell was started as administrator. Yes, if nothing is said. */
  admin?: boolean;
  services?: Record<string, WinService>;
  procs?: [name: string, cpu: number, mb: number][];
  /** 'C:\\Shop\\prices.csv' → text. '2026-05-01 10:00|text' has its own date. */
  files?: Record<string, string>;
  events?: WinEvent[];
  /** Free space and size of the disk, in GB. */
  disk?: [free: number, size: number];
  ports?: number[];
  policy?: string;
  ad?: AdWorld;
  off?: boolean;
  /** Other servers in the same network. */
  machines?: Record<string, Omit<WinWorld, 'name' | 'machines' | 'ad'>>;
}
export interface Task {
  name: string;
  on: boolean;
  run: string;
  args: string;
  kind: string;
  /** Seconds after midnight. */
  at: number;
  day: string;
  last?: number;
  /** 0: it worked. 267011: it has never run. */
  code: number;
}
/** Monday, June 1, 2026, nine o'clock in the morning in Manila. */
const START = Date.UTC(2026, 5, 1, 1, 0, 0) / 1000;
const USUAL: Record<string, WinService> = {
  Dhcp: { title: 'DHCP Client' }, Dnscache: { title: 'DNS Client' }, EventLog: { title: 'Windows Event Log' }, LanmanServer: { title: 'Server' }, Schedule: { title: 'Task Scheduler' }, Spooler: { title: 'Print Spooler' }, W32Time: { title: 'Windows Time' }, WinRM: { title: 'Windows Remote Management (WS-Management)' }, wuauserv: { title: 'Windows Update', start: 'Manual', on: false },
};

export class Windows {
  time = START;
  readonly name: string;
  readonly user: string;
  readonly ip: string;
  readonly admin: boolean;
  readonly disk: Disk;
  readonly sh: Shell;
  readonly services = new Map<string, WinService & { on: boolean }>();
  procs: { name: string; id: number; cpu: number; mb: number; since: number }[] = [];
  readonly events: { t: number; level: WinEvent[1]; source: string; id: number; text: string; log: string }[] = [];
  readonly tasks: Task[] = [];
  readonly shares = new Map<string, { path: string; access: [who: string, how: string][] }>();
  policy: string;
  free: number;
  size: number;
  off: boolean;
  typed: string[] = [];
  readonly dir?: Directory;
  private readonly net: Map<string, Windows>;
  private readonly ports: Set<number>;
  private pid = 4120;
  /** There is no editor here. */
  readonly open = undefined;

  constructor(w: WinWorld, net?: Map<string, Windows>, dir?: Directory) {
    this.name = w.name;
    this.user = w.user ?? 'ana';
    this.ip = w.ip ?? '10.0.5.10';
    this.admin = w.admin !== false;
    this.off = !!w.off;
    this.policy = w.policy ?? 'RemoteSigned';
    [this.free, this.size] = w.disk ?? [61.4, 120];
    this.net = net ?? new Map();
    this.net.set(w.name.toLowerCase(), this);
    this.ports = new Set([3389, 5985, 445, ...(w.ports ?? [])]);
    this.disk = new Disk(() => this.time);
    this.sh = new Shell(() => this.time);
    this.time = START - 86400 * 20;
    for (const d of ['C:\\Users\\ana\\Documents', 'C:\\Windows\\System32', 'C:\\Program Files', 'C:\\Temp']) this.disk.dir(`${d}\\`);
    for (const [p, t] of Object.entries(w.files ?? {})) {
      const m = /^(\d{4}-\d\d-\d\d(?: \d\d:\d\d)?)\|([^]*)$/.exec(t);
      if (p.endsWith('\\')) this.disk.dir(p);
      else this.disk.write(p, m ? m[2]! : t).time = m ? dateOf(m[1]!, 0)! : START - 86400 * 3;
    }
    this.time = START;
    this.disk.cwd = 'C:\\Users\\ana';
    const all: Record<string, WinService> = { ...USUAL, ...(w.ad ? { NTDS: { title: 'Active Directory Domain Services' }, DNS: { title: 'DNS Server' } } : {}), ...w.services };
    for (const [k, s] of Object.entries(all)) this.services.set(k, { ...s, on: s.on ?? s.start !== 'Disabled' });
    for (const [n, cpu, mb] of [['explorer', 4.2, 91.3], ['lsass', 21.8, 58.7], ['pwsh', 1.6, 102.4], ['svchost', 33.1, 47.9], ['System', 210.5, 0.1], ...(w.procs ?? [])] as [string, number, number][]) this.procs.push({ name: n, cpu, mb, id: n === 'System' ? 4 : (this.pid += 212), since: START - 86400 * 6 });
    for (const [t, level, source, id, text, log] of w.events ?? []) this.events.push({ t: dateOf(t, START)!, level, source, id, text, log: log ?? 'System' });
    if (dir) this.dir = dir;
    else if (w.ad) this.dir = new Directory(w.domain ?? 'shop.example', w.ad, () => this.time);
    const { sh } = this;
    for (const [k, v] of Object.entries({ COMPUTERNAME: w.name, USERNAME: this.user, USERPROFILE: 'C:\\Users\\ana', TEMP: 'C:\\Temp', PATH: 'C:\\Windows\\system32;C:\\Windows;C:\\Program Files\\PowerShell\\7', USERDOMAIN: (w.domain ?? 'shop.example').split('.')[0]!.toUpperCase() })) sh.env.set(k, v);
    sh.top.vars.set('home', 'C:\\Users\\ana');
    sh.top.vars.set('psversiontable', new Obj('PSCustomObject', { PSVersion: '7.7.0', PSEdition: 'Core', OS: 'Microsoft Windows 10.0.26100', Platform: 'Win32NT' }));
    sh.sleep = (n) => this.pass(n);
    sh.add(TOOLS, ALIASES);
    sh.add(server(this));
    if (this.dir) sh.add(ad(this));
    sh.program = (n, a, input) => this.program(n, a, input);
    for (const [name, x] of Object.entries(w.machines ?? {})) new Windows({ user: this.user, domain: w.domain, admin: this.admin, ...x, name }, this.net, this.dir);
  }
  read(src: string): St[] {
    return parse(src);
  }
  find(name: string): Windows | undefined {
    const n = name.toLowerCase().split('.')[0]!;
    return /^(localhost|\.|127\.0\.0\.1)$/.test(name) ? this : ([...this.net.values()].find((m) => m.ip === name) ?? this.net.get(n));
  }
  listens(port: number): boolean {
    return !this.off && this.ports.has(port);
  }
  log(level: WinEvent[1], source: string, id: number, text: string, log = 'System'): void {
    this.events.push({ t: this.time, level, source, id, text, log });
  }
  /** Starts a service. Gives back why it did not work. */
  start(k: string): string | undefined {
    const s = this.services.get(k)!;
    if (s.on) return undefined;
    const [why, until] = (s.breaks ?? '').split('|');
    if (why && !(until && this.disk.find(until))) {
      this.log('Error', 'Service Control Manager', 7000, `The ${s.title} service failed to start due to the following error: ${why}`);
      return why;
    }
    s.on = true;
    this.log('Information', 'Service Control Manager', 7036, `The ${s.title} service entered the running state.`);
    return undefined;
  }
  stop(k: string): void {
    const s = this.services.get(k)!;
    if (!s.on) return;
    s.on = false;
    this.log('Information', 'Service Control Manager', 7036, `The ${s.title} service entered the stopped state.`);
  }
  kill(id: number): void {
    this.procs = this.procs.filter((p) => p.id !== id);
  }
  restart(): void {
    this.time += 90;
    for (const [k, s] of this.services) {
      s.on = false;
      if ((s.start ?? 'Automatic') === 'Automatic') this.start(k);
    }
    this.log('Information', 'EventLog', 6005, 'The Event log service was started.');
  }
  next(t: Task): number {
    const day = this.time - ((this.time + 28800) % 86400);
    let at = day + t.at;
    while (at <= this.time || (t.kind === 'Weekly' && t.day && !new Date((at + 28800) * 1000).toLocaleDateString('en', { weekday: 'long', timeZone: 'UTC' }).startsWith(t.day.slice(0, 3)))) at += 86400;
    return at;
  }
  /** Time goes by, and tasks run when it is their time. */
  private pass(seconds: number): void {
    const end = this.time + Math.round(seconds);
    for (let i = 0; i < 400; i++) {
      const due = this.tasks.filter((t) => t.on && /^(Daily|Weekly)$/.test(t.kind)).map((t) => ({ t, at: this.next(t) })).sort((a, b) => a.at - b.at)[0];
      if (!due || due.at > end) break;
      this.time = due.at;
      this.runTask(due.t);
    }
    this.time = Math.max(this.time, end);
  }
  runTask(t: Task): void {
    t.last = this.time;
    const m = /-File\s+"?([^"]+?\.ps1)"?(?:\s|$)/i.exec(t.args) ?? /([a-z]:\\\S+\.ps1)/i.exec(t.args);
    if (!m) return void (t.code = /^(pwsh|powershell)(\.exe)?$/i.test(t.run) || this.disk.find(t.run) ? 0 : 2147942402);
    const f = this.disk.find(m[1]!);
    if (!f) return void (t.code = 4294770688);
    const old = this.sh.screen;
    const cwd = this.disk.cwd;
    this.disk.cwd = 'C:\\Windows\\System32';
    t.code = 0;
    try {
      this.sh.call(new Block(parse(f.text ?? ''), f.text ?? ''), {}, true);
    } catch (e) {
      if (!(e instanceof Halt) && !(e instanceof ParseOops)) throw e;
      t.code = 1;
    }
    this.sh.screen = old;
    this.disk.cwd = cwd;
  }
  /** Scripts, and programs that are no commands of PowerShell. */
  private program(name: string, args: Val[], input: Val[]): Val[] | undefined {
    void input;
    const n = name.toLowerCase().replace(/\.exe$/, '');
    if (/\.ps1$/i.test(name) || /^\.\\|^[a-z]:\\/i.test(name)) {
      const f = this.disk.find(/\.ps1$/i.test(name) ? name : `${name}.ps1`);
      if (!f || f.kids) return undefined;
      if (this.policy === 'Restricted') throw new Halt(`File ${this.disk.abs(name)} cannot be loaded because running scripts is disabled on this system. For more information, see about_Execution_Policies at https://go.microsoft.com/fwlink/?LinkID=135170.`, name);
      const text = f.text ?? '';
      const b = parse(`{ ${text}\n}`)[0]!;
      const block = b.s === 'pipe' && b.parts[0]!.k === 'block' ? b.parts[0]!.b : new Block(parse(text), text);
      return this.sh.command({ k: 'cmd', name: { k: 'lit', v: block }, args: named(args) }, input, input.length > 0);
    }
    if (n === 'whoami') return args.some((a) => /groups/i.test(str(a))) ? [`${this.sh.env.get('USERDOMAIN')!.toLowerCase()}\\${this.user}`] : [`${this.sh.env.get('USERDOMAIN')!.toLowerCase()}\\${this.user}`];
    if (n === 'hostname') return [this.name];
    if (n === 'ipconfig') return ['', 'Windows IP Configuration', '', 'Ethernet adapter Ethernet:', '', `   IPv4 Address. . . . . . : ${this.ip}`, '   Subnet Mask . . . . . . : 255.255.255.0', '   Default Gateway . . . . : 10.0.5.1'];
    if (n === 'gpupdate') return ['Updating policy...', '', 'Computer Policy update has completed successfully.', 'User Policy update has completed successfully.', ''];
    if (n === 'exit') return [];
    return undefined;
  }

  /* --------------------------------------- like every other machine here */

  /** The beginning of something that goes over several lines. */
  half = '';
  get prompt(): string {
    if (this.half) return '>> ';
    return `PS ${this.disk.cwd}> `;
  }
  get small(): string {
    if (this.half) return '>> ';
    return this.disk.cwd === 'C:\\Users\\ana' ? 'PS ~> ' : this.prompt;
  }
  run(line: string): string {
    if (line === STOP) return (this.half = '');
    if (this.half) line = `${this.half}\n${line}`;
    this.half = '';
    if (open(line)) return (this.half = line), '';
    return this.now(line);
  }
  /** Without waiting for more. */
  now(line: string): string {
    this.time += 20;
    if (line.trim()) this.typed.push(line);
    return this.sh.line(line).replace(/\n$/, '');
  }
  look(command: string): string {
    const there = /^([A-Za-z][\w-]*): (.*)$/s.exec(command);
    const m = there && this.net.get(there[1]!.toLowerCase());
    if (m) return m.look(there[2]!);
    const cwd = this.disk.cwd;
    const vars = new Map(this.sh.top.vars);
    try {
      return this.sh.line(command);
    } finally {
      this.disk.cwd = cwd;
      this.sh.top.vars.clear();
      for (const [k, v] of vars) this.sh.top.vars.set(k, v);
    }
  }
  prepare(lines: string[]): void {
    for (const l of lines) this.run(l);
    this.typed = [];
  }
  tab(line: string): string {
    const m = /^(.*?)([^\s|;({]*)$/s.exec(line)!;
    const [before, word] = [m[1]!, m[2]!];
    const l = word.toLowerCase();
    let names: string[] = [];
    if (word.startsWith('-')) {
      const cmd = /([\w-]+)(?:\s+[^|;]*)?$/.exec(before.split(/[|;({]/).pop()!.trimStart())?.[1] ?? '';
      const first = before.split(/[|;({]/).pop()!.trim().split(/\s+/)[0] ?? cmd;
      const t = this.sh.tools.get((this.sh.aliases.get(first.toLowerCase()) ?? first).toLowerCase());
      names = (t?.spec ?? '').split(' ').filter(Boolean).map((s) => `-${s.replace(/[:?].*$/, '')} `);
    } else if (/^[a-z]+-?[a-z]*$/i.test(word) && /(^|[|;({])\s*$/.test(before)) names = [...this.sh.tools.values()].map((t) => `${t.name} `);
    else {
      const at = word.lastIndexOf('\\');
      const d = this.disk.find(at < 0 ? '.' : word.slice(0, at + 1));
      names = [...(d?.kids?.values() ?? [])].map((k) => `${word.slice(0, at + 1)}${k.name}${k.kids ? '\\' : ' '}`);
    }
    const hit = names.filter((n) => n.toLowerCase().startsWith(l)).sort();
    if (!hit.length) return line;
    if (hit.length === 1) return before + hit[0];
    let same = hit[0]!.trimEnd();
    for (const n of hit) while (!n.toLowerCase().startsWith(same.toLowerCase())) same = same.slice(0, -1);
    return before + (same.length > word.length ? same : word);
  }
}
/** -Name value, as a script gets it. */
const named = (a: Val[]) => a.map((v) => (typeof v === 'string' && /^-[A-Za-z]/.test(v) ? { p: v.slice(1) } : { v: { k: 'lit' as const, v } }));
void list;
