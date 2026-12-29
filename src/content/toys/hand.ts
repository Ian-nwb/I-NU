/** Toys for the second subject about apps: what a phone notices about the world. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';

export const walk: Block = toy(
  'Kuya Jun walks 300 meters, waits at a traffic light for a minute, and walks on for 200 meters. The gray line is the truth, the blue one is what the phone says.',
  `<div class="stage"><canvas id="c"></canvas></div>${words('e', 'GPS is wrong by', ['3 m', '8 m', '20 m', '40 m'], 1)}${slide('f', 'distanceFilter:', 0, 60, 0, ' m', 5)}<p class="say" id="t"></p>`,
  `
const dice=s=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const way=[];for(let m=0;m<300;m+=1.4)way.push([m,0]);for(let i=0;i<60;i++)way.push([300,0]);for(let m=0;m<200;m+=1.4)way.push([300,m]);
draw=()=>{const [g,w,h]=fit($('#c'),210),E=[3,8,20,40][v('e')],F=v('f'),r=dice(7),S=(w-90)/300,X=m=>45+m*S,Y=m=>42+m*Math.min(S,.62);
const seen=[];let bx=0,by=0;for(const [x,y] of way){bx=bx*.8+(r()+r()+r()-1.5)*E*.62;by=by*.8+(r()+r()+r()-1.5)*E*.62;const p=[x+bx,y+by],l=seen[seen.length-1];if(!l||Math.hypot(p[0]-l[0],p[1]-l[1])>=F)seen.push(p)}
g.clearRect(0,0,w,h);g.lineWidth=11;g.lineJoin=g.lineCap='round';g.strokeStyle=color('line');g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(300),Y(0));g.lineTo(X(300),Y(200));g.stroke();
g.lineWidth=2;g.strokeStyle=color('draw-blue');g.beginPath();seen.forEach((p,i)=>i?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.stroke();g.fillStyle=color('draw-blue');if(seen.length<150)seen.forEach(p=>{g.beginPath();g.arc(X(p[0]),Y(p[1]),3,0,7);g.fill()});
g.fillStyle=color('ink-2');g.font='600 13px system-ui';g.fillText('traffic light',X(300)-84,Y(0)-18);
let d=0;seen.forEach((p,i)=>i&&(d+=Math.hypot(p[0]-seen[i-1][0],p[1]-seen[i-1][1])));
$('#t').textContent=seen.length+' messages. Measured: '+Math.round(d)+' m. In truth: 500 m. '+(F===0?'Even at the traffic light, the phone keeps walking.':d>590?'Better, but the filter is smaller than the mistake of the GPS.':d<430?'Now it cuts the corners.':'Quiet at the traffic light, and nearly right.')};`,
);
export const shake: Block = toy(
  'Two seconds of a phone that lies in a bag on a tricycle, and is then shaken. Where do you draw the line?',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('l', 'A shake is more than', 2, 24, 5, ' m/s²')}${slide('p', 'Then deaf for', 0, 1000, 0, ' ms', 100)}<p class="say" id="t"></p>`,
  `
const A=[];for(let i=0;i<200;i++){const t=i*10,b=2.6*Math.sin(i*.55)*Math.sin(i*.13)+(i%37===5?5.5:0);const s=t>=1150&&t<1650?15*Math.abs(Math.sin((t-1150)/500*Math.PI*3)):0;A.push(Math.abs(b)+s)}
draw=()=>{const [g,w,h]=fit($('#c'),190),L=v('l'),P=v('p'),X=i=>8+i/199*(w-16),Y=a=>h-22-a/24*(h-40);g.clearRect(0,0,w,h);
let n=0,deaf=-1,over=false;const hits=[];A.forEach((a,i)=>{const t=i*10;if(a>L&&!over&&t>=deaf){n++;hits.push(i);deaf=t+P}over=a>L});
if(P)hits.forEach(i=>{g.fillStyle=color('paper-2');g.fillRect(X(i),14,Math.min(X(i+P/10),w-8)-X(i),h-36)});
g.strokeStyle=color('draw-blue');g.lineWidth=2;g.beginPath();A.forEach((a,i)=>i?g.lineTo(X(i),Y(a)):g.moveTo(X(i),Y(a)));g.stroke();
g.strokeStyle=color('draw-red');g.setLineDash([6,5]);g.beginPath();g.moveTo(8,Y(L));g.lineTo(w-8,Y(L));g.stroke();g.setLineDash([]);
g.fillStyle=color('draw-red');hits.forEach(i=>{g.beginPath();g.arc(X(i),Y(L),5,0,7);g.fill()});g.fillStyle=color('ink-2');g.font='600 12px system-ui';g.fillText('in the bag',X(30),h-6);g.fillText('shaken',X(122),h-6);
$('#t').textContent='Counted: '+n+(n===1&&hits[0]>110?'. Exactly one, and it is the right one.':n===0?'. Nobody can shake that hard.':hits.some(i=>i<115)?'. The potholes count as well. The line is too low.':'. One shake is counted several times. It goes back and forth. After the first hit, be deaf for a moment.')};`,
);
export const frames: Block = toy(
  'Every bar is one picture on the screen. If it is higher than the line, it comes too late, and the screen shows the old one once more. Make the work bigger, and then buy a better phone.',
  `<div class="stage"><canvas id="c"></canvas></div>${slide('b', 'Building takes', 1, 20, 4, ' ms')}${slide('r', 'Painting takes', 1, 20, 3, ' ms')}${words('z', 'The screen shows', ['60', '90', '120'])}${words('j', 'And now and then', ['nothing', 'a JSON of 1 MB', 'a photo in full size'])}<p class="say" id="t"></p>`,
  `
const J=i=>((i*7919)%13)/13;
draw=()=>{const [g,w,h]=fit($('#c'),190),B=v('b'),R=v('r'),H=[60,90,120][v('z')],L=1000/H,X=v('j'),n=40,bw=(w-16)/n,Y=m=>h-20-Math.min(m,46)/46*(h-34);g.clearRect(0,0,w,h);let late=0;
for(let i=0;i<n;i++){let b=B*(.8+J(i)*.5),r=R*(.8+J(i+5)*.5);if(X===1&&i%13===6)b+=26;if(X===2&&i%13===6)r+=30;const bad=Math.max(b,r)>L;if(bad)late++;const x=8+i*bw;g.globalAlpha=bad?1:.75;g.fillStyle=bad?color('draw-red'):color('draw-blue');g.fillRect(x,Y(b),bw*.42,h-20-Y(b));g.fillStyle=bad?color('draw-red'):color('gold');g.fillRect(x+bw*.45,Y(r),bw*.42,h-20-Y(r))}
g.globalAlpha=1;g.strokeStyle=color('ink');g.setLineDash([6,5]);g.beginPath();g.moveTo(4,Y(L));g.lineTo(w-4,Y(L));g.stroke();g.setLineDash([]);g.fillStyle=color('ink');g.font='600 12px system-ui';g.fillText(L.toFixed(1)+' ms',8,Y(L)-5);
$('#t').textContent=late+' of '+n+' pictures come too late. '+(late===0?'Smooth.':late>n/2?'That is a slide show.':X&&late<5?'Mostly smooth, and then it jerks. This is what people notice most.':'It stutters.')+(H>60?' At '+H+' pictures per second, there are only '+L.toFixed(1)+' ms for each.':'')};`,
);
export const icon: Block = toy(
  'Each phone cuts your icon into another shape. Make the cat as big as possible, without anybody losing an ear.',
  `${choose('m', ['Circle', 'Squircle', 'Square', 'Drop'])}<div class="stage"><canvas id="c"></canvas></div>${slide('s', 'The cat is', 40, 100, 90, ' %')}<p class="say" id="t"></p>`,
  `
const cat=(g,x,y,r)=>{g.fillStyle='#f2b71f';g.beginPath();g.moveTo(x-r*.72,y-r*.1);g.lineTo(x-r*.66,y-r*.74);g.lineTo(x-r*.2,y-r*.45);g.lineTo(x+r*.2,y-r*.45);g.lineTo(x+r*.66,y-r*.74);g.lineTo(x+r*.72,y-r*.1);g.closePath();g.fill();g.beginPath();g.ellipse(x,y+r*.08,r*.73,r*.62,0,0,7);g.fill();g.fillStyle='#161d33';for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*r*.29,y,r*.085,r*.13,0,0,7);g.fill()}g.beginPath();g.moveTo(x-r*.08,y+r*.2);g.lineTo(x+r*.08,y+r*.2);g.lineTo(x,y+r*.29);g.fill();g.strokeStyle='#161d33';g.lineWidth=Math.max(1.5,r*.035);for(const d of[-1,1])for(const e of[-.06,.06]){g.beginPath();g.moveTo(x+d*r*.36,y+r*(.27+e));g.lineTo(x+d*r*.86,y+r*(.24+e*2.4));g.stroke()}};
const shape=(g,k,x,y,r)=>{g.beginPath();if(k===0)g.arc(x,y,r,0,7);else if(k===1)g.roundRect(x-r,y-r,2*r,2*r,r*.56);else if(k===2)g.roundRect(x-r,y-r,2*r,2*r,r*.12);else{g.roundRect(x-r,y-r,2*r,2*r,[r,r,r*.18,r])}};
draw=()=>{const [g,w,h]=fit($('#c'),176),k=v('m'),s=v('s')/100,r=72,x=Math.min(w*.32,100),y=h/2;g.clearRect(0,0,w,h);g.save();shape(g,k,x,y,r);g.clip();g.fillStyle='#22418f';g.fillRect(0,0,w,h);cat(g,x,y+r*.05,r*1.5*s);g.restore();
const X=Math.min(w-46,x+150);g.save();shape(g,k,X,y-10,27);g.clip();g.fillStyle='#22418f';g.fillRect(0,0,w,h);cat(g,X,y-9,27*1.5*s);g.restore();g.fillStyle=color('ink-2');g.font='600 12px system-ui';g.textAlign='center';g.fillText('Padala',X,y+34);g.textAlign='left';
const R=1.5*s,ear=Math.hypot(.66*R,.74*R-.05),cut=[ear>1,R*.74>1.02,R*.74>1.06,ear>1][k],small=s<.5;
$('#t').textContent=cut?'The ears are cut off here.':ear>1?'Here it fits. But the same icon is also shown in a circle!':small?'Safe everywhere, but a bit lost.':'Fits into every shape. Android calls this the safe zone: the inner two thirds.'};`,
);
