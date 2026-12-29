/** Toys for the ones who keep servers alive. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';

export const nines: Block = toy(
  'How many minutes may it be broken? Move the promise. Then put more parts in a row, and give each one a twin.',
  `${words('p', 'Each part works', ['99 %', '99.5 %', '99.9 %', '99.95 %', '99.99 %'], 2)}${slide('n', 'Parts in a row', 1, 8, 1)}${choose('t', ['One of each', 'Two of each'])}<div id="r"></div><div class="stage" id="s"><b></b><span>broken in one month</span></div><p class="say" id="t2"></p>`,
  `
const P=[.99,.995,.999,.9995,.9999],N=['web','app','data','DNS','login','pay','mail','map'];
const long=m=>m>=2880?(m/1440).toFixed(1)+' days':m>=120?(m/60).toFixed(1)+' hours':m>=2?Math.round(m)+' minutes':Math.max(1,Math.round(m*60))+' seconds';
draw=()=>{const n=v('n'),t=v('t'),one=t?1-(1-P[v('p')])**2:P[v('p')],all=one**n,m=(1-all)*30*1440;$('#r').innerHTML=N.slice(0,n).map(x=>'<span>'+(t?'<i>'+x+'</i>':'')+'<i>'+x+'</i></span>').join('<u>›</u>');const s=$('#s');s.querySelector('b').textContent=long(m);s.className='stage '+(m>400?'bad':m>60?'so':'ok');
$('#t2').textContent=n===1&&!t?'Alone, it is as good as it is.':t?'Both twins would have to be broken at the same moment. That is rare, as long as they do not hang on the same cable.':'All '+n+' have to work at the same time. Together they only reach '+(all*100).toFixed(all>.9995?3:2)+' %. A chain is always worse than its links.'}`,
  '#r{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:10px 0}#r span{display:grid;gap:3px}#r i{font:600 12px system-ui;border:1.5px solid var(--ink-2);border-radius:5px;padding:4px 7px;background:var(--paper);text-align:center;font-style:normal}#r u{text-decoration:none;color:var(--ink-2)}#s{padding:10px;text-align:center;display:grid;border:0;border-radius:10px;color:#fff}#s b{font:750 25px system-ui}#s span{font-size:14px}#s.bad{background:#8a1a2e}#s.so{background:#8a5a00}#s.ok{background:#23703a}#t2{min-height:4.2em}',
);

export const cron: Block = toy(
  'Five fields, and a machine that never sleeps. Tap a field to change it, and read what comes out.',
  `<div id="g"></div><code id="x"></code><p id="w"></p><ol id="o"></ol><p class="say" id="t"></p>`,
  `
const F=[['minute',['0','30','*/15','*']],['hour',['2','8','9-17','*/6','*']],['day',['*','1','15']],['month',['*','12']],['weekday',['*','1','1-5','0']]],D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];let at=[0,0,0,0,0];
const has=(f,n)=>{if(f==='*')return true;let m=/^\\*\\/(\\d+)$/.exec(f);if(m)return n%m[1]===0;m=/^(\\d+)-(\\d+)$/.exec(f);if(m)return n>=+m[1]&&n<=+m[2];return n===+f};
draw=()=>{const f=F.map(([,l],i)=>l[at[i]]);$('#g').innerHTML=F.map(([n],i)=>'<button type="button" data-i="'+i+'"><b>'+f[i]+'</b><small>'+n+'</small></button>').join('');$('#x').textContent=f.join(' ')+'  backup.sh';const out=[];let t=Date.UTC(2026,5,1,9,1);for(let k=0;k<600000&&out.length<4;k++,t+=60000){const d=new Date(t),both=f[2]!=='*'&&f[4]!=='*',a=has(f[2],d.getUTCDate()),b=has(f[4],d.getUTCDay());if(has(f[3],d.getUTCMonth()+1)&&(both?a||b:a&&b)&&has(f[1],d.getUTCHours())&&has(f[0],d.getUTCMinutes()))out.push(d)}
$('#w').textContent='It is Monday, June 1, 9 in the morning. It runs next:';$('#o').innerHTML=out.map(d=>'<li>'+D[d.getUTCDay()]+', '+M[d.getUTCMonth()]+' '+d.getUTCDate()+', '+String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')+'</li>').join('');
const e=f[0]==='*';$('#t').className='say '+(e?'wrong':'');$('#t').textContent=e?'A star in the first field means: every minute'+(f[1]==='*'?'. 1,440 times a day.':' of these hours. 60 times, and not once. The oldest mistake in this field.'):f[2]!=='*'&&f[4]!=='*'?'Careful: with a day and a weekday, one of the two is enough. So it also runs on every '+(f[4]==='1-5'?'working day':D[+f[4]%7])+'.':f[1]==='*'?'Once in every hour'+(f[0]==='*/15'?', and four times at that.':'.'):'One line, and nobody has to get up for it.'};
$('#g').onclick=e=>{const i=e.target.closest('button')?.dataset.i;if(i===undefined)return;at[i]=(at[i]+1)%F[i][1].length;draw()};`,
  '#g{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}#g button{display:grid;gap:1px;justify-items:center;padding:7px 0;min-width:0}#g b{font:700 16px ui-monospace,monospace}#g small{font-size:9.5px;letter-spacing:-.03em;color:var(--ink-2)}#x{display:block;margin:10px 0 4px;padding:8px 11px;border-radius:8px;background:#141b33;color:#dfe6ff;font:600 14px ui-monospace,monospace;white-space:pre}#w{margin:6px 0 2px;font-size:14px;color:var(--ink-2)}#o{margin:0;padding-left:1.4em;font-weight:600;min-height:5.6em}#t{min-height:4.2em}',
);

export const tapes: Block = toy(
  'Every evening at 10, something is saved. Choose a plan, and then the moment when the disk dies.',
  `${choose('p', ['All, each day', 'Only what is new', 'All since Sunday'])}${words('d', 'The disk dies on', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 3)}${slide('h', 'at', 6, 21, 15, ':00')}<div id="g"></div><small id="u">GB for each backup. Blue: needed to get everything back.</small><p class="say" id="t"></p>`,
  `
const D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],PL=['full','incremental','differential'];
draw=()=>{const p=v('p'),d=v('d')+1,h=v('h'),size=i=>i===0||p===0?100:p===1?6:6*i,need=i=>i<d&&(p===0?i===d-1:p===1?true:i===0||i===d-1);let sum=0;$('#g').innerHTML=D.map((n,i)=>{const s=size(i);sum+=s;return '<div class="'+(i>=d?'off':need(i)?'on':'')+'"><b style="height:'+(6+s*.86)+'px"></b><span>'+n+'</span><small>'+(i>=d?(i===d?'✕':'·'):s)+'</small></div>'}).join('');const k=D.filter((_,i)=>need(i)).length;
$('#t').textContent='You need '+(k===1?'one backup':k+' backups')+' to get everything back, and lose the last '+(h+2)+' hours. One week of this plan takes '+sum+' GB. '+(p===0?'Simple to restore, and expensive.':p===1?(k>3?'If a single one of the '+k+' is broken, everything after it is gone.':'Cheap. But every link of the chain has to hold.'):'Always two at most: Sunday, and the last one. The middle way.')}`,
  '#g{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;align-items:end;height:142px;margin:12px 0 4px}#g div{display:grid;justify-items:center;align-content:end;gap:3px;height:142px}#g b{display:block;width:100%;border-radius:4px;background:var(--line);transition:height .25s}#g .on b{background:var(--draw-blue)}#g .off{opacity:.45}#g .off b{height:6px!important}#g span{font:600 12.5px system-ui}#g small,#u{font-size:12px;color:var(--ink-2)}#t{min-height:5.6em}',
);

export const full: Block = toy(
  'It is Monday. The disk has 200 GB, and every day a bit more of it is gone. When does the alarm come, and when does everything stop?',
  `${slide('u', 'In use today', 60, 195, 150, ' GB', 5)}${slide('g', 'More every day', 1, 20, 5, ' GB')}${choose('a', ['Alarm at 90 % full', 'Alarm 5 days before'])}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
