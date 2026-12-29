/** A small Ansible: inventories, playbooks and roles, with the modules that a small company needs. It goes through ssh, like the real one. */
import { Oops, last, parent } from './files.ts';
import { HELP } from './help.ts';
import type { Linux } from './index.ts';
import type { Call, Io, Tool } from './shell.ts';
import { hunks, lines, size } from './tools.ts';
import { close, LOCKED, open, TYPED } from './vault.ts';
import { hint, spots, yaml, YamlOops, type Yaml } from './yaml.ts';

Object.assign(HELP, {
  ansible: 'ansible - one command on many machines\n\n  ansible all -m ping\n  ansible web -a uptime\n  ansible web -b -m apt -a "name=htop"\n  -b  as administrator   -i  the list of machines',
  'ansible-playbook': 'ansible-playbook - bring machines into a state\n\n  ansible-playbook site.yml\n  --check --diff   only show what would change\n  --limit web1     only there\n  --syntax-check   can it be read?',
  'ansible-inventory': 'ansible-inventory - which machines are there?\n\n  ansible-inventory --graph',
  'ansible-vault': 'ansible-vault - files that only open with a password\n\n  ansible-vault encrypt secrets.yml\n  ansible-vault view secrets.yml\n  ansible-vault decrypt secrets.yml\n\n  ansible-playbook site.yml --ask-vault-pass',
});

