'use strict';
// Versión web: hace lo que en Android hace la parte nativa (guardar, compartir, cifrar y hablar con GitHub)
(()=>{
const LS=localStorage,API='https://api.github.com',FILE='encasa.dat',te=new TextEncoder(),td=new TextDecoder(),C=crypto.subtle;
const get=k=>{try{return LS.getItem(k)}catch(e){return null}},set=(k,v)=>{try{LS.setItem(k,v);return true}catch(e){return false}};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},de64=s=>Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));
const azar=n=>crypto.getRandomValues(new Uint8Array(n)),falta=c=>Object.assign(new Error(c),{c});
const une=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const tubo=async(u,s)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
const aes=k=>C.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']);
async function cifra(key,t){const iv=azar(12),z=await tubo(te.encode(t),new CompressionStream('gzip'));return une(te.encode('EC1'),iv,new Uint8Array(await C.encrypt({name:'AES-GCM',iv},await aes(key),z)))}
async function descifra(key,u){try{if(u.length<32||td.decode(u.subarray(0,3))!=='EC1')throw 0;return td.decode(await tubo(new Uint8Array(await C.decrypt({name:'AES-GCM',iv:u.slice(3,15)},await aes(key),u.slice(15))),new DecompressionStream('gzip')))}catch(e){throw falta('llave')}}
async function http(m,path,token,etag,body,seg=25){let r,t;const h={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'};if(etag)h['If-None-Match']=etag;if(body)h['Content-Type']='application/json';
  const ab=new AbortController(),tm=setTimeout(()=>ab.abort(),seg*1000);
  try{r=await fetch(API+path,{method:m,headers:h,body,cache:'no-store',signal:ab.signal,credentials:'omit',referrerPolicy:'no-referrer'});t=r.status===304?'':await r.text()}catch(e){throw falta('red')}finally{clearTimeout(tm)}
  const s=r.status;if(s===401)throw falta('clave');if(s===429||(s===403&&(r.headers.get('x-ratelimit-remaining')==='0'||r.headers.get('retry-after'))))throw falta('espera');if(s>=500)throw falta('github');
  let j={};try{j=t?JSON.parse(t):{}}catch(e){}return{s,j,etag:r.headers.get('etag')||'',exp:r.headers.get('github-authentication-token-expiration')}}
async function comprueba(repo,token){const r=await http('GET','/repos/'+repo,token);if(r.s!==200)throw falta('repo');if(r.j.private!==true)throw falta('publico')}
async function baja(c,etag){const r=await http('GET',`/repos/${c.repo}/contents/${FILE}`,c.token,etag),o={};if(r.exp)o.exp=r.exp;if(r.s===304)return{...o,st:'igual'};if(r.s===404){await comprueba(c.repo,c.token);return{...o,st:'vacio'}}if(r.s===403)throw falta('permiso');if(r.s!==200)throw falta('github');if(r.j.encoding!=='base64')throw falta('grande');
  return{...o,st:'datos',sha:r.j.sha,etag:r.etag,text:await descifra(de64(c.key),de64(r.j.content))}}
async function sube(c,text,sha){const b={message:'Sincronización',content:b64(await cifra(de64(c.key),text))};if(sha)b.sha=sha;const r=await http('PUT',`/repos/${c.repo}/contents/${FILE}`,c.token,'',JSON.stringify(b));
  if(r.s===200||r.s===201)return{st:'subido',sha:r.j.content.sha};if(r.s===409||r.s===422)return{st:'choque'};throw falta(r.s===403||r.s===404?'permiso':'github')}
async function deriva(p,sal){const k=await C.importKey('raw',te.encode(p.toUpperCase().replace(/[^A-Z0-9]/g,'')),'PBKDF2',false,['deriveBits']);return aes(await C.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:210000},k,256))}
const url64=u=>b64(u).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function invita(c,p){const sal=azar(16),iv=azar(12);return'ENCASA1.'+url64(une(sal,iv,new Uint8Array(await C.encrypt({name:'AES-GCM',iv},await deriva(p,sal),te.encode(JSON.stringify(c))))))}
async function acepta(code,p){const i=code.indexOf('ENCASA1.');if(i<0)throw falta('codigo');let u;try{u=de64(code.slice(i+8).replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/'))}catch(e){throw falta('codigo')}if(u.length<45)throw falta('codigo');
  let c;try{c=JSON.parse(td.decode(await C.decrypt({name:'AES-GCM',iv:u.slice(16,28)},await deriva(p,u.slice(0,16)),u.slice(28))))}catch(e){throw falta('invitacion')}if(!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(c.repo||''))throw falta('codigo');return c}
function clave(){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';while(s.length<10){const x=azar(1)[0];if(x<a.length*8)s+=a[x%a.length]}return s.slice(0,5)+'-'+s.slice(5)}
// Lectura con Claude: el pedido va a la rama «ia» del repositorio privado y GitHub deja allí la respuesta
async function iaSube(c,id,o){const body=JSON.stringify({message:'Pedido',branch:'ia',content:b64(te.encode(JSON.stringify(o)))});for(let i=0;;i++){const r=await http('PUT',`/repos/${c.repo}/contents/pedidos/${id}.json`,c.token,'',body,120);
  if(r.s===200||r.s===201)return{st:'ok',id};if((r.s===409||r.s===422)&&i<5){await new Promise(z=>setTimeout(z,500*(i+1)+Math.random()*400));continue}throw falta(r.s===404?'sinrama':r.s===403?'permiso':r.s===413?'pesado':'github')}}
async function iaMira(c,id){const r=await http('GET',`/repos/${c.repo}/contents/respuestas/${id}.json?ref=ia`,c.token);if(r.s===404)return{st:'espera',id};if(r.s!==200||r.j.encoding!=='base64')throw falta('github');return{st:'listo',id,text:td.decode(de64(r.j.content))}}
const cfg=()=>{try{return JSON.parse(get('encasa.nube'))}catch(e){return null}};let prueba=null;
const hilo=(k,f,id)=>{f().catch(e=>({st:'error',err:e.c||'otro',id})).then(r=>onNube(k,JSON.stringify(r)))};
const alta=async c=>{const n=cfg(),r=await baja(c);prueba=c;return{...r,misma:!!n&&n.key===c.key}};
const copia=t=>navigator.clipboard.writeText(t).then(()=>nativeMsg('Copiado. Pégalo donde quieras enviarlo'),()=>nativeMsg('No se ha podido compartir'));
const manda=(d,alt)=>navigator.share?navigator.share(d).catch(e=>{if(e.name!=='AbortError')alt()}):alt();
function guarda(n,t){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function archivo(n,t){const f=new File([t],n,{type:'application/json'}),f2=new File([t],n.replace('.json','.txt'),{type:'text/plain'}),c=navigator.canShare;const g=c&&navigator.canShare({files:[f]})?f:c&&navigator.canShare({files:[f2]})?f2:null;g?manda({files:[g]},()=>guarda(n,t)):guarda(n,t)}
let wl=null,quiere=false;const luz=async()=>{try{if(quiere&&!wl&&!document.hidden&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');wl.onrelease=()=>wl=null;if(!quiere)wl.release()}}catch(e){wl=null}};
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),puesta=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,base=location.origin+location.pathname.replace(/index\.html$/,'');
window.Native={
 load:()=>get('casa'),save:t=>set('casa',t),awake(q){quiere=q;q?luz():wl&&wl.release()},buzz(){navigator.vibrate&&navigator.vibrate(12)},
 share:t=>manda({text:t},()=>copia(t)),exportar:(n,t)=>ios?archivo(n,t):(guarda(n,t),nativeMsg('Copia guardada en Descargas')),enviar:archivo,
 importar(){const i=document.createElement('input');i.type='file';i.style.display='none';document.body.append(i);i.onchange=()=>{const f=i.files[0];i.remove();if(f)f.size>1e7?nativeMsg('Ese archivo es demasiado grande'):f.text().then(onImport)};i.click()},
 abrir(q){const u={repo:'https://github.com/new?name=encasa&visibility=private',token:'https://github.com/settings/personal-access-tokens/new?name=En+casa&contents=write'}[q];if(u)window.open(u,'_blank','noopener')},
 web:()=>base,repo:()=>location.hostname.endsWith('.github.io')?location.hostname.split('.')[0]+'/encasa':'',
 nubeEstado:()=>(cfg()||{}).repo||'',nubeBase:()=>get('encasa.base'),nubeGuardaBase:t=>set('encasa.base',t),nubeSalir(){LS.removeItem('encasa.nube');LS.removeItem('encasa.base')},
 nubeCrear:(repo,token)=>hilo('alta',async()=>{const n=cfg();await comprueba(repo,token);return alta({repo,token,key:n&&n.repo.toLowerCase()===repo.toLowerCase()?n.key:b64(azar(32))})}),
 // Empezar de nuevo: llave nueva y los datos de este móvil en lugar de los que nadie puede abrir
 nubeEmpezar:(repo,token,t)=>hilo('alta',async()=>{await comprueba(repo,token);const c={repo,token,key:b64(azar(32))},r=await http('GET',`/repos/${repo}/contents/${FILE}`,token);if(r.s!==200&&r.s!==404)throw falta(r.s===403?'permiso':'github');const z=await sube(c,t,r.s===200?r.j.sha:'');if(z.st!=='subido')throw falta('otro');prueba=c;return{st:'vacio',misma:false}}),
 nubeUnirse:(code,p)=>hilo('alta',async()=>alta(await acepta(code,p))),
 nubeConfirmar:()=>hilo('listo',async()=>{if(!prueba||!set('encasa.nube',JSON.stringify(prueba)))throw falta('otro');prueba=null;return{st:'ok'}}),
 nubeInvitar:()=>hilo('invita',async()=>{const p=clave();return{st:'ok',clave:p,codigo:await invita(cfg(),p)}}),
 // Sustituye el archivo compartido, aunque esté cifrado con otra llave. La versión anterior queda en el historial de GitHub
 nubePisar:t=>hilo('pisa',async()=>{const c=cfg();if(!c)throw falta('clave');const r=await http('GET',`/repos/${c.repo}/contents/${FILE}`,c.token);if(r.s!==200&&r.s!==404)throw falta(r.s===403?'permiso':'github');return sube(c,t,r.s===200?r.j.sha:'')}),
 nubeBajar:e=>hilo('baja',async()=>{const c=cfg();if(!c)throw falta('clave');return baja(c,e)}),
 iaPedir:(id,o)=>hilo('iasube',async()=>{const c=cfg();if(!c)throw falta('clave');return iaSube(c,id,o)},id),
 iaMirar:id=>hilo('iamira',async()=>{const c=cfg();if(!c)throw falta('clave');return iaMira(c,id)},id),
 iaPagina:q=>{const c=cfg();return c?'https://github.com/'+c.repo+({clave:'/settings/secrets/actions/new',marcha:'/actions'}[q]||''):'https://github.com'},
 nubeSubir:(t,s)=>hilo('sube',async()=>{const c=cfg();if(!c)throw falta('clave');return sube(c,t,s)})
};
navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});
document.addEventListener('visibilitychange',luz);

// ---- instalar
let pide=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pide=e;if(typeof render==='function'&&!L.length)render()});window.addEventListener('appinstalled',()=>{pide=null;set('encasa.puesta','1');render()});
window.avisoInstalar=()=>puesta||get('encasa.puesta')||ios?'':`<div class="note"><p>${pide?'Ponla en tu pantalla de inicio para abrirla como una app.':'Para abrirla como una app: menú ⋮ de Chrome, «Añadir a pantalla de inicio».'}</p>${pide?btn('instala','Instalar','sec'):''}</div>`;
window.webInicio=()=>{
  Object.assign(A,{instala(){if(pide){pide.prompt();pide=null;render()}},aqui(){set('encasa.aqui','1');document.querySelector('#ios').remove()}});
  if(ios&&!puesta&&!get('encasa.aqui')){const d=document.createElement('div');d.id='ios';d.className='layer page';d.innerHTML=`<div class="body"><img src="icon-192.png" alt="" width="84" height="84"><h1>Pon Nido en tu iPhone</h1><ol class="steps"><li>Abre esta página en <b>Safari</b>, si no lo has hecho ya.</li><li>Pulsa <b>Compartir</b>, el cuadrado con una flecha hacia arriba. Si no lo ves, está en el menú de los tres puntos.</li><li>Elige <b>Añadir a pantalla de inicio</b> y después <b>Añadir</b>.</li><li>Ábrela siempre desde su icono. Lo que apuntes aquí, en Safari, no pasa a la app.</li></ol><button class="btn txt" data-a="aqui">Usarla aquí sin instalarla</button></div>`;document.body.append(d)}
  // botón atrás de Android
  history.replaceState({n:0},'');history.pushState({n:1},'');window.addEventListener('popstate',()=>{if(goBack())history.pushState({n:1},'');else history.back()});
  // otra pestaña abierta
  window.addEventListener('storage',e=>{if(e.key==='casa'&&nubeLibre()){loadState();nubeInicio();render()}});
  if(!('serviceWorker'in navigator)||location.protocol==='file:')return;
  let habia=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!habia){habia=true;return}const f=()=>nubeLibre()&&!L.length&&!N.busy?location.reload():setTimeout(f,3000);f()});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{})};
})();
