/**
 * The command line of a switch and a router, small, but with the behavior that matters: modes, abbreviations, the
 * question mark, `no`, and `show` commands that tell the truth about what was typed.
 * It knows one device. What stands around it (neighbors with OSPF, computers that answer a ping) is given from outside.
 */
export interface Near {
  /** Its address on the shared network, its router ID, its area, and the networks behind it. */
  ip: string;
  id: string;
  area: number;
  nets: string[];
}
export interface World {
  kind: 'switch' | 'router';
  name: string;
  /** Names of the ports, like Fa0/1. If nothing is said: a switch with 8 ports and one uplink, a router with two. */
  ports?: string[];
  near?: Near[];
  /** Computers that answer. */
  hosts?: string[];
}
interface Port {
  name: string;
  on: boolean;
  note: string;
  mode: 'access' | 'trunk';
  vlan: number;
  native: number;
  allowed: string;
  ip: string;
  mask: string;
  aclIn: string;
  aclOut: string;
  nat: string;
  tag: number;
  group: number;
  how: string;
  fast: boolean;
  guard: boolean;
  helper: string;
  cost: number;
  secure: string[];
}
type Rule = { n: number; ok: boolean; proto: string; from: string; to: string; port: string };
type Mode = 'user' | 'priv' | 'conf' | 'if' | 'vlan' | 'router' | 'line' | 'acl' | 'dhcp';

const SIGN: Record<Mode, string> = { user: '>', priv: '#', conf: '(config)#', if: '(config-if)#', vlan: '(config-vlan)#', router: '(config-router)#', line: '(config-line)#', acl: '(config-ext-nacl)#', dhcp: '(dhcp-config)#' };
const LONG: [RegExp, string, string][] = [
  [/^(f|fa|fas\w*|fastethernet)$/, 'Fa', 'FastEthernet'],
  [/^(g|gi|gig\w*|gigabitethernet)$/, 'Gi', 'GigabitEthernet'],
  [/^(vl|vlan)$/, 'Vl', 'Vlan'],
  [/^(po|port-channel)$/, 'Po', 'Port-channel'],
];
/** 'fastethernet0/1', 'f0/1' and 'fa0/1' are all 'Fa0/1'. */
export function portName(text: string): string | null {
  const m = /^([a-z-]+)\s*(\d[\d/.]*)$/i.exec(text.trim());
  const k = m && LONG.find(([r]) => r.test(m[1]!.toLowerCase()));
  return k ? k[1] + m![2] : null;
}
const full = (short: string): string => short.replace(/^[A-Z][a-z]/, (x) => LONG.find(([, s]) => s === x)?.[2] ?? x);

const num = (ip: string): number => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0);
const text = (n: number): string => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
const isIp = (s: string): boolean => /^\d{1,3}(\.\d{1,3}){3}$/.test(s) && s.split('.').every((x) => Number(x) < 256);
/** 255.255.255.0 is 24. Null if it is no mask. */
const bits = (mask: string): number | null => {
  const b = mask.split('.').map((x) => Number(x).toString(2).padStart(8, '0')).join('');
  return isIp(mask) && /^1*0*$/.test(b) ? b.replace(/0/g, '').length : null;
};
const netOf = (ip: string, len: number): string => text(Math.floor(num(ip) / 2 ** (32 - len)) * 2 ** (32 - len));
const inside = (ip: string, net: string, len: number): boolean => netOf(ip, len) === netOf(net, len);
/** Does an address fit to a network with a wildcard, where 1 means: does not matter? */
const wild = (ip: string, net: string, w: string): boolean => [0, 1, 2, 3].every((i) => {
  const [a, b, c] = [ip, net, w].map((x) => Number(x.split('.')[i]));
  return (a! | c!) === (b! | c!);
});

const HELP: Record<string, string> = {
  enable: 'More rights',
  disable: 'Fewer rights',
  configure: 'Change the device',
  terminal: 'From this keyboard',
  show: 'Look at something',
  ping: 'Is it there?',
  exit: 'One level up',
  end: 'Back to the beginning',
  copy: 'Copy a file',
  write: 'Save',
  hostname: 'Name of this device',
  vlan: 'A virtual LAN',
  interface: 'Choose a port',
  range: 'Several ports at once',
  ip: 'Addresses, routes, NAT',
  router: 'Routing protocols',
  no: 'Take a command back',
  description: 'A note for humans',
  switchport: 'What this port does',
  shutdown: 'Switch the port off',
  name: 'A name for it',
  access: 'One device, one VLAN',
  trunk: 'For many VLANs',
  brief: 'Short version',
  route: 'The way to a network',
  'running-config': 'What is active now',
  'startup-config': 'Loaded at the start',
  'spanning-tree': 'Protection from loops',
  permit: 'Let through',
  deny: 'Block',
  'access-list': 'Rules for traffic',
};

interface Rule0 {
  modes: Mode[];
  words: string[];
  do: (a: string[], no: boolean) => string | void;
  /** May stand behind `no`. */
  no?: boolean;
  only?: 'switch' | 'router';
}

export class Ios {
  mode: Mode = 'user';
  name: string;
  saved = false;
  private vlans = new Map<number, string>([[1, 'default']]);
  private ports = new Map<string, Port>();
  private routes: { net: string; mask: string; via: string; ad: number }[] = [];
  private ospf: { id: number; rid: string; nets: { net: string; w: string; area: number }[]; quiet: string[]; share: boolean } | null = null;
  private acls = new Map<string, Rule[]>();
  private nat: string[] = [];
  private pools = new Map<string, { net: string; mask: string; gw: string; dns: string }>();
  private keep: string[] = [];
  private lines = new Map<string, string[]>();
  private stp = new Map<number, number>();
  private extra: string[] = [];
  private secret = '';
  private routing: boolean;
  private at: string[] = [];
  private here = '';
  private rules: Rule0[];

