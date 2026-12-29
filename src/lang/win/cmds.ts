/** The commands that work with things of every kind: Where-Object, Sort-Object, Export-Csv … */
import { Block, compare, dated, dateOf, Dbl, Hash, list, Moment, num, number, Obj, Secret, Span, str, truth, typeOf, wild, type Val } from './lang.ts';
import { Laid, listOf, show, tableOf, VIEWS, type Column } from './out.ts';
import { Halt, type Call, type Tool } from './run.ts';

/** What came through the pipe, or stands behind -InputObject. */
export const input = (x: Call): Val[] => (x.piped ? x.in : list(x.get('InputObject')));
const each = (x: Call, b: Block, v: Val): Val => x.sh.box(x.sh.call(b, { _: v, psitem: v }));

/** A property as somebody asks for it: a name, a name with a star, { … }, or @{Name='MB'; Expression={…}} */
interface Want {
  name: string;
  get: (o: Val) => Val;
  down?: boolean;
}
function wants(x: Call, v: Val, all: Val[]): Want[] {
  return list(v).flatMap((p): Want[] => {
    if (p instanceof Block) return [{ name: p.src.trim(), get: (o) => each(x, p, o) }];
    if (p instanceof Hash) {
      const key = [...p.props.keys()].find((k) => /^(n|name|l|label)$/i.test(k));
      const how = p.get([...p.props.keys()].find((k) => /^(e|expression)$/i.test(k)) ?? 'expression');
      const get = how instanceof Block ? (o: Val) => each(x, how, o) : (o: Val) => x.sh.prop(o, str(how));
      return [{ name: key ? str(p.get(key)) : str(how), get, down: truth(p.get('Descending')) }];
    }
    const n = str(p);
    if (/[*?]/.test(n)) {
      const names = [...new Set(all.flatMap((o) => (o instanceof Obj ? [...o.props.keys()] : [])))].filter((k) => wild(n).test(k));
      return names.map((k) => ({ name: k, get: (o) => x.sh.prop(o, k) }));
    }
    const real = all.map((o) => (o instanceof Obj ? o.name(n) : undefined)).find(Boolean);
    return [{ name: real ?? n, get: (o) => x.sh.prop(o, n) }];
  });
}
/** What a table or a list shows, if nobody says anything: the columns of its type. */
export function csv(rows: Val[], sep = ','): string[] {
  const q = (v: Val) => `"${str(v).replace(/"/g, '""')}"`;
  const first = rows[0];
  if (!(first instanceof Obj)) return first === undefined ? [] : ['"Length"', ...rows.map((r) => q(str(r).length))];
  const names = [...first.props.keys()];
  return [names.map(q).join(sep), ...rows.map((r) => names.map((n) => ((v) => (v === null ? '' : q(v instanceof Moment ? dated(v.t, 'G') : Array.isArray(v) ? 'System.Object[]' : v)))(r instanceof Obj ? r.get(n) : null)).join(sep))];
}
export function fromCsv(text: string[], sep = ',', header?: string[]): Obj[] {
  const cut = (l: string) => [...l.matchAll(new RegExp(`(?:^|\\${sep})(?:"((?:[^"]|"")*)"|([^\\${sep}]*))`, 'g'))].map((m) => (m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]!.trim()));
  const all = text.filter((l) => l.trim() && !l.startsWith('#'));
  const names = header ?? cut(all.shift() ?? '');
  return all.map((l) => {
    const c = cut(l);
    return new Obj('PSCustomObject', Object.fromEntries(names.map((n, i) => [n, c[i] ?? null])));
  });
}
const toJson = (v: Val, deep: number): unknown => (v === null ? null : typeof v === 'string' || typeof v === 'boolean' || typeof v === 'number' ? v : v instanceof Dbl ? v.v : v instanceof Moment ? dated(v.t, "yyyy-MM-ddTHH:mm:ss'+08:00'") : Array.isArray(v) ? v.map((x) => toJson(x, deep)) : v instanceof Obj ? (deep < 0 ? str(v) : Object.fromEntries([...v.props.keys()].map((k) => [k, toJson(v.get(k), deep - 1)]))) : str(v));
const fromJson = (v: unknown): Val => (Array.isArray(v) ? v.map(fromJson) : v && typeof v === 'object' ? new Obj('PSCustomObject', Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fromJson(x)]))) : typeof v === 'number' ? num(v) : (v as Val));
/** -eq, -like … behind Where-Object without curly brackets. */
const TESTS = 'EQ NE GT GE LT LE Like NotLike Match NotMatch Contains NotContains In NotIn CEQ Not Is'.split(' ');

