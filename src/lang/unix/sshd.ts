/** The settings of the ssh server: more than one file, the first word counts, and `sshd -T` shows what is left of them. */
import type { Files } from './files.ts';
import { lines } from './tools.ts';

export const SETTINGS = '/etc/ssh/sshd_config';
const KNOWN = 'Port ListenAddress AddressFamily PermitRootLogin PubkeyAuthentication PasswordAuthentication KbdInteractiveAuthentication ChallengeResponseAuthentication UsePAM X11Forwarding PrintMotd PrintLastLog AcceptEnv Subsystem AllowUsers AllowGroups DenyUsers DenyGroups MaxAuthTries MaxSessions MaxStartups LoginGraceTime ClientAliveInterval ClientAliveCountMax AuthorizedKeysFile PermitEmptyPasswords Banner Include HostKey LogLevel SyslogFacility AllowTcpForwarding AllowAgentForwarding GatewayPorts StrictModes ChrootDirectory ForceCommand UseDNS Match'.toLowerCase().split(' ');
const YESNO = /^(PasswordAuthentication|PubkeyAuthentication|KbdInteractiveAuthentication|X11Forwarding|UsePAM|PermitEmptyPasswords|StrictModes|UseDNS|PrintMotd)$/i;
/** What counts if nothing is written, in the order in which the real one prints it. */
const USUAL: [string, string][] = [
  ['port', '22'],
  ['usepam', 'no'],
  ['logingracetime', '120'],
  ['maxauthtries', '6'],
  ['maxsessions', '10'],
  ['clientaliveinterval', '0'],
  ['clientalivecountmax', '3'],
  ['permitrootlogin', 'without-password'],
  ['pubkeyauthentication', 'yes'],
  ['passwordauthentication', 'yes'],
  ['kbdinteractiveauthentication', 'yes'],
  ['printmotd', 'yes'],
  ['x11forwarding', 'no'],
  ['strictmodes', 'yes'],
  ['permitemptypasswords', 'no'],
  ['allowtcpforwarding', 'yes'],
  ['usedns', 'no'],
  ['loglevel', 'INFO'],
];
interface Line {
  file: string;
  n: number;
  key: string;
  rest: string;
}
/** All lines that count, with those of the folder sshd_config.d in the place of the Include. */
export function gather(fs: Files, file = SETTINGS, deep = 0): Line[] {
  if (!fs.is(file, 'file') || deep > 4) return [];
  return lines(fs.read(file)).flatMap((l, i): Line[] => {
    const t = l.trim();
    if (!t || t.startsWith('#')) return [];
    const [, key = '', rest = ''] = /^(\S+?)(?:\s*=\s*|\s+|$)(.*)$/.exec(t)!;
    if (!/^include$/i.test(key)) return [{ file, n: i + 1, key: key.toLowerCase(), rest: rest.replace(/^"|"$/g, '').trim() }];
    const at = rest.startsWith('/') ? rest : `/etc/ssh/${rest}`;
    const dir = at.replace(/\/[^/]*$/, '');
    const like = new RegExp(`^${at.split('/').pop()!.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
    if (!fs.is(dir, 'dir')) return [];
    return [...fs.find(dir)!.kids.keys()].filter((k) => like.test(k) && fs.is(`${dir}/${k}`, 'file')).sort().flatMap((k) => gather(fs, `${dir}/${k}`, deep + 1));
  });
}
/** Is there a mistake in it? In the words of the real one. */
export function wrong(fs: Files): string | undefined {
  let bad = 0;
  let out = '';
  let last = SETTINGS;
  for (const l of gather(fs)) {
    if (l.file !== last && bad) break;
    last = l.file;
    if (!KNOWN.includes(l.key)) {
      const name = lines(fs.read(l.file))[l.n - 1]!.trim().split(/[\s=]+/)[0]!;
      out += `${l.file}: line ${l.n}: Bad configuration option: ${name}\n`;
      bad++;
    } else if (!l.rest) return `${out}${l.file} line ${l.n}: no argument after keyword "${lines(fs.read(l.file))[l.n - 1]!.trim().split(/[\s=]+/)[0]!}"\n`;
    else if (YESNO.test(l.key) && !/^(yes|no)$/i.test(l.rest)) return `${out}${l.file} line ${l.n}: unsupported option "${l.rest.split(/\s+/)[0]}".\n`;
    else if (l.key === 'permitrootlogin' && !/^(yes|no|prohibit-password|without-password|forced-commands-only)$/i.test(l.rest)) return `${out}${l.file} line ${l.n}: unsupported option "${l.rest.split(/\s+/)[0]}".\n`;
    else if (l.key === 'port' && !/^\d+$/.test(l.rest)) return `${out}${l.file} line ${l.n}: Badly formatted port number.\n`;
  }
  return bad ? `${out}${last}: terminating, ${bad} bad configuration options\n` : undefined;
}
export type Rules = Map<string, string[]>;
/** What counts for this user: the first word that is said about something. */
export function rulesFor(all: Line[], user?: string, groups: string[] = []): Rules {
  const out: Rules = new Map();
  let on = true;
  for (const l of all) {
    if (l.key === 'match') {
      const [what = '', whom = ''] = l.rest.split(/\s+/);
      const list = whom.split(',');
      on = /^all$/i.test(what) || (user !== undefined && (/^user$/i.test(what) ? list.includes(user) : /^group$/i.test(what) ? list.some((g) => groups.includes(g)) : false));
      continue;
    }
    if (!on) continue;
    const list = /^(allow|deny)(users|groups)$/.test(l.key);
    if (list) out.set(l.key, [...(out.get(l.key) ?? []), ...l.rest.split(/\s+/)]);
    else if (!out.has(l.key)) out.set(l.key, [l.rest]);
  }
  return out;
}
/** sshd -T */
export function shown(all: Line[]): string {
  const r = rulesFor(all);
  const say = (k: string, v: string) => (k === 'permitrootlogin' && v === 'prohibit-password' ? 'without-password' : v);
  const list = ['allowusers', 'denyusers', 'allowgroups', 'denygroups'].flatMap((k) => (r.get(k) ?? []).map((v) => `${k} ${v}\n`));
  return `${USUAL.map(([k, v]) => `${k} ${say(k, r.get(k)?.[0]?.replace(/^(yes|no)$/i, (x) => x.toLowerCase()) ?? v)}\n`).join('')}${list.join('')}`;
}
