/** Toys for the two subjects about Flutter. They play what Flutter does with boxes of the browser, and show the Dart code that belongs to it. */
import type { Block } from '../types.ts';
import { choose, slide, toy, words } from './kit.ts';

const CODE = 'pre{margin:8px 0 0;padding:9px 11px;border-radius:8px;background:#141b33;color:#dfe6ff;font:13px/1.5 ui-monospace,monospace;white-space:pre-wrap}';

export const flex: Block = toy(
  'Three boxes, and who decides where they go. Try all of it, also a column with stretch.',
  `${choose('d', ['Row', 'Column'])}${choose('x', ['Only the boxes', 'Expanded around B', 'Spacer before C'])}${words('m', 'Main axis', ['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly'])}${words('c', 'Cross axis', ['start', 'center', 'end', 'stretch'], 1)}<div class="stage" id="s"><i>A</i><i>B</i><u></u><i>C</i></div><pre id="o"></pre><p class="say" id="t"></p>`,
  `
const M=['start','center','end','spaceBetween','spaceAround','spaceEvenly'],J=['flex-start','center','flex-end','space-between','space-around','space-evenly'],K=['start','center','end','stretch'],A=['flex-start','center','flex-end','stretch'],Z=[[44,44],[62,70],[40,32]];
draw=()=>{const d=v('d'),x=v('x'),m=v('m'),c=v('c'),s=$('#s');s.style.cssText='flex-direction:'+(d?'column':'row')+';justify-content:'+J[m]+';align-items:'+A[c]+';height:'+(d?250:110)+'px';$$('#s i').forEach((e,i)=>{const [w,h]=Z[i];e.style.width=d&&c===3?'auto':w+'px';e.style.height=!d&&c===3?'auto':h+'px';e.style.flex=x===1&&i===1?'1':'none'});$('#s u').style.flex=x===2?'1':'none';
$('#o').textContent=(d?'Column':'Row')+'(\\n  mainAxisAlignment: .'+M[m]+',\\n  crossAxisAlignment: .'+K[c]+',\\n  children: [\\n    const Box(\\'A\\'),\\n    '+(x===1?'const Expanded(child: Box(\\'B\\'))':'const Box(\\'B\\')')+',\\n'+(x===2?'    const Spacer(),\\n':'')+'    const Box(\\'C\\'),\\n  ],\\n)';
$('#t').textContent=x&&m?(x===1?'Expanded':'The spacer')+' takes all the space that is left. So mainAxisAlignment has nothing to distribute any more.':x===1?'B gets everything that A and C do not need.':x===2?'An empty Expanded. It pushes C to the end.':c===3?'Stretch: every box is as '+(d?'wide':'high')+' as the '+(d?'column':'row')+', whatever size it wanted.':d?'The main axis runs from top to bottom now.':'The main axis runs from left to right, the cross axis from top to bottom.'}`,
  `#s{display:flex;background:var(--paper-2);margin-top:8px}#s i{display:grid;place-items:center;font:700 16px system-ui;color:#fff;background:var(--draw-blue);border-radius:4px}#s i:nth-of-type(2){background:#f2b71f;color:#1c2440}#s i:nth-of-type(3){background:var(--draw-red)}${CODE}`,
);

