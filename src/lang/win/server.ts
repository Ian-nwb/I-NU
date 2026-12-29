/** What a Windows server has: files, services, processes, the event log, tasks, and shares. */
import { csv, fromCsv, input } from './cmds.ts';
import { Block, dated, dateOf, Hash, list, Moment, num, number, Obj, str, truth, wild, type Val } from './lang.ts';
import { show, VIEWS } from './out.ts';
import { Halt, type Call, type Tool } from './run.ts';
import type { Windows } from './index.ts';

export interface WinService {
  title: string;
  /** Is it running? Yes, if nothing is said. */
  on?: boolean;
  start?: 'Automatic' | 'Manual' | 'Disabled';
  /** Services without which it cannot run. */
  needs?: string[];
  /** Why it does not start, and until when: 'the text|C:\\Shop\\settings.json' is gone when the file is there. */
  breaks?: string;
}
export type WinEvent = [when: string, level: 'Critical' | 'Error' | 'Warning' | 'Information', source: string, id: number, text: string, log?: string];

interface Node {
  name: string;
  text?: string;
  time: number;
  kids?: Map<string, Node>;
}
/** C:\ and what is in it. Big and small letters are the same. */
export class Disk {
  readonly root: Node = { name: 'C:', time: 0, kids: new Map() };
  cwd = 'C:\\';
  readonly now: () => number;
  constructor(now: () => number) {
    this.now = now;
  }
  /** The whole path of a name. */
  abs(p: string): string {
    const t = p.replace(/\//g, '\\').replace(/^~/, 'C:\\Users\\ana');
    const from = /^[a-z]:/i.test(t) ? t : t.startsWith('\\') ? `C:${t}` : `${this.cwd}\\${t}`;
    const out: string[] = [];
    for (const b of from.split('\\').slice(1)) {
      if (!b || b === '.') continue;
      if (b === '..') out.pop();
      else out.push(b);
    }
    return `C:\\${out.join('\\')}`;
  }
  find(p: string): Node | undefined {
    let n: Node | undefined = this.root;
    for (const b of this.abs(p).split('\\').slice(1).filter(Boolean)) n = n?.kids?.get(b.toLowerCase());
    return n;
  }
  up(p: string): string {
    return this.abs(p).replace(/\\[^\\]*$/, '') || 'C:';
  }
  dir(p: string): Node {
    let n = this.root;
    for (const b of this.abs(p).split('\\').slice(1).filter(Boolean)) {
      if (!n.kids!.has(b.toLowerCase())) n.kids!.set(b.toLowerCase(), { name: b, time: this.now(), kids: new Map() });
      n = n.kids!.get(b.toLowerCase())!;
    }
    return n;
  }
  write(p: string, text: string): Node {
    const abs = this.abs(p);
    const name = abs.split('\\').pop()!;
    const d = this.dir(`${this.up(abs)}\\`);
    const n: Node = d.kids!.get(name.toLowerCase()) ?? { name, time: 0 };
    Object.assign(n, { text, time: this.now() });
    d.kids!.set(name.toLowerCase(), n);
    return n;
  }
  drop(p: string): void {
    this.find(this.up(p) === 'C:' ? 'C:\\' : this.up(p))?.kids?.delete(this.abs(p).split('\\').pop()!.toLowerCase());
  }
  /** The file as a thing that PowerShell can hand on. */
  item(n: Node, dir: string): Obj {
    const full = `${dir.replace(/\\$/, '')}\\${n.name}`;
    const o = new Obj('File', { Mode: n.kids ? 'd----' : '-a---', LastWriteTime: new Moment(n.time), Length: () => (n.kids ? null : new TextEncoder().encode(n.text ?? '').length), Name: n.name, FullName: full, Extension: n.kids ? '' : (/\.[^.]*$/.exec(n.name)?.[0] ?? ''), BaseName: n.kids ? n.name : n.name.replace(/\.[^.]*$/, ''), DirectoryName: dir, PSIsContainer: !!n.kids });
    o.text = full;
    return o;
  }
}
const linesOf = (t: string): string[] => t.replace(/\r?\n$/, '').split(/\r?\n/);

export function server(w: Windows): Record<string, Tool> {
  const { disk } = w;
  const pathOf = (x: Call, n = 'Path'): string[] => (x.has(n) || x.has('LiteralPath') ? list(x.get(n) ?? x.get('LiteralPath')).map((v) => (v instanceof Obj ? str(v.get('FullName')) : str(v))) : x.piped ? x.in.map((v) => (v instanceof Obj ? str(v.get('FullName') ?? v) : str(v))) : []);
  /** Paths with * become all that fit. */
  const glob = (p: string): string[] => {
    if (!/[*?]/.test(p)) return [p];
    const abs = disk.abs(p);
    const d = disk.find(disk.up(abs));
    const re = wild(abs.split('\\').pop()!);
    return [...(d?.kids?.values() ?? [])].filter((n) => re.test(n.name)).map((n) => `${disk.up(abs)}\\${n.name}`);
  };
  const lost = (x: Call, p: string) => x.bad(`Cannot find path '${disk.abs(p)}' because it does not exist.`);
  const text = (x: Call, v: Val[]) => v.map((o) => (o instanceof Obj && o.type !== 'PSCustomObject' && o.text !== undefined && !o.props.size ? str(o) : o instanceof Obj ? str(o) : str(o))).join('\r\n');
  void text;

  const files: Record<string, Tool> = {
    'Get-ChildItem': {
      spec: 'Path:0 Filter:1 Recurse? File? Directory? Name? Force? Include Exclude LiteralPath Depth', about: 'What is in a folder?',
      run: (x) => {
        const out: Val[] = [];
        for (const p of pathOf(x).length ? pathOf(x) : [disk.cwd]) {
          const any = /[*?]/.test(p);
          const all = glob(p);
          for (const q of all) {
            const n = disk.find(q);
            if (!n) {
              lost(x, q);
              continue;
            }
            const f = x.text('Filter') ?? x.text('Include');
            const fits = (k: Node) => (!f || wild(f).test(k.name)) && !(x.has('File') && k.kids) && !(x.has('Directory') && !k.kids) && !(x.has('Exclude') && wild(x.text('Exclude')!).test(k.name));
            const walk = (d: Node, at: string) => {
              const kids = [...d.kids!.values()].sort((a, b) => Number(!!b.kids) - Number(!!a.kids) || (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1));
              for (const k of kids) if (fits(k)) out.push(disk.item(k, at));
              if (x.has('Recurse')) for (const k of kids) if (k.kids) walk(k, `${at.replace(/\\$/, '')}\\${k.name}`);
            };
            if (n.kids && !any) walk(n, disk.abs(q));
            else if (fits(n)) out.push(disk.item(n, disk.up(q)));
          }
        }
        return x.has('Name') ? out.map((o) => (o as Obj).get('Name')) : out;
      },
    },
    'Get-Item': {
      spec: 'Path:0 LiteralPath Force?', about: 'One file or folder.',
      run: (x) => pathOf(x).flatMap(glob).flatMap((p): Val[] => ((n) => (n ? [disk.item(n, disk.up(p))] : (lost(x, p), [])))(disk.find(p))),
    },
    'Test-Path': { spec: 'Path:0 LiteralPath PathType', about: 'Is it there?', run: (x) => pathOf(x).map((p) => glob(p).some((q) => ((n) => !!n && (!x.has('PathType') || (/^l/i.test(x.text('PathType')!) ? !n.kids : !!n.kids)))(disk.find(q)))) },
    'New-Item': {
      spec: 'Path:0 Name ItemType Value Force?', about: 'A new file, or a new folder.',
      run: (x) => {
        const p = `${x.text('Path') ?? '.'}${x.has('Name') ? `\\${x.text('Name')}` : ''}`;
        const old = disk.find(p);
        if (old && !(x.has('Force') || false)) return x.bad(/^d/i.test(x.text('ItemType') ?? '') ? `An item with the specified name ${disk.abs(p)} already exists.` : `The file '${disk.abs(p)}' already exists.`);
        if (!disk.find(disk.up(p)) && !/^d/i.test(x.text('ItemType') ?? '') && !x.has('Force')) return x.bad(`Could not find a part of the path '${disk.abs(p)}'.`);
        const n = /^d/i.test(x.text('ItemType') ?? '') ? disk.dir(p) : disk.write(p, x.text('Value') ?? '');
        return [disk.item(n, disk.up(p))];
      },
    },
    mkdir: { spec: 'Path:0', about: 'A new folder.', run: (x) => (disk.find(x.text('Path')!) ? x.bad(`An item with the specified name ${disk.abs(x.text('Path')!)} already exists.`) : [disk.item(disk.dir(x.text('Path')!), disk.up(x.text('Path')!))]) },
    'Remove-Item': {
      spec: 'Path:0 LiteralPath Recurse? Force?', about: 'Deletes files and folders. There is no Recycle Bin here.',
      run: (x) => {
        for (const p of pathOf(x).flatMap(glob)) {
          const n = disk.find(p);
          if (!n) lost(x, p);
          else if (x.may(n.kids ? 'Remove Directory' : 'Remove File', disk.abs(p))) disk.drop(p);
        }
      },
    },
    'Copy-Item': {
      spec: 'Path:0 Destination:1 Recurse? Force? LiteralPath PassThru?', about: 'Copies files.',
      run: (x) => {
        const to = x.text('Destination') ?? '.';
        for (const p of pathOf(x).flatMap(glob)) {
          const n = disk.find(p);
          if (!n) {
            lost(x, p);
            continue;
          }
          const dest = disk.find(to)?.kids ? `${disk.abs(to)}\\${n.name}` : disk.abs(to);
          if (!x.may('Copy File', `Item: ${disk.abs(p)} Destination: ${dest}`)) continue;
          const copy = (k: Node, at: string) => {
            if (!k.kids) return void (disk.write(at, k.text ?? '').time = k.time);
            disk.dir(at);
            if (x.has('Recurse')) for (const c of k.kids.values()) copy(c, `${at}\\${c.name}`);
          };
          copy(n, dest);
        }
      },
    },
    'Move-Item': {
      spec: 'Path:0 Destination:1 Force? LiteralPath', about: 'Moves files.',
      run: (x) => {
        for (const p of pathOf(x).flatMap(glob)) {
          const n = disk.find(p);
          if (!n) {
            lost(x, p);
            continue;
          }
          const to = x.text('Destination')!;
          const dest = disk.find(to)?.kids ? `${disk.abs(to)}\\${n.name}` : disk.abs(to);
          if (!x.may('Move File', `Item: ${disk.abs(p)} Destination: ${dest}`)) continue;
          disk.drop(p);
          const name = dest.split('\\').pop()!;
          disk.dir(`${disk.up(dest)}\\`).kids!.set(name.toLowerCase(), { ...n, name });
        }
      },
    },
    'Rename-Item': { spec: 'Path:0 NewName:1', about: 'Another name for a file.', run: (x) => ((p) => (disk.find(p) ? files['Move-Item']!.run({ ...x, get: (n) => (n === 'Destination' ? `${disk.up(p)}\\${x.text('NewName')}` : x.get(n)), text: (n) => (n === 'Destination' ? `${disk.up(p)}\\${x.text('NewName')}` : x.text(n)) }) : lost(x, p)))(pathOf(x)[0] ?? '') },
    'Get-Content': {
      spec: 'Path:0 Tail TotalCount Raw? LiteralPath Wait? Encoding', about: 'The lines of a file.',
      run: (x) =>
        pathOf(x).flatMap(glob).flatMap((p): Val[] => {
          const n = disk.find(p);
          if (!n) return lost(x, p), [];
          if (n.kids) return x.bad(`Unable to get content because it is a directory: '${disk.abs(p)}'. Please use 'Get-ChildItem' instead.`), [];
          if (x.has('Raw')) return [n.text ?? ''];
          const l = n.text ? linesOf(n.text) : [];
          return x.has('Tail') ? l.slice(-number(x.get('Tail'))!) : x.has('TotalCount') ? l.slice(0, number(x.get('TotalCount'))) : l;
        }),
    },
    'Set-Content': { spec: 'Path:0 Value:1 Encoding Force? NoNewline?', about: 'Writes a file again from the beginning.', run: (x) => save(x, x.piped ? x.in : list(x.get('Value')), false) },
    'Add-Content': { spec: 'Path:0 Value:1 Encoding', about: 'Writes at the end of a file.', run: (x) => save(x, x.piped ? x.in : list(x.get('Value')), true) },
    'Out-File': {
      spec: 'FilePath:0 Append? Encoding Width InputObject', about: 'Writes into a file what would be on the screen.',
      run: (x) => {
        const p = x.text('FilePath')!;
        const t = show(input(x), number(x.get('Width')) || 120);
        disk.write(p, (x.has('Append') ? (disk.find(p)?.text ?? '') : '') + t);
      },
    },
    'Select-String': {
      spec: 'Pattern:0 Path:1 SimpleMatch? CaseSensitive? NotMatch? InputObject Quiet?', about: 'Finds lines with a pattern.',
      run: (x) => {
        const pats = list(x.get('Pattern')).map((p) => new RegExp(x.has('SimpleMatch') ? str(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : str(p), x.has('CaseSensitive') ? '' : 'i'));
        const from: [string, string[]][] = x.has('Path') ? list(x.get('Path')).map(str).flatMap(glob).map((p) => [disk.find(p)?.name ?? p, linesOf(disk.find(p)?.text ?? '')]) : [['', x.in.map(str)]];
        if (x.piped && x.in[0] instanceof Obj && (x.in[0] as Obj).type === 'File') from.splice(0, from.length, ...x.in.map((o): [string, string[]] => [str((o as Obj).get('Name')), linesOf(disk.find(str((o as Obj).get('FullName')))?.text ?? '')]));
        const hit = from.flatMap(([f, l]) => l.map((t, i) => ({ f, t, i })).filter(({ t }) => pats.some((p) => p.test(t)) !== x.has('NotMatch')));
        if (x.has('Quiet')) return [hit.length > 0];
        return hit.map(({ f, t, i }) => Object.assign(new Obj('MatchInfo', { LineNumber: i + 1, Line: t, Filename: f || 'InputStream' }), { text: f ? `${f}:${i + 1}:${t}` : t }));
      },
    },
    'Set-Location': {
      spec: 'Path:0 LiteralPath', about: 'Goes to another folder.',
      run: (x) => {
        const p = x.text('Path') ?? 'C:\\Users\\ana';
        const n = disk.find(p);
        if (!n?.kids) return lost(x, p);
        disk.cwd = disk.abs(p);
      },
    },
    'Get-Location': { spec: '', about: 'Where am I?', run: () => [new Obj('PSCustomObject', { Path: disk.cwd })] },
    'Join-Path': { spec: 'Path:0 ChildPath:1', about: 'Puts two parts of a path together.', run: (x) => [`${x.text('Path')!.replace(/\\$/, '')}\\${x.text('ChildPath')}`] },
    'Split-Path': { spec: 'Path:0 Leaf? Parent?', about: 'The name or the folder of a path.', run: (x) => [x.has('Leaf') ? x.text('Path')!.split('\\').pop()! : x.text('Path')!.replace(/\\[^\\]*$/, '')] },
    'Import-Csv': {
      spec: 'Path:0 Delimiter Header Encoding', about: 'Makes things out of a CSV file: one for each line. All values are texts.',
      run: (x) =>
        pathOf(x).flatMap(glob).flatMap((p) => {
          const n = disk.find(p);
          if (!n || n.kids) throw new Halt(`Could not find file '${disk.abs(p)}'.`, x.name);
          return fromCsv(linesOf(n.text ?? ''), x.text('Delimiter'), x.has('Header') ? list(x.get('Header')).map(str) : undefined);
        }),
    },
    'Export-Csv': {
      spec: 'Path:0 Delimiter NoTypeInformation? Append? Encoding Force? InputObject', about: 'Writes a CSV file.',
      run: (x) => {
        const p = x.text('Path')!;
        if (!disk.find(disk.up(p))) throw new Halt(`Could not find a part of the path '${disk.abs(p)}'.`, x.name);
        const old = x.has('Append') ? disk.find(p)?.text : undefined;
        const l = csv(input(x), x.text('Delimiter'));
        disk.write(p, (old ?? '') + (old ? l.slice(1) : l).map((t) => `${t}\r\n`).join(''));
      },
    },
  };
  const save = (x: Call, v: Val[], add: boolean) => {
    for (const p of pathOf({ ...x, piped: false, in: [] })) {
      if (!disk.find(disk.up(p))) {
        x.bad(`Could not find a part of the path '${disk.abs(p)}'.`);
        continue;
      }
      if (!x.may(add ? 'Add Content' : 'Set Content', `Path: ${disk.abs(p)}`)) continue;
      disk.write(p, (add ? (disk.find(p)?.text ?? '') : '') + v.map((o) => `${str(o)}${x.has('NoNewline') ? '' : '\r\n'}`).join(''));
    }
  };

  /* ------------------------------------------------------- services */

  const S = w.services;
  const real = (n: string) => [...S.keys()].find((k) => k.toLowerCase() === n.toLowerCase() || S.get(k)!.title.toLowerCase() === n.toLowerCase());
  const svc = (k: string): Obj => {
    const s = S.get(k)!;
    const o = new Obj('Service', { Status: () => (s.on ? 'Running' : 'Stopped'), Name: k, DisplayName: s.title, StartType: () => s.start ?? 'Automatic', DependentServices: () => [...S].filter(([, y]) => y.needs?.includes(k)).map(([n]) => svc(n)), RequiredServices: () => (s.needs ?? []).map(svc), CanStop: () => !!s.on, MachineName: '.' });
    o.text = k;
    o.does = { Start: () => (w.start(k), null), Stop: () => (w.stop(k), null), Refresh: () => null };
    return o;
  };
  const chosen = (x: Call): string[] => {
    const names = x.piped ? x.in.map((v) => (v instanceof Obj ? str(v.get('Name')) : str(v))) : list(x.get('Name') ?? x.get('DisplayName')).map(str);
    return names.flatMap((n) => {
      if (/[*?]/.test(n)) return [...S.keys()].filter((k) => wild(n).test(x.has('DisplayName') ? S.get(k)!.title : k)).sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1));
      const k = real(n);
      if (!k) x.bad(`Cannot find any service with service name '${n}'.`);
      return k ? [k] : [];
    });
  };
  const full = (k: string) => `${S.get(k)!.title} (${k})`;
  const start = (x: Call, k: string): boolean => {
    const s = S.get(k)!;
    if (!w.admin) return x.bad(`Service '${full(k)}' cannot be started due to the following error: Cannot open '${k}' service on computer '.'.`), false;
    if (s.on) return true;
    if (s.start === 'Disabled') return x.bad(`Service '${full(k)}' cannot be started due to the following error: Cannot start service '${k}' on computer '.'.`), false;
    for (const n of s.needs ?? []) if (!start(x, n)) return false;
    const why = w.start(k);
    if (why) return x.bad(`Failed to start service '${full(k)}'.`), false;
    return true;
  };
  const stop = (x: Call, k: string): boolean => {
    if (!w.admin) return x.bad(`Service '${full(k)}' cannot be stopped due to the following error: Cannot open '${k}' service on computer '.'.`), false;
    const hang = [...S].filter(([, y]) => y.on && y.needs?.includes(k)).map(([n]) => n);
    if (hang.length && !x.has('Force')) return x.bad(`Cannot stop service '${full(k)}' because it has dependent services. It can only be stopped if the Force flag is set.`), false;
    for (const n of hang) stop(x, n);
    w.stop(k);
    return true;
  };
  const spec = 'Name:0 DisplayName InputObject Force? PassThru?';
  const service: Record<string, Tool> = {
    'Get-Service': { spec: 'Name:0 DisplayName DependentServices? RequiredServices? ComputerName InputObject', about: 'The services of this machine, and whether they run.', run: (x) => (x.has('Name') || x.has('DisplayName') || (x.piped && x.in.length) ? chosen(x) : [...S.keys()].sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1))).flatMap((k) => (x.has('DependentServices') ? list(svc(k).get('DependentServices')) : x.has('RequiredServices') ? list(svc(k).get('RequiredServices')) : [svc(k)])) },
    'Start-Service': { spec, about: 'Starts a service.', run: (x) => chosen(x).filter((k) => x.may('Start-Service', full(k)) && start(x, k)).flatMap((k) => (x.has('PassThru') ? [svc(k)] : [])) },
    'Stop-Service': { spec: `${spec} NoWait?`, about: 'Stops a service.', run: (x) => chosen(x).filter((k) => x.may('Stop-Service', full(k)) && stop(x, k)).flatMap((k) => (x.has('PassThru') ? [svc(k)] : [])) },
    'Restart-Service': {
      spec, about: 'Stops a service and starts it again.',
      run: (x) =>
        chosen(x).filter((k) => {
          if (!x.may('Restart-Service', full(k))) return false;
          const hang = [...S].filter(([, y]) => y.on && y.needs?.includes(k)).map(([n]) => n);
          return stop(x, k) && start(x, k) && hang.every((n) => start(x, n));
        }).flatMap((k) => (x.has('PassThru') ? [svc(k)] : [])),
    },
    'Set-Service': {
      spec: 'Name:0 StartupType Status DisplayName Description InputObject PassThru?', about: 'How a service starts: Automatic, Manual, or Disabled.',
      run: (x) => {
        for (const k of chosen({ ...x, has: (n) => n !== 'DisplayName' && x.has(n), get: (n) => (n === 'DisplayName' ? null : x.get(n)) })) {
          if (!w.admin) {
            x.bad(`Service '${full(k)}' cannot be configured due to the following error: Access is denied.`);
            continue;
          }
          if (!x.may('Set-Service', full(k))) continue;
          const s = S.get(k)!;
          const t = x.text('StartupType');
          if (t) {
            const v = (['Automatic', 'Manual', 'Disabled'] as const).find((q) => q.toLowerCase().startsWith(t.toLowerCase()));
            if (!v) throw new Halt(`Cannot bind parameter 'StartupType'. Cannot convert value "${t}" to type "Microsoft.PowerShell.Commands.ServiceStartupType". Error: "Unable to match the identifier name ${t} to a valid enumerator name. Specify one of the following enumerator names and try again: InvalidValue, Automatic, Manual, Disabled, AutomaticDelayedStart"`, x.name);
            s.start = v;
          }
          if (/^running$/i.test(x.text('Status') ?? '')) start(x, k);
          if (/^stopped$/i.test(x.text('Status') ?? '')) stop(x, k);
        }
      },
    },
  };

  /* ------------------------------------------------------ processes */

  const proc = (p: (typeof w.procs)[number]): Obj => {
    const o = new Obj('Process', { Id: p.id, ProcessName: p.name, Name: p.name, CPU: () => num(p.cpu), WS: () => Math.round(p.mb * 1048576), StartTime: new Moment(p.since), Path: `C:\\Program Files\\${p.name}\\${p.name}.exe` });
    o.text = `System.Diagnostics.Process (${p.name})`;
    o.does = { Kill: () => (w.kill(p.id), null) };
    return o;
  };
  const chosenProc = (x: Call) => {
    if (x.piped) return w.procs.filter((p) => x.in.some((v) => v instanceof Obj && v.get('Id') === p.id));
    if (x.has('Id')) return list(x.get('Id')).flatMap((i) => ((p) => (p.length ? p : (x.bad(`Cannot find a process with the process identifier ${str(i)}.`), [])))(w.procs.filter((q) => q.id === number(i))));
    return list(x.get('Name')).flatMap((n) => ((p) => (p.length || /[*?]/.test(str(n)) ? p : (x.bad(`Cannot find a process with the name "${str(n)}". Verify the process name and call the cmdlet again.`), [])))(w.procs.filter((q) => wild(str(n).replace(/\.exe$/i, '')).test(q.name))));
  };
  const process: Record<string, Tool> = {
    'Get-Process': { spec: 'Name:0 Id InputObject', about: 'What is running?', run: (x) => (x.has('Name') || x.has('Id') ? chosenProc(x) : [...w.procs].sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1))).map(proc) },
    'Stop-Process': {
      spec: 'Id:0 Name InputObject Force? PassThru?', about: 'Ends a program at once.',
      run: (x) => {
        for (const p of chosenProc(x)) if (x.may('Stop-Process', `${p.name} (${p.id})`)) w.kill(p.id);
      },
    },
  };

  /* ------------------------------------------- the log, tasks, the machine */

  const LEVEL = { Critical: 1, Error: 2, Warning: 3, Information: 4 };
  const event = (e: (typeof w.events)[number]): Obj => new Obj('Event', { TimeCreated: new Moment(e.t), Id: e.id, LevelDisplayName: e.level, Message: e.text, ProviderName: e.source, LogName: e.log, Level: LEVEL[e.level], MachineName: w.name });
  const rest: Record<string, Tool> = {
    'Get-WinEvent': {
      spec: 'LogName:0 MaxEvents FilterHashtable ProviderName Oldest? ListLog', about: 'What stands in the event log? The newest first.',
      run: (x) => {
        const f = x.get('FilterHashtable');
        const g = (n: string) => (f instanceof Hash && f.has(n) ? f.get(n) : null);
        const logs = list(f ? g('LogName') : x.get('LogName')).map(str);
        const ids = list(g('Id')).map(number);
        const levels = list(g('Level')).map(number);
        const from = g('StartTime') === null ? 0 : dateOf(g('StartTime'), w.time)!;
        const until = g('EndTime') === null ? Infinity : dateOf(g('EndTime'), w.time)!;
        const who = list(g('ProviderName') ?? x.get('ProviderName')).map((v) => wild(str(v)));
        for (const l of logs) if (!/[*?]/.test(l) && !/^(system|application|security|setup)$/i.test(l)) return x.bad(`There is not an event log on the localhost computer that matches "${l}".`);
        if (logs.some((l) => /^security$/i.test(l)) && !w.admin) return x.bad('Attempted to perform an unauthorized operation.');
        let all = w.events.filter((e) => (!logs.length || logs.some((l) => wild(l).test(e.log))) && (!ids.length || ids.includes(e.id)) && (!levels.length || levels.includes(LEVEL[e.level])) && e.t >= from && e.t <= until && (!who.length || who.some((r) => r.test(e.source)))).sort((a, b) => b.t - a.t);
        if (x.has('Oldest')) all.reverse();
        if (x.has('MaxEvents')) all = all.slice(0, number(x.get('MaxEvents')));
        return all.length ? all.map(event) : x.bad('No events were found that match the specified selection criteria.');
      },
    },
    'Get-Volume': { spec: 'DriveLetter:0', about: 'How full are the disks?', run: () => [new Obj('Volume', { DriveLetter: 'C', FileSystemType: 'NTFS', HealthStatus: 'Healthy', SizeRemaining: w.free * 1024 ** 3, Size: w.size * 1024 ** 3 })] },
    'Get-ScheduledTask': { spec: 'TaskName:0 TaskPath', about: 'What does this machine do by itself?', run: (x) => ((t) => (t.length || !x.has('TaskName') ? t.map((k) => new Obj('Task', { TaskPath: '\\', TaskName: k.name, State: k.on ? 'Ready' : 'Disabled' })) : x.bad(`No MSFT_ScheduledTask objects found with property 'TaskName' equal to '${x.text('TaskName')}'. Verify the value of the property and retry.`)))(w.tasks.filter((k) => !x.has('TaskName') || wild(x.text('TaskName')!).test(k.name))) },
    'Get-ScheduledTaskInfo': { spec: 'TaskName:0 InputObject', about: 'When did it last run, and did it work?', run: (x) => w.tasks.filter((k) => wild(x.piped ? str((x.in[0] as Obj).get('TaskName')) : x.text('TaskName')!).test(k.name)).map((k) => new Obj('PSCustomObject', { TaskName: k.name, LastRunTime: k.last ? new Moment(k.last) : null, LastTaskResult: k.code, NextRunTime: new Moment(w.next(k)) })) },
    'New-ScheduledTaskAction': { spec: 'Execute:0 Argument WorkingDirectory', about: 'What a task does.', run: (x) => [new Obj('CimAction', { Execute: x.text('Execute') ?? '', Arguments: x.text('Argument') ?? '' })] },
    'New-ScheduledTaskTrigger': {
      spec: 'Daily? Weekly? Once? AtStartup? AtLogOn? At DaysOfWeek', about: 'When a task runs.',
      run: (x) => {
        const at = x.has('At') ? dateOf(((v) => (/^\d{1,2}(:\d{2})? ?(am|pm)$/i.test(str(v)) ? `1/1/2026 ${str(v).replace(/^(\d{1,2}) ?(am|pm)$/i, '$1:00 $2').replace(/(\d) ?(am|pm)$/i, '$1 $2')}` : v))(x.get('At')), w.time) : 0;
        if (at === undefined) throw new Halt(`Cannot bind parameter 'At'. Cannot convert value "${x.text('At')}" to type "System.DateTime".`, x.name);
        return [new Obj('CimTrigger', { Kind: ['Daily', 'Weekly', 'Once', 'AtStartup', 'AtLogOn'].find((k) => x.has(k)) ?? 'Once', At: (at + 28800) % 86400, Day: x.text('DaysOfWeek') ?? null })];
      },
    },
    'Register-ScheduledTask': {
      spec: 'TaskName:0 Action Trigger User Password RunLevel Description Force? Principal Settings', about: 'Gives the machine something to do by itself.',
      run: (x) => {
        if (!w.admin) return x.bad('Access is denied.');
        const n = x.text('TaskName')!;
        if (w.tasks.some((t) => t.name.toLowerCase() === n.toLowerCase())) {
          if (!x.has('Force')) return x.bad('Cannot create a file when that file already exists.');
          w.tasks.splice(w.tasks.findIndex((t) => t.name.toLowerCase() === n.toLowerCase()), 1);
        }
        const [a, t] = [x.get('Action') as Obj, x.get('Trigger') as Obj | null];
        w.tasks.push({ name: n, on: true, run: str(a.get('Execute')), args: str(a.get('Arguments')), kind: str(t?.get('Kind') ?? 'Once'), at: number(t?.get('At') ?? 0)!, day: t ? str(t.get('Day')) : '', code: 267011 });
        return [new Obj('Task', { TaskPath: '\\', TaskName: n, State: 'Ready' })];
      },
    },
    'Start-ScheduledTask': { spec: 'TaskName:0 InputObject', about: 'Runs a task now.', run: (x) => ((t) => (t ? void w.runTask(t) : x.bad('The system cannot find the file specified.')))(w.tasks.find((k) => k.name.toLowerCase() === (x.piped ? str((x.in[0] as Obj).get('TaskName')) : x.text('TaskName')!).toLowerCase())) },
    'Unregister-ScheduledTask': { spec: 'TaskName:0', about: 'Takes a task away.', run: (x) => void w.tasks.splice(0, w.tasks.length, ...w.tasks.filter((k) => !wild(x.text('TaskName')!).test(k.name))) },
    'Test-NetConnection': {
      spec: 'ComputerName:0 Port InformationLevel CommonTCPPort', about: 'Does anybody answer there?',
      run: (x) => {
        const to = x.text('ComputerName') ?? 'internetbeacon.msedge.net';
        const m = w.find(to);
        const port = number(x.get('Port'));
        const open = !!m && !m.off && (!port || m.listens(port!));
        if (!m) x.sh.screen += `WARNING: Name resolution of ${to} failed\n`;
        else if (port && !open) x.sh.screen += `WARNING: TCP connect to (${m.ip} : ${port}) failed\n`;
        if (/^quiet$/i.test(x.text('InformationLevel') ?? '')) return [open];
        return [new Obj('NetConnection', { ComputerName: to, RemoteAddress: m?.ip ?? null, ...(port ? { RemotePort: port } : {}), InterfaceAlias: 'Ethernet', SourceAddress: w.ip, ...(port ? { TcpTestSucceeded: open } : { PingSucceeded: open }) })];
      },
    },
    'Get-ExecutionPolicy': { spec: 'Scope List?', about: 'Which scripts may run?', run: () => [w.policy] },
    'Set-ExecutionPolicy': { spec: 'ExecutionPolicy:0 Scope:1 Force?', about: 'Which scripts may run: Restricted, RemoteSigned …', run: (x) => (w.admin || x.has('Scope') ? void (w.policy = x.text('ExecutionPolicy')!) : x.bad('Access to the registry key \'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\PowerShell\\1\\ShellIds\\Microsoft.PowerShell\' is denied.')) },
    'Restart-Computer': {
      spec: 'ComputerName:0 Force? Wait?', about: 'Starts a machine again.',
      run: (x) => {
        const names = x.has('ComputerName') ? list(x.get('ComputerName')).map(str) : [w.name];
        for (const n of names) {
          const m = w.find(n);
          if (!m) x.bad(`Failed to restart the computer ${n} with the following error message: The RPC server is unavailable. (0x800706BA).`);
          else if (x.may('Restart-Computer', n)) m.restart();
        }
      },
    },
    'Invoke-Command': {
      spec: 'ComputerName:0 ScriptBlock:1 ArgumentList Credential Session', about: 'Runs { … } on other machines, on all at the same time.',
      run: (x) => {
        const b = (x.get('ScriptBlock') instanceof Block ? x.get('ScriptBlock') : x.get('ComputerName')) as Block;
        if (!x.has('ComputerName') || x.get('ComputerName') instanceof Block) return x.sh.call(b);
        return list(x.get('ComputerName')).map(str).flatMap((n): Val[] => {
          const m = w.find(n);
          if (!m || m.off) return x.bad(`[${n}] Connecting to remote server ${n} failed with the following error message : ${m ? 'WinRM cannot complete the operation. Verify that the specified computer name is valid, that the computer is accessible over the network, and that a firewall exception for the WinRM service is enabled and allows access from this computer.' : 'The WinRM client cannot process the request because the server name cannot be resolved.'}`), [];
          const sh = m.sh;
          const [scope, screen] = [sh.scope, sh.screen];
          sh.screen = '';
          const vars: Record<string, Val> = {};
          // $using:name is a variable from here.
          for (const u of b.src.matchAll(/\$using:(\w+)/gi)) vars[u[1]!.toLowerCase()] = x.sh.get(u[1]!.toLowerCase());
          try {
            const out = sh.call(b, { ...vars, args: list(x.get('ArgumentList')) }, true);
            x.sh.screen += sh.screen;
            return out.map((o) => (o instanceof Obj && !(o instanceof Hash) ? Object.assign(new Obj(o.type, { ...Object.fromEntries([...o.props.keys()].map((k) => [k, o.get(k)])), PSComputerName: n }), { text: o.text }) : o));
          } finally {
            sh.scope = scope;
            sh.screen = screen;
          }
        });
      },
    },
    'Invoke-Expression': { spec: 'Command:0', about: 'Runs a text as if it were typed. Better not with texts from others.', run: (x) => x.sh.body(w.read(x.piped ? str(x.in[0]!) : x.text('Command')!)) },
    'Get-SmbShare': { spec: 'Name:0', about: 'Folders that others may open through the network.', run: (x) => ((l) => (l.length || !x.has('Name') ? l.map(([n, s]) => new Obj('SmbShare', { Name: n, ScopeName: '*', Path: s.path, Description: '' })) : x.bad(`No MSFT_SMBShare objects found with property 'Name' equal to '${x.text('Name')}'. Verify the value of the property and retry.`)))([...w.shares].filter(([n]) => !x.has('Name') || wild(x.text('Name')!).test(n))) },
    'New-SmbShare': {
      spec: 'Name:0 Path:1 FullAccess ChangeAccess ReadAccess NoAccess Description', about: 'Lets others open a folder through the network.',
      run: (x) => {
        if (!w.admin) return x.bad('Access is denied.');
        const n = x.text('Name')!;
        if (w.shares.has(n)) return x.bad('The name has already been shared.');
        if (!disk.find(x.text('Path')!)) return x.bad('The system cannot find the file specified.');
        const a = (['Full', 'Change', 'Read'] as const).flatMap((k) => list(x.get(`${k}Access`)).map((v): [string, string] => [str(v), k]));
        // Without a word about it, everybody may read.
        w.shares.set(n, { path: disk.abs(x.text('Path')!), access: a.length ? a : [['Everyone', 'Read']] });
        return [new Obj('SmbShare', { Name: n, ScopeName: '*', Path: disk.abs(x.text('Path')!), Description: '' })];
      },
    },
    'Get-SmbShareAccess': { spec: 'Name:0', about: 'Who may open this share?', run: (x) => ((s) => (s ? s.access.map(([who, k]) => new Obj('PSCustomObject', { Name: x.text('Name')!, AccountName: who, AccessControlType: 'Allow', AccessRight: k })) : x.bad(`No MSFT_SMBShare objects found with property 'Name' equal to '${x.text('Name')}'. Verify the value of the property and retry.`)))(w.shares.get([...w.shares.keys()].find((k) => k.toLowerCase() === x.text('Name')!.toLowerCase()) ?? '')) },
    'Grant-SmbShareAccess': { spec: 'Name:0 AccountName AccessRight Force?', about: 'Lets somebody into a share.', run: (x) => ((s) => (s ? void ((s.access = s.access.filter(([a]) => a.toLowerCase() !== x.text('AccountName')!.toLowerCase())), s.access.push([x.text('AccountName')!, x.text('AccessRight') ?? 'Read'])) : x.bad('No such share.')))(w.shares.get(x.text('Name')!)) },
    'Revoke-SmbShareAccess': { spec: 'Name:0 AccountName Force?', about: 'Lets somebody no longer into a share.', run: (x) => ((s) => (s ? void (s.access = s.access.filter(([a]) => a.toLowerCase() !== x.text('AccountName')!.toLowerCase())) : x.bad('No such share.')))(w.shares.get(x.text('Name')!)) },
    'Get-History': { spec: 'Count', about: 'What has been typed?', run: () => w.typed.map((t, i) => new Obj('PSCustomObject', { Id: i + 1, CommandLine: t })) },
  };
  VIEWS.Volume = { cols: [{ name: 'DriveLetter', wide: 11, get: (o) => (o as Obj).get('DriveLetter') }, { name: 'HealthStatus', wide: 12, get: (o) => (o as Obj).get('HealthStatus') }, { name: 'SizeRemaining', wide: 13, right: true, get: (o) => size(number((o as Obj).get('SizeRemaining'))!) }, { name: 'Size', wide: 9, right: true, get: (o) => size(number((o as Obj).get('Size'))!) }] };
  VIEWS.Task = { cols: [{ name: 'TaskPath', wide: 8, get: (o) => (o as Obj).get('TaskPath') }, { name: 'TaskName', wide: 0, get: (o) => (o as Obj).get('TaskName') }, { name: 'State', wide: 0, get: (o) => (o as Obj).get('State') }] };
  void truth;
  void dated;
  return { ...files, ...service, ...process, ...rest };
}
const size = (b: number): string => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(b % 1024 ** 3 ? 2 : 0)} GB` : `${(b / 1024 ** 2).toFixed(1)} MB`);
