/** Toys for Introduction to Human-Computer Interaction. In most of them, the student is the person who is tested. */
import type { Block } from '../types.ts';
import { choose, slide, toy } from './kit.ts';

export const stove: Block = toy(
  'A pot boils over. Turn off the right burner, as quickly as you can. Eight times with each stove.',
  `${choose('k', ['Knobs in a row', 'Knobs like the burners'])}<div class="stage" id="st"><div id="top"><i></i><i></i><i></i><i></i></div><div id="kn"></div></div><p class="say" id="t"></p>`,
  `
const MAP=[[2,0,3,1],[0,1,2,3]];let now=-1,n=0,bad=0,t0=0,sum=0,kk=-1,res=[0,0];
const paint=w=>{$$('#top i').forEach((e,i)=>{e.className=i===now?'hot':i===w?'cold':'';e.textContent=i===now?'boils over!':i===w?'this one':''})};
const next=()=>{let x;do{x=Math.floor(Math.random()*4)}while(x===now);now=x;t0=performance.now();paint(-1)};
const say=()=>{const x=$('#t'),line=k=>res[k]?(k?'Like the burners: ':'In a row: ')+res[k][0]+(res[k][0]===1?' mistake, ':' mistakes, ')+res[k][1].toFixed(1)+' s each. ':'';x.textContent=n<8?'Pot '+(n+1)+' of 8. Mistakes: '+bad+'.':line(0)+line(1)+(res[0]&&res[1]?'Same person, same day.':'Now try the other stove.')};
draw=()=>{const k=v('k');if(k===kk)return;kk=k;n=bad=sum=0;$('#kn').className=k?'two':'one';$('#kn').innerHTML=MAP[k].map((b,i)=>'<button type="button" data-b="'+b+'" aria-label="Knob '+(i+1)+'"><u></u></button>').join('');now=-1;next();say()};
addEventListener('click',e=>{const b=e.target.closest('#kn button');if(!b||n>7)return;if(+b.dataset.b===now){sum+=performance.now()-t0;n++;if(n===8){res[kk]=[bad,sum/8000];now=-1;paint(-1)}else next()}else{bad++;paint(+b.dataset.b)}say()});`,
  '#st{padding:12px;background:var(--paper-2)}#top{display:grid;grid-template-columns:1fr 1fr;gap:12px 26px;max-width:230px;margin:0 auto}#top i{height:58px;border-radius:50%;border:5px double var(--ink-2);display:grid;place-items:center;font:650 13px system-ui;text-align:center}#top .hot{background:var(--bad);border-color:var(--bad);color:#fff}#top .cold{background:var(--draw-blue);border-color:var(--draw-blue);color:#fff}#kn{display:grid;gap:8px;margin:14px auto 0}#kn.one{grid-template-columns:repeat(4,1fr);max-width:230px}#kn.two{grid-template-columns:1fr 1fr;width:112px}#kn button{padding:0;display:grid;place-items:center}#kn u{width:24px;height:24px;border-radius:50%;background:linear-gradient(90deg,transparent 43%,var(--paper) 43% 57%,transparent 57%) var(--ink)}',
);

export const popout: Block = toy(
  'Find the red circle. Press the button, look, and tap it as soon as you see it.',
  `${choose('k', ['Only one is red', 'Many are red'])}${slide('n', 'Things on the screen', 6, 42, 24, '', 6)}<div class="stage" id="f"></div><p class="say" id="t"></p>`,
  `
let t0=0,R=[[],[]],key='';const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1)+' s';
const say=s=>{$('#t').textContent=s+(R[0].length?' Only one is red: '+avg(R[0])+'.':'')+(R[1].length?' Many are red: '+avg(R[1])+'.':'')};
const idle=s=>{t0=0;$('#f').innerHTML='<button type="button" id="go">Show them</button>';say(s)};
const show2=()=>{const k=v('k'),n=v('n'),f=$('#f'),W=f.clientWidth,H=200,c=Math.max(3,Math.round(Math.sqrt(n*W/H))),r=Math.ceil(n/c),x=Math.floor(Math.random()*n);let s='';for(let i=0;i<n;i++){const a=(i%c+.5)*W/c+(Math.random()-.5)*Math.max(0,W/c-28),b=(Math.floor(i/c)+.5)*H/r+(Math.random()-.5)*Math.max(0,H/r-28);s+='<i class="'+(i===x?'r':k?(i%2?'b':'r q'):'b')+'"'+(i===x?' id="x"':'')+' style="left:'+a.toFixed(0)+'px;top:'+b.toFixed(0)+'px"></i>'}f.innerHTML=s;t0=performance.now()};
draw=()=>{const k=v('k')+'/'+v('n');if(k===key)return;key=k;idle(R[0].length+R[1].length?'':'Try each a few times, also with 6 and with 42 things.')};
$('#f').addEventListener('pointerdown',e=>{if(!t0)return;const b=$('#x').getBoundingClientRect();if(Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<30){const s=(performance.now()-t0)/1000;R[v('k')].push(s);t0=0;$('#f').className='stage found';setTimeout(()=>{$('#f').className='stage';idle(s.toFixed(1)+' seconds.')},450)}});
$('#f').addEventListener('click',e=>{if(e.target.id==='go')show2()});`,
  '#f{height:200px;display:grid;place-items:center;touch-action:manipulation}#f i{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%}#f .b{background:#2f6fd6}#f .r{background:#d8342c}#f .q{border-radius:2px}.found #x{outline:4px solid var(--gold);outline-offset:3px}',
);

