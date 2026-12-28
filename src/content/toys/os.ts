/** Toys for Operating Systems. The rules stand outside as functions, so that the questions of the subject can use the same ones. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';

/** Who runs in which millisecond. A job is [comes at, needs]. Rules: 0 first come, 1 shortest first, 2 shortest rest first, 3 taking turns with slices of q. -1 is idle. */
export function schedule(jobs: [number, number][], rule: number, q: number): number[] {
  const rest = jobs.map((j) => j[1]);
  const seen = jobs.map(() => false);
  const line: number[] = [];
  const seq: number[] = [];
  let now = -1;
  let used = 0;
  while (rest.some((r) => r > 0) && seq.length < 99) {
    const t = seq.length;
    jobs.forEach((j, i) => {
      if (!seen[i] && j[0] <= t) (seen[i] = true), line.push(i);
    });
    if (now >= 0 && rest[now]! > 0 && rule === 3 && used >= q) line.push(now), (now = -1);
    if (now >= 0 && rest[now] === 0) now = -1;
    if (rule === 2 && now >= 0) line.unshift(now), (now = -1);
    if (now < 0 && line.length) {
      let k = 0;
      if (rule === 1 || rule === 2) for (let i = 1; i < line.length; i++) if (rest[line[i]!]! < rest[line[k]!]!) k = i;
      now = line.splice(k, 1)[0]!;
      used = 0;
    }
    seq.push(now);
    if (now >= 0) rest[now]!--, used++;
  }
  return seq;
}
/** For each job: how long it waited, when it got its first answer, and how long everything took. */
export function waits(jobs: [number, number][], seq: number[]): { wait: number; first: number; all: number }[] {
  return jobs.map(([at, need], i) => ({ wait: seq.lastIndexOf(i) + 1 - at - need, first: seq.indexOf(i) - at, all: seq.lastIndexOf(i) + 1 - at }));
}
/** Which pages are in memory after each access, and whether it was a fault. Rules: 0 first in first out, 1 longest not used, 2 clock, 3 the best possible. */
export function pageRun(refs: number[], frames: number, rule: number): { mem: number[]; fault: boolean; out: number }[] {
  const mem: number[] = [];
  const last: Record<number, number> = {};
  const came: Record<number, number> = {};
  const bit: boolean[] = [];
  let hand = 0;
  return refs.map((p, t) => {
    let out = -1;
    const fault = !mem.includes(p);
    if (fault) {
      let k = mem.length;
      if (k >= frames) {
        if (rule === 0) k = mem.reduce((b, x, i) => (came[x]! < came[mem[b]!]! ? i : b), 0);
        else if (rule === 1) k = mem.reduce((b, x, i) => (last[x]! < last[mem[b]!]! ? i : b), 0);
        else if (rule === 2) {
          while (bit[hand]) (bit[hand] = false), (hand = (hand + 1) % frames);
          k = hand;
          hand = (hand + 1) % frames;
        } else {
          const next = (x: number) => {
            const i = refs.indexOf(x, t);
            return i < 0 ? 999 : i;
          };
          k = mem.reduce((b, x, i) => (next(x) > next(mem[b]!) ? i : b), 0);
        }
        out = mem[k]!;
      }
      mem[k] = p;
      came[p] = t;
      bit[k] = true;
    } else bit[mem.indexOf(p)] = true;
    last[p] = t;
    return { mem: [...mem], fault, out };
  });
}
/** The way of the arm over the tracks 0 to 199. Rules: 0 first come, 1 the nearest, 2 elevator, 3 one direction only. */
export function armWay(head: number, asks: number[], rule: number): number[] {
  if (rule === 0) return [head, ...asks];
  const way = [head];
  if (rule === 1) {
    const left = [...asks];
    let at = head;
    while (left.length) {
      let k = 0;
      for (let i = 1; i < left.length; i++) if (Math.abs(left[i]! - at) < Math.abs(left[k]! - at)) k = i;
      at = left.splice(k, 1)[0]!;
      way.push(at);
    }
    return way;
  }
  const sorted = [...asks].sort((a, b) => a - b);
  const up = sorted.filter((x) => x >= head);
  const down = sorted.filter((x) => x < head);
  return [...way, ...up, ...(rule === 2 ? down.reverse() : down)];
}
export const armSum = (way: number[]): number => way.slice(1).reduce((s, x, i) => s + Math.abs(x - way[i]!), 0);

const COLORS = `const C=['draw-blue','draw-red','gold','ok','ink-2'];const txt=(g,t,x,y,c,a)=>{g.fillStyle=color(c||'ink');g.textAlign=a||'left';g.fillText(t,x,y)};`;