const D=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
draw=()=>{const u=v('u'),r=v('g'),end=(200-u)/r,bell=Math.max(0,v('a')?end-5:(180-u)/r),span=Math.max(14,Math.min(40,Math.ceil(end)+2)),[g,w,h]=fit($('#c'),150),x=d=>34+d/span*(w-44),y=n=>h-22-n/200*(h-40);g.font='12px system-ui';g.fillStyle=color('ink-2');g.textAlign='right';g.fillText('200',29,y(200)+4);g.fillText('0',29,y(0)+4);g.strokeStyle=color('draw-red');g.setLineDash([5,4]);g.beginPath();g.moveTo(34,y(200));g.lineTo(w-8,y(200));g.stroke();g.setLineDash([]);g.strokeStyle=color('line');g.beginPath();g.moveTo(34,y(0));g.lineTo(w-8,y(0));g.stroke();
g.strokeStyle=color('draw-blue');g.lineWidth=3;g.beginPath();g.moveTo(x(0),y(u));g.lineTo(x(Math.min(end,span)),y(Math.min(200,u+r*Math.min(end,span))));if(end<span)g.lineTo(x(span),y(200));g.stroke();g.lineWidth=1;const mark=(d,c,t)=>{if(d>span)return;g.fillStyle=color(c);g.beginPath();g.arc(x(d),y(Math.min(200,u+r*d)),6,0,7);g.fill();g.fillStyle=t==='alarm'?color('ink-2'):g.fillStyle;g.textAlign=d>span*.75?'right':'left';g.fillText(t,x(d)+(d>span*.75?-9:9),y(Math.min(200,u+r*d))+(t==='full'?-9:17))};if(end-bell>.4)mark(bell,'gold','alarm');mark(end,'draw-red','full');g.fillStyle=color('ink-2');g.textAlign='left';g.fillText('today',34,h-5);g.textAlign='right';g.fillText('in '+span+' days',w-8,h-5);
const left=end-bell,day=D[Math.floor(end)%7],hrs=Math.round(left*24);$('#t').className='say '+(left<1.5?'wrong':left<3?'':'good');$('#t').textContent='Full in '+(end<1?'less than a day':end.toFixed(end%1?1:0)+' days')+', on a '+day+'. After the alarm you have '+(hrs<48?hrs+' hours':left.toFixed(1)+' days')+'. '+(left<1.5?(v('a')?'It was already late when you looked.':'90 % sounds early. At '+r+' GB a day it is not.'):v('a')?'The question is never how full it is, but how long it lasts.':'Enough, for once. It depends on how fast it grows, and the alarm does not know that.')}`,
  '#t{min-height:5.6em}',
);

export const agdlp: Block = toy(
  'The folder Prices. Put people into the groups on the left. The rights hang only on the group on the right.',
  `<div id="g"></div><div id="d"></div><p id="r"></p><p class="say" id="t"></p>`,
  `
