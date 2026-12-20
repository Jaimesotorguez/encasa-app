'use strict';
// Cuentas: cada registro es una foto de lo que hay un día. {id, d: fecha, c: efectivo, i: invertido, ap: aportado a la inversión desde el registro anterior (opcional), cp/ip: lo que suma cada parte [{id,n,v}]}
const eur=n=>Math.round(n).toLocaleString('es-ES',{useGrouping:'always'})+' €';
const eurS=n=>(Math.round(n)>0?'+':Math.round(n)<0?'−':'')+eur(Math.abs(n));
const dY=d=>dShort(d)+' '+d.slice(0,4);
const suma2=a=>Math.round(a.reduce((s,x)=>s+(+x.v||0),0)*100)/100;
const mons=()=>S.money.filter(x=>x.d).map(x=>x.cp||x.ip?{...x,c:x.cp?suma2(x.cp):x.c,i:x.ip?suma2(x.ip):x.i}:x).sort((a,b)=>a.d.localeCompare(b.d));
const mT=x=>x.c+x.i;
// Admite 12.345,67  12345.67  12.345  12 345 €
function parseEur(t){t=String(t).replace(/[\s€]/g,'').replace('−','-');if(!t)return null;if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,'');return/^-?\d+(\.\d*)?$/.test(t)?+t:NaN}
// «3.200 + 1.537» también vale
const sumEur=t=>{const l=String(t).split('+').filter(x=>x.trim()).map(parseEur);return l.length?Math.round(l.reduce((a,b)=>a+b,0)*100)/100:null};
const inEur=n=>n==null?'':String(Math.round(n*100)/100).replace('.',',');
const ponEur=n=>n==null?'':n.toLocaleString('es-ES',{useGrouping:'always',maximumFractionDigits:2});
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
const partes=(l,u)=>l&&(l.length>1||(l[0]&&l[0].n))?l.map((x,i)=>`<div class="cs"><span>${esc(x.n||u+' '+(i+1))}</span><span>${eur(x.v)}</span></div>`).join(''):'';
const mRow=(t,v,n='')=>`<div class="mrow"><span>${t}${n?`<small>${n}</small>`:''}</span><b>${v}</b></div>`;
const monT=a=>{const v=a.map(x=>sumEur(x.v));return v.some(x=>Number.isNaN(x))?null:Math.round(v.reduce((s,x)=>s+(x||0),0)*100)/100};
const monP=l=>mons().filter(x=>x.d<l.d.d&&x.id!==l.id).pop();
const monTx=(l,k)=>{const t=monT(l.d[k]),p=monP(l);return t==null?'Revisa los números':eur(t)+(p&&Math.round(t-p[k])?`<small>${eurS(t-p[k])}</small>`:'')};
const monTot=l=>{const a=monT(l.d.c),b=monT(l.d.i);return a==null||b==null?'':eur(a+b)};
// El total cambia mientras se escribe, sin perder el teclado
function monVivo(l){for(const k of['c','i']){const e=l.el.querySelector('#m'+k);if(e)e.innerHTML=monTx(l,k)}const t=l.el.querySelector('#mt');if(t)t.textContent=monTot(l)}
function cuentasPantallas(){
V.cuentas=()=>{const l=mons(),ant=btn('mant',ic('plus')+'Añadir un apunte de antes','txt');if(!l.length)return head('Cuentas')+`<div class="empty"><h2>¿Cuánto tenéis?</h2><p>Apunta lo que hay en efectivo y lo que hay invertido. Hazlo una vez al mes y verás si vais ahorrando.</p>${btn('mon','Apuntar lo que tenemos','pri')}${ant}</div>`;
  const z=l[l.length-1],pv=l[l.length-2],t=mT(z),o=l.length>1?mSum(l):null;
  return head('Cuentas')+`<div class="mh"><span>En total</span><b>${eur(t)}</b><small>Apuntado ${dRel(z.d)}</small></div>
  <section class="mbox"><div class="mrow"><span><i class="sc"></i>Efectivo</span><b>${eur(z.c)}</b></div>${partes(z.cp,'Cuenta')}<div class="mrow"><span><i class="si"></i>Invertido</span><b>${eur(z.i)}</b></div>${partes(z.ip,'Inversión')}</section>
  ${btn('mon','Actualizar cantidades','pri full')}
  ${o?`<section class="mbox"><h3>${o.ch>=1?'Tenéis más que antes':o.ch<=-1?'Tenéis menos que antes':'Estáis igual que antes'}</h3>
  ${mRow('Desde la última vez',eurS(mT(z)-mT(pv)),dY(pv.d))}${o.a!==pv?mRow('Desde el '+dY(o.a.d),eurS(o.ch)):''}${o.mes!=null?mRow('De media al mes',eurS(o.mes)):''}
  ${o.aho!=null?mRow(o.aho<0?'Habéis gastado de lo ahorrado':'Habéis ahorrado',o.aho<0?eur(-o.aho):eur(o.aho),'desde el '+dY(o.a.d))+mRow(o.mer<0?'La inversión ha bajado':'La inversión ha subido',eur(Math.abs(o.mer)),'sin contar lo que habéis metido'):'<p class="hint">Aquí se mezcla lo que ahorráis con lo que suba o baje la inversión. Para separarlo, indica cuánto metéis en ella al actualizar las cantidades.</p>'}</section>
  <section class="mbox"><h3>Evolución</h3>${mChart(l)}<p class="lg"><i class="sc"></i>Efectivo <i class="si"></i>Invertido</p></section>`:'<p class="hint mid">Cuando lo apuntes otro día, aquí verás si vais a más o a menos.</p>'}
  <section class="tg"><h3>Lo apuntado</h3>${ant}${l.slice().reverse().slice(0,ui.mall?999:6).map(x=>`<button class="line" data-a="mon" data-id="${esc(x.id)}"><span>${dY(x.d)}<small>${eur(x.c)} en efectivo, ${eur(x.i)} invertido</small></span><em>${eur(mT(x))}</em></button>`).join('')}${l.length>6&&!ui.mall?btn('mall',`Ver todo (${l.length})`,'txt'):''}</section>`};
P.mon=l=>{const d=l.d,p=monP(l),g=(k,t,ph,u)=>`<section class="ed mg"><h4>${t}<b id="m${k}">${monTx(l,k)}</b></h4>${d[k].map((x,i)=>`<div class="cu"><input class="in" data-b="${k}.${i}.n" value="${esc(x.n)}" placeholder="${i?'Otra':ph}" aria-label="Nombre (opcional)" autocomplete="off"><input class="in eur" inputmode="decimal" data-b="${k}.${i}.v" value="${esc(x.v)}" placeholder="0 €" aria-label="Cantidad${x.n?' en '+esc(x.n):''}" autocomplete="off">${d[k].length>1?ib('mqui','x','Quitar',{k,i}):''}</div>`).join('')}${btn('mmas',ic('plus')+u,'txt',{k})}</section>`;
  const fe=`<label>Fecha<input class="in" type="date" data-b="d" data-r="1" max="${today()}" value="${esc(d.d)}"></label>`;
  return sheet(l.ant?'Apunte de antes':l.id?'Cambiar lo apuntado':'¿Cuánto tenéis ahora?',`${l.ant?fe:''}${g('c','Efectivo','Banco','Sumar otra cuenta')}${g('i','Invertido','Fondo','Sumar otra inversión')}<div class="mrow mtt"><span>En total</span><b id="mt">${monTot(l)}</b></div>
  ${p?det('ap','¿Habéis metido dinero en la inversión? (opcional)',`<label>Cuánto, desde el ${dY(p.d)}<input class="in eur" inputmode="text" data-b="ap" value="${esc(d.ap)}" placeholder="Por ejemplo: 300" autocomplete="off"></label><p class="hint">Así se separa lo que ahorráis de lo que gana o pierde la inversión. Si habéis sacado, ponlo con un menos delante.</p>`,!!d.ap):''}
  ${l.ant?'':fe}${l.id?btn('mdel','Borrar','txt bad'):''}`,btn('msave','Guardar','pri full')+(l.ant?btn('msave','Guardar y añadir otro','sec full',{otro:1}):''))};
// Se parte de las cuentas de la última vez: solo hay que tocar el número que haya cambiado
const filas=(x,k)=>{const l=x&&x[k+'p'];return l&&l.length?l.map(y=>({id:y.id,n:y.n||'',v:ponEur(y.v)})):[{id:uid(),n:'',v:x?ponEur(x[k]):''}]};
Object.assign(A,{
mon:e=>{const x=mons().find(m=>m.id===(e.id||'m_'+today())),u=x||mons().pop();ui.det.ap=undefined;open('mon',{id:x&&x.id,d:{c:filas(u,'c'),i:filas(u,'i'),ap:x?inEur(x.ap):'',d:x?x.d:today()}});if(!u)topL().el.querySelector('.eur').focus()},
mant:()=>{ui.det.ap=undefined;open('mon',{ant:true,d:{c:filas(null,'c'),i:filas(null,'i'),ap:'',d:''}})},
mmas(e){const l=topL(),a=l.d[e.k];a.push({id:uid(),n:'',v:''});paint(l);l.el.querySelector(`[data-b="${e.k}.${a.length-1}.v"]`).focus()},
mqui(e){const l=topL();l.d[e.k].splice(+e.i,1);paint(l)},
msave(ev){const l=topL(),d=l.d;if(!d.d)return toast('Elige la fecha');if(d.d>today())return toast('La fecha no puede ser futura');const p=monP(l),v={},vac={};
  for(const k of['c','i']){const q=d[k].map(x=>({id:x.id,n:x.n.trim(),v:sumEur(x.v)}));if(q.some(x=>Number.isNaN(x.v)))return toast('Escribe solo números, por ejemplo 12.500');vac[k]=q.every(x=>x.v==null);v[k+'p']=q.filter(x=>x.v!=null||x.n).map(x=>({...x,v:x.v||0}));v[k]=suma2(v[k+'p'])}
  v.ap=parseEur(d.ap);if(Number.isNaN(v.ap))return toast('Escribe solo números, por ejemplo 300');
  if(l.ant&&(vac.c||vac.i))return toast('Escribe las dos cantidades. Si no había nada, pon 0');
  if(vac.c&&vac.i)return toast('Escribe al menos una cantidad');
  const ex=S.money.find(x=>x.id==='m_'+d.d&&x.id!==l.id);if(!p)v.ap=null;else if(v.ap==null&&ex)v.ap=ex.ap;
  close();act('Cuentas guardadas',()=>{const id='m_'+d.d;S.money=S.money.filter(x=>x.id!==l.id&&x.id!==id);S.money.push({id,d:d.d,...v});ui.mp=null});if(ev&&ev.otro){const n=mons().length;A.mant();toast(`Guardado. Ya tienes ${n} ${n===1?'apunte':'apuntes'}`)}},
mdel(){const id=topL().id;close();act('Registro borrado',()=>S.money=S.money.filter(x=>x.id!==id))},
mpt:e=>{ui.mp=e.id;render()},mall:()=>{ui.mall=true;render()}})}
