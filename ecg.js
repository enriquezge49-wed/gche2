/* GCHE2 · Electrocardiograma (window.KX): quinto módulo de la app.
   Rutas: #electrocardiograma (inicio), -aprender, -aprender-U-L (lección), -practicar, -atlas, -atlas-<patología>,
   -herramientas, -progreso, -guardia. El escenario (trazo de 12 derivaciones + corazón animado) es reutilizable. */
(()=>{
'use strict';
const G=window.G,M=window.ECGM,H=window.ECGH;if(!G||!M||!H)return;
const {$,icon,toast,store,vib}=G;
const COL='#ff3b30';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const BY={};M.DEFS.forEach(d=>BY[d.id]=d);
const R='electrocardiograma';

/* ---------- progreso: en el dispositivo y en la cuenta (colección estudio, documento «electrocardiograma») ---------- */
const KEY='gche2-ecg',KDIB='gche2-ecg-dibujos';
let P=Object.assign({vistas:{},ultima:null,estilo:null,corazon:true},store.get(KEY,{}));
let DIB=store.get(KDIB,{});
let tNube=0;
const CAMPOS=['vistas','ultima','examen','juego','stats','errores','casos','tarjetas','dias','sonido','estilo','corazon'];
const subir=()=>{clearTimeout(tNube);tNube=setTimeout(()=>{const N=window.NUBE;if(!(N&&N.on&&N.user&&N.put))return;const o={id:R,act:Date.now()};CAMPOS.forEach(k=>{if(P[k]!==undefined)o[k]=P[k]});P.act=o.act;store.set(KEY,P);N.put('estudio',o).catch(()=>{})},2500)};
const guardar=()=>{store.set(KEY,P);subir()};
/* si la cuenta trae un avance más completo (otro dispositivo), se une con el local */
const unir=d=>{if(!d||!d.act||(P.act&&d.act<=P.act&&Object.keys(P.vistas).length>=Object.keys(d.vistas||{}).length))return;
  const mas=(a,b)=>Object.assign({},b||{},a||{});P.vistas=mas(P.vistas,d.vistas);
  if((d.act||0)>(P.act||0)){['ultima','examen','juego','stats','errores','casos','tarjetas','sonido'].forEach(k=>{if(d[k]!==undefined)P[k]=d[k]})}
  P.dias=mas(d.dias,P.dias);P.act=Math.max(P.act||0,d.act||0);store.set(KEY,P)};
addEventListener('cx-estudio',()=>{try{const o=window.CX&&CX.col?CX.col('estudio').find(x=>x&&x.id===R):null;if(o)unir(o)}catch(e){}});
/* minutos de estudio del módulo: suman a la racha y a «Tu semana» */
const hoyISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
setInterval(()=>{if(document.hidden||!owns(location.hash.slice(1)))return;P.dias=P.dias||{};const k=hoyISO();P.dias[k]=(P.dias[k]||0)+1;store.set(KEY,P);
  const A=store.get('gche2-actividad',{});A[k]=(A[k]||0)+1;store.set('gche2-actividad',A);if(P.dias[k]%5===0)subir()},60000);
const racha=()=>{const A=store.get('gche2-actividad',{});let n=0;const d=new Date();if(!A[hoyISO()])d.setDate(d.getDate()-1);for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(A[k]){n++;d.setDate(d.getDate()-1)}else break}return n};
const minSemana=()=>{const A=P.dias||{},d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));let m=0;for(let i=0;i<7;i++){const x=new Date(d);x.setDate(d.getDate()+i);const k=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');m+=A[k]||0}return m};

/* ---------- curso ---------- */
const UNI=[
 {t:'Bases del electrocardiograma',ic:'heart',ls:[['Sistema de conducción','normal'],['Potencial de acción e iones','normal'],['Papel, velocidad y calibración','normal'],['Derivaciones y colocación de electrodos','normal'],['Ondas, segmentos e intervalos','normal'],['Caras del corazón y arterias coronarias','iam_inf']]},
 {t:'Lectura sistemática en 8 pasos',ic:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',ls:[['Ritmo','arritmia_sinusal'],['Frecuencia: tres métodos','taqui_sinusal'],['Eje eléctrico','hai'],['Intervalo PR','bav1'],['Complejo QRS','brd'],['Intervalo QT','qtlargo'],['Segmento ST y onda T','iam_ant'],['Crecimientos e hipertrofias','hvi'],['Redacta tu interpretación','normal']]},
 {t:'Arritmias',ic:'bolt',ls:[['Ritmos sinusales','bradi_sinusal'],['Extrasístoles','ev'],['Fibrilación y flutter auricular','fa'],['Taquicardias de QRS estrecho','tsv'],['Taquicardias de QRS ancho','tv'],['Ritmos de paro','fv']]},
 {t:'Bloqueos',ic:'<path d="M5 12h5M14 12h5M10 7v10M14 7v10"/>',ls:[['Bloqueos auriculoventriculares','wenck'],['Bloqueos de rama','bri'],['Hemibloqueos y bloqueo bifascicular','hai']]},
 {t:'Isquemia e infarto',ic:'<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M9 12l2 2 4-4"/>',ls:[['Fases evolutivas del infarto','iam_ant'],['Localización por caras','iam_inf'],['Derivaciones derechas y posteriores','iam_post'],['Equivalentes de infarto','wellens'],['Imitadores de infarto','pericarditis']]},
 {t:'Electrolitos, fármacos y temperatura',ic:'flask',ls:[['Potasio','hiperk'],['Calcio','hipoca'],['QT largo','qtlargo'],['Digoxina','digital'],['Hipotermia','hipotermia']]},
 {t:'Cavidades y síndromes',ic:'layers',ls:[['Crecimientos auriculares','cai'],['Hipertrofias ventriculares','hvi'],['Brugada y preexcitación','wpw'],['Pericardio y tromboembolia pulmonar','derrame']]},
 {t:'Marcapasos',ic:'<rect x="6" y="9" width="12" height="11" rx="3"/><path d="M12 9V3M9 14h6"/>',ls:[['Modos y códigos','mp_ddd'],['Fallas del marcapasos','mp_vvi']]},
 {t:'Variantes normales y errores comunes',ic:'quest',ls:[['Corazón de atleta y repolarización precoz','bradi_sinusal'],['Artefactos','normal'],['Inversión de electrodos y dextrocardia','normal']]},
 {t:'Algoritmos de urgencia',ic:'<path d="M12 3v4M12 17v4M5 12H3M21 12h-2M7 7l-1.5-1.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7"/><circle cx="12" cy="12" r="3"/>',ls:[['Taquicardia con pulso','tsv'],['Bradicardia','bav3'],['Paro cardiaco','fv']]}
];
const TOTAL=UNI.reduce((s,u)=>s+u.ls.length,0);
const vistas=()=>Object.keys(P.vistas).length;
const pct=()=>Math.round(vistas()/TOTAL*100);
const lid=(u,l)=>u+'-'+l;

/* ---------- utilidades de vista ---------- */
const owns=h=>h===R||h.startsWith(R+'-');
const TABS=[['','Inicio'],['aprender','Aprender'],['practicar','Practicar'],['atlas','Atlas'],['herramientas','Herramientas'],['progreso','Mi progreso']];
const head=(trail,title,lead,tab,acts)=>`<nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span>${trail.length?`<a href="#${R}">Electrocardiograma</a>`:'<b>Electrocardiograma</b>'}${trail.map(([t,h])=>`<span>›</span>${h?`<a href="#${h}">${esc(t)}</a>`:`<b>${esc(t)}</b>`}`).join('')}</nav>
  <div class="phead" id="phead"><div><h1 class="rise" style="--i:1">${esc(title)}</h1>${lead?`<p class="lead rise" style="--i:2">${lead}</p>`:''}</div><div class="hact">${acts||''}<a class="ek-guardia rise" style="--i:2" href="#${R}-guardia">${icon('bolt',18)}<span>Modo guardia</span></a></div></div>
  ${tab==null?'':`<div class="ek-tabs rise" style="--i:2" role="tablist">${TABS.map(([k,t])=>`<a role="tab" href="#${R}${k?'-'+k:''}" class="${k===tab?'on':''}">${t}</a>`).join('')}</div>`}`;
const card=(t,body,i,cl)=>`<div class="cx-card glass rise ${cl||''}" style="--i:${i||3}">${t?`<h3>${t}</h3>`:''}${body}</div>`;
const obra=t=>`<div class="ek-obra">${icon('<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>',18)}<span>${t||'En construcción dentro de esta actualización.'}</span></div>`;
const anillo=(p,s)=>`<div class="ek-ring" style="--p:${p};--s:${s||112}px"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" class="b"/><circle cx="18" cy="18" r="15.9" class="f" style="stroke-dasharray:${p} 100"/></svg><span><b>${p}%</b><small>del curso</small></span></div>`;

/* trazos especiales: eje a la medida (rueda hexaxial) y cables de los brazos invertidos */
const rotar=(m,d)=>{const c=Math.cos(d),s=Math.sin(d),r=v=>[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]];m.qrs.forEach(q=>q.v=r(q.v));m.tw.v=r(m.tw.v);if(m.st)m.st.v=r(m.st.v);return m};
const EJE0=(()=>{const m=M.normalMorph();let x=0,y=0;m.qrs.forEach(q=>{x+=q.a*q.v[0];y+=q.a*q.v[1]});return Math.atan2(y,x)})();
const DEJE={};
const defEje=ang=>DEJE[ang]||(DEJE[ang]={id:'eje',cat:'normal',name:'Eje de '+ang+' grados',params:[],info:{},rhythm:g=>M.sinus(g,{rate:()=>70}),morph:()=>rotar(M.normalMorph(),ang*Math.PI/180-EJE0)});
class GenInv extends M.Gen{value(t,o){super.value(t,o);const a=o[0],b=o[1],c=o[2],r=o[3],l=o[4];o[0]=-a;o[1]=c;o[2]=b;o[3]=l;o[4]=r;return o}}
const resolverDef=x=>typeof x==='object'&&x?x:typeof x==='string'&&x.startsWith('@eje:')?defEje(+x.slice(5)):(BY[x]||BY.normal);

/* ======================================================================
   ESCENARIO: trazo de 12 derivaciones + corazón animado + herramientas
   ====================================================================== */
const CARAS=[['Lateral','#34c759',[0,4,10,11]],['Inferior','#0a84ff',[1,2,5]],['Septal','#ff2d92',[6,7]],['Anterior','#ffcc00',[8,9]]];
const CARA_DE=l=>{for(const [n,c,ls] of CARAS)if(ls.includes(l))return [n,c];return l===3?['aVR: ninguna cara (mira la cavidad desde el hombro derecho)','#8e8e93']:['',''];};
const BANDAS={p:['Onda P','#ffc94d'],pr:['Segmento PR','#5ac8c8'],qrs:['QRS','#5fd068'],st:['Segmento ST','#ff7aa2'],t:['Onda T','#b48ce0'],u:['Onda U','#64c8e6']};
const ACT=new Set();let raf=0,ult=0;
const tick=now=>{const dt=Math.min(.1,(now-ult)/1000);ult=now;let n=0;
  for(const s of ACT){if(!s.root.isConnected){s.fin();continue}n++;try{s.paso(dt,now)}catch(e){console.error(e);s.fin()}}
  if(n&&!document.hidden)raf=requestAnimationFrame(tick);else{raf=0;G.release&&G.release('ecg',200)}};
const arranca=()=>{if(!raf&&ACT.size){ult=performance.now();raf=requestAnimationFrame(tick);G.hold&&G.hold('ecg')}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)arranca()});