  constructor(private world: World) {
    this.name = world.name;
    this.routing = world.kind === 'router';
    const list = world.ports ?? (world.kind === 'switch' ? ['Fa0/1', 'Fa0/2', 'Fa0/3', 'Fa0/4', 'Fa0/5', 'Fa0/6', 'Fa0/7', 'Fa0/8', 'Gi0/1'] : ['Gi0/0', 'Gi0/1']);
    for (const p of list) this.port(p, world.kind === 'switch');
    this.rules = this.grammar();
  }

  get prompt(): string {
    const sign = this.mode === 'if' && this.at.length > 1 ? '(config-if-range)#' : this.mode === 'if' && this.at[0]?.includes('.') ? '(config-subif)#' : SIGN[this.mode];
    return this.name + sign;
  }

  private port(name: string, on: boolean): Port {
    const old = this.ports.get(name);
    if (old) return old;
    const p: Port = { name, on, note: '', mode: 'access', vlan: 1, native: 1, allowed: 'all', ip: '', mask: '', aclIn: '', aclOut: '', nat: '', tag: 0, group: 0, how: '', fast: false, guard: false, helper: '', cost: 0, secure: [] };
    this.ports.set(name, p);
    return p;
  }

  /* ------------------------------------------------------------ what it understands */

  private grammar(): Rule0[] {
    const all: Rule0[] = [];
    const add = (modes: Mode | Mode[], words: string, f: Rule0['do'], more: { no?: boolean; only?: Rule0['only'] } = {}) => all.push({ modes: [modes].flat(), words: words.split(' '), do: f, ...more });
    const each = (f: (p: Port) => void) => this.at.forEach((n) => f(this.port(n, true)));
    const sub: Mode[] = ['conf', 'if', 'vlan', 'router', 'line', 'acl', 'dhcp'];
    const sw = { only: 'switch' as const };
    const ro = { only: 'router' as const };

    add('user', 'enable', () => void (this.mode = 'priv'));
    add('priv', 'disable', () => void (this.mode = 'user'));
    add('priv', 'configure terminal', () => ((this.mode = 'conf'), 'Enter configuration commands, one per line. End with end.'));
    add('user', 'exit', () => 'Goodbye. (Here you stay connected.)');
    add('priv', 'exit', () => void (this.mode = 'user'));
    add('conf', 'exit', () => void (this.mode = 'priv'));
    add(sub.slice(1), 'exit', () => void (this.mode = 'conf'));
    add(sub, 'end', () => void (this.mode = 'priv'));
    const save = () => ((this.saved = true), 'Building configuration...\n[OK]');
    add('priv', 'copy running-config startup-config', save);
    add('priv', 'write memory', save);
    add('priv', 'write', save);
    add(['user', 'priv'], 'ping <ip>', ([ip]) => this.ping(ip!));

    const show = (what: string, f: (a: string[]) => string, more: { only?: Rule0['only'] } = {}) => add(['user', 'priv'], `show ${what}`, f, more);
    show('running-config', () => this.config().join('\n'));
    show('startup-config', () => (this.saved ? this.config().join('\n') : 'startup-config is not present'));
    show('vlan brief', () => this.showVlan(), sw);
    show('vlan', () => this.showVlan(), sw);
    show('interfaces trunk', () => this.showTrunk(), sw);
    show('interfaces status', () => this.showStatus(), sw);
    show('mac address-table', () => 'Vlan  Mac Address     Type     Ports\n----  --------------  -------  -----\n(nobody has said anything yet)', sw);
    show('spanning-tree vlan <num>', ([n]) => this.showTree(Number(n)), sw);
    show('etherchannel summary', () => this.showChannels(), sw);
    show('ip interface brief', () => this.showIp());
    show('ip route', () => this.showRoutes());
    show('access-lists', () => this.showAcls());
    show('ip access-lists', () => this.showAcls());
    show('ip ospf neighbor', () => this.showNear(), ro);
    show('ip nat translations', () => (this.nat.length ? this.nat.filter((x) => x.includes('static')).map((x) => x.replace('ip nat inside source ', '')).join('\n') || 'No traffic yet, so the table is empty.' : 'No translation is configured.'), ro);
    show('ip dhcp pool', () => [...this.pools].map(([n, p]) => `Pool ${n}\n  Network ${p.net} ${p.mask}\n  Gateway ${p.gw || '-'}`).join('\n') || 'No pools.');
    show('version', () => 'Small IOS, for learning\nuptime is as long as you sit here');
    show('clock', () => '*13:37:00.000 UTC Sat Dec 26 2026');

    add('conf', 'hostname <word>', ([n]) => void (this.name = n!));
    add('conf', 'enable secret <rest>', ([s]) => void (this.secret = s!), { no: true });
    add('conf', 'enable password <rest>', () => 'Accepted, but anybody can read it in the configuration. Take: enable secret');
    add('conf', 'vlan <num>', ([n], no) => {
      const v = Number(n);
      if (v < 1 || v > 4094) return '% Bad VLAN: 1 to 4094';
      if (no) return void (v === 1 ? 0 : this.vlans.delete(v));
      if (!this.vlans.has(v)) this.vlans.set(v, `VLAN${String(v).padStart(4, '0')}`);
      this.here = String(v);
      this.mode = 'vlan';
    }, { no: true, ...sw });
    add('vlan', 'name <word>', ([n]) => void this.vlans.set(Number(this.here), n!));
    add('conf', 'interface range <rest>', ([r]) => {
      const names = r!.split(',').flatMap((part) => {
        const m = /^\s*([a-z-]+\s*[\d/]*?)(\d+)\s*-\s*(?:[a-z-]+\s*[\d/]*\/)?(\d+)\s*$/i.exec(part);
        if (!m) return [portName(part)];
        return Array.from({ length: Math.max(0, Number(m[3]) - Number(m[2]) + 1) }, (_, i) => portName(m[1]! + (Number(m[2]) + i)));
      });
      if (!names.length || names.some((n) => !n || !this.ports.has(n))) return '% Invalid port in the range. Like this: interface range fa0/1 - 4';
      this.at = names as string[];
      this.mode = 'if';
    });
    add('conf', 'interface <port>', ([p], no) => {
      const n = portName(p!)!;
      const base = n.split('.')[0]!;
      if (no) return void (n !== base && this.ports.delete(n));
      if (n.startsWith('Vl') || n.startsWith('Po')) this.port(n, false);
      else if (n !== base && this.world.kind === 'router' && this.ports.has(base)) this.port(n, true);
      if (!this.ports.has(n)) return `% There is no ${n} on this device.`;
      this.at = [n];
      this.mode = 'if';
    }, { no: true });
    add('if', 'description <rest>', ([t], no) => each((p) => void (p.note = no ? '' : t!)), { no: true });
    add('if', 'shutdown', (_, no) => {
      each((p) => void (p.on = no));
      return this.at.map((n) => `%LINK: Interface ${full(n)}, changed state to ${no ? 'up' : 'administratively down'}`).slice(0, 3).join('\n');
    }, { no: true });
    add('if', 'switchport mode access', () => each((p) => void (p.mode = 'access')), sw);
    add('if', 'switchport mode trunk', () => each((p) => void (p.mode = 'trunk')), sw);
    add('if', 'switchport access vlan <num>', ([v], no) => {
      const n = no ? 1 : Number(v);
      const fresh = !this.vlans.has(n);
      if (fresh) this.vlans.set(n, `VLAN${String(n).padStart(4, '0')}`);
      each((p) => void (p.vlan = n));
      return fresh ? `% Access VLAN does not exist. Creating vlan ${n}` : undefined;
    }, { no: true, ...sw });
    add('if', 'switchport trunk native vlan <num>', ([v]) => each((p) => void (p.native = Number(v))), sw);
    add('if', 'switchport trunk allowed vlan <list>', ([v]) => each((p) => void (p.allowed = v!)), sw);
    add('if', 'switchport trunk allowed vlan add <list>', ([v]) => each((p) => void (p.allowed = p.allowed === 'all' ? 'all' : `${p.allowed},${v}`)), sw);
    add('if', 'switchport nonegotiate', () => undefined, sw);
    add('if', 'switchport trunk encapsulation dot1q', () => undefined, sw);
    add('if', 'switchport port-security', () => each((p) => void p.secure.push('')), sw);
    add('if', 'switchport port-security <rest>', ([r]) => each((p) => void p.secure.push(r!)), sw);
    add('if', 'spanning-tree portfast', (_, no) => each((p) => void (p.fast = !no)), { no: true, ...sw });
    add('if', 'spanning-tree bpduguard enable', () => each((p) => void (p.guard = true)), sw);
    add('if', 'channel-group <num> mode <word>', ([n, how]) => {
      if (!/^(active|passive|on|desirable|auto)$/.test(how!)) return '% mode is active, passive or on';
      each((p) => ((p.group = Number(n)), (p.how = how!)));
      this.port(`Po${n}`, true);
      return `Creating a port-channel interface Port-channel ${n}`;
    }, sw);
    add('if', 'ip address <ip> <mask>', ([ip, mask], no) => {
      if (this.world.kind === 'switch' && !this.at[0]!.startsWith('Vl')) return '% A port of a switch has no address. Take: interface vlan 1';
      if (this.at[0]!.includes('.') && !this.port(this.at[0]!, true).tag) return '% First: encapsulation dot1Q and the VLAN';
      each((p) => ((p.ip = no ? '' : ip!), (p.mask = no ? '' : mask!)));
    }, { no: true });
    add('if', 'ip address', (_, no) => (no ? each((p) => ((p.ip = ''), (p.mask = ''))) : '% Incomplete command.'), { no: true });
    add('if', 'encapsulation dot1q <num>', ([n]) => (this.at[0]!.includes('.') ? each((p) => void (p.tag = Number(n))) : '% Only on a subinterface, like Gi0/0.10'), ro);
    add('if', 'ip access-group <word> in', ([n], no) => each((p) => void (p.aclIn = no ? '' : n!)), { no: true });
    add('if', 'ip access-group <word> out', ([n], no) => each((p) => void (p.aclOut = no ? '' : n!)), { no: true });
    add('if', 'ip nat inside', () => each((p) => void (p.nat = 'inside')), ro);
    add('if', 'ip nat outside', () => each((p) => void (p.nat = 'outside')), ro);
    add('if', 'ip helper-address <ip>', ([ip]) => each((p) => void (p.helper = ip!)));
    add('if', 'ip ospf cost <num>', ([n]) => each((p) => void (p.cost = Number(n))), ro);
    add('if', 'ip ospf <num> area <num>', ([id, area]) => {
      this.ospf ??= { id: Number(id), rid: '', nets: [], quiet: [], share: false };
      const before = this.met().length;
      each((p) => void (p.ip && this.ospf!.nets.push({ net: p.ip, w: '0.0.0.0', area: Number(area) })));
      const met = this.met();
      return met.length > before ? met.slice(before).map((x) => `%OSPF-5-ADJCHG: Process ${this.ospf!.id}, Nbr ${x.id}, LOADING to FULL`).join('\n') : undefined;
    }, ro);
    add('conf', 'ip routing', (_, no) => void (this.routing = !no), { no: true });
    add('conf', 'ip route <ip> <mask> <ip>', ([net, mask, via], no) => {
      if (netOf(net!, bits(mask!)!) !== net) return '% Inconsistent address and mask';
      this.routes = this.routes.filter((r) => !(r.net === net && r.mask === mask && r.via === via));
      if (!no) this.routes.push({ net: net!, mask: mask!, via: via!, ad: 1 });
    }, { no: true });
    add('conf', 'ip route <ip> <mask> <ip> <num>', ([net, mask, via, ad]) => void this.routes.push({ net: net!, mask: mask!, via: via!, ad: Number(ad) }));
    add('conf', 'ip default-gateway <ip>', ([ip]) => void this.extra.push(`ip default-gateway ${ip}`), sw);
    add('conf', 'ip domain-name <word>', ([d]) => void this.extra.push(`ip domain-name ${d}`));
    add('conf', 'ip domain-lookup', (_, no) => void (no && this.extra.push('no ip domain-lookup')), { no: true });
    add('conf', 'service password-encryption', () => void this.extra.push('service password-encryption'));
    add('conf', 'username <word> secret <rest>', ([u]) => void this.extra.push(`username ${u} secret 9 $9$...`));
    add('conf', 'banner motd <rest>', ([t]) => void this.extra.push(`banner motd ${t}`));
    add('conf', 'crypto key generate rsa', () => (this.extra.some((x) => x.startsWith('ip domain-name')) ? (this.extra.push('! RSA keys, 2048 bits'), '% Generating 2048 bit RSA keys\n[OK]') : '% Please define a domain-name first.'));
    add('conf', 'spanning-tree vlan <num> root primary', ([v]) => void this.stp.set(Number(v), 24576), sw);
    add('conf', 'spanning-tree vlan <num> root secondary', ([v]) => void this.stp.set(Number(v), 28672), sw);
    add('conf', 'spanning-tree vlan <num> priority <num>', ([v, p]) => (Number(p) % 4096 ? '% Bridge Priority must be in increments of 4096.' : void this.stp.set(Number(v), Number(p))), sw);
    add('conf', 'spanning-tree mode <word>', ([m]) => (/^(pvst|rapid-pvst|mst)$/.test(m!) ? void this.extra.push(`spanning-tree mode ${m}`) : '% pvst, rapid-pvst or mst'), sw);
    add('conf', 'line <word> <rest>', ([w, n]) => {
      const kind = 'console'.startsWith(w!) ? 'con' : 'vty'.startsWith(w!) ? 'vty' : '';
      if (!kind) return '% line console 0, or line vty 0 4';
      this.here = `line ${kind} ${n}`;
      if (!this.lines.has(this.here)) this.lines.set(this.here, []);
      this.mode = 'line';
    });
    for (const w of ['password <rest>', 'login', 'login local', 'transport input <word>', 'exec-timeout <rest>', 'logging synchronous'])
      add('line', w, (a) => void this.lines.get(this.here)!.push(w.split(' ').map((x) => (x.startsWith('<') ? a.shift() : x)).join(' ')));

    add('conf', 'router ospf <num>', ([n], no) => {
      if (no) return void (this.ospf = null);
      this.ospf ??= { id: Number(n), rid: '', nets: [], quiet: [], share: false };
      this.mode = 'router';
    }, { no: true, ...ro });
    add('router', 'router-id <ip>', ([id]) => void (this.ospf!.rid = id!));
    add('router', 'network <ip> <ip> area <num>', ([net, w, area], no) => {
      if (bits(w!) !== null && w !== '0.0.0.0' && w !== '255.255.255.255') return '% OSPF: this is a mask. Here a wildcard is needed, like 0.0.0.255';
      this.ospf!.nets = this.ospf!.nets.filter((x) => x.net !== net);
      if (!no) this.ospf!.nets.push({ net: net!, w: w!, area: Number(area) });
      const met = this.met();
      return met.length && !no ? met.map((x) => `%OSPF-5-ADJCHG: Process ${this.ospf!.id}, Nbr ${x.id}, LOADING to FULL`).join('\n') : undefined;
    }, { no: true });
    add('router', 'passive-interface <port>', ([p]) => void this.ospf!.quiet.push(portName(p!)!));
    add('router', 'default-information originate', () => void (this.ospf!.share = true));

    const rule = (list: string, ok: boolean, rest: string, n?: number): string | void => {
      const w = rest.trim().split(/\s+/);
      const at = this.acls.get(list) ?? [];
      const small = /^\d+$/.test(list) && Number(list) < 100;
      const proto = small ? 'ip' : w.shift()!;
      if (!/^(ip|tcp|udp|icmp)$/.test(proto)) return `% Which protocol? ip, tcp, udp or icmp`;
      const place = (): string | null => {
        const a = w.shift();
        if (a === 'any') return 'any';
        if (a === 'host') return isIp(w[0] ?? '') ? `host ${w.shift()}` : null;
        if (!a || !isIp(a)) return null;
        if (small && !isIp(w[0] ?? '')) return `host ${a}`;
        if (!isIp(w[0] ?? '')) return null;
        const x = w.shift()!;
        return bits(x) !== null && x !== '0.0.0.0' && x !== '255.255.255.255' ? 'mask' : `${a} ${x}`;
      };
      const from = place();
      const to = small ? 'any' : place();
      if (from === 'mask' || to === 'mask') return '% This is a mask. Here a wildcard is needed, like 0.0.0.255';
      if (!from || !to) return '% Incomplete command.';
      const names: Record<string, string> = { www: '80', http: '80', https: '443', domain: '53', telnet: '23', ssh: '22' };
      let port = '';
      if (w[0] === 'eq' && w[1]) port = names[w[1]] ?? w[1];
      else if (w.length && w[0] !== 'log' && w[0] !== 'established') return `% Invalid input: ${w.join(' ')}`;
      if (port && proto !== 'tcp' && proto !== 'udp') return '% Ports only exist with tcp and udp.';
      at.push({ n: n ?? (at.length ? Math.max(...at.map((x) => x.n)) : 0) + 10, ok, proto, from, to, port });
      this.acls.set(list, at.sort((a, b) => a.n - b.n));
    };
    add('conf', 'access-list <num> permit <rest>', ([l, r]) => rule(l!, true, r!));
    add('conf', 'access-list <num> deny <rest>', ([l, r]) => rule(l!, false, r!));
    add('conf', 'access-list <num>', ([l], no) => (no ? void this.acls.delete(l!) : '% Incomplete command.'), { no: true });
    add('conf', 'ip access-list extended <word>', ([l], no) => {
      if (no) return void this.acls.delete(l!);
      if (!this.acls.has(l!)) this.acls.set(l!, []);
      this.here = l!;
      this.mode = 'acl';
    }, { no: true });
    add('acl', 'permit <rest>', ([r]) => rule(this.here, true, r!));
    add('acl', 'deny <rest>', ([r]) => rule(this.here, false, r!));
    add('acl', '<num> permit <rest>', ([n, r]) => rule(this.here, true, r!, Number(n)));
    add('acl', '<num> deny <rest>', ([n, r]) => rule(this.here, false, r!, Number(n)));
    add('acl', '<num>', ([n], no) => (no ? void this.acls.set(this.here, this.acls.get(this.here)!.filter((x) => x.n !== Number(n))) : '% Incomplete command.'), { no: true });
    add('conf', 'ip nat inside source list <word> interface <port> overload', ([l, p]) => void this.nat.push(`ip nat inside source list ${l} interface ${full(portName(p!)!)} overload`), ro);
    add('conf', 'ip nat inside source static <ip> <ip>', ([a, b]) => void this.nat.push(`ip nat inside source static ${a} ${b}`), ro);
    add('conf', 'ip nat inside source static tcp <ip> <num> <ip> <num>', ([a, p, b, q]) => void this.nat.push(`ip nat inside source static tcp ${a} ${p} ${b} ${q}`), ro);
    add('conf', 'ip dhcp excluded-address <rest>', ([r]) => void this.keep.push(r!));
    add('conf', 'ip dhcp pool <word>', ([n]) => {
      if (!this.pools.has(n!)) this.pools.set(n!, { net: '', mask: '', gw: '', dns: '' });
      this.here = n!;
      this.mode = 'dhcp';
    });
    add('dhcp', 'network <ip> <mask>', ([a, m]) => void Object.assign(this.pools.get(this.here)!, { net: a, mask: m }));
    add('dhcp', 'default-router <ip>', ([a]) => void Object.assign(this.pools.get(this.here)!, { gw: a }));
    add('dhcp', 'dns-server <ip>', ([a]) => void Object.assign(this.pools.get(this.here)!, { dns: a }));
    return all;
  }

