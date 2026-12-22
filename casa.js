'use strict';
// Citas, rutinas, voz y todo lo que se habla con Claude: pedir y preguntar, cocinar con lo que hay y batch cooking

// ---------- citas {id,t,d:fecha,h,h2,w:[personas],l:lugar,n:nota,y:cada año}
const citasEn=d=>S.citas.filter(c=>c.d===d||(c.y&&c.d<d&&c.d.slice(5)===d.slice(5))).sort((a,b)=>(a.h||'').localeCompare(b.h||''));
function proxC(c,t=today()){if(!c.y||c.d>=t)return c.d;const z=c.d.slice(4);let y=+t.slice(0,4);if(y+z<t)y++;if(z==='-02-29')while(new Date(y,1,29).getMonth()!==1)y++;return y+z}
const quienes=w=>(w||[]).filter(who);
const citaHora=c=>c.h?hm(mins(c.h))+(c.h2?' a '+hm(mins(c.h2)):''):'Todo el día';
const anos=(c,d)=>c.y&&/cumple/i.test(c.t)?+d.slice(0,4)-+c.d.slice(0,4):0;
function warnCitas(d){const o=[];for(const c of citasEn(d)){if(!c.h)continue;const a=mins(c.h),b=c.h2?Math.max(a+1,mins(c.h2)):a+30;for(const p of quienes(c.w)){if(who(p).r!=='a')continue;const w=workOn(d,p).find(w=>!w[2]&&w[0]<b&&a<w[1]);if(w)o.push(`${nm(p)} tiene «${c.t}» a las ${hm(a)}, pero a esa hora ${+who(p).v?'trabaja o va de camino':'está trabajando'}`)}}return o}
const puntos=w=>quienes(w).map(p=>`<i style="background:${colOf(p)}"></i>`).join('');
const citaRow=(c,d)=>{const n=anos(c,d);return`<button class="cita" data-a="cita" data-id="${esc(c.id)}"><time>${c.h?hm(mins(c.h)):'Día'}${c.h&&c.h2?`<small>${hm(mins(c.h2))}</small>`:''}</time><span><b>${esc(c.t)}${n>0?` (${n})`:''}</b><small>${puntos(c.w)}${esc([listY(quienes(c.w).map(nm)),c.l,c.n].filter(Boolean).join(', '))}</small></span></button>`};

// ---------- rutinas {id,t,w:[turnos],i:a quién le toca,n:cada,u:d|w|m,next:fecha,dm:día del mes,log:[{id,d,p}]}
const UN={d:['día','días'],w:['semana','semanas'],m:['mes','meses']};
const cadaT=r=>r.n===1?{d:'Cada día',w:'Cada semana',m:'Cada mes'}[r.u]:`Cada ${r.n} ${UN[r.u][1]}`;
function suma(d,r){if(r.u==='d')return addD(d,r.n);if(r.u==='w')return addD(d,7*r.n);const x=dt(d),y=new Date(x.getFullYear(),x.getMonth()+r.n+1,0);return iso(new Date(y.getFullYear(),y.getMonth(),Math.min(r.dm||x.getDate(),y.getDate())))}
const toca=r=>{const w=quienes(r.w);return w.length?w[(r.i||0)%w.length]:''};
function hechaR(r){const p=toca(r),t=today();r.log=[...(r.log||[]).filter(x=>x.id!==t+p),{id:t+p,d:t,p}].slice(-30);r.i=((r.i||0)+1)%Math.max(1,quienes(r.w).length);let n=suma(r.next,r),k=0;while(n<=t&&k++<4000)n=suma(n,r);r.next=n}
const rutHoy=()=>S.rut.filter(r=>r.next<=today()).sort((a,b)=>a.next.localeCompare(b.next));
const rutRow=r=>{const p=toca(r),l=(r.log||[]).slice(-1)[0],w=quienes(r.w);return`<div class="it"><button class="tk one" data-a="rhecha" data-id="${esc(r.id)}" role="checkbox" aria-checked="false" aria-label="Hecha: ${esc(r.t)}"><i>${ic('check')}</i></button><button class="tx" data-a="rut" data-id="${esc(r.id)}"><span>${esc(r.t)}</span><small>${p?`<i style="background:${colOf(p)}"></i>${w.length>1?'Le toca a ':''}${esc(nm(p))}. `:''}${cadaT(r)}${r.next>today()?', '+dRel(r.next):r.next<today()?', tocaba '+dRel(r.next):''}</small>${l?`<small>Última vez ${dRel(l.d)}${l.p&&who(l.p)?', '+esc(nm(l.p)):''}</small>`:''}</button></div>`};
const RSUG=[['Sacar la basura',2,'d'],['Poner lavadoras',3,'d'],['Limpiar los baños',1,'w'],['Aspirar y fregar',1,'w'],['Cambiar las sábanas',2,'w'],['Limpiar la nevera',1,'m'],['Regar las plantas',4,'d'],['Limpiar los filtros',3,'m']];

// ---------- voz: dictado del navegador y, si no lo permite (iPhone), el micrófono del teclado
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let voz=null;
const VOZ='input.in[data-s],.vm .in[data-b="t"],.vm .in[data-b="l"],.vm .in[data-b="n"],.in[data-b="no"],.in[data-b="qt"],textarea.in[data-b="txt"],textarea.in[data-b="st"],textarea.in[data-b="nota"]';
const vozK=e=>(e.dataset.b||'')+'|'+(e.dataset.s||'');
function enVoz(root){root.querySelectorAll(VOZ).forEach(e=>{if(e.parentNode.classList.contains('vz'))return;const w=document.createElement('span'),b=document.createElement('button');w.className='vz'+(e.tagName==='TEXTAREA'?' ar':'');e.replaceWith(w);b.type='button';b.className='mic'+(voz&&voz.k===vozK(e)?' oye':'');b.dataset.a='dicta';b.setAttribute('aria-label',voz&&voz.k===vozK(e)?'Parar de escuchar':'Dictar');b.innerHTML=ic('mic');w.append(e,b)})}
const campo=k=>{const r=L.length?topL().el:$('#main');return[...r.querySelectorAll('.in')].find(e=>vozK(e)===k)};
function marcaVoz(){document.querySelectorAll('.vz').forEach(w=>{const on=!!voz&&vozK(w.querySelector('.in'))===voz.k,b=w.querySelector('.mic');b.classList.toggle('oye',on);b.setAttribute('aria-label',on?'Parar de escuchar':'Dictar')})}
const oido=()=>{let e=$('#oido');if(!e){e=document.createElement('div');e.id='oido';document.body.append(e)}return e};
// Pantalla de escucha: prep (abriendo el micrófono), oye (esperando), habla (te está oyendo), fin (entendido, a punto de enviar)
const VT={prep:['Abriendo el micrófono…','Espera un segundo antes de hablar'],oye:['Te escucho','Habla con normalidad'],habla:['Te escucho','Cuando termines, quédate en silencio'],fin:['Te he entendido esto','Se envía solo en un momento']};
function pintaOido(){const e=oido(),v=voz;if(!v){e.className='';e.innerHTML='';return}
  if(e.dataset.e!==v.e||!e.innerHTML){e.dataset.e=v.e;const[t,h]=VT[v.e];e.className='ver '+v.e;e.innerHTML=`<div class="oc2" role="dialog" aria-modal="true" aria-label="Dictado"><div class="onda" aria-hidden="true"><i></i><i></i><i></i><b>${ic(v.e==='fin'?'check':'mic')}</b></div><h2 role="status">${t}</h2><p class="otx"></p><p class="hint">${h}</p>${v.e==='fin'?`<div class="cuenta"><i></i></div><div class="two">${btn('vsigue','Seguir hablando','sec')}${btn('venvia','Enviar ya','pri')}</div>`:v.e==='prep'?'':btn('vlisto','Ya está','pri full')}${btn('vcancela','Cancelar','txt')}</div>`}
  e.querySelector('.otx').textContent=v.t?'«'+v.t+'»':''}