export const rules: Block = toy(
  'The gold box would like to have a certain width, and a height of 100. Does it get them?',
  `${choose('k', ['Alone', 'In a Center', 'In a Row', 'Expanded, in a Row', 'In a ListView'])}${slide('w', 'width:', 40, 420, 100, '', 20)}<div id="p"><div id="b"></div><b id="z"></b></div><pre id="o"></pre><p class="say" id="t"></p>`,
  `
draw=()=>{const k=v('k'),w=v('w'),S=.5,H=170,r=[[360,340],[Math.min(w,360),100],[w,100],[360,100],[360,100]][k],b=$('#b'),over=k===2&&w>360;b.style.cssText='width:'+Math.min(360,r[0])*S+'px;height:'+r[1]*S+'px;left:'+(k===1?(360-r[0])*S/2:0)+'px;top:'+(k===1?(340-100)*S/2:k===2||k===3?(340-100)*S/2:0)+'px';b.textContent=Math.round(r[0])+' × '+(k===0?'all':r[1]);$('#z').style.display=over?'grid':'none';$('#z').textContent=over?'RIGHT OVERFLOWED BY '+(w-360)+' PIXELS':'';
const C='Container(width: '+w+', height: 100)';$('#o').textContent=['body: '+C,'Center(\\n  child: '+C+',\\n)','Row(children: [\\n  '+C+',\\n])','Row(children: [\\n  Expanded(\\n    child: '+C+',\\n  ),\\n])','ListView(children: [\\n  '+C+',\\n])'][k];
$('#t').textContent=['Parent: “Exactly 360, and exactly as high as I am.” The child is not asked.','Parent: “At most 360.” Child: “Then I take '+Math.min(w,360)+'.” Parent: “Good, I put you into the middle.”','Parent: “As wide as you like.” Child: “'+w+'!”'+(over?' And then the screen was too narrow.':''),'Parent: “Exactly what is left: 360.” The width of the child does not count.','Parent: “Exactly 360 wide, as high as you like.” Child: “Then 100 high.”'][k]}`,
  `#p{position:relative;width:184px;height:174px;margin:10px auto;border:2px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--paper-2)}#b{position:absolute;background:#f2b71f;color:#1c2440;font:700 13px system-ui;display:grid;place-items:center}#z{position:absolute;right:0;top:0;bottom:0;width:22px;place-items:center;writing-mode:vertical-rl;font:700 9px system-ui;color:#fff;background:repeating-linear-gradient(45deg,#111 0 7px,#c9a300 7px 14px);text-shadow:0 0 3px #000,0 0 3px #000}${CODE}`,
);

export const hot: Block = toy(
  'The app is running. Press + a few times, change the color in the code, and bring it onto the phone.',
  `<div id="p"><header></header><p>You have pressed</p><b id="n">0</b><button type="button" id="a">+</button></div><pre id="o"></pre><div class="bar"><button type="button" id="e">Change the color</button><button type="button" id="r">r</button><button type="button" id="R">R</button></div><p class="say" id="t"></p>`,
  `
let n=0,code=0,run=0;const C=['indigo','teal','deepOrange'],X=['#515b92','#006a60','#8f4c38'];const say=s=>{$('#t').textContent=s};
draw=()=>{$('#p header').style.background=X[run];$('#a').style.background=X[run];$('#a').style.borderColor=X[run];$('#n').textContent=n;$('#o').textContent='int count = 0;\\n…\\nseedColor: Colors.'+C[code]+','};
$('#a').onclick=()=>{n++;draw();say('')};$('#e').onclick=()=>{code=(code+1)%3;draw();say('Saved in the editor. The phone does not know it yet.')};
$('#r').onclick=()=>{const was=run===code;run=code;draw();say(was?'Hot reload, but there was nothing new.':'Hot reload: new color, in under a second. And the '+n+' is still there.')};
$('#R').onclick=()=>{run=code;n=0;draw();say('Hot restart: everything from the beginning. The number is 0 again.')};`,
  `#p{position:relative;width:176px;height:160px;margin:4px auto 0;border:2px solid var(--ink);border-radius:12px;overflow:hidden;text-align:center;background:#fff;color:#1c2440}#p header{height:30px}#p p{margin:20px 0 0;font-size:13px}#n{font:400 34px system-ui}#a{position:absolute;right:8px;bottom:8px;color:#fff;min-height:40px;width:40px;padding:0;font-size:20px}${CODE}`,
);

