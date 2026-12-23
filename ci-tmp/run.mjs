import http from 'http'; import fs from 'fs'; import { createRequire } from 'module';
const {firefox,chromium,webkit}=createRequire(process.env.PW||import.meta.url)('playwright');
const D=process.env.OUTS; const VS=(process.env.VS||'main,fix').split(',');
http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41973).unref();
const nf={format:false};
// [name, query, steps] A step is text to type key by key, or a key/action in <>.
const S=[];
for(const m of ['un','str','num','raw']) for(const o of [{},nf]) for(const t of ['1.5','1.05','-3','-0.5','.5','1234.5','1.50'])
 S.push([`${m} ${o.format===false?'plain':'format'} ${t}`,{m,o},[...t,'<blur>']]);
S.push(
 ['de decimal',{l:'de-DE'},[...'1234,5','<blur>']],['de grouped',{l:'de-DE'},[...'1.234,5','<blur>']],['fr',{l:'fr-FR'},[...'1234,05','<blur>']],
 ['ar',{l:'ar-EG'},[...'1,5','<blur>']],
 ['min 0 rejects minus',{o:{minValue:0}},[...'-3','<blur>']],['min 0 plain',{o:{minValue:0,format:false}},[...'-3','<blur>']],
 ['max clamps',{o:{maxValue:100}},[...'150.5','<blur>']],['min clamps',{o:{minValue:10}},[...'1.5','<blur>']],
 ['currency',{o:{formatOptions:{style:'currency',currency:'USD'}}},[...'1234.5','<blur>']],
 ['percent',{o:{formatOptions:{style:'percent'}}},[...'45','<blur>']],
 ['letters',{},[...'1.x5','<blur>']],['letters then blur',{},[...'1234x','<blur>']],['letters end',{},[...'1.x','<blur>']],['letters plain',{o:nf},[...'1.x5','<blur>']],
 ['allowedInput',{o:{allowedInput:'[0-9]'}},[...'1.5','<blur>']],
 ['const rejects',{m:'const',v:4},[...'0.','<blur>']],['const empty rejects',{m:'const',v:''},[...'-3','<blur>']],['cap',{m:'cap',v:''},[...'99.5','0','<Home>',...'1','<blur>']],
 ['dot arrow',{v:1},['.','<ArrowUp>','<ArrowDown>','<blur>']],['thousand arrows',{},[...'1000','<ArrowUp>','<ArrowDown>','<blur>']],
 ['decimal wheel',{},[...'1.5','<wheel>','<blur>']],['decimal button',{},[...'1.5','<up>','<blur>']],['minus button',{},['-','<up>','<blur>']],
 ['at max arrow',{v:9,o:{maxValue:10}},['<Backspace>',...'10.','<ArrowUp>']],
 ['enter',{},[...'1234.50','<Enter>']],
 ['reset uncontrolled',{v:1000},['.','5','<reset>']],['reset minus',{},['-','<reset>','<ArrowUp>']],['reset controlled',{m:'str',v:'1000'},['.','<reset>']],
 ['parent clears minus',{m:'str',v:''},['-','<clear>']],['parent sets',{m:'str',v:''},[...'1.','<set>']],
 ['caret middle',{v:15},['<ArrowLeft>','.','2','<blur>']],['caret group',{v:1234},['<ArrowLeft>','9','8','<blur>']],['backspace',{},[...'1.5','<Backspace>','<Backspace>','2','<blur>']],
 ['delete middle',{},[...'1.05','<ArrowLeft>','<ArrowLeft>','<Delete>','<blur>']],['undo typing back',{v:1000},['<Backspace>','0','<blur>']],['readonly',{v:5,o:{readOnly:true}},[...'1.','<blur>']],
 ['type=number-less paste',{},['<paste>','<blur>']],['only minus blur',{},['-','<blur>']],['only minus blur plain',{o:nf},['-','<blur>']],
 ['number string plain',{o:nf,m:'str',v:'1'},[...'.0','5','<blur>']]);
for (const [n,q] of [['fmt',{}],['plain',{o:nf}],['str fmt',{m:'str',v:''}],['num fmt',{m:'num',v:''}],['raw fmt',{m:'raw'}],['str plain',{m:'str',v:'',o:nf}]])
 for (const t of ['1234x','1.x','-x','1.5x','12']) for (const e of ['<blur>','<Enter>']) S.push([`REJ ${n} ${t} ${e}`,q,[...t,e,...(e=='<Enter>'?['<blur>']:[])]]);