const estado=(v,e)=>{if(voz===v&&v.e!==e){v.e=e;pintaOido()}};
const vibra=x=>{try{navigator.vibrate&&navigator.vibrate(x)}catch(e){}};
function acabaVoz(){if(voz){clearTimeout(voz.tm);clearTimeout(voz.te)}voz=null;marcaVoz();pintaOido()}
function sinVoz(e){acabaVoz();if(e){e.focus();toast('Pulsa el micrófono del teclado y habla')}}
// Algunos Android repiten lo anterior en cada trozo («el», «el jueves»): se queda con el más completo
const junta=l=>{let t='';for(const q of l){const x=q[0].transcript.trim();if(!x)continue;t=!t||norm(x).startsWith(norm(t))?x:norm(t).endsWith(norm(x))?t:t+' '+x}return t};
// fin: qué hacer con lo dictado. revisa: enseña el texto un momento antes de enviarlo
function dicta(e,fin,revisa,previo){if(voz){const v=voz;acabaVoz();try{v.r.abort()}catch(x){}}if(!SR)return sinVoz(e);calla();
  const k=vozK(e),antes=e.value.trim(),r=new SR();r.lang='es-ES';r.interimResults=true;r.maxAlternatives=1;const v=voz={r,k,fin,revisa,e:'prep',t:revisa?antes:'',antes,origen:previo===undefined?antes:previo};
  const pon=t=>{const c=campo(k);if(!c)return;c.value=t;c.dispatchEvent(new Event('input',{bubbles:true}))};v.pon=pon;
  v.tm=setTimeout(()=>{if(voz===v&&!v.vivo){try{r.abort()}catch(x){}sinVoz(campo(k))}},6000);
  r.onstart=r.onaudiostart=()=>{if(!v.vivo&&voz===v)vibra(25);v.vivo=true;if(v.e==='prep')estado(v,'oye')};
  r.onspeechstart=()=>estado(v,'habla');
  r.onresult=x=>{if(voz!==v||v.e==='fin')return;const t=junta(x.results);if(!t)return;v.ok=true;const todo=(antes?antes+' ':'')+t;v.t=revisa?todo:t;pon(todo);estado(v,'habla');pintaOido()};
  r.onerror=x=>{if(voz!==v)return;if(x.error==='no-speech'){acabaVoz();toast('No te he oído. Pulsa y prueba otra vez')}else if(x.error==='network'){acabaVoz();toast('Para dictar hace falta conexión')}else if(x.error==='aborted'){if(!v.ok)acabaVoz()}else sinVoz(campo(k))};
  r.onend=()=>{if(voz!==v)return;clearTimeout(v.tm);if(!v.ok){if(v.vivo)toast('No te he oído. Pulsa y prueba otra vez');return acabaVoz()}vibra([15,60,15]);
    if(!revisa){acabaVoz();return fin&&fin()}estado(v,'fin');v.te=setTimeout(()=>{if(voz===v){acabaVoz();fin&&fin()}},2600)};
  pintaOido();marcaVoz();try{r.start()}catch(x){sinVoz(e)}}
const calla=()=>{try{speechSynthesis.cancel()}catch(e){}};
function lee(t){try{if(speechSynthesis.speaking)return calla();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';const v=speechSynthesis.getVoices().find(v=>/^es[-_]ES/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){toast('Este móvil no puede leer en voz alta')}}

// ---------- peticiones a Claude. Cada una recuerda su modo; sobreviven a cerrar la app
const QK='encasa.q',CK='encasa.charla',NVK='encasa.nevera';
const lsJ=(k,d)=>{try{return JSON.parse(lsG(k))||d}catch(e){return d}},lsP=(k,v)=>lsS(k,v==null?null:JSON.stringify(v));
let cola=lsJ(QK,{}),charla=lsJ(CK,[]),nev=lsJ(NVK,null),despT=0,miraT=0;const DESP=new Set();
const soy=()=>{const i=lsG('encasa.soy')||lsG(YO),p=i&&who(i);return p?i:''};
// Qué modelo usa cada cosa. Haiku gasta menos y es más rápido; Sonnet, donde equivocarse cuesta más
const MOD={casa:'haiku',casaF:'sonnet',nevera:'haiku',neveraF:'sonnet',batch:'sonnet'};
const modelo=(m,o)=>S.cfg.iamo==='haiku'?'haiku':MOD[m+((o.archivos||[]).length?'F':'')]||MOD[m];
const ia2ok=()=>iaPuede()&&N.on&&iaDentro();
const enCola=m=>Object.entries(cola).find(x=>x[1].m===m);
function despierta(){if(!ia2ok()||document.hidden||Date.now()-despT<90000)return;despT=Date.now();const id=uid();DESP.add(id);Native.iaPedir(id,{v:1,modo:'despierta'})}
function pide(m,o,ex={}){const id=uid();const mo=o.modelo||modelo(m,o);cola[id]={m,t:Date.now(),...ex,mo};lsP(QK,cola);despT=Date.now();Native.iaPedir(id,{v:1,modo:m,...o,modelo:mo});return id}
function llega(id,r){const q=cola[id];if(!q)return;delete cola[id];lsP(QK,Object.keys(cola).length?cola:null);let err=r.st==='ok'?'':aS(r.err,20)||'otro';despT=Date.now();RES[q.m](err?null:r.datos,err,q);
  if(!L.some(l=>l.k===q.m)){toast(err?'Claude no ha podido contestar':{casa:'Claude ya ha contestado',nevera:'Ya tienes ideas para cocinar',batch:'El batch cooking está preparado'}[q.m]);if(nubeLibre())nubeRender()}else repinta(q.m)}
function repinta(k){const l=L.find(x=>x.k===k);if(!l)return;const e=l.el.querySelector('textarea'),f=e&&document.activeElement===e,s=f?e.selectionStart:0;paint(l);if(f){const n=l.el.querySelector('textarea');if(n){n.focus();n.setSelectionRange(s,s)}}if(k==='casa')abajo(l)}
const abajo=l=>{const b=l.el.querySelector('.body');if(b)b.scrollTop=b.scrollHeight};
{const s0=NK.iasube,m0=NK.iamira;
NK.iasube=r=>{if(r.id&&cola[r.id]){if(r.st==='error')llega(r.id,{st:'error',err:r.err==='clave'?'ghclave':r.err});return}if(!DESP.has(r.id))s0(r)};
NK.iamira=r=>{if(r.id&&cola[r.id]){if(r.st==='espera')return;if(r.st==='error'){if(['clave','repo'].includes(r.err))llega(r.id,{st:'error',err:r.err==='clave'?'ghclave':r.err});return}let o;try{o=JSON.parse(r.text)}catch(e){o={st:'error',err:'formato'}}return llega(r.id,o)}m0(r)}}
let vistaT=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden)vistaT=Date.now()});
setInterval(()=>{const l=Object.entries(cola);if(!l.length||document.hidden||!ia2ok()||Date.now()<miraT)return;miraT=Date.now()+2500;for(const[id,q]of l){const s=Date.now()-q.t;if(s>(q.m==='batch'?6e5:3e5)&&Date.now()-vistaT>45e3)llega(id,{st:'error',err:'tarda'});else if(s>2500)Native.iaMirar(id)}},500);

// Lo que Claude ve de la casa. Las cuentas solo si se permite en Ajustes
const diaT=d=>`${DN[dow(d)]} ${dShort(d)}`;
function contexto(){const t=today(),h=new Date(),yo=soy(),o=[],platos=d=>['d','c','n'].flatMap(m=>ents(d,m).filter(e=>!e.x).map(e=>`${MEALS[m].toLowerCase()}: ${e.r&&recOf(e.r)?recOf(e.r).n:e.nm}`)).join('; ');
  const dia=d=>{const x=[];for(const p of ppl('a')){const s=shifts(d,p.id);x.push(`${p.n} ${s.length?s.map(s=>`${s.n||'trabajo'} ${hm(s.a)}-${hm(s.b)}`).join(', '):vacOf(d,p.id)?'vacaciones':'libre'}`)}for(const k of ppl('k')){const b=blocksOn(d,k.id);x.push(`${k.n} ${b.length?b.map(b=>`${b.n||'Cole'} ${hm(b.A)}-${hm(b.B)} (lleva ${quienT(b.ll)}, recoge ${quienT(b.re)})`).join(', '):'sin cole'}`)}const w=warns(d);return x.join(' | ')+(w.length?' | AVISOS: '+w.join('; '):'')};
  const R=(a,b)=>{const l=[];for(let d=a;d<=b;d=addD(d,1))l.push(d);return l};
  o.push(`HOY: ${DN[dow(t)]} ${t}, ${hm(h.getHours()*60+h.getMinutes())}`,'QUIEN HABLA: '+(who(yo)?yo+' ('+nm(yo)+')':'no se sabe; si hace falta, pregúntalo'),'CALENDARIO: '+R(t,addD(t,20)).map(d=>diaT(d)+' = '+d).join('; '),
   'PERSONAS: '+S.fam.people.map(p=>`${p.id} ${p.n} (${{a:'adulto',k:'niña',c:'cuida de ellas'}[p.r]})`).join('; '),
   'HORARIOS:\n'+R(t,addD(t,14)).map(d=>d+' '+dia(d)).join('\n'),
   'CITAS: '+JSON.stringify(S.citas.filter(c=>c.y||c.d>=addD(t,-365)).map(c=>({id:c.id,texto:c.t,fecha:proxC(c),hora:c.h,hasta:c.h2,quien:quienes(c.w),lugar:c.l,nota:c.n,anual:c.y||undefined,nacio_o_empezo:c.y?c.d:undefined}))),
   'TAREAS: '+JSON.stringify([...S.tasks.filter(x=>!x.done),...S.tasks.filter(x=>x.done).slice(-25)].map(x=>({id:x.id,texto:x.t,quien:x.w==='*'?ppl('a').map(p=>p.id):x.w?[x.w]:[],fecha:x.due||'',hecha:x.done||undefined}))),
   'RUTINAS: '+JSON.stringify(S.rut.map(r=>({id:r.id,texto:r.t,cada:cadaT(r),proxima:r.next,le_toca:toca(r),turnos:quienes(r.w),hechas:(r.log||[]).slice(-6).map(x=>x.d+' '+nm(x.p))}))),
   'LISTA DE LA COMPRA: '+(S.shop.items.filter(x=>!x.done).map(x=>itName(x)+(x.ing?' ('+qShop(x.ing,x.q)+')':x.qt?' ('+x.qt+')':'')).join('; ')||'vacía'),
   'MENÚ:\n'+R(t,addD(t,14)).map(d=>platos(d)&&d+' '+platos(d)).filter(Boolean).join('\n'),'HISTORIAL:\n'+R(addD(t,-120),addD(t,-1)).map(d=>platos(d)&&d+' '+platos(d)).filter(Boolean).join('\n'),
   'VACACIONES Y DÍAS SIN COLE: '+(S.fam.hol.filter(h=>h.b>=t).map(h=>`${h.a} a ${h.b}: ${holWho(h)}${h.n?' ('+h.n+')':''}`).join('; ')||'nada apuntado'),'NO COMEN: '+(S.cfg.no||'nada apuntado'),
   'RECETAS PROPIAS: '+Object.values(S.rec).filter(r=>!S.hid.includes(r.id)).map(r=>r.n).join('; '));
  if(S.cfg.iacu)o.push('CUENTAS (euros): '+mons().map(x=>`${x.d} efectivo ${x.c} invertido ${x.i}`).join('; '));return o.join('\n\n')}