const P=['Ana','Ben','Lia'],G=['G-Sales','G-Bakery'];let m=[[1,0],[0,1],[0,0]],in_=[1,0],rd=[0,1];
draw=()=>{$('#g').innerHTML='<table><tr><th></th>'+G.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+P.map((n,i)=>'<tr><td>'+n+'</td>'+G.map((_,k)=>'<td><button type="button" data-p="'+i+'" data-k="'+k+'" aria-pressed="'+!!m[i][k]+'">'+(m[i][k]?'in':'–')+'</button></td>').join('')+'</tr>').join('')+'</table>';$('#d').innerHTML=[['DL-Prices-Change',in_],['DL-Prices-Read',rd]].map(([n,l],j)=>'<div><b>'+n+'</b>'+G.map((x,k)=>'<button type="button" data-j="'+j+'" data-k="'+k+'" aria-pressed="'+!!l[k]+'">'+x+'</button>').join('')+'</div>').join('');
const can=P.map((_,i)=>G.some((_,k)=>m[i][k]&&in_[k])?2:G.some((_,k)=>m[i][k]&&rd[k])?1:0);$('#r').innerHTML=P.map((n,i)=>'<span class="k'+can[i]+'">'+n+': '+['no access','may read','may change'][can[i]]+'</span>').join('');$('#t').textContent=m[2][0]&&!m[2][1]?'Lia is new in Sales. One click, and she has everything that Sales has: here, and in the 40 other folders.':can.every(c=>c===2)?'Now all of them may change the prices. Does the bakery need that?':!in_[0]&&!in_[1]?'Nobody may change the prices any more. Also not on the day before Christmas.':'Lia comes to Sales on Monday. What do you press?'};
document.body.onclick=e=>{const b=e.target.closest('button');if(!b)return;const {p,k,j}=b.dataset;if(p!==undefined)m[p][k]^=1;else if(j!==undefined)(+j?rd:in_)[k]^=1;else return;draw()};`,
  'table{width:100%;border-collapse:collapse}th{font:600 13px system-ui;color:var(--ink-2);padding:4px}td{padding:3px;text-align:center;font-weight:600}td:first-child{text-align:left}td button{min-height:36px;width:100%}#d{display:grid;gap:7px;margin:11px 0}#d div{display:flex;flex-wrap:wrap;align-items:center;gap:6px;border:1.5px solid var(--ink-2);border-radius:8px;padding:8px}#d b{font:700 13.5px system-ui;flex:1 1 100%}#d button{min-height:34px;font-size:13.5px}#r{display:flex;flex-wrap:wrap;gap:6px;margin:0}#r span{border-radius:14px;padding:4px 10px;font:600 13.5px system-ui}#r .k0{background:#f6c9cf;color:#7a1526}#r .k1{background:#fff3cf;color:#5a4200}#r .k2{background:#d5eedd;color:#14532d}#t{min-height:4.2em}',
);

export const rollout: Block = toy(
  'An update for 200 cash registers. What nobody knows yet: it freezes every register after an hour. How do you bring it out?',
  `${choose('p', ['All at once', 'In waves'])}${words('w', 'Between two waves you wait', ['10 minutes', '2 hours', '1 day'], 0)}<div class="stage" id="s"></div><div class="bar"><button type="button" id="b">Roll it out</button></div><p class="say" id="t"></p>`,
  `