export const turns: Block = toy(
  'Four jobs, one processor. Who may run when? The light part is waiting.',
  `${choose('r', ['First come', 'Shortest', 'Shortest rest', 'Take turns'])}<div id="qq">${slide('q', 'Slice', 1, 6, 2, ' ms')}</div><div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p><div class="bar"><button type="button" id="n">Other jobs</button></div>`,
  `${COLORS}
const run=${schedule.toString()};const sums=${waits.toString()};
let J=[[0,8],[1,3],[2,1],[3,5]],s=7;const rnd=n=>(s=(s*16807)%2147483647)%n;
draw=()=>{const r=v('r'),q=v('q');$('#qq').style.display=r===3?'':'none';const S=run(J,r,q),W=sums(J,S),n=S.length,[g,w,h]=fit($('#c'),148),X=t=>24+(w-32)*t/Math.max(18,n),u=X(1)-X(0);g.clearRect(0,0,w,h);g.font='700 13px system-ui';
J.forEach((j,i)=>{const y=8+i*30,end=S.lastIndexOf(i)+1;txt(g,'ABCD'[i],4,y+16);g.globalAlpha=.2;g.fillStyle=color(C[i]);g.fillRect(X(j[0]),y+4,X(end)-X(j[0]),16);g.globalAlpha=1;S.forEach((k,t)=>{if(k===i)g.fillRect(X(t)+.5,y,u-1,24)})});
g.font='12px system-ui';for(let t=0;t<=n;t+=n>24?4:2)txt(g,t,X(t),h-6,'ink-2','center');
const a=k=>(W.reduce((x,y)=>x+y[k],0)/4).toFixed(1),sw=S.filter((x,i)=>i&&x!==S[i-1]).length;$('#t').innerHTML='On average: waits <b>'+a('wait')+' ms</b>, first answer after <b>'+a('first')+' ms</b>. '+sw+' changes.'};
$('#n').onclick=()=>{let t=0;J=[0,1,2,3].map(i=>[i?t+=rnd(4):0,1+rnd(8)]);draw()}`,
  '#t{min-height:2.8em}#r button{font-size:13px;padding:0 .4em}',
);

export const race: Block = toy(
  '1,000 pesos are in the account. Ana takes 100, Ben takes 200, at the same time. Press the two in any order. Can you make money disappear, or appear?',
  `<div class="m">Account<b id="m"></b></div><div class="r"><div><button type="button" id="a">Ana: next step</button><ol id="l0"></ol><p>in her hand: <b id="r0"></b></p></div><div><button type="button" id="b">Ben: next step</button><ol id="l1"></ol><p>in his hand: <b id="r1"></b></p></div></div><label class="c"><input type="checkbox" id="k"> With a lock</label><p class="say" id="t"></p><div class="bar"><button type="button" id="x">Start over</button></div>`,
  `
const N=['Ana','Ben'],T=[100,200];let m,at,reg,lock,note;const fresh=()=>{m=1000;at=[0,0];reg=['–','–'];lock=-1;note=''};fresh();
const L=k=>[...(k?['Take the key']:[]),'Read the account','Count it down','Write it back',...(k?['Give the key back']:[])];
draw=()=>{const k=$('#k').checked,S=L(k);$('#m').textContent=m.toLocaleString('en-US');[0,1].forEach(i=>{$('#l'+i).innerHTML=S.map((s,n)=>'<li class="'+(n<at[i]?'d':n===at[i]?'n':'')+'">'+s+'</li>').join('');$('#r'+i).textContent=typeof reg[i]==='number'?reg[i].toLocaleString('en-US'):reg[i]});$('#a').disabled=at[0]>=S.length;$('#b').disabled=at[1]>=S.length;
const end=at[0]>=S.length&&at[1]>=S.length,x=$('#t');x.className='say '+(end?(m===700?'good':'wrong'):note?'':'');x.textContent=end?(m===700?'700 pesos. That is right.':m.toLocaleString('en-US')+' pesos, but both have their money. '+(1000-m===100?'Ben’s 200 were never taken off.':'Ana’s 100 were never taken off.')):note||'Both have to finish.'};
const step=i=>{const k=$('#k').checked,S=L(k),s=S[at[i]];note='';if(s==='Take the key'){if(lock>=0){note=N[i]+' stands in front of the door, and waits.';return draw()}lock=i}if(s==='Read the account')reg[i]=m;if(s==='Count it down')reg[i]-=T[i];if(s==='Write it back')m=reg[i];if(s==='Give the key back')lock=-1;at[i]++;draw()};
$('#a').onclick=()=>step(0);$('#b').onclick=()=>step(1);$('#x').onclick=()=>{fresh();draw()};$('#k').onchange=()=>{fresh();draw()}`,
  '.m{text-align:center;color:var(--ink-2)}.m b{display:block;font-size:27px;color:var(--ink)}.r{display:grid;grid-template-columns:1fr 1fr;gap:9px}.r button{width:100%;font-size:14px;padding:0 .2em}.r ol{margin:8px 0;padding:0;list-style:none;font-size:14px}.r li{padding:3px 6px;border-radius:5px;margin:2px 0}.r li.d{color:var(--ink-2);text-decoration:line-through}.r li.n{background:var(--gold);color:var(--gold-ink)}.r p{margin:0;font-size:14px}.c{display:flex;align-items:center;gap:8px;min-height:40px}.c input{width:20px;height:20px;accent-color:var(--link)}#t{min-height:2.8em}',
);

