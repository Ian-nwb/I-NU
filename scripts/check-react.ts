/**
 * Asks the real TypeScript what it says about the TSX in the lessons: right samples have no mistakes, samples with a
 * promised message have exactly this one, and every wrong word in a gap leads to one.
 *   npm run check:react [we1]
 * That the apps in the lessons run is checked by the tests, see tests/react.test.ts.
 */
import ts from 'typescript';
import { blocksOf, pagesOf } from '../src/content/collect.ts';
import { load, TAUGHT } from '../src/content/courses.ts';
import type { Page } from '../src/content/types.ts';
import { cut, put } from '../src/lang/variants.ts';

await load();
const only = process.argv[2];
interface Sample {
  where: string;
  code: string;
  /** What TypeScript should say. */
  says?: string;
  word?: string;
  file: string;
}
const all: Sample[] = [];
for (const c of TAUGHT.filter((x) => !only || x.id === only)) {
  const quiz = c.classes.flatMap((k) => (k.quiz ?? []).flatMap((q, i) => (typeof q === 'function' ? [] : [{ where: `${k.id} quiz ${i + 1}`, page: q as Page }])));
  for (const { where, page } of [...pagesOf(c), ...quiz]) {
    const add = (code: string, more: Partial<Sample> = {}) => all.push({ where, code, file: `/samples/s${all.length}.tsx`, ...more });
    for (const b of blocksOf(page, 'java')) if (b.b === 'raw' && b.paint === 'tsx') add(b.code, { says: b.out });
    if (page.t !== 'fillraw' || page.paint !== 'tsx') continue;
    const gaps = cut(page.code);
    add(put(gaps, []));
    if (!page.style) gaps.holes.forEach((o, i) => o.slice(1).forEach((word, k) => add(put(gaps, gaps.holes.map((_, j) => (j === i ? k + 1 : 0))), { word })));
  }
}
/** Samples in the middle of a story may use what stands around them. */
const AROUND = `declare const r: Response;\n`;
const files = new Map(all.map((s) => [s.file, /\br\.json\(\)/.test(s.code) && !/const r =/.test(s.code) ? `${s.code}\n${AROUND}export {};` : `${s.code}\nexport {};`]));
const options: ts.CompilerOptions = { strict: true, noEmit: true, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, skipLibCheck: true, types: ['react'], lib: ['lib.esnext.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'] };
const host = ts.createCompilerHost(options);
const { fileExists, readFile, getSourceFile } = host;
const at = process.cwd();
host.getCurrentDirectory = () => at;
host.fileExists = (f) => files.has(f) || fileExists(f);
host.readFile = (f) => files.get(f) ?? readFile(f);
host.getSourceFile = (f, v, ...rest) => (files.has(f) ? ts.createSourceFile(f, files.get(f)!, v, true) : getSourceFile.call(host, f, v, ...rest));
// Packages are looked for in this project, not next to the samples. Others are not needed to check the rest.
host.resolveModuleNameLiterals = (names, from) =>
  names.map((n) => {
    const found = ts.resolveModuleName(n.text, files.has(from) ? `${at}/src/x.ts` : from, options, host);
    return found;
  });
const program = ts.createProgram([...files.keys()], options, host);
let bad = 0;
for (const s of all) {
  const source = program.getSourceFile(s.file)!;
  const found = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)].map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n').split('\n')[0]!).filter((m) => !/Cannot find module '(zod|vitest)'/.test(m));
  const wrong = s.word !== undefined ? (found.length ? '' : `"${s.word}" is fine for TypeScript`) : s.says !== undefined ? (found[0] === s.says ? '' : `it says: ${found[0] ?? 'nothing'}`) : found.join(' / ');
  if (!wrong) continue;
  bad++;
  console.log(`${s.where}: ${wrong}\n${s.code}\n`);
}
console.log(`${all.length} samples in TSX, ${bad ? `${bad} problems` : 'TypeScript says what the lessons say'}.`);
process.exitCode = bad ? 1 : 0;