  /** Which rules fit to the words so far, and what stands in the open places. */
  private find(words: string[], no: boolean, mode: Mode): { fit: Rule0[]; bad?: number; many?: string } {
    let fit = this.rules.filter((r) => r.modes.includes(mode) && (!r.only || r.only === this.world.kind) && (!no || r.no));
    for (let i = 0; i < words.length; i++) {
      const w = words[i]!.toLowerCase();
      if (fit.some((r) => r.words[i] === '<rest>') && !fit.some((r) => r.words[i]?.startsWith(w) && !r.words[i]!.startsWith('<'))) return { fit: fit.filter((r) => r.words[i] === '<rest>') };
      const names = [...new Set(fit.map((r) => r.words[i]).filter((x): x is string => !!x && !x.startsWith('<') && x.startsWith(w)))];
      const exact = names.includes(w) ? w : names.length === 1 ? names[0] : undefined;
      if (exact) {
        fit = fit.filter((r) => r.words[i] === exact);
        continue;
      }
      if (names.length > 1) return { fit: [], many: words.slice(0, i + 1).join(' ') };
      const open = fit.filter((r) => r.words[i]?.startsWith('<') && this.ok(r.words[i]!, words[i]!));
      if (!open.length) return { fit: [], bad: i };
      fit = open;
    }
    return { fit };
  }
  private ok(kind: string, w: string): boolean {
    if (kind === '<num>') return /^\d+$/.test(w);
    if (kind === '<ip>') return isIp(w);
    if (kind === '<mask>') return bits(w) !== null;
    if (kind === '<list>') return /^(all|none|[\d,-]+)$/.test(w);
    if (kind === '<port>') return portName(w) !== null;
    return true;
  }
  /** 'interface fa 0/1' and 'interface vlan 10' are written with a space, too. */
  private split(line: string): string[] {
    return line.trim().replace(/\b(int\w*|passive-interface)\s+([a-z-]+)\s+(\d[\d/.]*)$/i, (all, i: string, k: string, n: string) => (/^r(a|$)/i.test(k) ? all : `${i} ${k}${n}`)).split(/\s+/).filter(Boolean);
  }

