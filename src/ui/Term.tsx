/** A command line in a lesson. It really answers, and the list below it says what is still missing. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { placeOf, type Session } from '../content/types.ts';
import { kept, linesOf, machine, play as replay, typed, type Dots, type Exercise, type Said } from '../lang/term.ts';
import { SAVED, STOP } from '../lang/unix/index.ts';
import { tint } from '../lang/unix/tint.ts';
import { tint as tintWin } from '../lang/win/tint.ts';
import { Icon, options, Rich } from './bits.tsx';
import { play } from './sound.ts';

/** Tables: the long form of `ls`, a line of headings in capital letters, `free`. */
const isTable = (l: string[]): boolean => l.length > 1 && (/^( *%?[A-Z][A-Z%/+-]*){3,}( [A-Z][a-z]+ on)?$/.test(l[0]!.replace(/ (Used|Avail|Size|Use%|Inodes|IUsed|IFree|IUse%|RM|RO)(?=\s|$)/g, ' X').replace('Filesystem', 'X').trimEnd()) || /^ +total +used/.test(l[0]!) || l.every((x) => /^(total \S+|[-dlbc][rwxsStT-]{9} .*)$/.test(x)));
/** How many letters have to fit in one line. Tables shrink until they fit, or one can push them. Long sentences may wrap. */
function wide(out: string, kind: Exercise['kind']): { n: number; push: boolean } {
  const l = out.trimEnd().split('\n').map((x) => x.trimEnd());
  // Documents are broken into short lines already.
  if (kind === 'mongo') return { n: Math.max(24, Math.min(34, ...[Math.max(...l.map((x) => x.length))])), push: false };
  // PowerShell cuts its tables at 50 letters. Its complaints may wrap.
  if (kind === 'win') return { n: Math.max(20, ...l.map((x) => x.length).filter((k) => k <= 50)), push: false };
  const table = isTable(l);
  const n = Math.max(...l.map((x) => x.length));
  if (table) return { n: n > 50 ? 44 : Math.max(20, n), push: n > 50 };
  return { n: Math.max(20, ...l.map((x) => x.length).filter((k) => k <= 42)), push: false };
}

/** What has been typed, and what came back. */
function Log({ log, kind }: { log: Said[]; kind: Exercise['kind'] }) {
  const colors = kind === 'win' ? tintWin : tint;
  // `clear` ends with a form feed: everything before it is gone.
  const from = log.reduce((k, l, i) => (l.out.includes('\f') ? i : k), -1);
  return log.slice(from < 0 ? 0 : from).map((l, i) => {
    const out = l.out.slice(l.out.lastIndexOf('\f') + 1);
    const { n, push } = wide(out, kind);
    const style = { '--n': n } as CSSProperties;
    return (
      <div key={i}>
        {!l.line.startsWith(SAVED) && !(i === 0 && from >= 0) && (
          <p>
            <span>{l.prompt}</span>
            <wbr />
            {l.line === STOP ? '^C' : kind === 'mongo' || /^>+ $/.test(l.prompt) ? <i>{l.line}</i> : options(l.line)}
          </p>
        )}
        {out &&
          (kind === 'linux' || kind === 'win' ? (
            <pre style={style} className={push ? 'push' : ''}>
              {colors(out).map((bits, k) => (
                <div key={k}>{bits.length ? bits.map(([c, t], j) => (c ? <b key={j} className={c} children={t} /> : t)) : '\n'}</div>
              ))}
            </pre>
          ) : (
            <pre className={/^(\s*\^\n)?% |^(Syntax|Type|Reference|Mongo\w*)Error/.test(out) ? 'bad' : ''} style={style}>
              {out}
            </pre>
          ))}
      </div>
    );
  });
}

