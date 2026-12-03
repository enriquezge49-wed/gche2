/* GCHE2 · Electrocardiograma: herramientas del módulo (window.KXH).
   Rutas #electrocardiograma-herramientas-<clave>: eje, voltaje, sgarbossa, comparador, constructor, diferenciales, glosario, hoja. */
(()=>{
'use strict';
const G=window.G,M=window.ECGM;if(!G||!M)return;
const {$,icon,toast,vib}=G;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const K=()=>window.KX,R='electrocardiograma';
const marco=(el,t,lead,cuerpo)=>{el.innerHTML=`<div class="cx ek-lec">${K().head([['Herramientas',R+'-herramientas'],[t]],t,lead,null)}${cuerpo}</div>`};
const ref=t=>`<p class="ek-mut ek-fuente">Fuente: ${esc(t)}</p>`;

/* ---------- eje ---------- */
const vEje=el=>{marco(el,'Calculadora de eje','Mueve la flecha de la rueda hexaxial y mira cómo cambia el trazo',`<div class="ek-esc" id="ekEsc"></div><div class="cx-card glass" id="ekT"></div>`);
  const E=new (K().Escenario)($('#ekEsc'),{def:'@eje:60',clave:'h-eje'});
  KXL.prueba('eje',$('#ekT'),{titulo:'Rueda hexaxial',txt:'Arrastra la flecha; el escenario se actualiza.',rondas:[{def:'@eje:-50',p:'¿Cómo está el eje?',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:1,e:'DI positivo con aVF y DII negativos.'},{def:'@eje:110',p:'¿Cómo está el eje?',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:2,e:'DI negativo y aVF positivo.'}]},E,{def:'@eje:60'})};

/* ---------- voltaje: Sokolow-Lyon y Cornell ---------- */
const vVolt=el=>{marco(el,'Hipertrofia ventricular izquierda','Criterios de voltaje de Sokolow-Lyon y Cornell (calibración de 10 milímetros por milivoltio)',`<div class="cx-card glass"><div class="ek-red">
  ${[['sv1','S en V1'],['rv5','R en V5'],['rv6','R en V6'],['ravl','R en aVL'],['sv3','S en V3']].map(([k,t])=>`<label><span>${t}</span><span class="ek-in"><input type="number" inputmode="decimal" data-v="${k}" min="0" max="80"><small>milímetros</small></span></label>`).join('')}
  <label><span>Sexo</span><select data-v="sexo"><option value="h">Hombre</option><option value="m">Mujer</option></select></label></div>
  <div class="ek-fb" id="ekVR"><p>Escribe las amplitudes medidas en milímetros.</p></div>${ref('Hancock EW, et al. Recomendaciones para la estandarización e interpretación del electrocardiograma. Parte V: hipertrofia de cavidades. Circulation. 2009.')}</div>`);
  const c=el.querySelector('.cx-card');c.oninput=c.onchange=()=>{const v={};c.querySelectorAll('[data-v]').forEach(x=>v[x.dataset.v]=x.value);const n=k=>+v[k]||0;
    const sok=n('sv1')+Math.max(n('rv5'),n('rv6')),corn=n('ravl')+n('sv3'),lim=v.sexo==='m'?20:28;const L=[];
    if(n('sv1')&&(n('rv5')||n('rv6')))L.push(`<b>Sokolow-Lyon:</b> ${sok} milímetros → ${sok>=35?'<b>cumple</b> (35 o más)':'no cumple (menos de 35)'}.`);
    if(n('ravl')&&n('sv3'))L.push(`<b>Cornell:</b> ${corn} milímetros → ${corn>lim?`<b>cumple</b> (mayor de ${lim} en ${v.sexo==='m'?'mujeres':'hombres'})`:`no cumple (límite ${lim})`}.`);
    if(n('ravl')>=11)L.push('<b>R en aVL de 11 milímetros o más:</b> cumple.');
    const si=sok>=35||corn>lim||n('ravl')>=11;
    $('#ekVR').innerHTML=L.length?`<p class="${si?'no':'si'}">${L.join('<br>')}${si?'<br>Compatible con hipertrofia ventricular izquierda: confírmala con ecocardiograma.':''}</p>`:'<p>Escribe las amplitudes medidas en milímetros.</p>'}};

/* ---------- Sgarbossa ---------- */
const vSgar=el=>{marco(el,'Criterios de Sgarbossa','Infarto agudo en presencia de bloqueo de rama izquierda o ritmo de marcapasos',`<div class="cx-card glass">
  <div class="ek-chk">${[[5,'Elevación del ST concordante (en la misma dirección que el QRS) de 1 milímetro o más en cualquier derivación'],[3,'Descenso del ST concordante de 1 milímetro o más en V1, V2 o V3'],[2,'Elevación del ST discordante de 5 milímetros o más (criterio original)']].map(([p,t],i)=>`<label><input type="checkbox" data-p="${p}"><span>${t} <b>(${p} puntos)</b></span></label>`).join('')}</div>
  <h4 class="ek-ph" style="margin-top:14px">Criterio modificado de Smith (más sensible)</h4><p class="ek-mut">En la derivación con elevación discordante, divide la elevación del ST entre la profundidad de la S (o la altura de la R).</p>
  <div class="ek-qtc"><label>Elevación del ST<span><input type="number" inputmode="decimal" id="ekSt"> milímetros</span></label><label>Profundidad de la S<span><input type="number" inputmode="decimal" id="ekS"> milímetros</span></label></div>
  <div class="ek-fb" id="ekSR"></div>${ref('Sgarbossa EB, et al. N Engl J Med. 1996;334:481-487. Smith SW, et al. Ann Emerg Med. 2012;60:766-776. Byrne RA, et al. Guía 2023 de síndromes coronarios agudos de la Sociedad Europea de Cardiología.')}</div>`);
  const c=el.querySelector('.cx-card');c.oninput=c.onchange=()=>{let pts=0;c.querySelectorAll('[data-p]:checked').forEach(x=>pts+=+x.dataset.p);const st=+$('#ekSt').value,s=+$('#ekS').value;const L=[];
    L.push(`Puntaje de Sgarbossa: <b>${pts}</b>. ${pts>=3?'<b>3 o más: muy específico de infarto agudo; activa la reperfusión.</b>':'Menos de 3: no descarta infarto; valora la clínica, trazos seriados, troponina y el criterio de Smith.'}`);
    if(st&&s){const r=st/s;L.push(`Cociente ST/S: <b>${r.toFixed(2)}</b> → ${r>=0.25?'<b>0.25 o más: positivo (sugiere oclusión coronaria aguda)</b>':'menor de 0.25: negativo'}.`)}
    $('#ekSR').innerHTML=`<p class="${pts>=3||(st&&s&&st/s>=0.25)?'no':'si'}">${L.join('<br>')}</p>`};c.oninput()};

/* ---------- comparador ---------- */
const opciones=sel=>M.DEFS.map(d=>`<option value="${d.id}"${d.id===sel?' selected':''}>${esc(d.name)}</option>`).join('');
const vComp=el=>{marco(el,'Comparador de trazos','Dos patologías, una encima de la otra',`<div class="cx-card glass ek-params"><label><span>Trazo de arriba</span><select id="ekC1">${opciones('iam_ant')}</select></label><label><span>Trazo de abajo</span><select id="ekC2">${opciones('pericarditis')}</select></label></div><div class="ek-esc" id="ekE1"></div><div class="ek-esc" id="ekE2"></div>`);
  const E1=new (K().Escenario)($('#ekE1'),{def:'iam_ant',clave:'h-c1'}),E2=new (K().Escenario)($('#ekE2'),{def:'pericarditis',clave:'h-c2'});
  $('#ekC1').onchange=e=>E1.setDef(e.target.value);$('#ekC2').onchange=e=>E2.setDef(e.target.value)};

/* ---------- constructor de trazos ---------- */
const CARA={ninguna:null,inferior:[-0.18,1,0.05],anterior:[0.22,0.08,1],lateral:[1,-0.38,0.12],difusa:[0.45,0.7,0.55]};
const NOMC={inferior:'inferior (DII, DIII y aVF)',anterior:'anterior (V1 a V4)',lateral:'lateral (DI, aVL, V5 y V6)',difusa:'difusa'};
const vCons=el=>{const v={fc:75,pr:160,qrs:95,st:0,cara:'inferior',t:'normal',qtc:410};
  marco(el,'Constructor de trazos','Mueve los controles: el trazo cambia y el diagnóstico se forma solo',`<div class="ek-esc" id="ekEsc"></div>
  <div class="cx-card glass ek-params" id="ekCo">
   ${[['fc','Frecuencia',40,170,1,'por minuto'],['pr','Intervalo PR',80,400,10,'milisegundos'],['qrs','Duración del QRS',80,180,5,'milisegundos'],['qtc','QT corregido',360,560,10,'milisegundos'],['st','Segmento ST',-3,5,0.5,'milímetros']].map(([k,t,a,b,s,u])=>`<label><span>${t} <b data-pv="${k}">${v[k]}</b> ${u}</span><input type="range" data-c="${k}" min="${a}" max="${b}" step="${s}" value="${v[k]}"></label>`).join('')}
   <label><span>Cara del cambio del ST</span><select data-c="cara">${Object.keys(CARA).filter(k=>k!=='ninguna').map(k=>`<option value="${k}">${NOMC[k]}</option>`).join('')}</select></label>
   <label><span>Onda T (potasio)</span><select data-c="t"><option value="normal">Normal</option><option value="picuda">Picuda (potasio alto)</option><option value="plana">Aplanada con onda U (potasio bajo)</option><option value="invertida">Invertida</option></select></label></div>
  <div class="cx-card glass"><h3>Diagnóstico que se forma</h3><div id="ekDx" class="ek-txt"></div><p class="ek-mut">Es una simulación para aprender cómo cambia cada parte; los diagnósticos reales se confirman con la clínica.</p></div>`);
  const def=()=>({id:'constructor',cat:'normal',name:'Constructor',params:[],info:{},rhythm:g=>M.sinus(g,{rate:()=>v.fc,pr:()=>v.pr/1000}),
    morph:()=>{const m=M.normalMorph(),w=v.qrs/95;m.qrs.forEach(c=>{c.t*=w;c.s*=Math.max(1,w*0.9)});m.qrsDur=v.qrs;m.qtc=v.qtc/1000;
      if(v.qrs>=120)m.tw={a:0.4,v:M.V(-0.55,-0.3,0.6),s1:58,s2:38};
      if(v.st&&CARA[v.cara]){const d=M.V(...CARA[v.cara]);m.st={a:Math.abs(v.st)*0.1,v:v.st>0?d:d.map(x=>-x)}}
      if(v.t==='picuda'){m.tw.a*=2.3;m.tw.s1=26;m.tw.s2=22}else if(v.t==='plana'){m.tw.a*=0.35;m.u={a:0.16,s:50}}else if(v.t==='invertida'){m.tw.v=m.tw.v.map(x=>-x)}
      return m}});
  const E=new (K().Escenario)($('#ekEsc'),{def:def(),clave:'h-cons'});
  const dx=()=>{const L=[],qt=v.qtc;
    L.push(v.fc<60?`Bradicardia sinusal (${v.fc} por minuto).`:v.fc>100?`Taquicardia sinusal (${v.fc} por minuto).`:`Ritmo sinusal de ${v.fc} por minuto.`);
    if(v.pr>200)L.push(`PR de ${v.pr} milisegundos: bloqueo auriculoventricular de primer grado.`);else if(v.pr<120)L.push(`PR de ${v.pr} milisegundos: PR corto (piensa en preexcitación o ritmo auricular bajo).`);
    if(v.qrs>=120)L.push(`QRS de ${v.qrs} milisegundos: QRS ancho (bloqueo de rama, ritmo ventricular, hiperpotasemia o fármacos).`);else if(v.qrs>=110)L.push(`QRS de ${v.qrs} milisegundos: retraso incompleto de la conducción.`);
    if(qt>=500)L.push(`QT corregido de ${qt}: muy prolongado, riesgo alto de torsade de pointes.`);else if(qt>=460)L.push(`QT corregido de ${qt}: prolongado.`);else if(qt>=450)L.push(`QT corregido de ${qt}: prolongado en hombres.`);
    if(v.st>=1)L.push(`Elevación del ST de ${v.st} milímetros en la cara ${NOMC[v.cara]}${v.cara==='difusa'?': piensa en pericarditis (cóncava, con descenso del PR)':': con dolor típico, infarto con elevación del ST hasta demostrar lo contrario'}.`);
    else if(v.st<=-0.5)L.push(`Descenso del ST de ${Math.abs(v.st)} milímetros en la cara ${NOMC[v.cara]}: isquemia subendocárdica o cambio recíproco.`);
    if(v.t==='picuda')L.push('T picudas: hiperpotasemia (o fase hiperaguda del infarto).');if(v.t==='plana')L.push('T aplanada con onda U: hipopotasemia.');if(v.t==='invertida')L.push('T invertidas: isquemia, sobrecarga o evolución del infarto.');
    $('#ekDx').innerHTML=`<ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul>`};
  let t=0;el.querySelector('#ekCo').oninput=el.querySelector('#ekCo').onchange=e=>{const x=e.target.closest('[data-c]');if(!x)return;const k=x.dataset.c;v[k]=x.tagName==='SELECT'?x.value:+x.value;const b=el.querySelector(`[data-pv="${k}"]`);if(b)b.textContent=x.value;dx();clearTimeout(t);t=setTimeout(()=>E.setDef(def()),140)};dx()};

/* ---------- diferenciales por hallazgo ---------- */
const HALL=[
 ['Elevación del ST',[['iam_inf',1,'Convexa, localizada, con recíproco'],['pericarditis',1,'Difusa, cóncava, descenso del PR'],['brugada',6,'Domo en V1 y V2'],['hvi',7,'Discordante con voltajes altos'],['bri',7,'Discordante con QRS ancho'],['hiperk',7,'Con T picudas']]],
 ['Descenso del ST',[['subendo',10,'Difuso con elevación en aVR'],['iam_post',7,'Solo V1 a V3: espejo posterior'],['digital',10,'En cubeta con QT corto'],['hvi',10,'Sobrecarga con voltajes altos'],['hipok',1,'Con onda U']]],
 ['Ondas T invertidas',[['wellens',7,'V2 y V3 sin dolor'],['iam_ant',7,'Evolución del infarto (cambia la fase en el atlas)'],['tep',7,'V1 a V4 con taquicardia'],['hvi',10,'Sobrecarga lateral'],['brd',6,'Secundaria al bloqueo']]],
 ['Ondas T picudas',[['hiperk',7,'Estrechas y simétricas'],['iam_ant',7,'Hiperaguda: anchas (fase hiperaguda)']]],
 ['QRS ancho',[['brd',6,'rsR\' en V1'],['bri',6,'QS en V1, R ancha en V6'],['tv',1,'Taquicardia con disociación'],['wpw',1,'PR corto y onda delta'],['hiperk',1,'Con T picudas'],['mp_vvi',1,'Precedido de espícula']]],
 ['PR corto',[['wpw',1,'Con onda delta'],['union',1,'P negativa en DII']]],
 ['PR largo o P bloqueadas',[['bav1',1,'Largo y constante'],['wenck',1,'Se alarga hasta bloquear'],['mobitz2',1,'Fijo con bloqueo súbito'],['bav3',1,'Disociación completa']]],
 ['QT largo',[['qtlargo',1,'T ancha'],['hipoca',1,'ST largo'],['hipok',1,'Es un QU'],['hipotermia',1,'Con onda de Osborn y bradicardia']]],
 ['Taquicardia de QRS estrecho',[['taqui_sinusal',1,'P sinusal antes de cada QRS'],['tsv',1,'Regular, sin P visible'],['flutter',1,'Ondas F'],['fa',1,'Irregular sin P'],['tam',1,'P de 3 o más formas']]],
 ['Bradicardia',[['bradi_sinusal',1,'P sinusal'],['bav21',1,'P bloqueadas alternas'],['bav3',1,'Disociación'],['union',1,'Escape de la unión'],['pausa',1,'Pausas sin P']]],
 ['Bajo voltaje',[['derrame',1,'Con alternancia eléctrica']]],
 ['R alta en V1',[['hvd',6,'Con eje derecho'],['iam_post',6,'Con descenso del ST'],['brd',6,'Con QRS ancho'],['wpw',6,'Con onda delta']]],
 ['Eje izquierdo',[['hai',1,'qR en aVL, rS en inferiores'],['hvi',1,'Con voltajes altos'],['iam_inf',1,'Q en inferiores (fase crónica)']]],
 ['Eje derecho',[['hvd',1,'R alta en V1'],['hpi',1,'Diagnóstico de exclusión'],['tep',1,'Con taquicardia y S1Q3T3']]]];
const vDif=el=>{marco(el,'Diferenciales por hallazgo','Toca un hallazgo y compara sus causas lado a lado',`<div class="chips" id="ekHs">${HALL.map(([t],i)=>`<button class="chip${i?'':' on'}" data-h="${i}">${t}</button>`).join('')}</div><div id="ekHL" class="ek-difs" style="margin-top:14px"></div>`);
  const pinta=i=>{const L=HALL[i][1];$('#ekHL').innerHTML=L.map(([x,l,w],k)=>`<div class="ek-dif"><a href="#${R}-atlas-${x}"><b>${esc(K().BY[x].name)}</b> · ${M.LEAD_LABEL[l]}</a><div class="ek-difc" id="ekH${k}"></div><p>${esc(w)}</p></div>`).join('');
    L.forEach(([x,l],k)=>new (K().Escenario)($('#ekH'+k),{def:x,mini:true,barra:false,lead:l,dur:4,seed:9+k}))};
  $('#ekHs').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;vib(4);$('#ekHs').querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b));pinta(+b.dataset.h)};pinta(0)};

