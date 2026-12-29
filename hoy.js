'use strict';
// Pantalla de inicio: lo que hace falta saber hoy
const secH=(t,a,d={})=>`<button class="sh" data-a="${a}"${at(d)}><h2>${t}</h2>${ic('r')}</button>`;
const kidsDay=d=>runRows(d)||'<p class="hl"><span>Sin cole</span></p>';
const faltan=()=>S.cfg.gx?[]:S.fam.people.filter(p=>p.r!=='c'&&S.fam.tpl.every(t=>!((p.r==='k'?t.b:t.w)[p.id]||[]).length));
const guia=()=>{const f=faltan();return f.length?`<section class="tg"><h3>Horarios que faltan</h3>${f.map(p=>`<button class="line" data-a="pon" data-p="${esc(p.id)}"><span><i class="pd" style="background:${colOf(p.id)}"></i>${esc(p.n)}</span><em class="go">${p.r==='k'?'Poner cole':'Poner trabajo'}</em></button>`).join('')}${btn('gx','No hace falta, ocultar','txt')}</section>`:''};
function hoyPantallas(){
V.hoy=()=>{const t=today(),tm=addD(t,1),ws=famEmpty()?[]:avisosD(t),wm=famEmpty()?[]:avisosD(tm),pend=S.shop.items.filter(x=>!x.done).length,nx=addD(monday(t),7);
  const tk=S.tasks.filter(x=>!x.done).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')),near=tk.filter(x=>x.due&&x.due<=addD(t,1)),show=(near.length?near:tk).slice(0,4);
  const lm=mons().pop(),vac=!week(nx).some(d=>slots().some(s=>ents(d,s).length));
  const ninas=`<section class="hs">${secH('Las niñas','tab',{t:'familia'})}${famEmpty()?`<p class="hl"><span>Pon los horarios y aquí verás quién las lleva y quién las recoge.</span></p>${btn('tab','Poner horarios','sec',{t:'familia'})}`:kidsDay(t)+`<h3>Mañana</h3>`+kidsDay(tm)+(wm.length?`<p class="hl malo">${ic('warn')}<span>${esc(wm[0])}${wm.length>1?` (y ${wm.length-1} más)`:''}</span></p>`:'')}</section>`;
  return head('Hoy')+avisoNube()+(window.avisoInstalar?avisoInstalar():'')+(window.avisoIA?avisoIA():'')+`<p class="fecha">${cap(DN[dow(t)])}, ${dt(t).getDate()} de ${MES[dt(t).getMonth()]}</p>
  ${ws.length?`<div class="note bad">${ic('warn')}<ul>${ws.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
  ${famEmpty()?'':ninas}<section class="hs">${secH('Para comer','tab',{t:'menu'})}${slots().map(s=>{const e=ents(t,s);return e.length?e.map((x,i)=>{const r=x.r&&recOf(x.r);return`<button class="he${x.x?' no':''}" data-a="${r?'rec':'ent'}" ${r?`data-id="${esc(r.id)}" data-p="${+x.p||4}"`:`data-d="${t}" data-m="${s}" data-i="${i}"`}>${r?plate(r):'<i class="dot"></i>'}<span><small>${MEALS[s]}</small>${esc(r?r.n:x.nm)}</span></button>`}).join(''):`<button class="he" data-a="pick" data-d="${t}" data-m="${s}"><i class="hueco">${ic('plus')}</i><span><small>${MEALS[s]}</small><em class="go">Elegir plato</em></span></button>`}).join('')}
  ${hoyBatch()}${btn('nevera','Cocinar con lo que hay','txt')}
  ${dow(t)>=4&&vac?`<div class="note"><p>La semana que viene aún no tiene menú.</p>${btn('prepara','Prepararlo','sec')}</div>`:''}</section>
  ${hoyCitas()}${hoyRut()}${hoyRegla()}${diarioHoy()}<section class="hs">${secH('Compra','tab',{t:'compra'})}<p class="hl"><span>${pend?`${pend===1?'Queda 1 cosa':`Quedan ${pend} cosas`} por comprar`:'No hay nada pendiente'}</span></p><form class="addf" data-f="item"><input class="in" id="ni" data-s="ni" placeholder="¿Qué falta en casa?" aria-label="Añadir a la compra" autocomplete="off" enterkeyhint="done"><button class="btn pri" aria-label="Añadir">${ic('plus')}</button></form></section>
  <section class="hs">${secH('Tareas','tab',{t:'tareas'})}${show.map(tRow).join('')||'<p class="hl"><span>Nada pendiente</span></p>'}${tk.length>show.length?`<p class="hl"><span>Y ${tk.length-show.length} más</span></p>`:''}${btn('task',ic('plus')+'Nueva tarea','txt')}</section>
  ${famEmpty()?ninas:''}${lm&&diff(lm.d,t)>30?`<div class="note"><p>Hace ${diff(lm.d,t)} días que no apuntáis las cuentas.</p>${btn('mon','Apuntar','sec')}</div>`:''}`};
// Cambiar quién lleva o recoge sin pasar por el horario completo
const bloque=(o,l,k)=>((o.b||{})[k]||[]).find(b=>(b.n||'')===l.n&&b.a===l.ha&&b.b===l.hb);
const otra=l=>{const o=(dayOf(l.d).b||{})[l.ks[0]]||[],b=bloque(dayOf(l.d),l,l.ks[0]);return b&&vecino(o,b,l.f)};
P.quien=l=>{const v=otra(l),t=mins(l.f==='ll'?l.ha:l.hb),n=DN[dow(l.d)],fijo=l.ks.every(k=>bloque(S.fam.tpl[dow(l.d)],l,k));
  return sheet(`¿Quién ${l.f==='ll'?'lleva':'recoge'} a ${listY(l.ks.map(nm))}?`,`<p class="hint">${cap(n)} ${dShort(l.d)}, a las ${hm(t)}</p><div class="qs" role="radiogroup">${S.fam.people.filter(p=>p.r!=='k').map(p=>{const w=choca(l.d,p.id,l.f,t);return`<button data-a="qp" data-v="${esc(p.id)}" role="radio" aria-checked="${l.p===p.id}" class="${l.p===p.id?'on':''}"><i style="background:${colOf(p.id)}"></i><span><b>${esc(p.n)}</b><small class="${w?'no':''}">${w?`${esc(cap(porque(w,p.v)))} hasta las ${hm(w[1])}`:p.r==='c'?'Ayuda con ellas':'Puede'}</small></span>${l.p===p.id?ic('check'):''}</button>`}).join('')}<button data-a="qp" data-v="-" role="radio" aria-checked="${l.p==='-'}" class="${l.p==='-'?'on':''}"><i style="background:var(--mut)"></i><span><b>${v?`${l.ks.length>1?'Van directas':'Va directa'} ${l.f==='ll'?'desde':'a'} ${esc(v.n||'Cole')}`:'No hace falta'}</b><small>${v?`Sin recoger ni llevar entre medias`:`${l.ks.length>1?'Van solas':'Va sola'}, en ruta o con otra familia`}</small></span>${l.p==='-'?ic('check'):''}</button></div>`,
   `<div class="${fijo?'two':''}">${btn('qok',`Solo este ${n}`,'pri'+(fijo?'':' full'),{sc:'one'})}${fijo?btn('qok',`Todos los ${plD(l.d)}`,'sec',{sc:'tpl'}):''}</div>`)};
Object.assign(A,{
cual:e=>{const p=e.p;if(who(p)&&faltan().some(x=>x.id===p))return A.pon({p});A.editday({d:e.d,only:p})},
quien:e=>{const ks=e.k.split(','),l={d:e.d,ks,n:e.n,ha:e.ha,hb:e.hb,f:e.f},b=bloque(dayOf(e.d),l,ks[0]);open('quien',{...l,p:b&&(b[e.f]==='-'||who(b[e.f]))?b[e.f]:''})},qp:e=>{topL().p=e.v;paint(topL())},
qok(e){const l=topL(),tpl=e.sc==='tpl',n=DN[dow(l.d)];if(!l.p)return toast('Elige a una persona');close();act(`${l.p==='-'?otra(l)?'Va directa':'No hace falta':nm(l.p)}, ${tpl?'todos los '+plD(l.d):`solo este ${n}`}`,()=>{const pon=o=>l.ks.forEach(k=>{const b=bloque(o,l,k);if(!b)return;const era=b[l.f],v=vecino(o.b[k],b,l.f),g=l.f==='ll'?'re':'ll';b[l.f]=l.p;if(v&&(l.p==='-'||(era==='-'&&v[g]==='-')))v[g]=l.p});if(tpl){pon(S.fam.tpl[dow(l.d)]);if(S.fam.over[l.d])pon(S.fam.over[l.d])}else pon(diaOver(l.d))})},
pon(e){const k=who(e.p).r==='k';A.editday({d:monday(ui.fday),sc:'tpl',only:e.p,nuevo:1});k?A.badd({p:e.p}):A.wadd({p:e.p})},
gx:()=>act('Oculto. Toca a una persona para poner su horario',()=>S.cfg.gx=true),
prepara(){ui.wk=addD(monday(today()),7);ui.tab='menu';render();$('#main').scrollTop=0}})}
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