export const shelf: Block = toy(
  'A baker puts bread on a shelf, a seller takes it. When does one of them have to wait for the other?',
  `${slide('a', 'Baker: one bread every', 1, 6, 2, ' min')}${slide('b', 'Seller: one every', 1, 6, 3, ' min')}${slide('n', 'Places on the shelf', 1, 8, 4)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `${COLORS}
draw=()=>{const a=v('a'),b=v('b'),n=v('n');let k=0,pa=a,pb=b,wa=0,wb=0,sold=0;const L=[],A=[],B=[];for(let t=0;t<60;t++){let x=false,y=false;if(pa>0)pa--;if(pb>0)pb--;if(pa===0){if(k<n){k++;pa=a}else{x=true;wa++}}if(pb===0){if(k>0){k--;sold++;pb=b}else{y=true;wb++}}L.push(k);A.push(x);B.push(y)}
const [g,w,h]=fit($('#c'),132),X=t=>8+(w-16)*t/60,Y=y=>h-34-(h-46)*y/8,u=X(1)-X(0);g.clearRect(0,0,w,h);g.strokeStyle=color('line');g.setLineDash([5,4]);g.beginPath();g.moveTo(8,Y(n));g.lineTo(w-8,Y(n));g.stroke();g.setLineDash([]);L.forEach((y,t)=>{g.fillStyle=color('gold');g.fillRect(X(t),Y(y),u-.6,h-34-Y(y));g.fillStyle=color('draw-red');if(A[t])g.fillRect(X(t),h-31,u,6);g.fillStyle=color('draw-blue');if(B[t])g.fillRect(X(t),h-23,u,6)});g.font='12px system-ui';txt(g,'red: baker waits, blue: seller waits',w/2,h-3,'ink-2','center');
$('#t').textContent=sold+' breads sold. The baker waits '+wa+' minutes, the seller '+wb+'. '+(a<b?'The shelf is full all the time: a bigger one only helps for a moment.':a>b?'The shelf is empty all the time, no matter how big it is.':'Both are equally fast, so nobody really has to wait.')}`,
  '#t{min-height:4.2em}',
);

export const dinner: Block = toy(
  'Five philosophers, five forks. Whoever wants to eat needs the two next to him. Let time pass.',
  `${choose('s', ['All: left first', 'One: right first', 'Only four sit'])}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p><div class="bar"><button type="button" id="one">One step</button><button type="button" id="many">20 steps</button><button type="button" id="x">Start over</button></div>`,
  `${COLORS}
let P,F,time,meals,sit,old=-1;const fresh=()=>{P=[0,1,2,3,4].map(i=>({s:1,t:0}));F=[-1,-1,-1,-1,-1];time=0;meals=0;sit=0;stuck=false};let stuck=false;fresh();
const first=(i,s)=>s===1&&i===4?(i+1)%5:i,second=(i,s)=>s===1&&i===4?i:(i+1)%5;
const step=()=>{const s=v('s');time++;let moved=false;for(let q=0;q<5;q++){const i=(q+time)%5,p=P[i];if(p.s===0){if(--p.t<=0)p.s=1;moved=true}else if(p.s===1){const f=first(i,s);if(F[f]<0&&(s!==2||sit<4)){F[f]=i;p.s=2;sit++;moved=true}}else if(p.s===2){const f=second(i,s);if(F[f]<0&&p.t!==time){F[f]=i;p.s=3;p.t=3;moved=true}}else if(--p.t<=0){F[first(i,s)]=-1;F[second(i,s)]=-1;p.s=0;p.t=2+(i*7+time)%4;sit--;meals++;moved=true}else moved=true}if(!moved)stuck=true};
draw=()=>{if(old!==v('s')){old=v('s');fresh()}const [g,w,h]=fit($('#c'),214),x=w/2,y=h/2+2,R=76;g.clearRect(0,0,w,h);g.fillStyle=color('paper-2');g.strokeStyle=color('line');g.lineWidth=2;g.beginPath();g.arc(x,y,R-22,0,7);g.fill();g.stroke();
P.forEach((p,i)=>{const a=-Math.PI/2+i*Math.PI*.4,px=x+Math.cos(a)*R,py=y+Math.sin(a)*R;g.fillStyle=color(['ink-2','draw-red','gold','ok'][p.s]);g.beginPath();g.arc(px,py,19,0,7);g.fill();g.font='700 14px system-ui';g.textAlign='center';g.fillStyle=p.s===2?color('gold-ink'):color('paper');g.fillText(i+1,px,py+5)});
F.forEach((o,f)=>{let a=-Math.PI/2+(f-.5)*Math.PI*.4;if(o>=0)a+=(o===f?.17:-.17);const r0=o>=0?34:26;g.strokeStyle=o>=0?color('ink'):color('ink-2');g.lineWidth=o>=0?4.5:2.5;g.lineCap='round';g.beginPath();g.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);g.lineTo(x+Math.cos(a)*(r0+20),y+Math.sin(a)*(r0+20));g.stroke()});
const t=$('#t'),hold=P.filter(p=>p.s===2).length;t.className='say '+(stuck?'wrong':meals>5?'good':'');t.textContent=stuck?'Everybody holds one fork, and waits for the other. Nothing will ever happen again.':meals+' meals so far. Green eats, yellow holds one fork, red is hungry, gray thinks.'};
$('#one').onclick=()=>{step();draw()};$('#many').onclick=()=>{for(let i=0;i<20;i++)step();draw()};$('#x').onclick=()=>{fresh();draw()}`,
  '#t{min-height:2.8em}#s button{font-size:13px;padding:0 .35em}.bar button{padding:0 .7em}',
);

export const bank: Block = toy(
  'The bank has 10,000 pesos. Everybody has said how much he will need at most, and pays everything back after he has had all of it. Lend one thousand after the other.',
  `<div id="r"></div><p>In the bank: <b id="f"></b></p><label class="c"><input type="checkbox" id="k" checked> Think before lending</label><p class="say" id="t"></p><div class="bar"><button type="button" id="x">Start over</button></div>`,
  `
