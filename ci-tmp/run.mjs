import {firefox,chromium,webkit} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-tmp',T='/tmp/kk'; fs.mkdirSync(T,{recursive:true});
for(const n of 'abcdef') fs.writeFileSync(`${T}/${n}.txt`,'body-'+n); fs.writeFileSync(T+'/L.txt','x'.repeat(100));
const P=n=>[...n].map(x=>`${T}/${x}.txt`);
http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41999).unref();
const pick=n=>['pick '+(n||'(cancel)'),async p=>{ // through the real chooser opened by a click on the dropzone
  const [c]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#drop').click()]); await c.setFiles(P(n));}];
const drop=n=>['drop '+n,async(p,b)=>{ if(b==='chromium'){const s=await p.context().newCDPSession(p);const data={items:[],files:P(n),dragOperationsMask:1};
   for(const type of ['dragEnter','dragOver','drop']) await s.send('Input.dispatchDragEvent',{type,x:50,y:50,data});}
  else await p.evaluate(n=>{const d=new DataTransfer();for(const x of n)d.items.add(new File(['body-'+x],x+'.txt',{type:'text/plain'}));document.querySelector('#drop').dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}))},n)}];
const del=i=>['del '+i,p=>p.locator('.d').nth(i).click()];
const reset=['reset',p=>p.evaluate(()=>document.querySelector('form').reset())];
const S=[
 ['multiple',[pick('a'),pick('b'),drop('c'),pick(''),del(1),pick('b'),pick('L')]],
 ['multiple&required',[pick('L'),drop('a'),del(0)]],
 ['multiple&max=2',[pick('a'),pick('b'),pick('c'),pick('c'),del(0),pick('c')]],
 ['multiple',[pick('ab'),pick('b'),drop('b')]],
 ['multiple',[pick('a'),reset,pick('b')]],
 ['',[pick('a'),pick(''),pick('L'),pick('a'),drop('b'),pick('a')]],
 ['required',[drop('a'),del(0)]],
 ['multiple&cb=sync',[pick('a'),pick('b'),pick('c')]],
 ['multiple&cb=micro',[pick('a'),pick('b')]],
 ['multiple&cb=reset',[pick('a'),pick('b')]],
 ['multiple&nodt',[pick('a'),pick('b'),pick('L'),pick('c'),pick('c')]],
];
for (const [n,t] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]) { const b=await t.launch();
 for (const [q,steps] of S) for (const v of ['main','fix']) { const p=await b.newPage(); p.setDefaultTimeout(5000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.text())});
  await p.goto(`http://localhost:41999/out-${v}/?${q}`); const out=[];
  try{for(const [l,a] of steps){await p.evaluate(()=>{window.log=[]});await a(p,n);await p.waitForTimeout(100);
   const r=await p.evaluate(()=>({l:[...document.querySelectorAll('.n')].map(e=>e.textContent[0]).join(''),f:new FormData(document.querySelector('form')).getAll('f').map(x=>x.name[0]??'').join(''),v:document.querySelector('form').checkValidity(),g:window.log.join(' ')}));
   out.push(`${l}: list=${r.l} form=${r.f}${r.l===r.f?'':' DIFF'}${r.v?'':' invalid'} {${r.g}}`);}}catch(e){out.push('ERR '+e.message.slice(0,200))}
  console.log(`R ${n} ${v} "${q}"\nR    `+out.join('\nR    ')+(errs.length?'\nR    PAGEERR '+errs.join('|').slice(0,300):'')); await p.close(); }
 await b.close(); }