export const gestalt: Block = toy(
  'All dots are the same. Move them a little. When do you see rows, and when columns?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('x', 'Space from left to right', 4, 30, 16)}${slide('y', 'Space from top to bottom', 4, 30, 16)}${choose('k', ['Plain', 'Rows in color', 'Columns in boxes'])}<p class="say" id="t"></p>`,
  `
draw=()=>{const x=v('x'),y=v('y'),k=v('k'),[g,w,h]=fit($('#c'),206),C=7,R=5,d=14,W=C*d+(C-1)*x,H=R*d+(R-1)*y,X=(w-W)/2,Y=(h-H)/2;g.clearRect(0,0,w,h);if(k===2)for(let i=0;i<C;i++){g.strokeStyle=color('ink-2');g.lineWidth=2;g.beginPath();g.roundRect(X+i*(d+x)-Math.min(6,x/2-1),Y-7,d+2*Math.min(6,x/2-1),H+14,6);g.stroke()}
for(let j=0;j<R;j++)for(let i=0;i<C;i++){g.fillStyle=k===1&&j%2?color('draw-red'):color('draw-blue');g.beginPath();g.arc(X+i*(d+x)+d/2,Y+j*(d+y)+d/2,d/2,0,7);g.fill()}
$('#t').textContent=k===2?'Columns, however you move them. A box around things is stronger than distance and color.':k===1?(x>y+9?'Color says rows, distance says columns. Now nobody knows.':'Rows. What looks alike belongs together.'):x<y-2?'Rows: what is close belongs together.':x>y+2?'Columns: what is close belongs together.':'Neither. Every distance is the same, so nothing belongs to anything.'}`,
);

export const recall: Block = toy(
  'How many digits can you keep? Look at the number, wait until it is gone, then type it.',
  `${choose('k', ['One long row', 'In groups of three'])}<div class="stage" id="s"></div><div id="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div><p class="say" id="t"></p>`,
  `
let n=4,num='',typed='',st=0,best=[0,0],tm=0,kk=-1;const grp=s=>v('k')?s.replace(/(...)(?=.)/g,'$1 '):s;
const paint=()=>{const s=$('#s');s.innerHTML=st===0?'<button type="button" id="go">Show me '+n+' digits</button>':'<b>'+(st===1?grp(num):grp((typed+'·'.repeat(num.length)).slice(0,num.length)))+'</b>';$('#pad').className=st===2?'on':''};
const say=s=>{$('#t').textContent=s+(best[0]?' Best in one row: '+best[0]+'.':'')+(best[1]?' Best in groups: '+best[1]+'.':'')};
draw=()=>{if(v('k')===kk)return;kk=v('k');clearTimeout(tm);n=4;st=0;paint();say('It gets longer as long as you are right.')};
addEventListener('click',e=>{if(e.target.id==='go'){num='';while(num.length<n){const d=String(Math.floor(Math.random()*10));if(d!==num.slice(-1)&&(num||d!=='0'))num+=d}typed='';st=1;paint();say('Look …');tm=setTimeout(()=>{st=2;paint();say('Now type it.')},500+n*330);return}
const b=e.target.closest('#pad button');if(!b||st!==2)return;typed+=b.dataset.n;paint();if(typed.length<num.length)return;st=0;if(typed===num){best[kk]=Math.max(best[kk],n);n++;say('Right!')}else{const was=grp(num);n=Math.max(3,n-1);say('It was '+was+'.')}setTimeout(paint,700)});`,
  '#s{height:84px;display:grid;place-items:center;background:var(--paper-2)}#s b{font:700 27px ui-monospace,monospace;letter-spacing:.03em}#pad{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;opacity:.35}#pad.on{opacity:1}#pad button{padding:0}',
);

