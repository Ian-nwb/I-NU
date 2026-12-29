/** Reads a line of shell: words, quotation marks, pipes, redirections, texts after <<, and the words if, for, while, [[ and ((. */

/** `at`: where it stands in the text, `old`: with `these` marks instead of $( ). */
export type Part = { k: 'text' | 'var' | 'run' | 'math' | 'file'; s: string; quoted: boolean; at?: number; end?: number; old?: boolean };
export type Word = Part[];
export interface Redir {
  fd: number;
  op: '>' | '>>' | '<' | '>&' | '<<<' | '<<';
  to: Word;
}
/** name=word, name+=word, name[2]=word, name=(a b c) */
export interface Put {
  name: string;
  w: Word;
  more: boolean;
  at?: Word;
  list?: Word[];
}
/** What stands between [[ and ]]: words, and the signs && || ! ( ) < >. */
export type Bit = { w: Word; s: string } | { op: string };
export type Cmd =
  | { c: 'simple'; set: Put[]; words: Word[]; redirs: Redir[]; at?: number; end?: number }
  | { c: 'if'; when: [List, List][]; other?: List; redirs: Redir[] }
  | { c: 'for'; name: string; words?: Word[]; body: List; redirs: Redir[] }
  | { c: 'loop'; parts: [string, string, string]; body: List; redirs: Redir[] }
  | { c: 'while'; until: boolean; test: List; body: List; redirs: Redir[] }
  | { c: 'case'; word: Word; of: [Word[], List][]; redirs: Redir[] }
  | { c: 'group'; body: List; sub: boolean; redirs: Redir[] }
  | { c: 'cond'; bits: Bit[]; redirs: Redir[] }
  | { c: 'math'; s: string; redirs: Redir[] }
  | { c: 'fn'; name: string; body: List; redirs: Redir[] };
export interface Pipe {
  not: boolean;
  cmds: Cmd[];
}
export interface AndOr {
  first: Pipe;
  rest: ['&&' | '||', Pipe][];
  back: boolean;
  src: string;
  line: number;
}
export type List = AndOr[];
/** The text cannot be read. What stands on the lines before it is still run, as in the real shell. */
export class SyntaxOops extends Error {
  readonly line?: number;
  /** Shows the line, too. */
  readonly show: boolean;
  done: List = [];
  constructor(message: string, line?: number, show = false) {
    super(message);
    this.line = line;
    this.show = show;
  }
}

type Tok = { t: 'word'; w: Word; s: string; at: number; end: number; list?: Word[] } | { t: 'op'; s: string; fd?: number; at: number; end: number } | { t: 'math'; s: string; at: number; end: number };
/** A text after << is still without its last word. */
let waiting = false;
const OPS = ['&&', '||', ';;', '>>', '<<<', '<<-', '<<', '>&', '&>>', '&>', '|', ';', '&', '>', '<', '(', ')', '\n'];
/** After these words a new command begins. */
const NEXT = new Set(['then', 'elif', 'else', 'do', 'if', 'while', 'until', '!', '{', 'time']);