/** The commits as a picture: the newest on top, a lane for every branch. */
function Commits({ list }: { list: Dots[] | undefined }) {
  if (!list) return null;
  const at = new Map<string, [lane: number, row: number]>();
  const lanes: (string | null)[] = [];
  const free = () => {
    const i = lanes.indexOf(null);
    return i < 0 ? lanes.push(null) - 1 : i;
  };
  list.forEach((c, row) => {
    let i = lanes.indexOf(c.sha);
    if (i < 0) i = free();
    at.set(c.sha, [i, row]);
    lanes[i] = null;
    c.parents.forEach((p, k) => {
      if (lanes.includes(p)) return;
      lanes[k === 0 ? i : free()] = p;
    });
  });
  const n = Math.max(1, lanes.length);
  // Names get a line of their own, so that the message has room on a phone.
  const tall = list.map((c) => (c.names.length ? 50 : 32));
  const top = tall.map((_, i) => tall.slice(0, i).reduce((a, b) => a + b, 0));
  const all = tall.reduce((a, b) => a + b, 0);
  const W = 17;
  const x = (i: number) => 11 + i * W;
  const y = (r: number) => top[r]! + tall[r]! / 2;
  const color = (i: number) => ['var(--draw-blue)', 'var(--draw-red)', 'var(--gold-2)', 'var(--ok)'][i % 4]!;
  return (
    <div className="commits" aria-label="Commits, the newest first">
      {list.length === 0 && <p>No commits yet</p>}
      <svg width={n * W + 6} height={all} aria-hidden="true">
        {list.flatMap((c, row) =>
          c.parents.map((p, k) => {
            const [a] = at.get(c.sha)!;
            const to = at.get(p);
            if (!to) return <path key={c.sha + p} d={`M${x(a)} ${y(row)}V${all}`} stroke={color(a)} strokeDasharray="3 4" />;
            const [b, r] = to;
            // A branch leaves its parent, a merge comes back: the bend is at the end or at the beginning.
            const d = a === b ? `V${y(r)}` : k === 0 ? `V${y(r) - 26}Q${x(a)} ${y(r)} ${x(b)} ${y(r)}` : `Q${x(b)} ${y(row)} ${x(b)} ${y(row) + 26}V${y(r)}`;
            return <path key={c.sha + p} d={`M${x(a)} ${y(row)}${d}`} stroke={color(Math.max(a, b))} />;
          }),
        )}
        {list.map((c) => {
          const [i, r] = at.get(c.sha)!;
          return <circle key={c.sha} cx={x(i)} cy={y(r)} r={c.here ? 7.5 : 5.5} fill={c.here ? 'var(--gold)' : color(i)} stroke={c.here ? 'var(--ink)' : 'var(--paper)'} />;
        })}
      </svg>
      <ol>
        {list.map((c, r) => (
          <li key={c.sha} style={{ height: tall[r] }}>
            {c.names.map((t) => (
              <b key={t} className={t.startsWith('HEAD') ? 'head' : t.startsWith('tag: ') ? 'tag' : t.includes('/') && /^(origin|upstream|hub)\//.test(t) ? 'far' : ''}>
                {t.replace('HEAD -> ', '').replace('tag: ', '')}
              </b>
            ))}
            {!!c.names.length && c.names.join('').length < 18 && <code>{c.sha}</code>}
            {c.names.length > 0 && <hr />}
            <span>{c.msg}</span>
            {(!c.names.length || c.names.join('').length > 17) && <code>{c.sha}</code>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A small editor, for `nano` and for the messages of Git. */
function Editor({ path, text, save, close }: { path: string; text: string; save: (t: string) => void; close: () => void }) {
  const [now, set] = useState(text);
  return (
    <div className="nano">
      <b>{path}</b>
      <textarea value={now} onChange={(e) => set(e.target.value)} rows={Math.min(14, Math.max(5, now.split('\n').length + 1))} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} aria-label={`Text of ${path}`} />
      <div>
        <button type="button" onClick={close}>
          Close
        </button>
        <button type="button" className="go" onClick={() => save(now)}>
          Save
        </button>
      </div>
    </div>
  );
}
/** Letters that are hard to find on the keyboard of a phone. */
const RARE = ['-', '/', '.', '"', '~', '|', '>', '*', '$', '&', "'", '{', '}'];
const RARE_MONGO = ['{', '}', '(', ')', '[', ']', '$', ':', ',', "'", '.', '_', '-', '/'];
const RARE_WIN = ['-', '|', '$', '_', '.', '{', '}', '(', ')', '"', "'", '\\', '*', '@', '=', ';'];

export function Term({ x, lines, set, over = false, help = 0, onHelp }: { x: Exercise; lines: string[]; set: (lines: string[]) => void; /** Nothing can be typed anymore. */ over?: boolean; help?: number; onHelp?: (n: number) => void }) {
  const { m, log, done } = useMemo(() => replay(x, lines), [x, lines]);
  const [text, setText] = useState('');
  const [back, setBack] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const count = done.filter(Boolean).length;
  const had = useRef(count);
  useEffect(() => {
    if (count > had.current) play('good');
    had.current = count;
  }, [count]);
  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);
  const linux = x.kind === 'linux' || x.kind === 'win' || x.kind === 'mongo';
  const old = lines.filter((l) => l.trim() && !l.startsWith(SAVED) && l !== STOP && (linux || !l.endsWith('?')));
  // Closed without saving: until the next line, the editor stays away.
  const [shut, setShut] = useState(-1);
  const file = over || shut === lines.length ? undefined : m.open;
  const enter = (line: string) => {
    play('tap');
    set([...lines, line].slice(-300));
    setBack(0);
  };
  /** It waits for the rest of something: the end of a text after <<, or a quote that is still open. */
  const more = /^(>+|\.\.\.) $/.test(m.small ?? m.prompt);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    enter(text);
    setText('');
  };
  const key = (f: () => void) => () => {
    f();
    field.current?.focus();
  };
  const way = useMemo(() => linesOf(x.way), [x]);
  const stay = useMemo(() => kept(x), [x]);
  return (
    <div className="console">
      <div className="tty" ref={screen} onClick={() => !over && !getSelection()?.toString() && field.current?.focus()}>
        <Log log={log} kind={x.kind} />
        {!over && !file && (
          <form onSubmit={submit}>
            <label>
              <span>{m.small ?? m.prompt}</span>
              <input
                ref={field}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') (e.preventDefault(), setText(m.tab(text)));
                  if (e.key === 'ArrowUp' && old.length > back) (e.preventDefault(), setBack(back + 1), setText(old[old.length - 1 - back]!));
                }}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="send"
                aria-label="Command"
              />
            </label>
          </form>
        )}
      </div>
      {file && <Editor key={`${lines.length} ${file.path}`} path={file.path} text={file.text} save={(t) => enter(SAVED + t)} close={() => setShut(lines.length)} />}
      {!over && !file && linux && (
        <div className="rare">
          {(x.kind === 'win' ? RARE_WIN : x.kind === 'mongo' ? RARE_MONGO : RARE).map((c) => (
            <button
              key={c}
              type="button"
              tabIndex={-1}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                const el = field.current!;
                const at = el.selectionStart ?? text.length;
                setText(text.slice(0, at) + c + text.slice(el.selectionEnd ?? at));
                el.focus();
                requestAnimationFrame(() => el.setSelectionRange(at + 1, at + 1));
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {!over && !file && (
        <div className="keys">
          {!linux && (
            <button type="button" onClick={key(() => enter(`${text}?`))} aria-label="What can come next?">
              ?
            </button>
          )}
          {more && (
            <button type="button" onClick={key(() => (enter(STOP), setText('')))} aria-label="Control and C: forget this command">
              Ctrl C
            </button>
          )}
          <button type="button" onClick={key(() => setText(m.tab(text)))}>
            Tab
          </button>
          <button type="button" disabled={old.length <= back} onClick={key(() => (setBack(back + 1), setText(old[old.length - 1 - back]!)))} aria-label="The command before">
            ↑
          </button>
          <button type="button" className="go" onClick={key(() => (enter(text), setText('')))}>
            Enter
          </button>
        </div>
      )}
      {x.graph && <Commits list={m.dots?.()} />}
      {x.goals.length > 0 && (
        <ul className="goals">
          {[false, true].flatMap((k) =>
            x.goals.flatMap(([t], i) =>
              stay[i] !== k
                ? []
                : [
                    <li key={t} className={`${done[i] ? 'on' : ''}${k ? ' stay' : ''}`}>
                      <i>{done[i] && <Icon n="check" s={16} />}</i>
                      <span>
                        <Rich t={t} />
                      </span>
                    </li>,
                  ],
            ),
          )}
        </ul>
      )}
      {help > 0 && !over && (
        <div className="way">
          <b>One way to do it</b>
          {way.slice(0, help).map((l, i) => (
            <button key={i} type="button" onClick={key(() => setText(l))}>
              {l}
            </button>
          ))}
        </div>
      )}
      {!over && (
        <div className="row2">
          {onHelp && help < way.length && count < done.length ? (
            <button type="button" className="again" onClick={() => (play('pop'), onHelp(help + 1))}>
              {help ? 'Show the next line' : 'I am stuck'}
            </button>
          ) : (
            <i />
          )}
          {lines.length > 0 && (
            <button type="button" className="again" onClick={() => (play('tap'), set([]), setText(''))}>
              <Icon n="turn" s={17} />
              Start over
            </button>
          )}
        </div>
      )}
    </div>
  );
}
/** Only to look around, without a mark. */
export function FreeTerm({ task, x }: { task: string; x: Exercise }) {
  const [lines, set] = useState<string[]>([]);
  const [help, setHelp] = useState(0);
  return (
    <figure className="try">
      <figcaption>
        <b>Try it</b>
        <Rich t={task} />
      </figcaption>
      <Term x={x} lines={lines} set={set} help={help} onHelp={x.way.trim() ? setHelp : undefined} />
    </figure>
  );
}
/** Only what comes back in the end. */
export function Reply({ lines, x }: { lines: string; x: Session }) {
  const out = useMemo(() => typed(machine(placeOf(x)), linesOf(lines)).at(-1)?.out ?? '', [lines, x]);
  return (
    <figure className="console still">
      <div className="tty">
        <pre className={/^(Syntax|Type|Reference|Mongo\w*)Error/.test(out) ? 'bad' : ''} style={{ '--n': wide(out, 'mongo').n } as CSSProperties}>
          {out || '(nothing)'}
        </pre>
      </div>
    </figure>
  );
}
/** A session that has already been typed, to read. */
export function Shell({ lines, x }: { lines: string; x: Session }) {
  const { log, m } = useMemo(() => {
    const k = machine(placeOf(x));
    return { m: k, log: typed(k, linesOf(lines)) };
  }, [lines, x]);
  return (
    <figure className="console still">
      {log.length > 0 && (
        <div className="tty">
          <Log log={log} kind={x.win ? 'win' : x.mongo ? 'mongo' : 'linux'} />
        </div>
      )}
      {x.graph && <Commits list={m.dots?.()} />}
      {x.cap && (
        <figcaption>
          <Rich t={x.cap} />
        </figcaption>
      )}
    </figure>
  );
}
