'use strict';
// Mezcla de cambios a tres bandas: b = última versión común, l = este móvil, r = el otro
const canon=v=>v===undefined?'':JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,q)=>(o[q]=x[q],o),{}):x);
const eq=(a,b)=>a===b||canon(a)===canon(b);
const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function m3(b,l,r,key){
  if(eq(l,r))return l;if(eq(b,l))return r;if(eq(b,r))return l;
  if(l===undefined)return r;if(r===undefined)return l; // si uno borra y el otro edita, se conserva lo editado
  if(isO(l)&&isO(r)){const B=isO(b)?b:{},o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){if(k==='__proto__')continue;const v=m3(B[k],l[k],r[k],k);if(v!==undefined)o[k]=v}return o}
  if(Array.isArray(l)&&Array.isArray(r)){const B=Array.isArray(b)?b:[];
    if(key==='hid'||key==='fav')return[...new Set([...l,...r])].filter(x=>B.includes(x)?l.includes(x)&&r.includes(x):true);
    const ids=a=>a.every(x=>isO(x)&&x.id!==undefined);
    if(ids(l)&&ids(r)&&ids(B)){const f=(a,i)=>a.find(x=>x.id===i);return[...new Set([...l,...r].map(x=>x.id))].map(i=>m3(f(B,i),f(l,i),f(r,i))).filter(x=>x!==undefined)}
    if(l.length===r.length&&l.every(isO)&&r.every(isO))return l.map((x,i)=>m3(B[i],x,r[i]))}
  return l}

const N={on:false,repo:'',base:null,sha:'',seen:[],etag:'',busy:false,err:'',pend:false,last:0,next:0,push:0,exp:''};
const NERR={red:'Sin conexión. Se sincronizará sola cuando vuelva.',clave:'GitHub no acepta la clave de acceso. Puede haber caducado o estar mal copiada.',espera:'GitHub pide esperar un poco. La app lo volverá a intentar.',github:'GitHub no responde bien ahora mismo. La app lo volverá a intentar.',repo:'No se encuentra el repositorio. Revisa el nombre y que la clave tenga acceso a él.',publico:'Ese repositorio es público. Cámbialo a privado o crea otro.',permiso:'La clave no puede escribir en el repositorio. Necesita el permiso «Contents: Read and write».',llave:'Ya hay datos compartidos desde otra instalación de la app, y este móvil no puede abrirlos.',codigo:'Ese texto no es una invitación. Copia el mensaje entero.',invitacion:'La contraseña no corresponde a esa invitación.',grande:'Los datos ocupan demasiado para sincronizarlos.',otro:'No se ha podido completar. Inténtalo otra vez.'};
const ago=t=>{const s=Math.round((Date.now()-t)/1000);return s<60?'hace un momento':s<3600?`hace ${Math.round(s/60)} min`:`hace ${Math.round(s/3600)} h`};
const nubeTxt=()=>N.err?NERR[N.err]||NERR.otro:N.last?'Sincronizado '+ago(N.last)+(N.pend?'. Hay cambios por enviar':''):'Conectando…';
function nubeCfg(){return N.on?`<p class="hint">${esc(nubeTxt())}</p>${N.err==='llave'?btn('nsync','Arreglarlo','pri full'):''}<p class="hint">Repositorio: ${esc(N.repo)}${N.exp?`. La clave caduca el ${esc(N.exp)}`:''}</p>${btn('ninv','Invitar a otro móvil','pri full')}${btn('nconf','Cambiar la clave de acceso','sec full')}${btn('nsalir','Dejar de sincronizar','txt bad')}`
  :`<p class="hint">Los dos móviles verán el mismo menú, compra, tareas, horarios y cuentas. Los datos se cifran antes de salir del móvil.</p>${btn('nconf','Configurar con GitHub','pri full')}${btn('nunir','Unirme con una invitación','sec full')}`}
