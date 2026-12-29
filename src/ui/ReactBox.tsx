/** A React app in a browser of its own: the page, and below it the console. What is inside: src/box. */
import { useEffect, useId, useRef, useState } from 'react';
import type { Say, Start } from '../box/boot.ts';
import type { App } from '../content/types.ts';
import { Icon } from './bits.tsx';

/** How the apps look. The lessons do not show it, so that they can talk about React. */
const LOOK = `*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;padding:12px;font:16px/1.4 system-ui,sans-serif;color:#161d33;background:#fff;-webkit-text-size-adjust:100%}
h1{font-size:1.35rem;margin:.5rem 0;line-height:1.2}#root>:first-child{margin-top:0}h2{font-size:1.1rem;margin:.6rem 0 .3rem;line-height:1.2}h3{font-size:1rem;margin:.4rem 0 .2rem}
p{margin:.4rem 0}ul,ol{margin:.4rem 0;padding-left:1.3rem}li{margin:.25rem 0}
button{min-height:40px;padding:0 .8rem;margin:.15rem .3rem .15rem 0;border:0;border-radius:8px;background:#22418f;color:#fff;font:600 1rem system-ui;touch-action:manipulation}
button:disabled{background:#9aa3b8}p button{margin-left:.5rem}li button{min-height:32px;padding:0 .6rem;margin:0 0 0 .4rem;font-size:.9rem}
input:not([type=checkbox],[type=radio]),select,textarea{display:block;width:100%;min-height:40px;margin:.25rem 0 .5rem;padding:.3rem .6rem;border:2px solid #b9c3da;border-radius:8px;font:inherit;color:inherit;background:#fff}
input[type=checkbox],input[type=radio]{width:20px;height:20px;margin:0 .45rem 0 0;vertical-align:-4px;accent-color:#22418f}
:focus-visible{outline:3px solid #f0b429;outline-offset:1px}
a{color:#22418f}nav{display:flex;flex-wrap:wrap;gap:.3rem .9rem;margin:0 0 .6rem;padding:0 0 .5rem;border-bottom:2px solid #e2e7f1}nav a.active{font-weight:700;text-decoration:none}
article,.card{border:2px solid #e2e7f1;border-radius:10px;padding:.5rem .7rem;margin:.4rem 0}
table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:.3rem .4rem;border-bottom:1px solid #d5dceb}
.error,[role=alert]{color:#a3142f;font-weight:600}.muted{color:#5c6680}
.phone{border:3px solid #161d33;border-radius:16px;padding:.4rem .8rem .7rem;margin:0 0 .7rem}.phone:last-child{margin:0}.phone::before{content:attr(aria-label);display:block;margin:0 0 .4rem;color:#5c6680;font-size:.8rem}.phone h1:first-child{margin-top:0}`;

type Kit = { compile: (typeof import('../box/compile.ts'))['compile']; box: string; more?: string };
/** The small Node, for apps that have a server of their own. */
let node: Promise<{ prepare: (typeof import('../serve/compile.ts'))['prepare']; text: string }> | undefined;
let kit: Promise<Kit> | undefined;
let more: Promise<string> | undefined;
/** A text inside of a script may not contain the end of a script. */
const safe = (t: string) => t.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

/** Whose phone is it? */
export const namesOf = (app: App): string[] => Array.from({ length: app.phones ?? 1 }, (_, i) => ((p) => (p ? `The phone of ${p}` : `Phone ${i + 1}`))(app.names?.[i] ?? ((u) => u && (u.name ?? u.uid))(app.cloud?.users?.find((u) => u.uid === app.cloud?.who?.[i]))));
/** The whole page for the frame, or what is wrong with the code. */
async function page(app: App & { code: string }, id: string, start: Pick<Start, 'path' | 'store'>, tall: boolean): Promise<string> {
  kit ??= Promise.all([import('../box/compile.ts'), import('virtual:box')]).then(([{ compile }, { default: box }]) => ({ compile, box: safe(box) }));
  const { compile, box } = await kit;
  const { files, css, uses } = compile({ [app.name ?? 'App.jsx']: app.code, ...app.files });
  const extra = uses.some((x) => !x.startsWith('react') || x.startsWith('react-router'));
  if (extra && uses.some((x) => x !== 'socket.io-client' && (!x.startsWith('react') || x.startsWith('react-router')))) more ??= import('virtual:box-more').then((m) => safe(m.default));
  const { server } = app;
  if (server) node ??= Promise.all([import('../serve/compile.ts'), import('virtual:serve')]).then(([{ prepare }, { default: t }]) => ({ prepare, text: safe(t) }));
  const beside = server && (await node!);
  const machine = server && { ...beside!.prepare({ [server.name ?? 'server.js']: server.code, ...server.files }), main: server.name, env: server.env, docs: server.docs };
  const own = app.cloud ? `,More.phones(${JSON.stringify(app.cloud).replace(/</g, '\\u003c')},(error)=>say({error}))` : machine ? `,Serve.host(${JSON.stringify(machine).replace(/</g, '\\u003c')},say)` : '';
  const boot: Start = { files, api: app.api, ...(app.phones ? { phones: namesOf(app) } : {}), ...start };
  return `<!DOCTYPE html><html lang="en"><head><meta name="viewport" content="width=device-width"><style>${LOOK}body{overflow:${tall ? 'auto' : 'hidden'}}</style><style>${app.css ?? ''}${css}</style></head><body><div id="root"></div><script>${box}</script>${extra && more ? `<script>${await more}</script>` : ''}${beside ? `<script>${beside.text}</script>` : ''}<script>
const say=(m)=>parent.postMessage({id:${JSON.stringify(id)},...m},'*');
const at={path:${JSON.stringify(start.path ?? '/')},say:(path)=>say({path})};
${extra && more ? 'More.shelve(Box.shelf,at);' : ''}
addEventListener('message',(e)=>e.data==='back'&&at.back&&at.back());
new ResizeObserver(()=>say({h:Math.ceil(document.documentElement.getBoundingClientRect().height)})).observe(document.documentElement);
Box.boot(${JSON.stringify(boot).replace(/</g, '\\u003c')},say,document.getElementById('root')${own});
</script></body></html>`;
}

