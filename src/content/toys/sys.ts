/** Toys about systems that talk to each other. */
import type { Block } from '../types.ts';
import { choose, slide, toy } from './kit.ts';

export const api: Block = toy(
  'A small server with students. Send it something, and read what comes back. Try to make it angry, too.',
  `${choose('m', ['GET', 'POST', 'PATCH', 'DELETE'])}<input id="u" value="/students" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Address"><textarea id="b" rows="3" spellcheck="false" aria-label="Body">{ "name": "Dan", "year": 1 }</textarea><label class="c"><input type="checkbox" id="k" checked> Send my token</label><div class="bar"><button type="button" id="go">Send</button><button type="button" id="x">Start over</button></div><pre id="o"></pre><p class="say" id="t"></p>`,
  `
const M=['GET','POST','PATCH','DELETE'];let db,next;const fresh=()=>{db=[{id:1,name:'Ana',year:3},{id:2,name:'Ben',year:2},{id:3,name:'Carla',year:3}];next=4};fresh();
const WHY={200:'It worked, and here is the answer.',201:'Something new was made. Location says where.',204:'Done, and there is nothing to say about it.',400:'The server cannot even read this. Is it real JSON?',401:'Who are you? No valid token was sent.',404:'There is nothing at this address.',405:'The address exists, but not with this method.',422:'It can be read, but it makes no sense: something is missing or wrong.'};
const NAME={200:'OK',201:'Created',204:'No Content',400:'Bad Request',401:'Unauthorized',404:'Not Found',405:'Method Not Allowed',422:'Unprocessable Content'};
const say=(n,body,head)=>{$('#o').textContent=n+' '+NAME[n]+(head?'\\n'+head:'')+(body===undefined?'':'\\n\\n'+JSON.stringify(body,null,1).replace(/\\n\\s*("(?:name|year|id)")/g,' $1').replace(/\\n\\s*\\}/g,' }'));$('#t').className='say '+(n<400?'good':'wrong');$('#t').textContent=WHY[n]};
const send=()=>{const m=M[v('m')],[path,q]=$('#u').value.trim().split('?');if(!$('#k').checked)return say(401,{error:'token missing'});
const one=/^\\/students\\/(\\d+)\\/?$/.exec(path),all=/^\\/students\\/?$/.test(path);if(!one&&!all)return say(404,{error:'no such address'});
const read=()=>{try{return JSON.parse($('#b').value)}catch{return null}};
if(all){if(m==='GET'){const y=new URLSearchParams(q||'').get('year');return say(200,db.filter(s=>!y||s.year===+y))}if(m!=='POST')return say(405,{error:m+' is not allowed here'},'Allow: GET, POST');const d=read();if(!d)return say(400,{error:'invalid JSON'});if(!d.name||!(d.year>=1&&d.year<=4))return say(422,{error:!d.name?'name is missing':'year must be 1 to 4'});const s={id:next++,name:String(d.name),year:+d.year};db.push(s);return say(201,s,'Location: /students/'+s.id)}
const s=db.find(x=>x.id===+one[1]);if(m==='POST')return say(405,{error:'POST is not allowed here'},'Allow: GET, PATCH, DELETE');if(!s)return say(404,{error:'no student '+one[1]});if(m==='GET')return say(200,s);if(m==='DELETE'){db=db.filter(x=>x!==s);return say(204)}const d=read();if(!d)return say(400,{error:'invalid JSON'});if('year' in d&&!(d.year>=1&&d.year<=4))return say(422,{error:'year must be 1 to 4'});if('name' in d)s.name=String(d.name);if('year' in d)s.year=+d.year;say(200,s)};
draw=()=>{$('#b').style.display=v('m')===1||v('m')===2?'':'none'};$('#go').onclick=send;$('#x').onclick=()=>{fresh();$('#u').value='/students';$('#o').textContent='';$('#t').className='say';$('#t').textContent='Everything is as it was.'};$('#u').onkeydown=e=>{if(e.key==='Enter')send()}`,
  '#u,#b{width:100%;font:600 16px ui-monospace,monospace;padding:9px;border-radius:7px;border:2px solid var(--line);background:var(--paper-2);color:var(--ink);margin-bottom:7px}#b{font-size:14px;resize:none}pre{margin:0;padding:10px;border-radius:7px;background:#17203f;color:#e8edff;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere;min-height:62px}.c{display:flex;align-items:center;gap:8px;min-height:36px}.c input{width:20px;height:20px;accent-color:var(--link)}.pick{gap:5px}.pick button{padding:0 .55em;font-size:14px}',
);