const N=['Ana','Ben','Carla'],M=[8,4,7];let H,msg;const fresh=()=>{H=[2,1,2];msg=''};fresh();const free=()=>10-H.reduce((a,b)=>a+b);
const safe=h=>{let f=10-h.reduce((a,b)=>a+b);const L=[0,1,2],o=[];for(;;){const i=L.find(i=>M[i]-h[i]<=f);if(i===undefined)return L.length?null:o;f+=h[i];o.push(N[i]);L.splice(L.indexOf(i),1)}};
draw=()=>{$('#r').innerHTML=N.map((n,i)=>'<div class="p"><b>'+n+'</b><span>'+Array.from({length:M[i]},(_,k)=>'<i class="'+(k<H[i]?'h':'')+'"></i>').join('')+'</span><button type="button" data-i="'+i+'">+1</button></div>').join('');$('#f').textContent=(free()*1000).toLocaleString('en-US');const o=safe(H),x=$('#t');x.className='say '+(msg?'':o?'good':'wrong');x.textContent=msg||(o?'Safe. All can still be served, for example in this order: '+o.join(', ')+'.':'Not safe! If all want the rest now, nobody can be served, and nobody pays back.')};
$('#r').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,h=[...H];msg='';if(H[i]>=M[i])msg=N[i]+' has everything he asked for.'.replace('he',i===1?'he':'she');else if(!free())msg='The bank is empty.';else{h[i]++;if(h[i]===M[i]){H=h;H[i]=0;msg=N[i]+' has got everything, and pays it all back.'}else if($('#k').checked&&!safe(h))msg='The bank says: later. With this thousand, it could happen that nobody can be served any more.';else H=h}draw()};$('#x').onclick=()=>{fresh();draw()};$('#k').onchange=()=>{msg='';draw()}`,
  '.p{display:grid;grid-template-columns:3.2rem 1fr auto;align-items:center;gap:8px;margin:5px 0}.p span{display:flex;gap:3px}.p i{flex:0 1 19px;height:19px;border:2px solid var(--line);border-radius:4px}.p i.h{background:var(--gold);border-color:var(--gold)}.p button{min-width:46px;padding:0}.c{display:flex;align-items:center;gap:8px;min-height:40px}.c input{width:20px;height:20px;accent-color:var(--link)}#t{min-height:4.2em}p{margin:.4em 0}',
);

export const holes: Block = toy(
  'Sixty-four megabytes of memory, and every program wants one piece. Open some, and tap on others to close them.',
  `${choose('r', ['First fit', 'Best fit', 'Worst fit'])}<div id="m"></div><p class="say" id="t"></p><div class="bar"><button type="button" id="o">Open a program</button><button type="button" id="p">Push together</button><button type="button" id="x">Start over</button></div>`,
  `
