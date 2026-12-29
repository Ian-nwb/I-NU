/** All kinds of questions. They only show and collect; whether it is right is decided in content/judge.ts. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { outputs, seeded, seedOf, shuffled, wrongSrc, type Answer } from '../content/judge.ts';
import { huntedBy, inApp, type Task } from '../content/types.ts';
import { head, say } from '../content/words.ts';
import type { Tok } from '../lang/print.ts';
import { cut, holed, holedCode, plainLines, put, ran, type Holed, type Ran } from '../lang/variants.ts';
import { bare, servedBy, shorter, soft } from '../serve/fill.ts';
import { useSave } from '../state/save.ts';
import { Icon, Rich } from './bits.tsx';
import { Blocks, Preview } from './Blocks.tsx';
import { Lines, Out, path, Program, Raw, Toks, useCopy } from './Code.tsx';
import { Mend } from './Mend.tsx';
import { ReactBox } from './ReactBox.tsx';
import { RulesBox } from './RulesBox.tsx';
import { ServeBox } from './ServeBox.tsx';
import { play } from './sound.ts';
import { Reply, Term } from './Term.tsx';
import { Result } from './Try.tsx';

export type State = 'open' | 'right' | 'wrong' | 'shown';
interface Props<T extends Task['t'], A extends Answer['k']> {
  task: Task & { t: T };
  a: Answer & { k: A };
  set: (a: Answer) => void;
  state: State;
  exam: boolean;
  seed: number;
  /** Options that were tried and are wrong. */
  crossed: number[];
}

function Options({ n, order, a, set, state, crossed, label }: { n: number; order: number[]; a: number; set: (i: number) => void; state: State; crossed: number[]; label: (i: number) => ReactNode }) {
  const over = state === 'right' || state === 'shown';
  return (
    <div className="options" role="radiogroup" data-n={n}>
      {order.map((i) => {
        const good = over && i === 0;
        const bad = crossed.includes(i) || (state === 'wrong' && a === i);
        return (
          <button key={i} type="button" role="radio" aria-checked={a === i} disabled={over || crossed.includes(i)} className={`opt${a === i ? ' on' : ''}${good ? ' good' : bad ? ' bad' : ''}`} onClick={() => (play('tap'), set(i))}>
            {label(i)}
          </button>
        );
      })}
    </div>
  );
}