export const rebuild: Block = toy(
  'Press the button on the phone. Every time that a build method runs, it lights up, and counts.',
  `${choose('k', ['State in the page', 'State in the counter'])}${choose('c', ['Without const', 'With const'])}<div id="g"></div><div class="bar"><button type="button" id="a">+1</button></div><p class="say" id="t"></p>`,
  `
const N=['Page','Title','Photo','Counter'];let B=[1,1,1,1],n=0,on=[],kk='';const tree=()=>{$('#g').innerHTML=N.map((x,i)=>'<div class="'+(i?'l':'top')+(on.includes(i)?' on':'')+'"><b>'+x+'</b><span>build: '+B[i]+'</span>'+(i===3?'<em>'+n+'</em>':'')+(i===(v('k')?3:0)?'<small>State</small>':'')+'</div>').join('')};
draw=()=>{const k=v('k')+'/'+v('c');if(k===kk)return;kk=k;B=[1,1,1,1];n=0;on=[];tree();$('#t').textContent='At the start, everything was built once.'};
$('#a').onclick=()=>{n++;const k=v('k'),c=v('c');on=k?[3]:c?[0,3]:[0,1,2,3];on.forEach(i=>B[i]++);tree();$('#t').textContent=k?'setState in the counter: only the counter is built anew.':c?'The page is built anew. Title and photo are const, so Flutter knows: nothing can have changed there.':'setState in the page: the page and everything below it, also the large photo.'};`,
  '#g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 6px;margin-top:10px;position:relative}#g .top{grid-column:1/4;justify-self:center;min-width:120px}#g>div{position:relative;border:2px solid var(--line);border-radius:8px;background:var(--paper-2);padding:7px 6px;text-align:center;display:grid;gap:1px}#g b{font-size:15px}#g span{font-size:12.5px;color:var(--ink-2)}#g em{font:700 22px system-ui}#g small{position:absolute;top:-9px;right:6px;background:var(--draw-red);color:#fff;border-radius:8px;padding:0 6px;font-size:11px;font-weight:650}#g .l:before{content:"";position:absolute;left:50%;top:-18px;height:16px;border-left:2px solid var(--line)}#g .on{border-color:var(--gold);background:#fff3cf;color:#1c2440;animation:f .5s}#g .on span{color:#1c2440}@keyframes f{from{background:#f2b71f}}',
);

export const lazy: Block = toy(
  'A list of 1,000 students. Scroll, and watch how many lines exist.',
  `${choose('k', ['ListView(children: …)', 'ListView.builder'])}${slide('s', 'Scrolled to line', 0, 995, 0)}<div class="stage"><canvas id="c"></canvas></div><p class="say" id="t"></p>`,
  `
let seen=new Set(),kk=-1;draw=()=>{const k=v('k'),s=v('s');if(k!==kk){kk=k;seen=new Set()}const [g,w,h]=fit($('#c'),196),R=26,px=128,X=(w-px)/2+34,Y=34;for(let i=Math.max(0,s-2);i<=Math.min(999,s+6);i++)seen.add(i);g.clearRect(0,0,w,h);const from=k?Math.max(0,s-2):Math.max(0,s-6),to=k?Math.min(999,s+6):Math.min(999,s+12);g.textAlign='left';g.font='13px system-ui';for(let i=from;i<=to;i++){const y=Y+(i-s)*R;g.fillStyle=color(i>=s&&i<s+5?'draw-blue':'line');g.beginPath();g.roundRect(X,y+2,px,R-4,5);g.fill();g.fillStyle=i>=s&&i<s+5?'#fff':color('ink-2');g.fillText('Student '+(i+1),X+9,y+17)}g.strokeStyle=color('ink');g.lineWidth=3;g.beginPath();g.roundRect(X-6,Y-3,px+12,R*5+6,10);g.stroke();
g.fillStyle=color('ink-2');g.font='600 12px system-ui';g.fillText('screen',4,Y+R*2.6);
const n=k?Math.min(999,s+6)-Math.max(0,s-2)+1:1000;g.fillStyle=color('draw-red');const H=(h-20)*Math.min(1,Math.log10(n+1)/3.01);g.fillStyle=color('line');g.fillRect(w-14,10,9,h-20);g.fillStyle=color('draw-red');g.fillRect(w-14,h-10-H,9,H);
$('#t').textContent=k?n+' lines exist right now. The next ones are built when you come near, and the old ones are thrown away.':'All 1,000 were built at the start, although 5 fit on the screen. The first picture has to wait for all of them.'}`,
);

