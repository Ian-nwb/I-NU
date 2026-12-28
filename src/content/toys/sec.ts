/** Toys for Information Assurance and Security. */
import type { Block } from '../types.ts';
import { choose, slide, toy } from './kit.ts';

/** SHA-256, the real one. A page inside a box may not always use the one of the browser. */
export const SHA = `
const bytes=s=>new TextEncoder().encode(s),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=b=>{const K=[],H=[];for(let p=2,c=0;c<64;p++){let q=1;for(let i=2;i*i<=p;i++)if(p%i===0){q=0;break}if(q){if(c<8)H[c]=Math.pow(p,1/2)*4294967296|0;K[c++]=Math.pow(p,1/3)*4294967296|0}}
const l=b.length,N=l+72>>6<<6,m=new Uint8Array(N),D=new DataView(m.buffer),R=(x,n)=>x>>>n|x<<32-n;m.set(b);m[l]=128;D.setUint32(N-4,l*8);
for(let o=0;o<N;o+=64){const w=[];for(let i=0;i<64;i++){if(i<16)w[i]=D.getInt32(o+i*4);else{const a=w[i-15],e=w[i-2];w[i]=w[i-16]+(R(a,7)^R(a,18)^a>>>3)+w[i-7]+(R(e,17)^R(e,19)^e>>>10)|0}}
let[a,j,k,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t=h+(R(e,6)^R(e,11)^R(e,25))+(e&f^~e&g)+K[i]+w[i]|0,u=(R(a,2)^R(a,13)^R(a,22))+(a&j^a&k^j&k)|0;h=g;g=f;f=e;e=d+t|0;d=k;k=j;j=a;a=t+u|0}
[a,j,k,d,e,f,g,h].forEach((x,i)=>H[i]=H[i]+x|0)}
const r=new Uint8Array(32),V=new DataView(r.buffer);H.forEach((x,i)=>V.setInt32(i*4,x));return r};
const hmac=(k,m)=>{const x=n=>Uint8Array.from({length:64},(_,i)=>(k[i]||0)^n);return sha(new Uint8Array([...x(92),...sha(new Uint8Array([...x(54),...m]))]))};`;

export const finger: Block = toy(
  'Two texts, and their SHA-256. This is the real one. Change one letter, and see how much of the fingerprint stays.',
  `<input type="text" id="a" value="Pay Ana 100 pesos" aria-label="First text" autocomplete="off"><code id="x"></code><input type="text" id="b" value="Pay Ana 900 pesos" aria-label="Second text" autocomplete="off"><code id="y"></code><p class="say" id="t"></p>`,
  `${SHA}
draw=()=>{const a=hex(sha(bytes($('#a').value))),b=hex(sha(bytes($('#b').value)));let same=0;$('#x').textContent=a;$('#y').innerHTML=[...b].map((c,i)=>c===a[i]?(same++,'<b>'+c+'</b>'):c).join('');$('#t').textContent=a===b?'The same text, the same fingerprint. Always.':same+' of 64 characters are the same, by chance. Always 64, no matter how long the text is.'}`,
  'input{width:100%;padding:9px;border:2px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);font:inherit}code{display:block;margin:5px 0 12px;font:600 15px/1.35 ui-monospace,monospace;word-break:break-all;color:var(--ink-2)}code b{background:var(--gold);color:var(--gold-ink)}#t{min-height:2.8em}',
);

export const layers: Block = toy(
  'A thousand attacks come in. Every layer stops only some of them. How many layers do you need?',
  `<canvas id="c"></canvas>${slide('n', 'Layers', 1, 5, 1)}${slide('p', 'Each one stops', 50, 95, 80, '%', 5)}<p class="say" id="t"></p>`,
  `
const N=['Wall','Patch','Login','Rights','Alarm'];draw=()=>{const [g,w,h]=fit($('#c'),150),n=v('n'),q=1-v('p')/100,r=[1000];for(let i=0;i<n;i++)r.push(r[i]*q);const s=w/(n+1),b=Math.min(44,s*.64);g.clearRect(0,0,w,h);g.textAlign='center';
r.forEach((x,i)=>{const y=Math.max(x?2:0,x/1000*(h-46)),X=s*i+s/2;g.fillStyle=i===n?color('draw-red'):color('draw-blue');g.fillRect(X-b/2,h-20-y,b,y);g.fillStyle=color('ink');g.font='650 14px system-ui';g.fillText(x>=10?Math.round(x):x.toFixed(1),X,h-26-y);g.font='12px system-ui';g.fillStyle=color('ink-2');g.fillText(i?N[i-1]:'all',X,h-5)});
const e=r[n];$('#t').textContent=(e>=1?Math.round(e)+' of 1,000 get':'Not even one of 1,000 gets')+' through. '+(n===1?'One wall is never enough, however good it is.':'No layer is perfect, but hardly anything gets through all of them.')}`,
  '#t{min-height:2.8em}',
);

