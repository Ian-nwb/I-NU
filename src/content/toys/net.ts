/** Toys for the networking subjects. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';

export const shout: Block = toy(
  'Tap a computer. It shouts into the network, and you see who has to listen.',
  `<div id="g"></div>${choose('n', ['One network', 'Two VLANs', 'Three VLANs'])}<p class="say" id="t"></p>`,
  `
const V=[[1,1,1,1,1,1,1,1],[10,10,10,10,20,20,20,20],[10,10,10,20,20,20,30,30]],C={1:'#8b93a8',10:'#2f57c4',20:'#b3223a',30:'#c98f0c'},NAME={1:'VLAN 1',10:'VLAN 10',20:'VLAN 20',30:'VLAN 30'};let from=-1,old=0;
draw=()=>{const v=V[v_()];if(old!==v_()){old=v_();from=-1}$('#g').innerHTML=v.map((x,i)=>'<button type="button" data-n="'+i+'" class="'+(from<0?'':i===from?'me':v[from]===x?'hear':'quiet')+'" style="--c:'+C[x]+'">PC '+(i+1)+'<small>'+(from<0?NAME[x]:i===from?'shouts':v[from]===x?'hears it':'silence')+'</small></button>').join('');
const n=from<0?0:v.filter((x,i)=>i!==from&&x===v[from]).length;$('#t').textContent=from<0?'All eight are plugged into the same switch.':n+' of 7 have to stop and look whether it was meant for them.'};
const v_=()=>v('n');$('#g').onclick=e=>{const b=e.target.closest('button');if(b){from=+b.dataset.n;draw()}}`,
  '#g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#g button{padding:7px 2px;border:3px solid var(--c);line-height:1.2}#g small{display:block;font-size:10.5px;font-weight:500;white-space:nowrap}#g button{letter-spacing:-.01em}#g .me{background:var(--c);color:#fff}#g .hear{background:color-mix(in srgb,var(--c) 35%,var(--paper))}#g .quiet{opacity:.45}',
);

export const tree: Block = toy(
  'Make another switch the root, or cut a cable. See which port is switched off.',
  `<div class="stage"><svg id="s" viewBox="0 0 300 200"></svg></div>${['A', 'B', 'C'].map((n, i) => words(`p${i}`, `Priority of ${n}`, ['4096', '24576', '32768'], 2)).join('')}${choose('k', ['All cables', 'Cut A–B', 'Cut A–C', 'Cut B–C'])}<p class="say" id="t"></p>`,
  `
const P=[4096,24576,32768],AT=[[150,38],[52,162],[248,162]],N='ABC',L=[[0,1],[0,2],[1,2]];
draw=()=>{const id=[0,1,2].map(i=>P[v('p'+i)]*10+i),root=id.indexOf(Math.min(...id)),cut=v('k')-1;const live=L.map((_,i)=>i!==cut);
let block=-1,side=-1;if(cut<0){block=L.findIndex(l=>!l.includes(root));side=id[L[block][0]]>id[L[block][1]]?L[block][0]:L[block][1]}
let s='';L.forEach(([a,b],i)=>{const [x1,y1]=AT[a],[x2,y2]=AT[b];if(!live[i]){s+='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="var(--line)" stroke-width="3" stroke-dasharray="4 9"/>';return}
s+='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+(i===block?'var(--ink-2)':'var(--draw-blue)')+'" stroke-width="'+(i===block?3:7)+'"'+(i===block?' stroke-dasharray="7 6"':'')+'/>';
if(i===block){const o=side===a?b:a,x=AT[side][0]+(AT[o][0]-AT[side][0])*.27,y=AT[side][1]+(AT[o][1]-AT[side][1])*.27;s+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="var(--draw-red)"/><path d="M'+(x-5)+' '+(y-5)+'l10 10m0-10l-10 10" stroke="#fff" stroke-width="3"/>'}});
AT.forEach(([x,y],i)=>{const r=i===root;s+='<rect x="'+(x-32)+'" y="'+(y-19)+'" width="64" height="38" rx="7" fill="'+(r?'var(--gold)':'var(--paper)')+'" stroke="var(--ink-2)" stroke-width="2.5"/><text x="'+x+'" y="'+(y+(r?-1:6))+'" text-anchor="middle" font-weight="700" font-size="17" fill="'+(r?'#2e2000':'var(--ink)')+'">'+N[i]+'</text>'+(r?'<text x="'+x+'" y="'+(y+13)+'" text-anchor="middle" font-size="12" font-weight="600" fill="#2e2000">root</text>':'')});
$('#s').innerHTML=s;$('#t').textContent=cut<0?N[root]+' is the root'+(new Set([0,1,2].map(i=>v('p'+i))).size===1?', because of its smaller MAC address':'')+'. One port of '+N[side]+' waits, so there is no circle.':L[cut].includes(root)?'A cable is cut. The waiting port wakes up, and everybody is still connected.':'This cable was only waiting anyway. Nobody notices anything.'}`,
);

export const paths: Block = toy(
  'Tap a cable to cut it, or to repair it. OSPF finds the cheapest way from A to E.',
  `<div class="stage"><svg id="s" viewBox="0 0 300 210"></svg></div><p class="say" id="t"></p>`,
  `
const AT={A:[36,105],B:[112,36],C:[112,174],D:[196,105],E:[266,105]},L=[['A','B',10],['A','C',1],['B','D',1],['C','D',20],['B','C',5],['D','E',1],['B','E',30]],off=new Set;
draw=()=>{const dist={A:0},prev={},open=new Set(Object.keys(AT));while(open.size){const u=[...open].filter(x=>dist[x]!==undefined).sort((a,b)=>dist[a]-dist[b])[0];if(!u)break;open.delete(u);L.forEach(([a,b,c],i)=>{if(off.has(i))return;const w=a===u?b:b===u?a:null;if(w&&(dist[w]===undefined||dist[u]+c<dist[w])){dist[w]=dist[u]+c;prev[w]=u}})}
const way=[];if(dist.E!==undefined)for(let x='E';x;x=prev[x])way.unshift(x);const on=(a,b)=>way.some((x,i)=>i&&((x===a&&way[i-1]===b)||(x===b&&way[i-1]===a)));
$('#s').innerHTML=L.map(([a,b,c],i)=>{const [x1,y1]=AT[a],[x2,y2]=AT[b],d='M'+x1+' '+y1+'L'+x2+' '+y2,mx=(x1+x2)/2,my=(y1+y2)/2,o=off.has(i);return '<g data-n="'+i+'"><path d="'+d+'" stroke="transparent" stroke-width="34"/><path d="'+d+'" stroke="'+(o?'var(--line)':on(a,b)?'var(--gold)':'var(--ink-2)')+'" stroke-width="'+(on(a,b)?9:3)+'"'+(o?' stroke-dasharray="4 8"':'')+'/><rect x="'+(mx-14)+'" y="'+(my-11)+'" width="28" height="22" rx="6" fill="'+(o?'var(--draw-red)':'var(--paper-2)')+'" stroke="var(--line)"/><text x="'+mx+'" y="'+(my+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="'+(o?'#fff':'var(--ink)')+'">'+(o?'✕':c)+'</text></g>'}).join('')+Object.entries(AT).map(([n,[x,y]])=>'<circle cx="'+x+'" cy="'+y+'" r="17" fill="'+(way.includes(n)?'var(--gold)':'var(--paper)')+'" stroke="var(--ink-2)" stroke-width="2.5"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="16" font-weight="700" fill="'+(way.includes(n)?'#2e2000':'var(--ink)')+'">'+n+'</text>').join('');
$('#t').textContent=way.length?way.join(' → ')+', cost '+dist.E+'. '+(off.size?'The others have calculated anew by themselves.':'Not the shortest line, but the cheapest one.'):'E cannot be reached anymore. Now even OSPF cannot help.'};
$('#s').onclick=e=>{const g=e.target.closest('g');if(!g)return;const i=+g.dataset.n;off.has(i)?off.delete(i):off.add(i);draw()}`,
  'g{cursor:pointer}',
);

export const nat: Block = toy(
  'Three phones, one public address. Open some pages, then let the answers come back.',
  `<div class="bar" id="b"><button type="button">Ana opens a page</button><button type="button">Ben opens a page</button><button type="button">Carla opens a page</button></div><table><thead><tr><th>Inside</th><th>Outside</th></tr></thead><tbody id="r"></tbody></table><div class="bar"><button type="button" id="a">An answer arrives</button><button type="button" id="x">A stranger knocks</button></div><p class="say" id="t"></p>`,
  `
const IP=['.10','.11','.12'],NAME=['Ana','Ben','Carla'];let rows=[],next=40001,hit=-1,say='The table is empty. Nobody has gone out yet.';
draw=()=>{$('#r').innerHTML=rows.map((r,i)=>'<tr class="'+(i===hit?'hit':'')+'"><td>192.168.1'+IP[r.who]+':'+r.port+'</td><td>:'+r.out+'</td></tr>').join('')||'<tr><td>–</td><td>–</td></tr>';$('#t').textContent=say};
$$('#b button').forEach((b,i)=>b.onclick=()=>{if(rows.length>4)rows.shift();rows.push({who:i,port:50000+Math.floor(Math.random()*9000),out:next++});hit=rows.length-1;say='The router writes 203.0.113.7:'+rows[hit].out+' on the packet, and remembers whom it belongs to.';draw()});
$('#a').onclick=()=>{if(!rows.length){say='Nobody has asked anything.';hit=-1}else{hit=Math.floor(Math.random()*rows.length);say='It comes to port '+rows[hit].out+'. The table says: that is for '+NAME[rows[hit].who]+'.'}draw()};
$('#x').onclick=()=>{hit=-1;say='It comes to port '+(41000+Math.floor(Math.random()*999))+'. That stands nowhere in the table, so it is thrown away.';draw()}`,
  '.hit td{background:var(--gold);color:var(--gold-ink)}td{font:600 13.5px ui-monospace,monospace}#b button{flex:1 1 100%}',
);

export const queue: Block = toy(
  'A call and a big download share one line. Fill the line, then give the call a lane of its own.',
  `${slide('l', 'Download fills', 0, 130, 40, '%', 5)}${choose('q', ['Everybody equal', 'Voice first'])}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
draw=()=>{const l=v('l')/100,q=v('q'),d=q?8:Math.min(260,8+(l<1?9*l/(1.02-l):260)),lost=!q&&l>1?Math.round((l-1)*100):0;const [g,w,h]=fit($('#c'),96);g.clearRect(0,0,w,h);
g.font='600 13px system-ui';g.textAlign='left';const bar=(y,name,x,c,t)=>{g.fillStyle=color('ink');g.fillText(name,8,y);g.fillStyle=color('line');g.fillRect(8,y+6,w-16,16);g.fillStyle=c;g.fillRect(8,y+6,Math.max(3,(w-16)*Math.min(1,x)),16)};
bar(18,'Delay of the voice: '+Math.round(d)+' ms',d/260,d>150?color('draw-red'):d>40?color('gold'):color('draw-blue'));bar(62,'Lost: '+lost+'%',lost/30,color('draw-red'));
g.strokeStyle=color('ink');g.lineWidth=2;g.beginPath();g.moveTo(8+(w-16)*150/260,20);g.lineTo(8+(w-16)*150/260,44);g.stroke();
const t=$('#t');t.className='say '+(d>150||lost?'wrong':d<=40?'good':'');t.textContent=d>150||lost?'“Hello? Hello? You are breaking up!”':d>40?'You already talk at the same time now and then.':q&&l>=1?'The download gets slower. The call does not notice anything.':'As if she sat next to you.'}`,
);

export const channels: Block = toy(
  'Four classrooms, four access points. Tap them until nobody disturbs his neighbor.',
  `<div class="stage"><svg id="s" viewBox="0 0 300 220"></svg></div><p class="say" id="t"></p>`,
  `
const AT=[[80,58],[220,58],[80,162],[220,162]],SET=[1,3,6,9,11],L=[[0,1],[0,2],[1,3],[2,3],[0,3],[1,2]];let c=[1,1,3,1];
draw=()=>{let bad=0;$('#s').innerHTML='<path d="M150 0V220M0 110H300" stroke="var(--line)" stroke-width="4"/>'+L.map(([a,b],i)=>{const over=Math.abs(c[a]-c[b])<5,far=i>3;if(!over)return '';bad+=far?1:2;const [x1,y1]=AT[a],[x2,y2]=AT[b];return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="var(--draw-red)" stroke-width="'+(far?3:8)+'" stroke-dasharray="'+(far?'5 6':'')+'"/>'}).join('')+AT.map(([x,y],i)=>'<g data-n="'+i+'"><rect x="'+(x-46)+'" y="'+(y-34)+'" width="92" height="68" rx="9" fill="var(--paper-2)" stroke="var(--ink-2)" stroke-width="2.5"/><text x="'+x+'" y="'+(y-9)+'" text-anchor="middle" font-size="13" fill="var(--ink-2)">Channel</text><text x="'+x+'" y="'+(y+21)+'" text-anchor="middle" font-size="27" font-weight="800" fill="var(--ink)">'+c[i]+'</text></g>').join('');
const t=$('#t');t.className='say '+(bad===0?'good':bad===1?'good':'wrong');t.textContent=bad===0?'Nobody disturbs anybody.':bad===1?'Best possible: only two rooms that touch at a corner share a channel.':'Red lines: they talk over each other, and everything has to be sent twice.'};
$('#s').onclick=e=>{const g=e.target.closest('g');if(!g)return;const i=+g.dataset.n;c[i]=SET[(SET.indexOf(c[i])+1)%SET.length];draw()}`,
  'g{cursor:pointer}',
);