function Pick({ task, a, set, state, crossed, seed }: Props<'pick', 'pick'>) {
  const { lang } = useSave();
  const order = useMemo(() => shuffled(task.options.map((_, i) => i), seeded(seed)), [task, seed]);
  return (
    <>
      {task.show && <Blocks blocks={task.show} />}
      <Options n={task.options.length} order={order} a={a.i} set={(i) => set({ k: 'pick', i })} state={state} crossed={crossed} label={(i) => <Rich t={say(task.options[i]!, lang)} />} />
    </>
  );
}
function Output({ task, a, set, state, crossed, seed }: Props<'out', 'pick'>) {
  const { lang } = useSave();
  const all = useMemo(() => outputs(task, lang), [task, lang]);
  const order = useMemo(() => shuffled(all.map((_, i) => i), seeded(seed)), [all, seed]);
  return (
    <>
      <Program src={task.src} out={false} />
      <Options n={all.length} order={order} a={a.i} set={(i) => set({ k: 'pick', i })} state={state} crossed={crossed} label={(i) => <pre className="screen">{all[i] || '(nothing)'}</pre>} />
    </>
  );
}
/** What stands on a page, as the tests see it: [Order] is a button, _Ana_ a field with a text, [x] a checkmark. */
const Page = ({ t }: { t: string }) => (
  <span className="seen">
    {t.split('\n').map((l, i) => (
      <span key={i}>
        {l.split(/(\[[^\]]*\]|_[^_]*_)/).map((p, k) =>
          /^\[( |x)\]$/.test(p) ? (
            <i key={k} className="tick">
              {p === '[x]' ? '✓' : ''}
            </i>
          ) : /^\[.*\]$/.test(p) ? (
            <b key={k} className={p.endsWith('(off)]') ? 'off' : ''}>
              {p.slice(1, -1).replace(' (off)', '')}
            </b>
          ) : /^_.*_$/.test(p) ? (
            <i key={k}>{p.slice(1, -1) || '\u00a0'}</i>
          ) : (
            p
          ),
        )}
      </span>
    ))}
    {!t && '(nothing)'}
  </span>
);
/** The requests that a question is about. */
const Requests = ({ all }: { all: string[] }) => (
  <pre className="requests">
    {all.map((t, i) => (
      <span key={i} className={i === all.length - 1 ? 'last' : ''}>
        {soft(shorter(bare(t)))}
      </span>
    ))}
  </pre>
);
function SaysOut({ task, a, set, state, exam, crossed, seed }: Props<'says', 'pick'>) {
  const order = useMemo(() => shuffled(task.options.map((_, i) => i), seeded(seed)), [task, seed]);
  const app = useMemo(() => task.app && { ...task.app, code: task.code }, [task]);
  return (
    <>
      {task.code && <Raw code={task.code} paint={task.paint} file={app ? (app.name ?? 'App.jsx') : task.hunt ? 'app.js' : task.serve ? (task.serve.name ?? 'server.js') : undefined} />}
      {!!task.serve?.asks?.length && <Requests all={task.serve.asks} />}
      <Options n={task.options.length} order={order} a={a.i} set={(i) => set({ k: 'pick', i })} state={state} crossed={crossed} label={(i) => (app && !task.log ? <Page t={task.options[i]!} /> : <pre className="screen">{(task.serve ? soft(task.options[i]!) : task.options[i]) || '(nothing)'}</pre>)} />
      {app && !exam && (state === 'right' || state === 'shown') && <ReactBox live app={app} />}
      {task.serve && !exam && (state === 'right' || state === 'shown') && <ServeBox code={task.hunt ? huntedBy(task.options[0]!) : task.code} s={task.serve} />}
    </>
  );
}
function Value({ task, a, set, state }: Props<'value', 'text'>) {
  const over = state === 'right' || state === 'shown';
  return (
    <>
      {task.show && <Blocks blocks={task.show} />}
      <label className={`field ${state}`}>
        <span>Your answer</span>
        <input value={a.s} onChange={(e) => set({ k: 'text', s: e.target.value })} readOnly={over} inputMode={task.num ? 'decimal' : 'text'} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
      </label>
    </>
  );
}

const how = (error?: string | null) => (!error ? 'It prints' : error.includes('never') ? 'It hangs' : 'It stops with an error');