/* ---------- glosario ---------- */
const GLO=[['Aberrancia','Conducción de un impulso supraventricular con QRS ancho porque una rama aún está en periodo refractario.'],['Alternancia eléctrica','Cambio de altura del QRS latido a latido; sugiere derrame pericárdico grande.'],['Bigeminismo','Alternancia de un latido normal y una extrasístole.'],['Captura','Despolarización producida por un estímulo (del marcapasos o un latido sinusal que se cuela en una taquicardia ventricular).'],['Concordancia','ST o T en la misma dirección que el QRS; en el bloqueo de rama izquierda sugiere infarto.'],['Derivación','Punto de vista eléctrico del corazón; hay 12 en el trazo estándar.'],['Discordancia','ST o T en dirección opuesta al QRS; es lo esperado en el bloqueo de rama.'],['Disociación auriculoventricular','Aurículas y ventrículos laten de forma independiente.'],['Eje eléctrico','Dirección promedio de la activación ventricular en el plano frontal; normal de −30° a +90°.'],['Escape','Latido o ritmo de un marcapasos inferior cuando falla el superior.'],['Extrasístole','Latido prematuro auricular, de la unión o ventricular.'],['Fusión','Latido formado por la suma de dos frentes de activación.'],['Isodifásico','QRS tan positivo como negativo; el eje es perpendicular a esa derivación.'],['Onda delta','Empastamiento inicial del QRS en la preexcitación.'],['Onda de Osborn','Muesca positiva al final del QRS en la hipotermia.'],['Onda épsilon','Pequeña muesca al final del QRS en V1 a V3 en la miocardiopatía arritmogénica del ventrículo derecho.'],['Onda Q patológica','Q de 30 milisegundos o más y 1 milímetro de profundidad en dos derivaciones contiguas (en V2 y V3, 20 milisegundos); indica necrosis.'],['Pausa compensadora','Pausa después de una extrasístole ventricular que completa dos ciclos normales.'],['Periodo refractario','Tiempo en que la célula no puede volver a despolarizarse.'],['Punto J','Unión entre el final del QRS y el inicio del segmento ST.'],['QT corregido','QT ajustado a la frecuencia (Bazett o Fridericia).'],['Recíproco','Descenso del ST en la pared opuesta a una elevación; apoya el infarto.'],['Reentrada','Circuito por el que un impulso gira y reactiva el tejido; mecanismo de muchas taquicardias.'],['Segmento','Línea entre dos ondas (PR, ST).'],['Intervalo','Medida que incluye al menos una onda (PR, QT).'],['Sobrecarga','Alteración secundaria del ST y T en la hipertrofia (descenso con T asimétrica invertida).'],['Transición','Derivación precordial donde la R iguala a la S; normal en V3 o V4.'],['Wenckebach','Bloqueo de segundo grado tipo I: PR que se alarga hasta que una P no conduce.']];
const vGlo=el=>{marco(el,'Glosario','Términos del electrocardiograma',`<label class="sinput cx-search glass">${icon('search',18)}<input id="ekGq" type="search" placeholder="Buscar término…" autocomplete="off"></label><div class="cx-card glass" style="margin-top:12px"><dl class="ek-glo" id="ekGl"></dl></div>`);
  const nm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const pinta=()=>{const q=nm($('#ekGq').value.trim());$('#ekGl').innerHTML=GLO.filter(([t,d])=>!q||nm(t+' '+d).includes(q)).sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([t,d])=>`<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')||'<p class="ek-mut">Sin resultados.</p>'};$('#ekGq').oninput=pinta;pinta()};

/* ---------- hoja de resumen imprimible ---------- */
const HOJA=`<h1>Electrocardiograma: hoja de resumen</h1><p class="s">GCHE2 · Dr. Genaro Chicatti Enríquez</p>
<h2>Papel</h2><p>25 milímetros por segundo: cuadro chico 40 milisegundos, grande 200. 10 milímetros = 1 milivoltio.</p>
<h2>Lectura en 8 pasos</h2><ol><li>Ritmo: P positiva en DII y negativa en aVR antes de cada QRS.</li><li>Frecuencia: 300 ÷ cuadros grandes; 1500 ÷ chicos; QRS en 6 segundos × 10 si es irregular.</li><li>Eje: normal de −30° a +90° (DI y aVF positivos).</li><li>PR: 120 a 200 milisegundos.</li><li>QRS: menor de 120; transición en V3 o V4.</li><li>QT corregido: menor de 450 (hombres) o 460 (mujeres); 500 o más es riesgo alto.</li><li>ST y T: elevación de 1 milímetro en dos contiguas (V2 y V3: 2 en hombres de 40 o más, 2.5 en menores de 40, 1.5 en mujeres).</li><li>Crecimientos: Sokolow-Lyon 35 o más; Cornell mayor de 28 (hombres) o 20 (mujeres).</li></ol>
<h2>Caras</h2><p>Inferior DII, DIII, aVF (coronaria derecha). Lateral DI, aVL, V5, V6 (circunfleja). Septal V1, V2 y anterior V3, V4 (descendente anterior). Posterior V7 a V9. Ventrículo derecho V4R.</p>
<h2>Bloqueos</h2><p>Primer grado: PR mayor de 200. Wenckebach: PR creciente. Mobitz II: PR fijo con P bloqueada (marcapasos). Tercer grado: disociación (marcapasos).</p>
<h2>Dosis de urgencia (adulto)</h2><ul><li>Atropina 1 miligramo cada 3 a 5 minutos, máximo 3.</li><li>Adenosina 6 y después 12 miligramos en bolo rápido.</li><li>Amiodarona 150 miligramos en 10 minutos (taquicardia ventricular estable); 300 y 150 en paro.</li><li>Adrenalina 1 miligramo cada 3 a 5 minutos en paro.</li><li>Sulfato de magnesio 2 gramos en torsade de pointes.</li><li>Gluconato de calcio al 10 %, 10 a 30 mililitros en 2 a 5 minutos en hiperpotasemia con cambios.</li></ul>
<p class="s">Fuentes: Goldberger 10.ª edición (2023); recomendaciones de la Asociación Americana del Corazón para la interpretación del electrocardiograma (2007 a 2009); cuarta definición universal del infarto (2018); guías 2025 de reanimación de la Asociación Americana del Corazón.</p>`;
const vHoja=el=>{marco(el,'Hoja de resumen','Lo esencial en una página, lista para imprimir',`<div class="cx-card glass ek-hoja">${HOJA}</div><div class="ek-row"><button class="pill" id="ekPr">${icon('doc',16)} Imprimir o guardar en PDF</button></div>`);
  $('#ekPr').onclick=()=>{const w=window.open('','_blank');if(!w){toast('Permite las ventanas emergentes para imprimir');return}
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Electrocardiograma: hoja de resumen</title><style>body{font:12px/1.45 Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#000;margin:14mm}h1{font-size:18px;margin:0}h2{font-size:13px;margin:10px 0 3px;border-bottom:1px solid #999}.s{color:#555;font-size:10px}ol,ul{margin:2px 0;padding-left:18px}p{margin:2px 0}</style></head><body>${HOJA}</body></html>`);w.document.close();w.focus();setTimeout(()=>w.print(),300)}};

