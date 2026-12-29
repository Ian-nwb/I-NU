/** Reads the part of YAML that people write by hand: maps, lists, quotes, | and >, [a, b] and {a: b}. */
export class YamlOops extends Error {
  readonly line: number;
  readonly col: number;
  constructor(text: string, line: number, col: number) {
    super(text);
    this.line = line;
    this.col = col;
  }
}
export type Yaml = string | number | boolean | null | Yaml[] | { [k: string]: Yaml };
export interface Spot {
  line: number;
  col: number;
}
/** Where a map or a list begins, and where the names in it stand. */
export const spots = new WeakMap<object, Spot & { keys: Record<string, Spot> }>();

const COLON = 'Mapping values are not allowed in this context.';
const QUOTE = 'While constructing a mapping found unhashable key.';
/** What Ansible says instead, after a look at the line: these are the mistakes that everybody makes. */
export function hint(line: string): [text: string, col: number, help?: [wrong: string, right: string]] | undefined {
  const tab = line.indexOf('\t');
  if (tab >= 0) return ['Tabs are usually invalid in YAML.', tab + 1];
  const curly = /^(\s*(?:-\s+)*(?:[\w\s]+:\s+)?)\{\{.*\}\}/.exec(line);
  if (curly) return ['This may be an issue with missing quotes around a template block.', curly[1]!.length + 1, ['{{ some_var }}', '"{{ some_var }}"']];
  const [, front = '', text = ''] = /^(\s*(?:-\s+)*(?:[\w\s[\]{}]+:\s+)?)(.*)$/.exec(line) ?? [];
  const colon = line.trimStart().startsWith(':') ? -1 : (/^\s*('[^']*'|"[^"]*")\s*$/.test(text) ? '' : text).search(/:($| )/);
  if (colon >= 0) return ['Colons in unquoted values must be followed by a non-space character.', front.length + colon + 1, ["echo 'name: ansible'", '"echo \'name: ansible\'"']];
  const quoted = /^(\s*(?:-\s+)*(?:[\w\s]+:\s+)?)(["'].*?\s*)$/.exec(line);
  if (!quoted) return undefined;
  const [a, b] = [quoted[2]![0]!, quoted[2]!.slice(-1)];
  if (a !== b) return ['Values starting with a quote must end with the same quote.', quoted[1]!.length + 1, ['"foo" in bar', "'\"foo\" in bar'"]];
  if (line.split(a).length > 3) return ['Values starting with a quote must end with the same quote, and not contain that quote.', quoted[1]!.length + 1, ['"foo" in "bar"', "'\"foo\" in \"bar\"'"]];
  return undefined;
}
interface Line {
  n: number;
  col: number;
  text: string;
}
/** Cuts off a comment, but not in quotes. */
function bare(t: string): string {
  let q = '';
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    if (q) q = c === q ? '' : q;
    else if ((c === '"' || c === "'") && (i === 0 || /[\s:[{,-]/.test(t[i - 1]!))) q = c;
    else if (c === '#' && (i === 0 || /\s/.test(t[i - 1]!))) return t.slice(0, i).trimEnd();
  }
  return t.trimEnd();
}
function value(t: string): Yaml {
  if (t === '' || t === '~' || t === 'null') return null;
  if (/^(true|yes|on)$/i.test(t)) return true;
  if (/^(false|no|off)$/i.test(t)) return false;
  if (/^0[0-7]+$/.test(t)) return parseInt(t, 8);
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(t)) return Number(t);
  // An old habit of YAML: 12:30 is 750, sixties and ones.
  if (/^[1-9]\d*(:[0-5]\d)+$/.test(t)) return t.split(':').reduce((a, b) => a * 60 + Number(b), 0);
  return t;
}
const escaped = (t: string) => t.replace(/\\(["\\/nt]|x[0-9a-f]{2})/gi, (_, c: string) => ({ n: '\n', t: '\t' })[c] ?? (c[0] === 'x' ? String.fromCharCode(parseInt(c.slice(1), 16)) : c));

export function yaml(src: string): Yaml {
  const raw = src.split('\n');
  const all: Line[] = [];
  raw.forEach((t, i) => {
    const tab = /^ *\t/.exec(t);
    if (tab && t.trim()) all.push({ n: i + 1, col: -1, text: t });
    else if (bare(t.trimStart()) && !/^(---|\.\.\.)\s*$/.test(t)) all.push({ n: i + 1, col: t.length - t.trimStart().length, text: bare(t.trimStart()) });
  });
  let i = 0;
  const now = () => all[i];
  const tabs = () => {
    const l = now();
    if (l?.col === -1) throw new YamlOops('Tabs are usually invalid in YAML.', l.n, 1);
  };
  const KEY = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s"'[\]{},#&*!|>%@`][^#]*?)\s*:(?=\s|$)/;
  /** [a, b] and {a: b} */
  const flow = (t: string, n: number, col: number): Yaml => {
    let k = 0;
    const blank = () => {
      while (/\s/.test(t[k] ?? '')) k++;
    };
    const one = (stop: RegExp): Yaml => {
      blank();
      if (t[k] === '[') {
        k++;
        const out: Yaml[] = [];
        for (blank(); t[k] !== ']'; blank()) {
          if (k >= t.length) throw new YamlOops('While parsing a flow sequence did not find expected \',\' or \']\'.', n + 1, 1);
          out.push(one(/[,\]]/));
          blank();
          if (t[k] === ',') k++;
        }
        k++;
        return out;
      }
      if (t[k] === '{') {
        k++;
        const out: { [k: string]: Yaml } = {};
        for (blank(); t[k] !== '}'; blank()) {
          if (k >= t.length) throw new YamlOops('While parsing a flow mapping did not find expected \',\' or \'}\'.', n + 1, 1);
          const key = String(one(/[:,}]/));
          blank();
          if (t[k] === ':') (k++, (out[key] = one(/[,}]/)));
          else out[key] = null;
          blank();
          if (t[k] === ',') k++;
        }
        k++;
        return out;
      }
      const q = t[k];
      if (q === '"' || q === "'") {
        const end = q === '"' ? /^"((?:[^"\\]|\\.)*)"/.exec(t.slice(k)) : /^'((?:[^']|'')*)'/.exec(t.slice(k));
        if (!end) throw new YamlOops('While scanning a quoted scalar found unexpected end of stream.', raw.length, 1);
        k += end[0].length;
        return q === '"' ? escaped(end[1]!) : end[1]!.replace(/''/g, "'");
      }
      const from = k;
      while (k < t.length && !stop.test(t[k]!)) k++;
      return value(t.slice(from, k).trim());
    };
    const v = one(/$^/);
    blank();
    if (k < t.length) throw new YamlOops('While parsing a block mapping did not find expected key.', n, col + k + 1);
    return v;
  };
  /** What stands behind a colon or a dash. `min`: lines further to the right belong to it. */
  const rest = (t: string, l: Line, col: number, min: number): Yaml => {
    if (/^\{\{/.test(t)) throw new YamlOops(QUOTE, l.n, col + 1);
    const block = /^([|>])([-+]?)\s*$/.exec(t);
    if (block) {
      const lines: string[] = [];
      let k = l.n;
      let wide = -1;
      for (; k < raw.length; k++) {
        const x = raw[k]!;
        const at = x.length - x.trimStart().length;
        if (x.trim()) {
          if (at <= min) break;
          if (wide < 0) wide = at;
        }
        lines.push(x.slice(Math.max(0, wide)));
      }
      while (now() && now()!.n <= k) i++;
      while (lines.length && !lines[lines.length - 1]!.trim()) lines.pop();
      const text = block[1] === '|' ? lines.join('\n') : lines.join('\n').replace(/([^\n])\n(\n*)(?=[^\n\s])/g, (_, a: string, b: string) => a + (b || ' '));
      return text + (block[2] === '-' ? '' : '\n');
    }
    if (/^["'[{]/.test(t)) {
      let all2 = t;
      const open = () => (t[0] === '"' ? !/^"(?:[^"\\]|\\.)*"\s*$/.test(all2) : t[0] === "'" ? !/^'(?:[^']|'')*'\s*$/.test(all2) : (all2.match(/[[{]/g) ?? []).length > (all2.match(/[\]}]/g) ?? []).length);
      while (open() && now() && now()!.col > min) all2 += ` ${all[i++]!.text}`;
      return flow(all2, l.n, col);
    }
    const colon = /:(\s|$)/.exec(t);
    if (colon) throw new YamlOops(COLON, l.n, col + colon.index + 1);
    let out = t;
    for (let x = now(); x && x.col > min; x = now()) {
      const c = /:(\s|$)/.exec(x.text);
      if (c) throw new YamlOops(COLON, x.n, x.col + c.index + 1);
      out += ` ${x.text}`;
      i++;
    }
    tabs();
    return value(out);
  };
  /** `flat`: a list that stands right below its name. It ends where the next name begins. */
  const block = (min: number, flat = false): Yaml => {
    tabs();
    const l = now();
    if (!l || l.col < min) return null;
    const { col } = l;
    if (/^-(\s|$)/.test(l.text)) {
      const out: Yaml[] = [];
      spots.set(out, { line: l.n, col: col + 1, keys: {} });
      for (let x = now(); x && x.col === col; x = now()) {
        const m = /^-(\s+|$)/.exec(x.text);
        if (!m && flat) break;
        if (!m) {
          const c = /:(\s|$)/.exec(x.text);
          throw new YamlOops(c ? COLON : "While parsing a block collection did not find expected '-' indicator.", x.n, col + (c ? c.index : 0) + 1);
        }
        // What follows the dash is a block of its own, a little further to the right.
        x.text = x.text.slice(m[0].length);
        x.col += m[0].length;
        if (!x.text) (i++, out.push(block(col + 1)));
        else if (KEY.test(x.text) || /^-(\s|$)/.test(x.text)) out.push(block(x.col));
        else {
          i++;
          out.push(rest(x.text, x, x.col, col));
        }
        tabs();
      }
      const z = now();
      if (z && z.col > col) throw new YamlOops("While parsing a block collection did not find expected '-' indicator.", z.n, z.col + 1);
      return out;
    }
    if (!KEY.test(l.text)) {
      i++;
      return rest(l.text, l, col, min - 1);
    }
    const out: { [k: string]: Yaml } = {};
    const keys: Record<string, Spot> = {};
    spots.set(out, { line: l.n, col: col + 1, keys });
    for (let x = now(); x && x.col === col; x = now()) {
      const m = KEY.exec(x.text);
      if (!m) throw new YamlOops(/^-(\s|$)/.test(x.text) ? 'While parsing a block mapping did not find expected key.' : "While scanning a simple key could not find expected ':'.", x.n, col + 1);
      const k = m[1]!.replace(/^(["'])(.*)\1$/, '$2').trim();
      keys[k] = { line: x.n, col: col + 1 };
      const after = x.text.slice(m[0].length);
      const t = after.trimStart();
      i++;
      if (t) out[k] = rest(t, x, col + m[0].length + after.length - t.length, col);
      else {
        tabs();
        const n = now();
        // A list may stand right below its name, without going to the right.
        out[k] = n && (n.col > col || (n.col === col && /^-(\s|$)/.test(n.text))) ? block(n.col === col ? col : col + 1, n.col === col) : null;
      }
      tabs();
    }
    const z = now();
    if (z && z.col > col) throw new YamlOops('While parsing a block mapping did not find expected key.', z.n, z.col + 1);
    return out;
  };
  const v = block(0);
  const z = now();
  if (z) throw new YamlOops('While parsing a block mapping did not find expected key.', z.n, z.col + 1);
  return v;
}