const BOT=[
  ['pausa','<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>','Pausa'],
  ['lenta','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>','Cámara lenta'],
  ['caras','<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>','Ver caras'],
  ['bandas','<path d="M4 4v16M9 4v16M14 4v16M19 4v16"/>','Bandas de ondas'],
  ['cal','<path d="M6 3v18M18 3v18M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3"/>','Calibrador'],
  ['dib','pen','Dibujar'],
  ['estilo','<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M6 13h3l2-4 2 6 2-3h3"/>','Monitor'],
  ['cor','heart','Corazón']
];

class Escenario{
  constructor(host,o){
    this.o=Object.assign({seed:11,corazon:true,barra:true,mini:false,clave:'',maxH:null},o);
    this.tau=0;this.zoom=1;this.pausa=false;this.lenta=false;this.modo='ver';this.fijo=null;this.cal=null;this.fase=null;
    const mini=this.o.mini;
    host.innerHTML=`<div class="ek-stage${mini?' mini':''}">
      ${this.o.barra?`<div class="ek-bar">${BOT.map(([k,ic,t])=>`<button class="ek-pill" data-k="${k}" aria-pressed="false">${icon(ic,16)}<span>${t}</span></button>`).join('')}</div>`:''}
      ${mini?'':`<div class="ek-dtools" hidden><span>Dibuja con la S Pen o con el dedo. El botón lateral de la pluma borra.</span><span class="sp"></span>${['#ff3b30','#0a84ff','#1d1d1f'].map((c,i)=>`<button class="ek-color${i?'':' on'}" data-c="${c}" style="--c:${c}" aria-label="Color"></button>`).join('')}<button class="ek-mini" data-d="undo">Deshacer</button><button class="ek-mini" data-d="clr">Borrar todo</button></div>`}
      <div class="ek-main"><div class="ek-ecg"><div class="ek-cv"><canvas class="ek-c"></canvas><canvas class="ek-ov"></canvas><canvas class="ek-dib"></canvas></div><div class="ek-pop" hidden></div>${mini?'':`<div class="ek-zoom" aria-label="Zoom del papel"><button data-z="-1" aria-label="Alejar">${icon('<path d="M5 12h14"/>',16)}</button><b>1×</b><button data-z="1" aria-label="Acercar">${icon('<path d="M12 5v14M5 12h14"/>',16)}</button></div>`}<p class="ek-med" hidden></p></div>
      ${mini||this.o.corazon===false?'':`<div class="ek-hp"><div class="ek-hh"></div><div class="ek-fase"><i></i><div><b>Diástole</b><small>Reposo eléctrico</small></div></div><div class="ek-ley"><span><i style="--c:#ffc94d"></i>Aurículas</span><span><i style="--c:#5fd068"></i>Ventrículos</span><span><i style="--c:#b48ce0"></i>Recuperación</span></div></div>`}</div>
      ${mini||!this.o.barra?'':`<p class="ek-hint">${icon('<path d="M9 11V6a2 2 0 0 1 4 0v5M13 10a2 2 0 0 1 4 0v2M9 11a2 2 0 0 0-4 0v3a7 7 0 0 0 7 7h1a6 6 0 0 0 6-6v-3"/>',16)}<span>Toca cualquier punto del trazo para saber qué onda es y qué parte del corazón se está activando.</span></p>`}
    </div>`;
    this.root=host.firstElementChild;this.cv=this.root.querySelector('.ek-c');this.ov=this.root.querySelector('.ek-ov');this.dc=this.root.querySelector('.ek-dib');this.pop=this.root.querySelector('.ek-pop');
    this.v=new M.ECGView(this.cv,mini?{single:this.o.lead??1,dur:this.o.dur||5,rowMM:22,strip:false}:{strip:true,stripLead:1});
    this.v.style=mini?'monitor':(P.estilo||(document.documentElement.classList.contains('dark')?'monitor':'paper'));
    if(!mini&&this.o.corazon!==false){this.cor=new H.Corazon(this.root.querySelector('.ek-hh'));this.root.classList.toggle('sin-cor',!P.corazon)}
    else if(!mini){this.root.classList.add('sin-cor','sin-corazon');const bc=this.root.querySelector('[data-k="cor"]');if(bc)bc.remove()}
    this.trazos=[];this.color='#ff3b30';
    this.eventos();this.setDef(this.o.def,this.o.params);
    /* el escenario se acomoda al ancho real (la vista aparece después de pintarse y la tableta puede girar) */
    this._w=0;this.ro=new ResizeObserver(()=>{const w=this.cv.parentElement.clientWidth;if(w&&Math.abs(w-this._w)>2){this._w=w;clearTimeout(this._rt);this._rt=setTimeout(()=>this.acomoda(),60)}});this.ro.observe(this.root.querySelector('.ek-cv'));
    ACT.add(this);arranca();
  }
  fin(){ACT.delete(this);this.ro&&this.ro.disconnect()}
  setDef(id,params,extra){
    this.def=resolverDef(id);this.params=Object.assign({},params||{});this.inv=!!(extra&&extra.inv);this.llave=JSON.stringify([id,this.params,this.inv]);
    this.gen=new (this.inv?GenInv:M.Gen)(this.def,this.params,this.o.seed);this.v.setGen(this.gen);if(this.cor)this.cor.setDef(this.def);
    this.tau=0;this.cal=null;this.fijo=null;this.pop.hidden=true;this._vi=0;this.acomoda(true);
  }
  maxH(){return this.o.maxH||(this.o.mini?150:Math.max(260,Math.min(innerHeight*.56,540)))}
  acomoda(nuevo){
    const v=this.v,w=this.cv.parentElement,cx=w.scrollWidth?(w.scrollLeft+w.clientWidth/2)/w.scrollWidth:.5,cy=w.scrollHeight?(w.scrollTop+w.clientHeight/2)/w.scrollHeight:.5;
    v.opt.zoom=this.zoom;v.opt.maxH=this.maxH()*this.zoom;v.layout();
    this.root.classList.toggle('zoom',this.zoom>1);const zb=this.root.querySelector('.ek-zoom b');if(zb)zb.textContent=this.zoom+'×';
    requestAnimationFrame(()=>{w.scrollLeft=cx*w.scrollWidth-w.clientWidth/2;w.scrollTop=cy*w.scrollHeight-w.clientHeight/2});
    if(nuevo||this.tau<v.L+.3)this.tau=Math.max(this.tau,v.L+.3);
    for(const c of [this.ov,this.dc]){c.width=this.cv.width;c.height=this.cv.height;c.style.width=v.W+'px';c.style.height=v.H+'px'}
    if(this.pausa)v.renderStatic(this.tau-v.L,true);else{v.origin=null;v.clear();v.lastN=Math.floor((this.tau-v.L+.14)*M.FS);v.drawTo(this.tau,false)}
    this.pintaDib();this.ovSucio=true;
  }
  pausar(on){
    if(on===this.pausa)return;this.pausa=on;const v=this.v;this.fijo=null;this.pop.hidden=true;
    if(on)v.renderStatic(this.tau-v.L,true);else{this.cal=null;this.modoSet('ver');v.origin=null;v.clear();v.lastN=Math.floor((this.tau-v.L+.14)*M.FS);v.drawTo(this.tau,false)}
    this.marca();this.ovSucio=true;
  }
  modoSet(m){this.modo=m;if(m!=='cal')this.cal=null;this.ovSucio=true;this.root.classList.toggle('dibujando',m==='dib');this.root.classList.toggle('midiendo',m==='cal');const dt=this.root.querySelector('.ek-dtools');if(dt)dt.hidden=m!=='dib';this.marca()}
  marca(){const b=k=>this.root.querySelector(`[data-k="${k}"]`),set=(k,on)=>{const e=b(k);if(e){e.classList.toggle('on',!!on);e.setAttribute('aria-pressed',on?'true':'false')}};
    const bp=b('pausa');if(bp){bp.innerHTML=this.pausa?icon('<path d="M7 5l12 7-12 7z"/>',16)+'<span>Seguir</span>':icon(BOT[0][1],16)+'<span>Pausa</span>'}
    set('pausa',this.pausa);set('lenta',this.lenta);set('caras',this.caras);set('bandas',this.bandas);set('cal',this.modo==='cal');set('dib',this.modo==='dib');set('cor',P.corazon);
    const be=b('estilo');if(be)be.querySelector('span').textContent=this.v.style==='paper'?'Monitor':'Papel';}
  eventos(){
    this.root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){vib();this.boton(b.dataset.k);return}
      const c=e.target.closest('[data-c]');if(c){this.color=c.dataset.c;this.root.querySelectorAll('.ek-color').forEach(x=>x.classList.toggle('on',x===c));return}
      const z=e.target.closest('[data-z]');if(z){vib();const N=[1,1.5,2,3,4],d=+z.dataset.z;let i=N.findIndex(n=>n>=this.zoom);if(i<0)i=N.length-1;if(d<0&&N[i]>this.zoom)i--;this.ponZoom(N[Math.max(0,Math.min(N.length-1,i+d))]);return}
      const d=e.target.closest('[data-d]');if(d){if(d.dataset.d==='undo')this.trazos.pop();else this.trazos=[];this.guardaDib();this.pintaDib();return}
      if(e.target.closest('.ek-pop .x')){this.pop.hidden=true;this.fijo=null;this.ovSucio=true}});
    const cvw=this.root.querySelector('.ek-cv');let ini=null,pen=false,trazo=null;const dedos=new Map();let pin=null;
    cvw.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||this.o.mini)return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===2){const [a,b]=[...dedos.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:this.zoom};ini=null}},true);
    cvw.addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(pin&&dedos.size===2){const [a,b]=[...dedos.values()];pin.n=Math.max(1,Math.min(4,Math.round(pin.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pin.d*2)/2));const zb=this.root.querySelector('.ek-zoom b');if(zb)zb.textContent=pin.n+'×'}},true);
    const sueltaDedo=e=>{dedos.delete(e.pointerId);if(pin&&dedos.size<2){if(pin.n&&pin.n!==this.zoom)this.ponZoom(pin.n);else{const zb=this.root.querySelector('.ek-zoom b');if(zb)zb.textContent=this.zoom+'×'}pin=null;ini=null}};
    cvw.addEventListener('pointerup',sueltaDedo,true);cvw.addEventListener('pointercancel',sueltaDedo,true);
    const xy=e=>{const r=this.cv.getBoundingClientRect();return [(e.clientX-r.left)*this.v.W/r.width,(e.clientY-r.top)*this.v.H/r.height]};
    cvw.addEventListener('pointerdown',e=>{if(this.o.mini)return;const [x,y]=xy(e);
      if(e.pointerType==='pen')pen=true;
      if(this.modo==='dib'){if(pen&&e.pointerType==='touch')return;e.preventDefault();cvw.setPointerCapture(e.pointerId);
        if(e.buttons&32||e.button===5){trazo={borra:true};this.borraEn(x,y);return}
        trazo={c:this.color,w:e.pointerType==='pen'?2.2:3,p:[[x/this.v.W,y/this.v.H]]};this.trazos.push(trazo);return}
      if(this.modo==='cal'){e.preventDefault();cvw.setPointerCapture(e.pointerId);this.cal={x1:x,y1:y,x2:x,y2:y};this.ovSucio=true;return}
      ini={x,y,t:performance.now()}});
    cvw.addEventListener('pointermove',e=>{const [x,y]=xy(e);
      if(this.modo==='dib'&&trazo){if(trazo.borra||e.buttons&32){this.borraEn(x,y);return}trazo.p.push([x/this.v.W,y/this.v.H]);this.pintaDib();return}
      if(this.modo==='cal'&&this.cal&&e.buttons){this.cal.x2=x;this.cal.y2=y;this.ovSucio=true}});
    const suelta=e=>{const [x,y]=xy(e);
      if(this.modo==='dib'&&trazo){trazo=null;this.guardaDib();return}
      if(this.modo==='cal'){if(this.cal&&this.o.alMedir){const dx=Math.abs(this.cal.x2-this.cal.x1);if(dx>2)this.o.alMedir(Math.round(dx/this.v.pxmm/this.v.speed*1000),Math.abs(this.cal.y2-this.cal.y1)/this.v.pxmm)}return}
      if(ini&&!pin&&Math.hypot(x-ini.x,y-ini.y)<12)this.explica(x,y);ini=null};
    cvw.addEventListener('pointerup',suelta);cvw.addEventListener('pointercancel',()=>{ini=null;trazo=null});
    cvw.addEventListener('touchmove',e=>{if(this.modo!=='ver')e.preventDefault()},{passive:false});
  }
  ponZoom(z){z=Math.max(1,Math.min(4,z));if(z===this.zoom)return;const antes=this.zoom;this.zoom=z;
    if(antes===1&&z>1&&!this.pausa){this.pausar(true);toast('Papel en pausa para contar cuadros con calma. Desliza para moverte; «Seguir» lo reanuda')}
    this.fijo=null;this.pop.hidden=true;this.acomoda()}
  boton(k){
    if(k==='pausa')this.pausar(!this.pausa);
    else if(k==='lenta'){this.lenta=!this.lenta;if(this.lenta&&this.pausa)this.pausar(false);toast(this.lenta?'Cámara lenta: el trazo y el corazón van a un cuarto de velocidad':'Velocidad normal')}
    else if(k==='caras'){this.caras=!this.caras;this.ovSucio=true}
    else if(k==='bandas'){this.bandas=!this.bandas;this.ovSucio=true}
    else if(k==='cal'){if(this.modo==='cal'){this.modoSet('ver');this.cal=null;this.ovSucio=true}else{this.pausar(true);this.modoSet('cal');toast('Calibrador: arrastra de un punto a otro del trazo para medir')}}
    else if(k==='dib'){if(this.modo==='dib')this.modoSet('ver');else{this.pausar(true);this.modoSet('dib');const g=DIB[this.o.clave];if(g&&g.def===this.def.id&&Math.abs(g.t0-(this.tau-this.v.L))>.01){this.tau=g.t0+this.v.L;this.v.renderStatic(g.t0,true);this.pintaDib()}}}
    else if(k==='estilo'){this.v.style=this.v.style==='paper'?'monitor':'paper';P.estilo=this.v.style;store.set(KEY,P);this.acomoda()}
    else if(k==='cor'){P.corazon=!P.corazon;store.set(KEY,P);this.root.classList.toggle('sin-cor',!P.corazon);setTimeout(()=>this.acomoda(),40)}
    this.marca();
  }
  /* --- tocar un punto del trazo --- */
  tiempoEn(x){const v=this.v,u=(x/v.pxmm-v.calMM)/v.speed;if(u<0)return null;
    if(v.origin!=null)return v.origin+u;const uN=v.uOf(this.tau);return this.tau-uN+u-(u>uN?v.L:0)}
  explica(x,y){
    const t=this.tiempoEn(x);if(t==null||t<0.05)return;const lead=this.v.hit(x,y);if(lead==null)return;
    if(!this.cor)return;const f=this.cor.fase(this.gen,t);
    const [cara,cc]=CARA_DE(lead);const esTira=(y/this.v.pxmm-this.v.topMM)/this.v.rowMM>=this.v.rows.length;
    this.fijo={t,x,y,hasta:performance.now()+6000,f};this.ovSucio=true;vib(6);if(this.o.alTocar)this.o.alTocar(f,lead,t);
    const r=this.cv.getBoundingClientRect(),er=this.root.querySelector('.ek-ecg').getBoundingClientRect(),px=x*r.width/this.v.W+r.left-er.left,py=y*r.height/this.v.H+r.top-er.top;
    this.pop.innerHTML=`<button class="x" aria-label="Cerrar">${icon('<path d="M6 6l12 12M18 6 6 18"/>',14)}</button><span class="ek-tag" style="--c:${f.col}">${esc(f.nombre)}</span><p>${esc(f.desc)}</p><small>Derivación <b>${M.LEAD_LABEL[lead]}</b>${esTira?' (tira de ritmo)':''}${cara?` · <span style="color:${cc}">${cara.includes(':')?esc(cara):'cara '+esc(cara.toLowerCase())}</span>`:''}</small>`;
    this.pop.hidden=false;const w=this.pop.offsetWidth,W=er.width,Hh=Math.min(er.height,r.height);this.pop.style.left=Math.max(6,Math.min(W-w-6,px-w/2))+'px';this.pop.style.top=(py+18+this.pop.offsetHeight>Hh+60?Math.max(4,py-this.pop.offsetHeight-14):py+16)+'px';
  }
  /* --- dibujo con la S Pen --- */
  borraEn(x,y){const W=this.v.W,H=this.v.H,n=this.trazos.length;this.trazos=this.trazos.filter(s=>!s.p||!s.p.some(([a,b])=>Math.hypot(a*W-x,b*H-y)<14));if(this.trazos.length!==n){this.pintaDib();this.guardaDib()}}
  guardaDib(){if(!this.o.clave)return;if(this.trazos.length)DIB[this.o.clave]={def:this.def.id,t0:this.tau-this.v.L,tr:this.trazos.filter(s=>s.p)};else delete DIB[this.o.clave];store.set(KDIB,DIB)}
  pintaDib(){const c=this.dc,g=c.getContext('2d'),v=this.v;if(!v.W)return;g.setTransform(v.dpr,0,0,v.dpr,0,0);g.clearRect(0,0,v.W,v.H);
    if(!this.trazos.length&&this.o.clave&&DIB[this.o.clave]&&DIB[this.o.clave].def===this.def.id&&this.pausa&&Math.abs(DIB[this.o.clave].t0-(this.tau-v.L))<.01)this.trazos=DIB[this.o.clave].tr.map(s=>Object.assign({},s));
    if(!this.pausa)return;
    g.lineCap=g.lineJoin='round';for(const s of this.trazos){if(!s.p||s.p.length<1)continue;g.strokeStyle=s.c;g.lineWidth=s.w;g.beginPath();s.p.forEach(([a,b],i)=>i?g.lineTo(a*v.W,b*v.H):g.moveTo(a*v.W,b*v.H));if(s.p.length===1)g.lineTo(s.p[0][0]*v.W+.1,s.p[0][1]*v.H);g.stroke()}}
  /* --- cuadro por cuadro --- */
  paso(dt,now){
    const v=this.v;
    if(!this.pausa){this.tau+=dt*(this.lenta?.25:1);v.drawTo(this.tau,true);this.ovSucio=true;
      if(this.o.alLatido){const V=this.gen.Vn;let i=this._vi||0;while(i<V.length&&V[i].t<=this.tau){if(V[i].t>this.tau-.3)this.o.alLatido();i++}this._vi=i}}
    if(this.fijo&&now>this.fijo.hasta&&!this.pausa){this.fijo=null;this.pop.hidden=true}
    if(this.cor){const th=this.fijo?this.fijo.t:this.tau;const f=this.cor.update(this.gen,th,now);
      if(!this.fase||f.nombre!==this.fase.nombre){this.fase=f;const fe=this.root.querySelector('.ek-fase');fe.style.setProperty('--c',f.col);fe.querySelector('b').textContent=f.nombre;fe.querySelector('small').textContent=f.desc}}
    if(this.ovSucio){this.ovSucio=false;this.pintaOv()}
  }
  X(t){const v=this.v;return (v.calMM+v.uOf(t)*v.speed)*v.pxmm}
  pintaOv(){
    const v=this.v,g=this.ov.getContext('2d'),p=v.pxmm;g.setTransform(v.dpr,0,0,v.dpr,0,0);g.clearRect(0,0,v.W,v.H);if(this.o.mini)return;
    const yR=(v.topMM+v.rows.length*v.rowMM)*p;
    if(this.caras&&!v.opt.single){g.font='700 11px Inter,-apple-system,sans-serif';
      for(const [n,c,ls] of CARAS)for(const l of ls){for(let r=0;r<v.rows.length;r++){const k=v.rows[r].indexOf(l);if(k<0)continue;
        const x=(v.calMM+k*v.cellMM)*p+2,y=(v.topMM+r*v.rowMM)*p+2,w=v.cellMM*p-4,h=v.rowMM*p-4;
        g.fillStyle=c+'1c';g.strokeStyle=c;g.lineWidth=2.4;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,8):g.rect(x,y,w,h);g.fill();g.stroke();
        const tw=g.measureText(n).width+14;g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x+w-tw-4,y+4,tw,18,9):g.rect(x+w-tw-4,y+4,tw,18);g.fill();g.fillStyle=n==='Anterior'?'#3a2c00':'#fff';g.fillText(n,x+w-tw+3,y+17)}}}
    if(this.bandas&&v.stripMM)this.pintaBandas(g,yR);else{const md=this.root.querySelector('.ek-med');if(md&&!md.hidden)md.hidden=true}
    /* cursor: el instante del trazo que está mostrando el corazón */
    const f=this.fase;
    if(this.cor&&!this.pausa&&!this.fijo&&f){const u=v.uOf(this.tau);const [,x]=v.colX(u);const xs=(v.calMM+u*v.speed)*p;
      g.strokeStyle=f.col;g.globalAlpha=.75;g.lineWidth=2;g.beginPath();g.moveTo(x,(v.topMM)*p);g.lineTo(x,yR);g.stroke();
      g.lineWidth=3;g.beginPath();g.moveTo(xs,yR+2);g.lineTo(xs,v.H-2);g.stroke();g.globalAlpha=1;g.fillStyle=f.col;g.beginPath();g.arc(xs,yR+5,4.5,0,7);g.fill()}
    if(this.fijo){const fx=this.fijo.x;g.strokeStyle=this.fijo.f.col;g.lineWidth=2.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(fx,v.topMM*p);g.lineTo(fx,v.H-2);g.stroke();g.setLineDash([]);g.fillStyle=this.fijo.f.col;g.beginPath();g.arc(fx,this.fijo.y,6,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
    if(this.cal)this.pintaCal(g);
  }
  pintaBandas(g,yR){
    const v=this.v,p=v.pxmm,gen=this.gen,y0=yR+1,h=v.H-y0-1,lo=v.origin!=null?v.origin:this.tau-v.L+.02,hi=v.origin!=null?v.origin+v.L:this.tau;
    const seg=(a,b,k,lab)=>{if(b<=lo||a>=hi)return;a=Math.max(a,lo);b=Math.min(b,hi);const x0=this.X(a),x1=this.X(b);if(x1<=x0||x1-x0>v.W/2)return;
      const [n,c]=BANDAS[k];g.fillStyle=c+'48';g.fillRect(x0,y0,x1-x0,h);g.fillStyle=c;g.fillRect(x0,y0,x1-x0,3);
      if(lab===2&&x1-x0>9){g.font='700 10px Inter,-apple-system,sans-serif';g.fillStyle=v.style==='paper'?'#3b3b3b':'#e8e8e8';const tx=k==='pr'?'PR':k==='st'?'ST':k==='qrs'?'QRS':k.toUpperCase();g.fillText(tx,x0+2,y0+13)}};
    let ultimo=null;
    for(let i=M.Gen.lb(gen.Vn,lo-1.2);i<gen.Vn.length&&gen.Vn[i].t<hi;i++){const e=gen.Vn[i],o=M.tPeakOf(gen,e),m=o.m,q=e.t,qd=m.qrsDur/1000,s0=q+(o.tp-2.2*m.tw.s1)/1000,s1=q+(o.tp+2.4*m.tw.s2)/1000;
      const ia=M.Gen.lb(gen.A,q)-1,a=ia>=0?gen.A[ia]:null;let p0=null;
      if(a&&q-a.t<0.42&&!(e.k==='pvc'||e.k==='pvc2')){const m0=a.m[0],m1=a.m[a.m.length-1];p0=a.t+Math.max(0,m0.t-2.2*m0.s)/1000;const p1=a.t+(m1.t+2.4*m1.s)/1000;seg(p0,p1,'p',1);if(q>p1)seg(p1,q,'pr',1)}
      seg(q,q+qd,'qrs',1);seg(q+qd,s0,'st',1);seg(s0,s1,'t',1);
      if(m.u&&m.u.a>0.03){const uc=q+(o.qt+70+(m.u.d||0))/1000,us=(m.u.s||45)/1000;seg(uc-2*us,uc+2*us,'u',1)}
      if(s1<hi&&q>lo)ultimo={p0,q,s1,qd,e}}
    if(ultimo){const e=ultimo.e,o=M.tPeakOf(gen,e),m=o.m,q=e.t,qd=ultimo.qd,s0=q+(o.tp-2.2*m.tw.s1)/1000;
      const ia=M.Gen.lb(gen.A,q)-1,a=ia>=0?gen.A[ia]:null;if(ultimo.p0!=null){const m1=a.m[a.m.length-1],p1=a.t+(m1.t+2.4*m1.s)/1000;seg(ultimo.p0,p1,'p',2);if(q>p1)seg(p1,q,'pr',2)}
      seg(q,q+qd,'qrs',2);seg(q+qd,s0,'st',2);seg(s0,ultimo.s1,'t',2);if(m.u&&m.u.a>0.03){const uc=q+(o.qt+70+(m.u.d||0))/1000,us=(m.u.s||45)/1000;seg(uc-2*us,uc+2*us,'u',2)}
      this.qrs(g,e,qd,lo,hi,yR)}
    const med=this.root.querySelector('.ek-med');
    if(ultimo){const yb=v.H-3,lin=(a,b,c,dy)=>{const x0=this.X(a),x1=this.X(b);if(x1<=x0)return;g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.moveTo(x0,yb-dy-4);g.lineTo(x0,yb-dy);g.lineTo(x1,yb-dy);g.lineTo(x1,yb-dy-4);g.stroke()};
      const pr=ultimo.p0!=null?Math.round((ultimo.q-ultimo.p0)*1000):null,qt=Math.round((ultimo.s1-ultimo.q)*1000);
      if(pr!=null&&ultimo.p0>lo)lin(ultimo.p0,ultimo.q,'#0a84ff',5);lin(ultimo.q,ultimo.s1,'#af52de',0);
      const txt=`Último latido de la tira: ${pr!=null?`<b style="color:#0a84ff">intervalo PR ${pr} milisegundos</b> · `:''}QRS ${Math.round(ultimo.qd*1000)} milisegundos · <b style="color:#af52de">intervalo QT ${qt} milisegundos</b>`;
      if(med._t!==txt){med._t=txt;med.innerHTML=txt}med.hidden=false}
  }
  qrs(g,e,qd,lo,hi,yR){ /* marca Q, R y S en la tira de ritmo */
    const v=this.v,l=v.opt.stripLead;if(!e._qrs){const b=new Array(12);let pts=[];for(let t=e.t-0.01;t<=e.t+qd+0.01;t+=0.002){this.gen.value(t,b);pts.push([t,b[l]])}
      let ir=0;pts.forEach((q,i)=>{if(q[1]>pts[ir][1])ir=i});let iq=0;for(let i=0;i<ir;i++)if(pts[i][1]<pts[iq][1])iq=i;let is=ir;for(let i=ir;i<pts.length;i++)if(pts[i][1]<pts[is][1])is=i;
      e._qrs=[['Q',pts[iq]],['R',pts[ir]],['S',pts[is]]].filter(([k,q])=>k==='R'?q[1]>.12:q[1]<-.05)}
    const sy=v.stripY(),k=v.gain*v.pxmm;g.font='700 10px Inter,-apple-system,sans-serif';g.fillStyle=v.style==='paper'?'#1b7a2a':'#b6f5c4';
    for(const [n,[t,mv]] of e._qrs){if(t<lo||t>hi)continue;const x=this.X(t),y=sy-mv*k;g.fillText(n,x-3,n==='R'?Math.max(yR+24,y-5):y+12)}
  }
  pintaCal(g){
    const v=this.v,c=this.cal,p=v.pxmm,dx=Math.abs(c.x2-c.x1),dy=c.y2-c.y1;if(dx<2&&Math.abs(dy)<2)return;
    const ms=Math.round(dx/p/v.speed*1000),mm=Math.abs(dy)/p,mv=mm/v.gain;
    g.strokeStyle='#0a84ff';g.lineWidth=2;const ya=Math.min(c.y1,c.y2)-26,yb=Math.max(c.y1,c.y2)+26;
    [c.x1,c.x2].forEach(x=>{g.beginPath();g.moveTo(x,ya);g.lineTo(x,yb);g.stroke()});
    g.beginPath();g.moveTo(c.x1,c.y1);g.lineTo(c.x2,c.y1);g.stroke();
    if(Math.abs(dy)>2*p){g.setLineDash([4,3]);g.beginPath();g.moveTo(c.x2,c.y1);g.lineTo(c.x2,c.y2);g.stroke();g.setLineDash([])}
    const L=[`${ms} milisegundos · ${(dx/p).toFixed(1)} cuadritos chicos`];if(ms>=250&&ms<=3000)L.push(`Si es un ciclo R a R: ${Math.round(60000/ms)} por minuto`);if(mm>=1.5)L.push(`Altura: ${mv.toFixed(2)} milivoltios (${mm.toFixed(1)} milímetros)`);
    g.font='600 12px Inter,-apple-system,sans-serif';const w=Math.max(...L.map(s=>g.measureText(s).width))+18,h=L.length*17+10;let bx=Math.min(c.x1,c.x2)+dx/2-w/2;bx=Math.max(2,Math.min(v.W-w-2,bx));let by=ya-h-4;if(by<2)by=yb+4;
    g.fillStyle='rgba(10,132,255,.94)';g.beginPath();g.roundRect?g.roundRect(bx,by,w,h,10):g.rect(bx,by,w,h);g.fill();g.fillStyle='#fff';L.forEach((s,i)=>g.fillText(s,bx+9,by+20+i*17));
  }
}

