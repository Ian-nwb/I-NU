import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { COURSES, itemOf, OPEN, TAUGHT } from '../content/courses.ts';
import { SUBJECT, SUBJECTS, TERMS, type Subject } from '../content/curriculum.ts';
import type { Course } from '../content/types.ts';
import { head, say } from '../content/words.ts';
import { done, grade, next, open, PASS, pct, points, progress, remark, seen } from '../state/grades.ts';
import { useSave } from '../state/save.ts';
import { portrait } from '../three/studio.ts';
import { useBack } from './back.ts';
import { Bar, Button, Icon, Inu, Meter, Rich, type IconName } from './bits.tsx';
import { Papers } from './Certificate.tsx';
import { Program } from './Code.tsx';
import { colorOf, iconOf, paperOf } from './covers.ts';
import { play } from './sound.ts';

/** The front of a notebook. */
export function Cover({ s, n = 0, onOpen }: { s: Subject; n?: number; onOpen: (el: HTMLElement) => void }) {
  const save = useSave();
  const course = COURSES.get(s.id);
  const talk = s.id === 'cap';
  const g = course ? grade(save, course) : null;
  const far = course ? progress(save, course) : 0;
  const status = talk ? 'Talk to Ian' : !course ? 'Soon' : g!.final !== null ? remark(g!.final) : far ? `${Math.round(far * 100)}%` : 'New';
  return (
    <button
      type="button"
      className={`notebook${course || talk ? '' : ' soon'}${save.at === s.id && far && far < 1 ? ' at' : ''}`}
      style={{ ...paperOf(s.id), '--n': n, '--tilt': `${((s.id.charCodeAt(0) * 7 + s.id.charCodeAt(2) * 3) % 5) * 0.55 - 1.1}deg` } as React.CSSProperties}
      onClick={(e) => onOpen(e.currentTarget)}
      aria-label={`${s.title}, ${status}`}
    >
      <i className="spiral" aria-hidden="true" />
      <span className="label">
        <b>{s.title}</b>
      </span>
      <svg className="sign" viewBox="0 0 24 24" aria-hidden="true">
        <path d={iconOf(s.id)} />
      </svg>
      {g?.final != null ? <span className={`seal ${g.final >= PASS ? 'ok' : 'no'}`}>{points(g.final)}</span> : <em>{status}</em>}
      {far > 0 && far < 1 && <span className="far" style={{ '--far': far } as React.CSSProperties} aria-hidden="true" />}
    </button>
  );
}

