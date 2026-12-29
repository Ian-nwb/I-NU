import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Block, Dot, Edge } from '../content/types.ts';
import { say } from '../content/words.ts';
import { useSave } from '../state/save.ts';
import { Inu, Rich } from './bits.tsx';
import { Program, Raw } from './Code.tsx';
import { Cpu } from './Cpu.tsx';
import { ReactBox } from './ReactBox.tsx';
import { RulesBox } from './RulesBox.tsx';
import { ServeBox } from './ServeBox.tsx';
import { FreeTerm, Shell } from './Term.tsx';
import { Feel } from './Feel.tsx';
import { Toy } from './Toy.tsx';
import { Result, Try } from './Try.tsx';

const SHAPE = { start: 'Start or end', io: 'Input or output', do: 'A step', ask: 'A question' } as const;

/** A web page inside of the page. It lives in a box of its own and cannot touch anything outside. */
export function Preview({ html, css = '', js, h, bare }: { html: string; css?: string; js?: string; h?: number; /** Only a drawing: without the bar of a browser. */ bare?: boolean }) {
  const id = useId();
  const [tall, setTall] = useState(h ?? 60);
  useEffect(() => {
    // A page with a height of its own can be scrolled. A drawing cannot, so it grows until everything fits.
    if (h && !bare) return;
    const f = (e: MessageEvent) => (e.data as { id?: string } | null)?.id === id && setTall(Math.min(640, Math.max(h ?? 28, (e.data as { h: number }).h)));
    addEventListener('message', f);
    return () => removeEventListener('message', f);
  }, [id, h, bare]);
  const doc = `<!DOCTYPE html><meta name="viewport" content="width=device-width"><style>body{margin:0;padding:12px;font:16px/1.4 system-ui,sans-serif;color:#161d33;background:#fff;overflow:${h && !bare ? 'auto' : 'hidden'}}</style><style>${css}</style>${html}${js ? `<script>${js}</script>` : ''}<script>onsubmit=e=>e.preventDefault();new ResizeObserver(()=>parent.postMessage({id:${JSON.stringify(id)},h:Math.ceil(document.documentElement.getBoundingClientRect().height)},'*')).observe(document.documentElement)</script>`;
  return (
    <figure className={`browser${bare ? ' bare' : ''}`}>
      <figcaption>
        <i />
        <i />
        <i />
        In the browser
      </figcaption>
      <iframe sandbox="allow-scripts" srcDoc={doc} title={bare ? 'A picture' : 'The page in the browser'} style={{ height: tall }} />
    </figure>
  );
}

