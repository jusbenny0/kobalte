import {firefox,chromium,webkit} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-tmp', T='/tmp/ff'; fs.mkdirSync(T+'/dir/sub',{recursive:true});
for(const n of ['a','b','c']) fs.writeFileSync(`${T}/${n}.txt`,'body-'+n); fs.writeFileSync(T+'/large.txt','x'.repeat(100));
fs.writeFileSync(T+'/dir/top.txt','top'); fs.writeFileSync(T+'/dir/sub/deep.txt','deep');
const F=(...n)=>n.map(x=>`${T}/${x}.txt`);
http.createServer((q,r)=>{ if(q.method=='POST'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{r.setHeader('content-type','text/plain');r.end([...b.matchAll(/filename="([^"]*)"\r\n[^\r]*\r\n\r\n([^\r]*)/g)].map(m=>m[1]+'='+m[2].slice(0,8)).join(','))});return}
 const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41874).unref();
const pick=(...n)=>['pick '+n,p=>p.locator('#in').setInputFiles(F(...n))];
const drop=(...n)=>['drop '+n,p=>p.evaluate(n=>{const d=new DataTransfer();window.keep??={};for(const x of n)d.items.add(window.keep[x]??=new File(['body-'+x],x+'.txt',{type:'text/plain'}));document.querySelector('#drop').dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}))},n)];
const del=i=>['delete #'+i,p=>p.locator('.d').nth(i).click()];
const dir=['pick dir',p=>p.locator('#in').setInputFiles(T+'/dir')];
const S={
 'multiple':['multiple',[pick('a'),pick('b'),drop('c'),del(1),pick('b')]],
 'multiple rejected':['multiple',[pick('large'),pick('large'),pick('a','large'),pick('large')]],
 'multiple repick':['multiple',[pick('a'),pick('a'),pick('b'),pick('b'),pick('a','b')]],
 'multiple same dropped twice':['multiple',[drop('a'),drop('a')]],
 'single':['',[pick('a'),drop('b'),pick('large'),drop('a','c'),pick('a'),del(0),pick('a')]],
 'required drop':['required&multiple',[drop('a')]], 'required rejected':['required',[pick('large'),pick('a'),pick('large')]],
 'disabled':['disabled&multiple',[drop('a')]], 'directory':['multiple&dir',[dir]] };
let bad=0;
for (const [n,t] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]) { const b=await t.launch(); console.log('VER',n,b.version());
 for (const v of ['main','fix']) for (const [s,[q,steps]] of Object.entries(S)) {
  const p=await b.newPage(); p.setDefaultTimeout(5000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.text())});
  await p.goto(`http://localhost:41874/out-${v}/?${q}`);
  try { for (const [label,act] of steps) { await p.evaluate(()=>{window.log=[]}); await act(p); await p.waitForTimeout(80);
    const r=await p.evaluate(()=>({list:[...document.querySelectorAll('.n')].map(e=>e.textContent.replace('.txt','')).join('+'),
     fd:new FormData(document.querySelector('form')).getAll('f').map(x=>x.name.replace('.txt','')).filter(Boolean).join('+'),valid:document.querySelector('form').checkValidity(),log:window.log.join(' ')}));
    const same=r.list==r.fd; if(v=='fix'&&!same)bad++;
    console.log('RES',n,v,`"${s}"`,label,same?'SAME':'DIFF',JSON.stringify(r)); }
   if(s!='disabled'){ await p.evaluate(()=>document.querySelector('form').noValidate=true); await Promise.all([p.waitForNavigation(),p.evaluate(()=>document.querySelector('form').submit())]); console.log('POST',n,v,`"${s}"`,await p.evaluate(()=>document.body.textContent)); }
  } catch(e){ if(v=='fix')bad++; console.log('ERR',n,v,s,e.message.slice(0,300)); }
  if(errs.length)console.log('PAGEERR',n,v,s,errs.join('|').slice(0,300)); await p.close(); }
 await b.close(); }
console.log('BAD on fix:',bad);