/** Code with holes. Tap a hole, then choose what belongs in it. */
function Holes({ h, picks, set, state, exam, seed, file, code = '' }: { h: Holed; picks: (number | null)[]; set: (p: (number | null)[]) => void; state: State; exam: boolean; seed: number; /** A whole file. When it is right, it can be taken along. */ file?: string; code?: string }) {
  const [at, setAt] = useState(0);
  const [copied, copy] = useCopy();
  const over = state === 'right' || state === 'shown';
  const orders = useMemo(() => h.holes.map((x, i) => shuffled(x.options.map((_, k) => k), seeded(seed + i))), [h, seed]);
  const hole = h.holes[at];
  return (
    <>
      <figure className="code">
        <Lines
          lines={h.lines}
          render={(l, n) => {
            const mine = h.holes.map((x, i) => ({ ...x, i })).filter((x) => x.line === n).sort((x, y) => x.from - y.from);
            if (!mine.length) return null;
            const parts: ReactNode[] = [];
            let from = 0;
            for (const x of mine) {
              parts.push(<Toks key={`t${x.i}`} toks={l.toks.slice(from, x.from)} />);
              const p = picks[x.i];
              const wrong = state === 'wrong' && !exam && p !== null && p !== 0;
              // The blanks around it stay outside of the button.
              const inside = x.options[p ?? 0]!.map((t) => t.s).join('');
              if (/^\s/.test(inside)) parts.push(' ');
              parts.push(
                <button key={x.i} type="button" disabled={over} className={`hole${p === null ? ' empty' : ''}${at === x.i && !over ? ' on' : ''}${over ? ' good' : wrong ? ' bad' : ''}`} onClick={() => (play('tap'), setAt(x.i))} aria-label={`Gap ${x.i + 1}`}>
                  {p === null || p === undefined ? `${x.i + 1}` : inside.trim() ? <Toks toks={trim(x.options[p]!)} /> : <em>nothing</em>}
                </button>,
              );
              if (/\S\s+$/.test(inside)) parts.push(' ');
              from = x.from + x.size;
            }
            parts.push(<Toks key="end" toks={l.toks.slice(from)} />);
            return parts;
          }}
        />
        {file && (
          <div className="tools">
            <span>{path(file)}</span>
            {over && !exam && (
              <button type="button" onClick={() => copy(`${code}\n`)}>
                <Icon n={copied ? 'check' : 'copy'} s={15} />
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
        )}
      </figure>
      {!over && hole && (
        <div className="choices">
          <span>{h.holes.length > 1 ? `Gap ${at + 1} of ${h.holes.length}` : 'What belongs in the gap?'}</span>
          <div>
            {orders[at]!.map((k) => (
              <button
                key={k}
                type="button"
                className={`chip${picks[at] === k ? ' on' : ''}`}
                onClick={() => {
                  play('tap');
                  const p = picks.map((x, i) => (i === at ? k : x));
                  set(p);
                  const free = p.indexOf(null);
                  if (free >= 0) setAt(free);
                }}
              >
                {hole.options[k]!.some((t) => t.s.trim()) ? <Toks toks={trim(hole.options[k]!)} /> : <em>nothing</em>}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
/** Blanks at the edges only matter in the code, not on a button. */
const trim = (toks: Tok[]): Tok[] => toks.map((t, i) => ({ ...t, s: i === 0 && i === toks.length - 1 ? t.s.trim() : i === 0 ? t.s.trimStart() : i === toks.length - 1 ? t.s.trimEnd() : t.s }));

function Fill({ task, a, set, state, exam, seed }: Props<'fill', 'holes'>) {
  const { lang } = useSave();
  const h = useMemo(() => holedCode(task.src, lang), [task, lang]);
  const [result, setResult] = useState<Ran | null>(null);
  const full = a.picks.every((p) => p !== null);
  // The student sees what their own version does, right or wrong.
  useEffect(() => {
    if (exam || state === 'open' || !full) return setResult(null);
    setResult(ran(put(cut(task.src), a.picks as number[]), lang));
  }, [state, exam, full, a, task, lang]);
  return (
    <>
      <Holes h={h} picks={a.picks} set={(picks) => set({ k: 'holes', picks })} state={state} exam={exam} seed={seed} />
      {result && <Out live key={a.picks.join()} t={result.error ? `${result.out}${result.error}` : result.out} bad={!!result.error || state === 'wrong'} label={how(result.error)} />}
    </>
  );
}
function FillRaw({ task, a, set, state, exam, seed }: Props<'fillraw', 'holes'>) {
  const h = useMemo(() => holed(task.code, (s) => plainLines(s, task.paint)), [task]);
  const full = !exam && state !== 'open' && a.picks.every((p) => p !== null);
  const app = useMemo(() => (task.app && full ? inApp(task.app, put(cut(task.code), a.picks as number[])) : null), [task, full, a]);
  return (
    <>
      <Holes h={h} picks={a.picks} set={(picks) => set({ k: 'holes', picks })} state={state} exam={exam} seed={seed} file={task.file} code={task.file && put(cut(task.code), []).replaceAll('‖', '|')} />
      {task.out && (state === 'right' || state === 'shown') && <Out live t={task.out} />}
      {task.db && full && <Result live key={a.picks.join()} db={task.db} q={put(cut(task.code), a.picks as number[])} />}
      {task.web && full && <Preview {...pageOf(task, a.picks as number[])} />}
      {app && <ReactBox live key={a.picks.join()} app={app} />}
      {task.serve && full && <Serving key={a.picks.join()} task={task} picks={a.picks as number[]} />}
      {task.door && full && <RulesBox key={a.picks.join()} code={put(cut(task.code), a.picks as number[])} door={task.door} />}
      {task.mongo && full && <Reply key={a.picks.join()} lines={put(cut(task.code), a.picks as number[])} x={{ ...task.mongo, mongo: true }} />}
    </>
  );
}
/** The server with what was chosen. The file with the holes is not always the one that starts. */
function Serving({ task, picks }: { task: Task & { t: 'fillraw' }; picks: number[] }) {
  const { code, s } = useMemo(() => servedBy(task, picks), [task, picks]);
  return <ServeBox live code={code} s={s} />;
}

/** The page that comes out of it, with whatever was chosen, right or wrong. */
function pageOf(task: Task & { t: 'fillraw' }, picks: number[]): { html: string; css?: string; js?: string; h?: number } {
  const code = put(cut(task.code), picks);
  const { html = '', css, h } = task.web!;
  return task.paint === 'html' ? { html: code, css, h } : task.paint === 'css' ? { html, css: `${css ?? ''}\n${code}`, h } : { html, css, js: code, h };
}

function Bug({ task, a, set, state, exam, seed, crossed }: Props<'bug', 'bug'>) {
  const { lang } = useSave();
  const [miss, setMiss] = useState<number[]>([]);
  const { h, said } = useMemo(() => {
    const wrong = ran(wrongSrc(task.src), lang);
    return { h: holedCode(task.src, lang), said: wrong };
  }, [task, lang]);
  const hole = h.holes[0]!;
  const over = state === 'right' || state === 'shown';
  const line = (k: number) => {
    const l = h.lines[hole.line]!;
    return { ind: l.ind, toks: [...l.toks.slice(0, hole.from), ...hole.options[k]!, ...l.toks.slice(hole.from + hole.size)] };
  };
  const now = over ? 0 : 1;
  const lines = h.lines.map((l, n) => (n === hole.line ? line(now) : l));
  const found = exam || over || a.line === hole.line;
  const order = useMemo(() => shuffled(hole.options.map((_, k) => k).filter((k) => k !== 1), seeded(seed)), [hole, seed]);
  return (
    <>
      <figure className="code">
        <Lines
          lines={lines}
          cls={(n) => (n === hole.line && found && !exam ? (over ? 'good' : 'on') : miss.includes(n) ? 'fine' : '')}
          onLine={
            found
              ? undefined
              : (n) => {
                  if (!lines[n]!.toks.length) return;
                  if (n === hole.line) (play('good'), set({ ...a, line: n }));
                  else (play('bad'), setMiss([...miss, n]));
                }
          }
        />
        {!over && <Out t={said.error ? `${said.out}${said.error}` : said.out} label={how(said.error)} bad />}
      </figure>
      {!found && <p className="hint">{miss.length ? 'That line is fine. Keep looking.' : 'Tap the line with the mistake.'}</p>}
      {found && !over && (
        <>
          <p className="hint">{exam ? 'Which line repairs it?' : 'Found it. What should it be?'}</p>
          <Options n={order.length} order={order} a={a.fix ?? -1} set={(fix) => set({ k: 'bug', line: hole.line, fix })} state={state} crossed={crossed} label={(k) => <span className="oneline"><Toks toks={line(k).toks} /></span>} />
        </>
      )}
      {over && <Out live t={ran(put(cut(task.src), []), lang).out} label="Now it prints" />}
    </>
  );
}

function Order({ task, a, set, state, seed }: Props<'order', 'order'>) {
  const pool = useMemo(() => {
    const r = seeded(seed);
    let p = shuffled(task.items.map((_, i) => i), r);
    // Already in order would be no question.
    while (p.every((x, i) => x === i)) p = shuffled(p, r);
    return p;
  }, [task, seed]);
  const over = state === 'right' || state === 'shown';
  return (
    <>
      <ol className="chosen">
        {task.items.map((_, n) => {
          const x = a.at[n];
          const bad = state === 'wrong' && x !== undefined && x !== n;
          return (
            <li key={n} className={x === undefined ? 'empty' : bad ? 'bad' : over ? 'good' : ''}>
              {x === undefined ? (
                <span>&nbsp;</span>
              ) : (
                <button type="button" disabled={over} onClick={() => (play('tap'), set({ k: 'order', at: a.at.filter((y) => y !== x) }))}>
                  <span>
                    <Rich t={task.items[x]!} />
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {!over && (
        <div className="pool">
          {pool
            .filter((i) => !a.at.includes(i))
            .map((i) => (
              <button key={i} type="button" className="chip" onClick={() => (play('tap'), set({ k: 'order', at: [...a.at, i] }))}>
                <span>
                  <Rich t={task.items[i]!} />
                </span>
              </button>
            ))}
        </div>
      )}
    </>
  );
}
function Sort({ task, a, set, state, seed }: Props<'sort', 'sort'>) {
  const items = useMemo(() => shuffled(task.bins.flatMap(([, x]) => x), seeded(seed)), [task, seed]);
  const over = state === 'right' || state === 'shown';
  const home = (x: string) => task.bins.findIndex(([, l]) => l.includes(x));
  return (
    <>
      {task.code && <Raw code={task.code} paint="rules" file="firestore.rules" />}
      <div className="sort">
        {items.map((x) => {
          const mine = a.bin[x];
          const cls = over ? 'good' : state === 'wrong' && mine !== undefined && mine !== home(x) ? 'bad' : '';
          return (
            <div key={x} className={cls} role="radiogroup" aria-label={x}>
              <p>
                <Rich t={x} />
              </p>
              <div>
                {task.bins.map(([name], b) => (
                  <button key={name} type="button" role="radio" aria-checked={mine === b} disabled={over} className={mine === b ? 'on' : ''} onClick={() => (play('tap'), set({ k: 'sort', bin: { ...a.bin, [x]: b } }))}>
                    <Rich t={name} />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
function Match({ task, a, set, state, seed }: Props<'match', 'match'>) {
  const [at, setAt] = useState(0);
  const right = useMemo(() => shuffled(task.pairs.map((_, i) => i), seeded(seed)), [task, seed]);
  const over = state === 'right' || state === 'shown';
  const letter = (i: number) => 'ABCDEFG'[i];
  return (
    <div className="match">
      <div>
        {task.pairs.map(([l], i) => {
          const bad = state === 'wrong' && a.to[i] !== null && a.to[i] !== i;
          return (
            <button key={i} type="button" disabled={over} className={`${at === i && !over ? 'on' : ''}${bad ? ' bad' : over ? ' good' : ''}`} onClick={() => (play('tap'), setAt(i))}>
              <b>{letter(i)}</b>
              <span>
                <Rich t={l} />
              </span>
            </button>
          );
        })}
      </div>
      <div>
        {right.map((i) => {
          const from = a.to.indexOf(i);
          return (
            <button
              key={i}
              type="button"
              disabled={over}
              className={from >= 0 ? 'taken' : ''}
              onClick={() => {
                play('tap');
                const to = a.to.map((x, k) => (k === at ? i : x === i ? null : x));
                set({ k: 'match', to });
                const free = to.indexOf(null);
                if (free >= 0) setAt(free);
              }}
            >
              <b>{from >= 0 ? letter(from) : ''}</b>
              <span>
                <Rich t={task.pairs[i]![1]} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Do({ task, a, set, state }: Props<'do', 'typed'>) {
  return <Term x={task.x} lines={a.lines} set={(lines) => set({ ...a, lines })} over={state === 'right' || state === 'shown'} help={a.help} onHelp={(help) => set({ ...a, help })} />;
}

const Write = ({ task, a, set, state }: Props<'mend', 'wrote'>) => <Mend task={task} a={a} set={set} over={state === 'right' || state === 'shown'} />;

const VIEWS = { pick: Pick, out: Output, says: SaysOut, value: Value, fill: Fill, fillraw: FillRaw, bug: Bug, order: Order, sort: Sort, match: Match, do: Do, mend: Write } as unknown as Record<Task['t'], (p: Props<Task['t'], Answer['k']>) => ReactNode>;

export function TaskView({ task, a, set, state = 'open', exam = false, salt = 0, crossed = [] }: { task: Task; a: Answer; set: (a: Answer) => void; state?: State; exam?: boolean; salt?: number; crossed?: number[] }) {
  const View = VIEWS[task.t];
  const { lang } = useSave();
  return (
    <div className={`task ${state}`}>
      <h2>
        <Rich t={head(task.q, lang)} />
      </h2>
      <View task={task} a={a} set={set} state={state} exam={exam} seed={seedOf(task.q + task.why) + salt} crossed={crossed} />
    </div>
  );
}
