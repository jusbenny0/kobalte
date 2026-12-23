import {firefox,chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-k';
http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41973);
const S=`
issue2|plain|c:A c:B c:B c:B
issue2 click A again|plain|c:A c:B c:A c:A
issue1|plain|c:A c:A1 c:B c:B
issue1 slow|plain|c:A c:A1 w c:B c:B
issue1 same trigger|plain|c:A c:A1 c:A c:A
issue1 hover only|plain|c:A c:A1 h:B
select by keyboard then click B|plain|c:A k:ArrowDown k:Enter c:B c:B
slow hover then click|plain|c:A h:B w c:B c:B
leave and return|plain|c:A h:B h:out h:B c:B c:B
leave return after click|plain|c:A h:B c:B h:out h:B c:B
into content and back|plain|c:A h:B h:B1 h:B c:B c:B
A-B-A|plain|c:A h:B h:A c:A c:A
fast A-B-A-B|plain|c:A z:B z:A z:B z:A z:B c:B c:B
escape then click|plain|c:A h:B k:Escape d u d u
escape then hover other|plain|c:A h:B k:Escape h:C c:C c:C
arrow away and back then click|plain|c:A h:B k:ArrowRight k:ArrowLeft c:B
hover arrows then click hovered|plain|c:A h:B k:ArrowDown k:ArrowDown d u d u
keyboard open click|plain|f:A k:Enter c:A
keyboard to B click|plain|f:A k:Enter k:ArrowRight c:B
focus after click arrowdown enter|plain|c:A c:B k:ArrowDown k:Enter
focus after click arrows|plain|c:A c:B k:ArrowRight k:ArrowLeft k:Escape
focus first click arrows|plain|c:A k:ArrowDown k:ArrowDown k:ArrowRight
hover only keyboard|plain|c:A h:B k:ArrowDown k:ArrowDown
right|plain|c:A h:B r:B w c:B c:B
right on open A|plain|c:A r:A w c:A c:A
right then keyboard|plain|c:A h:B r:B w k:ArrowDown k:Escape
middle|plain|c:A h:B m:B c:B
outside|plain|c:A h:B c:out c:B c:B
select in hovered|plain|c:A h:B c:B1 c:B c:B
drag trigger to item|plain|h:A d h:A1 u
drag hovered trigger to item|plain|c:A h:B d h:B1 u
drag trigger to trigger|plain|h:A d h:B u c:B
drag open A to B|plain|c:A d h:B u c:B c:B
dblclick B|plain|c:A 2:B
sub|plain|c:A c:B h:BS w c:BS1 c:C c:C
sub then trigger|plain|c:A h:B h:BS w c:B c:B
ctl issue2|controlled|c:A c:B c:B c:B
ctl issue1|controlled|c:A c:A1 c:B c:B
ctl escape|controlled|c:A h:B k:Escape c:B c:B
refused then allowed keyboard|refuse|c:A h:B h:out e:allowB=true f:A k:ArrowRight c:B c:B
refused click|refuse|c:A c:B c:B
ctlopen|ctlopen|c:A c:B c:B c:B
disabled|disabled|c:A h:B c:B c:C c:C
two bars|two|c:A c:C c:D c:D c:B c:B
two bars hover|two|c:A h:C c:C c:C
link|link|c:A c:B
link hover|link|c:A h:B w
linkmenu|linkmenu|c:A c:B c:B
div triggers|div|c:A c:B c:B
autoFocusMenu prop|autofocus|h:A c:A c:B c:B
unmount hovered|unmount|c:A h:B e:toggleB() w e:toggleB() w c:B c:B c:A
issue3 port|issue3|c:A c:A1 w c:A c:A1 w
issue3 value|issue3value|c:A c:A1 w c:A c:A1 w c:B c:B1 w
issue3 both|issue3both|c:A c:A1 w c:A c:B c:B
touch|plain|t:A t:B t:B t:A t:A1 t:B
touch ctl|controlled|t:A t:B t:B
touch link|link|t:A t:B
mouse then touch|plain|c:A h:B t:B t:B c:A c:A
pen|plain|p:A p:B p:B p:B
pen item|plain|p:A p:A1 p:B p:B
dropdown|dropdown|c:A c:A h:B c:A c:A1 c:B c:B
context|context|r:A w c:A1 r:A k:Escape c:A
nav|nav|h:A w c:A w c:A w h:B w c:B w c:B
nav fast|nav|h:A w c:B w c:B w
nav touch|nav|t:A w t:B w t:B w
`.trim().split('\n').map(l=>l.split('|'));
let sum='';const out=s=>{console.log(s);sum+=s+'\n'};
for(const [bn,bt] of [['chromium',chromium],['firefox',firefox]]){const b=await bt.launch();
 for(const [name,k,st] of S){const res={};
  for(const v of ['main','fix']){
   const c=await b.newContext({viewport:{width:800,height:600},hasTouch:/^(touch|mouse then|nav touch)/.test(name)});const p=await c.newPage();p.setDefaultTimeout(3000);
   const errs=new Set();p.on('pageerror',e=>errs.add('ERR '+e.message.slice(0,120)));p.on('console',m=>{if(['warning','error'].includes(m.type())&&!/404/.test(m.text()))errs.add(m.type()+' '+m.text().slice(0,120))});
   const o=[];
   try{await p.goto(`http://localhost:41973/out-${v}/?k=${k}`);await p.waitForSelector('#A');
    const cdp=/^pen/.test(name)?(bn=='chromium'?await c.newCDPSession(p):'skip'):null; if(cdp=='skip'){o.push('skip')}else
    for(const s of st.split(' ')){const a=s[0],x=s.slice(2);const mv=async(steps=4)=>{const q=await p.locator('#'+x).boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps})};
     if(a=='c'){await mv();await p.waitForTimeout(25);await p.mouse.down();await p.waitForTimeout(25);await p.mouse.up()}
     else if(a=='h')await mv(); else if(a=='z'){await mv(1);continue}
     else if(a=='d')await p.mouse.down(); else if(a=='u')await p.mouse.up();
     else if(a=='2'){await mv();await p.mouse.dblclick(...Object.values(await p.locator('#'+x).boundingBox().then(q=>({a:q.x+4,b:q.y+4}))))}
     else if(a=='r'||a=='m'){await mv();await p.waitForTimeout(25);await p.mouse.click(...Object.values(await p.locator('#'+x).boundingBox().then(q=>({a:q.x+q.width/2,b:q.y+q.height/2}))),{button:a=='r'?'right':'middle'})}
     else if(a=='k')await p.keyboard.press(x); else if(a=='f')await p.focus('#'+x); else if(a=='t')await p.tap('#'+x);
     else if(a=='e')await p.evaluate(x=>{(0,eval)('window.'+x)},x); else if(a=='w')await p.waitForTimeout(400);
     else if(a=='p'){const q=await p.locator('#'+x).boundingBox();const P={x:q.x+q.width/2,y:q.y+q.height/2,pointerType:'pen'};await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',...P});await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',buttons:1,clickCount:1,...P});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...P})}
     await p.waitForTimeout(90);
     o.push(await p.evaluate(()=>{const t=[...document.querySelectorAll('[aria-expanded=true]')].map(e=>e.id).join('+')||'-';const f=document.activeElement;return t+'('+(f.id.length<4&&f.id?f.id:f===document.body?'body':f.getAttribute('role')||f.tagName)+')'}));
    }
    o.push((await p.evaluate(()=>window.calls.join(','))));
   }catch(e){o.push('FAIL '+e.message.split('\n')[0])}
   res[v]=o.join(' ');if(errs.size)res[v]+=' !! '+[...errs].join(' ; ');await c.close();
  }
  if(res.main===res.fix)out(`${bn} SAME ${name} | ${st} | ${res.fix}`);else out(`${bn} DIFF ${name} | ${st}\n    main ${res.main}\n    fix  ${res.fix}`);
 }await b.close()}
fs.writeFileSync(D+'/result.txt',sum);process.exit(0);
