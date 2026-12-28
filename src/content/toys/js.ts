/** A toy for JavaScript: who comes next in the event loop? */
import type { Block } from '../types.ts';
import { choose, toy } from './kit.ts';

export const loop: Block = toy(
  'Press Step, and guess each time what comes next. The stack must be empty before anything from the two queues gets its turn.',
  `${choose('p', ['Timer and promise', 'With await', 'Two timers'])}<ol id="c"></ol><div class="g"><div><b>Stack</b><span id="s"></span></div><div><b>Promises</b><span id="m"></span></div><div><b>Timers</b><span id="t"></span></div></div><pre id="o"></pre><div class="bar"><button type="button" id="n">Step</button><button type="button" id="r">From the start</button></div><p class="say" id="w"></p>`,
  `
const P=[
 {code:['console.log("A")','setTimeout(() => console.log("B"), 0)','Promise.resolve().then(() => console.log("C"))','console.log("D")'],
  f:[[0,'log','','','','The first line is simply run.'],[1,'setTimeout','','','A','Zero milliseconds! But the timer only puts it into its queue.'],[2,'then','','B','A','The promise is already fulfilled, so its function goes into the queue for promises.'],[3,'log','C','B','A','Still the normal code. Nobody interrupts it.'],[-1,'','C','B','A D','The code is through, the stack is empty. Now the promises come first.'],[2,'log','','B','A D','All promises, until their queue is empty …'],[1,'log','','','A D C','… and only then one timer.'],[-1,'','','','A D C B','Done. A D C B, although B was written second.']]},
 {code:['async function f() {','  console.log("1")','  await null','  console.log("2")','}','f()','console.log("3")'],
  f:[[5,'','','','','The function is called.'],[1,'f','','','','Until the first await, it runs like any other function.'],[2,'f','','','1','await: the rest of the function goes into the queue for promises, and f returns.'],[6,'log','rest of f','','1','The caller goes on at once. It does not wait.'],[-1,'','rest of f','','1 3','The stack is empty, so the rest of f gets its turn.'],[3,'f','','','1 3','It goes on right behind the await.'],[-1,'','','','1 3 2','1 3 2. await does not stop the program, only this one function.']]},
 {code:['setTimeout(() => say("slow"), 20)','setTimeout(() => say("fast"), 5)','for (let i = 0; i < 1e9; i++) {}','say("ready")'],
  f:[[0,'setTimeout','','','','The clock runs outside, in the browser.'],[1,'setTimeout','','','','A second clock.'],[2,'for','','','','A loop that takes one whole second. Both clocks ring in the meantime.'],[2,'for','','fast, slow','','Both wait in the queue. Nobody may interrupt the loop. The page is frozen.'],[3,'say','','fast, slow','','Finally the last line.'],[1,'say','','slow','ready','Now the timers, in the order in which they rang.'],[0,'say','','','ready fast','A time in setTimeout is a minimum, not a promise.'],[-1,'','','','ready fast slow','ready, fast, slow. Long loops are why pages freeze.']]}];
let at=0,old=-1;
draw=()=>{const p=P[v('p')];if(old!==v('p')){old=v('p');at=0}const f=p.f[at];$('#c').innerHTML=p.code.map((l,i)=>'<li class="'+(i===f[0]?'on':'')+'"></li>').join('');$$('#c li').forEach((e,i)=>e.textContent=p.code[i]);
const put=(id,t)=>{$(id).innerHTML=t?t.split(', ').map(x=>'<i>'+x+'</i>').join(''):''};put('#s',f[1]);put('#m',f[2]);put('#t',f[3]);$('#o').textContent='prints: '+f[4];$('#w').textContent=f[5];$('#n').disabled=at>=p.f.length-1};
$('#n').onclick=()=>{at++;draw()};$('#r').onclick=()=>{at=0;draw()}`,
  '#c{margin:0 0 8px;padding:8px 0;list-style:none;background:#17203f;color:#e8edff;border-radius:7px;font:12.5px/1.6 ui-monospace,monospace}#c li{padding:0 9px;white-space:pre-wrap;overflow-wrap:anywhere}#c .on{background:#f2b71f;color:#2e2000}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.g div{border:2px solid var(--line);border-radius:7px;padding:5px;min-height:74px}.g b{display:block;font-size:12.5px}.g i{display:block;font:600 12px ui-monospace,monospace;background:var(--paper-2);border-radius:4px;padding:3px 5px;margin-top:4px;overflow-wrap:anywhere}pre{margin:8px 0;padding:7px 9px;border-radius:7px;background:var(--paper-2);font:600 14px ui-monospace,monospace;white-space:pre-wrap}#w{min-height:4.2em}button:disabled{opacity:.4}',
);
