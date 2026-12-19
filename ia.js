'use strict';
// Recibe lo que prepara el ayudante de Claude (recetas y menú) y lo guarda tras revisarlo
const IAURL='https://claude.ai/artifact/JScPDnUfTW5xpDAvBwmmUk';
const aS=(x,n)=>String(x==null||typeof x==='object'?'':x).replace(/\s+/g,' ').trim().slice(0,n),aN=x=>{const n=typeof x==='number'?x:parseFloat(String(x).replace(',','.'));return Number.isFinite(n)?n:0},aL=(x,n)=>Array.isArray(x)?x.filter(y=>y!=null).slice(0,n):[];
const nsg=s=>norm(s).split(' ').map(w=>w.length>4?w.replace(/([lrndj])es$/,'$1').replace(/s$/,''):w).join(' ');
const findIng=n=>{const a=Object.values({...ING,...S.ing}),k=nsg(n);return a.find(g=>norm(g.n)===norm(n))||a.find(g=>nsg(g.n)===k)};
const findRec=n=>{const k=nsg(n);return allRec().find(r=>nsg(r.n)===k)};
function leeIA(t){t=String(t);const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a||t.length>2e6)return null;let o;try{o=JSON.parse(t.slice(a,b+1))}catch(e){return null}if(!isO(o)||(!Array.isArray(o.recetas)&&!Array.isArray(o.menu)))return null;
  const seen=new Set(),rec=aL(o.recetas,80).filter(isO).map(r=>({n:cap(aS(r.nombre,90)),cat:CATS[r.tipo]?r.tipo:'rapida',m:{comida:'c',cena:'n',desayuno:'d',postre:'p'}[r.momento]||'cn',t:Math.max(0,Math.min(900,Math.round(aN(r.minutos)))),sv:Math.max(1,Math.min(40,Math.round(aN(r.raciones))||4)),est:!!r.estimada,
    ing:aL(r.ingredientes,60).filter(isO).map(i=>({n:cap(aS(i.nombre,70)),q:aN(i.cantidad),u:norm(aS(i.unidad,12)),sec:SECS[i.seccion]?i.seccion:'',k:i.kcal100==null?null:Math.max(0,Math.min(950,aN(i.kcal100)))})).filter(i=>i.n),s:aL(r.pasos,40).map(x=>aS(x,900)).filter(Boolean)})).filter(r=>r.n&&r.ing.length&&!seen.has(nsg(r.n))&&seen.add(nsg(r.n)));
  rec.forEach(r=>{r.ya=!!findRec(r.n);r.on=!r.ya});
  const menu=aL(o.menu,200).filter(isO).map(x=>({w:Math.max(1,Math.min(6,Math.round(aN(x.semana))||1)),d:DN.findIndex(z=>norm(z)===norm(aS(x.dia,12))),m:{comida:'c',cena:'n',desayuno:'d'}[norm(aS(x.momento,12))]||'c',n:cap(aS(x.plato,90))})).filter(x=>x.n&&x.d>=0);
  return rec.length||menu.length?{rec,menu}:null}
function creaIng(i){ // devuelve [id, cantidad] en la unidad con la que trabaja la app
  let q=i.q,u=i.u;if(/^(kg|kilos?)$/.test(u)){q*=1000;u='g'}else if(/^(l|litros?)$/.test(u)){q*=1000;u='ml'}else if(u==='cl'){q*=10;u='ml'}const peso=/^(g|gr|gramos?|ml|)$/.test(u);let g=findIng(i.n);
  if(g){if(g.u){if(!(q>0))return[g.id,1];return[g.id,peso?Math.round(q/(g.g||100)*100)/100||.1:q]}if(peso)return[g.id,q>0?q:2]}
  const id='i_'+uid(),ud=!peso;S.ing[id]={id,n:i.n,sec:g?g.sec:i.sec||guess(i.n),k:g?g.k:i.k,u:ud?'ud':'',g:ud?100:0,ml:u==='ml',c:SECS[g?g.sec:i.sec||guess(i.n)][1],f:'o'};return[id,q>0?q:ud?1:2]}
