/** Active Directory: everybody and everything in a company, in one tree. */
import { Block, dateOf, Hash, list, Moment, Obj, Secret, Span, str, truth, wild, type Val } from './lang.ts';
import { Halt, type Call, type Tool } from './run.ts';
import type { Windows } from './index.ts';

export interface AdUser {
  name: string;
  /** 'Sales' or 'Cebu/Sales': the innermost comes last. */
  ou?: string;
  dept?: string;
  title?: string;
  mail?: string;
  off?: boolean;
  locked?: boolean;
  /** When was the last time that somebody signed in? */
  last?: string;
  /** The password never gets old. */
  forever?: boolean;
  about?: string;
}
export interface AdWorld {
  ous?: string[];
  users?: Record<string, AdUser>;
  groups?: Record<string, { ou?: string; scope?: 'Global' | 'DomainLocal' | 'Universal'; members?: string[]; about?: string }>;
  computers?: Record<string, { ou?: string; os?: string; last?: string }>;
  /** Letters that a password needs at least. */
  long?: number;
}
type Kind = 'user' | 'group' | 'organizationalUnit' | 'computer';
interface Thing {
  kind: Kind;
  name: string;
  sam: string;
  /** The place it is in: OU=Sales,DC=shop,DC=example */
  up: string;
  n: number;
  props: Record<string, Val>;
  /** Names of the members. */
  members: Set<Thing>;
}
const DEFAULT: Record<Kind, string[]> = {
  user: ['DistinguishedName', 'Enabled', 'GivenName', 'Name', 'ObjectClass', 'ObjectGUID', 'SamAccountName', 'SID', 'Surname', 'UserPrincipalName'],
  group: ['DistinguishedName', 'GroupCategory', 'GroupScope', 'Name', 'ObjectClass', 'ObjectGUID', 'SamAccountName', 'SID'],
  organizationalUnit: ['City', 'Country', 'DistinguishedName', 'LinkedGroupPolicyObjects', 'ManagedBy', 'Name', 'ObjectClass', 'ObjectGUID', 'PostalCode', 'State', 'StreetAddress'],
  computer: ['DistinguishedName', 'DNSHostName', 'Enabled', 'Name', 'ObjectClass', 'ObjectGUID', 'SamAccountName', 'SID', 'UserPrincipalName'],
};
/** Everything that one can ask about a user. */
const ASK: Record<Kind, string[]> = {
  user: 'AccountExpirationDate City Company Created Department Description DisplayName EmailAddress LastLogonDate LockedOut Manager MemberOf Office PasswordExpired PasswordLastSet PasswordNeverExpires Title whenCreated'.split(' '),
  group: 'Description ManagedBy Members MemberOf whenCreated'.split(' '),
  organizationalUnit: 'Description ProtectedFromAccidentalDeletion whenCreated'.split(' '),
  computer: 'Description IPv4Address LastLogonDate OperatingSystem OperatingSystemVersion whenCreated'.split(' '),
};