const S=[9,5,12,7,4,10,6,8,11,3,9,5,7,12,4,8],COL=['draw-blue','draw-red','gold','ok'];let P,n,msg;const fresh=()=>{P=[];n=0;msg='';for(let i=0;i<6;i++)open_(0);P.splice(1,1);P.splice(2,1)};
const gaps=()=>{const g=[];let a=0;for(const p of P){if(p.a>a)g.push([a,p.a-a]);a=p.a+p.s}if(a<64)g.push([a,64-a]);return g};
const open_=r=>{const s=S[n%S.length],g=gaps().filter(x=>x[1]>=s);const all=gaps().reduce((t,x)=>t+x[1],0);if(!g.length){msg=s+' MB do not fit. '+(all>=s?'There are '+all+' MB free, but not in one piece!':'Only '+all+' MB are free.');n++;return false}const k=r===0?g[0]:g.reduce((b,x)=>(r===1?x[1]<b[1]:x[1]>b[1])?x:b);P.push({a:k[0],s,c:n});P.sort((x,y)=>x.a-y.a);msg='Program '+(n+1)+' needs '+s+' MB, and goes into the hole with '+k[1]+' MB.';n++;return true};fresh();msg='';
draw=()=>{$('#m').innerHTML=P.map(p=>'<button type="button" data-c="'+p.c+'" style="left:'+p.a/.64+'%;width:'+p.s/.64+'%;background:'+color(COL[p.c%4])+(p.c%4===2?';color:'+color('gold-ink'):'')+'">'+p.s+'</button>').join('');const g=gaps(),all=g.reduce((t,x)=>t+x[1],0),x=$('#t');x.className='say '+(/do not/.test(msg)?'wrong':'');x.textContent=(msg?msg+' ':'')+'Free: '+all+' MB in '+g.length+(g.length===1?' piece.':' pieces, the largest has '+Math.max(0,...g.map(q=>q[1]))+'.')};
$('#m').onclick=e=>{const b=e.target.closest('button');if(!b)return;P=P.filter(p=>p.c!==+b.dataset.c);msg='';draw()};$('#o').onclick=()=>{open_(v('r'));draw()};$('#p').onclick=()=>{let a=0;for(const p of P){p.a=a;a+=p.s}msg='Everything was moved. That takes time, and nobody could work meanwhile.';draw()};$('#x').onclick=()=>{fresh();msg='';draw()}`,
  '#m{position:relative;height:62px;border:2px solid var(--line);border-radius:7px;background:repeating-linear-gradient(135deg,var(--paper-2) 0 7px,var(--paper) 7px 14px);margin:9px 0}#m button{position:absolute;top:0;height:100%;min-height:0;min-width:0;border:1px solid var(--paper);border-radius:4px;padding:0;color:#fff;font-size:13px}#t{min-height:4.2em}.bar button{padding:0 .6em;font-size:14px}',
);

export const swap: Block = toy(
  'The program needs these pages, one after the other. Red had to be fetched from the disk. Try “First in” with 3 frames, then with 4!',
  `${choose('r', ['First in', 'Not used', 'Clock', 'Best'])}${slide('n', 'Frames', 1, 6, 3)}<div class="g" id="g"></div><p class="say" id="t"></p><div class="bar"><button type="button" id="o">Another row</button><button type="button" id="x">The first row</button></div>`,
  `
const run=${pageRun.toString()};const A=[1,2,3,4,1,2,5,1,2,3,4,5];let R=A,s=3;const rnd=n=>(s=(s*16807)%2147483647)%n;
draw=()=>{const n=v('n'),r=v('r'),S=run(R,n,r),f=S.filter(x=>x.fault).length;let h='';R.forEach((p,i)=>{h+='<b style="grid-area:1/'+(i+1)+'">'+p+'</b>'});for(let k=0;k<n;k++)S.forEach((x,i)=>{const q=x.mem[k];h+='<i style="grid-area:'+(k+2)+'/'+(i+1)+'" class="'+(q===undefined?'e':x.fault&&q===R[i]?'f':'')+'">'+(q??'')+'</i>'});$('#g').innerHTML=h;
$('#t').innerHTML='<b>'+f+' of 12</b> had to be fetched. '+['The page that came first goes first. More frames can even make it worse!','The page that was not used for the longest time goes.','Like “First in”, but whoever was used since the hand came by gets a second chance.','The page that is needed last goes. Nobody can know that, but it shows how good it could be.'][r]};
$('#o').onclick=()=>{let q=[];for(let i=0;i<12;i++)q.push(i&&rnd(3)?1+rnd(4):1+rnd(6));R=q;draw()};$('#x').onclick=()=>{R=A;draw()}`,
  '.g{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin:9px 0}.g b,.g i{display:grid;place-items:center;height:25px;font:700 14px system-ui;border-radius:4px}.g i{background:var(--paper-2);font-weight:500;border:1px solid var(--line)}.g i.f{background:var(--bad-bg);border-color:var(--draw-red);font-weight:700}.g i.e{background:none;border-style:dashed}#t{min-height:4.2em}',
);

export const crowd: Block = toy(
  'More and more programs are running. When does the computer stop working, although it is busy?',
  `${slide('n', 'Programs', 1, 20, 4)}${slide('m', 'Memory', 4, 16, 8, ' GB', 4)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `${COLORS}
const use=(n,m)=>{const need=n*.9,lack=Math.max(0,need-m)/need,p=.75+.25*Math.min(1,lack*3.2);return 1-p**n<0?0:(1-.75**n)*(1-Math.min(.97,lack*3.4))};
draw=()=>{const n=v('n'),m=v('m'),[g,w,h]=fit($('#c'),148),X=k=>30+(w-40)*(k-1)/19,Y=y=>h-24-(h-40)*y;g.clearRect(0,0,w,h);const edge=m/.9;if(edge<20){g.fillStyle=color('bad-bg');g.fillRect(X(Math.max(1,edge)),6,w-10-X(Math.max(1,edge)),h-30)}g.font='12px system-ui';txt(g,'100%',2,Y(1)+4,'ink-2');txt(g,'0',18,Y(0)+4,'ink-2');txt(g,'programs',w-8,h-6,'ink-2','right');g.strokeStyle=color('draw-blue');g.lineWidth=3;g.beginPath();for(let k=1;k<=20;k+=.25){const y=Y(use(k,m));k===1?g.moveTo(X(k),y):g.lineTo(X(k),y)}g.stroke();const u=use(n,m);g.fillStyle=color('gold');g.strokeStyle=color('ink');g.lineWidth=2;g.beginPath();g.arc(X(n),Y(u),7,0,7);g.fill();g.stroke();
const over=n*.9>m,x=$('#t');x.className='say '+(over?'wrong':'');x.innerHTML='The processor works <b>'+Math.round(u*100)+'%</b> of the time. '+(over?'The programs need '+(n*.9).toFixed(1)+' GB, more than there is. Now everybody only waits for pages.':'Everything fits: '+(n*.9).toFixed(1)+' of '+m+' GB.')}`,
  '#t{min-height:4.2em}',
);