  run(line: string): string {
    const clean = line.replace(/!.*$/, '').trim();
    if (!clean) return '';
    if (clean.endsWith('?')) return this.help(line.slice(0, line.lastIndexOf('?')));
    let words = this.split(clean);
    if (/^do$/i.test(words[0]!) && !['user', 'priv'].includes(this.mode)) {
      const old = this.mode;
      this.mode = 'priv';
      const said = this.run(words.slice(1).join(' '));
      this.mode = old;
      return said;
    }
    const no = words[0]!.toLowerCase() === 'no' && this.mode !== 'user' && this.mode !== 'priv';
    if (no) words = words.slice(1);
    let mode = this.mode;
    let hit = this.find(words, no, mode);
    // In a deeper level, the commands of the general configuration work, too.
    if (!hit.fit.length && !['user', 'priv', 'conf'].includes(mode)) {
      const up = this.find(words, no, 'conf');
      if (up.fit.length) [hit, mode] = [up, 'conf'];
    }
    if (hit.many) return `% Ambiguous command: "${hit.many}"`;
    if (!hit.fit.length) {
      const lower = this.mode === 'user' ? this.find(words, no, 'priv').fit.length : 0;
      const conf = this.mode === 'priv' ? this.find(words, no, 'conf').fit.length : 0;
      const at = `${this.prompt}${no ? 'no ' : ''}${words.slice(0, hit.bad ?? 0).join(' ')}`.length + (hit.bad ? 1 : 0);
      return `${' '.repeat(Math.min(at, 36))}^\n% Invalid input detected at '^' marker.${lower ? '\n(This needs more rights: enable)' : conf ? '\n(This belongs into: configure terminal)' : ''}`;
    }
    const whole = hit.fit.filter((r) => r.words.length === words.length || (r.words.at(-1) === '<rest>' && words.length >= r.words.length));
    if (!whole.length) return '% Incomplete command.';
    const r = whole.find((x) => x.words.length === words.length) ?? whole[0]!;
    const args = r.words.flatMap((w, i) => (w === '<rest>' ? [words.slice(i).join(' ')] : w.startsWith('<') ? [words[i]!] : []));
    return r.do(args, no) || '';
  }