/** Boxes and arrows. The boxes are ordinary text, the arrows are measured afterwards. */
function Graph({ nodes, edges, cap }: { nodes: Dot[]; edges: Edge[]; cap?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ d: string; mid: [number, number]; e: Edge }[]>([]);
  const cols = Math.max(...nodes.map((n) => n[2])) + 1;
  const rows = [...new Set(nodes.map((n) => n[3]))].sort((a, b) => a - b);
  // Stick figures need little room, the ellipses between them need it. And an arrow to the neighbor must be long enough to be seen.
  const half = Array.from({ length: Math.round(cols * 2) }, (_, i) => nodes.filter((n) => Math.round(n[2] * 2) === i || Math.round(n[2] * 2) + 1 === i));
  const grid = half.map((h) => `minmax(0, ${h.length && h.every((n) => n[4] === 'actor') ? 0.62 : 1}fr)`).join(' ');
  const place = new Map(nodes.map((n) => [n[0], n]));
  const beside = edges.some((e) => e[3] !== 'none' && place.get(e[0])?.[3] === place.get(e[1])?.[3]);
  const mark = useId();
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const draw = () => {
      const o = el.getBoundingClientRect();
      const at = new Map([...el.querySelectorAll<HTMLElement>('[data-id]')].map((x) => [x.dataset.id!, x.getBoundingClientRect()]));
      setLines(
        edges.flatMap((e) => {
          const [a, b] = [at.get(e[0]), at.get(e[1])];
          if (!a || !b) return [];
          const [ax, ay, bx, by] = [a.left + a.width / 2, a.top + a.height / 2, b.left + b.width / 2, b.top + b.height / 2];
          // From the edge of one box to the edge of the other, not from middle to middle.
          const cut = (r: DOMRect, x: number, y: number, dx: number, dy: number, gap: number) => {
            const k = Math.min(dx ? (r.width / 2 + gap) / Math.abs(dx) : Infinity, dy ? (r.height / 2 + gap) / Math.abs(dy) : Infinity);
            return [x + dx * Math.min(k, 0.5) - o.left, y + dy * Math.min(k, 0.5) - o.top] as const;
          };
          const [x1, y1] = cut(a, ax, ay, bx - ax, by - ay, e[3] === 'own' ? 15 : 1);
          const [x2, y2] = cut(b, bx, by, ax - bx, ay - by, e[3] === 'is' ? 13 : e[3] === 'none' || e[3] === 'own' ? 0 : 7);
          return [{ d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, mid: [(x1 + x2) / 2, (y1 + y2) / 2] as [number, number], e }];
        }),
      );
    };
    draw();
    const r = new ResizeObserver(draw);
    r.observe(el);
    return () => r.disconnect();
  }, [nodes, edges]);
  return (
    <figure className="graph">
      <div ref={box} className={beside ? 'beside' : undefined} style={{ gridTemplateColumns: grid, '--cols': half.length / 2 } as CSSProperties}>
        <svg aria-hidden="true">
          <defs>
            <marker id={`${mark}a`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10Z" fill="currentColor" />
            </marker>
            <marker id={`${mark}i`} viewBox="0 0 14 14" refX="1" refY="7" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M1 1L13 7L1 13Z" fill="var(--paper)" stroke="currentColor" strokeWidth="1.6" />
            </marker>
            <marker id={`${mark}o`} viewBox="0 0 16 10" refX="15" refY="5" markerWidth="16" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0 5L8 0.5L16 5L8 9.5Z" fill="currentColor" />
            </marker>
          </defs>
          {lines.map(({ d, e }, i) => (
            <path key={i} d={d} strokeDasharray={e[3] === 'dash' ? '5 5' : undefined} markerEnd={e[3] === 'none' || e[3] === 'own' ? undefined : `url(#${mark}${e[3] === 'is' ? 'i' : 'a'})`} markerStart={e[3] === 'both' ? `url(#${mark}a)` : e[3] === 'own' ? `url(#${mark}o)` : undefined} />
          ))}
        </svg>
        {nodes.map(([id, text, x, y, kind = 'plain']) => (
          <div key={id} data-id={id} className={`k-${kind}`} style={{ gridColumn: `${Math.round(x * 2) + 1} / span 2`, gridRow: rows.indexOf(y) + 1 }}>
            {text.split('---').map((part, i) => (
              <span key={i}>
                <Rich t={part} />
              </span>
            ))}
          </div>
        ))}
        {lines.map(
          ({ mid, e }, i) =>
            e[2] && (
              <em key={i} style={{ left: mid[0], top: mid[1] }}>
                {e[2]}
              </em>
            ),
        )}
      </div>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

/** A React app and its code. */
function Live({ b }: { b: Block & { b: 'react' } }) {
  const app = useMemo(() => ({ ...b.app, code: b.code }), [b]);
  return (
    <div className="stack">
      {!b.only && <Raw code={b.code} paint="jsx" file={b.app.name ?? 'App.jsx'} />}
      <ReactBox app={app} />
    </div>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  const { lang } = useSave();
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.b) {
          case 'p':
            return (
              <p key={i}>
                <Rich t={b.t} />
              </p>
            );
          case 'list': {
            const items = b.items.map((x, n) => (
              <li key={n}>
                <Rich t={x} />
              </li>
            ));
            return b.steps ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
          }
          case 'code':
            return <Program key={i} src={b.src} out={b.out} cap={b.cap} />;
          case 'raw':
            return <Raw key={i} code={b.paint === 'sh' ? say(b.code, lang) : b.code} paint={b.paint} file={b.file} out={b.out} />;
          case 'by':
            return b.on[lang] ? <Blocks key={i} blocks={b.on[lang]} /> : null;
          case 'key':
            return (
              <aside key={i} className="key">
                <Inu size={44} />
                <p>
                  <Rich t={b.t} />
                </p>
              </aside>
            );
          case 'careful':
            return (
              <aside key={i} className="careful">
                <p>
                  <Rich t={b.t} />
                </p>
              </aside>
            );
          case 'table':
            return (
              <div key={i} className="table">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((h, n) => (
                        <th key={n}>
                          <Rich t={h} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, n) => (
                      <tr key={n}>
                        {r.map((c, k) => (
                          <td key={k}>
                            <Rich t={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'boxes':
            return (
              <figure key={i} className="boxes">
                <figcaption>{b.label}</figcaption>
                {b.items.map(([name, value, type]) => (
                  <div key={name}>
                    <b>{name}</b>
                    <span>{value}</span>
                    {type && <i>{say(type, lang)}</i>}
                  </div>
                ))}
              </figure>
            );
          case 'row':
            return (
              <figure key={i} className="row">
                <figcaption>{b.label}</figcaption>
                <div>
                  {b.items.map((x, n) => (
                    <span key={n} className={b.on?.includes(n) ? 'on' : ''}>
                      <b>{x}</b>
                      <i>{n}</i>
                    </span>
                  ))}
                </div>
              </figure>
            );
          case 'sql':
            return (
              <div key={i} className="answered">
                <Raw code={b.q} paint="sql" file="SQL" />
                <Result db={b.db} q={b.q} />
              </div>
            );
          case 'try':
            return <Try key={i} kind={b.kind} code={b.code} db={b.db} task={b.task} app={b.app} s={b.s} />;
          case 'rules':
            return (
              <div key={i} className="stack">
                <Raw code={b.code} paint="rules" file="firestore.rules" />
                <RulesBox code={b.code} door={b.door} />
              </div>
            );
          case 'serve':
            return (
              <div key={i} className="stack">
                {!b.only && <Raw code={b.code} paint="js" file={b.s.name ?? 'server.js'} />}
                <ServeBox code={b.code} s={b.s} />
              </div>
            );
          case 'react':
            return <Live key={i} b={b} />;
          case 'web':
            return (
              <div key={i} className="stack">
                {!b.only && b.html && <Raw code={b.html} paint="html" file="index.html" />}
                {!b.only && b.css && <Raw code={b.css} paint="css" file="style.css" />}
                {!b.only && b.js && <Raw code={b.js} paint="js" file="script.js" />}
                <Preview html={b.html} css={b.css} js={b.js} h={b.h} bare={b.only} />
              </div>
            );
          case 'graph':
            return <Graph key={i} nodes={b.nodes} edges={b.edges} cap={b.cap} />;
          case 'draw':
            return (
              <figure key={i} className="draw">
                <svg viewBox={`0 0 ${b.w} ${b.h}`} role="img" aria-label={b.cap ?? 'A drawing'} dangerouslySetInnerHTML={{ __html: b.svg }} />
                {b.cap && <figcaption>{b.cap}</figcaption>}
              </figure>
            );
          case 'said':
            return (
              <blockquote key={i}>
                {b.t.split('\n').map((l, n) => (
                  <p key={n} className={/^\s/.test(l) ? 'in' : ''}>
                    <Rich t={l.trim()} />
                  </p>
                ))}
              </blockquote>
            );
          case 'chat':
            return (
              <div key={i} className="chat">
                {b.says.map(([who, t], k) => (
                  <p key={k} className={who}>
                    <small>{who === 'ai' ? 'AI' : who[0]!.toUpperCase() + who.slice(1)}</small>
                    <Rich t={t} />
                  </p>
                ))}
              </div>
            );
          case 'cpu':
            return <Cpu key={i} code={b.code} mem={b.mem} cells={b.cells} stack={b.stack} />;
          case 'shell':
            return <Shell key={i} lines={b.lines} x={b.x} />;
          case 'term':
            return <FreeTerm key={i} task={b.task} x={b.x} />;
          case 'feel':
            return <Feel key={i} />;
          case 'toy':
            return <Toy key={i} task={b.task} html={b.html} css={b.css} js={b.js} />;
          case 'phone':
            return (
              <figure key={i} className={`phones n${b.screens.length}`}>
                {b.screens.map((x, n) => (
                  <div key={n}>
                    <div className={x.sketch ? 'phone sketch' : 'phone'} aria-hidden dangerouslySetInnerHTML={{ __html: x.html }} />
                    {x.name && (
                      <figcaption>
                        <Rich t={x.name} />
                      </figcaption>
                    )}
                  </div>
                ))}
              </figure>
            );
          case 'flow':
            return (
              <figure key={i} className="flow">
                {b.steps.map(([kind, t], n) => (
                  <div key={n} className={kind} title={SHAPE[kind]}>
                    <span>{t}</span>
                    {kind === 'ask' && (
                      <>
                        <em>no: ask again</em>
                        <em>yes</em>
                      </>
                    )}
                  </div>
                ))}
              </figure>
            );
        }
      })}
    </>
  );
}
