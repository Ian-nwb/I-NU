/**
 * Every program in the lessons, run by the real compilers. What the app says must be what they print.
 *   node --experimental-transform-types scripts/check-code.ts [java,py,…] [fop,ipr,…]
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { ONCE, programs, raws, wrongs, type FoundRaw } from '../src/content/collect.ts';
import { COURSES, load } from '../src/content/courses.ts';
import { MAKERS } from '../src/content/fop/tests.ts';
import { seeded } from '../src/content/judge.ts';
import { compare, REAL, type Real } from './compilers.ts';

const langs = process.argv[2] && process.argv[2] !== 'all' ? (process.argv[2].split(',') as Real[]) : REAL;
const only = process.argv[3]?.split(',');
await load();
const courses = [...COURSES.values()].filter((c) => !only || only.includes(c.id));
const list: { name: string; src: string; langs?: Real[] }[] = courses.flatMap((c) => programs(c)).map((p) => ({ name: p.where, src: p.src, langs: p.langs }));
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
const env = { ...process.env, JAVA_TOOL_OPTIONS: '', _JAVA_OPTIONS: '', DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: '1' };
const dotnet = process.env.DOTNET ?? 'dotnet';
const pad = (s: string) => s.split('\n').map((l) => `    ${l}`).join('\n');
const USES: Record<string, string> = { strconv: 'strconv', errors: 'errors', os: 'os', strings: 'strings', time: 'time', sort: 'sort', slices: 'slices', maps: 'maps', math: 'math', bufio: 'bufio', regexp: 'regexp', json: 'encoding/json', rand: 'math/rand', sync: 'sync', http: 'net/http', bytes: 'bytes', filepath: 'path/filepath', cmp: 'cmp' };
/** In Go and Java, functions and types stand outside, everything else inside of main. */
function apart(code: string, outside: RegExp): [string, string] {
  const [out, main]: string[][] = [[], []];
  let to: string[] | null = null;
  for (const l of code.split('\n')) {
    if (!to && outside.test(l)) to = out;
    (to ?? main).push(l);
    if (to && (/^[)}]/.test(l) || (!/[({]$/.test(l) && to.at(-1) === l && outside.test(l)))) to = null;
  }
  return [out.join('\n'), main.join('\n')];
}
function whole({ lang, code }: FoundRaw): string {
  if (lang === 'java') {
    const imports = (code.match(/^import .*;$/gm) ?? []).join('\n');
    const rest = code.replace(/^import .*;\n?/gm, '');
    const all = 'import java.io.*;\nimport java.nio.file.*;\nimport java.time.*;\nimport java.time.format.*;\nimport java.time.temporal.*;\nimport java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n';
    if (/\bclass Main\b/.test(rest)) return `${all}${imports}\n${rest}\n`;
    const [out, main] = apart(rest, /^(@FunctionalInterface|(public |abstract |final |sealed )*(static .*\) (throws \w+ )?\{|class |interface |record |enum ))/);
    return `${all}${imports}\npublic class Main {\n${out.replace(/^(?=(abstract |final |sealed )*(class|record|enum|interface) )/gm, 'static ')}\n    public static void main(String[] args) throws Exception {\n${/\bin\.next/.test(main) && !/Scanner in\b/.test(main) ? '        Scanner in = new Scanner(System.in);\n' : ''}${pad(pad(main))}\n    }\n}\n`;
  }
  if (lang === 'go' && !code.includes('package main')) {
    const imports = ['fmt', ...Object.keys(USES).filter((u) => new RegExp(`(?<![\\w.])${u}\\.`).test(code)).map((u) => USES[u])];
    const [out, main] = apart(code, /^(func|type|var \(|const \() ?/);
    const head = `package main\n\nimport (\n${imports.map((i) => `    "${i}"`).join('\n')}\n)\nvar _ = fmt.Sprint\n`;
    return out.includes('func main()') ? `${head}\n${out}\n${main}\n` : `${head}\n${out}\n\nfunc main() {\n${pad(main)}\n}\n`;
  }
  if (lang === 'php' && !code.includes('<?php')) return `<?php\n${code}\n`;
  if (lang === 'rust' && !code.includes('fn main')) return `fn main() {\n${pad(code)}\n}\n`;
  if (lang === 'c') {
    const [out, main] = apart(code.replace(/^#include .*\n?/gm, ''), /^(#define |struct \w+ \{|typedef |static |(void|int|char|long|double|bool) \*?\w+\([^;]*\{$)/);
    const head = `#define _GNU_SOURCE\n${['stdio', 'stdlib', 'string', 'stdbool', 'stdatomic', 'unistd', 'errno', 'fcntl', 'signal', 'pthread', 'semaphore', 'sys/wait', 'sys/mman', 'sys/stat'].map((h) => `#include <${h}.h>`).join('\n')}\n`;
    return /\bint main\(/.test(code) ? `${head}${code.replace(/^#include .*\n?/gm, '')}\n` : `${head}${out}\nint main(void) {\n${pad(main)}\n    return 0;\n}\n`;
  }
  if (lang === 'dart' && !/\bmain\(/.test(code)) {
    const imports = (code.match(/^import .*;$/gm) ?? []).join('\n');
    const [out, main] = apart(code.replace(/^import .*;\n?/gm, ''), /^(@\w+|((abstract|sealed|final|base|interface|mixin) )*(class|enum|mixin|extension|typedef) |((Future|Stream|List|Map|Set|Iterable|void|int|double|num|bool|String|[A-Z]\w*)(<.*>)?\??|\(.*\)) \w+(<\w+>)?\(.*(\{|=>.*|\()$)/);
    return `${imports}\n${out}\nFuture<void> main() async {\n${pad(main)}\n}\n`;
  }
  return `${code}\n`;
}
/** The Kotlin compiler needs seconds to wake up. So all samples are translated at once, each in a package of its own. */
const kotlinc = process.env.KOTLINC ?? (process.env.PATH ?? '').split(delimiter).map((p) => join(p, 'kotlinc')).find((p) => existsSync(p));
const every = courses.flatMap((c) => raws(c)).filter((r) => langs.includes((ONCE as readonly string[]).includes(r.lang) ? 'ts' : (r.lang as Real)));
const kotlin = every.filter((r) => r.lang === 'kotlin');
const lib = kotlinc && join(dirname(realpathSync(kotlinc)), '..', 'lib');
if (kotlin.length && !kotlinc) console.log('skip  kotlin: kotlinc is not installed');
if (kotlin.length && kotlinc && lib) {
  const at = join(dir, 'kt');
  mkdirSync(at);
  for (const r of kotlin) {
    const [out, main] = apart(r.code.replace(/^import .*\n?/gm, ''), /^(@\w+|((data|sealed|enum|abstract|open|suspend|private|inline|value) )*(class|interface|object|fun) )/);
    const imports = (r.code.match(/^import .*$/gm) ?? []).join('\n');
    writeFileSync(join(at, `K${every.indexOf(r)}.kt`), `package k${every.indexOf(r)}\n${imports}\n${out}\n${/fun main\(/.test(out) ? main : `fun main() {\n${pad(main)}\n}`}\n`);
  }
  try {
    execFileSync(kotlinc, ['-nowarn', '-cp', join(lib, 'kotlinx-coroutines-core-jvm.jar'), '-d', 'all.jar', ...kotlin.map((r) => `K${every.indexOf(r)}.kt`)], { cwd: at, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    bad.push(`kotlin: does not compile\n${(e as { stderr: string }).stderr.slice(0, 3000)}`);
  }
}
const dart = process.env.DART ?? (process.env.PATH ?? '').split(delimiter).map((p) => join(p, 'dart')).find((p) => existsSync(p));
/** With packages like http, if there is a Flutter project that knows them. */
const packages = process.env.FLUTTER_PROJECT ? [`--packages=${join(process.env.FLUTTER_PROJECT, '.dart_tool', 'package_config.json')}`] : [];
if (!dart && every.some((r) => r.lang === 'dart')) console.log('skip  dart: dart is not installed');
const count: Record<string, number> = {};
for (const [i, r] of every.entries()) {
  if (r.lang === 'kotlin') {
    if (!lib || !existsSync(join(dir, 'kt', 'all.jar'))) continue;
    try {
      const got = execFileSync('java', ['-Dstdout.encoding=UTF-8', '-cp', ['all.jar', join(lib, 'kotlin-stdlib.jar'), join(lib, 'kotlinx-coroutines-core-jvm.jar')].join(delimiter), `k${i}.K${i}Kt`], { cwd: join(dir, 'kt'), env, input: r.input ?? '', encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
      if (got.trimEnd() !== r.out.trimEnd()) bad.push(`kotlin ${r.where}: the notes say ${JSON.stringify(r.out)}, it prints ${JSON.stringify(got)}\n${r.code}`);
      else count.kotlin = (count.kotlin ?? 0) + 1;
    } catch (e) {
      bad.push(`kotlin ${r.where}: does not run\n${r.code}\n${String((e as { stderr?: string }).stderr).slice(0, 900)}`);
    }
    continue;
  }
  const at = join(dir, `${r.lang}${i}`);
  mkdirSync(at);
  const file = { java: 'Main.java', ts: 'main.ts', js: 'main.js', sh: '../main.sh', py: 'main.py', go: 'main.go', cs: 'Program.cs', php: 'main.php', rust: 'main.rs', c: 'main.c', dart: 'main.dart' }[r.lang];
  writeFileSync(join(at, file), whole(r));
  const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { cwd: at, env, input: r.input ?? '', encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
  try {
    let got = '';
    if (r.lang === 'java') got = run('java', [file]);
    if (r.lang === 'ts' || r.lang === 'js') {
      writeFileSync(join(at, 'package.json'), '{"type":"module"}');
      if (r.code.includes('node:readline/promises')) continue;
      got = run(process.execPath, ['--no-warnings', '--experimental-transform-types', file]);
    }
    if (r.lang === 'sh') got = run('bash', [file]);
    if (r.lang === 'py') got = run('python3', [file]);
    if (r.lang === 'go') got = run('go', ['run', file]);
    if (r.lang === 'php') got = run('php', [file]);
    if (r.lang === 'rust') (run('rustc', ['-A', 'warnings', '--edition', '2024', '-o', 'x', file]), (got = run(join(at, 'x'), [])));
    if (r.lang === 'c') (run('gcc', ['-O1', '-w', '-pthread', '-o', 'x', file]), (got = run(join(at, 'x'), [])));
    if (r.lang === 'dart') {
      if (!dart) continue;
      got = run(dart, [...packages, '--enable-asserts', file]);
    }
    if (r.lang === 'cs') {
      writeFileSync(join(at, 'cs.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net11.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable><InvariantGlobalization>true</InvariantGlobalization><NuGetAudit>false</NuGetAudit><RestoreSources>$(MSBuildProjectDirectory)</RestoreSources></PropertyGroup></Project>');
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
if (langs.includes('ts'))
  for (const [i, w] of courses.flatMap((c) => wrongs(c)).entries()) {
    const at = join(dir, `wrong${i}`);
    mkdirSync(at);
    writeFileSync(join(at, 'package.json'), '{"type":"module"}');
    if (w.lang === 'dart' && !dart) continue;
    const file = { c: 'main.c', dart: 'main.dart' }[w.lang as string] ?? 'main.js';
    writeFileSync(join(at, file), w.lang === 'c' || w.lang === 'dart' ? whole(w) : w.code);
    try {
      if (w.lang === 'c') execFileSync('gcc', ['-O1', '-w', '-pthread', '-o', 'x', 'main.c'], { cwd: at, env, stdio: 'ignore' });
      const got = execFileSync(w.lang === 'c' ? join(at, 'x') : w.lang === 'sh' ? 'bash' : w.lang === 'dart' ? dart! : process.execPath, w.lang === 'c' ? [] : w.lang === 'sh' ? ['main.js'] : w.lang === 'dart' ? [...packages, '--enable-asserts', file] : ['--no-warnings', 'main.js'], { cwd: at, env, encoding: 'utf8', timeout: 6000, stdio: ['ignore', 'pipe', 'pipe'] });
      if (got.trimEnd() === w.out.trimEnd()) bad.push(`${w.lang} ${w.where}: the wrong word "${w.word}" prints the right thing`);
    } catch {
      // It does not even run. That is as wrong as it can be.
    }
    count['wrong words'] = (count['wrong words'] ?? 0) + 1;
  }
console.log('notes:', count);
console.log(bad.length ? `\n${bad.length} problems\n\n${bad.join('\n\n')}` : '\nEverything the app says is what the compilers print.');
process.exit(bad.length ? 1 : 0);
