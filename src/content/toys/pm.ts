/** Toys about planning. */
import type { Block } from '../types.ts';
import { choose, slide, toy } from './kit.ts';

export const crit: Block = toy(
  'Make single tasks longer or shorter. When does the end move, and when not?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('a', 'A  Interviews', 1, 6, 2, ' d')}${slide('b', 'B  Design', 1, 9, 4, ' d')}${slide('d', 'C  Database', 1, 9, 3, ' d')}${slide('e', 'D  Screens', 1, 9, 5, ' d')}${slide('f', 'E  Test', 1, 5, 2, ' d')}<p class="say" id="t"></p>`,
  `
draw=()=>{const A=v('a'),B=v('b'),C=v('d'),D=v('e'),E=v('f'),up=A+B+D,low=A+C,m=Math.max(up,low),end=m+E;const R=[['A',0,A,1],['B',A,B,up>=low],['C',A,C,low>=up],['D',A+B,D,up>=low],['E',m,E,1]];
const [g,w,h]=fit($('#c'),156),L=22,X=t=>L+(w-L-8)*t/Math.max(16,end);g.clearRect(0,0,w,h);g.font='700 13px system-ui';for(let t=0;t<=Math.max(16,end);t+=2){g.strokeStyle=color('line');g.lineWidth=1;g.beginPath();g.moveTo(X(t),0);g.lineTo(X(t),h-16);g.stroke();g.fillStyle=color('ink-2');g.textAlign='center';g.font='11px system-ui';g.fillText(t,X(t),h-3)}
R.forEach(([n,s,l,k],i)=>{const y=4+i*27;g.fillStyle=color('ink');g.textAlign='left';g.font='700 14px system-ui';g.fillText(n,4,y+16);const slack=(n==='C'?up-low:n==='B'||n==='D'?low-up:0);if(slack>0){g.fillStyle=color('paper-2');g.strokeStyle=color('ink-2');g.setLineDash([3,3]);g.strokeRect(X(s+l),y+3,X(s+l+slack)-X(s+l),16);g.setLineDash([])}g.fillStyle=k?color('draw-red'):color('draw-blue');g.beginPath();g.roundRect(X(s),y,Math.max(4,X(s+l)-X(s)-1),22,5);g.fill()});
const s=Math.abs(up-low);$('#t').textContent='Finished after '+end+' days. '+(s===0?'Both ways are equally long: every day of delay hurts.':up>low?'Red is the critical path: A, B, D, E. C has '+s+(s===1?' day':' days')+' of slack.':'Now C is critical! B and D have '+s+(s===1?' day':' days')+' of slack.')}`,
);

export const brooks: Block = toy(
  'Four people need 12 more weeks, but the deadline is in 8. The boss gives you more people. Does it help?',
  `${slide('n', 'New people', 0, 10, 0)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
const run=n=>{let left=48,w=0;while(left>0&&w<60){const learned=Math.min(1,w/10),teach=n*(1-learned)*.45,all=4+n,talk=(all*(all-1)/2-6)*.08;left-=Math.max(.8,4-teach+n*learned-talk);w++}return w};
draw=()=>{const n=v('n'),[g,w,h]=fit($('#c'),150),W=Array.from({length:11},(_,i)=>run(i)),bw=(w-16)/11,top=Math.max(...W)+2;g.clearRect(0,0,w,h);W.forEach((x,i)=>{const H=(h-34)*x/top;g.fillStyle=i===n?color('draw-red'):color('line');g.beginPath();g.roundRect(8+i*bw+2,h-18-H,bw-4,H,4);g.fill();g.fillStyle=color(i===n?'ink':'ink-2');g.textAlign='center';g.font=(i===n?'700 ':'')+'12px system-ui';g.fillText(x,8+i*bw+bw/2,h-22-H);g.fillText('+'+i,8+i*bw+bw/2,h-4)});
const all=4+n,l=all*(all-1)/2;$('#t').textContent=n===0?'12 weeks. And 6 connections between 4 people.':W[n]+' weeks, with '+l+' connections between '+all+' people. '+(W[n]>12?'It gets later: your best people teach, and everybody has to talk to everybody.':'Nothing won: the new ones have to learn first, and your people teach them.')}`,
);

export const guess: Block = toy(
  'How long will it take? Give three answers instead of one.',
  `${slide('o', 'If all goes well', 1, 20, 4, ' d')}${slide('m', 'Most likely', 1, 30, 6, ' d')}${slide('p', 'If all goes wrong', 1, 60, 20, ' d')}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
draw=()=>{const o=v('o'),m=v('m'),p=v('p'),x=$('#t');if(!(o<=m&&m<=p)){x.className='say wrong';x.textContent='The three have to go up: good, likely, bad.';const [g,w,h]=fit($('#c'),120);g.clearRect(0,0,w,h);return}
const e=(o+4*m+p)/6,s=(p-o)/6,a=1+4*(m-o)/((p-o)||1),b=1+4*(p-m)/((p-o)||1);const f=t=>p===o?1:Math.pow((t-o)/(p-o),a-1)*Math.pow((p-t)/(p-o),b-1);const [g,w,h]=fit($('#c'),120),X=t=>14+(w-28)*(t-o)/((p-o)||1);let top=0;for(let i=0;i<=100;i++)top=Math.max(top,f(o+(p-o)*i/100));g.clearRect(0,0,w,h);g.beginPath();g.moveTo(X(o),h-18);for(let i=0;i<=100;i++){const t=o+(p-o)*i/100;g.lineTo(X(t),h-18-(h-34)*f(t)/top)}g.lineTo(X(p),h-18);g.fillStyle=color('draw-blue');g.globalAlpha=.8;g.fill();g.globalAlpha=1;g.strokeStyle=color('draw-red');g.lineWidth=3;g.beginPath();g.moveTo(X(e),8);g.lineTo(X(e),h-18);g.stroke();g.fillStyle=color('ink');g.font='12px system-ui';g.textAlign='center';g.fillText(o,X(o),h-4);g.fillText(p,X(p),h-4);if(Math.abs(X(e)-X(o))>26&&Math.abs(X(e)-X(p))>26)g.fillText(e.toFixed(1),X(e),h-4);
x.className='say';x.textContent='Expected: ('+o+' + 4 × '+m+' + '+p+') / 6 = '+e.toFixed(1)+' days. Say “'+Math.round(e)+' to '+Math.ceil(e+s)+' days”.'}`,
);

