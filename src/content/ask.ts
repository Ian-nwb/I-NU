/** Asks a fresh copy of a database, so that nobody can break it for the next one. */
import type { SqlJsStatic } from 'sql.js';

export interface Answer {
  cols: string[];
  rows: (string | number | null)[][];
  /** How many rows were changed, if nothing was asked for. */
  changed?: number;
  error?: string;
}
export function ask(engine: SqlJsStatic, setup: string, q: string): Answer {
  const db = new engine.Database();
  try {
    db.run(setup);
    db.run('PRAGMA foreign_keys = ON');
    const all = db.exec(q);
    const last = all.at(-1);
    if (!last) return { cols: [], rows: [], changed: db.getRowsModified() };
    // The plan of a query comes with three columns of numbers that say nothing to a person.
    if (last.columns.join() === 'id,parent,notused,detail') return { cols: ['plan'], rows: last.values.map((r) => [String(r[3])]) };
    return { cols: last.columns, rows: last.values.map((r) => r.map((v) => (v instanceof Uint8Array ? 'data' : v))) };
  } catch (e) {
    return { cols: [], rows: [], error: e instanceof Error ? e.message : String(e) };
  } finally {
    db.close();
  }
}