/* ---------- Mi colección: fotos de electrocardiogramas reales, solo en este dispositivo (IndexedDB) ---------- */
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('gche2-ecg',1);r.onupgradeneeded=()=>r.result.createObjectStore('coleccion',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(modo,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('coleccion',modo),st=t.objectStore('coleccion');const r=f(st);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})};
const todos=()=>tx('readonly',st=>st.getAll()),pon=o=>tx('readwrite',st=>st.put(o)),quita=id=>tx('readwrite',st=>st.delete(id));
const comprime=f=>new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const m=1800,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('imagen')),'image/jpeg',.85)};im.onerror=no;im.src=u});
let urls=[];const suelta=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]};const url=b=>{const u=URL.createObjectURL(b);urls.push(u);return u};
const vCol=async(el,abre)=>{suelta();
  marco(el,'Mi colección','Electrocardiogramas reales de tus guardias con tu interpretación. Se guardan solo en esta tableta y no se suben a la cuenta.',`<div class="cx-card glass ek-aviso">${icon('<path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',18)}<span>Antes de tomar la foto, tapa o recorta el nombre, el número de afiliación y cualquier dato del paciente.</span></div>
   <div class="ek-row"><label class="pill ek-subir">${icon('<path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>',16)} Agregar foto<input type="file" accept="image/*" capture="environment" id="ekFoto" hidden></label><label class="ek-btn ek-subir">Elegir de la galería<input type="file" accept="image/*" id="ekGal" hidden></label></div>
   <div id="ekColL" class="ek-colg"></div>`);
  let L=[];try{L=(await todos()).sort((a,b)=>b.fecha-a.fecha)}catch(e){$('#ekColL').innerHTML='<p class="ek-mut">Este navegador no permite guardar fotos aquí.</p>';return}
  const B=window.KX.BY;
  $('#ekColL').innerHTML=L.length?L.map(o=>`<button class="ek-colc" data-id="${o.id}"><img src="${url(o.img)}" alt="Electrocardiograma"><b>${esc(o.dx&&B[o.dx]?B[o.dx].name:'Sin diagnóstico')}</b><small>${new Date(o.fecha).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})}</small></button>`).join(''):'<p class="ek-mut">Aún no tienes electrocardiogramas guardados.</p>';
  const nuevo=async f=>{if(!f)return;try{const b=await comprime(f);const o={id:'c'+Date.now(),fecha:Date.now(),img:b,interp:'',dx:''};await pon(o);vDet(el,o,true)}catch(e){toast('No se pudo leer la imagen')}};
  $('#ekFoto').onchange=e=>nuevo(e.target.files[0]);$('#ekGal').onchange=e=>nuevo(e.target.files[0]);
  $('#ekColL').onclick=e=>{const c=e.target.closest('[data-id]');if(c){const o=L.find(x=>x.id===c.dataset.id);if(o)vDet(el,o)}};
  if(abre){const o=L.find(x=>x.id===abre);if(o)vDet(el,o)}};