export const sure: Block = toy(
  'Your phone is full. Delete the pictures, one after the other, as quickly as you can.',
  `${choose('k', ['It asks every time', 'It has an undo'])}<div class="stage" id="s"><ul id="l"></ul><div id="q"></div></div><div class="bar"><button type="button" id="d">Delete this one</button><button type="button" id="n">Keep it</button></div><p class="say" id="t"></p>`,
  `
const F=['IMG_2231.jpg','IMG_2232.jpg','IMG_2233.jpg','IMG_2234.jpg','IMG_2235.jpg','Thesis_FINAL.docx','IMG_2236.jpg'],T=5;let i=0,gone=[],ask=0,kk=-1,last=-1,saved=0;
const paint=()=>{const end=i>=F.length;$('#l').innerHTML=F.map((f,k)=>'<li class="'+(gone.includes(k)?'gone':k===i?'on':'')+'">'+f+'</li>').join('');$('#q').innerHTML=ask?'<div><p>Do you really want to delete this file?</p><button type="button" data-a="0">Cancel</button><button type="button" data-a="1">Delete</button></div>':kk&&last>=0?'<p class="snack">'+F[last]+' deleted<button type="button" data-a="2">Undo</button></p>':'';$('#d').disabled=$('#n').disabled=!!ask||end;const x=$('#t'),lost=gone.includes(T);x.className='say '+(end||i>T?(lost?'wrong':'good'):'');x.textContent=i<=T?'':lost?(kk?'Wait, that was your thesis! You still have a moment: press Undo.':'Your thesis is gone. It has asked you, and you have said yes. After the third time, nobody reads the question any more.'):saved?'One tap, and it is back. Nobody had to answer a question six times for that.':'You have looked! Most people press Delete here, because the finger has learned the way.'};
draw=()=>{if(v('k')===kk)return;kk=v('k');i=0;gone=[];ask=0;last=-1;saved=0;paint()};
const del=()=>{gone.push(i);last=i;i++;ask=0;paint()};
addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(e.target.id==='d'){if(kk)del();else{ask=1;paint()}}else if(e.target.id==='n'){last=-1;i++;paint()}else if(a==='1')del();else if(a==='0'){ask=0;i++;paint()}else if(a==='2'){if(last===T)saved=1;gone=gone.filter(x=>x!==last);last=-1;paint()}});`,
  'ul{list-style:none;margin:0;padding:6px 10px}li{padding:4px 6px;border-radius:5px;font-size:15px}.on{background:var(--gold);color:#1c2440;font-weight:650}.gone{text-decoration:line-through;opacity:.4}#q>div{position:absolute;inset:0;display:grid;grid-template-columns:auto auto;gap:8px;place-content:center;background:rgba(20,24,40,.72);padding:16px}#q>div p{grid-column:1/3;color:#fff;margin:0 0 4px;font-weight:650}.snack{display:flex;align-items:center;justify-content:space-between;margin:0;padding:4px 4px 4px 12px;background:var(--ink);color:var(--paper);font-size:14px}.snack button{min-height:36px;background:none;border:0;color:var(--gold)}button:disabled{opacity:.4}',
);

