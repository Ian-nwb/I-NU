/** The student writes a server by hand. Then it is asked everything that it has to know. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Answer } from '../content/judge.ts';
import type { Task } from '../content/types.ts';
import { servedWith } from '../serve/fill.ts';
import { Button, Icon, Rich } from './bits.tsx';
import { RulesBox } from './RulesBox.tsx';
import { ServeBox, TrapBox } from './ServeBox.tsx';
import { play } from './sound.ts';

/** Hard to find on the keyboard of a phone, and code is full of them. */
const RARE = ['{', '}', '(', ')', '[', ']', "'", '`', '$', ';', ':', '=', '>', '.', '?', '!', '|', '&'];

export function Mend({ task, a, set, over }: { task: Task & { t: 'mend' }; a: Answer & { k: 'wrote' }; set: (a: Answer) => void; over: boolean }) {
  const [ran, setRan] = useState<{ n: number; text: string } | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  // As high as the text, because long lines are broken on a phone.
  useLayoutEffect(() => {
    const fit = () => {
      const el = area.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight + 4}px`;
    };
    fit();
    void document.fonts?.ready.then(fit);
  }, [a.text]);
  // Always the newest answer, because the server needs a moment.
  const now = useRef(a);
  now.current = a;
  const { code, s } = useMemo(() => servedWith(task.s, task.file, ran?.text ?? ''), [task, ran]);
  const done = useMemo(() => (ok: boolean) => ran && now.current.text === ran.text && set({ ...now.current, ok }), [ran, set]);
  const write = (text: string) => set({ ...a, text, ok: false });
  const put = (c: string) => {
    const el = area.current!;
    const [from, to] = [el.selectionStart, el.selectionEnd];
    write(a.text.slice(0, from) + c + a.text.slice(to));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(from + c.length, from + c.length));
  };
  const all = a.help > task.hints.length;
  return (
    <div className="mend">
      <label>
        <span>{task.file ?? task.s.name ?? 'server.js'}</span>
        <textarea ref={area} value={a.text} readOnly={over} onChange={(e) => write(e.target.value)} rows={4} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" aria-label="Your code" />
      </label>
      {!over && (
        <div className="rare">
          {RARE.map((c) => (
            <button key={c} type="button" tabIndex={-1} onPointerDown={(e) => e.preventDefault()} onClick={() => put(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <Button wide kind="blue" icon="play" onClick={() => (play('pop'), setRan({ n: (ran?.n ?? 0) + 1, text: a.text }))}>
        Run it and check
      </Button>
      {ran && (task.trap ? <TrapBox key={ran.n} code={ran.text} s={task.s} trap={task.trap} onWant={done} /> : task.door ? <RulesBox key={ran.n} code={ran.text} door={task.door} want={task.want} onWant={done} /> : <ServeBox key={ran.n} code={code} s={s} want={task.want} onWant={done} />)}
      {!over && a.help > 0 && (
        <ul className="hints">
          {task.hints.slice(0, a.help).map((h) => (
            <li key={h}>
              <Rich t={h} />
            </li>
          ))}
        </ul>
      )}
      {!over && (
        <div className="row2">
          {!a.ok && !all ? (
            <button type="button" className="again" onClick={() => (play('pop'), set({ ...a, help: a.help + 1, ...(a.help === task.hints.length ? { text: task.way } : {}) }))}>
              {a.help === task.hints.length ? 'Write it for me' : a.help ? 'One more hint' : 'I am stuck'}
            </button>
          ) : (
            <i />
          )}
          {a.text !== task.code && (
            <button type="button" className="again" onClick={() => (play('tap'), setRan(null), set({ ...a, text: task.code, ok: false }))}>
              <Icon n="turn" s={17} />
              Start over
            </button>
          )}
        </div>
      )}
    </div>
  );
}