let n=null;const dots=(on,bad)=>$('#s').innerHTML=Array.from({length:200},(_,i)=>'<i class="'+(i<bad?'x':i<on?'o':'')+'"></i>').join('');
draw=()=>{n=null;dots(0,0);$('#t').className='say';$('#t').textContent=v('p')?'First 2, then 20, then the rest.':'One click, and it is done. That is what makes it so tempting.'};
$('#b').onclick=()=>{const bad=!v('p')?200:v('w')===0?200:2;dots(bad,bad);$('#t').className='say '+(bad>2?'wrong':'good');$('#t').textContent=!v('p')?'After one hour, all 200 registers stand still. On a Saturday, before lunch. In all branches.':v('w')===0?'Waves, but too fast. After 20 minutes everybody had it, and the mistake only shows after an hour.':'Two registers freeze. You stop, take the update back, and the other 198 never notice. '+(v('w')===2?'A whole day also finds what only happens at night.':'')};`,
  '#s{display:grid;grid-template-columns:repeat(20,1fr);gap:3px;padding:10px}#s i{aspect-ratio:1;border-radius:3px;background:var(--line);transition:background .3s}#s .o{background:var(--draw-blue)}#s .x{background:var(--draw-red)}#t{min-height:4.2em}',
);

export const halves: Block = toy(
  '“The shop does not work!” Somewhere in this chain, something is broken. Tap a place to test whether everything works up to there.',
  `<div id="g"></div><p class="say" id="t"></p><div class="bar"><button type="button" id="b">Another problem</button></div>`,
  `