export const fitts: Block = toy(
  'Tap the two bars in turn, always the colored one, as quickly as you can. Then change a slider and do it again.',
  `${slide('w', 'Width of the bars', 14, 90, 40, ' px')}${slide('d', 'From one to the other', 50, 230, 200, ' px')}<div class="stage" id="f"><i></i><i></i></div><p class="say" id="t"></p><div class="stage"><canvas id="c"></canvas></div>`,
  `
let on=0,t0=0,L=[],P=[],miss=0,key='';const len=()=>Math.min(v('d'),$('#f').clientWidth-v('w')-6),ID=()=>Math.log2(len()/v('w')+1);
const place=()=>{const W=$('#f').clientWidth,w=v('w');$$('#f i').forEach((e,i)=>{e.style.width=w+'px';e.style.left=W/2+(i?1:-1)*len()/2-w/2+'px';e.className=i===on?'on':''})};
const graph=()=>{const [g,w,h]=fit($('#c'),132),X=a=>38+(w-50)*a/4.6,Y=s=>h-22-(h-32)*Math.min(1,s/1.2);g.clearRect(0,0,w,h);g.font='12px system-ui';g.fillStyle=color('ink-2');g.strokeStyle=color('line');g.textAlign='right';[0,.4,.8,1.2].forEach(s=>{g.beginPath();g.moveTo(38,Y(s));g.lineTo(w-8,Y(s));g.stroke();g.fillText(s.toFixed(1)+' s',34,Y(s)+4)});g.textAlign='center';[1,2,3].forEach(a=>g.fillText(a,X(a),h-6));g.textAlign='left';g.fillText('easy',38,h-6);g.textAlign='right';g.fillText('hard',w-6,h-6);
if(P.length>2){const n=P.length,mx=P.reduce((s,p)=>s+p[0],0)/n,my=P.reduce((s,p)=>s+p[1],0)/n,q=P.reduce((s,p)=>s+(p[0]-mx)**2,0);if(q>.05){const b=P.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0)/q,a=my-b*mx;g.strokeStyle=color('draw-red');g.lineWidth=2.5;g.beginPath();g.moveTo(X(.5),Y(a+b*.5));g.lineTo(X(4.4),Y(a+b*4.4));g.stroke();g.lineWidth=1}}
P.forEach(p=>{g.fillStyle=color('draw-blue');g.beginPath();g.arc(X(p[0]),Y(p[1]),5,0,7);g.fill()})};
draw=()=>{const k=v('w')+'/'+v('d'),fresh=k!==key;if(fresh){key=k;L=[];t0=0;miss=0}place();graph();if(fresh)$('#t').textContent='Difficulty: log2('+Math.round(len())+' / '+v('w')+' + 1) = '+ID().toFixed(1)+'. Tap the colored bar to begin.'};
$('#f').addEventListener('pointerdown',e=>{const f=$('#f').getBoundingClientRect(),W=f.width,w=v('w'),c=W/2+(on?1:-1)*len()/2,x=e.clientX-f.left;if(Math.abs(x-c)>w/2+1){miss++;return}const t=performance.now();if(t0)L.push((t-t0)/1000);t0=t;on=1-on;place();if(L.length===8){const m=L.reduce((a,b)=>a+b,0)/8;P.push([ID(),m]);$('#t').textContent='Difficulty '+ID().toFixed(1)+': '+m.toFixed(2)+' s per tap'+(miss?', '+miss+' missed':'')+'. '+(P.length<3?'Now with other bars.':'The dots lie more or less on a line. That is the law of Fitts.');L=[];t0=0;miss=0;graph()}else $('#t').textContent=(8-L.length)+' more …'});`,
  '#f{height:86px;touch-action:manipulation}#f i{position:absolute;top:0;bottom:0;background:var(--line);border-radius:4px}#f .on{background:var(--draw-red)}',
);

export const slowly: Block = toy(
  'Press the button on the phone, and feel how long it is.',
  `${choose('s', ['0.1 s', '1 s', '3 s', '10 s'], 1)}${choose('k', ['Nothing', 'A wheel', 'A bar'])}<div class="stage" id="f"><button type="button" id="b">Show my grades</button><div id="o"></div></div><p class="say" id="t"></p>`,
  `
let run=0,more=0,id=0,key='';const S=[.1,1,3,10];
const SAY=['You feel no waiting at all. The button itself seems to do it.','You notice it, but your thoughts stay where they are.','Now you want a sign that something is happening.','This is about the limit. After that, people begin with something else.'];
draw=()=>{const k=v('s')+'/'+v('k');if(k===key)return;key=k;run=0;clearInterval(id);$('#o').innerHTML='';$('#t').textContent='Ready.'};
const done=()=>{run=0;$('#o').innerHTML='<table><tr><td>Mathematics</td><td>2.5</td></tr><tr><td>Programming</td><td>3.5</td></tr></table>';$('#t').textContent=SAY[v('s')]+(more?' You have pressed '+more+(more===1?' more time':' more times')+'. In a payment app, that would be '+(more+1)+' payments.':'')};
$('#b').addEventListener('click',()=>{if(run){more++;return}run=1;more=0;const T=S[v('s')]*1000,k=v('k'),t0=performance.now();$('#t').textContent='…';$('#o').innerHTML=k===1?'<div class="w"></div>':k===2?'<div class="p"><i></i></div><small></small>':'';clearInterval(id);id=setInterval(()=>{const q=(performance.now()-t0)/T;if(q>=1){clearInterval(id);done();return}const i=$('#o i');if(i){i.style.width=q*100+'%';$('#o small').textContent='Term '+Math.min(6,1+Math.floor(q*6))+' of 6'}},40)});`,
  '#f{padding:14px;min-height:178px;background:var(--paper-2)}#b{width:100%;background:var(--blue);border-color:var(--blue);color:#fff}#o{margin-top:12px}.w{width:38px;height:38px;margin:14px auto;border-radius:50%;border:5px solid var(--line);border-top-color:var(--draw-red);animation:t .8s linear infinite}@keyframes t{to{transform:rotate(1turn)}}.p{height:12px;margin-top:22px;border-radius:6px;background:var(--line);overflow:hidden}.p i{display:block;height:100%;width:0;background:var(--draw-blue)}',
);

