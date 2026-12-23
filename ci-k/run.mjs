import {firefox,chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-k';
http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41973);
const S=`
kb after issue1|plain|c:A c:A1 c:B k:ArrowDown k:ArrowDown k:ArrowRight k:Escape
kb after issue1 enter|plain|c:A c:A1 c:B k:ArrowDown k:Enter
hover kb after issue1|plain|c:A c:A1 h:B k:ArrowDown k:ArrowDown
right click left kb|plain|c:A h:B r:B w c:B k:ArrowDown k:ArrowDown k:Escape
right on A left|plain|c:A r:A w c:A
real quick|plain|c:A q:B q:B q:B
real quick issue1|plain|c:A c:A1 q:B q:B
issue3 port|issue3|c:A c:A1 w w
issue3 value|issue3value|c:A c:A1 w w
radix issue2|radix|c:A c:B w c:B w
radix slow|radix|c:A h:B w c:B w c:B w
radix issue1|radix|c:A c:A1 w c:B w c:B w
base issue2|base|c:A c:B w c:B w
base slow|base|c:A h:B w w c:B w c:B w
base issue1|base|c:A c:A1 w c:B w c:B w
`.trim().split('\n').map(l=>l.split('|'));
let sum='';const out=s=>{console.log(s);sum+=s+'\n'};
for(const [bn,bt] of [['chromium',chromium],['firefox',firefox]]){const b=await bt.launch();
 for(const [name,k,st] of S){const res={};
  for(const v of ['main','fix']){
   const c=await b.newContext({viewport:{width:800,height:600},hasTouch:/^(touch|mouse then|nav touch)/.test(name)});const p=await c.newPage();p.setDefaultTimeout(3000);
   const errs=new Set();p.on('pageerror',e=>errs.add('ERR '+e.message.slice(0,300)));p.on('console',m=>{if(['warning','error'].includes(m.type())&&!/404/.test(m.text()))errs.add(m.type()+' '+m.text().slice(0,300))});
   const o=[];
   try{await p.goto(`http://localhost:41973/out-${/radix|base/.test(k)?'react':v}/?k=${k}`);await p.waitForSelector('#A');
    const cdp=/^pen/.test(name)?(bn=='chromium'?await c.newCDPSession(p):'skip'):null; if(cdp=='skip'){o.push('skip')}else
    for(const s of st.split(' ')){const a=s[0],x=s.slice(2);const mv=async(steps=4)=>{const q=await p.locator('#'+x).boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps})};
     if(a=='c'){await mv();await p.waitForTimeout(25);await p.mouse.down();await p.waitForTimeout(25);await p.mouse.up()}
     else if(a=='q'){await mv(1);await p.mouse.down();await p.mouse.up()} else if(a=='h')await mv(); else if(a=='z'){await mv(1);continue}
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
