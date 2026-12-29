/** From one machine to the next: ssh with its keys, scp, and rsync. */
import { ansible } from './ansible.ts';
import { Oops, last, parent, type Inode } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import type { Services } from './services.ts';
import { gather, rulesFor } from './sshd.ts';
import type { Call, Io, Tool } from './shell.ts';
import { lines } from './tools.ts';
import type { Finds } from './web.ts';

Object.assign(HELP, {
  ssh: 'ssh - a shell on another machine\n\n  ssh web1            sign in, exit to leave\n  ssh ben@web1        as somebody else\n  ssh web1 uptime     only one command\n  ssh -J web1 db1     through web1 to db1\n  -L 8080:localhost:9000 web1\n     my port 8080 is its port 9000\n     -f -N  in the background, no shell\n  -i key   -p 2222\n  ~/.ssh/config       short names',
  'ssh-keygen': 'ssh-keygen - make a pair of keys\n\n  ssh-keygen -t ed25519\n  ~/.ssh/id_ed25519      secret, stays here\n  ~/.ssh/id_ed25519.pub  may go everywhere\n  ssh-keygen -R web1     forget this machine',
  'ssh-copy-id': 'ssh-copy-id - put my public key on another machine\n\n  ssh-copy-id web1',
  scp: 'scp - copy to another machine\n\n  scp a.txt web1:/tmp/\n  scp web1:/etc/hosts .\n  -r  folders, too',
  rsync: 'rsync - copy only what is different\n\n  rsync -av site/ web1:/srv/site/\n  -a  everything as it is: rights, times\n  -v  say what   -n  only pretend\n  --delete    remove there what is gone here\n  site/  what is in it    site  the folder itself',
});

/** A short number out of a text, always the same one. */
const hash = (t: string, n = 22): string => {
  let a = 2166136261;
  let out = '';
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  for (let i = 0; out.length < n; i++) {
    for (const c of `${t}${i}`) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0;
    out += abc[a % 64]!;
  }
  return out;
};
export const keyOf = (who: string): string => `AAAAC3NzaC1lZDI1NTE5AAAAI${hash(who, 18)}`;
export const print = (key: string) => `SHA256:${hash(key, 24)}`;

interface Way {
  host: string;
  user?: string;
  port?: number;
  key?: string;
  jump?: string;
}

