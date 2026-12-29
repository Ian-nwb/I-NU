/** Colors for code that is shown the way it was typed. It does not have to be perfect, only pleasant to read. */
import type { Cls, Tok } from './print.ts';

export type Paint = 'java' | 'ts' | 'js' | 'jsx' | 'tsx' | 'py' | 'go' | 'cs' | 'php' | 'rust' | 'sql' | 'html' | 'css' | 'dart' | 'kotlin' | 'json' | 'yaml' | 'docker' | 'conf' | 'asm' | 'c' | 'sh' | 'ps1' | 'rules' | 'txt';
const W = (s: string) => new Set(s.split(' '));
const JS = W('const let var function return if else for of in new class extends async await import export from throw try catch finally typeof instanceof interface type private readonly this true false null undefined switch case default as do while break continue static get set super');
const WORDS: Record<Exclude<Paint, 'html' | 'txt' | 'sh' | 'ps1'>, Set<string>> = {
  js: JS,
  ts: JS,
  jsx: JS,
  tsx: JS,
  py: W('def class return if elif else for in while import from as with try except finally raise yield lambda not and or is None True False async await pass assert self match case break continue'),
  go: W('package import func var const type struct interface return if else for range go defer select case switch default chan map nil true false make break continue'),
  java: W('package import class record interface sealed permits implements extends public private protected static final void int long boolean double char new return if else for while do switch case default try catch finally throw throws var this super null true false break continue'),
  cs: W('using var new class record return if else for foreach in out ref async await try catch finally throw public private static void int string double decimal char bool long const switch case default null true false is as with this do while break continue'),
  php: W('function fn return if else elseif foreach for while do as new class extends implements interface public private readonly static use try catch finally throw match switch case default true false null echo declare const break continue'),
  rust: W('fn let mut struct enum impl trait for in if else match return use pub move async await loop while true false self Self as dyn where derive const break continue'),
  sql: W('SELECT FROM WHERE AND OR NOT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER DROP JOIN LEFT RIGHT FULL CROSS NATURAL INNER OUTER ON USING GROUP BY ORDER HAVING LIMIT OFFSET AS DISTINCT NULL PRIMARY KEY FOREIGN REFERENCES CONSTRAINT CHECK ADD COLUMN INT INTEGER TEXT REAL DECIMAL VARCHAR DATE DEFAULT UNIQUE IN BETWEEN LIKE IS EXISTS UNION ALL EXCEPT INTERSECT CASE WHEN THEN ELSE END WITH RECURSIVE OVER PARTITION ROWS PRECEDING CURRENT ROW VIEW INDEX EXPLAIN QUERY PLAN BEGIN START TRANSACTION COMMIT ROLLBACK SAVEPOINT TRIGGER PROCEDURE FUNCTION RETURNS LANGUAGE CALL AFTER BEFORE EACH FOR NEW OLD GRANT REVOKE TO USER ROLE COUNT SUM AVG MIN MAX ASC DESC'),
  css: W('important auto none flex grid block inline solid bold center'),
  dart: W('import class extends with return if else for in while final const var void int double String bool true false null async await async* yield this super new required override late static abstract sealed enum mixin on factory get set switch case default break continue in try catch throw typedef dynamic Future'),
  kotlin: W('import class data object fun val var return if else when for in while true false null override private public companion init this super is as by lateinit suspend interface'),
  json: W('true false null'),
  rules: W('rules_version service match allow if function return let read write get list create update delete true false null in is'),
  yaml: W('true false null'),
  docker: W('FROM RUN COPY ADD CMD ENTRYPOINT WORKDIR EXPOSE ENV ARG USER VOLUME LABEL AS HEALTHCHECK'),
  conf: W('server location listen root index server_name proxy_pass return include events http upstream Unit Service Install'),
  c: W('int char void long short unsigned double float bool struct typedef enum const static extern return if else for while do switch case default break continue sizeof NULL true false'),
  asm: W('mov add sub mul imul div inc dec cmp jmp je jne jg jl jge jle call ret push pop load store and or xor not shl shr lea nop int syscall halt'),
};
const TOKEN = /(\/\/.*|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d[\d_]*(?:\.\d+)?[a-z]*\b)|(\$?[A-Za-z_][\w]*!?)|(\s+)|(.)/g;
const HTML = /(<!--.*?-->)|(<\/?[\w!-]+|\/?>)|([\w-]+(?==))|("[^"]*")|([^<>"=\s]+|[\s=])/g;

