/** Toys for the two multimedia subjects. All pictures are painted by code, so nothing has to be loaded and nobody owns them. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';

/** A beach at five in the afternoon: sky, a volcano, the sea, a boat and a palm tree. `cable` adds a power line through the sky. */
export const SCENE = `
function scene(g,w,h,cable){
  let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  let q=g.createLinearGradient(0,0,0,h*.64);q.addColorStop(0,'#2f74bd');q.addColorStop(.6,'#9cc9e8');q.addColorStop(1,'#fcd89a');g.fillStyle=q;g.fillRect(0,0,w,h*.64);
  g.fillStyle='#fff2c2';g.beginPath();g.arc(w*.2,h*.42,h*.07,0,7);g.fill();
  g.fillStyle='#fff9';for(const [x,y,k] of [[.42,.14,1],[.5,.11,1.3],[.57,.15,.9],[.86,.24,.8],[.92,.22,1]]){g.beginPath();g.ellipse(w*x,h*y,h*.09*k,h*.035*k,0,0,7);g.fill()}
  q=g.createLinearGradient(0,h*.2,0,h*.64);q.addColorStop(0,'#6d7ea6');q.addColorStop(1,'#48638a');g.fillStyle=q;g.beginPath();g.moveTo(w*.38,h*.64);g.quadraticCurveTo(w*.6,h*.54,w*.665,h*.235);g.lineTo(w*.7,h*.235);g.quadraticCurveTo(w*.77,h*.54,w,h*.61);g.lineTo(w,h*.64);g.fill();
  q=g.createLinearGradient(0,h*.63,0,h);q.addColorStop(0,'#6fb0bd');q.addColorStop(.35,'#2f86a3');q.addColorStop(1,'#175a7c');g.fillStyle=q;g.fillRect(0,h*.63,w,h*.37);
  for(let i=0;i<90;i++){const y=h*(.645+r()*.35),l=w*(.01+r()*.05);g.fillStyle='rgba(255,255,255,'+(.08+r()*.22)+')';g.fillRect(r()*w,y,l,Math.max(1,h*.005))}
  g.fillStyle='#ecd3a2';g.beginPath();g.ellipse(w*.12,h*1.04,w*.36,h*.2,0,0,7);g.fill();
  g.fillStyle='#7a1526';g.beginPath();g.moveTo(w*.52,h*.76);g.quadraticCurveTo(w*.67,h*.86,w*.86,h*.74);g.quadraticCurveTo(w*.69,h*.8,w*.52,h*.76);g.fill();
  g.strokeStyle='#4a2a14';g.lineWidth=Math.max(1.5,h*.011);g.beginPath();g.moveTo(w*.56,h*.845);g.lineTo(w*.83,h*.845);g.moveTo(w*.62,h*.785);g.lineTo(w*.6,h*.845);g.moveTo(w*.76,h*.785);g.lineTo(w*.78,h*.845);g.moveTo(w*.69,h*.79);g.lineTo(w*.69,h*.55);g.stroke();
  g.fillStyle='#f2b71f';g.beginPath();g.moveTo(w*.695,h*.56);g.lineTo(w*.79,h*.73);g.lineTo(w*.695,h*.745);g.fill();
  g.strokeStyle='#6b4a2b';g.lineWidth=h*.03;g.beginPath();g.moveTo(w*.09,h*.95);g.quadraticCurveTo(w*.12,h*.6,w*.05,h*.3);g.stroke();
  g.strokeStyle='#1f6b3f';g.lineCap='round';for(let i=0;i<9;i++){const a=-2.9+i*.36;g.lineWidth=h*.022;g.beginPath();g.moveTo(w*.05,h*.3);g.quadraticCurveTo(w*.05+Math.cos(a)*h*.2,h*.3+Math.sin(a)*h*.2,w*.05+Math.cos(a)*h*.33,h*.3+Math.sin(a)*h*.16+h*.1);g.stroke()}
  if(cable){g.strokeStyle='#1a1a22';g.lineWidth=Math.max(2,h*.013);g.beginPath();g.moveTo(0,h*.05);g.quadraticCurveTo(w*.5,h*.3,w,h*.06);g.stroke()}
}
const paint=(w,h,cable)=>{const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);scene(c.getContext('2d'),c.width,c.height,cable);return c};
`;

