/** All pages of a subject at once. Only for checking them, not part of the app: npm run check:look */
import { createRoot } from 'react-dom/client';
import { COURSES, load } from '../../src/content/courses.ts';
import { best, seeded } from '../../src/content/judge.ts';
import { forLang, note, type Block, type Page, type Task } from '../../src/content/types.ts';
import { head } from '../../src/content/words.ts';
import { change, getSave, type Real } from '../../src/state/save.ts';
import { Blocks } from '../../src/ui/Blocks.tsx';
import { Rich, Says } from '../../src/ui/bits.tsx';
import { TaskView } from '../../src/ui/Tasks.tsx';
import '../../src/ui/theme.css';

const q = new URLSearchParams(location.search);
const lang = (q.get('lang') ?? 'java') as Real;
const W = Number(q.get('w') ?? 360);
await load();
change(() => ({ lang, sound: false, music: false }));
document.documentElement.dataset.theme = q.get('night') ? 'night' : 'day';
/** ?toys=mm shows the things to play with of one file, each on a page of its own. */
const toys = q.get('toys') && ((await import.meta.glob('../../src/content/toys/*.ts')[`../../src/content/toys/${q.get('toys')}.ts`]!()) as Record<string, unknown>);
const c = COURSES.get(q.get('c') ?? 'itc')!;
const only = q.get('only')?.split(',');
const items: { id: string; at: number; page: Page }[] = [];
for (const k of c.classes) {
  k.pages.forEach((page, at) => items.push({ id: k.id, at: at + 1, page }));
  if (q.get('quiz')) (k.quiz ?? []).forEach((x, at) => items.push({ id: `${k.id} quiz`, at: at + 1, page: typeof x === 'function' ? x(seeded(at + 3)) : x }));
}
for (const t of c.tests) t.pages?.forEach((page, at) => items.push({ id: t.id, at: at + 1, page }));
if (toys) items.splice(0, items.length, ...Object.entries(toys).filter(([, x]) => (x as Block | null)?.b === 'toy').map(([id, x]) => ({ id, at: 1, page: note(id, x as Block) })));
/** ?only=sad4,sad9:1 shows one class or one page, ?notes=1 only what is explained and drawn. */
const list = items.filter((x) => (!only || only.some((o) => x.id === o || x.id === `${o} quiz` || `${x.id}:${x.at}` === o)) && (!q.get('notes') || x.page.t === 'note' || (x.page as { show?: unknown[] }).show?.length));
function One({ page, id, at }: { page: Page; id: string; at: number }) {
  const p = forLang(page, getSave().lang);
  return (
    <div className="cell" data-name={`${id} ${at}`} style={{ width: W }}>
      <small>
        {id}, {at}
      </small>
      <section className={`sheet ${id.includes('-') ? 'lab' : 'binder'}`}>
        {p.t === 'note' ? (
          <>
            <h2>{head(p.title, lang)}</h2>
            <Blocks blocks={p.blocks} />
          </>
        ) : (
          <TaskView task={p as Task} a={best(p as Task, lang)} set={() => undefined} state="shown" />
        )}
      </section>
      {p.t !== 'note' && (
        <Says mood="proud">
          <p>
            <Rich t={(p as Task).why} />
          </p>
        </Says>
      )}
    </div>
  );
}
const style = document.createElement('style');
style.textContent = `html,body,#root{height:auto;max-width:none;overflow:visible}#root{display:flex;flex-flow:column wrap;height:${q.get('h') ?? 2400}px;width:max-content;gap:10px 12px;padding:10px;align-content:flex-start}.cell{padding:0 12px;box-sizing:border-box}.cell>small{color:#fff;background:#0008;padding:0 6px}*,*::before,*::after{animation-duration:.01s!important;animation-delay:0s!important}.binder strong{background-size:100% 100%!important}`;
document.head.append(style);
createRoot(document.getElementById('root')!).render(<>{list.map((x, i) => <One key={i} {...x} />)}</>);
setTimeout(() => (document.body.dataset.ready = '1'), 1200);