const N=[['the internet','ping from outside'],['the name','dig shop.example'],['port 443','curl -I https://shop.example'],['the certificate','curl -v …'],['nginx','systemctl status nginx'],['the program','curl localhost:3000'],['the database','psql -c "select 1"'],['the disk','df -h']],H=[5,2,7,1,6,3,4,0];let k=0,bad,lo,hi,n,seen;
const start=()=>{bad=H[k%8];lo=0;hi=7;n=0;seen={};draw()};
draw=()=>{if(bad===undefined)return start();$('#g').innerHTML=N.map(([x,c],i)=>'<button type="button" data-i="'+i+'" class="'+(seen[i]==='ok'||i<lo?'ok':seen[i]==='no'?'no':i>hi?'dark':'')+(lo===hi&&i===lo?' here':'')+'"><b>'+x+'</b><small>'+c+'</small></button>').join('');const over=lo===hi;$('#t').className='say '+(over&&n<=3?'good':'');$('#t').textContent=over?'Found: '+N[lo][0]+', with '+n+(n===1?' test. ':' tests. ')+(n<=3?'Eight places, three tests. Always ask in the middle.':'It works from top to bottom, too. But with a test in the middle, half of the places are gone each time.'):n===0?'Eight places. How many tests do you need?':'Still possible: '+(hi-lo+1)+' places.'};
$('#g').onclick=e=>{const i=e.target.closest('button')?.dataset.i;if(i===undefined||lo===hi)return;n++;if(+i<bad){seen[i]='ok';lo=Math.max(lo,+i+1)}else{seen[i]='no';hi=Math.min(hi,+i)}draw()};$('#b').onclick=()=>{k++;start()};`,
  '#g{display:grid;gap:4px}#g button{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:38px;padding:4px 11px;text-align:left}#g b{font:650 15px system-ui}#g small{font:12px ui-monospace,monospace;color:var(--ink-2)}#g .ok{background:#d5eedd;color:#14532d;border-color:#8cc5a0}#g .no{background:#f6c9cf;color:#7a1526;border-color:#d98a96}#g .ok small,#g .no small{color:inherit}#g .dark{opacity:.4}#g .here{outline:3px solid var(--draw-red);outline-offset:1px;opacity:1}#t{min-height:4.2em}',
);

export const bill: Block = toy(
  'Rent some machines. The prices are only an example, but the surprise at the end of the month is real.',
  `${words('s', 'Size', ['small', 'medium', 'large', 'huge'], 1)}${slide('n', 'Machines', 1, 10, 3)}${words('h', 'They run', ['8 hours, Mon to Fri', '14 hours a day', 'always'], 2)}${slide('f', 'Forgotten test machines', 0, 6, 0)}<div class="stage" id="m"><b></b><span>in one month</span></div><div id="g"></div><p class="say" id="t"></p>`,
  `
const P=[2,4,8,16],H=[174,426,730];
draw=()=>{const p=P[v('s')],n=v('n'),h=H[v('h')],f=v('f'),run=p*n*h,lost=f*P[1]*730,all=run+lost,full=p*n*730,peso=x=>'₱'+Math.round(x).toLocaleString('en-US');$('#m b').textContent=peso(all);$('#g').innerHTML=[['machines that work',run,''],['forgotten ones',lost,'bad'],['saved by switching off',full-run,'off']].filter(x=>x[1]>0).map(([t,x,c])=>'<div class="'+c+'"><span>'+t+'</span><i style="width:'+Math.max(3,x/Math.max(full,all)*100)+'%"></i><b>'+peso(x)+'</b></div>').join('');
$('#t').textContent=f?f+(f===1?' machine that nobody uses':' machines that nobody uses')+', and nobody dares to switch off. '+peso(lost*12)+' in a year.':v('h')===0?'Only when somebody works: that is a quarter of the price. For test machines, always.':v('s')===3?'Huge, just to be safe. Look after two weeks how much of it is really in use.':v('h')===2&&n>5?'Do all of them have to run at night, too? Who orders bread at 3 AM?':'Price for an hour, times hours, times machines. More is not behind it.'}`,
  '#m{padding:10px;text-align:center;display:grid;border:0;border-radius:10px;color:#fff;background:#23408f;margin:10px 0}#m b{font:750 25px system-ui}#m span{font-size:13px}#g{display:grid;gap:6px;min-height:104px;align-content:start}#g div{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center;font-size:14px}#g b{grid-area:1/2}#g i{grid-area:2/1/3/3;height:9px;border-radius:5px;background:var(--draw-blue)}#g .bad i{background:var(--draw-red)}#g .off i{background:var(--line)}#t{min-height:4.2em}',
);