export const zoom: Block = toy(
  'Zoom in, and watch the two letters.',
  `<canvas id="c"></canvas>${slide('z', 'Zoom', 1, 12, 1, '×')}<p class="say" id="t"></p>`,
  `
const small=document.createElement('canvas');small.width=small.height=20;const k=small.getContext('2d');k.fillStyle='#b3223a';k.font='700 21px Georgia,serif';k.textAlign='center';k.fillText('g',10,14);
draw=()=>{const [g,w,h]=fit($('#c'),180);const z=v('z'),m=w/2;g.fillStyle='#fff';g.fillRect(0,0,w,h);
g.save();g.beginPath();g.rect(0,0,m-3,h);g.clip();g.imageSmoothingEnabled=false;const d=20*z*1.05;g.drawImage(small,m/2-d/2,84-d/2,d,d);g.restore();
g.save();g.beginPath();g.rect(m+3,0,m,h);g.clip();g.fillStyle='#b3223a';g.textAlign='center';g.font='700 '+(22*z)+'px Georgia,serif';g.fillText('g',m*1.5,84+4.2*z);g.restore();
g.fillStyle='#8b93a8';g.fillRect(m-1,0,2,h);g.fillStyle='#fffd';g.fillRect(0,h-26,w,26);g.fillStyle='#161d33';g.font='600 14px system-ui';g.textAlign='center';g.fillText('Pixels',m/2,h-8);g.fillText('Vector',m*1.5,h-8);
$('#t').textContent=z<3?'At this size both look the same.':z<7?'Left: the first stairs. Right: still smooth.':'Left there are 20 by 20 squares, there was never more. Right the curve is drawn anew each time.'}`,
);

export const mixer: Block = toy(
  'Mix the color of your org. Then look at which text can be read on it.',
  `<div class="stage" id="s"><b>Pancit night</b><b>Pancit night</b></div>${slide('h', 'Hue', 0, 360, 220, '°')}${slide('sa', 'Saturation', 0, 100, 60, '%')}${slide('l', 'Lightness', 0, 100, 35, '%')}
<div class="stage" id="f"></div>${choose('w', ['Opposite', 'Neighbors', 'Three', 'Light to dark'])}<p class="say" id="t"></p>`,
  `
const rgb=(h,s,l)=>{s/=100;l/=100;const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))))};return [f(0),f(8),f(4)]};
const hex=c=>'#'+c.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
const lum=c=>{const [r,g,b]=c.map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
draw=()=>{const [h,s,l]=[v('h'),v('sa'),v('l')],c=rgb(h,s,l),st=$('#s');st.style.background=hex(c);const [a,b]=st.children;a.style.color='#fff';b.style.color='#000';
const x=ratio(c,[255,255,255]),y=ratio(c,[0,0,0]);a.innerHTML='White text <i>'+x.toFixed(1)+' : 1 '+(x>=4.5?'✓':'✗')+'</i>';b.innerHTML='Black text <i>'+y.toFixed(1)+' : 1 '+(y>=4.5?'✓':'✗')+'</i>';
const set=[[[h,s,l],[(h+180)%360,s,l]],[[(h+330)%360,s,l],[h,s,l],[(h+30)%360,s,l]],[[h,s,l],[(h+120)%360,s,l],[(h+240)%360,s,l]],[15,35,55,75,92].map(q=>[h,s,q])][v('w')];
$('#f').innerHTML=set.map(q=>'<span class="'+(set.length>3?'up':'')+'" style="background:'+hex(rgb(...q))+';color:'+(ratio(rgb(...q),[0,0,0])>6?'#000':'#fff')+'">'+hex(rgb(...q))+'</span>').join('');
$('#t').textContent=hex(c)+' is rgb('+c.join(', ')+')'}`,
  '#s{display:grid;grid-template-columns:1fr 1fr;text-align:center;padding:16px 6px;gap:6px}#s b{font-size:17px}#s i{display:block;font:14px system-ui}#f{display:flex;height:70px}#f span{flex:1;display:grid;place-items:center;font-size:12.5px;font-weight:600}#f .up{writing-mode:vertical-rl}',
);

