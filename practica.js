/* GECHIEN 1.23.0 · Practicar (window.PRA). Reúne todo lo que hace practicar al alumno:
     #estudio-3 Repaso de hoy (repetición espaciada) · #estudio-4 Simulacros · #estudio-6 Progreso · #estudio-7 Cuaderno de errores y notas
     #medicamentos-practica (clase, mecanismo, antídoto y cálculo de dosis) · #herramientas-practica (escalas) · #consultas-practica (nota con un caso)
   No agrega contenido clínico: usa las preguntas y tarjetas de SXTEMAS, las fichas de MXD y las escalas de HXD, cada una con su fuente.
   Estado en la colección «estudio», documento pra-estado {k:'pra', d:JSON}, y en gche2-practica sin sesión. El JSON:
     c {tarjeta:[caja, vence, ts]} · q {pregunta:[aciertos, total, última 0/1, ts]} · nt {pregunta:{t,ts}} · ex [{ts,n,ok,s,t:{tema:[ok,tot]}}]
     dia {fecha:[nuevas, repasadas]} · cfg {n, off:[temas que no], md:[medicamentos], ts}
   Tarjetas: t:{tema}:{i} repaso en audio · q:{tema}:{n} pregunta fallada · m:{medicamento}:{campo} ficha. */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {$,icon,toast,store,vib,openSheet,closeSheet}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hoy=()=>iso(new Date()),mas=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const azar=a=>a[Math.random()*a.length|0];
const rev=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const T=()=>window.SXTEMAS||{},tit=k=>(T()[k]||{}).titulo||k;
const FI=id=>(window.MXD&&MXD.FICHAS[id])||null,ME=id=>(window.MXD?MXD.M:[]).find(m=>m.id===id);

/* ---------- estado ---------- */
const KEY='gche2-practica',ID='pra-estado';
const cero=()=>({c:{},q:{},nt:{},ex:[],dia:{},cfg:{n:15,off:[],md:[],ts:0}});
const limpio=o=>{const z=cero();if(!o||typeof o!=='object')return z;for(const k in z)if(o[k]&&typeof o[k]==='object')z[k]=o[k];z.cfg=Object.assign(cero().cfg,z.cfg);if(!Array.isArray(z.ex))z.ex=[];return z};
const enC=()=>!!(window.CX&&(CX.modo==='nube'||CX.modo==='local'));
/* junta dos estados (otro dispositivo, copia de seguridad): de cada dato se queda el más reciente */
const junta=(a,b)=>{a=limpio(a);b=limpio(b);const o=cero();
  [['c',x=>x[2]],['q',x=>x[3]],['nt',x=>x.ts]].forEach(([k,ts])=>{o[k]=Object.assign({},a[k]);for(const i in b[k])if(!(i in o[k])||(ts(b[k][i])||0)>(ts(o[k][i])||0))o[k][i]=b[k][i]});
  const m=new Map();[...a.ex,...b.ex].forEach(e=>e&&m.set(e.ts,e));o.ex=[...m.values()].sort((x,y)=>x.ts-y.ts).slice(-60);
  [a.dia,b.dia].forEach(d=>{for(const f in d)o.dia[f]=[Math.max((o.dia[f]||[0,0])[0],d[f][0]||0),Math.max((o.dia[f]||[0,0])[1],d[f][1]||0)]});
  o.cfg=(b.cfg.ts||0)>(a.cfg.ts||0)?b.cfg:a.cfg;return o};
let E=null,visto=null;
const est=()=>{if(!E)E=limpio(store.get(KEY,null));
  if(enC()){const d=CX.col('estudio').find(x=>x&&x.id===ID);if(d&&d.act!==visto){visto=d.act;try{E=junta(E,JSON.parse(d.d))}catch(e){}}}return E};
let tG=null;
const sube=()=>{clearTimeout(tG);tG=null;if(!E)return;est();store.set(KEY,E);if(enC()){const o={id:ID,k:'pra',d:JSON.stringify(E),act:Date.now()};visto=o.act;CX.guarda('estudio',o)}};
const guarda=()=>{store.set(KEY,E);clearTimeout(tG);tG=setTimeout(sube,2500)};
addEventListener('pagehide',()=>tG&&sube());document.addEventListener('visibilitychange',()=>{if(document.hidden&&tG)sube()});
/* cada minuto practicando suma a la racha y a «Tu semana» */
let ultA=0;const activo=()=>{const n=Date.now();if(n-ultA<6e4)return;ultA=n;const A=store.get('gche2-actividad',{});A[hoy()]=(A[hoy()]||0)+1;store.set('gche2-actividad',A)};
const anota=(id,ok)=>{const s=est(),q=s.q[id]||[0,0,0,0];s.q[id]=[q[0]+(ok?1:0),q[1]+1,ok?1:0,Date.now()];
  /* lo que se falla de un tema entra al repaso a partir de mañana */
  const m=/^(.+):(\d+)$/.exec(id);if(!ok&&m&&T()[m[1]])s.c['q:'+id]=[0,mas(1),Date.now()];activo();guarda()};

