'use strict';
// Regla: la ven y la apuntan los dos móviles. No se envía a Claude.
// S.reg = [{id,p:persona,a:primer día,b:último día o '',n:detalles}]
const regQ=()=>{const a=ppl('a');return(a.find(p=>p.id==='a2')||a[1]||a[0]||{}).id||''};
const regs=()=>S.reg.filter(x=>x.a).sort((x,y)=>y.a.localeCompare(x.a)); // la más reciente, primero
const regAb=()=>regs().find(x=>!x.b);
const regT=()=>{const u=regs()[0],p=(u&&who(u.p)?u.p:regQ());return'Regla'+(who(p)?' de '+nm(p):'')};
const nDias=n=>n===1?'1 día':n+' días';
const regEstado=()=>{const o=regAb(),u=regs()[0];return o?[`Día ${diff(o.a,today())+1}`,`Empezó ${dRel(o.a)}`]:u?[`Terminó ${dRel(u.b)}`,`La última empezó el ${dShort(u.a)}`]:['Nada apuntado','']};
const regBtns=()=>{const o=regAb();return`<div class="two">${o?btn('regfin','Ha terminado hoy','pri')+btn('reg','Detalles u otro día','sec',{id:o.id}):btn('regini','Ha empezado hoy','pri')+btn('reg','Fue otro día','sec')}</div>`};
const hoyRegla=()=>{if(!regs().length)return'';const[t,s]=regEstado();return`<section class="hs">${secH(esc(regT()),'regla')}<p class="hl"><b>${t}</b><span>${s}</span></p>${regBtns()}</section>`};
// Primer día ya ocupado por otra, o una anterior sin cerrar
function regChoca(d,id){for(const x of S.reg){if(x.id===id||!x.a)continue;if(!x.b&&x.a<=d.a)return`La del ${dShort(x.a)} sigue sin final. Ponle antes cuándo terminó`;if(x.a<=(d.b||'9999')&&d.a<=(x.b||'9999'))return d.b||d.a>=x.a?`Coincide con la del ${dShort(x.a)}. Revisa las fechas`:`Pon cuándo terminó: hay otra después, el ${dShort(x.a)}`}return''}
// Si los dos móviles apuntan el mismo comienzo, el id coincide y queda una sola
const regNueva=(a,b,n)=>{const id='r_'+a;S.reg.push({id:S.reg.some(x=>x.id===id)?uid():id,p:regQ(),a,b,n})};
function reglaPantallas(){
P.regla=()=>{const l=regs(),[t,s]=regEstado();return page(regT(),`<section class="mbox"><div class="mh"><b>${t}</b>${s?`<span>${s}</span>`:''}</div>${regBtns()}</section>
  ${l.length?`<section class="tg"><h3>Lo apuntado</h3>${l.map((x,i)=>{const an=l[i+1];return`<button class="line" data-a="reg" data-id="${esc(x.id)}"><span>${x.b?`${dY(x.a)} al ${dY(x.b)}`:`Desde el ${dY(x.a)}`}${an?`<small>${nDias(diff(an.a,x.a))} desde que empezó la anterior</small>`:''}${x.n?`<small class="rn">${esc(x.n)}</small>`:''}</span><em>${x.b?nDias(diff(x.a,x.b)+1):'Sin final'}</em></button>`}).join('')}</section><p class="hint">Toca una para cambiar las fechas, añadir detalles o borrarla.</p>`:''}`)};
P.reg=l=>{const d=l.d,t=today();return sheet(l.id?'Cambiar lo apuntado':'Apuntar regla',`<div class="two"><label>Empezó<input class="in" type="date" max="${t}" data-b="a" value="${esc(d.a)}"></label><label>Terminó<input class="in" type="date" max="${t}" data-b="b" value="${esc(d.b)}"></label></div><p class="hint">Si aún no ha terminado, deja vacía la segunda fecha.</p>
  <label>Detalles (opcional)<textarea class="in" rows="4" data-b="nota" placeholder="Lo que queráis recordar">${esc(d.nota)}</textarea></label>${l.id?btn('regdel','Borrar','txt bad'):''}`,btn('regsave','Guardar','pri full'))};
Object.assign(A,{
regla:()=>open('regla'),
reg:e=>{const x=e.id&&S.reg.find(x=>x.id===e.id);open('reg',{id:x&&x.id,d:x?{a:x.a,b:x.b||'',nota:x.n||''}:{a:'',b:'',nota:''}})},
regini(){const a=today(),m=regChoca({a,b:''});if(m)return toast(m);act('Apuntado: ha empezado hoy',()=>regNueva(a,'',''))},
regfin(){const o=regAb();if(o)act('Apuntado: ha terminado hoy',()=>{S.reg.find(x=>x.id===o.id).b=today()})},
regsave(){const l=topL(),d=l.d,t=today();if(!d.a)return toast('Elige qué día empezó');if(d.a>t||d.b>t)return toast('La fecha no puede ser futura');if(d.b&&d.b<d.a)return toast('El final es anterior al comienzo');const m=regChoca(d,l.id);if(m)return toast(m);
  const n=d.nota.trim();close();act('Regla guardada',()=>{const x=S.reg.find(x=>x.id===l.id);x?Object.assign(x,{a:d.a,b:d.b,n}):regNueva(d.a,d.b,n)})},
regdel(){const id=topL().id;close();act('Borrado',()=>S.reg=S.reg.filter(x=>x.id!==id))}})}
