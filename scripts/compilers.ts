/**
 * Runs programs with the real compilers and compares what they print with what the app says they print.
 * Languages whose tools are not installed are skipped, and said so.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { program } from '../src/lang/parse.ts';
import { print, text, type LangId } from '../src/lang/print.ts';
import { output } from '../src/lang/run.ts';

export type Real = Exclude<LangId, 'plain'>;
export const REAL: Real[] = ['java', 'ts', 'py', 'go', 'cs', 'php', 'rust'];
const MARK = '=====';
const dotnet = process.env.DOTNET ?? 'dotnet';
const has = (cmd: string, arg = '--version') => !spawnSync(cmd, [arg], { stdio: 'ignore', env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: '1' } }).error;
const pad = (s: string, by: string) => s.split('\n').map((l) => (l ? by + l : l)).join('\n');

/** Every source is a program in the small language. Gives back a list of problems. */
export function compare(sources: { name: string; src: string; langs?: Real[] }[], langs: Real[] = REAL, dir = '/tmp/uni-code'): string[] {
  const bad: string[] = [];
  const every = sources.map((s) => ({ ...s, prog: program(s.src) }));
  rmSync(dir, { recursive: true, force: true });
  for (const lang of langs) {
    const tool = { java: 'javac', ts: process.execPath, py: 'python3', go: 'go', cs: dotnet, php: 'php', rust: 'rustc' }[lang];
    if (!has(tool, lang === 'go' ? 'version' : '--version')) {
      console.log(`skip  ${lang}: ${tool} is not installed`);
      continue;
    }
    const progs = every.filter((p) => !p.langs || p.langs.includes(lang));
    if (!progs.length) continue;
    const at = join(dir, lang);
    mkdirSync(at, { recursive: true });
    const want = progs.map((p) => output(p.prog, lang).out);
    const code = progs.map((p) => text(print(p.prog, lang, undefined, { whole: true })));
    let got: string[] = [];
    const run = (cmd: string, args: string[], cwd = at) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28, env: { ...process.env, JAVA_TOOL_OPTIONS: '', _JAVA_OPTIONS: '', DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: '1' } });
    const cut = (s: string) => s.split(`${MARK}\n`).slice(0, -1);
    try {
      if (lang === 'java') {
        code.forEach((c, i) => {
          mkdirSync(join(at, `s${i}`));
          writeFileSync(join(at, `s${i}`, 'Main.java'), `package s${i};\n${c}`);
        });
        writeFileSync(join(at, 'All.java'), `class All { public static void main(String[] a) {\n${code.map((_, i) => `s${i}.Main.main(null); System.out.println("${MARK}");`).join('\n')}\n} }`);
        run('javac', ['-Xlint:none', 'All.java']);
        got = cut(run('java', ['-cp', '.', 'All']).replaceAll('\r', ''));
      } else if (lang === 'cs') {
        code.forEach((_, i) => {
          // Functions, then the running part, then the classes. Here all of them need a place of their own.
          const part: Record<'fns' | 'main' | 'classes', string[]> = { fns: [], main: [], classes: [] };
          let at0: keyof typeof part = 'main';
          for (const l of text(print(progs[i]!.prog, 'cs', undefined, { whole: true })).split('\n')) {
            if (at0 !== 'classes' && /^(class|interface) /.test(l)) at0 = 'classes';
            else if (at0 === 'main' && l.startsWith('static ')) at0 = 'fns';
            part[at0].push(l);
            if (at0 === 'fns' && l === '}') at0 = 'main';
          }
          writeFileSync(join(at, `S${i}.cs`), `namespace S${i};\nstatic class P {\n${pad(part.fns.join('\n'), '    ')}\n    public static void Main_() {\n${pad(part.main.join('\n').trim(), '        ')}\n    }\n}\n${part.classes.join('\n')}\n`);
        });
        writeFileSync(join(at, 'Program.cs'), code.map((_, i) => `S${i}.P.Main_(); Console.WriteLine("${MARK}");`).join('\n'));
        writeFileSync(join(at, 'cs.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net11.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable><InvariantGlobalization>true</InvariantGlobalization><NuGetAudit>false</NuGetAudit><RestoreSources>$(MSBuildProjectDirectory)</RestoreSources><NoWarn>$(NoWarn);CS0162;CS0219;CS0168;CS8618</NoWarn></PropertyGroup></Project>');
        run(dotnet, ['build', '-v', 'q', '-o', 'out']);
        got = cut(run(dotnet, ['out/cs.dll']));
      } else if (lang === 'go') {
        writeFileSync(join(at, 'go.mod'), 'module uni\n\ngo 1.24\n');
        code.forEach((c, i) => {
          mkdirSync(join(at, `s${i}`));
          writeFileSync(join(at, `s${i}`, 's.go'), c.replace('package main', `package s${i}`).replace('func main()', 'func Main()'));
        });
        writeFileSync(join(at, 'main.go'), `package main\n\nimport (\n"fmt"\n${code.map((_, i) => `"uni/s${i}"`).join('\n')}\n)\n\nfunc main() {\n${code.map((_, i) => `s${i}.Main(); fmt.Println("${MARK}")`).join('\n')}\n}`);
        got = cut(run('go', ['run', '.']));
      } else if (lang === 'rust') {
        writeFileSync(join(at, 'main.rs'), `#![allow(warnings)]\n${code.map((c, i) => `mod s${i} {\n${c.replace('fn main()', 'pub fn main()')}\n}`).join('\n')}\nfn main() {\n${code.map((_, i) => `s${i}::main(); println!("${MARK}");`).join('\n')}\n}`);
        run('rustc', ['--edition', '2024', '-o', 'all', 'main.rs']);
        got = cut(run(join(at, 'all'), []));
      } else {
        const [ext, cmd, args] = { ts: ['ts', process.execPath, ['--no-warnings']], py: ['py', 'python3', []], php: ['php', 'php', []] }[lang] as [string, string, string[]];
        got = code.map((c, i) => {
          writeFileSync(join(at, `s${i}.${ext}`), c);
          try {
            return run(cmd, [...args, `s${i}.${ext}`]);
          } catch (e) {
            return `CRASH ${String((e as { stderr?: string }).stderr ?? e).slice(0, 400)}`;
          }
        });
      }
    } catch (e) {
      const x = e as { stderr?: string; stdout?: string };
      bad.push(`${lang}: does not compile\n${`${x.stdout ?? ''}${x.stderr ?? e}`.slice(0, 2500)}`);
      continue;
    }
    let ok = 0;
    progs.forEach((p, i) => {
      if (got[i] === want[i]) return void ok++;
      bad.push(`${lang} ${p.name}: the app says ${JSON.stringify(want[i])}, the compiler says ${JSON.stringify(got[i])}\n${code[i]}`);
    });
    console.log(`${ok === progs.length ? 'ok   ' : 'WRONG'} ${lang}: ${ok} of ${progs.length} programs`);
  }
  return bad;
}