type Dict = { [k: string]: Yaml };
interface Host {
  name: string;
  vars: Dict;
  groups: string[];
}
type Result = { [k: string]: Yaml | undefined } & { changed?: boolean; failed?: boolean; skipped?: boolean; unreachable?: boolean };
/** What the modules may be told. */
const OPTIONS: Record<string, string> = {
  ping: 'data', debug: 'msg var verbosity', command: '_raw cmd argv chdir creates removes stdin', shell: '_raw cmd chdir creates removes executable stdin',
  copy: 'src content dest mode owner group backup force remote_src validate', template: 'src dest mode owner group backup force validate', file: 'path dest name state mode owner group src recurse force', lineinfile: 'path dest regexp line state insertafter insertbefore create mode owner group backup validate',
  apt: 'name pkg state update_cache cache_valid_time upgrade autoremove purge install_recommends', package: 'name state use', service: 'name state enabled', systemd: 'name state enabled daemon_reload masked scope', systemd_service: 'name state enabled daemon_reload masked scope',
  user: 'name state groups group append shell home create_home system comment password remove uid', group: 'name state system gid', authorized_key: 'user key state exclusive', cron: 'name job minute hour day month weekday user state special_time cron_file disabled',
  uri: 'url method status_code return_content timeout validate_certs headers body', stat: 'path', set_fact: '*', assert: 'that fail_msg success_msg msg quiet', fail: 'msg', wait_for: 'port host timeout path state delay', reboot: 'reboot_timeout msg', meta: '_raw', include_tasks: '_raw file', import_tasks: '_raw file', pause: 'seconds minutes prompt',
};
const TASK = new Set('name when loop with_items register notify become become_user changed_when failed_when ignore_errors tags vars until retries delay no_log delegate_to run_once args environment loop_control'.split(' '));
const PLAY = new Set('name hosts become become_user gather_facts vars vars_files tasks handlers roles serial tags pre_tasks post_tasks remote_user any_errors_fatal max_fail_percentage environment strategy'.split(' '));
const WIDE = 42;
const banner = (t: string) => `\n${t} ${'*'.repeat(Math.max(3, WIDE - t.length - 1))}\n`;
const json = (v: Yaml | Result, deep?: number): string => {
  const sorted = (x: Yaml): Yaml => (Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, y]) => [k, sorted(y)])) : x);
  const t = JSON.stringify(sorted(v as Yaml), null, deep);
  return deep ? t : t.replace(/("(?:[^"\\]|\\.)*")|([:,])/g, (_, q: string | undefined, s: string) => q ?? `${s} `);
};
/** As Python shows a value: {'name': 'Ana', 'age': 20} */
const repr = (v: Yaml): string => (typeof v === 'string' ? `'${v}'` : v === null ? 'None' : Array.isArray(v) ? `[${v.map(repr).join(', ')}]` : typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `'${k}': ${repr(x)}`).join(', ')}}` : v === true ? 'True' : v === false ? 'False' : String(v));
const label = (v: Yaml): string => (typeof v === 'string' ? v : repr(v));
const list = (v: Yaml | undefined): string[] => (v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : String(v).split(/\s*,\s*/).filter(Boolean));
const truth = (v: Yaml | undefined): boolean => (typeof v === 'string' ? /^(true|yes|on|1)$/i.test(v) : Array.isArray(v) ? v.length > 0 : v !== null && typeof v === 'object' ? Object.keys(v).length > 0 : !!v);

/** Something in a playbook has no meaning. */
class Mistake extends Error {}
class Undefined extends Error {}

/* ---------------------------------------------------- {{ }} and {% %} */

/** The small language between the curly brackets, and behind `when`. */
export function value(src: string, vars: Dict): Yaml {
  const toks = src.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\d+(?:\.\d+)?|[A-Za-z_]\w*|==|!=|<=|>=|\/\/|\*\*|[-+*/%~|()[\]{}.,:<>]/g) ?? [];
  let i = 0;
  const is = (...t: string[]) => t.includes(toks[i] ?? '');
  const eat = (t: string) => {
    if (toks[i++] !== t) throw new Mistake(`Syntax error in expression: expected token '${t}', got '${toks[i - 1] ?? 'end of template'}'`);
  };
  const same = (a: Yaml, b: Yaml): boolean => JSON.stringify(a) === JSON.stringify(b);
  const FILTER: Record<string, (v: Yaml, a: Yaml[]) => Yaml> = {
    upper: (v) => String(v).toUpperCase(), lower: (v) => String(v).toLowerCase(), capitalize: (v) => String(v).charAt(0).toUpperCase() + String(v).slice(1).toLowerCase(), title: (v) => String(v).replace(/\b\w/g, (c) => c.toUpperCase()), trim: (v) => String(v).trim(),
    length: (v) => (Array.isArray(v) || typeof v === 'string' ? v.length : Object.keys(v as Dict).length), join: (v, [s = '']) => (v as Yaml[]).map(show).join(String(s)), first: (v) => (v as Yaml[])[0] ?? null, last: (v) => (v as Yaml[])[(v as Yaml[]).length - 1] ?? null,
    int: (v) => parseInt(String(v), 10) || 0, string: (v) => show(v), bool: (v) => truth(v), list: (v) => (typeof v === 'string' ? [...v] : v), sort: (v) => [...(v as Yaml[])].sort((a, b) => (a! < b! ? -1 : a! > b! ? 1 : 0)), unique: (v) => (v as Yaml[]).filter((x, k, l) => l.findIndex((y) => same(x, y)) === k),
    replace: (v, [a, b]) => String(v).replaceAll(String(a), String(b)), max: (v) => Math.max(...(v as number[])), min: (v) => Math.min(...(v as number[])), sum: (v) => (v as number[]).reduce((a, b) => a + b, 0), round: (v) => Math.round(Number(v)), basename: (v) => last(String(v)), dirname: (v) => parent(String(v)), to_json: (v) => json(v), split: (v, [s = ' ']) => String(v).split(String(s)), quote: (v) => (/^[\w@%+=:,./-]+$/.test(String(v)) ? v : `'${String(v).replace(/'/g, `'"'"'`)}'`),
  };
  FILTER.count = FILTER.length!;
  FILTER.d = FILTER.default = (v) => v;
  const args = (): Yaml[] => {
    const out: Yaml[] = [];
    eat('(');
    while (!is(')')) {
      if (/^\w+$/.test(toks[i] ?? '') && toks[i + 1] === '=') i += 2;
      out.push(or());
      if (is(',')) i++;
      else break;
    }
    eat(')');
    return out;
  };
  const one = (): Yaml => {
    const t = toks[i++];
    if (t === undefined) throw new Mistake("Syntax error in expression: unexpected 'end of template'");
    let v: Yaml;
    if (/^["']/.test(t)) v = t.slice(1, -1).replace(/\\(.)/g, (_, c: string) => ({ n: '\n', t: '\t' })[c] ?? c);
    else if (/^\d/.test(t)) v = Number(t);
    else if (/^[Tt]rue$/.test(t)) v = true;
    else if (/^[Ff]alse$/.test(t)) v = false;
    else if (/^[Nn]one$/.test(t)) v = null;
    else if (t === '(') {
      v = or();
      eat(')');
    } else if (t === '[') {
      v = [];
      while (!is(']')) {
        v.push(or());
        if (is(',')) i++;
        else break;
      }
      eat(']');
    } else if (t === '-') return -Number(one());
    else {
      if (!(t in vars)) return lost(`'${t}' is undefined`);
      v = render(vars[t]!, vars);
    }
    return after(v);
  };
  /** A name that nobody knows is only a mistake if nobody asks about it. */
  const lost = (text: string): Yaml => {
    let k = i;
    while (toks[k] === '.' || toks[k] === '[') k += 2 + Number(toks[k] === '[');
    if (toks[k] === '|' && /^(default|d)$/.test(toks[k + 1] ?? '')) {
      i = k + 2;
      const v = is('(') ? (args()[0] ?? '') : '';
      return after(v);
    }
    if (toks[k] === 'is' && (toks[k + 1] === 'defined' || (toks[k + 1] === 'not' && toks[k + 2] === 'defined') || toks[k + 1] === 'undefined')) {
      i = k;
      return UNKNOWN as unknown as Yaml;
    }
    throw new Undefined(text);
  };
  const after = (from: Yaml): Yaml => {
    let v = from;
    for (;;) {
      if (is('.')) {
        const k = toks[i + 1]!;
        i += 2;
        if (is('(') && typeof v === 'string') {
          const a = args();
          v = k === 'split' ? v.split(a.length ? String(a[0]) : /\s+/) : k === 'strip' ? v.trim() : k === 'startswith' ? v.startsWith(String(a[0])) : k === 'endswith' ? v.endsWith(String(a[0])) : k === 'upper' ? v.toUpperCase() : k === 'lower' ? v.toLowerCase() : v;
          continue;
        }
        const o = v as Dict;
        if (o === null || typeof o !== 'object' || !(k in o)) return lost(`object of type '${v === null ? 'NoneType' : Array.isArray(v) ? 'list' : typeof v === 'object' ? 'dict' : typeof v === 'string' ? 'str' : 'int'}' has no attribute '${k}'`);
        v = o[k]!;
      } else if (is('[')) {
        i++;
        const k = or();
        eat(']');
        const o = v as Dict;
        const x = Array.isArray(v) ? v[(k as number) < 0 ? v.length + (k as number) : (k as number)] : o?.[String(k)];
        if (x === undefined) return lost(Array.isArray(v) ? `list object has no element ${k}` : `object of type 'dict' has no attribute '${k}'`);
        v = x;
      } else if (is('|')) {
        const f = toks[i + 1]!;
        i += 2;
        const a = is('(') ? args() : [];
        if (/^(default|d)$/.test(f)) {
          if (a[1] === true && !truth(v)) v = a[0] ?? '';
          continue;
        }
        if (!FILTER[f]) throw new Mistake(`Syntax error in expression: No filter named '${f}'.`);
        v = FILTER[f](v, a);
      } else return v;
    }
  };
  const times = (): Yaml => {
    let v = one();
    while (is('*', '/', '//', '%')) {
      const o = toks[i++];
      const w = Number(one());
      v = o === '*' ? Number(v) * w : o === '/' ? Number(v) / w : o === '//' ? Math.floor(Number(v) / w) : Number(v) % w;
    }
    return v;
  };
  const plus = (): Yaml => {
    let v = times();
    while (is('+', '-', '~')) {
      const o = toks[i++];
      const w = times();
      v = o === '~' ? show(v) + show(w) : o === '-' ? Number(v) - Number(w) : Array.isArray(v) ? [...v, ...(w as Yaml[])] : typeof v === 'string' ? v + String(w) : Number(v) + Number(w);
    }
    return v;
  };
  const than = (): Yaml => {
    const v = plus();
    if (is('==', '!=', '<', '>', '<=', '>=')) {
      const o = toks[i++];
      const w = plus();
      return o === '==' ? same(v, w) : o === '!=' ? !same(v, w) : o === '<' ? v! < w! : o === '>' ? v! > w! : o === '<=' ? v! <= w! : v! >= w!;
    }
    if (is('in') || (is('not') && toks[i + 1] === 'in')) {
      const not = is('not');
      i += not ? 2 : 1;
      const w = plus();
      return (Array.isArray(w) ? w.some((x) => same(x, v)) : typeof w === 'string' ? w.includes(String(v)) : !!w && String(v) in (w as Dict)) !== not;
    }
    if (is('is')) {
      i++;
      const not = is('not');
      if (not) i++;
      const t = toks[i++]!;
      const r = v as Result;
      const yes = t === 'defined' ? (v as unknown) !== UNKNOWN : t === 'undefined' ? (v as unknown) === UNKNOWN : t === 'changed' ? !!r.changed : t === 'failed' ? !!r.failed : t === 'skipped' ? !!r.skipped : /^succe/.test(t) ? !r.failed : t === 'none' ? v === null : t === 'match' ? new RegExp(`^(?:${args()[0]})`).test(String(v)) : t === 'search' ? new RegExp(String(args()[0])).test(String(v)) : truth(v);
      return yes !== not;
    }
    return v;
  };
  const no = (): Yaml => (is('not') ? (i++, !truth(no())) : than());
  const and = (): Yaml => {
    let v = no();
    while (is('and')) {
      i++;
      const skip = !truth(v);
      const w = skip ? quiet(no) : no();
      if (!skip) v = w;
    }
    return v;
  };
  const or = (): Yaml => {
    let v = and();
    while (is('or')) {
      i++;
      const skip = truth(v);
      const w = skip ? quiet(and) : and();
      if (!skip) v = w;
    }
    if (is('if')) {
      i++;
      const yes = truth(and());
      eat('else');
      const w = quiet(or);
      return yes ? v : w;
    }
    return v;
  };
  /** The other side of `and` does not count any more, whatever is in it. */
  const quiet = (f: () => Yaml): Yaml => {
    try {
      return f();
    } catch (e) {
      if (!(e instanceof Undefined)) throw e;
      while (i < toks.length && !is('and', 'or', ')', ']', ',', 'if', 'else')) i++;
      return null;
    }
  };
  const v = or();
  if (i < toks.length) throw new Mistake('Syntax error in expression: chunk after expression');
  return v;
}
const UNKNOWN = Symbol('unknown');
const show = (v: Yaml): string => (v === null ? 'None' : label(v));
/** Fills in what stands in {{ }}. A text that is nothing else keeps its kind: a list stays a list. */
export function render(v: Yaml, vars: Dict): Yaml {
  if (Array.isArray(v)) return v.map((x) => render(x, vars));
  if (v !== null && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, render(x, vars)]));
  if (typeof v !== 'string' || !v.includes('{{')) return v;
  const whole = /^\{\{((?:(?!\}\}).)*)\}\}$/s.exec(v);
  if (whole) return value(whole[1]!, vars);
  return v.replace(/\{\{(.*?)\}\}/gs, (_, x: string) => show(value(x, vars)));
}
/** A whole file with {% for %} and {% if %}. */
export function template(text: string, vars: Dict): string {
  const bits = text.replace(/\{#.*?#\}\n?/gs, '').split(/(\{%-?.*?-?%\}\n?)/s);
  let i = 0;
  const run = (v: Dict, on: boolean): [string, string] => {
    let out = '';
    while (i < bits.length) {
      const b = bits[i++]!;
      const m = /^\{%-?\s*(\w+)\s*(.*?)\s*-?%\}\n?$/s.exec(b);
      if (!m) {
        if (on) out += b.replace(/\{\{(.*?)\}\}/gs, (_, x: string) => show(value(x, v)));
        continue;
      }
      const [, word, rest] = m as unknown as [string, string, string];
      if (word === 'if') {
        let yes = on && truth(value(rest, v));
        let done = yes;
        for (;;) {
          const [t, end] = run(v, yes);
          if (yes) out += t;
          if (end === 'endif') break;
          yes = on && !done && (end === 'else' || truth(value(end.replace(/^elif\s+/, ''), v)));
          done ||= yes;
        }
      } else if (word === 'for') {
        const f = /^(\w+)(?:\s*,\s*(\w+))?\s+in\s+(.*)$/s.exec(rest)!;
        const all = on ? value(f[3]!, v) : [];
        const items: Yaml[] = Array.isArray(all) ? all : Object.entries(all as Dict).map((e) => e as Yaml[]);
        const start = i;
        items.forEach((x, k) => {
          i = start;
          out += run({ ...v, ...(f[2] ? { [f[1]!]: (x as Yaml[])[0]!, [f[2]]: (x as Yaml[])[1]! } : { [f[1]!]: x }), loop: { index: k + 1, index0: k, first: !k, last: k === items.length - 1 } }, true)[0];
        });
        if (!items.length) run(v, false);
      } else if (word === 'set') {
        const s = /^(\w+)\s*=\s*(.*)$/s.exec(rest);
        if (s && on) v = { ...v, [s[1]!]: value(s[2]!, v) };
      } else return [out, /^(end\w+|else)$/.test(word) ? word : `${word} ${rest}`];
    }
    return [out, ''];
  };
  return run(vars, true)[0];
}

/* ---------------------------------------------------------- the runner */

/** How to get to another machine, see net.ts. */
export interface Net {
  connect: (x: Call, target: string, o?: { quiet?: boolean; batch?: boolean }) => { to: Linux; user: string } | number;
  there: <R>(to: Linux, f: () => R) => R;
}
interface On {
  m: Linux;
  user: string;
  root: boolean;
  /** Runs a line there. */
  sh: (cmd: string, dir?: string) => { rc: number; out: string; err: string };
  check: boolean;
}

export function ansible(m: Linux, T: Record<string, Tool>, net: Net): void {
  const { fs } = m;

  /* -------------------------------------------------- locked files */

  /** What stands in the ansible.cfg of this folder. */
  const setting = (x: Call, name: string): string | undefined => {
    const cfg = fs.abs('ansible.cfg', x.s.cwd);
    return fs.is(cfg, 'file') ? new RegExp(`^\\s*${name}\\s*=\\s*(\\S+)`, 'm').exec(fs.read(cfg))?.[1] : undefined;
  };
  /** Passwords that have been used here. Whoever is asked for one knows it. */
  const known = new Set([TYPED]);
  /** The keys for this command. */
  let keys: string[] = [];
  /** Everything that came out of a locked file. It is never shown. */
  const secrets = new Set<string>();
  class NoKey extends Error {}
  /** Asks for the password, or takes it from a file. With `twice`, it is a new one. */
  const unlock = (x: Call, must = false): string | undefined => {
    const at = x.a.findIndex((a) => /^--vault-pass(word)?-file(=|$)/.test(a));
    const said = at >= 0 ? (/=(.*)/.exec(x.a[at]!)?.[1] ?? x.a[at + 1] ?? '') : (x.s.env.get('ANSIBLE_VAULT_PASSWORD_FILE') ?? setting(x, 'vault_password_file'));
    secrets.clear();
    keys = [];
    if (said) {
      const p = fs.abs(said.replace(/^~/, x.s.env.get('HOME') ?? ''), x.s.cwd);
      if (!fs.is(p, 'file')) return `[WARNING]: Error getting vault password file (default): The vault password file ${p} was not found\n[ERROR]: The vault password file ${p} was not found\n`;
      keys = [fs.read(p, x.s.user).trim()];
      known.add(keys[0]!);
    } else if (must || x.a.some((a) => /^(-J|--ask-vault-pass(word)?)$/.test(a))) {
      const fresh = /^encrypt/.test(x.a[0] ?? '');
      x.io.out(fresh ? 'New Vault password: \nConfirm New Vault password: \n' : 'Vault password: \n');
      keys = fresh ? [TYPED] : [...known];
    }
    return undefined;
  };
  /** The text of a file, also if it is locked. */
  const plain = (text: string): string => {
    if (!text.startsWith(LOCKED)) return text;
    const t = keys.length ? open(text, keys) : undefined;
    if (t === undefined) throw new NoKey(keys.length ? 'Decryption failed (no vault secrets were found that could decrypt).' : 'Attempting to decrypt but no vault secrets found.');
    try {
      const all = (v: Yaml): void => (v && typeof v === 'object' ? Object.values(v).forEach(all) : v === null || v === '' ? undefined : void secrets.add(String(v)));
      all(yaml(t));
    } catch {
      secrets.add(t.trim());
    }
    return t;
  };
  /** Values from locked files do not appear on the screen, wherever they turn up. */
  const hiding = (io: Io): Io => {
    const hide = (t: string) => [...secrets].sort((a, b) => b.length - a.length).reduce((u, s) => u.replaceAll(s, '$REDACTED$'), t);
    return { ...io, out: (t) => io.out(hide(t)), err: (t) => io.err(hide(t)) };
  };
  T['ansible-vault'] = (x) => {
    const { io, s } = x;
    const [what, ...rest] = x.a;
    const files = rest.filter((a, i) => !a.startsWith('-') && !/^--vault-pass(word)?-file$/.test(rest[i - 1] ?? ''));
    if (!what || !/^(encrypt|decrypt|view|create|edit|rekey|encrypt_string)$/.test(what)) return io.err(`usage: ansible-vault [-h] [--version] [-v]\n                     {create,decrypt,edit,view,encrypt,encrypt_string,rekey} ...\nansible-vault: error: ${what ? `argument action: invalid choice: '${what}' (choose from create, decrypt, edit, view, encrypt, encrypt_string, rekey)` : 'the following arguments are required: action'}\n`), 2;
    if (/^(create|edit|rekey|encrypt_string)$/.test(what)) return io.err(`Not in here: ansible-vault ${what} opens an editor, or wants to be typed in. Use encrypt, view and decrypt.\n`), 1;
    const bad = unlock(x, true);
    if (bad) return io.err(bad), 1;
    for (const f of files) {
      const p = fs.abs(f, s.cwd);
      if (!fs.is(p, 'file')) return io.err(`[ERROR]: Unable to read source file (${p}): [Errno 2] No such file or directory: '${p}'\n`), 1;
      const text = fs.read(p, s.user);
      if (what === 'encrypt') {
        if (text.startsWith(LOCKED)) return io.err('[ERROR]: input is already encrypted\n'), 1;
        fs.write(p, close(text, keys[0]!), s.user);
        fs.find(p)!.mode = 0o600;
        continue;
      }
      const name = what === 'view' ? f : p;
      const why = !text.startsWith(LOCKED) ? 'Input is not vault encrypted data.' : open(text, keys) === undefined ? 'Decryption failed (no vault secrets were found that could decrypt).' : '';
      if (why) return io.err(`[ERROR]: Failed to ${what} '${name}': ${why}\n\nFailed to ${what} '${name}'.\n\n<<< caused by >>>\n\n${why}\nOrigin: ${p}\n\n`), 1;
      const t = open(text, keys)!;
      if (what === 'view') io.out(t);
      else fs.write(p, t, s.user);
    }
    if (what !== 'view' && io.tty) io.err(`${what === 'encrypt' ? 'En' : 'De'}cryption successful\n`);
    return 0;
  };

  /* ------------------------------------------------------- the machines */

  const inventory = (x: Call): { hosts: Host[]; groups: Map<string, string[]>; locked?: string } | string => {
    const i = x.a.findIndex((a) => a === '-i' || a === '--inventory');
    const said = setting(x, 'inventory');
    const name = i >= 0 ? (x.a[i + 1] ?? '') : (said ?? '/etc/ansible/hosts');
    const path = fs.abs(name.replace(/^~/, x.s.env.get('HOME') ?? ''), x.s.cwd);
    const hosts = new Map<string, Host>();
    const groups = new Map<string, string[]>([['ungrouped', []]]);
    const kids = new Map<string, string[]>();
    const vars = new Map<string, Dict>();
    const pairs = (t: string): Dict => Object.fromEntries([...t.matchAll(/(\w+)=("[^"]*"|'[^']*'|\S+)/g)].map((r) => [r[1]!, r[2]!.replace(/^(["'])(.*)\1$/, '$2')]).map(([k, v]) => [k!, /^\d+$/.test(v!) ? Number(v) : v!]));
    if (/,/.test(name)) for (const h of name.split(',').filter(Boolean)) (hosts.set(h, { name: h, vars: {}, groups: [] }), groups.get('ungrouped')!.push(h));
    else if (!fs.is(path, 'file')) return `[WARNING]: Unable to parse ${path} as an inventory source\n[WARNING]: No inventory was parsed, only implicit localhost is available\n`;
    else {
      let at = 'ungrouped';
      let kind = '';
      for (const raw of lines(fs.read(path, x.s.user))) {
        const l = raw.replace(/\s[#;].*$|^[#;].*$/, '').trim();
        if (!l) continue;
        const h = /^\[([\w.-]+)(?::(vars|children))?\]$/.exec(l);
        if (h) {
          [at, kind] = [h[1]!, h[2] ?? ''];
          if (!kind && !groups.has(at)) groups.set(at, []);
          continue;
        }
        if (kind === 'vars') {
          const v = /^(\w+)\s*=\s*(.*)$/.exec(l);
          if (v) vars.set(at, { ...vars.get(at), [v[1]!]: /^\d+$/.test(v[2]!) ? Number(v[2]) : v[2]!.replace(/^(["'])(.*)\1$/, '$2') });
        } else if (kind === 'children') kids.set(at, [...(kids.get(at) ?? []), l]);
        else {
          const [n, ...rest] = l.split(/\s+/) as [string, ...string[]];
          const r = /^(.*)\[(\d+):(\d+)\](.*)$/.exec(n);
          for (const one of r ? Array.from({ length: Number(r[3]) - Number(r[2]) + 1 }, (_, k) => `${r[1]}${String(Number(r[2]) + k).padStart(/^0/.test(r[2]!) ? r[2]!.length : 1, '0')}${r[4]}`) : [n]) {
            if (!hosts.has(one)) hosts.set(one, { name: one, vars: {}, groups: [] });
            Object.assign(hosts.get(one)!.vars, pairs(rest.join(' ')));
            if (!groups.get(at)!.includes(one)) groups.get(at)!.push(one);
          }
        }
      }
      const all = (g: string): string[] => [...new Set([...(groups.get(g) ?? []), ...(kids.get(g) ?? []).flatMap(all)])];
      for (const g of kids.keys()) groups.set(g, all(g));
    }
    /** group_vars/web.yml and host_vars/web1.yml stand beside the inventory. */
    let locked: string | undefined;
    const beside = (dir: string, n: string): Dict => {
      const p = ['yml', 'yaml'].map((e) => `${parent(path)}/${dir}/${n}.${e}`).find((q) => fs.is(q, 'file'));
      if (!p) return {};
      try {
        return (yaml(plain(fs.read(p))) as Dict) ?? {};
      } catch (e) {
        if (!(e instanceof NoKey)) throw e;
        locked = e.message;
        return {};
      }
    };
    for (const h of hosts.values()) {
      h.groups = [...groups].filter(([g, l]) => g !== 'ungrouped' && l.includes(h.name)).map(([g]) => g).sort();
      h.vars = { ...vars.get('all'), ...beside('group_vars', 'all'), ...Object.assign({}, ...h.groups.map((g) => ({ ...vars.get(g), ...beside('group_vars', g) }))), ...h.vars, ...beside('host_vars', h.name) };
    }
    return { hosts: [...hosts.values()], groups, ...(locked ? { locked } : {}) };
  };
  /** web, all, web:db, web:!web2, web* */
  const pick = (inv: { hosts: Host[]; groups: Map<string, string[]> }, pattern: string, io: Io): Host[] => {
    let out: Host[] = [];
    for (const p of pattern.split(/[:,]/).filter(Boolean)) {
      const n = p.replace(/^[!&]/, '');
      const re = new RegExp(`^${n.replace(/\./g, '\\.').replace(/\*/g, '.*')}$`);
      const hit = inv.hosts.filter((h) => n === 'all' || re.test(h.name) || h.groups.some((g) => re.test(g)) || (n === 'ungrouped' && inv.groups.get(n)!.includes(h.name)));
      if (!hit.length && n !== 'all') io.err(`[WARNING]: Could not match supplied host pattern, ignoring: ${n}\n`);
      out = p[0] === '!' ? out.filter((h) => !hit.includes(h)) : p[0] === '&' ? out.filter((h) => hit.includes(h)) : [...out, ...hit.filter((h) => !out.includes(h))];
    }
    return inv.hosts.filter((h) => out.includes(h));
  };
  const reach = (x: Call, h: Host): On | string => {
    if (h.vars.ansible_connection === 'local' || h.name === 'localhost') return on(m, x.s.user, x);
    let said = '';
    const user = h.vars.ansible_user ?? h.vars.ansible_ssh_user;
    const c = net.connect({ ...x, io: { ...x.io, err: (t) => void (said += t) } }, `${user ? `${user}@` : ''}${h.vars.ansible_host ?? h.name}`, { quiet: true, batch: true });
    if (typeof c !== 'number') return on(c.to, c.user, x);
    return `Failed to connect to the host via ssh: ${said.replace(/^Warning: Permanently added.*\n/gm, '').trim()}`;
  };
  const on = (to: Linux, user: string, x: Call): On => {
    const o: On = {
      m: to,
      user,
      root: false,
      check: x.a.includes('--check') || x.a.includes('-C'),
      sh: (cmd, dir) =>
        net.there(to, () => {
          let [out, err] = ['', ''];
          const s = to.sh.session(o.root ? 'root' : user);
          if (dir) s.cwd = dir;
          to.sh.rest();
          const rc = to.sh.script(cmd, s, { in: { s: '' }, out: (t) => void (out += t), err: (t) => void (err += t), tty: false });
          return { rc, out, err };
        }),
    };
    return o;
  };
  const facts = (o: On, h: Host, inv: { hosts: Host[]; groups: Map<string, string[]> }): Dict => ({
    ansible_hostname: o.m.host, ansible_distribution: 'Ubuntu', ansible_distribution_version: '24.04', ansible_os_family: 'Debian', ansible_system: 'Linux', ansible_architecture: 'x86_64', ansible_memtotal_mb: 3906, ansible_processor_vcpus: 2, ansible_default_ipv4: { address: o.m.ip }, ansible_facts: { hostname: o.m.host, distribution: 'Ubuntu', os_family: 'Debian', default_ipv4: { address: o.m.ip } }, ansible_managed: 'Ansible managed',
    ...magic(h, inv),
  });
  const magic = (h: Host, inv: { hosts: Host[]; groups: Map<string, string[]> }): Dict => ({ inventory_hostname: h.name, group_names: h.groups, groups: Object.fromEntries([...inv.groups, ['all', inv.hosts.map((k) => k.name)] as const].map(([g, l]) => [g, [...l]])), hostvars: Object.fromEntries(inv.hosts.map((k) => [k.name, { ansible_host: k.name, ...k.vars }])) });

  /* -------------------------------------------------------- the modules */

  /** Rights and owners, the same for files, copies and templates. */
  const dress = (o: On, path: string, a: Dict, diffs: string[] = []): boolean => {
    const n = o.m.fs.find(path)!;
    let did = false;
    const [was, now]: Dict[] = [{ path }, { path }];
    const set = <K extends 'mode' | 'user' | 'group'>(k: K, v: (typeof n)[K]) => {
      if (n[k] === v) return;
      did = true;
      const [name, f] = k === 'mode' ? ['mode', (y: unknown) => (y as number).toString(8).padStart(4, '0')] as const : [k === 'user' ? 'owner' : 'group', String] as const;
      [was![name], now![name]] = [f(n[k]), f(v)];
      if (!o.check) n[k] = v;
    };
    if (a.mode !== undefined && a.mode !== null) {
      const t = String(a.mode);
      if (typeof a.mode === 'number') set('mode', a.mode & 0o7777);
      else if (/^[0-7]+$/.test(t)) set('mode', parseInt(t, 8));
      else {
        const old = n.mode;
        o.sh(`chmod ${t} '${path}'`);
        if (n.mode !== old) did = true;
      }
    }
    if (a.owner) {
      if (!o.m.fs.users.has(String(a.owner))) throw new Mistake(`chown failed: failed to look up user ${a.owner}`);
      set('user', String(a.owner));
    }
    if (a.group) {
      if (!o.m.fs.groups.has(String(a.group))) throw new Mistake(`chgrp failed: failed to look up group ${a.group}`);
      set('group', String(a.group));
    }
    const text = (d: Dict) => `${JSON.stringify(Object.fromEntries(Object.entries(d).sort(([p], [q]) => (p < q ? -1 : 1))), null, 4)}\n`;
    if (Object.keys(was!).length > 1) diffs.push(`--- before\n+++ after\n${hunks(text(was!), text(now!))}`);
    return did;
  };
  /** Puts a text into a file over there, if it is not there already. */
  const place = (o: On, dest: string, text: string, a: Dict, diffs: string[], from: string): Result => {
    const f = o.m.fs;
    const old = f.is(dest, 'file') ? f.read(dest) : undefined;
    if (f.is(dest, 'dir')) throw new Mistake(`can not use content with a dir as dest`);
    // When it only looks, the task before may have been the one that makes the folder.
    if (!f.is(parent(dest), 'dir') && !o.check) throw new Mistake(`Destination directory ${parent(dest)} does not exist`);
    const changed = old !== text;
    if (changed) {
      diffs.push(`--- before${old === undefined ? '' : `: ${dest}`}\n+++ after: ${from}\n${hunks(old ?? '', text)}`);
      if (!o.check) {
        if (a.validate) {
          f.write('/tmp/.ansible_new', text);
          const v = o.sh(String(a.validate).replace('%s', '/tmp/.ansible_new'));
          f.drop('/tmp/.ansible_new');
          if (v.rc) throw new Mistake(`failed to validate: rc:${v.rc} error:${v.err.trim()}`);
        }
        if (a.backup && old !== undefined) f.write(`${dest}.${o.m.pid++}.2026-06-01@09:00:00~`, old);
        f.write(dest, text, o.root ? 'root' : o.user);
      }
    }
    // The rights of a file that was not there before are no difference.
    const did = f.is(dest) ? dress(o, dest, a, old === undefined ? [] : diffs) : false;
    return { changed: changed || did, dest };
  };
  const home = (t: string, o: On) => o.m.fs.abs(t.replace(/^~(?=\/|$)/, o.m.fs.users.get(o.root ? 'root' : o.user)!.home), o.m.fs.users.get(o.user)!.home);
  const need = (a: Dict, ...names: string[]) => {
    const gone = names.filter((n) => a[n] === undefined || a[n] === null);
    if (gone.length) throw new Mistake(`missing required arguments: ${gone.join(', ')}`);
  };

  interface Job {
    o: On;
    a: Dict;
    vars: Dict;
    x: Call;
    /** The folder of the playbook, or of the role. */
    dir: string;
    diffs: string[];
  }
  const source = (j: Job, name: string, folder: string): string => {
    const tries = name.startsWith('/') ? [name] : [`${j.dir}/${folder}/${name}`, `${j.dir}/${name}`];
    const p = tries.find((q) => fs.is(q, 'file'));
    if (!p) throw new Mistake(folder === 'templates' ? `Could not find or access '${name}'\nSearched in:\n\t${tries.join('\n\t')} on the Ansible Controller.` : `Could not find or access '${name}'\nSearched in:\n\t${tries.join('\n\t')} on the Ansible Controller.`);
    return p;
  };
  const M: Record<string, (j: Job) => Result> = {
    ping: () => ({ changed: false, ping: 'pong' }),
    debug: ({ a, vars }) => ({ changed: false, ...(a.var !== undefined ? { [String(a.var)]: quietly(() => value(String(a.var), vars)) } : { msg: a.msg ?? 'Hello world!' }) }),
    set_fact: ({ a }) => ({ changed: false, ansible_facts: { ...a } }),
    fail: ({ a }) => ({ changed: false, failed: true, msg: a.msg ?? 'Failed as requested from task' }),
    pause: ({ a, x }) => (x.sh.wait(Number(a.seconds ?? 0) + 60 * Number(a.minutes ?? 0)), { changed: false }),
    assert: ({ a, vars }) => {
      for (const t of Array.isArray(a.that) ? a.that : [a.that!]) if (!(typeof t === 'boolean' ? t : truth(value(String(t), vars)))) return { changed: false, failed: true, evaluated_to: false, assertion: t, msg: a.fail_msg ?? a.msg ?? 'Assertion failed' };
      return { changed: false, msg: a.success_msg ?? 'All assertions passed' };
    },
    command: ({ o, a }) => {
      const line = String(a._raw ?? a.cmd ?? '');
      const at = a.chdir ? home(String(a.chdir), o) : undefined;
      if (a.creates && o.m.fs.is(home(String(a.creates), o))) return { changed: false, rc: 0, stdout: `skipped, since ${a.creates} exists`, stderr: '', cmd: line, msg: `Did not run command since '${a.creates}' exists` };
      if (o.check) return { changed: false, skipped: true };
      // No shell: a pipe is only a letter here.
      const words = [...line.matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g)].map((r) => r[1] ?? r[2] ?? r[3]!);
      const r = o.sh(words.map((w) => `'${w.replace(/'/g, `'\\''`)}'`).join(' '), at);
      if (r.rc === 127) return { changed: false, failed: true, rc: 2, cmd: line, stdout: '', stderr: '', msg: `Error executing command: [Errno 2] No such file or directory: b'${words[0]}'` };
      return { changed: true, rc: r.rc, stdout: r.out.replace(/\n$/, ''), stderr: r.err.replace(/\n$/, ''), cmd: words, stdout_lines: lines(r.out), ...(r.rc ? { failed: true, msg: 'The command exited with a non-zero return code.' } : {}) };
    },
    shell: ({ o, a }) => {
      const line = String(a._raw ?? a.cmd ?? '');
      if (a.creates && o.m.fs.is(home(String(a.creates), o))) return { changed: false, rc: 0, stdout: `skipped, since ${a.creates} exists`, stderr: '', cmd: line };
      if (o.check) return { changed: false, skipped: true };
      const r = o.sh(line, a.chdir ? home(String(a.chdir), o) : undefined);
      return { changed: true, rc: r.rc, stdout: r.out.replace(/\n$/, ''), stderr: r.err.replace(/\n$/, ''), cmd: line, stdout_lines: lines(r.out), ...(r.rc ? { failed: true, msg: 'The command exited with a non-zero return code.' } : {}) };
    },
    copy: (j) => {
      const { o, a } = j;
      need(a, 'dest');
      if (a.content === undefined && a.src === undefined) throw new Mistake('src (or content) is required');
      const p = a.content === undefined ? source(j, String(a.src), 'files') : '';
      const text = p ? plain(fs.read(p, j.x.s.user)) : typeof a.content === 'object' ? json(a.content!) : String(a.content);
      let dest = home(String(a.dest), o);
      if (p && (String(a.dest).endsWith('/') || o.m.fs.is(dest, 'dir'))) dest = `${dest.replace(/\/$/, '')}/${last(p)}`;
      return place(o, dest, text, a, j.diffs, p || dest);
    },
    template: (j) => {
      const { o, a } = j;
      need(a, 'src', 'dest');
      const p = source(j, String(a.src), 'templates');
      let dest = home(String(a.dest), o);
      if (String(a.dest).endsWith('/') || o.m.fs.is(dest, 'dir')) dest = `${dest.replace(/\/$/, '')}/${last(p).replace(/\.j2$/, '')}`;
      return place(o, dest, template(plain(fs.read(p, j.x.s.user)), j.vars), a, j.diffs, p);
    },
    file: ({ o, a, diffs }) => {
      const turns = (from: string, to: string) => diffs.push(`--- before\n+++ after\n${hunks(`{\n    "path": "${path}",\n    "state": "${from}"\n}\n`, `{\n    "path": "${path}",\n    "state": "${to}"\n}\n`)}`);
      const path0 = a.path ?? a.dest ?? a.name;
      if (!path0) throw new Mistake('missing required arguments: path');
      const path = home(String(path0), o);
      const f = o.m.fs;
      const state = String(a.state ?? (f.is(path, 'dir') ? 'directory' : 'file'));
      const me = o.root ? 'root' : o.user;
      if (!['absent', 'directory', 'file', 'hard', 'link', 'touch'].includes(state)) throw new Mistake(`value of state must be one of: absent, directory, file, hard, link, touch, got: ${state}`);
      let changed = false;
      if (state === 'absent') {
        if (!f.is(path)) return { changed: false, path, state };
        turns(f.is(path, 'dir') ? 'directory' : 'file', 'absent');
        if (!o.check) f.drop(path);
        return { changed: true, path, state };
      }
      if (state === 'directory') {
        if (f.is(path, 'file')) throw new Mistake(`${path} already exists as a file`);
        if (!f.is(path)) {
          changed = true;
          turns('absent', 'directory');
          if (!o.check) f.mkdirs(path, me);
        }
      } else if (state === 'touch') {
        changed = true;
        if (!o.check) f.write(path, '', me, { add: true });
      } else if (state === 'link') {
        need(a, 'src');
        const old = f.is(path) ? f.find(path, 'root', false) : f.is(parent(path), 'dir') ? f.find(path, 'root', false) : undefined;
        if (old?.kind === 'link' && old.data === a.src) return { changed: false, dest: path, src: a.src!, state };
        if (old && old.kind !== 'link' && !a.force) throw new Mistake(`refusing to convert from ${old.kind === 'dir' ? 'directory' : 'file'} to symlink for ${path}`);
        turns(old ? 'file' : 'absent', 'link');
        if (!o.check) {
          if (old) f.drop(path);
          f.put(path, f.make('link', me, 0o777, String(a.src)));
        }
        return { changed: true, dest: path, src: a.src!, state };
      } else if (!f.is(path)) throw new Mistake(`file (${path}) is absent, cannot continue`);
      if (f.is(path)) {
        if (dress(o, path, a, changed ? [] : diffs)) changed = true;
        if (a.recurse) for (const [p] of f.all(path)) if (dress(o, p, { owner: a.owner ?? null, group: a.group ?? null })) changed = true;
      }
      return { changed, path, state };
    },
    lineinfile: ({ o, a, diffs }) => {
      const path = home(String(a.path ?? a.dest ?? ''), o);
      const f = o.m.fs;
      if (!f.is(path, 'file') && !a.create) return { changed: false, failed: true, rc: 257, msg: `Destination ${path} does not exist !` };
      const old = f.is(path, 'file') ? f.read(path) : '';
      const l = lines(old);
      const re = a.regexp ? new RegExp(String(a.regexp)) : undefined;
      let msg = '';
      if (a.state === 'absent') {
        const keep = l.filter((t) => (re ? !re.test(t) : t !== String(a.line)));
        if (keep.length < l.length) msg = `${l.length - keep.length} line(s) removed`;
        l.splice(0, l.length, ...keep);
      } else {
        need(a, 'line');
        const line = String(a.line);
        const at = re ? l.findLastIndex((t) => re.test(t)) : l.indexOf(line);
        if (at >= 0) {
          if (l[at] !== line) ((l[at] = line), (msg = 'line replaced'));
        } else if (!l.includes(line)) {
          const after = a.insertafter && a.insertafter !== 'EOF' ? l.findLastIndex((t) => new RegExp(String(a.insertafter)).test(t)) : -1;
          const before = a.insertbefore ? (a.insertbefore === 'BOF' ? 0 : l.findLastIndex((t) => new RegExp(String(a.insertbefore)).test(t))) : -1;
          l.splice(before >= 0 ? before : after >= 0 ? after + 1 : l.length, 0, line);
          msg = 'line added';
        }
      }
      if (msg) {
        const text = l.map((t) => `${t}\n`).join('');
        diffs.push(`--- before: ${path} (content)\n+++ after: ${path} (content)\n${hunks(old, text)}`);
        if (!o.check) {
          if (a.validate) {
            f.write('/tmp/.ansible_new', text);
            const v = o.sh(String(a.validate).replace('%s', '/tmp/.ansible_new'));
            f.drop('/tmp/.ansible_new');
            if (v.rc) throw new Mistake(`failed to validate: rc:${v.rc} error:${v.err.trim()}`);
          }
          f.write(path, text, o.root ? 'root' : o.user);
        }
      }
      return { changed: !!msg || (f.is(path) && dress(o, path, a, diffs)), msg };
    },
    apt: ({ o, a }) => {
      if (!o.root) throw new Mistake("Failed to lock apt for exclusive operation: Failed to lock directory /var/lib/apt/lists/: E:Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)");
      let changed = false;
      if (a.update_cache) o.sh('apt-get update');
      if (a.upgrade) {
        const open = lines(o.sh('apt list --upgradable').out).length - 1;
        if (open && !o.check) o.sh('apt-get upgrade -y');
        return { changed: open > 0, msg: `${open} upgraded` };
      }
      const state = String(a.state ?? 'present');
      for (const n of list(a.name ?? a.pkg ?? null)) {
        const sim = o.sh(`apt-get install -s ${n}`);
        const have = /already the newest/.test(sim.out) || /^Inst \S+ \[/m.test(sim.out);
        if (state === 'absent') {
          if (have) ((changed = true), o.check || o.sh(`apt-get remove -y ${n}`));
          continue;
        }
        if (sim.rc) throw new Mistake(`No package matching '${n}' is available`);
        if (have && !(state === 'latest' && /^Inst/m.test(sim.out))) continue;
        changed = true;
        if (!o.check) o.sh(`apt-get install -y ${n}`);
      }
      return { changed };
    },
    service: ({ o, a }) => {
      const n = String(a.name ?? '').replace(/\.service$/, '');
      if (a.daemon_reload && !o.check) o.sh('systemctl daemon-reload');
      if (!a.name) return { changed: false };
      const unit = /\.timer$/.test(n) ? n : `${n}.service`;
      if (/could not be found/.test(o.sh(`systemctl status ${unit}`).err)) throw new Mistake(`Could not find the requested service ${n}: host`);
      if (!o.root && (a.state || a.enabled !== undefined)) throw new Mistake(`Failed to ${a.state ? 'start' : 'enable'} ${unit}: Interactive authentication required.`);
      let changed = false;
      const go = (what: string, word: string) => {
        changed = true;
        if (o.check) return;
        const r = o.sh(`systemctl ${what} ${unit}`);
        if (r.rc) throw new Mistake(`Unable to ${word} service ${n}: ${r.err.trim()}`);
      };
      if (a.enabled !== undefined && a.enabled !== null) {
        const now = o.sh(`systemctl is-enabled ${unit}`).out.trim() === 'enabled';
        if (now !== truth(a.enabled)) go(truth(a.enabled) ? 'enable' : 'disable', truth(a.enabled) ? 'enable' : 'disable');
      }
      if (a.state) {
        const now = o.sh(`systemctl is-active ${unit}`).out.trim() === 'active';
        const s = String(a.state);
        if (!['started', 'stopped', 'restarted', 'reloaded'].includes(s)) throw new Mistake(`value of state must be one of: reloaded, restarted, started, stopped, got: ${s}`);
        if (s === 'started' && !now) go('start', 'start');
        else if (s === 'stopped' && now) go('stop', 'stop');
        else if (s === 'restarted') go('restart', 'restart');
        else if (s === 'reloaded') go(now ? 'reload' : 'start', 'reload');
      }
      return { changed, name: n, ...(a.state ? { state: String(a.state).replace('restarted', 'started').replace('reloaded', 'started') } : {}) };
    },
    user: ({ o, a }) => {
      need(a, 'name');
      const n = String(a.name);
      const u = o.m.fs.users.get(n);
      if (a.state === 'absent') {
        if (!u) return { changed: false, name: n, state: 'absent' };
        if (!o.check) o.sh(`userdel ${a.remove ? '-r ' : ''}${n}`);
        return { changed: true, name: n, state: 'absent' };
      }
      if (!o.root) throw new Mistake('useradd: Permission denied.\nuseradd: cannot lock /etc/passwd; try again later.');
      let changed = false;
      if (!u) {
        changed = true;
        if (o.check) return { changed, name: n };
        o.sh(`useradd ${a.system ? '--system ' : ''}${a.create_home === false || a.system ? '' : '-m '}${a.shell ? `-s ${a.shell} ` : a.system ? '' : '-s /bin/bash '}${n}`);
      }
      const now = o.m.fs.users.get(n)!;
      if (u && a.shell && now.shell !== a.shell) ((changed = true), o.check || (now.shell = String(a.shell)));
      if (a.groups !== undefined) {
        const want = list(a.groups);
        for (const g of want) if (!o.m.fs.groups.has(g)) throw new Mistake(`Group ${g} does not exist`);
        const miss = want.filter((g) => !now.groups.includes(g));
        const over = a.append ? [] : now.groups.filter((g) => g !== n && !want.includes(g));
        if (miss.length || over.length) {
          changed = true;
          if (!o.check) now.groups = [...now.groups.filter((g) => !over.includes(g)), ...miss];
        }
      }
      return { changed, name: n, state: 'present' };
    },
    group: ({ o, a }) => {
      need(a, 'name');
      const n = String(a.name);
      const have = o.m.fs.groups.has(n);
      const want = a.state !== 'absent';
      if (have !== want && !o.check) o.sh(`${want ? 'groupadd' : 'groupdel'} ${n}`);
      return { changed: have !== want, name: n };
    },
    authorized_key: ({ o, a }) => {
      need(a, 'user', 'key');
      const u = o.m.fs.users.get(String(a.user));
      if (!u) throw new Mistake(`Failed to lookup user ${a.user}: "getpwnam(): name not found: '${a.user}'"`);
      const dir = `${u.home}/.ssh`;
      const p = `${dir}/authorized_keys`;
      const f = o.m.fs;
      const l = f.is(p, 'file') ? lines(f.read(p)) : [];
      const key = String(a.key).trim();
      const have = l.some((t) => t.includes(/AAAA\S+/.exec(key)?.[0] ?? key));
      if (have === (a.state !== 'absent')) return { changed: false };
      if (!o.check) {
        if (!f.is(dir)) f.mkdirs(dir, String(a.user)).mode = 0o700;
        const n = f.write(p, (have ? l.filter((t) => !t.includes(/AAAA\S+/.exec(key)![0])) : [...l, key]).map((t) => `${t}\n`).join(''), 'root');
        Object.assign(n, { mode: 0o600, user: String(a.user), group: String(a.user) });
      }
      return { changed: true };
    },
    cron: ({ o, a }) => {
      need(a, 'name');
      const who = String(a.user ?? (o.root ? 'root' : o.user));
      const r = o.sh(`crontab -u ${who} -l`);
      const l = r.rc ? [] : lines(r.out);
      const at = l.indexOf(`#Ansible: ${a.name}`);
      const line = `${a.special_time ? `@${a.special_time}` : [a.minute, a.hour, a.day, a.month, a.weekday].map((v) => (v === undefined || v === null ? '*' : String(v))).join(' ')} ${a.job}`;
      if (a.state === 'absent' ? at < 0 : at >= 0 && l[at + 1] === line) return { changed: false, jobs: l.filter((t) => t.startsWith('#Ansible: ')).map((t) => t.slice(10)) };
      if (a.state === 'absent') l.splice(at, 2);
      else if (at >= 0) l[at + 1] = line;
      else l.push(`#Ansible: ${a.name}`, line);
      if (!o.check) {
        o.m.fs.write('/tmp/.ansible_cron', l.map((t) => `${t}\n`).join(''));
        const e = o.sh(`crontab -u ${who} /tmp/.ansible_cron`);
        o.m.fs.drop('/tmp/.ansible_cron');
        if (e.rc) throw new Mistake(e.err.trim());
      }
      return { changed: true, jobs: l.filter((t) => t.startsWith('#Ansible: ')).map((t) => t.slice(10)) };
    },
    uri: ({ o, a }) => {
      need(a, 'url');
      const r = o.sh(`curl -s -m ${a.timeout ?? 30} -w '\\n%{http_code}' '${a.url}'`);
      const status = Number(/(\d+)$/.exec(r.out.trim())?.[1] ?? 0) || -1;
      const good = a.status_code === undefined ? [200] : Array.isArray(a.status_code) ? a.status_code.map(Number) : list(a.status_code).map(Number);
      const base = { changed: false, status, url: a.url!, ...(a.return_content ? { content: r.out.replace(/\n\d+\s*$/, '') } : {}) };
      return good.includes(status) ? base : { ...base, failed: true, msg: `Status code was ${status} and not [${good.join(', ')}]: ${status === -1 ? 'Request failed: <urlopen error [Errno 111] Connection refused>' : `HTTP Error ${status}: ${({ 403: 'Forbidden', 404: 'Not Found', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' } as Record<number, string>)[status] ?? ''}`}` };
    },
    stat: ({ o, a }) => {
      need(a, 'path');
      const p = home(String(a.path), o);
      const n = o.m.fs.is(p) ? o.m.fs.find(p)! : undefined;
      return { changed: false, stat: (n ? { exists: true, path: p, isdir: n.kind === 'dir', isreg: n.kind === 'file', size: size(n), mode: n.mode.toString(8).padStart(4, '0'), pw_name: n.user, gr_name: n.group, mtime: n.time } : { exists: false }) as Dict };
    },
    wait_for: ({ o, a }) => {
      if (a.path) return o.m.fs.is(home(String(a.path), o)) ? { changed: false } : { changed: false, failed: true, msg: `Timeout when waiting for file ${a.path}`, elapsed: Number(a.timeout ?? 300) };
      const up = o.m.listens(Number(a.port));
      if (!up) o.m.time += Number(a.timeout ?? 300);
      return up ? { changed: false, elapsed: 0 } : { changed: false, failed: true, elapsed: Number(a.timeout ?? 300), msg: `Timeout when waiting for ${a.host ?? '127.0.0.1'}:${a.port}` };
    },
    reboot: ({ o }) => {
      if (!o.root) throw new Mistake('Reboot command failed. Error was: Interactive authentication required.');
      if (!o.check) {
        o.sh('reboot');
        o.m.time += 45;
        o.m.start();
      }
      return { changed: true, rebooted: true, elapsed: 45 };
    },
  };
  M.package = M.apt!;
  M.systemd = M.service!;
  M.systemd_service = M.service!;
  const quietly = (f: () => Yaml): Yaml => {
    try {
      return f();
    } catch (e) {
      if (e instanceof Undefined) return `<< error 1 - ${e.message} >>`;
      throw e;
    }
  };

  /* ------------------------------------------------------- a playbook */

  interface Task {
    name: string;
    module: string;
    a: Yaml;
    t: Dict;
    file: string;
    dir: string;
    /** Variables of the role that it belongs to. */
    vars: Dict;
  }
  const origin = (file: string, line: number, col: number): string => {
    const all = fs.read(file).split('\n');
    const w = String(line).length;
    const from = Math.max(1, line - 2);
    return `Origin: ${file}:${line}:${col}\n\n${all.slice(from - 1, line).map((t, k) => `${String(from + k).padStart(w)} ${t.replace(/\t/g, ' ')}`.trimEnd()).join('\n')}\n${' '.repeat(w + col)}^ column ${col}\n\n`;
  };
  class Broken extends Error {
    rc: number;
    constructor(text: string, rc = 4) {
      super(text);
      this.rc = rc;
    }
  }
  const load = (file: string): Yaml => {
    const text = plain(fs.read(file));
    try {
      return yaml(text);
    } catch (e) {
      if (!(e instanceof YamlOops)) throw e;
      const h = hint(text.split('\n')[e.line - 1] ?? '');
      throw new Broken(`[ERROR]: YAML parsing failed: ${h?.[0] ?? e.message}\n${origin(file, e.line, h?.[1] ?? e.col)}${h?.[2] ? `For example:\n\n    raw: ${h[2][0]}\n\nShould be:\n\n    raw: ${h[2][1]}\n\n` : ''}`);
    }
  };
  const short = (n: string) => n.replace(/^(ansible\.(builtin|posix)|community\.general)\./, '');
  const tasksOf = (l: Yaml, file: string, dir: string, vars: Dict = {}): Task[] =>
    (Array.isArray(l) ? l : []).flatMap((v): Task[] => {
      const t = v as Dict;
      const at = spots.get(t as object);
      const bad = (text: string) => new Broken(`[ERROR]: ${text}\n${at ? origin(file, at.line, at.col) : ''}`);
      if (typeof t !== 'object' || !t) throw bad(`a task must be a dict, not a ${typeof v === 'string' ? 'str' : 'NoneType'}`);
      const names = Object.keys(t).filter((k) => !TASK.has(k) && !k.startsWith('with_'));
      const known = names.filter((k) => OPTIONS[short(k)] !== undefined);
      if (names.length > 1) throw bad(`conflicting action statements: ${names.join(', ')}`);
      if (!names.length) throw bad('no module/action detected in task.');
      if (!known.length) throw bad(`couldn't resolve module/action '${names[0]}'. This often indicates a misspelling, missing collection, or incorrect module path.`);
      const module = short(names[0]!);
      let a: Yaml = t[names[0]!]!;
      if (typeof a === 'string' && !/^(command|shell|meta|include_tasks|import_tasks)$/.test(module)) a = Object.fromEntries([...a.matchAll(/(\w+)=("[^"]*"|'[^']*'|\{\{.*?\}\}\S*|\S+)/g)].map((r) => [r[1]!, r[2]!.replace(/^(["'])(.*)\1$/, '$2')]));
      else if (typeof a === 'string') a = { _raw: a, ...(t.args as Dict | undefined) };
      if (module === 'import_tasks' || module === 'include_tasks') {
        const p = `${dir}/${(a as Dict)._raw ?? (a as Dict).file}`;
        const q = fs.is(p, 'file') ? p : `${dir}/tasks/${(a as Dict)._raw ?? (a as Dict).file}`;
        if (!fs.is(q, 'file')) throw bad(`Unable to retrieve file contents. Could not find or access '${p}' on the Ansible Controller.`);
        return tasksOf(load(q), q, dir, vars).map((k) => (t.when === undefined ? k : { ...k, t: { ...k.t, when: [...(Array.isArray(t.when) ? t.when : [t.when!]), ...(k.t.when === undefined ? [] : Array.isArray(k.t.when) ? k.t.when : [k.t.when])] } }));
      }
      return [{ name: typeof t.name === 'string' ? t.name : module, module, a: a ?? {}, t, file, dir, vars }];
    });

  T['ansible-playbook'] = (x) => {
    const { s } = x;
    const io = hiding(x.io);
    const flag = (...n: string[]) => n.some((f) => x.a.includes(f));
    const val = (...n: string[]) => x.a.flatMap((a, i) => (n.includes(x.a[i - 1] ?? '') ? [a] : n.filter((f) => a.startsWith(`${f}=`)).map((f) => a.slice(f.length + 1))))[0];
    const books = x.a.filter((a, i) => !a.startsWith('-') && !/^(-i|--inventory|-l|--limit|-e|--extra-vars|-t|--tags|--skip-tags|-u|--user|--start-at-task|--vault-pass(word)?-file)$/.test(x.a[i - 1] ?? ''));
    if (!books.length) return io.err('usage: ansible-playbook [-h] [-i INVENTORY] [--limit SUBSET] [--check] [--diff] playbook [playbook ...]\nansible-playbook: error: the following arguments are required: playbook\n'), 2;
    const bad = unlock(x);
    if (bad) return io.err(bad), 1;
    try {
      const inv = inventory(x);
      if (typeof inv === 'string') return io.err(`${inv}[WARNING]: provided hosts list is empty, only localhost is available. Note that the implicit localhost does not match 'all'\n`), 4;
      const extra: Dict = {};
      for (const e of x.a.filter((_, i) => /^(-e|--extra-vars)$/.test(x.a[i - 1] ?? ''))) for (const r of e.matchAll(/(\w+)=("[^"]*"|'[^']*'|\S+)/g)) extra[r[1]!] = r[2]!.replace(/^(["'])(.*)\1$/, '$2');
      const count = new Map<string, Record<string, number>>();
      let end = 0;
      for (const b of books) {
        const file = fs.abs(b, s.cwd);
        if (!fs.is(file, 'file')) return io.err(`[ERROR]: the playbook: ${b} could not be found\n`), 1;
        const dir = parent(file);
        const plays = load(file);
        if (!Array.isArray(plays)) throw new Broken(`[ERROR]: A playbook must be a list of plays, got a <class 'dict'> instead: ${file}\n${origin(file, 1, 1)}`);
        const all = plays.map((p) => {
          const at = spots.get(p as object)!;
          const play = p as Dict;
          const odd = Object.keys(play).find((k) => !PLAY.has(k));
          if (odd) throw new Broken(`[ERROR]: '${odd}' is not a valid attribute for a Play\n${origin(file, at.keys[odd]!.line, at.keys[odd]!.col)}`);
          if (play.hosts === undefined || play.hosts === null) throw new Broken(`[ERROR]: Hosts list cannot be empty. Please check your playbook\n${origin(file, at.line, at.col)}`);
          const roles = (Array.isArray(play.roles) ? play.roles : []).map((r) => {
            const n = String(typeof r === 'object' && r ? ((r as Dict).role ?? (r as Dict).name) : r);
            const home2 = `${dir}/roles/${n}`;
            if (!fs.is(home2, 'dir')) throw new Broken(`[ERROR]: the role '${n}' was not found in ${dir}/roles:/home/${s.user}/.ansible/roles:/usr/share/ansible/roles:/etc/ansible/roles:${dir}\n${origin(file, at.keys.roles!.line, at.keys.roles!.col)}`);
            const part = (k: string) => (fs.is(`${home2}/${k}/main.yml`, 'file') ? load(`${home2}/${k}/main.yml`) : null);
            const vars = { ...((part('defaults') as Dict) ?? {}) };
            const hard = { ...((part('vars') as Dict) ?? {}), ...(typeof r === 'object' && r ? Object.fromEntries(Object.entries(r as Dict).filter(([k]) => k !== 'role' && k !== 'name')) : {}) };
            const of = (k: string) => tasksOf(part(k), `${home2}/${k}/main.yml`, home2, hard).map((t) => ({ ...t, role: n }));
            return { vars, tasks: of('tasks'), handlers: of('handlers') };
          });
          return {
            play,
            defaults: Object.assign({}, ...roles.map((r) => r.vars)) as Dict,
            tasks: [...tasksOf(play.pre_tasks ?? null, file, dir), ...roles.flatMap((r) => r.tasks), ...tasksOf(play.tasks ?? null, file, dir), ...tasksOf(play.post_tasks ?? null, file, dir)] as (Task & { role?: string })[],
            handlers: [...roles.flatMap((r) => r.handlers), ...tasksOf(play.handlers ?? null, file, dir)] as (Task & { role?: string })[],
          };
        });
        if (flag('--syntax-check')) {
          io.out(`\nplaybook: ${b}\n`);
          continue;
        }
        const limit = val('-l', '--limit');
        const only = limit ? pick(inv, limit, io) : inv.hosts;
        if (!only.length) return io.err('[ERROR]: Specified inventory, host pattern and/or --limit leaves us with no hosts to target.\n'), 1;
        if (flag('--list-hosts', '--list-tasks')) {
          io.out(`\nplaybook: ${b}\n`);
          all.forEach(({ play, tasks }, i) => {
            const h = pick(inv, String(play.hosts), io).filter((k) => only.includes(k));
            io.out(`\n  play #${i + 1} (${play.hosts}): ${play.name ?? play.hosts}\tTAGS: []\n`);
            if (flag('--list-hosts')) io.out(`    pattern: ['${play.hosts}']\n    hosts (${h.length}):\n${h.map((k) => `      ${k.name}\n`).join('')}`);
            else io.out(`    tasks:\n${tasks.map((t) => `      ${t.role ? `${t.role} : ` : ''}${t.name}\tTAGS: [${list(t.t.tags).join(', ')}]\n`).join('')}`);
          });
          continue;
        }
        const tags = val('-t', '--tags')?.split(',');
        const skip = val('--skip-tags')?.split(',');
        const vars = new Map<string, Dict>();
        const told = new Set<string>();
        const out = new Set<string>();
        const add = (h: string, k: string) => {
          const c = count.get(h)!;
          c[k] = (c[k] ?? 0) + 1;
        };
        for (const { play, defaults, tasks, handlers } of all) {
          const mine = pick(inv, String(render(play.hosts!, extra)), io).filter((h) => only.includes(h) && !out.has(h.name));
          if (!mine.length) {
            io.out(`${banner(`PLAY [${play.name ?? play.hosts}]`)}skipping: no hosts matched\n`);
            continue;
          }
          const given = files(play, dir);
          const by = play.serial === undefined ? mine.length : /%$/.test(String(play.serial)) ? Math.max(1, Math.floor((mine.length * parseInt(String(play.serial), 10)) / 100)) : Number(play.serial);
          for (let k = 0; k < mine.length; k += by) {
            const batch = mine.slice(k, k + by);
            for (const h of batch) if (!count.has(h.name)) count.set(h.name, {});
            io.out(banner(`PLAY [${play.name ?? play.hosts}]`));
            if (inv.locked) throw new NoKey(inv.locked);
            const ons = new Map<string, On>();
            const called = new Map<string, Set<string>>();
            const live = () => batch.filter((h) => !out.has(h.name));
            /** The same words are only shown once, however many machines have the same trouble. */
            const grief = (text: string) => {
              if (!told.has(text)) io.err(`[ERROR]: ${text}`);
              told.add(text);
            };
            /** The place of a value: behind the colon. */
            const behind = (t: Task, k: string, map: object = t.t) => {
              const at = spots.get(map)?.keys[k];
              return at ? origin(t.file, at.line, /^\s*(?:-\s+)?[^:]+:\s*/.exec(fs.read(t.file).split('\n')[at.line - 1]!)![0].length + 1) : '';
            };
            /** One task on all machines of this batch. */
            const step = (t: Task & { role?: string }, title: string, who: Host[]) => {
              io.out(banner(title));
              for (const h of who) {
                const v: Dict = { ...defaults, ...magic(h, inv), ...h.vars, ...((play.vars as Dict) ?? {}), ...given, ...vars.get(h.name), ...t.vars, ...((t.t.vars as Dict) ?? {}), ...extra };
                const gone = (text: string) => {
                  grief(`Task failed: ${text}\n${origin(t.file, spots.get(t.t)?.line ?? 1, spots.get(t.t)?.col ?? 1)}`);
                  io.out(`fatal: [${h.name}]: UNREACHABLE! => ${json({ changed: false, msg: `Task failed: ${text}`, unreachable: true })}\n`);
                  add(h.name, 'unreachable');
                  out.add(h.name);
                  end = 4;
                };
                if (!ons.has(h.name)) {
                  const o = reach(x, h);
                  if (typeof o === 'string') {
                    gone(o);
                    continue;
                  }
                  ons.set(h.name, o);
                }
                const o = ons.get(h.name)!;
                if (o.m.off) {
                  gone(`Failed to connect to the host via ssh: ssh: connect to host ${h.vars.ansible_host ?? h.name} port 22: No route to host`);
                  continue;
                }
                const root = truth(t.t.become ?? (t.t.become === undefined ? (play.become ?? flag('-b', '--become')) : false));
                o.root = root;
                if (t.module === 'setup') {
                  vars.set(h.name, { ...vars.get(h.name), ...facts(o, h, inv) });
                  io.out(`ok: [${h.name}]\n`);
                  add(h.name, 'ok');
                  continue;
                }
                const fault = (text: string, r: Result, item?: Yaml, deep?: number) => {
                  grief(`Task failed: ${text}\n${origin(t.file, spots.get(t.t)?.line ?? 1, spots.get(t.t)?.col ?? 1)}`);
                  const { failed: _f, stdout_lines: _l, ...rest } = r;
                  void _f;
                  void _l;
                  io.out(item === undefined ? `fatal: [${h.name}]: FAILED! => ${json(rest, deep)}\n` : `failed: [${h.name}] (item=${label(item)}) => ${json({ ansible_loop_var: 'item', item, ...rest })}\n`);
                };
                /** Runs the module once. */
                const once = (w: Dict, item?: Yaml): Result => {
                  const diffs: string[] = [];
                  let r: Result;
                  let front = 'Module failed: ';
                  try {
                    if (root && o.user !== 'root' && o.m.may(o.user, '/bin/sh', [], 'root') !== 'all') throw new Mistake('Missing sudo password');
                    const raw = t.a as Dict;
                    const a = t.module === 'debug' || t.module === 'assert' ? { ...raw, ...(raw.msg !== undefined ? { msg: render(raw.msg, w) } : {}) } : (render(raw, w) as Dict);
                    const odd = OPTIONS[t.module] === '*' ? undefined : Object.keys(a).find((k) => !OPTIONS[t.module]!.split(' ').includes(k));
                    if (odd) throw new Mistake(`Unsupported parameters for (${t.module}) module: ${odd}. Supported parameters include: ${OPTIONS[t.module]!.split(' ').filter((k) => k !== '_raw').sort().join(', ')}.`);
                    r = net.there(o.m, () => M[t.module]!({ o, a, vars: w, x, dir: t.dir, diffs }));
                    const lost = t.module === 'debug' && a.var !== undefined ? /^<< (error 1 - .*) >>$/.exec(String(r[String(a.var)]))?.[1] : undefined;
                    if (lost && !told.has(lost)) (told.add(lost), io.err(`[WARNING]: Encountered 1 template error.\n${lost}\n${behind(t, 'var', raw)}`));
                    if (r.failed && /^(assert|fail)$/.test(t.module)) front = 'Action failed: ';
                    if (r.failed && t.module === 'template') front = 'Action failed: ';
                  } catch (e) {
                    if (e instanceof Undefined) {
                      // Which of the values was it, and where does it stand?
                      const raw = t.a as Dict;
                      const k = Object.keys(raw).find((n) => {
                        try {
                          render(raw[n]!, w);
                          return false;
                        } catch {
                          return true;
                        }
                      });
                      const front2 = `Finalization of task args for 'ansible.builtin.${t.module}' failed`;
                      const what = `Error while resolving value for '${k}': ${e.message}`;
                      const text = `Task failed: ${front2}: ${what}`;
                      const at = spots.get(t.t)!;
                      const m2 = at.keys[Object.keys(t.t).find((n) => short(n) === t.module)!]!;
                      const place2 = behind(t, k ?? '', raw);
                      grief(`${text}\n\nTask failed.\n${origin(t.file, at.line, at.col)}<<< caused by >>>\n\n${front2}.\n${origin(t.file, m2.line, m2.col)}${place2 && `<<< caused by >>>\n\n${what}\n${place2}`}`);
                      io.out(item === undefined ? `fatal: [${h.name}]: FAILED! => ${json({ msg: text })}\n` : `failed: [${h.name}] (item=${label(item)}) => ${json({ ansible_loop_var: 'item', changed: false, item, msg: text })}\n`);
                      return { failed: true, msg: text };
                    } else if (e instanceof Mistake || e instanceof Oops) {
                      r = { changed: false, failed: true, msg: e.message };
                      if (/^Could not find or access/.test(e.message)) front = 'Action failed: ';
                    } else throw e;
                  }
                  const w2: Dict = { ...w, ...(typeof t.t.register === 'string' ? { [t.t.register]: r as Dict } : {}), ...(r as Dict) };
                  if (t.t.changed_when !== undefined && !r.skipped) r.changed_when_result = r.changed = [t.t.changed_when].flat().every((c) => (typeof c === 'boolean' ? c : truth(value(String(c), w2))));
                  if (t.t.failed_when !== undefined && !r.skipped) {
                    r.failed = [t.t.failed_when].flat().every((c) => (typeof c === 'boolean' ? c : truth(value(String(c), w2))));
                    if (!r.failed) delete r.failed;
                    else r.failed_when_result = true;
                  }
                  if (r.failed && t.t.until === undefined) fault(front + String(r.msg), r, item, t.module === 'assert' ? 4 : undefined);
                  if (flag('--diff', '-D')) for (const d of diffs) io.out(`${d}\n`);
                  return r;
                };
                const pass = (w: Dict) => {
                  try {
                    return [t.t.when].flat().every((c) => c === undefined || (typeof c === 'boolean' ? c : truth(value(String(c), w))));
                  } catch (e) {
                    if (!(e instanceof Undefined) && !(e instanceof Mistake)) throw e;
                    const text = `A 'when' expression failed: ${e instanceof Undefined ? 'Error while evaluating conditional: ' : ''}${e.message}`;
                    const at = spots.get(t.t)!;
                    grief(`Task failed: ${text}\n\nTask failed.\n${origin(t.file, at.line, at.col)}<<< caused by >>>\n\n${text}\n${behind(t, 'when')}`);
                    io.out(`fatal: [${h.name}]: FAILED! => ${json({ msg: `Task failed: ${text}` })}\n`);
                    return undefined;
                  }
                };
                const items = t.t.loop ?? t.t.with_items;
                let r: Result;
                if (items !== undefined) {
                  let l: Yaml;
                  try {
                    l = render(items, v);
                    if (typeof l === 'string') l = value(l, v);
                  } catch (e) {
                    if (!(e instanceof Undefined)) throw e;
                    fault(e.message, { failed: true, msg: `Task failed: ${e.message}` });
                    add(h.name, 'failed');
                    out.add(h.name);
                    end = 2;
                    continue;
                  }
                  const results: Result[] = [];
                  for (const item of Array.isArray(l) ? l : [l]) {
                    const w = { ...v, item };
                    const yes = pass(w);
                    if (!yes) {
                      io.out(`skipping: [${h.name}] => (item=${label(item)}) \n`);
                      results.push({ changed: false, skipped: true, item });
                      continue;
                    }
                    const one = once(w, item);
                    if (!one.failed) io.out(`${one.changed ? 'changed' : 'ok'}: [${h.name}] => (item=${label(item)})${t.module === 'debug' ? ` => ${json({ [t.a && (t.a as Dict).var !== undefined ? String((t.a as Dict).var) : 'msg']: one[(t.a as Dict).var !== undefined ? String((t.a as Dict).var) : 'msg']! }, 4)}` : ''}\n`);
                    results.push({ ...one, item });
                  }
                  r = { changed: results.some((q) => q.changed), results: results as Dict[], ...(results.some((q) => q.failed) ? { failed: true, msg: 'One or more items failed' } : {}), ...(results.length && results.every((q) => q.skipped) ? { skipped: true } : {}) };
                } else {
                  const yes = pass(v);
                  if (yes === undefined) r = { failed: true };
                  else if (!yes) r = { changed: false, skipped: true };
                  else if (t.t.until === undefined) r = once(v);
                  else {
                    const tries = Number(t.t.retries ?? 3);
                    r = {};
                    for (let n = 0; n < tries; n++) {
                      r = once(v);
                      r.attempts = n + 1;
                      const good = truth(quietly(() => value(String(t.t.until), { ...v, ...(typeof t.t.register === 'string' ? { [t.t.register]: r as Dict } : {}) })));
                      if (good) {
                        delete r.failed;
                        break;
                      }
                      io.out(`FAILED - RETRYING: [${h.name}]: ${t.name} (${tries - n - 1} retries left).\n`);
                      o.m.time += Number(t.t.delay ?? 5);
                      if (n === tries - 1) {
                        r.failed = true;
                        fault(`Module failed: ${r.msg ?? 'the condition was never true'}`, r);
                      }
                    }
                  }
                  if (r.changed) for (const n of list(t.t.notify)) if (!handlers.some((q) => q.name === n)) throw new Broken(`[ERROR]: The requested handler '${n}' was not found in either the main handlers list nor in the listening handlers list\n`);
                  if (r.skipped) io.out(`skipping: [${h.name}]\n`);
                  else if (!r.failed) io.out(`${r.changed ? 'changed' : 'ok'}: [${h.name}]${t.module === 'debug' || t.module === 'assert' ? ` => ${json(t.module === 'assert' ? { changed: false, msg: r.msg! } : Object.fromEntries(Object.entries(r).filter(([n]) => n !== 'changed' && n !== 'attempts')), 4)}` : ''}\n`);
                }
                if (r.ansible_facts) vars.set(h.name, { ...vars.get(h.name), ...(r.ansible_facts as Dict) });
                if (typeof t.t.register === 'string') vars.set(h.name, { ...vars.get(h.name), [t.t.register]: r as Dict });
                if (r.failed) {
                  if (truth(t.t.ignore_errors ?? false)) {
                    io.out('...ignoring\n');
                    add(h.name, 'ok');
                    add(h.name, 'ignored');
                    if (r.changed) add(h.name, 'changed');
                    continue;
                  }
                  add(h.name, 'failed');
                  out.add(h.name);
                  end = 2;
                  continue;
                }
                add(h.name, r.skipped ? 'skipped' : 'ok');
                if (r.changed) add(h.name, 'changed');
                if (r.changed)
                  for (const n of list(t.t.notify)) {
                    if (!handlers.some((q) => q.name === n)) throw new Broken(`[ERROR]: The requested handler '${n}' was not found in either the main handlers list nor in the listening handlers list\n`);
                    called.set(n, (called.get(n) ?? new Set()).add(h.name));
                  }
              }
            };
            const flush = () => {
              for (const q of handlers) {
                const who = live().filter((h) => called.get(q.name)?.has(h.name));
                called.delete(q.name);
                if (who.length) step(q, `RUNNING HANDLER [${q.role ? `${q.role} : ` : ''}${q.name}]`, who);
              }
            };
            if (truth(play.gather_facts ?? true)) step({ name: '', module: 'setup', a: {}, t: {}, file, dir, vars: {} }, 'TASK [Gathering Facts]', live());
            for (const t of tasks) {
              const own = [...list(t.t.tags), ...list(play.tags)];
              if (tags && !own.some((g) => tags.includes(g)) && !own.includes('always')) continue;
              if (skip && own.some((g) => skip.includes(g))) continue;
              if (!live().length) break;
              if (t.module === 'meta') {
                if ((t.a as Dict)._raw === 'flush_handlers') flush();
                continue;
              }
              step(t, `TASK [${t.role ? `${t.role} : ` : ''}${t.name}]`, truth(t.t.run_once ?? false) ? live().slice(0, 1) : live());
            }
            flush();
            // If a whole group is gone, the next one is not touched.
            if (!live().length) {
              break;
            }
          }
          if (![...count.keys()].some((h) => !out.has(h))) break;
        }
        const row = (h: string) => {
          const c = count.get(h)!;
          // The real one keeps wide columns. On a phone, every blank counts.
          return `${h} : ${['ok', 'changed', 'unreachable', 'failed', 'skipped', 'rescued', 'ignored'].map((n) => `${n}=${c[n] ?? 0}`).join(' ')}\n`;
        };
        io.out(`${banner('PLAY RECAP')}${[...count.keys()].sort().map(row).join('')}\n`);
      }
      return end;
    } catch (e) {
      if (e instanceof NoKey) return io.err(`[ERROR]: ${e.message}\n`), 4;
      if (!(e instanceof Broken) && !(e instanceof Mistake) && !(e instanceof Undefined)) throw e;
      io.err(e instanceof Broken ? e.message.replace(/\n$/, '') : `[ERROR]: ${e.message}\n`);
      return e instanceof Broken ? e.rc : 4;
    }
  };
  /** vars_files of a play. */
  const files = (play: Dict, dir: string): Dict =>
    Object.assign(
      {},
      ...list(play.vars_files).map((f) => {
        const p = `${dir}/${f}`;
        if (!fs.is(p, 'file')) return {};
        try {
          return load(p) as Dict;
        } catch (e) {
          if (!(e instanceof NoKey)) throw e;
          throw new Broken(`[ERROR]: Invalid vars_files file '${p}': ${e.message}\n\nInvalid vars_files file '${p}'.\n\n<<< caused by >>>\n\n${e.message}\nOrigin: ${p}\n\n`, 1);
        }
      }),
    );

  T.ansible = (x) => {
    const io = hiding(x.io);
    if (x.a.includes('--version')) return io.out('ansible [core 2.22.1]\n  config file = None\n  python version = 3.13\n'), 0;
    const val = (...n: string[]) => x.a.find((_, i) => n.includes(x.a[i - 1] ?? ''));
    const target = x.a.find((a, i) => !a.startsWith('-') && !/^-(i|m|a|l|u|e)$|^--(inventory|limit|module-name|args|vault-pass(word)?-file)$/.test(x.a[i - 1] ?? ''));
    if (!target) return io.err('usage: ansible [-h] [-i INVENTORY] [-m MODULE_NAME] [-a MODULE_ARGS] [-b] pattern\nansible: error: the following arguments are required: pattern\n'), 2;
    const bad = unlock(x);
    if (bad) return io.err(bad), 1;
    let inv: ReturnType<typeof inventory>;
    try {
      inv = inventory(x);
    } catch (e) {
      if (!(e instanceof Broken) && !(e instanceof YamlOops)) throw e;
      return io.err(e.message), 4;
    }
    if (typeof inv === 'string') return io.err(`${inv}[WARNING]: No hosts matched, nothing to do\n`), 0;
    if (inv.locked) return io.err(`[ERROR]: ${inv.locked}\n`), 4;
    const limit = val('-l', '--limit');
    const only = limit ? pick(inv, limit, io) : inv.hosts;
    const hosts = pick(inv, target, io).filter((h) => only.includes(h));
    if (!hosts.length) return io.err('[WARNING]: No hosts matched, nothing to do\n'), 0;
    if (x.a.includes('--list-hosts')) return io.out(`  hosts (${hosts.length}):\n${hosts.map((h) => `    ${h.name}\n`).join('')}`), 0;
    const module = short(val('-m', '--module-name') ?? 'command');
    const text = val('-a', '--args') ?? '';
    if (!M[module]) return io.err(`[ERROR]: The module ${module} was not found in configured module paths\n`), 1;
    const a: Dict = /^(command|shell)$/.test(module) ? { _raw: text } : Object.fromEntries([...text.matchAll(/(\w+)=("[^"]*"|'[^']*'|\S+)/g)].map((r) => [r[1]!, r[2]!.replace(/^(["'])(.*)\1$/, '$2')]));
    let end = 0;
    for (const h of hosts) {
      const o = reach(x, h);
      if (typeof o === 'string') {
        io.err(`[ERROR]: Task failed: ${o}\nOrigin: <adhoc '${module}' task>\n\n`);
        io.out(`${h.name} | UNREACHABLE! => ${json({ changed: false, msg: `Task failed: ${o}`, unreachable: true }, 4)}\n`);
        end = 4;
        continue;
      }
      o.root = x.a.includes('-b') || x.a.includes('--become');
      let r: Result;
      try {
        if (o.root && o.user !== 'root' && o.m.may(o.user, '/bin/sh', [], 'root') !== 'all') throw new Mistake('Missing sudo password');
        r = net.there(o.m, () => M[module]!({ o, a: render(a, { ...magic(h, inv as { hosts: Host[]; groups: Map<string, string[]> }), ...h.vars }) as Dict, vars: h.vars, x, dir: x.s.cwd, diffs: [] }));
      } catch (e) {
        if (!(e instanceof Mistake) && !(e instanceof Oops) && !(e instanceof Undefined)) throw e;
        r = { changed: false, failed: true, msg: e.message };
      }
      if (r.failed) {
        io.err(`[ERROR]: Task failed: Module failed: ${r.msg}\nOrigin: <adhoc '${module}' task>\n\n`);
        end = 2;
      }
      const word = r.failed ? 'FAILED' : r.changed ? 'CHANGED' : 'SUCCESS';
      if (r.rc !== undefined) io.out(`${h.name} | ${word} | rc=${r.rc} >>\n${[r.stdout, r.stderr, r.failed ? 'non-zero return code' : ''].filter(Boolean).join('\n')}\n`);
      else {
        const { failed: _f, ...rest } = r;
        void _f;
        io.out(`${h.name} | ${word}${r.failed ? '!' : ''} => ${json(rest, 4)}\n`);
      }
    }
    return end;
  };
  T['ansible-inventory'] = (x) => {
    const bad = unlock(x);
    if (bad) return x.io.err(bad), 1;
    const inv = inventory(x);
    if (typeof inv === 'string') return x.io.err(inv), 0;
    if (x.a.includes('--graph')) x.io.out(`@all:\n${[...inv.groups].map(([g, l]) => `  |--@${g}:\n${l.map((h) => `  |  |--${h}\n`).join('')}`).join('')}`);
    else x.io.out(`${json(Object.fromEntries([...inv.groups].map(([g, l]) => [g, { hosts: [...l] }])), 4)}\n`);
    return 0;
  };
}
