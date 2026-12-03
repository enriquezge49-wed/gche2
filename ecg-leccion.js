/* GCHE2 · Electrocardiograma: pestañas de cada lección (window.KXL).
   Explicación, Animación (pasos que mueven el escenario), Pruébalo tú (prácticas interactivas),
   Mini examen y Audio (pregunta y respuesta con la voz del dispositivo, sin internet). */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {icon,toast,vib}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LEAD=['DI','DII','DIII','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
const K=()=>window.KX;

/* aplica al escenario lo que pide un paso o una ronda */
const aplica=(E,s)=>{if(!s)return;
  if(s.def!==undefined||s.inv!==undefined){const d=s.def!==undefined?s.def:(E.def.id==='eje'?E.def:E.def.id),par=s.par||(s.def!==undefined?{}:E.params),inv=!!s.inv;
    if(JSON.stringify([d,par,inv])!==E.llave)E.setDef(d,par,{inv})}
  if(s.ruido!==undefined&&E.gen)E.gen.noise=+s.ruido;else if(s.def!==undefined&&E.gen)E.gen.noise=0;
  if(s.lenta!==undefined)E.lenta=!!s.lenta;if(s.caras!==undefined)E.caras=!!s.caras;if(s.bandas!==undefined)E.bandas=!!s.bandas;
  if(s.pausa!==undefined)E.pausar(!!s.pausa);else if(E.pausa)E.pausar(false);
  E.marca();E.ovSucio=true;E.root.scrollIntoView({behavior:'smooth',block:'nearest'})};
const restaura=(E,ctx)=>aplica(E,{def:ctx.def,inv:0,lenta:0,caras:0,bandas:0});

/* ---------- 0. Explicación ---------- */
const tExp=(el,C)=>{
  const R=window.ECGL.REF;
  el.innerHTML=`<div class="ek-txt">${C.exp}</div>
  <div class="ek-clave"><b>${icon('<path d="M5 12l4 4 10-10"/>',16)}Puntos clave</b><ul>${C.clave.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="ek-perla">${icon('star',16)}<div><b>Perla para el ENARM</b><p>${esc(C.perla)}</p></div></div>
  <div class="ek-refs"><b>Referencias</b><ol>${C.refs.map(r=>`<li>${esc(R[r]||r)}</li>`).join('')}</ol></div>`};

/* ---------- 1. Animación ---------- */
const POT=`<div class="ek-pot"><svg viewBox="0 0 340 170" class="ek-potg" aria-label="Potencial de acción ventricular">
 <line x1="30" y1="140" x2="330" y2="140" class="ax"/><line x1="30" y1="12" x2="30" y2="150" class="ax"/>
 <text x="4" y="24" class="lb">+20</text><text x="4" y="144" class="lb">−90</text>
 <path d="M30 140H70L76 22L92 40C120 44 160 46 190 60C210 72 222 110 236 136L246 140H330" class="cur"/>
 ${[[0,62,80,'0'],[1,80,96,'1'],[2,96,190,'2'],[3,190,240,'3'],[4,240,330,'4'],[5,30,62,'4']].map(([k,a,b,t])=>`<g class="fz" data-f="${k===5?4:k}"><rect x="${a}" y="10" width="${b-a}" height="140"/><text x="${(a+b)/2}" y="${k===0||k===1?24+k*0:164}" dx="${k===0?-8:k===1?6:0}">${t}</text></g>`).join('')}
</svg><div class="ek-poti" id="ekPotI">Toca una fase de la gráfica.</div></div>`;
const FASES={0:['Fase 0 · despolarización rápida','Se abren los canales rápidos de sodio y entra sodio. En el trazo: el complejo QRS. La bloquean los antiarrítmicos de clase I.','#5fd068'],
 1:['Fase 1 · repolarización temprana','Breve salida de potasio. Coincide con el punto J, el final del QRS.','#5ac8c8'],
 2:['Fase 2 · meseta','Entra calcio (canales tipo L) mientras sale potasio. En el trazo: el segmento ST. El calcio dispara la contracción.','#ff7aa2'],
 3:['Fase 3 · repolarización','Sale potasio y la célula vuelve al reposo. En el trazo: la onda T. La prolongan los antiarrítmicos de clase III (QT largo).','#b48ce0'],
 4:['Fase 4 · reposo','Potencial de unos −90 milivoltios por salida de potasio. En el trazo: la línea de base. En el nodo sinusal esta fase sube sola (corriente «funny»): por eso es marcapasos.','#8e8e93']};
const tAnim=(el,C,E)=>{let i=0;const N=C.anim.length;
  const pinta=()=>{const st=C.anim[i];aplica(E,st.s);
    el.innerHTML=`<div class="ek-pasos"><div class="ek-pn">${C.anim.map((_,k)=>`<i class="${k===i?'on':k<i?'ya':''}"></i>`).join('')}<span>Paso ${i+1} de ${N}</span></div>
    <p class="ek-pt">${esc(st.t)}</p>${st.html==='potencial'?POT:''}
    <div class="ek-lnav2"><button class="ek-btn" data-a="-1" ${i?'':'disabled'}>‹ Anterior</button><button class="pill" data-a="1">${i<N-1?'Siguiente paso ›':'Volver al inicio'}</button></div></div>`;
    const pg=el.querySelector('.ek-potg');if(pg)pg.addEventListener('click',e=>{const g=e.target.closest('.fz');if(!g)return;const f=FASES[g.dataset.f];pg.querySelectorAll('.fz').forEach(x=>x.classList.toggle('on',x.dataset.f===g.dataset.f));
      el.querySelector('#ekPotI').innerHTML=`<span class="ek-tag" style="--c:${f[2]}">${f[0]}</span><p>${f[1]}</p>`;vib(5)})};
  el.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;vib();i=+b.dataset.a>0?(i<N-1?i+1:0):Math.max(0,i-1);pinta()};pinta()};