export const tree: Block = toy(
  'Five errands on the website of a campus. Open a line to look inside.',
  `${choose('k', ['Menu by offices', 'Menu by what you want'])}<p class="say" id="q"></p><div class="stage" id="l"></div><p class="say" id="t"></p>`,
  `
const M=[[['Registrar',['Transcript of records','Certificate of enrollment','Drop a subject']],['Accounting Office',['Statement of account','Promissory note','Refunds']],['Student Affairs',['New ID','Organizations','Lost and found']],['ITSO',['Reset the Wi-Fi password','Report a broken computer']],['Guidance Office',['Good moral certificate','Talk to a counselor']]],[['Get a paper',['Transcript of records','Certificate of enrollment','Good moral certificate']],['Pay, or pay later',['What I owe','Promissory note','Refunds']],['ID, password, Wi-Fi',['New ID','Reset the Wi-Fi password','Report a broken computer']],['My subjects',['Drop a subject','Schedule','Grades']],['Talk to somebody',['Counselor','Organizations','Lost and found']]]];
const Q=[['You have lost your ID and need a new one.','New ID'],['A company wants to see that you study here.','Certificate of enrollment'],['You can only pay next month.','Promissory note'],['The Wi-Fi does not know your password any more.','Reset the Wi-Fi password'],['Your new job wants a paper that says that you behaved well.','Good moral certificate']];
let q=0,open=-1,wrong=0,kk=-1,res=[-1,-1];
const paint=()=>{const end=q>=Q.length;$('#q').textContent=end?'Done.':(q+1)+' of 5: '+Q[q][0];$('#l').innerHTML=M[kk].map((m,i)=>'<button type="button" class="m'+(i===open?' op':'')+'" data-m="'+i+'">'+m[0]+'</button>'+(i===open?m[1].map(x=>'<button type="button" class="s" data-s="'+x+'">'+x+'</button>').join(''):'')).join('');const f=k=>res[k]<0?'':(k?'By what you want: ':'By offices: ')+res[k]+(res[k]===1?' wrong door. ':' wrong doors. ');$('#t').textContent=end?f(0)+f(1)+(res[0]<0||res[1]<0?'Now try the other menu.':'You know offices by now. A new student does not.'):'Wrong doors: '+wrong};
draw=()=>{if(v('k')===kk)return;kk=v('k');q=0;wrong=0;open=-1;paint()};
addEventListener('click',e=>{const d=e.target.dataset;if(!d||q>=Q.length)return;if(d.m!==undefined){open=open===+d.m?-1:+d.m;if(open>=0&&!M[kk][open][1].includes(Q[q][1]))wrong++;paint()}else if(d.s){if(d.s===Q[q][1]){q++;open=-1;if(q===Q.length)res[kk]=wrong}else wrong++;paint()}});`,
  '#l{display:grid}#l button{border:0;border-radius:0;border-bottom:1px solid var(--line);text-align:left;background:var(--paper)}#l .op{background:var(--blue);color:#fff}#l .s{padding-left:30px;font-weight:450;background:var(--paper-2)}#q{min-height:2.8em}',
);

