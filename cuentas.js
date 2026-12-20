'use strict';
// Cuentas: cada registro es una foto de lo que hay un día. {id, d: fecha, c: efectivo, i: invertido, ap: aportado a la inversión desde el registro anterior (opcional)}
const eur=n=>Math.round(n).toLocaleString('es-ES',{useGrouping:'always'})+' €';
const eurS=n=>(Math.round(n)>0?'+':Math.round(n)<0?'−':'')+eur(Math.abs(n));
const dY=d=>dShort(d)+' '+d.slice(0,4);
const mons=()=>S.money.filter(x=>x.d).sort((a,b)=>a.d.localeCompare(b.d));
const mT=x=>x.c+x.i;
// Admite 12.345,67  12345.67  12.345  12 345 €
function parseEur(t){t=String(t).replace(/[\s€]/g,'').replace('−','-');if(!t)return null;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return/^-?\d+(\.\d*)?$/.test(t)?+t:NaN}
const inEur=n=>n==null?'':String(Math.round(n*100)/100).replace('.',',');
function mSum(l){ // compara el último registro con el de hace un año o, si no hay, con el primero
  const z=l[l.length-1],y=addD(z.d,-365);let k=0;l.forEach((x,i)=>{if(x.d<=y)k=i});const a=l[k];if(a===z)return null;
  const r=l.slice(k+1),days=diff(a.d,z.d),o={a,z,ch:mT(z)-mT(a),dc:z.c-a.c,di:z.i-a.i,mes:days>=25?(mT(z)-mT(a))/(days/30.44):null};
  let pv=a,ok=true,ap=0;for(const x of r){if(x.ap!=null)ap+=x.ap;else if(x.i!==pv.i)ok=false;pv=x}
  if(ok){o.aho=o.dc+ap;o.mer=o.di-ap}return o}
function mChart(l){const W=358,H=190,x0=64,x1=W-4,y0=H-22,y1=14,t0=l[0].d,sp=Math.max(1,diff(t0,l[l.length-1].d)),mx=Math.max(1,...l.map(x=>Math.max(0,x.c)+Math.max(0,x.i)));
  const st=[1,2,2.5,5,10].map(k=>k*10**Math.floor(Math.log10(mx/2))).find(s=>mx/s<=3.2)||mx,X=x=>x0+(x1-x0)*diff(t0,x.d)/sp,Y=v=>y0-(y0-y1)*v/mx;
  const up=f=>l.map(x=>X(x).toFixed(1)+' '+Y(f(x)).toFixed(1)),C=x=>Math.max(0,x.c),T=x=>C(x)+Math.max(0,x.i);
  const s=l.find(x=>x.id===ui.mp)||l[l.length-1],sx=X(s).toFixed(1);let g='';for(let v=st;v<=mx*1.001;v+=st)g+=`<line x1="${x0}" x2="${x1}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gr"/><text x="${x0-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${eur(v)}</text>`;
  return`<p class="mr" aria-live="polite"><b>${dY(s.d)}</b>: ${eur(mT(s))} en total</p><svg class="mch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del ${dY(l[0].d)} al ${dY(l[l.length-1].d)}. De ${eur(mT(l[0]))} a ${eur(mT(l[l.length-1]))}.">
  <path d="M${up(T).join('L')}L${up(C).reverse().join('L')}Z" class="ai"/><path d="M${up(C).join('L')}L${x1} ${y0}L${x0} ${y0}Z" class="ac"/><path d="M${up(C).join('L')}" class="gap"/>${g}
  <line x1="${sx}" x2="${sx}" y1="${y1-6}" y2="${y0}" class="cu"/><circle cx="${sx}" cy="${Y(T(s)).toFixed(1)}" r="5" class="pt"/><line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" class="ba"/>
  <text x="${x0}" y="${H-5}">${dY(l[0].d)}</text><text x="${x1}" y="${H-5}" text-anchor="end">${dY(l[l.length-1].d)}</text>
  ${l.map((x,i)=>{const a=i?(X(l[i-1])+X(x))/2:x0-10,b=i<l.length-1?(X(x)+X(l[i+1]))/2:W;return`<rect data-a="mpt" data-id="${esc(x.id)}" x="${a.toFixed(1)}" y="0" width="${Math.max(1,b-a).toFixed(1)}" height="${H}" fill="transparent"/>`}).join('')}</svg>`}