const iaDia=(l,x)=>addD(l.w,(x.w-1)*7+x.d);
const iaOcup=l=>l.d.menu.some(x=>ents(iaDia(l,x),x.m).length);
function iaPantallas(){
P.ia=l=>{const d=l.d;if(!d)return page('Añadir con Claude',`<p>Haz una foto al menú o a una receta, sube un documento o cuéntalo. Claude lo lee con tu cuenta y tú lo traes aquí.</p>
  <h3>1. Que lo lea Claude</h3><a class="btn pri full" href="${IAURL}" target="_blank" rel="noopener">Abrir el ayudante</a><p class="hint">Sube la foto, pulsa «Leer» y después «Copiar para En casa».</p>
  <h3>2. Tráelo aquí</h3>${btn('iapega','Pegar resultado','sec full')}<label>O pégalo en este cuadro<textarea class="in" rows="4" data-b="t" spellcheck="false" autocomplete="off">${esc(l.x.t)}</textarea></label>${btn('iave','Revisar','sec full')}`);
  const mn=d.menu,nr=d.rec.filter(r=>r.on).length;return page('Revisa antes de guardar',`${mn.length?`<div class="wk">${ib('iaw','l','Semana anterior',{n:-7})}<div><b>${wkRel(l.w)}</b><span>${wkName(l.w)}</span></div>${ib('iaw','r','Semana siguiente',{n:7})}</div>
  <section class="tg">${[...mn.keys()].sort((a,b)=>iaDia(l,mn[a]).localeCompare(iaDia(l,mn[b]))||'dcn'.indexOf(mn[a].m)-'dcn'.indexOf(mn[b].m)).map(i=>{const x=mn[i],f=iaDia(l,x);return`<div class="line"><span><small>${cap(DN[dow(f)])} ${dShort(f)}, ${MEALS[x.m].toLowerCase()}</small>${esc(x.n)}</span>${ib('iaquita','x','Quitar '+x.n,{i})}</div>`}).join('')}</section>
  ${iaOcup(l)?`<h3>Hay comidas que ya tienen plato</h3><div class="chips wrap">${chip('iarep','Cambiarlas por estas',l.rep,{v:1})}${chip('iarep','Dejar las que había',!l.rep,{v:''})}</div>`:''}`:''}
  ${d.rec.length?`<h3>Recetas nuevas</h3>${d.rec.map((r,i)=>`<div class="ed"><label class="ck"><input type="checkbox" data-b="rec.${i}.on" data-r="1"${r.on?' checked':''}><span><b>${esc(r.n)}</b><small>${r.ya?'Ya tenéis una con este nombre':r.est?'Completada por Claude, revísala':'Tal como estaba escrita'}</small></span></label><details><summary>Ver ingredientes y pasos</summary><ul class="iai">${r.ing.map(g=>`<li>${esc(g.n)}: ${esc(String(g.q).replace('.',','))} ${esc(g.u)}</li>`).join('')}</ul><p class="hint">Para ${r.sv} raciones</p><ol class="iai">${r.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details></div>`).join('')}`:''}
  ${mn.length?`<label class="ck"><input type="checkbox" data-b="lista"${d.lista?' checked':''}>Preparar también la lista de la compra</label>`:''}
  <div class="fin">${btn('iaguarda',mn.length?'Guardar menú'+(nr?` y ${nr} ${nr===1?'receta':'recetas'}`:''):`Guardar ${nr} ${nr===1?'receta':'recetas'}`,'pri full')}</div>`)};
const ve=t=>{const l=topL(),d=leeIA(t);if(!d)return toast('Eso no es un resultado del ayudante. Vuelve a copiarlo entero');d.lista=d.menu.length>0;l.d=d;l.rep=true;paint(l);l.el.querySelector('.body').scrollTop=0};
Object.assign(A,{
ia:()=>open('ia',{d:null,x:{t:''},w:ui.tab==='menu'&&ui.wk>=monday(today())?ui.wk:dow(today())>=4?addD(monday(today()),7):monday(today())}),
async iapega(){let t='';try{t=await navigator.clipboard.readText()}catch(e){return toast('Mantén pulsado el cuadro de abajo y elige Pegar')}if(topL()&&topL().k==='ia')ve(t)},
iave(){const t=topL().x.t;t.trim()?ve(t):toast('Pega antes el resultado')},
iaw:e=>{const l=topL();l.w=addD(l.w,+e.n);paint(l)},iarep:e=>{const l=topL();l.rep=!!e.v;paint(l)},iaquita:e=>{const l=topL();l.d.menu.splice(+e.i,1);if(!l.d.menu.length&&!l.d.rec.length)l.d=null;paint(l)},
iaguarda(){const l=topL(),d=l.d,rs=d.rec.filter(r=>r.on);if(!rs.length&&!d.menu.length)return toast('No hay nada marcado para guardar');const w=d.menu.length?iaDia(l,d.menu.reduce((a,b)=>iaDia(l,a)<=iaDia(l,b)?a:b)):null,lista=d.lista&&w;
  closeAll();act('Guardado',()=>{const nue={};for(const r of rs){const id='u_'+uid(),j={};for(const i of r.ing){const[k,q]=creaIng(i);j[k]=(j[k]||0)+q}S.rec[id]={id,n:r.n,cat:r.cat,t:r.t,m:r.m,sv:r.sv,ing:Object.entries(j),s:r.s,k:null,est:r.est};nue[nsg(r.n)]=S.rec[id]}
    const lim=new Set();for(const x of d.menu){const f=iaDia(l,x),z=f+x.m,hay=ents(f,x.m).length;if(!lim.has(z)){if(hay&&!l.rep){lim.add(z+'no')}else if(hay)S.plan[f][x.m]=[];lim.add(z)}if(lim.has(z+'no'))continue;const r=nue[nsg(x.n)]||findRec(x.n);addEnt(f,x.m,r?mkEnt(r):{id:uid(),nm:x.n,p:S.cfg.pers});if(x.m==='d')S.cfg.des=true}
    if(w){ui.tab='menu';ui.wk=monday(w)}else{ui.tab='recetas';ui.cat='mias';ui.q=''}});
  if(lista){const m=monday(w);Object.keys(needs(m,today()>m?today():m)).length?doGen(m):toast('Guardado. No hay ingredientes que comprar')}}})}