export const autolayout: Block = toy(
  'A frame with auto layout, and next to it what a programmer writes. Make the text longer, and see what moves.',
  `${choose('d', ['Horizontal', 'Vertical'])}${slide('g', 'Gap', 0, 32, 10)}${slide('p', 'Padding', 0, 32, 14)}${choose('w', ['Yellow: hug', 'Yellow: fill'])}${choose('x', ['Pay', 'Magbayad na ngayon'])}<div class="stage" id="s"><div id="f"><i>₱</i><b></b><u>?</u></div></div><pre id="o"></pre>`,
  `
draw=()=>{const f=$('#f'),b=$('#f b'),V=v('d'),F=v('w');b.textContent=['Pay','Magbayad na ngayon'][v('x')];f.style.flexDirection=V?'column':'row';f.style.gap=v('g')+'px';f.style.padding=v('p')+'px';b.style.flex=!V&&F?'1':'';b.style.alignSelf=V&&F?'stretch':'';f.style.alignItems=V?'flex-start':'center';
$('#o').textContent='.frame {\\n  display: flex;\\n  flex-direction: '+(V?'column':'row')+';\\n  gap: '+v('g')+'px;\\n  padding: '+v('p')+'px;\\n}'+(F?'\\n.yellow {\\n  '+(V?'align-self: stretch':'flex: 1')+';\\n}':'')}`,
  '#s{padding:12px;background:var(--paper-2)}#f{display:flex;border:2px dashed var(--draw-blue);border-radius:6px;background:var(--paper)}#f>*{min-height:36px;display:grid;place-items:center;border-radius:6px;font:650 14px system-ui;padding:0 12px;text-align:center}#f i{background:var(--draw-blue);color:#fff}#f b{background:#f2b71f;color:#1c2440}#f u{background:var(--draw-red);color:#fff;text-decoration:none}pre{margin:0;padding:9px 11px;border-radius:8px;background:#141b33;color:#dfe6ff;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap}',
);

export const variants: Block = toy(
  'Change the main component at the top. Then tap one of the copies, to give it a color of its own.',
  `<div class="stage" id="m"><small>Main component</small><button type="button" class="k">Button</button></div>${choose('c', ['Blue', 'Maroon', 'Green'])}${slide('r', 'Corners', 0, 24, 6, ' px')}${slide('h', 'Height', 34, 60, 44, ' px')}<div class="stage" id="s"></div><p class="say" id="t"></p>`,
  `
const N=['Sign in','Pay','Send','Next','Save','Book a seat'],C=['#2a4ba8','#8a1a2e','#23703a'],own=new Set();
draw=()=>{const st=i=>'background:'+(own.has(i)?'#f2b71f;color:#1c2440':C[v('c')]+';color:#fff')+';border-radius:'+v('r')+'px;height:'+v('h')+'px';$('#m .k').style.cssText=st(-1);$('#s').innerHTML=N.map((n,i)=>'<button type="button" class="k" data-i="'+i+'" style="'+st(i)+'">'+n+'</button>').join('');$('#t').textContent=own.size===0?'One change, six buttons on six screens.':own.size+(own.size===1?' copy has':' copies have')+' a color of '+(own.size===1?'its':'their')+' own. It stays, and everything else still follows the main component.'};
$('#s').addEventListener('click',e=>{const b=e.target.closest('.k');if(!b)return;const i=+b.dataset.i;own.has(i)?own.delete(i):own.add(i);draw()});`,
  '#m,#s{padding:12px;background:var(--paper-2)}#m{display:grid;gap:6px;justify-items:start}#m small{color:var(--ink-2)}#s{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:9px}.k{min-height:0;border:0;padding:0 14px}',
);

export const five: Block = toy(
  'An app has many problems. How many of them does a test find, with how many people?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('n', 'People', 1, 15, 5)}${slide('l', 'Chance that one person meets a problem', 5, 70, 31, '%')}<p class="say" id="t"></p>`,
  `
draw=()=>{const n=v('n'),l=v('l')/100,[g,w,h]=fit($('#c'),160),X=k=>38+(w-50)*k/15,Y=p=>h-22-(h-34)*p,f=k=>1-Math.pow(1-l,k);g.clearRect(0,0,w,h);g.font='12px system-ui';g.fillStyle=color('ink-2');g.strokeStyle=color('line');g.textAlign='right';[0,.5,1].forEach(p=>{g.beginPath();g.moveTo(38,Y(p));g.lineTo(w-8,Y(p));g.stroke();g.fillText(p*100+'%',34,Y(p)+4)});g.textAlign='center';[1,5,10,15].forEach(k=>g.fillText(k,X(k),h-6));g.strokeStyle=color('draw-blue');g.lineWidth=3;g.beginPath();for(let k=0;k<=15;k+=.25)g.lineTo(X(k),Y(f(k)));g.stroke();g.lineWidth=1;g.fillStyle=color('draw-red');g.beginPath();g.arc(X(n),Y(f(n)),7,0,7);g.fill();
const a=Math.round(f(n)*100),b=Math.round(f(n+1)*100);$('#t').textContent=n+(n===1?' person finds ':' people find ')+a+'% of the problems. One more would bring '+(b-a)+(b-a===1?' point':' points')+' more.'}`,
);