/** From an opening bracket to its closing one. */
function until(s: string, from: number, open: string, close: string): number {
  let deep = 1;
  let q = '';
  for (let i = from; i < s.length; i++) {
    const c = s[i]!;
    if (q) {
      if (c === '\\' && q === '"') i++;
      else if (c === q) q = '';
    } else if (c === '\\') i++;
    else if (c === '"' || c === "'") q = c;
    else if (s.startsWith(open, i)) deep++;
    else if (s.startsWith(close, i) && !--deep) return i;
  }
  throw new SyntaxOops(`unexpected EOF while looking for matching \`${close}'`, s.slice(0, from).split('\n').length);
}
/** What comes after a dollar sign. */
function dollar(s: string, i: number, quoted: boolean): [Part, number] {
  if (s.startsWith('$((', i)) {
    const end = until(s, i + 3, '((', '))');
    return [{ k: 'math', s: s.slice(i + 3, end), quoted, at: i, end: end + 2 }, end + 2];
  }
  if (s[i + 1] === '(') {
    const end = until(s, i + 2, '(', ')');
    return [{ k: 'run', s: s.slice(i + 2, end), quoted, at: i, end: end + 1 }, end + 1];
  }
  if (s[i + 1] === '{') {
    const end = until(s, i + 2, '{', '}');
    return [{ k: 'var', s: s.slice(i + 2, end), quoted, at: i, end: end + 1 }, end + 1];
  }
  if (s[i + 1] === "'" && !quoted) {
    const m = /^((?:[^'\\]|\\[^])*)'/.exec(s.slice(i + 2));
    if (m) return [{ k: 'text', s: m[1]!.replace(/\\(n|t|r|e|a|0|\\|'|"|x[0-9a-f]{1,2})/gi, (_, c: string) => ({ n: '\n', t: '\t', r: '\r', e: '\x1b', a: '\x07', '0': '\0' })[c] ?? (/^x/i.test(c) ? String.fromCharCode(parseInt(c.slice(1), 16)) : c)), quoted: true }, i + 2 + m[0].length];
  }
  const m = /^\$([A-Za-z_]\w*|[0-9?#@*$!-])/.exec(s.slice(i));
  return m ? [{ k: 'var', s: m[1]!, quoted, at: i, end: i + m[0].length }, i + m[0].length] : [{ k: 'text', s: '$', quoted }, i + 1];
}
const add = (w: Word, t: string, quoted: boolean) => {
  const z = w[w.length - 1];
  if (z?.k === 'text' && z.quoted === quoted) z.s += t;
  else w.push({ k: 'text', s: t, quoted });
};
/** What stands in double quotation marks, or after <<: variables count, blanks do not. Gives back where it ends. */
function inner(s: string, i: number, w: Word, end?: string): number {
  while (end === undefined ? i < s.length : s[i] !== end) {
    if (i >= s.length) return -1;
    if (s[i] === '\\' && (end ? /["\\$`\n]/ : /[\\$`\n]/).test(s[i + 1] ?? '')) (s[i + 1] !== '\n' && add(w, s[i + 1]!, true), (i += 2));
    else if (s[i] === '$') {
      const [p, to] = dollar(s, i, true);
      w.push(p);
      i = to;
    } else if (s[i] === '`') {
      const to = s.indexOf('`', i + 1);
      if (to < 0) throw new SyntaxOops("unexpected EOF while looking for matching ``'", s.slice(0, i).split('\n').length);
      w.push({ k: 'run', s: s.slice(i + 1, to), quoted: true, at: i, end: to + 1, old: true });
      i = to + 1;
    } else add(w, s[i++]!, true);
  }
  return i;
}

function lex(s: string): Tok[] {
  const out: Tok[] = [];
  const line = (at: number) => s.slice(0, at).split('\n').length;
  let i = 0;
  /** Texts that are still to come, on the lines after this one. */
  const texts: { end: string; quoted: boolean; tabs: boolean; w: Word }[] = [];
  /** Between [[ and ]], and right after =~ there. */
  let cond = false;
  const start = () => {
    const z = out[out.length - 1];
    return !z || z.t === 'op' || (z.t === 'word' && (NEXT.has(z.s) || z.s === 'for'));
  };
  const word = (stop: RegExp): Word => {
    const w: Word = [];
    while (i < s.length && (!stop.test(s[i]!) || (/[<>]/.test(s[i]!) && s[i + 1] === '(' && !cond))) {
      const c = s[i]!;
      if (/[<>]/.test(c) && s[i + 1] === '(') {
        const end = until(s, i + 2, '(', ')');
        w.push({ k: 'file', s: s.slice(i + 2, end), quoted: true });
        i = end + 1;
      } else if (c === '\\') {
        if (s[i + 1] !== '\n') add(w, s[i + 1] ?? '\\', true);
        i += 2;
      } else if (c === "'") {
        const end = s.indexOf("'", i + 1);
        if (end < 0) throw new SyntaxOops("unexpected EOF while looking for matching `''", line(i));
        add(w, s.slice(i + 1, end), true);
        i = end + 1;
      } else if (c === '"') {
        const from = i;
        add(w, '', true);
        i = inner(s, i + 1, w, '"') + 1;
        if (!i) throw new SyntaxOops('unexpected EOF while looking for matching `"\'', line(from));
      } else if (c === '$') {
        const [p, end] = dollar(s, i, false);
        w.push(p);
        i = end;
      } else if (c === '`') {
        const end = s.indexOf('`', i + 1);
        if (end < 0) throw new SyntaxOops("unexpected EOF while looking for matching ``'", line(i));
        w.push({ k: 'run', s: s.slice(i + 1, end), quoted: false, at: i, end: end + 1, old: true });
        i = end + 1;
      } else (add(w, c, false), i++);
    }
    return w;
  };
  while (i < s.length) {
    if (s[i] === ' ' || s[i] === '\t' || s.startsWith('\\\n', i)) {
      i += s[i] === '\\' ? 2 : 1;
      continue;
    }
    if (s[i] === '#') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    const z = out[out.length - 1];
    if (cond && z?.t === 'word' && z.s === '=~') {
      // A regular expression may hold brackets and lines.
      const at = i;
      const w = word(/\s/);
      out.push({ t: 'word', w, s: s.slice(at, i), at, end: i });
      continue;
    }
    if (s.startsWith('((', i) && !cond && start()) {
      const end = until(s, i + 2, '((', '))');
      out.push({ t: 'math', s: s.slice(i + 2, end), at: i, end: end + 2 });
      i = end + 2;
      continue;
    }
    const fd = /^(\d)(?=[<>])/.exec(s.slice(i, i + 2));
    const file = /^[<>]\(/.test(s.slice(i, i + 2)) && !cond;
    const op = file ? undefined : OPS.find((o) => s.startsWith(o, i + (fd ? 1 : 0)));
    if (op) {
      const end = i + (fd ? 1 : 0) + op.length;
      out.push({ t: 'op', s: op === '<<-' ? '<<' : op, fd: fd ? Number(fd[1]) : undefined, at: i, end });
      i = end;
      if ((op === '<<' || op === '<<-') && !cond) {
        while (s[i] === ' ' || s[i] === '\t') i++;
        const at = i;
        const w = word(/[\s|&;<>()]/);
        const raw = s.slice(at, i);
        const body: Word = [];
        texts.push({ end: w.map((p) => p.s).join(''), quoted: /['"\\]/.test(raw), tabs: op === '<<-', w: body });
        out.push({ t: 'word', w: body, s: raw, at, end: i });
      }
      if (op === '\n')
        for (const t of texts.splice(0)) {
          let body = '';
          let over = false;
          while (i < s.length) {
            const to = s.indexOf('\n', i) < 0 ? s.length : s.indexOf('\n', i);
            const l = t.tabs ? s.slice(i, to).replace(/^\t+/, '') : s.slice(i, to);
            i = Math.min(s.length, to + 1);
            if (l === t.end) {
              over = true;
              break;
            }
            body += `${l}\n`;
          }
          if (!over) waiting = true;
          if (t.quoted) t.w.push({ k: 'text', s: body, quoted: true });
          else inner(body, 0, t.w);
          if (!t.w.length) t.w.push({ k: 'text', s: '', quoted: true });
        }
      continue;
    }
    const at = i;
    const w = word(/[\s|&;<>()]/);
    const raw = s.slice(at, i);
    // name=(a b c)
    if (s[i] === '(' && /^[A-Za-z_]\w*\+?=$/.test(raw)) {
      const end = until(s, i + 1, '(', ')');
      const list = lex(s.slice(i + 1, end)).flatMap((t) => (t.t === 'word' ? [t.w] : []));
      i = end + 1;
      out.push({ t: 'word', w, s: raw, at, end: i, list });
      continue;
    }
    if (raw === '[[' && start()) cond = true;
    if (raw === ']]') cond = false;
    out.push({ t: 'word', w, s: raw, at, end: i });
  }
  if (texts.length) waiting = true;
  return out;
}

/** Does more have to come? An open quote, an `if` without its `fi`, a text after << without its end, or a \\ at the end of the line. */
export function unfinished(src: string): boolean {
  if (/(?:^|[^\\])(?:\\\\)*\\$/.test(src)) return true;
  waiting = false;
  try {
    parse(src);
  } catch (e) {
    return e instanceof SyntaxOops && /unexpected (EOF|end of file)/.test(e.message);
  }
  return waiting;
}
/** A whole line, or a whole script. */
export function parse(src: string): List {
  const where = (at: number) => src.slice(0, at).split('\n').length;
  let toks: Tok[];
  try {
    toks = lex(src);
  } catch (e) {
    if (e instanceof SyntaxOops && e.line && e.line > 1)
      // Everything before the line with the open quote still runs.
      for (let n = e.line - 1; n > 0; n--)
        try {
          e.done = parse(src.split('\n').slice(0, n).join('\n'));
          break;
        } catch {
          // Then a line earlier.
        }
    throw e;
  }
  let i = 0;
  const peek = () => toks[i];
  const isOp = (...s: string[]) => peek()?.t === 'op' && s.includes(peek()!.s);
  const isWord = (...s: string[]) => peek()?.t === 'word' && s.includes(peek()!.s);
  const fail = (): never => {
    const t = peek();
    throw t ? new SyntaxOops(`syntax error near unexpected token \`${t.s === '\n' ? 'newline' : t.s}'`, where(t.at), true) : new SyntaxOops('syntax error: unexpected end of file', where(src.length));
  };
  const eat = (s: string) => (isWord(s) || isOp(s) ? i++ : fail());
  const lines = () => {
    while (isOp('\n')) i++;
  };
  const redirs = (into: Redir[]): boolean => {
    const t = peek();
    if (t?.t !== 'op' || !['>', '>>', '<', '>&', '&>', '&>>', '<<<', '<<'].includes(t.s)) return false;
    i++;
    const to = peek();
    if (to?.t !== 'word') return fail();
    i++;
    if (t.s === '&>' || t.s === '&>>') into.push({ fd: 1, op: t.s === '&>' ? '>' : '>>', to: to.w }, { fd: 2, op: '>&', to: [{ k: 'text', s: '1', quoted: false }] });
    else into.push({ fd: t.fd ?? (t.s.startsWith('<') ? 0 : 1), op: t.s as Redir['op'], to: to.w });
    return true;
  };
  const END = ['then', 'elif', 'else', 'fi', 'do', 'done', 'esac', '}'];
  let deep = 0;
  const list = (): List => {
    const out: List = [];
    const top = deep++ === 0;
    lines();
    try {
      while (peek() && !isWord(...END) && !isOp(')', ';;')) {
        const at = peek()!.at;
        const line = where(at);
        const a: AndOr = { first: pipe(), rest: [], back: false, src: '', line };
        while (isOp('&&', '||')) {
          const op = toks[i++]!.s as '&&' | '||';
          lines();
          a.rest.push([op, pipe()]);
        }
        a.src = src.slice(at, toks[i - 1]!.end).trim();
        if (isOp('&')) (i++, (a.back = true));
        else if (isOp(';')) i++;
        else if (peek() && !isOp('\n', ')', ';;') && !isWord(...END)) fail();
        out.push(a);
        lines();
      }
    } catch (e) {
      if (top && e instanceof SyntaxOops) e.done = out.filter((a) => a.line < (e.line ?? 0) && !e.done.includes(a));
      throw e;
    }
    deep--;
    return out;
  };
  const some = (): List => {
    const l = list();
    return l.length ? l : fail();
  };
  const pipe = (): Pipe => {
    let not = false;
    while (isWord('!')) (i++, (not = !not));
    const cmds = [command()];
    while (isOp('|')) {
      i++;
      lines();
      cmds.push(command());
    }
    return { not, cmds };
  };
  const block = (): List => {
    eat('do');
    const body = some();
    eat('done');
    return body;
  };
  const command = (): Cmd => {
    const t = peek();
    const r: Redir[] = [];
    const after = <T extends Cmd>(c: T): T => {
      while (redirs(r));
      return c;
    };
    if (!t) return fail();
    if (t.t === 'math') {
      i++;
      return after({ c: 'math', s: t.s, redirs: r });
    }
    if (isOp('(')) {
      i++;
      const body = some();
      eat(')');
      return after({ c: 'group', body, sub: true, redirs: r });
    }
    if (isWord('{')) {
      i++;
      const body = some();
      eat('}');
      return after({ c: 'group', body, sub: false, redirs: r });
    }
    if (isWord('[[')) {
      i++;
      const bits: Bit[] = [];
      while (!isWord(']]')) {
        const b = peek();
        if (!b || b.t === 'math') return fail();
        i++;
        if (b.t === 'op' && b.s === '\n') continue;
        bits.push(b.t === 'op' ? { op: b.s } : b.s === '!' ? { op: '!' } : { w: b.w, s: b.s });
      }
      i++;
      return after({ c: 'cond', bits, redirs: r });
    }
    if (isWord('if')) {
      const when: [List, List][] = [];
      let other: List | undefined;
      do {
        i++;
        const test = some();
        eat('then');
        when.push([test, some()]);
      } while (isWord('elif'));
      if (isWord('else')) (i++, (other = some()));
      eat('fi');
      return after({ c: 'if', when, other, redirs: r });
    }
    if (isWord('while', 'until')) {
      const u = toks[i++]!.s === 'until';
      const test = some();
      return after({ c: 'while', until: u, test, body: block(), redirs: r });
    }
    if (isWord('for')) {
      i++;
      const name = peek();
      if (name?.t === 'math') {
        i++;
        while (isOp(';', '\n')) i++;
        const [a = '', b = '', c = ''] = name.s.split(';');
        return after({ c: 'loop', parts: [a, b, c], body: block(), redirs: r });
      }
      if (name?.t !== 'word') return fail();
      i++;
      lines();
      let words: Word[] | undefined;
      if (isWord('in')) {
        i++;
        words = [];
        for (let w = peek(); w?.t === 'word'; w = peek()) (words.push(w.w), i++);
      }
      while (isOp(';', '\n')) i++;
      return after({ c: 'for', name: name.s, words, body: block(), redirs: r });
    }
    if (isWord('case')) {
      i++;
      const w = peek();
      if (w?.t !== 'word') return fail();
      i++;
      lines();
      eat('in');
      lines();
      const of: [Word[], List][] = [];
      while (!isWord('esac')) {
        if (isOp('(')) i++;
        const ps: Word[] = [];
        for (;;) {
          const p = peek();
          if (p?.t !== 'word') return fail();
          (ps.push(p.w), i++);
          if (!isOp('|')) break;
          i++;
        }
        eat(')');
        of.push([ps, list()]);
        if (isOp(';;')) i++;
        lines();
      }
      eat('esac');
      return after({ c: 'case', word: w.w, of, redirs: r });
    }
    const named = isWord('function') && toks[i + 1]?.t === 'word';
    if (named || (t.t === 'word' && toks[i + 1]?.s === '(' && toks[i + 2]?.s === ')' && /^[\w-]+$/.test(t.s))) {
      if (named) i++;
      const name = toks[i++]!.s;
      if (isOp('(')) (i++, eat(')'));
      lines();
      eat('{');
      const body = some();
      eat('}');
      return after({ c: 'fn', name, body, redirs: r });
    }
    const set: Put[] = [];
    const words: Word[] = [];
    for (let w = peek(); w; w = peek()) {
      if (redirs(r)) continue;
      if (w.t !== 'word') break;
      const m = !words.length ? /^([A-Za-z_]\w*)(?:\[([^\]]+)\])?(\+?)=/.exec(w.s) : null;
      if (m && m[2] !== undefined) set.push({ name: m[1]!, at: one(m[2]), more: !!m[3], w: one(w.s.slice(m[0].length)) });
      else if (m && w.w[0]?.k === 'text' && !w.w[0].quoted) set.push({ name: m[1]!, more: !!m[3], w: [{ ...w.w[0]!, s: w.w[0]!.s.slice(m[0].length) }, ...w.w.slice(1)], list: w.list });
      else {
        words.push(w.w);
        // local list=(a b)
        if (w.list) set.push({ name: `=${w.s.replace(/\+?=$/, '')}`, more: w.s.endsWith('+='), w: [], list: w.list });
      }
      i++;
    }
    if (!set.length && !words.length && !r.length) return fail();
    return { c: 'simple', set, words, redirs: r, at: t.at, end: toks[i - 1]!.end };
  };
  const all = list();
  if (peek()) {
    try {
      fail();
    } catch (e) {
      (e as SyntaxOops).done = all.filter((a) => a.line < ((e as SyntaxOops).line ?? 0));
      throw e;
    }
  }
  return all;
}
const one = (s: string): Word => {
  const t = lex(s)[0];
  return t?.t === 'word' ? t.w : [{ k: 'text', s: '', quoted: true }];
};