/* ======================================================================
   PANTALLAS
   ====================================================================== */
const ILL='<svg viewBox="0 0 140 104" class="ill" aria-hidden="true"><rect x="8" y="16" width="124" height="72" rx="16" fill="currentColor" opacity=".1"/><path class="ecg" d="M16 58h22l6-12 8 26 9-40 7 26h52" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path class="hb" d="M100 34s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z" fill="#ff3b30"/></svg>';
const delDia=()=>{const d=new Date(),k=d.getFullYear()*400+d.getMonth()*31+d.getDate();const L=M.DEFS.filter(x=>x.id!=='normal');return L[(k*7919)%L.length]};
const siguiente=()=>{for(let u=0;u<UNI.length;u++)for(let l=0;l<UNI[u].ls.length;l++)if(!P.vistas[lid(u,l)])return [u,l];return [0,0]};

const vInicio=el=>{
  const p=pct(),[su,sl]=P.ultima?P.ultima.split('-').map(Number):siguiente(),hoy=delDia();
  el.innerHTML=`<div class="cx">${head([],'Electrocardiograma','Aprende a leerlo desde cero, entiende cada patología y practica con casos clínicos','',ILL)}
  <div class="ek-hero cx-card glass rise" style="--i:3">${anillo(p)}<div><h3>${vistas()?'Sigue donde te quedaste':'Empieza por las bases'}</h3><p class="ek-mut">Unidad ${su+1} · ${esc(UNI[su].t)}<br><b>${esc(UNI[su].ls[sl][0])}</b></p>
    <div class="ek-row"><a class="pill" href="#${R}-aprender-${su}-${sl}">${vistas()?'Continuar':'Empezar a aprender'} ${G.arrow||''}</a><a class="ek-btn" href="#${R}-practicar">Practicar</a><a class="ek-btn" href="#${R}-atlas">Atlas</a></div></div></div>
  <div class="ek-grid3">
    ${card('Trazo del día',`<div class="ek-tod" id="ekTod"></div><div class="ek-row"><button class="ek-btn" id="ekTodB">¿Qué ritmo es? Ver respuesta</button></div><p class="ek-tod-r" id="ekTodR" hidden>Es <b>${esc(hoy.name)}</b>. <a href="#${R}-atlas-${hoy.id}">Estudiar en el atlas ›</a></p>`,4)}
    ${card('Repaso de tus errores',(P.errores||[]).length?`<div class="ek-errs">${P.errores.slice(0,5).map(id=>BY[id]?`<a href="#${R}-atlas-${id}">${esc(BY[id].name)}</a>`:'').join('')}</div><div class="ek-row"><a class="pill" href="#${R}-practicar-errores">Practicar mis errores</a>${window.KXP&&KXP.pendientes().length?`<a class="ek-btn" href="#${R}-practicar-tarjetas">Tarjetas (${KXP.pendientes().length})</a>`:''}</div>`:`<p class="ek-mut">Aquí aparecerán los trazos que falles en Practicar, para repasarlos.</p><div class="ek-row"><a class="ek-btn" href="#${R}-practicar">Ir a Practicar</a></div>`,5)}
    ${card('Mi colección',`<p class="ek-mut">Fotos de electrocardiogramas reales de tus guardias, con tu interpretación. Se guardan solo en esta tableta.</p><div class="ek-row"><a class="ek-btn" href="#${R}-herramientas-coleccion">${icon('<path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>',16)} Abrir mi colección</a></div>`,6)}
  </div>
  <div class="kids" style="margin-top:16px">${UNI.slice(0,4).map((u,k)=>kid(u,k)).join('')}</div>
  <p class="ek-mas"><a href="#${R}-aprender">Ver las 10 unidades del curso ›</a></p></div>`;
  new Escenario($('#ekTod'),{def:hoy.id,mini:true,barra:false,corazon:false,seed:new Date().getDate()+3});
  $('#ekTodB').onclick=()=>{$('#ekTodR').hidden=false;$('#ekTodB').hidden=true;vib()};
};
const hechas=u=>UNI[u].ls.filter((_,l)=>P.vistas[lid(u,l)]).length;
const kid=(u,k)=>{const U=UNI[k],h=hechas(k);return `<a class="card kid glass rise" style="--i:${Math.min(k,12)+5}" href="#${R}-aprender-${k}-${Math.min(h,U.ls.length-1)}"><span class="glow"></span><span class="sheen"></span><span class="ic">${icon(U.ic,22)}</span><div><b>${k+1}. ${esc(U.t)}</b><p>${h} de ${U.ls.length} lecciones</p></div><span class="go">${G.arrow}</span></a>`};