/** Tags between JavaScript: <Card, </ul>, />, and the name in front of ="…" or ={…}. A < after a name is a type, a < before a blank means less than. */
const TAG = /(<\/[\w.]*>|(?<![\w)\]])<(?:[A-Za-z][\w.]*)?(?=[\s>/]|$)>?)|(\/>)|(?<=\s|^)([A-Za-z][\w-]*)(?==["{])/g;

export function paint(text: string, lang: Paint): Tok[] {
  if (lang === 'txt') return [{ s: text, c: 'p' }];
  if (lang === 'jsx' || lang === 'tsx') {
    const all: Tok[] = [];
    let at = 0;
    for (const m of text.matchAll(TAG)) {
      if (m[0] === '<') continue;
      if (m.index > at) all.push(...paint(text.slice(at, m.index), 'js'));
      all.push({ s: m[0], c: m[3] ? 'fn' : 'kw' });
      at = m.index + m[0].length;
    }
    return at < text.length ? [...all, ...paint(text.slice(at), 'js')] : all;
  }
  if (lang === 'html') return [...text.matchAll(HTML)].map((m) => ({ s: m[0], c: m[1] ? 'com' : m[2] ? 'kw' : m[3] ? 'fn' : m[4] ? 'str' : 'p' }));
  // Where a comment begins: at the start, or after a blank. A # inside of a word is none.
  const sign = { py: '#', sh: '#', ps1: '#', yaml: '#', docker: '#', conf: '#', sql: '--', asm: ';' }[lang as string];
  if (sign) {
    const at = text.search(new RegExp(`(^|\\s)${sign}(\\s|$)`));
    const from = at < 0 ? -1 : text.startsWith(sign, at) ? at : at + 1;
    if (from >= 0 && (text.slice(0, from).match(/"/g)?.length ?? 0) % 2 === 0) return [...(from ? paint(text.slice(0, from), lang) : []), { s: text.slice(from), c: 'com' }];
  }
  if (lang === 'sh') {
    // The command is the first word: in the line, after a pipe, after sudo.
    return [...text.matchAll(/("(?:[^"\\]|\\.)*"|'[^']*')|(\$\{?\w+\}?|\$\(|\$[@#?])|((?:^\s*|\|\s*|&&\s*|;\s*|\bsudo\s+|\$\(\s*)[\w./-]+(?=\s|$|;|\)))|(\s-{1,2}[\w-]+)|([^"'$|&;\s]+|\s+|.)/g)].map((m) => ({ s: m[0], c: m[1] ? 'str' : m[2] ? 'var' : m[3] ? 'kw' : m[4] ? 'fn' : 'p' }));
  }
  if (lang === 'ps1') {
    // Verb-Noun, -Name, $variable, and the few words of the language itself.
    const own = /^(if|else|elseif|foreach|for|while|do|until|switch|function|param|return|try|catch|finally|throw|break|continue|in|default)$/i;
    return [...text.matchAll(/("(?:[^"`]|`.|"")*"|'[^']*')|(\$\{?[\w:]+\}?|\$\(|\$[?_])|(\b[A-Za-z]+-[A-Z][A-Za-z]+\b)|((?<=\s|^)-[A-Za-z]\w*)|(\b\d[\d.]*(?:[KMG]B)?\b)|([A-Za-z_]\w*)|(\s+|.)/g)].map((m) => ({ s: m[0], c: m[1] ? 'str' : m[2] ? 'var' : m[3] ? 'fn' : m[4] ? 'ty' : m[5] ? 'num' : m[6] && own.test(m[6]) ? 'kw' : 'p' }));
  }
  const words = WORDS[lang];
  return [...text.matchAll(TOKEN)].map((m) => {
    const s = m[0];
    const next = text[m.index + s.length];
    const c: Cls = m[1] ? (sign ? 'p' : 'com') : m[2] ? 'str' : m[3] ? 'num' : m[4] ? (words.has(lang === 'sql' ? s.toUpperCase() : s) ? 'kw' : next === '(' || s.endsWith('!') ? 'fn' : /^[A-Z]/.test(s) ? 'ty' : 'var') : 'p';
    return { s, c };
  });
}

/** What stands between two tags is text for people, not code. For that you have to know the lines before, so it comes afterwards. */
export function people(lines: Tok[][]): Tok[][] {
  const at: ('js' | 'tag' | 'text')[] = ['js'];
  return lines.map((toks) =>
    toks.map((t) => {
      const now = at.at(-1);
      if (now === 'text' && !/^[{<]/.test(t.s)) return { ...t, c: 'p' };
      if (t.s === '{') at.push('js');
      else if (t.s === '}' && now === 'js' && at.length > 1) at.pop();
      else if (t.c !== 'kw') {
        if (t.s === '>' && now === 'tag') at.splice(-1, 1, 'text');
      } else if (t.s.startsWith('</')) at.pop();
      else if (t.s === '/>') at.pop();
      else if (t.s.startsWith('<')) at.push(t.s.endsWith('>') ? 'text' : 'tag');
      return t;
    }),
  );
}