export class Directory {
  readonly things: Thing[] = [];
  readonly dns: string;
  readonly root: string;
  readonly long: number;
  readonly now: () => number;
  private count = 1100;
  constructor(dns: string, w: AdWorld, now: () => number) {
    this.dns = dns;
    this.now = now;
    this.root = dns.split('.').map((p) => `DC=${p}`).join(',');
    this.long = w.long ?? 12;
    this.add('organizationalUnit', 'Domain Controllers', this.root);
    const admin = this.add('user', 'Administrator', `CN=Users,${this.root}`, 'Administrator', { Enabled: true, Description: 'Built-in account for administering the computer/domain', LastLogonDate: this.when('2026-05-28 18:02') });
    for (const [g, scope, about] of [['Domain Admins', 'Global', 'Designated administrators of the domain'], ['Enterprise Admins', 'Universal', 'Designated administrators of the enterprise'], ['Domain Users', 'Global', 'All domain users'], ['Domain Computers', 'Global', 'All workstations and servers joined to the domain'], ['Domain Guests', 'Global', 'All domain guests'], ['Protected Users', 'Global', 'Members of this group are afforded additional protections']] as const) this.add('group', g, `CN=Users,${this.root}`, g, { GroupScope: scope, Description: about });
    this.need('Domain Admins', 'group')!.members.add(admin);
    for (const o of w.ous ?? []) this.ou(o);
    for (const [sam, u] of Object.entries(w.users ?? {})) {
      const [given, ...rest] = u.name.split(' ');
      this.add('user', u.name, this.ou(u.ou ?? ''), sam, { Enabled: !u.off, GivenName: given!, Surname: rest.join(' ') || null, DisplayName: u.name, UserPrincipalName: `${sam}@${dns}`, Department: u.dept ?? null, Title: u.title ?? null, EmailAddress: u.mail ?? null, Description: u.about ?? null, LockedOut: !!u.locked, LastLogonDate: u.last ? this.when(u.last) : u.last === '' ? null : this.when('2026-05-29 08:11'), PasswordLastSet: this.when('2026-03-02 09:00'), PasswordNeverExpires: !!u.forever });
    }
    for (const [name, g] of Object.entries(w.groups ?? {})) if (!this.need(name, 'group')) this.add('group', name, this.ou(g.ou ?? ''), name, { GroupScope: g.scope ?? 'Global', Description: g.about ?? null });
    for (const [name, g] of Object.entries(w.groups ?? {})) for (const m of g.members ?? []) this.need(name, 'group')!.members.add(this.need(m)!);
    for (const [name, c] of Object.entries(w.computers ?? {})) this.add('computer', name, c.ou === 'Domain Controllers' ? `OU=Domain Controllers,${this.root}` : c.ou ? this.ou(c.ou) : `CN=Computers,${this.root}`, `${name}$`, { Enabled: true, DNSHostName: `${name}.${dns}`, OperatingSystem: c.os ?? 'Windows 11 Pro', LastLogonDate: this.when(c.last ?? '2026-05-31 08:40') });
  }
  private when(t: string): Moment {
    return new Moment(dateOf(t, 0)!);
  }
  /** Cebu/Sales → OU=Sales,OU=Cebu,DC=…, and makes it if it is not there. */
  private ou(path: string): string {
    let up = path ? this.root : `CN=Users,${this.root}`;
    for (const p of path.split('/').filter(Boolean)) {
      if (!this.things.some((t) => t.kind === 'organizationalUnit' && t.name === p && t.up === up)) this.add('organizationalUnit', p, up);
      up = `OU=${p},${up}`;
    }
    return up;
  }
  add(kind: Kind, name: string, up: string, sam = name, props: Record<string, Val> = {}): Thing {
    const t: Thing = { kind, name, sam, up, n: this.count++, props: { whenCreated: new Moment(this.now()), ...props }, members: new Set() };
    this.things.push(t);
    return t;
  }
  dn(t: Thing): string {
    return `${t.kind === 'organizationalUnit' ? 'OU' : 'CN'}=${t.name},${t.up}`;
  }
  need(id: string, kind?: Kind): Thing | undefined {
    const l = id.toLowerCase();
    return this.things.find((t) => (!kind || t.kind === kind) && (t.sam.toLowerCase() === l || this.dn(t).toLowerCase() === l || this.guid(t) === l || this.sid(t).toLowerCase() === l || (t.kind !== 'user' && t.name.toLowerCase() === l) || (t.kind === 'computer' && t.sam.toLowerCase() === `${l}$`)));
  }
  place(dn: string): boolean {
    const l = dn.toLowerCase();
    return l === this.root.toLowerCase() || [`cn=users,${this.root}`, `cn=computers,${this.root}`].some((c) => c.toLowerCase() === l) || this.things.some((t) => t.kind === 'organizationalUnit' && this.dn(t).toLowerCase() === l);
  }
  guid(t: Thing): string {
    const h = (k: number) => ((Math.imul(t.n * 2654435761 + k * 40503, 1597334677) >>> 0).toString(16) + '0000000').slice(0, 8);
    return `${h(1)}-${h(2).slice(0, 4)}-4${h(3).slice(0, 3)}-a${h(4).slice(0, 3)}-${h(5)}${h(6).slice(0, 4)}`;
  }
  sid(t: Thing): string {
    return `S-1-5-21-3623811015-3361044348-30300820-${t.sam === 'Administrator' ? 500 : t.n}`;
  }
  /** In which groups is somebody? `deep`: also through other groups. */
  groupsOf(t: Thing, deep = false): Thing[] {
    const own = this.things.filter((g) => g.members.has(t));
    if (t.kind === 'user') own.push(this.need('Domain Users', 'group')!);
    if (!deep) return own;
    const all = new Set<Thing>();
    const walk = (l: Thing[]) => l.forEach((g) => (all.has(g) ? undefined : (all.add(g), walk(this.things.filter((k) => k.members.has(g))))));
    walk(own);
    return [...all];
  }
  one(t: Thing, k: string): Val {
    const F: Record<string, () => Val> = {
      distinguishedname: () => this.dn(t), name: () => t.name, samaccountname: () => t.sam, objectclass: () => t.kind, objectguid: () => this.guid(t), sid: () => this.sid(t), groupcategory: () => 'Security',
      memberof: () => this.things.filter((g) => g.members.has(t)).map((g) => this.dn(g)), members: () => [...t.members].map((m) => this.dn(m)), linkedgrouppolicyobjects: () => list(t.props.LinkedGroupPolicyObjects ?? []), lockedout: () => t.props.LockedOut ?? false, passwordneverexpires: () => t.props.PasswordNeverExpires ?? false, passwordexpired: () => t.props.PasswordExpired ?? false, created: () => t.props.whenCreated!,
    };
    return F[k.toLowerCase()]?.() ?? t.props[Object.keys(t.props).find((p) => p.toLowerCase() === k.toLowerCase()) ?? ''] ?? null;
  }
  obj(t: Thing, more: string[] = []): Obj {
    const every = [...DEFAULT[t.kind], ...ASK[t.kind]];
    const names = new Set([...DEFAULT[t.kind], ...more.flatMap((m) => (m === '*' ? every : [every.find((e) => e.toLowerCase() === m.toLowerCase()) ?? m]))]);
    const o = new Obj({ user: 'ADUser', group: 'ADGroup', organizationalUnit: 'ADOrganizationalUnit', computer: 'ADComputer' }[t.kind], Object.fromEntries([...names].sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1)).map((n) => [n, this.one(t, n)])));
    o.text = this.dn(t);
    return o;
  }
}