/* ---------- 2. Pruébalo tú ---------- */
const cab=P=>`<h4 class="ek-ph">${esc(P.titulo)}</h4>${P.txt?`<p class="ek-mut">${esc(P.txt)}</p>`:''}`;
const fin=(el,txt)=>{el.insertAdjacentHTML('beforeend',`<div class="ek-ok">${icon('<path d="M5 12l4 4 10-10"/>',18)}<span>${txt}</span></div>`)};

const pOrden=(el,P)=>{const orden=P.items,mez=[...orden].sort(()=>Math.random()-.5);let k=0;
  el.innerHTML=cab(P)+`<div class="ek-orden">${mez.map(x=>`<button class="ek-chipo" data-x="${esc(x)}">${esc(x)}</button>`).join('')}</div><ol class="ek-ordres"></ol>`;
  el.onclick=e=>{const b=e.target.closest('[data-x]');if(!b||b.disabled)return;
    if(b.dataset.x===orden[k]){b.disabled=true;b.classList.add('bien');el.querySelector('.ek-ordres').insertAdjacentHTML('beforeend',`<li>${esc(orden[k])}</li>`);k++;vib(5);if(k===orden.length)fin(el,'¡Correcto! Ese es el recorrido normal del impulso.')}
    else{b.classList.add('mal');setTimeout(()=>b.classList.remove('mal'),500);vib(20)}}};

