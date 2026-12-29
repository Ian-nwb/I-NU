/** What an administrator needs on a server: sudo rules, log rotation, certificates, and small helpers for scripts. */
import { last, Oops, parent, type Inode } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import type { Services } from './services.ts';
import { shellcheck } from './shellcheck.ts';
import { gather, SETTINGS, shown, wrong } from './sshd.ts';
import type { Call, Tool } from './shell.ts';
import type { SystemWorld } from './system.ts';
import { lines, size, when } from './tools.ts';

Object.assign(HELP, {
  visudo: 'visudo - change the rules of sudo, safely\n\n  sudo visudo -f /etc/sudoers.d/deploy\n  sudo visudo -c   check all rules\n  who  where=(as whom)  what\n  deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart shop',
  logrotate: 'logrotate - keep logs from filling the disk\n\n  /etc/logrotate.d/shop    the rules\n  sudo logrotate -d FILE   only pretend\n  sudo logrotate -f FILE   do it now',
  certbot: "certbot - free certificates from Let's Encrypt\n\n  sudo certbot --nginx -d shop.example\n  sudo certbot certificates\n  sudo certbot renew",
  flock: 'flock - only one at a time\n\n  flock -n /tmp/backup.lock ./backup.sh',
  timeout: 'timeout - stop it after some seconds\n\n  timeout 10 ./slow.sh',
  mktemp: 'mktemp - a new empty file with a name that nobody has\n\n  -d  a folder',
  reboot: 'reboot - start the machine again',
  chage: 'chage - how old may a password or an account get?\n\n  -l ben   show\n  -E 2026-12-31 ben   the account ends then',
  sshd: 'sshd - the ssh server\n\n  sudo sshd -t   are the settings right?\n  sudo sshd -T   what counts in the end?',
  install: 'install - copy, and set owner and rights at once\n\n  sudo install -m 755 shop.sh /usr/local/bin/\n  sudo install -d -m 700 -o ben -g ben /home/ben/.ssh\n  -d  a folder   -D  make the folders on the way',
});

interface Rule {
  who: string;
  as: string;
  free: boolean;
  what: string[];
  file: string;
}
/** Three months, as long as a certificate from Let's Encrypt is good. */
const NINETY = 90 * 86400;

