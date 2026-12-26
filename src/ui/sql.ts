/** A real database in the phone: SQLite, compiled for the browser. It is only loaded when a class needs it. */
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import { DB } from '../content/db.ts';
import { ask, type Answer } from '../content/ask.ts';

let engine: Promise<import('sql.js').SqlJsStatic> | null = null;
const start = () => (engine ??= import('sql.js').then((m) => m.default({ locateFile: () => wasm })));

export async function askDb(db: string, q: string): Promise<Answer> {
  try {
    return ask(await start(), DB[db] ?? '', q);
  } catch {
    engine = null;
    return { cols: [], rows: [], error: 'The database did not start on this phone.' };
  }
}