export const pages: Block = toy(
  'Every page lies on top of the last one. You only see the uppermost.',
  `<div id="g"></div><div class="bar" id="o"><button type="button" data-a="d">push(Details)</button><button type="button" data-a="e">push(Edit)</button><button type="button" data-a="p">pop()</button><button type="button" data-a="r">pushReplacement(Home)</button><button type="button" data-a="u">popUntil(first)</button></div><p class="say" id="t"></p>`,
  `
let S=['Login'],msg='';const COL={Login:'#8a1a2e',Home:'#2a4ba8',Details:'#23703a',Edit:'#b98a00'};
draw=()=>{$('#g').innerHTML=S.length?S.map((x,i)=>'<div style="left:'+(16+i*Math.min(26,150/S.length))+'px;top:'+(8+i*Math.min(17,70/S.length))+'px;background:'+COL[x]+'">'+(i&&i===S.length-1?'← ':'')+x+'</div>').join(''):'<p>The app is closed.</p>';$('#t').textContent=msg||'One page. That is where the app has started.'};
$('#o').onclick=e=>{const a=e.target.dataset.a;if(!a)return;const top=S[S.length-1];if(!S.length)S=['Login'],msg='Started again.';else if(a==='d')S.push('Details'),msg='A new page on top. The arrow at the top left comes by itself.';else if(a==='e')S.push('Edit'),msg='And one more.';else if(a==='p')S.pop(),msg=S.length?top+' is gone, and '+S[S.length-1]+' is there again, exactly as you left it.':'You have taken away the last one. On Android, the app closes.';else if(a==='r')S[S.length-1]='Home',msg=top+' is thrown away, and Home takes its place. After logging in, that is right: “back” should not lead to the login.';else S=[S[0]],msg='Everything down to the first page.';draw()}`,
  '#g{position:relative;height:196px;border:2px solid var(--line);border-radius:8px;background:var(--paper-2);overflow:hidden}#g div{position:absolute;width:86px;height:112px;border-radius:9px;color:#fff;font:700 13px system-ui;padding:7px 8px;border:2px solid #fff;box-shadow:0 2px 6px #0004}#g p{text-align:center;margin-top:80px}#o button{padding:0 .6em;font-size:14px}',
);

export const provide: Block = toy(
  'A shopping cart that everybody can reach. Who is built anew when something changes in it?',
  `<div id="g"></div><div class="bar" id="o"><button type="button" data-a="0">cart.add('Rice')</button><button type="button" data-a="1">cart.rename('Lunch')</button><button type="button" data-a="2">add, but forget notifyListeners()</button></div><p class="say" id="t"></p>`,
  `
let n=2,shown=2,name='Dinner',sn='Dinner',on=[],B=[1,1,1,1];const N=[['Badge','context.watch&lt;Cart&gt;()',()=>shown],['Name','context.select((Cart c) => c.name)',()=>sn],['Add button','context.read&lt;Cart&gt;()',()=>'+'],['Banner','does not ask for it',()=>'Sale!']];
draw=()=>{$('#g').innerHTML='<div class="cart"><b>Cart</b><span>'+n+' things, “'+name+'”</span></div>'+N.map((x,i)=>'<div class="'+(on.includes(i)?'on':'')+'"><b>'+x[0]+'</b><code>'+x[1]+'</code><em>'+x[2]()+'</em><span>build: '+B[i]+'</span></div>').join('')};
$('#o').onclick=e=>{const a=e.target.dataset.a;if(a===undefined)return;const x=$('#t');if(a==='0'){n++;shown=n;sn=name;on=[0];x.textContent='The badge watches the whole cart, so it is built anew. The name has not changed, so select stays quiet.'}else if(a==='1'){name=name==='Dinner'?'Lunch':'Dinner';sn=name;shown=n;on=[0,1];x.textContent='The badge as well! It watches everything, not only the number. With select, it would have been left alone.'}else{n++;on=[];x.textContent='In the cart there are '+n+' things. The badge says '+shown+'. Nobody has told it. This is the most frequent mistake with provider.'}on.forEach(i=>B[i]++);draw()}`,
  '#g{display:grid;grid-template-columns:1fr 1fr;gap:7px}#g>div{border:2px solid var(--line);border-radius:8px;background:var(--paper-2);padding:7px 8px;display:grid;gap:2px;min-width:0}#g .cart{grid-column:1/3;border-color:var(--draw-red);text-align:center}#g code{font:12px ui-monospace,monospace;overflow-wrap:anywhere;color:var(--ink-2)}#g em{font:700 20px system-ui}#g span{font-size:12.5px;color:var(--ink-2)}#g .on{border-color:var(--gold);background:#fff3cf;color:#1c2440;animation:f .5s}#g .on *{color:#1c2440}@keyframes f{from{background:#f2b71f}}#o button{font-size:14px;padding:0 .6em}',
);