const vAprender=el=>{
  el.innerHTML=`<div class="cx">${head([['Aprender']],'Aprender','Diez unidades, de los conceptos básicos a los algoritmos de urgencia. Cada lección trae explicación, animación, práctica, mini examen y repaso en audio','aprender')}
  <div class="ek-units">${UNI.map((U,u)=>{const h=hechas(u);return `<div class="cx-card glass rise ek-unit" style="--i:${Math.min(u,10)+3}"><div class="ek-uh"><span class="ek-un">${u+1}</span><div><h3>${esc(U.t)}</h3><small>${h} de ${U.ls.length} lecciones</small></div><span class="ek-bar1"><i style="width:${h/U.ls.length*100}%"></i></span></div>
    <ol>${U.ls.map(([t],l)=>`<li><a href="#${R}-aprender-${u}-${l}" class="${P.vistas[lid(u,l)]?'ok':''}"><span class="chk">${P.vistas[lid(u,l)]?icon('<path d="M5 12l4 4 10-10"/>',13):''}</span>${esc(t)}</a></li>`).join('')}</ol></div>`}).join('')}</div></div>`;
};

const LTABS=['Explicación','Animación','Pruébalo tú','Mini examen','Audio'];
const vLeccion=(el,u,l)=>{
  const U=UNI[u];if(!U||!U.ls[l])return vAprender(el);const [t,def]=U.ls[l];
  P.ultima=lid(u,l);guardar();
  const ant=l>0?[u,l-1]:u>0?[u-1,UNI[u-1].ls.length-1]:null,sig=l<U.ls.length-1?[u,l+1]:u<UNI.length-1?[u+1,0]:null;
  el.innerHTML=`<div class="cx ek-lec">${head([['Aprender',R+'-aprender'],[U.t]],t,`Unidad ${u+1} · Lección ${l+1} de ${U.ls.length}`,null)}
  <div class="ek-esc rise" style="--i:3" id="ekEsc"></div>
  <div class="cx-card glass rise ek-teo" style="--i:4"><div class="ek-ltabs" role="tablist">${LTABS.map((x,i)=>`<button role="tab" data-lt="${i}" class="${i?'':'on'}">${x}</button>`).join('')}</div>
    <div class="ek-lbody" id="ekLB"></div>
    <div class="ek-lnav">${ant?`<a class="ek-btn" href="#${R}-aprender-${ant[0]}-${ant[1]}">‹ Anterior</a>`:'<span></span>'}<button class="pill" id="ekVista">${P.vistas[lid(u,l)]?'Vista ✓ · Seguir':'Marcar como vista y seguir'} ›</button></div></div></div>`;
  const E=new Escenario($('#ekEsc'),{def,clave:'l'+lid(u,l)});
  const C=window.ECGL&&ECGL.L[u]&&ECGL.L[u][l],lb=$('#ekLB');
  const abre=i=>{el.querySelectorAll('[data-lt]').forEach(x=>x.classList.toggle('on',+x.dataset.lt===i));if(window.speechSynthesis)speechSynthesis.cancel();
    if(!C||!window.KXL){lb.innerHTML=obra('El contenido de esta lección se escribe en las siguientes sesiones de construcción.');return}
    KXL.tab(i,lb,C,E,{u,l,def,clave:lid(u,l)})};
  el.querySelector('.ek-ltabs').onclick=e=>{const b=e.target.closest('[data-lt]');if(b){vib();abre(+b.dataset.lt)}};abre(0);
  $('#ekVista').onclick=()=>{vib();P.vistas[lid(u,l)]=Date.now();guardar();if(sig)G.go(`${R}-aprender-${sig[0]}-${sig[1]}`);else{toast('¡Terminaste el curso!');G.go(R+'-progreso')}};
};