function nubeInicio(){if(!Native||!Native.nubeEstado)return;N.repo=Native.nubeEstado()||'';N.on=!!N.repo;if(!N.on)return;
  try{const o=JSON.parse(Native.nubeBase()||'{}');N.base=o.base||null;N.sha=o.sha||'';N.seen=o.seen||[];N.last=o.last||0}catch(e){}N.next=0}
const nubeGuarda=()=>Native.nubeGuardaBase(JSON.stringify({base:N.base,sha:N.sha,seen:N.seen,last:N.last}));
function nubeToca(){if(!N.on)return;N.pend=true;N.next=Math.min(N.next,Math.max(Date.now()+2500,N.push+8000))}
const nubeLibre=()=>{const e=document.activeElement;return!L.some(l=>!['regla','receta','hist','diario','casa','nevera','batch'].includes(l.k))&&!(e&&/INPUT|SELECT|TEXTAREA/.test(e.tagName)&&(e.value||e.dataset.s!=='ni'))};
function nubeRender(){const ni=document.activeElement&&document.activeElement.id==='ni';const t=$('#main .chips'),x=t?t.scrollLeft:0;render();const n=$('#main .chips');if(n)n.scrollLeft=x;if(ni)$('#ni').focus()}
function nubeCiclo(){if(!N.on||N.busy||L.some(l=>l.k==='nllave'&&l.busy))return;N.busy=true;N.next=Date.now()+(ui.tab==='compra'?10000:20000);Native.nubeBajar(N.sha?N.etag:'')}
function nubeFin(err){const a=N.err+N.pend;N.busy=false;N.err=err||'';if(err)N.next=Date.now()+(['red','github','otro'].includes(err)?15000:err==='espera'?120000:300000);else{N.last=Date.now();N.pend=!eq(S,N.base)}
  if(a!==N.err+N.pend&&nubeLibre())nubeRender()}
function nubeVista(sha){if(N.sha&&N.sha!==sha)N.seen=[...N.seen,N.sha].slice(-40);N.sha=sha}
function nubeSube(){const T=clone(S);N.envio=T;N.push=Date.now();Native.nubeSubir(JSON.stringify(T),N.sha)}
function nubeAplica(rem,r){S=fill(clone(m3(N.base,S,rem)));N.base=rem;nubeVista(r.sha);N.etag=r.etag||'';
  const o=N.on;N.on=false;save();N.on=o;nubeGuarda();if(!S.cfg.ok){S.cfg.ok=true}nubeRender()}
