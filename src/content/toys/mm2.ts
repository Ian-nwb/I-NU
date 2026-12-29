/** Toys for Advanced Multimedia Systems. The pictures are painted by code, and what happens to them is calculated pixel by pixel, as in the big programs. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';
import { SCENE } from './mm.ts';

export const rescale: Block = toy(
  'Make both smaller, down to 10%, and then large again. A few times.',
  `<div class="two"><figure><div><canvas id="a"></canvas></div><figcaption>Normal layer</figcaption></figure><figure><div><canvas id="b"></canvas></div><figcaption>Smart object</figcaption></figure></div>${slide('s', 'Size', 10, 100, 100, '%', 5)}<div class="bar"><button type="button" id="r">Start again</button></div><p class="say" id="t"></p>`,
  `${SCENE}
const W=114,H=84,orig=paint(W*2,H*2);let buf=orig,n=0,last=100;
const to=(src,w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return c};
draw=()=>{const s=v('s');if(s!==last){last=s;n++;buf=to(buf,W*2*s/100,H*2*s/100)}for(const [id,src] of [['a',buf],['b',orig]]){const c=$('#'+id);c.width=W*2;c.height=H*2;c.style.width=W*s/100+'px';c.style.height=H*s/100+'px';const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,W*2,H*2)}
$('#t').textContent=n?'Changed '+n+(n===1?' time':' times')+'. Left, '+buf.width+' × '+buf.height+' pixels are left over. Right: always calculated anew from '+W*2+' × '+H*2+'.':'Both are still the same.'};
$('#r').onclick=()=>{buf=orig;n=0;last=100;$('#s').value=100;go()}`,
  '.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}figure{margin:0;text-align:center}figure>div{height:92px;display:grid;place-items:center;background:var(--paper-2);border-radius:6px;overflow:hidden}figcaption{font-size:14px;margin-top:4px}canvas{width:auto}',
);

export const blend: Block = toy(
  'Two brightnesses, one above the other. Choose how they are mixed.',
  `${choose('m', ['Multiply', 'Screen', 'Overlay', 'Difference'])}${slide('a', 'Below', 0, 100, 50, '%', 5)}${slide('b', 'Above', 0, 100, 60, '%', 5)}<div id="w"><i></i><i></i><i></i></div><p class="say" id="t"></p><div class="stage"><canvas id="c"></canvas></div><p id="u"></p>`,
  `${SCENE}
const F=[(a,b)=>a*b,(a,b)=>1-(1-a)*(1-b),(a,b)=>a<.5?2*a*b:1-2*(1-a)*(1-b),(a,b)=>Math.abs(a-b)];let pic=null;
draw=()=>{const m=v('m'),a=v('a')/100,b=v('b')/100,r=F[m](a,b),f=x=>x.toFixed(2);[a,b,r].forEach((x,i)=>{const e=$$('#w i')[i],q=Math.round(x*255);e.style.background='rgb('+q+','+q+','+q+')';e.style.color=x>.5?'#111':'#fff';e.textContent=['below','above','result'][i]+' '+f(x)});
$('#t').textContent=[f(a)+' · '+f(b)+' = '+f(r),'1 − (1 − '+f(a)+') · (1 − '+f(b)+') = '+f(r),a<.5?'dark below, so 2 · '+f(a)+' · '+f(b)+' = '+f(r):'light below, so 1 − 2 · '+f(1-a)+' · '+f(1-b)+' = '+f(r),'the distance between '+f(a)+' and '+f(b)+' is '+f(r)][m];
const c=$('#c'),W=150,H=84;c.style.height='auto';c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});if(!pic){pic=document.createElement('canvas');pic.width=W;pic.height=H;scene(pic.getContext('2d'),W,H)}g.drawImage(pic,0,0);const d=g.getImageData(0,0,W,H),p=d.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,s=y>H-12?x/W:x/W;for(let k=0;k<3;k++)p[i+k]=y>H-12?s*255:F[m](p[i+k]/255,s)*255}g.putImageData(d,0,0);
$('#u').textContent=['Above the beach lies a layer from black to white. White changes nothing, everything else gets darker.','Black changes nothing, everything else gets lighter.','The middle gray changes nothing. Darker gray makes darker, lighter gray makes lighter.','Black changes nothing, white turns everything into its opposite.'][m]}`,
  '#w{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:8px}#w i{height:58px;border-radius:6px;border:1px solid var(--line);display:grid;place-items:center;font:600 13px system-ui}#c{image-rendering:auto}#u{font-size:14.5px}',
);

export const ball: Block = toy(
  'This is a flat, round piece of paper. The light comes from the top left. Paint with light and dark until it is a ball.',
  `${choose('k', ['Light', 'Dark', 'Erase'])}${choose('s', ['The picture', 'The gray layer'])}<div class="stage"><canvas id="c"></canvas></div><div class="bar"><button type="button" id="r">Start again</button></div><p class="say" id="t"></p>`,
  `
const W=140,H=116,R=48,X0=70,Y0=58;let L=new Float32Array(W*H),down=0;const want=(x,y)=>{const u=(x-X0)/R,q=(y-Y0)/R,z=Math.sqrt(Math.max(0,1-u*u-q*q));return (-.5*u-.6*q+.62*z)-.42};
const over=(a,b)=>a<.5?2*a*b:1-2*(1-a)*(1-b);
draw=()=>{const c=$('#c');c.style.height='auto';if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d'),d=g.createImageData(W,H),p=d.data,gray=v('s');let sxy=0,sx=0,sy=0,n=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,r=Math.hypot(x-X0,y-Y0),e=Math.min(1,Math.max(0,R+.5-r)),l=Math.min(1,Math.max(0,.5+L[i]));if(r<R-2){const w=want(x,y);sxy+=L[i]*w;sx+=L[i]*L[i];sy+=w*w;n++}for(let k=0;k<3;k++){const base=[.76,.33,.24][k],back=[.9,.89,.86][k];p[i*4+k]=255*(gray?l:over(base,l)*e+back*(1-e))}p[i*4+3]=255}g.putImageData(d,0,0);
const q=sx?sxy/Math.sqrt(sx*sy):0,force=Math.sqrt(sx/n);$('#t').textContent=!sx?'Large, soft strokes. Several times over the same place.':q>.72&&force>.09?'That is a ball! Nothing about the shape has changed, only light and dark.':q>.72?'The right places. A little more of it.':q>.35?'It is getting round. Where is it really dark? Opposite the light.':'Light belongs where the lamp is, at the top left. Dark belongs opposite.'};
const dab=e=>{const r=$('#c').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,k=v('k');for(let j=Math.max(0,y-24|0);j<Math.min(H,y+24);j++)for(let i=Math.max(0,x-24|0);i<Math.min(W,x+24);i++){const q=Math.hypot(i-x,j-y)/24;if(q<1){const w=(1-q*q)**2,m=j*W+i;L[m]=k===2?L[m]*(1-.25*w):Math.max(-.45,Math.min(.42,L[m]+(k?-1:1)*.028*w))}}draw()};
$('#c').addEventListener('pointerdown',e=>{down=1;dab(e)});$('#c').addEventListener('pointermove',e=>{if(down)dab(e)});addEventListener('pointerup',()=>{down=0});addEventListener('pointercancel',()=>{down=0});$('#r').onclick=()=>{L=new Float32Array(W*H);draw()}`,
  '#c{touch-action:none}',
);

export const lumask: Block = toy(
  'A new sky for the beach. The mask comes out of the picture itself: find a channel and two sliders with which the sky is white and the palm tree is black.',
  `${choose('k', ['Red', 'Green', 'Blue'])}${choose('s', ['Channel', 'Mask', 'Result'])}<div class="stage"><canvas id="c"></canvas></div>${slide('b', 'Everything below is black', 0, 95, 0, '%')}${slide('w', 'Everything above is white', 5, 100, 100, '%')}<p class="say" id="t"></p>`,
  `${SCENE}
const W=200,H=130,pic=paint(W,H).getContext('2d').getImageData(0,0,W,H).data;
draw=()=>{const k=v('k'),s=v('s'),b=v('b')/100,w=Math.max(b+.02,v('w')/100),c=$('#c');c.style.height='auto';if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d'),d=g.createImageData(W,H),p=d.data;const M=(x,y)=>y>H*.625?0:Math.min(1,Math.max(0,(pic[(y*W+x)*4+k]/255-b)/(w-b)));
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,m=M(x,y),u=y/(H*.63),star=((x*73+y*151)%211)<1&&y<H*.4?1:0;for(let q=0;q<3;q++)p[i+q]=s===0?pic[i+k]:s===1?m*255:m*Math.min(255,[26+u*225,18+u*95,70+u*20][q]+star*200)+(1-m)*pic[i+q]*[.82,.7,.78][q];p[i+3]=255}g.putImageData(d,0,0);
const A=(P)=>P.reduce((t,[x,y])=>t+M(Math.round(x*W),Math.round(y*H)),0)/P.length,sky=A([[.3,.05],[.5,.3],[.9,.4],[.75,.1],[.35,.5]]),tree=A([[.05,.31],[.055,.35],[.085,.5],[.1,.6],[.06,.33]]),hill=A([[.68,.3],[.68,.5],[.8,.55]]);
$('#t').className='say '+(sky>.93&&tree<.07&&hill<.12?'good':'');$('#t').textContent=sky<=.93?'The sky is gray in the mask: the old one shines through. Lower the upper slider, or take another channel.':tree>=.07||hill>=.12?(tree>=.07?'The palm tree':'The volcano')+' is gray in the mask: it gets transparent. Raise the lower slider, or take another channel.':'Clean: the sky is white, tree and volcano are black, and only the thin edges are gray. Look at the result.'}`,
);

export const hair: Block = toy(
  'She was photographed in front of a light wall. Now she stands in front of a dark one. How do you cut her out?',
  `${choose('k', ['Hard lasso', 'Soft lasso', 'Mask from a channel'])}<div class="stage"><canvas id="c"></canvas></div>${slide('d', 'Take the old color out of the edges', 0, 100, 0, '%', 10)}<p class="say" id="t"></p>`,
  `
const W=190,H=150,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},A=mk(),B=mk();{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const g=A.getContext('2d');g.fillStyle='#c98f63';g.beginPath();g.moveTo(58,150);g.quadraticCurveTo(64,122,84,118);g.lineTo(84,104);g.lineTo(106,104);g.lineTo(106,118);g.quadraticCurveTo(126,122,132,150);g.fill();g.beginPath();g.ellipse(95,82,23,29,0,0,7);g.fill();g.fillStyle='#8a1a2e';g.beginPath();g.moveTo(44,150);g.quadraticCurveTo(56,128,82,122);g.quadraticCurveTo(95,136,108,122);g.quadraticCurveTo(134,128,146,150);g.fill();g.fillStyle='#2b1a14';g.beginPath();g.ellipse(95,66,32,29,0,Math.PI,0);g.quadraticCurveTo(127,100,120,116);g.quadraticCurveTo(112,92,113,74);g.quadraticCurveTo(95,56,77,76);g.quadraticCurveTo(78,94,70,116);g.quadraticCurveTo(63,98,63,66);g.fill();g.strokeStyle='#2b1a14';for(let i=0;i<190;i++){const a=-Math.PI*1.12+r()*Math.PI*1.24,q=26+r()*7,l=8+r()*17,b=a+(r()-.5)*.9;const x=95+Math.cos(a)*q,y=66+Math.sin(a)*q*.92;g.lineWidth=.35+r()*.75;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.6,y+Math.sin(a)*l*.6,x+Math.cos(b)*l,y+Math.sin(b)*l+r()*5);g.stroke()}g.fillStyle='#1c1720';g.beginPath();g.arc(86,84,2,0,7);g.arc(104,84,2,0,7);g.fill();g.strokeStyle='#7a3f2e';g.lineWidth=1.5;g.beginPath();g.arc(95,93,6,.4,2.7);g.stroke()}
const px=A.getContext('2d').getImageData(0,0,W,H).data,shape=soft=>{const g=B.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,W,H);g.filter=soft?'blur(5px)':'none';g.fillStyle='#fff';g.beginPath();g.moveTo(42,160);g.quadraticCurveTo(52,126,66,118);g.quadraticCurveTo(48,84,58,50);g.quadraticCurveTo(76,24,96,25);g.quadraticCurveTo(120,26,133,52);g.quadraticCurveTo(142,88,124,118);g.quadraticCurveTo(140,126,150,160);g.fill();g.filter='none';return g.getImageData(0,0,W,H).data};
draw=()=>{const k=v('k'),dd=v('d')/100,c=$('#c');c.style.height='auto';if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d'),d=g.createImageData(W,H),p=d.data,m=k<2?shape(k===1):null;for(let i=0;i<W*H;i++){const a=px[i*4+3]/255,x=i%W,y=i/W|0;for(let q=0;q<3;q++){const F=a?px[i*4+q]:[43,26,20][q],old=[214,222,232][q],photo=a*F+(1-a)*old,M=k<2?m[i*4+3]/255:a,col=photo+(F-photo)*dd*(k<2?(a>.02?1:0):1),neu=[30+y*.25,34+y*.12,74-y*.12][q]+(((x*7+y*3)%53)<1&&y<80?90:0);p[i*4+q]=M*col+(1-M)*neu}p[i*4+3]=255}g.putImageData(d,0,0);
$('#t').textContent=k===0?'A piece of the old wall all around, and the finest hairs are cut off. That is how one recognizes a bad montage.':k===1?'Softer, but the old wall now shines like a halo.':dd<.55?'Every hair is there. But they have a light edge: there, hair and old wall are mixed in the same pixel.':'Now it fits. The mask says how much, and the color comes from the hair itself.'}`,
);

export const lamp: Block = toy(
  'Move the lamp. Where does the shadow begin to be soft?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('x', 'Distance of the lamp', 40, 160, 90, ' cm', 5)}${slide('h', 'Height of the lamp', 40, 120, 80, ' cm', 5)}${slide('r', 'Size of the lamp', 1, 40, 4, ' cm')}<p class="say" id="t"></p>`,
  `
draw=()=>{const D=v('x'),H=v('h'),S=v('r'),O=30,[g,w,h]=fit($('#c'),212),k=(w-16)/300,Y=h-52,X=q=>8+k*(170+q),Z=q=>Y-k*q*1.15;g.clearRect(0,0,w,h);g.fillStyle='#10152b';g.fillRect(0,0,w,Y);
const hit=lh=>lh<=O+1?900:O*D/(lh-O),far=hit(H-S/2),near=hit(H+S/2);
let q=g.createLinearGradient(X(-D),0,X(130),0);q.addColorStop(0,'#ffe9a8');q.addColorStop(1,'#8d7f58');g.fillStyle=q;g.fillRect(0,Y,w,h-Y);
for(let i=0;i<24;i++){const e=hit(H-S/2+S*(i+.5)/24);g.fillStyle='rgba(16,21,43,'+(1-Math.pow(.13,1/24))+')';g.fillRect(X(0),Y,Math.min(w,X(e))-X(0),h-Y)}
g.strokeStyle='rgba(255,233,168,.75)';g.lineWidth=1.5;for(const [lh,e] of [[H+S/2,near],[H-S/2,far]]){g.beginPath();g.moveTo(X(-D),Z(lh));g.lineTo(X(e),Z(0));g.stroke()}
g.fillStyle='#fff6cf';g.beginPath();g.ellipse(X(-D),Z(H),5,Math.max(4,k*S*.575),0,0,7);g.fill();g.fillStyle='#b3223a';g.fillRect(X(0)-6,Z(O),7,Y-Z(O));g.fillStyle='#161d33';g.font='600 12px system-ui';g.textAlign='left';g.fillText('floor, from above',10,h-8);g.fillStyle='#fff';g.fillText('30 cm',X(0)-46,Z(O)+12);
const mid=O*D/(H-O);$('#t').textContent='The shadow is about '+Math.round(mid)+' cm long: 30 · '+D+' / ('+H+' − 30). '+(far-near<4?'Its edge is hard: the lamp is small.':'Its edge is soft over '+Math.round(Math.min(900,far-near))+' cm, because a part of the lamp still looks over the edge.')}`,
);

export const fitin: Block = toy(
  'The ball comes from another photo, taken in a studio. Make it belong to the beach.',
  `<div class="stage"><canvas id="c"></canvas></div>${choose('f', ['As it was', 'Flipped'])}${slide('w', 'Color', -5, 5, -3)}${slide('l', 'Contrast', 0, 10, 10)}${slide('s', 'Shadow', 0, 10, 0)}<div id="o"></div><p class="say" id="t"></p>`,
  `${SCENE}
draw=()=>{const [g,w,h]=fit($('#c'),190),F=v('f'),q=v('w'),l=v('l'),s=v('s');scene(g,w,h);const x=w*.4,y=h*.86,r=h*.105,dir=F?-1:1;
if(s){g.save();g.filter='blur(1.5px)';g.fillStyle='rgba(38,44,70,'+s*.055+')';g.beginPath();g.ellipse(x-dir*r*1.15,y+r*.93,r*1.65,r*.26,0,0,7);g.fill();g.filter='none';g.fillStyle='rgba(20,24,44,'+s*.085+')';g.beginPath();g.ellipse(x-dir*r*.12,y+r*.96,r*.62,r*.12,0,0,7);g.fill();g.restore()}
g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();for(let i=0;i<6;i++){g.fillStyle=i%2?'#f4f2ec':'#cf2f3b';g.beginPath();g.moveTo(x,y-r*.35);g.arc(x,y-r*.35,r*2.4,i*Math.PI/3,(i+1)*Math.PI/3);g.fill()}
let k=g.createRadialGradient(x+dir*r*.45,y-r*.4,r*.1,x-dir*r*.1,y+r*.05,r*1.25);const a=l/10;k.addColorStop(0,'rgba(255,255,255,'+(.2+.55*a)+')');k.addColorStop(.4,'rgba(128,128,128,0)');k.addColorStop(1,'rgba(8,8,24,'+(.24+.66*a)+')');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r);
g.globalCompositeOperation='multiply';g.fillStyle=q>0?'rgb(255,'+(255-q*11)+','+(255-q*26)+')':'rgb('+(255+q*20)+','+(255+q*8)+',255)';g.fillRect(x-r,y-r,2*r,2*r);g.restore();
const ok=[!!F,q>=1&&q<=4,l>=2&&l<=6,s>=4&&s<=8],N=['Light from the sun, left','Warm, like the evening','Contrast like the sand','A shadow that holds it'];$('#o').innerHTML=N.map((n,i)=>'<p class="'+(ok[i]?'good':'wrong')+'">'+(ok[i]?'✓ ':'✕ ')+n+'</p>').join('');const c=ok.filter(Boolean).length;$('#t').textContent=c===4?'Now it lies on the beach. Nobody asks any more.':!F?'Where is the sun? And where is the light spot on the ball?':!ok[1]?(q<1?'It still looks like neon light.':'Too much, now it is an orange.'):!ok[2]?(l>6?'Its shadows are blacker than everything else in the picture.':'Too flat for this sun.'):(s<4?'It floats.':'The shadow is a hole now.')}`,
  '#o{display:grid;grid-template-columns:1fr;gap:2px;margin-top:6px}#o p{margin:0;font-size:15px}',
);

export const eyeline: Block = toy(
  'You copy a person into the photo. She is 1.60 m tall. How large must she be?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('e', 'Height of the camera', 6, 30, 16, '')}${slide('y', 'Where she stands', 0, 100, 60, '')}${slide('s', 'Her size in the picture', 10, 150, 40, ' px')}<p class="say" id="t"></p>`,
  `
draw=()=>{const E=v('e')/10,[g,w,h]=fit($('#c'),230),HZ=70,o=$('#e').parentNode.querySelector('output');o.textContent=E.toFixed(1)+' m';$('#y').parentNode.querySelector('output').textContent=v('y')<34?'far away':v('y')<67?'in the middle':'near';
let q=g.createLinearGradient(0,0,0,HZ);q.addColorStop(0,'#5b9bd8');q.addColorStop(1,'#d8ecf8');g.fillStyle=q;g.fillRect(0,0,w,HZ);g.fillStyle='#b9ae98';g.fillRect(0,HZ,w,h-HZ);g.strokeStyle='#9b8f78';g.lineWidth=1.5;for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(w/2,HZ);g.lineTo(w/2+i*w*.32,h);g.stroke()}
const man=(x,f,H,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,f-H*.925,H*.075,0,7);g.fill();g.beginPath();g.roundRect(x-H*.115,f-H*.83,H*.23,H*.42,H*.08);g.fill();g.fillRect(x-H*.085,f-H*.45,H*.07,H*.45);g.fillRect(x+H*.015,f-H*.45,H*.07,H*.45)};
const size=(f,m)=>(f-HZ)*m/E;for(const [x,f] of [[.12,100],[.3,150],[.9,122]])man(w*x,f,size(f,1.6),'#3b4568');g.setLineDash([5,4]);g.strokeStyle='#b3223a';g.beginPath();g.moveTo(0,HZ);g.lineTo(w,HZ);g.stroke();g.setLineDash([]);g.fillStyle='#b3223a';g.font='600 12px system-ui';g.textAlign='right';g.fillText('horizon = height of the camera',w-6,HZ-6);
const f=HZ+18+v('y')*1.18,s=v('s'),tall=s*E/(f-HZ);man(w*.6,f,s,'#b3223a');$('#t').className='say '+(Math.abs(tall-1.6)<.09?'good':'');$('#t').textContent=Math.abs(tall-1.6)<.09?'Right. The horizon cuts all people of the same height at the same place.':'At this place, she would be '+tall.toFixed(2)+' m tall. '+(tall>2?'A giant.':tall<1.2?'A child.':'Nearly.')+' Compare where the horizon cuts the others.'}`,
);

export const neon: Block = toy(
  'Make a neon sign. Then look at what stands in the code.',
  `<div class="stage" id="w"><b id="x">LOMI</b></div>${slide('h', 'Color', 0, 360, 330, '°')}${slide('g', 'Glow', 0, 40, 18, ' px')}${slide('d', 'Light in the room', 0, 100, 60, '%')}<pre id="o"></pre><p class="say" id="t"></p>`,
  `
draw=()=>{const h=v('h'),g=v('g'),d=v('d'),c='hsl('+h+' 100% 60%)';$('#w').style.background='hsl(230 '+(28-d*.18)+'% '+(8+d*.8)+'%)';const s=g?'0 0 '+Math.round(g*.15)+'px #fff, 0 0 '+Math.round(g*.6)+'px '+c+', 0 0 '+g*2+'px '+c:'none';$('#x').style.textShadow=s;$('#x').style.color='hsl('+h+' 100% 92%)';$('#x').style.webkitTextStroke='1.5px '+c;
$('#o').textContent='color: hsl('+h+' 100% 92%);\\ntext-shadow:\\n  '+(g?s.replace(/, 0/g,',\\n  0'):'none')+';';$('#t').textContent=d>45?'It does not shine, it is only pink. Light needs darkness around it.':g<6?'The tube is there. The air around it is still missing.':'Three shadows without any distance: a small white one, a middle one and a large one in color. That is all.'}`,
  '#w{height:128px;display:grid;place-items:center}#x{font:700 58px/1 "Arial Rounded MT Bold",Nunito,Quicksand,system-ui;letter-spacing:.08em}pre{margin:8px 0 0;padding:9px 11px;border-radius:8px;background:#141b33;color:#dfe6ff;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap}',
);

export const shirt: Block = toy(
  'The logo lies on the shirt like a sticker. Switch on one after the other.',
  `<div class="stage"><canvas id="c"></canvas></div><div class="bar" id="o"><button type="button" aria-pressed="false">Bend it with the cloth</button><button type="button" aria-pressed="false">Shadows (Multiply)</button><button type="button" aria-pressed="false">Light (Screen)</button><button type="button" aria-pressed="false">Threads</button></div><p class="say" id="t"></p>`,
  `
const W=200,H=170,on=[0,0,0,0];const L=document.createElement('canvas');L.width=90;L.height=80;{const g=L.getContext('2d');g.fillStyle='#f2b71f';g.beginPath();g.arc(45,34,32,0,7);g.fill();g.fillStyle='#7a1526';g.beginPath();g.moveTo(18,44);g.lineTo(38,16);g.lineTo(50,34);g.lineTo(58,24);g.lineTo(74,44);g.fill();g.fillStyle='#fff';g.font='800 15px system-ui';g.textAlign='center';g.fillText('HIKERS',45,78)}
const lg=L.getContext('2d').getImageData(0,0,90,80).data;
const fold=(x,y)=>.5+.2*Math.sin(x*.085+y*.05+Math.sin(y*.06)*1.4)+.13*Math.sin(x*.17-y*.11+1.7)+.05*Math.sin(x*.31+y*.21);
const inside=(x,y)=>{const u=Math.abs(x-100);if(y<14||y>168)return 0;const neck=Math.hypot((x-100)/24,(y-8)/20);if(neck<1)return 0;if(y<72)return u<64+(y-14)*.42&&u>-1&&!(u>66&&y>40+(u-66)*1.1)?(u<92?1:0):0;return u<62-Math.sin((y-72)/96*3.1)*3?1:0};
draw=()=>{const c=$('#c');c.style.height='auto';if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d'),d=g.createImageData(W,H),p=d.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,q=inside(x,y),f=fold(x,y),th=((x+y)%2)*.03;for(let k=0;k<3;k++)p[i+k]=[233,236,243][k]-y*.05;p[i+3]=255;if(!q)continue;const base=[62,88,132];let col=base.map(b=>b*(.62+.75*f)*(1-th));
let u=x-55,w=y-52;if(on[0]){u+=(fold(x+3,y)-fold(x-3,y))*42;w+=(fold(x,y+3)-fold(x,y-3))*42}const m=(Math.round(w)*90+Math.round(u))*4;if(u>=0&&u<89.5&&w>=0&&w<79.5&&lg[m+3]>60){const a=lg[m+3]/255*(on[3]?.93-th*4:1);const t=[0,1,2].map(k=>{let z=lg[m+k]/255;if(on[1])z*=Math.min(1,.38+f*1.22);if(on[2])z=1-(1-z)*(1-Math.max(0,f-.58)*.95);return z*255});col=col.map((b,k)=>b*(1-a)+t[k]*a)}for(let k=0;k<3;k++)p[i+k]=col[k]}g.putImageData(d,0,0);
const n=on.reduce((a,b)=>a+b,0);$('#t').textContent=n===4?'Now it is printed on it. The logo itself has not changed: everything new comes from the shirt.':n===0?'Flat, equally bright everywhere. It floats in front of the shirt.':on[0]&&!on[1]?'The edges follow the folds. But where the cloth is dark, the logo is still bright.':on[1]&&!on[0]?'Dark folds in the logo. But its edges are still straight.':'Better. What is still missing?'};
$$('#o button').forEach((b,i)=>b.onclick=()=>{on[i]=1-on[i];b.setAttribute('aria-pressed',!!on[i]);draw()})`,
);

export const palette: Block = toy(
  'A GIF may have 256 colors at most. How many does this one need?',
  `<div class="stage"><canvas id="c"></canvas></div>${words('n', 'Colors', ['2', '4', '8', '16', '32', '64', '128', '256'], 3)}${choose('d', ['Plain areas', 'With dots (dither)'])}${slide('f', 'Pictures in the GIF', 1, 60, 24)}<p class="say" id="t"></p>`,
  `${SCENE}
const W=160,H=104,src=paint(W,H).getContext('2d').getImageData(0,0,W,H).data;let memo={};
const pal=n=>{if(memo[n])return memo[n];const P=[];for(let i=0;i<W*H;i+=13)P.push([src[i*4],src[i*4+1],src[i*4+2]]);let B=[P];while(B.length<n){let j=0,best=-1,ax=0;B.forEach((b,i)=>{if(b.length<2)return;for(let k=0;k<3;k++){let lo=255,hi=0;for(const p of b){if(p[k]<lo)lo=p[k];if(p[k]>hi)hi=p[k]}const s=(hi-lo)*Math.sqrt(b.length);if(s>best){best=s;j=i;ax=k}}});if(best<=0)break;const b=B[j].sort((p,q)=>p[ax]-q[ax]),m=b.length>>1;B.splice(j,1,b.slice(0,m),b.slice(m))}return memo[n]=B.map(b=>[0,1,2].map(k=>b.reduce((s,p)=>s+p[k],0)/b.length))};
draw=()=>{const n=2**(v('n')+1),dit=v('d'),C=pal(n),c=$('#c');c.style.height='auto';if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d'),o=g.createImageData(W,H),p=o.data,E=new Float32Array(W*H*3);let jump=0,last=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=[0,1,2].map(k=>src[i*4+k]+E[i*3+k]);let b=0,bd=1e9;for(let j=0;j<C.length;j++){const q=C[j],t=(a[0]-q[0])**2+(a[1]-q[1])**2+(a[2]-q[2])**2;if(t<bd){bd=t;b=j}}if(b!==last)jump++;last=b;for(let k=0;k<3;k++){p[i*4+k]=C[b][k];if(dit){const e=a[k]-C[b][k];if(x<W-1)E[(i+1)*3+k]+=e*7/16;if(y<H-1){if(x)E[(i+W-1)*3+k]+=e*3/16;E[(i+W)*3+k]+=e*5/16;if(x<W-1)E[(i+W+1)*3+k]+=e/16}}}p[i*4+3]=255}g.putImageData(o,0,0);
const one=(jump*1.35+W*H*.04)*9/1024*(Math.log2(n)+2)/9,all=one*v('f');$('#t').textContent='At 480 × 312, about '+(all>1000?(all/1024).toFixed(1)+' MB':Math.round(all)+' KB')+'. '+(n<16?dit?'Two colors can look like twenty, from far away.':'Look at the sky: stripes.':dit?'The dots hide the stripes, but they cost space: nothing is even any more.':n>=128?'Hardly any difference to the original.':'Stripes in the sky, the rest is fine.')}`,
);

export const bounce: Block = toy(
  'A ball falls. How much does it give in when it hits the ground?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('q', 'Squash and stretch', 0, 10, 0)}${slide('w', 'How well does it bounce', 1, 9, 7)}${slide('f', 'Pictures per second', 4, 30, 24)}<div class="bar"><button type="button" id="p">Let it fall</button></div><p class="say" id="t"></p>`,
  `
let id=0,t0=0;const T=.52;const path=(t,e)=>{let h=1,T1=T,u=t;if(u<T1)return [1-(u/T1)**2,u/T1,0,0];u-=T1;let n=1;while(n<9){h*=e*e;const d=2*T*Math.sqrt(h);if(u<d){const s=u/d*2-1;return [h*(1-s*s),Math.abs(s)*Math.sqrt(h),n,Math.min(u,d-u)]}u-=d;n++}return [0,0,n,0]};
const ballAt=(g,x,Y,R,y,vel,k,near,a)=>{const st=1+k*.055*vel,sq=near?1-k*.055:1,sy=near?sq:st,sx=1/sy;g.globalAlpha=a;g.fillStyle=color('draw-red');g.beginPath();g.ellipse(x,Y-y-R*sy,R*sx,R*sy,0,0,7);g.fill();g.globalAlpha=1};
const frame=t=>{const [g,w,h]=fit($('#c'),200),e=.45+v('w')*.055,k=v('q'),R=15,Y=h-14,Hh=h-14-2*R-8;g.clearRect(0,0,w,h);g.fillStyle=color('line');g.fillRect(0,Y,w,h-Y);const X=u=>24+(w-48)*Math.min(1,u/3.1);for(let i=0;i<=v('f')*3;i++){const u=i/v('f');if(u>t)break;const [y,s,,n]=path(u,e);ballAt(g,X(u),Y,R,y*Hh,s,k,y*Hh<5&&u>T-.04&&u<2.6&&k>0,.16)}const u=Math.floor(t*v('f')+1e-6)/v('f'),[y,s]=path(u,e);ballAt(g,X(u),Y,R,y*Hh,s,k,y*Hh<5&&u>T-.04&&u<2.6&&k>0,1)};
draw=()=>{cancelAnimationFrame(id);frame(3.1);const k=v('q'),f=v('f');$('#t').textContent=f<11?'With so few pictures, the eye sees single ones, and not a movement.':k===0?'It moves like a stone: right, but dead.':k<8?'It lives. Notice: when it gets flatter, it also gets wider. The amount of ball stays the same.':'A water balloon. Also nice, but then everything in the film has to be like that.'};
$('#p').onclick=()=>{cancelAnimationFrame(id);t0=performance.now();const run=()=>{const t=(performance.now()-t0)/1000;frame(Math.min(3.1,t));if(t<3.1)id=requestAnimationFrame(run)};run()}`,
);

export const easing: Block = toy(
  'From the left to the right, always in the same time. Which one looks like a real thing?',
  `${choose('k', ['Linear', 'Ease in', 'Ease out', 'Both', 'Over the goal'], 0)}${slide('d', 'Duration', 2, 20, 10, '')}<div class="stage"><canvas id="c"></canvas></div><div class="bar"><button type="button" id="p">Play</button></div><pre id="o"></pre><p class="say" id="t"></p>`,
  `
const B=[[0,0,1,1],[.55,.05,.9,.4],[.1,.6,.3,1],[.65,0,.3,1],[.3,1.5,.55,1]];const bez=(a,x)=>{let lo=0,hi=1;const f=(p,q,t)=>3*(1-t)**2*t*p+3*(1-t)*t*t*q+t**3;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(f(a[0],a[2],m)<x)lo=m;else hi=m}return f(a[1],a[3],lo)};let id=0;
const frame=t=>{const a=B[v('k')],[g,w,h]=fit($('#c'),196),G=118,X=u=>30+(w-44)*u,Y=y=>G-6-(G-34)*y;g.clearRect(0,0,w,h);g.strokeStyle=color('line');g.lineWidth=1.5;g.strokeRect(X(0),Y(1),X(1)-X(0),Y(0)-Y(1));g.strokeStyle=color('draw-blue');g.lineWidth=3;g.beginPath();for(let i=0;i<=60;i++)g.lineTo(X(i/60),Y(bez(a,i/60)));g.stroke();g.fillStyle=color('ink-2');g.font='12px system-ui';g.textAlign='left';g.fillText('way',2,Y(1)+4);g.textAlign='right';g.fillText('time',X(1),G+10);g.fillStyle=color('draw-red');g.beginPath();g.arc(X(t),Y(bez(a,t)),5,0,7);g.fill();
const bx=y=>24+(w-68)*y;for(let i=0;i<=10;i++){g.globalAlpha=.2;g.beginPath();g.arc(bx(bez(a,i/10)),h-26,12,0,7);g.fill()}g.globalAlpha=1;g.beginPath();g.arc(bx(bez(a,t)),h-26,12,0,7);g.fill()};
draw=()=>{cancelAnimationFrame(id);const a=B[v('k')];$('#d').parentNode.querySelector('output').textContent=(v('d')/10).toFixed(1)+' s';frame(1);$('#o').textContent='transition: transform '+(v('d')/10).toFixed(1)+'s\\n  cubic-bezier('+a.join(', ')+');';$('#t').textContent=['Always the same distance between two pictures. Like a machine.','Slow at the beginning, then faster and faster. Good for what **leaves** the screen.','Quick, and then it brakes. Good for what **arrives**. This is right most of the time.','Slowly off, slowly in. For what moves from one place on the screen to another.','A little too far, and back. Friendly, playful. Not for a bank.'][v('k')].replace(/[*]/g,'')};
$('#p').onclick=()=>{cancelAnimationFrame(id);const T=v('d')*100,t0=performance.now();const run=()=>{const t=Math.min(1,(performance.now()-t0)/T);frame(t);if(t<1)id=requestAnimationFrame(run)};run()}`,
  'pre{margin:8px 0 0;padding:9px 11px;border-radius:8px;background:#141b33;color:#dfe6ff;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap}',
);

export const denoise: Block = toy(
  'A film in slow motion: how a picture comes out of noise. (Only a demonstration. A real model invents the picture on the way, this one knows it already.)',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('k', 'Step', 0, 20, 0, ' of 20')}<div class="bar"><button type="button" id="p">Play</button></div><p class="say" id="t"></p>`,
  `${SCENE}
const W=168,H=106,pic=paint(W,H);let id=0,N=null;{let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;N=Float32Array.from({length:W*H*3},()=>(r()+r()+r()-1.5)*175)}
draw=()=>{const k=v('k'),t=k/20,c=$('#c');c.style.height='auto';if(c.width!==W){c.width=W;c.height=H}const g=c.getContext('2d',{willReadFrequently:true}),b=Math.pow(1-t,1.6)*16;g.fillStyle='#8a90a0';g.fillRect(0,0,W,H);const m=document.createElement('canvas'),z=Math.max(1,1+b*1.1);m.width=Math.max(5,Math.round(W/z));m.height=Math.max(4,Math.round(H/z));const q=m.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(pic,0,0,m.width,m.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha=Math.min(1,t*1.5);g.drawImage(m,0,0,W,H);g.globalAlpha=1;const d=g.getImageData(0,0,W,H),p=d.data,a=Math.pow(1-t,1.15);for(let i=0;i<W*H;i++)for(let j=0;j<3;j++)p[i*4+j]+=N[i*3+j]*a;g.putImageData(d,0,0);
$('#t').textContent=k===0?'Only noise. Every time a different one, that is why you get a different picture every time.':k<7?'First the large things are decided: light above, dark below.':k<14?'Then the shapes: a mountain, a sail, a tree.':k<20?'At the end the small things. Here, letters and fingers go wrong.':'Finished. Nobody has ever stood at this beach.'};
$('#p').onclick=()=>{clearInterval(id);const e=$('#k');e.value=0;go();id=setInterval(()=>{if(+e.value>=20)return clearInterval(id);e.value=+e.value+1;go()},260)}`,
);