// ---------- acciones que propone Claude: se comprueban, se enseñan y solo se aplican si se aceptan
const fOk=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&iso(dt(d))===d?d:'',hOk=h=>{const m=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(h||'').trim());return m?p2(m[1])+':'+m[2]:''};
const ids=(a,r)=>[...new Set(aL(Array.isArray(a)?a:a?[a]:[],12).map(String))].filter(i=>who(i)&&(!r||who(i).r===r));
const tramos=a=>aL(a,8).filter(isO).map(x=>{const n=aS(x.nombre,40),a=hOk(x.desde),b=hOk(x.hasta);return a&&b&&a!==b&&(!n||b>a)?n&&!/^trabajo$/i.test(n)?[a,b,n]:[a,b]:null}).filter(Boolean);
const aW=q=>q.length>1&&q.length===ppl('a').length?'*':q[0]||'',MM={desayuno:'d',comida:'c',cena:'n'};
const tTx=s=>s.length?s.map(x=>`${x[2]?x[2].toLowerCase()+' ':''}de ${hm(mins(x[0]))} a ${hm(mins(x[1]))}`).join(' y '):'libre';
const hay=(l,id)=>l.find(x=>x.id===String(id));
const diaOver=d=>{const D=clone(dayOf(d));D.w=D.w||{};D.b=D.b||{};D.c=D.c||[];S.fam.over[d]=D;return D};
// Devuelve {tx: lo que se enseña, f: cómo se aplica} o null si no es válida
function accion(x){if(!isO(x))return null;const n=aS(x.texto||x.nombre,120),fs=aL(x.fechas,31).map(String).map(fOk).filter(Boolean),c=(g,tx,f)=>({g,tx,f});
 switch(x.a){
 case'compra':return n?c('Compra',`Añadir ${n}${x.cantidad?` (${aS(x.cantidad,40)})`:''}`,()=>addItem(n,aS(x.cantidad,40))):null;
 case'compra_quitar':{const i=S.shop.items.find(i=>norm(itName(i))===norm(n));return i?c('Compra','Quitar '+itName(i),()=>{const z=S.shop.items.find(y=>y.id===i.id);if(z)takeOut(z)}):null}
 case'tarea':{const q=ids(x.quien,'a'),d=fOk(x.fecha);return n?c('Tarea',`${cap(n)}${d?', '+dRel(d):''}${q.length?' ('+listY(q.map(nm))+')':''}`,()=>S.tasks.push({id:uid(),t:cap(n),w:aW(q),due:d||null,done:null})):null}
 case'tarea_hecha':case'tarea_borrar':case'tarea_cambiar':{const t=hay(S.tasks,x.id);if(!t)return null;const z=()=>hay(S.tasks,t.id);if(x.a==='tarea_hecha')return c('Tarea','Marcar como hecha: '+t.t,()=>{z().done=today()});if(x.a==='tarea_borrar')return c('Tarea','Borrar: '+t.t,()=>{S.tasks=S.tasks.filter(y=>y.id!==t.id)});
  const u={};if(x.texto)u.t=cap(n);if(x.fecha!==undefined)u.due=fOk(x.fecha)||null;if(x.quien!==undefined)u.w=aW(ids(x.quien,'a'));return Object.keys(u).length?c('Tarea',`Cambiar «${t.t}»: ${[u.t,'due'in u&&(u.due?dRel(u.due):'sin fecha'),'w'in u&&whoT(u)].filter(Boolean).join(', ')}`,()=>Object.assign(z(),u)):null}
 case'rutina':{const w=ids(x.turnos),u={dia:'d',semana:'w',mes:'m'}[norm(x.unidad||'').replace('dias','dia').replace('semanas','semana').replace('meses','mes')]||'w',k=Math.max(1,Math.min(60,Math.round(aN(x.cada))||1)),d=fOk(x.desde)||today();return n?c('Rutina',`${cap(n)}. ${cadaT({n:k,u})}, desde ${dRel(d)}${w.length?` (${listY(w.map(nm))}${w.length>1?', por turnos':''})`:''}`,()=>S.rut.push({id:uid(),t:cap(n),w,i:0,n:k,u,next:d,dm:dt(d).getDate(),log:[]})):null}
 case'rutina_hecha':case'rutina_borrar':{const r=hay(S.rut,x.id);return!r?null:x.a==='rutina_hecha'?c('Rutina','Marcar como hecha: '+r.t,()=>hechaR(hay(S.rut,r.id))):c('Rutina','Borrar: '+r.t,()=>{S.rut=S.rut.filter(y=>y.id!==r.id)})}
 case'cita':{const d=fOk(x.fecha),h=hOk(x.hora),h2=h?hOk(x.hasta):'',w=ids(x.quien),o={t:cap(n),d,h,h2:h2>h?h2:'',w,l:aS(x.lugar,80),n:aS(x.nota,200),y:!!x.anual};return n&&d?c('Cita',`${o.t}, ${diaT(d)}${h?' a las '+hm(mins(h)):''}${o.y?', cada año':''}${w.length?' ('+listY(w.map(nm))+')':''}${o.l?'. '+o.l:''}`,()=>S.citas.push({id:uid(),...o})):null}
 case'cita_borrar':case'cita_cambiar':{const z=hay(S.citas,x.id);if(!z)return null;if(x.a==='cita_borrar')return c('Cita',`Borrar: ${z.t}, ${diaT(proxC(z))}`,()=>{S.citas=S.citas.filter(y=>y.id!==z.id)});
  const u={};if(x.texto)u.t=cap(n);if(fOk(x.fecha))u.d=x.fecha;if(x.hora!==undefined)u.h=hOk(x.hora);if(x.hasta!==undefined)u.h2=hOk(x.hasta);else if(u.h!==undefined)u.h2='';if(x.quien!==undefined)u.w=ids(x.quien);if(x.lugar!==undefined)u.l=aS(x.lugar,80);if(x.nota!==undefined)u.n=aS(x.nota,200);
  return Object.keys(u).length?c('Cita',`Cambiar «${z.t}»: ${[u.t,u.d&&diaT(u.d),u.h&&'a las '+hm(mins(u.h)),u.w&&listY(u.w.map(nm)),u.l,u.n].filter(Boolean).join(', ')||'sin hora'}`,()=>Object.assign(hay(S.citas,z.id),u)):null}
 case'horario':{const p=ids(x.persona,'a')[0],s=tramos(x.tramos);if(!p||!fs.length||!Array.isArray(x.tramos)||s.length!==x.tramos.length)return null;return c('Horario',`${nm(p)}, ${listY(fs.map(diaT))}: ${tTx(s)}`,()=>fs.forEach(d=>{diaOver(d).w[p]=clone(s)}))}
 case'horario_fijo':{const p=ids(x.persona,'a')[0],s=tramos(x.tramos),ds=aL(x.dias,7).map(d=>DN.findIndex(z=>norm(z)===norm(aS(d,12)))).filter(i=>i>=0);if(!p||!ds.length||!Array.isArray(x.tramos)||s.length!==x.tramos.length)return null;return c('Horario de siempre',`${nm(p)}, todos los ${listY(ds.map(i=>DN[i]))}: ${tTx(s)}`,()=>ds.forEach(i=>{S.fam.tpl[i].w[p]=clone(s)}))}
 case'cole':{const p=ids(x.persona,'k')[0],ac=aS(x.actividad,40),a=hOk(x.desde),b=hOk(x.hasta),nad=z=>norm([].concat(z||'')[0]||'')==='nadie',ll=nad(x.lleva)?'-':ids(x.lleva).filter(i=>who(i).r!=='k')[0],re=nad(x.recoge)?'-':ids(x.recoge).filter(i=>who(i).r!=='k')[0];if(!p||!fs.length)return null;
  const busca=l=>l.find(z=>norm(z.n||'Cole')===norm(ac||'Cole'))||(!ac&&l[0]);const ok=fs.every(d=>busca((dayOf(d).b||{})[p]||[])||(a&&b&&b>a));if(!ok||!(a||b||ll||re))return null;
  return c('Niñas',`${nm(p)}, ${listY(fs.map(diaT))}, ${ac||'Cole'}: ${[a&&'entra a las '+hm(mins(a)),b&&'sale a las '+hm(mins(b)),ll&&(ll==='-'?'no hace falta llevarla':'la lleva '+nm(ll)),re&&(re==='-'?'no hace falta recogerla':'la recoge '+nm(re))].filter(Boolean).join(', ')}`,()=>fs.forEach(d=>{const D=diaOver(d),l=D.b[p]=D.b[p]||[];let z=busca(l);if(!z){z={n:ac||'Cole',a,b,ll:'',re:''};l.push(z)}const A=a||z.a,B=b||z.b;if(mins(B)>mins(A)){z.a=A;z.b=B}if(ll)z.ll=ll;if(re)z.re=re}))}
 case'dias_libres':{const l=aL(Array.isArray(x.quien)?x.quien:[x.quien],8).map(String),q=[...(l.some(z=>/^ni[nñ]/i.test(z)||(who(z)||{}).r==='k')?['k']:[]),...ids(l,'a')],a=fOk(x.desde),b=fOk(x.hasta)||a;if(!q.length||!a||b<a)return null;const h={n:aS(x.motivo,60),a,b,q};return c('Días libres',`${cap(holWho(h))}, ${a===b?diaT(a):diaT(a)+' al '+diaT(b)}${h.n?' ('+h.n+')':''}`,()=>{S.fam.hol.push({id:uid(),...h});for(const d in S.fam.over)if(d>=a&&d<=b){const o=S.fam.over[d];if(q.includes('k'))o.b={};o.w=sinTrab(o.w,q)}})}
 case'menu':{const d=fOk(x.fecha),m=MM[norm(aS(x.momento,12))],pl=cap(aS(x.plato,90));if(!d||!m||!pl)return null;const r=findRec(pl),v=ents(d,m).map(e=>e.r&&recOf(e.r)?recOf(e.r).n:e.nm);return c('Menú',`${cap(diaT(d))}, ${MEALS[m].toLowerCase()}: ${r?r.n:pl}${v.length?` (en lugar de ${listY(v)})`:''}${r?'':'. Sin receta'}`,()=>{(S.plan[d]=S.plan[d]||{})[m]=[];addEnt(d,m,r?mkEnt(r):{id:uid(),nm:pl,p:S.cfg.pers});if(m==='d')S.cfg.des=true})}
 case'menu_quitar':{const d=fOk(x.fecha),m=MM[norm(aS(x.momento,12))];return d&&m&&ents(d,m).length?c('Menú',`Quitar la ${MEALS[m].toLowerCase()} del ${diaT(d)}`.replace('la desayuno','el desayuno'),()=>{S.plan[d][m]=[]}):null}
 }return null}