// Lo grave no se arregla solo: se avisa en Hoy en vez de dejarlo en el icono
const avisoNube=()=>N.on&&['llave','clave','permiso','repo','publico','grande'].includes(N.err)?`<div class="note bad">${ic('warn')}<div><p><b>Este móvil no está compartiendo los datos.</b> Lo que apuntes se queda solo aquí.</p>${btn('nsync','Arreglarlo','sec')}</div></div>`:'';
const resumen=()=>{const p=Object.values(S.plan).reduce((s,d)=>s+Object.values(d).reduce((a,m)=>a+m.length,0),0),c=(n,a,b)=>n?`${n} ${n===1?a:b}`:'';return listY([famEmpty()?'':'los horarios',c(p,'plato en el menú','platos en el menú'),c(S.shop.items.length,'cosa en la compra','cosas en la compra'),c(S.tasks.length,'tarea','tareas'),c(S.citas.length,'cita','citas'),c(S.rut.length,'rutina','rutinas'),c(S.reg.length,'regla','reglas'),c(S.money.length,'apunte de cuentas','apuntes de cuentas')].filter(Boolean))||'nada apuntado'};
const NK={
 pisa(r){const l=topL(),mia=l&&l.k==='nllave';if(r.st!=='subido'){if(mia){l.busy=false;l.err=r.st==='choque'?'otro':r.err;paint(l)}return}
  N.sha=r.sha;N.seen=[];N.etag='';N.base=N.envio;N.err='';N.last=Date.now();N.push=Date.now();N.busy=false;N.next=Date.now()+5000;N.pend=!eq(S,N.base);nubeGuarda();if(mia){l.hecho=true;l.busy=false}render()},
 baja(r){if(!N.on)return N.busy=false;if(r.exp)N.exp=r.exp.slice(0,10).split('-').reverse().join('/');
  if(r.st==='error')return nubeFin(r.err);
  if(r.st==='vacio'){N.sha='';N.etag='';return nubeSube()}
  if(r.st==='datos'&&r.sha!==N.sha&&!N.seen.includes(r.sha)){ // versión nueva del otro móvil
    let rem;try{rem=JSON.parse(r.text)}catch(e){return nubeFin('otro')}
    if(!nubeLibre()){N.busy=false;N.next=Date.now()+2000;return} // está escribiendo: se espera
    nubeAplica(rem,r)}
  else if(r.st==='datos'&&r.sha===N.sha)N.etag=r.etag||'';
  if(!eq(S,N.base)){if(Date.now()-N.push<8000){N.next=Math.min(N.next,N.push+8000);nubeFin();return}return nubeSube()}
  nubeFin()},
 sube(r){if(!N.on)return N.busy=false;if(r.st==='error')return nubeFin(r.err);
  if(r.st==='choque'){N.busy=false;N.etag='';N.push=0;N.next=Date.now()+800+Math.random()*2500;return}
  nubeVista(r.sha);N.etag='';N.base=N.envio;nubeFin();nubeGuarda();if(N.pend)N.next=Math.min(N.next,N.push+8000)},
 alta(r){const l=topL();if(!l||(l.k!=='nconf'&&l.k!=='nunir'))return;l.busy=false;
  if(r.st==='error'){l.err=r.err;paint(l);const n=l.el.querySelector('.note.bad');if(n)n.scrollIntoView({block:'start'});return}
  l.err='';l.res=r;if(l.k==='nunir'&&r.st==='vacio'){l.err='otro';return paint(l)}
  if(l.k==='nunir'&&!r.misma)return open('nok',{});
  l.esp=true;Native.nubeConfirmar()},
 listo(r){const l=L.find(x=>x.esp);if(!l)return;if(r.st!=='ok'){l.err='otro';l.esp=false;return paint(l)}
  const uni=l.k==='nunir',res=l.res;N.on=true;N.repo=Native.nubeEstado();N.err='';N.next=0;N.busy=false;
  if(!res.misma){N.base=null;N.sha='';N.seen=[];N.etag='';N.last=0;
    if(uni){const rem=JSON.parse(res.text);S=fill(clone(rem));S.cfg.ok=true;N.base=rem;N.sha=res.sha;N.last=Date.now();const o=N.on;N.on=false;save();N.on=o}nubeGuarda()}
  closeAll();N.pend=!eq(S,N.base);toast(uni?'Ya compartís los mismos datos':'Sincronización activada')},
 invita(r){const l=topL();if(!l||l.k!=='ninv')return;l.r=r;paint(l)}
};
window.onNube=(k,t)=>NK[k](JSON.parse(t));
setInterval(()=>{if(N.on&&!document.hidden&&Date.now()>=N.next)nubeCiclo()},1000);
document.addEventListener('visibilitychange',()=>{if(!N.on)return;if(document.hidden){if(N.pend)nubeCiclo()}else N.next=0});
window.addEventListener('online',()=>N.next=0);
const nMsg=l=>l.err?`<div class="note bad">${ic('warn')}<p>${esc(NERR[l.err]||NERR.otro)}</p></div>`:'';
function nubePantallas(){ // la llama ui.js al terminar de cargar
Object.assign(P,{
nconf(l){const c=N.on;return page(c?'Cambiar la clave':'Configurar con GitHub',`${c?'':`<p>Solo lo hace uno de los dos. Después invitas al otro móvil, que no necesita cuenta.</p>
  <h3>1. Crea el repositorio</h3><p class="hint">Entra en GitHub o crea una cuenta gratuita. Llámalo encasa, elige «Private» y marca «Add a README file».</p>${btn('nweb','Crear repositorio','sec full',{q:'repo'})}`}
  <h3>${c?'1. Crea una clave nueva':'2. Crea la clave de acceso'}</h3><p class="hint">En «Repository access» elige «Only select repositories» y marca solo encasa. En «Permissions» añade «Contents» con «Read and write». En «Expiration» pon la fecha más lejana que te deje.</p>${btn('nweb','Crear clave de acceso','sec full',{q:'token'})}
  <h3>${c?'2. Pégala aquí':'3. Pega los datos aquí'}</h3><label>Repositorio<input class="in" data-b="repo" value="${esc(l.d.repo)}" placeholder="tu-usuario/encasa" autocapitalize="off" autocomplete="off" spellcheck="false"></label>
  <label>Clave de acceso<input class="in" type="password" data-b="token" value="${esc(l.d.token)}" placeholder="Empieza por github_pat_" autocomplete="off"></label><p class="hint">Se guarda solo en este móvil. No se la mandes a nadie.</p>
  ${l.err==='llave'&&!c?`<div class="note bad">${ic('warn')}<p>En GitHub hay datos de una instalación anterior, cerrados con una llave que este móvil no tiene.</p></div><section class="ed"><h4>Si otro móvil aún los tiene</h4><p class="hint">Pídele una invitación y entra con ella. No pierdes nada.</p>${btn('nunir','Unirme con una invitación','sec full')}</section><section class="ed"><h4>Si ya no están en ningún móvil</h4><p>Empieza de nuevo con lo que hay aquí: ${esc(resumen())}.</p><p class="hint">Lo que hay en GitHub dejará de usarse.</p>${btn('nempieza',l.busy?'Guardando…':'Empezar de nuevo','pri full'+(l.busy?' off':''))}</section>`:`${nMsg(l)}<div class="fin">${btn('ncrear',l.busy?'Comprobando…':c?'Guardar clave':'Activar sincronización','pri full'+(l.busy?' off':''))}</div>`}`)},
nunir(l){return page('Unirme con una invitación',`<p>En el otro móvil: Ajustes, «Invitar a otro móvil». Copia aquí el mensaje que te llegue y la contraseña que te digan.</p>
  <label>Mensaje de invitación<textarea class="in" rows="5" data-b="code" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="ENCASA1.…">${esc(l.d.code)}</textarea></label>
  <label>Contraseña<input class="in" data-b="pass" value="${esc(l.d.pass)}" placeholder="XXXXX-XXXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>${nMsg(l)}<div class="fin">${btn('nentra',l.busy?'Comprobando…':'Unirme','pri full'+(l.busy?' off':''))}</div>`)},
nllave:l=>l.hecho?sheet('Ya está compartido',`<p>Los datos de este móvil son ahora los compartidos. Falta que entre el otro móvil con una invitación nueva.</p><p class="hint">Al unirse, el otro móvil pasará a tener estos datos y perderá los suyos.</p>`,btn('ninv','Invitar al otro móvil','pri full')):sheet('¿Qué datos son los buenos?',`<p>En GitHub hay datos guardados desde otra instalación de la app, y este móvil no puede abrirlos. Elige con cuáles os quedáis.</p>${nMsg(l)}
  <section class="ed"><h4>Los de este móvil</h4><p>Aquí tienes ${esc(resumen())}.</p><p class="hint">Sustituyen a los de GitHub. Después invitas al otro móvil.</p>${btn('npisa',l.busy?'Guardando…':'Usar los de este móvil','pri full'+(l.busy?' off':''))}</section>
  <section class="ed"><h4>Los del otro móvil</h4><p class="hint">Necesitas que te envíe una invitación. Lo que hay en este se sustituirá.</p>${btn('nunir','Unirme con su invitación','sec full')}</section>`),
nok:()=>sheet('¿Usar los datos compartidos?','<p>Este móvil pasará a tener los datos del otro. Lo que haya ahora en este se sustituirá.</p>',btn('nsi','Usar los datos compartidos','pri full')),
ninv(l){const r=l.r;return sheet('Invitar a otro móvil',!r?'<p>Preparando la invitación…</p>':r.st!=='ok'?`<p>${esc(NERR.otro)}</p>`:`<p>1. Envíale la invitación, por WhatsApp por ejemplo. ${Native.web?'Lleva las instrucciones para instalar la app.':'Tiene que tener Nido instalada.'}</p>${btn('nenvia','Enviar invitación','pri full')}<p style="margin-top:16px">2. Dile esta contraseña en persona o por teléfono. No la mandes en el mismo chat.</p><p class="clave">${esc(r.clave)}</p><div class="note"><p><b>Guárdate tú también las dos cosas</b>, por ejemplo en tu gestor de contraseñas. Con ellas recuperas todo si desinstalas la app o perdéis los móviles.</p></div><p class="hint">Quien tenga las dos cosas podrá ver y cambiar vuestros datos. Para retirar el acceso, borra la clave en GitHub.</p>`)},
nsalir:()=>sheet('Dejar de sincronizar','<p>Este móvil conserva sus datos, pero dejará de enviar y recibir cambios. Para volver necesitarás una invitación del otro móvil.</p>',btn('nsalirsi','Dejar de sincronizar','pri full'))});
Object.assign(A,{
nconf:()=>open('nconf',{d:{repo:N.repo||(Native&&Native.repo?Native.repo():''),token:''}}),nunir:()=>open('nunir',{d:{code:'',pass:''}}),nweb:e=>Native?Native.abrir(e.q):toast('Solo funciona en el móvil'),
ncrear(){const l=topL(),d=l.d;if(l.busy)return;if(!Native)return toast('Solo funciona en el móvil');const m=d.repo.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i,'').replace(/(\.git)?\/?$/,'').match(/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/);
  if(!m)return toast('Escribe el repositorio así: tu-usuario/encasa');const t=d.token.trim();if(!/^[A-Za-z0-9_]{20,}$/.test(t))return toast('Pega la clave de acceso completa');
  if(N.on&&m[0].toLowerCase()!==N.repo.toLowerCase())return toast('Para cambiar de repositorio, deja antes de sincronizar');l.busy=true;l.err='';paint(l);Native.nubeCrear(m[0],t)},
nempieza(){const l=topL(),d=l.d;if(l.busy)return;const m=d.repo.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i,'').replace(/(\.git)?\/?$/,'');l.busy=true;paint(l);Native.nubeEmpezar(m,d.token.trim(),JSON.stringify(S))},
nentra(){const l=topL(),d=l.d;if(l.busy)return;if(!Native)return toast('Solo funciona en el móvil');if(!d.code.trim()||!d.pass.trim())return toast('Faltan la invitación o la contraseña');l.busy=true;l.err='';paint(l);Native.nubeUnirse(d.code,d.pass)},
nsi(){close();topL().esp=true;Native.nubeConfirmar()},
ninv(){open('ninv',{});Native.nubeInvitar()},nenvia(){Native.share((Native.web?'Nido: abre '+Native.web()+' en el móvil y añádela a la pantalla de inicio (en iPhone, desde Safari: Compartir > Añadir a pantalla de inicio). Ábrela desde su icono, pulsa «Unirme con una invitación» y pega este mensaje entero:':'Invitación para Nido. Cópiala entera en la app, en «Unirme con una invitación»:')+'\n\n'+topL().r.codigo)},
nsalir:()=>open('nsalir'),nsalirsi(){Native.nubeSalir();Object.assign(N,{on:false,repo:'',base:null,sha:'',seen:[],etag:'',busy:false,err:'',pend:false,last:0});closeAll();toast('Este móvil ya no sincroniza')},
npisa(){const l=topL();if(l.busy)return;l.busy=true;l.err='';paint(l);N.envio=clone(S);Native.nubePisar(JSON.stringify(N.envio))},
nsync(){if(N.err==='llave'&&Native.nubePisar)return open('nllave',{});if(N.err==='clave'||N.err==='permiso')return A.nconf();toast(nubeTxt());N.next=0}});
}