export const typeset: Block = toy(
  'Set this text so that you like to read it.',
  `<div class="stage" id="s"><p id="x">The jeepney stopped in the middle of the road, as always. The driver counted the coins with one hand, held the wheel with the other, and told the story of his daughter, who had passed the board exam. Nobody wanted to get off.</p></div>
${slide('z', 'Size', 10, 20, 11, ' px')}${slide('lh', 'Line height', 90, 220, 100, '%', 5)}${slide('ls', 'Letters apart', -2, 6, 3, '')}${slide('p', 'Margin', 0, 40, 0, ' px', 4)}<p class="say" id="t"></p>`,
  `
draw=()=>{const e=$('#x'),z=v('z');e.style.cssText='font-size:'+z+'px;line-height:'+v('lh')/100+';letter-spacing:'+v('ls')*.02+'em;margin:0;padding:10px '+v('p')+'px';
const w=e.clientWidth-2*v('p'),n=Math.round(w/(z*(.49+v('ls')*.02)));const no=[];
if(z<15)no.push('too small for a phone');if(v('lh')<130)no.push('the lines stick together');if(v('lh')>180)no.push('the lines fall apart');if(v('ls')<-1)no.push('the letters touch');if(v('ls')>2)no.push('the words fall apart');if(n<26)no.push('too few letters in a line');if(v('p')<8)no.push('no margin');
$('#t').className='say '+(no.length?'wrong':'good');$('#t').textContent='About '+n+' letters per line. '+(no.length?no.join(', ').replace(/^./,x=>x.toUpperCase())+'.':'That is pleasant to read.')}`,
  '#s{background:#fff;color:#161d33;font-family:Georgia,serif;min-height:300px}#x{overflow-wrap:break-word}',
);

export const poster: Block = toy(
  'Switch the four rules on, one after the other. The words stay the same.',
  `<div class="stage" id="s"><i>SCIENCE CLUB PRESENTS</i><b>Night of the Stars</b><u>Friday, 7 pm</u><s>Roof deck, building C</s><em>Bring a jacket. Free entrance</em></div>
<div class="bar" id="o"><button type="button" aria-pressed="false">Contrast</button><button type="button" aria-pressed="false">Repetition</button><button type="button" aria-pressed="false">Alignment</button><button type="button" aria-pressed="false">Proximity</button></div><p class="say" id="t"></p>`,
  `
const say=['One thing is the biggest, and by far. Now the eye knows where to begin.','Two colors and one font, again and again. It looks as if one person had made it.','Everything starts at the same invisible line.','What belongs together stands together: when and where, below that the rest.'];
$$('#o button').forEach((b,i)=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);$('#s').classList.toggle('abcd'[i],on);const n=$$('#o [aria-pressed=true]').length;$('#t').textContent=n===4?'All four. Same words, same size of paper.':on?say[i]:''})`,
  `#s{height:300px;background:#1b2450;color:#fff}#s>*{position:absolute;text-decoration:none;font-style:normal;font-weight:600;transition:all .45s;line-height:1.05;max-width:218px}
i{left:26px;top:24px;font:600 14px Georgia;color:#ff9ad5}b{left:14px;top:92px;font:600 16px Verdana;color:#9dff8a}u{left:92px;top:56px;font:600 15px Courier;color:#ffd84d}s{left:44px;top:206px;font:600 16px Georgia;color:#7fe0ff}em{left:8px;top:150px;font:600 14px Verdana;color:#ff8a6b}
.a i{font-size:11px}.a b{font-size:40px;line-height:.98}.a u{font-size:19px}.a s,.a em{font-size:13px}
.b i,.b u,.b s,.b em{color:#f2b71f;font-family:Arial,sans-serif}.b b{color:#fff;font-family:Arial,sans-serif}.b s,.b em{color:#dfe6ff}
.c i,.c b,.c u,.c s,.c em{left:20px}
.d i{top:22px}.d b{top:44px}.d u{top:200px}.d s{top:224px}.d em{top:262px}`,
);

