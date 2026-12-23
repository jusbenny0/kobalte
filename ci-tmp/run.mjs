import {firefox,chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const D=process.env.GITHUB_WORKSPACE+'/ci-tmp';
const srv=http.createServer((q,r)=>{const p=D+q.url.split('?')[0].replace(/\/$/,'/index.html');try{const b=fs.readFileSync(p);r.setHeader('content-type',p.endsWith('js')?'text/javascript':'text/html');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(41873);
// [name, page, steps, expected open menu after each step with the fix, touch]. same = main must behave identically
const S=[
 ['point2 click B while A open, then again','menubar',['click A','click B','click B','click B'],'A,B,-,B'],
 ['point1 select item, click B','menubar',['click A','click A1','click B','click B'],'A,-,B,-'],
 ['long hover, then click','menubar',['click A','hover B','wait','click B','click B'],'A,B,B,B,-'],
 ['inner element','menubar',['click A','hover B-in','hover B','click B-in','click B'],'A,B,B,B,-'],
 ['A to B to A','menubar',['click A','hover B','hover A','click A','click A'],'A,B,A,A,-'],
 ['open three','menubar',['click A','click B','click C','click A'],'A,B,C,A'],
 ['keyboard after the click','menubar',['click A','click B','key ArrowDown','key ArrowDown','key Escape'],'A,B,B,B,-'],
 ['arrow right after the click','menubar',['click A','click B','key ArrowDown','key ArrowRight'],'A,B,B,C'],
 ['outside click','menubar',['click A','click B','click out','click B'],'A,B,-,B'],
 ['controlled value','controlled',['click A','click B','click B','click A','click A1','click B'],'A,B,-,A,-,B'],
 ['object value','objectvalue',['click A','click B','click B','click A','click A1','click B'],'A,B,-,A,-,B'],
 ['same: toggle A','menubar',['click A','click A','click A'],'A,-,A'],
 ['same: hover between menus','menubar',['click A','hover B','hover C','hover A'],'A,B,C,A'],
 ['same: hover without open menu','menubar',['hover A','hover B'],'-,-'],
 ['same: keyboard','menubar',['focus A','key ArrowRight','key Enter','key ArrowRight','key Escape'],'-,-,B,C,-'],
 ['same: space, then click','menubar',['focus A','key Space','click A'],'-,A,-'],
 ['same: escape after hover, enter, click','menubar',['click A','hover B','key Escape','focus B','key Enter','click B'],'A,B,-,-,B,-'],
 ['same: arrow to B, click B','menubar',['hover B','focus A','key Enter','key ArrowRight','click B'],'-,-,A,B,-'],
 ['same: touch','menubar',['tap A','tap B','tap B','tap A','tap A1','tap B'],'A,B,-,A,-,B',1],
 ['same: mouse hover, then tap','menubar',['click A','hover B','tap B','tap B'],null,1],
 ['same: right button','menubar',['click A','hover B','right B'],null],
 ['right button, then click','menubar',['click A','hover B','right B','click B','click B'],'A,B,B,B,-'],
 ['same: disabled','disabled',['click A','hover B','click B'],null],
 ['same: pinned value','pinned',['click A','hover B','click B','click A'],null],
 ['same: point 3 object open','objectprops',['click A','click A1','wait','click A'],'A,-,-,A'],
 ['same: point 3 object value','objectvalue',['click A','click A1','wait','click A'],'A,-,-,A'],
 ['same: link','link',['click A','hover B','click B','wait'],null],
 ['same: link touch','link',['tap A','tap B','wait'],null,1],
 ['same: link with menu','linkmenu',['click A','hover B','click B','click B'],null],
 ['same: dropdown','dropdown',['click A','click A','hover A','click A','click A1','click A'],'A,-,-,A,-,A'],
 ['same: navigation','navigation',['hover A','wait','click A','wait','click A','hover B','wait','click B','wait','click B'],null],
 ['same: navigation touch','navigation',['tap A','wait','tap B','wait','tap B'],null,1],
];
for (const [n,t] of [['chromium',chromium],['firefox',firefox]]) {
 const b=await t.launch(); let bad=0;
 for (const [name,k,steps,exp,touch] of S) { const res={};
  for (const v of ['main','fix']) {
   const c=await b.newContext({viewport:{width:800,height:600},hasTouch:!!touch}); const p=await c.newPage(); p.setDefaultTimeout(4000); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); const out=[];
   try{ await p.goto(`http://localhost:41873/out-${v}/?k=${k}`); await p.waitForSelector('#A');
    if(name.startsWith('point2')) await p.evaluate(()=>{window.ev=[];const B=document.querySelector('#B');for(const e of ['mouseover','pointerdown','mousedown','focus','pointerup','click'])B.addEventListener(e,()=>window.ev.push(e+':'+B.getAttribute('aria-expanded')),true)});
    for(const s of steps){ const [a,x]=s.split(' ');
     if(a=='click'){ const bb=await p.locator('#'+x).boundingBox(); await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2,{steps:3}); await p.waitForTimeout(30); await p.mouse.down(); await p.waitForTimeout(30); await p.mouse.up(); }
     else if(a=='hover'){ const bb=await p.locator('#'+x).boundingBox(); await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2,{steps:3}); }
     else if(a=='right') await p.click('#'+x,{button:'right'}); else if(a=='tap') await p.tap('#'+x); else if(a=='key') await p.keyboard.press(x); else if(a=='focus') await p.focus('#'+x);
     await p.waitForTimeout(a=='wait'?500:150);
     out.push(await p.evaluate(()=>({o:[...document.querySelectorAll('[aria-haspopup][aria-expanded=true]')].map(e=>e.id).join('+')||'-',f:document.activeElement?.id||document.activeElement?.getAttribute('role')||document.activeElement?.tagName,h:location.hash,m:document.querySelectorAll('[role=menu]').length,c:window.calls.splice(0).join(' ')}))); }
    if(name.startsWith('point2')) console.log(n,v,'events on B:',(await p.evaluate(()=>window.ev)).slice(0,8).join(' '));
   }catch(e){out.push('ERR '+e.message.slice(0,200))}
   res[v]={out,errs}; await c.close(); }
  const open=v=>res[v].out.map(x=>x.o??x).join(','); const same=JSON.stringify(res.main)==JSON.stringify(res.fix);
  const ok=(!exp||open('fix')==exp)&&(!name.startsWith('same')||same)&&!(k=='menubar'&&!touch&&res.fix.out.some((x,i)=>steps[i].startsWith('click')&&x.o!='-'&&!/\d$/.test(x.f)))&&!res.fix.errs.length&&!open('fix').includes('ERR'); if(!ok) bad++;
  const f=v=>res[v].out.map((x,i)=>steps[i]+' -> '+(x.o??x)+' f='+x.f+(x.h??'')+' m='+x.m+(x.c?' ['+x.c+']':'')).join(' | ')+' '+res[v].errs.join(';');
  console.log(ok?'OK  ':'BAD ',n,name,'\n     fix ',f('fix'),same?'(main identical)':'\n     main '+f('main'));
 }
 console.log(n,'bad:',bad); if(bad) process.exitCode=1; await b.close();
}
srv.close();
