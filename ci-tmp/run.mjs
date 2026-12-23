import {firefox,chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-tmp';
http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41873).unref();
for (const [n,t] of [['chromium',chromium],['firefox',firefox]]) { const b=await t.launch();
 for (const v of ['main','fix','control']) for (const k of ['hovercard','tooltip','navigation']) {
  const p=await b.newPage({viewport:{width:800,height:600}}); p.setDefaultTimeout(5000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); const r={};
  const pos=()=>p.evaluate(()=>document.querySelector('[data-popper-positioner]')?.style.transform??'-');
  try{ await p.goto(`http://localhost:41873/out-${v}/?k=${k}`);
  const go=async y=>{await p.mouse.move(790,5);await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(400)};
  const open=async()=>{ if(k=='navigation') await p.click('#t'); else await p.hover('#t'); await p.waitForSelector('#c'); await p.waitForTimeout(300)};
  await go(700); await open(); r.below=await pos();
  if(k!='navigation'){
   const c=await p.locator('#c').boundingBox(); await p.mouse.move(208,c.y-6); await p.waitForTimeout(150); r.gapOpen=await p.locator('#c').count();
   await p.evaluate(()=>{document.querySelector('#c').style.width='400px'}); await p.waitForTimeout(200); r.grown=await pos();
   await p.mouse.move(40,c.y-2); await p.waitForTimeout(300); r.openInNewArea=await p.locator('#c').count();
  }
  await p.mouse.move(700,20); await p.waitForTimeout(500); r.leftOpen=await p.locator('#c').count();
  await go(330); await open(); r.above=await pos();
  }catch(e){r.err=e.message.slice(0,120)}
  console.log(n,v,k,JSON.stringify(r),errs.join('|')); await p.close(); }
 await b.close(); }