export const stack: Block = toy(
  'Hide layers, move them, make one of them transparent.',
  `<div class="stage"><svg id="p" viewBox="0 0 300 170"></svg></div><div id="l"></div>${slide('o', 'Opacity', 0, 100, 100, '%')}<p class="say" id="t"></p>`,
  `
const L=[
 {n:'Text',on:1,o:100,s:'<text x="150" y="152" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="30" fill="#fff">SEA YOU SOON</text>'},
 {n:'Boat',on:1,o:100,s:'<path d="M95 104q55 34 110-3q-50 14-110 3z" fill="#7a1526"/><path d="M150 107V42l42 58-42 4z" fill="#f2b71f"/>'},
 {n:'Sun',on:1,o:100,s:'<circle cx="150" cy="78" r="50" fill="#ff8a4c"/>'},
 {n:'Sea',on:1,o:100,s:'<path d="M0 105q25-9 50 0t50 0 50 0 50 0 50 0 50 0V170H0z" fill="#2f86a3"/>'},
 {n:'Sky',on:1,o:100,s:'<rect width="300" height="170" fill="#ffd9a0"/>'}];
let at=1;
const EYE='<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>';
const list=()=>{$('#l').innerHTML=L.map((x,i)=>'<div class="'+(i===at?'at':'')+'"><button type="button" data-do="eye" data-n="'+i+'" aria-label="Show '+x.n+'" aria-pressed="'+!!x.on+'">'+(x.on?EYE:'')+'</button><button type="button" data-do="pick" data-n="'+i+'">'+x.n+'<small>'+x.o+'%</small></button><button type="button" data-do="up" data-n="'+i+'" aria-label="'+x.n+' up"'+(i?'':' disabled')+'>↑</button><button type="button" data-do="down" data-n="'+i+'" aria-label="'+x.n+' down"'+(i<4?'':' disabled')+'>↓</button></div>').join('')};
const pic=()=>{$('#p').innerHTML=[...L].reverse().map(x=>x.on?'<g opacity="'+x.o/100+'">'+x.s+'</g>':'').join('');
const i=n=>L.findIndex(x=>x.n===n);$('#t').textContent=i('Sky')<4&&L[i('Sky')].on&&L[i('Sky')].o>95&&i('Sky')===0?'The sky lies on top and covers everything.':i('Sun')<i('Boat')&&L[i('Sun')].on?'The sun stands in front of the boat. Impossible, but nobody stops you.':i('Sun')>i('Sea')?'The sun goes down behind the sea.':'The top of the list lies in front, the bottom lies behind.'};
$('#l').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.n,d=b.dataset.do;if(d==='eye')L[i].on^=1;if(d==='pick')at=i;if(d==='up'||d==='down'){const j=i+(d==='up'?-1:1);[L[i],L[j]]=[L[j],L[i]];at=j}$('#o').value=L[at].o;go();list()};
draw=()=>{L[at].o=v('o');list();pic()}`,
  '#l{display:grid;gap:4px;margin-bottom:6px}#l div{display:grid;grid-template-columns:42px 1fr 40px 40px;gap:4px}#l button{padding:0 .45em}#l div>button:nth-child(2){text-align:left;display:flex;align-items:center;justify-content:space-between}#l .at>button:nth-child(2){border-color:var(--link);box-shadow:inset 0 0 0 1px var(--link)}#l button:disabled{opacity:.35}#l [data-do=eye][aria-pressed=true]{background:var(--paper-2);border-color:var(--line);color:var(--ink)}#l svg{width:22px;margin:auto}small{color:var(--ink-2)}',
);