export function Classes({ year, setYear, onSubject }: { year: number; setYear: (y: number) => void; onSubject: (id: string, el: HTMLElement) => void }) {
  let n = 0;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    top.current?.scrollTo({ top: 0 });
  }, [year]);
  return (
    <>
      <Bar title="Classes" />
      <div className="years" role="tablist" aria-label="Year">
        {[1, 2, 3, 4].map((y) => (
          <button key={y} type="button" role="tab" className={`y${y}`} aria-selected={y === year} onClick={() => (y !== year && play('page', 1.15), setYear(y))}>
            Year {y}
          </button>
        ))}
      </div>
      <div className="scroll shelf" ref={top} key={year}>
        {[1, 2, 3].map((t) => {
          const list = SUBJECTS.filter((s) => s.year === year && s.term === t);
          if (!list.length) return null;
          return (
            <section key={t} className="term">
              <h2>{TERMS[t - 1]}</h2>
              <div>
                {list.map((s) => (
                  <Cover key={s.id} s={s} n={n++} onOpen={(el) => onSubject(s.id, el)} />
                ))}
              </div>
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
  const course = COURSES.get(id);
  return OPEN.has(id) && course ? <Running s={s} course={course} onClose={onClose} onItem={onItem} /> : <Later s={s} onClose={onClose} />;
}

const Banner = ({ s, children }: { s: Subject; children?: React.ReactNode }) => (
  <header className="banner" style={paperOf(s.id, 0.13)}>
    <svg className="sign" viewBox="0 0 24 24" aria-hidden="true">
      <path d={iconOf(s.id)} />
    </svg>
    {children}
  </header>
);

function Later({ s, onClose }: { s: Subject; onClose: () => void }) {
  const save = useSave();
  return (
    <div className="page subjectpage" style={{ '--cover': colorOf(s.id) } as React.CSSProperties}>
      <Bar title={s.title} onBack={onClose} />
      <div className="scroll">
        <Banner s={s} />
        <section className="sheet binder">
          <h2>{say(s.about, save.lang)}</h2>
          <p>
            Year {s.year}, {TERMS[s.term - 1]!.toLowerCase()}. You work with: <strong>{say(s.tools, save.lang)}</strong>. {s.prof} teaches it.
          </p>
          <h3>The syllabus</h3>
          <ol>
            {s.topics.map((t) => (
              <li key={t}>{say(t, save.lang)}</li>
            ))}
          </ol>
        </section>
        <p className="small center on-desk">{s.prof} is still writing the notes. This subject opens in the next version.</p>
      </div>
    </div>
  );
}

function Running({ s, course, onClose, onItem }: { s: Subject; course: Course; onClose: () => void; onItem: (id: string) => void }) {
  const save = useSave();
  const g = grade(save, course);
  const papers = useContext(Papers);
  const now = next(save, course);
  const here = useRef<HTMLLIElement>(null);
  const far = progress(save, course);
  // Whoever is in the middle of the term wants to see where that is.
  useEffect(() => {
    if (far > 0.12) setTimeout(() => here.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 620);
  }, []);
  let week = 0;
  return (
    <div className="page subjectpage" style={{ '--cover': colorOf(s.id) } as React.CSSProperties}>
      <Bar title={s.title} onBack={onClose} />
      <div className="scroll">
        <Banner s={s}>
          <div className="hello">
            <b>{course.prof.name}</b>
            <p>{say(course.prof.hello, save.lang)}</p>
          </div>
          <img src={portrait(course.prof.look, { w: 300, h: 340, close: 0.98, turn: 0.3 })} alt="" />
        </Banner>
        {g.soFar !== null && (
          <section className="card standing">
            <header>
              <div>
                <h2>{g.final === null ? 'So far' : remark(g.final)}</h2>
                <p>{g.final === null ? remark(g.soFar) : g.final >= PASS ? 'This is your final grade.' : 'Take the exams again. The best try counts.'}</p>
              </div>
              <strong>
                {points(g.soFar)}
                <small>{g.soFar}%</small>
              </strong>
            </header>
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
            {g.final !== null && g.final >= PASS && (
              <Button wide icon="medal" onClick={() => papers(course.id)}>
                Your certificate
              </Button>
            )}
          </section>
        )}
        <ol className="plan">
          {course.plan.map((p) => {
            const it = itemOf(course, p.id);
            const t = p.k === 'test' ? (it as Course['tests'][number]) : null;
            const free = open(save, course, p.id);
            const m = pct(p.k === 'class' ? save.classes[p.id] : save.marks[p.id]);
            if (!t) week++;
            const credited = !t && save.credited.includes(p.id) && !save.classes[p.id];
            const mine = now?.id === p.id;
            return (
              <li key={p.id} ref={mine ? here : undefined} className={`${done(save, p) ? 'done' : ''}${mine ? ' now' : ''}${free ? '' : ' shut'}${t ? ' test' : ''}`}>
                {mine && <Inu size={46} />}
                <button type="button" disabled={!free} onClick={() => (play('tap'), onItem(p.id))}>
                  <span className="n">{done(save, p) ? <Icon n="check" s={20} /> : t ? <Icon n={ICON[t.paper]!} s={19} /> : week}</span>
                  <span className="t">
                    <b>{head(it.title, save.lang)}</b>
                    <small>{!t ? head((it as Course['classes'][number]).goal, save.lang) : free ? head(t.about, save.lang) : 'Opens when the classes before it are done'}</small>
                  </span>
                  <span className="r">{!free ? <Icon n="lock" s={17} /> : credited ? 'Credited' : m !== null ? `${m}%` : save.open[p.id] ? 'Started' : ''}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="small center on-desk">{course.prof.about}</p>
      </div>
    </div>
  );
}

export function Notes({ onItem }: { onItem: (id: string) => void }) {
  const save = useSave();
  const [q, setQ] = useState('');
  const [at, setAt] = useState<string | null>(null);
  const [book, setBook] = useState<string>(() => save.at);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const books = TAUGHT.filter((c) => c.id === save.at || c.classes.some((k) => seen(save, k.id)));
  const list = books.some((c) => c.id === book) ? COURSES.get(book)! : books[0]!;
  /** One long text for every class, only made when somebody searches. */
  const index = useMemo(() => (words.length ? TAUGHT.flatMap((c) => c.classes.map((k) => ({ c, k, text: say([k.title, k.goal, ...k.keys, k.sheet ?? '', ...k.pages.flatMap((p) => (p.t === 'note' ? [p.title, ...p.blocks.flatMap((b) => (b.b === 'p' || b.b === 'key' || b.b === 'careful' ? [b.t] : b.b === 'list' ? b.items : b.b === 'table' ? b.rows.flat() : []))] : []))].join(' '), save.lang).toLowerCase() }))) : []), [!words.length, save.lang]);
  const found = words.length ? index.filter((x) => words.every((w) => x.text.includes(w))).slice(0, 40) : list.classes.map((k) => ({ c: list, k }));
  return (
    <>
      <Bar title="Notes" />
      <div className="scroll">
        <label className="search">
          <Icon n="search" s={19} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search in all subjects" aria-label="Search in all subjects" />
        </label>
        {!words.length && books.length > 1 && (
          <div className="books" role="tablist" aria-label="Subject">
            {books.map((c) => (
              <button key={c.id} type="button" role="tab" aria-selected={c === list} style={paperOf(c.id)} onClick={() => (play('page', 1.2), setBook(c.id), setAt(null))}>
                {SUBJECT.get(c.id)!.title}
              </button>
            ))}
          </div>
        )}
        {!words.length && <h2 className="on-desk title">{SUBJECT.get(list.id)!.title}</h2>}
        {!found.length && <p className="card">Nothing about that. Try one word, like “loop” or “index”.</p>}
        {found.map(({ c, k }) => {
          const on = at === k.id || (words.length > 0 && found.length === 1);
          return (
            <section key={k.id} className={`sheet binder reviewer${on ? ' on' : ''}`}>
              <button type="button" className="head" aria-expanded={on} onClick={() => (play('page', 1.2), setAt(on ? null : k.id))}>
                <span>
                  <b>{head(k.title, save.lang)}</b>
                  <small>
                    {words.length ? `${SUBJECT.get(c.id)!.title}, class` : 'Class'} {c.classes.indexOf(k) + 1}
                    {seen(save, k.id) && ', attended'}
                  </small>
                </span>
                <Icon n="next" s={18} />
              </button>
              {on && (
                <>
                  <ul>
                    {k.keys.map((x) => (
                      <li key={x}>
                        <Rich t={x} />
                      </li>
                    ))}
                  </ul>
                  {k.sheet && <Program src={k.sheet} out />}
                  <Button wide kind="plain" onClick={() => onItem(k.id)}>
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