const vDet=(el,o,nuevo)=>{suelta();const B=window.KX.BY;let z=1;
  marco(el,nuevo?'Nuevo electrocardiograma':'Electrocardiograma guardado',new Date(o.fecha).toLocaleString('es-MX',{dateStyle:'long',timeStyle:'short'}),`<div class="ek-colv"><div class="ek-colimg" id="ekCi"><img src="${url(o.img)}" alt="Electrocardiograma" id="ekImg"></div>
   <div class="ek-zoom ek-zoom2"><button data-z="-1" aria-label="Alejar">${icon('<path d="M5 12h14"/>',16)}</button><b id="ekZ">1×</b><button data-z="1" aria-label="Acercar">${icon('<path d="M12 5v14M5 12h14"/>',16)}</button></div></div>
   <div class="cx-card glass ek-red" style="grid-template-columns:1fr"><label><span>Diagnóstico (opcional)</span><select id="ekCd"><option value="">Sin diagnóstico</option>${window.ECGM.DEFS.map(d=>`<option value="${d.id}"${o.dx===d.id?' selected':''}>${esc(d.name)}</option>`).join('')}</select></label>
   <label><span>Tu interpretación</span><textarea id="ekCt" rows="5" placeholder="Ritmo, frecuencia, eje, PR, QRS, QT, ST y T, crecimientos y conclusión">${esc(o.interp||'')}</textarea></label>
   <div class="ek-row"><button class="pill" data-g>Guardar</button><button class="ek-btn" data-vol>Volver a la colección</button>${o.dx?`<a class="ek-btn" href="#${R}-atlas-${o.dx}">Ver la ficha</a>`:''}<span class="sp"></span><button class="ek-btn ek-borra" data-b>Borrar</button></div></div>`);
  const img=$('#ekImg');const zoom=d=>{z=Math.max(1,Math.min(4,z+d));img.style.width=(z*100)+'%';$('#ekZ').textContent=z+'×'};
  el.querySelector('.ek-lec').onclick=async e=>{const b=e.target.closest('[data-z]');if(b){zoom(+b.dataset.z);return}
    if(e.target.closest('[data-vol]')){vCol(el);return}
    if(e.target.closest('[data-g]')){o.interp=$('#ekCt').value.trim();o.dx=$('#ekCd').value;await pon(o);toast('Guardado en tu colección');vDet(el,o);return}
    const d=e.target.closest('[data-b]');if(d){if(!d.dataset.ok){d.dataset.ok=1;d.textContent='Toca otra vez para borrar';return}await quita(o.id);toast('Borrado');vCol(el)}}};

const V={coleccion:vCol,eje:vEje,voltaje:vVolt,sgarbossa:vSgar,comparador:vComp,constructor:vCons,diferenciales:vDif,glosario:vGlo,hoja:vHoja};
window.KXH={show:(el,k)=>{const f=V[k];if(!f)return false;f(el);return true},LISTA:Object.keys(V)};
})();