  /** For the goals of an exercise: a command from the outside. `packet …` asks whether something would get through. */
  look(command: string): string {
    if (command.startsWith('packet ')) return this.packet(command.slice(7));
    const old = this.mode;
    this.mode = 'priv';
    const said = this.run(command);
    this.mode = old;
    return said;
  }

  /** What could come next. */
  private help(before: string): string {
    const words = this.split(before);
    const part = /\s$/.test(before) || !words.length ? '' : words.pop()!;
    const no = words[0] === 'no';
    const { fit } = this.find(no ? words.slice(1) : words, no, this.mode);
    const at = words.length - (no ? 1 : 0);
    const next = [...new Set(fit.map((r) => r.words[at] ?? '<cr>'))].filter((w) => w.startsWith(part.toLowerCase())).sort();
    if (!next.length) return '% Unrecognized command';
    const names: Record<string, string> = { '<num>': 'a number', '<ip>': 'an address: A.B.C.D', '<mask>': 'like 255.255.255.0', '<word>': 'a word', '<rest>': 'the rest of the line', '<port>': 'a port, like fa0/1', '<list>': 'numbers, like 10,20', '<cr>': 'complete, press Enter' };
    return next.map((w) => `  ${names[w] && w !== '<cr>' ? w.toUpperCase().padEnd(16) + names[w] : w.padEnd(16) + (HELP[w] ?? names[w] ?? '')}`.trimEnd()).join('\n');
  }
  /** Tab: the rest of the word, if there is only one. */
  tab(line: string): string {
    const words = this.split(line);
    if (!words.length || /\s$/.test(line)) return line;
    const part = words.pop()!.toLowerCase();
    const no = words[0] === 'no';
    const { fit } = this.find(no ? words.slice(1) : words, no, this.mode);
    const at = words.length - (no ? 1 : 0);
    const next = [...new Set(fit.map((r) => r.words[at] ?? '').filter((w) => !w.startsWith('<') && w.startsWith(part)))];
    return next.length === 1 ? `${[...words, next[0]].join(' ')} ` : line;
  }

