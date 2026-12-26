/** Colors for code that is shown the way it was typed. It does not have to be perfect, only pleasant to read. */
import type { Cls, Tok } from './print.ts';

export type Paint = 'java' | 'ts' | 'js' | 'py' | 'go' | 'cs' | 'php' | 'rust' | 'sql' | 'html' | 'css' | 'dart' | 'kotlin' | 'sh' | 'txt';
const W = (s: string) => new Set(s.split(' '));
const JS = W('const let var function return if else for of in new class extends async await import export from throw try catch finally typeof instanceof interface type private readonly this true false null undefined switch case default as do while break continue static get set super');
const WORDS: Record<Exclude<Paint, 'html' | 'txt'>, Set<string>> = {
  js: JS,
  ts: JS,
  py: W('def class return if elif else for in while import from as with try except finally raise yield lambda not and or is None True False async await pass assert self match case break continue'),
  go: W('package import func var const type struct interface return if else for range go defer select case switch default chan map nil true false make break continue'),
  java: W('package import class record interface sealed permits implements extends public private protected static final void int long boolean double char new return if else for while do switch case default try catch finally throw throws var this super null true false break continue'),
  cs: W('using var new class record return if else for foreach in out ref async await try catch finally throw public private static void int string double decimal char bool long const switch case default null true false is as with this do while break continue'),
  php: W('function fn return if else elseif foreach for while do as new class extends implements interface public private readonly static use try catch finally throw match switch case default true false null echo declare const break continue'),
  rust: W('fn let mut struct enum impl trait for in if else match return use pub move async await loop while true false self Self as dyn where derive const break continue'),
  sql: W('SELECT FROM WHERE AND OR NOT INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE ALTER DROP JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER HAVING LIMIT AS DISTINCT NULL PRIMARY KEY FOREIGN REFERENCES INT VARCHAR DATE DEFAULT UNIQUE IN BETWEEN LIKE IS COUNT SUM AVG MIN MAX ASC DESC'),
  css: W('important auto none flex grid block inline solid bold center'),
  dart: W('import class extends with return if else for in while final const var void int double String bool true false null async await this super new required override late static switch case default break continue'),
  kotlin: W('import class data object fun val var return if else when for in while true false null override private public companion init this super is as by lateinit suspend interface'),
  sh: W('npm npx node bun go python python3 pip java javac dotnet php rustc cargo flutter git cd mkdir ls sudo apt winget brew'),
};
const TOKEN = /(\/\/.*|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d[\d_]*(?:\.\d+)?[a-z]*\b)|(\$?[A-Za-z_][\w]*!?)|(\s+)|(.)/g;
const HTML = /(<!--.*?-->)|(<\/?[\w!-]+|\/?>)|([\w-]+(?==))|("[^"]*")|([^<>"=\s]+|[\s=])/g;

export function paint(text: string, lang: Paint): Tok[] {
  if (lang === 'txt') return [{ s: text, c: 'p' }];
  if (lang === 'html') return [...text.matchAll(HTML)].map((m) => ({ s: m[0], c: m[1] ? 'com' : m[2] ? 'kw' : m[3] ? 'fn' : m[4] ? 'str' : 'p' }));
  const lead = text.trimStart();
  if ((lang === 'py' || lang === 'sh') && lead.startsWith('#')) return [{ s: text, c: 'com' }];
  if (lang === 'sql' && lead.startsWith('--')) return [{ s: text, c: 'com' }];
  const words = WORDS[lang];
  return [...text.matchAll(TOKEN)].map((m) => {
    const s = m[0];
    const next = text[m.index + s.length];
    const c: Cls = m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'num' : m[4] ? (words.has(lang === 'sql' ? s.toUpperCase() : s) && (lang !== 'sh' || !text.slice(0, m.index).trim()) ? 'kw' : next === '(' || s.endsWith('!') ? 'fn' : /^[A-Z]/.test(s) ? 'ty' : 'var') : 'p';
    return { s, c };
  });
}