export function net(m: Linux, T: Record<string, Tool>, svc: Services, find: Finds): void {
  const { fs, sh } = m;
  /** What ~/.ssh/config says about a name. */
  const way = (home: string, name: string): Way => {
    const w: Way = { host: name };
    const p = `${home}/.ssh/config`;
    if (!fs.is(p, 'file')) return w;
    let on = true;
    for (const l of lines(fs.read(p))) {
      const [k = '', ...rest] = l.trim().split(/[\s=]+/);
      const v = rest.join(' ');
      if (/^host$/i.test(k)) on = rest.some((h) => new RegExp(`^${h.replace(/\./g, '\\.').replace(/\*/g, '.*')}$`).test(name));
      else if (on && /^hostname$/i.test(k)) w.host = v;
      else if (on && /^user$/i.test(k)) w.user ??= v;
      else if (on && /^port$/i.test(k)) w.port ??= Number(v);
      else if (on && /^identityfile$/i.test(k)) w.key ??= v.replace(/^~/, home);
      else if (on && /^proxyjump$/i.test(k)) w.jump ??= v;
    }
    return w;
  };
  /** What stands in the settings of sshd, as they were when it was started. */
  let set = gather(fs);
  m.sshd = () => void (set = gather(fs));
  m.key = keyOf(`host ${m.host}`);
  /** Somebody knocks on port 22. Undefined: come in. */
  m.knock = (user, keys, password) => {
    const u = fs.users.get(user);
    const r = rulesFor(set, user, u?.groups);
    const rule = (k: string, or: string) => r.get(k.toLowerCase())?.[0]?.toLowerCase() ?? or;
    const ways = [`publickey`, ...(rule('PasswordAuthentication', 'yes') === 'yes' ? ['password'] : [])].join(',');
    const no = `Permission denied (${ways}).`;
    if (!u || u.shell.endsWith('nologin') || (u.locked && !keys.length)) return no;
    // Only these may come in at all, whatever they know.
    const out = (r.has('allowusers') && !r.get('allowusers')!.includes(user)) || r.get('denyusers')?.includes(user) || (r.has('allowgroups') && !r.get('allowgroups')!.some((g) => u.groups.includes(g))) || r.get('denygroups')?.some((g) => u.groups.includes(g));
    if (out) {
      svc.say('ssh', `User ${user} from ${m.ip} not allowed because ${r.has('allowgroups') ? "none of user's groups are listed in AllowGroups" : 'not listed in AllowUsers'}`, m.pid++, 'sshd');
      return no;
    }
    const roots = rule('PermitRootLogin', 'prohibit-password');
    if (user === 'root' && roots === 'no') return no;
    const file = `${u.home}/.ssh/authorized_keys`;
    if (rule('PubkeyAuthentication', 'yes') === 'yes' && fs.is(file, 'file')) {
      const known = lines(fs.read(file)).filter((l) => !l.trim().startsWith('#'));
      // sshd does not trust a list that others could have written.
      const safe = [u.home, `${u.home}/.ssh`, file].every((p) => (fs.find(p)!.mode & 0o022) === 0 && ['root', user].includes(fs.find(p)!.user));
      if (safe && keys.some((k) => known.some((l) => l.includes(k)))) return undefined;
      if (!safe && keys.some((k) => known.some((l) => l.includes(k)))) svc.say('ssh', `Authentication refused: bad ownership or modes for file ${file}`, m.pid++, 'sshd');
    }
    if (!password || !ways.includes('password') || (user === 'root' && roots !== 'yes') || u.locked) return no;
    return 'password';
  };

  /** Goes through the whole beginning of a connection. Gives back the machine, or says why not. */
  const connect = (x: Call, target: string, { key, port, quiet, batch, jump }: { key?: string; port?: number; quiet?: boolean; batch?: boolean; jump?: string } = {}): { to: Linux; user: string } | number => {
    const { io, s } = x;
    const home = fs.users.get(s.user)!.home;
    const [name, asked] = target.split('@').reverse() as [string, string | undefined];
    const w = way(home, name);
    const user = asked ?? w.user ?? s.user;
    const at = port ?? w.port ?? 22;
    const to = find(w.host) ?? (/^(localhost|127\.0\.0\.1)$/.test(w.host) ? { m, ip: '127.0.0.1' } : undefined);
    const bad = (t: string) => (io.err(`${t}\n`), 255);
    // Through another machine, that may talk to it.
    const over = jump ?? w.jump;
    const hop = over && over !== 'none' ? connect(x, over, { quiet, batch }) : undefined;
    if (typeof hop === 'number') return hop;
    const from = hop?.to ?? m;
    if (!to) return bad(`ssh: Could not resolve hostname ${w.host}: Name or service not known`);
    if (to.m !== m) to.m.until(m.time);
    const door = to.m.door(at, from.ip);
    if (door === 'off') return (m.time += 3), bad(`ssh: connect to host ${w.host} port ${at}: No route to host`);
    if (door === 'wall') return (m.time += 130), bad(`ssh: connect to host ${w.host} port ${at}: Connection timed out`);
    if (!to.m.listens(at)) return bad(`ssh: connect to host ${w.host} port ${at}: Connection refused`);
    // Does this machine show the same key as last time?
    const book = `${home}/.ssh/known_hosts`;
    const known = fs.is(book, 'file') ? lines(fs.read(book)).find((l) => l.split(' ')[0]!.split(',').includes(w.host)) : undefined;
    if (known && !known.includes(to.m.key)) {
      return bad(`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@ WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nIT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!\nSomeone could be eavesdropping on you right now (man-in-the-middle attack)!\nIt is also possible that a host key has just been changed.\nThe fingerprint for the ED25519 key sent by the remote host is\n${print(to.m.key)}.\nPlease contact your system administrator.\nAdd correct host key in ${book} to get rid of this message.\n  remove with:\n  ssh-keygen -f '${book}' -R '${w.host}'\nHost key verification failed.`);
    }
    if (!known) {
      if (!quiet) io.err(`The authenticity of host '${w.host} (${to.ip})' can't be established.\nED25519 key fingerprint is ${print(to.m.key)}.\nAre you sure you want to continue connecting (yes/no/[fingerprint])? yes\n`);
      io.err(`Warning: Permanently added '${w.host}' (ED25519) to the list of known hosts.\n`);
      if (!fs.is(`${home}/.ssh`)) fs.mkdirs(`${home}/.ssh`, s.user).mode = 0o700;
      fs.write(book, `${w.host} ssh-ed25519 ${to.m.key}\n`, s.user, { add: true });
    }
    const files = [key ? fs.abs(key, s.cwd) : undefined, w.key, ...['id_ed25519', 'id_rsa'].map((f) => `${home}/.ssh/${f}`)].filter((p): p is string => !!p && fs.is(p, 'file'));
    const keys: string[] = [];
    for (const f of files) {
      const n = fs.find(f)!;
      if (n.mode & 0o077) {
        io.err(`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@ WARNING: UNPROTECTED PRIVATE KEY FILE! @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nPermissions 0${(n.mode & 0o777).toString(8)} for '${f}' are too open.\nIt is required that your private key files are NOT accessible by others.\nThis private key will be ignored.\nLoad key "${f}": bad permissions\n`);
        continue;
      }
      const k = fs.is(`${f}.pub`) ? /(AAAA\S+)/.exec(fs.read(`${f}.pub`))?.[1] : /(AAAA\S+)/.exec(n.data)?.[1];
      if (k) keys.push(k);
    }
    // Programs cannot type a password.
    const no = to.m.knock(user, keys, !batch);
    if (no && no !== 'password') {
      if (/password/.test(no) && !batch) io.err(`${user}@${w.host}'s password: \nPermission denied, please try again.\n`);
      return bad(`${user}@${w.host}: ${no}`);
    }
    if (no === 'password') io.err(`${user}@${w.host}'s password: \n`);
    // A lock on the password does not help against a key. An account that has ended does.
    if (to.m.ended(user)) return bad(`Your account has expired; please contact your system administrator.\nConnection closed by ${to.ip} port ${at}`);
    to.m.came(user, from.ip, no ? 'password' : 'publickey');
    return { to: to.m, user };
  };
  /** Does something on another machine, at the same time as here. */
  const there = <R>(to: Linux, f: () => R): R => {
    if (to === m) return f();
    to.until(m.time);
    try {
      return f();
    } finally {
      m.until(to.time);
    }
  };

  T.ssh = (x) => {
    const val: Record<string, string> = {};
    let i = 0;
    for (; i < x.a.length && x.a[i]!.startsWith('-'); i++) {
      const [, f = '', v = ''] = /^-\w*?([ipJoLlR])(.*)$/.exec(x.a[i]!) ?? [];
      if (/^-[fNnTtqvA4]+([ipJoLlR].*)?$/.test(x.a[i]!)) for (const c of x.a[i]!.slice(1).replace(/[ipJoLlR].*$/, '')) val[c] = 'yes';
      if (f) val[f] = `${val[f] ? `${val[f]} ` : ''}${v || (x.a[++i] ?? '')}`;
    }
    const target = x.a[i] ?? '';
    const cmd = x.a.slice(i + 1).join(' ');
    if (!target) return x.io.err('usage: ssh [-i identity_file] [-p port] destination [command]\n'), 255;
    if (/^git@github\.com$/.test(target)) {
      const home = fs.users.get(x.s.user)!.home;
      if (!fs.is(`${home}/.ssh/id_ed25519.pub`)) return x.io.err('git@github.com: Permission denied (publickey).\n'), 255;
      x.io.err(`Hi ${x.s.user}! You've successfully authenticated, but GitHub does not provide shell access.\n`);
      return 1;
    }
    if (!m.net.size) return x.io.err(`ssh: connect to host ${target.replace(/^.*@/, '')} port 22: Connection refused\n`), 255;
    const c = connect(x, target, { key: val.i, port: val.p ? Number(val.p) : undefined, quiet: /StrictHostKeyChecking=(no|accept-new)/.test(val.o ?? ''), batch: /BatchMode=yes/.test(val.o ?? ''), jump: val.J });
    if (typeof c === 'number') return c;
    if (val.L) {
      const [, here = '', at = ''] = /^(?:[\d.]+:)?(\d+):[^:]+:(\d+)$/.exec(val.L) ?? [];
      if (!here) return x.io.err(`Bad local forwarding specification '${val.L}'\n`), 255;
      if (m.listens(Number(here))) x.io.err(`bind [127.0.0.1]:${here}: Address already in use\nchannel_setup_fwd_listener_tcpip: cannot listen to port: ${here}\nCould not request local forwarding.\n`);
      else {
        const p = svc.near.started({ comm: 'ssh', args: `ssh ${x.a.join(' ')}`, user: x.s.user, tty: '?', stat: 'Ss', at: '127.0.0.1', port: Number(here), tunnel: { port: Number(here), to: c.to, at: Number(at) } });
        if (!val.N)
          m.left = () => {
            svc.near.end(p, 'Done');
            m.left = () => undefined;
          };
      }
      // -N: no shell, only the tunnel. Without -f, it would stand there until somebody stops it.
      if (val.N) return 0;
    }
    if (cmd) {
      return there(c.to, () => {
        const io: Io = { ...x.io, in: x.io.in, tty: false };
        const s = c.to.sh.session(c.user);
        c.to.sh.rest();
        return c.to.sh.script(cmd, s, io);
      });
    }
    x.io.out(`Welcome to Ubuntu 24.04 LTS (GNU/Linux ${c.to.release} x86_64)\n${c.to.greets()}`);
    c.to.sh.stack = [c.to.sh.session(c.user)];
    c.to.sits(c.user, m.ip);
    m.far = { to: c.to, name: target.replace(/^.*@/, '') };
    return 0;
  };

  T['ssh-keyscan'] = (x) => {
    for (const n of x.a.filter((a, i) => !a.startsWith('-') && x.a[i - 1] !== '-t')) {
      const to = find(n);
      if (!to || to.m.door(22, m.ip) !== 'open' || !to.m.listens(22)) continue;
      x.io.err(`# ${n}:22 SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13\n`);
      x.io.out(`${n} ssh-ed25519 ${to.m.key}\n`);
    }
    return 0;
  };
  T['ssh-copy-id'] = (x) => {
    const i = x.a.indexOf('-i');
    const target = x.a.filter((y, k) => !y.startsWith('-') && (i < 0 || k !== i + 1))[0] ?? '';
    const home = fs.users.get(x.s.user)!.home;
    const f = (i >= 0 ? fs.abs(x.a[i + 1]!, x.s.cwd) : `${home}/.ssh/id_ed25519.pub`).replace(/(?<!\.pub)$/, '.pub');
    if (!target) return x.io.err('Usage: ssh-copy-id [-i [identity_file]] [user@]hostname\n'), 1;
    if (!fs.is(f, 'file')) return x.io.err('/usr/bin/ssh-copy-id: ERROR: No identities found\n'), 1;
    const key = fs.read(f).trim();
    x.io.err('/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed\n');
    const c = connect(x, target);
    if (typeof c === 'number') return c;
    const dir = `${c.to.fs.users.get(c.user)!.home}/.ssh`;
    const p = `${dir}/authorized_keys`;
    if (c.to.fs.is(p) && c.to.fs.read(p).includes(/AAAA\S+/.exec(key)![0])) return x.io.err('\n/usr/bin/ssh-copy-id: WARNING: All keys were skipped because they already exist on the remote system.\n'), 0;
    if (!c.to.fs.is(dir)) Object.assign(c.to.fs.mkdirs(dir, c.user), { mode: 0o700 });
    c.to.fs.write(p, `${key}\n`, c.user, { add: true, mask: 0o077 });
    x.io.err(`\nNumber of key(s) added: 1\n\nNow try logging into the machine, with:   "ssh '${target}'"\nand check to make sure that only the key(s) you wanted were added.\n\n`);
    return 0;
  };

  /** web1:/srv/site → the machine and the path on it. */
  const place = (x: Call, t: string): { on: Linux; user: string; path: string; far: boolean } | number => {
    const r = /^([^/:]+):(.*)$/.exec(t);
    if (!r) return { on: m, user: x.s.user, path: fs.abs(t, x.s.cwd), far: false };
    const c = connect(x, r[1]!);
    if (typeof c === 'number') return c;
    return { on: c.to, user: c.user, path: c.to.fs.abs(r[2]!.replace(/^~\/?/, '') || '.', c.to.fs.users.get(c.user)!.home), far: true };
  };
  const clone = (n: Inode): Pick<Inode, 'mode' | 'time' | 'data' | 'extra'> => ({ mode: n.mode, time: n.time, data: n.data, extra: n.extra });

  T.scp = (x) => {
    const names = x.a.filter((y) => !y.startsWith('-'));
    const deep = x.a.some((y) => /^-\w*r/.test(y));
    if (names.length < 2) return x.io.err('usage: scp [-r] source ... target\n'), 1;
    const to = place(x, names[names.length - 1]!);
    if (typeof to === 'number') return x.io.err('scp: Connection closed\n'), to;
    let code = 0;
    for (const n of names.slice(0, -1)) {
      const from = place(x, n);
      if (typeof from === 'number') return x.io.err('scp: Connection closed\n'), from;
      try {
        const node = from.on.fs.need(from.path, from.user);
        const copy = (src: string, at: Inode, dest: string) => {
          if (at.kind === 'dir') {
            to.on.fs.mkdirs(dest, to.user);
            for (const [k, v] of at.kids) copy(`${src}/${k}`, v, `${dest}/${k}`);
            return;
          }
          const text = from.on.fs.read(src, from.user);
          to.on.fs.write(dest, text, to.user);
          if (x.io.tty) x.io.out(`${last(src).padEnd(22)} 100% ${String(new TextEncoder().encode(text).length).padStart(5)}   1.1MB/s   00:00\n`);
        };
        if (node.kind === 'dir' && !deep) {
          x.io.err(`scp: ${from.far ? 'download ' : 'local "'}${from.far ? n.split(':')[1] : n}${from.far ? '' : '"'} is not a regular file\nscp: failed to upload file ${n} to ${names[names.length - 1]}\n`);
          code = 1;
          continue;
        }
        there(to.on, () => copy(from.path, node, to.on.fs.is(to.path, 'dir') ? `${to.path}/${last(from.path)}` : to.path));
      } catch (e) {
        if (!(e instanceof Oops)) throw e;
        x.io.err(`scp: ${e.message === 'Permission denied' && to.far ? `dest open "${names[names.length - 1]!.split(':')[1]}"` : from.far ? from.path : n}: ${e.message}\n`);
        code = 1;
      }
    }
    return code;
  };

  T.rsync = (x) => {
    const flags = x.a.filter((y) => /^-[a-zA-Z]+$/.test(y)).join('');
    const has = (c: string, word?: string) => flags.includes(c) || (!!word && x.a.includes(word));
    const cut = x.a.flatMap((y, i) => (y === '--exclude' ? [x.a[i + 1]!] : y.startsWith('--exclude=') ? [y.slice(10)] : []));
    const base = x.a.find((y) => y.startsWith('--link-dest='))?.slice(12);
    const names = x.a.filter((y, i) => !y.startsWith('-') && x.a[i - 1] !== '--exclude' && x.a[i - 1] !== '-e');
    if (names.length < 2) return x.io.err('rsync error: syntax or usage error (code 1) at main.c(1782) [client=3.2.7]\n'), 1;
    const [all, dry, talk] = [has('a', '--archive'), has('n', '--dry-run'), has('v', '--verbose')];
    const deep = all || has('r', '--recursive');
    const keep = { mode: all || has('p', '--perms'), time: all || has('t', '--times') };
    const to = place(x, names[names.length - 1]!);
    const lost = (n: number) => (x.io.err(`rsync: connection unexpectedly closed (0 bytes received so far) [sender]\nrsync error: unexplained error (code 255) at io.c(231) [sender=3.2.7]\n`), n);
    if (typeof to === 'number') return lost(to);
    const said: string[] = [];
    let [sent, size, code] = [0, 0, 0];
    const F = to.on.fs;
    const old = base ? F.abs(base, to.path) : undefined;
    const hidden = (rel: string) => cut.some((c) => (c.includes('/') && !c.endsWith('/') ? `/${rel}`.startsWith(c.startsWith('/') ? c : `/${c}`) : rel.split('/').some((p) => new RegExp(`^${c.replace(/\/$/, '').replace(/\./g, '\\.').replace(/\*/g, '[^/]*')}$`).test(p))));
    const seen = new Set<string>();
    const move = () => {
      for (const n of names.slice(0, -1)) {
        const from = place(x, n);
        if (typeof from === 'number') return void (code = lost(from));
        let node: Inode;
        try {
          node = from.on.fs.need(from.path, from.user);
        } catch (e) {
          if (!(e instanceof Oops)) throw e;
          x.io.err(`rsync: [sender] ${/\/$/.test(n) ? 'change_dir' : 'link_stat'} "${from.path}" failed: ${e.message} (${e.message.startsWith('No') ? 2 : 13})\nrsync error: some files/attrs were not transferred (see previous errors) (code 23) at main.c(1338) [sender=3.2.7]\n`);
          code = 23;
          continue;
        }
        if (node.kind === 'dir' && !deep) {
          x.io.out(`skipping directory ${last(from.path)}\n`);
          continue;
        }
        // site/ means: what is in it. site means: the folder itself.
        const inside = /\/$|^\.$|\/\.$/.test(n);
        const top = node.kind === 'dir' && inside ? '' : last(from.path);
        if (!dry && !F.is(to.path) && (node.kind === 'dir' || names.length > 2 || names[names.length - 1]!.endsWith('/')))
          try {
            F.mkdir(to.path, to.user);
          } catch (e) {
            if (!(e instanceof Oops)) throw e;
            x.io.err(`rsync: [Receiver] mkdir "${to.path}" failed: ${e.message} (${e.message.startsWith('No') ? 2 : 13})\nrsync error: error in file IO (code 11) at main.c(791) [Receiver=3.2.7]\n`);
            return void (code = 11);
          }
        if (!F.is(to.path) || (top === '' && dry && !F.is(to.path))) said.push(`created directory ${names[names.length - 1]!.replace(/^[^/:]+:/, '')}`);
        const alone = node.kind !== 'dir' && !F.is(to.path, 'dir') && !(dry && names[names.length - 1]!.endsWith('/'));
        const walk = (src: string, at: Inode, rel: string) => {
          if (rel && hidden(rel)) return;
          const dest = alone ? to.path : rel ? `${to.path}/${rel}` : to.path;
          if (rel) seen.add(rel);
          const now = F.is(dest) ? F.find(dest, 'root', false) : undefined;
          if (at.kind === 'dir') {
            const isNew = !now;
            if (isNew && !dry) F.mkdir(dest, to.user);
            const twin = old && F.is(rel ? `${old}/${rel}` : old, 'dir') ? F.find(rel ? `${old}/${rel}` : old) : undefined;
            if (twin ? twin.time !== at.time : isNew || (keep.time && now && now.time !== at.time)) said.push(`${rel || '.'}/`);
            for (const [k, v] of [...at.kids].sort(([a, p], [b, q]) => Number(p.kind === 'dir') - Number(q.kind === 'dir') || (a < b ? -1 : 1))) walk(`${src}/${k}`, v, rel ? `${rel}/${k}` : k);
            if (!dry) {
              const d = F.find(dest)!;
              if (keep.mode) d.mode = at.mode;
              if (keep.time) d.time = at.time;
            }
            return;
          }
          if (at.kind === 'link' && !all && !has('l', '--links')) return void said.push(`skipping non-regular file "${rel}"`);
          const n2 = new TextEncoder().encode(at.data).length;
          size += n2;
          if (now && now.data.length === at.data.length && (now.time === at.time || has('c', '--checksum')) && (now.time === at.time || now.data === at.data)) {
            // Only the rights may be different.
            if (keep.mode && !dry) now.mode = at.mode;
            return;
          }
          said.push(rel || last(src));
          if (dry) return;
          if (at.kind === 'link') return void F.put(dest, F.make('link', to.user, 0o777, at.data));
          const text = from.on.fs.read(src, from.user);
          // With --link-dest, what has not changed is only a second name for the old file.
          const same = old && F.is(`${old}/${rel}`, 'file') ? F.find(`${old}/${rel}`) : undefined;
          if (same && same.data === text && same.time === at.time) {
            said.pop();
            F.put(dest, same);
            same.links++;
            return;
          }
          sent += n2;
          const f = F.write(dest, text, to.user);
          Object.assign(f, { extra: clone(at).extra, ...(keep.mode ? { mode: at.mode } : {}), ...(keep.time ? { time: at.time } : {}) });
        };
        try {
          walk(from.path, node, top);
        } catch (e) {
          if (!(e instanceof Oops)) throw e;
          x.io.err(`rsync: [Receiver] mkstemp "${to.path}" failed: ${e.message} (13)\nrsync error: some files/attrs were not transferred (see previous errors) (code 23) at main.c(1338) [sender=3.2.7]\n`);
          code = 23;
        }
      }
      if (x.a.some((y) => /^--delete/.test(y)) && F.is(to.path, 'dir') && !code) {
        const gone: string[] = [];
        for (const [p, n] of [...F.all(to.path)].reverse()) {
          const rel = p.slice(to.path.length + 1);
          if (!rel || seen.has(rel) || hidden(rel)) continue;
          // Without a slash at the end, only what is in the folder itself is compared.
          const tops = names.slice(0, -1).filter((y) => !/\/$|^\.$/.test(y)).map((y) => last(y));
          if (tops.length && !tops.some((t) => rel.startsWith(`${t}/`))) continue;
          gone.push(`deleting ${rel}${n.kind === 'dir' ? '/' : ''}`);
          if (!dry) F.drop(p);
        }
        said.unshift(...gone);
      }
    };
    there(to.on, move);
    if (code === 255) return code;
    if (talk) {
      const got = sent + said.length * 38 + 94;
      x.io.out(`${deep ? `${names.slice(0, -1).some((n) => /^[^/]+:/.test(n)) ? 'receiving' : 'sending'} incremental file list\n` : ''}${said.map((l) => `${l}\n`).join('')}\nsent ${got.toLocaleString('en')} bytes  received ${(35 + said.length * 19).toLocaleString('en')} bytes  ${(got * 2).toLocaleString('en')}.00 bytes/sec\ntotal size is ${size.toLocaleString('en')}  speedup is ${(size / got).toFixed(2)}${dry ? ' (DRY RUN)' : ''}\n`);
    }
    return code;
  };
  void sh;
  void parent;
  if (m.wide) ansible(m, T, { connect, there });
}
