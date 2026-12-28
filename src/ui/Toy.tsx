/**
 * Something to play with in a lesson: sliders and buttons that change a drawing or a sound.
 * It lives in a box of its own, in the colors of the app. How to make one: content/toys/kit.ts.
 */
import { useEffect, useId, useState } from 'react';
import { Rich } from './bits.tsx';

const COLORS = ['paper', 'paper-2', 'ink', 'ink-2', 'line', 'link', 'gold', 'gold-ink', 'blue', 'maroon', 'ok', 'ok-bg', 'bad', 'bad-bg', 'draw-blue', 'draw-red', 'wall'];
const CSS = `*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;padding:9px;font:16px/1.4 system-ui,sans-serif;color:var(--ink);background:var(--paper);overflow:hidden;-webkit-text-size-adjust:100%}
p{margin:.5em 0}
label.s{display:grid;grid-template-columns:1fr auto;gap:0 .5em;margin-top:6px}
input[type=range]{grid-area:2/1/3/3;width:100%;margin:0;height:34px;accent-color:var(--link)}
output{grid-area:1/2;font-weight:650;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
button{min-height:44px;padding:0 .8em;border-radius:8px;border:2px solid var(--line);background:var(--paper-2);color:var(--ink);font:inherit;font-weight:650;touch-action:manipulation}
button[aria-pressed=true]{background:var(--blue);border-color:var(--blue);color:#fff}
.bar{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0}
.stage{position:relative;overflow:hidden;border-radius:8px;border:2px solid var(--line);margin-bottom:9px}
canvas,svg{display:block;width:100%}
.say{min-height:1.4em;margin:8px 0 0;font-weight:650}
.good{color:var(--ok)}.wrong{color:var(--bad)}
table{border-collapse:collapse;width:100%}td,th{padding:4px 6px;text-align:left;border-bottom:1px solid var(--line)}`;
/** Every slider writes its number next to itself, every row of buttons knows which one is pressed. Then `draw()` runs. */
const START = `const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const v=id=>{const e=document.getElementById(id);return e.dataset.on!==undefined?+e.dataset.on:+e.value};
const color=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim();
const fit=(c,h)=>{const w=c.clientWidth||300,k=Math.min(3,devicePixelRatio||1);c.style.height=h+'px';if(c.width!==Math.round(w*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);return [g,w,h]};
const show=()=>{$$('input[type=range]').forEach(e=>{const o=e.parentNode.querySelector('output');if(o)o.textContent=(e.dataset.names?e.dataset.names.split('|')[+e.value-+e.min]:e.value)+(e.dataset.unit||'')})};
let draw=()=>{};const go=()=>{show();draw()};
addEventListener('input',go);
addEventListener('click',e=>{const b=e.target.closest('.pick button');if(!b)return;const p=b.parentNode;p.dataset.on=b.dataset.i;[...p.children].forEach(x=>x.setAttribute('aria-pressed',x===b));go()});`;

export function Toy({ task, html, css = '', js }: { task: string; html: string; css?: string; js: string }) {
  const id = useId();
  const [tall, setTall] = useState(120);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  useEffect(() => {
    const f = (e: MessageEvent) => (e.data as { id?: string } | null)?.id === id && setTall(Math.min(900, Math.max(40, (e.data as { h: number }).h)));
    addEventListener('message', f);
    const o = new MutationObserver(() => setTheme(document.documentElement.dataset.theme));
    o.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => {
      removeEventListener('message', f);
      o.disconnect();
    };
  }, [id]);
  const now = getComputedStyle(document.documentElement);
  const vars = COLORS.map((c) => `--${c}:${now.getPropertyValue(`--${c}`)}`).join(';');
  const doc = `<!DOCTYPE html><meta name="viewport" content="width=device-width"><style>:root{${vars};color-scheme:${theme === 'night' ? 'dark' : 'light'}}${CSS}${css}</style>${html}<script>${START}${js}
go();addEventListener('resize',go);new ResizeObserver(()=>parent.postMessage({id:${JSON.stringify(id)},h:Math.ceil(document.documentElement.getBoundingClientRect().height)},'*')).observe(document.documentElement)</script>`;
  return (
    <figure className="try toy">
      <figcaption>
        <b>Try it</b>
        <Rich t={task} />
      </figcaption>
      <iframe key={theme} sandbox="allow-scripts" srcDoc={doc} title={task} style={{ height: tall }} />
    </figure>
  );
}
