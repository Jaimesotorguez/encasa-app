'use strict';
const $=q=>document.querySelector(q);
const ui={tab:'hoy',wk:monday(today()),q:'',cat:'*',pq:'',pcat:'*',tf:'*',fday:today(),fv:'dia',done:false,prev:false,hist:{},hq:'',det:{}};
let L=[];            // capas abiertas: {k:tipo, ...datos, el}
const topL=()=>L[L.length-1];
const I={ // iconos de trazo
 hoy:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',cuentas:'<path d="M4 19h16M6 16v-4M11 16V8M16 16V5"/>',
 menu:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',compra:'<path d="M4 9h16l-2 11H6zM8 9l3-6M16 9l-3-6"/>',recetas:'<circle cx="12" cy="12" r="5"/><path d="M3 4v6M3 10v10M21 4v16M21 4c-2 1-2.500 5-2 8h2"/>',tareas:'<path d="M4 6l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7"/>',familia:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="10" r="2.200"/><path d="M2 20c0-5 2-7 6-7s6 2 6 7M14.500 15c4-1 6.500 1 6.500 5"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',foto:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',envia:'<path d="M12 20V5M6 11l6-6 6 6"/>',altavoz:'<path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
 nube:'<path d="M7 18h10a4 4 0 0 0 .500-8A6 6 0 0 0 6 9.500 4.300 4.300 0 0 0 7 18z"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',l:'<path d="M15 5l-7 7 7 7"/>',r:'<path d="M9 5l7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',star:'<path d="M12 3.500l2.600 5.600 6 .700-4.500 4.100 1.200 6-5.300-3-5.300 3 1.200-6L3.400 9.800l6-.700z"/>',hist:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 2"/>',share:'<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>',dots:'<circle cx="12" cy="5" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="12" cy="19" r="1.200"/>',edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',warn:'<path d="M12 4l9 16H3zM12 10v4M12 17v.500"/>',check:'<path d="M5 12l5 5 9-10"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const at=o=>Object.entries(o).map(([k,v])=>` data-${k}="${esc(v)}"`).join('');
const btn=(a,t,c='',d={})=>`<button class="btn ${c}" data-a="${a}"${at(d)}>${t}</button>`;
const ib=(a,i,l,d={},c='')=>`<button class="ib ${c}" data-a="${a}"${at(d)} aria-label="${esc(l)}">${ic(i)}</button>`;
const chip=(a,t,on,d={})=>`<button class="chip${on?' on':''}" data-a="${a}"${at(d)} aria-pressed="${!!on}">${t}</button>`;
// Bloque plegable: recuerda si está abierto
const det=(k,t,body,ab)=>{const o=ui.det[k]===undefined?!!ab:ui.det[k];return`<button class="more dt" data-a="det" data-k="${k}" data-o="${o?1:''}" aria-expanded="${o}"><span>${t}</span>${ic('r')}</button>${o?`<div class="dtb">${body}</div>`:''}`};
const K=k=>k==null?'':num(k)+' kcal';
const opts=(l,v)=>l.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('');

// ---------- navegación y pintado
const TABS={hoy:'Hoy',menu:'Comida',compra:'Compra',familia:'Familia',cuentas:'Cuentas'},GRP={recetas:'menu',tareas:'familia',citas:'familia',rutinas:'familia'};
const segs2=(l,v)=>`<div class="sg">${l.map(([t,n,a])=>`<button data-a="${a||'tab'}" data-t="${t}" class="${t===v?'on':''}"${t===v?' aria-current="page"':''}>${n}</button>`).join('')}</div>`;
const sgC=v=>segs2([['menu','Menú'],['recetas','Recetas'],['hist','Lo comido','hist']],v),sgF=v=>segs2([['familia','Horarios'],['citas','Citas'],['tareas','Tareas'],['rutinas','Rutinas']],v);
function render(){
  const m=$('#main'),y=m.dataset.t===ui.tab?m.scrollTop:0;m.dataset.t=ui.tab;m.innerHTML=V[ui.tab]();enVoz(m);m.scrollTop=y;$('#pide').innerHTML=barra();
  const pend=S.shop.items.filter(x=>!x.done).length,late=S.tasks.filter(t=>!t.done&&t.due&&t.due<=today()).length;
  $('#nav').innerHTML=Object.keys(TABS).map(t=>{const n=t==='compra'?pend:t==='familia'?late:0,o=t===(GRP[ui.tab]||ui.tab);return`<button data-a="tab" data-t="${t}" class="${o?'on':''}"${o?' aria-current="page"':''}>${ic(t)}<span>${TABS[t]}</span>${n?`<b>${n}</b>`:''}</button>`}).join('');
  L.forEach(paint);const aw=ui.tab==='compra'||L.some(l=>l.k==='receta'||(l.k==='batch'&&S.batch[l.w]&&!l.nue));if(Native)Native.awake(aw)}
function paint(l){if(l.pt)return;l.pt=true;try{pinta(l)}finally{l.pt=false}}
function pinta(l){const b=l.el.querySelector('.body'),y=b?b.scrollTop:0;l.el.innerHTML=P[l.k](l);enVoz(l.el);const n=l.el.querySelector('.body');if(n)n.scrollTop=y}
const noToast=()=>$('#toast').className='';
function open(k,o={}){noToast();const l={k,...o};l.el=document.createElement('div');l.el.className='layer '+(PAGE.has(k)?'page':'sheet');if(!PAGE.has(k))l.el.dataset.a='scrim';$('#layers').appendChild(l.el);L.push(l);document.activeElement&&document.activeElement.blur();render()}
function close(n=1){while(n--&&L.length){const l=L.pop();l.el.remove()}render()}
function closeAll(){L.forEach(l=>l.el.remove());L=[];render()}
window.goBack=()=>{if(voz){A.vcancela();return true}if(L.length){if(topL().k==='hola')return false;close();return true}if(ui.tab!=='hoy'){ui.tab=GRP[ui.tab]||'hoy';render();return true}return false};
let tT;function toast(t,undo){const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>${undo?'<button data-a="undo">Deshacer</button>':''}`;e.className='show';e._u=undo;clearTimeout(tT);tT=setTimeout(()=>e.className='',undo?6000:2800)}
function commit(){save();render();if(saveErr)toast('No se ha podido guardar. Comprueba el espacio libre del móvil.')}
// deshace solo este cambio, sin pisar lo que haya llegado del otro móvil mientras tanto
const undoTo=b=>{const a=clone(S);return()=>{S=fill(m3(a,JSON.parse(b),S));commit()}};
function act(msg,fn){const b=JSON.stringify(S);fn();commit();toast(msg,undoTo(b))}
const sheet=(t,body,foot='')=>`<div class="card" role="dialog" aria-label="${esc(t)}"><header><h2>${esc(t)}</h2>${ib('close','x','Cerrar')}</header><div class="body">${body}</div>${foot?`<footer>${foot}</footer>`:''}</div>`;
const page=(t,body,right='')=>`<header class="ph">${ib('close','l','Volver')}<h2>${esc(t)}</h2>${right}</header><div class="body">${body}</div>`;
const head=(t,r='')=>`<header class="top"><h1>${t}</h1><div>${r}${N.on?ib('nsync','nube',nubeTxt(),{},N.err?'nerr':N.pend?'npend':''):''}${ib('cfg','gear','Ajustes')}</div></header>`;

// ---------- vistas principales
const V={
menu(){const w=ui.wk,t=today(),any=week(w).some(d=>slots().some(s=>ents(d,s).length)),past=addD(w,6)<t;
  return head('Comida')+sgC('menu')+(window.avisoIA?avisoIA():'')+`<div class="wk">${ib('wk','l','Semana anterior',{n:-7})}<div><b>${wkRel(w)}</b><span>${wkName(w)}</span></div>${ib('wk','r','Semana siguiente',{n:7})}</div>
  ${past?'':`<div class="acts">${any?btn('gen','Sacar lista de la compra','pri')+btn('batch',batchT(w),'sec')+(week(w).some(d=>d>=t&&slots().some(s=>!ents(d,s).length))?btn('auto','Rellenar huecos','sec'):''):btn('auto','Proponer menú de la semana','pri')}</div>${any?'':btn('ia','Cargarlo con una foto','txt full')+'<p class="hint mid">O toca «Elegir» en cada comida para decidirlo tú.</p>'}`}
  ${w===monday(t)&&dow(t)>0?`<button class="more" data-a="prev" aria-expanded="${ui.prev}">${ui.prev?"Ocultar":"Ver"} los días anteriores</button>`:""}
  <div class="days">${week(w).filter(d=>w!==monday(t)||ui.prev||d>=t).map(d=>{const k=dayK(d),h=S.cfg.des;return`<section class="day${d===t?' hoy':''}${d<t?' ya':''}"><div class="dn"><span>${DN[dow(d)].slice(0,3)}</span><b>${dt(d).getDate()}</b></div><div class="sl">${slots().map(s=>{const e=ents(d,s);return`<div class="slot"><h3>${MEALS[s]}</h3>${e.map((x,i)=>{const r=x.r&&recOf(x.r);return`<button class="ent${x.x?' no':''}" data-a="ent" data-d="${d}" data-m="${s}" data-i="${i}">${r?plate(r):'<i class="dot"></i>'}<span>${esc(r?r.n:x.nm)}${x.x?'<small>Al final no</small>':r&&kcal(r)!=null?`<small>${K(kcal(r))}</small>`:''}</span></button>`}).join('')}<button class="add${e.length?' mini':''}" data-a="pick" data-d="${d}" data-m="${s}" aria-label="Añadir ${MEALS[s].toLowerCase()} del ${DN[dow(d)]}">${ic('plus')}${e.length?'':'Elegir'}</button></div>`}).join('')}${k?`<p class="dk">${K(k)} por persona</p>`:''}</div></section>`}).join('')}</div>${past?'':`<div class="acts coc">${btn('nevera','Cocinar con lo que hay','sec')}</div>${any?btn('ia','Cargar el menú con una foto','txt full'):''}`}`},

recetas(){return head('Comida')+sgC('recetas')+`<div class="stick"><input class="in" type="search" data-s="q" value="${esc(ui.q)}" placeholder="Busca un plato o ingrediente" aria-label="Buscar receta"><div class="chips">${catChips('cat',ui.cat)}</div></div><div id="rl">${recList(ui.q,ui.cat,'rec')}</div>${btn('ia','Añadir con foto, documento o texto','pri full')}${btn('newrec',ic('plus')+'Escribirla a mano','sec full')}`},

compra(){const it=S.shop.items,d=it.filter(x=>x.done).length,g=bySec(it);
  return head('Compra',it.length?ib('share','share','Enviar lista'):'')+`<form class="addf" data-f="item"><input class="in" id="ni" data-s="ni" placeholder="Leche, pan, huevos…" aria-label="Añadir a la lista" autocomplete="off" enterkeyhint="done"><button class="btn pri" aria-label="Añadir">${ic('plus')}</button></form>
  <div class="chips">${usual().map(n=>{const on=it.some(x=>!x.ing&&!x.done&&norm(x.n)===norm(n));return chip('usual',esc(n),on,{n})}).join('')}</div>
  ${shopStale()?`<div class="note"><p>Has cambiado el menú después de sacar la lista.</p>${btn('regen','Actualizar lista','sec')}</div>`:''}
  ${it.length?`<div class="prog"><span>${d} de ${it.length}${S.shop.wk&&it.some(x=>x.ing)?`, para la semana del ${wkName(S.shop.wk)}`:''}</span><i><b style="width:${d/it.length*100}%"></b></i></div>
  ${g.map(([s,l])=>{const r=l.filter(x=>!x.done).length;return`<section class="sec${r?'':' all'}" style="--c:${SECS[s][1]}"><h3>${SECS[s][0]}<span>${r||ic('check')}</span></h3>${s==='despensa'?'<p class="hint">Básicos que usan las recetas. Compra solo los que no tengas.</p>':''}${l.map(x=>`<div class="it${x.done?' ok':''}"><button class="tk" data-a="tick" data-id="${esc(x.id)}" role="checkbox" aria-checked="${!!x.done}"><i>${ic('check')}</i><span>${esc(itName(x))}</span><em>${x.ing?(s==='despensa'&&ING[x.ing]&&ING[x.ing].sec==='despensa'?'':qShop(x.ing,x.q)):esc(x.qt)}</em></button>${ib('item','dots','Opciones de '+itName(x),{id:x.id})}</div>`).join('')}</section>`}).join('')}
  ${d?`<div class="fin">${btn('finish',`Terminar compra y quitar lo marcado (${d})`,'pri')}</div>`:''}`
  :`<div class="empty"><h2>La lista está vacía</h2><p>Sácala del menú de la semana o ve apuntando lo que falte.</p>${btn('goshop','Sacarla del menú','pri')}</div>`}`},

tareas(){const g=taskGroups(ui.tf),dn=S.tasks.filter(t=>t.done).sort((a,b)=>b.done.localeCompare(a.done));
  return head('Familia')+sgF('tareas')+`<div class="chips wrap">${chip('tf','Todas',ui.tf==='*',{v:'*'})}${ppl('a').map(p=>chip('tf',esc(p.n),ui.tf===p.id,{v:p.id})).join('')}</div>
  <form class="addf" data-f="tarea"><input class="in" id="nt" data-s="nt" placeholder="¿Qué hay que hacer?" aria-label="Nueva tarea" autocomplete="off" enterkeyhint="done"><button class="btn pri" aria-label="Añadir tarea">${ic('plus')}</button></form>
  ${g.map(([n,l])=>`<section class="tg${n==='Atrasadas'?' late':''}"><h3>${n}</h3>${l.map(tRow).join('')}</section>`).join('')||`<div class="empty"><h2>Nada pendiente</h2><p>Escríbela arriba. Después tócala para decir quién se encarga y para cuándo.</p></div>`}
  ${dn.length?`<button class="more" data-a="tdone" aria-expanded="${ui.done}">${ui.done?'Ocultar hechas':`Ver hechas (${dn.length})`}</button>${ui.done?`<section class="tg">${dn.slice(0,60).map(tRow).join('')}${btn('tclean','Borrar las hechas','txt')}</section>`:''}`:''}`},

familia(){const w=monday(ui.fday),v=ui.fv;
  if(famEmpty())return head('Familia')+sgF('familia')+`<p class="intro">Pon el horario de cada uno. Empieza por un lunes normal y podrás guardarlo de lunes a viernes.</p>${guia()||btn('cual','Poner un horario','pri full',{p:ppl('a')[0].id,d:ui.fday})}${btn('people','Cambiar nombres o añadir personas','sec full')}${btn('regla',esc(regT()),'sec full')}`;
  return head('Familia')+sgF('familia')+guia()+`<div class="chips wrap">${chip('fv','Día a día',v==='dia',{v:'dia'})}${S.fam.people.filter(p=>p.r!=='c').map(p=>chip('fv',`<i style="background:${colOf(p.id)}"></i>${esc(p.n)}`,v===p.id,{v:p.id})).join('')}</div>
  <div class="wk">${ib('fwk','l','Semana anterior',{n:-7})}<div><b>${wkRel(w)}</b><span>${wkName(w)}</span></div>${ib('fwk','r','Semana siguiente',{n:7})}</div>${v==='dia'?famDay(w):famPerson(w,v)}
  <div class="acts">${btn('hol','Vacaciones y días sin cole','sec')}${btn('people','Personas y trayectos','sec')}${btn('regla',esc(regT()),'sec')}</div>`}
};
const tRow=t=>`<div class="it${t.done?' ok':''}"><button class="tk one" data-a="tdo" data-id="${esc(t.id)}" role="checkbox" aria-checked="${!!t.done}" aria-label="Hecha: ${esc(t.t)}"><i>${ic('check')}</i></button><button class="tx" data-a="task" data-id="${esc(t.id)}"><span>${esc(t.t)}</span><small><i style="background:${t.w==='*'?'var(--pri)':t.w&&who(t.w)?colOf(t.w):'var(--mut)'}"></i>${esc(whoT(t))}${t.done?`, hecha ${dRel(t.done)}`:t.due?`, ${dRel(t.due)}`:''}</small></button></div>`;
const CATF=()=>[['*','Todas'],['dos','Cenas para dos'],['fav','Favoritas'],...Object.entries(CATS),['veg','Sin carne ni pescado'],['30','Hasta 30 min'],['mias','Las nuestras']];
const catChips=(a,v)=>CATF().map(([k,n])=>chip(a,n,k===v,{v:k})).join('');
function recList(q,c,a,ord){const n=norm(q).split(' ').filter(Boolean);
  const l=allRec().filter(r=>(c==='*'||(c==='fav'?S.fav.includes(r.id):c==='veg'?isVeg(r):c==='30'?r.t<=30:c==='mias'?!!S.rec[r.id]:c==='dos'?r.tag==='Cenas para dos':r.cat===c))&&(()=>{const h=norm(r.n+' '+r.ing.map(x=>ingOf(x[0]).n).join(' '));return n.every(w=>h.includes(w))})());if(ord)l.sort((a,b)=>ord(a)-ord(b));
  return l.length?`<div class="rl">${l.map(r=>`<button class="rc" data-a="${a}" data-id="${esc(r.id)}">${plate(r)}<span>${r.tag?`<em class="tag">${esc(r.tag)}</em>`:''}<b>${esc(r.n)}</b><small>${[kcal(r)!=null?K(kcal(r)):'',r.t?r.t+' min':''].filter(Boolean).join(', ')}</small></span>${S.fav.includes(r.id)?`<i class="fv">${ic('star')}</i>`:''}</button>`).join('')}</div>`:`<div class="empty"><h2>No hay recetas así</h2><p>Prueba con otra palabra o cambia el filtro.</p>${a==='rec'?btn('newrec','Crear receta','sec'):''}</div>`}

// ---------- familia: dibujo de horas
const pc=m=>(Math.min(DAY1,Math.max(DAY0,m))-DAY0)/(DAY1-DAY0)*100;
const tl=a=>`<div class="tl">${a.filter(x=>x.b>DAY0&&x.a<DAY1).map(x=>{const w=pc(x.b)-pc(x.a);return`<i class="${x.cl||''}" style="left:${pc(x.a)}%;width:${w}%;${x.c?'background:'+x.c:''}">${w>13?esc(x.n):''}</i>`}).join('')}</div>`;
const axis='<div class="ax">'+[8,12,16,20].map(h=>`<span style="left:${pc(h*60)}%">${h}</span>`).join('')+'</div>';
const segBar=s=>s.t==='b'?{...s,cl:'cole'}:s.t==='x'?{...s,n:'Nadie',cl:'nad'}:{...s,n:s.p.map(nm).join(' y '),c:s.p.length>1?`repeating-linear-gradient(120deg,${s.p.map((p,i)=>`${colOf(p)} ${i*10}px ${i*10+10}px`).join(',')})`:colOf(s.p[0])};
const kidBar=(d,k)=>tl(segs(d,k).map(segBar));
const workBar=(d,p)=>tl([...workOn(d,p).filter(x=>!x[2]&&+(who(p)||{}).v).map(([a,b])=>({a,b,n:'',c:colOf(p),cl:'via'})),...occOn(d,p).map(x=>({a:x.a,b:x.b,n:x.n||'Trabajo',c:colOf(p),cl:x.n?'act':''}))]);
const hoursBox=w=>`<section class="hrs"><h3>Horas de trabajo de la semana</h3>${ppl('a').map(p=>{const h=hoursWk(w,p.id);return`<button data-a="fv" data-v="${esc(p.id)}"><i style="background:${colOf(p.id)}"></i><span>${esc(p.n)}${actTxt(h)?`<small>${esc(actTxt(h))}</small>`:''}</span><b>${hText(h['']||0)}</b></button>`}).join('')}</section>`;
const actTxt=h=>Object.keys(h).filter(Boolean).map(n=>`${n}: ${hText(h[n])}`).join(', ');
function runsOf(d,p){const o=[];for(const k of ppl('k'))for(const b of blocksOn(d,k.id)){if(b.ll===p)o.push([b.A,'Lleva',k.n,b.n]);if(b.re===p)o.push([b.B,'Recoge',k.n,b.n])}
  const g={};for(const[t,v,k,n]of o){const z=t+v+n;(g[z]=g[z]||{t,v,n,k:[]}).k.push(k)}return Object.values(g).sort((a,b)=>a.t-b.t).map(x=>`${x.v} a ${listY(x.k)} a las ${hm(x.t)}`)}
// Quién lleva y quién recoge, agrupando a las niñas con el mismo plan. Cada nombre se toca para cambiarlo
// Lo que ya se ve en rojo en «Llevar y recoger» no se repite arriba
const avisosD=d=>warns(d).filter(x=>!/^Falta decidir quién va a | tiene que (llevar|recoger) a /.test(x));
function runRows(d){const g=[];for(const k of ppl('k')){const b=blocksOn(d,k.id),z=JSON.stringify(b),f=g.find(x=>x.z===z);f?f.k.push(k):g.push({z,b,k:[k]})}
  if(!g.some(x=>x.b.length))return'';
  return g.map(({b,k})=>{const ns=listY(k.map(y=>y.n)),dat=(x,f)=>`data-a="quien" data-d="${d}" data-k="${esc(k.map(y=>y.id).join())}" data-n="${esc(x.n||'')}" data-ha="${x.a}" data-hb="${x.b}" data-f="${f}"`;
    if(!b.length)return`<div class="rr"><p><b>${esc(ns)}</b> Sin cole</p></div>`;
    // si va directa de una cosa a otra, es un solo viaje: se lleva a la primera y se recoge de la última
    const tr=[];for(const x of b){const u=tr[tr.length-1],a=u&&u[u.length-1];a&&a.re==='-'&&x.ll==='-'?u.push(x):tr.push([x])}
    const cas=(x,f,t,h)=>{const p=who(x[f]),no=x[f]==='-',w=p&&choca(d,x[f],f,h);return`<button ${dat(x,f)} class="${!no&&(w||!p)?'mal':''}"><small>${t}, ${hm(h)}</small><b>${no?'No hace falta':p?`<i style="background:${colOf(x[f])}"></i>${esc(p.n)}`:'¿Quién?'}</b>${w?`<small>${esc(cap(porque(w,p.v)))}</small>`:''}</button>`};
    return tr.map(t=>{const z=t[t.length-1];return`<div class="rr"><p><b>${esc(ns)}</b> ${esc(listY(t.map(x=>x.n||'Cole')))}</p><div>${cas(t[0],'ll','Lleva',t[0].A)}${cas(z,'re','Recoge',z.B)}</div>${t.slice(1).map((x,i)=>`<button class="dir" ${dat(t[i],'re')}>${ic('r')}<span>${hm(t[i].B)}, ${k.length>1?'van directas':'va directa'} a ${esc(x.n||'Cole')}</span></button>`).join('')}</div>`}).join('')}).join('')}
const holWho=h=>listY(holQ(h).map(x=>x==='k'?'las niñas':nm(x)));
function famDay(w){const d=ui.fday,ws=avisosD(d),h=holOf(d),ks=ppl('k'),gr=[];
  for(const k of ks){const s=segs(d,k.id),z=JSON.stringify(s),f=gr.find(x=>x.z===z);f?f.k.push(k.n):gr.push({z,s,k:[k.n]})}
  const due=S.tasks.filter(t=>!t.done&&t.due===d),ci=citasEn(d);
  return`<div class="strip">${week(w).map(x=>`<button data-a="fday" data-d="${x}" class="${x===d?'on':''}${x===today()?' hoy':''}" aria-label="${DN[dow(x)]} ${dt(x).getDate()}${warns(x).length?', hay algo sin cubrir':''}"><span>${DL[dow(x)]}</span><b>${dt(x).getDate()}</b>${warns(x).length?'<i></i>':''}</button>`).join('')}</div>
  ${h?`<div class="note"><p>Sin cole${h.n?': '+esc(h.n):''}</p></div>`:''}
  ${ppl('a').some(p=>vacOf(d,p.id))?`<div class="note"><p>De vacaciones: ${esc(listY(ppl('a').filter(p=>vacOf(d,p.id)).map(p=>p.n)))}</p></div>`:''}${S.fam.over[d]?`<div class="note"><p>Este ${DN[dow(d)]} tiene un horario distinto al habitual.</p>${btn('unover','Volver al habitual','sec',{d})}</div>`:''}
  ${ws.length?`<div class="note bad">${ic('warn')}<ul>${ws.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
  ${ks.length&&runRows(d)?`<section class="tg"><h3>Llevar y recoger</h3>${runRows(d)}</section>`:''}${ci.length?`<section class="tg"><h3>Citas</h3>${ci.map(c=>citaRow(c,d)).join('')}</section>`:''}
  <div class="box">${axis}${[...ks,...ppl('a')].map(p=>`<button class="row" data-a="cual" data-p="${esc(p.id)}" data-d="${d}" aria-label="Cambiar el horario de ${esc(p.n)}"><b>${esc(p.n)}</b>${p.r==='k'?kidBar(d,p.id):workBar(d,p.id)}</button>`).join('')}<p class="hint">Toca un nombre para cambiar sus horas.</p></div>
  ${ks.length?det('rato','Quién está con ellas, hora a hora',gr.map(g=>`<section class="tg">${gr.length>1?`<h3>${esc(listY(g.k))}</h3>`:''}<div class="who">${g.s.map(s=>{const b=segBar(s);return`<div class="${s.t}"><time>${hm(s.a)} a ${hm(s.b)}</time><i class="${b.cl||''}" style="${b.c?'background:'+b.c:''}"></i><span>${s.t==='b'?esc(s.n):s.t==='x'?'Nadie libre':esc(listY(s.p.map(nm)))}</span></div>`}).join('')}</div></section>`).join('')+btn('cual','Fijar quién está con ellas un rato','txt',{p:'care',d})):''}
  ${hoursBox(w)}
  ${due.length?`<section class="tg"><h3>Tareas para este día</h3>${due.map(tRow).join('')}</section>`:''}`}
const plD=d=>{const n=DN[dow(d)];return n.endsWith('s')?n:n+'s'};
function famPerson(w,id){const p=who(id);if(!p){ui.fv='dia';return famDay(w)}const k=p.r==='k',h=k?{}:hoursWk(w,id);
  return`${k?'':`<div class="tot"><b>${hText(h['']||0)}</b> de trabajo en la semana${actTxt(h)?`<small>${esc(actTxt(h))}</small>`:''}</div>`}<div class="box week">${axis}${week(w).map(d=>{const wk=occOn(d,id),r=k?blocksOn(d,id).map(b=>`${b.n||'Cole'}: de ${hm(b.A)} a ${hm(b.B)}. Lleva: ${quienT(b.ll)}. Recoge: ${quienT(b.re)}`):[...wk.map(x=>`${x.n||'Trabajo'} de ${hm(x.a)} a ${hm(x.b)}`),...runsOf(d,id)],t=k?0:dayWork(d,id);
    return`<button class="prow${d===today()?' hoy':''}" data-a="fday" data-d="${d}" data-go="1"><b>${cap(DN[dow(d)])} ${dt(d).getDate()}${S.fam.over[d]?'<em>Cambiado</em>':''}${t?`<span>${hText(t)}</span>`:''}</b>${k?kidBar(d,id):workBar(d,id)}<small>${esc(r.join('. ')||(k?'Sin cole':vacOf(d,id)?'Vacaciones':'Libre'))}</small></button>`}).join('')}</div>`}

// ---------- capas
const PAGE=new Set(['regla','casa','nevera','batch','diario','ia','iacfg','nconf','nunir','receta','hist','editrec','editday']);
const P={
hola(l){const d=l.d;return`<div class="card" role="dialog" aria-label="Bienvenida"><div class="body"><h2 class="big">Vuestra casa, en orden</h2><p>Comidas, compra, horarios, tareas y cuentas. Todo se guarda en este móvil y, si quieres, se comparte con otro.</p>${btn('nunir','Unirme con una invitación','sec full')}${btn('imp','Cargar una copia','sec full')}
  <label>Tu nombre<input class="in" data-b="n.a1" value="${esc(d.n.a1)}" placeholder="Yo"></label><label>Nombre de tu mujer<input class="in" data-b="n.a2" value="${esc(d.n.a2)}" placeholder="Mi mujer"></label>
  <label>Nombres de las niñas, separados por comas<input class="in" data-b="k" value="${esc(d.k)}" placeholder="Por ejemplo: Lucía, Vega"></label>
  <div class="step"><span>Raciones por comida</span>${stepper('dpers',d.p)}</div></div><footer>${btn('start','Empezar','pri full')}</footer></div>`},
cfg(){return sheet('Ajustes',`<div class="step"><span>Raciones por comida</span>${stepper('pers',S.cfg.pers)}</div><p class="hint">Se aplica a los platos que añadas a partir de ahora.</p>
  <div class="step"><span>Planificar también desayunos</span>${chip('des',S.cfg.des?'Sí':'No',S.cfg.des)}</div>
  ${btn('people','Personas de la familia','sec full')}${btn('diario',yo()?'Mi diario de comidas y peso':'Llevar un diario de comidas y peso','sec full')}
  <label>Alergias y lo que no coméis<textarea class="in" rows="2" data-b="no" placeholder="Por ejemplo: la pequeña es alérgica al huevo">${esc(S.cfg.no||'')}</textarea></label><p class="hint">Claude lo tiene en cuenta al proponer platos. «Proponer menú» no lo mira.</p>
  ${det('claude','Claude: quién pide y qué modelo usa',`<p>¿Quién usa este móvil?</p><div class="chips wrap">${ppl('a').map(p=>chip('soy',esc(p.n),soy()===p.id,{v:p.id})).join('')}</div><p class="hint">Así entiende «yo» y «mi».</p><p>Qué modelo usa</p><div class="chips wrap">${chip('iamo','Automático',S.cfg.iamo!=='haiku',{v:'auto'})}${chip('iamo','Siempre Haiku',S.cfg.iamo==='haiku',{v:'haiku'})}</div><p class="hint">Automático: Haiku para preguntar y pedir cambios; Sonnet para fotos y batch cooking.</p><div class="step"><span>Puede ver las cuentas</span>${chip('iacu',S.cfg.iacu?'Sí':'No',S.cfg.iacu)}</div><p class="hint">Cuando le pides algo, los horarios, menús, citas y tareas pasan sin cifrar por vuestro repositorio privado y por Claude. La app borra la petición de la rama al contestar. Los diarios de comidas no se envían.</p>`)}${det('nube','Compartir con otro móvil'+(N.on?N.err?': revisar':': activado':''),nubeCfg(),!N.on||!!N.err)}${det('copia','Copia de seguridad',`<p class="hint">${N.on?'Aunque sincronices, guarda una copia en un archivo de vez en cuando.':'Si pierdes el móvil o desinstalas la app, se borra todo. Guarda una copia de vez en cuando.'} El archivo no va cifrado e incluye las cuentas, los horarios y los diarios.</p>
  ${btn('exp','Guardar copia en un archivo','sec full')}${btn('sendbk','Enviar copia a otro móvil','sec full')}${btn('imp','Cargar una copia','sec full')}`)}${S.hid.length?btn('unhide',`Recuperar recetas borradas (${S.hid.length})`,'txt'):''}`)},
imp(l){return sheet('Cargar una copia',`<p>Elige qué quieres traer. Lo que marques sustituirá a lo que hay en este móvil${N.on?' y también en el otro, porque están sincronizados':''}.</p>${IMP.map(([k,n])=>`<label class="ck"><input type="checkbox" data-b="s.${k}"${l.d.s[k]?' checked':''}>${n}</label>`).join('')}`,btn('doimp','Sustituir lo marcado','pri full'))},
pick(l){return sheet(`${MEALS[l.m]} del ${DN[dow(l.d)]} ${dt(l.d).getDate()}`,`<div class="stick"><input class="in" type="search" data-s="pq" value="${esc(ui.pq)}" placeholder="Busca un plato o ingrediente" aria-label="Buscar receta"><div class="chips">${catChips('pcat',ui.pcat)}</div></div>
  <div class="chips wrap">${['Comer fuera','Sobras','Cada uno lo suyo'].map(n=>chip('free',n,false,{n})).join('')}</div><div id="pl">${pickList()}</div>`)},
ent(l){const e=ents(l.d,l.m)[l.i];if(!e)return sheet('Plato','');const r=e.r&&recOf(e.r);
  return sheet(r?r.n:e.nm,`${r?`<div class="step"><span>Raciones</span>${stepper('epers',e.p)}</div>${btn('rec','Ver receta','sec full',{id:r.id,p:e.p})}`:''}
  ${l.d<=today()?btn('skip',e.x?'Sí lo comimos':'Al final no lo comimos','sec full'):''}<div class="two">${btn('otro','Proponme otro','sec')}${btn('swap','Elegir otro','sec')}</div>
  <h3>Mover a otro día</h3><div class="chips wrap">${week(monday(l.d)).map(d=>chip('move',`${cap(DN[dow(d)].slice(0,3))} ${dt(d).getDate()}`,d===l.d,{d})).join('')}</div><div class="chips wrap">${slots().map(s=>chip('movem',MEALS[s],s===l.m,{m:s})).join('')}</div>${btn('delent','Quitar del menú','txt bad')}`)},
receta(l){const r=recOf(l.id);if(!r)return page('Receta','');const k=kcal(r),h=eaten(r.id),f=S.fav.includes(r.id),nu=r.ing.filter(x=>ingOf(x[0]).k==null).length;
  return page('',`<div class="hero">${plate(r)}${r.tag?`<em class="tag">${esc(r.tag)}</em>`:''}<h1>${esc(r.n)}</h1><p>${[k!=null?`<b>${num(k)}</b> kcal por ración`:'',r.t?`<b>${r.t}</b> min`:''].filter(Boolean).join('<br>')}</p></div>
  ${h.length?`<p class="hint mid">La última vez fue ${dRel(h[0])}. ${h.length>1?`La habéis comido ${h.length} veces.`:''}</p>`:''}
  <div class="step"><h3>Ingredientes</h3>${stepper('rpers',l.p,'rac.')}</div><ul class="ings">${r.ing.map(([i,q])=>`<li><span>${esc(ingOf(i).n)}</span><em>${qCook(i,q*l.p/(r.sv||4))}</em></li>`).join('')}</ul>
  <h3>Preparación</h3><ol class="steps">${r.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  ${r.est?'<p class="hint">Claude completó parte de esta receta. Revisa las cantidades y los alérgenos.</p>':''}<p class="hint">${r.k?'Kcal puestas a mano.':k!=null?'Kcal aproximadas, calculadas con los ingredientes en crudo. Cambian según la marca y la cantidad de aceite.':nu?'Para ver las kcal, edita la receta y ponlas a mano.':''}</p>
  <div class="fin">${btn('toplan','Añadir al menú','pri full',{id:r.id})}</div>`,ib('editrec','edit','Editar receta',{id:r.id})+ib('fav','star',f?'Quitar de favoritas':'Añadir a favoritas',{id:r.id},f?'fon':''))},
toplan(l){const r=recOf(l.id),w=l.w;return sheet('Añadir al menú',`<div class="wk">${ib('lw','l','Semana anterior',{n:-7})}<div><b>${wkRel(w)}</b><span>${wkName(w)}</span></div>${ib('lw','r','Semana siguiente',{n:7})}</div>
  <div class="grid">${week(w).map(d=>`<b>${cap(DN[dow(d)].slice(0,3))} ${dt(d).getDate()}</b><div>${slots().map(s=>`<button class="chip" data-a="doplan" data-d="${d}" data-m="${s}">${MEALS[s]}${ents(d,s).length?'<small>ocupada</small>':''}</button>`).join('')}</div>`).join('')}</div>`)},
hist(){const cur=monday(today()),ws=[...new Set(Object.keys(S.plan).filter(d=>d<=today()&&Object.values(S.plan[d]).some(a=>a.length)).map(monday))].sort().reverse();
  const c={};for(const d in S.plan)if(d<=today())for(const e of Object.values(S.plan[d]).flat())if(e.r&&!e.x)c[e.r]=(c[e.r]||0)+1;
  const tp=Object.entries(c).filter(x=>x[1]>1&&recOf(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return page('Lo que hemos comido',ws.length?`${tp.length?`<section class="tg"><h3>Lo que más repetís</h3>${tp.map(([i,n])=>`<button class="line" data-a="rec" data-id="${esc(i)}"><span>${esc(recOf(i).n)}</span><em>${n} veces</em></button>`).join('')}</section>`:''}
  ${ws.map((w,i)=>{const o=ui.hist[w]!==undefined?ui.hist[w]:i<2;const ds=week(w).filter(d=>d<=today()&&S.plan[d]&&Object.values(S.plan[d]).some(a=>a.length));
   return`<section class="tg"><button class="hh" data-a="htog" data-w="${w}" data-o="${o?1:''}" aria-expanded="${o}"><h3>${w===cur?'Esta semana':cap(wkName(w))}</h3><span>${ds.length} ${ds.length===1?'día':'días'}</span></button>${o?ds.map(d=>`<div class="hd"><b>${cap(DN[dow(d)].slice(0,3))} ${dt(d).getDate()}</b><div>${['d','c','n'].flatMap(s=>ents(d,s).filter(e=>!e.x)).map(e=>{const r=e.r&&recOf(e.r);return r?`<button data-a="rec" data-id="${esc(r.id)}">${esc(r.n)}</button>`:`<span>${esc(e.nm)}</span>`}).join('')||'<span>Sin cocinar</span>'}</div></div>`).join('')+btn('again','Repetir la semana que viene','sec full',{w}):''}</section>`}).join('')}`
  :`<div class="empty"><h2>Todavía no hay nada</h2><p>Cada día del menú que pase se guarda aquí solo. Podrás ver qué comisteis y repetir una semana entera.</p></div>`)},
item(l){const x=S.shop.items.find(i=>i.id===l.id);if(!x)return sheet('Artículo','');
  return sheet(itName(x),`${x.ing?`<p>${qShop(x.ing,x.q)}, por el menú de la semana.</p>${btn('have','Ya lo tengo en casa','sec full')}`:`<label>Nombre<input class="in" data-b="n" value="${esc(l.d.n)}"></label><label>Cantidad o nota<input class="in" data-b="qt" value="${esc(l.d.qt)}" placeholder="Por ejemplo: 2 paquetes"></label>`}
  <label>Sección<select class="in" data-b="sec">${opts(Object.entries(SECS).map(([k,v])=>[k,v[0]]),l.d.sec)}</select></label><p class="hint">La app recordará la sección para la próxima vez.</p>${x.ing?'':btn('have','Quitar de la lista','txt bad')}`,btn('saveitem','Guardar','pri full'))},
task(l){const d=l.d,t=today();return sheet(l.id?'Editar tarea':'Nueva tarea',`<label>Qué hay que hacer<input class="in" data-b="t" value="${esc(d.t)}" placeholder="Por ejemplo: pedir cita en el pediatra" enterkeyhint="done"></label>
  <h3>Quién se encarga</h3><div class="chips wrap">${[...ppl('a').map(p=>[p.id,p.n]),['*','Los dos'],['','Sin asignar']].map(([v,n])=>chip('dw',esc(n),d.w===v,{v})).join('')}</div>
  <h3>Para cuándo</h3><div class="chips wrap">${[['','Sin fecha'],[t,'Hoy'],[addD(t,1),'Mañana'],[addD(monday(t),6)<=t?addD(t,7):addD(monday(t),6),addD(monday(t),6)<=t?'En una semana':'Este domingo']].map(([v,n])=>chip('dd',n,d.due===v,{v})).join('')}</div><label>Otra fecha<input class="in" type="date" data-b="due" data-r="1" value="${esc(d.due)}"></label>${l.id?btn('deltask','Borrar tarea','txt bad'):''}`,btn('savetask','Guardar tarea','pri full'))},
people(l){const N={a:'Adulto',k:'Niña o niño',c:'Otra persona que cuida'};return sheet('Personas',`<p class="hint">Añade también a quien os ayude, como abuelos o canguro.</p>${l.d.map((p,i)=>`<div class="per"><button class="sw" data-a="pcol" data-i="${i}" style="background:${COLS[p.c%COLS.length]}" aria-label="Cambiar color de ${esc(p.n)}"></button><input class="in" data-b="${i}.n" value="${esc(p.n)}" aria-label="Nombre"><select class="in" data-b="${i}.r" data-r="1" aria-label="Papel">${opts(Object.entries(N),p.r)}</select>${ib('pdel','x','Quitar a '+p.n,{i})}${p.r==='a'?`<label class="via">Trayecto al trabajo, solo ida (min)<input class="in" type="number" inputmode="numeric" min="0" max="240" data-b="${i}.v" value="${esc(p.v||'')}" placeholder="0"></label>`:''}</div>`).join('')}${btn('padd',ic('plus')+'Añadir persona','sec full')}`,btn('psave','Guardar personas','pri full'))},
hol(l){return sheet('Vacaciones y días sin cole',`<p class="hint">En esas fechas las niñas no tienen cole ni actividades, y los adultos no trabajan.</p>${S.fam.hol.slice().sort((a,b)=>a.a.localeCompare(b.a)).map(h=>`<div class="line"><span>${esc(h.n||(holQ(h).includes('k')?'Sin cole':'Vacaciones'))}<small>${esc(holWho(h))}, ${h.a===h.b?dShort(h.a):`${dShort(h.a)} al ${dShort(h.b)}`}</small></span>${ib('hdel','x','Quitar',{id:h.id})}</div>`).join('')}
  <h3>Añadir</h3><p>¿De quién?</p><div class="chips wrap">${chip('holq','Las niñas',l.d.q.includes('k'),{v:'k'})}${ppl('a').map(p=>chip('holq',esc(p.n),l.d.q.includes(p.id),{v:p.id})).join('')}</div><label>Motivo<input class="in" data-b="n" value="${esc(l.d.n)}" placeholder="Por ejemplo: Navidad"></label><div class="two"><label>Desde<input class="in" type="date" data-b="a" value="${esc(l.d.a)}"></label><label>Hasta<input class="in" type="date" data-b="b" value="${esc(l.d.b)}"></label></div>`,btn('hadd','Añadir días','pri full'))},
editday(l){const D=l.D,on=x=>!l.only||l.only===x,pn=who(l.only),vac=l.nuevo,n=DN[dow(l.d)],t=l.sc==='tpl',sel=(p,v,ph)=>`<select class="in" data-b="${p}">${opts([['',ph],...S.fam.people.filter(x=>x.r!=='k').map(x=>[x.id,x.n]),...(/^b\./.test(p)?[['-','No hace falta']]:[])],v||'')}</select>`;
  const tm=(p,v,a)=>`<input class="in" type="time" data-b="${p}" value="${esc(v)}" aria-label="${a}">`;
  return page((pn?pn.n+': ':'')+(l.lib?(pn?n:cap(n))+' '+dShort(l.d):t?(pn?'los ':'Horario de los ')+(n.endsWith('s')?n:n+'s'):(pn?n:cap(n))+' '+dShort(l.d)),`${l.lib?'':`<div class="seg">${chip('sc',`Todos los ${n.endsWith('s')?n:n+'s'}`,t,{v:'tpl'})}${chip('sc',`Solo el ${dShort(l.d)}`,!t,{v:'one'})}</div>
  <p class="hint">${t?`Cambia el horario habitual de todos los ${plD(l.d)}.`:`Solo cambia este día. Los demás ${plD(l.d)} siguen igual.`}</p>`}
  ${ppl('a').some(p=>on(p.id))?`<h3>Trabajo y actividades</h3><p class="hint">Pon las horas reales de trabajo. El trayecto se indica una vez por persona, en «Personas y trayectos».</p>${ppl('a').filter(p=>on(p.id)).map(p=>`<div class="ed"><h4><i style="background:${colOf(p.id)}"></i>${esc(p.n)}</h4>${(D.w[p.id]||[]).map((s,i)=>`${s.length>2?`<label>Actividad<input class="in" data-b="w.${p.id}.${i}.2" value="${esc(s[2])}" placeholder="Deporte, médico, curso…"></label>`:'<p class="lab">Trabajo</p>'}<div class="tr">${tm(`w.${p.id}.${i}.0`,s[0],'Empieza')}<span>a</span>${tm(`w.${p.id}.${i}.1`,s[1],'Termina')}${ib('wdel','x','Quitar',{p:p.id,i})}</div>`).join('')||'<p class="hint">Libre</p>'}${btn('wadd','Añadir trabajo','txt',{p:p.id})}${btn('aadd','Añadir actividad','txt',{p:p.id})}</div>`).join('')}`:''}
  ${ppl('k').some(p=>on(p.id))?`<h3>Cole y actividades</h3>${ppl('k').filter(p=>on(p.id)).map(k=>`<div class="ed"><h4><i style="background:${colOf(k.id)}"></i>${esc(k.n)}</h4>${(D.b[k.id]||[]).map((b,i)=>{const z=`b.${k.id}.${i}.`;return`<div class="bl"><div class="tr"><input class="in" data-b="${z}n" value="${esc(b.n)}" aria-label="Actividad">${ib('bdel','x','Quitar',{p:k.id,i})}</div><div class="tr">${tm(z+'a',b.a,'Empieza')}<span>a</span>${tm(z+'b',b.b,'Termina')}</div><div class="two"><label>La lleva${sel(z+'ll',b.ll,'Sin decidir')}</label><label>La recoge${sel(z+'re',b.re,'Sin decidir')}</label></div></div>`}).join('')||'<p class="hint">Sin cole</p>'}${btn('badd',(D.b[k.id]||[]).length?'Añadir actividad':'Añadir cole','txt',{p:k.id})}${ppl('k').length>1&&(D.b[k.id]||[]).length?btn('bcopy','Copiar a '+(ppl('k').length>2?'las demás':esc(ppl('k').find(x=>x.id!==k.id).n)),'txt',{p:k.id}):''}</div>`).join('')}`:''}
  ${on('care')?`<h3>Quién está con ellas</h3><p class="hint">La app lo deduce de los horarios: están con quien no tenga trabajo ni otra actividad. Añade aquí los ratos en los que quieras fijar a alguien.</p>${(D.c||[]).map((c,i)=>`<div class="bl"><div class="tr">${tm(`c.${i}.a`,c.a,'Desde')}<span>a</span>${tm(`c.${i}.b`,c.b,'Hasta')}${ib('cdel','x','Quitar',{i})}</div><div class="two"><label>Está${sel(`c.${i}.p`,c.p,'Elegir')}</label><label>Con<select class="in" data-b="c.${i}.g">${opts([['*','Todas'],...ppl('k').map(x=>[x.id,x.n])],c.g)}</select></label></div></div>`).join('')}${btn('cadd','Fijar un rato','txt')}`:''}
  <div class="acts">${!t&&S.fam.over[l.d]?btn('unover',`Volver al horario normal`,'txt'):''}</div><div class="fin">${l.lib?`<p class="lab">Guardar el cambio para</p><div class="two">${btn('saveday',`Solo este ${n}`,'pri',{sc:'one'})}${btn('saveday',`Todos los ${plD(l.d)}`,'sec',{sc:'tpl'})}</div>${dow(l.d)<5?btn('savewk','De lunes a viernes','sec full'):''}`:`${t&&dow(l.d)<5?btn('savewk','Guardar de lunes a viernes',(vac?'pri':'sec')+' full'):''}${btn('saveday',t?`Guardar los ${n.endsWith('s')?n:n+'s'}`:'Guardar este día',(vac&&dow(l.d)<5&&t?'sec':'pri')+' full')}`}</div>`)},
editrec(l){const d=l.d;return page(l.nw?'Nueva receta':'Editar receta',`<label>Nombre<input class="in" data-b="n" value="${esc(d.n)}"></label><div class="two"><label>Tipo<select class="in" data-b="cat">${opts(Object.entries(CATS),d.cat)}</select></label><label>Minutos<input class="in" type="number" inputmode="numeric" data-b="t" value="${esc(d.t)}"></label></div>
  <div class="two"><label>Para cuántas raciones<input class="in" type="number" inputmode="decimal" data-b="sv" value="${esc(d.sv)}"></label><label>Kcal por ración<input class="in" type="number" inputmode="numeric" data-b="k" value="${esc(d.k==null?'':d.k)}" placeholder="Automático"></label></div>
  <label>Cuándo se come<select class="in" data-b="m">${opts([['cn','Comida o cena'],['c','Comida'],['n','Cena'],['d','Desayuno'],['p','Postre o capricho']],d.m||'cn')}</select></label>
  <h3>Ingredientes</h3>${d.ing.map(([i,q],x)=>{const g=ingOf(i);return`<div class="ir"><span>${esc(g.n)}</span><input class="in" type="number" inputmode="decimal" step="any" data-b="ing.${x}.1" value="${q||''}" aria-label="Cantidad de ${esc(g.n)}"><em>${g.u||(g.ml?'ml':'g')}</em>${ib('idel','x','Quitar '+g.n,{i:x})}</div>`}).join('')}
  <input class="in" id="iq" data-s="iq" placeholder="Escribe un ingrediente" aria-label="Añadir ingrediente" autocomplete="off"><div id="is" class="chips wrap"></div>
  <h3>Preparación</h3><p class="hint">Un paso por línea.</p><textarea class="in" rows="8" data-b="st">${esc(d.st)}</textarea>
  ${l.nw?'':btn('delrec',REC[d.id]&&S.rec[d.id]?'Volver a la receta original':'Borrar receta','txt bad')}<div class="fin">${btn('saverec','Guardar receta','pri full')}</div>`)},
newing(l){return sheet('Nuevo ingrediente',`<p><b>${esc(l.d.n)}</b></p><label>Se mide en<select class="in" data-b="u">${opts([['','Gramos'],['ml','Mililitros'],['ud','Unidades']],l.d.u)}</select></label><label>Sección del súper<select class="in" data-b="sec">${opts(Object.entries(SECS).map(([k,v])=>[k,v[0]]),l.d.sec)}</select></label><label>Kcal por 100 g o ml, o por unidad (opcional)<input class="in" type="number" inputmode="numeric" data-b="k" value="${esc(l.d.k)}"></label>`,btn('saveing','Añadir ingrediente','pri full'))}
};
const stepper=(a,v,u='')=>`<div class="st"><button data-a="${a}" data-n="-1" aria-label="Menos">−</button><b>${v}${u?' '+u:''}</b><button data-a="${a}" data-n="1" aria-label="Más">+</button></div>`;
const pickList=()=>{let c=ui.pcat;const l=topL(),m=l&&l.m;return recList(ui.pq,c,'dopick',r=>(S.fav.includes(r.id)?0:1)+(m&&!(r.m||'cn').includes(m)?2:0))};
const IMP=[['menu','Menús, recetas y compra'],['tareas','Tareas, rutinas y citas'],['familia','Familia y horarios'],['cuentas','Cuentas'],['diario','Diarios de comidas y peso'],['regla','Regla']];
const clampP=n=>Math.max(1,Math.min(20,n));
function editRec(r){const nw=!r;r=r?clone(r):{id:'u_'+uid(),n:'',cat:'carne',t:30,m:'cn',sv:S.cfg.pers,ing:[],s:[],k:null};r.st=r.s.join('\n');open('editrec',{d:r,nw})}
// Si se edita a una sola persona, solo se toca su parte del horario habitual
function mete(t,D,l){if(!l.only)return clone(D);const o=clone(t);if(l.only==='care'){o.c=clone(D.c);return o}for(const id of[l.only,...l.extra||[]]){const k=who(id).r==='k'?'b':'w';if(D[k][id])o[k][id]=clone(D[k][id]);else delete o[k][id]}return o}
function loadDay(l){l.D=clone(l.sc==='tpl'?S.fam.tpl[dow(l.d)]:dayOf(l.d));l.D.c=l.D.c||[]}
const cleanDay=D=>{const o=emptyDay();for(const p in D.w){const a=D.w[p].filter(okR).map(s=>s.length>2?[s[0],s[1],String(s[2]).trim()||'Actividad']:[s[0],s[1]]);if(a.length)o.w[p]=a}for(const p in D.b){const a=D.b[p].filter(b=>b.a&&b.b);if(a.length)o.b[p]=a}o.c=D.c.filter(c=>c.a&&c.b&&c.p);return o};
function badDay(D){for(const p in D.w)for(const s of D.w[p])if(s.length>2&&s[0]&&s[1]&&mins(s[1])<=mins(s[0]))return`Revisa ${s[2]||'la actividad'}: termina antes de empezar`;for(const p in D.b)for(const b of D.b[p])if(b.a&&b.b&&mins(b.b)<=mins(b.a))return`Revisa ${b.n||'el cole'}: la hora de salida es anterior a la de entrada`;for(const c of D.c)if(c.a&&c.b&&mins(c.b)<=mins(c.a))return'Revisa los ratos fijados: la hora final es anterior a la inicial';return''}
function doGen(w,msg){const man=S.shop.items.filter(x=>x.ing&&!x.done).length;
  if(S.shop.wk&&S.shop.wk!==w&&man)return open('cambio',{w,n:man});finGen(w,msg)}
function finGen(w,keep){act(keep?'Lista nueva, con lo pendiente incluido':'Lista de la compra preparada',()=>{if(keep)S.shop.items.filter(x=>x.ing&&!x.done).forEach(x=>S.shop.items.push({id:uid(),n:itName(x),qt:qShop(x.ing,x.q),sec:itSec(x),done:false}));genShop(w);ui.tab='compra'})}
P.cambio=l=>sheet('Queda compra pendiente',`<p>En la lista hay ${l.n} ${l.n===1?'ingrediente':'ingredientes'} sin comprar de la semana del ${wkName(S.shop.wk)}.</p>${btn('gk','Mantenerlos en la lista nueva','pri full')}${btn('gd','Quitarlos','sec full')}`);

// ---------- acciones
const A={
 tab:e=>{noToast();ui.tab=e.t;render();$('#main').scrollTop=0},det:e=>{ui.det[e.k]=!e.o;render()},close:()=>close(),undo:()=>{const u=$('#toast')._u;$('#toast').className='';if(u)u()},cfg:()=>open('cfg',{d:S.cfg}),
 start(){const d=topL().d;S.cfg.pers=d.p;S.cfg.ok=true;if(d.n.a1.trim())who('a1').n=d.n.a1.trim();if(d.n.a2.trim())who('a2').n=d.n.a2.trim();
  const k=d.k.split(/,| y /).map(x=>x.trim()).filter(Boolean);if(k.length)S.fam.people=[...ppl('a'),...k.map((n,i)=>({id:'k'+(i+1),n,r:'k',c:[3,5,4,2,6,7][i%6]}))];save();close()},
 dpers:e=>{topL().d.p=clampP(topL().d.p+ +e.n);paint(topL())},
 wk:e=>{ui.wk=addD(ui.wk,+e.n);render()},hist:()=>open('hist'),prev:()=>{ui.prev=!ui.prev;render()},
 auto(){let n=0;const b=JSON.stringify(S);n=autoFill(ui.wk);if(!n)return toast('No quedan huecos por rellenar');commit();toast(n===1?'1 plato añadido':n+' platos añadidos',undoTo(b))},
 gen(){if(!Object.keys(needs(ui.wk,today()>ui.wk?today():ui.wk)).length)return toast('Añade antes algún plato a los días que quedan');doGen(ui.wk)},
 regen:()=>act('Lista actualizada',()=>genShop(S.shop.wk)),gk:()=>{const w=topL().w;close();finGen(w,true)},gd:()=>{const w=topL().w;close();finGen(w)},
 goshop(){const n=addD(monday(today()),7);ui.wk=Object.keys(needs(n,n)).length?n:monday(today());ui.tab='menu';render();toast('Elige los platos y pulsa «Sacar lista de la compra»')},
 pick:e=>{ui.pq='';ui.pcat=e.m==='d'?'desayuno':'*';open('pick',{d:e.d,m:e.m,rep:e.rep})},
 pcat:e=>{ui.pcat=e.v;render()},cat:e=>{ui.cat=e.v;render();$('#main').scrollTop=0},
 dopick:e=>setPick(mkEnt(recOf(e.id))),free:e=>setPick({id:uid(),nm:e.n,p:S.cfg.pers}),
 ent:e=>open('ent',{d:e.d,m:e.m,i:+e.i}),
 epers:e=>{const l=topL(),x=ents(l.d,l.m)[l.i];x.p=clampP(x.p+ +e.n);commit()},
 skip(){const l=topL(),x=ents(l.d,l.m)[l.i];x.x?delete x.x:x.x=1;close();commit()},
 otro(){const l=topL(),x=ents(l.d,l.m)[l.i];act('Cambiado. Si no te convence, pulsa otra vez',()=>{const p=S.plan[l.d][l.m].slice();S.plan[l.d][l.m]=[];autoFill(monday(l.d),{d:l.d,m:l.m},x.r||'-');const n=ents(l.d,l.m)[0];if(n){n.p=x.p;p[l.i]=n}S.plan[l.d][l.m]=p})},
 swap(){const l=topL();close();A.pick({d:l.d,m:l.m,rep:l.i})},
 move:e=>mv(e.d,null),movem:e=>mv(null,e.m),
 delent(){const l=topL();close();act('Plato quitado',()=>ents(l.d,l.m).splice(l.i,1))},
 rec:e=>open('receta',{id:e.id,p:+e.p||racDe(recOf(e.id))}),rpers:e=>{topL().p=clampP(topL().p+ +e.n);paint(topL())},
 fav:e=>{const i=S.fav.indexOf(e.id);i<0?S.fav.push(e.id):S.fav.splice(i,1);commit()},
 toplan:e=>open('toplan',{id:e.id,p:topL().p,w:monday(today())}),lw:e=>{topL().w=addD(topL().w,+e.n);paint(topL())},
 doplan(e){const l=topL(),r=recOf(l.id);close();act(`Añadido al ${DN[dow(e.d)]}`,()=>addEnt(e.d,e.m,{...mkEnt(r),p:l.p}))},
 newrec:()=>editRec(),editrec:e=>editRec(recOf(e.id)),
 idel:e=>{topL().d.ing.splice(+e.i,1);paint(topL())},iadd:e=>{const d=topL().d;if(!d.ing.some(x=>x[0]===e.id))d.ing.push([e.id,ingOf(e.id).u?1:'']);paint(topL());const a=topL().el.querySelectorAll('.ir input');a.length&&a[a.length-1].focus()},
 inew:e=>open('newing',{d:{n:cap(e.n.trim()),u:'',sec:guess(e.n),k:''}}),
 saveing(){const d=topL().d,id='i_'+uid(),u=d.u==='ud';S.ing[id]={id,n:d.n,sec:d.sec,k:d.k===''?null:+d.k,u:u?'ud':'',g:u?100:0,ml:d.u==='ml',c:SECS[d.sec][1],f:'o'};save();close();A.iadd({id})},
 saverec(){const l=topL(),d=l.d;if(!d.n.trim())return toast('Ponle un nombre a la receta');const s=d.st.split('\n').map(x=>x.trim()).filter(Boolean),ing=d.ing.map(([i,q])=>[i,parseFloat(String(q).replace(',','.'))||0]);const z=ing.find(x=>!(x[1]>0));if(z)return toast('Falta la cantidad de '+ingOf(z[0]).n.toLowerCase());
  const r={id:d.id,n:d.n.trim(),cat:d.cat,t:+d.t||0,m:d.m,sv:+d.sv>0?+d.sv:4,ing,s,k:d.k===''||d.k==null?null:+d.k};S.rec[r.id]=r;close();commit();toast('Receta guardada');if(l.nw)A.rec({id:r.id})},
 delrec(){const id=topL().d.id,or=REC[id]&&S.rec[id];close();if(!or)close();act(or?'Receta original recuperada':'Receta borrada',()=>{if(S.rec[id])delete S.rec[id];else S.hid.push(id);if(!or)S.fav=S.fav.filter(x=>x!==id)})},
 unhide:()=>{S.hid=[];commit();toast('Recetas recuperadas')},
 tick(e){const x=S.shop.items.find(i=>i.id===e.id);x.done=!x.done;if(Native)Native.buzz();commit()},
 usual(e){const x=S.shop.items.find(i=>!i.ing&&!i.done&&norm(i.n)===norm(e.n));if(x){S.shop.items=S.shop.items.filter(i=>i!==x);S.cnt[e.n]=Math.max(0,(S.cnt[e.n]||1)-1)}else addItem(e.n);const c=$('#main .chips').scrollLeft;commit();$('#main .chips').scrollLeft=c},
 item(e){const x=S.shop.items.find(i=>i.id===e.id);open('item',{id:e.id,d:{n:x.n||'',qt:x.qt||'',sec:itSec(x)}})},
 have(){const x=S.shop.items.find(i=>i.id===topL().id);close();act('Quitado de la lista',()=>takeOut(x))},
 saveitem(){const l=topL(),x=S.shop.items.find(i=>i.id===l.id),o=itSec(x);if(!x.ing){if(l.d.n.trim())x.n=l.d.n.trim();x.qt=l.d.qt.trim();x.sec=l.d.sec}if(l.d.sec!==o)S.secMem[norm(itName(x))]=l.d.sec;close();commit()},
 finish:()=>act('Compra terminada',()=>S.shop.items.filter(x=>x.done).forEach(takeOut)),
 share:()=>{const t=shopText();Native?Native.share(t):toast('Enviar solo funciona en el móvil')},
 tf:e=>{ui.tf=e.v;render()},tdone:()=>{ui.done=!ui.done;render()},
 task:e=>{const t=S.tasks.find(x=>x.id===e.id);open('task',{id:e.id,d:t?{t:t.t,w:t.w,due:t.due||''}:{t:'',w:ui.tf==='*'?'':ui.tf,due:''}});if(!t)topL().el.querySelector('input').focus()},
 dw:e=>{topL().d.w=e.v;paint(topL())},dd:e=>{topL().d.due=e.v;paint(topL())},
 savetask(){const l=topL(),d=l.d;if(!d.t.trim())return toast('Escribe qué hay que hacer');const o=S.tasks.find(x=>x.id===l.id),n={t:d.t.trim(),w:d.w,due:d.due||null};o?Object.assign(o,n):S.tasks.push({id:uid(),...n,done:null});close();commit();toast('Tarea guardada')},
 deltask(){const id=topL().id;close();act('Tarea borrada',()=>S.tasks=S.tasks.filter(x=>x.id!==id))},
 tdo(e){const t=S.tasks.find(x=>x.id===e.id);t.done?(t.done=null,commit()):act('Tarea hecha',()=>t.done=today())},
 tclean:()=>act('Tareas hechas borradas',()=>S.tasks=S.tasks.filter(x=>!x.done)),
 fv:e=>{ui.fv=e.v;render()},fwk:e=>{ui.fday=addD(ui.fday,+e.n);render()},fday:e=>{ui.fday=e.d;if(e.go){ui.fv='dia';$('#main').scrollTop=0}render()},
 people:()=>open('people',{d:clone(S.fam.people)}),pcol:e=>{const p=topL().d[+e.i];p.c=(p.c+1)%COLS.length;paint(topL())},padd:()=>{const d=topL().d;d.push({id:'p'+uid(),n:'',r:'c',c:d.length%COLS.length});paint(topL())},pdel:e=>{topL().d.splice(+e.i,1);paint(topL())},
 psave(){const d=topL().d.filter(p=>p.n.trim());if(!d.some(p=>p.r==='a'))return toast('Tiene que haber al menos un adulto');d.forEach(p=>{p.n=p.n.trim();p.v=Math.max(0,Math.min(240,Math.round(+p.v)||0))});close();act('Personas guardadas',()=>{S.fam.people=d;if(!who(ui.tf))ui.tf='*'})},
 holq:e=>{const q=topL().d.q,i=q.indexOf(e.v);i<0?q.push(e.v):q.splice(i,1);paint(topL())},hol:()=>open('hol',{d:{n:'',a:'',b:'',q:[]}}),hadd(){const l=topL(),d=l.d;if(!d.q.length)return toast('Elige de quién son los días');if(!d.a)return toast('Elige desde qué día');const b=d.b||d.a;if(b<d.a)return toast('La fecha final es anterior a la inicial');S.fam.hol.push({id:uid(),n:d.n.trim(),a:d.a,b,q:[...d.q]});for(const x in S.fam.over)if(x>=d.a&&x<=b){const o=S.fam.over[x];if(d.q.includes('k'))o.b={};o.w=sinTrab(o.w,d.q)}l.d={n:'',a:'',b:'',q:[]};commit();toast('Días añadidos')},hdel:e=>{S.fam.hol=S.fam.hol.filter(h=>h.id!==e.id);commit()},
 editday:e=>{const normal=!S.fam.over[e.d]&&!holOf(e.d)&&!ppl('a').some(p=>vacOf(e.d,p.id)),l={lib:normal&&!e.nuevo,d:e.d,sc:e.sc||(S.fam.over[e.d]||holOf(e.d)?'one':'tpl'),only:e.only,nuevo:e.nuevo,extra:[]};loadDay(l);open('editday',l)},sc:e=>{const l=topL();if(l.sc===e.v)return;l.sc=e.v;loadDay(l);paint(l)},
 wadd:e=>{const w=topL().D.w,a=w[e.p]=w[e.p]||[];a.push(a.some(x=>x.length<3)?['16:00','19:00']:['09:00','17:00']);paint(topL())},aadd:e=>{const w=topL().D.w,a=w[e.p]=w[e.p]||[];a.push(['19:00','20:00','Deporte']);paint(topL())},wdel:e=>{topL().D.w[e.p].splice(+e.i,1);paint(topL())},
 badd:e=>{const b=topL().D.b,a=b[e.p]=b[e.p]||[];a.push(a.length?{n:'Actividad',a:'17:00',b:'18:00',ll:'',re:''}:{n:'Cole',a:'09:00',b:'16:30',ll:'',re:''});paint(topL())},bdel:e=>{topL().D.b[e.p].splice(+e.i,1);paint(topL())},
 bcopy:e=>{const b=topL().D.b;ppl('k').forEach(k=>{if(k.id!==e.p){b[k.id]=clone(b[e.p]);(topL().extra=topL().extra||[]).push(k.id)}});paint(topL());toast('Horario copiado')},
 cadd:()=>{topL().D.c.push({a:'17:00',b:'19:00',p:'',g:'*'});paint(topL())},cdel:e=>{topL().D.c.splice(+e.i,1);paint(topL())},
 saveday(e){const l=topL(),sc=(e&&e.sc)||l.sc,m=badDay(l.D);if(m)return toast(m);const D=cleanDay(l.D);close();act(sc==='tpl'?`Guardado para todos los ${plD(l.d)}`:`Guardado solo para el ${DN[dow(l.d)]} ${dShort(l.d)}`,()=>{sc==='tpl'?S.fam.tpl[dow(l.d)]=mete(S.fam.tpl[dow(l.d)],D,l):S.fam.over[l.d]=D;ui.fday=l.d;ui.fv='dia'})},
 savewk(){const l=topL(),m=badDay(l.D);if(m)return toast(m);const D=cleanDay(l.D);close();act('Horario guardado de lunes a viernes',()=>{for(let i=0;i<5;i++)S.fam.tpl[i]=mete(S.fam.tpl[i],D,l);ui.fday=l.d;ui.fv='dia'})},
 unover(e){const d=e.d||topL().d;if(!e.d)close();act('Horario normal recuperado',()=>delete S.fam.over[d])},
 htog:e=>{ui.hist[e.w]=!e.o;render()},
 again(e){const n=addD(monday(today()),7);let c=0;closeAll();act('Semana copiada en los huecos libres',()=>{week(e.w).forEach((d,i)=>{for(const m in S.plan[d]||{})if(!ents(addD(n,i),m).length)S.plan[d][m].filter(x=>!x.x).forEach(x=>{addEnt(addD(n,i),m,{...clone(x),id:uid()});c++})});ui.wk=n;ui.tab='menu'})},
 pers:e=>{S.cfg.pers=clampP(S.cfg.pers+ +e.n);commit()},des:()=>{S.cfg.des=!S.cfg.des;commit()},
 exp:()=>Native?Native.exportar(bkName(),JSON.stringify(S)):toast('Solo funciona en el móvil'),sendbk:()=>Native?Native.enviar(bkName(),JSON.stringify(S)):toast('Solo funciona en el móvil'),imp:()=>Native?Native.importar():toast('Solo funciona en el móvil'),
 doimp(){const{o,s}=topL().d;if(!IMP.some(x=>s[x[0]]))return toast('Marca al menos una cosa');closeAll();act('Copia cargada',()=>{const n=fill(o);if(s.menu)for(const k of['cfg','plan','rec','ing','hid','fav','shop','bought','secMem','cnt','batch'])S[k]=n[k];if(s.tareas){S.tasks=n.tasks;S.rut=n.rut;S.citas=n.citas}if(s.cuentas)S.money=n.money;if(s.diario)S.diet=n.diet;if(s.regla)S.reg=n.reg;S.cfg.ok=true;if(s.familia)S.fam=n.fam})}
};
const bkName=()=>'casa_'+today()+'.json';
function setPick(x){const l=topL();close();act('Añadido al menú',()=>{if(l.rep!==undefined)ents(l.d,l.m)[l.rep]=x;else addEnt(l.d,l.m,x)})}
function mv(d,m){const l=topL(),nd=d||l.d,nm=m||l.m;if(nd===l.d&&nm===l.m)return;close();act(`Movido a ${MEALS[nm].toLowerCase()} del ${DN[dow(nd)]}`,()=>{const x=ents(l.d,l.m).splice(l.i,1)[0];addEnt(nd,nm,x)})}
window.onImport=t=>{try{const o=JSON.parse(t);if(!o||o.v!==1||typeof o.plan!=='object'||!o.fam||!Array.isArray(o.tasks))throw 0;open('imp',{d:{o,s:{menu:true,tareas:true,familia:true,cuentas:Array.isArray(o.money)&&o.money.length>0,diario:isO(o.diet)&&Object.keys(o.diet).length>0,regla:Array.isArray(o.reg)&&o.reg.length>0}}})}catch(e){toast('Ese archivo no es una copia de esta app')}};
window.nativeMsg=t=>toast(t);

// ---------- eventos
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='scrim'){if(ev.target===b&&topL().k!=='hola')close();return}const f=A[b.dataset.a];if(f){f(b.dataset,b)}});
let cfT=0;function bind(ev){const e=ev.target;if(e.dataset.b&&L.length){const l=topL(),path=e.dataset.b.split('.');let o=l.k==='editday'?l.D:(l.k==='ia'&&!l.d)||l.k==='casa'||l.k==='nevera'?l.x:l.d;while(path.length>1)o=o[path.shift()];o[path[0]]=e.type==='checkbox'?e.checked:e.value;if(l.k==='mon')monVivo(l);if(l.k==='cfg'){clearTimeout(cfT);cfT=setTimeout(save,600)}if(l.k==='batch')batDias(l);if(e.dataset.r&&ev.type==='change')paint(l);return}
  if(ev.type==='change')return;const s=e.dataset.s;if(s==='q'){ui.q=e.value;$('#rl').innerHTML=recList(ui.q,ui.cat,'rec')}else if(s==='dq'){const l=topL();$('#dl').innerHTML=dBusca(e.value,l)}else if(s==='pq'){ui.pq=e.value;$('#pl').innerHTML=pickList()}
  else if(s==='iq'){const n=norm(e.value),all=Object.values({...ING,...S.ing});$('#is').innerHTML=n?all.filter(g=>norm(g.n).includes(n)).sort((a,b)=>norm(a.n).indexOf(n)-norm(b.n).indexOf(n)).slice(0,6).map(g=>chip('iadd',esc(g.n),false,{id:g.id})).join('')+(all.some(g=>norm(g.n)===n)?'':chip('inew',`Crear «${esc(e.value.trim())}»`,false,{n:e.value})):''}}
document.addEventListener('focusin',ev=>{const e=ev.target;if(e.classList&&e.classList.contains('eur')&&e.value)setTimeout(()=>{try{e.select()}catch(x){}},0)});
document.addEventListener('input',bind);document.addEventListener('change',bind);
document.addEventListener('submit',ev=>{ev.preventDefault();if(ev.target.dataset.f==='tarea'){const v=$('#nt').value.trim();if(!v)return A.task({});$('#nt').value='';act('Apuntada. Tócala para poner quién y cuándo',()=>S.tasks.push({id:uid(),t:cap(v),w:ui.tf==='*'?'':ui.tf,due:null,done:null}));$('#nt').focus();return}
  const i=$('#ni'),v=i.value;if(!v.trim())return;const vs=v.split(/\s*[,;]\s*/).filter(x=>x.trim());if(vs.length>1&&!/\d,\d/.test(v)){i.value='';act(vs.length+' cosas añadidas',()=>vs.forEach(x=>addItem(x)));$('#ni').focus();return}const ok=addItem(v);commit();$('#ni').focus();if(!ok)toast('Ya estaba en la lista');else toast(`Añadido en ${SECS[itSec(S.shop.items[S.shop.items.length-1])][0].toLowerCase()}`)});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')window.goBack();if(ev.key==='Enter'&&topL()&&topL().k==='task'&&ev.target.dataset.b==='t')A.savetask();if(ev.key==='Enter'&&!ev.shiftKey&&topL()&&topL().k==='casa'&&ev.target.dataset.b==='txt'){ev.preventDefault();A.cenvia()}});
let lastDay=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today()!==lastDay){lastDay=today();ui.wk=monday(lastDay);ui.fday=lastDay;if(!L.length)render()}});
nubePantallas();hoyPantallas();cuentasPantallas();iaPantallas();diarioPantallas();casaPantallas();reglaPantallas();loadState();nubeInicio();render();if(!S.cfg.ok)open('hola',{d:{n:{a1:'',a2:''},k:'',p:4}});