// Apuntar en la compra no necesita a Claude: es inmediato y funciona sin conexión
function rapida(t){const s=t.trim().replace(/[.!]+$/,'');let m=/^(?:por favor,? )?(?:añade|añádeme|apunta|apúntame|pon|ponme|mete)\s+(.+?)\s+(?:a|en) la (?:lista(?: de la compra)?|compra)$/i.exec(s)||/^(?:hay que comprar|comprar|compra)\s+(.+)$/i.exec(s);
  if(!m||/\b(hoy|mañana|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|semana|para|si|que|cuando|receta|men[uú])\b/i.test(m[1]))return null;const l=m[1].split(/\s*,\s*(?:y\s+)?|\s+y\s+/).map(x=>x.replace(/^(el|la|los|las|un|una|unos|unas)\s+/i,'').trim()).filter(Boolean);return l.length&&l.every(x=>x.length<40)?l:null}

const RES={
 casa(o,err,q){const m={de:'c',t:'',ac:[],q:q.q,mo:q.mo,fo:q.fo};if(err){m.t=iaErr(err);m.err=err}else{const ac=aL(o.acciones,40).filter(isO),v=ac.map(x=>{const a=accion(x);return a&&{x,tx:a.tx,g:a.g,on:true}}).filter(Boolean),du=aL(o.dudas,5).map(x=>aS(x,240)).filter(Boolean);m.t=[String(o.respuesta||'').trim().slice(0,1500),...du].filter(Boolean).join('\n')||(v.length?'Esto es lo que cambiaría:':'No he sabido contestar a eso.');m.ac=v;if(v.length<ac.length)m.t+=`\n${ac.length-v.length===1?'Hay un cambio que no he podido preparar':'Hay cambios que no he podido preparar'}. Hazlo a mano o dímelo de otra forma.`}dice(m)},
 nevera(o,err,q){if(err){nev={...(nev||{}),err,x:q.x}}else nev={t:Date.now(),mo:q.mo,veo:aL(o.veo,40).map(x=>aS(x,40)).filter(Boolean),dudas:aL(o.dudas,5).map(x=>aS(x,240)).filter(Boolean),rec:aL(o.recetas,5).filter(isO).map(r=>{const z=leeIA(JSON.stringify({recetas:[r]}));return z&&z.rec[0]?{...z.rec[0],por:aS(r.porque,160),falta:aL(r.ingredientes,60).filter(i=>isO(i)&&i.falta===true).map(i=>cap(aS(i.nombre,70))).filter(Boolean)}:null}).filter(Boolean),m:q.mm};lsP(NVK,nev)},
 batch(o,err,q){const w=q.wk;if(err){batErr[w]=err;return}const ps=aL(o.pasos,24).filter(isO).map((p,i)=>({id:'p'+i,n:Math.max(0,Math.min(300,Math.round(aN(p.min)))),t:aS(p.texto,500),pl:aL(p.platos,8).map(x=>aS(x,90))})).filter(p=>p.t);if(!ps.length){batErr[w]='formato';return}
  S.batch[w]={id:uid(),d:q.d,...(q.mn?{ds:q.ds,mn:q.mn}:{}),min:ps.reduce((s,p)=>s+p.n,0),antes:aS(o.antes,400),ps,gu:aL(o.guardar,30).filter(isO).map((g,i)=>({id:'g'+i,q:aS(g.que,160),c:/cong/i.test(g.donde)?1:0,h:fOk(String(g.hasta||'')),p:aS(g.para,120)})).filter(g=>g.q),di:aL(o.diario,10).filter(isO).map((x,i)=>({id:'d'+i,d:fOk(String(x.fecha||'')),t:aS(x.texto,400)})).filter(x=>x.d&&x.t),du:aL(o.dudas,5).map(x=>aS(x,240)).filter(Boolean),ok:{}};for(const k of Object.keys(S.batch).sort().slice(0,-6))delete S.batch[k];save()}
};
const batErr={};
function dice(m){charla=[...charla,m].slice(-30);lsP(CK,charla)}
const cuerpoIA=(l,n)=>`<label class="btn sec ico" aria-label="Añadir foto o archivo">${ic('foto')}<input class="oc" type="file" multiple accept="image/*,.pdf,.docx" data-ia2="1" aria-label="Añadir foto o archivo"></label>`;
const adj=l=>l.x.f.map((f,i)=>`<span class="adj">${esc(f.nombre)}${ib('cfuera','x','Quitar '+f.nombre,{i})}</span>`).join('');
const sinIA=()=>!iaPuede()?'<p>Esto necesita la versión web de Nido.</p>':!N.on?`<p>Para hablar con Claude, la app tiene que estar sincronizada con GitHub.</p>${btn('nconf','Configurar con GitHub','pri full')}${btn('nunir','Unirme con una invitación','sec full')}`:`<p>Claude está desactivado en este móvil.</p>${btn('iacfg','Activarlo','pri full')}`;
const pens=t=>`<div class="pens"><i></i><i></i><i></i><span>${t}</span></div>`;
const EJ=['¿Quién recoge mañana?','El jueves salgo a las 8 de la tarde','Pediatra el martes a las 17:30','¿Cuándo comimos lentejas?','Faltan pañales y leche'];