export const mask: Block = toy(
  'The top layer is gray, below it lies the colored one. Paint into the **mask** with your finger.',
  `<div class="stage"><canvas id="c"></canvas><canvas id="m"></canvas></div>${choose('b', ['Black', 'Gray', 'White'])}${slide('z', 'Brush', 8, 60, 30, ' px')}${words('e', 'Edge', ['hard', 'medium', 'soft'], 1)}<div class="bar"><button type="button" id="x">Start over</button></div><p class="say" id="t">Black: the gray layer gets a hole. White: it comes back.</p>`,
  `${SCENE}
let W,H,col,gray,M,k=1;
const make=()=>{const w=$('#c').clientWidth||300;if(W===w)return;W=w;H=Math.round(w*.62);col=paint(W*2,H*2);gray=document.createElement('canvas');gray.width=W*2;gray.height=H*2;const g=gray.getContext('2d');g.drawImage(col,0,0);const d=g.getImageData(0,0,W*2,H*2),a=d.data;for(let i=0;i<a.length;i+=4){const y=a[i]*.3+a[i+1]*.59+a[i+2]*.11;a[i]=a[i+1]=a[i+2]=y*.8+30}g.putImageData(d,0,0);clear()};
const clear=()=>{M=document.createElement('canvas');M.width=W;M.height=H;const g=M.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H)};
draw=()=>{make();const [g]=fit($('#c'),H);const top=document.createElement('canvas');top.width=W*2;top.height=H*2;const t=top.getContext('2d');
const s=document.createElement('canvas');s.width=W;s.height=H;const sg=s.getContext('2d');sg.drawImage(M,0,0);const d=sg.getImageData(0,0,W,H),a=d.data;for(let i=0;i<a.length;i+=4){a[i+3]=a[i];a[i]=a[i+1]=a[i+2]=0}sg.putImageData(d,0,0);
t.drawImage(s,0,0,W*2,H*2);t.globalCompositeOperation='source-in';t.drawImage(gray,0,0);
g.drawImage(col,0,0,W,H);g.drawImage(top,0,0,W,H);const [mg,mw,mh]=fit($('#m'),Math.round(84*H/W));mg.drawImage(M,0,0,mw,mh)};
const dab=e=>{const r=$('#c').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,g=M.getContext('2d'),z=v('z')/2,c=['0,0,0','128,128,128','255,255,255'][v('b')],soft=[.95,.55,.05][v('e')];const q=g.createRadialGradient(x,y,z*soft,x,y,z);q.addColorStop(0,'rgba('+c+',1)');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.beginPath();g.arc(x,y,z,0,7);g.fill();draw()};
let down=0;const c=$('#c');c.style.touchAction='none';c.onpointerdown=e=>{down=1;dab(e)};c.onpointermove=e=>down&&dab(e);addEventListener('pointerup',()=>down=0);addEventListener('pointercancel',()=>down=0);
$('#x').onclick=()=>{clear();draw()}`,
  '#m{position:absolute;right:6px;top:6px;width:84px;border:2px solid #fff;box-shadow:0 0 0 1px #0008;pointer-events:none}',
);

export const levels: Block = toy(
  'The picture was taken against the light: flat and gray. Push the two outer sliders to where the mountain begins and ends.',
  `<div class="stage"><canvas id="c"></canvas></div><div class="stage" id="hh"><canvas id="i"></canvas></div>${slide('a', 'Black', 0, 120, 0)}${slide('m', 'Middle', 40, 220, 100, '%', 5)}${slide('w', 'White', 130, 255, 255)}<p class="say" id="t"></p>`,
  `${SCENE}
let W,H,src;
draw=()=>{const w=$('#c').clientWidth||300;if(W!==w){W=w;H=Math.round(w*.6);const c=paint(W,H),d=c.getContext('2d').getImageData(0,0,W,H),a=d.data;for(let i=0;i<a.length;i++)if(i%4<3)a[i]=70+a[i]*.44;src=d}
const lo=v('a'),hi=v('w'),gm=100/v('m'),T=new Uint8ClampedArray(256);for(let i=0;i<256;i++)T[i]=255*Math.pow(Math.min(1,Math.max(0,(i-lo)/(hi-lo))),gm);
const o=new ImageData(W,H),a=src.data,b=o.data,n=new Array(64).fill(0),n0=new Array(64).fill(0);let black=0,white=0;for(let i=0;i<a.length;i+=4){b[i]=T[a[i]];b[i+1]=T[a[i+1]];b[i+2]=T[a[i+2]];b[i+3]=255;const y0=a[i]*.3+a[i+1]*.59+a[i+2]*.11,y=b[i]*.3+b[i+1]*.59+b[i+2]*.11;n0[y0>>2]++;n[Math.min(63,y>>2)]++;if(y<2)black++;if(y>253)white++}
const c=$('#c');c.width=W;c.height=H;c.style.height=H+'px';c.getContext('2d').putImageData(o,0,0);
const [g,hw,hh]=fit($('#i'),70);g.clearRect(0,0,hw,hh);const top=Math.max(...n0)*1.05;for(let i=0;i<64;i++){g.fillStyle=color('ink-2');const q=Math.min(hh,n0[i]/top*hh);g.fillRect(i*hw/64,hh-q,hw/64-.6,q)}
g.fillStyle=color('draw-red');g.fillRect(lo/255*hw-1,0,2,hh);g.fillRect(Math.min(hw-2,hi/255*hw-1),0,2,hh);
const all=W*H,k=black/all,l=white/all,x=$('#t');const ok=lo>=60&&lo<=95&&hi>=165&&hi<=200;x.className='say '+(ok?'good':k>.03||l>.03?'wrong':'');x.textContent=k>.03&&l>.03?'Black and white are both eaten away.':k>.03?'The shadows are only black now: '+Math.round(k*100)+'% are gone.':l>.03?'The light parts are burnt out: '+Math.round(l*100)+'% are pure white.':ok?'Now it goes from black to white, and nothing is lost.':lo<60&&hi>200?'All tones lie in the middle. No real black, no real white.':'Better. The other end, too.'}`,
  '#hh{background:var(--paper-2)}',
);

