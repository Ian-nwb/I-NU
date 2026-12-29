/** systemd-analyze security: how much could a service do to the house, if somebody took it over? With the weights of the real one. */
type Get = (key: string) => string[];
const yes = (v?: string) => /^(yes|true|on|1)$/i.test(v ?? '');
/** The groups of rights of root, and how bad each of them is. */
const CAPS: [string, number, RegExp][] = [
  ['SYS_ADMIN', 1500, /^CAP_SYS_ADMIN$/],
  ['SET(UID|GID|PCAP)', 1500, /^CAP_SET(UID|GID|PCAP)$/],
  ['SYS_PTRACE', 1500, /^CAP_SYS_PTRACE$/],
  ['SYS_TIME', 1000, /^CAP_SYS_TIME$/],
  ['NET_ADMIN', 1000, /^CAP_NET_ADMIN$/],
  ['SYS_RAWIO', 1000, /^CAP_SYS_RAWIO$/],
  ['SYS_MODULE', 1000, /^CAP_SYS_MODULE$/],
  ['AUDIT_*', 500, /^CAP_AUDIT_/],
  ['SYSLOG', 500, /^CAP_SYSLOG$/],
  ['SYS_(NICE|RESOURCE)', 500, /^CAP_SYS_(NICE|RESOURCE)$/],
  ['MKNOD', 500, /^CAP_MKNOD$/],
  ['(CHOWN|FSETID|SETFCAP)', 1000, /^CAP_(CHOWN|FSETID|SETFCAP)$/],
  ['(DAC_*|FOWNER|IPC_OWNER)', 1000, /^CAP_(DAC_\w+|FOWNER|IPC_OWNER)$/],
  ['KILL', 500, /^CAP_KILL$/],
  ['NET_(BIND_SERVICE|BROADCAST|RAW)', 500, /^CAP_NET_(BIND_SERVICE|BROADCAST|RAW)$/],
  ['SYS_BOOT', 100, /^CAP_SYS_BOOT$/],
  ['MAC_*', 100, /^CAP_MAC_/],
  ['LINUX_IMMUTABLE', 75, /^CAP_LINUX_IMMUTABLE$/],
  ['IPC_LOCK', 50, /^CAP_IPC_LOCK$/],
  ['SYS_CHROOT', 50, /^CAP_SYS_CHROOT$/],
  ['BLOCK_SUSPEND', 25, /^CAP_BLOCK_SUSPEND$/],
  ['WAKE_ALARM', 25, /^CAP_WAKE_ALARM$/],
  ['LEASE', 25, /^CAP_LEASE$/],
  ['SYS_TTY_CONFIG', 25, /^CAP_SYS_TTY_CONFIG$/],
  ['BPF', 25, /^CAP_BPF$/],
  ['SYS_PACCT', 25, /^CAP_SYS_PACCT$/],
];
/** What @system-service leaves out. */
const CALLS: [string, number][] = [
  ['swap', 1000],
  ['obsolete', 250],
  ['clock', 1000],
  ['cpu-emulation', 250],
  ['debug', 1000],
  ['mount', 1000],
  ['module', 1000],
  ['raw-io', 1000],
  ['reboot', 1000],
  ['privileged', 700],
  ['resources', 700],
];
const SPACES: [string, number][] = [
  ['user', 1500],
  ['mnt', 500],
  ['ipc', 500],
  ['pid', 500],
  ['cgroup', 500],
  ['uts', 100],
  ['net', 500],
];
const NETS: [string, number, RegExp][] = [
  ['AF_(INET|INET6)', 1500, /^AF_INET6?$/],
  ['AF_UNIX', 25, /^AF_UNIX$/],
  ['AF_NETLINK', 200, /^AF_NETLINK$/],
  ['AF_PACKET', 1000, /^AF_PACKET$/],
];
export interface Point {
  name: string;
  weight: number;
  /** 0: closed, 1: open. */
  open: number;
}
export function points(get: Get): Point[] {
  const last = (k: string) => get(k).at(-1);
  const out: Point[] = [];
  const add = (name: string, weight: number, open: number | boolean) => void out.push({ name, weight, open: Number(open) });
  const user = last('User');
  const own = yes(last('DynamicUser'));
  const nobody = user && user !== 'root' && user !== '0';
  add('User=/DynamicUser=', 2000, own || nobody ? (user === 'nobody' ? 0.9 : 0) : 1);
  const caps = get('CapabilityBoundingSet');
  /** What is left of the rights of root. */
  const left = (re: RegExp): boolean => {
    if (!caps.length) return true;
    let on = false;
    let all = false;
    for (const v of caps) {
      const not = v.startsWith('~');
      const words = v.replace(/^~/, '').split(/\s+/).filter(Boolean);
      if (!words.length) (on = not), (all = not);
      else if (not) {
        if (caps[0] === v) all = on = true;
        if (words.some((w) => re.test(w))) on = false;
      } else if (words.some((w) => re.test(w))) on = true;
    }
    return on || (all && on);
  };
  const devices = yes(last('PrivateDevices'));
  // Some locks take away a right of root as well.
  const gone = (n: string) => (n === 'SYS_MODULE' && yes(last('ProtectKernelModules'))) || (n === 'SYSLOG' && yes(last('ProtectKernelLogs'))) || (/^SYS_TIME$|^WAKE_ALARM$/.test(n) && yes(last('ProtectClock'))) || (/^MKNOD$|^SYS_RAWIO$/.test(n) && devices);
  for (const [n, weight, re] of CAPS) add(`CapabilityBoundingSet=~CAP_${n}`, weight, left(re) && !gone(n));
  add('NoNewPrivileges=', 1000, !yes(last('NoNewPrivileges')) && !own);
  const sys = last('ProtectSystem');
  add('ProtectSystem=', 1000, own || sys === 'strict' ? 0 : sys === 'full' ? 0.3 : yes(sys) ? 0.5 : 1);
  const home = last('ProtectHome');
  add('ProtectHome=', 1000, yes(home) ? 0 : home === 'tmpfs' ? 0.1 : home === 'read-only' || own ? 0.5 : 1);
  add('PrivateTmp=', 1000, !yes(last('PrivateTmp')) && !own);
  add('PrivateDevices=', 1000, !devices);
  add('PrivateNetwork=', 2500, !yes(last('PrivateNetwork')));
  add('PrivateUsers=', 1000, !yes(last('PrivateUsers')));
  add('PrivateMounts=', 1000, false);
  for (const k of ['ProtectControlGroups', 'ProtectKernelModules', 'ProtectKernelTunables', 'ProtectKernelLogs', 'ProtectClock']) add(`${k}=`, 1000, !yes(last(k)));
  add('ProtectHostname=', 50, !yes(last('ProtectHostname')));
  add('RestrictSUIDSGID=', 1000, !yes(last('RestrictSUIDSGID')) && !own);
  add('RestrictRealtime=', 500, !yes(last('RestrictRealtime')));
  add('LockPersonality=', 100, !yes(last('LockPersonality')));
  add('MemoryDenyWriteExecute=', 100, !yes(last('MemoryDenyWriteExecute')));
  // For root, these two do not count at all.
  if (own || nobody) {
    add('RemoveIPC=', 100, !yes(last('RemoveIPC')) && !own);
    add('SupplementaryGroups=', 200, last('SupplementaryGroups') ? 1 : 0);
  }
  add('RootDirectory=/RootImage=', 200, !last('RootDirectory'));
  const mask = last('UMask');
  const open2 = parseInt(mask ?? '22', 8);
  add('UMask=', 100, !(open2 & 0o2) ? 1 : !(open2 & 0o4) ? 0.5 : !(open2 & 0o20) ? 0.2 : !(open2 & 0o40) ? 0.1 : 0);
  const proc = last('ProtectProc');
  add('ProtectProc=', 1000, proc === 'ptraceable' ? 0 : proc === 'invisible' ? 0 : proc === 'noaccess' ? 1 / 3 : 1);
  add('ProcSubset=', 10, last('ProcSubset') !== 'pid');
  add('KeyringMode=', 1000, false);
  add('NotifyAccess=', 1000, false);
  add('Delegate=', 100, false);
  add('AmbientCapabilities=', 500, !!last('AmbientCapabilities'));
  add('DeviceAllow=', 1000, last('DevicePolicy') !== 'closed' && !devices ? 1 : yes(last('ProtectClock')) ? 0.5 : 0);
  add('IPAddressDeny=', 1000, last('IPAddressDeny') === 'any' ? (last('IPAddressAllow') ? (/^(localhost|127\.\S+|::1)$/.test(last('IPAddressAllow')!) ? 0.2 : 0.5) : 0) : 1);
  add('SystemCallArchitectures=', 1000, last('SystemCallArchitectures') === 'native' ? 0 : last('SystemCallArchitectures') ? 0.8 : 1);
  const calls = get('SystemCallFilter').join(' ');
  for (const [n, weight] of CALLS) add(`SystemCallFilter=~@${n}`, weight, calls.includes('@system-service') ? (/^(privileged|resources)$/.test(n) && !new RegExp(`~[^~]*@${n}`).test(calls) ? 0.9 : 0) : !new RegExp(`~[^~]*@${n}`).test(calls));
  const spaces = last('RestrictNamespaces');
  for (const [n, weight] of SPACES) add(`RestrictNamespaces=~${n}`, weight, yes(spaces) || own ? own && !yes(spaces) : spaces?.startsWith('~') ? !spaces.includes(n) : spaces ? spaces.includes(n) : true);
  const nets = last('RestrictAddressFamilies');
  const list = nets?.replace(/^~/, '').split(/\s+/).filter(Boolean) ?? [];
  const open = (re: RegExp) => (nets === undefined ? true : nets.startsWith('~') ? !list.some((x) => re.test(x)) : nets === 'none' ? false : list.some((x) => re.test(x)));
  for (const [n, weight, re] of NETS) add(`RestrictAddressFamilies=~${n}`, weight, open(re));
  add('RestrictAddressFamilies=~…', 1250, nets === undefined || nets.startsWith('~') || list.some((x) => !NETS.some(([, , re]) => re.test(x))));
  return out;
}
export function total(p: Point[]): number {
  const all = p.reduce((a, x) => a + x.weight, 0);
  return Math.ceil((p.reduce((a, x) => a + x.weight * x.open, 0) * 100) / all) / 10;
}
export const word = (n: number): string => (n >= 10 ? 'DANGEROUS 😨' : n >= 9 ? 'UNSAFE 😨' : n >= 7 ? 'EXPOSED 🙁' : n >= 5 ? 'MEDIUM 😐' : n >= 1 ? 'OK 🙂' : 'PERFECT 😀');

/** What stands on the screen. The real one has 81 lines, this one puts those together that belong together. */
export function report(name: string, get: Get): string {
  const p = points(get);
  const all = p.reduce((a, x) => a + x.weight, 0);
  const rows = new Map<string, [bad: number, open: boolean]>();
  for (const x of p) {
    const k = x.name.replace(/=~.*$/, '=');
    const [bad, open] = rows.get(k) ?? [0, false];
    rows.set(k, [bad + x.weight * x.open, open || x.open > 0]);
  }
  const lines = [...rows].filter(([k]) => !/^(PrivateMounts|KeyringMode|NotifyAccess|Delegate|AmbientCapabilities|SupplementaryGroups|RootDirectory.*|ProcSubset)=$/.test(k)).sort((a, b) => b[1][0] - a[1][0]);
  return `  ${'NAME'.padEnd(26)} EXPOSURE\n${lines.map(([k, [bad, open]]) => `${open ? '✗' : '✓'} ${k.padEnd(26)}${open ? `${(Math.ceil((bad * 100) / all) / 10).toFixed(1).padStart(9)}` : ''}\n`).join('')}\n→ Overall exposure level for ${name}.service: ${total(p).toFixed(1)} ${word(total(p))}\n`;
}