  /* ------------------------------------------------------------ what it shows */

  private up = (p: Port): boolean => {
    const base = this.ports.get(p.name.split('.')[0]!);
    if (p.name.startsWith('Vl')) return p.on && this.vlans.has(Number(p.name.slice(2)));
    return p.on && !!base?.on;
  };
  private showVlan(): string {
    const list = [...this.vlans].sort(([a], [b]) => a - b).map(([n, name]) => {
      const ports = [...this.ports.values()].filter((p) => /^(Fa|Gi)/.test(p.name) && p.mode === 'access' && p.vlan === n).map((p) => p.name);
      const rows: string[] = [];
      for (let i = 0; i < Math.max(1, ports.length); i += 2) rows.push(ports.slice(i, i + 2).join(', '));
      return rows.map((r, i) => (i ? ' '.repeat(26) : `${String(n).padEnd(5)}${name.slice(0, 13).padEnd(14)}active `) + r).join('\n');
    });
    return `VLAN Name          Status Ports\n---- ------------- ------ ------------\n${list.join('\n')}`;
  }
  private showTrunk(): string {
    const t = [...this.ports.values()].filter((p) => p.mode === 'trunk');
    if (!t.length) return 'There is no trunk.';
    return `Port   Status    Native  Allowed VLANs\n${t.map((p) => `${p.name.padEnd(7)}${(this.up(p) ? 'trunking' : 'down').padEnd(10)}${String(p.native).padEnd(8)}${p.allowed === 'all' ? '1-4094' : p.allowed}`).join('\n')}`;
  }
  private showStatus(): string {
    return `Port   Name            Status    Vlan\n${[...this.ports.values()].filter((p) => /^(Fa|Gi)/.test(p.name)).map((p) => `${p.name.padEnd(7)}${p.note.slice(0, 15).padEnd(16)}${(p.on ? 'connected' : 'disabled').padEnd(10)}${p.mode === 'trunk' ? 'trunk' : p.vlan}`).join('\n')}`;
  }
  private showTree(v: number): string {
    if (!this.vlans.has(v)) return `Spanning tree instance for VLAN ${v} does not exist.`;
    const p = this.stp.get(v) ?? 32768;
    return `VLAN${String(v).padStart(4, '0')}\n  Bridge ID  Priority ${p + v}\n${p < 32768 ? '             This bridge is the root' : '  Root ID    another switch, Priority ' + (32768 + v)}`;
  }
  private showChannels(): string {
    const g = new Map<number, Port[]>();
    for (const p of this.ports.values()) if (p.group) g.set(p.group, [...(g.get(p.group) ?? []), p]);
    if (!g.size) return 'Number of channel-groups in use: 0';
    return `Group  Port-channel  Protocol  Ports\n${[...g].map(([n, p]) => `${String(n).padEnd(7)}${`Po${n}`.padEnd(14)}${(p[0]!.how === 'on' ? '-' : 'LACP').padEnd(10)}${p.map((x) => x.name).join(' ')}`).join('\n')}`;
  }
  private showIp(): string {
    return `Interface  IP-Address       Status  Proto\n${[...this.ports.values()].filter((p) => this.world.kind === 'router' || p.name.startsWith('Vl')).map((p) => `${p.name.padEnd(11)}${(p.ip || 'unassigned').padEnd(17)}${(p.on && this.ports.get(p.name.split('.')[0]!)?.on !== false ? 'up' : 'off').padEnd(8)}${this.up(p) ? 'up' : 'down'}`).join('\n')}`;
  }
  /** Neighbors that we have really become friends with. */
  private met(): Near[] {
    const o = this.ospf;
    if (!o) return [];
    return (this.world.near ?? []).filter((n) => [...this.ports.values()].some((p) => p.ip && this.up(p) && inside(n.ip, p.ip, bits(p.mask)!) && !o.quiet.includes(p.name) && o.nets.some((x) => wild(p.ip, x.net, x.w) && x.area === n.area)));
  }
  private showNear(): string {
    if (!this.ospf) return 'OSPF is not running.';
    const m = this.met();
    return m.length ? `Neighbor ID  State  Address\n${m.map((n) => `${n.id.padEnd(13)}FULL   ${n.ip}`).join('\n')}` : 'No neighbors.';
  }
  /** Everything that it knows about the way: [letter, network, bits, distance, via or port]. */
  private table(): { c: string; net: string; len: number; ad: number; via: string; port: string }[] {
    const all: { c: string; net: string; len: number; ad: number; via: string; port: string }[] = [];
    for (const p of this.ports.values()) if (p.ip && this.up(p)) all.push({ c: 'C', net: netOf(p.ip, bits(p.mask)!), len: bits(p.mask)!, ad: 0, via: '', port: p.name });
    const near = (via: string) => all.some((r) => r.c === 'C' && inside(via, r.net, r.len));
    for (const r of this.routes) if (near(r.via)) all.push({ c: 'S', net: r.net, len: bits(r.mask)!, ad: r.ad, via: r.via, port: '' });
    for (const n of this.met()) for (const x of n.nets) all.push({ c: 'O', net: x.split('/')[0]!, len: Number(x.split('/')[1]), ad: 110, via: n.ip, port: '' });
    // For one network, only the source with the smallest distance counts.
    return all.filter((r) => !all.some((q) => q !== r && q.net === r.net && q.len === r.len && q.ad < r.ad)).sort((a, b) => num(a.net) - num(b.net) || a.len - b.len);
  }
  private showRoutes(): string {
    if (!this.routing) return 'Routing is off. (ip routing switches it on.)';
    const t = this.table();
    if (!t.length) return 'The table is empty.';
    return t.map((r) => `${(r.c + (r.len ? '' : '*')).padEnd(3)}${r.net}/${r.len} ${r.c === 'C' ? `is connected, ${r.port}` : `[${r.ad}/${r.c === 'O' ? 2 : 0}] via ${r.via}`}`).join('\n');
  }
  private way(ip: string) {
    return this.table().filter((r) => inside(ip, r.net, r.len)).sort((a, b) => b.len - a.len || a.ad - b.ad)[0];
  }
  private ping(ip: string): string {
    const w = this.routing ? this.way(ip) : [...this.ports.values()].filter((p) => p.ip && this.up(p) && inside(ip, p.ip, bits(p.mask)!)).map(() => ({ c: 'C' }))[0];
    const known = [...(this.world.hosts ?? []), ...(this.world.near ?? []).map((n) => n.ip), ...[...this.ports.values()].map((p) => p.ip)].includes(ip);
    const ok = !!w && known;
    return `Sending 5 ICMP Echos to ${ip}:\n${ok ? '!!!!!' : '.....'}\nSuccess rate is ${ok ? '100 percent (5/5)' : '0 percent (0/5)'}`;
  }
  private showAcls(): string {
    if (!this.acls.size) return 'There are no access lists.';
    return [...this.acls].map(([n, r]) => `${/^\d+$/.test(n) && Number(n) < 100 ? 'Standard' : 'Extended'} IP access list ${n}\n${r.map((x) => `  ${x.n} ${this.ruleText(n, x)}`).join('\n')}`).join('\n');
  }
  private ruleText = (list: string, x: Rule): string => (/^\d+$/.test(list) && Number(list) < 100 ? `${x.ok ? 'permit' : 'deny'} ${x.from}` : `${x.ok ? 'permit' : 'deny'} ${x.proto} ${x.from} ${x.to}${x.port ? ` eq ${x.port}` : ''}`);
  /** Would this packet get through? Like 'in Gi0/0 tcp 10.0.10.5 10.0.20.7 443'. */
  private packet(q: string): string {
    const [dir, port, proto, from, to, dst = ''] = q.split(' ') as [string, string, string, string, string, string?];
    const p = this.ports.get(port);
    const list = p && this.acls.get(dir === 'in' ? p.aclIn : p.aclOut);
    if (!list) return 'permit, because there is no list';
    const fits = (where: string, ip: string) => where === 'any' || (where.startsWith('host ') ? where.slice(5) === ip : wild(ip, where.split(' ')[0]!, where.split(' ')[1]!));
    const r = list.find((x) => (x.proto === 'ip' || x.proto === proto) && fits(x.from, from) && fits(x.to, to) && (!x.port || x.port === dst));
    return r ? (r.ok ? 'permit' : 'deny') : 'deny, because nothing fits';
  }

