'use strict';
// Bizcocho: las cantidades normales son para un molde de 8 raciones
REC.bizcocho.sv=8; REC.bizcocho.ing=REC.bizcocho.ing.map(([i,q])=>[i,q*2]);

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const num=n=>Math.round(n).toLocaleString('es-ES',{useGrouping:'always'});
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const listY=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];

// ---------- fechas (siempre en hora local)
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());
const dow=s=>(dt(s).getDay()+6)%7;
const monday=s=>addD(s,-dow(s));
const week=m=>[0,1,2,3,4,5,6].map(i=>addD(m,i));
const diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const DN=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'],DL=['L','M','X','J','V','S','D'];
const MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dShort=s=>dt(s).getDate()+' '+MN[dt(s).getMonth()];
const wkName=m=>{const e=addD(m,6);return dt(m).getMonth()===dt(e).getMonth()?dt(m).getDate()+' al '+dShort(e):dShort(m)+' al '+dShort(e)};
const wkRel=m=>{const n=diff(monday(today()),m)/7;return n===0?'Esta semana':n===1?'La semana que viene':n===-1?'La semana pasada':n>0?'Dentro de '+n+' semanas':'Hace '+(-n)+' semanas'};
const dRel=s=>{const n=diff(today(),s);return n===0?'hoy':n===1?'mañana':n===-1?'ayer':n<0?'hace '+(-n)+' días':n<7?'el '+DN[dow(s)]:'el '+dShort(s)};

// ---------- estado
const COLS=['#2C6FD1','#B5471B','#2E8B4A','#A83C88','#8A6200','#14808A','#6A4FC0','#B02A46'];
const emptyDay=()=>({w:{},b:{},c:[]});
const fresh=()=>({v:1,cfg:{pers:4,des:false,ok:false},plan:{},rec:{},ing:{},hid:[],fav:[],shop:{wk:null,from:null,sig:'',items:[]},bought:{},secMem:{},cnt:{},tasks:[],money:[],diet:{},rut:[],citas:[],reg:[],batch:{},
  fam:{people:[{id:'a1',n:'Yo',r:'a',c:0},{id:'a2',n:'Mi mujer',r:'a',c:1},{id:'k1',n:'Niña 1',r:'k',c:3},{id:'k2',n:'Niña 2',r:'k',c:5}],tpl:[0,1,2,3,4,5,6].map(emptyDay),over:{},hol:[]}});
const fill=o=>{const f=fresh();const r={...f,...o};r.cfg={...f.cfg,...o.cfg};r.shop={...f.shop,...o.shop};r.fam={...f.fam,...o.fam};for(const d in r.plan)for(const m in r.plan[d])r.plan[d][m].forEach((e,i)=>{if(!e.id)e.id=(e.r||e.nm)+'#'+i});return r};
const Native=typeof window!=='undefined'?window.Native:null;
let S=fresh();
function loadState(){let t=null;try{t=Native?Native.load():localStorage.getItem('casa')}catch(e){}
  if(t)try{S=fill(JSON.parse(t))}catch(e){}}
let saveErr=false;
function save(){const t=JSON.stringify(S);try{if(Native){saveErr=!Native.save(t)}else localStorage.setItem('casa',t)}catch(e){saveErr=true}if(typeof nubeToca==='function')nubeToca()}

