'use strict';
// Pantalla de inicio: lo que hace falta saber hoy
const secH=(t,a,d={})=>`<button class="sh" data-a="${a}"${at(d)}><h2>${t}</h2>${ic('r')}</button>`;
function kidsDay(d){const g=[];for(const k of ppl('k')){const b=blocksOn(d,k.id),z=JSON.stringify(b),f=g.find(x=>x.z===z);f?f.k.push(k.n):g.push({z,b,k:[k.n]})}
  return g.map(({b,k})=>{const la=k.length>1?'Las':'La';return`<p class="hl"><b>${esc(listY(k))}</b>${b.length?b.map(x=>`<span>${esc(x.n||'Cole')} de ${hm(x.A)} a ${hm(x.B)}</span><span class="ll">${la} lleva <b>${who(x.ll)?esc(nm(x.ll)):'(sin decidir)'}</b> y ${la.toLowerCase()} recoge <b>${who(x.re)?esc(nm(x.re)):'(sin decidir)'}</b></span>`).join(''):'<span>Sin cole</span>'}</p>`}).join('')}
const faltan=()=>S.cfg.gx?[]:S.fam.people.filter(p=>p.r!=='c'&&S.fam.tpl.every(t=>!((p.r==='k'?t.b:t.w)[p.id]||[]).length));
const guia=()=>{const f=faltan();return f.length?`<section class="tg"><h3>Horarios que faltan</h3>${f.map(p=>`<button class="line" data-a="pon" data-p="${esc(p.id)}"><span><i class="pd" style="background:${colOf(p.id)}"></i>${esc(p.n)}</span><em class="go">${p.r==='k'?'Poner cole':'Poner trabajo'}</em></button>`).join('')}${btn('gx','No hace falta, ocultar','txt')}</section>`:''};
function hoyPantallas(){
V.hoy=()=>{const t=today(),tm=addD(t,1),ws=famEmpty()?[]:warns(t),wm=famEmpty()?[]:warns(tm),pend=S.shop.items.filter(x=>!x.done).length,nx=addD(monday(t),7);
  const tk=S.tasks.filter(x=>!x.done).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')),near=tk.filter(x=>x.due&&x.due<=addD(t,1)),show=(near.length?near:tk).slice(0,4);
  const lm=mons().pop(),vac=!week(nx).some(d=>slots().some(s=>ents(d,s).length));
  return head('Hoy')+(window.avisoInstalar?avisoInstalar():'')+(window.avisoIA?avisoIA():'')+`<p class="fecha">${cap(DN[dow(t)])}, ${dt(t).getDate()} de ${MES[dt(t).getMonth()]}</p>
  ${ws.length?`<div class="note bad">${ic('warn')}<ul>${ws.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
  <section class="hs">${secH('Para comer','tab',{t:'menu'})}${slots().map(s=>{const e=ents(t,s);return e.length?e.map((x,i)=>{const r=x.r&&recOf(x.r);return`<button class="he${x.x?' no':''}" data-a="${r?'rec':'ent'}" ${r?`data-id="${esc(r.id)}" data-p="${+x.p||4}"`:`data-d="${t}" data-m="${s}" data-i="${i}"`}>${r?plate(r):'<i class="dot"></i>'}<span><small>${MEALS[s]}</small>${esc(r?r.n:x.nm)}</span></button>`}).join(''):`<button class="he" data-a="pick" data-d="${t}" data-m="${s}"><i class="hueco">${ic('plus')}</i><span><small>${MEALS[s]}</small><em class="go">Elegir plato</em></span></button>`}).join('')}
  ${hoyBatch()}${btn('nevera','Cocinar con lo que hay','txt')}
  ${dow(t)>=4&&vac?`<div class="note"><p>La semana que viene aún no tiene menú.</p>${btn('prepara','Prepararlo','sec')}</div>`:''}</section>
  ${hoyCitas()}${hoyRut()}${diarioHoy()}<section class="hs">${secH('Compra','tab',{t:'compra'})}<p class="hl"><span>${pend?`${pend===1?'Queda 1 cosa':`Quedan ${pend} cosas`} por comprar`:'No hay nada pendiente'}</span></p><form class="addf" data-f="item"><input class="in" id="ni" data-s="ni" placeholder="¿Qué falta en casa?" aria-label="Añadir a la compra" autocomplete="off" enterkeyhint="done"><button class="btn pri" aria-label="Añadir">${ic('plus')}</button></form></section>
  <section class="hs">${secH('Las niñas','tab',{t:'familia'})}${famEmpty()?`<p class="hl"><span>Pon los horarios y aquí verás quién las lleva y quién las recoge.</span></p>${btn('tab','Poner horarios','sec',{t:'familia'})}`:kidsDay(t)+`<h3>Mañana</h3>`+kidsDay(tm)+(wm.length?`<p class="hl malo">${ic('warn')}<span>${esc(wm[0])}${wm.length>1?` (y ${wm.length-1} más)`:''}</span></p>`:'')}</section>
  <section class="hs">${secH('Tareas','tab',{t:'tareas'})}${show.map(tRow).join('')||'<p class="hl"><span>Nada pendiente</span></p>'}${tk.length>show.length?`<p class="hl"><span>Y ${tk.length-show.length} más</span></p>`:''}${btn('task',ic('plus')+'Nueva tarea','txt')}</section>
  ${lm&&diff(lm.d,t)>30?`<div class="note"><p>Hace ${diff(lm.d,t)} días que no apuntáis las cuentas.</p>${btn('mon','Apuntar','sec')}</div>`:''}`};
// Al tocar a una persona: primero se elige si es solo ese día o siempre
P.cual=l=>{const p=who(l.p),n=DN[dow(l.d)];return sheet(p?'Cambiar a '+p.n:'Fijar quién está con ellas',`${btn('edone',`Solo este ${n}, ${dShort(l.d)}`,'pri full')}${btn('edtpl',`Todos los ${plD(l.d)}`,'sec full')}${p?btn('versem','Ver su semana','txt',{v:p.id}):''}`)};
Object.assign(A,{
cual:e=>{const p=e.p;if(who(p)&&faltan().some(x=>x.id===p))return A.pon({p});open('cual',{p,d:e.d})},
edone(){const l=topL();close();A.editday({d:l.d,sc:'one',only:l.p})},edtpl(){const l=topL();close();A.editday({d:l.d,sc:'tpl',only:l.p})},
versem(e){close();ui.fv=e.v;render();$('#main').scrollTop=0},
pon(e){const k=who(e.p).r==='k';A.editday({d:monday(ui.fday),sc:'tpl',only:e.p,nuevo:1});k?A.badd({p:e.p}):A.wadd({p:e.p})},
gx:()=>act('Oculto. Toca a una persona para poner su horario',()=>S.cfg.gx=true),
prepara(){ui.wk=addD(monday(today()),7);ui.tab='menu';render();$('#main').scrollTop=0}})}
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