const pElige=(el,P,E,ctx)=>{let i=0,ok=0;const N=P.rondas.length;
  const pinta=()=>{const r=P.rondas[i];if(r.def)aplica(E,{def:r.def,par:r.par,inv:r.inv,ruido:r.ruido,caras:0,bandas:0,lenta:0});
    el.innerHTML=cab(P)+`<div class="ek-ron"><span class="ek-mut">Ronda ${i+1} de ${N}</span><p class="ek-q">${esc(r.p)}</p><div class="ek-ops">${r.o.map((o,k)=>`<button class="ek-op" data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="ek-fb"></div></div>`};
  el.onclick=e=>{const b=e.target.closest('.ek-op');if(b&&!b.disabled){const r=P.rondas[i],k=+b.dataset.k,bien=k===r.r;if(bien)ok++;vib(bien?6:22);
      el.querySelectorAll('.ek-op').forEach(x=>{x.disabled=true;if(+x.dataset.k===r.r)x.classList.add('bien');else if(x===b)x.classList.add('mal')});
      el.querySelector('.ek-fb').innerHTML=`<p class="${bien?'si':'no'}"><b>${bien?'Correcto.':'No es así.'}</b> ${esc(r.e)}</p><button class="pill" data-sig>${i<N-1?'Siguiente ronda ›':'Terminar'}</button>`;return}
    if(e.target.closest('[data-sig]')){i++;if(i<N)pinta();else{el.innerHTML=cab(P)+`<div class="ek-res"><b>${ok} de ${N}</b><span>aciertos</span></div><div class="ek-row"><button class="ek-btn" data-otra>Otra vez</button></div>`;restaura(E,ctx)}return}
    if(e.target.closest('[data-otra]')){i=0;ok=0;pinta()}};pinta()};

const NOMF={p:'una onda P',pr:'un segmento PR',qrs:'un complejo QRS',st:'un segmento ST',t:'una onda T',u:'una onda U'};
const pFase=(el,P,E,ctx)=>{let i=0;aplica(E,{def:'normal',bandas:0,lenta:1});
  const pinta=()=>{if(i>=P.objetivos.length){el.innerHTML=cab(P);fin(el,'¡Encontraste todas! Activa «Bandas de ondas» para comprobarlo con colores.');E.o.alTocar=null;return}
    el.innerHTML=cab(P)+`<div class="ek-ron"><span class="ek-mut">Objetivo ${i+1} de ${P.objetivos.length}</span><p class="ek-q">Toca ${esc(P.objetivos[i][1])} en el trazo.</p><div class="ek-fb"></div></div>`};
  E.o.alTocar=f=>{const meta=P.objetivos[i];if(!meta)return;const fb=el.querySelector('.ek-fb');
    if(f.fase===meta[0]){vib(6);fb.innerHTML=`<p class="si"><b>Correcto.</b> Eso es ${esc(meta[1])}.</p>`;i++;setTimeout(pinta,1100)}
    else fb.innerHTML=`<p class="no"><b>Ahí hay ${esc(f.nombre.toLowerCase())}.</b> Busca ${esc(meta[1])}; puedes usar la pausa o la cámara lenta.</p>`};pinta()};

/* torso para colocar electrodos */
const SITIOS=[['BD','Brazo derecho',66,236,'#ff3b30'],['BI','Brazo izquierdo',234,236,'#ffcc00'],['PD','Pierna derecha',112,328,'#1d1d1f'],['PI','Pierna izquierda',188,328,'#34c759'],
 ['V1','V1',139,146,'#8e8e93'],['V2','V2',161,146,'#8e8e93'],['V3','V3',181,160,'#8e8e93'],['V4','V4',201,176,'#8e8e93'],['V5','V5',224,178,'#8e8e93'],['V6','V6',246,180,'#8e8e93']];
const pElec=(el,P,E,ctx)=>{const puesto={};
  el.innerHTML=cab(P)+`<div class="ek-torso"><svg viewBox="0 0 300 360" class="ek-tsvg">
   <path d="M150 18c-16 0-26 12-26 28s10 28 26 28 26-12 26-28-10-28-26-28z" class="pi"/>
   <path d="M96 84c18-8 36-10 54-10s36 2 54 10l44 16c12 6 18 16 20 30l8 120c1 10-12 14-16 4l-14-96-4 120 6 104h-48l-14-110h-12l-14 110H92l6-104-4-120-14 96c-4 10-17 6-16-4l8-120c2-14 8-24 20-30z" class="pi"/>
   <path d="M150 92v104" class="es"/>${[118,136,154,172,190].map(y=>`<path d="M104 ${y}c30 8 62 8 92 0" class="cs"/>`).join('')}
   <path d="M128 96v120M172 96v120" class="ln"/>
   ${SITIOS.map(([k,n,x,y])=>`<circle cx="${x}" cy="${y}" r="9" class="sit" data-s="${k}"/>`).join('')}
   <g class="pz"></g></svg>
   <div class="ek-band">${SITIOS.map(([k,n,x,y,c])=>`<button class="ek-el" data-e="${k}" style="--c:${c}">${esc(n)}</button>`).join('')}</div></div>
   <p class="ek-mut" id="ekElT">Toca un electrodo de la bandeja y después toca su lugar en el torso (o arrástralo).</p>
   <div class="ek-row"><button class="ek-btn" data-inv>Invertir los cables de los brazos</button><button class="ek-btn" data-ok hidden>Volver a la colocación correcta</button></div>`;
  const svg=el.querySelector('svg'),pz=el.querySelector('.pz');let sel=null;
  const pto=e=>{const r=svg.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*360/r.height]};
  const intenta=(k,x,y)=>{const s=SITIOS.find(z=>z[0]===k);if(!s)return;const d=Math.hypot(s[2]-x,s[3]-y);const otro=SITIOS.find(z=>Math.hypot(z[2]-x,z[3]-y)<16);
    if(d<18){puesto[k]=1;pz.insertAdjacentHTML('beforeend',`<g><circle cx="${s[2]}" cy="${s[3]}" r="11" fill="${s[4]}" stroke="#fff" stroke-width="2"/><text x="${s[2]}" y="${s[3]+4}" class="et">${k}</text></g>`);
      const b=el.querySelector(`[data-e="${k}"]`);b.disabled=true;b.classList.add('ya');vib(6);el.querySelector('#ekElT').textContent=`${s[1]}: correcto.`;
      if(Object.keys(puesto).length===SITIOS.length){el.querySelector('#ekElT').innerHTML='<b>¡Los 10 electrodos están en su lugar!</b> Ahora prueba invertir los cables de los brazos y mira el trazo.'}}
    else{vib(22);el.querySelector('#ekElT').textContent=otro?`Ese lugar es de ${otro[1]}. ${s[1]} va en otro sitio.`:`${s[1]} no va ahí. Revisa la explicación.`}};
  el.querySelector('.ek-band').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b||b.disabled)return;sel=b.dataset.e;el.querySelectorAll('.ek-el').forEach(x=>x.classList.toggle('on',x===b));vib(4)});
  svg.addEventListener('click',e=>{if(!sel)return;const [x,y]=pto(e);intenta(sel,x,y);if(puesto[sel]){sel=null;el.querySelectorAll('.ek-el').forEach(x=>x.classList.remove('on'))}});
  let arr=null;el.querySelector('.ek-band').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-e]');if(!b||b.disabled)return;arr=b.dataset.e});
  addEventListener('pointerup',function up(e){if(!svg.isConnected){removeEventListener('pointerup',up);return}if(!arr)return;const r=svg.getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom){const [x,y]=pto(e);intenta(arr,x,y)}arr=null});
  el.querySelector('[data-inv]').onclick=()=>{aplica(E,{def:'normal',inv:1});el.querySelector('[data-ok]').hidden=false;toast('Brazos invertidos: DI se volvió negativa');};
  el.querySelector('[data-ok]').onclick=()=>{aplica(E,{def:'normal',inv:0});el.querySelector('[data-ok]').hidden=true}};

/* rueda hexaxial */
const EJES=[['DI',0],['DII',60],['DIII',120],['aVF',90],['aVL',-30],['aVR',-150]];
const clasEje=a=>a>=-30&&a<=90?['Normal','#34c759']:a<-30&&a>=-90?['Desviado a la izquierda','#ff9f0a']:a>90&&a<=180?['Desviado a la derecha','#0a84ff']:['Extremo','#ff3b30'];
const pEje=(el,P,E,ctx)=>{let ang=60,t=0;const rad=a=>a*Math.PI/180,cx=130,cy=130,R=104;
  el.innerHTML=cab(P)+`<div class="ek-eje"><svg viewBox="0 0 260 260" class="ek-rueda">
   <circle cx="${cx}" cy="${cy}" r="${R}" class="ar"/>
   <path d="M${cx} ${cy}L${cx+R*Math.cos(rad(-30))} ${cy+R*Math.sin(rad(-30))}A${R} ${R} 0 0 1 ${cx} ${cy+R}Z" class="zn"/>
   ${EJES.map(([n,a])=>`<line x1="${cx-R*Math.cos(rad(a))}" y1="${cy-R*Math.sin(rad(a))}" x2="${cx}" y2="${cy}" class="neg"/><line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(rad(a))}" y2="${cy+R*Math.sin(rad(a))}" class="pos"/><text x="${cx+(R+14)*Math.cos(rad(a))}" y="${cy+(R+14)*Math.sin(rad(a))+4}" class="ln">${n}</text>`).join('')}
   <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy}" class="vec" id="ekVec"/><circle cx="${cx}" cy="${cy}" r="12" class="pun" id="ekPun"/></svg>
   <div><div class="ek-ejev"><b id="ekAng">+60°</b><span id="ekCl"></span></div><div class="ek-dvs" id="ekDv"></div>
   <p class="ek-mut">Las derivaciones cuyo polo positivo está cerca de la flecha salen positivas; las que están a 90° salen isodifásicas.</p></div></div>
   <div class="ek-ron" id="ekEjR"></div>`;
  const svg=el.querySelector('svg');
  const pinta=()=>{const x=cx+R*.82*Math.cos(rad(ang)),y=cy+R*.82*Math.sin(rad(ang));const v=el.querySelector('#ekVec'),p=el.querySelector('#ekPun');v.setAttribute('x2',x);v.setAttribute('y2',y);p.setAttribute('cx',x);p.setAttribute('cy',y);
    const [cl,cc]=clasEje(ang);el.querySelector('#ekAng').textContent=(ang>0?'+':'')+ang+'°';const ce=el.querySelector('#ekCl');ce.textContent=cl;ce.style.color=cc;
    el.querySelector('#ekDv').innerHTML=EJES.map(([n,a])=>{const c=Math.cos(rad(ang-a));const k=c>.26?'pos':c<-.26?'neg':'iso';return `<span class="${k}"><b>${n}</b>${k==='pos'?'positivo':k==='neg'?'negativo':'isodifásico'}</span>`}).join('');
    clearTimeout(t);t=setTimeout(()=>aplica(E,{def:'@eje:'+ang}),120)};
  const mueve=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*260/r.width-cx,y=(e.clientY-r.top)*260/r.height-cy;let a=Math.round(Math.atan2(y,x)*180/Math.PI/5)*5;if(a<=-180)a+=360;ang=a;pinta()};
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);mueve(e)});svg.addEventListener('pointermove',e=>{if(e.buttons)mueve(e)});svg.style.touchAction='none';
  pinta();
  const sub=el.querySelector('#ekEjR');sub.innerHTML=`<div class="ek-row"><button class="pill" data-rondas>Ahora sin la rueda: lee 4 ejes desconocidos ›</button></div>`;
  sub.querySelector('[data-rondas]').onclick=()=>{vib();pElige(sub,{titulo:'Ahora sin la rueda',txt:'El escenario muestra un eje desconocido; léelo con DI, DII y aVF.',rondas:P.rondas},E,ctx);E.root.scrollIntoView({behavior:'smooth',block:'start'})}};

const pDerivs=(el,P,E,ctx)=>{let i=0,ok=0;const N=P.rondas.length;
  const pinta=()=>{const r=P.rondas[i];aplica(E,{def:r.def,caras:0,bandas:0});const sel=new Set();
    el.innerHTML=cab(P)+`<div class="ek-ron"><span class="ek-mut">Trazo ${i+1} de ${N}</span><div class="ek-lgrid">${LEAD.map((n,k)=>`<button class="ek-ld" data-l="${k}">${n}</button>`).join('')}</div><div class="ek-row"><button class="pill" data-rev>Revisar</button></div><div class="ek-fb"></div></div>`;
    el.onclick=e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled){const k=+b.dataset.l;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on');vib(4);return}
      if(e.target.closest('[data-rev]')){const bien=r.ok.length===sel.size&&r.ok.every(k=>sel.has(k));if(bien)ok++;vib(bien?6:22);
        el.querySelectorAll('[data-l]').forEach(x=>{const k=+x.dataset.l;x.disabled=true;if(r.ok.includes(k))x.classList.add('bien');else if(sel.has(k))x.classList.add('mal')});
        aplica(E,{caras:1});
        el.querySelector('.ek-fb').innerHTML=`<p class="${bien?'si':'no'}"><b>${bien?'Correcto.':'Revisa:'}</b> la elevación está en ${r.ok.map(k=>LEAD[k]).join(', ')}: cara ${esc(r.cara)}.</p><button class="pill" data-sig>${i<N-1?'Siguiente trazo ›':'Terminar'}</button>`;e.target.closest('[data-rev]').hidden=true;return}
      if(e.target.closest('[data-sig]')){i++;if(i<N)pinta();else{el.innerHTML=cab(P)+`<div class="ek-res"><b>${ok} de ${N}</b><span>caras bien localizadas</span></div>`;restaura(E,ctx)}}}};pinta()};

const pQtc=(el,P,E,ctx)=>{aplica(E,{def:'qtlargo',bandas:1,lenta:0});
  el.innerHTML=cab(P)+`<div class="ek-qtc"><label>Intervalo QT medido<span><input type="number" id="ekQT" inputmode="numeric" min="200" max="800" placeholder="por ejemplo 480"> milisegundos</span></label>
   <label>Intervalo RR (entre dos R)<span><input type="number" id="ekRR" inputmode="numeric" min="300" max="2500" placeholder="por ejemplo 860"> milisegundos</span></label></div>
   <div class="ek-ult" id="ekUlt" hidden></div><div class="ek-fb" id="ekQF"></div>
   <p class="ek-mut">Con las bandas de ondas activas, debajo del trazo aparece el QT medido del último latido para que compares.</p>`;
  const calc=()=>{const qt=+el.querySelector('#ekQT').value,rr=+el.querySelector('#ekRR').value/1000;const o=el.querySelector('#ekQF');if(!qt||!rr){o.innerHTML='';return}
    const b=qt/Math.sqrt(rr),f=qt/Math.cbrt(rr),fc=Math.round(60/rr);const it=b>=500?['QT corregido de 500 o más: riesgo alto de torsade de pointes.','no']:b>=460?['Prolongado en hombres y mujeres.','no']:b>=450?['Prolongado en hombres; límite en mujeres.','no']:['Normal.','si'];
    o.innerHTML=`<p class="${it[1]}">Frecuencia ${fc} por minuto · <b>Bazett ${Math.round(b)} milisegundos</b> · Fridericia ${Math.round(f)} milisegundos. ${it[0]}</p>`};
  el.oninput=calc;
  E.o.alMedir=ms=>{const u=el.querySelector('#ekUlt');if(!u||!u.isConnected)return;u.hidden=false;u.innerHTML=`Última medida del calibrador: <b>${ms} milisegundos</b> <button class="ek-mini" data-uq="${ms}">Usar como QT</button><button class="ek-mini" data-ur="${ms}">Usar como RR</button>`};
  el.onclick=e=>{const q=e.target.closest('[data-uq]'),r=e.target.closest('[data-ur]');if(q){el.querySelector('#ekQT').value=q.dataset.uq;calc()}if(r){el.querySelector('#ekRR').value=r.dataset.ur;calc()}}};

/* redactar la interpretación */
const RED=[['ritmo','Ritmo',['Ritmo sinusal','Bradicardia sinusal','Taquicardia sinusal','Arritmia sinusal','Fibrilación auricular','Flutter auricular','Ritmo de la unión','Ritmo de marcapasos']],
 ['fc','Frecuencia','num','por minuto'],['eje','Eje','num','grados'],['pr','Intervalo PR','num','milisegundos'],['qrs','Duración del QRS','num','milisegundos'],
 ['morf','Morfología del QRS',['progresión normal de la R','bloqueo completo de rama derecha','bloqueo completo de rama izquierda','hemibloqueo anterior izquierdo','patrón de preexcitación','ondas Q patológicas']],
 ['qtc','QT corregido','num','milisegundos'],
 ['st','Segmento ST y onda T',['sin alteraciones del segmento ST ni de la onda T','elevación del segmento ST','descenso del segmento ST','ondas T invertidas','ondas T picudas']],
 ['dvs','Derivaciones afectadas (si aplica)','txt','por ejemplo DII, DIII y aVF'],
 ['crec','Crecimientos',['sin crecimientos','crecimiento auricular izquierdo','crecimiento auricular derecho','hipertrofia ventricular izquierda','hipertrofia ventricular derecha']],
 ['con','Conclusión','txt','por ejemplo electrocardiograma normal']];
const pRed=(el,P,E,ctx)=>{const v={};
  el.innerHTML=cab(P)+`<div class="ek-red">${RED.map(([k,t,o,u])=>`<label><span>${t}</span>${Array.isArray(o)?`<select data-r="${k}"><option value="">Elige…</option>${o.map(x=>`<option>${esc(x)}</option>`).join('')}</select>`:`<span class="ek-in"><input data-r="${k}" type="${o==='num'?'number':'text'}" ${o==='num'?'inputmode="numeric"':''} placeholder="${o==='txt'?esc(u):''}">${o==='num'?`<small>${u}</small>`:''}</span>`}</label>`).join('')}</div>
   <div class="ek-salida"><b>Texto para la nota</b><p id="ekTx" class="ek-cita">Llena los campos para armar tu interpretación.</p><div class="ek-row"><button class="pill" data-cp>Copiar</button><button class="ek-btn" data-nota>Enviar a la nota de Consultas</button><button class="ek-btn" data-ej>Llenar con el trazo normal de ejemplo</button></div><p class="ek-mut">Al enviarla, abre la nota del paciente en Consultas y toca «Resultados de estudios de laboratorio y gabinete»: aparecerá un botón para pegarla (válido por 24 horas).</p></div>`;
  const arma=()=>{el.querySelectorAll('[data-r]').forEach(x=>v[x.dataset.r]=x.value.trim());const p=[];
    if(v.ritmo)p.push(v.ritmo);if(v.fc)p.push(`frecuencia de ${v.fc} por minuto`);if(v.eje)p.push(`eje ${+v.eje>0?'+':''}${v.eje}° (${clasEje(+v.eje)[0].toLowerCase()})`);
    if(v.pr)p.push(`intervalo PR de ${v.pr} milisegundos`);if(v.qrs||v.morf)p.push(`QRS${v.qrs?` de ${v.qrs} milisegundos`:''}${v.morf?` con ${v.morf}`:''}`);if(v.qtc)p.push(`QT corregido de ${v.qtc} milisegundos`);
    if(v.st)p.push(v.st+(v.dvs&&!v.st.startsWith('sin')?` en ${v.dvs}`:''));if(v.crec)p.push(v.crec);
    const t=p.length?p.join(', ').replace(/^./,c=>c.toUpperCase())+'.'+(v.con?` Conclusión: ${v.con}.`:''):'Llena los campos para armar tu interpretación.';el.querySelector('#ekTx').textContent=t;return t};
  el.oninput=arma;el.onchange=arma;
  el.querySelector('[data-cp]').onclick=async()=>{const t=arma();try{await navigator.clipboard.writeText(t);toast('Interpretación copiada')}catch(e){toast('No se pudo copiar; mantén presionado el texto para copiarlo')}};
  el.querySelector('[data-nota]').onclick=()=>{const t=arma();if(!t||t.startsWith('Llena')){toast('Primero llena la interpretación');return}G.store.set('gche2-ecg-paranota',{t,ts:Date.now()});toast('Lista para pegar en la nota de Consultas')};
  el.querySelector('[data-ej]').onclick=()=>{const ej={ritmo:'Ritmo sinusal',fc:75,eje:60,pr:160,qrs:90,morf:'progresión normal de la R',qtc:410,st:'sin alteraciones del segmento ST ni de la onda T',crec:'sin crecimientos',con:'electrocardiograma normal'};
    el.querySelectorAll('[data-r]').forEach(x=>{if(ej[x.dataset.r]!=null)x.value=ej[x.dataset.r]});arma();aplica(E,{def:'normal'})}};

/* algoritmos de urgencia navegables (también en Modo guardia) */
const pAlg=(el,P)=>{const A=window.ECGL&&ECGL.ALG&&ECGL.ALG[P.alg];if(!A){el.innerHTML='';return}let ruta=[A.ini];
  const pinta=()=>{const id=ruta[ruta.length-1],n=A.n[id],fin=!n.ops;
    el.innerHTML=`${P.titulo?`<h4 class="ek-ph">${esc(P.titulo)}</h4>`:''}<div class="ek-alg"><div class="ek-algr">${ruta.slice(0,-1).map(r=>`<span>${esc(A.n[r].t)}</span>`).join('')}</div>
    <div class="ek-algn${fin?' fin':''}"><b>${esc(n.t)}</b>${n.d?`<p>${esc(n.d)}</p>`:''}</div>
    <div class="ek-ops">${(n.ops||[]).map(([t,d])=>`<button class="ek-op" data-g="${d}">${esc(t)} ›</button>`).join('')}</div>
    <div class="ek-row">${ruta.length>1?'<button class="ek-btn" data-b>‹ Paso anterior</button>':''}${fin||ruta.length>1?'<button class="ek-btn" data-r>Empezar de nuevo</button>':''}</div>
    <p class="ek-mut ek-fuente">Fuente: ${esc(window.ECGL.REF.ALS)}</p></div>`};
  el.onclick=e=>{const g=e.target.closest('[data-g]');if(g){vib(5);ruta.push(g.dataset.g);pinta();return}if(e.target.closest('[data-b]')){ruta.pop();pinta();return}if(e.target.closest('[data-r]')){ruta=[A.ini];pinta()}};pinta()};
const tPrueba=(el,C,E,ctx)=>{E.o.alTocar=null;E.o.alMedir=null;const P=C.prueba;
  ({orden:pOrden,elige:pElige,fase:pFase,electrodos:pElec,eje:pEje,derivs:pDerivs,qtc:pQtc,redacta:pRed,algoritmo:pAlg}[P.tipo]||pElige)(el,P,E,ctx)};

/* ---------- 3. Mini examen ---------- */
const tExamen=(el,C,E,ctx)=>{const Q=C.examen,res=new Array(Q.length).fill(null);const PP=K().P();
  const prev=PP.examen&&PP.examen[ctx.clave];
  el.innerHTML=`${prev?`<p class="ek-mut">Tu mejor resultado: ${prev.ok} de ${prev.n}.</p>`:''}${Q.map((q,i)=>`<div class="ek-eq" data-q="${i}"><p class="ek-q"><b>${i+1}.</b> ${esc(q.p)}</p><div class="ek-ops">${q.o.map((o,k)=>`<button class="ek-op" data-k="${k}">${String.fromCharCode(65+k)}) ${esc(o)}</button>`).join('')}</div><div class="ek-fb"></div></div>`).join('')}<div id="ekExR"></div>`;
  el.onclick=e=>{if(e.target.closest('[data-rep]')){tExamen(el,C,E,ctx);return}const b=e.target.closest('.ek-op');if(!b||b.disabled)return;const w=b.closest('[data-q]'),i=+w.dataset.q,q=Q[i],k=+b.dataset.k,bien=k===q.r;res[i]=bien;vib(bien?6:22);
    w.querySelectorAll('.ek-op').forEach(x=>{x.disabled=true;if(+x.dataset.k===q.r)x.classList.add('bien');else if(x===b)x.classList.add('mal')});
    w.querySelector('.ek-fb').innerHTML=`<p class="${bien?'si':'no'}"><b>${bien?'Correcto.':'Incorrecto.'}</b> ${esc(q.e)}</p>`;
    if(res.every(x=>x!==null)){const ok=res.filter(Boolean).length;const P2=K().P();P2.examen=P2.examen||{};const ant=P2.examen[ctx.clave];if(!ant||ok>=ant.ok)P2.examen[ctx.clave]={ok,n:Q.length,f:Date.now()};K().guardar();
      el.querySelector('#ekExR').innerHTML=`<div class="ek-res"><b>${ok} de ${Q.length}</b><span>${ok===Q.length?'¡Perfecto!':ok>=Q.length*.7?'Muy bien':'Repasa la explicación y vuelve a intentarlo'}</span></div><div class="ek-row"><button class="ek-btn" data-rep>Repetir el examen</button></div>`}};};

/* ---------- 4. Audio ---------- */
let voz=null;const buscaVoz=()=>{const V=window.speechSynthesis?speechSynthesis.getVoices():[];voz=V.find(v=>/es[-_]MX/i.test(v.lang))||V.find(v=>/es[-_]US/i.test(v.lang))||V.find(v=>/^es/i.test(v.lang))||null};
if(window.speechSynthesis){buscaVoz();speechSynthesis.onvoiceschanged=buscaVoz}
addEventListener('hashchange',()=>{if(window.speechSynthesis)speechSynthesis.cancel()});
const tAudio=(el,C)=>{const A=C.audio;let cola=[],sonando=false;
  el.innerHTML=window.speechSynthesis?`<p class="ek-mut">Escucha cada pregunta, piensa la respuesta y después oye la correcta. Usa la voz en español de tu tableta, sin internet.</p>
   <div class="ek-row"><button class="pill" data-todo>${icon('<path d="M7 5l12 7-12 7z"/>',16)} Escuchar todo</button><button class="ek-btn" data-alto>Detener</button></div>
   <div class="ek-aud">${A.map(([q,a],i)=>`<div class="ek-ai2" data-i="${i}"><button class="ek-play" data-uno="${i}" aria-label="Escuchar">${icon('<path d="M7 5l12 7-12 7z"/>',14)}</button><div><b>${esc(q)}</b><p>${esc(a)}</p></div></div>`).join('')}</div>`:`<p class="ek-mut">Este dispositivo no tiene voz para leer en voz alta. Puedes repasar las preguntas aquí:</p><div class="ek-aud">${A.map(([q,a])=>`<div class="ek-ai2"><div><b>${esc(q)}</b><p>${esc(a)}</p></div></div>`).join('')}</div>`;
  if(!window.speechSynthesis)return;
  const marca=i=>el.querySelectorAll('.ek-ai2').forEach(x=>x.classList.toggle('on',+x.dataset.i===i));
  const di=(txt,ms)=>new Promise(r=>{const u=new SpeechSynthesisUtterance(txt);u.lang=voz?voz.lang:'es-MX';if(voz)u.voice=voz;u.rate=.98;u.onend=()=>setTimeout(r,ms||0);u.onerror=()=>r();speechSynthesis.speak(u)});
  const toca=async idx=>{speechSynthesis.cancel();const id=Symbol();cola=id;for(const i of idx){if(cola!==id||!el.isConnected)return;marca(i);await di('Pregunta. '+A[i][0],1800);if(cola!==id)return;await di(A[i][1],900)}marca(-1)};
  el.onclick=e=>{if(e.target.closest('[data-todo]'))toca(A.map((_,i)=>i));else if(e.target.closest('[data-alto]')){cola=null;speechSynthesis.cancel();marca(-1)}else{const b=e.target.closest('[data-uno]');if(b)toca([+b.dataset.uno])}}};

window.KXL={alg:(el,k,t)=>pAlg(el,{alg:k,titulo:t}),prueba:(tipo,el,P,E,ctx)=>{el.onclick=el.oninput=el.onchange=null;({orden:pOrden,elige:pElige,fase:pFase,electrodos:pElec,eje:pEje,derivs:pDerivs,qtc:pQtc,redacta:pRed,algoritmo:pAlg}[tipo])(el,P,E,ctx||{})},tab:(i,el,C,E,ctx)=>{el.onclick=el.oninput=el.onchange=null;E.o.alTocar=null;E.o.alMedir=null;[tExp,tAnim,tPrueba,tExamen,tAudio][i](el,C,E,ctx)}};
})();
