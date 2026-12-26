/**
 * Every program in the lessons, run by the real compilers. What the app says must be what they print.
 *   node --experimental-transform-types scripts/check-code.ts [java,py,…] [fop,ipr,…]
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { programs, raws, type FoundRaw } from '../src/content/collect.ts';
import { COURSES, load } from '../src/content/courses.ts';
import { MAKERS } from '../src/content/fop/tests.ts';
import { seeded } from '../src/content/judge.ts';
import { compare, REAL, type Real } from './compilers.ts';

const langs = process.argv[2] && process.argv[2] !== 'all' ? (process.argv[2].split(',') as Real[]) : REAL;
const only = process.argv[3]?.split(',');
await load();
const courses = [...COURSES.values()].filter((c) => !only || only.includes(c.id));
const list = courses.flatMap((c) => programs(c)).map((p) => ({ name: p.where, src: p.src }));
courses.flatMap((c) => c.tests).forEach((t) => t.pool?.from.forEach((x, i) => typeof x !== 'function' && x.t === 'out' && list.push({ name: `${t.id} ${i}`, src: x.src })));
if (!only || only.includes('fop'))
  MAKERS.forEach((m, i) => {
  for (let s = 0; s < 4; s++) {
    const t = m(seeded(s * 31 + i));
    if (t.t === 'out') list.push({ name: `maker ${i + 1}`, src: t.src });
  }
});
const bad = compare(list, langs);

/* Code that stands in the notes the way it is, with the output next to it. */
const dir = mkdtempSync(join(tmpdir(), 'uni-raw-'));
const env = { ...process.env, JAVA_TOOL_OPTIONS: '', _JAVA_OPTIONS: '', DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' };
const dotnet = process.env.DOTNET ?? 'dotnet';
const pad = (s: string) => s.split('\n').map((l) => `    ${l}`).join('\n');
function whole({ lang, code }: FoundRaw): string {
  if (lang === 'java' && !code.includes('class Main')) return `public class Main {\n    public static void main(String[] args) {\n        java.util.Scanner in = new java.util.Scanner(System.in);\n${pad(pad(code))}\n    }\n}\n`;
  if (lang === 'go' && !code.includes('package main')) return `package main\n\nimport "fmt"\n\nfunc main() {\n${pad(code)}\n}\n`;
  if (lang === 'php' && !code.includes('<?php')) return `<?php\n${code}\n`;
  if (lang === 'rust' && !code.includes('fn main')) return `fn main() {\n${pad(code)}\n}\n`;
  return `${code}\n`;
}
const count: Record<string, number> = {};
for (const [i, r] of courses.flatMap((c) => raws(c)).entries()) {
  if (!langs.includes(r.lang)) continue;
  const at = join(dir, `${r.lang}${i}`);
  mkdirSync(at);
  const file = { java: 'Main.java', ts: 'main.ts', py: 'main.py', go: 'main.go', cs: 'Program.cs', php: 'main.php', rust: 'main.rs' }[r.lang];
  writeFileSync(join(at, file), whole(r));
  const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: at, env, input: r.input ?? '', encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
  try {
    let got = '';
    if (r.lang === 'java') got = run('java', [file]);
    if (r.lang === 'ts') {
      writeFileSync(join(at, 'package.json'), '{"type":"module"}');
      if (r.code.includes('readline')) continue;
      got = run(process.execPath, ['--no-warnings', file]);
    }
    if (r.lang === 'py') got = run('python3', [file]);
    if (r.lang === 'go') got = run('go', ['run', file]);
    if (r.lang === 'php') got = run('php', [file]);
    if (r.lang === 'rust') (run('rustc', ['-A', 'warnings', '--edition', '2024', '-o', 'x', file]), (got = run(join(at, 'x'), [])));
    if (r.lang === 'cs') {
      writeFileSync(join(at, 'cs.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net11.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable><InvariantGlobalization>true</InvariantGlobalization><RestoreSources>$(MSBuildProjectDirectory)</RestoreSources></PropertyGroup></Project>');
      run(dotnet, ['build', '-v', 'q', '-o', 'out']);
      got = run(dotnet, ['out/cs.dll']);
    }
    if (got.trimEnd() !== r.out.trimEnd()) bad.push(`${r.lang} ${r.where}: the notes say ${JSON.stringify(r.out)}, it prints ${JSON.stringify(got)}\n${r.code}`);
    else count[r.lang] = (count[r.lang] ?? 0) + 1;
  } catch (e) {
    const x = e as { stdout?: string; stderr?: string };
    bad.push(`${r.lang} ${r.where}: does not run\n${r.code}\n${`${x.stdout ?? ''}${x.stderr ?? ''}`.slice(0, 900)}`);
  }
}
console.log('notes:', count);
console.log(bad.length ? `\n${bad.length} problems\n\n${bad.join('\n\n')}` : '\nEverything the app says is what the compilers print.');
process.exit(bad.length ? 1 : 0);