export const access: Block = toy(
  'One access to the memory takes 100 nanoseconds. But first the address has to be translated, and sometimes the page is not there at all.',
  `${slide('h', 'Found in the TLB', 0, 100, 98, ' %')}${slide('f', 'Pages missing, per million', 0, 1000, 0, '', 10)}<div id="b"></div><p class="say" id="t"></p>`,
  `
draw=()=>{const h=v('h')/100,f=v('f')/1e6,a=100,b=(1-h)*400,c=f*1e5,s=a+b+c;$('#b').innerHTML=[['the access itself',a,'draw-blue'],['looking up the table',b,'gold'],['fetching pages from the SSD',c,'draw-red']].map(x=>'<p>'+x[0]+': <b>'+x[1].toFixed(0)+' ns</b></p><div><i style="width:'+Math.min(100,x[1]/6)+'%;background:'+color(x[2])+'"></i></div>').join('');const k=s/100;$('#t').className='say '+(k>1.6?'wrong':k<1.12?'good':'');$('#t').innerHTML='On average <b>'+s.toFixed(0)+' ns</b>, '+(k<1.005?'as fast as it can be.':k.toFixed(k<10?1:0)+' times as long as without all this.')}`,
  '#b p{margin:7px 0 2px;font-size:14px}#b div{height:13px;border-radius:7px;background:var(--paper-2);overflow:hidden}#b i{display:block;height:100%}#t{min-height:2.8em}',
);

export const arm: Block = toy(
  'The arm of a hard disk stands at track 80. These tracks are wanted. In which order does it go there?',
  `${choose('r', ['First come', 'Nearest', 'Elevator', 'One way'])}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p><div class="bar"><button type="button" id="n">Other tracks</button></div>`,
  `${COLORS}
const way=${armWay.toString()};let A=[40,170,10,120,60,155,75,130],s=5;const rnd=n=>(s=(s*16807)%2147483647)%n;
draw=()=>{const r=v('r'),W=way(80,A,r),[g,w,h]=fit($('#c'),200),X=t=>28+(w-54)*t/199,Y=i=>24+(h-34)*i/8;g.clearRect(0,0,w,h);g.font='12px system-ui';for(const t of [0,50,100,150,199])txt(g,t,X(t),12,'ink-2',t===0?'left':t===199?'right':'center');g.strokeStyle=color('draw-blue');g.lineWidth=2.5;for(let i=1;i<W.length;i++){const back=r===3&&W[i]<W[i-1];g.setLineDash(back?[4,5]:[]);g.beginPath();g.moveTo(X(W[i-1]),Y(i-1));g.lineTo(X(W[i]),Y(i));g.stroke()}g.setLineDash([]);W.forEach((t,i)=>{g.fillStyle=color(i?'gold':'ink');g.beginPath();g.arc(X(t),Y(i),i?5:6,0,7);g.fill();const q=[W[i-1],W[i+1]].filter(x=>x!==undefined),l=q.reduce((a,x)=>a+x-t,0)>0;txt(g,t,X(t)+(l?-9:9),Y(i)+4,'ink',l?'right':'left')});
const sum=W.slice(1).reduce((a,x,i)=>a+Math.abs(x-W[i]),0);$('#t').innerHTML='The arm moves over <b>'+sum+' tracks</b>. '+['Fair, but it runs to and fro.','Short ways, but whoever is far away may wait forever.','Up to the last one, then down again. Nobody is forgotten.','Always upwards, then back in one jump. Everybody waits about equally long.'][r]};
$('#n').onclick=()=>{const q=new Set;while(q.size<8)q.add(rnd(200));A=[...q];draw()}`,
  '#t{min-height:4.2em}#r button{font-size:13px;padding:0 .4em}',
);

