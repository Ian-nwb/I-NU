/** Where the student writes code that really runs: SQL, JavaScript, or a web page. */
import { useEffect, useMemo, useState } from 'react';
import type { Answer } from '../content/ask.ts';
import type { App, Served } from '../content/types.ts';
import { Button, Icon, Rich } from './bits.tsx';
import { Preview } from './Blocks.tsx';
import { ReactBox } from './ReactBox.tsx';
import { ServeBox } from './ServeBox.tsx';
import { play } from './sound.ts';
import { askDb } from './sql.ts';

/** The answer of a database, as a table. */
export function Result({ db, q, live }: { db: string; q: string; live?: boolean }) {
  const [a, setA] = useState<Answer | null>(null);
  useEffect(() => {
    let gone = false;
    void askDb(db, q).then((x) => !gone && setA(x));
    return () => void (gone = true);
  }, [db, q]);
  if (!a) return <div className="result wait">…</div>;
  if (a.error) return <div className="result bad">Error: {a.error}</div>;
  if (!a.cols.length) return <div className="result">Done. {a.changed ? `${a.changed} ${a.changed === 1 ? 'row' : 'rows'} changed.` : ''}</div>;
  return (
    <div className={`result${live ? ' live' : ''}`}>
      <table>
        <thead>
          <tr>
            {a.cols.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {a.rows.slice(0, 30).map((r, i) => (
            <tr key={i}>
              {r.map((v, k) => (
                <td key={k} className={v === null ? 'null' : typeof v === 'number' ? 'num' : a.cols[k] === 'plan' ? 'plan' : ''}>
                  {v === null ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 1e4) / 1e4) : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span>
        {a.rows.length} {a.rows.length === 1 ? 'row' : 'rows'}
      </span>
    </div>
  );
}

/** Runs JavaScript in a worker, so that an endless loop cannot take the app with it. */
function runJs(code: string): Promise<{ out: string; bad: boolean }> {
  return new Promise((done) => {
    const text = `const say=(...a)=>postMessage({s:a.map(x=>typeof x==='string'?x:x instanceof Error?String(x):x===undefined?'undefined':typeof x==='function'?String(x):JSON.stringify(x)).join(' ')});console.log=say;console.info=say;console.warn=say;console.error=say;(async()=>{try{${code}\n}catch(e){postMessage({e:String(e)})}setTimeout(()=>postMessage({end:1}),30)})();`;
    let worker: Worker;
    const lines: string[] = [];
    let bad = false;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
    const stop = (more?: string) => {
      worker.terminate();
      URL.revokeObjectURL(url);
      clearTimeout(clock);
      if (more) (lines.push(more), (bad = true));
      done({ out: lines.slice(0, 60).join('\n'), bad });
    };
    const clock = setTimeout(() => stop('It never stops.'), 3000);
    worker = new Worker(url);
    let quiet: ReturnType<typeof setTimeout> | undefined;
    worker.onmessage = ({ data }: MessageEvent<{ s?: string; e?: string; end?: number }>) => {
      if (data.s !== undefined) lines.push(data.s);
      if (data.e) (lines.push(data.e), (bad = true));
      // Things that come later, like timers, still get their second.
      if (data.end) quiet ??= setTimeout(() => stop(), 1200);
      if (lines.length > 200) stop('And so on.');
    };
    worker.onerror = (e) => stop(e.message);
  });
}

const NONE: Served = {};
export function Try({ kind, code, db, task, app, s = NONE }: { kind: 'sql' | 'js' | 'html' | 'react' | 'serve'; code: string; db?: string; task: string; app?: App; s?: Served }) {
  const [text, setText] = useState(code);
  const [ran, setRan] = useState<{ n: number; code: string; js?: { out: string; bad: boolean } } | null>(null);
  const run = async () => {
    play('pop');
    const n = (ran?.n ?? 0) + 1;
    setRan({ n, code: text, js: kind === 'js' ? await runJs(text) : undefined });
  };
  const typed = useMemo(() => ({ ...app, code: ran?.code ?? '' }), [app, ran]);
  return (
    <figure className="try">
      <figcaption>
        <b>Try it</b>
        <Rich t={task} />
      </figcaption>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={Math.min(14, text.split('\n').length + 1)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" aria-label="Your code" />
      <div className="row2">
        <Button kind="blue" icon="play" onClick={() => void run()}>
          Run it
        </Button>
        {text !== code && (
          <button type="button" className="again" onClick={() => (play('tap'), setText(code), setRan(null))}>
            <Icon n="turn" s={17} />
            Start over
          </button>
        )}
      </div>
      {ran && kind === 'sql' && <Result key={ran.n} live db={db!} q={ran.code} />}
      {ran?.js && (
        <div key={ran.n} className={`out live${ran.js.bad ? ' bad' : ''}`} style={{ '--lines': ran.js.out.split('\n').length } as React.CSSProperties}>
          <span>{ran.js.bad ? 'It stops with an error' : 'It prints'}</span>
          <pre>{ran.js.out || '(nothing)'}</pre>
        </div>
      )}
      {ran && kind === 'html' && <Preview key={ran.n} html={ran.code} />}
      {ran && kind === 'react' && <ReactBox key={ran.n} live app={typed} />}
      {ran && kind === 'serve' && <ServeBox key={ran.n} code={ran.code} s={s} />}
    </figure>
  );
}
