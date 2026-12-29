/** Services and timers: unit files, the journal, cron, and everything that happens by itself while time goes by. */
import { calendar, cronWhen, left, next, type When } from './calendar.ts';
import { Oops } from './files.ts';
import { report, total, points, word } from './exposed.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import type { Call, Io, Session, Tool } from './shell.ts';
import type { Proc, Service, SystemWorld } from './system.ts';
import { wrong } from './sshd.ts';
import { lines, when } from './tools.ts';

Object.assign(HELP, {
  systemctl: 'systemctl - services\n\n  status, start, stop, restart, reload nginx\n  enable, disable   with the machine\n  enable --now      both at once\n  list-units --type=service\n  list-timers       what will happen when\n  --failed          who is broken\n  cat shop          its unit file\n  daemon-reload     read the unit files again',
  journalctl: 'journalctl - what the services wrote\n\n  -u nginx   only this one\n  -n 5       the last five\n  -p err     only mistakes\n  --since "10 min ago"\n  -b         since the last start',
  crontab: 'crontab - do something regularly\n\n  -l  show    -e  change\n  30 2 * * 1 /home/ana/backup.sh\n  minute hour day month weekday command',
  'systemd-analyze': 'systemd-analyze - about the start, and about units\n\n  systemd-analyze blame   who was slow?\n  systemd-analyze verify FILE\n  systemd-analyze calendar "Mon 02:30"',
  logger: 'logger - write a line into the journal\n\n  logger -t backup "done"',
});

