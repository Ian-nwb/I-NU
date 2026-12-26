import { useMemo, useState } from 'react';
import { OPEN, SUBJECT, SUBJECTS, TERMS, type Subject } from '../content/curriculum.ts';
import { FOP } from '../content/fop/index.ts';
import { head, say } from '../content/words.ts';
import { done, five, four, grade, next, open, PASS, pct, seen } from '../state/grades.ts';
import { useSave } from '../state/save.ts';
import { useBack } from './back.ts';
import { Bar, Button, Icon, Meter, Rich, type IconName } from './bits.tsx';
import { Face } from './Campus.tsx';
import { Program } from './Code.tsx';
import { play } from './sound.ts';

export function Classes({ year, setYear, onSubject }: { year: number; setYear: (y: number) => void; onSubject: (id: string) => void }) {
  const save = useSave();
  const g = grade(save, FOP);
  return (
    <>
      <Bar title="Classes" />
      <div className="tabs years" role="tablist" aria-label="Year">
        {[1, 2, 3, 4].map((y) => (
          <button key={y} type="button" role="tab" aria-selected={y === year} onClick={() => (play('tap'), setYear(y))}>
            Year {y}
          </button>
        ))}
      </div>
      <div className="scroll">
        {[1, 2, 3].map((t) => {
          const list = SUBJECTS.filter((s) => s.year === year && s.term === t);
          return (
            <section key={t} className="term">
              <h2>{TERMS[t - 1]}</h2>
              {list.map((s) => {
                const on = OPEN.has(s.id) || s.id === 'cap';
                return (
                  <button key={s.id} type="button" className={`subject${on ? '' : ' soon'}`} onClick={() => (play('tap'), onSubject(s.id))}>
                    <span>
                      <b>{s.title}</b>
                      <em>{say(s.tools, save.lang)}</em>
                    </span>
                    {s.id === 'fop' ? <strong>{g.soFar === null ? 'Open' : `${g.soFar}%`}</strong> : on ? <strong>Talk</strong> : <i>Soon</i>}
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}

const ICON: Record<string, IconName> = { class: 'book', quarter: 'sheet', pad: 'sheet', lab: 'flask' };

export function SubjectPage({ id, onClose, onItem }: { id: string; onClose: () => void; onItem: (id: string) => void }) {
  const s = SUBJECT.get(id)!;
  useBack(true, onClose);
  return OPEN.has(id) ? <Running s={s} onClose={onClose} onItem={onItem} /> : <Later s={s} onClose={onClose} />;
}

function Later({ s, onClose }: { s: Subject; onClose: () => void }) {
  const save = useSave();
  return (
    <div className="page">
      <Bar title={s.title} onBack={onClose} />
      <div className="scroll">
        <section className="sheet binder">
          <h2>{say(s.about, save.lang)}</h2>
          <p>
            Year {s.year}, {TERMS[s.term - 1]!.toLowerCase()}. You work with: <strong>{say(s.tools, save.lang)}</strong>
            {s.own && ', the language you picked'}. {s.prof} teaches it.
          </p>
          {s.needs.length > 0 && <p>You need to pass first: {s.needs.map((n) => SUBJECT.get(n)!.title).join(', ')}.</p>}
          <h3>The syllabus</h3>
          <ol>
            {s.topics.map((t) => (
              <li key={t}>{say(t, save.lang)}</li>
            ))}
          </ol>
        </section>
        <p className="small center">{s.prof} is still writing the notes. This subject opens in a later version.</p>
      </div>
    </div>
  );
}

function Running({ s, onClose, onItem }: { s: Subject; onClose: () => void; onItem: (id: string) => void }) {
  const save = useSave();
  const g = grade(save, FOP);
  const now = next(save, FOP);
  let week = 0;
  return (
    <div className="page">
      <Bar title={s.title} onBack={onClose} />
      <div className="scroll">
        <section className="card prof">
          <Face who={FOP.prof.who} size={84} />
          <div>
            <b>{FOP.prof.name}</b>
            <p>{FOP.prof.hello}</p>
          </div>
        </section>
        <section className="card standing">
          <header>
            <h2>Your grade</h2>
            {g.soFar !== null && <strong>{g.soFar}%</strong>}
          </header>
          {g.soFar !== null && (
            <p>
              {four(g.soFar)} counting up, {five(g.soFar)} counting down. {g.final === null ? 'So far.' : g.final >= PASS ? 'Final, and passed.' : 'Final. Take the exams again, the best try counts.'}
            </p>
          )}
          <dl>
            {g.parts.map((p) => (
              <div key={p.name}>
                <dt>
                  {p.name} <small>{p.w}%</small>
                </dt>
                <dd>
                  <Meter v={p.pct ?? 0} label={p.name} />
                  <span>{p.pct === null ? `0 of ${p.of}` : `${p.pct}%`}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <ol className="plan">
          {FOP.plan.map((p) => {
            const c = p.k === 'class' ? FOP.classes.find((x) => x.id === p.id)! : null;
            const t = p.k === 'test' ? FOP.tests.find((x) => x.id === p.id)! : null;
            const free = open(save, FOP, p.id);
            const m = pct(c ? save.classes[p.id] : save.marks[p.id]);
            if (c) week++;
            const credited = !!c && save.credited.includes(p.id) && !save.classes[p.id];
            return (
              <li key={p.id} className={`${done(save, p) ? 'done' : ''}${now?.id === p.id ? ' now' : ''}${free ? '' : ' shut'}${t ? ' test' : ''}`}>
                <button type="button" disabled={!free} onClick={() => (play('tap'), onItem(p.id))}>
                  <span className="n">{c ? week : <Icon n={ICON[t!.paper]!} s={19} />}</span>
                  <span className="t">
                    <b>{head((c ?? t)!.title, save.lang)}</b>
                    <small>{c ? head(c.goal, save.lang) : free ? head(t!.about, save.lang) : 'Opens when the classes before it are done'}</small>
                  </span>
                  <span className="r">{!free ? <Icon n="lock" s={17} /> : credited ? 'Credited' : m !== null ? `${m}%` : save.open[p.id] ? 'Started' : ''}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="small center">{FOP.prof.about}</p>
      </div>
    </div>
  );
}

export function Notes({ onItem }: { onItem: (id: string) => void }) {
  const save = useSave();
  const [q, setQ] = useState('');
  const [at, setAt] = useState<string | null>(null);
  const found = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return FOP.classes.filter((c) => {
      const all = say([c.title, c.goal, ...c.keys, c.sheet ?? '', ...c.pages.flatMap((p) => (p.t === 'note' ? [p.title, ...p.blocks.flatMap((b) => (b.b === 'p' || b.b === 'key' || b.b === 'careful' ? [b.t] : b.b === 'list' ? b.items : []))] : []))].join(' '), save.lang).toLowerCase();
      return words.every((w) => all.includes(w));
    });
  }, [q, save.lang]);
  return (
    <>
      <Bar title="Notes" />
      <div className="scroll">
        <label className="search">
          <Icon n="search" s={19} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your notes" aria-label="Search your notes" />
        </label>
        {!found.length && <p className="small center">Nothing about that. Try one word, like “loop” or “index”.</p>}
        {found.map((c) => {
          const on = at === c.id || (q.trim() !== '' && found.length === 1);
          return (
            <section key={c.id} className={`sheet binder reviewer${on ? ' on' : ''}`}>
              <button type="button" className="head" aria-expanded={on} onClick={() => (play('tap'), setAt(on ? null : c.id))}>
                <span>
                  <b>{head(c.title, save.lang)}</b>
                  <small>
                    Week {FOP.classes.indexOf(c) + 1}
                    {seen(save, c.id) && ', attended'}
                  </small>
                </span>
                <Icon n="next" s={18} />
              </button>
              {on && (
                <>
                  <ul>
                    {c.keys.map((k) => (
                      <li key={k}>
                        <Rich t={k} />
                      </li>
                    ))}
                  </ul>
                  {c.sheet && <Program src={c.sheet} out />}
                  <Button wide kind="plain" onClick={() => onItem(c.id)}>
                    Read the whole class
                  </Button>
                </>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