export const stamp: Block = toy(
  'Get rid of the power line. First tap where to copy **from**, then paint over the line.',
  `<div class="stage"><canvas id="c"></canvas></div>${choose('b', ['1. Copy from here', '2. Paint'])}${slide('z', 'Brush', 14, 60, 30, ' px')}<div class="bar"><button type="button" id="x">Start over</button></div><p class="say" id="t"></p>`,
  `${SCENE}
let W,H,P,from=null,off=null,down=0;
const k=2,start=()=>{W=$('#c').clientWidth||300;H=Math.round(W*.62);P=paint(W*k,H*k,true);from=off=null};
draw=()=>{if(!P||W!==$('#c').clientWidth)start();const [g]=fit($('#c'),H);g.drawImage(P,0,0,W,H);if(from){g.strokeStyle='#fff';g.lineWidth=3;const s=()=>{g.beginPath();g.moveTo(from[0]-9,from[1]);g.lineTo(from[0]+9,from[1]);g.moveTo(from[0],from[1]-9);g.lineTo(from[0],from[1]+9);g.stroke()};s();g.strokeStyle='#c4182f';g.lineWidth=1.5;s()}
$('#t').textContent=!from?'Tap into the sky, just above or below the line.':off?'The cross moves along with you. That is where it copies from.':'Now paint. Close by, so that color and light match.'};
const dab=e=>{const r=$('#c').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(v('b')===0){from=[x,y];off=null;const p=$('#b');p.dataset.on=1;[...p.children].forEach((q,i)=>q.setAttribute('aria-pressed',i===1));return draw()}
if(!from)return;if(!off)off=[from[0]-x,from[1]-y];from=[x+off[0],y+off[1]];const z=v('z')/2,s=document.createElement('canvas');s.width=s.height=Math.ceil(z*2*k);const g=s.getContext('2d');g.drawImage(P,(from[0]-z)*k,(from[1]-z)*k,z*2*k,z*2*k,0,0,z*2*k,z*2*k);g.globalCompositeOperation='destination-in';const q=g.createRadialGradient(z*k,z*k,z*k*.5,z*k,z*k,z*k);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,z*2*k,z*2*k);P.getContext('2d').drawImage(s,(x-z)*k,(y-z)*k);draw()};
const c=$('#c');c.style.touchAction='none';c.onpointerdown=e=>{down=v('b')===1;dab(e)};c.onpointermove=e=>down&&dab(e);const up=()=>{down=0};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('#x').onclick=()=>{start();const p=$('#b');p.dataset.on=0;[...p.children].forEach((q,i)=>q.setAttribute('aria-pressed',i===0));draw()}`,
);

