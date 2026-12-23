import {firefox,chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-tmp';
const srv=http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41873);
const kinds=['popover','tooltip','hovercard','select','combobox','dropdown','context','navigation'];
for (const [n,t,o] of [['chromium',chromium,{}],['firefox',firefox,{}]]) {
 const b=await t.launch(o);
 for (const v of ['main','fix']) for (const k of kinds) {
  const p=await b.newPage({viewport:{width:800,height:600}}); p.setDefaultTimeout(5000); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  try{
  await p.goto(`http://localhost:41873/out-${v}/?k=${k}`);
  const open=async()=>{ if(k=='context') await p.click('#t',{button:'right'}); else if(k=='tooltip'||k=='hovercard'){ await p.mouse.move(5,5); await p.hover('#t'); } else await p.click('#t'); await p.waitForSelector('#c'); await p.waitForTimeout(250); };
  // the tooltip closes itself when the page scrolls, so it is moved by layout shift only
  const Y=k=='tooltip'?null:1;
  await p.evaluate(()=>scrollTo(0,700)); await p.waitForTimeout(100);
  await open();
  const r={}; const take=async(s)=>{r[s]=(await p.evaluate(()=>window.calls.splice(0))).join(',')+' @'+await p.evaluate(()=>document.querySelector('[data-popper-positioner]')?.style.transform.replace(/translate3d|px/g,'')??'-')};
  await take('open');
  const scroll=async y=>{await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120)};
  if(Y){ for(let i=1;i<=5;i++) await scroll(700+i*10); await take('5scrolls');
   await scroll(330); await scroll(325); await take('flip'); await scroll(700); await scroll(705); await take('back'); }
  else { for(let i=1;i<=5;i++){await p.setViewportSize({width:800-i*10,height:600});await p.waitForTimeout(120)} await take('5resizes'); }
  if(['popover','dropdown','select','combobox','context','navigation'].includes(k)) await p.keyboard.press('Escape'); else await p.mouse.move(700,580);
  await p.waitForSelector('#c',{state:'detached'}); await p.waitForTimeout(100); await take('close');
  await open(); await take('reopen');
  console.log(n,v,k,JSON.stringify(r),errs.join('|'));
  }catch(e){process.exitCode=1;console.log(n,v,k,'ERR',e.message.slice(0,300),errs)}
  await p.close();
 }
 await b.close();
}
srv.close();