const MODOS=[['Casos clínicos','Expediente, monitor de signos vitales en vivo y cinco preguntas encadenadas: lectura, diagnóstico, conducta, fármaco y dosis, y complicación.','steth'],['Práctica rápida','Trazos al azar con opción múltiple, paso a paso o escribir el diagnóstico.','bolt'],['Modo examen','Estilo ENARM, sin pistas y con la explicación de cada opción al final.','doc'],['Contrarreloj','Cuantos trazos aciertes en 3 minutos.','timer'],['Guardia nocturna','El jefe final: casos seguidos, menos tiempo y 3 vidas.','moon']];
const NIVELES=['Ritmos sinusales','Taquiarritmias y paro','Bloqueos','Isquemia e infarto','Electrolitos','Cavidades y síndromes','Marcapasos'];
const vPracticar=el=>{
  el.innerHTML=`<div class="cx">${head([['Practicar']],'Practicar','Niveles por tema con vidas, tiempo y pistas, más casos clínicos con contexto','practicar')}
  <div class="ek-modes">${MODOS.map(([t,d,ic],i)=>`<div class="cx-card glass rise ek-mode" style="--i:${i+3}"><span class="ek-mi">${icon(ic,22)}</span><h3>${t}</h3><p>${d}</p>${obra()}</div>`).join('')}</div>
  ${card('Niveles por tema',`<div class="ek-lvls">${NIVELES.map((n,i)=>`<span class="ek-lvl"><b>Nivel ${i+1}</b>${esc(n)}<i>☆☆☆</i></span>`).join('')}</div>`,9)}</div>`;
};