export const raid: Block = toy(
  'Each disk has 4 terabytes. Choose how they work together, then tap on disks to break them.',
  `${choose('r', ['0', '1', '5', '6', '10'], 2)}${slide('n', 'Disks', 2, 8, 4)}<div class="d" id="d"></div><p class="say" id="t"></p>`,
  `
let dead=new Set,key='';const L=[0,1,5,6,10];
draw=()=>{const r=L[v('r')],min={0:2,1:2,5:3,6:4,10:4}[r];let n=Math.max(min,v('n'));if(r===10)n-=n%2;if(key!==r+' '+n){dead=new Set;key=r+' '+n}const use={0:n,1:1,5:n-1,6:n-2,10:n/2}[r]*4,d=dead.size;let ok=r===0?!d:r===1?d<n:r===5?d<=1:r===6?d<=2:![...Array(n/2).keys()].some(i=>dead.has(2*i)&&dead.has(2*i+1));
$('#d').innerHTML=Array.from({length:n},(_,i)=>'<button type="button" data-i="'+i+'" class="'+(dead.has(i)?'x':'')+(r===10&&i%2===1?' g':'')+'">'+(dead.has(i)?'✕':r===0||r===10?'abcd'[r===10?i>>1:i%4]:r===1?'a':'≈')+'</button>').join('');const x=$('#t');x.className='say '+(ok?(d?'':'good'):'wrong');x.textContent='RAID '+r+' with '+n+' disks: room for '+use+' TB. '+(!d?{0:'Fast, but if one breaks, everything is gone.',1:'Everything is there '+n+' times.',5:'One disk may break: the others can calculate what was on it.',6:'Two disks may break.',10:'Pairs: in each pair, one may break.'}[r]:ok?d+' broken, and everything is still there. Put a new one in, quickly!':'The data is gone. I hope you have a backup.')};
$('#d').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;dead.has(i)?dead.delete(i):dead.add(i);draw()}`,
  '.d{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0;min-height:118px;align-content:flex-start}.d button{width:47px;height:54px;min-height:0;padding:0;border-radius:7px;border:2px solid var(--line);background:var(--paper-2);color:var(--ink);font-size:20px}.d button.x{background:var(--bad-bg);border-color:var(--draw-red);color:var(--draw-red)}.d button.g{margin-right:7px}#t{min-height:4.2em}#r{flex-wrap:nowrap}#r button{flex:1;padding:0}',
);

export const rwx: Block = toy(
  'Tap on the rights, and read what they mean.',
  `${choose('k', ['A file', 'A folder'])}<div class="g" id="g"></div><p class="n"><b id="s"></b><b id="o"></b></p><p class="say" id="t"></p>`,
  `
let m=0o755;const W=['owner','group','others'];
draw=()=>{const f=v('k');let h='<span></span>'+['read','write',f?'enter':'run','special'].map(x=>'<small>'+x+'</small>').join('');W.forEach((w,i)=>{h+='<small>'+w+'</small>'+[4,2,1].map(b=>{const k=b<<(6-3*i);return '<button type="button" data-b="'+k+'" aria-pressed="'+!!(m&k)+'">'+'rwx'[[4,2,1].indexOf(b)]+'</button>'}).join('')+'<button type="button" data-b="'+(0o4000>>i)+'" aria-pressed="'+!!(m&(0o4000>>i))+'">'+(i<2?'s':'t')+'</button>'});$('#g').innerHTML=h;
const r=[6,3,0].map((s,i)=>{const b=(m>>s)&7,x=m&(0o4000>>i),c=i<2?'s':'t';return (b&4?'r':'-')+(b&2?'w':'-')+(x?(b&1?c:c.toUpperCase()):b&1?'x':'-')}).join('');$('#s').textContent=(f?'d':'-')+r;$('#o').textContent=m.toString(8).padStart(3,'0');
const T=[];if(m&2)T.push(m&0o1000&&f?'Everybody may put things in, but only delete his own. That is /tmp.':'Everybody may change it! That is hardly ever a good idea.');if(m&0o4000)T.push(f?'On a folder, the first s does nothing.':'Whoever starts it runs it as the owner. If that is root: be very careful.');if(m&0o2000)T.push(f?'New files in here belong to the group of the folder. Good for teams.':'It runs with the group of the file.');if(m&0o1000&&!(m&2))T.push('With t, only the owner may delete his things in here.');if(f&&(m&4)&&!(m&1))T.push('Others can see the names, but cannot get in.');if(f&&!(m&4)&&(m&1))T.push('Others can go through, if they know the name.');const x=$('#t');x.className='say '+(m&2&&!(m&0o1000&&f)?'wrong':'');x.textContent=T.join(' ')||((m&7)===0?'Strangers are locked out.':'Nothing unusual.')};
$('#g').onclick=e=>{const b=e.target.closest('button');if(!b)return;m^=+b.dataset.b;draw()}`,
  '.g{display:grid;grid-template-columns:3.4rem repeat(4,1fr);gap:5px;align-items:center;text-align:center;margin:8px 0}.g small{color:var(--ink-2)}.g button{min-height:42px;padding:0;border:2px solid var(--line);background:var(--paper-2);color:var(--ink-2);font:600 17px ui-monospace,monospace}.g button[aria-pressed=true]{background:var(--link);border-color:var(--link);color:var(--paper)}.n{display:flex;justify-content:space-around;font:700 21px ui-monospace,monospace;margin:9px 0}#t{min-height:5.6em}',
);

