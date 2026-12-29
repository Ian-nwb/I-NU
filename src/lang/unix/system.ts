/** The machine around the shell: who may use it, what is running, services, packages, disks, network. */
import { parent, type User } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import { kernel, load, share } from './kernel.ts';
import { keyOf, net, print } from './net.ts';
import { server } from './server.ts';
import { services as servicesOf, type Program, type Unit } from './services.ts';
import type { Call, Session, Tool } from './shell.ts';
import { human, lines, when } from './tools.ts';
import { web } from './web.ts';

export interface Service {
  about: string;
  port?: number;
  /** Is it running, and does it start with the machine? Both: yes, if nothing is said. */
  on?: boolean;
  boot?: boolean;
  /** Its settings, and what must not stand in there. */
  conf?: string;
  bad?: string;
  /** Where it listens: the line in its settings, with the address in brackets. Everywhere, if nothing is said. */
  bind?: string;
  /** Or simply its address: 127.0.0.1, only this machine itself. */
  at?: string;
  /** What it answers: path → text. */
  web?: Record<string, string>;
  user?: string;
  log?: string[];
  /** How many seconds it needs at the start of the machine. */
  slow?: number;
  /** A web server with real settings below /etc/nginx, see nginx.ts. */
  site?: boolean;
  /** Not installed yet: apt brings it. */
  absent?: boolean;
  /** Since the last update it does not start any more, and says this. */
  broken?: string;
  /** It comes from a file in /etc/systemd/system. */
  unit?: Unit;
  /** Looks at its settings before it starts, and says what is wrong. */
  test?: (m: Linux) => string | undefined;
  /** Reads its settings, at the start and at a reload. */
  reads?: (m: Linux) => void;
}
export interface SystemWorld {
  /** More users, with their groups. */
  users?: Record<string, string[]>;
  /** What is running: name, user, how much of the processor and of the memory, and whether it is special. */
  procs?: [name: string, user: string, cpu: number, mem: number, how?: 'stubborn' | 'zombie' | ''][];
  services?: Record<string, Service>;
  /** What programs do that are started by a unit file of the student: /srv/shop/server.js → port, answers, needs. */
  programs?: Record<string, Program>;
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
  /** Which service has which file open: { '/var/log/shop.log': 'shop' }. Deleted, it still takes its place. */
  holds?: Record<string, string>;
  /** A USB stick that has been plugged in, but not mounted. */
  stick?: { name?: string; size: string; files: Record<string, string> };
  /** What the kernel has said lately. */
  kernel?: string[];
  /** Computers in the lab, and what nmap sees there: port, state, service, version. */
  lab?: Record<string, [port: string, state: string, service: string, version?: string][]>;
  /** Certificates of Let's Encrypt, and for how many days they are still good. Minus: they have expired. */
  certs?: Record<string, number>;
  /** Files that somebody else holds right now, for flock. */
  locked?: string[];
  /** Packages for which there is something newer: from, to, and is it about security? `linux-image…` needs a restart. The last one: with the new version, the service of this name does not start, and says that. */
  updates?: Record<string, [from: string, to: string, security?: boolean, breaks?: string]>;
  /** What `last` says: who was signed in, from where, and when. */
  last?: string;
  /** For how many days has it been running? An hour, if nothing is said. */
  up?: number;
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
  /** The address where it listens. It was read when it started. */
  at?: string;
  port?: number;
  web?: Record<string, string | [status: number, text: string]>;
  /** Path → the machine and the port that it asks first. */
  calls?: Record<string, string>;
  /** ssh -L: this port here is that port over there. */
  tunnel?: { port: number; to: Linux; at: number };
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
  last: 'last - who was signed in, from where, and when?',
  ss: 'ss - which programs listen for visitors?\n\n  ss -tln        the ports\n  sudo ss -tlnp  and who it is\n  0.0.0.0    everybody may knock\n  127.0.0.1  only this machine itself',
  nmap: 'nmap - which doors of a computer are open?\n\n  nmap 192.168.56.10       in your own lab\n  nmap -sV 192.168.56.10   and which program answers\n  Only with permission. Always.',
  crontab: 'crontab - do something regularly\n\n  -l  show    -e  change\n  30 2 * * 1 /home/ana/backup.sh\n  minute hour day month weekday command',
  apt: 'apt - programs\n\n  sudo apt update\n  sudo apt install tree\n  sudo apt remove tree\n  apt list --installed',
  free: 'free - how much memory is left?\n\n  -h  readable',
  uptime: 'uptime - since when is it running, and how busy is it?',
  uname: 'uname - which system is it?\n\n  -a  everything    -r  the kernel',
  hostname: 'hostname - the name of this machine\n\n  -I  its addresses',
  ip: 'ip - addresses and ways\n\n  ip a    addresses\n  ip r    routes',
  ping: 'ping - does it answer?\n\n  -c 3  three times',
  curl: 'curl - get something from the web\n\n  -s  quiet    -I  only the headers\n  -o file  save it',
  ufw: 'ufw - a simple firewall\n\n  ufw status\n  ufw allow 22/tcp\n  ufw enable',
  lsblk: 'lsblk - disks and partitions',
});