export const sound: Block = toy(
  'First turn the samples down, then the bits, and listen each time. After that, make it too loud.',
  `<div class="stage"><canvas id="c"></canvas></div>${words('r', 'Samples', ['2,000', '4,000', '8,000', '22,050', '44,100'], 4)}${slide('b', 'Bits', 2, 16, 16)}${slide('g', 'Loudness', 20, 300, 80, '%', 10)}<div class="bar"><button type="button" id="p">▶ Listen</button></div><p class="say" id="t"></p>`,
  `
const R=[2000,4000,8000,22050,44100],N=[262,330,392,523];let ac;
const wave=t=>{const n=Math.floor(t/.28),f=N[n%4],x=t%.28,e=Math.min(1,x*60)*Math.exp(-x*5);let s=0;for(let i=1;i<9;i++)s+=Math.sin(6.2832*f*i*t)/i;return s*.62*e};
const worse=(s,lv)=>{s=Math.max(-1,Math.min(1,s*v('g')/100));return Math.round(s*lv)/lv};
draw=()=>{const [g,w,h]=fit($('#c'),130);g.clearRect(0,0,w,h);const lv=2**(v('b')-1),rate=R[v('r')],span=.009,at=.02;g.strokeStyle=color('line');g.lineWidth=2;g.beginPath();for(let x=0;x<=w;x++){const y=wave(at+x/w*span)*v('g')/100;g.lineTo(x,h/2-y*h*.46)}g.stroke();
g.strokeStyle=color('draw-blue');g.beginPath();let hit=0;for(let x=0;x<=w;x++){const t=Math.floor((at+x/w*span)*rate)/rate,q=worse(wave(t),lv);if(Math.abs(q)>=.99)hit++;g.lineTo(x,h/2-q*h*.46)}g.stroke();
g.strokeStyle=color('draw-red');g.setLineDash([5,4]);g.lineWidth=1.5;g.beginPath();g.moveTo(0,h*.04);g.lineTo(w,h*.04);g.moveTo(0,h*.96);g.lineTo(w,h*.96);g.stroke();g.setLineDash([]);
const kb=rate*v('b')/8/1000;$('#t').textContent=(hit>3?'Too loud: the tops are cut off, that is clipping. ':'')+'One second needs '+(kb<10?kb.toFixed(1):Math.round(kb))+' KB, with one channel.'};
$('#p').onclick=()=>{ac??=new AudioContext();ac.resume();const n=Math.round(ac.sampleRate*2.3),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),lv=2**(v('b')-1),rate=R[v('r')];for(let i=0;i<n;i++)d[i]=worse(wave(Math.floor(i/ac.sampleRate*rate)/rate),lv)*.5;const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start()}`,
);

export const fps: Block = toy(
  'The same movement with different numbers of pictures per second.',
  `<div class="stage"><canvas id="c"></canvas></div>${choose('n', ['6', '12', '24', '60'], 1)}<div class="bar"><button type="button" id="p">▶ Roll</button></div><p class="say" id="t"></p>`,
  `
const F=[6,12,24,60];let run=0;
const ball=t=>{const [g,w,h]=fit($('#c'),130);g.fillStyle=color('board')||'#17203f';g.fillStyle='#17203f';g.fillRect(0,0,w,h);g.fillStyle='#8b93a8';g.fillRect(0,h-14,w,14);const x=24+(w-48)*(1-Math.cos(t*2.4))/2,y=h-36-Math.abs(Math.sin(t*4))*58;g.fillStyle='#0004';g.beginPath();g.ellipse(x,h-12,16-(h-36-y)*.08,4,0,0,7);g.fill();g.fillStyle='#f2b71f';g.beginPath();g.arc(x,y,20,0,7);g.fill();g.strokeStyle='#7a1526';g.lineWidth=3;g.beginPath();g.arc(x,y,12,t*5,t*5+2.4);g.stroke()};
draw=()=>{const n=F[v('n')];if(!run)ball(.35);$('#t').textContent=[ 'You see single pictures. A cheap animation.','Drawn cartoons, and GIFs.','Cinema. The eye joins the pictures to a movement.','Games and sports. Every detail stays sharp, and the file gets bigger.'][v('n')]};
$('#p').onclick=()=>{const me=++run,t0=performance.now();let last=-1;const f=()=>{if(me!==run)return;const t=(performance.now()-t0)/1000,k=Math.floor(t*F[v('n')]);if(k!==last){last=k;ball(.35+k/F[v('n')])}if(t<6)requestAnimationFrame(f);else run=0};f()}`,
);

