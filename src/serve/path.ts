/** The paths of Express 5: /games/:id, /files/*path, /teams{/:id}. The mistakes are those of path-to-regexp. */

const wrong = (what: string, path: string): TypeError => new TypeError(`${what}: ${path}; visit https://git.new/pathToRegexpError for info`);
type Key = { name: string; many: boolean };
/** From the path to a pattern. */
export function compile(path: string, o: { end: boolean; sensitive?: boolean; strict?: boolean }): (at: string) => { path: string; params: Record<string, string | string[]> } | null {
  const keys: Key[] = [];
  let i = 0;
  const text = [...path];
  const word = (what: string): string => {
    let name = '';
    if (text[i] === '"') {
      const from = i++;
      while (i < text.length && text[i] !== '"') name += text[i] === '\\' ? text[(i += 2) - 1]! : text[i++]!;
      if (text[i++] !== '"') throw wrong(`Unterminated quote at index ${from}`, path);
    } else while (i < text.length && (name ? /[$\u200c\u200d\p{ID_Continue}]/u : /[$_\p{ID_Start}]/u).test(text[i]!)) name += text[i++]!;
    if (!name) throw wrong(`Missing parameter name at index ${i}`, path);
    void what;
    return name;
  };
  const part = (inside: boolean): string => {
    let out = '';
    while (i < text.length) {
      const c = text[i]!;
      if (c === '}' && inside) return (i++, out);
      if (c === '{') {
        i++;
        out += `(?:${part(true)})?`;
      } else if (c === ':' || c === '*') {
        i++;
        keys.push({ name: word(c), many: c === '*' });
        out += c === '*' ? '([\\s\\S]+)' : '([^/]+)';
      } else if (/[()[\]+?!}]/.test(c)) throw wrong(`Unexpected ${c} at index ${i}`, path);
      else {
        const letter = c === '\\' ? (text[++i] ?? '') : c;
        i++;
        out += letter.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
      }
    }
    if (inside) throw wrong(`Unexpected end at index ${i}, expected }`, path);
    return out;
  };
  const body = part(false);
  const re = new RegExp(`^${body}${o.strict ? '' : '(?:\\/$)?'}${o.end ? '$' : '(?=\\/|$)'}`, o.sensitive ? '' : 'i');
  return (at) => {
    const m = re.exec(at);
    if (!m) return null;
    const params: Record<string, string | string[]> = Object.create(null) as Record<string, string>;
    keys.forEach((k, n) => {
      const v = m[n + 1];
      if (v !== undefined) params[k.name] = k.many ? v.split('/').map(clear) : clear(v);
    });
    return { path: m[0], params };
  };
}
/** %20 becomes a blank again. */
export function clear(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    throw Object.assign(new URIError(`Failed to decode param '${v}'`), { status: 400, statusCode: 400 });
  }
}