export const forks: Block = toy(
  'A program calls fork() several times in a row, and then says hello. How often do you read it?',
  `${words('n', 'fork() is called', ['never', 'once', 'twice', '3 times', '4 times'], 1)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `${COLORS}
draw=()=>{const n=v('n'),[g,w,h]=fit($('#c'),190),row=(h-34)/4,N=2**n;g.clearRect(0,0,w,h);const X=(k,l)=>w*(k+.5)/2**l,Y=l=>17+l*row;g.lineWidth=2;for(let l=0;l<n;l++)for(let k=0;k<2**l;k++)for(const d of [0,1]){g.strokeStyle=color(d?'draw-red':'draw-blue');g.setLineDash(d?[]:[4,4]);g.beginPath();g.moveTo(X(k,l),Y(l));g.lineTo(X(2*k+d,l+1),Y(l+1));g.stroke()}g.setLineDash([]);for(let l=0;l<=n;l++)for(let k=0;k<2**l;k++){g.fillStyle=color(k%2?'draw-red':'draw-blue');g.beginPath();g.arc(X(k,l),Y(l),l<4?9:7,0,7);g.fill()}
$('#t').innerHTML=(n?'Each fork doubles: '+Array(n).fill(2).join(' · ')+' = ':'')+'<b>'+N+(N>1?' processes':' process')+'</b>, so hello comes '+(N>1?N+' times.':'once.')+(n?' Blue is still the old one, red is a new child.':'')}`,
  '#t{min-height:4.2em}',
);

export const intime: Block = toy(
  'Three tasks that come again and again. Each has to be finished before it comes the next time. Make the blue one longer!',
  `${choose('r', ['Shortest period first', 'Earliest deadline first'])}${slide('z', 'Blue needs', 1, 5, 2, ' ms')}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `${COLORS}
draw=()=>{const c=v('z'),T=[[4,1],[6,c],[12,3]],r=v('r'),U=T.reduce((s,x)=>s+x[1]/x[0],0),N=24,rest=[0,0,0],dl=[0,0,0],seq=[],miss=[];for(let t=0;t<N;t++){T.forEach((x,i)=>{if(t%x[0]===0){if(rest[i]>0)miss.push([i,t]);rest[i]=x[1];dl[i]=t+x[0]}});const L=[0,1,2].filter(i=>rest[i]>0).sort((a,b)=>r?dl[a]-dl[b]||a-b:T[a][0]-T[b][0]);seq.push(L.length?L[0]:-1);if(L.length)rest[L[0]]--}T.forEach((x,i)=>{if(rest[i]>0)miss.push([i,N])});
const [g,w,h]=fit($('#c'),136),X=t=>8+(w-16)*t/N,u=X(1)-X(0),K=['draw-red','draw-blue','gold'];g.clearRect(0,0,w,h);[0,1,2].forEach(i=>{const y=6+i*36;g.strokeStyle=color('line');g.lineWidth=1.5;for(let t=0;t<=N;t+=T[i][0]){g.beginPath();g.moveTo(X(t),y);g.lineTo(X(t),y+28);g.stroke()}g.fillStyle=color(K[i]);seq.forEach((k,t)=>{if(k===i)g.fillRect(X(t)+.5,y+6,u-1,20)})});g.font='700 16px system-ui';miss.forEach(([i,t])=>txt(g,'✕',Math.min(X(t),w-8),6+i*36+24,'bad','center'));g.font='12px system-ui';for(let t=0;t<=N;t+=4)txt(g,t,X(t),h-6,'ink-2','center');
const x=$('#t');x.className='say '+(miss.length?'wrong':'good');x.innerHTML='The processor is needed for <b>'+Math.round(U*100)+'%</b>. '+(miss.length?miss.length+(miss.length===1?' deadline is':' deadlines are')+' missed.'+(U<=1?' There would be enough time, the order is wrong!':' Nobody can help here: more than 100%.'):'Everything is ready in time.')}`,
  '#t{min-height:4.2em}#r button{font-size:13px;padding:0 .35em}',
);