/** What a program does, that is started by a unit file. The key is its path, for example /srv/shop/server.js. */
export interface Program {
  port?: number;
  /** Where it listens. 127.0.0.1: only for this machine itself. Everywhere, if nothing is said. */
  at?: string;
  /** What it writes when it starts. */
  says?: string[];
  /** Folders into which it writes. */
  writes?: string[];
  /** Files (with /) and variables without which it falls over, and what it says then. */
  needs?: Record<string, string>;
  /** What it answers: path → text. */
  web?: Record<string, string | [status: number, text: string]>;
  /** Which other machine it asks before it answers: path → 'db1:5432'. {DB_HOST} is a variable. * means every path. */
  calls?: Record<string, string>;
}
export interface Unit {
  path: string;
  text: string;
  /** All files it is made of: the unit file, and the drop-ins in shop.service.d. */
  parts: [path: string, text: string][];
  all: (section: string, key: string) => string[];
  get: (section: string, key: string) => string | undefined;
  /** What systemd does not understand. */
  odd: string[];
}
const KNOWN: Record<string, string> = {
  Unit: 'Description Documentation After Before Wants Requires BindsTo PartOf Conflicts OnFailure ConditionPathExists AssertPathExists StartLimitIntervalSec StartLimitBurst DefaultDependencies',
  Service: 'Type ExecStart ExecStartPre ExecStartPost ExecReload ExecStop ExecStopPost User Group DynamicUser WorkingDirectory Environment EnvironmentFile Restart RestartSec TimeoutStartSec TimeoutStopSec RemainAfterExit PIDFile KillMode KillSignal StandardOutput StandardError SyslogIdentifier LimitNOFILE LimitNPROC MemoryMax MemoryHigh CPUQuota TasksMax Nice IOSchedulingClass NoNewPrivileges PrivateTmp PrivateDevices ProtectSystem ProtectHome ProtectKernelTunables ProtectKernelModules ProtectControlGroups ReadWritePaths ReadOnlyPaths StateDirectory LogsDirectory RuntimeDirectory ConfigurationDirectory CapabilityBoundingSet AmbientCapabilities RestrictAddressFamilies SystemCallFilter UMask SuccessExitStatus WatchdogSec CacheDirectory SupplementaryGroups ProtectKernelLogs ProtectClock ProtectHostname ProtectProc ProcSubset PrivateNetwork PrivateUsers PrivateMounts RestrictNamespaces RestrictRealtime RestrictSUIDSGID LockPersonality MemoryDenyWriteExecute SystemCallArchitectures SystemCallErrorNumber IPAddressDeny IPAddressAllow RemoveIPC DevicePolicy DeviceAllow RootDirectory InaccessiblePaths BindPaths BindReadOnlyPaths TemporaryFileSystem LoadCredential OOMPolicy OOMScoreAdjust Slice LimitCORE RestartPreventExitStatus RuntimeMaxSec',
  Timer: 'OnCalendar OnBootSec OnStartupSec OnActiveSec OnUnitActiveSec OnUnitInactiveSec Persistent Unit AccuracySec RandomizedDelaySec WakeSystem',
  Install: 'WantedBy RequiredBy Also Alias DefaultInstance',
};
export function unitOf(path: string, text: string, more: [path: string, text: string][] = []): Unit {
  const sec = new Map<string, [string, string][]>();
  const odd: string[] = [];
  let at = '';
  const parts: [string, string][] = [[path, text], ...more];
  for (const [path, text] of parts) (at = ''), text.replace(/\\\n\s*/g, ' ').split('\n').forEach((raw, i) => {
    const l = raw.trim();
    if (!l || /^[#;]/.test(l)) return;
    const h = /^\[([\w-]+)\]$/.exec(l);
    if (h) {
      at = h[1]!;
      if (!sec.has(at)) sec.set(at, []);
      if (!KNOWN[at] && !at.startsWith('X-')) odd.push(`${path}:${i + 1}: Unknown section '${at}'. Ignoring.`);
      return;
    }
    const k = l.indexOf('=');
    if (k < 1) return void odd.push(`${path}:${i + 1}: Missing '=', ignoring line.`);
    const key = l.slice(0, k).trim();
    if (KNOWN[at] && !KNOWN[at].split(' ').includes(key)) return void odd.push(`${path}:${i + 1}: Unknown key name '${key}' in section '${at}', ignoring.`);
    const v = l.slice(k + 1).trim();
    // An empty value forgets everything that was said before.
    if (!v && !/^(CapabilityBoundingSet|AmbientCapabilities)$/.test(key)) sec.set(at, (sec.get(at) ?? []).filter(([x]) => x !== key));
    else sec.get(at)?.push([key, v]);
  });
  const all = (s: string, k: string) => (sec.get(s) ?? []).filter(([x]) => x === k).map(([, v]) => v);
  return { path, text, parts, odd, all, get: (s, k) => all(s, k).pop() };
}

interface Line {
  t: number;
  unit: string;
  pid: number;
  text: string;
  /** Who said it, if it was not the service itself. */
  tag?: string;
}
interface Timer {
  unit: Unit;
  on: boolean;
  /** Since when, and when it rang last. */
  since: number;
  last?: number;
}
export interface Near {
  procs: Proc[];
  boot: () => number;
  started: (p: Partial<Proc> & { comm: string }) => Proc;
  end: (p: Proc, how: 'Done' | 'Terminated' | 'Killed') => void;
  alive: () => void;
}
const DIRS = ['/etc/systemd/system', '/usr/lib/systemd/system'];
const RUNNERS = ['node', 'python3', 'java', 'bash', 'sh', 'php', 'ruby', 'gunicorn'];

export function services(m: Linux, w: SystemWorld & { name: string }, T: Record<string, Tool>, { procs, boot, started, end, alive }: Near) {
  const { fs, sh } = m;
  const every = Object.entries({ cron: { about: 'Regular background program processing daemon' }, ssh: { about: 'OpenBSD Secure Shell server', port: 22, reads: (l: Linux) => l.sshd(), ...(m.wide ? { test: (l: Linux) => wrong(l.fs)?.trim() } : {}) }, ...w.services } as Record<string, Service>);
  const all = new Map<string, Service>(every.filter(([, s]) => !s.absent));
  /** Not installed yet. apt brings them. */
  const absent = new Map<string, Service>(every.filter(([, s]) => s.absent));
  const timers = new Map<string, Timer>();
  const journal: Line[] = [];
  const failed = new Map<string, string>();
  const enabled = new Set([...all].filter(([, s]) => s.boot !== false).map(([n]) => n));
  const masked = new Set<string>();
  const running = (n: string) => procs.find((p) => p.svc === n);
  const say = (unit: string, text: string, pid = 1, tag?: string, t = m.time) => void journal.push({ t, unit, pid, text, tag });
  /** What stood in the settings when the service was started. Later changes only count after a restart. */
  const loaded = new Map<string, string>();

  const trouble = (s: Service): string | undefined => {
    if (s.broken) return s.broken;
    if (!s.conf) return s.test?.(m);
    if (!fs.is(s.conf, 'file')) return `open() "${s.conf}" failed (2: No such file or directory)`;
    if (s.test) return s.test(m);
    const l = lines(fs.read(s.conf));
    const i = s.bad ? l.findIndex((x) => new RegExp(s.bad!).test(x)) : -1;
    return i < 0 ? undefined : `"${l[i]!.trim()}" is wrong in ${s.conf}:${i + 1}`;
  };

  /* ------------------------------------------------------- unit files */

  /** Reads the files in the folders of systemd. Known ones stay as they are, until somebody says daemon-reload. */
  const drops = (file: string): [string, string][] =>
    DIRS.toReversed().flatMap((d) => (fs.is(`${d}/${file}.d`, 'dir') ? [...fs.find(`${d}/${file}.d`)!.kids].filter(([k, n]) => k.endsWith('.conf') && n.kind === 'file').sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, n]): [string, string] => [`${d}/${file}.d/${k}`, n.data]) : []));
  /** Drop-ins for services that came with the system. */
  const extra = new Map<string, Unit>();
  const load = (fresh = false) => {
    if (fresh) for (const [n, v] of all) if (!v.unit) extra.set(n, unitOf(`/usr/lib/systemd/system/${n}.service`, '', drops(`${n}.service`)));
    const seen = new Set<string>();
    for (const dir of DIRS) {
      if (!fs.is(dir, 'dir')) continue;
      for (const [file, n] of fs.find(dir)!.kids) {
        const f = /^([\w@.-]+)\.(service|timer)$/.exec(file);
        if (!f || n.kind === 'dir' || seen.has(file)) continue;
        const path = `${dir}/${file}`;
        const text = n.kind === 'link' ? (fs.is(path, 'file') ? fs.read(path) : '') : n.data;
        seen.add(file);
        const old = f[2] === 'timer' ? timers.get(f[1]!)?.unit : all.get(f[1]!)?.unit;
        if (old && !fresh) continue;
        const unit = unitOf(path, text, drops(file));
        if (fresh || !old) for (const o of unit.odd) say(f[1]!, o);
        if (f[2] === 'timer') timers.set(f[1]!, { on: false, since: m.time, ...timers.get(f[1]!), unit });
        else {
          const known = all.get(f[1]!);
          if (known && !known.unit) continue;
          all.set(f[1]!, { about: unit.get('Unit', 'Description') ?? `${f[1]}.service`, unit });
        }
      }
    }
    if (!fresh) return;
    for (const [n, s] of all) if (s.unit && !seen.has(`${n}.service`) && !running(n)) all.delete(n);
    for (const n of timers.keys()) if (!seen.has(`${n}.timer`)) timers.delete(n);
  };
  const stale = (u?: Unit): boolean => !!u && fs.is(u.path, 'file') && (fs.read(u.path) !== u.text || JSON.stringify(drops(u.path.split('/').pop()!)) !== JSON.stringify(u.parts.slice(1)));

  /** Starts what stands in a unit file. false: it did not work, and systemctl says so. */
  const launch = (n: string, u: Unit, at: number, round = 0): boolean => {
    const v = (k: string) => u.get('Service', k);
    const about = all.get(n)!.about;
    const type = v('Type') ?? 'simple';
    const cmd = v('ExecStart');
    if (!cmd) return failed.set(n, 'bad-setting'), false;
    const words = cmd.replace(/^[-@:+!]+/, '').split(/\s+/);
    let exe = words[0]!;
    if (!exe.includes('/')) exe = ['/usr/local/bin', '/usr/bin'].map((d) => `${d}/${exe}`).find((p) => fs.is(p, 'file')) ?? exe;
    const comm = exe.split('/').pop()!;
    const user = v('User') ?? 'root';
    const pid = m.pid++;
    const loud = type !== 'simple' && type !== 'idle';
    const log = (t: string, p = 1, tag?: string) => say(n, t, p, tag, at);
    const cwd = v('WorkingDirectory')?.replace(/^-/, '') ?? '/';
    log(loud ? `Starting ${n}.service - ${about}...` : `Started ${n}.service - ${about}.`);
    /** It could not be started, or it fell over at once. */
    const die = (status: string, steps: string[] = [], tag = `(${comm})`): boolean => {
      for (const t of steps) log(`${n}.service: ${t}`, pid, tag);
      log(`${n}.service: Main process exited, code=exited, status=${status}`);
      log(`${n}.service: Failed with result 'exit-code'.`);
      failed.set(n, 'exit-code');
      if (!loud && /^(always|on-failure|on-abnormal)$/.test(v('Restart') ?? '')) {
        if (round < 4) {
          log(`${n}.service: Scheduled restart job, restart counter is at ${round + 1}.`);
          return launch(n, u, at, round + 1);
        }
        log(`${n}.service: Start request repeated too quickly.`);
      }
      alarm(n);
      if (loud) log(`Failed to start ${n}.service - ${about}.`);
      return !loud;
    };
    if (!fs.users.has(user)) return die('217/USER', ['Failed to determine user credentials: No such process', `Failed at step USER spawning ${exe}: No such process`]);
    if (cwd !== '/' && !fs.is(cwd, 'dir')) return die('200/CHDIR', ['Changing to the requested working directory failed: No such file or directory', `Failed at step CHDIR spawning ${exe}: No such file or directory`]);
    const env = new Map<string, string>();
    for (const f of u.all('Service', 'EnvironmentFile')) {
      const p = f.replace(/^-/, '');
      if (!fs.is(p, 'file')) {
        if (f.startsWith('-')) continue;
        log(`${n}.service: Failed to load environment files: No such file or directory`);
        log(`${n}.service: Failed with result 'resources'.`);
        log(`Failed to start ${n}.service - ${about}.`);
        failed.set(n, 'resources');
        alarm(n);
        return false;
      }
      for (const l of lines(fs.read(p))) if (/^\s*\w+=/.test(l)) env.set(l.trim().split('=')[0]!, l.trim().replace(/^\w+=/, '').replace(/^(["'])(.*)\1$/, '$2'));
    }
    for (const e of u.all('Service', 'Environment')) for (const x of e.matchAll(/"([^"=]+)=([^"]*)"|([^\s"=]+)=(\S*)/g)) env.set(x[1] ?? x[3]!, x[2] ?? x[4]!);
    const file = fs.is(exe, 'file') ? fs.find(exe) : undefined;
    if (!file) return die('203/EXEC', [`Failed to locate executable ${exe}: No such file or directory`, `Failed at step EXEC spawning ${exe}: No such file or directory`]);
    if (!fs.may(user, file, 1)) return die('203/EXEC', [`Failed to execute ${exe}: Permission denied`, `Failed at step EXEC spawning ${exe}: Permission denied`]);
    const run = RUNNERS.includes(comm) && !file.data;
    const script = run ? words.slice(1).find((x) => !x.startsWith('-')) : exe;
    const path = script && fs.abs(script, cwd);
    let text = '';
    if (path && (run ? !!script && !/^\d+$/.test(script) : true)) {
      try {
        text = fs.read(path, user);
      } catch (e) {
        const why = (e as Error).message;
        log(comm === 'python3' ? `python3: can't open file '${path}': [Errno 2] ${why}` : comm === 'node' ? (why.startsWith('Perm') ? `Error: EACCES: permission denied, open '${path}'` : `Error: Cannot find module '${path}'`) : `${comm}: ${path}: ${why}`, pid, comm);
        return die(comm === 'python3' ? '2/INVALIDARGUMENT' : comm === 'node' ? '1/FAILURE' : '127/n/a');
      }
    }
    // systemd makes these folders, and gives them to the user of the service.
    const own = ([['StateDirectory', '/var/lib'], ['LogsDirectory', '/var/log'], ['CacheDirectory', '/var/cache'], ['RuntimeDirectory', '/run']] as const).flatMap(([k, d]) => u.all('Service', k).flatMap((x) => x.split(/\s+/).map((y) => `${d}/${y}`)));
    for (const d of own) {
      fs.mkdirs(d);
      Object.assign(fs.find(d)!, { user, group: fs.users.get(user)!.groups[0], mode: 0o755 });
    }
    const program = w.programs?.[path ?? ''] ?? (path ? w.programs?.[fs.real(path)] : undefined) ?? w.programs?.[exe];
    // An update has brought a new mistake.
    const ill = all.get(n)?.broken;
    if (ill) return log(ill, pid, comm), die('1/FAILURE');
    for (const d of program?.writes ?? []) {
      const sys = v('ProtectSystem') ?? 'no';
      const open = [...u.all('Service', 'ReadWritePaths').flatMap((x) => x.split(/\s+/)), ...own];
      const shut = sys === 'strict' ? true : sys === 'full' ? /^\/(usr|boot|etc)(\/|$)/.test(d) : /^(yes|true)$/.test(sys) && /^\/(usr|boot)(\/|$)/.test(d);
      const why = shut && !open.some((o) => d === o || d.startsWith(`${o}/`)) ? 'EROFS: read-only file system' : !fs.is(d, 'dir') || (/^\/(home|root)/.test(d) && /^(yes|true)$/.test(v('ProtectHome') ?? '')) ? 'ENOENT: no such file or directory' : fs.may(user, fs.find(d)!, 2) ? '' : 'EACCES: permission denied';
      if (why) return log(`Error: ${why}, open '${d}/orders.log'`, pid, comm), die('1/FAILURE');
    }
    // A script of the shell is really run. One with an endless loop goes on in the background.
    if (!program && (/^#!.*\b(ba)?sh\b/.test(text) || comm === 'bash' || comm === 'sh') && !/while\s+(true|:|sleep)/.test(text)) {
      let said = '';
      const s = clean(user, cwd);
      for (const [k, x] of env) (s.env.set(k, x), s.exported.add(k));
      const io: Io = { in: { s: '' }, out: (t) => void (said += t), err: (t) => void (said += t), tty: false };
      const args = words.slice(run ? words.indexOf(script!) + 1 : 1);
      const before = m.time;
      const code = safely(() => (comm === 'bash' && words[1] === '-c' ? sh.script(cmd.replace(/^\S+\s+-c\s+/, '').replace(/^(['"])(.*)\1$/s, '$2'), s, io) : sh.file(path!, text, args, s, io)), io);
      const now = at + Math.max(0, m.time - before);
      for (const l of lines(said)) say(n, l, pid, (path ?? comm).split('/').pop(), now);
      at = now;
      if (code) return die(`${code}/${code === 1 ? 'FAILURE' : 'n/a'}`, [], '');
      failed.delete(n);
      log(`${n}.service: Deactivated successfully.`);
      if (loud) log(`Finished ${n}.service - ${about}.`);
      return true;
    }
    for (const [need, text2] of Object.entries(program?.needs ?? {})) {
      let ok = env.has(need);
      if (need.startsWith('/'))
        try {
          ok = !!fs.read(need, user) || true;
        } catch {
          ok = false;
        }
      if (ok) continue;
      for (const l of text2.split('\n')) log(l, pid, comm);
      return die('1/FAILURE');
    }
    const port = Number(env.get('PORT') ?? program?.port ?? (comm === 'python3' ? words.find((x) => /^\d+$/.test(x)) : 0)) || undefined;
    const other = port ? procs.find((p) => (p.port ?? (p.svc ? all.get(p.svc)?.port : undefined)) === port) : undefined;
    if (port && port < 1024 && user !== 'root') return log(`Error: listen EACCES: permission denied 0.0.0.0:${port}`, pid, comm), die('1/FAILURE');
    if (other) return log(`Error: listen EADDRINUSE: address already in use 0.0.0.0:${port}`, pid, comm), die('1/FAILURE');
    started({ pid, ppid: 1, comm, args: [exe, ...words.slice(1)].join(' '), user, mem: 1.4, stat: 'Ssl', start: at, svc: n, at: env.get('HOST') ?? program?.at ?? '0.0.0.0', port, web: program?.web, calls: program?.calls && Object.fromEntries(Object.entries(program.calls).map(([k, x]) => [k, x.replace(/\{(\w+)\}/g, (_, y: string) => env.get(y) ?? '')])) });
    for (const l of program?.says ?? []) log(l.replace(/\{(\w+)\}/g, (_, k: string) => env.get(k) ?? String(k === 'PORT' ? port : '')), pid, comm);
    failed.delete(n);
    if (loud) log(`Started ${n}.service - ${about}.`);
    return true;
  };
  /** The small world of a service or of cron: hardly any variables. */
  const clean = (user: string, cwd?: string): Session => {
    const s = sh.session(user, cwd);
    s.env = new Map(Object.entries({ HOME: fs.users.get(user)!.home, LOGNAME: user, USER: user, SHELL: '/bin/sh', PATH: '/usr/bin:/bin', PWD: s.cwd }));
    s.exported = new Set(s.env.keys());
    return s;
  };
  const safely = (f: () => number, io: Io): number => {
    sh.rest();
    try {
      return f();
    } catch (e) {
      if (!(e instanceof Oops)) throw e;
      io.err(`${e.message}\n`);
      return 130;
    }
  };

  const up = (n: string, at = m.time): boolean => {
    const s = all.get(n)!;
    if (s.unit) return launch(n, s.unit, at);
    const bad = trouble(s);
    const pid = m.pid++;
    if (bad) {
      if (n === 'ssh') for (const l of bad.split('\n')) say(n, l, pid, 'sshd', at);
      else say(n, `${s.site ? `${when(at, '%Y/%m/%d %T')} [emerg] ${pid}#${pid}: ` : s.broken ? '' : '[emerg] '}${bad}`, pid, undefined, at);
      if (s.site) say(n, `nginx: configuration file ${s.conf} test failed`, pid, undefined, at);
      if (s.site || n === 'ssh') say(n, `${n}.service: Control process exited, code=exited, status=${n === 'ssh' ? '255/EXCEPTION' : '1/FAILURE'}`, 1, undefined, at);
      say(n, `${n}.service: Failed with result 'exit-code'.`, 1, undefined, at);
      say(n, `Failed to start ${n}.service - ${s.about}.`, 1, undefined, at);
      failed.set(n, 'exit-code');
      return false;
    }
    failed.delete(n);
    if (s.conf && fs.is(s.conf, 'file')) loaded.set(n, fs.read(s.conf));
    s.reads?.(m);
    const where = s.bind && s.conf ? lines(fs.read(s.conf)).map((l) => new RegExp(s.bind!).exec(l)?.[1]).find(Boolean) : undefined;
    const ssh = n === 'ssh' && m.wide;
    started({ pid, ppid: 1, comm: ssh ? 'sshd' : n === 'postgresql' ? 'postgres' : n, args: ssh ? 'sshd: /usr/sbin/sshd -D [listener]' : n === 'postgresql' ? '/usr/lib/postgresql/16/bin/postgres' : `/usr/sbin/${n}`, user: s.user ?? 'root', mem: 0.6, stat: 'Ss', start: at, svc: n, at: where?.replace('localhost', '127.0.0.1').replace('*', '0.0.0.0') ?? s.at ?? (n === 'postgresql' ? '127.0.0.1' : '0.0.0.0'), web: s.web });
    say(n, `Started ${n}.service - ${s.about}.`, 1, undefined, at);
    return true;
  };
  /** A service is gone. Some come back by themselves. */
  /** Falls, but comes back at this moment. */
  const waiting = new Map<string, number>();
  const count = new Map<string, number>();
  const pause = (t?: string): number => {
    const r = /^(\d+(?:\.\d+)?)\s*(ms|s|sec|min|m|h)?$/.exec(t ?? '100ms');
    return r ? Number(r[1]) * { ms: 0.001, s: 1, sec: 1, min: 60, m: 60, h: 3600 }[(r[2] ?? 's') as 's'] : 0;
  };
  /** OnFailure=: somebody else is started when it does not come back. */
  const alarm = (n: string) => {
    for (const o of (all.get(n)?.unit ?? extra.get(n))?.all('Unit', 'OnFailure') ?? []) {
      const [, name = '', arg = ''] = /^([\w.-]+?)(?:@([^.]*))?(?:\.service)?$/.exec(o.replace(/%[nN]/g, n)) ?? [];
      say(n, `${n}.service: Triggering OnFailure= dependencies.`);
      if (arg && fs.is(`/etc/systemd/system/${name}@.service`, 'file')) {
        const t = fs.read(`/etc/systemd/system/${name}@.service`).replace(/%[iI]/g, arg);
        all.set(`${name}@${arg}`, { about: /^Description=(.*)$/m.exec(t)?.[1] ?? name, unit: unitOf(`/etc/systemd/system/${name}@.service`, t) });
        up(`${name}@${arg}`);
      } else if (all.has(name)) up(name);
    }
  };
  const gone = (p: Proc, how: string) => {
    const n = p.svc!;
    const s = all.get(n);
    if (how !== 'Killed') return void failed.delete(n);
    const u = s?.unit ?? extra.get(n);
    const again = u?.get('Service', 'Restart') ?? 'no';
    say(n, `${n}.service: Main process exited, code=killed, status=9/KILL`);
    say(n, `${n}.service: Failed with result 'signal'.`);
    failed.set(n, 'signal');
    if (!/^(always|on-failure|on-abnormal|on-abort)$/.test(again)) return alarm(n);
    const after = pause(u?.get('Service', 'RestartSec'));
    if (after >= 1) return void waiting.set(n, m.time + Math.round(after));
    back(n);
  };

  /** It gets up again. */
  const back = (n: string, at = m.time) => {
    waiting.delete(n);
    count.set(n, (count.get(n) ?? 0) + 1);
    say(n, `${n}.service: Scheduled restart job, restart counter is at ${count.get(n)}.`, 1, undefined, at);
    up(n, at);
  };

  /* ------------------------------------------------------------ the start */

  const later: [string, number][] = [];
  let pid = 633;
  for (const [n, s] of all) {
    for (const [i, l] of (s.log ?? []).entries()) say(n, l, 633, undefined, boot() + 60 + i * 7);
    m.pid = pid;
    if (s.on !== false && (s.conf || s.site)) later.push([n, pid++]);
    else if (s.on !== false) (up(n, boot() + 12), (pid = m.pid));
    pid += 40;
  }
  m.pid = 2533;
  const wants = (n: string, kind = 'service') => fs.is(`/etc/systemd/system/${kind === 'timer' ? 'timers' : 'multi-user'}.target.wants/${n}.${kind}`);
  const before = m.ready;
  /** Everything that starts by itself, after the files are there. */
  const wake = () => {
    load(true);
    for (const [n, s] of all) if (s.unit && wants(n)) (enabled.add(n), masked.has(n) || running(n) || up(n, boot() + 14));
    for (const [n, t] of timers) if (wants(n, 'timer')) Object.assign(t, { on: true, since: boot() + 14 });
    clock.last = m.time;
  };
  m.ready = () => {
    before();
    for (const [n, id] of later) {
      m.pid = id;
      up(n, boot() + 12);
    }
    // What starts with the machine gets small numbers.
    m.pid = 941;
    wake();
    m.pid = 2533;
  };

  /* ------------------------------------------------- while time goes by */

  const clock = { last: m.time, busy: false };
  const cronPath = (u: string) => `/var/spool/cron/crontabs/${u}`;
  interface Job {
    user: string;
    when: When;
    cmd: string;
    env: [string, string][];
  }
  /** All lines of all tables: those of the users, and those in /etc/cron.d. */
  const jobs = (): Job[] => {
    const out: Job[] = [];
    const read = (text: string, user?: string) => {
      const env: [string, string][] = [];
      for (const l of lines(text)) {
        const t = l.trim();
        if (!t || t.startsWith('#')) continue;
        const v = /^(\w+)\s*=\s*"?([^"]*)"?$/.exec(t);
        if (v) {
          env.push([v[1]!, v[2]!]);
          continue;
        }
        const f = t.startsWith('@') ? /^(@\w+)\s+(.*)$/.exec(t) : /^((?:\S+\s+){4}\S+)\s+(.*)$/.exec(t);
        const w2 = f && cronWhen(f[1]!);
        if (!f || !w2) continue;
        const [who, cmd] = user ? [user, f[2]!] : [/^\S+/.exec(f[2]!)![0], f[2]!.replace(/^\S+\s+/, '')];
        if (fs.users.has(who)) out.push({ user: who, when: w2, cmd, env: [...env] });
      }
    };
    for (const [u, n] of fs.find('/var/spool/cron/crontabs')!.kids) read(n.data, u);
    if (fs.is('/etc/cron.d', 'dir')) for (const [f, n] of fs.find('/etc/cron.d')!.kids) if (/^[\w-]+$/.test(f)) read(n.data);
    return out;
  };
  const cron = (j: Job) => {
    const id = m.pid++;
    const s = clean(j.user);
    for (const [k, v] of j.env) (s.env.set(k, v), s.exported.add(k));
    // For cron, a % is a new line. Whoever wants one has to write \%.
    const cmd = j.cmd.replace(/(^|[^\\])%.*$/s, '$1').replace(/\\%/g, '%');
    say('cron', `(${j.user}) CMD (${j.cmd})`, id, 'CRON');
    let said = '';
    const io: Io = { in: { s: '' }, out: (t) => void (said += t), err: (t) => void (said += t), tty: false };
    s.script = '/bin/sh';
    safely(() => sh.script(cmd, s, io), io);
    if (said) say('cron', '(CRON) info (No MTA installed, discarding output)', id - 1, 'CRON');
  };
  /** Lets time go by, and does everything that is due on the way. */
  sh.wait = (n) => {
    const to = m.time + Math.round(n);
    if (clock.busy) return void (m.time = to);
    clock.busy = true;
    try {
      let from = clock.last;
      const on = running('cron') ? jobs() : [];
      const due = new Map<object, number | undefined>(on.map((j) => [j, next(j.when, from)]));
      const calls = [...timers].filter(([, t]) => t.on).flatMap(([name, t]) => t.unit.all('Timer', 'OnCalendar').flatMap((c) => (calendar(c) ? [{ name, t, when: calendar(c)! }] : [])));
      for (const c of calls) due.set(c, next(c.when, from));
      for (const [n, at] of [...waiting]) if (at <= to) (m.time = Math.max(m.time, at)), back(n, at);
      for (let k = 0; k < 3000; k++) {
        const [what, at] = [...due].reduce<[object | undefined, number]>((a, [x, t]) => (t !== undefined && t < a[1] ? [x, t] : a), [undefined, Infinity]);
        if (!what || at > to) break;
        m.time = Math.max(m.time, at);
        from = at;
        if ('cmd' in what) cron(what as Job);
        else {
          const { name, t } = what as (typeof calls)[number];
          t.last = at;
          const unit = (t.unit.get('Timer', 'Unit') ?? name).replace(/\.service$/, '');
          if (all.has(unit) && !running(unit)) up(unit);
        }
        due.set(what, next((what as { when: When }).when, at));
      }
      m.time = Math.max(m.time, to);
      clock.last = m.time;
    } finally {
      clock.busy = false;
    }
    alive();
  };
  const nextOf = (t: Timer): number | undefined => {
    const c = t.unit.all('Timer', 'OnCalendar').flatMap((x) => (calendar(x) ? [next(calendar(x)!, m.time) ?? Infinity] : []));
    return c.length ? Math.min(...c) : undefined;
  };

  /* --------------------------------------------------------- commands */

  const ago = (t: number): string => {
    const n = Math.max(0, m.time - t);
    return n < 60 ? `${n}s` : n < 3600 ? `${Math.floor(n / 60)}min${n % 60 ? ` ${n % 60}s` : ''}` : n < 172800 ? `${Math.floor(n / 3600)}h ${Math.floor((n % 3600) / 60)}min` : `${Math.floor(n / 86400)} days`;
  };
  const host = w.name;
  const shown = (l: Line) => `${when(l.t, '%b %d %T')} ${host} ${l.tag ?? (l.pid === 1 ? 'systemd' : l.unit)}[${l.pid}]: ${l.text}\n`;
  const see = (n: string) => `\nSee "systemctl status ${n}.service" and "journalctl -xeu ${n}.service" for details.\n`;
  T.systemctl = (x) => {
    const { io, s } = x;
    const flag = (f: string) => x.a.includes(f);
    const [what, ...names] = x.a.filter((y, i) => !y.startsWith('-') && !/^(-n|-t|-s|--type|--state|--signal)$/.test(x.a[i - 1] ?? ''));
    load();
    const state = (n: string) => (running(n) ? 'active' : waiting.has(n) ? 'activating' : failed.has(n) ? 'failed' : 'inactive');
    if (!what || what === 'list-units' || what === 'list-unit-files') {
      const broken = flag('--failed') || flag('--state=failed');
      const rows = [...all].map(([n, v]) => [`${n}.service`, state(n), running(n) ? 'running' : failed.has(n) ? 'failed' : 'dead', v.about] as const).filter((r) => (broken ? r[1] === 'failed' : flag('--all') || r[1] !== 'inactive'));
      const wide = Math.max(20, ...rows.map((r) => r[0].length));
      if (what === 'list-unit-files') return io.out(`${'UNIT FILE'.padEnd(wide)} STATE\n${[...[...all.keys()].map((n) => [`${n}.service`, enabled.has(n)] as const), ...[...timers.keys()].map((n) => [`${n}.timer`, wants(n, 'timer')] as const)].map(([n, e]) => `${n.padEnd(wide)} ${e ? 'enabled' : 'disabled'}\n`).join('')}`), 0;
      if (broken && !rows.length) return io.out('0 loaded units listed.\n'), 0;
      io.out(`  ${'UNIT'.padEnd(wide)} ACTIVE   SUB\n${rows.map((r) => `${r[1] === 'failed' ? '●' : ' '} ${r[0].padEnd(wide)} ${r[1].padEnd(8)} ${r[2]}\n`).join('')}`);
      return 0;
    }
    if (what === 'list-timers') {
      const rows = [...timers].filter(([, t]) => t.on || flag('--all')).map(([n, t]) => [t.on ? nextOf(t) : undefined, n, t] as const).sort((a, b) => (a[0] ?? Infinity) - (b[0] ?? Infinity));
      // The real one has six wide columns. These four are the ones that you look at.
      if (rows.length) io.out(`${'NEXT'.padEnd(17)}${'LEFT'.padEnd(12)}${'LAST'.padEnd(12)}UNIT\n${rows.map(([at, n, t]) => `${(at ? when(at, '%a %m-%d %R') : '-').padEnd(17)}${(at ? left(at - m.time) : '-').padEnd(12)}${(t.last ? when(t.last, '%m-%d %R') : '-').padEnd(12)}${n}.timer\n`).join('')}`);
      io.out(`\n${rows.length} timers listed.\n`);
      return 0;
    }
    const root = () => s.user === 'root' || (io.err(`Failed to ${what === 'daemon-reload' ? 'reload daemon' : what}: Access denied\n`), false);
    if (what === 'daemon-reload') return root() ? (load(true), 0) : 1;
    if (what === 'reset-failed') return root() ? (failed.clear(), 0) : 1;
    if (what === 'get-default') return io.out('multi-user.target\n'), 0;
    if (what === 'reboot' || what === 'poweroff') return sh.exec(what, [], s, io);
    if (!names.length) return io.err('Too few arguments.\n'), 1;
    let code = 0;
    if (what === 'edit') {
      if (!root()) return 1;
      const file = /\.(service|timer)$/.test(names[0]!) ? names[0]! : `${names[0]}.service`;
      const [n, kind] = [file.replace(/\.\w+$/, ''), file.replace(/^.*\./, '')];
      const u = kind === 'timer' ? timers.get(n)?.unit : all.get(n)?.unit;
      if (!(kind === 'timer' ? timers.has(n) : all.has(n))) return io.err(`No files found for ${file}.\nRun 'systemctl edit --force --full ${file}' to create a new unit.\n`), 1;
      const full = flag('--full') && u;
      const at = full ? u.path : `/etc/systemd/system/${file}.d/override.conf`;
      sh.open = {
        path: at,
        text: fs.is(at) ? fs.read(at) : '',
        save: (t) => {
          fs.mkdirs(at.replace(/\/[^/]*$/, ''));
          fs.write(at, t.endsWith('\n') || !t ? t : `${t}\n`);
          load(true);
          return `Successfully installed edited file '${at}'.\n`;
        },
      };
      return 0;
    }
    if (what === 'show') {
      const want = x.a.flatMap((a, i) => (/^(-p|--property)$/.test(a) ? (x.a[i + 1] ?? '').split(',') : /^--property=/.test(a) ? a.slice(11).split(',') : []));
      const n = names.filter((y) => !want.includes(y))[0]?.replace(/\.service$/, '') ?? '';
      const v = all.get(n);
      const u = v?.unit ?? extra.get(n);
      const p = running(n);
      const get = (k: string, or: string) => u?.get('Service', k) ?? or;
      const rows: Record<string, string> = { Restart: get('Restart', 'no'), RestartUSec: get('RestartSec', '100ms').replace(/^(\d+)$/, '$1s'), User: get('User', v?.user === 'root' ? '' : (v?.user ?? '')), MainPID: String(p?.pid ?? 0), NRestarts: String(count.get(n) ?? 0), Result: failed.get(n) ?? 'success', MemoryMax: get('MemoryMax', 'infinity'), FragmentPath: u?.path ?? '', ActiveState: v ? state(n) : 'inactive', SubState: p ? 'running' : waiting.has(n) ? 'auto-restart' : failed.has(n) ? 'failed' : 'dead' };
      for (const [k, y] of Object.entries(rows)) if (!want.length || want.includes(k)) io.out(flag('--value') ? `${y}\n` : `${k}=${y}\n`);
      return 0;
    }
    const timer = (n: string): number => {
      const t = timers.get(n)!;
      const link = `/etc/systemd/system/timers.target.wants/${n}.timer`;
      const isOn = wants(n, 'timer');
      if (what === 'is-active') return io.out(`${t.on ? 'active' : 'inactive'}\n`), t.on ? 0 : 3;
      if (what === 'is-enabled') return io.out(`${isOn ? 'enabled' : 'disabled'}\n`), isOn ? 0 : 1;
      if (what === 'cat') return io.out(t.unit.parts.map(([p, x2]) => `# ${p}\n${x2}`).join('\n')), 0;
      if (what === 'status') {
        const at = t.on ? nextOf(t) : undefined;
        io.out(`${t.on ? '●' : '○'} ${n}.timer - ${t.unit.get('Unit', 'Description') ?? `${n}.timer`}\n     Loaded: loaded (${t.unit.path}; ${isOn ? 'enabled' : 'disabled'}; preset: enabled)\n     Active: ${t.on ? 'active (waiting)' : 'inactive (dead)'}${t.on ? ` since ${when(t.since, '%a %F %T PST')}; ${ago(t.since)} ago` : ''}\n    Trigger: ${at ? `${when(at, '%a %F %T PST')}; ${left(at - m.time)} left` : 'n/a'}\n   Triggers: ● ${(t.unit.get('Timer', 'Unit') ?? `${n}.service`)}\n`);
        return t.on ? 0 : 3;
      }
      if (s.user !== 'root') return io.err(`Failed to ${what} ${n}.timer: Access denied\nSee system logs and 'systemctl status ${n}.timer' for details.\n`), 4;
      if (stale(t.unit)) io.err(`Warning: The unit file, source configuration file or drop-ins of ${n}.timer changed on disk. Run 'systemctl daemon-reload' to reload units.\n`);
      if (what === 'enable' && !isOn) {
        if (!t.unit.get('Install', 'WantedBy')) return io.err(`The unit files have no installation config (WantedBy=, RequiredBy=, ...) in the [Install] section.\nThis means they are not meant to be enabled or disabled using systemctl.\n`), 0;
        fs.mkdirs('/etc/systemd/system/timers.target.wants');
        fs.put(link, fs.make('link', 'root', 0o777, t.unit.path));
        io.err(`Created symlink ${link} → ${t.unit.path}.\n`);
      }
      if (what === 'disable' && isOn) (fs.drop(link), io.err(`Removed "${link}".\n`));
      const go = what === 'start' || what === 'restart' || (what === 'enable' && flag('--now'));
      if (go) {
        const bad = t.unit.all('Timer', 'OnCalendar').find((c) => !calendar(c));
        const some = ['OnCalendar', 'OnBootSec', 'OnUnitActiveSec', 'OnActiveSec', 'OnStartupSec'].some((k) => t.unit.get('Timer', k));
        const unit = (t.unit.get('Timer', 'Unit') ?? n).replace(/\.service$/, '');
        if (bad) say(n, `${t.unit.path}: Failed to parse calendar specification, ignoring: ${bad}`);
        if (bad || !some) return io.err(`Failed to start ${n}.timer: Unit ${n}.timer has a bad unit file setting.\nSee system logs and 'systemctl status ${n}.timer' for details.\n`), 1;
        if (!all.has(unit)) return io.err(`Failed to start ${n}.timer: Unit ${unit}.service not found.\n`), 5;
        if (!t.on) (Object.assign(t, { on: true, since: m.time }), say(n, `Started ${n}.timer - ${t.unit.get('Unit', 'Description') ?? n}.`));
      }
      if (what === 'stop' || (what === 'disable' && flag('--now'))) t.on = false;
      return 0;
    };
    for (const raw of names) {
      const n = raw.replace(/\.service$/, '');
      if (raw.endsWith('.timer') && timers.has(raw.slice(0, -6))) {
        code = timer(raw.slice(0, -6)) || code;
        continue;
      }
      const v = all.get(n);
      const unit = raw.endsWith('.timer') ? raw : `${n}.service`;
      if (!v) {
        io.err(what === 'status' ? `Unit ${unit} could not be found.\n` : what === 'enable' ? `Failed to enable unit: Unit file ${unit} does not exist.\n` : what === 'cat' ? `No files found for ${unit}.\n` : `Failed to ${what} ${unit}: Unit ${unit} not found.\n`);
        code = what === 'status' ? 4 : what === 'enable' || what === 'cat' ? 1 : 5;
        continue;
      }
      const p = running(n);
      const home = v.unit?.path ?? `/usr/lib/systemd/system/${n}.service`;
      if (what === 'is-active') (io.out(`${state(n)}\n`), (code ||= p ? 0 : 3));
      else if (what === 'is-failed') (io.out(`${state(n)}\n`), (code ||= failed.has(n) ? 0 : 1));
      else if (what === 'is-enabled') (io.out(`${masked.has(n) ? 'masked' : enabled.has(n) ? 'enabled' : v.unit && !v.unit.get('Install', 'WantedBy') ? 'static' : 'disabled'}\n`), (code ||= enabled.has(n) && !masked.has(n) ? 0 : 1));
      else if (what === 'cat' && v.unit) io.out(v.unit.parts.map(([p, t]) => `# ${p}\n${t}`).join('\n'));
      else if (what === 'cat') io.out(`# ${home}\n${v.unit?.text ?? `[Unit]\nDescription=${v.about}\n\n[Service]\nExecStart=/usr/sbin/${n}\n\n[Install]\nWantedBy=multi-user.target\n`}`);
      else if (what === 'status') {
        const j = journal.filter((l) => l.unit === n).sort((q, r) => q.t - r.t);
        const at = p?.start ?? j[j.length - 1]?.t ?? boot();
        const none = !p && !failed.has(n) && !j.length;
        if (stale(v.unit)) io.err(`Warning: The unit file, source configuration file or drop-ins of ${n}.service changed on disk. Run 'systemctl daemon-reload' to reload units.\n`);
        const status = failed.has(n) ? /status=(\S+)$/.exec([...j].reverse().find((l) => /status=/.test(l.text))?.text ?? '')?.[1] : undefined;
        io.out(`${p || waiting.has(n) ? '●' : failed.has(n) ? '×' : '○'} ${n}.service - ${v.about}\n     Loaded: loaded (${home}; ${masked.has(n) ? 'masked' : enabled.has(n) ? 'enabled' : v.unit && !v.unit.get('Install', 'WantedBy') ? 'static' : 'disabled'}; preset: enabled)\n${(v.unit ?? extra.get(n))?.parts.length! > 1 ? `    Drop-In: ${(v.unit ?? extra.get(n))!.parts[1]![0].replace(/\/[^/]*$/, '')}\n             └─${(v.unit ?? extra.get(n))!.parts.slice(1).map(([q]) => q.split('/').pop()).join(', ')}\n` : ''}     Active: ${p ? 'active (running)' : waiting.has(n) ? `activating (auto-restart) (Result: ${failed.get(n) ?? 'exit-code'})` : failed.has(n) ? `failed (Result: ${failed.get(n)})` : 'inactive (dead)'}${none ? '' : ` since ${when(at, '%a %F %T PST')}; ${ago(at)} ago`}\n${p ? `   Main PID: ${p.pid} (${p.comm})\n` : v.unit && status ? `    Process: ExecStart=${v.unit.get('Service', 'ExecStart')} ${status === '9/KILL' ? '(code=killed, signal=KILL)' : `(code=exited, status=${status})`}\n` : ''}\n${j.slice(-(Number(x.a[x.a.indexOf('-n') + 1]) || 5)).map(shown).join('')}`);
        code ||= p ? 0 : 3;
      } else if (['start', 'stop', 'restart', 'reload', 'enable', 'disable', 'mask', 'unmask', 'kill', 'try-restart', 'reload-or-restart'].includes(what)) {
        if (s.user !== 'root') {
          io.err(`Failed to ${what} ${n}.service: Access denied\nSee system logs and 'systemctl status ${n}.service' for details.\n`);
          code = 4;
          continue;
        }
        if (what === 'mask' || what === 'unmask') {
          const link = `/etc/systemd/system/${n}.service`;
          if (what === 'mask' && !masked.has(n)) (masked.add(n), io.err(`Created symlink ${link} → /dev/null.\n`));
          if (what === 'unmask' && masked.has(n)) (masked.delete(n), io.err(`Removed "${link}".\n`));
          continue;
        }
        if (what === 'enable' || what === 'disable') {
          const link = `/etc/systemd/system/multi-user.target.wants/${n}.service`;
          if (what === 'enable' && v.unit && !v.unit.get('Install', 'WantedBy')) {
            io.err('The unit files have no installation config (WantedBy=, RequiredBy=, ...) in the [Install] section.\nThis means they are not meant to be enabled or disabled using systemctl.\n');
            continue;
          }
          if (what === 'enable' && !enabled.has(n)) {
            if (v.unit) (fs.mkdirs('/etc/systemd/system/multi-user.target.wants'), fs.put(link, fs.make('link', 'root', 0o777, home)));
            io.err(`Created symlink ${link} → ${home}.\n`);
          }
          if (what === 'disable' && enabled.has(n)) {
            if (fs.is(link) || wants(n)) fs.drop(link);
            io.err(`Removed "${link}".\n`);
          }
          if (what === 'enable') enabled.add(n);
          else enabled.delete(n);
          if (flag('--now')) code = T.systemctl!({ ...x, a: [what === 'enable' ? 'start' : 'stop', n] }) || code;
          continue;
        }
        if (what === 'kill') {
          const i = x.a.findIndex((a) => /^(-s|--signal)/.test(a));
          const sig = i < 0 ? 'TERM' : (x.a[i]!.split('=')[1] ?? x.a[i + 1] ?? '').replace(/^SIG/, '');
          if (p) end(p, sig === 'KILL' || sig === '9' ? 'Killed' : 'Terminated');
          continue;
        }
        waiting.delete(n);
        if (stale(v.unit)) io.err(`Warning: The unit file, source configuration file or drop-ins of ${n}.service changed on disk. Run 'systemctl daemon-reload' to reload units.\n`);
        if (what === 'reload') {
          const bad = trouble(v);
          if (!p) (io.err(`Failed to reload ${n}.service: Unit ${n}.service is not active.\n`), (code = 1));
          else if (v.unit && !v.unit.get('Service', 'ExecReload')) (io.err(`Failed to reload ${n}.service: Job type reload is not applicable for unit ${n}.service.\n`), (code = 1));
          else if (bad && v.site) {
            const pid = m.pid++;
            say(n, `${when(m.time, '%Y/%m/%d %T')} [emerg] ${pid}#${pid}: ${bad}`, pid);
            say(n, `${n}.service: Control process exited, code=exited, status=1/FAILURE`);
            say(n, `Reload failed for ${n}.service - ${v.about}.`);
            io.err(`Job for ${n}.service failed because the control process exited with error code.\nSee "systemctl status ${n}.service" and "journalctl -xeu ${n}.service" for details.\n`);
            code = 1;
          } else if (bad) (say(n, `[emerg] ${bad}`, p.pid), io.err(`Job for ${n}.service failed.\n`), (code = 1));
          else {
            if (v.conf && fs.is(v.conf, 'file')) loaded.set(n, fs.read(v.conf));
            v.reads?.(m);
            say(n, `Reloaded ${n}.service - ${v.about}.`);
          }
          continue;
        }
        if (what !== 'start' && p) {
          end(p, 'Terminated');
          if (v.unit) say(n, `${n}.service: Deactivated successfully.`);
          say(n, `Stopped ${n}.service - ${v.about}.`);
        }
        if (what === 'stop') failed.delete(n);
        if (what === 'stop' || running(n)) continue;
        if (masked.has(n)) {
          io.err(`Failed to ${what} ${n}.service: Unit ${n}.service is masked.\n`);
          code = 1;
        } else if (!up(n)) {
          const why = failed.get(n);
          io.err(why === 'bad-setting' ? `Failed to ${what} ${n}.service: Unit ${n}.service has a bad unit file setting.\nSee system logs and 'systemctl status ${n}.service' for details.\n` : why === 'resources' ? `Job for ${n}.service failed because of unavailable resources or another system error.${see(n)}` : `Job for ${n}.service failed because the control process exited with error code.${see(n)}`);
          code = 1;
        }
      } else (io.err(`Unknown command verb '${what}'.\n`), (code = 1));
    }
    return code;
  };
  T.service = (x) => T.systemctl!({ ...x, a: [x.a[1] ?? 'status', x.a[0] ?? ''] });
  T.logger = (x) => {
    const i = x.a.indexOf('-t');
    const text = x.a.filter((_, k) => i < 0 || (k !== i && k !== i + 1)).filter((y) => !/^-[psi]$/.test(y)).join(' ');
    say('', text || x.io.in.s.trim(), m.pid++, i >= 0 ? x.a[i + 1] : x.s.user);
    return 0;
  };
  /** 10 min ago, today, yesterday, 09:00, 2026-06-01 09:00 */
  const since = (t: string): number => {
    const a = /^(\d+)\s*(s|sec|min|m|h|hour|day|d)\w*(\s+ago)?$/.exec(t.replace(/^-/, ''));
    if (a) return m.time - Number(a[1]) * { s: 1, sec: 1, min: 60, m: 60, h: 3600, hour: 3600, day: 86400, d: 86400 }[a[2]!]!;
    const day = Math.floor((m.time + 28800) / 86400) * 86400 - 28800;
    if (t === 'today') return day;
    if (t === 'yesterday') return day - 86400;
    const c = /^(?:(\d{4})-(\d\d)-(\d\d)\s*)?(?:(\d\d):(\d\d)(?::(\d\d))?)?$/.exec(t);
    if (!c) return NaN;
    return (c[1] ? Date.UTC(Number(c[1]), Number(c[2]) - 1, Number(c[3])) / 1000 - 28800 : day) + Number(c[4] ?? 0) * 3600 + Number(c[5] ?? 0) * 60 + Number(c[6] ?? 0);
  };
  T.journalctl = (x) => {
    const val = (...f: string[]) => {
      const i = x.a.findIndex((a) => f.includes(a) || f.some((k) => k.startsWith('--') && a.startsWith(`${k}=`)));
      return i < 0 ? undefined : x.a[i]!.includes('=') ? x.a[i]!.replace(/^[^=]*=/, '') : x.a[i + 1];
    };
    const u = val('-u', '-xeu', '-eu', '-fu', '--unit')?.replace(/\.(service|timer)$/, '');
    const tag = val('-t', '--identifier');
    let l = [...journal].map((j, i) => [j, i] as const).sort(([a, i], [b, k]) => a.t - b.t || i - k).map(([j]) => j).filter((j) => (!u || j.unit === u) && (!tag || (j.tag ?? j.unit) === tag));
    if (x.a.some((a) => /^-p|^--priority/.test(a))) l = l.filter((j) => /emerg|\berror\b|\bfail(ed|ure)?\b/i.test(j.text));
    for (const [f, keep] of [['--since', (t: number, at: number) => t >= at], ['--until', (t: number, at: number) => t <= at]] as const) {
      const v = val(f, f === '--since' ? '-S' : '-U');
      if (v === undefined) continue;
      const at = since(v);
      if (Number.isNaN(at)) return x.io.err(`Failed to parse timestamp: ${v}\n`), 1;
      l = l.filter((j) => keep(j.t, at));
    }
    if (x.a.includes('-b')) l = l.filter((j) => j.t >= boot());
    if (x.a.includes('--disk-usage')) return x.io.out('Archived and active journals take up 1.2G in the file system.\n'), 0;
    const n = Number(val('-n', '--lines') ?? x.a.find((a) => /^-n\d+$/.test(a))?.slice(2) ?? 0);
    if (n) l = l.slice(-n);
    if (x.a.includes('-r')) l.reverse();
    if (!l.length) return x.io.out('-- No entries --\n'), 0;
    const cat = val('-o', '--output') === 'cat';
    for (const j of l) x.io.out(cat ? `${j.text}\n` : shown(j));
    return 0;
  };
  fs.mkdirs('/var/spool/cron/crontabs');
  const wrongCron = (t: string): string | undefined => {
    for (const [i, l] of lines(t).entries()) {
      if (!l.trim() || l.trim().startsWith('#') || /^\w+\s*=/.test(l) || /^@(reboot|hourly|daily|weekly|monthly|yearly)\s+\S/.test(l)) continue;
      const f = l.trim().split(/\s+/);
      const max = [59, 23, 31, 12, 7];
      for (const [k, name] of ['minute', 'hour', 'day-of-month', 'month', 'day-of-week'].entries()) {
        const v = f[k] ?? '';
        const ok = v.split(',').every((p) => {
          const m2 = /^(\*|\d+(?:-\d+)?|[a-z]{3}(?:-[a-z]{3})?)(?:\/\d+)?$/i.exec(p);
          return !!m2 && (m2[1]!.match(/\d+/g) ?? []).every((d) => Number(d) <= max[k]!);
        });
        if (!ok) return `"-":${i}: bad ${name}`;
      }
      if (f.length < 6) return `"-":${i}: bad command`;
    }
    return undefined;
  };
  T.crontab = (x) => {
    const { io, s } = x;
    const u = x.a.indexOf('-u');
    if (u >= 0 && s.user !== 'root') return io.err('must be privileged to use -u\n'), 1;
    const who = u >= 0 ? x.a[u + 1]! : s.user;
    const a = x.a.filter((_, i) => u < 0 || (i !== u && i !== u + 1));
    if (!fs.users.has(who)) return io.err(`crontab:  user \`${who}' unknown\n`), 1;
    const p = cronPath(who);
    const install = (t: string): string => {
      const bad = wrongCron(t);
      if (bad) return `${bad}\nerrors in crontab file, can't install.\n`;
      fs.write(p, t);
      return 'crontab: installing new crontab\n';
    };
    if (a[0] === '-l') {
      if (!fs.is(p)) return io.err(`no crontab for ${who}\n`), 1;
      io.out(fs.read(p));
      return 0;
    }
    if (a[0] === '-r') return fs.is(p) && fs.drop(p), 0;
    if (a[0] === '-e') {
      sh.open = { path: 'crontab', text: fs.is(p) ? fs.read(p) : '# m h  dom mon dow   command\n', save: (t) => install(t === '' || t.endsWith('\n') ? t : `${t}\n`) };
      return 0;
    }
    try {
      const t = install(a[0] === '-' || !a[0] ? io.in.s : fs.read(fs.abs(a[0], s.cwd), s.user));
      if (t.startsWith('"')) return io.err(t), 1;
      return 0;
    } catch (e) {
      if (!(e instanceof Oops)) throw e;
      return io.err(`${a[0]}: ${e.message}\n`), 1;
    }
  };
  /** The two parts of systemd-analyze that help with writing units. */
  const analyze = (x: Call): number | undefined => {
    if (x.a[0] === 'calendar') {
      const w2 = calendar(x.a[1] ?? '');
      if (!w2) return x.io.err(`Failed to parse calendar specification '${x.a[1] ?? ''}': Invalid argument\n`), 1;
      const at = next(w2, m.time)!;
      x.io.out(`${w2.text === x.a[1] ? '' : `  Original form: ${x.a[1]}\n`}Normalized form: ${w2.text}\n    Next elapse: ${when(at, '%a %F %T PST')}\n       From now: ${left(at - m.time)} left\n`);
      return 0;
    }
    if (x.a[0] === 'security') {
      const names = x.a.slice(1).filter((a) => !a.startsWith('-')).map((a) => a.replace(/\.service$/, ''));
      load();
      if (!names.length) {
        x.io.out(`${'UNIT'.padEnd(22)}EXPOSURE PREDICATE\n${[...all].map(([n, v]): [string, number] => [n, v.unit ? total(points((k) => v.unit!.all('Service', k))) : 9.6]).sort((a, b) => a[1] - b[1]).map(([n, e]) => `${`${n}.service`.padEnd(22)}${e.toFixed(1).padStart(8)} ${word(e)}\n`).join('')}`);
        return 0;
      }
      for (const n of names) {
        const v = all.get(n);
        if (!v) return x.io.err(`Unit ${n}.service not found, ignoring.\n`), 1;
        x.io.out(report(n, (k) => (v.unit ?? extra.get(n))?.all('Service', k) ?? []));
      }
      return 0;
    }
    if (x.a[0] !== 'verify') return undefined;
    let code = 0;
    for (const f of x.a.slice(1)) {
      const abs = fs.abs(f, x.s.cwd);
      if (!fs.is(abs, 'file')) return x.io.err(`Failed to prepare filename ${f}: No such file or directory\n`), 1;
      const u = unitOf(abs, fs.read(abs));
      const name = abs.split('/').pop()!;
      for (const o of u.odd) (x.io.err(`${o}\n`), (code = 1));
      const cmd = u.get('Service', 'ExecStart')?.split(/\s+/)[0];
      if (name.endsWith('.service') && !cmd) (x.io.err(`${name}: Service has no ExecStart=, ExecStop=, or SuccessAction=. Refusing.\n`), (code = 1));
      else if (cmd?.startsWith('/') && !fs.is(cmd, 'file')) (x.io.err(`${name}: Command ${cmd} is not executable: No such file or directory\n`), (code = 1));
      else if (cmd?.startsWith('/') && !fs.may('root', fs.find(cmd)!, 1)) (x.io.err(`${name}: Command ${cmd} is not executable: Permission denied\n`), (code = 1));
      for (const c of u.all('Timer', 'OnCalendar')) if (!calendar(c)) (x.io.err(`${abs}: Failed to parse calendar specification, ignoring: ${c}\n`), (code = 1));
    }
    return code;
  };
  /** The machine starts again: only what is enabled comes back. */
  const restart = () => {
    failed.clear();
    for (const t of timers.values()) t.on = false;
    for (const [n, s] of all) if (enabled.has(n) && !masked.has(n) && !s.unit) up(n, boot() + 12);
    wake();
  };
  /** apt has installed a service. On Ubuntu it starts at once. */
  const bring = (n: string, io: Io) => {
    const s = absent.get(n)!;
    absent.delete(n);
    all.set(n, s);
    enabled.add(n);
    near.settle(n, s);
    io.out(`Created symlink /etc/systemd/system/multi-user.target.wants/${n}.service → /usr/lib/systemd/system/${n}.service.\n`);
    up(n);
  };
  /** web.ts writes the files of nginx here. */
  const near = { settle: (_n: string, _s: Service): void => undefined, started, end };
  return { all, absent, bring, near, running, gone, say, loaded, enabled, analyze, restart, load };
}
export type Services = ReturnType<typeof services>;