export function server(m: Linux, w: SystemWorld & { name: string }, T: Record<string, Tool>, svc: Services): void {
  const { fs, sh } = m;

  /* ------------------------------------------------------------- sudo */

  /** Every rule in /etc/sudoers.d, or what is wrong with the file. */
  const rules = (file: string): Rule[] | string => {
    const out: Rule[] = [];
    for (const [i, l] of lines(fs.read(file)).entries()) {
      const t = l.replace(/(^|\s)#.*$/, '').trim();
      if (!t || /^Defaults\b/.test(t) || /^(User|Cmnd|Host|Runas)_Alias\b/.test(t)) continue;
      const r = /^(%?[\w.-]+)\s+(\S+?)\s*=\s*(?:\(([^)]*)\))?\s*((?:(?:NO)?(?:PASSWD|EXEC|SETENV):\s*)*)(.+)$/.exec(t);
      const what = r?.[5]!.split(/\s*,\s*/);
      const bad = (at: number, long: number, text: string) => `${file}:${i + 1}:${at + 1}: ${text}\n${l}\n${' '.repeat(at)}^${'~'.repeat(Math.max(0, long - 1))}`;
      const open = /^[^()]*\([\w-]*\s+/.exec(l);
      if (open && !/\)/.test(l)) return bad(open[0].length, (/^\S+/.exec(l.slice(open[0].length))?.[0] ?? '').length, 'syntax error');
      if (!r || /^[A-Z_]+:/.test(what![0]!)) return bad(l.length, 1, 'syntax error');
      const short = what!.find((c) => c !== 'ALL' && !/^!?\//.test(c) && !/^[A-Z][A-Z0-9_]*$/.test(c) && c !== 'sudoedit');
      if (short !== undefined) return bad(l.lastIndexOf(short), short.split(' ')[0]!.length, 'expected a fully-qualified path name');
      out.push({ who: r[1]!, as: r[3] ?? 'root', free: /NOPASSWD:/.test(t), what: what!, file });
    }
    return out;
  };
  const mine = (user: string): Rule[] => {
    if (!fs.is('/etc/sudoers.d', 'dir')) return [];
    const g = fs.users.get(user)?.groups ?? [];
    return [...fs.find('/etc/sudoers.d')!.kids].filter(([n, k]) => k.kind === 'file' && !n.includes('.') && !n.endsWith('~')).flatMap(([n]) => {
      const r = rules(`/etc/sudoers.d/${n}`);
      return typeof r === 'string' ? [] : r.filter((x) => x.who === 'ALL' || x.who === user || (x.who.startsWith('%') && g.includes(x.who.slice(1))));
    });
  };
  /** May this user do that? 'all': as administrator, 'yes': there is a rule for it, 'no': there are only others, 'never': none at all. */
  m.may = (user, cmd, args, as) => {
    if (user === 'root' || fs.users.get(user)?.groups.includes('sudo')) return 'all';
    const list = mine(user);
    if (!list.length) return 'never';
    const path = cmd.includes('/') ? cmd : (['/usr/local/bin', '/usr/bin', '/usr/sbin'].map((d) => `${d}/${cmd}`).find((p) => fs.is(p)) ?? `/usr/bin/${cmd}`);
    const line = [path, ...args].join(' ');
    const fits = (c: string) => {
      const [p, ...a] = c.split(/\s+/);
      if (c === 'ALL') return true;
      const re = (t: string) => new RegExp(`^${t.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
      return a.length ? re(c).test(line) : re(p!).test(path);
    };
    return list.some((r) => (r.as === 'ALL' || r.as.split(/[:,\s]+/).includes('ALL') || r.as.split(/[:,\s]+/).includes(as)) && r.what.some(fits)) ? 'yes' : 'no';
  };
  m.rights = (user) => {
    const all = fs.users.get(user)?.groups.includes('sudo');
    const list = mine(user);
    if (!all && !list.length) return `User ${user} is not allowed to run sudo on ${w.name}.\n`;
    return `User ${user} may run the following commands on ${w.name}:\n${all ? '    (ALL : ALL) ALL\n' : ''}${list.map((r) => `    (${r.as}) ${r.free ? 'NOPASSWD: ' : ''}${r.what.join(', ')}\n`).join('')}`;
  };
  T.visudo = (x) => {
    if (x.s.user !== 'root') return x.io.err('visudo: /etc/sudoers: Permission denied\n'), 1;
    const f = x.a.findIndex((a) => /^-c?f$/.test(a));
    const file = f >= 0 ? fs.abs(x.a[f + 1] ?? '', x.s.cwd) : undefined;
    if (x.a.some((a) => /^-\w*c/.test(a))) {
      const all = file ? [file] : ['/etc/sudoers', ...(fs.is('/etc/sudoers.d') ? [...fs.find('/etc/sudoers.d')!.kids.keys()].map((n) => `/etc/sudoers.d/${n}`) : [])];
      for (const p of all) {
        if (p !== '/etc/sudoers' && !fs.is(p, 'file')) return x.io.err(`visudo: ${p}: No such file or directory\n`), 1;
        const r = p === '/etc/sudoers' ? [] : rules(p);
        if (typeof r === 'string') return x.io.err(`${r}\n`), 1;
        x.io.out(`${p}: parsed OK\n`);
      }
      return 0;
    }
    const at = file ?? '/etc/sudoers.d/local';
    sh.open = {
      path: at,
      text: fs.is(at) ? fs.read(at) : '',
      save: (t) => {
        const tmp = `${at}.tmp`;
        fs.mkdirs(parent(at));
        fs.write(tmp, t.endsWith('\n') || !t ? t : `${t}\n`);
        const r = rules(tmp);
        fs.drop(tmp);
        if (typeof r === 'string') return `${r.replaceAll(tmp, at)}\nWhat now? x\nNothing has been changed.\n`;
        fs.write(at, t.endsWith('\n') || !t ? t : `${t}\n`).mode = 0o440;
        return '';
      },
    };
    return 0;
  };
  fs.mkdirs('/etc/sudoers.d');
  if (m.wide) fs.mkdirs('/etc/logrotate.d');

  T.sshd = (x) => {
    if (!/^-[tT]$/.test(x.a[0] ?? '')) return x.io.err('sshd re-exec requires execution with an absolute path\n'), 255;
    if (x.s.user !== 'root') return x.io.err('sshd: no hostkeys available -- exiting.\n'), 1;
    if (!fs.is(SETTINGS)) return x.io.err(`${SETTINGS}: No such file or directory\n`), 1;
    const bad = wrong(fs);
    if (bad) return x.io.err(bad), 255;
    if (x.a[0] === '-T') x.io.out(shown(gather(fs)));
    return 0;
  };

  /* -------------------------------------------------------- logrotate */

  interface Turn {
    files: string[];
    every: number;
    keep: number;
    zip: boolean;
    late: boolean;
    empty: boolean;
    missing: boolean;
    copy: boolean;
    big?: number;
    create?: [number, string, string];
    after: string;
    date: boolean;
  }
  const bytes = (t: string) => parseFloat(t) * ({ k: 1024, M: 1048576, G: 1073741824 }[t.slice(-1)] ?? 1);
  const turns = (file: string, odd: string[]): Turn[] | string => {
    const l = lines(fs.read(file));
    const out: Turn[] = [];
    const base = { every: 7, keep: 0, zip: false, late: false, empty: true, missing: false, copy: false, after: '', date: false };
    let now: Turn | null = null;
    for (let i = 0; i < l.length; i++) {
      const t = l[i]!.replace(/#.*$/, '').trim();
      if (!t) continue;
      if (!now && t.endsWith('{')) {
        now = { ...base, files: t.slice(0, -1).trim().split(/\s+/).map((f) => f.replace(/"/g, '')) };
        continue;
      }
      if (t === '}') {
        if (!now) return `error: ${file}:${i + 1} unexpected }`;
        out.push(now);
        now = null;
        continue;
      }
      if (/^(post|pre|last|first)(rotate|action)$/.test(t)) {
        const body: string[] = [];
        while (++i < l.length && l[i]!.trim() !== 'endscript') body.push(l[i]!);
        if (now && t === 'postrotate') now.after = body.join('\n');
        continue;
      }
      const [k, ...a] = t.split(/\s+/) as [string, ...string[]];
      const to: Partial<Turn> = now ?? base;
      if (k === 'daily' || k === 'weekly' || k === 'monthly' || k === 'yearly') to.every = { daily: 1, weekly: 7, monthly: 30, yearly: 365 }[k];
      else if (k === 'rotate') {
        if (!/^\d+$/.test(a[0] ?? '')) return `error: ${file}:${i + 1} bad rotation count '${a[0] ?? ''}'`;
        to.keep = Number(a[0]);
      } else if (k === 'compress' || k === 'nocompress') to.zip = k === 'compress';
      else if (k === 'delaycompress' || k === 'nodelaycompress') to.late = k === 'delaycompress';
      else if (k === 'notifempty' || k === 'ifempty') to.empty = k === 'ifempty';
      else if (k === 'missingok' || k === 'nomissingok') to.missing = k === 'missingok';
      else if (k === 'copytruncate') to.copy = true;
      else if (k === 'dateext') to.date = true;
      else if (k === 'size' || k === 'maxsize' || k === 'minsize') to.big = bytes(a[0] ?? '0');
      else if (k === 'create') to.create = [parseInt(a[0] ?? '0', 8), a[1] ?? 'root', a[2] ?? 'root'];
      else if (!['su', 'sharedscripts', 'nosharedscripts', 'nocreate', 'include', 'olddir', 'dateformat', 'maxage', 'compresscmd', 'compressext'].includes(k)) odd.push(`error: ${file}:${i + 1} unknown option '${k}' -- ignoring line`);
    }
    if (now) out.push(now);
    return out;
  };
  const STATE = '/var/lib/logrotate/status';
  T.logrotate = (x) => {
    const force = x.a.some((a) => /^-\w*f/.test(a));
    const dry = x.a.some((a) => /^-\w*d/.test(a));
    const loud = dry || x.a.some((a) => /^-\w*v/.test(a));
    const names = x.a.filter((a) => !a.startsWith('-')).map((a) => fs.abs(a, x.s.cwd));
    if (!names.length) return x.io.err('logrotate 3.21.0 - Copyright (C) 1995-2001 Red Hat, Inc.\nUsage: logrotate [-dfv?] <configfile>\n'), 1;
    if (x.s.user !== 'root' && !dry) return x.io.err(`error: error creating stub state file ${STATE}: Permission denied\n`), 3;
    const conf = names.flatMap((n) => (n === '/etc/logrotate.conf' || (fs.is(n, 'dir') && true) ? [...(fs.is('/etc/logrotate.d') ? fs.find('/etc/logrotate.d')!.kids.keys() : [])].map((f) => `/etc/logrotate.d/${f}`) : [n]));
    const known = new Map(lines(fs.is(STATE) ? fs.read(STATE) : '').slice(1).map((l) => /^"([^"]+)" (\d+)-(\d+)-(\d+)-(\d+):(\d+):(\d+)$/.exec(l)).filter((r) => !!r).map((r) => [r[1]!, Date.UTC(+r[2]!, +r[3]! - 1, +r[4]!, +r[5]! - 8, +r[6]!, +r[7]!) / 1000]));
    const say = (t: string) => loud && x.io.err(`${t}\n`);
    if (dry) x.io.err('warning: logrotate in debug mode does nothing except printing debug messages!  Consider using verbose mode (-v) instead if this is not what you want.\n\n');
    for (const c of conf) say(`reading config file ${c}`);
    say(`Reading state from file: ${STATE}`);
    let code = 0;
    for (const c of conf) {
      if (!fs.is(c, 'file')) return x.io.err(`error: cannot stat ${c}: No such file or directory\n`), 3;
      const odd: string[] = [];
      const list = turns(c, odd);
      for (const o of odd) (x.io.err(`${o}\n`), (code = 1));
      if (typeof list !== 'string') say(`\nHandling ${list.length} logs\n`);
      if (typeof list === 'string') {
        x.io.err(`${list}\n`);
        code = 1;
        continue;
      }
      for (const t of list) {
        const found = t.files.flatMap((f) => (/[*?]/.test(f) ? (fs.is(parent(f), 'dir') ? [...fs.find(parent(f))!.kids.keys()].filter((n) => new RegExp(`^${f.slice(parent(f).length + 1).replace(/\./g, '\\.').replace(/\*/g, '.*')}$`).test(n)).map((n) => `${parent(f)}/${n}`) : []) : [f]));
        say(`rotating pattern: ${t.files.join(' ')}  ${force ? 'forced from command line' : t.big ? `${t.big} bytes` : t.every === 7 ? 'weekly' : t.every === 30 ? 'monthly' : t.every === 365 ? 'yearly' : `after ${t.every} days`} (${t.keep || 'no old logs will be kept'}${t.keep ? ' rotations' : ''})\n${t.empty ? 'empty log files are rotated' : 'empty log files are not rotated'}, old logs are removed`);
        let did = false;
        for (const f of found) {
          say(`considering log ${f}`);
          if (!fs.is(f, 'file')) {
            if (!t.missing) (x.io.err(`error: stat of ${f} failed: No such file or directory\n`), (code = 1));
            else say(`  log ${f} does not exist -- skipping`);
            continue;
          }
          const n = fs.find(f)!;
          const last = known.get(f);
          const due = t.big ? size(n) > t.big : last !== undefined && m.time - last >= t.every * 86400;
          say(`  Now: ${when(m.time, '%F %R')}\n  Last rotated at ${when(last ?? m.time - (m.time % 3600), '%F %R')}`);
          if (!t.empty && !size(n)) {
            say('  log does not need rotating (log is empty)');
            continue;
          }
          if (!force && !due) {
            say(`  log does not need rotating (${t.big ? "log size is below the 'size' threshold" : 'log has already been rotated'})`);
            if (last === undefined) known.set(f, m.time);
            continue;
          }
          say('  log needs rotating');
          if (dry) continue;
          const name = (i: number) => (t.date ? `${f}-${when(m.time - (i - 1) * t.every * 86400, '%Y%m%d')}` : `${f}.${i}`);
          const put = (from: string, to: string) => {
            const k = fs.drop(from);
            k.links++;
            fs.put(to, k);
          };
          const zip = (p: string) => {
            const k = fs.find(p)!;
            const z: Inode = Object.assign(fs.make('file', k.user, k.mode, k.data), { group: k.group, time: k.time, extra: { text: k.data, size: Math.round(size(k) / 9) + 20 } });
            fs.drop(p);
            fs.put(`${p}.gz`, z);
          };
          if (t.date) {
            const old = [...fs.find(parent(f))!.kids.keys()].filter((k) => k.startsWith(`${f.split('/').pop()}-`)).sort();
            while (old.length >= Math.max(1, t.keep)) fs.drop(`${parent(f)}/${old.shift()}`);
          } else {
            for (const e of ['', '.gz']) if (fs.is(`${f}.${t.keep}${e}`)) fs.drop(`${f}.${t.keep}${e}`);
            for (let i = t.keep - 1; i > 0; i--) for (const e of ['', '.gz']) if (fs.is(`${f}.${i}${e}`)) put(`${f}.${i}${e}`, `${f}.${i + 1}${e}`);
          }
          if (t.copy) {
            const c2 = Object.assign(fs.make('file', n.user, n.mode, n.data), { group: n.group, extra: n.extra });
            if (t.keep) fs.put(name(1), c2);
            n.data = '';
            n.extra = undefined;
          } else {
            if (t.keep) put(f, name(1));
            else fs.drop(f);
            if (t.create) Object.assign(fs.write(f, ''), { mode: t.create[0], user: t.create[1], group: t.create[2] });
          }
          if (t.zip && t.keep) {
            if (!t.late) zip(name(1));
            else if (fs.is(`${f}.2`, 'file')) zip(`${f}.2`);
          }
          known.set(f, m.time);
          did = true;
        }
        if (did && t.after && !dry) sh.script(t.after, x.s, x.io);
      }
    }
    if (!dry) (fs.mkdirs(parent(STATE)), fs.write(STATE, `logrotate state -- version 2\n${[...known].map(([f, t]) => `"${f}" ${when(t, '%Y-%m-%d-%H:%M:%S').replace(/([-:])0(\d)/g, '$1$2')}\n`).join('')}`));
    return code;
  };

  /* ----------------------------------------------------- certificates */

  const LIVE = '/etc/letsencrypt/live';
  const write = (name: string, names: string[], until: number) => {
    fs.mkdirs(`${LIVE}/${name}`);
    fs.write(`${LIVE}/${name}/fullchain.pem`, `-----BEGIN CERTIFICATE-----\nnames=${names.join(' ')}\nnotAfter=${until}\n-----END CERTIFICATE-----\n`);
    fs.write(`${LIVE}/${name}/privkey.pem`, '-----BEGIN PRIVATE KEY-----\nthis stays on the server, always\n-----END PRIVATE KEY-----\n').mode = 0o600;
  };
  for (const [name, days] of Object.entries(w.certs ?? {})) write(name, [name], Date.UTC(2026, 5, 1, 1, 0, 0) / 1000 + days * 86400);
  const certs = () => (fs.is(LIVE, 'dir') ? [...fs.find(LIVE)!.kids.keys()] : []).map((n) => {
    const t = fs.read(`${LIVE}/${n}/fullchain.pem`);
    return { n, names: /^names=(.*)$/m.exec(t)![1]!.split(' '), until: Number(/^notAfter=(\d+)/m.exec(t)![1]) };
  });
  T.certbot = (x) => {
    const { io } = x;
    if (x.s.user !== 'root') return io.err('The following error was encountered:\n[Errno 13] Permission denied: \'/var/log/letsencrypt/.certbot.lock\'\nEither run as root, or set --config-dir, --work-dir, and --logs-dir to writeable paths.\n'), 1;
    const what = x.a.find((a) => !a.startsWith('-') && !x.a[x.a.indexOf(a) - 1]?.match(/^-(d|m)$/));
    const line = '- - - - - - - - - - - - - - - - - - - -\n';
    if (what === 'certificates') {
      const l = certs();
      if (!l.length) return io.out('No certificates found.\n'), 0;
      io.out(`${line}Found the following certs:\n${l.map((c) => `  Certificate Name: ${c.n}\n    Domains: ${c.names.join(' ')}\n    Expiry Date: ${when(c.until - 28800, '%F %T')}+00:00 (${c.until < m.time ? 'INVALID: EXPIRED' : `VALID: ${Math.floor((c.until - m.time) / 86400)} days`})\n`).join('')}${line}`);
      return 0;
    }
    if (what === 'renew') {
      const dry = x.a.includes('--dry-run');
      const due = certs().filter((c) => dry || x.a.includes('--force-renewal') || c.until - m.time < 30 * 86400);
      const rest = certs().filter((c) => !due.includes(c));
      if (!dry) for (const c of due) write(c.n, c.names, m.time + NINETY);
      if (!due.length) return io.out(`${line}The following certificates are not due for renewal yet:\n${rest.map((c) => `  ${LIVE}/${c.n}/fullchain.pem expires on ${when(c.until, '%F')} (skipped)\n`).join('')}No renewals were attempted.\n${line}`), 0;
      io.out(`${line}Congratulations, all ${dry ? 'simulated ' : ''}renewals succeeded:\n${due.map((c) => `  ${LIVE}/${c.n}/fullchain.pem (success)\n`).join('')}${line}`);
      if (!dry && svc.running('nginx')) T.systemctl!({ ...x, name: 'systemctl', a: ['reload', 'nginx'] });
      return 0;
    }
    const names = x.a.flatMap((a, i) => (x.a[i - 1] === '-d' ? a.split(',') : []));
    if (!names.length) return io.err('certbot: error: no domain given (-d)\n'), 2;
    if (x.a.includes('--nginx')) {
      const hit = fs.is('/etc/nginx/sites-enabled', 'dir') ? [...fs.find('/etc/nginx/sites-enabled')!.kids.keys()].map((f) => `/etc/nginx/sites-enabled/${f}`).find((p) => fs.is(p, 'file') && new RegExp(`server_name[^;]*\\b${names[0]!.replace(/\./g, '\\.')}\\b`).test(fs.read(p))) : undefined;
      if (!hit) return io.err(`Could not automatically find a matching server block for ${names[0]}. Set the \`server_name\` directive to use the Nginx installer.\n`), 1;
      write(names[0]!, names, m.time + NINETY);
      const t = fs.read(hit);
      if (!/listen 443/.test(t))
        fs.write(
          hit,
          `${t.replace(/^(\s*)listen (\[::\]:)?80[^;]*;[^\n]*$/m, `$1listen 443 ssl; # managed by Certbot\n$1ssl_certificate ${LIVE}/${names[0]}/fullchain.pem; # managed by Certbot\n$1ssl_certificate_key ${LIVE}/${names[0]}/privkey.pem; # managed by Certbot`).trimEnd()}\n\nserver {\n    listen 80;\n    server_name ${names.join(' ')};\n    return 301 https://$host$request_uri; # managed by Certbot\n}\n`,
        );
      T.systemctl!({ ...x, name: 'systemctl', a: ['reload', 'nginx'] });
      io.out(`Requesting a certificate for ${names.join(' and ')}\n\nSuccessfully received certificate.\nCertificate is saved at: ${LIVE}/${names[0]}/fullchain.pem\nKey is saved at:         ${LIVE}/${names[0]}/privkey.pem\nThis certificate expires on ${when(m.time + NINETY, '%F')}.\nCertbot has set up a scheduled task to automatically renew this certificate in the background.\n\nDeploying certificate\nSuccessfully deployed certificate for ${names[0]} to ${hit}\nCongratulations! You have successfully enabled HTTPS on https://${names[0]}\n`);
      return 0;
    }
    write(names[0]!, names, m.time + NINETY);
    io.out(`Successfully received certificate.\nCertificate is saved at: ${LIVE}/${names[0]}/fullchain.pem\n`);
    return 0;
  };

  /* ------------------------------------------------------ small helpers */

  T.shellcheck = shellcheck;
  // install: copy, or make a folder, and set owner and rights in the same moment.
  T.install = (x) => {
    const val: Record<string, string> = {};
    const names: string[] = [];
    let dir = false;
    for (let i = 0; i < x.a.length; i++) {
      const a = x.a[i]!;
      if (/^-[mog]$/.test(a)) val[a[1]!] = x.a[++i] ?? '';
      else if (/^-[mog]./.test(a)) val[a[1]!] = a.slice(2);
      else if (/^-\w*d/.test(a)) dir = true;
      else if (/^-D$/.test(a)) val.D = 'yes';
      else if (!a.startsWith('-')) names.push(a);
    }
    if ((val.o || val.g) && x.s.user !== 'root') return x.io.err(`install: cannot change ownership of '${names.at(-1) ?? ''}': Operation not permitted\n`), 1;
    if (val.o && !fs.users.has(val.o)) return x.io.err(`install: invalid user: ‘${val.o}’\n`), 1;
    if (val.g && !fs.groups.has(val.g)) return x.io.err(`install: invalid group: ‘${val.g}’\n`), 1;
    const set = (p: string) => {
      const n = fs.need(p);
      n.mode = parseInt(val.m ?? '755', 8);
      if (val.o) n.user = val.o;
      if (val.g) n.group = val.g;
    };
    if (dir) {
      for (const f of names) {
        const p = fs.abs(f, x.s.cwd);
        if (!fs.is(p)) fs.mkdirs(p, x.s.user);
        set(p);
      }
      return 0;
    }
    if (names.length < 2) return x.io.err(names.length ? `install: missing destination file operand after '${names[0]}'\nTry 'install --help' for more information.\n` : "install: missing file operand\nTry 'install --help' for more information.\n"), 1;
    const to = fs.abs(names.at(-1)!, x.s.cwd);
    for (const f of names.slice(0, -1)) {
      const from = fs.abs(f, x.s.cwd);
      if (!fs.is(from, 'file')) return x.io.err(`install: cannot stat '${f}': No such file or directory\n`), 1;
      const p = fs.is(to, 'dir') ? `${to}/${last(from)}` : to;
      if (val.D) fs.mkdirs(parent(p));
      if (fs.is(p)) fs.drop(p, x.s.user);
      fs.write(p, fs.read(from, x.s.user), x.s.user);
      set(p);
    }
    return 0;
  };
  const locks = new Map<string, number>();
  T.flock = (x) => {
    const wait = x.a.includes('-n') || x.a.includes('--nonblock');
    const rest = x.a.filter((a) => a !== '-n' && a !== '--nonblock');
    const [file, ...cmd] = rest as [string, ...string[]];
    if (!file || !cmd.length) return x.io.err('flock: not enough arguments\n'), 64;
    const p = fs.abs(file, x.s.cwd);
    if ((locks.get(p) ?? 0) > m.time || (w.locked ?? []).includes(p)) {
      if (wait) return 1;
      m.time = Math.max(m.time, locks.get(p) ?? m.time);
    }
    if (!fs.is(p)) fs.write(p, '', x.s.user);
    locks.set(p, Infinity);
    try {
      return cmd[0] === '-c' ? sh.script(cmd[1] ?? '', x.s, x.io) : sh.exec(cmd[0]!, cmd.slice(1), x.s, x.io);
    } finally {
      locks.delete(p);
    }
  };
  T.timeout = (x) => {
    const [n, ...cmd] = x.a.filter((a) => !a.startsWith('-')) as [string, ...string[]];
    const s = parseFloat(n) * ({ m: 60, h: 3600 }[n.slice(-1)] ?? 1);
    if (cmd[0] === 'sleep' && parseFloat(cmd[1] ?? '0') > s) return sh.wait(s), 124;
    return sh.exec(cmd[0] ?? ':', cmd.slice(1), x.s, x.io);
  };
  let temps = 0;
  T.mktemp = (x) => {
    const dir = x.a.some((a) => /^-\w*d/.test(a));
    const p = `/tmp/tmp.${'QxT7vLk2Zp9RmWc4'.slice(temps % 6, (temps % 6) + 8)}${String.fromCharCode(65 + (temps++ % 26))}k`;
    try {
      if (dir) fs.mkdir(p, x.s.user).mode = 0o700;
      else fs.write(p, '', x.s.user).mode = 0o600;
    } catch (e) {
      if (!(e instanceof Oops)) throw e;
      return x.io.err(`mktemp: failed to create ${dir ? 'directory' : 'file'} via template ‘/tmp/tmp.XXXXXXXXXX’: ${e.message}\n`), 1;
    }
    x.io.out(`${p}\n`);
    return 0;
  };
  const ends = new Map<string, string>();
  /** The day on which an account ends, if it has one. 0 or 1 mean 1970. */
  const until = (u: string): number | undefined => (ends.has(u) ? (/^\d{1,5}$/.test(ends.get(u)!) ? Number(ends.get(u)) * 86400 : Date.parse(`${ends.get(u)}T00:00:00+08:00`) / 1000) : undefined);
  m.ended = (u) => (until(u) ?? Infinity) <= m.time;
  T.chage = (x: Call) => {
    const u = x.a[x.a.length - 1] ?? '';
    if (!fs.users.has(u)) return x.io.err(`chage: user '${u}' does not exist in /etc/passwd\n`), 1;
    const e = x.a.indexOf('-E');
    if (x.s.user !== 'root' && (e >= 0 || u !== x.s.user)) return x.io.err('chage: Permission denied.\n'), 1;
    if (e >= 0) {
      const d = x.a[e + 1]!;
      if (d === '-1') ends.delete(u);
      else ends.set(u, d);
      return 0;
    }
    if (x.a.includes('-l')) x.io.out(`Last password change\t\t\t\t: Jun 01, 2026\nPassword expires\t\t\t\t: never\nAccount expires\t\t\t\t\t\t: ${ends.has(u) ? when(until(u)!, '%b %d, %Y') : 'never'}\n`.replace(/\t+/g, ' '));
    return 0;
  };
}
