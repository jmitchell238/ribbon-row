const fs=require('fs');const D='http://127.0.0.1:'+(process.env.PORT||4455);
const j=async(m,p,b)=>{const r=await fetch(D+p,{method:m,body:b?JSON.stringify(b):undefined});const x=await r.json();if(x.value&&x.value.error)throw Error(JSON.stringify(x.value).slice(0,300));return x.value};
const wait=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const s=await j('POST','/session',{capabilities:{alwaysMatch:{'webkitgtk:browserOptions':{binary:'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',args:['--automation']}}}});
const S='/session/'+s.sessionId;const ex=(f,...a)=>j('POST',S+'/execute/sync',{script:`return (${f})(...arguments)`,args:a});
const shot=async n=>fs.writeFileSync(n,Buffer.from(await j('GET',S+'/screenshot'),'base64'));
try{await j('POST',S+'/window/rect',{width:1366,height:1024});await j('POST',S+'/url',{url:'http://127.0.0.1:8123/index.html'});await wait(2500);
await hook();async function hook(){await ex(()=>{window.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push(''+e.reason))});}
await require('./'+(process.argv[2]||'steps')+'.cjs')({ex,shot,wait,drag:async pts=>{await j('POST',S+'/actions',{actions:[{type:'pointer',id:'m',parameters:{pointerType:'mouse'},actions:[{type:'pointerMove',duration:0,x:Math.round(pts[0][0]),y:Math.round(pts[0][1])},{type:'pointerDown',button:0},...pts.slice(1).map(q=>({type:'pointerMove',duration:60,x:Math.round(q[0]),y:Math.round(q[1])})),{type:'pointerUp',button:0}]}]});await wait(250)},reload:async()=>{await j('POST',S+'/refresh',{});await wait(2500);await hook()}});
console.log('errors',await ex(()=>window.__e))}finally{await j('DELETE',S)}})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
