/** The machine around the shell: who may use it, what is running, services, packages, disks, network. */
import { Oops, parent, type User } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import { kernel, load, share } from './kernel.ts';
import type { Call, Session, Tool } from './shell.ts';
import { human, lines, when } from './tools.ts';

export interface Service {
  about: string;
  port?: number;
  /** Is it running, and does it start with the machine? Both: yes, if nothing is said. */
  on?: boolean;
  boot?: boolean;
  /** Its settings, and what must not stand in there. */
  conf?: string;
  bad?: string;
  user?: string;
  log?: string[];
  /** How many seconds it needs at the start of the machine. */
  slow?: number;
}
export interface SystemWorld {
  /** More users, with their groups. */
  users?: Record<string, string[]>;
  /** What is running: name, user, how much of the processor and of the memory, and whether it is special. */
  procs?: [name: string, user: string, cpu: number, mem: number, how?: 'stubborn' | 'zombie' | ''][];
  services?: Record<string, Service>;
  /** Programs that are not installed yet. `apt install` brings them. */
  missing?: string[];
  /** Pages that curl finds. */
  web?: Record<string, string>;
  /** Computers that answer a ping. */
  hosts?: string[];
  /** How full the disk is, in gigabytes: size and used. */
  disk?: [number, number];
  /** How many files the disk can have, and how many it has. */
  inodes?: [number, number];
  /** Files that are bigger than their text: { '/var/log/shop.log': '21G' } */
  big?: Record<string, string>;
  /** A USB stick that has been plugged in, but not mounted. */
  stick?: { name?: string; size: string; files: Record<string, string> };
  /** What the kernel has said lately. */
  kernel?: string[];
}
export interface Proc {
  pid: number;
  ppid: number;
  user: string;
  comm: string;
  args: string;
  /** How much of a processor it gets, and how much it would take. */
  cpu: number;
  want: number;
  mem: number;
  ni: number;
  stat: string;
  tty: string;
  start: number;
  until?: number;
  how?: string;
  svc?: string;
}
interface Job {
  n: number;
  pid: number;
  src: string;
  state: 'Running' | 'Stopped' | 'Done' | 'Terminated' | 'Killed';
}
const SIGNALS: Record<string, number> = { HUP: 1, INT: 2, QUIT: 3, KILL: 9, USR1: 10, TERM: 15, CONT: 18, STOP: 19, TSTP: 20 };
Object.assign(HELP, {
  ps: 'ps - which processes are running?\n\n  ps         mine, in this terminal\n  ps aux     all of them\n  ps -eo pid,user,%cpu,comm\n  --sort=-%cpu   the hungriest first',
  top: 'top - what is running, the hungriest first',
  kill: 'kill - send a signal to a process\n\n  kill 812      please stop (TERM)\n  kill -9 812   stop now (KILL)\n  kill -STOP, kill -CONT   pause, go on\n  kill %1       job number 1',
  pkill: 'pkill - kill by name',
  killall: 'killall - kill all with this name',
  jobs: 'jobs - what I have put into the background\n\n  sleep 100 &   start it there\n  fg %1   get it back   bg %1   let it go on',
  nice: 'nice - start something with less priority\n\n  nice -n 10 cmd   from -20 (first) to 19 (last)\n  renice -n 5 -p 812   change it later',
  sudo: 'sudo - do one thing as root\n\n  sudo cmd         sudo -u ben cmd\n  sudo -i          stay root, exit to leave',
  su: 'su - become somebody else\n\n  su - ben',
  id: 'id - who am I, and in which groups?',
  whoami: 'whoami - who am I?',
  useradd: 'useradd - a new user\n\n  -m  with a home    -s /bin/bash  with a shell\n  -G dev,web  in these groups',
  usermod: 'usermod - change a user\n\n  -aG dev ben   put him into one more group\n  -L ben   lock him   -U ben   unlock',
  userdel: 'userdel - remove a user\n\n  -r  with his home',
  groupadd: 'groupadd - a new group',
  passwd: 'passwd - a new password',
  systemctl: 'systemctl - services\n\n  status, start, stop, restart, reload nginx\n  enable, disable   with the machine\n  list-units --type=service',
  journalctl: 'journalctl - what the services wrote\n\n  -u nginx   only this one\n  -n 5       the last five',
  crontab: 'crontab - do something regularly\n\n  -l  show    -e  change\n  30 2 * * 1 /home/ana/backup.sh\n  minute hour day month weekday command',
  apt: 'apt - programs\n\n  sudo apt update\n  sudo apt install tree\n  sudo apt remove tree\n  apt list --installed',
  free: 'free - how much memory is left?\n\n  -h  readable',
  uptime: 'uptime - since when is it running, and how busy is it?',
  uname: 'uname - which system is it?\n\n  -a  everything    -r  the kernel',
  hostname: 'hostname - the name of this machine\n\n  -I  its addresses',
  ip: 'ip - addresses and ways\n\n  ip a    addresses\n  ip r    routes',
  ss: 'ss - who listens on which port?\n\n  ss -tlnp',
  ping: 'ping - does it answer?\n\n  -c 3  three times',
  curl: 'curl - get something from the web\n\n  -s  quiet    -I  only the headers\n  -o file  save it',
  ufw: 'ufw - a simple firewall\n\n  ufw status\n  ufw allow 22/tcp\n  ufw enable',
  lsblk: 'lsblk - disks and partitions',
});