export const wip: Block = toy(
  'Two programmers, one tester. How many tickets may be in progress at the same time?',
  `${slide('n', 'Limit', 1, 14, 12)}<div id="b"></div><div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
const sim=lim=>{let seed=9;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;let dev=[],test=[],done=[],id=0,H=[];const D=40;for(let d=0;d<D;d++){while(dev.length+test.length<lim)dev.push({id:id++,at:d,left:2+Math.floor(r()*3),t:1+Math.floor(r()*3)});const share=Math.max(1,dev.length/2),slow=share<=1?1:1/(1+.16*(share-1));let work=2*slow;for(const x of dev){if(work<=0)break;const u=Math.min(1,work,x.left);x.left-=u;work-=u}for(const x of dev.filter(x=>x.left<=0.01))test.push(x);dev=dev.filter(x=>x.left>0.01);let q=1;for(const x of test){if(q<=0)break;const u=Math.min(q,x.t);x.t-=u;q-=u}done.push(...test.filter(x=>x.t<=0).map(x=>({...x,end:d+1})));test=test.filter(x=>x.t>0);H.push([dev.length,test.length,done.length])}const late=done.filter(x=>x.at>4);const l=late.length?late:done;return {H,done:done.length,lead:l.length?l.reduce((s,x)=>s+x.end-x.at,0)/l.length:D,dev,test}};
draw=()=>{const s=sim(v('n')),box=(n,k)=>'<div><b>'+n+'</b>'+Array.from({length:Math.min(12,k)},()=>'<i></i>').join('')+'</div>';$('#b').innerHTML=box('Coding',s.dev.length)+box('Waiting, testing',s.test.length)+box('Done',s.done);
const [g,w,h]=fit($('#c'),104),X=t=>6+(w-12)*t/39,top=Math.max(...s.H.map(x=>x[0]+x[1]+x[2])),Y=n=>h-6-(h-14)*n/top;g.clearRect(0,0,w,h);[[x=>x[0]+x[1]+x[2],'line'],[x=>x[1]+x[2],'gold'],[x=>x[2],'draw-blue']].forEach(([f,c])=>{g.fillStyle=color(c);g.beginPath();g.moveTo(X(0),h-6);s.H.forEach((x,t)=>g.lineTo(X(t),Y(f(x))));g.lineTo(X(39),h-6);g.fill()});
$('#t').textContent='After 40 days: '+s.done+' done. Each ticket took '+s.lead.toFixed(1)+' days from start to finish.'+(v('n')>8?' Everything is begun, hardly anything is finished.':v('n')<2?' Two of the three often have nothing to do.':'')}`,
  '#b{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}#b div{background:var(--paper-2);border-radius:7px;padding:6px;min-height:78px;align-content:start;display:flex;flex-wrap:wrap;gap:4px}#b b{flex:1 0 100%;font-size:12.5px}#b i{width:17px;height:13px;border-radius:3px;background:var(--gold)}',
);
export const status: Block = toy(
  'Money and work, in week 10 of 20. The whole project has a budget of ₱200,000.',
  `${slide('e', 'Work really done', 10, 90, 40, '%', 5)}${slide('a', 'Money really spent', 20, 180, 120, ' K', 5)}<table><tr><td>Planned until today (PV)</td><td>₱100&nbsp;K</td></tr><tr><td>Value of the finished work (EV)</td><td id="ev"></td></tr><tr><td>Spent (AC)</td><td id="ac"></td></tr></table>${choose('k', ['Money', 'Time'])}<p class="say" id="t"></p>`,
  `
draw=()=>{const ev=200*v('e')/100,ac=v('a'),cpi=ev/ac,spi=ev/100,x=$('#t');$('#ev').textContent='₱'+ev+'\u00a0K';$('#ac').textContent='₱'+ac+'\u00a0K';const k=v('k'),q=k?spi:cpi;x.className='say '+(q>=1?'good':q>=.9?'':'wrong');x.textContent=k?'SPI = '+ev+' / 100 = '+spi.toFixed(2)+'. '+(spi>=1?'You are on time, or ahead.':'For each planned hour, only '+Math.round(spi*60)+' minutes of work are finished.'):'CPI = '+ev+' / '+ac+' = '+cpi.toFixed(2)+'. '+(cpi>=1?'You get more for a peso than planned.':'One peso brings you '+Math.round(cpi*100)+' centavos of work.')+' If it goes on like this, the whole thing costs ₱'+Math.round(200/cpi)+' K.'}`,
);