export const implicit: Block = toy(
  'Tap the box. You only say what it should look like. Flutter calculates the way there.',
  `<div class="stage" id="s"><i id="x"></i></div>${words('c', 'curve', ['linear', 'easeOut', 'easeInOut', 'easeOutBack'], 1)}${slide('d', 'duration', 0, 1500, 300, ' ms', 100)}<pre id="o"></pre><p class="say" id="t"></p>`,
  `
let big=0;const C=['linear','easeOut','easeInOut','easeOutBack'],B=['linear','cubic-bezier(0,0,.58,1)','cubic-bezier(.42,0,.58,1)','cubic-bezier(.175,.885,.32,1.275)'];
draw=()=>{const d=v('d'),c=v('c'),x=$('#x');x.style.transition='all '+d+'ms '+B[c];x.style.width=x.style.height=big?'128px':'64px';x.style.borderRadius=big?'32px':'8px';x.style.background=big?'#f2b71f':'#2a4ba8';$('#o').textContent='AnimatedContainer(\\n  duration: const Duration(milliseconds: '+d+'),\\n  curve: Curves.'+C[c]+',\\n  width: big ? 128 : 64,\\n  height: big ? 128 : 64,\\n  decoration: BoxDecoration(\\n    color: big ? Colors.amber : Colors.indigo,\\n    borderRadius: .circular(big ? 32 : 8),\\n  ),\\n)';$('#t').textContent=d===0?'Without time, it jumps.':d>800?'Beautiful, once. The tenth time, people wait for it.':'big is '+(big?'true':'false')+'.'};
$('#s').onclick=()=>{big=1-big;draw()}`,
  `#s{height:150px;display:grid;place-items:center;background:var(--paper-2)}${CODE}`,
);

