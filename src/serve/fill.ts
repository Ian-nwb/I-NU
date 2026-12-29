/** Servers in which the student has filled or written something. */
import type { Served, Task } from '../content/types.ts';
import { cut, put } from '../lang/variants.ts';

/** Long data may break after a comma, not in the middle of a word. */
export const soft = (t: string): string => t.replace(/([,{:])(?=["{[])/g, '$1\u200b');
/** Ids of MongoDB are long, and all of them look the same. */
export const shorter = (t: string): string => t.replace(/\b([0-9a-f]{4})[0-9a-f]{16}([0-9a-f]{4})\b/g, '$1…$2');
/** A request without what is kept of its answer: `POST /login > token`. */
export const bare = (t: string): string => t.replace(/^([^\n]*?)\s>\s*[\w=]+(?:,\s*[\w=]+)*[ \t]*(?=\n|$)/, '$1');
/** The server with this text in this file. That is not always the one that starts: then that one lies among the files. */
export function servedWith(s: Served, file: string | undefined, text: string): { code: string; s: Served } {
  const main = s.name ?? 'server.js';
  if (!file || file === main) return { code: text, s };
  const { [main]: code = '', ...files } = s.files ?? {};
  return { code, s: { ...s, files: { ...files, [file]: text } } };
}
/** A task with holes, with whatever was chosen, right or wrong. */
export const servedBy = (task: Task & { t: 'fillraw' }, picks: number[]) => servedWith(task.serve!, task.file, put(cut(task.code), picks).replaceAll('‖', '|'));
/** What tests have said. */
export interface Tried {
  tests: number;
  fail: number;
  lines: { kind: 'log' | 'error'; t: string }[];
}
/** With the good program, everything has to pass. With a broken one, something has to fail. */
export const caught = (t: Tried, good: boolean): boolean => t.tests > 0 && (good ? t.fail === 0 : t.fail > 0);