/* ---------- Atlas ---------- */
const CATN={normal:'Normal',arr:'Arritmias',blq:'Bloqueos',isq:'Isquemia e infarto',elec:'Electrolitos y fármacos',otros:'Estructurales, síndromes y marcapasos'};
let fCat='';
const vAtlas=el=>{
  el.innerHTML=`<div class="cx">${head([['Atlas']],'Atlas de patologías',`${M.DEFS.length} trazos con su ficha de estudio: fisiopatología, criterios, tratamiento y perla para el ENARM`,'atlas')}
  <label class="sinput cx-search glass">${icon('search',18)}<input id="ekQ" type="search" placeholder="Fibrilación, Wenckebach, hiperpotasemia…" autocomplete="off" aria-label="Buscar patología"></label>
  <div class="chips">${[['','Todas'],...Object.entries(CATN)].map(([k,t])=>`<button class="chip${k===fCat?' on':''}" data-cat="${k}">${t}</button>`).join('')}</div>
  <div id="ekAL" class="ek-atl"></div></div>`;
  const pinta=()=>{const q=norm($('#ekQ').value.trim());const L=M.DEFS.filter(d=>(!fCat||d.cat===fCat)&&(!q||norm(d.name+' '+(d.info&&d.info.def||'')).includes(q)));
    $('#ekAL').innerHTML=L.length?L.map(d=>`<a class="ek-ai glass" href="#${R}-atlas-${d.id}"><span class="ek-dot" style="--c:${CATC[d.cat]}"></span><span><b>${esc(d.name)}</b><small>${esc(CATN[d.cat])}</small></span>${G.arrow}</a>`).join(''):`<p class="ek-mut">Sin resultados.</p>`};
  $('#ekQ').oninput=pinta;el.querySelector('.chips').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;fCat=b.dataset.cat;el.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('on',x===b));pinta()};pinta();
};
const CATC={normal:'#34c759',arr:'#ff9f0a',blq:'#0a84ff',isq:'#ff3b30',elec:'#af52de',otros:'#5ac8fa'};
const refTxt=k=>M.REFS[k]||k;
const medEnlace=n=>{const X=window.MXD;if(!X)return '';const base=n.split(' (')[0].trim(),id=X.slug(base),f=X.FICHAS&&X.FICHAS[id];if(!f)return '';
  return ` <a class="ek-medl" href="#medicamentos-f-${id}">Ficha</a>${f.calc?` <a class="ek-medl" href="#medicamentos-calc-${id}">Calculadora</a>`:''}`};