/** The colors are those that Flutter works out: SchemeTonalSpot of material_color_utilities. */
export const scheme: Block = toy(
  'You give one color. Flutter works out all the others, for day and night.',
  `${words('c', 'seedColor', ['indigo', 'teal', 'deepOrange', 'pink', 'amber', 'green'])}${choose('d', ['Brightness.light', 'Brightness.dark'])}<div id="p"><header><b>Baon</b><i>⋮</i></header><div id="k"><b>Lunch</b><span>Sinigang, rice</span><em>₱85</em></div><div id="h"><span>Food</span><span>Fare</span></div><button type="button" tabindex="-1">Save</button><u>+</u></div><div id="t"></div>`,
  `
const D=[['515b92ffffffdee0ff394379e0e1f943465977536dfbf8fff5f2fae9e7ef1b1b2146464fc7c5d0ba1a1a','bac3ff222c61394379dee0ff434659e0e1f9e6bad71213181b1b2129292fe4e1e9c7c5d046464fffb4ab'],['006a60ffffff9ef2e4005048cce8e2334b47456179f4fbf8eff5f2e3eae7161d1c3f4947bec9c6ba1a1a','82d5c80037310050489ef2e4334b47cce8e2adcae60e1513161d1c252b2adde4e1bec9c63f4947ffb4ab'],['8f4c38ffffffffdbd1723523ffdbd15d40376c5d2ffff8f6fff1edf7e4e023191753433fd8c2bcba1a1a','ffb5a0561f0f723523ffdbd15d4037ffdbd1d8c58d1a110f231917322825f1dfdad8c2bc53433fffb4ab'],['8e4957ffffffffd9de71333fffd9de5c3f43795831fff8f7fff0f1f5e4e522191a524345d6c2c3ba1a1a','ffb2be561d2a71333fffd9de5c3f43ffd9deebbf9019111222191a312829f0dee0d6c2c3524345ffb4ab'],['775a0bffffffffdf9e5b4300f5e0bb52452a4a6547fff8f2fcf2e5f1e7d91f1b134d4639d0c5b4ba1a1a','e9c16c3f2e005b4300ffdf9e52452af5e0bbb0cfaa17130b1f1b132e2921ebe1d4d0c5b44d4639ffb4ab'],['3b6939ffffffbcf0b4235024d5e8cf3b4b3838656af7fbf1f1f5ece6e9e0191d17424940c2c9bdba1a1a','a1d39a0a390f235024bcf0b43b4b38d5e8cfa0cfd410140f191d17272b25e0e4dbc2c9bd424940ffb4ab']],R=['primary','onPrimary','primaryContainer','onPrimaryContainer','secondaryContainer','onSecondaryContainer','tertiary','surface','surfaceContainerLow','surfaceContainerHigh','onSurface','onSurfaceVariant','outlineVariant','error'];
draw=()=>{const s=D[v('c')][v('d')],c=n=>'#'+s.slice(R.indexOf(n)*6,R.indexOf(n)*6+6),set=(q,b,f)=>{$$(q).forEach(e=>{e.style.background=b;e.style.color=f})};set('#p',c('surface'),c('onSurface'));set('#p header',c('surface'),c('onSurface'));set('#k',c('surfaceContainerLow'),c('onSurface'));$('#k span').style.color=c('onSurfaceVariant');$('#k').style.borderColor=c('outlineVariant');set('#h span',c('secondaryContainer'),c('onSecondaryContainer'));set('#p button',c('primary'),c('onPrimary'));$('#p button').style.borderColor=c('primary');set('#p u',c('primaryContainer'),c('onPrimaryContainer'));
$('#t').innerHTML=[['primary','onPrimary'],['primaryContainer','onPrimaryContainer'],['secondaryContainer','onSecondaryContainer'],['surface','onSurface'],['error','surface']].map(([a,b])=>'<p style="background:'+c(a)+';color:'+c(b)+'"><b>'+a+'</b><span>'+(a==='error'?'':b)+'</span></p>').join('')}`,
  '#p{position:relative;width:200px;height:216px;margin:10px auto;border:3px solid var(--ink);border-radius:16px;overflow:hidden;font-size:14px;padding:0 12px}#p header{display:flex;justify-content:space-between;padding:12px 0 10px;font-size:17px}#p i{font-style:normal}#k{border:1px solid;border-radius:12px;padding:9px 11px;display:grid;grid-template-columns:1fr auto}#k span{grid-column:1;font-size:13px}#k em{grid-area:1/2/3/3;align-self:center;font:650 16px system-ui}#h{display:flex;gap:6px;margin:10px 0}#h span{border-radius:8px;padding:4px 10px;font-weight:600;font-size:13px}#p button{border-radius:20px;min-height:36px;padding:0 20px}#p u{position:absolute;right:12px;bottom:12px;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;font-size:24px;text-decoration:none}#t{display:grid;gap:3px}#t p{margin:0;padding:6px 10px;border-radius:6px;display:flex;justify-content:space-between;gap:8px;font-size:12.5px;flex-wrap:wrap}',
);
