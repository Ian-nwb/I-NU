/** Toys for Systems Analysis and Design. */
import type { Block } from '../types.ts';
import { toy } from './kit.ts';

export const states: Block = toy(
  'You are the order. Press what happens, and see what is possible in which state.',
  `<div id="s"></div><div class="bar" id="b"></div><p class="say" id="t"></p><p id="l"></p>`,
  `
const S={new:'New',paid:'Paid',sent:'Sent',done:'Delivered',off:'Canceled'},E=['pay','ship','deliver','cancel','refund'],T={new:{pay:'paid',cancel:'off'},paid:{ship:'sent',refund:'off'},sent:{deliver:'done'},done:{},off:{}};let at='new',log=['New'];
$('#b').innerHTML=E.map(e=>'<button type="button" data-e="'+e+'">'+e+'</button>').join('')+'<button type="button" data-e="">From the start</button>';
draw=()=>{$('#s').innerHTML=Object.keys(S).map(k=>'<div class="'+(k===at?'on':'')+(Object.values(T[at]).includes(k)?' next':'')+'">'+S[k]+'</div>').join('');$('#l').textContent=log.join(' → ')};
$('#b').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.e,m=$('#t');if(!x){at='new';log=['New'];m.className='say';m.textContent='A fresh order.';return draw()}const to=T[at][x];if(to){at=to;log.push(S[to]);m.className='say good';m.textContent='['+x+'] is allowed. Now it is '+S[to]+'.'+(Object.keys(T[to]).length?'':' This is an end, from here nothing leads on.')}else{m.className='say wrong';m.textContent=S[at]+' and '+x+'? '+({'new ship':'Nobody ships what has not been paid.','new deliver':'It has not even been sent.','new refund':'There is no money to give back.','paid pay':'It would be paid twice.','paid cancel':'There is money in it already, so: refund.','sent cancel':'It is on the way. That would be a return, and nobody has thought of it yet!','sent refund':'First it must come back. A new state is missing here!','sent pay':'It is already paid.','sent ship':'It is already on the way.'}[at+' '+x]||'This order is finished.')}draw()}`,
  '#s{display:flex;flex-wrap:wrap;gap:6px}#s div{border:2px solid var(--line);border-radius:99px;padding:5px 11px;font-weight:650;font-size:14.5px}#s .next{border-color:var(--gold);border-style:dashed}#s .on{background:var(--blue);border-color:var(--blue);color:#fff}#l{font-size:14px;color:var(--ink-2)}#t{min-height:2.8em}',
);

export const rules: Block = toy(
  'The rule from the interview: “Students get 20% off, but not in the exam week. Whoever has a card gets a free drink. Teachers pay normally.” Switch, and see which column counts.',
  `<div class="bar" id="b"><button type="button" aria-pressed="true">Student</button><button type="button" aria-pressed="false">Exam week</button><button type="button" aria-pressed="false">Has a card</button></div><table id="d"></table><p class="say" id="t"></p>`,
  `
const on=()=>$$('#b button').map(b=>b.getAttribute('aria-pressed')==='true');
draw=()=>{const now=on(),C=Array.from({length:8},(_,i)=>[!(i&4),!(i&2),!(i&1)]),k=C.findIndex(c=>c.every((x,i)=>x===now[i])),row=(n,f)=>'<tr><th>'+n+'</th>'+C.map((c,i)=>'<td class="'+(i===k?'on':'')+'">'+f(c)+'</td>').join('')+'</tr>';
$('#d').innerHTML=row('Student',c=>c[0]?'Y':'n')+row('Exams',c=>c[1]?'Y':'n')+row('Card',c=>c[2]?'Y':'n')+row('20% off',c=>c[0]&&!c[1]?'✕':'')+row('Drink',c=>c[2]?'✕':'');
const [s,e,c]=now;$('#t').textContent='Column '+(k+1)+': '+(s&&!e?'20% off':'full price')+(c?', and a free drink. ':'. ')+(!s&&c?'Really? Also for teachers? Ask!':s&&e&&c?'A drink in the exam week, too? Ask!':'')};
$('#b').onclick=e=>{const b=e.target.closest('button');if(b){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');draw()}}`,
  '#d{table-layout:fixed}#d th{width:58px;font-size:12.5px;padding:4px 2px}#d td{text-align:center;padding:4px 0;font-weight:650;font-size:14px}#d .on{background:var(--gold);color:var(--gold-ink)}#d tr:nth-child(4) :is(td,th){border-top:3px solid var(--ink-2)}#t{min-height:2.8em}',
);