export const storm: Block = toy(
  'The payment service is down from second 10 to second 30. What does your shop do in the meantime?',
  `${choose('s', ['Give up at once', 'Again every second', 'Wait longer each time', 'Fuse'], 1)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
draw=()=>{seed=5;const k=v('s'),T=70,CAP=16,due=Array.from({length:T+90},()=>[]),load=[],bad=[];let ok=0,lost=0,later=0,open=0,fails=0,back=-1;
for(let t=0;t<T;t++){let list=[...due[t],...Array(8).fill(1)];if(k===3&&open>t){later+=list.length-1;list=list.slice(0,t%3?0:1)}const down=(t>=10&&t<30)||list.length>CAP*5,full=list.length>CAP;load.push(list.length);bad.push(down?2:full?1:0);
for(const [i,n] of list.entries()){if(!down&&i<CAP){ok++;fails=0;if(k===3)open=0;continue}fails++;if(k===0){lost++}else if(k===1)due[t+1].push(n+1);else if(k===2){if(n>5)lost++;else due[t+Math.max(1,Math.round((2**n)*(.5+rnd())))].push(n+1)}else{later++;if(fails>5)open=t+3}}
if(t>=30&&!down&&!full&&back<0)back=t}
const [g,w,h]=fit($('#c'),150),top=Math.max(40,...load),X=t=>8+(w-16)*t/T,Y=n=>h-18-(h-34)*Math.min(n,top)/top;g.clearRect(0,0,w,h);g.fillStyle=color('bad-bg');g.fillRect(X(10),0,X(30)-X(10),h-18);load.forEach((n,t)=>{g.fillStyle=[color('draw-blue'),color('gold'),color('draw-red')][bad[t]];g.fillRect(X(t),Y(n),(w-16)/T-.8,h-18-Y(n))});
g.strokeStyle=color('ink');g.setLineDash([5,4]);g.lineWidth=1.5;g.beginPath();g.moveTo(8,Y(CAP));g.lineTo(w-8,Y(CAP));g.stroke();g.setLineDash([]);g.fillStyle=color('ink-2');g.font='12px system-ui';g.fillText('0 s',6,h-4);g.fillText('10',X(10)-7,h-4);g.fillText('30',X(30)-7,h-4);g.textAlign='right';g.fillText('dashed: more it cannot take',w-8,12);g.textAlign='left';
const x=$('#t');x.className='say '+(k===1?'wrong':k===0?'':'good');x.textContent=k===0?lost+' customers get an error and leave. The service comes back at once.':k===1?'The service is repaired at 30, and falls over again: '+Math.max(...load)+' calls per second. Your own shop keeps it down.':k===2?'The calls spread out, and the service can work them off (gold). At second '+back+' all is normal, and '+(lost?lost+' customers were told no.':'nobody was sent away.'):'After a few failures nobody calls anymore, only one test every three seconds. '+later+' orders are kept for later, and at second '+back+' it goes on.'}`,
);

export const belt: Block = toy(
  'Orders come in, workers take them from the queue. At noon there is a rush. How many workers do you need?',
  `${slide('n', 'Workers', 1, 8, 2)}${slide('r', 'Rush: orders per minute', 20, 100, 60, '', 5)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
draw=()=>{const n=v('n'),r=v('r'),can=n*12;let q=0,top=0,end=-1;const L=[];for(let t=0;t<120;t++){q=Math.max(0,q+(t>=20&&t<40?r:18)-can);L.push(q);top=Math.max(top,q);if(t>=40&&q===0&&end<0)end=t}
const [g,w,h]=fit($('#c'),130),m=Math.max(120,top)*1.1,X=t=>8+(w-16)*t/120,Y=y=>h-18-(h-26)*y/m;g.clearRect(0,0,w,h);g.fillStyle=color('ok-bg');g.fillRect(X(20),0,X(40)-X(20),h-18);g.beginPath();g.moveTo(X(0),h-18);L.forEach((y,t)=>g.lineTo(X(t),Y(y)));g.lineTo(X(119),h-18);g.fillStyle=color('draw-blue');g.fill();g.fillStyle=color('ink-2');g.font='12px system-ui';g.fillText('12:00',X(20)-14,h-4);g.fillText('rush',X(27)-6,14);g.fillText('1:40',w-34,h-4);
const wait=Math.round(top/can),x=$('#t');x.className='say '+(end<0&&top>0?'wrong':wait>10?'':'good');x.textContent=top===0?'Nobody ever waits. But most of the day, some workers have nothing to do.':can<=18?'The queue never gets empty again. One worker does '+can+' per minute, and 18 come in even on a quiet day.':end<0?'At 1:40, '+q+' orders are still waiting. It will be all right by the afternoon, but nobody will wait that long.':'At most '+top+' orders wait, the last one about '+wait+' minutes. Then the workers catch up, and nothing was lost.'}`,
);