export function system(m: Linux, w: SystemWorld & { user?: string; name: string }, tools: Map<string, Tool>): void {
  const { fs, sh } = m;
  const boot = Date.UTC(2026, 5, 1, 0, 0, 0) / 1000;

  /* ------------------------------------------------------------ users */

  const add = (name: string, more: string[] = [], home = true): User => {
    const uid = name === 'www-data' ? 33 : 1000 + [...fs.users.values()].filter((u) => u.uid >= 1000).length;
    if (!fs.groups.has(name)) fs.groups.set(name, uid);
    for (const g of more) if (!fs.groups.has(g)) fs.groups.set(g, g === 'sudo' ? 27 : g === 'docker' ? 999 : 1000 + 1 + Math.max(0, ...[...fs.groups.values()].filter((n) => n >= 1000 && n < 60000)) - 1000);
    const u: User = { uid, home: `/home/${name}`, groups: [name, ...more], shell: '/bin/bash' };
    fs.users.set(name, u);
    if (home && uid >= 1000) {
      const n = fs.mkdirs(u.home);
      n.user = name;
      n.group = name;
      n.mode = 0o750;
      for (const f of ['.bashrc', '.profile']) {
        const k = fs.write(`${u.home}/${f}`, f === '.bashrc' ? '# what the shell does when it starts\n' : '# what happens when you sign in\n');
        k.user = name;
        k.group = name;
      }
    }
    return u;
  };
  const written = () => {
    const put = (path: string, text: string, mode: number) => {
      const n = fs.write(path, text);
      n.mode = mode;
    };
    put('/etc/passwd', [...fs.users].map(([n, u]) => `${n}:x:${u.uid}:${fs.groups.get(u.groups[0]!) ?? u.uid}:${n === 'root' ? 'root' : ''}:${u.home}:${u.shell}\n`).join(''), 0o644);
    put('/etc/group', [...fs.groups].map(([g, id]) => `${g}:x:${id}:${[...fs.users].filter(([, u]) => u.groups.slice(1).includes(g)).map(([n]) => n).join(',')}\n`).join(''), 0o644);
    put('/etc/shadow', [...fs.users].map(([n, u]) => `${n}:${u.locked || u.uid < 1000 ? '!' : ''}$y$j9T$${'x'.repeat(8)}$...:20240:0:99999:7:::\n`).join(''), 0o640);
  };
  const www = add('www-data', [], false);
  www.home = '/var/www';
  www.shell = '/usr/sbin/nologin';
  add(w.user ?? 'ana', ['sudo']);
  for (const [n, g] of Object.entries(w.users ?? {})) add(n, g);
  fs.write('/etc/hostname', `${w.name}\n`);
  fs.write('/etc/hosts', `127.0.0.1 localhost\n127.0.1.1 ${w.name}\n`);
  fs.write('/etc/os-release', 'PRETTY_NAME="Ubuntu 24.04 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nID=ubuntu\n');
  fs.write('/proc/version', 'Linux version 6.8.0-52-generic\n');
  fs.write('/proc/cpuinfo', [0, 1].map((n) => `processor\t: ${n}\nmodel name\t: Tamaraw Core 2 @ 2.40GHz\ncpu MHz\t\t: 2400.000\ncache size\t: 4096 KB\n`).join('\n'));
  fs.write('/proc/meminfo', 'MemTotal:        3998924 kB\nMemFree:          412336 kB\nMemAvailable:    2104512 kB\nBuffers:           88120 kB\nCached:          1642300 kB\nSwapTotal:       2097148 kB\nSwapFree:        2097148 kB\n');
  fs.write('/proc/loadavg', '0.15 0.10 0.08 1/214 2533\n');
  fs.groups.set('disk', 6);
  for (const [d, dev, nr, mode] of [['null', 'c', '1, 3', 0o666], ['zero', 'c', '1, 5', 0o666], ['random', 'c', '1, 8', 0o666], ['urandom', 'c', '1, 9', 0o666], ['tty', 'c', '5, 0', 0o666], ['sda', 'b', '8, 0', 0o660], ['sda1', 'b', '8, 1', 0o660]] as const) Object.assign(fs.write(`/dev/${d}`, ''), { mode, group: dev === 'b' ? 'disk' : 'root', extra: { dev, nr } });
  written();

  const says = (x: Call, text: string): number => (x.io.err(`${x.name}: ${text}\n`), 1);
  const idOf = (n: string): string => {
    const u = fs.users.get(n)!;
    const g = (k: string) => `${fs.groups.get(k)}(${k})`;
    return `uid=${u.uid}(${n}) gid=${g(u.groups[0]!)} groups=${u.groups.map(g).join(',')}`;
  };
  const root = (x: Call, what: string): boolean => {
    if (x.s.user === 'root') return true;
    x.io.err(`${what}\n`);
    return false;
  };
  const T: Record<string, Tool> = {
    whoami: ({ s, io }) => io.out(`${s.user}\n`),
    id: (x) => {
      const n = x.a.find((a) => !a.startsWith('-')) ?? x.s.user;
      const u = fs.users.get(n);
      if (!u) return says(x, `‘${n}’: no such user`);
      x.io.out(x.a.includes('-u') ? `${u.uid}\n` : x.a.includes('-un') ? `${n}\n` : x.a.includes('-Gn') || x.a.includes('-nG') ? `${u.groups.join(' ')}\n` : `${idOf(n)}\n`);
      return 0;
    },
    groups: (x) => {
      const n = x.a[0] ?? x.s.user;
      const u = fs.users.get(n);
      if (!u) return says(x, `‘${n}’: no such user`);
      x.io.out(`${x.a[0] ? `${n} : ` : ''}${u.groups.join(' ')}\n`);
      return 0;
    },
    who: ({ s, io }) => io.out(`${s.user}      tty1         ${when(boot + 300, '%F %R')}\n`),
    umask: ({ a, s, io }) => {
      if (!a.length) io.out(`${s.mask.toString(8).padStart(4, '0')}\n`);
      else if (/^[0-7]+$/.test(a[0]!)) s.mask = parseInt(a[0]!, 8);
      else return io.err(`bash: umask: ${a[0]}: invalid symbolic mode operator\n`), 1;
      return 0;
    },
    sudo: (x) => {
      const { a, s, io } = x;
      if (s.user !== 'root' && !fs.users.get(s.user)?.groups.includes('sudo')) {
        io.err(`${s.user} is not in the sudoers file.\n`);
        return 1;
      }
      let who = 'root';
      let i = 0;
      let stay = false;
      for (; a[i]?.startsWith('-'); i++) {
        if (a[i] === '-u') who = a[++i] ?? 'root';
        else if (/^-i?u./.test(a[i]!)) (who = a[i]!.replace(/^-i?u/, '')), (stay = a[i]!.includes('i') || stay);
        else if (a[i] === '-iu') (who = a[++i] ?? 'root'), (stay = true);
        else if (a[i] === '-i' || a[i] === '-s') stay = true;
        else if (a[i] === '-l') return io.out(`User ${s.user} may run the following commands on ${w.name}:\n    (ALL : ALL) ALL\n`), 0;
      }
      if (!fs.users.has(who)) return says(x, `unknown user ${who}`);
      const mine: Session = { ...sh.copy(s), user: who };
      mine.env.set('USER', who);
      mine.env.set('LOGNAME', who);
      mine.env.set('HOME', fs.users.get(who)!.home);
      mine.env.set('SUDO_USER', s.user);
      if (stay && i >= a.length) return sh.stack.push(sh.session(who)), 0;
      if (i >= a.length) return io.err('usage: sudo -h | -K | -k | -V\nusage: sudo [-u user] command\n'), 1;
      if (a[i] === 'cd') return io.err('sudo: cd: command not found\n'), 1;
      return sh.exec(a[i]!, a.slice(i + 1), mine, io);
    },
    su: (x) => {
      const who = x.a.find((a) => !a.startsWith('-')) ?? 'root';
      const u = fs.users.get(who);
      if (!u) return says(x, `user ${who} does not exist or the user entry does not contain all the required fields`);
      if (x.s.user !== 'root') return says(x, 'Authentication failure');
      if (u.shell.endsWith('nologin')) return x.io.out('This account is currently not available.\n'), 1;
      const c = x.a.indexOf('-c');
      if (c >= 0) return sh.file('bash', x.a[c + 1] ?? '', [], sh.session(who), x.io);
      sh.stack.push(sh.session(who, x.a.some((a) => a === '-' || a === '-l') ? undefined : x.s.cwd));
      return 0;
    },
    passwd: (x) => {
      const who = x.a.find((a) => !a.startsWith('-')) ?? x.s.user;
      const u = fs.users.get(who);
      if (!u) return says(x, `user '${who}' does not exist`);
      if (who !== x.s.user && x.s.user !== 'root') return says(x, `You may not view or modify password information for ${who}.`);
      if (x.a.includes('-l')) u.locked = true;
      if (x.a.includes('-u')) u.locked = false;
      written();
      x.io.out(x.a.includes('-l') || x.a.includes('-u') ? 'passwd: password changed.\n' : 'New password: \nRetype new password: \npasswd: password updated successfully\n');
      return 0;
    },
    useradd: (x) => {
      const at = (f: string) => (x.a.indexOf(f) >= 0 ? x.a[x.a.indexOf(f) + 1] : undefined);
      const values = ['-s', '-G', '-g', '-d', '-c', '-u'].map(at);
      const name = x.a.filter((a) => !a.startsWith('-') && !values.includes(a))[0];
      if (!name) return x.io.err('Usage: useradd [options] LOGIN\n'), 2;
      if (!root(x, 'useradd: Permission denied.\nuseradd: cannot lock /etc/passwd; try again later.')) return 1;
      if (fs.users.has(name)) return says(x, `user '${name}' already exists`) + 8;
      const g = at('-G')?.split(',') ?? [];
      const none = g.find((k) => !fs.groups.has(k));
      if (none) return says(x, `group '${none}' does not exist`) + 5;
      const u = add(name, g, x.a.some((a) => /^-[a-zA-Z]*m/.test(a)));
      u.shell = at('-s') ?? '/bin/sh';
      written();
      return 0;
    },
    adduser: (x) => {
      const [name, g] = x.a.filter((a) => !a.startsWith('-')) as [string | undefined, string | undefined];
      if (!name) return x.io.err('adduser: Only one or two names allowed.\n'), 1;
      if (!root(x, 'adduser: Only root may add a user or group to the system.')) return 1;
      if (g) return T.usermod!({ ...x, name: 'adduser', a: ['-aG', g, name] });
      if (fs.users.has(name)) return x.io.err(`adduser: The user \`${name}' already exists.\n`), 1;
      const u = add(name);
      written();
      x.io.out(`info: Adding user \`${name}' ...\ninfo: Adding new group \`${name}' (${u.uid}) ...\ninfo: Adding new user \`${name}' (${u.uid}) with group \`${name}' ...\ninfo: Creating home directory \`${u.home}' ...\n`);
      return 0;
    },
    usermod: (x) => {
      const name = x.a[x.a.length - 1] ?? '';
      if (!root(x, 'usermod: Permission denied.\nusermod: cannot lock /etc/passwd; try again later.')) return 1;
      const u = fs.users.get(name);
      if (!u) return says(x, `user '${name}' does not exist`) + 5;
      const i = x.a.findIndex((a) => /^-a?G$|^-Ga$/.test(a));
      if (i >= 0) {
        const list = x.a[i + 1]!.split(',');
        const none = list.find((k) => !fs.groups.has(k));
        if (none) return says(x, `group '${none}' does not exist`) + 5;
        const keep = /a/.test(x.a[i]!) || x.a.includes('-a');
        u.groups = [...new Set([u.groups[0]!, ...(keep ? u.groups : []), ...list])];
      }
      if (x.a.includes('-L')) u.locked = true;
      if (x.a.includes('-U')) u.locked = false;
      const s = x.a.indexOf('-s');
      if (s >= 0) u.shell = x.a[s + 1]!;
      written();
      return 0;
    },
    userdel: (x) => {
      const name = x.a.find((a) => !a.startsWith('-')) ?? '';
      if (!root(x, 'userdel: Permission denied.\nuserdel: cannot lock /etc/passwd; try again later.')) return 1;
      const u = fs.users.get(name);
      if (!u) return says(x, `user '${name}' does not exist`) + 5;
      if (x.a.includes('-r') && fs.is(u.home)) fs.drop(u.home);
      fs.users.delete(name);
      fs.groups.delete(name);
      written();
      return 0;
    },
    groupadd: (x) => {
      const name = x.a.find((a) => !a.startsWith('-')) ?? '';
      if (!root(x, 'groupadd: Permission denied.\ngroupadd: cannot lock /etc/group; try again later.')) return 1;
      if (fs.groups.has(name)) return says(x, `group '${name}' already exists`) + 8;
      fs.groups.set(name, 1 + Math.max(1000, ...[...fs.groups.values()].filter((n) => n < 60000)));
      written();
      return 0;
    },
    gpasswd: (x) => {
      if (!root(x, 'gpasswd: Permission denied.')) return 1;
      const [f, u, g] = x.a as [string, string, string];
      const who = fs.users.get(u);
      if (!who || !fs.groups.has(g)) return says(x, `${who ? `group '${g}'` : `user '${u}'`} does not exist`);
      if (f === '-d') who.groups = who.groups.filter((k) => k !== g);
      else who.groups = [...new Set([...who.groups, g])];
      written();
      x.io.out(`${f === '-d' ? 'Removing' : 'Adding'} user ${u} ${f === '-d' ? 'from' : 'to'} group ${g}\n`);
      return 0;
    },
    getent: (x) => {
      const t = lines(fs.read(x.a[0] === 'group' ? '/etc/group' : '/etc/passwd')).filter((l) => !x.a[1] || l.startsWith(`${x.a[1]}:`));
      x.io.out(t.map((l) => `${l}\n`).join(''));
      return t.length ? 0 : 2;
    },
  };

  /* -------------------------------------------------------- processes */

  const procs: Proc[] = [];
  const jobs: Job[] = [];
  const started = (p: Partial<Proc> & { comm: string }): Proc => {
    const n: Proc = { pid: m.pid++, ppid: 2417, user: 'root', args: p.comm, cpu: 0, want: p.cpu ?? 0, mem: 0.1, ni: 0, stat: 'S', tty: '?', start: m.time, ...p };
    procs.push(n);
    return n;
  };
  const me = w.user ?? 'ana';
  started({ pid: 1, ppid: 0, comm: 'systemd', args: '/sbin/init', mem: 0.3, stat: 'Ss', start: boot });
  started({ pid: 2, ppid: 0, comm: 'kthreadd', args: '[kthreadd]', mem: 0, start: boot });
  started({ pid: 411, ppid: 1, comm: 'systemd-journal', args: '/usr/lib/systemd/systemd-journald', mem: 0.4, stat: 'Ss', start: boot });
  started({ pid: 2417, ppid: 2410, user: me, comm: 'bash', args: '-bash', stat: 'Ss', tty: 'pts/0', start: boot + 300 });
  (w.procs ?? []).forEach(([name, user, cpu, mem, how], i) => {
    const [comm] = name.split(' ') as [string];
    const p = started({ pid: 1300 + i * 57, ppid: how === 'zombie' ? 1300 + (i - 1) * 57 : 1, user, comm: comm.split('/').pop()!, args: how === 'zombie' ? `[${comm}] <defunct>` : name, cpu, mem, how, stat: how === 'zombie' ? 'Z' : cpu > 50 ? 'R' : 'S', start: boot + 600 });
    if (user !== 'root') p.tty = '?';
  });
  m.pid = 2533;
  const services = new Map(Object.entries({ cron: { about: 'Regular background program processing daemon' }, ssh: { about: 'OpenBSD Secure Shell server', port: 22 }, ...w.services } as Record<string, Service>));
  const journal: { t: number; unit: string; pid: number; text: string }[] = [];
  const running = (n: string) => procs.find((p) => p.svc === n);
  const trouble = (s: Service): string | undefined => {
    if (!s.conf) return undefined;
    if (!fs.is(s.conf, 'file')) return `open() "${s.conf}" failed (2: No such file or directory)`;
    const all = lines(fs.read(s.conf));
    const i = s.bad ? all.findIndex((l) => new RegExp(s.bad!).test(l)) : -1;
    return i < 0 ? undefined : `"${all[i]!.trim()}" is wrong in ${s.conf}:${i + 1}`;
  };
  const up = (n: string, at = m.time): boolean => {
    const s = services.get(n)!;
    const bad = trouble(s);
    const pid = m.pid++;
    if (bad) {
      journal.push({ t: at, unit: n, pid, text: `[emerg] ${bad}` }, { t: at, unit: n, pid: 1, text: `${n}.service: Failed with result 'exit-code'.` }, { t: at, unit: n, pid: 1, text: `Failed to start ${n}.service - ${s.about}.` });
      failed.add(n);
      return false;
    }
    failed.delete(n);
    started({ pid, ppid: 1, comm: n, args: `/usr/sbin/${n}`, user: s.user ?? 'root', mem: 0.6, stat: 'Ss', start: at, svc: n });
    journal.push({ t: at, unit: n, pid: 1, text: `Started ${n}.service - ${s.about}.` });
    return true;
  };
  const failed = new Set<string>();
  const enabled = new Set([...services].filter(([, s]) => s.boot !== false).map(([n]) => n));
  m.pid = 633;
  for (const [n, s] of services) {
    for (const [i, l] of (s.log ?? []).entries()) journal.push({ t: boot + 60 + i * 7, unit: n, pid: 633, text: l });
    if (s.on !== false) up(n, boot + 12);
    m.pid += 40;
  }
  m.pid = 2533;
  const LONG = ['sleep', 'yes', 'top', 'tail', 'ping', 'python3', 'node', 'java', 'watch'];
  sh.background = (src, s) => {
    let bits = src.replace(/\s*[12&]?>.*$/, '').split(/\s+/);
    let ni = 0;
    if (bits[0] === 'nohup') bits = bits.slice(1);
    if (bits[0] === 'nice') {
      ni = Number(bits[1] === '-n' ? bits[2] : (bits[1] ?? '').replace(/^-n?/, '')) || 10;
      bits = bits.slice(bits[1] === '-n' ? 3 : 2);
    }
    const n = Math.max(0, ...jobs.map((j) => j.n)) + 1;
    const comm = bits[0]!.split('/').pop()!;
    if (LONG.includes(comm)) {
      const p = started({ user: s.user, comm, args: bits.join(' '), tty: 'pts/0', ni, stat: `${comm === 'yes' ? 'R' : 'S'}${ni > 0 ? 'N' : ''}`, cpu: comm === 'yes' ? 99.3 : 0, until: comm === 'sleep' ? m.time + parseFloat(bits[1] ?? '0') * ({ m: 60, h: 3600 }[(bits[1] ?? '').slice(-1)] ?? 1) : undefined });
      jobs.push({ n, pid: p.pid, src, state: 'Running' });
      sh.behind = String(p.pid);
      return `[${n}] ${p.pid}\n`;
    }
    const pid = m.pid++;
    jobs.push({ n, pid, src, state: 'Done' });
    return undefined;
  };
  const alive = () => {
    for (const p of [...procs]) if (p.until !== undefined && p.until <= m.time && !p.stat.startsWith('T')) end(p, 'Done');
    share(procs);
  };
  const end = (p: Proc, how: Job['state']) => {
    procs.splice(procs.indexOf(p), 1);
    const j = jobs.find((k) => k.pid === p.pid);
    if (j) j.state = how;
    if (p.svc) failed[how === 'Killed' ? 'add' : 'delete'](p.svc);
    // Without its parent, the one that is dead already may finally go.
    for (const z of [...procs]) if (z.how === 'zombie' && z.ppid === p.pid) procs.splice(procs.indexOf(z), 1);
    for (const k of procs) if (k.ppid === p.pid) k.ppid = 1;
  };
  const mark = (j: Job): string => (j === jobs[jobs.length - 1] ? '+' : j === jobs[jobs.length - 2] ? '-' : ' ');
  m.news = () => {
    alive();
    let t = '';
    for (const j of [...jobs]) {
      if (j.state === 'Running' || j.state === 'Stopped') continue;
      t += `[${j.n}]${mark(j)}  ${j.state.padEnd(22)}  ${j.src}\n`;
      jobs.splice(jobs.indexOf(j), 1);
    }
    return t;
  };
  const clock = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const used = (p: Proc) => ((m.time - p.start) * p.cpu) / 100;
  const FIELDS: Record<string, [string, number, (p: Proc) => string]> = {
    pid: ['PID', 7, (p) => String(p.pid)], ppid: ['PPID', 7, (p) => String(p.ppid)], user: ['USER', -8, (p) => p.user], '%cpu': ['%CPU', 4, (p) => p.cpu.toFixed(1)], pcpu: ['%CPU', 4, (p) => p.cpu.toFixed(1)], '%mem': ['%MEM', 4, (p) => p.mem.toFixed(1)], pmem: ['%MEM', 4, (p) => p.mem.toFixed(1)],
    ni: ['NI', 3, (p) => String(p.ni)], pri: ['PRI', 3, (p) => String(19 - p.ni)], stat: ['STAT', -4, (p) => p.stat], state: ['S', -1, (p) => p.stat[0]!], s: ['S', -1, (p) => p.stat[0]!], comm: ['COMMAND', -15, (p) => p.comm], cmd: ['CMD', -27, (p) => p.args], args: ['COMMAND', -27, (p) => p.args], tty: ['TT', -8, (p) => p.tty], time: ['TIME', 8, (p) => `00:${clock(used(p))}`], rss: ['RSS', 5, (p) => String(Math.round(p.mem * 39989))],
  };
  const sorted = (list: Proc[], by?: string): Proc[] => {
    const k = by?.replace(/^[-+]/, '').replace('pcpu', '%cpu').replace('pmem', '%mem');
    const f = (p: Proc): number => (k === '%cpu' ? p.cpu : k === '%mem' || k === 'rss' ? p.mem : k === 'ni' ? p.ni : p.pid);
    return [...list].sort((a, b) => (by?.startsWith('-') ? f(b) - f(a) : f(a) - f(b)) || a.pid - b.pid);
  };
  T.ps = ({ a, s, io }) => {
    alive();
    const by = a.find((x) => x.startsWith('--sort='))?.slice(7);
    const flags = a.filter((x) => !x.startsWith('--')).join(' ');
    const self: Proc = { pid: m.pid, ppid: 2417, user: s.user, comm: 'ps', args: `ps${flags ? ` ${flags}` : ''}`, cpu: 0, want: 0, mem: 0.1, ni: 0, stat: 'R+', tty: 'pts/0', start: m.time };
    m.pid++;
    let list = [...procs, self];
    const val = (f: string) => {
      const i = a.indexOf(f);
      return i >= 0 ? a[i + 1] : undefined;
    };
    const all = /^-?[a-z]*[aAe]/.test(flags) || flags.includes('x');
    if (val('-u')) list = list.filter((p) => p.user === val('-u'));
    else if (val('-C')) list = list.filter((p) => p.comm === val('-C'));
    else if (val('-p')) list = list.filter((p) => val('-p')!.split(',').includes(String(p.pid)));
    else if (!all) list = list.filter((p) => p.tty === 'pts/0' && p.user === s.user);
    list = sorted(list, by);
    const o = /-\w*o\s+(\S+)/.exec(flags)?.[1];
    if (o) {
      const cols = o.split(',').map((f) => FIELDS[f.split('=')[0]!.toLowerCase()]);
      if (cols.some((c) => !c)) return io.err('error: unknown user-defined format specifier\n'), 1;
      const bare = o.endsWith('=');
      const line = (f: (c: [string, number, (p: Proc) => string]) => string) => `${cols.map((c, i) => (c![1] < 0 ? (i === cols.length - 1 ? f(c!) : f(c!).padEnd(-c![1])) : f(c!).padStart(c![1]))).join(' ')}\n`;
      if (!bare) io.out(line((c) => c[0]));
      for (const p of list) io.out(line((c) => c[2](p)));
      return list.length ? 0 : 1;
    }
    const at = (p: Proc) => when(p.start, '%R');
    if (/^aux?|^-aux/.test(flags)) {
      io.out('USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n');
      for (const p of list) io.out(`${p.user.padEnd(8)} ${String(p.pid).padStart(7)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${String(Math.round(p.mem * 90000)).padStart(6)} ${String(Math.round(p.mem * 39989)).padStart(5)} ${p.tty.padEnd(8)} ${p.stat.padEnd(4)} ${at(p).padStart(5)} ${`${Math.floor(used(p) / 60)}:${String(Math.floor(used(p) % 60)).padStart(2, '0')}`.padStart(6)} ${p.args}\n`);
    } else if (/f/.test(flags)) {
      io.out('UID          PID    PPID  C STIME TTY          TIME CMD\n');
      for (const p of list) io.out(`${p.user.padEnd(8)} ${String(p.pid).padStart(7)} ${String(p.ppid).padStart(7)} ${String(Math.round(p.cpu)).padStart(2)} ${at(p)} ${p.tty.padEnd(8)} 00:${clock(used(p))} ${p.args}\n`);
    } else {
      io.out('    PID TTY          TIME CMD\n');
      for (const p of list) io.out(`${String(p.pid).padStart(7)} ${p.tty.padEnd(8)} 00:${clock(used(p))} ${p.comm}${p.stat === 'Z' ? ' <defunct>' : ''}\n`);
    }
    return 0;
  };
  T.top = ({ io }) => {
    alive();
    const list = sorted(procs, '-%cpu');
    const n = (c: string) => list.filter((p) => p.stat.startsWith(c)).length;
    const cpu = Math.min(100, list.reduce((t, p) => t + p.cpu, 0) / 2);
    io.out(`top - ${when(m.time, '%T')} up ${clock((m.time - boot) / 60).replace(/^0/, '')},  1 user,  load average: ${load(procs).join(', ')}\n`);
    io.out(`Tasks: ${list.length} total, ${n('R')} running, ${n('S')} sleeping, ${n('T')} stopped, ${n('Z')} zombie\n%Cpu(s): ${cpu.toFixed(1)} us, ${(100 - cpu).toFixed(1)} id\nMiB Mem :  3905.2 total,  2055.2 free\n\n`);
    // Narrower than the real one, so that a line fits on a phone.
    io.out('  PID USER      NI S  %CPU %MEM COMMAND\n');
    for (const p of list.slice(0, 10)) io.out(`${String(p.pid).padStart(5)} ${p.user.slice(0, 8).padEnd(8)} ${String(p.ni).padStart(3)} ${p.stat[0]} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(4)} ${p.comm.slice(0, 10)}\n`);
    return 0;
  };
  T.htop = T.top;
  const signal = (x: Call, p: Proc, sig: number): boolean => {
    if (x.s.user !== 'root' && p.user !== x.s.user) return false;
    if (p.stat === 'Z' || (sig !== 9 && sig !== 19 && sig !== 18 && p.how === 'stubborn') || p.pid < 3) return true;
    if (sig === 19 || sig === 20) p.stat = `T${p.stat.slice(1)}`;
    else if (sig === 18) p.stat = p.stat.replace(/^T/, p.want > 50 ? 'R' : 'S');
    else if (sig === 1 && p.svc) journal.push({ t: m.time, unit: p.svc, pid: p.pid, text: 'signal 1 (SIGHUP) received, reconfiguring' });
    else if (p.comm === 'bash' && sig !== 9) return true;
    else if (sig !== 0) {
      end(p, sig === 9 ? 'Killed' : 'Terminated');
      return true;
    }
    const j = jobs.find((k) => k.pid === p.pid);
    if (j) j.state = p.stat.startsWith('T') ? 'Stopped' : 'Running';
    return true;
  };
  /** -9, -KILL, -SIGKILL, -s KILL */
  const which = (a: string[]): [number, string[]] => {
    let sig = 15;
    const rest: string[] = [];
    for (let i = 0; i < a.length; i++) {
      const t = a[i]!;
      const name = t === '-s' ? a[++i]! : /^-(\d+|[A-Z]\w*)$/.exec(t)?.[1];
      if (name) sig = /^\d+$/.test(name) ? Number(name) : (SIGNALS[name.replace(/^SIG/, '')] ?? -1);
      else rest.push(t);
    }
    return [sig, rest];
  };
  T.kill = (x) => {
    alive();
    if (x.a[0] === '-l') return x.io.out(` ${Object.entries(SIGNALS).map(([n, k]) => `${String(k).padStart(2)}) SIG${n}`).join('\n ')}\n`), 0;
    const [sig, rest] = which(x.a);
    if (sig < 0) return x.io.err('bash: kill: invalid signal specification\n'), 1;
    if (!rest.length) return x.io.err('kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]\n'), 2;
    let code = 0;
    for (const r of rest) {
      const job = r.startsWith('%') ? jobs.find((j) => String(j.n) === r.slice(1) || r === '%%' || r === '%+') : undefined;
      const p = r.startsWith('%') ? procs.find((q) => q.pid === job?.pid) : procs.find((q) => String(q.pid) === r);
      if (r.startsWith('%') && !p) (x.io.err(`bash: kill: ${r}: no such job\n`), (code = 1));
      else if (!/^%?\d+$/.test(r) && !r.startsWith('%')) (x.io.err(`bash: kill: ${r}: arguments must be process or job IDs\n`), (code = 1));
      else if (!p) (x.io.err(`bash: kill: (${r}) - No such process\n`), (code = 1));
      else if (!signal(x, p, sig)) (x.io.err(`bash: kill: (${p.pid}) - Operation not permitted\n`), (code = 1));
    }
    return code;
  };
  T.pkill = (x) => {
    alive();
    const [sig, rest] = which(x.a.filter((a) => a !== '-f'));
    const hit = procs.filter((p) => new RegExp(rest[0] ?? '^$').test(x.a.includes('-f') || x.name === 'pgrep' ? p.args : p.comm) && (x.name !== 'killall' || p.comm === rest[0]));
    if (x.name === 'pgrep') {
      for (const p of hit) x.io.out(`${p.pid}${x.a.includes('-l') ? ` ${p.comm}` : ''}\n`);
      return hit.length ? 0 : 1;
    }
    if (!hit.length) return x.name === 'killall' ? (x.io.err(`${rest[0]}: no process found\n`), 1) : 1;
    let code = 0;
    for (const p of hit) if (!signal(x, p, sig)) (x.io.err(x.name === 'killall' ? `${p.comm}(${p.pid}): Operation not permitted\n` : `pkill: killing pid ${p.pid} failed: Operation not permitted\n`), (code = 1));
    return code;
  };
  T.killall = T.pkill;
  T.pgrep = (x) => T.pkill!({ ...x, a: x.a.filter((a) => a !== '-l' && a !== '-a').concat(x.a.some((a) => a === '-l' || a === '-a') ? ['-l'] : []) });
  T.pgrep = (x) => {
    alive();
    const want = x.a.filter((a) => !a.startsWith('-'))[0] ?? '^$';
    const u = x.a.indexOf('-u');
    const hit = procs.filter((p) => (u >= 0 ? p.user === x.a[u + 1] : new RegExp(want).test(x.a.includes('-f') ? p.args : p.comm)));
    for (const p of hit) x.io.out(`${p.pid}${x.a.some((a) => /^-\w*l/.test(a)) ? ` ${p.comm}` : x.a.includes('-a') ? ` ${p.args}` : ''}\n`);
    return hit.length ? 0 : 1;
  };
  T.jobs = ({ io }) => {
    alive();
    for (const j of jobs) io.out(`[${j.n}]${mark(j)}  ${j.state.padEnd(22)}  ${j.src}${j.state === 'Running' ? ' &' : ''}\n`);
    for (const j of [...jobs]) if (!['Running', 'Stopped'].includes(j.state)) jobs.splice(jobs.indexOf(j), 1);
  };
  const jobOf = (x: Call): Job | undefined => {
    const j = x.a[0] ? jobs.find((k) => String(k.n) === x.a[0]!.replace('%', '')) : jobs[jobs.length - 1];
    if (!j) x.io.err(`bash: ${x.name}: ${x.a[0] ?? 'current'}: no such job\n`);
    return j;
  };
  T.fg = (x) => {
    const j = jobOf(x);
    if (!j) return 1;
    x.io.out(`${j.src}\n`);
    const p = procs.find((q) => q.pid === j.pid);
    if (p?.until) m.time = Math.max(m.time, p.until);
    if (p) procs.splice(procs.indexOf(p), 1);
    jobs.splice(jobs.indexOf(j), 1);
    if (!p?.until) x.io.out('^C\n');
    return 0;
  };
  T.bg = (x) => {
    const j = jobOf(x);
    if (!j) return 1;
    const p = procs.find((q) => q.pid === j.pid);
    if (p) signal({ ...x, s: { ...x.s, user: 'root' } }, p, 18);
    x.io.out(`[${j.n}]${mark(j)} ${j.src} &\n`);
    return 0;
  };
  T.nohup = (x) => (x.io.err("nohup: ignoring input and appending output to 'nohup.out'\n"), sh.exec(x.a[0] ?? ':', x.a.slice(1), x.s, x.io));
  T.nice = (x) => {
    if (!x.a.length) return x.io.out('0\n'), 0;
    const i = x.a[0] === '-n' ? 2 : x.a[0]!.startsWith('-') ? 1 : 0;
    const n = Number(x.a[0] === '-n' ? x.a[1] : x.a[0]!.replace(/^-+/, ''));
    if (n < 0 && x.s.user !== 'root') x.io.err('nice: cannot set niceness: Permission denied\n');
    return sh.exec(x.a[i] ?? ':', x.a.slice(i + 1), x.s, x.io);
  };
  T.renice = (x) => {
    const nums = x.a.filter((a) => /^-?\d+$/.test(a)).map(Number);
    const [n, ...pids] = nums as [number, ...number[]];
    if (!pids.length) return x.io.err('renice: not enough arguments\n'), 1;
    let code = 0;
    for (const pid of pids) {
      const p = procs.find((q) => q.pid === pid);
      if (!p) (x.io.err(`renice: failed to get priority for ${pid} (process ID): No such process\n`), (code = 1));
      else if (x.s.user !== 'root' && (p.user !== x.s.user || n < p.ni)) (x.io.err(`renice: failed to set priority for ${pid} (process ID): ${p.user !== x.s.user ? 'Operation not permitted' : 'Permission denied'}\n`), (code = 1));
      else {
        x.io.out(`${pid} (process ID) old priority ${p.ni}, new priority ${Math.max(-20, Math.min(19, n))}\n`);
        p.ni = Math.max(-20, Math.min(19, n));
        p.stat = p.stat.replace(/[N<]/, '') + (p.ni > 0 ? 'N' : p.ni < 0 ? '<' : '');
      }
    }
    return code;
  };

  /* --------------------------------------------------------- services */

  const span = (t: number): string => {
    const n = Math.max(0, m.time - t);
    return n < 60 ? `${n}s` : n < 3600 ? `${Math.floor(n / 60)}min${n % 60 ? ` ${n % 60}s` : ''}` : `${Math.floor(n / 3600)}h ${Math.floor((n % 3600) / 60)}min`;
  };
  T.systemctl = (x) => {
    const a = x.a.filter((y) => !y.startsWith('-'));
    const [what, ...names] = a;
    const { io, s } = x;
    if (!what || what === 'list-units' || what === 'list-unit-files') {
      const rows = [...services].map(([n, v]) => [`${n}.service`, 'loaded', running(n) ? 'active' : failed.has(n) ? 'failed' : 'inactive', running(n) ? 'running' : failed.has(n) ? 'failed' : 'dead', v.about] as const).filter((r) => x.a.includes('--all') || r[2] !== 'inactive');
      io.out(`  ${'UNIT'.padEnd(20)} ACTIVE   SUB\n${rows.map((r) => `${r[2] === 'failed' ? '●' : ' '} ${r[0].padEnd(20)} ${r[2].padEnd(8)} ${r[3]}\n`).join('')}`);
      return 0;
    }
    if (what === 'daemon-reload') return 0;
    if (what === 'get-default') return io.out('multi-user.target\n'), 0;
    if (!names.length) return io.err('Too few arguments.\n'), 1;
    let code = 0;
    for (const raw of names) {
      const n = raw.replace(/\.service$/, '');
      const v = services.get(n);
      if (!v) {
        io.err(what === 'status' ? `Unit ${n}.service could not be found.\n` : `Failed to ${what} ${n}.service: Unit ${n}.service not found.\n`);
        code = what === 'status' ? 4 : 5;
        continue;
      }
      const p = running(n);
      if (what === 'is-active') (io.out(`${p ? 'active' : failed.has(n) ? 'failed' : 'inactive'}\n`), (code ||= p ? 0 : 3));
      else if (what === 'is-enabled') (io.out(`${enabled.has(n) ? 'enabled' : 'disabled'}\n`), (code ||= enabled.has(n) ? 0 : 1));
      else if (what === 'status') {
        const j = journal.filter((l) => l.unit === n).sort((q, r) => q.t - r.t);
        const at = p?.start ?? j[j.length - 1]?.t ?? boot;
        io.out(`${p ? '●' : failed.has(n) ? '×' : '○'} ${n}.service - ${v.about}\n     Loaded: loaded (/usr/lib/systemd/system/${n}.service; ${enabled.has(n) ? 'enabled' : 'disabled'}; preset: enabled)\n     Active: ${p ? 'active (running)' : failed.has(n) ? "failed (Result: exit-code)" : 'inactive (dead)'} since ${when(at, '%a %F %T PST')}; ${span(at)} ago\n${p ? `   Main PID: ${p.pid} (${n})\n` : ''}\n${j.slice(-5).map((l) => `${when(l.t, '%b %d %T')} ${w.name} ${l.pid === 1 ? 'systemd' : n}[${l.pid}]: ${l.text}\n`).join('')}`);
        code ||= p ? 0 : 3;
      } else if (['start', 'stop', 'restart', 'reload', 'enable', 'disable'].includes(what)) {
        if (s.user !== 'root') {
          io.err(`Failed to ${what} ${n}.service: Access denied\nSee system logs and 'systemctl status ${n}.service' for details.\n`);
          code = 4;
          continue;
        }
        if (what === 'enable' || what === 'disable') {
          const link = `/etc/systemd/system/multi-user.target.wants/${n}.service`;
          if (what === 'enable' && !enabled.has(n)) io.err(`Created symlink ${link} → /usr/lib/systemd/system/${n}.service.\n`);
          if (what === 'disable' && enabled.has(n)) io.err(`Removed "${link}".\n`);
          if (what === 'enable') enabled.add(n);
          else enabled.delete(n);
          if (x.a.includes('--now')) code ||= T.systemctl!({ ...x, a: [what === 'enable' ? 'start' : 'stop', n] }) || 0;
          continue;
        }
        if (what === 'reload') {
          const bad = trouble(v);
          if (!p) (io.err(`Failed to reload ${n}.service: Unit ${n}.service is not active.\n`), (code = 1));
          else if (bad) (journal.push({ t: m.time, unit: n, pid: p.pid, text: `[emerg] ${bad}` }), io.err(`Job for ${n}.service failed.\n`), (code = 1));
          else journal.push({ t: m.time, unit: n, pid: 1, text: `Reloaded ${n}.service - ${v.about}.` });
          continue;
        }
        if (what !== 'start' && p) {
          end(p, 'Terminated');
          journal.push({ t: m.time, unit: n, pid: 1, text: `Stopped ${n}.service - ${v.about}.` });
        }
        if (what === 'stop') failed.delete(n);
        if (what !== 'stop' && !running(n) && !up(n)) {
          io.err(`Job for ${n}.service failed because the control process exited with error code.\nSee "systemctl status ${n}.service" and "journalctl -xeu ${n}.service" for details.\n`);
          code = 1;
        }
      } else (io.err(`Unknown command verb '${what}'.\n`), (code = 1));
    }
    return code;
  };
  T.service = (x) => T.systemctl!({ ...x, a: [x.a[1] ?? 'status', x.a[0] ?? ''] });
  T.journalctl = (x) => {
    const val = (f: string) => (x.a.indexOf(f) >= 0 ? x.a[x.a.indexOf(f) + 1] : undefined);
    const u = (val('-u') ?? val('-xeu') ?? val('-eu') ?? x.a.find((a) => /^--unit=/.test(a))?.slice(7))?.replace(/\.service$/, '');
    let l = [...journal].sort((a, b) => a.t - b.t).filter((j) => !u || j.unit === u);
    if (x.a.includes('-p') || x.a.some((a) => a.startsWith('-p'))) l = l.filter((j) => /emerg|error|fail/i.test(j.text));
    const n = Number(val('-n') ?? x.a.find((a) => /^-n\d+$/.test(a))?.slice(2) ?? 0);
    if (n) l = l.slice(-n);
    if (!l.length) return x.io.out('-- No entries --\n'), 0;
    for (const j of l) x.io.out(`${when(j.t, '%b %d %T')} ${w.name} ${j.pid === 1 ? 'systemd' : j.unit}[${j.pid}]: ${j.text}\n`);
    return 0;
  };
  const cronPath = (u: string) => `/var/spool/cron/crontabs/${u}`;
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
    const { a, io, s } = x;
    const p = cronPath(s.user);
    const install = (t: string): string => {
      const bad = wrongCron(t);
      if (bad) return `${bad}\nerrors in crontab file, can't install.\n`;
      fs.write(p, t);
      return 'crontab: installing new crontab\n';
    };
    if (a[0] === '-l') {
      if (!fs.is(p)) return io.err(`no crontab for ${s.user}\n`), 1;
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

  /* ------------------------------------------- packages, disks, network */

  const kept = new Map<string, Tool>();
  const installed = new Set(['bash', 'coreutils', 'curl', 'git', 'grep', 'nano', 'openssh-server', ...services.keys()]);
  T.apt = (x) => {
    const { io } = x;
    const [what, ...names] = x.a.filter((a) => !a.startsWith('-'));
    if (what === 'list') return io.out(`Listing... Done\n${[...installed].sort().map((n) => `${n}/noble,now 1.0 amd64 [installed]\n`).join('')}`), 0;
    if (what === 'search' || what === 'show') return io.out(`${names[0]}/noble 1.0 amd64\n  ${HELP[names[0] ?? '']?.split('\n')[0] ?? 'a package'}\n`), 0;
    if (!what || !['update', 'upgrade', 'install', 'remove', 'purge', 'autoremove'].includes(what)) return io.err(what ? `E: Invalid operation ${what}\n` : 'apt 2.7.14 (amd64)\nUsage: apt [options] command\n'), 1;
    if (!root(x, what === 'update' ? 'E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)' : 'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?')) return 100;
    if (what === 'update') return io.out('Hit:1 http://ph.archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\nAll packages are up to date.\n'), 0;
    io.out('Reading package lists... Done\nBuilding dependency tree... Done\n');
    if (what === 'upgrade') return io.out('0 upgraded, 0 newly installed, 0 to remove.\n'), 0;
    for (const n of names) {
      if (what === 'install') {
        if (installed.has(n) || (tools.has(n) && !kept.has(n))) io.out(`${n} is already the newest version.\n`);
        else if (!kept.has(n) && !services.has(n)) return io.err(`E: Unable to locate package ${n}\n`), 100;
        else {
          installed.add(n);
          if (kept.has(n)) {
            tools.set(n, kept.get(n)!);
            fs.write(`/usr/bin/${n}`, '').mode = 0o755;
          }
          io.out(`The following NEW packages will be installed:\n  ${n}\nUnpacking ${n} ...\nSetting up ${n} ...\n`);
        }
      } else if (installed.has(n)) {
        installed.delete(n);
        if (tools.has(n)) (kept.set(n, tools.get(n)!), tools.delete(n), fs.is(`/usr/bin/${n}`) && fs.drop(`/usr/bin/${n}`));
        io.out(`The following packages will be REMOVED:\n  ${n}\nRemoving ${n} ...\n`);
      } else io.out(`Package '${n}' is not installed, so not removed\n`);
    }
    return 0;
  };
  T['apt-get'] = T.apt;
  T.free = ({ a, io }) => {
    const h = a.some((x) => /^-\w*h/.test(x));
    const mem = Math.min(95, procs.reduce((t, p) => t + p.mem, 0) + 22) / 100;
    const all = 3998924;
    const u = Math.round(all * mem);
    const c = Math.round((all - u) * 0.7);
    const f = (n: number) => (h ? human(n * 1024).replace(/([KMG])$/, '$1i') : String(n));
    // The real one has wider columns, and one more. This one fits on a phone.
    const n = h ? 5 : 7;
    io.out(`      ${['total', 'used', 'free'].map((t) => t.padStart(n)).join(' ')} buff/cache available\nMem:  ${[all, u, all - u - c].map((t) => f(t).padStart(n)).join(' ')} ${f(c).padStart(10)} ${f(all - u).padStart(9)}\nSwap: ${[2097148, 0, 2097148].map((t) => f(t).padStart(n)).join(' ')}\n`);
  };
  T.uptime = ({ io }) => (alive(), io.out(` ${when(m.time, '%T')} up ${clock((m.time - boot) / 60).replace(/^0/, '')},  1 user,  load average: ${load(procs).join(', ')}\n`));
  T.uname = ({ a, io }) => {
    const f = a.join('');
    io.out(f.includes('a') ? `Linux ${w.name} 6.8.0-52-generic #53-Ubuntu SMP x86_64 GNU/Linux\n` : f.includes('r') ? '6.8.0-52-generic\n' : f.includes('m') ? 'x86_64\n' : f.includes('n') ? `${w.name}\n` : 'Linux\n');
  };
  T.nproc = ({ io }) => io.out('2\n');
  T.hostname = ({ a, io }) => io.out(a.includes('-I') ? '192.168.1.24 \n' : `${w.name}\n`);
  T.ip = ({ a, io }) => {
    if (/^r/.test(a[0] ?? '')) io.out('default via 192.168.1.1 dev eth0 proto dhcp\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.24\n');
    else if (/^a/.test(a.filter((x) => !x.startsWith('-'))[0] ?? '')) io.out(a.includes('-br') ? 'lo      UNKNOWN  127.0.0.1/8 ::1/128\neth0    UP       192.168.1.24/24\n' : '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    link/loopback 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    link/ether 52:54:00:a1:b2:c3\n    inet 192.168.1.24/24 brd 192.168.1.255 scope global eth0\n');
    else return io.err('Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\n'), 255;
    return 0;
  };
  T.ss = ({ io, s }) => {
    io.out('State  Recv-Q Send-Q Local Address:Port Process\n');
    for (const [n, v] of services) {
      const p = running(n);
      if (v.port && p) io.out(`LISTEN 0      128    ${`${v.user === 'postgres' || n === 'postgresql' ? '127.0.0.1' : '0.0.0.0'}:${v.port}`.padEnd(18)} ${s.user === 'root' ? `users:(("${n}",pid=${p.pid},fd=6))` : ''}`.trimEnd() + '\n');
    }
  };
  T.netstat = T.ss;
  T.ping = ({ a, io }) => {
    const c = a.indexOf('-c');
    const n = c >= 0 ? Number(a[c + 1]) : 3;
    const host = a.filter((x, i) => !x.startsWith('-') && (c < 0 || i !== c + 1))[0];
    if (!host) return io.err('ping: usage error: Destination address required\n'), 1;
    const known = ['localhost', '127.0.0.1', '192.168.1.1', w.name, ...(w.hosts ?? [])];
    if (!known.includes(host)) {
      if (!/^[\d.]+$/.test(host)) return io.err(`ping: ${host}: Name or service not known\n`), 2;
      io.out(`PING ${host} (${host}) 56(84) bytes of data.\n\n--- ${host} ping statistics ---\n${n} packets transmitted, 0 received, 100% packet loss, time ${n * 1000}ms\n`);
      return 1;
    }
    const ip = /^[\d.]+$/.test(host) ? host : host === 'localhost' || host === w.name ? '127.0.0.1' : '203.0.113.9';
    const ms = ip.startsWith('127') ? 0.03 : ip.startsWith('192') ? 1.2 : 24.1;
    io.out(`PING ${host} (${ip}) 56(84) bytes of data.\n${Array.from({ length: Math.min(n, 10) }, (_, i) => `64 bytes from ${ip}: icmp_seq=${i + 1} ttl=64 time=${(ms * (1 + (i % 3) * 0.08)).toFixed(ms < 1 ? 3 : 1)} ms\n`).join('')}\n--- ${host} ping statistics ---\n${n} packets transmitted, ${n} received, 0% packet loss, time ${(n - 1) * 1001}ms\n`);
    return 0;
  };
  T.curl = (x) => {
    const { a, io, s } = x;
    const o = a.indexOf('-o');
    const url = a.filter((y, i) => !y.startsWith('-') && (o < 0 || i !== o + 1))[0];
    if (!url) return io.err("curl: try 'curl --help' or 'curl --manual' for more information\n"), 2;
    const m2 = /^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/.exec(url);
    const host = m2?.[2] ?? url;
    const port = Number(m2?.[3] ?? (m2?.[1] === 'https' ? 443 : 80));
    let body: string | undefined;
    if (/^(localhost|127\.0\.0\.1)$/.test(host) || host === w.name) {
      const svc = [...services].find(([n, v]) => v.port === port && running(n));
      if (!svc) return io.err(`curl: (7) Failed to connect to ${host} port ${port} after 0 ms: Couldn't connect to server\n`), 7;
      const p = `/var/www/html${!m2![4] || m2![4] === '/' ? '/index.html' : m2![4]}`;
      body = w.web?.[url] ?? (fs.is(p, 'file') ? fs.read(p) : undefined);
      if (body === undefined) body = '<h1>404 Not Found</h1>\n';
      else if (a.some((y) => /^-\w*I/.test(y))) return io.out('HTTP/1.1 200 OK\nServer: nginx\nContent-Type: text/html\n\n'), 0;
      if (a.some((y) => /^-\w*I/.test(y))) return io.out('HTTP/1.1 404 Not Found\nServer: nginx\n\n'), 0;
    } else body = w.web?.[url] ?? w.web?.[url.replace(/^https?:\/\//, '')];
    if (body === undefined) return io.err(`curl: (6) Could not resolve host: ${host}\n`), 6;
    if (o >= 0) fs.write(fs.abs(a[o + 1]!, s.cwd), body, s.user, { mask: s.mask });
    else io.out(body);
    return 0;
  };
  T.wget = (x) => {
    const url = x.a.filter((y) => !y.startsWith('-'))[0] ?? '';
    const name = url.split('/').pop() || 'index.html';
    const code = T.curl!({ ...x, a: ['-s', '-o', name, url] }) || 0;
    if (!code) x.io.err(`Saving to: ‘${name}’\n‘${name}’ saved\n`);
    return code;
  };
  let wall = false;
  const rules: [string, string][] = [];
  T.ufw = (x) => {
    if (!root(x, 'ERROR: You need to be root to run this script')) return 1;
    const [what, ...rest] = x.a;
    if (what === 'enable' || what === 'disable') return (wall = what === 'enable'), x.io.out(wall ? 'Firewall is active and enabled on system startup\n' : 'Firewall stopped and disabled on system startup\n'), 0;
    if (what === 'default') return x.io.out(`Default ${rest[1] ?? 'incoming'} policy changed to '${rest[0]}'\n`), 0;
    if (what === 'allow' || what === 'deny' || what === 'limit') {
      const p = { ssh: '22/tcp', OpenSSH: '22/tcp', http: '80/tcp', https: '443/tcp' }[rest[0] ?? ''] ?? rest.join(' ');
      if (!/^(\d+(\/(tcp|udp))?|from .*)$/.test(p)) return x.io.err('ERROR: Invalid port\n'), 1;
      rules.push([p, what.toUpperCase()]);
      return x.io.out(wall ? 'Rule added\n' : 'Rules updated\n'), 0;
    }
    if (what === 'delete') {
      const i = /^\d+$/.test(rest[0] ?? '') ? Number(rest[0]) - 1 : rules.findIndex(([p, k]) => k === rest[0]?.toUpperCase() && p === rest.slice(1).join(' '));
      if (!rules[i]) return x.io.err('Could not delete non-existent rule\n'), 1;
      rules.splice(i, 1);
      return x.io.out('Rule deleted\n'), 0;
    }
    if (what !== 'status') return x.io.err('ERROR: Invalid syntax\n'), 1;
    x.io.out(wall ? `Status: active\n${rules.length ? `\nTo                         Action      From\n--                         ------      ----\n${rules.map(([p, k]) => `${p.padEnd(26)} ${k.padEnd(11)} Anywhere\n`).join('')}` : ''}` : 'Status: inactive\n');
    return 0;
  };
  T['ssh-keygen'] = (x) => {
    const home = fs.users.get(x.s.user)!.home;
    const f = x.a.indexOf('-f');
    const t = x.a.indexOf('-t') >= 0 ? x.a[x.a.indexOf('-t') + 1]! : 'ed25519';
    const p = f >= 0 ? fs.abs(x.a[f + 1]!, x.s.cwd) : `${home}/.ssh/id_${t}`;
    if (fs.is(p)) return x.io.out(`${p} already exists.\nOverwrite (y/n)? n\n`), 1;
    fs.mkdirs(parent(p), x.s.user).mode = 0o700;
    fs.write(p, `-----BEGIN OPENSSH PRIVATE KEY-----\nthis stays on this machine, always\n-----END OPENSSH PRIVATE KEY-----\n`, x.s.user).mode = 0o600;
    const c = x.a.indexOf('-C') >= 0 ? x.a[x.a.indexOf('-C') + 1] : `${x.s.user}@${w.name}`;
    fs.write(`${p}.pub`, `ssh-${t} AAAAC3NzaC1lZDI1NTE5AAAAIKz8Qf ${c}\n`, x.s.user);
    x.io.out(`Generating public/private ${t} key pair.\nYour identification has been saved in ${p}\nYour public key has been saved in ${p}.pub\nThe key fingerprint is:\nSHA256:p7Xo1mQ0kD4cVr8tYw2 ${c}\n`);
    return 0;
  };
  T.ssh = (x) => {
    const to = x.a.filter((a) => !a.startsWith('-'))[0] ?? '';
    const home = fs.users.get(x.s.user)!.home;
    if (/^git@github\.com$/.test(to)) {
      if (!fs.is(`${home}/.ssh/id_ed25519.pub`)) return x.io.err('git@github.com: Permission denied (publickey).\n'), 255;
      x.io.err(`Hi ${x.s.user}! You've successfully authenticated, but GitHub does not provide shell access.\n`);
      return 1;
    }
    x.io.err(`ssh: connect to host ${to.replace(/^.*@/, '')} port 22: Connection refused\n`);
    return 255;
  };
  kernel(m, w, T, { procs, boot, alive, slow: () => [...services].filter(([n]) => enabled.has(n)).map(([n, v]) => [n, v.slow ?? 0.05 + (n.length * 37) % 400 / 1000]) });

  for (const [n, t] of Object.entries(T)) tools.set(n, t);
  for (const n of w.missing ?? []) {
    kept.set(n, tools.get(n) ?? (() => 0));
    tools.delete(n);
  }
}