export function ad(w: Windows): Record<string, Tool> {
  const d = w.dir!;
  const under = `under: '${d.root}'`;
  const id = (v: Val) => (v instanceof Obj ? str(v.get('DistinguishedName') ?? v.get('SamAccountName') ?? v) : str(v));
  const find = (x: Call, v: Val, kind?: Kind): Thing | undefined => {
    const t = d.need(id(v).replace(new RegExp(`^${d.dns.split('.')[0]}\\\\`, 'i'), ''), kind);
    if (!t) x.bad(`Cannot find an object with identity: '${id(v)}' ${under}.`);
    return t;
  };
  /** Who is meant: what came through the pipe, or -Identity. */
  const meant = (x: Call, kind?: Kind): Thing[] => (x.has('Identity') ? list(x.get('Identity')) : x.in).flatMap((v) => ((t) => (t ? [t] : []))(find(x, v, kind)));
  const rights = (x: Call): boolean => (w.admin ? true : (x.bad('Insufficient access rights to perform the operation'), false));
  const more = (x: Call, kind: Kind): string[] => {
    const l = list(x.get('Properties')).map(str);
    const known = [...DEFAULT[kind], ...ASK[kind], '*'].map((n) => n.toLowerCase());
    const odd = l.find((n) => !known.includes(n.toLowerCase()));
    if (odd) throw new Halt(`One or more properties are invalid.\nParameter name: ${odd}`, x.name);
    return l;
  };
  /** Department -eq 'Sales' -and Enabled -eq $true */
  const filtered = (x: Call, kind: Kind): Thing[] => {
    const f = x.get('Filter');
    const base = x.text('SearchBase');
    if (base && !d.place(base)) throw new Halt('Directory object not found', x.name);
    let all = d.things.filter((t) => t.kind === kind && (!base || d.dn(t).toLowerCase().endsWith(base.toLowerCase())));
    const text = (f instanceof Block ? f.src : str(f)).trim();
    if (text !== '*') {
      const src = text.replace(/(^|\(|-and|-or|-not|\s)\s*([A-Za-z]\w*)\s+-(eq|ne|like|notlike|gt|ge|lt|le|approx)\b/gi, (_, a: string, n: string, o: string) => `${a} $_.${n} -${o}`);
      if (!/\$_\./.test(src)) throw new Halt(`Error parsing query: '${text}' Error Message: 'syntax error' at position: '1'.`, x.name);
      const body = w.read(src);
      all = all.filter((t) => {
        const o = d.obj(t, ['*']);
        return truth(x.sh.box(x.sh.call(new Block(body, src), { _: o })));
      });
    }
    return all.sort((a, b) => a.n - b.n);
  };
  const get = (kind: Kind, noun: string): Tool => ({
    spec: 'Identity:0 Filter Properties SearchBase SearchScope Server LDAPFilter ResultSetSize', about: `Finds ${noun} in Active Directory.`,
    run: (x) => {
      const p = more(x, kind);
      if (!x.has('Identity') && !x.has('Filter') && !x.piped) throw new Halt('Cannot process command because of one or more missing mandatory parameters: Filter.', x.name);
      return (x.has('Filter') ? filtered(x, kind) : meant(x, kind)).map((t) => d.obj(t, p));
    },
  });
  const strong = (t: string, sam: string, name: string): boolean => t.length >= d.long && [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(t)).length >= 3 && !t.toLowerCase().includes(sam.toLowerCase()) && !name.toLowerCase().split(' ').some((n) => n.length > 2 && t.toLowerCase().includes(n));
  const WEAK = 'The password does not meet the length, complexity, or history requirement of the domain.';
  const secret = (x: Call, n: string): string | undefined => {
    if (!x.has(n)) return undefined;
    const v = x.get(n);
    if (!(v instanceof Secret)) throw new Halt(`Cannot bind parameter '${n}'. Cannot convert the "${str(v)}" value of type "System.String" to type "System.Security.SecureString".`, x.name);
    return v.text;
  };
  const FIELDS = ['GivenName', 'Surname', 'DisplayName', 'UserPrincipalName', 'Department', 'Title', 'Description', 'EmailAddress', 'Company', 'Office', 'City', 'PasswordNeverExpires', 'AccountExpirationDate', 'ChangePasswordAtLogon'];
  const fields = (x: Call, t: Thing) => {
    // “Has to choose a new one” is the same as: the old one is no longer good.
    if (x.has('ChangePasswordAtLogon') || x.get('ChangePasswordAtLogon') === false) t.props.PasswordExpired = truth(x.get('ChangePasswordAtLogon'));
    for (const f of FIELDS) if (x.has(f) || x.get(f) === false) t.props[f] = f === 'AccountExpirationDate' ? new Moment(dateOf(x.get(f), w.time)!) : x.get(f);
    if (x.has('Manager')) t.props.Manager = ((m) => (m ? d.dn(m) : null))(find(x, x.get('Manager'), 'user'));
  };
  const change = (about: string, action: string, f: (t: Thing) => void): Tool => ({
    spec: 'Identity:0 PassThru? Server', about,
    run: (x) => {
      const all = meant(x);
      if (!rights(x)) return;
      for (const t of all) if (x.may(action, d.dn(t))) f(t);
      return x.has('PassThru') ? all.map((t) => d.obj(t)) : [];
    },
  });
  /** Deleting asks first, if nobody has said -Confirm:$false. */
  const sure = (x: Call, action: string, target: string): boolean => {
    if (!x.may(action, target)) return false;
    if (x.get('Confirm') === false) return true;
    x.sh.flush();
    x.sh.screen += `\nConfirm\nAre you sure you want to perform this action?\nPerforming the operation "${action}" on target "${target}".\n[Y] Yes  [A] Yes to All  [N] No  [L] No to All  [S] Suspend  [?] Help (default is "Y"): Y\n`;
    return true;
  };
  const principal = (t: Thing): Obj => Object.assign(new Obj('ADPrincipal', { distinguishedName: d.dn(t), name: t.name, objectClass: t.kind, objectGUID: d.guid(t), SamAccountName: t.sam, SID: d.sid(t) }), { text: d.dn(t) });

  return {
    'Get-ADUser': get('user', 'users'),
    'Get-ADGroup': get('group', 'groups'),
    'Get-ADComputer': get('computer', 'computers'),
    'Get-ADOrganizationalUnit': get('organizationalUnit', 'organizational units'),
    'New-ADUser': {
      spec: `Name:0 SamAccountName Path AccountPassword Enabled Manager PassThru? Server Instance ${FIELDS.join(' ')}`, about: 'A new user account.',
      run: (x) => {
        const name = x.text('Name')!;
        const sam = x.text('SamAccountName') ?? name;
        const up = x.text('Path') ?? `CN=Users,${d.root}`;
        if (!rights(x)) return;
        if (!d.place(up)) return x.bad('Directory object not found');
        if (d.need(sam)) return x.bad('The specified account already exists.');
        if (d.things.some((t) => t.name.toLowerCase() === name.toLowerCase() && t.up.toLowerCase() === up.toLowerCase())) return x.bad('An attempt was made to add an object to the directory with a name that is already in use.');
        const pw = secret(x, 'AccountPassword');
        if (!x.may('New', `CN=${name},${up}`)) return;
        const t = d.add('user', name, up, sam, { Enabled: false, GivenName: null, Surname: null, LockedOut: false, LastLogonDate: null, PasswordLastSet: null, PasswordNeverExpires: false });
        fields(x, t);
        if (pw !== undefined && !strong(pw, sam, name)) return x.bad(WEAK);
        if (pw !== undefined) t.props.PasswordLastSet = new Moment(w.time);
        if (truth(x.get('Enabled'))) {
          if (pw === undefined) return x.bad(WEAK);
          t.props.Enabled = true;
        }
        return x.has('PassThru') ? [d.obj(t)] : [];
      },
    },
    'Set-ADUser': {
      spec: `Identity:0 Enabled Manager Replace Clear Add Remove PassThru? Server ${FIELDS.join(' ')}`, about: 'Changes a user account.',
      run: (x) => {
        const all = meant(x, 'user');
        if (!rights(x)) return;
        for (const t of all) {
          if (!x.may('Set', d.dn(t))) continue;
          fields(x, t);
          if (x.get('Enabled') !== null) t.props.Enabled = truth(x.get('Enabled'));
          const r = x.get('Replace');
          if (r instanceof Hash) for (const k of r.props.keys()) t.props[FIELDS.find((f) => f.toLowerCase() === k.toLowerCase()) ?? k] = r.get(k);
          for (const k of list(x.get('Clear')).map(str)) t.props[FIELDS.find((f) => f.toLowerCase() === k.toLowerCase()) ?? k] = null;
        }
        return x.has('PassThru') ? all.map((t) => d.obj(t)) : [];
      },
    },
    'Remove-ADUser': {
      spec: 'Identity:0 Server', about: 'Deletes a user account. Better: disable it first.',
      run: (x) => {
        for (const t of meant(x, 'user')) {
          if (!rights(x) || !sure(x, 'Remove', d.dn(t))) continue;
          d.things.splice(d.things.indexOf(t), 1);
          for (const g of d.things) g.members.delete(t);
        }
      },
    },
    'Disable-ADAccount': change('Closes an account, without deleting it.', 'Set', (t) => (t.props.Enabled = false)),
    'Enable-ADAccount': change('Opens an account again.', 'Set', (t) => (t.props.Enabled = true)),
    'Unlock-ADAccount': change('Unlocks an account after too many wrong passwords.', 'Set', (t) => (t.props.LockedOut = false)),
    'Set-ADAccountPassword': {
      spec: 'Identity:0 NewPassword OldPassword Reset? PassThru? Server', about: 'A new password for an account.',
      run: (x) => {
        for (const t of meant(x, 'user')) {
          if (!rights(x)) return;
          const pw = secret(x, 'NewPassword');
          if (pw === undefined || !strong(pw, t.sam, t.name)) return x.bad(WEAK);
          if (x.may('Set-ADAccountPassword', d.dn(t))) t.props.PasswordLastSet = new Moment(w.time);
        }
      },
    },
    'New-ADGroup': {
      spec: 'Name:0 GroupScope:1 GroupCategory Path Description SamAccountName DisplayName PassThru? Server', about: 'A new group.',
      run: (x) => {
        const [name, scope] = [x.text('Name')!, x.text('GroupScope')];
        if (!scope) throw new Halt('Cannot process command because of one or more missing mandatory parameters: GroupScope.', x.name);
        const real = (['DomainLocal', 'Global', 'Universal'] as const).find((s) => s.toLowerCase() === scope.toLowerCase());
        if (!real) throw new Halt(`Cannot bind parameter 'GroupScope'. Cannot convert value "${scope}" to type "Microsoft.ActiveDirectory.Management.ADGroupScope". Error: "Unable to match the identifier name ${scope} to a valid enumerator name. Specify one of the following enumerator names and try again: DomainLocal, Global, Universal"`, x.name);
        const up = x.text('Path') ?? `CN=Users,${d.root}`;
        if (!rights(x)) return;
        if (!d.place(up)) return x.bad('Directory object not found');
        if (d.need(name, 'group')) return x.bad('The specified group already exists.');
        if (!x.may('New', `CN=${name},${up}`)) return;
        const t = d.add('group', name, up, x.text('SamAccountName') ?? name, { GroupScope: real, Description: x.get('Description') });
        return x.has('PassThru') ? [d.obj(t)] : [];
      },
    },
    'Remove-ADGroup': {
      spec: 'Identity:0 Server', about: 'Deletes a group.',
      run: (x) => {
        for (const t of meant(x, 'group')) if (rights(x) && sure(x, 'Remove', d.dn(t))) (d.things.splice(d.things.indexOf(t), 1), d.things.forEach((g) => g.members.delete(t)));
      },
    },
    'Add-ADGroupMember': {
      spec: 'Identity:0 Members:1 PassThru? Server', about: 'Puts users into a group.',
      run: (x) => {
        const g = find(x, x.get('Identity'), 'group');
        if (!g) return;
        const who = (x.has('Members') ? list(x.get('Members')) : x.in).map((v) => find(x, v));
        if (who.some((t) => !t) || !rights(x)) return;
        for (const t of who as Thing[]) {
          if (t.kind === 'group' && t.props.GroupScope === 'DomainLocal' && g.props.GroupScope === 'Global') return x.bad('A global group cannot have a local group as a member.');
          if (t === g || (t.kind === 'group' && d.groupsOf(g, true).includes(t))) return x.bad('A group cannot be a member of itself.');
          if (x.may('Set', d.dn(g))) g.members.add(t);
        }
      },
    },
    'Remove-ADGroupMember': {
      spec: 'Identity:0 Members:1 PassThru? Server', about: 'Takes users out of a group.',
      run: (x) => {
        const g = find(x, x.get('Identity'), 'group');
        if (!g) return;
        const who = (x.has('Members') ? list(x.get('Members')) : x.in).map((v) => find(x, v));
        if (who.some((t) => !t) || !rights(x) || !sure(x, 'Set', d.dn(g))) return;
        for (const t of who as Thing[]) g.members.delete(t);
      },
    },
    'Get-ADGroupMember': {
      spec: 'Identity:0 Recursive? Server', about: 'Who is in a group?',
      run: (x) =>
        meant(x, 'group').flatMap((g) => {
          if (g.name === 'Domain Users') return d.things.filter((t) => t.kind === 'user').map(principal);
          if (!x.has('Recursive')) return [...g.members].map(principal);
          const all = new Set<Thing>();
          const walk = (k: Thing) => k.members.forEach((m) => (m.kind === 'group' ? walk(m) : all.add(m)));
          walk(g);
          return [...all].map(principal);
        }),
    },
    'Get-ADPrincipalGroupMembership': { spec: 'Identity:0 Server', about: 'In which groups is somebody?', run: (x) => meant(x).flatMap((t) => d.groupsOf(t).map((g) => d.obj(g))) },
    'New-ADOrganizationalUnit': {
      spec: 'Name:0 Path Description ProtectedFromAccidentalDeletion PassThru? Server', about: 'A new organizational unit: a folder in the tree.',
      run: (x) => {
        const [name, up] = [x.text('Name')!, x.text('Path') ?? d.root];
        if (!rights(x)) return;
        if (!d.place(up)) return x.bad('Directory object not found');
        if (d.things.some((t) => t.kind === 'organizationalUnit' && t.name.toLowerCase() === name.toLowerCase() && t.up.toLowerCase() === up.toLowerCase())) return x.bad('An attempt was made to add an object to the directory with a name that is already in use.');
        if (!x.may('New', `OU=${name},${up}`)) return;
        const t = d.add('organizationalUnit', name, up, name, { Description: x.get('Description') });
        return x.has('PassThru') ? [d.obj(t)] : [];
      },
    },
    'Move-ADObject': {
      spec: 'Identity:0 TargetPath:1 PassThru? Server', about: 'Moves something to another place in the tree.',
      run: (x) => {
        const to = x.text('TargetPath') ?? '';
        for (const t of meant(x)) {
          if (!rights(x)) return;
          if (!d.place(to)) return x.bad('The operation could not be performed because the object\'s parent is either uninstantiated or deleted');
          if (x.may('Move', d.dn(t))) t.up = to;
        }
      },
    },
    'Search-ADAccount': {
      spec: 'LockedOut? AccountDisabled? AccountInactive? AccountExpired? PasswordNeverExpires? PasswordExpired? TimeSpan DateTime UsersOnly? ComputersOnly? SearchBase Server', about: 'Finds accounts that need attention: locked, disabled, unused.',
      run: (x) => {
        const base = x.text('SearchBase');
        const span = x.get('TimeSpan');
        const since = x.has('DateTime') ? dateOf(x.get('DateTime'), w.time)! : w.time - (span instanceof Span ? span.s : span === null ? 15 * 86400 : Number(/^(\d+)/.exec(str(span))?.[1] ?? 15) * 86400);
        const all = d.things.filter((t) => (t.kind === 'user' && !x.has('ComputersOnly')) || (t.kind === 'computer' && !x.has('UsersOnly'))).filter((t) => !base || d.dn(t).toLowerCase().endsWith(base.toLowerCase()));
        const last = (t: Thing) => (t.props.LastLogonDate as Moment | null | undefined)?.t ?? 0;
        const hit = all.filter((t) => (x.has('LockedOut') ? truth(t.props.LockedOut) : x.has('AccountDisabled') ? !truth(t.props.Enabled) : x.has('AccountInactive') ? last(t) < since : x.has('PasswordNeverExpires') ? truth(t.props.PasswordNeverExpires) : x.has('AccountExpired') ? t.props.AccountExpirationDate instanceof Moment && t.props.AccountExpirationDate.t < w.time : false));
        return hit.map((t) => Object.assign(new Obj('ADAccount', Object.fromEntries(['AccountExpirationDate', 'DistinguishedName', 'Enabled', 'LastLogonDate', 'LockedOut', 'Name', 'ObjectClass', 'ObjectGUID', 'PasswordExpired', 'PasswordNeverExpires', 'SamAccountName', 'SID', 'UserPrincipalName'].map((n) => [n, d.one(t, n)]))), { text: d.dn(t) }));
      },
    },
    'Get-ADDomain': { spec: 'Identity:0 Server', about: 'About the domain itself.', run: () => [new Obj('ADDomain', { DistinguishedName: d.root, DNSRoot: d.dns, DomainMode: 'Windows2016Domain', NetBIOSName: d.dns.split('.')[0]!.toUpperCase(), PDCEmulator: `${w.name}.${d.dns}`, ReplicaDirectoryServers: d.things.filter((t) => t.kind === 'computer' && t.up.startsWith('OU=Domain Controllers')).map((t) => `${t.name}.${d.dns}`) })] },
    'Get-ADDefaultDomainPasswordPolicy': { spec: 'Identity:0 Server', about: 'What a password needs.', run: () => [new Obj('ADDefaultDomainPasswordPolicy', { ComplexityEnabled: true, DistinguishedName: d.root, LockoutDuration: new Span(900), LockoutThreshold: 10, MaxPasswordAge: new Span(0), MinPasswordLength: d.long, PasswordHistoryCount: 24 })] },
  };
}
void wild;