// ---------- recetas
const ingOf=id=>S.ing[id]||ING[id]||{id,n:id,sec:'otros',k:null,u:'',g:0,c:'#aaa',f:'o'};
const recOf=id=>S.rec[id]||REC[id];
const allRec=()=>Object.values({...REC,...S.rec}).filter(r=>!S.hid.includes(r.id)).sort((a,b)=>a.n.localeCompare(b.n,'es'));
const known=r=>r.ing.every(([i])=>ingOf(i).k!=null);
const autoK=r=>r.ing.reduce((s,[i,q])=>{const g=ingOf(i);return s+(g.u?q*(g.g||0):q)*(g.k||0)/100},0)/(r.sv||4);
const kcal=r=>r.k!=null&&r.k!==''?+r.k:r.ing.length&&known(r)?autoK(r):null;
const isVeg=r=>!r.ing.some(([i])=>{const g=ingOf(i);return g.meat||['carne','charcu','pesca'].includes(g.sec)});
const plural=(u,q)=>q<=1?u:u==='ud'?'uds':u+(/[nlrd]$/.test(u)?'es':'s');
const frac=q=>{const w=Math.floor(q+1e-6),f=q-w;const s=f<.13?'':f<.38?'¼':f<.63?'½':f<.88?'¾':null;if(s===null)return String(w+1);return (w||!s?w:'')+s||'¼'};
const bigQ=(q,ml)=>q>=1000?(Math.round(q/50)/20).toLocaleString('es-ES')+(ml?' l':' kg'):Math.round(q)+(ml?' ml':' g');
function qCook(i,q){const g=ingOf(i);if(g.u)return frac(q)+' '+plural(g.u,q);
  if(q<=0.01)return'';if(i==='sal'||i==='pimienta'||i==='nuezmoscada'||(!g.ml&&q<=2))return 'al gusto';
  if(g.sec==='despensa'&&!g.ml&&q<=12)return q<=4?'1 cucharadita':q<=8?'2 cucharaditas':'1 cucharada';
  return bigQ(q>=20?Math.round(q/5)*5:q,g.ml)}
function qShop(i,q){if(i==='ajo'){const c=Math.ceil(q/10);return c+(c===1?' cabeza':' cabezas')}const g=ingOf(i);if(g.u)return Math.ceil(q-.05)+' '+plural(g.u,Math.ceil(q-.05));return bigQ(q>=50?Math.ceil(q/10-1e-6)*10:Math.ceil(q),g.ml)}

// Plato visto desde arriba, dibujado con los ingredientes de cada receta
const plateC={};
function plate(r){const key=r.id+r.ing.map(x=>x.join()).join();if(plateC[key])return plateC[key];
  let h=7;for(const c of r.id+r.n)h=(Math.imul(h,31)+c.charCodeAt(0))|0;const R=()=>{h=(Math.imul(h,1664525)+1013904223)|0;return((h>>>8)&0xffff)/65536};
  const its=r.ing.map(([i,q])=>({g:ingOf(i),w:ingOf(i).u?q*(ingOf(i).g||50):q})).filter(x=>(x.g.f||'o')!=='-'&&x.w>0);
  const sauce=its.filter(x=>x.g.f==='s'&&x.g.id!=='aceite').sort((a,b)=>b.w-a.w)[0];
  let sol=its.filter(x=>x.g.f!=='s').sort((a,b)=>b.w-a.w).slice(0,5);
  const crema=/^crema|salmorejo/i.test(r.n);let base=sauce?sauce.g.c:'#F3E3C3';
  if(crema&&sol[0]){base=sol[0].g.c;sol=sol.slice(1,3).map(x=>({...x,w:x.w/8}))}
  const tot=sol.reduce((s,x)=>s+Math.sqrt(x.w),0)||1;let o='';
  for(const x of sol){const g=x.g,f=g.f||'o',grain=f==='r';const n=Math.max(2,Math.round((grain?46:17)*Math.sqrt(x.w)/tot*(crema?.5:1)));
    for(let j=0;j<n;j++){const a=R()*6.283,d=Math.sqrt(R())*(f==='f'?15:23),X=(50+Math.cos(a)*d).toFixed(1),Y=(50+Math.sin(a)*d).toFixed(1),t=Math.round(R()*180);
      const c=esc(g.c||'#C9A46A'),T=`transform="translate(${X} ${Y}) rotate(${t})"`;
      o+= f==='r'?`<rect ${T} x="-2.6" y="-1.1" width="5.2" height="2.2" rx="1.1" fill="${c}" stroke="#0002" stroke-width=".4"/>`
        :f==='l'?`<rect ${T} x="-8" y="-1.5" width="16" height="3" rx="1.5" fill="${c}" stroke="#0002" stroke-width=".5"/>`
        :f==='f'?`<ellipse ${T} rx="11" ry="5.4" fill="${c}" stroke="#0003" stroke-width=".6"/>`
        :f==='c'?`<rect ${T} x="-4.6" y="-3.8" width="9.2" height="7.6" rx="2" fill="${c}" stroke="#0003" stroke-width=".6"/>`
        :f==='h'?`<path ${T} d="M-6 0Q0-5 6 0Q0 5-6 0" fill="${c}" stroke="#0003" stroke-width=".5"/>`
        :f==='g'?`<path ${T} d="M-4 3A5 5 0 1 1 4 3" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`
        :f==='e'?(j<3?`<g ${T}><ellipse rx="8.5" ry="7" fill="#fff" stroke="#0002" stroke-width=".5"/><circle r="3.5" fill="${c}"/></g>`:'')
        :`<circle ${T} r="4.2" fill="${c}" stroke="#0003" stroke-width=".6"/>`}}
  return plateC[key]=`<svg class="plate" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff" stroke="#B9C9E2" stroke-width="1.5"/><circle cx="50" cy="50" r="42" fill="none" stroke="#1D4E9E" stroke-width="1.6"/><circle cx="50" cy="50" r="34" fill="${esc(base)}"/>${o}</svg>`}

