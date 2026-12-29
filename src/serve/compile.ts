/** From what somebody writes to what can run here: types go away, imports become calls. */
import { transform } from 'sucrase';
import { guard } from '../box/compile.ts';

export interface Ready {
  /** Compiled files by name: server.js, routes/games.js */
  code: Record<string, string>;
  /** All other files: public/index.html, .env */
  text: Record<string, string>;
  /** What each file wants from others, and from packages. Node is strict about names that do not exist. */
  wants: Record<string, [name: string, from: string][]>;
  /** Which files of our own are needed before a file can begin, in their order. */
  needs: Record<string, string[]>;
}
export function prepare(files: Record<string, string>): Ready {
  const out: Ready = { code: {}, text: {}, wants: {}, needs: {} };
  for (const [name, text] of Object.entries(files)) {
    if (!/\.(m?js|ts)$/.test(name) || name.startsWith('public/')) {
      out.text[name] = text;
      continue;
    }
    // Four words that only exist inside of modules.
    const src = text.replace(/\bimport\.meta\.dirname\b/g, '__dirname').replace(/\bimport\.meta\.filename\b/g, '__filename').replace(/\bimport\.meta\.main\b/g, '__main').replace(/\bimport\.meta\.url\b/g, '("file://" + __filename)');
    try {
      out.code[name] = guard(transform(src, { transforms: ['imports', ...(name.endsWith('.ts') ? (['typescript'] as const) : [])], production: true }).code);
    } catch (e) {
      const m = /^(?:Error transforming .*?: )?(.*?) \((\d+):\d+\)$/.exec((e as Error).message);
      throw new Error(m ? `${name}, line ${m[2]}: ${m[1]}` : (e as Error).message);
    }
    out.needs[name] = [...src.matchAll(/^\s*(?:import|export)\b(?!\s*\()[^'"`;]*?['"](\.[^'"]+)['"]/gm)].map((m) => m[1]!);
    out.wants[name] = [...src.matchAll(/^\s*import\s+(?!type\b)([^'"]*?)\s*from\s*['"]([^'"]+)['"]/gm)].flatMap((m) => {
      const [, what = '', from = ''] = m;
      const names = (/\{([^}]*)\}/.exec(what)?.[1] ?? '').split(',').map((x) => x.trim()).filter((x) => x && !x.startsWith('type ')).map((x) => x.split(/\s+as\s+/)[0]!);
      return [...names, ...(/^[\w$]+/.test(what) ? ['default'] : [])].map((n) => [n, from] as [string, string]);
    });
  }
  return out;
}