export const stolen: Block = toy(
  'The table of users has been stolen. What can the thief read? Ana and Carla have the same password.',
  `${choose('m', ['As text', 'Hashed', 'Salt and hash'])}<table id="b"></table><p class="say" id="t"></p>`,
  `${SHA}
const U=[['ana','adobo123','9f3c'],['ben','Kahel!77','41d8'],['carla','adobo123','c07a']],h=s=>hex(sha(bytes(s))).slice(0,12);
draw=()=>{const m=v('m'),c=['#f2b71f55','','#f2b71f55'];$('#b').innerHTML='<tr><th>name</th>'+(m===2?'<th>salt</th>':'')+'<th>'+(m?'hash':'password')+'</th></tr>'+U.map(([n,p,s],i)=>'<tr><td>'+n+'</td>'+(m===2?'<td><code>'+s+'</code></td>':'')+'<td style="background:'+(m<2?c[i]:'')+'"><code>'+(m===0?p:m===1?h(p):h(s+p))+'</code></td></tr>').join('');
$('#t').className='say '+['wrong','wrong','good'][m];$('#t').textContent=['Everything. And most people have the same password for their e-mail.','Not the password. But he sees that two are the same, and in lists with the hashes of a billion passwords, both are found in a second.','All different. He has to guess for each person anew, and no list helps him.'][m]}`,
  'code{font:600 14px ui-monospace,monospace}#t{min-height:5.6em}',
);

export const guess: Block = toy(
  'How long does it take to try half of all possibilities? Only for passwords that are really random.',
  `${slide('n', 'Length', 4, 20, 8)}${choose('k', ['0–9', 'a–z', 'all keys'], 1)}${choose('h', ['Fast hash', 'Slow hash'])}<p id="q"></p><p class="say" id="t"></p>`,
  `
const F=s=>s<1?'less than a second':s<60?Math.round(s)+' seconds':s<3600?Math.round(s/60)+' minutes':s<86400?Math.round(s/3600)+' hours':s<3.2e7?Math.round(s/86400)+' days':s<3.2e10?Math.round(s/3.156e7).toLocaleString('en-US')+' years':s<4.4e17?'more than a thousand years':'longer than the world is old';
draw=()=>{const n=v('n'),k=[10,26,94][v('k')],p=k**n,r=v('h')?1e3:1e10;$('#q').innerHTML='<b>'+k+'<sup>'+n+'</sup></b> possibilities'+(p<1e15?' = '+p.toLocaleString('en-US'):', a number with '+Math.ceil(n*Math.log10(k))+' digits');const s=p/2/r;$('#t').textContent=(v('h')?'1,000 tries per second: ':'10,000,000,000 tries per second: ')+F(s)+'.';$('#t').className='say '+(s<3.2e7?'wrong':s<3.2e10?'':'good')}`,
  '#t{min-height:2.8em}',
);

export const rsa: Block = toy(
  'Everybody may know the open key: 17 and 3233. Only Ana knows the secret one: 2753. Choose a letter, lock it, and unlock it.',
  `${choose('l', ['A', 'H', 'O', 'Z'])}${choose('k', ['Only locked', 'Ana’s key', 'A wrong key'])}<p id="a"></p><p id="b"></p><p class="say" id="t"></p>`,
  `
const P=(b,e,n)=>{let r=1n;b=BigInt(b);e=BigInt(e);n=BigInt(n);for(b%=n;e;e>>=1n){if(e&1n)r=r*b%n;b=b*b%n}return Number(r)};
draw=()=>{const c='AHOZ'[v('l')],m=c.charCodeAt(0),x=P(m,17,3233),k=v('k'),d=[0,2753,2751][k];$('#a').innerHTML=c+' is '+m+' for a computer. Locked: '+m+'<sup>17</sup> mod 3233 = <b>'+x+'</b>';const y=d?P(x,d,3233):0;$('#b').innerHTML=d?x+'<sup>'+d+'</sup> mod 3233 = <b>'+y+'</b>':'&nbsp;';$('#t').className='say '+(k===1?'good':k?'wrong':'');$('#t').textContent=k===1?'And '+y+' is '+c+' again.':k?'That is no letter at all.':'This number may travel through the whole world. It was locked with the open key, but the open key cannot unlock it.'}`,
  'sup{font-size:.72em}#t{min-height:4.2em}',
);

