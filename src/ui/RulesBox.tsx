/** The rules of Firestore, and people who knock at the door. Below each one stands whether he may come in, and which line has decided. */
import { useEffect, useMemo, useState } from 'react';
import { knock, rulesOf, type Door } from '../cloud/door.ts';
import { Icon } from './bits.tsx';
import { soft } from '../serve/fill.ts';
import { play } from './sound.ts';

const say = (t: string) => {
  const [, who = '', method = '', path = '', rest = ''] = /^(\S+)\s+(\S+)\s+(\S+)\s*([\s\S]*)$/.exec(t) ?? [];
  return (
    <>
      <em>{who}</em> <b>{method}</b> {path} {rest && <i>{soft(rest)}</i>}
    </>
  );
};
interface Box {
  code: string;
  door: Door;
  /** What should come out. */
  want?: [ask: string, answer: string][];
  onWant?: (ok: boolean) => void;
}
export function RulesBox({ code, door, want, onWant }: Box) {
  const asks = useMemo(() => want?.map(([t]) => t) ?? door.asks ?? [], [want, door]);
  const [own, setOwn] = useState<string[]>([]);
  const [text, setText] = useState<string | null>(null);
  const [look, setLook] = useState<number | null>(null);
  const read = useMemo(() => rulesOf(code), [code]);
  const all = [...asks, ...own];
  const said = 'rules' in read ? all.map((t) => {
    try {
      return knock(read.rules, door, t);
    } catch (e) {
      return { ok: false, why: (e as Error).message };
    }
  }) : [];
  const good = want && 'rules' in read && want.every(([, a], i) => said[i]!.ok === (a === 'yes'));
  useEffect(() => {
    if (want) onWant?.(!!good);
  }, [want, good, onWant]);
  const people = ['nobody', ...new Set([...(door.users ?? []).map((u) => u.uid), ...asks.map((t) => t.split(' ')[0]!)].filter((x) => x !== 'nobody'))];
  if ('line' in read)
    return (
      <figure className="serve door">
        <figcaption>
          <i className="off" />
          <span>The rules cannot be read</span>
        </figcaption>
        <div className="weblog alone">
          <pre className="error">
            Line {read.line}: {read.why}
          </pre>
        </div>
      </figure>
    );
  return (
    <figure className="serve door">
      <figcaption>
        <i className="up" />
        <span>In front of the door</span>
      </figcaption>
      <div className="asks">
        {all.map((t, i) => {
          const v = said[i]!;
          const wrong = want?.[i] && v.ok !== (want[i][1] === 'yes');
          return (
            <button key={i} type="button" aria-expanded={look === i} className={`${v.ok ? 'may' : 'may not'}${want?.[i] ? (wrong ? ' no' : ' ok') : ''}`} onClick={() => (play('tap'), setLook(look === i ? null : i))}>
              <span>{say(t)}</span>
              <strong>
                <Icon n={v.ok ? 'check' : 'close'} s={15} />
                {v.ok ? 'allowed' : 'denied'}
                {wrong && <u>{want[i]![1] === 'yes' ? 'should be allowed' : 'should be denied'}</u>}
              </strong>
              {look === i && <small>{v.why}</small>}
            </button>
          );
        })}
      </div>
      {!want && (
        <button type="button" className="own" aria-expanded={text !== null} onClick={() => (play('tap'), setText(text === null ? `${people[1] ?? 'nobody'} ${asks[0]?.split(' ').slice(1).join(' ') ?? 'get games/g1'}` : null))}>
          {text === null ? 'Knock yourself' : 'Close'}
        </button>
      )}
      {text !== null && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            play('tap');
            setOwn([...own, text].slice(-5));
            setLook(asks.length + Math.min(own.length, 4));
          }}
        >
          <textarea value={text} rows={3} onChange={(e) => setText(e.target.value)} aria-label="Who does what: joy create posts/p1, and then the data" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          <button type="submit">Knock</button>
        </form>
      )}
    </figure>
  );
}