// Lo que queda por comer: hoy no cuentan las comidas cuya hora ya ha pasado
const batS=d=>{const h=new Date().getHours(),t=today();return slots().filter(s=>(d>t||(d===t&&h<{d:11,c:16,n:23}[s]))&&ents(d,s).some(e=>!e.x&&recOf(e.r)))};
const batE=d=>batS(d).flatMap(s=>ents(d,s).filter(e=>!e.x&&recOf(e.r)).map(e=>({s,e})));
const batK=ds=>ds.flatMap(d=>batE(d).map(({s,e})=>[d,s,e.r,e.p].join('|')));
const batDs=l=>week(l.w).filter(d=>batS(d).length&&!(fOk(l.d.d)&&d<l.d.d));
const batBusca=w=>Object.values(cola).find(q=>q.m==='batch'&&q.wk===w);
const batchT=w=>batBusca(w)?'Preparando el batch cooking…':S.batch[w]?'Ver el batch cooking':'Batch cooking';
const batChips=l=>{const ds=batDs(l),q=week(l.w).filter(d=>batS(d).length).length-ds.length;return ds.length?`<div class="chips wrap">${ds.map(d=>chip('bd',d===today()?'Hoy, '+listY(batS(d).map(s=>MEALS[s].toLowerCase())):cap(diaT(d)),l.ds.includes(d),{v:d})).join('')}</div>${q?'<p class="hint">Los días anteriores a la fecha en que cocinas no se incluyen.</p>':''}`:'<p class="hint">Desde esa fecha no quedan platos en esta semana. Elige una fecha anterior.</p>'};
function batDias(l){const e=l.el.querySelector('#bds');if(e)e.innerHTML=batChips(l)}
// Qué ha cambiado en el menú desde que se hizo el plan (los planes antiguos no lo llevan apuntado)
function batCambio(b){if(!Array.isArray(b.mn)||!Array.isArray(b.ds))return'';const now=batK(b.ds),old=b.mn.filter(k=>{const[d,s]=k.split('|');return d>today()||(d===today()&&new Date().getHours()<{d:11,c:16,n:23}[s])}),nom=k=>{const[d,,r]=k.split('|');return(recOf(r)||{n:'un plato'}).n+' ('+DN[dow(d)]+')'},a=[...new Set(old.filter(k=>!now.includes(k)).map(nom))],n=[...new Set(now.filter(k=>!old.includes(k)).map(nom))],ra=a.filter(x=>n.includes(x)),q=a.filter(x=>!ra.includes(x)),p=n.filter(x=>!ra.includes(x));
  return[p.length&&'Ahora hay: '+p.join(', ')+'.',q.length&&'Ya no está: '+q.join(', ')+'.',ra.length&&'Cambian las raciones: '+ra.join(', ')+'.'].filter(Boolean).join(' ')}
const batMal=w=>batErr[w]?iaMal(iaErr(batErr[w]))+(['sinclave','clave'].includes(batErr[w])?`<div class="acts">${btn('iacfg','Cómo se configura','sec')}</div>`:''):'';