// ---------- menú
const MEALS={d:'Desayuno',c:'Comida',n:'Cena'};
const slots=()=>S.cfg.des?['d','c','n']:['c','n'];
const ents=(d,m)=>(S.plan[d]&&S.plan[d][m])||[];
const addEnt=(d,m,e)=>{(S.plan[d]=S.plan[d]||{});(S.plan[d][m]=S.plan[d][m]||[]).push(e)};
// Las cenas para dos entran con 2 raciones; el resto, con las de Ajustes
const racDe=r=>r&&r.tag==='Cenas para dos'?Math.min(2,S.cfg.pers):S.cfg.pers;
const mkEnt=r=>({id:uid(),r:r.id,nm:r.n,p:racDe(r)});
const entK=e=>{const r=e.r&&recOf(e.r);return r?kcal(r):null};
const dayK=d=>Object.values(S.plan[d]||{}).flat().reduce((s,e)=>s+(e.x?0:entK(e)||0),0);
function eaten(id){const t=today(),o=[];for(const d in S.plan)if(d<=t)for(const m in S.plan[d])if(S.plan[d][m].some(e=>e.r===id&&!e.x))o.push(d);return o.sort().reverse()}
function autoFill(m,solo,evita){const ds=week(m).filter(d=>d>=today()),near=new Set(),cc={};let n=0;
  for(let i=-14;i<14;i++){const d=addD(m,i);for(const k in S.plan[d]||{})for(const e of S.plan[d][k])if(e.r){near.add(e.r);if(i>=0&&i<7){const r=recOf(e.r);if(r)cc[r.cat]=(cc[r.cat]||0)+1}}}
  const all=allRec();
  for(const d of ds)for(const s of slots()){if(ents(d,s).length||(solo&&(solo.d!==d||solo.m!==s)))continue;
    const prev=s==='n'?ents(d,'c').map(e=>(recOf(e.r)||{}).cat):[];
    const ok=all.filter(r=>r.id!==evita&&(r.m||'cn').includes(s));if(!ok.length)continue;
    const mt=r=>r?r.ing.filter(x=>ingOf(x[0]).meat&&!x[0].startsWith('caldo')).map(x=>x[0].replace('fresco','')):[];const rec=new Set([...Object.values(S.plan[d]||{}),...Object.values(S.plan[addD(d,-1)]||{})].flat().flatMap(e=>mt(recOf(e.r))));
    const sc=r=>(mt(r).some(i=>rec.has(i))?3:0)+Math.random()*2+(near.has(r.id)?6:0)+(cc[r.cat]||0)*.9+(prev.includes(r.cat)?3:0)+(S.fav.includes(r.id)?-.8:0)+(dow(d)<5&&r.t>60?2.5:0);
    const r=ok.map(r=>[sc(r),r]).sort((a,b)=>a[0]-b[0])[0][1];addEnt(d,s,mkEnt(r));near.add(r.id);cc[r.cat]=(cc[r.cat]||0)+1;n++}
  return n}

