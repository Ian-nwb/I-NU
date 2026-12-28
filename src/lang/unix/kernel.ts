/** What one can see of the kernel: /proc, strace, dmesg, mounting, limits, and how the processor is shared. */
import { Files, Oops, parent, type Inode } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import type { Call, Shell, Tool } from './shell.ts';
import type { Proc, SystemWorld } from './system.ts';
import { human, size, when } from './tools.ts';

Object.assign(HELP, {
  strace: 'strace - what does a program ask the kernel for?\n\n  strace cat notes.txt\n  -f  also the programs that it starts\n  -e openat   only these calls',
  dmesg: 'dmesg - what the kernel has said since the start. Only root may read it.',
  mount: 'mount - hang a disk into the tree\n\n  mount                 what is there\n  sudo mount /dev/sdb1 /mnt',
  umount: 'umount - take a disk out again\n\n  sudo umount /mnt',
  pstree: 'pstree - processes as a family tree\n\n  -p  with their numbers',
  ulimit: 'ulimit - how much may my programs take?\n\n  -a  everything   -n  open files\n  -u  processes    -s  stack',
  dd: 'dd - copy block by block\n\n  dd if=/dev/zero of=f bs=1M count=100',
  truncate: 'truncate - set the size of a file\n\n  truncate -s 1G f   makes a hole, no blocks',
  fallocate: 'fallocate - reserve room for a file\n\n  fallocate -l 100M f',
  lscpu: 'lscpu - what kind of processor is it?',
  getconf: 'getconf - ask for a number of the system\n\n  getconf PAGE_SIZE',
  'systemd-analyze': 'systemd-analyze - how long did the start take?\n\n  systemd-analyze blame   by whom',
  sync: 'sync - write everything to the disk now',
  df: 'df - how full are the disks?\n\n  -h  readable    -i  inodes instead of bytes',
});

/** 1K, 20M, 1.5G → bytes */
export const bytesOf = (t: string): number => Math.round(parseFloat(t) * ({ K: 1024, M: 1048576, G: 1073741824, T: 1099511627776 }[/([KMGT])/i.exec(t)?.[1]?.toUpperCase() ?? ''] ?? 1));
const STATE: Record<string, string> = { R: 'R (running)', S: 'S (sleeping)', T: 'T (stopped)', Z: 'Z (zombie)', D: 'D (disk sleep)' };
const THREADS: Record<string, number> = { java: 34, node: 11, mysqld: 38, firefox: 92, chrome: 41, nginx: 1 };
const COUNT_CPU = 2;

export interface Inside {
  procs: Proc[];
  boot: number;
  /** Who works for how long at the start. */
  slow: () => [string, number][];
  alive: () => void;
}

/** Two cores, and everybody who wants to work gets a piece. One step of niceness is worth a quarter. */
export function share(procs: Proc[]): void {
  const weight = (p: Proc) => 1.25 ** -p.ni;
  let list = procs.filter((p) => p.want > 0 && !/^[TZ]/.test(p.stat));
  let room = COUNT_CPU * 100;
  for (const p of procs) p.cpu = 0;
  while (list.length) {
    const all = list.reduce((t, p) => t + weight(p), 0);
    const full = list.filter((p) => (room * weight(p)) / all >= Math.min(100, p.want) - 1e-9);
    if (!full.length) {
      for (const p of list) p.cpu = (room * weight(p)) / all;
      return;
    }
    for (const p of full) p.cpu = Math.min(100, p.want);
    room = Math.max(0, room - full.reduce((t, p) => t + p.cpu, 0));
    list = list.filter((p) => !full.includes(p));
  }
}
/** How many wanted to work in the last 1, 5 and 15 minutes. */
export const load = (procs: Proc[]): string[] => {
  const n = procs.reduce((t, p) => t + (/^[TZ]/.test(p.stat) ? 0 : p.want / 100), 0);
  return n < 0.05 ? ['0.15', '0.10', '0.08'] : [n, n * 0.62, n * 0.31].map((x) => x.toFixed(2));
};