  private config(): string[] {
    const s: string[] = [`hostname ${this.name}`];
    if (this.secret) s.push('enable secret 9 $9$...');
    s.push(...this.extra.filter((x) => !x.startsWith('!')));
    s.push(...this.keep.map((x) => `ip dhcp excluded-address ${x}`));
    for (const [n, p] of this.pools) s.push(`ip dhcp pool ${n}`, ...(p.net ? [` network ${p.net} ${p.mask}`] : []), ...(p.gw ? [` default-router ${p.gw}`] : []), ...(p.dns ? [` dns-server ${p.dns}`] : []));
    for (const [v, p] of this.stp) s.push(`spanning-tree vlan ${v} priority ${p}`);
    for (const [n, name] of this.vlans) if (n !== 1) s.push(`vlan ${n}`, ` name ${name}`);
    for (const p of this.ports.values()) {
      const q: string[] = [];
      if (p.note) q.push(`description ${p.note}`);
      if (p.tag) q.push(`encapsulation dot1Q ${p.tag}`);
      if (p.mode === 'trunk') q.push('switchport mode trunk', ...(p.native !== 1 ? [`switchport trunk native vlan ${p.native}`] : []), ...(p.allowed !== 'all' ? [`switchport trunk allowed vlan ${p.allowed}`] : []));
      else if (p.vlan !== 1) q.push('switchport mode access', `switchport access vlan ${p.vlan}`);
      if (p.secure.length) q.push(...p.secure.map((x) => `switchport port-security ${x}`.trim()));
      if (p.fast) q.push('spanning-tree portfast');
      if (p.guard) q.push('spanning-tree bpduguard enable');
      if (p.group) q.push(`channel-group ${p.group} mode ${p.how}`);
      if (p.ip) q.push(`ip address ${p.ip} ${p.mask}`);
      if (p.helper) q.push(`ip helper-address ${p.helper}`);
      if (p.aclIn) q.push(`ip access-group ${p.aclIn} in`);
      if (p.aclOut) q.push(`ip access-group ${p.aclOut} out`);
      if (p.nat) q.push(`ip nat ${p.nat}`);
      if (p.cost) q.push(`ip ospf cost ${p.cost}`);
      if (!p.on) q.push('shutdown');
      if (q.length) s.push(`interface ${full(p.name)}`, ...q.map((x) => ` ${x}`));
    }
    if (this.ospf) s.push(`router ospf ${this.ospf.id}`, ...(this.ospf.rid ? [` router-id ${this.ospf.rid}`] : []), ...this.ospf.nets.map((x) => ` network ${x.net} ${x.w} area ${x.area}`), ...this.ospf.quiet.map((x) => ` passive-interface ${full(x)}`), ...(this.ospf.share ? [' default-information originate'] : []));
    s.push(...this.routes.map((r) => `ip route ${r.net} ${r.mask} ${r.via}${r.ad > 1 ? ` ${r.ad}` : ''}`), ...this.nat);
    for (const [n, r] of this.acls) {
      if (/^\d+$/.test(n)) s.push(...r.map((x) => `access-list ${n} ${this.ruleText(n, x)}`));
      else s.push(`ip access-list extended ${n}`, ...r.map((x) => ` ${this.ruleText(n, x)}`));
    }
    for (const [n, l] of this.lines) s.push(n, ...l.map((x) => ` ${x}`));
    return [...s, 'end'];
  }
}