// ---------- compra
function needs(wk,from){const o={};for(const d of week(wk))if(d>=from)for(const m in S.plan[d]||{})for(const e of S.plan[d][m]){const r=!e.x&&e.r&&recOf(e.r);if(r)for(const[i,q]of r.ing)o[i]=(o[i]||0)+q*e.p/(r.sv||4)}return o}
const sigOf=n=>Object.keys(n).sort().map(k=>k+n[k].toFixed(2)).join();
function genShop(wk){const sh=S.shop;const same=sh.wk===wk,from=same&&sh.from?sh.from:(today()>wk?today():wk);
  const n=needs(wk,from),b=S.bought[wk]||{},old={};if(same)sh.items.forEach(x=>{if(x.ing)old[x.ing]=x});
  const man=sh.items.filter(x=>!x.ing);const its=[];
  for(const i in n){const q=n[i]-(b[i]||0);if(q<=n[i]*.02)continue;const o=old[i];its.push({id:'m_'+i,ing:i,q,done:!!(o&&o.done&&o.q>=q*.98)})}
  S.shop={wk,from,sig:sigOf(n),items:[...its,...man]};return its.length}
const shopStale=()=>S.shop.wk&&addD(S.shop.wk,6)>=today()&&sigOf(needs(S.shop.wk,S.shop.from))!==S.shop.sig;
const itName=x=>x.ing?ingOf(x.ing).n:x.n;
const itSec=x=>{const s=S.secMem[norm(itName(x))]||(x.ing?ingOf(x.ing).sec:x.sec);return SECS[s]?s:'otros'};
function guess(name){const n=norm(name);if(S.secMem[n])return S.secMem[n];
  const all=Object.values({...ING,...S.ing}),ex=all.find(g=>norm(g.n)===n);if(ex)return ex.sec;
  if(n.includes('congelad'))return'congel';let best=['',0];
  for(const s in KEYS)for(const k of KEYS[s].split(',')){if(k.length>best[1]&&new RegExp('(^| )'+k+'(s|es)?( |$)').test(n))best=[s,k.length]}
  if(best[0])return best[0];const pa=n.length>3&&all.find(g=>norm(g.n).startsWith(n));return pa?pa.sec:'otros'}
function addItem(name,q){name=cap(name.trim());if(!name)return false;const n=norm(name);
  if(S.shop.items.some(x=>!x.ing&&!x.done&&norm(x.n)===n))return false;
  S.shop.items.push({id:uid(),n:name,qt:q||'',sec:guess(name),done:false});S.cnt[name]=(S.cnt[name]||0)+1;return true}
const usual=()=>{const own=Object.entries(S.cnt).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);const seen=new Set();return[...own,...BASICS].filter(n=>!seen.has(norm(n))&&seen.add(norm(n))).slice(0,24)};
function takeOut(x){if(x.ing&&S.shop.wk){const b=S.bought[S.shop.wk]=S.bought[S.shop.wk]||{};b[x.ing]=(b[x.ing]||0)+x.q}S.shop.items=S.shop.items.filter(y=>y.id!==x.id)}
const bySec=items=>Object.keys(SECS).map(s=>[s,items.filter(x=>itSec(x)===s).sort((a,b)=>itName(a).localeCompare(itName(b),'es'))]).filter(x=>x[1].length);
const shopText=()=>'Lista de la compra\n'+bySec(S.shop.items.filter(x=>!x.done)).map(([s,l])=>'\n*'+SECS[s][0]+'*\n'+l.map(x=>'- '+itName(x)+(x.ing?s==='despensa'?'':' ('+qShop(x.ing,x.q)+')':x.qt?' ('+x.qt+')':'')).join('\n')).join('\n');

