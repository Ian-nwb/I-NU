/** From what somebody writes to what a browser understands: JSX and types go away, imports become calls. */
import { transform } from 'sucrase';

/** Where a text, a comment or a pattern ends that begins here. Otherwise the next place. */
function skip(s: string, i: number): number {
  const c = s[i]!;
  if (c === '/' && s[i + 1] === '/') return (s.indexOf('\n', i) + 1 || s.length + 1) - 1;
  if (c === '/' && s[i + 1] === '*') return (s.indexOf('*/', i) + 2 || s.length + 2) - 0;
  if (c === '"' || c === "'" || c === '`') {
    let k = i + 1;
    while (k < s.length && s[k] !== c) k += s[k] === '\\' ? 2 : 1;
    return k + 1;
  }
  if (c === '/' && /[=(,:[!&|?{};\n]\s*$|\breturn\s*$/.test(s.slice(Math.max(0, i - 12), i))) {
    let k = i + 1;
    let set = false;
    while (k < s.length && s[k] !== '\n' && (set || s[k] !== '/')) {
      if (s[k] === '[') set = true;
      if (s[k] === ']') set = false;
      k += s[k] === '\\' ? 2 : 1;
    }
    return k + 1;
  }
  return i + 1;
}
/** The end of the bracket that begins here. */
function close(s: string, i: number): number {
  let deep = 0;
  for (let k = i; k < s.length; k = skip(s, k)) {
    if (/[([{]/.test(s[k]!)) deep++;
    if (/[)\]}]/.test(s[k]!) && !--deep) return k;
  }
  return -1;
}
/** Every turn of a while or a for asks whether it has been going on for too long. */
export function guard(s: string): string {
  let out = '';
  let from = 0;
  for (let i = 0; i < s.length; i = skip(s, i)) {
    const m = /^(while|for)\s*\(/.exec(s.slice(i, i + 12));
    if (!m || /[\w$.]/.test(s[i - 1] ?? '')) continue;
    const open = i + m[0].length - 1;
    const end = close(s, open);
    if (end < 0) break;
    if (m[1] === 'while') {
      out += `${s.slice(from, open + 1)}__tick() && (${s.slice(open + 1, end)})`;
      from = end;
      continue;
    }
    // for (start; condition; step) has two semicolons, for (x of list) has none.
    const semi: number[] = [];
    let deep = 0;
    for (let k = open; k < end; k = skip(s, k)) {
      if (/[([{]/.test(s[k]!)) deep++;
      if (/[)\]}]/.test(s[k]!)) deep--;
      if (s[k] === ';' && deep === 1) semi.push(k);
    }
    if (semi.length !== 2) continue;
    const [a, b] = semi as [number, number];
    const asks = s.slice(a + 1, b).trim();
    out += `${s.slice(from, a + 1)} __tick()${asks ? ` && (${asks})` : ''}`;
    from = b;
  }
  return out + s.slice(from);
}

/** `import('./Map.jsx')` in the middle of the code: in reality it comes over the network, so here it takes a moment, too. */
const late = (s: string) => s.replace(/Promise\.resolve\(\)\.then\((?=\(\) => _interopRequireWildcard\(require\((['"][^'"]+['"])\)\)\))/g, '__late($1).then(');

export interface Built {
  files: Record<string, string>;
  css: string;
  /** Packages that are imported. */
  uses: string[];
}
/** In a CSS module every class gets a name that nobody else has. */
const own = (file: string, css: string): { css: string; names: Record<string, string> } => {
  const names: Record<string, string> = {};
  const base = file.replace(/^.*\//, '').replace(/\.module\.css$/, '');
  return { css: css.replace(/\.([a-zA-Z][\w-]*)(?=[^{}]*\{)/g, (_, n: string) => `.${(names[n] = `_${n}_${base.toLowerCase()}`)}`), names };
};
export function compile(files: Record<string, string>): Built {
  const built: Built = { files: {}, css: '', uses: [] };
  for (const [name, text] of Object.entries(files)) {
    if (name.endsWith('.module.css')) {
      const { css, names } = own(name, text);
      built.css += `${css}\n`;
      built.files[name] = `exports.__esModule = true; exports.default = ${JSON.stringify(names)};`;
    } else if (name.endsWith('.css')) built.css += `${text}\n`;
    else if (name.endsWith('.json')) built.files[name] = `exports.__esModule = true; exports.default = ${text};`;
    else {
      try {
        built.files[name] = late(guard(transform(text, { transforms: ['jsx', 'imports', ...(/\.tsx?$/.test(name) ? (['typescript'] as const) : [])], jsxRuntime: 'automatic', production: true }).code));
      } catch (e) {
        // "Error transforming x: Unexpected token (3:5)"
        const m = /^(?:Error transforming .*?: )?(.*?) \((\d+):\d+\)$/.exec((e as Error).message);
        throw new Error(m ? `${name}, line ${m[2]}: ${m[1]}` : (e as Error).message);
      }
      built.uses.push(...[...text.matchAll(/\bfrom\s+['"]([^'"./][^'"]*)['"]/g)].map((m) => m[1]!));
    }
  }
  return built;
}
