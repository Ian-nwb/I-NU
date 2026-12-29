/** The colors of PowerShell: headings green, mistakes red, warnings yellow. */
import type { Bit } from '../unix/tint.ts';

const WRONG = /^([A-Z][A-Za-z]*-[A-Za-z]+|ParserError|Exception|RuntimeException|InvalidOperation|InvalidArgument|OperationStopped|MethodInvocationException|WriteError|PipelineStoppedException|\S+): /;
export function tint(out: string): Bit[][] {
  const all = out.split('\n');
  let bad = false;
  return all.map((l, i): Bit[] => {
    if (l === '') return ((bad = false), []);
    const dashes = /^ *-+( +-+)* *$/;
    if (dashes.test(l) || (dashes.test(all[i + 1] ?? '') && /\S/.test(l))) return [['ok', l]];
    if (/^WARNING: /.test(l)) return [['gold', l]];
    if (/^What if: /.test(l)) return [['info', l]];
    if (WRONG.test(l) && /(cannot|not |failed|missing|already|denied|invalid|error|access|must|divide|broken|Unexpected|stopped|requirement|matches)/i.test(l)) bad = true;
    if (/^ParserError:/.test(l)) bad = true;
    if (bad) return [['bad', l]];
    // A list: the names of the properties are green.
    const p = /^([A-Z][\w()]* +: ?)(.*)$/.exec(l);
    if (p) return [['ok', p[1]!], ['', p[2]!]];
    if (/^ +(Directory|ProviderName|TypeName): /.test(l)) return [['dim', l]];
    return [['', l]];
  });
}