/* ---------- tarjetas ---------- */
const CAJA=[1,3,7,14,30,60];
const CAMPO={clase:['¿A qué clase pertenece?',f=>f.clase],mec:['¿Cuál es su mecanismo de acción?',f=>f.x&&f.x.mec],indic:['¿Para qué se indica?',f=>f.indic],ci:['¿Cuáles son sus contraindicaciones?',f=>f.ci],ea:['¿Cuáles son sus efectos adversos frecuentes?',f=>f.ea],alerta:['¿Qué alerta tiene?',f=>f.alerta]};
const lista=v=>Array.isArray(v)?(v.length>1?`<ul>${v.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:md(v[0]||'')):md(v||'');
const carta=id=>{const p=id.split(':');
  if(p[0]==='t'){const t=T()[p[1]],a=t&&t.audio[+p[2]];return a?{tag:t.titulo,f:md(a[0]),r:md(a[1]),s:''}:null}
  if(p[0]==='q'){const t=T()[p[1]],q=t&&t.preguntas[+p[2]];return q?{tag:t.titulo+' · la fallaste',f:`<span class="pr-cs">${md(q.c)}</span>${md(q.p)}`,r:`<b>${md(q.o[q.r])}</b><br>${md(q.e)}`,s:q.f}:null}
  if(p[0]==='m'){const m=ME(p[1]),f=FI(p[1]),k=CAMPO[p[2]];const v=m&&f&&k&&k[1](f);return v&&v.length?{tag:m.n,f:`<b>${esc(m.n)}</b><br>${k[0]}`,r:lista(v),s:(f.fuente||[])[0]||''}:null}
  return null};
const todasT=()=>{const s=est(),out=[];for(const k in T())if(!s.cfg.off.includes(k))(T()[k].audio||[]).forEach((_,i)=>out.push(`t:${k}:${i}`));return out};
const todasM=()=>est().cfg.md.flatMap(id=>Object.keys(CAMPO).map(k=>`m:${id}:${k}`)).filter(id=>carta(id));
const entra=id=>{const p=id.split(':'),g=est().cfg;return p[0]==='m'?g.md.includes(p[1]):p[0]==='t'||p[0]==='q'?!g.off.includes(p[1]):false};
/* las que tocan hoy y las nuevas que faltan del límite diario, intercaladas entre temas */
const cola=()=>{const s=est(),h=hoy(),ven=Object.keys(s.c).filter(id=>s.c[id][1]<=h&&entra(id)&&carta(id)).sort((a,b)=>s.c[a][1]<s.c[b][1]?-1:1);
  const n=Math.max(0,s.cfg.n-((s.dia[h]||[0])[0]||0)),por={};[...todasT(),...todasM()].forEach(id=>{if(!s.c[id]){const k=id.split(':').slice(0,2).join(':');(por[k]=por[k]||[]).push(id)}});
  const nue=[],gr=Object.values(por);while(nue.length<n&&gr.some(g=>g.length))gr.forEach(g=>{if(g.length&&nue.length<n)nue.push(g.shift())});return{ven,nue}};
const sig=(id,g)=>{const b=(est().c[id]||[-1])[0];if(g===0)return[0,1];if(g===1){const k=Math.max(0,b);return[k,Math.max(1,Math.round(CAJA[k]/2))]}const k=b<0?1:Math.min(CAJA.length-1,b+1);return[k,CAJA[k]]};
const dias=n=>n===1?'mañana':n<30?`en ${n} días`:n===30?'en 1 mes':'en 2 meses';

/* ---------- piezas comunes ---------- */
const COL={estudio:'#8668ff',medicamentos:'#03aa49',herramientas:'#ed6300',consultas:'#0071e3'},NOM={estudio:'Estudio',medicamentos:'Medicamentos',herramientas:'Herramientas',consultas:'Consultas'};
let EL=null,H='';
let ULT='';
const caja=(mod,t,l,b)=>{const q=ULT===H+t&&EL.querySelector('.pr');ULT=H+t;EL.style.cssText='--c:'+COL[mod];EL.innerHTML=`<div class="cx pr${q?' q':''}"><nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span><a href="#${mod}">${NOM[mod]}</a><span>›</span><b>${esc(t)}</b></nav><div class="phead" id="phead"><div><h1 class="rise" style="--i:1">${esc(t)}</h1>${l?`<p class="lead rise" style="--i:2">${l}</p>`:''}</div></div>${b}</div>`};
const barra=(i,n,tx,b='')=>`<div class="pr-bar"><span>${tx}</span><i><b style="width:${n?Math.round(100*i/n):0}%"></b></i>${b}</div>`;
const on=(sel,f)=>EL.querySelectorAll(sel).forEach(b=>b.onclick=()=>f(b));
const tono=p=>p>=80?'ok':p>=60?'med':'mal';

/* ---------- motor de preguntas ----------
   pregunta: {id, tag, c, p, o:[[texto, correcta]], e, f, pie} o de cálculo {id, tag, c, p, val, u, e, f}
   modo práctica: respuesta al momento; modo examen (simulacro): todo al final */
let R=null; /* ronda de práctica en curso {mod, L, i, r:[], otra} */
const opciones=(q,r,ver)=>q.o.map(([t,ok],x)=>`<button class="pr-op${ver?(ok?' ok':r===x?' no':''):(r===x?' el':'')}" data-op="${x}"${ver?' disabled':''}><span>${'ABCDEF'[x]}</span><span>${md(t)}</span></button>`).join('');
const enun=q=>`${q.tag?`<p class="pr-tag">${esc(q.tag)}</p>`:''}${q.h||''}${q.c?`<p class="pr-c">${md(q.c)}</p>`:''}<p class="pr-p">${md(q.p)}</p>`;
const num=s=>{const n=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:null};
const bien=(q,r)=>q.o?!!(q.o[r]&&q.o[r][1]):r!=null&&Math.abs(r-q.val)<=Math.max(q.val*.02,.051);
const retro=(q,r)=>`<div class="pr-ex ${bien(q,r)?'ok':'no'}" role="status"><b>${bien(q,r)?'Correcto':'Incorrecto'}${q.o?'':`: ${q.val} ${q.u}`}</b><div>${q.eh||md(q.e||'')}</div>${q.f?`<small>Fuente: ${md(q.f)}</small>`:''}${q.pie||''}</div>`;
const ronda=()=>{const n=R.L.length;
  if(R.i>=n){const ok=R.L.filter((q,i)=>bien(q,R.r[i])).length,p=Math.round(100*ok/n);
    return `<section class="pr-q glass pr-fin"><b class="${tono(p)}">${ok} de ${n}</b><p>${p>=80?'Muy bien. Lo dominas.':p>=60?'Vas bien. Repasa las que fallaste.':'Conviene releer y volver a intentarlo.'}</p>${R.L.some((q,i)=>!bien(q,R.r[i]))?`<div class="pr-mal">${R.L.map((q,i)=>bien(q,R.r[i])?'':`<div><b>${md(q.corto||q.p)}</b><span>${q.o?md(q.o.find(x=>x[1])[0]):`${q.val} ${q.u}`}</span></div>`).join('')}</div>`:''}
    <div class="cx-row"><button class="cxb" data-pr="otra">Otra ronda</button><button class="cxb gris" data-pr="salir">Terminar</button></div></section>`}
  const q=R.L[R.i],r=R.r[R.i],ver=r!==undefined;
  return barra(R.i,n,`${R.i+1} de ${n}`,'<button class="cxb gris sm" data-pr="salir">Salir</button>')+`<section class="pr-q glass">${enun(q)}${q.o?opciones(q,r,ver):`<div class="pr-num"><label for="prN">Tu respuesta</label><div><input id="prN" inputmode="decimal" autocomplete="off" ${ver?`value="${esc(r??'')}" disabled`:''}><span>${esc(q.u)}</span>${ver?'':'<button class="cxb" data-pr="rev">Revisar</button>'}</div></div>`}${ver?retro(q,r)+`<div class="cx-row"><button class="cxb" data-pr="sig">${R.i+1<n?'Siguiente':'Ver resultado'}</button></div>`:''}</section>`};
const bindRonda=(pinta,salir)=>{const resp=r=>{const q=R.L[R.i];R.r[R.i]=r;const k=bien(q,r);vib(k?'ok':'err');if(q.id)anota(q.id,k);pinta();const x=EL.querySelector('.pr-ex');x&&x.scrollIntoView({block:'nearest',behavior:'smooth'})};
  on('[data-op]',b=>resp(+b.dataset.op));const N=$('#prN'),rv=()=>{const v=num(N.value);if(v===null){toast('Escribe un número');return}resp(v)};if(N&&!N.disabled)N.onkeydown=e=>{if(e.key==='Enter')rv()};
  on('[data-pr]',b=>{const a=b.dataset.pr;if(a==='rev')return rv();vib();if(a==='sig'){R.i++;pinta();scrollTo({top:0,behavior:'auto'})}else if(a==='otra'){const o=R.otra();if(o)R=o;pinta();scrollTo({top:0,behavior:'auto'})}else{R=null;salir();scrollTo({top:0,behavior:'auto'})}})};
const deTema=(k,n)=>{const q=T()[k].preguntas[n];return{id:`${k}:${n}`,tag:tit(k),c:q.c,p:q.p,o:rev(q.o.map((t,i)=>[t,i===q.r])),e:q.e,f:q.f,corto:q.p}};

/* ---------- Repaso de hoy ---------- */
let S=null; /* sesión {L, i, ver, n0, bien} */
const vRepaso=()=>{const s=est(),{ven,nue}=cola(),nv=ven.length+nue.length,d=s.dia[hoy()]||[0,0];
  if(S&&S.i<S.L.length){const id=S.L[S.i],k=carta(id);if(!k){S.i++;return vRepaso()}
    caja('estudio','Repaso de hoy','',barra(S.i,S.L.length,`${S.i+1} de ${S.L.length}`)+`<section class="pr-card glass${S.ver?' ver':''}"><p class="pr-tag">${esc(k.tag)}</p><div class="pr-f">${k.f}</div>${S.ver?`<div class="pr-r">${k.r}${k.s?`<small>Fuente: ${md(k.s)}</small>`:''}</div>`:'<button class="cxb" id="prVer">Ver respuesta</button><p class="hint">Contéstala en voz alta antes de verla.</p>'}</section>
     ${S.ver?`<div class="pr-g"><button data-g="0" class="mal"><b>No la supe</b><small>mañana</small></button><button data-g="1" class="med"><b>Con duda</b><small>${dias(sig(id,1)[1])}</small></button><button data-g="2" class="ok"><b>La supe</b><small>${dias(sig(id,2)[1])}</small></button></div>`:''}<div class="cx-row"><button class="cxb gris sm" id="prFin">Terminar por ahora</button></div>`);
    if(!S.ver)$('#prVer').onclick=()=>{S.ver=true;vib();vRepaso()};
    on('[data-g]',b=>{const g=+b.dataset.g,z=est(),h=hoy(),era=!z.c[id],[bx,n]=sig(id,g);z.c[id]=[bx,mas(n),Date.now()];const q=z.dia[h]||[0,0];z.dia[h]=[q[0]+(era?1:0),q[1]+1];
      if(g===0&&S.L.filter(x=>x===id).length<3)S.L.push(id);if(g===2)S.bien++;S.i++;S.ver=false;vib(g?'ok':8);activo();guarda();vRepaso();scrollTo({top:0,behavior:'auto'})});
    $('#prFin').onclick=()=>{S=null;sube();vRepaso()};return}
  if(S){const x=S;S=null;sube();caja('estudio','Repaso de hoy','',`<section class="pr-q glass pr-fin"><b class="ok">Listo</b><p>Repasaste ${pl(new Set(x.L).size,'tarjeta','tarjetas')}. Cada una vuelve justo cuando estés por olvidarla.</p><div class="cx-row"><a class="cxb" href="#estudio-6">Ver mi progreso</a><button class="cxb gris" id="prOt">Volver al repaso</button></div></section>`);$('#prOt').onclick=()=>vRepaso();return}
  const prox=Object.keys(s.c).filter(id=>entra(id)&&s.c[id][1]>hoy()).map(id=>s.c[id][1]).sort()[0];
  caja('estudio','Repaso de hoy','Tarjetas cortas que regresan cada vez más espaciadas conforme las dominas.',
   `<section class="pr-hero glass rise" style="--i:3"><div><b>${nv}</b><span>${nv===1?'tarjeta para hoy':'tarjetas para hoy'}</span></div><p>${nv?`${pl(ven.length,'pendiente','pendientes')} y ${pl(nue.length,'nueva','nuevas')}. Alrededor de ${pl(Math.max(1,Math.round(nv*.4)),'minuto','minutos')}.`:`Terminaste por hoy${d[1]?`: ${pl(d[1],'repaso','repasos')}`:''}.${prox?` Siguiente repaso: ${new Date(prox+'T00:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})}.`:''}`}</p>${nv?'<button class="cxb" id="prGo">Empezar</button>':'<button class="cxb gris" id="prMas">Agregar 10 nuevas</button>'}</section>
    <button class="pr-row glass rise" id="prCfg" style="--i:4">${icon('cards',20)}<span><b>Qué quiero repasar</b><small>${pl(Object.keys(T()).filter(k=>!s.cfg.off.includes(k)).length,'tema','temas')}, ${pl(s.cfg.md.length,'medicamento','medicamentos')} · ${s.cfg.n} nuevas al día</small></span>${G.arrow}</button>
    <p class="hint">Las preguntas que falles en los temas y simulacros entran solas al repaso del día siguiente.</p>`);
  const ini=L=>{S={L,i:0,ver:false,bien:0};vib();vRepaso();scrollTo({top:0,behavior:'auto'})};
  if($('#prGo'))$('#prGo').onclick=()=>ini([...ven,...nue]);
  if($('#prMas'))$('#prMas').onclick=()=>{const L=[...todasT(),...todasM()].filter(id=>!est().c[id]).slice(0,10);if(!L.length){toast('Ya viste todas las tarjetas. Agrega medicamentos o temas');return}ini(L)};
  $('#prCfg').onclick=cfgHoja};
const cfgHoja=()=>{const pin=()=>{const g=est().cfg,B=$('#sBody');B.innerHTML=`<div class="cx pr"><p class="lab">Tarjetas nuevas al día</p><div class="opts">${[5,10,15,25,40].map(n=>`<button class="chip${g.n===n?' on':''}" data-cn="${n}">${n}</button>`).join('')}</div>
   <p class="lab" style="margin-top:16px">Temas</p><div class="opts">${Object.keys(T()).map(k=>`<button class="chip${g.off.includes(k)?'':' on'}" data-ct="${k}">${esc(tit(k))}</button>`).join('')}</div>
   <p class="lab" style="margin-top:16px">Medicamentos por grupo</p><div class="opts">${gruposM().map(([n,ids],i)=>{const c=ids.filter(x=>g.md.includes(x)).length;return `<button class="chip${c===ids.length?' on':''}" data-cg="${i}">${esc(n)}${c&&c<ids.length?` (${c} de ${ids.length})`:''}</button>`}).join('')}</div><p class="hint">También puedes agregar un medicamento desde su ficha.</p><div class="cx-row"><button class="cxb" id="cfOk">Listo</button></div></div>`;
   B.querySelectorAll('[data-cn],[data-ct],[data-cg]').forEach(b=>b.onclick=()=>{const g=est().cfg,d=b.dataset;if(d.cn)g.n=+d.cn;else if(d.ct)g.off=g.off.includes(d.ct)?g.off.filter(x=>x!==d.ct):[...g.off,d.ct];else{const ids=gruposM()[+d.cg][1],full=ids.every(x=>g.md.includes(x));g.md=full?g.md.filter(x=>!ids.includes(x)):[...new Set([...g.md,...ids])]}g.ts=Date.now();vib();guarda();pin()});
   $('#cfOk').onclick=()=>{closeSheet();if(H==='estudio-3')vRepaso()}};
  openSheet('Qué quiero repasar','');pin()};
const gruposM=()=>{const M=window.MXD?MXD.M:[],o=new Map();M.forEach(m=>{if(!FI(m.id))return;if(!o.has(m.g))o.set(m.g,[]);o.get(m.g).push(m.id)});return[...o]};

/* ---------- Simulacros ---------- */
const KS='gche2-simulacro';let X=null,tick=null,selT=null,selN=30;
const seg2=s=>{s=Math.max(0,s);const h=s/3600|0,m=(s%3600)/60|0;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0')};
const nuevoX=(n,ks)=>{const por=ks.map(k=>rev(T()[k].preguntas.map((_,i)=>[k,i]))),L=[];while(L.length<n&&por.some(p=>p.length))por.forEach(p=>{if(p.length&&L.length<n)L.push(p.pop())});
  X={L:rev(L).map(([k,i])=>[k,i,rev(T()[k].preguntas[i].o.map((_,j)=>j))]),r:{},m:{},i:0,rest:L.length*72,tot:L.length*72,ts:Date.now()};store.set(KS,X)};
const xq=i=>{const [k,n,o]=X.L[i],q=T()[k]&&T()[k].preguntas[n];return q?{id:`${k}:${n}`,k,tag:tit(k),c:q.c,p:q.p,o:o.map(j=>[q.o[j],j===q.r]),e:q.e,f:q.f}:null};
const cierraX=()=>{clearInterval(tick);const t={};let ok=0;X.L.forEach((_,i)=>{const q=xq(i);if(!q)return;const b=X.r[i]!==undefined&&q.o[X.r[i]][1];if(b)ok++;const z=t[q.k]=t[q.k]||[0,0];z[1]++;if(b)z[0]++;if(X.r[i]!==undefined||X.rest<=0)anota(q.id,b)});
  const s=est();X.fin={ts:Date.now(),n:X.L.length,ok,s:X.tot-X.rest,t};s.ex.push(X.fin);s.ex=s.ex.slice(-60);store.set(KS,null);sube();vib('ok')};
const vSimu=()=>{clearInterval(tick);if(!X){const g=store.get(KS,null);if(g&&g.L&&g.L.every(([k,i])=>T()[k]&&T()[k].preguntas[i]))X=Object.assign(g,{pausa:true})}
  if(X&&X.fin)return finX();if(X&&!X.pausa)return hojaX();
  const s=est(),ks=Object.keys(T());if(!selT)selT=ks.slice();const disp=selT.reduce((a,k)=>a+(T()[k]?T()[k].preguntas.length:0),0),ult=s.ex.slice().reverse().slice(0,6);
  caja('estudio','Simulacros','Preguntas mezcladas y con tiempo, como en el examen. Las respuestas se ven al final.',
   `${X?`<section class="pr-hero glass rise" style="--i:3"><div><b>${Object.keys(X.r).length}/${X.L.length}</b><span>contestadas</span></div><p>Tienes un simulacro en pausa. Quedan ${seg2(X.rest)}.</p><button class="cxb" id="xC">Continuar</button><button class="cxb gris" id="xD">Descartar</button></section>`:''}
   <section class="cx-card glass rise" style="--i:4;margin-top:14px"><h3>Nuevo simulacro</h3><p class="lab" style="margin-top:12px">Preguntas</p><div class="opts">${[10,30,60,100].map(n=>`<button class="chip${selN===n?' on':''}" data-xn="${n}">${n} · ${Math.round(n*1.2)} minutos</button>`).join('')}</div>
   <p class="lab" style="margin-top:16px">Temas</p><div class="opts">${ks.map(k=>`<button class="chip${selT.includes(k)?' on':''}" data-xt="${k}">${esc(tit(k))}</button>`).join('')}</div>
   <div class="cx-row" style="margin-top:16px"><button class="cxb" id="xGo"${selT.length?'':' disabled'}>Empezar</button></div><p class="hint">${disp<selN?`Con esos temas hay ${disp} preguntas; se usarán todas. `:''}El tiempo se detiene si sales, y puedes continuar después.</p></section>
   ${ult.length?`<section class="cx-card glass rise" style="--i:5;margin-top:14px"><h3>Tus resultados</h3>${ult.map(e=>{const p=Math.round(100*e.ok/e.n);return `<div class="pr-res"><span><b>${e.ok} de ${e.n}</b><small>${esc(new Date(e.ts).toLocaleDateString('es-MX',{day:'numeric',month:'long'}))} · ${seg2(e.s)}</small></span><i><b class="${tono(p)}" style="width:${p}%"></b></i><em>${p}%</em></div>`}).join('')}</section>`:''}
   <p class="hint">El simulacro completo tipo ENARM (Examen Nacional de Aspirantes a Residencias Médicas) se abre con 40 temas listos. Hoy hay ${ks.length}.</p>`);
  on('[data-xn]',b=>{selN=+b.dataset.xn;vib();vSimu()});on('[data-xt]',b=>{const k=b.dataset.xt;selT=selT.includes(k)?selT.filter(x=>x!==k):[...selT,k];vib();const y=scrollY;vSimu();scrollTo({top:y,behavior:'auto'})});
  if($('#xC'))$('#xC').onclick=()=>{X.pausa=false;hojaX()};if($('#xD'))$('#xD').onclick=()=>{const a=X;X=null;store.set(KS,null);vSimu();G.toastAct&&G.toastAct('Simulacro descartado','Deshacer',()=>{X=a;store.set(KS,a);vSimu()})};
  $('#xGo').onclick=()=>{const f=()=>{nuevoX(selN,selT);vib();hojaX()};if(X&&Object.keys(X.r).length){openSheet('Empezar otro',`<div class="cx"><p>El simulacro en pausa se pierde.</p><div class="cx-row"><button class="cxb" id="xSi">Empezar de nuevo</button></div></div>`);$('#xSi').onclick=()=>{closeSheet();f()}}else f()}};
const hojaX=()=>{clearInterval(tick);const n=X.L.length,q=xq(X.i),r=X.r[X.i];
  caja('estudio','Simulacro','',`<div class="pr-xh glass"><b id="xT">${seg2(X.rest)}</b><span>Pregunta ${X.i+1} de ${n}</span><button class="cxb gris sm" id="xM" aria-pressed="${!!X.m[X.i]}">${X.m[X.i]?'★ Marcada':'☆ Marcar'}</button><button class="cxb sm" id="xF">Terminar</button></div>
   <section class="pr-q glass">${enun(Object.assign({},q,{tag:''}))}${opciones(q,r,false)}</section>
   <div class="pr-nav"><button class="cxb gris" id="xA"${X.i?'':' disabled'}>Anterior</button><button class="cxb" id="xS">${X.i+1<n?'Siguiente':'Revisar y terminar'}</button></div>
   <details class="pr-map glass"${X.mapa?' open':''}><summary>Ir a otra pregunta <small>${Object.keys(X.r).length} contestadas</small></summary><div>${X.L.map((_,i)=>`<button data-xi="${i}" class="${X.r[i]!==undefined?'si':''}${X.m[i]?' mk':''}${i===X.i?' ya':''}" aria-label="Pregunta ${i+1}">${i+1}</button>`).join('')}</div></details>`);
  const g=()=>store.set(KS,X),ir=i=>{X.i=i;g();hojaX();scrollTo({top:0,behavior:'auto'})};
  on('[data-op]',b=>{const x=+b.dataset.op;if(X.r[X.i]===x)delete X.r[X.i];else X.r[X.i]=x;vib();activo();g();const y=scrollY;hojaX();scrollTo({top:y,behavior:'auto'})});on('[data-xi]',b=>ir(+b.dataset.xi));
  EL.querySelector('.pr-map').ontoggle=e=>{X.mapa=e.target.open};
  $('#xA').onclick=()=>ir(X.i-1);$('#xM').onclick=()=>{X.m[X.i]=!X.m[X.i];if(!X.m[X.i])delete X.m[X.i];vib();g();const y=scrollY;hojaX();scrollTo({top:y,behavior:'auto'})};
  const fin=()=>{const f=n-Object.keys(X.r).length,mk=Object.keys(X.m).length;openSheet('Terminar simulacro',`<div class="cx"><p>${f?`Te faltan ${pl(f,'pregunta','preguntas')} por contestar; cuentan como incorrectas.`:'Contestaste todas.'}${mk?` Marcaste ${mk} para revisar.`:''}</p><div class="cx-row"><button class="cxb" id="xOk">Terminar y calificar</button><button class="cxb gris" id="xNo">Seguir</button></div></div>`);$('#xOk').onclick=()=>{closeSheet();if(X&&!X.fin){cierraX();finX()}};$('#xNo').onclick=()=>closeSheet()};
  $('#xS').onclick=()=>X.i+1<n?ir(X.i+1):fin();$('#xF').onclick=fin;
  const reloj=$('#xT');let ant=Date.now();
  tick=setInterval(()=>{if(!reloj.isConnected||!/^estudio-4/.test(location.hash.slice(1))){clearInterval(tick);if(X&&!X.fin){X.pausa=true;g()}return}if(document.hidden){ant=Date.now();return}
    const d=Math.floor((Date.now()-ant)/1000);if(!d)return;ant+=d*1000;X.rest-=d;reloj.textContent=seg2(X.rest);reloj.classList.toggle('mal',X.rest<120);if(X.rest%10===0)g();if(X.rest<=0){X.rest=0;closeSheet();cierraX();finX();toast('Se terminó el tiempo')}},500)};
let soloM=true;
const finX=()=>{const f=X.fin,p=Math.round(100*f.ok/f.n);const L=X.L.map((_,i)=>i).filter(i=>{const q=xq(i);return q&&(!soloM||!(X.r[i]!==undefined&&q.o[X.r[i]][1]))});
  caja('estudio','Resultado','',`<section class="pr-q glass pr-fin"><b class="${tono(p)}">${p}%</b><p>${f.ok} de ${f.n} correctas en ${seg2(f.s)}. Lo que fallaste ya está en tu Cuaderno y vuelve mañana en el Repaso.</p></section>
   <section class="cx-card glass" style="margin-top:14px"><h3>Por tema</h3>${Object.entries(f.t).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([k,[a,b]])=>{const q=Math.round(100*a/b);return `<div class="pr-res"><span><b>${esc(tit(k))}</b><small>${a} de ${b}</small></span><i><b class="${tono(q)}" style="width:${q}%"></b></i><em>${q}%</em></div>`}).join('')}</section>
   <div class="cxseg pr-sg" role="tablist"><button data-sm="1" class="${soloM?'on':''}">Falladas</button><button data-sm="0" class="${soloM?'':'on'}">Todas</button></div>
   ${L.map(i=>{const q=xq(i),r=X.r[i];return `<details class="pr-det glass"><summary><i class="${r!==undefined&&q.o[r][1]?'ok':'mal'}"></i><span>${md(q.p)}<small>${esc(q.tag)}${r===undefined?' · sin contestar':''}</small></span></summary><p class="pr-c">${md(q.c)}</p>${opciones(q,r,true)}<div class="pr-ex"><div>${md(q.e)}</div><small>Fuente: ${md(q.f)}</small></div></details>`}).join('')||'<p class="cx-empty">No fallaste ninguna.</p>'}
   <div class="cx-row" style="margin-top:16px"><button class="cxb" id="xO">Otro simulacro</button><a class="cxb gris" href="#estudio-7">Ir a mi Cuaderno</a></div>`);
  on('[data-sm]',b=>{soloM=b.dataset.sm==='1';vib();finX()});$('#xO').onclick=()=>{X=null;vSimu();scrollTo({top:0,behavior:'auto'})}};

/* ---------- Progreso ---------- */
const deK=k=>{const s=est();let v=0,ok=0;(T()[k].preguntas||[]).forEach((_,n)=>{const q=s.q[`${k}:${n}`];if(q){v++;ok+=q[2]}});return{v,ok,n:T()[k].preguntas.length,p:v?Math.round(100*ok/v):0}};
const debil=()=>Object.keys(T()).map(k=>[k,deK(k)]).filter(([,d])=>d.v>=5&&d.p<80).sort((a,b)=>a[1].p-b[1].p);
const prac=(re)=>{let ok=0,t=0;const q=est().q;for(const i in q)if(re.test(i)){ok+=q[i][0];t+=q[i][1]}return[ok,t]};
const vProg=()=>{if(R&&R.mod==='estudio'){caja('estudio','Practicar lo débil','',ronda());bindRonda(vProg,vProg);return}
  const s=est(),A=store.get('gche2-actividad',{}),sem=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);sem.push([['D','L','M','M','J','V','S'][d.getDay()],A[iso(d)]||0])}const mx=Math.max(1,...sem.map(x=>x[1]));
  const rc=window.GX&&GX.racha?GX.racha():0,ks=Object.keys(T()),tv=ks.reduce((a,k)=>a+deK(k).v,0),tn=ks.reduce((a,k)=>a+deK(k).n,0),tk=ks.reduce((a,k)=>a+deK(k).ok,0),w=debil(),dom=Object.keys(s.c).filter(i=>s.c[i][0]>=3).length;
  const otras=[['Medicamentos',/^f:/,'medicamentos-practica'],['Cálculo de dosis',/^d:/,'medicamentos-practica'],['Escalas',/^h:/,'herramientas-practica']].map(([t,r,h])=>[t,prac(r),h]);
  caja('estudio','Progreso','Qué dominas, qué te falta y qué conviene estudiar hoy.',
  `<div class="pr-k rise" style="--i:3">${[[rc,rc===1?'día de racha':'días de racha'],[tv?Math.round(100*tk/tv)+'%':'—','de aciertos'],[`${tv}/${tn}`,'preguntas vistas'],[dom,dom===1?'tarjeta dominada':'tarjetas dominadas']].map(([a,b])=>`<div class="glass"><b>${a}</b><span>${b}</span></div>`).join('')}</div>
   ${w.length?`<section class="cx-card glass rise" style="--i:4;margin-top:14px"><h3>Conviene reforzar</h3><p>${w.slice(0,2).map(([k,d])=>`<b>${esc(tit(k))}</b> (${d.p}%)`).join(' y ')}.</p><div class="cx-row"><button class="cxb" id="pgD">Practicar 10 de lo débil</button></div></section>`:''}
   <section class="cx-card glass rise" style="--i:5;margin-top:14px"><h3>Tus últimos 7 días <small>minutos</small></h3><div class="pr-sem">${sem.map(([l,n],i)=>`<div><small>${n||''}</small><i style="height:${Math.max(4,Math.round(84*n/mx))}px" class="${n?'':'z'}"></i><b class="${i===6?'h':''}">${l}</b></div>`).join('')}</div></section>
   <section class="cx-card glass rise" style="--i:6;margin-top:14px"><h3>Por tema</h3>${ks.map(k=>{const d=deK(k);return `<a class="pr-res" href="#${rutaT(k)}"><span><b>${esc(tit(k))}</b><small>${d.v?`${d.v} de ${d.n} preguntas vistas`:'Sin empezar'}</small></span><i><b class="${tono(d.p)}" style="width:${d.p}%"></b></i><em>${d.v?d.p+'%':'—'}</em></a>`}).join('')}</section>
   <section class="cx-card glass rise" style="--i:7;margin-top:14px"><h3>Práctica clínica</h3>${otras.map(([t,[a,b],h])=>{const p=b?Math.round(100*a/b):0;return `<a class="pr-res" href="#${h}"><span><b>${t}</b><small>${b?`${a} de ${b} correctas`:'Sin empezar'}</small></span><i><b class="${tono(p)}" style="width:${p}%"></b></i><em>${b?p+'%':'—'}</em></a>`}).join('')}</section>
   <p class="hint">El porcentaje de cada tema toma tu última respuesta a cada pregunta.</p>`);
  if($('#pgD'))$('#pgD').onclick=()=>{const arma=()=>{const L=[];debil().slice(0,3).forEach(([k])=>{const q=est().q;T()[k].preguntas.forEach((_,n)=>{const z=q[`${k}:${n}`];if(!z||!z[2])L.push([k,n,z?0:1])})});if(!L.length)return null;return{mod:'estudio',i:0,r:[],otra:arma,L:rev(L).sort((a,b)=>a[2]-b[2]).slice(0,10).map(([k,n])=>deTema(k,n))}};R=arma();vib();vProg();scrollTo({top:0,behavior:'auto'})}};
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const rutaT=k=>{const A=window.SXDATA||[];for(let a=0;a<A.length;a++)for(let j=0;j<A[a][1].length;j++){const m=A[a][1][j],s=slug(m[0]);if(k.startsWith(s+'-')&&/^\d+$/.test(k.slice(s.length+1)))return `estudio-1-${a}-${j}-${+k.slice(s.length+1)-1}`}return'estudio-1-l'};

/* ---------- Cuaderno: errores y notas por materia ---------- */
let TC='err',FT='';
const vCuad=()=>{if(R&&R.mod==='cuaderno'){caja('estudio','Repetir mis errores','',ronda());bindRonda(vCuad,vCuad);return}
  const s=est(),err=Object.keys(s.q).filter(i=>{const m=/^(.+):(\d+)$/.exec(i);return m&&!s.q[i][2]&&T()[m[1]]&&T()[m[1]].preguntas[+m[2]]}).sort((a,b)=>s.q[b][3]-s.q[a][3]),de=i=>i.slice(0,i.lastIndexOf(':')),ks=[...new Set(err.map(de))];if(FT&&!ks.includes(FT))FT='';const L=err.filter(i=>!FT||de(i)===FT);
  const notas=(enC()?CX.col('estudio'):[...Object.values(store.get('gche2-notas',{})),...Object.values(store.get('gche2-sem',{}))]).filter(o=>o&&o.nota&&String(o.texto||'').trim()),pm={};notas.forEach(o=>{const m=o.materia||'Sin materia';(pm[m]=pm[m]||[]).push(o)});
  caja('estudio','Cuaderno','Tus errores con su explicación y tus notas, por materia.',`<div class="cxseg pr-sg rise" style="--i:3" role="tablist"><button data-tc="err" class="${TC==='err'?'on':''}">Mis errores (${err.length})</button><button data-tc="not" class="${TC==='not'?'on':''}">Mis notas (${notas.length})</button></div>`+
  (TC==='err'?(err.length?`${ks.length>1?`<div class="opts" style="margin:14px 0">${[['','Todos'],...ks.map(k=>[k,tit(k)])].map(([k,t])=>`<button class="chip${FT===k?' on':''}" data-ft="${k}">${esc(t)}</button>`).join('')}</div>`:''}<div class="cx-row"><button class="cxb" id="cuR">Repetir ${L.length>15?'15 de ellas':L.length===1?'la que fallé':`las ${L.length}`}</button></div>
    ${L.slice(0,80).map(i=>{const k=de(i),q=T()[k].preguntas[+i.slice(k.length+1)],n=s.nt[i];return `<details class="pr-det glass" data-id="${esc(i)}"><summary><i class="mal"></i><span>${md(q.p)}<small>${esc(tit(k))}${n&&n.t?' · con apunte':''}</small></span></summary><p class="pr-c">${md(q.c)}</p><div class="pr-ex ok"><b>${md(q.o[q.r])}</b><div>${md(q.e)}</div><small>Fuente: ${md(q.f)}</small></div><label class="lab" for="n${esc(i)}">¿Por qué la fallé?</label><textarea id="n${esc(i)}" class="pr-nt" data-nt="${esc(i)}" rows="2" placeholder="Confundí, no sabía, leí rápido…">${esc(n&&n.t||'')}</textarea></details>`}).join('')}<p class="hint">Una pregunta sale de aquí cuando la contestas bien.</p>`
    :`<div class="gx-vacio glass">${icon('book',40)}<b>Sin errores por ahora</b><p>Aquí se juntan solas las preguntas que falles en los temas y los simulacros.</p><div class="cx-row" style="justify-content:center"><a class="cxb" href="#estudio-4">Hacer un simulacro</a></div></div>`)
   :(notas.length?Object.keys(pm).sort((a,b)=>a.localeCompare(b,'es')).map(m=>`<section class="cx-card glass" style="margin-top:14px"><h3>${esc(m)} <small>${pm[m].length}</small></h3>${pm[m].sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))).map(o=>`<details class="pr-nota"><summary><b>${esc(o.tema||'Nota')}</b><small>${esc(String(o.texto).slice(0,90))}</small></summary><p>${esc(o.texto)}</p></details>`).join('')}</section>`).join('')+'<div class="cx-row" style="margin-top:14px"><a class="cxb gris" href="#notas">Editar en Mis notas</a></div>'
    :`<div class="gx-vacio glass">${icon('note',40)}<b>Todavía no tienes notas</b><p>Escríbelas en «Mis notas» de cada tema o en los apuntes de tus materias.</p></div>`)));
  on('[data-tc]',b=>{TC=b.dataset.tc;vib();vCuad()});on('[data-ft]',b=>{FT=b.dataset.ft;vib();vCuad()});
  EL.querySelectorAll('[data-nt]').forEach(t=>t.oninput=()=>{est().nt[t.dataset.nt]={t:t.value.slice(0,600),ts:Date.now()};guarda()});
  if($('#cuR'))$('#cuR').onclick=()=>{const L2=rev(L).slice(0,15);R={mod:'cuaderno',i:0,r:[],L:L2.map(i=>deTema(de(i),+i.slice(i.lastIndexOf(':')+1))),otra:()=>null};R.otra=()=>{const z=R.L.map((q,i)=>bien(q,R.r[i])?null:q.id).filter(Boolean);if(!z.length){R=null;return null}return Object.assign({},R,{i:0,r:[],L:z.map(i=>deTema(de(i),+i.slice(i.lastIndexOf(':')+1)))})};vib();vCuad();scrollTo({top:0,behavior:'auto'})}};

/* ---------- Medicamentos: practicar ----------
   Las opciones incorrectas salen de otras fichas. Se descartan las que podrían ser también correctas: misma clase, texto parecido o grupo afín. */
const NOP=new Set(['del','las','los','con','por','para','una','que','mas','mayor','tipo','accion','sobre','todo']);
const pals=s=>new Set(norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!NOP.has(w)));
const roce=(a,b)=>{const A=pals(a),B=pals(b);let n=0;A.forEach(w=>B.has(w)&&n++);return n/Math.max(1,Math.min(A.size,B.size))};
const FINO=new Set(['Antibióticos','Gastrointestinales','Cardiovasculares','Endocrinos','Respiratorios y antialérgicos']);
const NO={clonazepam:/epil/,diazepam:/epil|relajante/,amoxicilinaconacidoclavulanico:/penicilina/,amoxicilina:/betalactamasas/,ampicilina:/betalactamasas/,acidoacetilsalicilico:/analges|inflama/,metronidazol:/parasit|helmint/,epinefrina:/broncodil|beta/,carbamazepina:/benzodiac|neuromod/,espironolactona:/antihiper/,metildopa:/diuretico|bloq|calcio|inhibidor|antagonista/};
const delata=(m,t)=>norm(m.n).split(/\s+/).some(w=>w.length>=5&&norm(t).includes(w.slice(0,6)));
const cl=(id)=>{const f=FI(id);return f&&f.clase||''},mec=id=>{const f=FI(id);return(f&&f.x&&f.x.mec&&f.x.mec[0])||''};
const pClase=m=>{const c=cl(m.id);if(!c||delata(m,c))return null;const ot=rev(MXD.M).filter(x=>x.id!==m.id&&cl(x.id)&&!(NO[m.id]&&NO[m.id].test(norm(cl(x.id))))&&(x.g===m.g?FINO.has(m.g)&&roce(c,cl(x.id))<=.5:roce(c,cl(x.id))===0));
  const cerca=ot.filter(x=>x.g===m.g),D=[];[...cerca,...ot.filter(x=>x.g!==m.g)].forEach(x=>{const t=cl(x.id);if(D.length<3&&!D.some(d=>roce(d,t)>.6))D.push(t)});if(D.length<3)return null;
  return{id:`f:c:${m.id}`,tag:'Clase',p:`¿A qué clase pertenece **${m.n}**?`,corto:`Clase de ${m.n}`,o:rev([[c,true],...D.map(t=>[t,false])]),e:`${m.n}: ${c}.${mec(m.id)?' '+mec(m.id)+'.':''}`}};
const pMec=m=>{const t=mec(m.id);if(!t||t.length<45||delata(m,t)||/no se conoce|desconoce/.test(t))return null;
  const con=rev(MXD.M).filter(x=>x.id!==m.id&&mec(x.id)),ce=FINO.has(m.g)?con.filter(x=>x.g===m.g&&roce(cl(m.id),cl(x.id))<=.34&&roce(t,mec(x.id))<=.25):[],le=con.filter(x=>x.g!==m.g&&roce(cl(m.id),cl(x.id))===0&&![...pals(t)].some(w=>w.length>=6&&pals(mec(x.id)).has(w)));
  const D=[...ce.slice(0,2),...le].slice(0,3);if(D.length<3)return null;
  return{id:`f:m:${m.id}`,tag:'Mecanismo de acción',c:t+'.',p:'¿Qué medicamento actúa así?',corto:t.length>90?t.slice(0,88)+'…':t,o:rev([[m.n,true],...D.map(x=>[x.n,false])]),e:`${m.n}: ${cl(m.id)}.`}};
const pAnt=m=>{const f=FI(m.id),a=f&&f.x&&f.x.tox&&f.x.tox.ant;if(!a)return null;const D=[];rev(MXD.M).forEach(x=>{const g=FI(x.id),b=g&&g.x&&g.x.tox&&g.x.tox.ant;if(b&&D.length<3&&roce(a,b)===0&&!D.some(d=>roce(d,b)>0))D.push(b)});if(D.length<3)return null;
  return{id:`f:a:${m.id}`,tag:'Intoxicación',p:`¿Qué antídoto menciona la fuente en la intoxicación por **${m.n}**?`,corto:`Antídoto de ${m.n}`,o:rev([[a,true],...D.map(t=>[t,false])]),e:`Intoxicación por ${m.n}: ${a}.`}};
const conPie=(q,m)=>{const f=FI(m.id),x=f.x||{};q.f=(/^f:c:/.test(q.id)?(f.fuente||[])[0]:(x.fx||[])[0]||(f.fuente||[])[0])||'';q.pie=`<a class="pr-lk" href="#medicamentos-f-${m.id}">Abrir la ficha</a>`;return q};
/* cálculo de dosis pediátrica con los esquemas por kilo y los topes de la propia ficha */
const DOS=['paracetamol','ibuprofeno','amoxicilina','amoxicilinaconacidoclavulanico','ampicilina','dicloxacilina','cefalexina','cefuroxima','ceftriaxona','azitromicina','claritromicina','trimetoprimaconsulfametoxazol','nitrofurantoina','metronidazol','clindamicina','aciclovir'];
const r2=n=>Math.round(n*100)/100;
const tomaDe=(e,kg)=>{const t=e.u1?1:24/e.h,b=e.por==='dia'?e.mgkg*kg/t:e.mgkg*kg;let v=b,tp='';if(e.max&&v>e.max){v=e.max;tp=`tope de ${e.max} mg por toma`}if(e.maxd&&v*t>e.maxd){v=e.maxd/t;tp=`tope de ${e.maxd} mg al día`}return{t,b,v,tp}};
const pDosis=id=>{const m=ME(id),f=FI(id);if(!m||!f||!f.calc)return null;const es=f.calc.esquemas.filter(e=>!/menores|reci[eé]n|lactante|\baños?\b|m[aá]ximo|meses/i.test(e.t));if(!es.length)return null;
  const e=azar(es),kg=azar([10,11,12,13,14,15,16,18,20,22,24,25,28,30]),z=tomaDe(e,kg),cc=(f.calc.conc||[]).filter(c=>!/inyect|gotas|ES-600/i.test(c[0])),k=cc.length&&Math.random()<.5?azar(cc):null;
  const u=/trimetoprima con/i.test(m.n)?'mg de trimetoprima':/amoxicilina con/i.test(m.n)?'mg de amoxicilina':'mg',val=k?Math.round(z.v/k[1]*10)/10:r2(z.v);
  const pasos=[e.por==='dia'?`${e.mgkg} × ${kg} kg = ${r2(e.mgkg*kg)} ${u} al día`:`${e.mgkg} × ${kg} kg = ${r2(z.b)} ${u} por toma`,...(e.por==='dia'&&z.t>1?[`${r2(e.mgkg*kg)} ÷ ${z.t} tomas = ${r2(z.b)} ${u} por toma`]:[]),...(z.tp?[`Se aplica el ${z.tp}: ${r2(z.v)} ${u}`]:[]),...(k?[`${r2(z.v)} ÷ ${k[1]} mg por mililitro = ${val} mililitros por toma`]:[])];
  return{id:`d:${id}`,tag:'Cálculo de dosis',h:`<dl class="pr-dl">${[['Medicamento',m.n],['Peso',`${kg} kilogramos`],['Esquema de la ficha',e.t],['Dosis',`${e.mgkg} ${u} por kilo ${e.por==='dia'?'al día':'por toma'}${e.u1?', dosis única':`, cada ${e.h} horas`}`],...(e.max?[['Tope por toma',`${e.max} mg`]]:[]),...(e.maxd?[['Tope al día',`${e.maxd} mg`]]:[]),...(k?[['Presentación',k[0]]]:[])].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`,
   p:k?'¿Cuántos mililitros le das en cada toma?':'¿Cuántos miligramos le das en cada toma?',corto:`${m.n}, ${kg} kilogramos`,val,u:k?'mililitros':u,eh:`<ol>${pasos.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`,f:(f.fuente||[])[0]||'',pie:`<a class="pr-lk" href="#medicamentos-f-${id}">Abrir la ficha</a>`}};
let GM='';
const rMed=tipo=>{const L=[],us=new Set();if(tipo==='dosis'){rev(DOS).forEach(id=>{if(L.length<8){const q=pDosis(id);if(q)L.push(q)}})}
  else{const q0=est().q,peso=m=>{const z=['c','m'].map(k=>q0[`f:${k}:${m.id}`]).filter(Boolean);return z.some(x=>!x[2])?0:z.length?2:1};
    rev(MXD.M).filter(m=>FI(m.id)&&(!GM||m.g===GM)).sort((a,b)=>peso(a)-peso(b)).forEach(m=>{if(L.length>=10||us.has(m.id))return;const q=(FI(m.id).x&&FI(m.id).x.tox&&FI(m.id).x.tox.ant&&Math.random()<.35?pAnt(m):null)||(Math.random()<.5?pClase(m)||pMec(m):pMec(m)||pClase(m));if(q){us.add(m.id);L.push(conPie(q,m))}})}
  return L.length?{mod:'medicamentos',tipo,i:0,r:[],L:rev(L),otra:()=>rMed(tipo)}:null};
const vMed=()=>{if(R&&R.mod==='medicamentos'){caja('medicamentos',R.tipo==='dosis'?'Cálculo de dosis':'Practicar farmacología','',ronda());bindRonda(vMed,vMed);return}
  const [a,b]=prac(/^f:/),[c,d]=prac(/^d:/),gs=gruposM();
  caja('medicamentos','Practicar','Preguntas armadas con las fichas verificadas de la app.',`<div class="pr-two"><section class="cx-card glass rise" style="--i:3"><h3>Clase, mecanismo y antídoto</h3><p>10 preguntas. Primero salen las que fallaste y las que no has visto.</p><label class="lab" for="pmG">Grupo</label><select id="pmG" class="pr-sel"><option value="">Todos los grupos</option>${gs.map(([g])=>`<option${g===GM?' selected':''}>${esc(g)}</option>`).join('')}</select><div class="cx-row"><button class="cxb" id="pmA">Empezar</button></div>${b?`<p class="hint">Llevas ${a} de ${b} correctas.</p>`:''}</section>
   <section class="cx-card glass rise" style="--i:4"><h3>Cálculo de dosis en niños</h3><p>8 casos con peso, esquema y presentación. Escribes el resultado y ves la cuenta paso a paso, con sus topes.</p><div class="cx-row"><button class="cxb" id="pmD">Empezar</button></div>${d?`<p class="hint">Llevas ${c} de ${d} correctas.</p>`:''}</section></div>
   <button class="pr-row glass rise" id="pmT" style="--i:5">${icon('cards',20)}<span><b>Memorizar con tarjetas</b><small>Elige grupos y salen en tu Repaso de hoy: clase, mecanismo, usos, contraindicaciones y efectos adversos</small></span>${G.arrow}</button>
   <p class="hint">Es práctica con pacientes inventados. Para recetar, usa la ficha completa.</p>`);
  $('#pmG').onchange=e=>{GM=e.target.value};const ini=t=>{const r=rMed(t);if(!r){toast('Ese grupo no tiene suficientes preguntas. Elige otro');return}R=r;vib();vMed();scrollTo({top:0,behavior:'auto'})};
  $('#pmA').onclick=()=>ini('clase');$('#pmD').onclick=()=>ini('dosis');$('#pmT').onclick=cfgHoja};

/* ---------- Herramientas: practicar escalas ----------
   Datos al azar; el puntaje y la interpretación los calcula la propia herramienta. */
const pool=()=>HXD.T.filter(x=>x.pts&&!['sofa','capurro'].includes(x.id)&&x.f.every(f=>!f.if&&(f.t!=='n'))&&x.f.filter(f=>f.k).length<=10);
const nPts=r=>{const m=/^-?\d+(\.\d+)?/.exec(String(r&&r.n));return m?+m[0]:null};
const corta=t=>{t=String(t).replace(/\s*\((?:\d[^)]*)\)/,'').replace(/^(?:menos de |más de )?\d[^:]*:\s*/i,'');return t.charAt(0).toUpperCase()+t.slice(1)};
const pEsc=x=>{const F=x.f.filter(f=>f.k),v={};F.forEach(f=>{v[f.k]=f.t==='s'?azar(f.op)[1]:Math.random()<.4});let r=null;try{r=x.r(v)}catch(e){}const n=nPts(r);if(n===null)return[];
  const lim=(k)=>F.reduce((a,f)=>a+(f.t==='s'?Math[k](...f.op.map(o=>+o[1]||0)):Math[k](0,f.p||0)),0),mn=lim('min'),mx=lim('max'),paso=F.some(f=>f.t==='s'?f.op.some(o=>o[1]%1):(f.p||0)%1)?.5:1;
  const cand=rev([-3,-2,-1,1,2,3]).map(k=>n+k*paso).filter(k=>k>=mn&&k<=mx).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n)+(Math.random()-.5)).slice(0,3);if(cand.length<2)return[];
  const si=F.filter(f=>f.t==='c'&&v[f.k]),no=F.filter(f=>f.t==='c'&&!v[f.k]);
  const h=`<dl class="pr-dl">${F.filter(f=>f.t==='s').map(f=>`<div><dt>${esc(f.l)}</dt><dd>${esc(f.op.find(o=>o[1]===v[f.k])[0])}</dd></div>`).join('')}${si.map(f=>`<div><dt>Presente</dt><dd>${esc(f.l)}</dd></div>`).join('')}${no.map(f=>`<div class="z"><dt>Ausente</dt><dd>${esc(f.l)}</dd></div>`).join('')}</dl>`;
  const des=[...F.filter(f=>f.t==='s').map(f=>[`${f.l} (${f.op.find(o=>o[1]===v[f.k])[0]})`,v[f.k]]),...si.map(f=>[f.l,f.p])].filter(z=>z[1]);
  const pie=`<a class="pr-lk" href="#herramientas-t-${x.id}">Abrir la escala</a>`,ref=x.ref[0],out=[{id:`h:${x.id}`,tag:x.t,h,p:'¿Cuántos puntos suma?',corto:x.t+': puntaje',o:[[n,true],...cand.map(k=>[k,false])].sort((a,b)=>a[0]-b[0]).map(([a,b])=>[String(a),b]),eh:`${des.length?`<ul>${des.map(([a,b])=>`<li>${esc(a)}: ${b>0?'+':''}${b}</li>`).join('')}</ul>`:''}<p>${esc(r.i||'')}</p>`,f:ref,pie}];
  const tr=(x.tr||[]).map(t=>[corta(t[1]),t[1]]);if(tr.length>=2&&new Set(tr.map(t=>t[0])).size===tr.length&&tr.some(t=>t[1]===r.i)){let O=tr.map(t=>[t[0],t[1]===r.i]);if(O.length>4)O=[O.find(o=>o[1]),...rev(O.filter(o=>!o[1])).slice(0,3)];
    out.push({id:`h:${x.id}:i`,tag:x.t,p:`Con **${n} ${n===1?'punto':'puntos'}**, ¿cómo se interpreta?`,corto:`${x.t} con ${n}`,o:rev(O),e:r.i,f:ref,pie})}
  return out};
let CH='';
const rEsc=()=>{const L=[];rev(pool().filter(x=>!CH||x.c===CH)).forEach(x=>{if(L.length<10)L.push(...pEsc(x))});if(CH&&L.length&&L.length<6)rev(pool().filter(x=>x.c===CH)).forEach(x=>{if(L.length<8)L.push(...pEsc(x))});return L.length?{mod:'herramientas',i:0,r:[],L:L.slice(0,10),otra:rEsc}:null};
const vEsc=()=>{if(R&&R.mod==='herramientas'){caja('herramientas','Practicar escalas','',ronda());bindRonda(vEsc,vEsc);return}
  const [a,b]=prac(/^h:/),P=pool(),cs=[...new Set(P.map(x=>x.c))];
  caja('herramientas','Practicar escalas','Te da los datos; tú sumas e interpretas.',`<section class="cx-card glass rise" style="--i:3"><h3>10 preguntas de escalas</h3><p>${P.length} escalas. Después de contestar ves cuántos puntos vale cada dato.</p><label class="lab" for="heC">Especialidad</label><select id="heC" class="pr-sel"><option value="">Todas</option>${cs.map(c=>`<option${c===CH?' selected':''}>${esc(c)}</option>`).join('')}</select><div class="cx-row"><button class="cxb" id="heA">Empezar</button></div>${b?`<p class="hint">Llevas ${a} de ${b} correctas.</p>`:''}</section><p class="hint">Los datos se combinan al azar para practicar la cuenta; no describen a un paciente real.</p>`);
  $('#heC').onchange=e=>{CH=e.target.value};$('#heA').onclick=()=>{R=rEsc();if(!R){toast('Elige otra especialidad');return}vib();vEsc();scrollTo({top:0,behavior:'auto'})}};

/* ---------- Consultas: practicar la nota con un caso ---------- */
let C=null;const CAMP=[['s','Subjetivo','Motivo y evolución: lo que el paciente cuenta'],['o','Objetivo','Signos vitales, exploración y resultados que da el caso'],['a','Análisis','Diagnóstico presuntivo y con qué datos lo apoyas'],['p','Plan','Estudios, tratamiento, indicaciones y datos de alarma']];
const NOTA=[['Evolución y actualización del cuadro clínico'],['Signos vitales'],['Resultados relevantes de los estudios'],['Diagnósticos o problemas clínicos'],['Pronóstico'],['Tratamiento e indicaciones médicas, con dosis, vía y periodicidad']];
const casos=()=>{const L=[];for(const k in T())T()[k].preguntas.forEach((q,n)=>{if(q.c.length>=100)L.push([k,n])});return L};
let TCa='';
const otroCaso=()=>{const L=casos().filter(([k])=>!TCa||k===TCa),v=est().q,nv=L.filter(([k,n])=>!v[`${k}:${n}`]);const [k,n]=azar(nv.length?nv:L);C={q:deTema(k,n),t:{},paso:0,ck:{}}};
const vCaso=()=>{const ks=[...new Set(casos().map(x=>x[0]))];if(!C)otroCaso();const q=C.q,ver=C.r!==undefined;
  caja('consultas','Practicar una nota','Escribe la nota de un paciente inventado y después compárala. No se guarda en tus pacientes.',
  `<div class="cx-row" style="margin-top:14px"><select id="caT" class="pr-sel" aria-label="Tema del caso"><option value="">Todos los temas</option>${ks.map(k=>`<option value="${k}"${k===TCa?' selected':''}>${esc(tit(k))}</option>`).join('')}</select><button class="cxb gris" id="caO">Otro caso</button></div>
  <section class="pr-q glass"><p class="pr-tag">Caso clínico</p><p class="pr-c" style="margin:0">${md(q.c)}</p></section>
  <section class="cx-card glass" style="margin-top:14px"><h3>1. Tu nota</h3><div class="pr-soap">${CAMP.map(([k,t,h])=>`<div class="fw"><label for="ca_${k}">${t}</label><textarea id="ca_${k}" data-ca="${k}" rows="3" placeholder="${h}">${esc(C.t[k]||'')}</textarea></div>`).join('')}</div><div class="cx-row">${C.paso?'':'<button class="cxb" id="caV">Comparar</button>'}<button class="cxb gris" id="caC">Copiar mi nota</button></div></section>
  ${C.paso?`<section class="cx-card glass" id="caR" style="margin-top:14px"><h3>2. ¿Qué llevaba tu nota?</h3><p>Lo que pide la norma del expediente clínico en una nota de evolución. Marca lo que sí escribiste; si el caso no lo da, piensa cómo lo buscarías.</p><div class="pr-ck">${NOTA.map(([t],i)=>`<button data-ck="${i}" class="${C.ck[i]?'on':''}" aria-pressed="${!!C.ck[i]}"><i>${C.ck[i]?'✓':''}</i>${t}</button>`).join('')}</div><p class="hint">Fuente: NOM-004-SSA3-2012, Del expediente clínico, numeral 6.2.</p></section>
  <section class="pr-q glass"><p class="pr-tag">3. Tu decisión · ${esc(q.tag)}</p><p class="pr-p">${md(q.p)}</p>${opciones(q,C.r,ver)}${ver?retro(q,C.r)+'<div class="cx-row"><button class="cxb" id="caS">Siguiente caso</button></div>':''}</section>`:''}`);
  EL.querySelectorAll('[data-ca]').forEach(t=>t.oninput=()=>{C.t[t.dataset.ca]=t.value;activo()});
  const re=()=>{const y=scrollY;vCaso();scrollTo({top:y,behavior:'auto'})},nue=()=>{otroCaso();vib();vCaso();scrollTo({top:0,behavior:'auto'})};
  $('#caT').onchange=e=>{TCa=e.target.value;nue()};$('#caO').onclick=nue;if($('#caS'))$('#caS').onclick=nue;
  if($('#caV'))$('#caV').onclick=()=>{if(!['a','p'].some(k=>(C.t[k]||'').trim())){toast('Escribe al menos tu análisis o tu plan');$('#ca_a').focus();return}C.paso=1;vib();vCaso();$('#caR').scrollIntoView({block:'start',behavior:'smooth'})};
  $('#caC').onclick=()=>copia(`Caso: ${q.c}\n\n`+CAMP.map(([k,t])=>`${t}: ${(C.t[k]||'').trim()||'—'}`).join('\n'));
  on('[data-ck]',b=>{C.ck[b.dataset.ck]=!C.ck[b.dataset.ck];vib();re()});on('[data-op]',b=>{C.r=+b.dataset.op;const k=bien(q,C.r);vib(k?'ok':'err');anota(q.id,k);re()})};
const copia=async t=>{try{await navigator.clipboard.writeText(t);vib('ok');toast('Copiado')}catch(e){toast('No se pudo copiar')}};

/* ---------- rutas ---------- */
const VIS={'estudio-3':()=>vRepaso(),'estudio-4':()=>vSimu(),'estudio-6':()=>vProg(),'estudio-7':()=>vCuad(),'medicamentos-practica':()=>vMed(),'herramientas-practica':()=>vEsc(),'consultas-practica':()=>vCaso()};
const RMOD={'estudio-6':'estudio','estudio-7':'cuaderno','medicamentos-practica':'medicamentos','herramientas-practica':'herramientas'};
const owns=h=>h in VIS;
const show=(h,el)=>{EL=el;H=h;if(R&&R.mod!==RMOD[h])R=null;if(X&&X.fin&&h!=='estudio-4')X=null;try{VIS[h]()}catch(e){console.error(e);el.innerHTML=`<div class="cx"><h1>Algo salió mal</h1><p class="lead">${esc(e.message)}</p></div>`}};
/* para la portada, el menú y las fichas */
const resumen=()=>{const {ven,nue}=cola(),s=est(),e=s.ex[s.ex.length-1];let er=0;for(const i in s.q)if(!s.q[i][2]&&/:\d+$/.test(i)&&T()[i.slice(0,i.lastIndexOf(':'))])er++;return{hoy:ven.length+nue.length,ult:e?Math.round(100*e.ok/e.n):null,err:er}};
const enRepaso=id=>est().cfg.md.includes(id);
const cambia=id=>{const g=est().cfg;g.md=g.md.includes(id)?g.md.filter(x=>x!==id):[...g.md,id];g.ts=Date.now();guarda();return g.md.includes(id)};

document.head.insertAdjacentHTML('beforeend',`<style>
.pra-on .fab{display:none!important}
.pr.q .rise{animation:none!important;opacity:1!important;transform:none!important}.pr .opts{display:flex;flex-wrap:wrap;gap:8px}
.pr-tag{margin:0 0 8px;font-size:13px;font-weight:600;color:var(--c)}
.pr-bar{display:flex;align-items:center;gap:12px;margin:18px 0 12px;font-size:14px;color:var(--ink2)}.pr-bar i{flex:1;height:6px;border-radius:6px;background:var(--ctrl);overflow:hidden}.pr-bar b{display:block;height:100%;border-radius:6px;background:var(--c);transition:width .3s}
.pr-q,.pr-card{border-radius:24px;padding:20px;margin-top:14px}.pr-c{font-size:16px;line-height:1.55;margin:0 0 12px}.pr-p{font-size:17px;font-weight:600;line-height:1.4;margin:0 0 12px}
.pr-op{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;padding:13px 14px;margin:8px 0;border-radius:14px;background:var(--ctrl);font-size:15.5px;line-height:1.45;min-height:50px;box-shadow:inset 0 0 0 0 var(--c);transition:box-shadow .15s,background .2s}
.pr-op>span:first-child{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--solid);font-weight:600;font-size:13px}.pr-op.el{box-shadow:inset 0 0 0 2px var(--c)}.pr-op.el>span:first-child{background:var(--c);color:#fff}
.pr-op.ok{background:color-mix(in srgb,var(--ok) 18%,var(--ctrl))}.pr-op.ok>span:first-child{background:var(--ok);color:#fff}.pr-op.no{background:color-mix(in srgb,#e5484d 16%,var(--ctrl))}.pr-op.no>span:first-child{background:#e5484d;color:#fff}
.pr-ex{margin-top:14px;padding:14px 16px;border-radius:16px;background:var(--solid);border:1px solid var(--line);font-size:15px;line-height:1.5}.pr-ex.ok>b{color:var(--ok)}.pr-ex.no>b{color:#e5484d}.pr-ex>b{display:block;margin-bottom:4px}.pr-ex ul,.pr-ex ol{margin:4px 0;padding-left:20px}.pr-ex p{margin:6px 0 0}.pr-ex small{display:block;color:var(--ink2);margin-top:8px;font-size:13px}
.pr-lk{display:inline-flex;align-items:center;min-height:40px;color:var(--blue);font-weight:600;font-size:14.5px}
.pr-num label{display:block;font-size:14px;color:var(--ink2);margin-bottom:6px}.pr-num>div{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.cx .pr-num input{width:150px;flex:none;min-height:50px;border-radius:14px;border:1px solid var(--line);background:var(--solid);color:var(--ink);padding:0 14px;font-size:20px;font-weight:600}
.pr-dl{margin:0 0 16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:8px}.pr-dl>div{padding:10px 14px;border-radius:14px;background:var(--ctrl)}.pr-dl dt{font-size:12.5px;color:var(--ink2)}.pr-dl dd{margin:2px 0 0;font-size:15px;font-weight:600;line-height:1.35}.pr-dl .z{opacity:.62}.pr-dl .z dd{font-weight:500}
.pr-fin{text-align:center;display:grid;justify-items:center;gap:6px}.pr-fin>b{font-size:44px;font-weight:700;letter-spacing:-.03em}.pr-fin>p{margin:0;max-width:44ch;color:var(--ink2)}b.ok{color:var(--ok)}b.med{color:#c76b00}b.mal{color:#e5484d}
.pr-mal{width:100%;text-align:left;margin-top:12px;display:grid;gap:8px}.pr-mal div{padding:12px 14px;border-radius:14px;background:var(--ctrl)}.pr-mal b{display:block;font-size:14px;font-weight:500;color:var(--ink2)}.pr-mal span{font-weight:600;font-size:15px}
.pr-hero{border-radius:26px;padding:22px;margin-top:18px;display:flex;flex-wrap:wrap;align-items:center;gap:12px 22px}.pr-hero>div{display:grid}.pr-hero>div b{font-size:46px;font-weight:700;letter-spacing:-.03em;line-height:1;color:var(--c)}.pr-hero>div span{color:var(--ink2);font-size:14px;margin-top:4px}.pr-hero p{flex:1 1 220px;margin:0}
.pr-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border-radius:20px;padding:14px 18px;margin-top:14px;min-height:60px}.pr-row>span{flex:1}.pr-row b{font-weight:600;display:block}.pr-row small{color:var(--ink2);font-size:13.5px}
.pr-card{min-height:230px;display:flex;flex-direction:column}.pr-f{font-size:20px;font-weight:600;line-height:1.4;letter-spacing:-.01em}.pr-f .pr-cs{display:block;font-size:16px;font-weight:400;line-height:1.55;margin-bottom:10px}.pr-card>.cxb{align-self:flex-start;margin-top:auto}.pr-card>.hint{margin:10px 0 0}
.pr-r{margin-top:16px;padding-top:16px;border-top:1px solid var(--line);font-size:17px;line-height:1.55;animation:prIn .25s both}.pr-r ul{margin:0;padding-left:20px}.pr-r small{display:block;margin-top:10px;color:var(--ink2);font-size:13px}@keyframes prIn{from{opacity:0;transform:translateY(6px)}}
.pr-g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}.pr-g button{min-height:64px;border-radius:18px;padding:8px;background:color-mix(in srgb,var(--k) 15%,var(--solid));display:grid;place-content:center;text-align:center;transition:transform .2s}.pr-g button:active{transform:scale(.97)}.pr-g .mal{--k:#e5484d}.pr-g .med{--k:#e08a00}.pr-g .ok{--k:var(--ok)}.pr-g b{font-size:15.5px;font-weight:600}.pr-g small{color:var(--ink2);font-size:12.5px}
.pr-xh{display:flex;flex-wrap:wrap;align-items:center;gap:10px;border-radius:18px;padding:10px 14px;margin-top:14px;position:sticky;top:calc(var(--barh,64px) + 6px);z-index:5}.pr-xh>b{font-size:20px;font-variant-numeric:tabular-nums;min-width:76px}.pr-xh>span{flex:1;color:var(--ink2);font-size:14px}
.pr-nav{display:flex;justify-content:space-between;gap:10px;margin-top:14px}.pr-map{border-radius:18px;padding:4px 16px;margin-top:14px}.pr-map summary{min-height:46px;display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:600}.pr-map summary small{margin-left:auto;font-weight:400;color:var(--ink2)}.pr-map div{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px;padding-bottom:12px}.pr-map button{min-height:44px;border-radius:12px;background:var(--ctrl);font-size:14px}.pr-map .si{background:color-mix(in srgb,var(--c) 24%,var(--ctrl));font-weight:600}.pr-map .mk{box-shadow:inset 0 0 0 2px #e08a00}.pr-map .ya{outline:2px solid var(--c);outline-offset:1px}
.pr-res{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(50px,1fr) 46px;align-items:center;gap:14px;padding:10px 0;min-height:52px;border-top:1px solid color-mix(in srgb,var(--line) 70%,transparent)}h3+.pr-res{border-top:0}.pr-res span b{display:block;font-weight:600;font-size:15px}.pr-res small{color:var(--ink2);font-size:13px}.pr-res i{height:8px;border-radius:8px;background:var(--ctrl);overflow:hidden}.pr-res i b{display:block;height:100%;border-radius:8px}.pr-res i .ok{background:var(--ok)}.pr-res i .med{background:#e08a00}.pr-res i .mal{background:#e5484d}.pr-res em{font-style:normal;font-weight:600;font-size:14px;text-align:right}
.pr-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-top:18px}.pr-k div{border-radius:20px;padding:16px}.pr-k b{display:block;font-size:28px;font-weight:700;letter-spacing:-.02em}.pr-k span{color:var(--ink2);font-size:13.5px}
.pr-sem{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:130px;margin-top:8px}.pr-sem div{display:grid;justify-items:center;align-content:end;gap:5px}.pr-sem i{width:min(30px,70%);border-radius:7px;background:var(--c)}.pr-sem i.z{background:var(--ctrl)}.pr-sem small{font-size:12px;color:var(--ink2)}.pr-sem b{font-size:13px;font-weight:500;color:var(--ink2)}.pr-sem b.h{color:var(--c);font-weight:700}
.pr-sg{margin:16px 0 4px}.pr-det{border-radius:18px;padding:0 16px;margin-top:10px}.pr-det summary{display:flex;gap:12px;align-items:center;min-height:58px;padding:10px 0;cursor:pointer;list-style:none}.pr-det summary::-webkit-details-marker{display:none}.pr-det summary>i{flex:none;width:10px;height:10px;border-radius:50%;background:#e5484d}.pr-det summary>i.ok{background:var(--ok)}.pr-det summary span{font-weight:600;font-size:15px;line-height:1.35}.pr-det summary small{display:block;font-weight:400;color:var(--ink2);font-size:13px;margin-top:2px}.pr-det[open]{padding-bottom:16px}
.pr textarea.pr-nt,.pr-soap textarea{width:100%;border-radius:14px;border:1px solid var(--line);background:var(--solid);color:var(--ink);padding:11px 13px;font:inherit;font-size:16px;line-height:1.45;resize:vertical}.pr-det .lab{display:block;margin:14px 0 6px}
.pr-nota{border-top:1px solid color-mix(in srgb,var(--line) 70%,transparent)}.pr-nota summary{display:grid;gap:2px;padding:11px 0;min-height:48px;cursor:pointer;list-style:none}.pr-nota summary small{color:var(--ink2);font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pr-nota p{white-space:pre-wrap;margin:0 0 14px;line-height:1.55}.pr-nota[open] summary small{display:none}
.pr-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;margin-top:18px}.pr-two .cx-card{display:flex;flex-direction:column}.pr-two .cx-row{margin-top:14px}
.pr-sel{min-height:46px;border-radius:14px;border:1px solid var(--line);background:var(--solid);color:var(--ink);padding:0 12px;font:inherit;font-size:16px;max-width:100%}
.pr-soap{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;margin-top:12px}
.pr-ck{display:grid;gap:8px;margin-top:10px}.pr-ck button{display:flex;gap:12px;align-items:center;text-align:left;min-height:46px;padding:8px 12px;border-radius:14px;background:var(--ctrl);font-size:15px}.pr-ck i{flex:none;width:24px;height:24px;border-radius:8px;background:var(--solid);display:grid;place-items:center;font-style:normal;font-weight:700;color:#fff}.pr-ck .on i{background:var(--ok)}
@media(max-width:560px){.pr-xh>span{flex:1 0 40%;order:3}.pr-xh>b{flex:1}.pr-q,.pr-card{padding:16px}.pr-res{grid-template-columns:minmax(0,1.6fr) minmax(40px,.7fr) 42px;gap:10px}.pr-g small{font-size:11.5px}.pr-g b{font-size:14.5px}}
@media(prefers-reduced-motion:reduce){.pr-r{animation:none}}
</style>`);
window.PRA={owns,show,anota:(k,n,ok)=>anota(`${k}:${n}`,ok),resumen,enRepaso,cambia,mete:b=>{est();E=junta(E,b);guarda()},flush:()=>tG&&sube(),_:{pClase,pMec,pAnt,pDosis,pEsc,pool,tomaDe,casos,est}};
const h0=location.hash.slice(1);if(owns(h0))G.route();
})();