export const totp: Block = toy(
  'The phone and the server share a secret, and both have a clock. Nothing is sent. Watch, and put the clock of the phone wrong.',
  `<div class="r"><div>Phone<b id="p"></b></div><div>Server<b id="s"></b></div></div><div class="u"><i id="u"></i></div>${slide('o', 'The phone is slow by', 0, 120, 0, ' s', 10)}<p class="say" id="t"></p>`,
  `${SHA}
const K=bytes('KAPE-AT-PANDESAL'),code=n=>{const m=new Uint8Array(8);new DataView(m.buffer).setUint32(4,n);const h=hmac(K,m),o=h[31]&15,x=((h[o]&127)<<24|h[o+1]<<16|h[o+2]<<8|h[o+3])%1e6;return String(x).padStart(6,'0').replace(/(...)/,'$1 ')};
draw=()=>{const t=Date.now()/1000,n=Math.floor(t/30),k=Math.floor((t-v('o'))/30),d=n-k;$('#s').textContent=code(n);$('#p').textContent=code(k);$('#u').style.width=100-(t%30)/.3+'%';$('#t').className='say '+(d<2?'good':'wrong');$('#t').textContent=d===0?'The same code, new every 30 seconds.':d===1?'One step old. Most servers still accept that.':'Too old. The server refuses it.'};setInterval(draw,1000)`,
  '.r{display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center}.r div{border:2px solid var(--line);border-radius:8px;padding:7px 2px}.r b{display:block;font:700 23px ui-monospace,monospace}.u{height:7px;margin:9px 0;border-radius:4px;background:var(--line)}.u i{display:block;height:100%;border-radius:4px;background:var(--gold)}#t{min-height:2.8em}',
);

export const inject: Block = toy(
  'A field for searching. What the user types is yellow. Choose what he types, and how the program builds the question.',
  `${choose('w', ['Ana Reyes', 'Rhea D’Angelo', 'x’ OR ’a’=’a'])}${choose('m', ['Glued together', 'With a ?'])}<pre id="q"></pre><p class="say" id="t"></p><p id="r"></p>`,
  `
$$('#w button').forEach(b=>b.textContent=b.textContent.replace(/’/g,"'"));
const T=["Ana Reyes","Rhea D'Angelo","x' OR 'a'='a"],A='Ana Reyes, Ben Santos, Carla Cruz, Dodong Lim, and everybody else';draw=()=>{const w=v('w'),m=v('m'),s=T[w];$('#q').innerHTML='SELECT * FROM students\\nWHERE name = '+(m?'?\\n\\nvalue 1: <mark>'+s+'</mark>':"'<mark>"+s+"</mark>'\\n\\n");
const [c,t,r]=m?[['good','One row.','Ana Reyes'],['good','No rows. Nobody has this name, and nothing breaks.','–'],['good','No rows. Nobody has this strange name.','–']][w]:[['','One row. Everything seems fine.','Ana Reyes'],['wrong','An error. Her name ends the text too early!','near "Angelo": syntax error'],['wrong','All rows! The text has become a part of the question.',A]][w];$('#t').className='say '+c;$('#t').textContent=t;$('#r').textContent=r}`,
  'pre{margin:9px 0;padding:9px;border-radius:8px;background:var(--paper-2);font:600 14px/1.5 ui-monospace,monospace;white-space:pre-wrap;min-height:7.4em}mark{background:var(--gold);color:var(--gold-ink);border-radius:3px;padding:0 2px}#t{min-height:2.8em}#r{min-height:2.8em;color:var(--ink-2)}',
);

export const mail: Block = toy(
  'An exercise, this bank does not exist. Tap on everything that makes you suspicious. There are six things.',
  `<div class="m"><p><small>From</small> <u data-n="0">Piso Bank Security &lt;help@piso-bank.verify-now.example&gt;</u></p><p><small>To</small> <u>you</u></p><p><small>Subject</small> <u data-n="1">URGENT: your account will be closed in 2 hours!!</u></p><hr><p><u data-n="2">Dear valued customer,</u></p><p><u>there was a sign-in from a new phone.</u> <u data-n="3">Have your OTP ready, our staff will call you and ask for it.</u></p><p><u data-n="4">Confirm here: http://verify-now.example/piso-bank</u></p><p><u>Kind regards, the security team</u></p><p><u data-n="5">📎 statement.pdf.exe</u></p></div><p class="say" id="t">0 of 6</p>`,
  `
const W=['What counts is the end of the address: verify-now.example. “piso-bank” in front of it can be written by anybody.','Pressure. Whoever hurries does not think. Real banks give you time.','Your bank knows your name.','Nobody from a bank ever asks for an OTP. Whoever has it can empty the account.','The link leads to verify-now.example, not to the bank. The name behind the slash means nothing.','Two endings: this is a program, not a document.'],S=new Set();
$('.m').onclick=e=>{const u=e.target.closest('u');if(!u)return;const n=u.dataset.n,t=$('#t');if(n===undefined){t.className='say';t.textContent='This part alone proves nothing. Look on.';return}S.add(n);u.className='on';t.className='say good';t.textContent=S.size+' of 6. '+W[n]}`,
  '.m{border:2px solid var(--line);border-radius:8px;padding:6px 10px;background:var(--paper-2)}.m p{margin:.45em 0}.m small{color:var(--ink-2)}.m hr{border:0;border-top:1px solid var(--line)}u{text-decoration:none;cursor:pointer;overflow-wrap:anywhere}u.on{background:var(--gold);color:var(--gold-ink);border-radius:3px}#t{min-height:5.6em}',
);