export const TOOLS: Record<string, Tool> = {
  'Where-Object': {
    spec: `Property:0 Value:1 FilterScript InputObject ${TESTS.map((t) => `${t}?`).join(' ')}`, about: 'Lets through only what fits.',
    run: (x) => {
      const p = x.has('FilterScript') ? x.get('FilterScript') : x.get('Property');
      if (p instanceof Block) return x.in.filter((o) => truth(each(x, p, o)));
      const t = TESTS.find((k) => x.has(k));
      const n = str(p);
      if (!t) return x.in.filter((o) => truth(x.sh.prop(o, n)));
      if (t === 'Not') return x.in.filter((o) => !truth(x.sh.prop(o, n)));
      return x.in.filter((o) => {
        x.sh.scope.vars.set(' a', x.sh.prop(o, n));
        x.sh.scope.vars.set(' b', x.get('Value'));
        return truth(x.sh.value({ k: 'bin', op: t.toLowerCase(), a: { k: 'var', name: ' a' }, b: { k: 'var', name: ' b' } }));
      });
    },
  },
  'ForEach-Object': {
    spec: 'Process:0 Begin End MemberName InputObject Parallel ThrottleLimit', about: 'Does something with each thing that comes through the pipe. $_ is the thing.',
    run: (x) => {
      const p = x.has('Parallel') ? x.get('Parallel') : x.get('Process');
      const out: Val[] = [];
      if (x.get('Begin') instanceof Block) out.push(...x.sh.call(x.get('Begin') as Block));
      for (const v of x.in) {
        if (p instanceof Block) out.push(...x.sh.call(p, { _: v, psitem: v }));
        else {
          const n = str(p ?? x.get('MemberName'));
          const got = x.sh.prop(v, n);
          out.push(...list(got ?? (typeof v === 'string' || v instanceof Moment ? x.sh.value({ k: 'call', of: { k: 'lit', v }, name: { k: 'lit', v: n }, args: [], still: false }) : null)));
        }
      }
      if (x.get('End') instanceof Block) out.push(...x.sh.call(x.get('End') as Block));
      return out;
    },
  },
  'Select-Object': {
    spec: 'Property:0 First Last Skip SkipLast Index Unique? ExpandProperty ExcludeProperty InputObject', about: 'Only some properties, or only some of the things.',
    run: (x) => {
      let all = input(x);
      const n = (k: string) => (x.has(k) ? number(x.get(k)) : undefined);
      if (n('Skip')) all = all.slice(n('Skip'));
      if (n('SkipLast')) all = all.slice(0, -n('SkipLast')!);
      if (x.has('Index')) all = list(x.get('Index')).map((i) => all[number(i)!]).filter((v) => v !== undefined);
      if (n('First') !== undefined && n('Last') !== undefined) all = [...all.slice(0, n('First')), ...all.slice(-n('Last')!)];
      else if (n('First') !== undefined) all = all.slice(0, n('First'));
      else if (n('Last') !== undefined) all = n('Last') ? all.slice(-n('Last')!) : [];
      if (x.has('ExpandProperty')) {
        const p = x.text('ExpandProperty')!;
        for (const o of all) if (o instanceof Obj && !o.has(p)) return x.bad(`Property "${p}" cannot be found.`);
        all = all.flatMap((o) => list(x.sh.prop(o, p)));
      } else if (x.has('Property') || x.has('ExcludeProperty')) {
        const out = list(x.get('ExcludeProperty')).map((v) => wild(str(v)));
        all = all.map((o) => {
          const w = wants(x, x.get('Property') ?? '*', [o, ...all]).filter((p) => !out.some((r) => r.test(p.name)));
          return new Obj('PSCustomObject', Object.fromEntries(w.map((p) => [p.name, p.get(o)])));
        });
      }
      if (x.has('Unique')) all = all.filter((v, i) => all.findIndex((y) => compare(y, v, true) === 0) === i);
      return all;
    },
  },
  'Sort-Object': {
    spec: 'Property:0 Descending? Unique? InputObject Top Bottom CaseSensitive?', about: 'Sorts. The kind of the value counts: "10" as a text comes before "9".',
    run: (x) => {
      const w = x.has('Property') ? wants(x, x.get('Property'), x.in) : [{ name: '', get: (o: Val) => o } as Want];
      const down = x.has('Descending');
      const nothing = (v: Val) => v === null;
      let all = x.in.map((o, i) => ({ o, i, k: w.map((p) => p.get(o)) })).sort((a, b) => {
        for (const [i, p] of w.entries()) {
          const [u, v] = [a.k[i]!, b.k[i]!];
          const c = nothing(u) || nothing(v) ? Number(nothing(v)) - Number(nothing(u)) : typeof u === 'number' && typeof v === 'string' && number(v) === undefined ? -1 : typeof u === 'string' && typeof v === 'number' && number(u) === undefined ? 1 : compare(u, v);
          if (c) return (p.down ?? down) !== (p.down !== undefined && down && !p.down) ? -c : c;
        }
        return a.i - b.i;
      });
      if (x.has('Unique')) all = all.filter((a, i) => !i || a.k.some((v, j) => compare(v, all[i - 1]!.k[j]!) !== 0));
      const out = all.map((a) => a.o);
      return x.has('Top') ? out.slice(0, number(x.get('Top'))) : x.has('Bottom') ? out.slice(-number(x.get('Bottom'))!) : out;
    },
  },
  'Group-Object': {
    spec: 'Property:0 NoElement? AsHashTable? InputObject', about: 'Puts together what has the same value, and counts.',
    run: (x) => {
      const w = x.has('Property') ? wants(x, x.get('Property'), x.in) : [{ name: '', get: (o: Val) => o }];
      const all = new Map<string, [string, Val[]]>();
      for (const o of x.in) {
        const name = w.map((p) => str(p.get(o))).join(', ');
        const k = name.toLowerCase();
        if (!all.has(k)) all.set(k, [name, []]);
        all.get(k)![1].push(o);
      }
      const l = [...all.values()].sort(([a], [b]) => compare(number(a) ?? a, number(b) ?? b));
      if (x.has('AsHashTable')) return [Object.assign(new Hash(), { props: new Map(l) })];
      return l.map(([n, g]) => new Obj(x.has('NoElement') ? 'GroupNoElement' : 'Group', { Count: g.length, Name: n, Group: x.has('NoElement') ? [] : g }));
    },
  },
  'Measure-Object': {
    spec: 'Property:0 Sum? Average? Maximum? Minimum? StandardDeviation? AllStats? Line? Word? Character? InputObject', about: 'Counts, adds up, and finds the largest and the smallest.',
    run: (x) => {
      if (x.has('Line') || x.has('Word') || x.has('Character')) {
        const t = x.in.map(str);
        return [new Obj('TextMeasure', { Lines: x.has('Line') ? t.length : null, Words: x.has('Word') ? t.reduce((a, l) => a + (l.match(/\S+/g)?.length ?? 0), 0) : null, Characters: x.has('Character') ? t.reduce((a, l) => a + l.length, 0) : null, Property: null })];
      }
      const p = x.text('Property');
      const all = p ? x.in.filter((o) => o instanceof Obj && o.has(p)).map((o) => x.sh.prop(o, p)) : x.in;
      if (p && x.in.length && !all.length) return [];
      const need = x.has('Sum') || x.has('Average');
      const n = all.map(number);
      if (need && n.some((v) => v === undefined)) return x.bad(`Input object "${str(all[n.indexOf(undefined)]!)}" is not numeric.`);
      const sum = (n as number[]).reduce((a, b) => a + (b ?? 0), 0);
      const sorted = [...all].sort((a, b) => compare(number(a) ?? a, number(b) ?? b));
      const plain = (v: Val | undefined): Val => (v === undefined ? null : number(v) === undefined ? v : num(number(v)!));
      return [new Obj('GenericMeasure', { Count: all.length, Average: x.has('Average') && all.length ? new Dbl(sum / all.length) : null, Sum: x.has('Sum') ? new Dbl(sum) : null, Maximum: x.has('Maximum') ? plain(sorted[sorted.length - 1]) : null, Minimum: x.has('Minimum') ? plain(sorted[0]) : null, StandardDeviation: null, Property: p ?? null })];
    },
  },
  'Compare-Object': {
    spec: 'ReferenceObject:0 DifferenceObject:1 Property IncludeEqual? ExcludeDifferent? PassThru?', about: 'What is only on the left (<=), and what only on the right (=>)?',
    run: (x) => {
      const p = x.has('Property') ? list(x.get('Property')).map(str) : undefined;
      const key = (o: Val) => (p ? p.map((n) => str(x.sh.prop(o, n)).toLowerCase()).join('|') : str(o).toLowerCase());
      const [a, b] = [list(x.get('ReferenceObject')), list(x.get('DifferenceObject'))];
      const [ka, kb] = [a.map(key), b.map(key)];
      const row = (o: Val, side: string) => new Obj('PSCustomObject', { ...(p ? Object.fromEntries(p.map((n) => [n, x.sh.prop(o, n)])) : { InputObject: o }), SideIndicator: side });
      return [...(x.has('IncludeEqual') ? a.filter((o) => kb.includes(key(o))).map((o) => row(o, '==')) : []), ...(x.has('ExcludeDifferent') ? [] : [...b.filter((o) => !ka.includes(key(o))).map((o) => row(o, '=>')), ...a.filter((o) => !kb.includes(key(o))).map((o) => row(o, '<='))])];
    },
  },
  'Format-Table': {
    spec: 'Property:0 AutoSize? Wrap? HideTableHeaders? GroupBy InputObject', about: 'Shows things as a table. Only for the eyes, so it always comes last.',
    run: (x) => {
      const all = input(x).filter((o) => o !== null);
      if (!all.length) return [];
      const more = { wrap: x.has('Wrap'), bare: x.has('HideTableHeaders') };
      const first = all[0]!;
      const view = first instanceof Obj && !x.has('Property') ? VIEWS[first.type] : undefined;
      const cols: Column[] = view ? view.cols.map((c) => (x.has('AutoSize') ? { ...c, wide: 0 } : c)) : wants(x, x.get('Property') ?? '*', all).slice(0, 12).map((w) => ({ name: w.name, wide: 0, get: w.get }));
      if (!cols.length) return [new Laid(show(all, x.sh.width).trim())];
      const by = x.has('GroupBy') ? wants(x, x.get('GroupBy'), all)[0] : undefined;
      if (!by) return [new Laid(tableOf(all, cols, x.sh.width, more))];
      const out: string[] = [];
      let i = 0;
      while (i < all.length) {
        const k = str(by.get(all[i]!));
        let j = i;
        while (j < all.length && str(by.get(all[j]!)) === k) j++;
        out.push(`   ${by.name}: ${k}\n\n${tableOf(all.slice(i, j), cols, x.sh.width, more)}`);
        i = j;
      }
      return [new Laid(out.join('\n'))];
    },
  },
  'Format-List': {
    spec: 'Property:0 InputObject Force?', about: 'Shows things as a list: one property in each line.',
    run: (x) => {
      const all = input(x).filter((o) => o !== null);
      return all.length ? [new Laid(all.map((o) => listOf(o, wants(x, x.get('Property') ?? '*', [o]).map((w) => [w.name, w.get(o)]), x.sh.width)).join('\n'))] : [];
    },
  },
  'Out-Null': { spec: 'InputObject', about: 'Throws everything away.', run: () => [] },
  'Out-Host': { spec: 'InputObject Paging?', about: 'Shows it on the screen.', run: (x) => (x.sh.flush(), (x.sh.screen += show(x.in, x.sh.width)), []) },
  'Out-String': { spec: 'InputObject Width Stream?', about: 'Makes a text out of what would be shown.', run: (x) => [show(x.in, number(x.get('Width')) || x.sh.width)] },
  'Write-Output': { spec: 'InputObject:0 NoEnumerate? More:1 Rest:2', about: 'Gives something to the next command in the pipe.', run: (x) => (x.piped ? x.in : ['InputObject', 'More', 'Rest'].flatMap((n) => (x.has(n) ? list(x.get(n)) : []))) },
  'Write-Host': {
    spec: 'Object:0 ForegroundColor BackgroundColor NoNewline? Separator', about: 'Writes on the screen. It does not go into the pipe, and not into a file.',
    run: (x) => {
      x.sh.flush();
      const v = x.piped ? x.in : list(x.get('Object'));
      x.sh.screen += v.map(str).join(' ') + (x.has('NoNewline') ? '' : '\n');
      return [];
    },
  },
  'Write-Warning': { spec: 'Message:0', about: 'A warning.', run: (x) => (x.sh.flush(), (x.sh.screen += `WARNING: ${x.text('Message') ?? ''}\n`), []) },
  'Write-Verbose': { spec: 'Message:0', about: 'Only seen with -Verbose.', run: (x) => (x.has('Verbose') ? (x.sh.flush(), (x.sh.screen += `VERBOSE: ${x.text('Message') ?? ''}\n`)) : 0, []) },
  'Write-Error': { spec: 'Message:0 Category', about: 'Reports a mistake.', run: (x) => x.bad(x.text('Message') ?? '') },
  'ConvertTo-Json': { spec: 'InputObject:0 Depth Compress? AsArray?', about: 'Makes JSON.', run: (x) => [((v) => JSON.stringify(v, null, x.has('Compress') ? undefined : 2))(toJson(x.piped ? (x.has('AsArray') ? x.in : x.sh.box(x.in)) : x.get('InputObject'), number(x.get('Depth')) || 2))] },
  'ConvertFrom-Json': {
    spec: 'InputObject:0 AsHashtable?', about: 'Reads JSON.',
    run: (x) => {
      try {
        const v = fromJson(JSON.parse((x.piped ? x.in : list(x.get('InputObject'))).map(str).join('\n')));
        return Array.isArray(v) ? v : [v];
      } catch {
        throw new Halt('Conversion from JSON failed with error: Unexpected character encountered.', x.name);
      }
    },
  },
  'ConvertTo-Csv': { spec: 'InputObject:0 Delimiter NoTypeInformation? NoHeader?', about: 'Makes lines of CSV.', run: (x) => csv(input(x), x.text('Delimiter')) },
  'ConvertFrom-Csv': { spec: 'InputObject:0 Delimiter Header', about: 'Makes things out of lines of CSV.', run: (x) => fromCsv(input(x).flatMap((l) => str(l).split('\n')), x.text('Delimiter'), x.has('Header') ? list(x.get('Header')).map(str) : undefined) },
  'ConvertTo-SecureString': {
    spec: 'String:0 AsPlainText? Force?', about: 'Turns a text into a password that is not shown.',
    run: (x) => (x.has('AsPlainText') || x.has('Force') ? [new Secret(x.piped ? str(x.in[0] ?? '') : (x.text('String') ?? ''))] : (x.bad('Input string was not in a correct format.'), [])),
  },
  'Read-Host': {
    spec: 'Prompt:0 AsSecureString? MaskInput?', about: 'Asks somebody. Here, somebody always types something good.',
    run: (x) => {
      x.sh.flush();
      const secret = x.has('AsSecureString');
      x.sh.screen += `${x.text('Prompt') ?? ''}: ${secret ? '***************' : 'yes'}\n`;
      return [secret ? new Secret('Kape-sa-Umaga-7!') : 'yes'];
    },
  },
  'Get-Date': {
    spec: 'Date:0 Format UFormat Year Month Day Hour Minute', about: 'Now, or another moment.',
    run: (x) => {
      const v = x.piped && x.in.length ? x.in[0]! : x.get('Date');
      let t = v === null ? x.sh.now() : dateOf(v, x.sh.now());
      if (t === undefined) throw new Halt(`Cannot bind parameter 'Date'. Cannot convert value "${str(v)}" to type "System.DateTime". Error: "String '${str(v)}' was not recognized as a valid DateTime."`, x.name);
      const p = dated(t, 'yyyy M d H m s').split(' ').map(Number);
      ['Year', 'Month', 'Day', 'Hour', 'Minute'].forEach((n, i) => x.has(n) && (p[i] = number(x.get(n))!));
      t = Date.UTC(p[0]!, p[1]! - 1, p[2]!, p[3]! - 8, p[4]!, p[5]!) / 1000;
      return [x.has('Format') ? dated(t, x.text('Format')!) : new Moment(t)];
    },
  },
  'New-TimeSpan': {
    spec: 'Start:0 End:1 Days Hours Minutes Seconds', about: 'How long is it from one moment to another?',
    run: (x) => {
      if (x.has('Start') || x.has('End')) return [new Span((dateOf(x.get('End') ?? new Moment(x.sh.now()), x.sh.now()) ?? 0) - (dateOf(x.get('Start') ?? new Moment(x.sh.now()), x.sh.now()) ?? 0))];
      return [new Span((number(x.get('Days')) ?? 0) * 86400 + (number(x.get('Hours')) ?? 0) * 3600 + (number(x.get('Minutes')) ?? 0) * 60 + (number(x.get('Seconds')) ?? 0))];
    },
  },
  'Get-Random': {
    spec: 'Maximum:0 Minimum InputObject Count', about: 'Something by chance.',
    run: (x) => {
      const r = () => ((Math.imul(x.sh.now() | 0, 48271) ^ (luck += 7919)) >>> 0) % 100003;
      const all = input(x);
      if (all.length) return Array.from({ length: Math.min(all.length, number(x.get('Count')) || 1) }, () => all.splice(r() % all.length, 1)[0]!);
      const lo = number(x.get('Minimum')) ?? 0;
      return [lo + (r() % Math.max(1, (number(x.get('Maximum')) || 2147483647) - lo))];
    },
  },
  'New-Object': { spec: 'TypeName:0 Property ArgumentList', about: 'Makes a new thing.', run: (x) => [x.sh.cast('pscustomobject', x.get('Property') instanceof Hash ? x.get('Property') : new Hash())] },
  'Add-Member': {
    spec: 'NotePropertyName:0 NotePropertyValue:1 InputObject MemberType Name Value PassThru? NotePropertyMembers', about: 'Gives a thing one more property.',
    run: (x) => {
      const all = input(x);
      for (const o of all) if (o instanceof Obj) o.props.set(x.text('NotePropertyName') ?? x.text('Name') ?? '', x.get('NotePropertyValue') ?? x.get('Value'));
      return x.has('PassThru') ? all : [];
    },
  },
  'Get-Member': {
    spec: 'Name:0 MemberType InputObject', about: 'What is this thing, and what can one ask it?',
    run: (x) => {
      const o = input(x)[0];
      if (o === undefined || o === null) return x.bad('You must specify an object for the Get-Member cmdlet.');
      const type = o instanceof Obj ? (NAMES[o.type] ?? (o.type === 'PSCustomObject' ? 'System.Management.Automation.PSCustomObject' : o.type)) : `System.${typeOf(o)}`;
      const row = (n: string, k: string, d: string) => new Obj('MemberDefinition', { TypeName: type, Name: n, MemberType: k, Definition: d });
      const kind = (v: Val) => ({ String: 'string', Int32: 'int', Boolean: 'bool', Double: 'double', DateTime: 'datetime', '': 'object' })[typeOf(v)] ?? typeOf(v);
      const own = o instanceof Obj ? [...o.props.keys()].sort((a, b) => compare(a, b)).map((n) => row(n, o.type === 'PSCustomObject' ? 'NoteProperty' : 'Property', o.type === 'PSCustomObject' ? `${kind(o.get(n))} ${n}=${str(o.get(n))}` : `${kind(o.get(n))} ${n} {get;set;}`)) : typeof o === 'string' ? [row('Length', 'Property', 'int Length {get;}')] : o instanceof Moment ? ['Day', 'DayOfWeek', 'Hour', 'Minute', 'Month', 'Year'].map((n) => row(n, 'Property', `int ${n} {get;}`)) : [];
      const does = o instanceof Obj ? (o.type === 'PSCustomObject' ? [['Equals', 'bool Equals(System.Object obj)'], ['GetHashCode', 'int GetHashCode()'], ['GetType', 'type GetType()'], ['ToString', 'string ToString()']] : Object.keys(o.does).map((n) => [n, `void ${n}()`])) : typeof o === 'string' ? ['Contains', 'EndsWith', 'Replace', 'Split', 'StartsWith', 'Substring', 'ToLower', 'ToUpper', 'Trim'].map((n) => [n, `string ${n}(…)`]) : o instanceof Moment ? ['AddDays', 'AddHours', 'AddMonths', 'ToString'].map((n) => [n, `datetime ${n}(double value)`]) : [];
      const all = [...does.map(([n, d]) => row(n!, 'Method', d!)), ...own];
      return all.filter((m) => (!x.has('MemberType') || wild(`*${x.text('MemberType')}`).test(str(m.get('MemberType')))) && (!x.has('Name') || list(x.get('Name')).some((n) => wild(str(n)).test(str(m.get('Name'))))));
    },
  },
  'Start-Sleep': { spec: 'Seconds:0 Milliseconds Duration', about: 'Waits.', run: (x) => (x.sh.sleep(number(x.get('Seconds')) ?? 0), []) },
  'Get-Command': {
    spec: 'Name:0 Verb Noun Module CommandType', about: 'Which commands are there?',
    run: (x) => {
      const all = [...x.sh.tools.values()].map((t) => t.name).sort((a, b) => compare(a, b));
      const names = list(x.get('Name')).map(str);
      const f = (n: string, k: string, at: 0 | 1) => !x.has(k) || list(x.get(k)).some((v) => wild(str(v)).test(n.split('-')[at] ?? ''));
      const hit = all.filter((n) => (!names.length || names.some((w) => wild(w).test(n))) && f(n, 'Verb', 0) && f(n, 'Noun', 1));
      for (const n of names) if (!/[*?]/.test(n) && !hit.length) return x.bad(`The term '${n}' is not recognized as a name of a cmdlet, function, script file, or executable program.\nCheck the spelling of the name, or if a path was included, verify that the path is correct and try again.`);
      return hit.map((n) => new Obj('Command', { CommandType: 'Cmdlet', Name: n, Source: /-AD/.test(n) ? 'ActiveDirectory' : /Service|Process|Item|Content|Location|Computer|Path/.test(n) ? 'Microsoft.PowerShell.Management' : 'Microsoft.PowerShell.Utility' }));
    },
  },
  'Get-Alias': { spec: 'Name:0 Definition', about: 'Short names for commands.', run: (x) => [...x.sh.aliases].filter(([a, n]) => (!x.has('Name') || wild(x.text('Name')!).test(a)) && (!x.has('Definition') || wild(x.text('Definition')!).test(n))).map(([a, n]) => new Obj('PSCustomObject', { CommandType: 'Alias', Name: `${a} -> ${n}` })) },
  'Get-Help': {
    spec: 'Name:0 Examples? Full? Online? Detailed?', about: 'Explains a command.',
    run: (x) => {
      const n = x.text('Name') ?? 'Get-Help';
      const t = x.sh.tools.get((x.sh.aliases.get(n.toLowerCase()) ?? n).toLowerCase());
      if (!t) return x.bad(`Get-Help could not find ${n} in a help file in this session. To download updated help topics type: "Update-Help".`);
      const p = t.spec.split(' ').filter(Boolean).slice(0, 9).map((s) => (s.endsWith('?') ? `[-${s.slice(0, -1)}]` : /:0$/.test(s) ? `[[-${s.slice(0, -2)}] <value>]` : `[-${s.replace(/:\d+$/, '')} <value>]`));
      return [new Laid(`NAME\n    ${t.name}\n\nSYNOPSIS\n    ${t.about}\n\nSYNTAX\n    ${t.name} ${p.join(' ')}\n`)];
    },
  },
  'Clear-Host': { spec: '', about: 'Empties the screen.', run: (x) => ((x.sh.screen = '\f'), []) },
  'Tee-Object': { spec: 'FilePath:0 Variable InputObject', about: 'Keeps a copy, and gives everything on.', run: (x) => (x.has('Variable') && x.sh.set(x.text('Variable')!.toLowerCase(), x.sh.box(x.in)), x.in) },
};
let luck = 0;
/** The full names of the types, for Get-Member. */
const NAMES: Record<string, string> = { Service: 'System.ServiceProcess.ServiceController', Process: 'System.Diagnostics.Process', File: 'System.IO.FileInfo', Event: 'System.Diagnostics.Eventing.Reader.EventLogRecord', ADUser: 'Microsoft.ActiveDirectory.Management.ADUser', ADGroup: 'Microsoft.ActiveDirectory.Management.ADGroup', ADPrincipal: 'Microsoft.ActiveDirectory.Management.ADPrincipal', ADComputer: 'Microsoft.ActiveDirectory.Management.ADComputer', ADOrganizationalUnit: 'Microsoft.ActiveDirectory.Management.ADOrganizationalUnit' };
export const ALIASES: Record<string, string> = {
  where: 'Where-Object', '?': 'Where-Object', foreach: 'ForEach-Object', '%': 'ForEach-Object', select: 'Select-Object', sort: 'Sort-Object', group: 'Group-Object', measure: 'Measure-Object', ft: 'Format-Table', fl: 'Format-List', echo: 'Write-Output', write: 'Write-Output', gm: 'Get-Member', gcm: 'Get-Command', gal: 'Get-Alias', help: 'Get-Help', man: 'Get-Help', cls: 'Clear-Host', clear: 'Clear-Host', compare: 'Compare-Object', diff: 'Compare-Object', tee: 'Tee-Object', sleep: 'Start-Sleep',
  ls: 'Get-ChildItem', dir: 'Get-ChildItem', gci: 'Get-ChildItem', cat: 'Get-Content', type: 'Get-Content', gc: 'Get-Content', cd: 'Set-Location', chdir: 'Set-Location', sl: 'Set-Location', pwd: 'Get-Location', gl: 'Get-Location', cp: 'Copy-Item', copy: 'Copy-Item', mv: 'Move-Item', move: 'Move-Item', rm: 'Remove-Item', del: 'Remove-Item', ri: 'Remove-Item', rmdir: 'Remove-Item', ren: 'Rename-Item', ni: 'New-Item', md: 'mkdir', gi: 'Get-Item', sls: 'Select-String', ipcsv: 'Import-Csv', epcsv: 'Export-Csv',
  gsv: 'Get-Service', sasv: 'Start-Service', spsv: 'Stop-Service', gps: 'Get-Process', ps: 'Get-Process', kill: 'Stop-Process', spps: 'Stop-Process', icm: 'Invoke-Command', h: 'Get-History', history: 'Get-History', tnc: 'Test-NetConnection', iex: 'Invoke-Expression',
};