type Line = { kind: 'log' | 'warn' | 'error' | 'net' | 'server'; t: string; n: number };
export function ReactBox({ app, live }: { app: App & { code: string }; /** It was started just now. */ live?: boolean }) {
  const id = useId();
  const [doc, setDoc] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [tall, setTall] = useState(app.h ?? 60);
  const [lines, setLines] = useState<Line[]>([]);
  const [bar, setBar] = useState<{ path?: string; title?: string }>({});
  const store = useRef<Record<string, string> | undefined>(app.store);
  /** Where a normal link has led to. The browser loads the whole page again. */
  const path = useRef(app.path);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let gone = false;
    setLines([]);
    const wrong = (e: unknown) => !gone && (setDoc(''), setLines([{ kind: 'error', t: String((e as Error).message ?? e), n: 1 }]));
    page(app, id, { path: path.current, store: store.current }, !!app.h).then((d) => !gone && setDoc(d), wrong);
    return () => void (gone = true);
  }, [app, id, round]);
  useEffect(() => {
    const f = ({ data, source }: MessageEvent<(Say & { id?: string; h?: number }) | null>) => {
      if (data?.id !== id || source !== frame.current?.contentWindow) return;
      if (data.h !== undefined && !app.h) setTall(Math.min(800, Math.max(40, data.h)));
      if (data.path !== undefined) {
        path.current = data.path;
        setBar((b) => ({ ...b, path: data.path }));
      }
      if (data.title !== undefined) setBar((b) => ({ ...b, title: data.title }));
      if (data.store) store.current = data.store;
      if (data.go !== undefined) {
        path.current = data.go;
        setBar((b) => ({ ...b, path: data.go }));
      }
      if (data.reload || data.go !== undefined) setRound((r) => r + 1);
      const kind = (['log', 'warn', 'error', 'net', 'server'] as const).find((k) => data[k] !== undefined);
      if (!kind) return;
      const t = data[kind]!;
      // The same line twice in a row gets a number, as in a real console.
      setLines((all) => (all.at(-1)?.t === t && all.at(-1)?.kind === kind ? [...all.slice(0, -1), { ...all.at(-1)!, n: all.at(-1)!.n + 1 }] : [...all, { kind, t, n: 1 }].slice(-40)));
    };
    addEventListener('message', f);
    return () => removeEventListener('message', f);
  }, [id, app]);

  return (
    <figure className={`browser app${live ? ' live' : ''}`}>
      <figcaption>
        {bar.path !== undefined ? (
          <button type="button" onClick={() => frame.current?.contentWindow?.postMessage('back', '*')} aria-label="Back">
            <Icon n="back" s={16} />
          </button>
        ) : (
          <>
            <i />
            <i />
            <i />
          </>
        )}
        <span>{bar.path !== undefined ? `kape.example${bar.path}` : bar.title || (app.handy ? 'On the phone' : 'In the browser')}</span>
        <button type="button" onClick={() => setRound(round + 1)} aria-label="Load the page again">
          <Icon n="turn" s={16} />
        </button>
      </figcaption>
      {doc !== '' && <iframe key={round} ref={frame} sandbox="allow-scripts allow-forms" srcDoc={doc ?? ''} title="The app in the browser" style={{ height: tall }} />}
      {!!lines.length && (
        <div className="weblog" role="log" aria-label="Console">
          {lines.map((l, i) => (
            <pre key={i} className={l.kind}>
              {l.t}
              {l.n > 1 && <b>{l.n}</b>}
            </pre>
          ))}
        </div>
      )}
    </figure>
  );
}