function casaPantallas(){
V.citas=()=>{const t=today(),l=S.citas.map(c=>({c,d:proxC(c)})).sort((a,b)=>a.d.localeCompare(b.d)||(a.c.h||'').localeCompare(b.c.h||'')),fut=l.filter(x=>x.d>=t),pas=l.filter(x=>x.d<t).reverse(),g=[];
  for(const x of fut){const n=diff(t,x.d),k=n<14?x.d:x.d.slice(0,7),e=n===0?'Hoy':n===1?'Mañana':n<14?cap(diaT(x.d)):cap(MES[dt(x.d).getMonth()])+(x.d.slice(0,4)!==t.slice(0,4)?' '+x.d.slice(0,4):'');const u=g.find(y=>y.k===k);u?u.l.push(x):g.push({k,e,l:[x],m:n>=14})}
  return head('Familia')+sgF('citas')+btn('cita',ic('plus')+'Nueva cita o fecha','pri full')+(g.map(z=>`<section class="tg"><h3>${z.e}</h3>${z.l.map(x=>(z.m?`<p class="cd">${cap(diaT(x.d))}</p>`:'')+citaRow(x.c,x.d)+warnCitas(x.d).filter(w=>w.includes('«'+x.c.t+'»')).map(w=>`<p class="hl malo av">${ic('warn')}<span>${esc(w)}</span></p>`).join('')).join('')}</section>`).join('')||`<div class="empty"><h2>No hay nada apuntado</h2><p>Médicos, reuniones del cole, cumpleaños, la ITV… Apúntalo aquí o dilo con tus palabras abajo.</p></div>`)
  +(pas.length?`<button class="more" data-a="cpas" aria-expanded="${!!ui.cpas}">${ui.cpas?'Ocultar':'Ver'} las pasadas (${pas.length})</button>${ui.cpas?`<section class="tg">${pas.slice(0,60).map(x=>`<p class="cd">${cap(diaT(x.d))}</p>`+citaRow(x.c,x.d)).join('')}</section>`:''}`:'')};
V.rutinas=()=>{const t=today(),f=S.rut.filter(r=>ui.rf==='*'||!ui.rf||toca(r)===ui.rf).sort((a,b)=>a.next.localeCompare(b.next)||a.t.localeCompare(b.t,'es')),g=[['Tocan ya',r=>r.next<=t],['Próximos 7 días',r=>r.next>t&&diff(t,r.next)<=7],['Más adelante',r=>diff(t,r.next)>7]].map(([n,q])=>[n,f.filter(q)]).filter(x=>x[1].length),su=RSUG.filter(x=>!S.rut.some(r=>norm(r.t)===norm(x[0])));
  return head('Familia')+sgF('rutinas')+`<p class="intro">Lo de la casa que vuelve siempre. Al marcarlo, pasa solo al siguiente día y al siguiente turno.</p>${btn('rut',ic('plus')+'Nueva rutina','pri full')}
  ${S.rut.length?`<div class="chips wrap">${chip('rf','Todas',!ui.rf||ui.rf==='*',{v:'*'})}${S.fam.people.filter(p=>S.rut.some(r=>quienes(r.w).includes(p.id))).map(p=>chip('rf',esc(p.n),ui.rf===p.id,{v:p.id})).join('')}</div>`:''}
  ${g.map(([n,l])=>`<section class="tg"><h3>${n}</h3>${l.map(rutRow).join('')}</section>`).join('')||(S.rut.length?'<div class="empty"><h2>No le toca nada</h2></div>':'')}
  ${su.length&&S.rut.length<6?`<h3 class="sug">Ideas para empezar</h3><div class="chips wrap">${su.map(x=>chip('rsug',x[0],false,{n:x[0]})).join('')}</div>`:''}`};
P.cita=l=>{const d=l.d,t=today();return sheet(l.id?'Editar cita':'Nueva cita o fecha',`<div class="vm"><label>Qué es<input class="in" data-b="t" value="${esc(d.t)}" placeholder="Por ejemplo: pediatra"></label></div>
  <h3>Qué día</h3><div class="chips wrap">${[[t,'Hoy'],[addD(t,1),'Mañana']].map(([v,n])=>chip('cdia',n,d.d===v,{v})).join('')}</div><label>Fecha<input class="in" type="date" data-b="d" data-r="1" value="${esc(d.d)}"></label>
  <div class="two"><label>Hora (opcional)<input class="in" type="time" data-b="h" value="${esc(d.h)}"></label><label>Hasta (opcional)<input class="in" type="time" data-b="h2" value="${esc(d.h2)}"></label></div>
  <h3>Quién va</h3><div class="chips wrap">${S.fam.people.map(p=>chip('cw',esc(p.n),d.w.includes(p.id),{v:p.id})).join('')}</div>
  <div class="vm"><label>Lugar (opcional)<input class="in" data-b="l" value="${esc(d.l)}"></label></div><label>Nota (opcional)<textarea class="in" rows="2" data-b="nota" placeholder="Por ejemplo: llevar la cartilla">${esc(d.nota)}</textarea></label>
  <label class="ck"><input type="checkbox" data-b="y"${d.y?' checked':''}>Se repite cada año, como un cumpleaños</label>${l.id?btn('cdel2','Borrar','txt bad'):''}`,btn('csave','Guardar','pri full'))};
P.rut=l=>{const d=l.d;return sheet(l.id?'Editar rutina':'Nueva rutina',`<div class="vm"><label>Qué hay que hacer<input class="in" data-b="t" value="${esc(d.t)}" placeholder="Por ejemplo: cambiar las sábanas"></label></div>
  <h3>Cada cuánto</h3><div class="step uw">${stepper('rn',d.n)}<div class="chips uu">${['d','w','m'].map(u=>chip('ru',cap(UN[u][d.n===1?0:1]),d.u===u,{v:u})).join('')}</div></div>
  <h3>Quién se encarga</h3><p class="hint">${d.w.length>1?'Por turnos: '+esc(listY(d.w.map(nm)))+'.':'Si eliges a varios, se van turnando.'}</p><div class="chips wrap">${S.fam.people.map(p=>chip('rw',esc(p.n),d.w.includes(p.id),{v:p.id})).join('')}</div>
  ${d.w.length>1?`<label>Le toca ahora a<select class="in" data-b="who">${opts(d.w.map(p=>[p,nm(p)]),d.who)}</select></label>`:''}<label>La próxima vez<input class="in" type="date" data-b="next" value="${esc(d.next)}"></label>
  ${l.id&&l.log.length?`<h3>Últimas veces</h3><p class="hint">${l.log.slice(-5).reverse().map(x=>esc(dShort(x.d)+(who(x.p)?' '+nm(x.p):''))).join(', ')}</p>`:''}${l.id?btn('rdel','Borrar rutina','txt bad'):''}`,btn('rsave','Guardar','pri full'))};
P.casa=l=>{const esp=enCola('casa');return page('Pide o pregunta',!ia2ok()?sinIA():`${charla.length?'':`<div class="empty"><h2>Dilo con tus palabras</h2><p>Te contesto o preparo el cambio. Nada se guarda sin que lo aceptes.</p></div><div class="chips wrap mid2">${EJ.map(x=>chip('cej',x,false,{t:x})).join('')}</div>`}
  <div class="ch" aria-live="polite">${charla.map((m,i)=>m.de==='y'?`<p class="yo">${esc(m.t)}${m.f?`<small>${m.f===1?'Con 1 archivo':`Con ${m.f} archivos`}</small>`:''}</p>`:`<div class="cl${m.err?' er':''}"><p>${esc(m.t).replace(/\n/g,'<br>')}</p>${m.ac&&m.ac.length?`<div class="acs">${m.ac.map((a,j)=>m.st?`<p class="${m.st==='ok'&&a.on?'':'nop'}"><small>${esc(a.g)}</small>${esc(a.tx)}</p>`:`<label class="ck"><input type="checkbox" data-k="${i}.${j}"${a.on?' checked':''}><span><small>${esc(a.g)}</small>${esc(a.tx)}</span></label>`).join('')}</div>${m.st?`<p class="st2">${m.st==='ok'?ic('check')+'Hecho':'Descartado'}</p>`:`<div class="acts">${btn('chaz','Hacerlo','pri',{i})}${btn('cno','Descartar','sec',{i})}</div>`}`:''}
   ${m.err?(['sinclave','clave'].includes(m.err)?btn('iacfg','Cómo se configura','sec'):'')+(m.q&&!m.fo?btn('cotra','Probar otra vez','txt',{i}):''):`<button class="oir" data-a="coye" data-i="${i}" aria-label="Escuchar la respuesta">${ic('altavoz')}</button>${m.mo==='haiku'&&m.q&&!m.st&&i===charla.length-1&&!esp?btn('cson','Repetir con Sonnet','txt',{i}):''}`}</div>`).join('')}
  ${esp?pens(Date.now()-esp[1].t>9000?'Un momento, sigo en ello…':'Pensando…'):''}</div>`,charla.length?btn('climpia','Vaciar','txt'):'')+(ia2ok()?`<div class="pie">${adj(l)}<div class="pl">${cuerpoIA(l)}<textarea class="in" rows="${l.x.txt.length>60?3:1}" data-b="txt" placeholder="Escribe o habla" aria-label="Qué necesitas">${esc(l.x.txt)}</textarea><button class="btn pri ico${esp?' off':''}" data-a="cenvia" aria-label="Enviar">${ic('envia')}</button></div></div>`:'')};
P.nevera=l=>{const esp=enCola('nevera'),n=nev,x=l.x;if(!ia2ok())return page('Con lo que hay en casa',sinIA());
  if(esp)return page('Con lo que hay en casa',`<div class="empty"><div class="gira" aria-hidden="true"></div><h2>Pensando qué cocinar</h2><p>Puedes salir: te avisaré cuando esté.</p></div>`);
  if(n&&n.rec&&!l.nue)return page('Con lo que hay en casa',`${n.rec.length?'':'<div class="empty"><h2>No he encontrado nada que proponer</h2></div>'}${n.dudas.map(d=>`<p class="hint">${esc(d)}</p>`).join('')}
   ${n.rec.map((r,i)=>{const m=n.m||'n';return`<section class="ed idea"><h3>${esc(r.n)}</h3><p>${esc(r.por)}</p><p class="hint">${[r.t&&r.t+' min',`${r.sv} raciones`].filter(Boolean).join(', ')}</p><p class="${r.falta.length?'fal':'todo'}">${r.falta.length?'Falta: '+esc(listY(r.falta.map(x=>x.toLowerCase()))):'Lo tienes todo'}</p>
   <details><summary>Ver receta</summary><ul class="iai">${r.ing.map(g=>`<li>${esc(g.n)}: ${esc(String(g.q).replace('.',','))} ${esc(g.u)}</li>`).join('')}</ul><ol class="iai">${r.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
   ${btn('nhoy',m==='c'?'Para comer hoy':'Para cenar hoy','pri full',{i,m})}<div class="acts">${btn('nhoy',m==='c'?'Para cenar hoy':'Para comer hoy','sec',{i,m:m==='c'?'n':'c'})}${r.falta.length?btn('nfalta','Apuntar lo que falta','sec',{i}):''}${r.ya?'':btn('nguarda','Guardar receta','sec',{i})}</div></section>`}).join('')}
   ${n.veo.length?`<p class="hint">He contado con: ${esc(listY(n.veo))}.</p>`:''}<p class="hint">Revisa tú el estado y la caducidad de los alimentos: en una foto no se ven.</p>${btn('notra',n.mo==='haiku'&&S.cfg.iamo!=='haiku'?'Pedir otras ideas, con Sonnet':'Pedir otras ideas','txt full')}${btn('nnue','Empezar con otra foto','sec full')}`);
  return page('Con lo que hay en casa',`${n&&n.err?iaMal(iaErr(n.err))+(['sinclave','clave'].includes(n.err)?btn('iacfg','Cómo se configura','sec full'):''):''}<p>Haz una foto a la nevera o a la despensa, o di qué tienes.</p><div class="two"><label class="btn pri">Hacer foto<input class="oc" type="file" accept="image/*" capture="environment" data-ia2="1"></label><label class="btn sec">Elegir fotos<input class="oc" type="file" multiple accept="image/*" data-ia2="1"></label></div>${adj(l)}
   <label>Qué tienes o qué te apetece<textarea class="in" rows="3" data-b="txt" placeholder="Por ejemplo: huevos, medio calabacín y arroz de ayer">${esc(x.txt)}</textarea></label>
   <h3>Para</h3><div class="chips wrap">${[['c','Comer'],['n','Cenar']].map(([v,t])=>chip('nm',t,x.m===v,{v})).join('')}${[[15,'15 min'],[30,'30 min'],[0,'Sin prisa']].map(([v,t])=>chip('nt',t,x.t===v,{v})).join('')}</div><div class="step"><span>Raciones</span>${stepper('np',x.p)}</div>
   <p class="hint">${S.cfg.no?'No coméis: '+esc(S.cfg.no)+'.':'Si en casa hay alergias, apúntalas en Ajustes y las tendrá en cuenta.'}</p><div class="fin">${btn('nenv','Proponer platos','pri full')}</div>`)};
P.batch=l=>{const w=l.w,b=S.batch[w],esp=batBusca(w),ds=week(w).filter(d=>batS(d).length);
  if(b&&!l.nue&&!esp){const cam=batCambio(b),h=Object.keys(b.ok||{}).filter(k=>b.ok[k]).length;return page('Batch cooking',`${batErr[w]?batMal(w)+`<p class="hint">No se ha hecho el plan nuevo. Este es el que ya tenías.</p><div class="acts">${btn('bnue','Probar otra vez','sec')}${btn('bcal','Quitar aviso','txt')}</div>`:''}${cam?`<div class="note"><p><b>El menú ha cambiado desde que se hizo este plan.</b> ${esc(cam)}</p></div>${batErr[w]?'':`<div class="acts">${btn('bnue','Hacer otro plan','sec')}</div>`}`:''}<div class="mh"><span>${cap(diaT(b.d))}</span><b>${b.min>=60?hText(b.min):b.min+' min'}</b><small>${h} de ${b.ps.length} pasos hechos</small></div>${b.antes?`<div class="note"><p>${esc(b.antes)}</p></div>`:''}${b.du.map(d=>`<p class="hint">${esc(d)}</p>`).join('')}
   <section class="tg"><h3>Cocinar</h3>${b.ps.map(p=>{const o=(b.ok||{})[p.id];return`<div class="it${o?' ok':''}"><button class="tk" data-a="bok" data-id="${p.id}" role="checkbox" aria-checked="${!!o}"><i>${ic('check')}</i><span>${esc(p.t)}<small>${[p.n&&p.n+' min',listY(p.pl)].filter(Boolean).map(esc).join('. ')}</small></span></button></div>`}).join('')}</section>
   ${b.gu.length?`<section class="tg"><h3>Guardar</h3>${b.gu.map(g=>`<div class="line"><span>${esc(g.q)}<small>${esc([g.p,g.h&&'Comer como tarde el '+diaT(g.h)].filter(Boolean).join('. '))}</small></span><em class="${g.c?'cong':''}">${g.c?'Congelador':'Nevera'}</em></div>`).join('')}</section>`:''}
   ${b.di.length?`<section class="tg"><h3>Cada día</h3>${b.di.map(x=>`<div class="line"><span><b>${cap(diaT(x.d))}</b><br>${esc(x.t)}</span></div>`).join('')}</section>`:''}
   <p class="hint">Enfría y guarda lo cocinado antes de dos horas, y el arroz antes de una. Pon la fecha en cada recipiente.</p>${btn('bnue','Hacer otro plan','txt full')}`)}
  return page('Batch cooking',!ia2ok()?sinIA():esp?`<div class="empty"><div class="gira" aria-hidden="true"></div><h2>Organizando la sesión</h2><p>Puede tardar uno o dos minutos. Puedes seguir usando la app y te aviso aquí. Si la cierras, lo tendrás al volver a abrirla.</p></div>`:`${batMal(w)}${ds.length?`<p>Cocina de una vez para varios días. Claude mira tu menú, junta lo que se repite y te dice qué guardar y dónde.</p><h3>Cuándo cocinas</h3><label>Fecha<input class="in" type="date" data-b="d" min="${today()}" max="${ds[ds.length-1]}" value="${esc(l.d.d)}"></label>
   <h3>Qué días quieres adelantar</h3><div id="bds">${batChips(l)}</div><h3>Cuánto tiempo tienes</h3><div class="chips wrap">${[[60,'1 h'],[90,'1 h 30'],[120,'2 h'],[180,'3 h']].map(([v,t])=>chip('bt',t,l.t===v,{v})).join('')}</div>${b?btn('bvue','Volver al plan que ya tenía','txt full'):''}<div class="fin">${btn('benv','Preparar el plan','pri full')}</div>`:`<div class="empty"><h2>Falta el menú</h2><p>Pon antes los platos de la semana y vuelve.</p></div>${b?btn('bvue','Volver al plan que ya tenía','sec full'):''}`}`)};
const nuevaRec=r=>{const ya=findRec(r.n);if(ya)return ya;const id='u_'+uid(),j={};for(const i of r.ing){const[k,q]=creaIng(i);j[k]=(j[k]||0)+q}return S.rec[id]={id,n:r.n,cat:r.cat,t:r.t,m:r.m,sv:r.sv,ing:Object.entries(j),s:r.s,k:null,est:true}};
const manda=(l,t,mo)=>{dice({de:'y',t,f:l?l.x.f.length:0});const h=charla.slice(-9,-1).filter(m=>!m.err).map(m=>(m.de==='y'?'PERSONA: ':'AYUDANTE: ')+m.t+(m.ac&&m.ac.length?` [propuso: ${m.ac.map(a=>a.tx).join('; ')}. ${m.st==='ok'?'Aceptado':m.st?'Descartado':'Sin decidir'}]`:'')).join('\n');pide('casa',{contexto:contexto(),texto:(h?'CONVERSACIÓN ANTERIOR:\n'+h+'\n\n':'')+'PETICIÓN: '+t,archivos:l?l.x.f:[],...(mo?{modelo:mo}:{})},{q:t,fo:l&&l.x.f.length?1:0})};
Object.assign(A,{
 pideme:()=>{open('casa',{x:{txt:'',f:[]}});despierta();abajo(topL())},
 pidevoz(){A.pideme();const e=topL().el.querySelector('textarea');if(e)dicta(e,()=>{if(topL()&&topL().k==='casa')A.cenvia()},true)},
 vlisto(){const v=voz;if(!v)return;try{v.r.stop()}catch(x){}setTimeout(()=>{if(voz===v&&v.e!=='fin')v.r.onend()},1500)},
 vcancela(){const v=voz;if(!v)return;acabaVoz();try{v.r.abort()}catch(x){}v.pon(v.origen)},
 venvia(){const v=voz;if(!v)return;acabaVoz();v.fin&&v.fin()},
 vsigue(){const v=voz,c=v&&campo(v.k);if(c)dicta(c,v.fin,true,v.origen)},
 dicta(e,b){const i=b.parentNode.querySelector('.in'),c=topL()&&topL().k==='casa';dicta(i,c?()=>{if(topL()&&topL().k==='casa')A.cenvia()}:i.dataset.s==='nt'?()=>{const f=campo(vozK(i));if(f)f.closest('form').requestSubmit()}:i.dataset.s==='ni'?()=>{const f=campo(vozK(i));if(f&&f.value.trim()){const l=f.value.split(/\s*,\s*|\s+y\s+/).map(x=>x.trim()).filter(Boolean);f.value='';act(l.length===1?l[0]+', añadido':l.length+' cosas añadidas',()=>l.forEach(x=>addItem(x)))}}:null,c)},
 cej:e=>{topL().x.txt=e.t;A.cenvia()},
 cenvia(){const l=topL(),t=l.x.txt.trim();if(enCola('casa'))return toast('Espera a que conteste');if(!t&&!l.x.f.length)return toast('Escribe o di qué necesitas');if(l.x.f.reduce((s,f)=>s+f.datos.length,0)>12e6)return toast(IAERR.pesado);
  const r=!l.x.f.length&&rapida(t);if(r){l.x.txt='';dice({de:'y',t});dice({de:'c',t:`Apuntado en la compra: ${listY(r)}.`});act('Añadido a la compra',()=>r.forEach(x=>addItem(x)))}else{manda(l,t||'Mira lo que te mando y dime qué habría que apuntar');l.x={txt:'',f:[]};paint(l)}abajo(l)},
 cotra:e=>{if(enCola('casa'))return;const m=charla[+e.i];if(!m)return;charla.splice(+e.i,1);const y=charla.map(x=>x.de).lastIndexOf('y');if(y>=0&&charla[y].t===m.q)charla.splice(y,1);manda(null,m.q);repinta('casa')},
 cson(e){if(enCola('casa'))return;const m=charla[+e.i];if(!m)return;if(m.fo)return toast('Vuelve a añadir la foto y envíalo');charla.splice(+e.i,1);const y=charla.map(x=>x.de).lastIndexOf('y');if(y>=0)charla.splice(y,1);manda(null,m.q,'sonnet');repinta('casa')},
 chaz(e){const m=charla[+e.i],l=m.ac.filter(a=>a.on);if(!l.length)return toast('No hay nada marcado');let mal=0;act(l.length===1?'Cambio hecho':l.length+' cambios hechos',()=>{for(const a of l){const z=accion(a.x);if(z)z.f();else{a.on=false;mal++}}});m.st='ok';lsP(CK,charla);repinta('casa');if(mal)toast(mal===1?'Un cambio ya no se podía hacer':mal+' cambios ya no se podían hacer')},
 cno(e){charla[+e.i].st='no';lsP(CK,charla);repinta('casa')},coye:e=>lee(charla[+e.i].t+(charla[+e.i].ac||[]).map(a=>'. '+a.tx).join('')),climpia(){calla();charla=[];lsP(CK,null);paint(topL())},cfuera:e=>{topL().x.f.splice(+e.i,1);paint(topL())},
 cpas:()=>{ui.cpas=!ui.cpas;render()},cita:e=>{const c=S.citas.find(x=>x.id===e.id);open('cita',{id:c&&c.id,d:c?{t:c.t,d:c.d,h:c.h||'',h2:c.h2||'',w:[...c.w||[]],l:c.l||'',nota:c.n||'',y:!!c.y}:{t:'',d:e.d||'',h:'',h2:'',w:[],l:'',nota:'',y:false}})},
 cdia:e=>{topL().d.d=e.v;paint(topL())},cw:e=>{const w=topL().d.w,i=w.indexOf(e.v);i<0?w.push(e.v):w.splice(i,1);paint(topL())},
 csave(){const l=topL(),d=l.d;if(!d.t.trim())return toast('Escribe qué es');if(!fOk(d.d))return toast('Elige el día');if(d.h2&&!d.h)return toast('Falta la hora de inicio');if(d.h2&&d.h2<=d.h)return toast('La hora final es anterior a la inicial');const o={t:d.t.trim(),d:d.d,h:d.h,h2:d.h2,w:d.w,l:d.l.trim(),n:d.nota.trim(),y:d.y};close();act('Cita guardada',()=>{const c=S.citas.find(x=>x.id===l.id);c?Object.assign(c,o):S.citas.push({id:uid(),...o})})},
 cdel2(){const id=topL().id;close();act('Cita borrada',()=>S.citas=S.citas.filter(x=>x.id!==id))},
 rf:e=>{ui.rf=e.v;render()},rut:e=>{const r=S.rut.find(x=>x.id===e.id);open('rut',{id:r&&r.id,log:r?r.log||[]:[],d:r?{t:r.t,n:r.n,u:r.u,w:quienes(r.w),who:toca(r),next:r.next}:{t:e.n||'',n:+e.c||1,u:e.u||'w',w:[],who:'',next:today()}})},
 rsug:e=>{const x=RSUG.find(x=>x[0]===e.n);A.rut({n:x[0],c:x[1],u:x[2]})},
 rn:e=>{const d=topL().d;d.n=Math.max(1,Math.min(60,d.n+ +e.n));paint(topL())},ru:e=>{topL().d.u=e.v;paint(topL())},rw:e=>{const d=topL().d,i=d.w.indexOf(e.v);i<0?d.w.push(e.v):d.w.splice(i,1);if(!d.w.includes(d.who))d.who=d.w[0]||'';paint(topL())},
 rsave(){const l=topL(),d=l.d;if(!d.t.trim())return toast('Escribe qué hay que hacer');if(!fOk(d.next))return toast('Elige cuándo toca la próxima vez');const o={t:d.t.trim(),n:d.n,u:d.u,w:[...d.w],i:Math.max(0,d.w.indexOf(d.who)),next:d.next,dm:dt(d.next).getDate()};close();act('Rutina guardada',()=>{const r=S.rut.find(x=>x.id===l.id);if(r){if(r.next===o.next&&r.u==='m')o.dm=r.dm||o.dm;Object.assign(r,o)}else S.rut.push({id:uid(),...o,log:[]})})},
 rdel(){const id=topL().id;close();act('Rutina borrada',()=>S.rut=S.rut.filter(x=>x.id!==id))},
 rhecha(e){const r=S.rut.find(x=>x.id===e.id);if(Native)Native.buzz();let n;const b=JSON.stringify(S);hechaR(r);n=r.next;commit();toast(`Hecha. Vuelve a tocar ${dRel(n)}${quienes(r.w).length>1?', a '+nm(toca(r)):''}`,undoTo(b))},
 nevera(){const h=new Date().getHours();open('nevera',{x:{txt:'',f:[],m:h<15?'c':'n',t:30,p:S.cfg.pers}});despierta()},
 nm:e=>{topL().x.m=e.v;paint(topL())},nt:e=>{topL().x.t=+e.v;paint(topL())},np:e=>{const x=topL().x;x.p=clampP(x.p+ +e.n);paint(topL())},nnue:()=>{const l=topL();l.nue=true;paint(l);l.el.querySelector('.body').scrollTop=0;despierta()},
 nenv(){const l=topL(),x=l.x;if(!x.f.length&&!x.txt.trim())return toast('Haz una foto o di qué tienes');if(x.f.reduce((s,f)=>s+f.datos.length,0)>12e6)return toast(IAERR.pesado);const t=`LO QUE HAY O LO QUE PIDEN: ${x.txt.trim()||'(está en las fotos)'}\nMOMENTO: ${x.m==='c'?'comida':'cena'}\nTIEMPO MÁXIMO: ${x.t?x.t+' minutos':'sin límite'}\nRACIONES: ${x.p}\nNO COMEN: ${S.cfg.no||'nada apuntado'}`;nev=null;lsP(NVK,null);l.nue=false;pide('nevera',{texto:t,archivos:x.f},{mm:x.m,x:{t}});paint(l)},
 notra(){const n=nev;pide('nevera',{texto:`LO QUE HAY: ${n.veo.join(', ')}\nMOMENTO: ${n.m==='c'?'comida':'cena'}\nRACIONES: ${(n.rec[0]||{}).sv||S.cfg.pers}\nNO COMEN: ${S.cfg.no||'nada apuntado'}\nYA PROPUESTAS, NO LAS REPITAS: ${n.rec.map(r=>r.n).join('; ')}`,...(n.mo==='haiku'&&S.cfg.iamo!=='haiku'?{modelo:'sonnet'}:{})},{mm:n.m});paint(topL())},
 nhoy(e){const r=nev.rec[+e.i],t=today(),hab=ents(t,e.m).length;closeAll();act(`${r.n}, para ${e.m==='c'?'comer':'cenar'} hoy${hab?'. Sustituye a lo que había':''}`,()=>{const z=nuevaRec(r);(S.plan[t]=S.plan[t]||{})[e.m]=[];addEnt(t,e.m,{...mkEnt(z),p:r.sv});ui.tab='hoy'})},
 nfalta(e){const r=nev.rec[+e.i];act('Apuntado en la compra',()=>r.falta.forEach(x=>addItem(x)))},nguarda(e){const r=nev.rec[+e.i];act('Receta guardada en las vuestras',()=>nuevaRec(r));r.ya=true;lsP(NVK,nev);paint(topL())},
 batch(e){const w=e.w||ui.wk,t=today(),ds=week(w).filter(d=>batS(d).length);open('batch',{w,ds:ds.filter(d=>dow(d)<5).length?ds.filter(d=>dow(d)<5):ds,t:120,d:{d:w>t?addD(w,-1):t}});if(!S.batch[w]&&ds.length)despierta()},
 bcal:()=>{delete batErr[topL().w];paint(topL())},bvue:()=>{const l=topL();l.nue=false;delete batErr[l.w];render();l.el.querySelector('.body').scrollTop=0},
 bnue:()=>{const l=topL();delete batErr[l.w];l.nue=true;paint(l);l.el.querySelector('.body').scrollTop=0},bd:e=>{const l=topL(),i=l.ds.indexOf(e.v);i<0?l.ds.push(e.v):l.ds.splice(i,1);paint(l)},bt:e=>{topL().t=+e.v;paint(topL())},
 bok:e=>{const b=S.batch[topL().w];b.ok=b.ok||{};b.ok[e.id]=!b.ok[e.id];if(Native)Native.buzz();commit()},
 benv(){const l=topL(),ok=batDs(l),ds=l.ds.filter(d=>ok.includes(d)).sort();if(!fOk(l.d.d)||l.d.d<today())return toast('Elige qué día cocinas');if(!ds.length)return toast('Elige al menos un día');
  const R={},mn=ds.map(d=>`${diaT(d)} (${d}): ${batE(d).map(({s,e:x})=>{const r=recOf(x.r);(R[r.id]=R[r.id]||{r,p:0}).p+=x.p;return`${MEALS[s].toLowerCase()}: ${r.n} (${x.p} raciones)`}).join('; ')}`).join('\n');
  pide('batch',{contexto:`SESIÓN: ${diaT(l.d.d)} (${l.d.d})\nTIEMPO MÁXIMO: ${l.t} minutos\nNO COMEN: ${S.cfg.no||'nada apuntado'}\n\nMENÚ:\n${mn}\n\nRECETAS (cantidades totales):\n${Object.values(R).map(({r,p})=>`${r.n}, ${p} raciones, ${r.t} min. ${r.ing.map(([i,q])=>{const z=qCook(i,q*p/(r.sv||4));return ingOf(i).n+(z?' '+z:'')}).join(', ')}. Pasos: ${r.s.join(' ')}`).join('\n\n')}`,texto:'Prepara la sesión.'},{wk:l.w,d:l.d.d,ds,mn:batK(ds)});delete batErr[l.w];l.nue=false;paint(l)},
 iacu:()=>{S.cfg.iacu=!S.cfg.iacu;commit()},soy:e=>{lsS('encasa.soy',e.v);render()},iamo:e=>{S.cfg.iamo=e.v;commit()}
});
document.addEventListener('change',async ev=>{const e=ev.target;if(e.dataset&&e.dataset.k){const[i,j]=e.dataset.k.split('.');charla[i].ac[j].on=e.checked;lsP(CK,charla);return}if(!e.dataset||!e.dataset.ia2)return;const l=topL(),fs=[...e.files];e.value='';if(l&&l.x)await iaMete(l,fs)})}
// Barra fija: pedir o preguntar desde cualquier pantalla
const barra=()=>`<button data-a="pideme">${enCola('casa')?'Claude está pensando…':'Pide o pregunta lo que sea'}</button><button class="mic2" data-a="pidevoz" aria-label="Hablar">${ic('mic')}</button>`;
const hoyCitas=()=>{const t=today(),a=citasEn(t),b=citasEn(addD(t,1)),r=rutHoy();return`${a.length||b.length?`<section class="hs">${secH('Citas','tab',{t:'citas'})}${a.map(c=>citaRow(c,t)).join('')}${b.length?`<h3>Mañana</h3>${b.map(c=>citaRow(c,addD(t,1))).join('')}`:''}</section>`:''}`};
const hoyRut=()=>{const r=rutHoy();return r.length?`<section class="hs">${secH('Rutinas de casa','tab',{t:'rutinas'})}<p class="hl"><span>${r.length===1?'Toca una':`Tocan ${r.length}`}: ${esc(listY(r.slice(0,4).map(x=>x.t.toLowerCase())))}${r.length>4?' y más':''}</span></p></section>`:''};
const hoyBatch=()=>{const t=today(),b=S.batch[monday(t)],n=S.batch[addD(monday(t),7)],x=b&&b.di.find(z=>z.d===t),s=[[b,monday(t)],[n,addD(monday(t),7)]].find(z=>z[0]&&z[0].d===t);return(s?`<div class="note"><p>Hoy toca batch cooking.</p>${btn('batch','Ver el plan','sec',{w:s[1]})}</div>`:'')+(x?`<p class="hint">${esc(x.t)}</p>`:'')};