// ---------- familia
const DAY0=420,DAY1=1320;
const mins=t=>{const[a,b]=String(t||'0:0').split(':').map(Number);return a*60+(b||0)};
const hm=m=>{m=((m%1440)+1440)%1440;return Math.floor(m/60)+':'+p2(m%60)};
const ppl=r=>S.fam.people.filter(p=>!r||p.r===r);
const who=id=>S.fam.people.find(p=>p.id===id);
const nm=id=>(who(id)||{n:'alguien'}).n;
const colOf=id=>COLS[((who(id)||{c:0}).c||0)%COLS.length];
// Cada periodo dice a quién afecta: 'k' = sin cole, o el id de un adulto = vacaciones. Los antiguos, sin q, son sin cole
const holQ=h=>Array.isArray(h.q)&&h.q.length?h.q:['k'];
const holOf=d=>S.fam.hol.find(h=>h.a<=d&&d<=h.b&&holQ(h).includes('k'));
const vacOf=(d,p)=>S.fam.hol.find(h=>h.a<=d&&d<=h.b&&holQ(h).includes(p));
const sinTrab=(w,ps)=>{const o={...w};for(const p of ps)if(o[p])o[p]=o[p].filter(s=>s.length>2);return o};
const dayOf=d=>{const o=S.fam.over[d];if(o)return o;const t=S.fam.tpl[dow(d)];const v=ppl('a').filter(p=>vacOf(d,p.id)).map(p=>p.id);return holOf(d)||v.length?{...t,b:holOf(d)?{}:t.b,w:sinTrab(t.w,v)}:t};
const okR=x=>x[0]&&x[1];
// Ocupaciones de un adulto: [desde, hasta, nombre]. Sin nombre es trabajo; con nombre, otra actividad (deporte, médico...)
const shifts=(d,p)=>(dayOf(d).w[p]||[]).filter(okR).map(s=>{const a=mins(s[0]),b=mins(s[1]);return{a,b:b>a?b:b+1440,n:s[2]||''}}).sort((x,y)=>x.a-y.a);
const occOn=(d,p)=>[...shifts(addD(d,-1),p).filter(s=>s.b>1440).map(s=>({a:0,b:s.b-1440,n:s.n})),...shifts(d,p).map(s=>({...s,b:Math.min(1440,s.b)}))];
// Rato en que no está disponible: al trabajo se le suma el trayecto de ida y el de vuelta
function workOn(d,p){const v=+(who(p)||{}).v||0,o=[];for(const[x,z]of[[-1,-1440],[0,0],[1,1440]])for(const s of shifts(addD(d,x),p)){const k=s.n?0:v,a=Math.max(0,s.a-k+z),b=Math.min(1440,s.b+k+z);if(b>a)o.push([a,b,s.n])}return o.sort((x,y)=>x[0]-y[0])}
// Horas de la semana, sin trayectos. Un turno de noche cuenta entero en el día en que empieza
function hoursWk(w,p){const o={};for(const d of week(w))for(const s of shifts(d,p))o[s.n]=(o[s.n]||0)+s.b-s.a;return o}
const dayWork=(d,p)=>shifts(d,p).filter(s=>!s.n).reduce((t,s)=>t+s.b-s.a,0);
const hText=m=>{const h=Math.floor(m/60),r=m%60;return[h||!r?h+' h':'',r?r+' min':''].filter(Boolean).join(' ')};
const blocksOn=(d,k)=>(dayOf(d).b[k]||[]).filter(b=>b.a&&b.b&&mins(b.b)>mins(b.a)).map(b=>({...b,A:mins(b.a),B:mins(b.b)})).sort((x,y)=>x.A-y.A);
// En «lleva» y «recoge», '-' quiere decir que no hace falta nadie
const quienT=v=>v==='-'?'no hace falta':who(v)?nm(v):'sin decidir';
const vecino=(l,b,f)=>{const s=l.filter(x=>x.a&&x.b).sort((x,y)=>mins(x.a)-mins(y.a)),i=s.indexOf(b);return s[f==='ll'?i-1:i+1]};
const carer=id=>{const p=who(id);return p&&p.r==='c'};
function segs(d,k){const bl=blocksOn(d,k),ca=(dayOf(d).c||[]).filter(c=>c.a&&c.b&&who(c.p)&&(c.g==='*'||c.g===k)).map(c=>({...c,A:mins(c.a),B:mins(c.b)}));
  const ad=ppl('a').map(p=>[p.id,workOn(d,p.id)]);const cut=new Set([DAY0,DAY1]);
  const put=t=>{if(t>DAY0&&t<DAY1)cut.add(t)};bl.forEach(b=>{put(b.A);put(b.B)});ca.forEach(b=>{put(b.A);put(b.B)});ad.forEach(x=>x[1].forEach(w=>{put(w[0]);put(w[1])}));
  const c=[...cut].sort((a,b)=>a-b),o=[];
  for(let i=0;i<c.length-1;i++){const t=(c[i]+c[i+1])/2;let s;const b=bl.find(b=>b.A<=t&&t<b.B),m=ca.filter(b=>b.A<=t&&t<b.B);
    const an=bl.filter(b=>b.B<=t).pop(),si=bl.find(b=>b.A>t);
    if(b)s={t:'b',n:b.n||'Cole'};else if(an&&si&&an.re==='-'&&si.ll==='-')s={t:'b',n:an.n||'Cole'};else if(m.length)s={t:'w',p:[...new Set(m.map(x=>x.p))]};else{
      const fr=ad.filter(x=>!x[1].some(w=>w[0]<=t&&t<w[1])).map(x=>x[0]);
      if(fr.length)s={t:'w',p:fr};else{const nx=bl.find(b=>b.A>t),pv=bl.filter(b=>b.B<=t).pop();
        // si la lleva o la recoge alguien que cuida de ellas, se queda con ella hasta que haya un adulto libre
        s=pv&&carer(pv.re)?{t:'w',p:[pv.re]}:!pv&&nx&&carer(nx.ll)?{t:'w',p:[nx.ll]}:{t:'x',p:[]}}}
    const l=o[o.length-1];if(l&&l.t===s.t&&l.n===s.n&&String(l.p)===String(s.p))l.b=c[i+1];else o.push({...s,a:c[i],b:c[i+1]})}
  return o}
