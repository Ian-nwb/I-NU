/** Reads a line of shell: words, quotation marks, pipes, redirections, and the words if, for, while. */

export type Part = { k: 'text'; s: string; quoted: boolean } | { k: 'var'; s: string; quoted: boolean } | { k: 'run'; s: string; quoted: boolean } | { k: 'math'; s: string; quoted: boolean };
export type Word = Part[];
export interface Redir {
  fd: number;
  op: '>' | '>>' | '<' | '>&' | '<<<';
  to: Word;
}
export type Cmd =
  | { c: 'simple'; set: [string, Word][]; words: Word[]; redirs: Redir[] }
  | { c: 'if'; when: [List, List][]; other?: List; redirs: Redir[] }
  | { c: 'for'; name: string; words?: Word[]; body: List; redirs: Redir[] }
  | { c: 'while'; until: boolean; test: List; body: List; redirs: Redir[] }
  | { c: 'case'; word: Word; of: [Word[], List][]; redirs: Redir[] }
  | { c: 'group'; body: List; sub: boolean; redirs: Redir[] }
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
export class SyntaxOops extends Error {}

type Tok = { t: 'word'; w: Word; s: string; at: number; end: number } | { t: 'op'; s: string; fd?: number; at: number; end: number };
const OPS = ['&&', '||', ';;', '>>', '<<<', '>&', '&>', '|', ';', '&', '>', '<', '(', ')', '\n'];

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
  throw new SyntaxOops(`unexpected EOF while looking for matching \`${close}'`);
}
/** What comes after a dollar sign. */
function dollar(s: string, i: number, quoted: boolean): [Part, number] {
  if (s.startsWith('$((', i)) {
    const end = until(s, i + 3, '((', '))');
    return [{ k: 'math', s: s.slice(i + 3, end), quoted }, end + 2];
  }
  if (s[i + 1] === '(') {
    const end = until(s, i + 2, '(', ')');
    return [{ k: 'run', s: s.slice(i + 2, end), quoted }, end + 1];
  }
  if (s[i + 1] === '{') {
    const end = until(s, i + 2, '{', '}');
    return [{ k: 'var', s: s.slice(i + 2, end), quoted }, end + 1];
  }
  const m = /^\$([A-Za-z_]\w*|[0-9?#@*$!-])/.exec(s.slice(i));
  return m ? [{ k: 'var', s: m[1]!, quoted }, i + m[0].length] : [{ k: 'text', s: '$', quoted }, i + 1];
}
function lex(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    if (s[i] === ' ' || s[i] === '\t' || s.startsWith('\\\n', i)) {
      i += s[i] === '\\' ? 2 : 1;
      continue;
    }
    if (s[i] === '#') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    const fd = /^(\d)(?=[<>])/.exec(s.slice(i, i + 2));
    const op = OPS.find((o) => s.startsWith(o, i + (fd ? 1 : 0)));
    if (op) {
      const end = i + (fd ? 1 : 0) + op.length;
      out.push({ t: 'op', s: op, fd: fd ? Number(fd[1]) : undefined, at: i, end });
      i = end;
      continue;
    }
    const w: Word = [];
    const at = i;
    const add = (t: string, quoted: boolean) => {
      const z = w[w.length - 1];
      if (z?.k === 'text' && z.quoted === quoted) z.s += t;
      else w.push({ k: 'text', s: t, quoted });
    };
    while (i < s.length && !/[\s|&;<>()]/.test(s[i]!)) {
      const c = s[i]!;
      if (c === '\\') {
        if (s[i + 1] !== '\n') add(s[i + 1] ?? '\\', true);
        i += 2;
      } else if (c === "'") {
        const end = s.indexOf("'", i + 1);
        if (end < 0) throw new SyntaxOops("unexpected EOF while looking for matching `''");
        add(s.slice(i + 1, end), true);
        i = end + 1;
      } else if (c === '"') {
        i++;
        add('', true);
        while (s[i] !== '"') {
          if (i >= s.length) throw new SyntaxOops('unexpected EOF while looking for matching `"\'');
          if (s[i] === '\\' && /["\\$`\n]/.test(s[i + 1] ?? '')) (add(s[i + 1]!, true), (i += 2));
          else if (s[i] === '$') {
            const [p, end] = dollar(s, i, true);
            w.push(p);
            i = end;
          } else if (s[i] === '`') {
            const end = s.indexOf('`', i + 1);
            if (end < 0) throw new SyntaxOops("unexpected EOF while looking for matching ``'");
            w.push({ k: 'run', s: s.slice(i + 1, end), quoted: true });
            i = end + 1;
          } else add(s[i++]!, true);
        }
        i++;
      } else if (c === '$') {
        const [p, end] = dollar(s, i, false);
        w.push(p);
        i = end;
      } else if (c === '`') {
        const end = s.indexOf('`', i + 1);
        if (end < 0) throw new SyntaxOops("unexpected EOF while looking for matching ``'");
        w.push({ k: 'run', s: s.slice(i + 1, end), quoted: false });
        i = end + 1;
      } else (add(c, false), i++);
    }
    out.push({ t: 'word', w, s: s.slice(at, i), at, end: i });
  }
  return out;
}

/** A whole line, or a whole script. */
export function parse(src: string): List {
  const toks = lex(src);
  let i = 0;
  const peek = () => toks[i];
  const isOp = (...s: string[]) => peek()?.t === 'op' && s.includes(peek()!.s);
  const isWord = (...s: string[]) => peek()?.t === 'word' && s.includes(peek()!.s);
  const fail = (): never => {
    const t = peek();
    throw new SyntaxOops(t ? `syntax error near unexpected token \`${t.s === '\n' ? 'newline' : t.s}'` : 'syntax error: unexpected end of file');
  };
  const eat = (s: string) => (isWord(s) || isOp(s) ? i++ : fail());
  const lines = () => {
    while (isOp('\n')) i++;
  };
  const redirs = (into: Redir[]): boolean => {
    const t = peek();
    if (t?.t !== 'op' || !['>', '>>', '<', '>&', '&>', '<<<'].includes(t.s)) return false;
    i++;
    const to = peek();
    if (to?.t !== 'word') return fail();
    i++;
    if (t.s === '&>') into.push({ fd: 1, op: '>', to: to.w }, { fd: 2, op: '>&', to: [{ k: 'text', s: '1', quoted: false }] });
    else into.push({ fd: t.fd ?? (t.s.startsWith('<') ? 0 : 1), op: t.s as Redir['op'], to: to.w });
    return true;
  };
  const END = ['then', 'elif', 'else', 'fi', 'do', 'done', 'esac', '}'];
  const list = (): List => {
    const out: List = [];
    lines();
    while (peek() && !isWord(...END) && !isOp(')', ';;')) {
      const at = peek()!.at;
      const line = src.slice(0, at).split('\n').length;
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
  const command = (): Cmd => {
    const t = peek();
    const r: Redir[] = [];
    const after = <T extends Cmd>(c: T): T => {
      while (redirs(r));
      return c;
    };
    if (!t) return fail();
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
      eat('do');
      const body = some();
      eat('done');
      return after({ c: 'while', until: u, test, body, redirs: r });
    }
    if (isWord('for')) {
      i++;
      const name = peek();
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
      eat('do');
      const body = some();
      eat('done');
      return after({ c: 'for', name: name.s, words, body, redirs: r });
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
    if (t.t === 'word' && toks[i + 1]?.s === '(' && toks[i + 2]?.s === ')' && /^[\w-]+$/.test(t.s)) {
      i += 3;
      lines();
      eat('{');
      const body = some();
      eat('}');
      return after({ c: 'fn', name: t.s, body, redirs: r });
    }
    const set: [string, Word][] = [];
    const words: Word[] = [];
    for (let w = peek(); w; w = peek()) {
      if (redirs(r)) continue;
      if (w.t !== 'word') break;
      const m = !words.length && w.w[0]?.k === 'text' && !w.w[0].quoted ? /^([A-Za-z_]\w*)=/.exec(w.w[0].s) : null;
      if (m) set.push([m[1]!, [{ ...w.w[0]!, s: w.w[0]!.s.slice(m[0].length) }, ...w.w.slice(1)]]);
      else words.push(w.w);
      i++;
    }
    if (!set.length && !words.length && !r.length) return fail();
    return { c: 'simple', set, words, redirs: r };
  };
  const all = list();
  if (peek()) fail();
  return all;
}