const vFicha=(el,id)=>{
  const d=BY[id];if(!d)return vAtlas(el);const i=d.info||{},cor=H.Corazon.MODO[d.id],F=(window.ECGF&&ECGF.F[d.id])||{},GP=window.ECGF?ECGF.GPC:{};
  const sec=(t,b,ic)=>b?`<div class="ek-sec"><h4>${ic?icon(ic,16):''}${t}</h4>${b}</div>`:'';
  const p=x=>x?`<p>${esc(x)}</p>`:'';const gpc=F.gpc&&GP[F.gpc];
  el.innerHTML=`<div class="cx ek-lec">${head([['Atlas',R+'-atlas'],[d.name]],d.name,esc(CATN[d.cat]),null)}
  <div class="ek-esc rise" style="--i:3" id="ekEsc"></div>
  ${(d.params||[]).length?`<div class="cx-card glass rise ek-params" style="--i:4" id="ekPar">${d.params.map(q=>q.type==='select'?`<label><span>${esc(q.label)}</span><select data-p="${q.key}">${q.options.map(o=>`<option value="${o.v}"${o.v==q.def?' selected':''}>${esc(o.l)}</option>`).join('')}</select></label>`:`<label><span>${esc(q.label)} <b data-pv="${q.key}">${q.def}</b> ${esc(q.unit||'')}</span><input type="range" data-p="${q.key}" min="${q.min}" max="${q.max}" step="${q.step||1}" value="${q.def}"></label>`).join('')}</div>`:''}
  <div class="cx-card glass rise ek-ficha" style="--i:5">
    <nav class="ek-indice">${['Definición','Fisiopatología','Clínica','Criterios','Diferencial','Estudios','Tratamiento','Complicaciones'].map((t,k)=>`<a href="#" data-ir="${k}">${t}</a>`).join('')}</nav>
    <div data-s="0">${sec('Definición y epidemiología',p(i.def)+p(F.epi),'book')}</div>
    <div data-s="1">${sec('Fisiopatología',p(F.fis),'heart')}</div>
    ${cor&&cor.arteria?sec('Cara y arteria',`<p>${cor.zona==='subendo'?'Isquemia subendocárdica difusa':cor.zona==='derecho'?'Tracto de salida del ventrículo derecho':'Cara '+cor.zona}${cor.arteria?'; arteria responsable más probable: '+esc(cor.arteria):''}.</p>`,'heart'):''}
    ${sec('Causas y factores de riesgo',p(i.causas),'flask')}
    <div data-s="2">${sec('Cuadro clínico',p(F.cli),'steth')}</div>
    <div data-s="3">${sec('Criterios electrocardiográficos',i.crit?`<ul>${i.crit.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:'','<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>')}</div>
    <div data-s="4">${F.dif&&F.dif.length?sec('Diagnóstico diferencial',`<p class="ek-mut">Compara los trazos lado a lado; la derivación mostrada es la que más ayuda a distinguirlos.</p><div class="ek-difs">${F.dif.map(([x,l,why],k)=>`<div class="ek-dif"><a href="#${R}-atlas-${x}"><b>${esc(BY[x]?BY[x].name:x)}</b> · ${M.LEAD_LABEL[l]}</a><div class="ek-difc" id="ekDf${k}"></div><p>${esc(why)}</p></div>`).join('')}</div>`,'swap'):''}</div>
    <div data-s="5">${sec('Estudios complementarios',p(F.est),'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>')}</div>
    <div data-s="6">${sec('Tratamiento (adulto)',`${F.ini||i.conducta?`<p><b>Medidas iniciales.</b> ${esc(F.ini||i.conducta)}</p>`:''}${F.ini&&i.conducta?`<p class="ek-mut"><b>En resumen:</b> ${esc(i.conducta)}</p>`:''}
      ${F.far&&F.far.length?`<div class="ek-far">${F.far.map(([n,ds])=>`<div><b>${esc(n)}</b>${medEnlace(n)}<p>${esc(ds)}</p></div>`).join('')}</div>`:''}${F.def?`<p><b>Tratamiento definitivo.</b> ${esc(F.def)}</p>`:''}`,'rx')}</div>
    <div data-s="7">${sec('Complicaciones y pronóstico',p(F.com),'<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>')}</div>
    ${i.perla?`<div class="ek-perla">${icon('star',16)}<div><b>Perla para el ENARM</b><p>${esc(i.perla)}</p></div></div>`:''}
    ${gpc?`<a class="ek-gpc" href="${gpc[1]}" target="_blank" rel="noopener">${icon('doc',16)}<span><b>Guía de Práctica Clínica</b>${esc(gpc[0])}</span></a>`:''}
    <div class="ek-refs"><b>Referencias</b><ol>${[...(i.refs||[]).map(refTxt),'Manual CTO de Medicina y Cirugía. 14.ª edición. Cardiología.',...(gpc?[gpc[0]+'.']:[])].map(r=>`<li>${esc(r)}</li>`).join('')}</ol></div>
  </div></div>`;
  const E=new Escenario($('#ekEsc'),{def:d.id,clave:'a'+d.id});
  (F.dif||[]).forEach(([x,l],k)=>{const h=$('#ekDf'+k);if(h)new Escenario(h,{def:x,mini:true,barra:false,corazon:false,lead:l,dur:4,seed:7+k})});
  el.querySelector('.ek-indice').onclick=e=>{const a=e.target.closest('[data-ir]');if(!a)return;e.preventDefault();const t=el.querySelector(`[data-s="${a.dataset.ir}"]`);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})};
  const par=$('#ekPar');if(par){const vals={};par.addEventListener('input',e=>{const x=e.target.closest('[data-p]');if(!x)return;vals[x.dataset.p]=+x.value;const b=par.querySelector(`[data-pv="${x.dataset.p}"]`);if(b)b.textContent=x.value;clearTimeout(par._t);par._t=setTimeout(()=>E.setDef(d.id,vals),120)})}
};

const vHerr=el=>{
  const L=[['Calculadora de eje','Rueda hexaxial interactiva que cambia el trazo.','eje','<circle cx="12" cy="12" r="9"/><path d="M12 12l6-4"/>'],['Hipertrofia ventricular izquierda','Sokolow-Lyon y Cornell.','voltaje','<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],['Criterios de Sgarbossa','Infarto con bloqueo de rama izquierda o marcapasos, con el criterio modificado de Smith.','sgarbossa','<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'],['Diferenciales por hallazgo','Toca un hallazgo y mira sus causas lado a lado.','diferenciales','swap'],['Constructor de trazos','Cambia el PR, el QRS, el ST, el QT y el potasio; el diagnóstico se forma solo.','constructor','<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>'],['Comparador de trazos','Dos patologías, una encima de la otra.','comparador','<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/>'],['Intervalo QT corregido','Bazett, Fridericia y Framingham, en Herramientas de GCHE2.','#herramientas-t-qtc','timer'],['Escala CHA2DS2-VA','Riesgo de embolia en fibrilación auricular, en Herramientas de GCHE2.','#herramientas-t-cha2ds2va','heart'],['Algoritmos de urgencia','Taquicardia, bradicardia y paro, en el Modo guardia.','#'+R+'-guardia','bolt'],['Glosario','Términos del electrocardiograma.','glosario','book'],['Hoja de resumen imprimible','Lo esencial en una página.','hoja','doc'],['Calibrador','Está en el escenario de cada trazo: botón «Calibrador».','',''],['Mi colección','Tus electrocardiogramas reales de guardia, con tu interpretación.','coleccion','<path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>']];
  el.innerHTML=`<div class="cx">${head([['Herramientas']],'Herramientas del electrocardiograma','Para estudiar y para usar en la guardia','herramientas')}
  <div class="ek-tools">${L.map(([t,d,h,ic],i)=>h?`<a class="cx-card glass rise ek-tool" style="--i:${Math.min(i,12)+3}" href="${h.startsWith('#')?h:'#'+R+'-herramientas-'+h}">${ic?`<span class="ek-mi">${icon(ic,20)}</span>`:''}<h3>${t}</h3><p>${d}</p><span class="ek-go">Abrir ${G.arrow}</span></a>`:`<div class="cx-card glass rise ek-tool" style="--i:${Math.min(i,12)+3}"><h3>${t}</h3><p>${d}</p>${t==='Calibrador'?'':obra()}</div>`).join('')}</div></div>`;
};
const vProgreso=el=>{
  const J=window.ECGJ,st=P.stats||{},ju=P.juego||{stars:{},best:{}},cs=P.casos||{},nC=(window.ECGC||[]).length;
  const col=a=>a==null?'var(--ctrl)':`hsl(${Math.round(a*120)} 70% ${document.documentElement.classList.contains('dark')?'34%':'62%'})`;
  const estr=Object.values(ju.stars||{}).reduce((a,b)=>a+b,0),cOk=Object.values(cs),prom=cOk.length?Math.round(cOk.reduce((a,b)=>a+b.ok,0)/cOk.length*20):null;
  const peores=Object.entries(st).filter(([id,x])=>BY[id]&&x.n>=2).map(([id,x])=>[id,x.ok/x.n,x.n]).sort((a,b)=>a[1]-b[1]).slice(0,5);
  el.innerHTML=`<div class="cx">${head([['Mi progreso']],'Mi progreso','Tu avance se guarda en la tableta y en tu cuenta de Google','progreso')}
  <div class="ek-hero cx-card glass rise" style="--i:3">${anillo(pct())}<div><h3>${vistas()} de ${TOTAL} lecciones vistas</h3><div class="ek-pu">${UNI.map((U,u)=>{const h=hechas(u);return `<div><span>${u+1}. ${esc(U.t)}</span><span class="ek-bar1"><i style="width:${h/U.ls.length*100}%"></i></span><small>${h}/${U.ls.length}</small></div>`}).join('')}</div></div></div>
  <div class="cx-card glass rise" style="--i:4;margin-top:14px"><h3>Precisión por tema</h3><p class="ek-mut">Cada cuadro es una patología: verde la dominas, rojo la fallas, gris aún no la practicas. Toca uno para estudiarlo.</p>
   <div class="ek-heat">${J?J.NIVELES.map(N=>`<div class="ek-hrow"><span>${esc(N.name)}</span><div>${N.pool.map(id=>{const x=st[id],a=x&&x.n?x.ok/x.n:null;return `<a href="#${R}-atlas-${id}" style="background:${col(a)}" title="${esc(BY[id].name)}${x?` · ${x.ok} de ${x.n}`:''}"><small>${esc(BY[id].name)}</small>${x?`<b>${Math.round(a*100)} %</b>`:''}</a>`}).join('')}</div></div>`).join(''):''}</div></div>
  <div class="ek-grid3">${card('Logros y récords',`<div class="ek-logros"><div><b>${estr} de ${J?J.NIVELES.length*3:21}</b><span>estrellas</span></div><div><b>${cOk.length} de ${nC}</b><span>casos resueltos${prom!=null?` · ${prom} % de aciertos`:''}</span></div><div><b>${racha()}</b><span>días seguidos estudiando</span></div><div><b>${minSemana()}</b><span>minutos esta semana</span></div></div>${['rapida','contrarreloj','guardia','examen'].filter(k=>ju.best&&ju.best[k]).map(k=>`<p class="ek-mut">Récord en ${({rapida:'práctica rápida',contrarreloj:'contrarreloj',guardia:'guardia nocturna',examen:'modo examen'})[k]}: ${ju.best[k]} puntos</p>`).join('')}`,5)}
   ${card('Para reforzar',peores.length?`<div class="ek-errs">${peores.map(([id,a,n])=>`<a href="#${R}-atlas-${id}">${esc(BY[id].name)} <small>${Math.round(a*100)} % en ${n}</small></a>`).join('')}</div>`:'<p class="ek-mut">Juega en Practicar para ver aquí tus temas débiles.</p>',6)}
   ${card('Exámenes recientes',(ju.examenes||[]).length?`<div class="ek-errs">${ju.examenes.map(x=>`<span>${new Date(x.f).toLocaleDateString('es-MX',{day:'numeric',month:'short'})} · ${x.ok} de ${x.n}</span>`).join('')}</div>`:'<p class="ek-mut">Aún no haces el modo examen.</p>',7)}</div></div>`;
};
const DOSIS=[['Atropina','1 miligramo intravenoso cada 3 a 5 minutos, máximo 3 miligramos (bradicardia sintomática).'],['Adenosina','6 miligramos intravenosos en bolo rápido; si no cede, 12 miligramos (taquicardia supraventricular estable).'],['Amiodarona','Taquicardia ventricular estable: 150 miligramos en 10 minutos. Paro cardiaco: 300 miligramos y después 150 miligramos.'],['Sulfato de magnesio','2 gramos intravenosos en torsade de pointes.'],['Gluconato de calcio al 10 %','10 a 30 mililitros en 2 a 5 minutos en hiperpotasemia con cambios electrocardiográficos.']];
const vGuardia=el=>{
  el.innerHTML=`<div class="cx">${head([['Modo guardia']],'Modo guardia','Algoritmos de urgencia y dosis verificadas, a un toque',null)}
  <div class="ek-grid3">${[['taqui','Taquicardia con pulso'],['bradi','Bradicardia'],['paro','Paro cardiaco']].map(([k,t],i)=>card(t,`<div class="ek-galg" data-alg="${k}"></div>`,i+3)).join('')}</div>
  ${card('Dosis verificadas (adulto)',`<div class="ek-dosis">${DOSIS.map(([f,d])=>`<div><b>${f}</b><p>${d}</p></div>`).join('')}</div><p class="ek-mut ek-fuente">Fuente: Asociación Americana del Corazón. Guías 2025 de reanimación, parte 9 (soporte vital avanzado en adultos) y parte 10 (circunstancias especiales).</p>`,6)}</div>`;
  el.querySelectorAll('[data-alg]').forEach(x=>{if(window.KXL)KXL.alg(x,x.dataset.alg)});
};

const show=(h,el)=>{el.style.cssText='--c:'+COL;const p=h.split('-').slice(1);
  try{
    if(!p.length)return vInicio(el);
    if(p[0]==='aprender')return p.length>2?vLeccion(el,+p[1],+p[2]):vAprender(el);
    if(p[0]==='practicar')return window.KXP?KXP.show(el,p.slice(1)):vPracticar(el);
    if(p[0]==='atlas')return p[1]?vFicha(el,p.slice(1).join('-')):vAtlas(el);
    if(p[0]==='herramientas')return p[1]&&window.KXH&&KXH.show(el,p[1])?void 0:vHerr(el);
    if(p[0]==='progreso')return vProgreso(el);
    if(p[0]==='guardia')return vGuardia(el);
    vInicio(el);
  }catch(e){console.error(e);el.innerHTML=`<div class="cx">${head([],'Algo salió mal',esc(e.message),null)}</div>`}};

/* interpretación pendiente: al tocar «Resultados de estudios de laboratorio y gabinete» en una nota, aparece un botón para pegarla */
document.addEventListener('focusin',e=>{const t=e.target;if(!t||t.tagName!=='TEXTAREA'||t.dataset.f!=='resultados')return;const pn=store.get('gche2-ecg-paranota',null);if(!pn||Date.now()-pn.ts>864e5)return;
  if(t.parentElement.querySelector('.ek-pegar'))return;const b=document.createElement('button');b.type='button';b.className='ek-pegar';b.textContent='Pegar la interpretación del electrocardiograma';
  b.onclick=()=>{t.value=(t.value.trim()?t.value.trim()+'\n':'')+'Electrocardiograma: '+pn.t;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));store.set('gche2-ecg-paranota',null);b.remove();toast('Interpretación pegada en la nota')};
  t.insertAdjacentElement('beforebegin',b)});
new MutationObserver(()=>{const h=location.hash.slice(1);if(!h.startsWith('estudio'))return;const v=document.getElementById('v-page'),t=v&&v.querySelector('h1');if(!t||!/cardiolog/i.test(t.textContent)||v.querySelector('.ek-desdeest'))return;
  const ph=v.querySelector('#phead');if(!ph)return;ph.insertAdjacentHTML('afterend',`<a class="cx-card glass ek-desdeest" href="#${R}">${icon('electrocardiograma',22)}<div><b>Módulo Electrocardiograma</b><p>Curso, atlas de patologías, casos clínicos y práctica.</p></div>${G.arrow}</a>`)}).observe(document.getElementById('v-page'),{childList:true});
/* fichas del inicio de GCHE2: «Tarjetas por repasar» y «Racha de estudio» con los datos del módulo */
const fichasInicio=()=>{const t=document.querySelector('#tiles a[href="#estudio-3"],#tiles a[data-ek="tarj"]'),r=document.querySelector('#tiles a[href="#estudio-6"],#tiles a[data-ek="racha"]');
  if(t&&window.KXP){const n=KXP.pendientes().length;t.dataset.ek='tarj';if(n){t.href='#'+R+'-practicar-tarjetas';t.innerHTML=`<b>Tarjetas por repasar</b><span>${n} de electrocardiograma para hoy</span>`}}
  if(r){const n=racha();r.dataset.ek='racha';if(n){r.href='#'+R+'-progreso';r.innerHTML=`<b>Racha de estudio</b><span>${n} ${n===1?'día':'días seguidos'}</span>`}}};
addEventListener('hashchange',()=>setTimeout(fichasInicio,300));setTimeout(fichasInicio,1500);setInterval(fichasInicio,60000);
window.KX={owns,show,unir,head,racha,minSemana,Escenario,UNI,P:()=>P,guardar,obra,esc,BY,defEje,progreso:()=>({vistas:vistas(),total:TOTAL,pct:pct()})};
const h0=location.hash.slice(1);if(owns(h0))G.route();
})();