for (const e of ['<blur>','<Enter>','<jsblur>']) S.push([`REJ max ${e}`,{o:{maxValue:100}},[...'150x',e,'<blur>']],[`REJ min ${e}`,{o:{minValue:10}},[...'5x',e,'<blur>']],
 [`REJ usd ${e}`,{o:{formatOptions:{style:'currency',currency:'USD'}}},[...'1234.5x',e,'<blur>']],[`REJ de ${e}`,{l:'de-DE'},[...'1234,5x',e,'<blur>']]);
S.push(['REJ then type',{},[...'1234x5','<blur>']],['REJ arrow',{},[...'1234x','<ArrowUp>','<blur>']],['REJ reset',{v:1000},['5','x','<reset>']],['REJ paste',{},['<paste>','x','<blur>']],
 ['REJ const',{m:'const',v:4},[...'0x','<blur>']],['REJ allowed',{o:{allowedInput:'[0-9]'}},[...'1234.','<blur>']],
 ['REJ parent',{m:'num',v:''},[...'1.','<set>','<blur>','<set1>','<blur>']],['REJ untouched',{v:5,o:{minValue:10}},['<blur>']],
 ['REJ number type',{o:nf,t:'number'},[...'1.5','<blur>']],['REJ number type neg',{o:nf,t:'number'},[...'-3','<Enter>','<blur>']]);
const [part,parts]=(process.env.PART||'0/1').split('/').map(Number); const mine=S.filter((_,i)=>i%parts===part);
let n=0; const table={};
for (const b of (process.env.BR||'chromium,firefox').split(',')) { const br=await ({chromium,firefox,webkit})[b].launch(b=='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{});
 for (const v of VS) if(!fs.existsSync(D+'/'+v+'/index.html')) console.log('NO BUILD',v); else for (const [name,q,steps] of mine) { const p=await br.newPage(); p.setDefaultTimeout(3000); const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,100))); let out;
  try { const u=new URLSearchParams(); for(const k in q) u.set(k,k=='o'||k=='v'?JSON.stringify(q[k]):q[k]);
   const i=p.locator('#i');
   await p.goto(`http://localhost:41973/${v}/?${u}`); await i.evaluate(e=>{e.focus();if(e.type!='number')e.setSelectionRange(e.value.length,e.value.length)});
   const seq=[];
   for (const s of steps) {
    if(s=='<blur>')await p.evaluate(()=>document.querySelector('#other').focus()); else if(s=='<wheel>'){await i.hover();await p.mouse.wheel(0,-10);await p.waitForTimeout(80)}
    else if(s=='<up>')await p.click('#up'); else if(s=='<reset>')await p.click('#reset'); else if(s=='<clear>')await p.evaluate(()=>setV('')); else if(s=='<set>')await p.evaluate(()=>setV('7000')); else if(s=='<set1>')await p.evaluate(()=>setV(1)); else if(s=='<jsblur>')await p.evaluate(()=>document.activeElement.blur());
    else if(s=='<paste>')await i.evaluate(e=>document.execCommand('insertText',false,'-1,234.50')); else if(s[0]=='<')await p.keyboard.press(s.slice(1,-1)); else await p.keyboard.press(s);
    await p.waitForTimeout(8); seq.push(await i.evaluate(e=>e.value+(document.activeElement===e&&e.type!='number'&&e.selectionStart!==e.value.length?'@'+e.selectionStart:''))); }
   const f=await p.evaluate(()=>({h:document.querySelector('#h').value,now:document.querySelector('#i').getAttribute('aria-valuenow'),raws:raws.join('|'),log:log.join('|'),ch:window.changes??0}));
   out=`${seq.join(' > ')}  [form=${f.h} now=${f.now} change=${f.ch}] onChange ${f.log} raw ${f.raws}`;
  } catch(e){out='ERR '+e.message.slice(0,150)} if(errs.length)out+=' PAGEERR '+errs[0];
  ((table[name]??={})[out]??=[]).push(b[0]+':'+v); console.log('@@',name,'@@',b[0]+':'+v,'@@',out); await Promise.race([p.close(),new Promise(r=>setTimeout(r,2000))]); }
 await Promise.race([br.close(),new Promise(r=>setTimeout(r,5000))]); }
for (const n in table) { console.log('## '+n); for (const o in table[n]) console.log('  '+table[n][o].join(',')+'  '+o); }
process.exit(0);