export const jpeg: Block = toy(
  'This box really makes JPG files. Turn the quality down, and look at the edges.',
  `${choose('k', ['Photo', 'Logo'])}<div class="stage"><canvas id="c"></canvas></div>${slide('q', 'Quality', 1, 100, 80)}<p class="say" id="t"></p><table><tr><td>JPG</td><td id="a"></td></tr><tr><td>PNG</td><td id="b"></td></tr></table>`,
  `${SCENE}
const W=480,H=300,kb=u=>Math.round((u.length-u.indexOf(',')-1)*.75/102.4)/10;
const src=[paint(W,H),document.createElement('canvas')];{const c=src[1];c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#c4182f';g.beginPath();g.arc(240,118,88,0,7);g.fill();g.fillStyle='#fff';g.font='700 92px Georgia';g.textAlign='center';g.fillText('Aw',240,150);g.fillStyle='#17203f';g.font='700 44px Georgia';g.fillText('Lugawan ni Rosa',240,262)}
{const g=src[0].getContext('2d'),d=g.getImageData(0,0,W,H),a=d.data;let s=5;for(let i=0;i<a.length;i+=4){s=(s*16807)%2147483647;const n=(s/2147483647-.5)*16;a[i]+=n;a[i+1]+=n;a[i+2]+=n}g.putImageData(d,0,0)}
const png=src.map(c=>kb(c.toDataURL('image/png')));let turn=0;
draw=()=>{const c=src[v('k')],u=c.toDataURL('image/jpeg',v('q')/100),me=++turn,i=new Image;i.onload=()=>{if(me!==turn)return;const [g,w,h]=fit($('#c'),210);g.imageSmoothingEnabled=false;const z=2,sw=w/z,sh=h/z;g.drawImage(i,v('k')?150:250,v('k')?60:120,sw,sh,0,0,w,h)};i.src=u;
const j=kb(u),p=png[v('k')];$('#a').textContent=j+' KB';$('#b').textContent=p+' KB, and nothing is lost';$('#t').textContent=v('k')?(v('q')>85?'Look at the white next to the letters: it is not quite clean, even now.':'Dirt around every edge. JPG cannot do letters and hard edges.'):v('q')>70?'Nobody sees a difference, and it is '+Math.round(p/j)+' times smaller than PNG.':v('q')>30?'Small, but the sky begins to show steps.':'Blocks of 8 by 8 pixels. Now everybody sees it.'}`,
);

export const crop: Block = toy(
  'One picture for all channels. See what gets lost, and move it.',
  `<div class="stage" id="s"><canvas id="c"></canvas></div>${choose('f', ['1:1', '4:5', '3:4', '9:16', '16:9'], 1)}${slide('x', 'Move', 0, 100, 50, '')}<p class="say" id="t"></p>`,
  `${SCENE}
let P;const F=[[1,1,'1080 × 1080, a square post'],[4,5,'1080 × 1350, a normal post'],[3,4,'1080 × 1440, exactly like the grid of a profile'],[9,16,'1080 × 1920, stories and reels'],[16,9,'1920 × 1080, videos, slides, screens']];
draw=()=>{P??=paint(900,600);const H=230,[g,w]=fit($('#c'),H);g.fillStyle='#17203f';g.fillRect(0,0,w,H);const [a,b,name]=F[v('f')];const pw=w-12,ph=pw*2/3,py=(H-ph)/2;g.globalAlpha=.28;g.drawImage(P,6,py,pw,ph);g.globalAlpha=1;
let ch=ph,cw=ph*a/b;if(cw>pw){cw=pw;ch=pw*b/a}const x=6+(pw-cw)*v('x')/100,y=py+(ph-ch)/2;g.save();g.beginPath();g.rect(x,y,cw,ch);g.clip();g.drawImage(P,6,py,pw,ph);g.restore();g.strokeStyle='#f2b71f';g.lineWidth=2.5;g.strokeRect(x,y,cw,ch);g.lineWidth=1;g.strokeStyle='#fff9';g.beginPath();for(const i of [1,2]){g.moveTo(x+cw*i/3,y);g.lineTo(x+cw*i/3,y+ch);g.moveTo(x,y+ch*i/3);g.lineTo(x+cw,y+ch*i/3)}g.stroke();
$('#t').textContent=a+':'+b+' is '+name+'. '+Math.round(100-cw*ch/(pw*ph)*100)+'% of the picture is gone.'}`,
);