export const contrast: Block = toy(
  'Make the text lighter, until you do not want to read it any more. What does the number say?',
  `<div class="stage" id="s"><p>Payment until June 30</p><small>After that, a fee of ₱200 is added. Bring your ID.</small></div>${slide('t', 'How light is the text', 0, 100, 60, '%')}${slide('b', 'How light is the background', 0, 100, 100, '%')}${choose('h', ['Gray', 'Blue', 'Yellow'])}<table id="o"></table>`,
  `
const rgb=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return [f(0),f(8),f(4)]},lum=c=>{const [r,g,b]=c.map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*r+.7152*g+.0722*b},css=c=>'rgb('+c.map(x=>Math.round(x*255))+')';
draw=()=>{const H=[[0,0],[222,.8],[45,.95]][v('h')],T=rgb(H[0],H[1],v('t')/100),B=rgb(0,0,v('b')/100),a=lum(T),b=lum(B),q=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),r=Math.floor(q*10)/10;$('#s').style.color=css(T);$('#s').style.background=css(B);const row=(n,m)=>'<tr><td>'+n+'</td><td>'+m+'</td><td class="'+(q>=m?'good':'wrong')+'">'+(q>=m?'enough':'too little')+'</td></tr>';$('#o').innerHTML='<tr><th>Contrast</th><th>'+r.toFixed(1)+'</th><th></th></tr>'+row('Normal text',4.5)+row('Large text, icons, borders',3)}`,
  '#s{padding:14px}#s p{margin:0;font-weight:700;font-size:20px}#s small{font-size:15px}td.good,td.wrong{font-weight:650;white-space:nowrap}',
);

export const eyes: Block = toy(
  'The same screen through other eyes. Which subject was failed?',
  `<svg width="0" height="0" style="position:absolute"><defs><filter id="f1"><feColorMatrix values=".367 .861 -.228 0 0 .28 .673 .047 0 0 -.012 .043 .969 0 0 0 0 0 1 0"/></filter><filter id="f2"><feColorMatrix values=".152 1.053 -.205 0 0 .115 .786 .099 0 0 -.004 -.048 1.052 0 0 0 0 0 1 0"/></filter></defs></svg>${choose('k', ['Usual eyes', 'Green-blind', 'Red-blind', 'No glasses', 'In the sun'])}${choose('s', ['Only color', 'Color and sign'])}<div class="stage" id="v"></div><p class="say" id="t"></p>`,
  `
const L=[['Programming',0],['Mathematics',1],['History',0],['Networking',2]],C=['#3c8d2f','#c23b22','#b98a00'],S=['✓ Passed','✕ Failed','… Open'];
draw=()=>{const k=v('k'),s=v('s');$('#v').style.filter=['none','url(#f1)','url(#f2)','blur(2.6px)','contrast(.45) brightness(1.75)'][k];$('#v').innerHTML=L.map(([n,c])=>'<div><b>'+n+'</b>'+(s?'<span style="background:'+C[c]+'">'+S[c]+'</span>':'<i style="background:'+C[c]+'"></i>')+'</div>').join('');
$('#t').textContent=s?(k===3?'The words are gone, but place, shape and length still help.':'Everybody can see it, in every light.'):k===1||k===2?'About 1 in 12 men sees something like this. Three points, nearly the same color.':k?'Nothing but colored points. In daily life, that happens to all of us.':'Green, red, yellow. Easy, isn’t it?'}`,
  '#v{background:#fff;color:#1c2440}#v div{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #d9deea}#v i{width:20px;height:20px;border-radius:50%}#v span{color:#fff;font:650 14px system-ui;padding:3px 9px;border-radius:12px}',
);