const mRow=(t,v,n='')=>`<div class="mrow"><span>${t}${n?`<small>${n}</small>`:''}</span><b>${v}</b></div>`;
function cuentasPantallas(){
V.cuentas=()=>{const l=mons(),ant=btn('mant',ic('plus')+'Añadir un apunte de antes','txt');if(!l.length)return head('Cuentas')+`<div class="empty"><h2>¿Cuánto tenéis?</h2><p>Apunta lo que hay en efectivo y lo que hay invertido. Hazlo una vez al mes y verás si vais ahorrando.</p>${btn('mon','Apuntar lo que tenemos','pri')}${ant}</div>`;
  const z=l[l.length-1],pv=l[l.length-2],t=mT(z),o=l.length>1?mSum(l):null;
  return head('Cuentas')+`<div class="mh"><span>En total</span><b>${eur(t)}</b><small>Apuntado ${dRel(z.d)}</small></div>
  <section class="mbox"><div class="mrow"><span><i class="sc"></i>Efectivo</span><b>${eur(z.c)}</b></div><div class="mrow"><span><i class="si"></i>Invertido</span><b>${eur(z.i)}</b></div></section>
  ${btn('mon','Actualizar cantidades','pri full')}
  ${o?`<section class="mbox"><h3>${o.ch>=1?'Tenéis más que antes':o.ch<=-1?'Tenéis menos que antes':'Estáis igual que antes'}</h3>
  ${mRow('Desde la última vez',eurS(mT(z)-mT(pv)),dY(pv.d))}${o.a!==pv?mRow('Desde el '+dY(o.a.d),eurS(o.ch)):''}${o.mes!=null?mRow('De media al mes',eurS(o.mes)):''}
  ${o.aho!=null?mRow(o.aho<0?'Habéis gastado de lo ahorrado':'Habéis ahorrado',o.aho<0?eur(-o.aho):eur(o.aho),'desde el '+dY(o.a.d))+mRow(o.mer<0?'La inversión ha bajado':'La inversión ha subido',eur(Math.abs(o.mer)),'sin contar lo que habéis metido'):'<p class="hint">Aquí se mezcla lo que ahorráis con lo que suba o baje la inversión. Para separarlo, indica cuánto metéis en ella al actualizar las cantidades.</p>'}</section>
  <section class="mbox"><h3>Evolución</h3>${mChart(l)}<p class="lg"><i class="sc"></i>Efectivo <i class="si"></i>Invertido</p></section>`:'<p class="hint mid">Cuando lo apuntes otro día, aquí verás si vais a más o a menos.</p>'}
  <section class="tg"><h3>Lo apuntado</h3>${ant}${l.slice().reverse().slice(0,ui.mall?999:6).map(x=>`<button class="line" data-a="mon" data-id="${esc(x.id)}"><span>${dY(x.d)}<small>${eur(x.c)} en efectivo, ${eur(x.i)} invertido</small></span><em>${eur(mT(x))}</em></button>`).join('')}${l.length>6&&!ui.mall?btn('mall',`Ver todo (${l.length})`,'txt'):''}</section>`};
P.mon=l=>{const d=l.d,p=mons().filter(x=>x.d<d.d&&x.id!==l.id).pop(),f=(k,t,h='')=>`<label>${t}<input class="in eur" inputmode="${k==='ap'?'text':'decimal'}" data-b="${k}" value="${esc(d[k])}" placeholder="${h}" autocomplete="off"></label>`;
  const fe=`<label>Fecha<input class="in" type="date" data-b="d" data-r="1" max="${today()}" value="${esc(d.d)}"></label>`;return sheet(l.ant?'Apunte de antes':l.id?'Cambiar lo apuntado':'¿Cuánto tenéis ahora?',`${l.ant?fe:''}${f('c','Efectivo: cuentas del banco y dinero en mano',p?'Antes: '+eur(p.c):'0 €')}${f('i','Invertido: fondos, acciones, planes',p?'Antes: '+eur(p.i):'0 €')}
  ${p&&!l.id&&!l.ant?'<p class="hint">Si algo no ha cambiado, déjalo vacío.</p>':''}
  ${p?f('ap','¿Cuánto habéis metido en inversión desde la última vez? (opcional)','Por ejemplo: 300')+`<p class="hint">Desde el ${dY(p.d)}. Así se separa lo que ahorráis de lo que gana o pierde la inversión. Si habéis sacado dinero, ponlo con un menos delante.</p>`:''}
  ${l.ant?'':fe}${l.id?btn('mdel','Borrar','txt bad'):''}`,btn('msave','Guardar','pri full')+(l.ant?btn('msave','Guardar y añadir otro','sec full',{otro:1}):''))};
Object.assign(A,{
mon:e=>{const x=S.money.find(m=>m.id===(e.id||'m_'+today()));open('mon',{id:x&&x.id,d:x?{c:inEur(x.c),i:inEur(x.i),ap:inEur(x.ap),d:x.d}:{c:'',i:'',ap:'',d:today()}});if(!x)topL().el.querySelector('.eur').focus()},
mant:()=>open('mon',{ant:true,d:{c:'',i:'',ap:'',d:''}}),
msave(ev){const l=topL(),d=l.d;if(!d.d)return toast('Elige la fecha');if(d.d>today())return toast('La fecha no puede ser futura');const p=mons().filter(x=>x.d<d.d&&x.id!==l.id).pop(),v={};
  for(const k of['c','i','ap']){v[k]=parseEur(d[k]);if(Number.isNaN(v[k]))return toast('Escribe solo números, por ejemplo 12.500')}
  if(l.ant&&(v.c==null||v.i==null))return toast('Escribe las dos cantidades. Si no había nada, pon 0');
  if(v.c==null&&v.i==null&&!p)return toast('Escribe al menos una cantidad');
  const ex=S.money.find(x=>x.id==='m_'+d.d&&x.id!==l.id);for(const k of['c','i'])if(v[k]==null)v[k]=ex?ex[k]:p&&!l.id?p[k]:0;if(!p)v.ap=null;else if(v.ap==null&&ex)v.ap=ex.ap;
  close();act('Cuentas guardadas',()=>{const id='m_'+d.d;S.money=S.money.filter(x=>x.id!==l.id&&x.id!==id);S.money.push({id,d:d.d,...v});ui.mp=null});if(ev&&ev.otro){const n=mons().length;A.mant();toast(`Guardado. Ya tienes ${n} ${n===1?'apunte':'apuntes'}`)}},
mdel(){const id=topL().id;close();act('Registro borrado',()=>S.money=S.money.filter(x=>x.id!==id))},
mpt:e=>{ui.mp=e.id;render()},mall:()=>{ui.mall=true;render()}})}