const porque=(w,v)=>w[2]?'tiene '+w[2].toLowerCase():+v?'trabaja o va de camino':'está trabajando';
// Por qué un adulto no puede llevar (ll) o recoger (re) a esa hora; null si puede
const choca=(d,p,f,t)=>who(p)&&who(p).r==='a'?workOn(d,p).find(w=>w[0]<=(f==='ll'?t-1:t)&&(f==='ll'?t-1:t)<w[1])||null:null;
function warns(d){const o=[],pon=(k,a,b)=>{const x=o.find(x=>x.a===a&&x.b===b);x?x.k.push(k.n):o.push({a,b,k:[k.n]})};for(const k of ppl('k')){for(const b of blocksOn(d,k.id)){const z=b.n||'Cole';
      for(const[f,t,v]of[['ll',b.A,'llevar'],['re',b.B,'recoger']]){if(b[f]==='-')continue;if(!who(b[f]))pon(k,`Falta decidir quién va a ${v} a `,` (${z}, ${hm(t)})`);
        else{const w=choca(d,b[f],f,t);if(w)pon(k,`${nm(b[f])} tiene que ${v} a `,` a las ${hm(t)}, pero a esa hora ${porque(w,who(b[f]).v)}`)}}}
    for(const s of segs(d,k.id))if(s.t==='x')pon(k,'Nadie está con ',` de ${hm(s.a)} a ${hm(s.b)}`)}
  return[...o.map(x=>x.a+listY(x.k)+x.b),...warnCitas(d)]}
const famEmpty=()=>S.fam.tpl.every(t=>!Object.values(t.w).flat().length&&!Object.values(t.b).flat().length)&&!Object.keys(S.fam.over).length;

// ---------- tareas
const whoT=t=>t.w==='*'?'Los dos':t.w&&who(t.w)?nm(t.w):'Sin asignar';
function taskGroups(f){const t=today(),l=S.tasks.filter(x=>!x.done&&(f==='*'||x.w===f||x.w==='*'));
  const g=[['Atrasadas',x=>x.due&&x.due<t],['Hoy',x=>x.due===t],['Próximos 7 días',x=>x.due>t&&diff(t,x.due)<=7],['Más adelante',x=>x.due&&diff(t,x.due)>7],['Sin fecha',x=>!x.due]];
  return g.map(([n,q])=>[n,l.filter(q).sort((a,b)=>(a.due||'').localeCompare(b.due||''))]).filter(x=>x[1].length)}