export const shop: Block = toy(
  'Buy load for ₱100. Nothing else, please. Can you do it?',
  `${choose('k', ['Load4U, the friendly shop', 'The honest shop'])}<div class="stage" id="s"></div>`,
  `
let p=0,got={},kk=-1,left=299,id=0;const peso=n=>'₱'+n.toFixed(2),B=(t,go,c)=>'<button type="button" data-go="'+go+'" class="'+(c||'')+'">'+t+'</button>',box=(k,t,c)=>'<label class="'+c+'"><input type="checkbox" data-k="'+k+'"'+(got[k]?' checked':'')+'><span>'+t+'</span></label>';
const clock=()=>'<p class="hot">Only today! This price ends in <b id="z">'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'</b></p>';
const PAGES=[()=>clock()+'<h3>Load ₱100</h3><p>37 people are looking at this right now.</p>'+B('Buy now',1,'big'),
()=>'<h3>Your basket</h3><p>Load ₱100</p>'+box('ins','Load insurance, ₱29','tiny')+box('vip','Remove this mark if you do not want to skip the chance to stay out of the VIP club, ₱49 a month','tiny')+B('Continue',2,'big'),
()=>'<h3>Wait! You are lucky today!</h3><p>One raffle ticket for only ₱50. The prize: a car!</p>'+B('YES, I want the car!','3y','big')+B('No, I do not like winning','3n','link'),
()=>'<h3>Payment</h3><p>Nearly done! Do not close this page.</p>'+B('Pay now',4,'big')+'<p class="tiny">Total incl. service and convenience fee: '+peso(sum())+'</p>',
()=>{const L=[['ins','29.00','Sneaked into the basket','The insurance was marked already.'],['vip','49.00','Trick wording','Nobody understands that sentence. And it comes every month.'],['car','50.00','Making you feel bad','The No was small, and an insult.']].map(([k,m,n,w])=>'<li class="'+(got[k]?'wrong':'good')+'"><b>'+n+(got[k]?', ₱'+m:': you saw it')+'</b><br>'+w+'</li>').join('');return '<h3>You wanted ₱100. You have paid '+peso(sum())+'.</h3><ul>'+L+'<li class="wrong"><b>Hidden costs, ₱15.00</b><br>The fee was only on the last page, below the button, in gray.</li><li class="wrong"><b>False hurry</b><br>Go back to the start: the clock begins at 4:59 again. And the 37 people do not exist.</li></ul>'+B('Once more',0,'')}];
const H=[()=>'<h3>Load ₱100</h3><table><tr><td>Load</td><td>₱100.00</td></tr><tr><td>Fee</td><td>₱15.00</td></tr><tr><th>Total</th><th>₱115.00</th></tr></table>'+B('Pay ₱115.00',1,'big')+B('Back',0,'same'),()=>'<h3>Paid: ₱115.00</h3><p>Your load is there. The same fee, but you knew it before you pressed. That is the whole difference.</p>'+B('Once more',0,'')];
const sum=()=>115+(got.ins?29:0)+(got.vip?49:0)+(got.car?50:0);
const paint=()=>{$('#s').innerHTML=(kk?H:PAGES)[p]();$('#s').className='stage'+(kk?' honest':'')};
draw=()=>{if(v('k')===kk)return;kk=v('k');p=0;got={ins:1,vip:1};left=299;paint();clearInterval(id);id=setInterval(()=>{left=Math.max(0,left-1);const z=$('#z');if(z)z.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')},1000)};
addEventListener('change',e=>{const k=e.target.dataset.k;if(k)got[k]=e.target.checked?1:0});
addEventListener('click',e=>{const g=e.target.dataset&&e.target.dataset.go;if(g===undefined)return;if(g==='3y')got.car=1;p=parseInt(g);if(p===0){got={ins:1,vip:1};left=299}paint()});`,
  '#s{padding:14px;min-height:262px;background:var(--paper-2)}h3{margin:0 0 6px;font-size:18px}.hot{background:#d8342c;color:#fff;margin:-14px -14px 12px;padding:7px 14px;font-size:14px}.big{width:100%;min-height:58px;background:#1f8f3a;border-color:#1f8f3a;color:#fff;font-size:18px;margin-top:10px}.honest .big{background:var(--blue);border-color:var(--blue);font-size:16px;min-height:48px}.same{width:100%;margin-top:8px;background:var(--paper)}.link{display:block;margin:4px auto 0;background:none;border:0;color:var(--ink-2);font-size:12px;font-weight:400}.tiny{color:var(--ink-2);font-size:12px}label.tiny{display:flex;gap:8px;margin:8px 0;align-items:start}ul{margin:0;padding-left:18px;font-size:14.5px}li{margin:6px 0;color:var(--ink)}li.wrong b{color:var(--bad)}li.good b{color:var(--ok)}',
);