export function kernel(m: Linux, w: SystemWorld & { name: string }, T: Record<string, Tool>, { procs, boot, slow, alive }: Inside): void {
  const { fs, sh } = m;
  const G = 1073741824;

  /* ----------------------------------------------------- how full is it? */

  for (const [p, n] of Object.entries(w.big ?? {})) {
    const abs = fs.abs(p.replace(/^~/, fs.users.get(m.user)!.home), '/');
    const who = /^\/home\/([^/]+)/.exec(abs)?.[1] ?? 'root';
    if (!fs.is(abs)) (fs.mkdirs(parent(abs), who), fs.write(abs, '', who));
    fs.find(abs)!.extra = { size: bytesOf(n) };
  }
  const [disk, full] = w.disk ?? [40, 18];
  const [inodes, taken] = w.inodes ?? [2621440, 214312];
  const now = (): [number, number] => {
    let [b, n] = [0, 0];
    for (const [p, k] of fs.all('/')) if (!/^\/(proc|dev)(\/|$)/.test(p)) (n++, (b += k.kind === 'file' ? size(k) : 0));
    return [b, n];
  };
  let begin: [number, number] | undefined;
  m.ready = () => void (begin ??= now());
  const used = (): [number, number] => {
    const [b, n] = now();
    const [b0, n0] = begin ?? [b, n];
    return [Math.max(G / 5, Math.min(disk * G, (full - (full < disk ? 0.4 : 0)) * G + b - b0)), Math.min(inodes, taken + n - n0)];
  };
  if (w.disk || w.inodes)
    fs.room = (abs, isNew) => {
      if (!begin || /^\/(proc|dev|mnt|media)(\/|$)/.test(abs)) return true;
      const [b, n] = used();
      return b < disk * G * 0.999 && (!isNew || n < inodes);
    };
  T.df = ({ a, io }) => {
    const i = a.some((x) => /^-\w*i/.test(x));
    const h = a.some((x) => /^-\w*h/.test(x));
    const [b, n] = used();
    const on = mounts.filter((x) => x.stick);
    const rows: [string, number, number, string][] = i
      ? [['/dev/sda1', inodes, n, '/'], ['tmpfs', 499865, 1, '/dev/shm'], ['/dev/sda2', 32768, 318, '/boot']]
      : [['/dev/sda1', disk * G, b, '/'], ['tmpfs', 1.95 * G, 0, '/dev/shm'], ['/dev/sda2', G / 2, G / 16, '/boot'], ...on.map((x) => [x.dev, bytesOf(w.stick!.size), bytesOf(w.stick!.size) * 0.21, x.at] as [string, number, number, string])];
    const want = a.filter((x) => !x.startsWith('-')).map((x) => fs.abs(x, sh.s.cwd));
    const show = want.length ? rows.filter((r) => want.some((p) => rows.filter((q) => p === q[3] || p.startsWith(q[3] === '/' ? '/' : `${q[3]}/`)).sort((x, y) => y[3].length - x[3].length)[0] === r)) : rows;
    const f = (x: number) => (i ? (h ? human(x) : String(x)) : h ? human(x) : String(Math.round(x / 1024)));
    const t = show.map(([k, all, u, at]) => {
      const can = i ? all : all * 0.95;
      return [k, f(all), f(u), f(Math.max(0, can - u)), `${Math.min(100, Math.ceil((u / can) * 100))}%`, at];
    });
    const wid = [0, 1, 2, 3].map((k) => Math.max(...t.map((r) => r[k]!.length), i ? [10, 6, 5, 5][k]! : [10, 5, 4, 5][k]!));
    io.out(`${'Filesystem'.padEnd(wid[0]!)} ${(i ? 'Inodes' : h ? 'Size' : '1K-blocks').padStart(wid[1]!)} ${(i ? 'IUsed' : 'Used').padStart(wid[2]!)} ${(i ? 'IFree' : 'Avail').padStart(wid[3]!)} ${i ? 'IUse%' : 'Use%'} Mounted on\n`);
    for (const r of t) io.out(`${r[0]!.padEnd(wid[0]!)} ${r[1]!.padStart(wid[1]!)} ${r[2]!.padStart(wid[2]!)} ${r[3]!.padStart(wid[3]!)} ${r[4]!.padStart(i ? 5 : 4)} ${r[5]}\n`);
    return 0;
  };
  const make = (x: Call, path: string, bytes: number, hole = false): number => {
    try {
      const n = fs.write(fs.abs(path, x.s.cwd), '', x.s.user, { mask: x.s.mask });
      n.extra = bytes ? { size: bytes, hole } : undefined;
      return 0;
    } catch (e) {
      if (!(e instanceof Oops)) throw e;
      x.io.err(x.name === 'dd' ? `dd: failed to open '${path}': ${e.message}\n` : x.name === 'truncate' ? `truncate: cannot open '${path}' for writing: ${e.message}\n` : `fallocate: cannot open ${path}: ${e.message}\n`);
      return 1;
    }
  };
  T.dd = (x) => {
    const o = Object.fromEntries(x.a.map((y) => y.split('=') as [string, string]));
    if (!o.of) return x.io.err('dd: missing operand\n'), 1;
    const bs = bytesOf(o.bs ?? '512');
    const src = o.if ? fs.abs(o.if, x.s.cwd) : '';
    const text = /^\/dev\//.test(src) ? undefined : fs.read(src, x.s.user);
    const n = text === undefined ? bs * Number(o.count ?? 1) : new TextEncoder().encode(text).length;
    if (text === undefined) {
      if (make(x, o.of, n)) return 1;
    } else fs.write(fs.abs(o.of, x.s.cwd), text, x.s.user, { mask: x.s.mask });
    const recs = `${Math.floor(n / bs)}+${n % bs ? 1 : 0}`;
    const mb = (k: number, u: number, a: string) => `${(n / u).toFixed(n / u < 10 ? 1 : 0)} ${a}${k ? 'i' : ''}B`;
    x.io.err(`${recs} records in\n${recs} records out\n${n} bytes${n >= 1000000 ? ` (${mb(0, 1e6, 'M')}, ${mb(1, 1048576, 'M')})` : ''} copied, ${Math.max(0.0001, n / 1.9e9).toFixed(4)} s, 1.9 GB/s\n`);
    return 0;
  };
  T.truncate = (x) => {
    const i = x.a.indexOf('-s');
    if (i < 0) return x.io.err('truncate: you must specify either ‘--size’ or ‘--reference’\n'), 1;
    return Math.max(0, ...x.a.filter((_, k) => k !== i && k !== i + 1).map((p) => make(x, p, bytesOf(x.a[i + 1]!), true)));
  };
  T.fallocate = (x) => {
    const i = x.a.indexOf('-l');
    return Math.max(0, ...x.a.filter((_, k) => k !== i && k !== i + 1).map((p) => make(x, p, bytesOf(x.a[i + 1] ?? '0'))));
  };
  T.sync = () => 0;

  /* ------------------------------------------------------------ mounting */

  interface Mount {
    dev: string;
    at: string;
    type: string;
    how: string;
    stick?: boolean;
    under?: Inode;
  }
  const mounts: Mount[] = [
    { dev: '/dev/sda1', at: '/', type: 'ext4', how: 'rw,relatime' },
    { dev: 'proc', at: '/proc', type: 'proc', how: 'rw,nosuid,nodev,noexec' },
    { dev: 'tmpfs', at: '/dev/shm', type: 'tmpfs', how: 'rw,nosuid,nodev' },
    { dev: '/dev/sda2', at: '/boot', type: 'ext4', how: 'rw,relatime' },
  ];
  let stick: Inode | undefined;
  if (w.stick) {
    for (const [d, nr] of [['sdb', '8, 16'], ['sdb1', '8, 17']] as const) Object.assign(fs.write(`/dev/${d}`, ''), { mode: 0o660, group: 'disk', extra: { dev: 'b', nr } });
    const side = new Files(fs.now);
    for (const [p, t] of Object.entries(w.stick.files)) (side.mkdirs(parent(`/${p}`)), (side.write(`/${p}`, t).mode = 0o755));
    stick = side.root;
  }
  T.mount = (x) => {
    const at = x.a.filter((y, i) => !y.startsWith('-') && !/^-[ot]$/.test(x.a[i - 1] ?? ''));
    if (!at.length) return x.io.out(mounts.map((y) => `${y.dev} on ${y.at} type ${y.type} (${y.how})\n`).join('')), 0;
    const [dev, to] = at as [string, string | undefined];
    if (x.s.user !== 'root') return x.io.err(`mount: ${to ?? dev}: must be superuser to use mount.\n`), 1;
    if (!to) return x.io.err(`mount: ${dev}: can't find in /etc/fstab.\n`), 1;
    const abs = fs.abs(to, x.s.cwd);
    if (!fs.is(abs, 'dir')) return x.io.err(`mount: ${to}: mount point ${fs.is(abs) ? 'is not a directory' : 'does not exist'}.\n`), 32;
    if (dev !== '/dev/sdb1' || !stick) return x.io.err(fs.is(dev) ? `mount: ${to}: ${dev === '/dev/sdb' ? 'wrong fs type, bad option, bad superblock on /dev/sdb' : `${dev} already mounted or mount point busy`}.\n` : `mount: ${to}: special device ${dev} does not exist.\n`), 32;
    const old = mounts.find((y) => y.stick);
    if (old) return x.io.err(`mount: ${to}: ${dev} already mounted on ${old.at}.\n`), 32;
    mounts.push({ dev, at: abs, type: 'vfat', how: 'rw,relatime', stick: true, under: fs.find(abs) });
    fs.put(abs, stick);
    fs.find(parent(abs))!.links--;
    return 0;
  };
  T.umount = (x) => {
    const p = x.a.find((y) => !y.startsWith('-')) ?? '';
    if (x.s.user !== 'root') return x.io.err(`umount: ${p}: must be superuser to unmount.\n`), 1;
    const y = mounts.find((k) => k.stick && (k.dev === p || k.at === fs.abs(p, x.s.cwd)));
    if (!y) return x.io.err(fs.is(fs.abs(p, x.s.cwd)) ? `umount: ${p}: not mounted.\n` : `umount: ${p}: no mount point specified.\n`), 32;
    if (sh.stack.some((s) => s.cwd === y.at || s.cwd.startsWith(`${y.at}/`))) return x.io.err(`umount: ${p}: target is busy.\n`), 32;
    fs.put(y.at, y.under!);
    fs.find(parent(y.at))!.links--;
    mounts.splice(mounts.indexOf(y), 1);
    return 0;
  };
  T.lsblk = ({ io }) => {
    io.out(`NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0   ${disk}G  0 disk \n├─sda1   8:1    0 ${(disk - 0.5).toFixed(1)}G  0 part /\n└─sda2   8:2    0  512M  0 part /boot\n`);
    if (w.stick) io.out(`sdb      8:16   1 ${w.stick.size.padStart(5)}  0 disk \n└─sdb1   8:17   1 ${w.stick.size.padStart(5)}  0 part ${mounts.find((y) => y.stick)?.at ?? ''}\n`);
    return 0;
  };
  T.blkid = (x) => {
    if (x.s.user !== 'root') return 2;
    x.io.out('/dev/sda1: UUID="3f1c9a52-7d0e-4b7a-9c55-0c2f6f3f8a11" TYPE="ext4"\n');
    if (w.stick) x.io.out(`/dev/sdb1: LABEL="${w.stick.name ?? 'STICK'}" UUID="1A2B-3C4D" TYPE="vfat"\n`);
    return 0;
  };

  /* ----------------------------------------------------- what is running */

  const row = (p: Proc) => (p.comm === 'bash' ? 1 : (THREADS[p.comm] ?? 1));
  /** The files of a process under /proc are made when somebody looks. */
  sh.fresh = (src) => {
    if (!/\/proc|cd |^cd$|ls/.test(src) || !/proc/.test(src + sh.s.cwd)) return;
    alive();
    for (const [name] of [...fs.find('/proc')!.kids]) if (/^(\d+|self)$/.test(name)) fs.drop(`/proc/${name}`);
    const self: Proc = { pid: m.pid, ppid: 2417, user: sh.s.user, comm: /^\s*(\w+)/.exec(src)?.[1] ?? 'cat', args: src, cpu: 0, want: 0, mem: 0.1, ni: 0, stat: 'R+', tty: 'pts/0', start: m.time };
    for (const p of [...procs, self]) {
      const dir = `/proc/${p.pid}`;
      Object.assign(fs.mkdirs(dir), { user: p.user, group: p.user, mode: 0o555 });
      const put = (f: string, t: string) => void Object.assign(fs.write(`${dir}/${f}`, t), { user: p.user, group: p.user, mode: 0o444 });
      const uid = fs.users.get(p.user)?.uid ?? 0;
      put('comm', `${p.comm}\n`);
      put('cmdline', `${p.args}\n`);
      put('status', `Name:\t${p.comm}\nState:\t${STATE[p.stat[0]!] ?? p.stat}\nPid:\t${p.pid}\nPPid:\t${p.ppid}\nUid:\t${uid}\t${uid}\t${uid}\t${uid}\n${p.stat === 'Z' ? '' : `VmSize:\t${String(Math.round(p.mem * 90000)).padStart(8)} kB\nVmRSS:\t${String(Math.round(p.mem * 39989)).padStart(8)} kB\n`}Threads:\t${row(p)}\n`);
      const exe = `/usr/bin/${p.comm}`;
      put('maps', [['55d0c8a00000-55d0c8b2f000 r-xp', 'exe'], ['55d0c8d2e000-55d0c8d37000 rw-p', 'exe'], ['55d0ca1b4000-55d0ca345000 rw-p', '[heap]'], ['7f2a91400000-7f2a91588000 r-xp', '/usr/lib/x86_64-linux-gnu/libc.so.6'], ['7f2a91603000-7f2a91605000 rw-p', '/usr/lib/x86_64-linux-gnu/libc.so.6'], ['7ffd3e7a1000-7ffd3e7c2000 rw-p', '[stack]']].map(([a, b]) => `${a} 00000000 08:01 131271    ${b === 'exe' ? exe : b}\n`).join(''));
      if (p.stat !== 'Z' && p.pid > 2) {
        Object.assign(fs.mkdirs(`${dir}/fd`), { user: p.user, group: p.user, mode: 0o500 });
        for (const n of p.comm === 'bash' ? ['0', '1', '2', '255'] : ['0', '1', '2']) fs.put(`${dir}/fd/${n}`, fs.make('link', p.user, 0o700, p.tty === '?' ? (n === '0' ? '/dev/null' : 'socket:[21904]') : '/dev/pts/0'));
      }
    }
    fs.put('/proc/self', fs.make('link', 'root', 0o777, String(m.pid)));
    fs.write('/proc/loadavg', `${load(procs).join(' ')} 1/214 ${m.pid}\n`);
  };
  T.pstree = (x) => {
    alive();
    const p1 = procs.find((p) => p.pid === 1)!;
    const id = x.a.some((y) => /^-\w*p/.test(y));
    const name = (p: Proc) => (id ? `${p.comm}(${p.pid})` : p.comm);
    const self: Proc = { ...p1, pid: m.pid, ppid: 2417, comm: 'pstree' };
    const all = [...procs, self].filter((p) => p.pid !== 1 && p.pid !== 2);
    const kids = (p: Proc) => all.filter((k) => k.ppid === p.pid || (p === p1 && !all.some((q) => q.pid === k.ppid))).sort((a, b) => (a.comm < b.comm ? -1 : a.comm > b.comm ? 1 : a.pid - b.pid));
    const draw = (p: Proc, lead: string): string => {
      const list = kids(p);
      if (!list.length) return `${name(p)}\n`;
      const pad = lead + ' '.repeat(name(p).length);
      return name(p) + list.map((k, i) => (i ? pad : '') + (list.length === 1 ? '───' : i === 0 ? '─┬─' : i === list.length - 1 ? ' └─' : ' ├─') + draw(k, pad + (i === list.length - 1 ? '   ' : ' │ '))).join('');
    };
    x.io.out(draw(p1, ''));
    return 0;
  };
  const limits: Record<string, [string, string]> = { c: ['core file size              (blocks, -c)', '0'], f: ['file size                   (blocks, -f)', 'unlimited'], n: ['open files                          (-n)', '1024'], s: ['stack size                  (kbytes, -s)', '8192'], u: ['max user processes                  (-u)', '15446'], v: ['virtual memory              (kbytes, -v)', 'unlimited'] };
  T.ulimit = (x) => {
    const [f = '-f', v] = x.a;
    const l = limits[f.replace(/^-[SH]?/, '')];
    if (f === '-a') x.io.out(Object.values(limits).map(([t, n]) => `${t} ${n}\n`).join(''));
    else if (!l) return x.io.err(`bash: ulimit: ${f}: invalid option\n`), 2;
    else if (v === undefined) x.io.out(`${l[1]}\n`);
    else if (/^\d+$/.test(l[1]) && (v === 'unlimited' || Number(v) > Number(l[1]) * (f === '-n' ? 1024 : 1)) && x.s.user !== 'root') return x.io.err(`bash: ulimit: ${l[0].replace(/\s+\(.*/, '')}: cannot modify limit: Operation not permitted\n`), 1;
    else l[1] = v;
    return 0;
  };
  T.getconf = (x) => {
    const v: Record<string, string> = { PAGE_SIZE: '4096', PAGESIZE: '4096', LONG_BIT: '64', _NPROCESSORS_ONLN: '2', OPEN_MAX: '1024' };
    if (!v[x.a[0] ?? '']) return x.io.err(`getconf: Unrecognized variable \`${x.a[0] ?? ''}'\n`), 2;
    return x.io.out(`${v[x.a[0]!]}\n`), 0;
  };
  T.lscpu = ({ io }) => io.out('Architecture:         x86_64\nCPU(s):               2\nModel name:           Tamaraw Core 2 @ 2.40GHz\nThread(s) per core:   1\nL1d cache:            64 KiB\nL2 cache:             512 KiB\nL3 cache:             4 MiB\n');

  /* ----------------------------------------------------------- the start */

  const said: [number, string][] = [
    [0, 'Linux version 6.8.0-52-generic'],
    [0, 'Command line: root=/dev/sda1 ro quiet'],
    [0.004211, 'Memory: 3905204K/4193784K available'],
    [0.112873, 'smp: Brought up 1 node, 2 CPUs'],
    [0.981204, 'sd 0:0:0:0: [sda] 40.0 GiB'],
    [1.20441, 'EXT4-fs (sda1): mounted filesystem'],
    [1.339007, 'Run /sbin/init as init process'],
    [1.50112, 'systemd[1]: Detected architecture x86-64.'],
    ...(w.stick ? ([[3312.41022, 'usb 1-2: new high-speed USB device number 4'], [3313.44871, `sd 2:0:0:0: [sdb] ${w.stick.size.replace(/G$/, ' GiB')}`], [3313.45102, ' sdb: sdb1']] as [number, string][]) : []),
    ...(w.kernel ?? []).map((t, i): [number, string] => [3540.118 + i * 1.733, t]),
  ];
  T.dmesg = (x) => {
    if (x.s.user !== 'root') return x.io.err('dmesg: read kernel buffer failed: Operation not permitted\n'), 1;
    x.io.out(said.map(([t, s]) => `[${t.toFixed(6).padStart(12)}] ${s}\n`).join(''));
    return 0;
  };
  T['systemd-analyze'] = (x) => {
    const list = slow();
    const s = (n: number) => (n < 1 ? `${Math.round(n * 1000)}ms` : `${n.toFixed(3)}s`);
    if (x.a[0] === 'blame') return x.io.out([...list].sort((a, b) => b[1] - a[1]).map(([n, t]) => `${s(t).padStart(8)} ${n}.service\n`).join('')), 0;
    const user = 1.2 + Math.max(0, ...list.map(([, t]) => t));
    x.io.out(`Startup finished in ${s(3.204)} (firmware) + ${s(1.12)} (loader) + ${s(2.871)} (kernel) + ${s(user)} (userspace) = ${s(7.195 + user)}\n`);
    return 0;
  };

  /* ------------------------------------------------------------- strace */

  T.strace = (x) => {
    const only = x.a.flatMap((y, i) => (x.a[i - 1] === '-e' ? y.replace(/^trace=/, '').split(',') : []));
    const deep = x.a.includes('-f');
    const [cmd, ...rest] = x.a.slice(x.a.findIndex((y, i) => !y.startsWith('-') && x.a[i - 1] !== '-e'));
    if (!cmd || cmd.startsWith('-')) return x.io.err('strace: must have PROG [ARGS] or -p PID\n'), 1;
    const q = (t: string) => `"${t.slice(0, 32).replace(/\n/g, '\\n')}"${t.length > 32 ? '...' : ''}`;
    const n = (t: string) => new TextEncoder().encode(t).length;
    const dirs = (x.s.env.get('PATH') ?? '').split(':');
    const path = cmd.includes('/') ? cmd : (dirs.map((d) => `${d}/${cmd}`).find((p) => fs.is(p, 'file')) ?? '');
    if (!path || !fs.is(fs.abs(path, x.s.cwd))) return x.io.err(`strace: Can't stat '${cmd}': No such file or directory\n`), 1;
    const script = fs.read(fs.abs(path, x.s.cwd)).startsWith('#!');
    const kid = script ? `[pid ${String(m.pid + 1)}] ` : '';
    const e = (t: string, by = '') => {
      if (!only.length || only.includes(/^\w+/.exec(t)?.[0] ?? '')) x.io.err(`${by}${t}\n`);
    };
    const short = (abs: string) => (abs.startsWith(`${x.s.cwd}/`) ? abs.slice(x.s.cwd.length + 1) : abs);
    const WHY: Record<string, string> = { 'Permission denied': 'EACCES', 'Is a directory': 'EISDIR', 'Not a directory': 'ENOTDIR', 'File exists': 'EEXIST', 'No space left on device': 'ENOSPC' };
    const no = (y: Oops) => `-1 ${WHY[y.message] ?? 'ENOENT'} (${y.message})`;
    e(`execve("${path}", [${[cmd, ...rest].map((y) => `"${y}"`).join(', ')}], 0x7ffd /* 24 vars */) = 0`);
    if (script) (e(`openat(AT_FDCWD, "${path}", O_RDONLY) = 3`), e(`read(3, ${q(fs.read(fs.abs(path, x.s.cwd)))}, 80) = 80`), e(`clone(child_stack=NULL, flags=...) = ${m.pid + 1}`));
    const see = !script || deep;
    fs.watch = (what, abs, y) => {
      if (!see) return;
      const p = `AT_FDCWD, "${short(abs)}"`;
      const bad = y instanceof Oops ? no(y) : '';
      if (what === 'read') {
        e(`openat(${p}, O_RDONLY) = ${bad || 3}`, kid);
        if (typeof y === 'string') (y && e(`read(3, ${q(y)}, 131072) = ${n(y)}`, kid), e('read(3, "", 131072) = 0', kid), e('close(3) = 0', kid));
      } else if (what === 'write') {
        e(`openat(${p}, O_WRONLY|O_CREAT|O_TRUNC, 0666) = ${bad || 3}`, kid);
        if (typeof y === 'string') (y && e(`write(3, ${q(y)}, ${n(y)}) = ${n(y)}`, kid), e('close(3) = 0', kid));
      } else if (what === 'mkdir') e(`mkdir("${short(abs)}", 0777) = ${bad || 0}`, kid);
      else e(`unlinkat(${p}, 0) = ${bad || 0}`, kid);
    };
    let code = 0;
    try {
      code = sh.exec(cmd, rest, x.s, {
        ...x.io,
        out: (t) => {
          if (see) e(`write(1, ${q(t)}, ${n(t)}) = ${n(t)}`, kid);
          x.io.out(t);
        },
        tty: false,
      });
    } finally {
      fs.watch = undefined;
    }
    if (script) e(`wait4(-1, [{WIFEXITED(s) && WEXITSTATUS(s) == ${code}}], 0, NULL) = ${m.pid + 1}`);
    e(`exit_group(${code}) = ?`);
    x.io.err(`+++ exited with ${code} +++\n`);
    return code;
  };
  void when;
  void boot;
}
export type { Shell };
