/** A small shellcheck: the mistakes that cost the most sleep. The words and the places are those of the real one. */
import { HELP } from './help.ts';
import { parse, SyntaxOops, type AndOr, type Cmd, type List, type Pipe, type Word } from './parse.ts';
import type { Tool } from './shell.ts';

HELP.shellcheck = "shellcheck - finds what will go wrong one day\n\n  shellcheck backup.sh\n  shellcheck -f gcc backup.sh   one line for each";
interface Hint {
  at: number;
  end: number;
  code: number;
  level: 'error' | 'warning' | 'info' | 'style';
  text: string;
}
/** These numbers never hold blanks. */
const SAFE = /^[?#!$0-]$|^#/;

export function hints(src: string): Hint[] {
  const out: Hint[] = [];
  const say = (at: number, end: number, code: number, level: Hint['level'], text: string) => void out.push({ at, end, code, level, text });
  if (!/^#!/.test(src)) say(0, src.indexOf('\n') < 0 ? src.length : src.indexOf('\n'), 2148, 'error', "Tips depend on target shell and yours is unknown. Add a shebang or a 'shell' directive.");
  const strict = /^\s*set\s+-\w*e|^#!.*\s-\w*e|set\s+-o\s+errexit/m.test(src);
  /** Names that get a value, where, and names that are read. */
  const put = new Map<string, [number, number]>();
  const read = new Set<string>();
  const known = new Set<string>();
  /** Names that only ever hold a plain word: these are safe without quotes. */
  const plain = new Map<string, boolean>();
  for (const m of src.matchAll(/(?:^|[;&|({\s])([A-Za-z_]\w*)(\+?=)([^\s;&|)]*)/g)) plain.set(m[1]!, (plain.get(m[1]!) ?? true) && m[2] === '=' && /^("[\w./:@%+-]*"|'[\w./:@%+-]*'|[\w./:@%+-]+)$/.test(m[3]!));
  const word = (w: Word, base: number, bare: boolean, cmd = '') => {
    w.forEach((p, i) => {
      if (p.at === undefined) return;
      const [a, b] = [base + p.at, base + p.end!];
      if (p.k === 'var') {
        const name = /^[#!]?(\w+)/.exec(p.s)?.[1] ?? '';
        read.add(name);
        if (bare && !p.quoted && !SAFE.test(p.s)) {
          if (/^@|^\w+\[@\]/.test(p.s)) say(a, b, 2068, 'error', 'Double quote array expansions to avoid re-splitting elements.');
          else if (!plain.get(p.s)) say(a, b, 2086, 'info', 'Double quote to prevent globbing and word splitting.');
        }
        // rm -rf "$x/"*: what if x is empty?
        const front = w.slice(0, i).every((q) => q.k === 'text' && !q.s);
        const after = w.slice(i + 1);
        if (cmd === 'rm' && front && /^[A-Za-z_]\w*$/.test(p.s) && after.every((q) => q.k === 'text')) {
          const path = after.map((q) => q.s).join('');
          if (/^(\/(bin|etc|home|mnt|usr|usr\/share|usr\/local|usr\/bin|var|lib|lib64|dev|media|boot))?(\/|\/\*|\/\*\/\*)?$/.test(path) && path) say(a - (p.quoted ? 1 : 0), 0, 2115, 'warning', `Use "\${var:?}" to ensure this never expands to ${path} .`);
        }
      }
      if (p.k === 'math') for (const m of p.s.matchAll(/[A-Za-z_]\w*/g)) read.add(m[0]);
      if (p.k === 'run') {
        if (p.old) say(a, b, 2006, 'style', 'Use $(...) notation instead of legacy backticks `...`.');
        if (bare && !p.quoted) say(a, b, 2046, 'warning', 'Quote this to prevent word splitting.');
        inside(p.s, a + (p.old ? 1 : 2));
      }
    });
  };
  const inside = (text: string, base: number) => {
    try {
      list(parse(text), base, false);
    } catch (e) {
      if (!(e instanceof SyntaxOops)) throw e;
    }
  };
  const command = (c: Cmd, base: number, calm: boolean) => {
    for (const r of c.redirs) word(r.to, base, r.op !== '<<<' && r.op !== '<<' && r.op !== '>&');
    if (c.c === 'simple') {
      const first = c.words[0]?.map((p) => p.s).join('') ?? '';
      for (const p of c.set) {
        word(p.w, base, false);
        for (const l of p.list ?? []) word(l, base, true);
        const n = p.name.replace(/^=/, '');
        known.add(n);
        // Names in capital letters in front of a command are for that command.
        if (!c.words.length && !put.has(n)) put.set(n, [base + c.at!, base + c.at! + n.length]);
      }
      if (/^(read|mapfile|readarray|getopts|local|declare|export|readonly|for)$/.test(first)) for (const w of c.words.slice(1)) for (const m of w.filter((p) => p.k === 'text').map((p) => p.s).join('').matchAll(/(?:^|\s)([A-Za-z_]\w*)/g)) known.add(m[1]!);
      if (first === 'read' && !c.words.slice(1).some((w) => /^-\w*r/.test(w[0]?.s ?? ''))) say(base + c.at!, base + c.at! + 4, 2162, 'info', 'read without -r will mangle backslashes.');
      if (first === 'cd' && c.words.length > 1 && !calm && !strict) say(base + c.at!, base + c.end!, 2164, 'warning', "Use 'cd ... || exit' or 'cd ... || return' in case cd fails.");
      if (/^(local|declare|export|readonly)$/.test(first)) for (const w of c.words.slice(1)) if (w[0]?.k === 'text' && /^\w+=/.test(w[0].s) && w.some((p) => p.k === 'run')) say(base + (w.find((p) => p.k === 'run')!.at! - w[0].s.length - Number(w.some((p) => p.k === 'run' && p.quoted))), 0, 2155, 'warning', 'Declare and assign separately to avoid masking return values.');
      if (first === '[' || first === 'test') for (const w of c.words) if (w.length === 1 && w[0]!.k === 'var' && w[0]!.s === '?') say(base + w[0]!.at!, base + w[0]!.end!, 2181, 'style', "Check exit code directly with e.g. 'if ! mycmd;', not indirectly with $?.");
      const assigns = /^(local|declare|export|readonly)$/.test(first);
      c.words.forEach((w, i) => word(w, base, i > 0 ? !(assigns && w[0]?.k === 'text' && /=/.test(w[0].s)) : false, first));
      return;
    }
    if (c.c === 'group') return void list(c.body, base, false);
    if (c.c === 'fn') return void list(c.body, base, false);
    if (c.c === 'if') {
      for (const [t, b] of c.when) (list(t, base, true), list(b, base, false));
      if (c.other) list(c.other, base, false);
      return;
    }
    if (c.c === 'while') return void (list(c.test, base, true), list(c.body, base, false));
    if (c.c === 'for') {
      known.add(c.name);
      for (const w of c.words ?? []) word(w, base, false);
      return void list(c.body, base, false);
    }
    if (c.c === 'loop') return void list(c.body, base, false);
    if (c.c === 'case') {
      word(c.word, base, false);
      for (const [, b] of c.of) list(b, base, false);
      return;
    }
    if (c.c === 'cond') for (const b of c.bits) if ('w' in b) word(b.w, base, false);
    if (c.c === 'math') for (const m of c.s.matchAll(/[A-Za-z_]\w*/g)) (read.add(m[0]), known.add(m[0]));
  };
  const pipe = (p: Pipe, base: number, calm: boolean) => p.cmds.forEach((c) => command(c, base, calm || p.cmds.length > 1 || p.not));
  const list = (l: List, base: number, calm: boolean) => {
    for (const a of l as AndOr[]) {
      const last = a.rest.length;
      pipe(a.first, base, calm || last > 0);
      a.rest.forEach(([, p], i) => pipe(p, base, calm || i < last - 1));
    }
  };
  list(parse(src), 0, false);
  for (const [n, [a, b]] of put) if (!read.has(n) && !/^(PATH|IFS|HOME|LANG|LC_\w+|TZ|PS\d|OPTIND|_)$/.test(n) && !new RegExp(`export\\s+${n}\\b`).test(src)) say(a, b, 2034, 'warning', `${n} appears unused. Verify use (or export if used externally).`);
  for (const n of read) {
    if (known.has(n) || !/^[a-z_]\w*$/.test(n) || /^_$/.test(n)) continue;
    const at = src.search(new RegExp(`\\$\\{?${n}\\b`));
    if (!/\$\{?\w+(:?[-=?+])/.test(src.slice(at, at + n.length + 5))) say(at, at + (src[at + 1] === '{' ? src.indexOf('}', at) + 1 - at : n.length + 1), 2154, 'warning', `${n} is referenced but not assigned.`);
  }
  const weight = ['error', 'warning', 'info', 'style'];
  return out.sort((a, b) => a.at - b.at || weight.indexOf(a.level) - weight.indexOf(b.level) || a.code - b.code);
}
export const shellcheck: Tool = (x) => {
  const gcc = x.a.some((a, i) => a === 'gcc' && x.a[i - 1] === '-f') || x.a.includes('-fgcc');
  const names = x.a.filter((a, i) => !a.startsWith('-') && x.a[i - 1] !== '-f');
  if (!names.length) return x.io.err('No files specified.\n\nUsage: shellcheck [OPTIONS...] FILES...\n'), 3;
  let code = 0;
  for (const n of names) {
    const p = x.sh.fs.abs(n, x.s.cwd);
    if (!x.sh.fs.is(p, 'file')) {
      x.io.err(`${n}: ${n}: openBinaryFile: does not exist (No such file or directory)\n`);
      code = 2;
      continue;
    }
    const src = x.sh.fs.read(p, x.s.user);
    let all: Hint[];
    try {
      all = hints(src);
    } catch (e) {
      if (!(e instanceof SyntaxOops)) throw e;
      const at = src.split('\n').slice(0, (e.line ?? 1) - 1).join('\n').length + 1;
      all = [{ at, end: at + 1, code: 1073, level: 'error', text: `Couldn't parse this. Fix to allow more checks. (${e.message})` }];
    }
    if (all.length) code = Math.max(code, 1);
    const place = (at: number) => [src.slice(0, at).split('\n').length, at - (src.lastIndexOf('\n', at - 1) + 1) + 1] as const;
    if (gcc) {
      for (const h of all) x.io.out(`${n}:${place(h.at).join(':')}: ${{ info: 'note', style: 'note', error: 'error', warning: 'warning' }[h.level]}: ${h.text} [SC${h.code}]\n`);
      continue;
    }
    const lines = src.split('\n');
    for (const l of [...new Set(all.map((h) => place(h.at)[0]))]) {
      const here = all.filter((h) => place(h.at)[0] === l);
      x.io.out(`\nIn ${n} line ${l}:\n${lines[l - 1]}\n${here.map((h) => {
        const from = place(h.at)[1] - 1;
        const wide = Math.max(0, h.end - h.at);
        return `${' '.repeat(from)}${wide < 3 ? '^--' : `^${'-'.repeat(wide - 2)}^`} SC${h.code} (${h.level}): ${h.text}\n`;
      }).join('')}\n`);
    }
  }
  return code;
};
