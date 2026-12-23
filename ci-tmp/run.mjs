import {firefox,chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-tmp';
http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41873).unref();
// Every action targets the second item in reading order (visually second from the start), DOM index 1.
for (const [n,t] of [['chromium',chromium],['firefox',firefox]]) { const b=await t.launch();
 for (const v of ['main','fix']) for (const [l,dir] of [['en-US','ltr'],['ar-EG','rtl'],['ar-EG','ltr']]) for (const half of ['','&half']) for (const act of ['mouse','mouse-first-half','touch','element.click','keyboard']) {
  const c=await b.newContext({hasTouch:true,viewport:{width:400,height:300}}); const p=await c.newPage(); p.setDefaultTimeout(5000);
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); let r;
  try{ await p.goto(`http://localhost:41873/out-${v}/?l=${l}&dir=${dir}${half}`); const it=p.getByRole('radio').nth(1); const bb=await it.boundingBox();
   await p.evaluate(()=>{window.ev=[];for(const e of ['pointermove','click'])addEventListener(e,x=>ev.push(e+':'+(x.pointerType||'-')),true)});
   const y=bb.y+30, first=dir=='rtl'?bb.x+45:bb.x+15, second=dir=='rtl'?bb.x+15:bb.x+45; let hl='';
   const H=()=>p.evaluate(()=>[...document.querySelectorAll('[role=radio]')].map(e=>e.hasAttribute('data-highlighted')?1:0).join(''));
   if(act=='mouse'||act=='mouse-first-half'){const x=act=='mouse'?second:first;await p.mouse.move(x,y);await p.waitForTimeout(50);hl=await H();await p.mouse.down();await p.mouse.up();}
   if(act=='touch')await p.touchscreen.tap(first,y);
   if(act=='element.click')await it.evaluate(e=>e.click());
   if(act=='keyboard'){await p.keyboard.press('Tab');await p.keyboard.press(dir=='rtl'||l=='ar-EG'?'ArrowLeft':'ArrowRight');for(let i=0;i<(half?3:1);i++)await p.keyboard.press(l=='ar-EG'?'ArrowLeft':'ArrowRight');}
   await p.waitForTimeout(50);
   r=await p.evaluate(()=>{const i=[...document.querySelectorAll('[role=radio]')];return {value:document.querySelector('#v').value,checked:i.findIndex(e=>e.ariaChecked=='true'||e.getAttribute('aria-checked')=='true'),focus:i.indexOf(document.activeElement),events:ev.join(',')}});
   r.hover=hl; r.after=await H(); r.x=Math.round(bb.x);
  }catch(e){r={err:e.message.slice(0,150)}}
  console.log('RES',n,v,l,'dir='+dir,half?'half':'full',act,JSON.stringify(r),errs.join('|')); await c.close(); }
 await b.close(); }