export function system(m: Linux, w: SystemWorld & { user?: string; name: string }, tools: Map<string, Tool>): void {
  const { fs, sh } = m;
  if (m.wide) sh.umask = 0o002;
  let boot = Date.UTC(2026, 5, 1, 0, 0, 0) / 1000 - Math.round((w.up ?? 0) * 86400);
  /** Who has come through the network. */
  const visits: { user: string; from: string; t: number; end?: number }[] = [];
  const here = () => visits.filter((v) => v.end === undefined).slice(-3);
  m.sits = (user, from) => void visits.push({ user, from, t: m.time });
  m.leaves = () => {
    const v = here().at(-1);
    if (v) v.end = m.time;
  };

  /* ------------------------------------------------------------ users */

  const add = (name: string, more: string[] = [], home = true, own = false, nr?: number): User => {
    // Accounts for programs have numbers below 1000, counted down.
    const uid = name === 'www-data' ? 33 : own ? Math.min(999, ...[...fs.groups.values()].filter((n) => n > 100 && n < 1000)) - 1 : (nr ?? 1 + Math.max(999, ...[...fs.users.values()].map((u) => u.uid).filter((n) => n >= 1000 && n < 60000)));
    const taken = [...fs.groups].some(([g, n]) => n === uid && g !== name);
    if (!fs.groups.has(name)) fs.groups.set(name, taken ? 1 + Math.max(1000, ...[...fs.groups.values()].filter((n) => n < 60000)) : uid);
    // Whoever gets the number of somebody who left, also gets the files. Linux only knows numbers.
    for (const [old, n] of fs.gone) if (n === uid) (fs.gone.delete(old), fs.rename(old, name));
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
    put('/etc/passwd', [...fs.users].map(([n, u]) => `${n}:x:${u.uid}:${fs.groups.get(u.groups[0]!) ?? u.uid}:${n === 'root' ? 'root' : (u.note ?? '')}:${u.home}:${u.shell}\n`).join(''), 0o644);
    put('/etc/group', [...fs.groups].map(([g, id]) => `${g}:x:${id}:${[...fs.users].filter(([, u]) => u.groups.slice(1).includes(g)).map(([n]) => n).join(',')}\n`).join(''), 0o644);
    put('/etc/shadow', [...fs.users].map(([n, u]) => `${n}:${u.locked || u.uid < 1000 ? '!' : ''}$y$j9T$${'x'.repeat(8)}$...:20240:0:99999:7:::\n`).join(''), 0o640);
  };
  const www = add('www-data', [], false);
  www.home = '/var/www';
  www.shell = '/usr/sbin/nologin';
  fs.groups.set('adm', 4);
  add(w.user ?? 'ana', m.wide ? ['adm', 'sudo'] : ['sudo']);
  if (m.wide) fs.write('/etc/ssh/sshd_config'.replace(/^/, (fs.mkdirs('/etc/ssh'), '')), '# The settings of the ssh server. Lines with a # are\n# only there to show what counts anyway.\n\nInclude /etc/ssh/sshd_config.d/*.conf\n\n#Port 22\n#PermitRootLogin prohibit-password\n#PubkeyAuthentication yes\n#PasswordAuthentication yes\nKbdInteractiveAuthentication no\nUsePAM yes\nX11Forwarding yes\nPrintMotd no\nSubsystem sftp /usr/lib/openssh/sftp-server\n');
  if (m.wide) {
    fs.mkdirs('/etc/ssh/sshd_config.d');
    fs.write('/etc/ssh/ssh_host_ed25519_key', '-----BEGIN OPENSSH PRIVATE KEY-----\nthe face of this machine\n-----END OPENSSH PRIVATE KEY-----\n').mode = 0o600;
    fs.write('/etc/ssh/ssh_host_ed25519_key.pub', `ssh-ed25519 ${keyOf(`host ${w.name}`)} root@${w.name}\n`);
  }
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
    who: ({ s, io }) => io.out(here().length ? here().map((v, i) => `${v.user.padEnd(8)} pts/${i}        ${when(v.t, '%F %R')} (${v.from})\n`).join('') : `${s.user}      tty1         ${when(boot + 300, '%F %R')}\n`),
    w: ({ s, io }) => {
      T.uptime!({ name: 'uptime', a: [], io, s, sh });
      const all = here().length ? here().map((v, i) => [v.user, `pts/${i}`, v.from, when(v.t, '%R'), i === here().length - 1 ? '1.00s' : '14:02', i === here().length - 1 ? 'w' : '-bash']) : [[s.user, 'tty1', '-', when(boot + 300, '%R'), '1.00s', 'w']];
      io.out(`USER     TTY      FROM         LOGIN@  IDLE WHAT\n${all.map(([u, t, f, l, i, c]) => `${u!.padEnd(8)} ${t!.padEnd(8)} ${f!.padEnd(12)} ${l} ${i!.padStart(6)} ${c}\n`).join('')}`);
    },
    umask: ({ a, s, io }) => {
      if (!a.length) io.out(`${s.mask.toString(8).padStart(4, '0')}\n`);
      else if (/^[0-7]+$/.test(a[0]!)) s.mask = parseInt(a[0]!, 8);
      else return io.err(`bash: umask: ${a[0]}: invalid symbolic mode operator\n`), 1;
      return 0;
    },
    sudo: (x) => {
      const { a, s, io } = x;
      let who = 'root';
      let i = 0;
      let stay = false;
      for (; a[i]?.startsWith('-'); i++) {
        if (a[i] === '-u') who = a[++i] ?? 'root';
        else if (/^-i?u./.test(a[i]!)) (who = a[i]!.replace(/^-i?u/, '')), (stay = a[i]!.includes('i') || stay);
        else if (a[i] === '-iu') (who = a[++i] ?? 'root'), (stay = true);
        else if (a[i] === '-i' || a[i] === '-s') stay = true;
        else if (a[i] === '-n') continue;
        else if (a[i] === '-l') return io.out(m.rights(a[i + 1] === '-U' ? (a[i + 2] ?? s.user) : s.user)), 0;
      }
      const may = m.may(s.user, a[i] ?? (stay ? '/bin/bash' : ''), a.slice(i + 1), who);
      if (may === 'never') return io.err(`${s.user} is not in the sudoers file.\n`), 1;
      if (may === 'no') return io.err(`Sorry, user ${s.user} is not allowed to execute '${[(a[i] ?? '/bin/bash').includes('/') ? (a[i] ?? '/bin/bash') : `/usr/bin/${a[i]}`, ...a.slice(i + 1)].join(' ')}' as ${who} on ${w.name}.\n`), 1;
      if (!fs.users.has(who)) return says(x, `unknown user ${who}`);
      const mine: Session = { ...sh.copy(s), user: who, mask: s.mask | 0o022 };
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
      if (m.ended(who)) return x.io.err('Your account has expired; please contact your system administrator.\nsu: Authentication failure\n'), 1;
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
      if (x.a.includes('-S')) return x.io.out(`${who} ${u.locked ? 'L' : 'P'} 2026-05-12 0 99999 7 -1\n`), 0;
      if (x.a.includes('-l')) u.locked = true;
      if (x.a.includes('-u')) u.locked = false;
      written();
      x.io.out(x.a.includes('-l') || x.a.includes('-u') ? 'passwd: password changed.\n' : 'New password: \nRetype new password: \npasswd: password updated successfully\n');
      return 0;
    },
    useradd: (x) => {
      const long: Record<string, string> = { '--shell': '-s', '--groups': '-G', '--gid': '-g', '--home-dir': '-d', '--comment': '-c', '--create-home': '-m', '--system': '-r', '--no-create-home': '-M' };
      x.a = x.a.flatMap((a) => (long[a] ? [long[a]] : /^--\w[\w-]*=/.test(a) && long[a.split('=')[0]!] ? [long[a.split('=')[0]!]!, a.replace(/^[^=]*=/, '')] : [a]));
      const at = (f: string) => (x.a.indexOf(f) >= 0 ? x.a[x.a.indexOf(f) + 1] : undefined);
      const values = ['-s', '-G', '-g', '-d', '-c', '-u'].map(at);
      const same = at('-u') && [...fs.users].find(([, u]) => u.uid === Number(at('-u')));
      if (same) return says(x, `UID ${at('-u')} is not unique`) + 3;
      const name = x.a.filter((a) => !a.startsWith('-') && !values.includes(a))[0];
      if (!name) return x.io.err('Usage: useradd [options] LOGIN\n'), 2;
      if (!root(x, 'useradd: Permission denied.\nuseradd: cannot lock /etc/passwd; try again later.')) return 1;
      if (fs.users.has(name)) return says(x, `user '${name}' already exists`) + 8;
      const g = at('-G')?.split(',') ?? [];
      const none = g.find((k) => !fs.groups.has(k));
      if (none) return says(x, `group '${none}' does not exist`) + 5;
      const u = add(name, g, x.a.some((a) => /^-[a-zA-Z]*m/.test(a)), x.a.some((a) => /^-[a-zA-Z]*r/.test(a)), at('-u') ? Number(at('-u')) : undefined);
      if (at('-d')) u.home = at('-d')!;
      if (at('-c')) u.note = at('-c')!;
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
      const e = x.a.findIndex((a) => a === '-e' || a === '--expiredate');
      if (e >= 0) T.chage!({ ...x, name: 'chage', a: ['-E', x.a[e + 1]!, name] });
      const s = x.a.indexOf('-s');
      if (s >= 0) u.shell = x.a[s + 1]!;
      written();
      return 0;
    },
    deluser: (x) => {
      const [name = '', g] = x.a.filter((a) => !a.startsWith('-'));
      if (!g) return T.userdel!({ ...x, name: 'deluser' });
      if (!root(x, 'fatal: Only root may remove a user or group from the system.')) return 1;
      const u = fs.users.get(name);
      if (!u?.groups.includes(g)) return x.io.err(`fatal: The user \`${name}' is not a member of group \`${g}'.\n`), 6;
      x.io.out(`info: Removing user \`${name}' from group \`${g}' ...\n`);
      return T.usermod!({ ...x, name: 'deluser', a: ['-G', u.groups.filter((k) => k !== g).join(','), name] });
    },
    userdel: (x) => {
      const name = x.a.find((a) => !a.startsWith('-')) ?? '';
      if (!root(x, 'userdel: Permission denied.\nuserdel: cannot lock /etc/passwd; try again later.')) return 1;
      const u = fs.users.get(name);
      if (!u) return says(x, `user '${name}' does not exist`) + 5;
      const busy = procs.find((p) => p.user === name);
      if (busy && !x.a.includes('-f')) return says(x, `user ${name} is currently used by process ${busy.pid}`) + 7;
      if (x.a.includes('-r') && fs.is(u.home)) fs.drop(u.home);
      fs.gone.set(name, u.uid);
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
  const LONG = ['sleep', 'yes', 'top', 'tail', 'ping', 'python3', 'node', 'java', 'watch'];
  sh.background = (src, s) => {
    let bits = src.replace(/\s*[12&]?>.*$/, '').split(/\s+/);
    let ni = 0;
    let who = s.user;
    if (bits[0] === 'sudo') {
      who = bits[1] === '-u' ? (bits[2] ?? 'root') : 'root';
      bits = bits.slice(bits[1] === '-u' ? 3 : 1);
    }
    if (bits[0] === 'nohup') bits = bits.slice(1);
    if (bits[0] === 'nice') {
      ni = Number(bits[1] === '-n' ? bits[2] : (bits[1] ?? '').replace(/^-n?/, '')) || 10;
      bits = bits.slice(bits[1] === '-n' ? 3 : 2);
    }
    const n = Math.max(0, ...jobs.map((j) => j.n)) + 1;
    const comm = bits[0]!.split('/').pop()!;
    if (LONG.includes(comm)) {
      const p = started({ user: fs.users.has(who) ? who : s.user, comm, args: bits.join(' '), tty: 'pts/0', ni, stat: `${comm === 'yes' ? 'R' : 'S'}${ni > 0 ? 'N' : ''}`, cpu: comm === 'yes' ? 99.3 : 0, until: comm === 'sleep' ? m.time + parseFloat(bits[1] ?? '0') * ({ m: 60, h: 3600, d: 86400 }[(bits[1] ?? '').slice(-1)] ?? 1) : undefined });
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
    if (p.svc) svc.gone(p, how);
    // Without its parent, the one that is dead already may finally go.
    for (const z of [...procs]) if (z.how === 'zombie' && z.ppid === p.pid) procs.splice(procs.indexOf(z), 1);
    for (const k of procs) if (k.ppid === p.pid) k.ppid = 1;
  };
  const svc = servicesOf(m, w, T, { procs, boot: () => boot, started, end, alive });
  /** Everything that was running is gone, and what is enabled comes back. */
  m.start = () => {
    m.off = false;
    m.back = undefined;
    for (const p of [...procs]) if (p.pid > 2 && p.comm !== 'systemd-journal') procs.splice(procs.indexOf(p), 1);
    jobs.length = 0;
    boot = m.time;
    m.pid = Math.max(m.pid, 700);
    started({ ppid: 1, user: me, comm: 'bash', args: '-bash', stat: 'Ss', tty: 'pts/0' });
    sh.stack = [sh.session(me)];
    sh.open = undefined;
    for (const [n] of [...fs.find('/tmp')!.kids]) fs.find('/tmp')!.kids.delete(n);
    if (fs.is('/var/run/reboot-required')) fs.drop('/var/run/reboot-required');
    m.release = [...newer].map((n) => /^linux-image-(.*)$/.exec(n)?.[1]).filter((v) => v !== undefined).pop() ?? m.release;
    svc.restart();
  };
  T.reboot = (x) => {
    if (x.s.user !== 'root') return x.io.err('Call to Reboot failed: Interactive authentication required.\n'), 1;
    if (x.name === 'poweroff' || x.name === 'shutdown') {
      if (/-r/.test(x.a.join(' '))) return T.reboot!({ ...x, name: 'reboot', a: [] });
      m.off = true;
      return 0;
    }
    if (m.wide && [...m.net.values()].some((o) => o !== m && o.far?.to === m)) {
      m.off = true;
      m.back = m.time + 45;
      return 0;
    }
    m.time += 45;
    m.start();
    x.io.out('The system will reboot now!\n\n... 45 seconds later ...\n');
    return 0;
  };
  T.poweroff = T.reboot;
  T.shutdown = T.reboot;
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
  const since = (): string => (m.time - boot > 86400 ? `${Math.floor((m.time - boot) / 86400)} day${m.time - boot >= 172800 ? 's' : ''}, ${clock(((m.time - boot) % 86400) / 60).replace(/^0/, ' ')}` : clock((m.time - boot) / 60).replace(/^0/, ''));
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
    io.out(`top - ${when(m.time, '%T')} up ${since()},  1 user,  load average: ${load(procs).join(', ')}\n`);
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
    else if (sig === 1 && p.svc) svc.say(p.svc, 'signal 1 (SIGHUP) received, reconfiguring', p.pid);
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
    // -u ben: everything that is his.
    const whose = rest.indexOf('-u');
    if (whose >= 0) {
      const u = rest[whose + 1] ?? '';
      if (!fs.users.has(u)) return x.io.err(`${x.name}: ${x.name === 'killall' ? `cannot find user ${u}` : `invalid user name: ${u}`}\n`), 2;
      const his = procs.filter((p) => p.user === u && p.comm !== 'bash');
      for (const p of his) if (!signal(x, p, sig)) x.io.err(`${x.name}: killing pid ${p.pid} failed: Operation not permitted\n`);
      return his.length ? 0 : 1;
    }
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

  /* ------------------------------------------- packages, disks, network */

  let fetched = false;
  const newer = new Set<string>();
  const held = new Set<string>();
  const kept = new Map<string, Tool>();
  const installed = new Set(['bash', 'coreutils', 'curl', 'git', 'grep', 'nano', 'openssh-server', ...svc.all.keys()]);
  T.apt = (x) => {
    const { io } = x;
    const [what, ...names] = x.a.filter((a) => !a.startsWith('-'));
    const open = Object.entries(w.updates ?? {}).filter(([n]) => !newer.has(n));
    if (what === 'list' && x.a.includes('--upgradable')) return io.out(`Listing... Done\n${fetched ? open.map(([n, [a, b, sec]]) => `${n}/noble-${sec ? 'security' : 'updates'} ${b} amd64 [upgradable from: ${a}]\n`).join('') : ''}`), 0;
    if (what === 'list') return io.out(`Listing... Done\n${[...installed].sort().map((n) => `${n}/noble,now 1.0 amd64 [installed]\n`).join('')}`), 0;
    if (what === 'policy') return policy(x);
    if (what === 'search' || what === 'show') return io.out(`${names[0]}/noble 1.0 amd64\n  ${HELP[names[0] ?? '']?.split('\n')[0] ?? 'a package'}\n`), 0;
    if (!what || !['update', 'upgrade', 'install', 'remove', 'purge', 'autoremove'].includes(what)) return io.err(what ? `E: Invalid operation ${what}\n` : 'apt 2.7.14 (amd64)\nUsage: apt [options] command\n'), 1;
    if (!root(x, what === 'update' ? 'E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)' : 'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?')) return 100;
    if (what === 'update') {
      fetched = true;
      const n = open.length;
      io.out(`Hit:1 http://ph.archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done\n${n ? `${n} package${n > 1 ? 's' : ''} can be upgraded. Run 'apt list --upgradable' to see ${n > 1 ? 'them' : 'it'}.` : 'All packages are up to date.'}\n`);
      return 0;
    }
    // -s: only say what would happen.
    if (what === 'install' && (x.a.includes('-s') || x.a.includes('--dry-run'))) {
      for (const n of names) {
        const here = !svc.absent.has(n) && (installed.has(n) || (tools.has(n) && !kept.has(n)));
        if (!here && !kept.has(n) && !svc.absent.has(n)) return io.err(`E: Unable to locate package ${n}\n`), 100;
        const newer2 = open.find(([o]) => o === n);
        io.out(!here ? `Inst ${n} (1.0 Ubuntu:24.04/noble [amd64])\n` : newer2 && fetched ? `Inst ${n} [${newer2[1][0]}] (${newer2[1][1]} Ubuntu:24.04/noble-updates [amd64])\n` : `${n} is already the newest version.\n`);
      }
      return 0;
    }
    /** /var/log/apt/history.log remembers who wanted what, and when. */
    const note = (how: 'Install' | 'Upgrade' | 'Downgrade' | 'Remove', list: string[]) => {
      if (!list.length || !m.wide) return;
      const at = when(m.time, '%F  %T');
      fs.mkdirs('/var/log/apt');
      fs.write('/var/log/apt/history.log', `\nStart-Date: ${at}\nCommandline: ${x.name} ${x.a.join(' ')}\n${sh.stack[0] && sh.stack[0].user !== 'root' ? `Requested-By: ${sh.stack[0].user} (${fs.users.get(sh.stack[0].user)?.uid ?? 1000})\n` : ''}${how}: ${list.map((n) => `${n}:amd64 (${how === 'Upgrade' ? w.updates![n]!.slice(0, 2).join(', ') : how === 'Downgrade' ? w.updates![n]!.slice(0, 2).reverse().join(', ') : '1.0'})`).join(', ')}\nEnd-Date: ${at}\n`, 'root', { add: true });
    };
    io.out('Reading package lists... Done\nBuilding dependency tree... Done\n');
    /** Installs what is newer. A new kernel only counts after a restart. */
    const renew = (list: string[], back = false) => {
      note(back ? 'Downgrade' : 'Upgrade', list);
      for (const n of list) {
        if (back) newer.delete(n);
        else newer.add(n);
        const s = svc.all.get(n);
        if (s) s.broken = back ? undefined : w.updates![n]![3];
        io.out(`Setting up ${n} (${w.updates![n]![back ? 0 : 1]}) ...\n`);
        if (/^linux-image/.test(n)) (fs.mkdirs('/var/run'), fs.write('/var/run/reboot-required', '*** System restart required ***\n'), fs.write('/var/run/reboot-required.pkgs', `${n}\n`));
        else if (svc.running(n) || (back && s)) T.systemctl!({ ...x, name: 'systemctl', a: ['restart', n], io: { ...io, out: () => undefined, err: () => undefined } });
      }
    };
    if (what === 'upgrade') {
      const list = fetched ? open.map(([n]) => n) : [];
      const hold = list.filter((n) => held.has(n));
      const go = list.filter((n) => !held.has(n));
      if (hold.length) io.out(`The following packages have been kept back:\n  ${hold.join(' ')}\n`);
      if (go.length) io.out(`The following packages will be upgraded:\n  ${go.join(' ')}\n`);
      io.out(`${go.length} upgraded, 0 newly installed, 0 to remove${list.length ? ` and ${hold.length} not upgraded` : ''}.\n`);
      renew(go);
      return 0;
    }
    for (const raw of names) {
      const [n, version] = raw.split('=') as [string, string | undefined];
      if (what === 'install') {
        const u = w.updates?.[n];
        if (version !== undefined) {
          if (!u || ![u[0], u[1]].includes(version)) return io.err(`E: Version '${version}' for '${n}' was not found\n`), 100;
          const down = version === u[0];
          if (down !== newer.has(n)) io.out(`${n} is already the newest version (${version}).\n0 upgraded, 0 newly installed, 0 to remove and ${open.length} not upgraded.\n`);
          else {
            if (down && x.a.some((a) => /^(-y|--yes|-qy)$/.test(a)) && !x.a.includes('--allow-downgrades')) return io.out(`The following packages will be DOWNGRADED:\n  ${n}\n0 upgraded, 0 newly installed, 1 downgraded, 0 to remove and ${open.length} not upgraded.\n`), io.err('E: Packages were downgraded and -y was used without --allow-downgrades.\n'), 100;
            io.out(`The following packages will be ${down ? 'DOWNGRADED' : 'upgraded'}:\n  ${n}\n${down ? 0 : 1} upgraded, 0 newly installed, ${down ? '1 downgraded, ' : ''}0 to remove and ${down ? open.length : open.length - 1} not upgraded.\n`);
            renew([n], down);
          }
          continue;
        }
        if (held.has(n) && open.some(([o]) => o === n) && !x.a.includes('--allow-change-held-packages')) {
          io.out(`The following held packages will be changed:\n  ${n}\n`);
          return io.err('E: Held packages were changed and -y was used without --allow-change-held-packages.\n'), 100;
        }
        if (open.some(([o]) => o === n) && fetched) (io.out(`The following packages will be upgraded:\n  ${n}\n1 upgraded, 0 newly installed, 0 to remove and ${open.length - 1} not upgraded.\n`), renew([n]));
        else if (!svc.absent.has(n) && (installed.has(n) || (tools.has(n) && !kept.has(n)))) io.out(`${n} is already the newest version.\n`);
        else if (!kept.has(n) && !svc.all.has(n) && !svc.absent.has(n)) return io.err(`E: Unable to locate package ${n}\n`), 100;
        else {
          installed.add(n);
          if (kept.has(n)) {
            tools.set(n, kept.get(n)!);
            fs.write(`/usr/bin/${n}`, '').mode = 0o755;
          }
          note('Install', [n]);
          io.out(`The following NEW packages will be installed:\n  ${n}\nUnpacking ${n} ...\nSetting up ${n} ...\n`);
          if (svc.absent.has(n)) svc.bring(n, io);
        }
      } else if (installed.has(n)) {
        installed.delete(n);
        if (tools.has(n)) (kept.set(n, tools.get(n)!), tools.delete(n), fs.is(`/usr/bin/${n}`) && fs.drop(`/usr/bin/${n}`));
        note('Remove', [n]);
        io.out(`The following packages will be REMOVED:\n  ${n}\nRemoving ${n} ...\n`);
      } else io.out(`Package '${n}' is not installed, so not removed\n`);
    }
    return 0;
  };
  T['apt-get'] = T.apt;
  /** Which versions are there, and which one is here? */
  const policy: Tool = (x) => {
    for (const n of x.a.slice(1)) {
      const u = w.updates?.[n];
      if (!u) {
        x.io.out(installed.has(n) || tools.has(n) ? `${n}:\n  Installed: 1.0\n  Candidate: 1.0\n` : '');
        continue;
      }
      const at = newer.has(n) ? u[1] : u[0];
      const row = (v: string, from: string) => ` ${v === at ? '***' : '   '} ${v} 500\n        500 ph.archive.ubuntu.com noble${from}\n`;
      x.io.out(`${n}:\n  Installed: ${at}\n  Candidate: ${fetched || newer.has(n) ? u[1] : u[0]}\n  Version table:\n${fetched || newer.has(n) ? row(u[1], u[2] ? '-security' : '-updates') : ''}${row(u[0], '')}`);
    }
    return 0;
  };
  T['apt-cache'] = (x) => (x.a[0] === 'policy' ? policy(x) : T.apt!(x));
  /** Only what is about security, by itself. */
  T['unattended-upgrade'] = (x) => {
    if (!root(x, 'You need to be root to run this application')) return 1;
    fetched = true;
    const list = Object.entries(w.updates ?? {}).filter(([n, u]) => u[2] && !newer.has(n) && !held.has(n)).map(([n]) => n);
    if (x.a.some((a) => /^(-v|-d|--dry-run|--verbose)$/.test(a))) x.io.out(`Allowed origins are: o=Ubuntu,a=noble-security\n${list.length ? `Packages that will be upgraded: ${list.join(' ')}\n` : 'No packages found that can be upgraded unattended\n'}`);
    if (!x.a.includes('--dry-run') && list.length) T.apt!({ ...x, name: 'unattended-upgrade', a: ['install', ...list], io: { ...x.io, out: () => undefined } });
    return 0;
  };
  T['apt-mark'] = (x) => {
    const [what, ...names] = x.a;
    if (what === 'showhold') return x.io.out([...held].map((n) => `${n}\n`).join('')), 0;
    if (!root(x, 'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)')) return 100;
    for (const n of names) {
      if (what === 'hold') held.add(n);
      else held.delete(n);
      x.io.out(what === 'hold' ? `${n} set on hold.\n` : `Canceled hold on ${n}.\n`);
    }
    return 0;
  };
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
  T.uptime = ({ io, a }) => {
    alive();
    if (/^(-s|--since)$/.test(a[0] ?? '')) return io.out(`${when(boot, '%F %T')}\n`);
    if (/^(-p|--pretty)$/.test(a[0] ?? '')) {
      const min = Math.floor((m.time - boot) / 60);
      const parts = ([[Math.floor(min / 10080), 'week'], [Math.floor(min / 1440) % 7, 'day'], [Math.floor(min / 60) % 24, 'hour'], [min % 60, 'minute']] as const).filter(([n]) => n);
      return io.out(`up ${parts.map(([n, w2]) => `${n} ${w2}${n === 1 ? '' : 's'}`).join(', ') || '0 minutes'}\n`);
    }
    io.out(` ${when(m.time, '%T')} up ${since()},  1 user,  load average: ${load(procs).join(', ')}\n`);
  };
  T.uname = ({ a, io }) => {
    const f = a.join('');
    io.out(f.includes('a') ? `Linux ${w.name} ${m.release} #53-Ubuntu SMP x86_64 GNU/Linux\n` : f.includes('r') ? `${m.release}\n` : f.includes('m') ? 'x86_64\n' : f.includes('n') ? `${w.name}\n` : 'Linux\n');
  };
  T.nproc = ({ io }) => io.out('2\n');
  T.timedatectl = ({ io }) => {
    const d = (k: string, v: string) => `${k.padStart(25)}: ${v}\n`;
    io.out(d('Local time', when(m.time, '%a %F %T PST')) + d('Universal time', when(m.time - 28800, '%a %F %T UTC')) + d('RTC time', when(m.time - 28800, '%a %F %T')) + d('Time zone', 'Asia/Manila (PST, +0800)') + d('System clock synchronized', 'yes') + d('NTP service', 'active') + d('RTC in local TZ', 'no'));
  };
  T.hostnamectl = ({ io }) => io.out(` Static hostname: ${w.name}\n         Chassis: vm\n  Virtualization: kvm\nOperating System: ${/PRETTY_NAME="([^"]*)"/.exec(fs.read('/etc/os-release'))?.[1] ?? 'Ubuntu 24.04 LTS'}\n          Kernel: Linux ${m.release}\n    Architecture: x86-64\n`);
  T.hostname = ({ a, io }) => io.out(a.includes('-I') ? `${m.ip} \n` : `${w.name}\n`);
  const lan = m.ip.replace(/\.\d+$/, '');
  T.ip = ({ a, io }) => {
    if (/^r/.test(a[0] ?? '')) io.out(`default via ${lan}.1 dev eth0 proto dhcp\n${lan}.0/24 dev eth0 proto kernel scope link src ${m.ip}\n`);
    else if (/^a/.test(a.filter((x) => !x.startsWith('-'))[0] ?? '')) io.out(a.includes('-br') ? `lo      UNKNOWN  127.0.0.1/8 ::1/128\neth0    UP       ${m.ip}/24\n` : `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    link/loopback 00:00:00:00:00:00\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    link/ether 52:54:00:a1:b2:c3\n    inet ${m.ip}/24 brd ${lan}.255 scope global eth0\n`);
    else return io.err('Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\n'), 255;
    return 0;
  };
  T.ss = ({ io, s }) => {
    io.out('State  Recv-Q Send-Q Local Address:Port Process\n');
    for (const p of procs) {
      for (const port of on.port(p)) io.out(`LISTEN 0      128    ${`${p.at}:${port}`.padEnd(18)} ${s.user === 'root' ? `users:(("${p.comm}",pid=${p.pid},fd=6))` : ''}`.trimEnd() + '\n');
    }
  };
  T.netstat = T.ss;
  T.last = ({ io, a }) => io.out(visits.length && !w.last ? `${[...visits].reverse().slice(0, Number(/\d+/.exec(a.join(' '))?.[0] ?? 10)).map((v) => `${v.user.padEnd(8)} pts/0        ${v.from.padEnd(16)} ${when(v.t, '%a %b %e %R')} ${v.end === undefined ? '  still logged in' : `- ${when(v.end, '%R')}  (${clock((v.end - v.t) / 60)})`}\n`).join('')}\nwtmp begins Fri May  1 07:58:02 2026\n` : w.last ? `${w.last}\n\nwtmp begins Fri May  1 07:58:02 2026\n` : `ana      tty1                          Mon Jun  1 08:05   still logged in\n\nwtmp begins Fri May  1 07:58:02 2026\n`);
  /** Only looks at the computers of the lab. For everything else, there is no permission in this app. */
  T.nmap = ({ a, io }) => {
    const val = a.indexOf('-p');
    const only = val >= 0 ? a[val + 1]!.split(',') : undefined;
    const to = a.filter((x, i) => !x.startsWith('-') && (val < 0 || i !== val + 1));
    if (!to.length) return io.err('Usage: nmap [-sV] [-p ports] target\nOnly computers in your own lab.\n'), 255;
    const v = a.includes('-sV');
    io.out(`Starting Nmap at ${when(m.time, '%F %R PST')}\n`);
    let n = 0;
    for (const t of to) {
      const net = /^([\d.]+\.)0\/24$/.exec(t)?.[1];
      const found = Object.entries(w.lab ?? {}).filter(([h]) => (net ? h.startsWith(net) : h === t));
      if (!found.length) {
        io.out(net || (w.hosts ?? []).includes(t) ? '' : `${t} does not belong to your lab.\nNo permission, no scan.\n`);
        continue;
      }
      for (const [h, ports] of found) {
        n++;
        const rows = ports.filter(([p]) => !only || only.includes(p.replace(/\/.*/, '')));
        const shown = rows.filter(([, st]) => st !== 'closed');
        const wide = Math.max(4, ...shown.map(([p]) => p.length)) + 1;
        const mid = Math.max(5, ...shown.map(([, st]) => st.length)) + 1;
        const name = Math.max(7, ...shown.map(([, , svc]) => svc.length)) + 1;
        io.out(`\nNmap scan report for ${h}\nHost is up (0.0004s latency).\n${shown.length ? `Not shown: ${1000 - shown.length} closed tcp ports\n${'PORT'.padEnd(wide)}${'STATE'.padEnd(mid)}${v ? `${'SERVICE'.padEnd(name)}VERSION` : 'SERVICE'}\n${shown.map(([p, st, svc, ver]) => `${p.padEnd(wide)}${st.padEnd(mid)}${v ? svc.padEnd(name) + (ver ?? '') : svc}`.trimEnd()).join('\n')}\n` : 'All 1000 scanned ports are closed.\n'}`);
      }
    }
    io.out(`\nNmap done: ${to.some((t) => t.includes('/')) ? 256 : to.length} IP address${to.length > 1 || to[0]!.includes('/') ? 'es' : ''} (${n} host${n === 1 ? '' : 's'} up)\n`);
    m.time += 3;
    return 0;
  };
  T.ping = ({ a, io }) => {
    const c = a.indexOf('-c');
    const n = c >= 0 ? Number(a[c + 1]) : 3;
    const host = a.filter((x, i) => !x.startsWith('-') && (c < 0 || i !== c + 1))[0];
    if (!host) return io.err('ping: usage error: Destination address required\n'), 1;
    const other = find(host);
    const known = ['localhost', '127.0.0.1', `${lan}.1`, w.name, m.ip, ...(w.hosts ?? []), ...Object.keys(w.lab ?? {}), ...(other && !other.m.off ? [host] : [])];
    if (!known.includes(host)) {
      if (!/^[\d.]+$/.test(host) && !other) return io.err(`ping: ${host}: Name or service not known\n`), 2;
      io.out(`PING ${host} (${other?.ip ?? host}) 56(84) bytes of data.\n\n--- ${host} ping statistics ---\n${n} packets transmitted, 0 received, 100% packet loss, time ${n * 1000}ms\n`);
      return 1;
    }
    const ip = /^[\d.]+$/.test(host) ? host : host === 'localhost' || host === w.name ? '127.0.0.1' : (other?.ip ?? '203.0.113.9');
    const ms = ip.startsWith('127') ? 0.03 : ip.startsWith('192') || other ? 1.2 : 24.1;
    io.out(`PING ${host} (${ip}) 56(84) bytes of data.\n${Array.from({ length: Math.min(n, 10) }, (_, i) => `64 bytes from ${ip}: icmp_seq=${i + 1} ttl=64 time=${(ms * (1 + (i % 3) * 0.08)).toFixed(ms < 1 ? 3 : 1)} ms\n`).join('')}\n--- ${host} ping statistics ---\n${n} packets transmitted, ${n} received, 0% packet loss, time ${(n - 1) * 1001}ms\n`);
    return 0;
  };
  /** Another machine, by its name or its address. */
  const find = (h: string): { m: Linux; ip: string } | undefined => {
    const byFile = lines(fs.is('/etc/hosts') ? fs.read('/etc/hosts') : '').map((l) => l.replace(/#.*/, '').trim().split(/\s+/)).find((l) => l.slice(1).includes(h))?.[0];
    for (const [n, x] of m.net) if (n === h || x.ip === h || x.ip === byFile) return { m: x, ip: x.ip };
    return undefined;
  };
  const on = web(m, w, T, svc, procs, find);
  T.wget = (x) => {
    const url = x.a.filter((y) => !y.startsWith('-'))[0] ?? '';
    const name = url.split('/').pop() || 'index.html';
    const code = T.curl!({ ...x, a: ['-s', '-o', name, url] }) || 0;
    if (!code) x.io.err(`Saving to: ‘${name}’\n‘${name}’ saved\n`);
    return code;
  };
  let wall = false;
  const rules: [string, string][] = [];
  let start = 'deny';
  m.door = (port, from) => {
    if (m.back && m.time >= m.back) m.start();
    if (m.off) return 'off';
    if (!wall) return 'open';
    for (const [p, k] of rules) {
      const r = /^from (\S+)(?: to any port (\d+))?/.exec(p);
      const near = !r || r[1] === 'any' || r[1] === from || (r[1]!.endsWith('/24') && from.startsWith(r[1]!.replace(/\d+\/24$/, ''))) || (r[1]!.endsWith('/16') && from.startsWith(r[1]!.replace(/\d+\.\d+\/16$/, '')));
      if (near && (r ? !r[2] || Number(r[2]) === port : Number(p.replace(/\/.*/, '')) === port)) return k === 'DENY' || k === 'REJECT' ? 'wall' : 'open';
    }
    return start === 'allow' ? 'open' : 'wall';
  };
  T.ufw = (x) => {
    if (!root(x, 'ERROR: You need to be root to run this script')) return 1;
    const [what, ...rest] = x.a.filter((t) => t !== '--force');
    if (what === 'enable' || what === 'disable') return (wall = what === 'enable'), x.io.out(wall ? 'Firewall is active and enabled on system startup\n' : 'Firewall stopped and disabled on system startup\n'), 0;
    if (what === 'default') return (rest[1] ?? 'incoming') === 'incoming' && (start = rest[0] ?? 'deny'), x.io.out(`Default ${rest[1] ?? 'incoming'} policy changed to '${rest[0]}'\n`), 0;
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
    // The real one has wider columns. This one fits on a phone.
    const seen = rules.map(([p, k]) => {
      const from = /^from (\S+)(?: to any port (\S+))?/.exec(p);
      return [from ? (from[2] ?? 'Anywhere') : p, k, from ? from[1]! : 'Anywhere'] as const;
    });
    const wide = Math.max(8, ...seen.map(([p]) => p.length)) + 2;
    const num = rest[0] === 'numbered';
    const row = (a: string, b: string, c: string, n = '     ') => `${num ? n : ''}${a.padEnd(wide)}${(num && !/^(Action|--)/.test(b) ? `${b} IN` : b).padEnd(num ? 10 : 8)}${c}\n`;
    x.io.out(wall ? `Status: active\n${rules.length ? `\n${row('To', 'Action', 'From')}${row('--', '------', '----')}${seen.map((r, i) => row(...r, `[${String(i + 1).padStart(2)}] `)).join('')}` : ''}` : 'Status: inactive\n');
    return 0;
  };
  T['ssh-keygen'] = (x) => {
    const home = fs.users.get(x.s.user)!.home;
    const f = x.a.indexOf('-f');
    const t = x.a.indexOf('-t') >= 0 ? x.a[x.a.indexOf('-t') + 1]! : 'ed25519';
    const p = f >= 0 ? fs.abs(x.a[f + 1]!, x.s.cwd) : `${home}/.ssh/id_${t}`;
    const r = x.a.indexOf('-R');
    if (r >= 0) {
      const book = `${home}/.ssh/known_hosts`;
      const l = fs.is(book) ? lines(fs.read(book)) : [];
      const i = l.findIndex((y) => y.split(' ')[0] === x.a[r + 1]);
      if (i < 0) return x.io.out(`Host ${x.a[r + 1]} not found in ${book}\n`), 0;
      fs.write(book, l.filter((_, k) => k !== i).map((y) => `${y}\n`).join(''), x.s.user);
      return x.io.out(`# Host ${x.a[r + 1]} found: line ${i + 1}\n${book} updated.\nOriginal contents retained as ${book}.old\n`), 0;
    }
    // -l: only show the fingerprint.
    if (x.a.some((a) => /^-\w*l/.test(a) && a !== '-C')) {
      const i = x.a.findIndex((a) => /^-\w*f$/.test(a));
      const q = i >= 0 ? fs.abs(x.a[i + 1]!, x.s.cwd) : `${home}/.ssh/id_ed25519.pub`;
      const all = fs.is(q, 'file') ? lines(fs.read(q, x.s.user)).map((l) => /(AAAA\S+)\s*(.*)$/.exec(l)).filter((r) => r !== null) : [];
      if (!all.length) return x.io.err(fs.is(q, 'file') ? `${q} is not a public key file.\n` : `ssh-keygen: ${x.a[i + 1]}: No such file or directory\n`), 255;
      for (const r of all) x.io.out(`256 ${print(r[1]!)} ${r[2] || 'no comment'} (ED25519)\n`);
      return 0;
    }
    if (fs.is(p)) return x.io.out(`${p} already exists.\nOverwrite (y/n)? n\n`), 1;
    fs.mkdirs(parent(p), x.s.user).mode = 0o700;
    fs.write(p, `-----BEGIN OPENSSH PRIVATE KEY-----\nthis stays on this machine, always\n-----END OPENSSH PRIVATE KEY-----\n`, x.s.user).mode = 0o600;
    const c = x.a.indexOf('-C') >= 0 ? x.a[x.a.indexOf('-C') + 1] : `${x.s.user}@${w.name}`;
    fs.write(`${p}.pub`, `ssh-${t} ${m.net.size ? keyOf(`${x.s.user}@${w.name}${p}`) : 'AAAAC3NzaC1lZDI1NTE5AAAAIKz8Qf'} ${c}\n`, x.s.user);
    x.io.out(`Generating public/private ${t} key pair.\nYour identification has been saved in ${p}\nYour public key has been saved in ${p}.pub\nThe key fingerprint is:\n${m.net.size ? print(keyOf(`${x.s.user}@${w.name}${p}`)) : 'SHA256:p7Xo1mQ0kD4cVr8tYw2'} ${c}\n`);
    return 0;
  };
  net(m, T, svc, find);
  m.listens = (port, from) => procs.some((p) => (on.port(p).includes(port) || p.tunnel?.port === port) && !/^T/.test(p.stat) && !(from && p.at?.startsWith('127.')));
  m.came = (user, from, how) => {
    svc.say('ssh', `Accepted ${how} for ${user} from ${from} port 51844 ssh2`, m.pid++, 'sshd');
  };
  server(m, w, T, svc);
  kernel(m, w, T, { procs, boot: () => boot, alive, analyze: svc.analyze, slow: () => [...svc.all].filter(([n]) => svc.enabled.has(n)).map(([n, v]) => [n, v.slow ?? 0.05 + (n.length * 37) % 400 / 1000]) });

  for (const [n, t] of Object.entries(T)) tools.set(n, t);
  for (const n of w.missing ?? []) {
    kept.set(n, tools.get(n) ?? (() => 0));
    tools.delete(n);
  }
}
