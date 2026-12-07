/* GECHIEN · experiencia general de la app (versión 1.16.0)
   Perfil de quien la usa, aviso importante, novedades, bienvenida, tutoriales con resaltado, Mis notas,
   inicio (widget de hora y clima, módulos editables, Continuar donde te quedaste), portada de Estudio,
   búsqueda universal, sincronización, aviso sin internet, Modo Enfoque y reporte de problemas.
   No guarda nada de pacientes por su cuenta: solo lee lo que ya guarda Consultas. */
(()=>{
'use strict';
const G=window.G;if(!G)return;
const {$,$$,icon,toast,openSheet,closeSheet,go,vib,store}=G;
const esc=G.esc;
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||store.get('gche2-anim',true)===false;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const CHEV='<path d="M9 6l6 6-6 6"/>';

/* ---------- registro de errores para «Reportar un problema» ---------- */
const ERRK='gche2-errores';
const logErr=(m,src)=>{try{const L=store.get(ERRK,[]);if(L[0]&&L[0].m===String(m)&&Date.now()-L[0].ts<5000)return;L.unshift({ts:Date.now(),m:String(m).slice(0,300),src:String(src||'').slice(0,160),h:location.hash.replace(/consultas-p-[^-]+/,'consultas-p-…'),v:G.VER});store.set(ERRK,L.slice(0,30))}catch(e){}};
addEventListener('error',e=>{if(e&&e.message)logErr(e.message,((e.filename||'').split('/').pop())+':'+(e.lineno||''))});
addEventListener('unhandledrejection',e=>logErr('Promesa sin atender: '+((e.reason&&e.reason.message)||e.reason)));

/* ---------- aviso con botón (Deshacer) ---------- */
let taT=null;
const toastAct=(msg,label,fn,ms=6000)=>{let t=$('#gxToast');if(!t){t=document.createElement('div');t.id='gxToast';t.className='gx-toast';t.setAttribute('role','status');document.body.appendChild(t)}
  t.innerHTML=`<span>${esc(msg)}</span><button>${esc(label)}</button>`;t.classList.add('on');clearTimeout(taT);
  t.querySelector('button').onclick=()=>{t.classList.remove('on');clearTimeout(taT);vib();try{fn()}catch(e){console.error(e)}};
  taT=setTimeout(()=>t.classList.remove('on'),ms)};
G.toastAct=toastAct;

/* ---------- espera a que se cierre la hoja abierta ---------- */
const esperaCierre=()=>new Promise(ok=>{const sc=$('#scrim');if(!sc.classList.contains('on'))return ok();const mo=new MutationObserver(()=>{if(!sc.classList.contains('on')){mo.disconnect();setTimeout(ok,320)}});mo.observe(sc,{attributes:true,attributeFilter:['class']})});

/* ---------- perfil de quien usa la app ---------- */
const TITULOS=[['Dr.','Dr.','m'],['Dra.','Dra.','f'],['Médico interno de pregrado','','n'],['Estudiante de medicina','','n'],['Otro','','n']];
const perfil=()=>store.get('gche2-perfil',null);
/* ¿la app ya se usaba en este dispositivo antes de esta versión? */
const yaUsada=()=>['gche2-vistos','gche2-db','gche2-ultp','gche2-hist','gche2-hrec','gche2-qnotas','gche2-wxok'].some(k=>{try{return localStorage.getItem(k)!==null}catch(e){return false}});
const medicoCuenta=()=>{try{return window.CX&&CX.col?(CX.col('perfil').find(x=>x&&x.id==='medico')||null):null}catch(e){return null}};
const perfilCuenta=()=>{try{return window.CX&&CX.col?(CX.col('perfil').find(x=>x&&x.id==='usuario')||null):null}catch(e){return null}};
const subePerfil=p=>{try{if(window.CX&&(CX.modo==='nube'||CX.modo==='local')){CX.guarda('perfil',Object.assign({id:'usuario'},p));
  const m=Object.assign({},medicoCuenta()||{id:'medico'});m.id='medico';if(p.nombre)m.nombre=p.nombre;m.titulo=p.tituloDoc||'';if(p.cedula)m.cedula=p.cedula;CX.guarda('perfil',m)}}catch(e){console.error(e)}};
/* si la cuenta ya tiene perfil (por ejemplo, en otro dispositivo), se usa sin preguntar */
const adoptaPerfil=()=>{if(perfil())return;const c=perfilCuenta();if(c&&c.saludo){const p=Object.assign({},c);delete p.id;delete p.act;store.set('gche2-perfil',p);G.setGreet();if(QUEUE_PERFIL&&$('#pfSal')){closeSheet()}}};
let QUEUE_PERFIL=false;
const sugerido=()=>{const m=medicoCuenta();if(m&&m.nombre){const t=TITULOS.find(x=>x[1]===m.titulo)||TITULOS[0];return{titulo:t[0],tituloDoc:m.titulo||'',trato:t[2],nombre:m.nombre,cedula:m.cedula||'',saludo:`${m.titulo?m.titulo+' ':''}${String(m.nombre).split(/\s+/)[0]}`}}
  /* instalaciones anteriores a GECHIEN: se propone el dato que antes venía fijo en los documentos */
  if(yaUsada())return{titulo:'Dr.',tituloDoc:'Dr.',trato:'m',nombre:'Genaro Chicatti Enríquez',cedula:'',saludo:'Dr. Genaro'};
  return{titulo:'Dr.',tituloDoc:'Dr.',trato:'m',nombre:'',cedula:'',saludo:''}};
const perfilSheet=(primera)=>{const p=perfil()||sugerido();let tit=p.titulo||'Dr.',tr=p.trato||'m',salTocado=!!(perfil()&&perfil().saludo);
  openSheet(primera?'Configura tu perfil':'Tu perfil',`<div class="gxz gx-pf">${primera?'<p>Así te saludará GECHIEN y así aparecerán tus datos en recetas y documentos. Puedes cambiarlo cuando quieras en Ajustes.</p>':''}
   <p class="gx-lab">Título</p><div class="chips" style="margin-top:6px">${TITULOS.map(([t])=>`<button class="chip${t===tit?' on':''}" data-pft="${t}">${t}</button>`).join('')}</div>
   <label class="gx-lab" for="pfNom">Nombre completo (para tus documentos)</label><input class="gx-in" id="pfNom" value="${esc(p.nombre||'')}" autocomplete="name" placeholder="Nombre y apellidos">
   <label class="gx-lab" for="pfSal">¿Cómo quieres que te salude?</label><input class="gx-in" id="pfSal" value="${esc(p.saludo||'')}" autocomplete="off" placeholder="Por ejemplo: Dra. Ana">
   <p class="gx-lab">Bienvenida</p><div class="chips" style="margin-top:6px">${[['m','Bienvenido'],['f','Bienvenida'],['n','Te damos la bienvenida']].map(([k,t])=>`<button class="chip${k===tr?' on':''}" data-pfr="${k}">${t}</button>`).join('')}</div>
   <label class="gx-lab" for="pfCed">Cédula profesional (opcional)</label><input class="gx-in" id="pfCed" value="${esc(p.cedula||'')}" inputmode="numeric" autocomplete="off">
   <p class="hint">Se guarda en tu cuenta de Google cuando inicias sesión, para verlo igual en todos tus dispositivos.</p>
   <div class="cx-row"><button class="cxb" id="pfOk">Guardar</button>${primera?'<button class="cxb gris" id="pfLuego">Más tarde</button>':''}</div></div>`);
  QUEUE_PERFIL=true;
  const nom=$('#pfNom'),sal=$('#pfSal'),auto=()=>{if(salTocado)return;const t=TITULOS.find(x=>x[0]===tit);const n=nom.value.trim().split(/\s+/)[0]||'';sal.value=n?`${t&&t[1]?t[1]+' ':''}${n}`:''};
  sal.addEventListener('input',()=>{salTocado=true});nom.addEventListener('input',auto);
  $('#sBody').querySelectorAll('[data-pft]').forEach(b=>b.onclick=()=>{tit=b.dataset.pft;const t=TITULOS.find(x=>x[0]===tit);if(t&&t[2]!=='n')tr=t[2];$$('[data-pft]').forEach(x=>x.classList.toggle('on',x===b));$$('[data-pfr]').forEach(x=>x.classList.toggle('on',x.dataset.pfr===tr));vib();auto()});
  $('#sBody').querySelectorAll('[data-pfr]').forEach(b=>b.onclick=()=>{tr=b.dataset.pfr;$$('[data-pfr]').forEach(x=>x.classList.toggle('on',x===b));vib()});
  $('#pfOk').onclick=()=>{const t=TITULOS.find(x=>x[0]===tit)||TITULOS[0];const o={titulo:tit,tituloDoc:t[1],trato:tr,nombre:nom.value.trim(),saludo:sal.value.trim()||nom.value.trim().split(/\s+/)[0]||'',cedula:$('#pfCed').value.trim()};
    if(!o.saludo){toast('Escribe tu nombre o cómo quieres que te salude');nom.focus();return}
    store.set('gche2-perfil',o);subePerfil(o);G.setGreet();vib('ok');QUEUE_PERFIL=false;closeSheet();toast('Perfil guardado')};
  const lu=$('#pfLuego');if(lu)lu.onclick=()=>{QUEUE_PERFIL=false;store.set('gche2-perfil-luego',Date.now());closeSheet()}};

/* ---------- aviso importante ---------- */
const AVISO=`<p><b>GECHIEN es una herramienta de apoyo para el estudio y la práctica clínica.</b></p>
<p>Su contenido proviene de bibliografía médica y de guías oficiales, pero no sustituye el juicio clínico del profesional de la salud, la valoración directa del paciente ni la consulta de las fuentes originales.</p>
<p>Verifica siempre las dosis, las indicaciones y las contraindicaciones antes de aplicarlas a un paciente.</p>
<p>La información de tus pacientes es confidencial; su resguardo es responsabilidad de quien la captura, conforme a la normativa vigente.</p>`;
const avisoSheet=(conOpcion=true)=>{let no=store.get('gche2-aviso-no',false);
  openSheet('Aviso importante',`<div class="gxz gx-aviso"><div class="gx-avi">${icon('<path d="M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6z"/><path d="M12 8v5M12 16h.01"/>',30)}</div>${AVISO}
   ${conOpcion?`<button class="gx-check${no?' on':''}" id="avNo" role="checkbox" aria-checked="${no}"><i></i>No volver a mostrar al abrir la app</button>`:''}
   <div class="cx-row"><button class="cxb" id="avOk">Entendido</button></div></div>`);
  const c=$('#avNo');if(c)c.onclick=()=>{no=!no;c.classList.toggle('on',no);c.setAttribute('aria-checked',no);vib()};
  $('#avOk').onclick=()=>{if(conOpcion)store.set('gche2-aviso-no',no);closeSheet()}};

/* ---------- novedades (una vez después de cada actualización) ---------- */
const NOV=[
  ['star','#0071e3','GECHIEN, con ícono nuevo','La app cambia de nombre y te saluda con los datos de tu perfil.'],
  ['<path d="M4 6h16M4 12h16M4 18h10"/>','#8668ff','Inicio rediseñado','Módulos que acomodas con Editar, widget de hora y clima, y Continuar donde te quedaste.'],
  ['<path d="M15 5l-7 7 7 7"/>','#03aa49','Siempre sabes cómo regresar','Botón Atrás arriba a la izquierda en todas las pantallas y tutorial con el botón ?.'],
  ['<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>','#ff9f0a','Mis notas','Todas tus notas en un solo lugar, por tipo y por fecha.'],
  ['<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>','#e0352b','Consultas más claro','Buscador arriba, Archivar, Papelera de 30 días con Deshacer y resumen del paciente en 10 segundos.'],
  ['<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>','#0a8f94','Más fluida','Abre al instante, carga cada módulo cuando hace falta y el modo oscuro ya no parpadea.']];
const novedades=(manual)=>{store.set('gche2-ver-vista',G.VER);
  const prev=(G.NOVEDADES||[]).filter(([v])=>v!==G.VER);
  openSheet('Novedades',`<div class="gxz gx-nov"><img src="icons/icon-192.png" alt="" class="gx-novi" width="76" height="76"><h2>Novedades de GECHIEN</h2><p class="gx-novv">Versión ${esc(G.VER)}</p>
   <div class="gx-novl">${NOV.map(([ic,c,t,d],k)=>`<div class="gx-nr" style="--c:${c};--k:${k}"><span class="gx-nic">${icon(ic,22)}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div>
   <details class="gx-prev"><summary>Todo lo de esta versión y las anteriores</summary>${(G.NOVEDADES||[]).map(([v,l])=>`<p class="gx-lab">Versión ${esc(v)}</p><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</details>
   <div class="cx-row" style="justify-content:center"><button class="cxb" id="novOk">Continuar</button></div></div>`);
  $('#novOk').onclick=()=>closeSheet()};

/* ---------- bienvenida para quien abre la app por primera vez ---------- */
const TOUR=[
  ['logo','#0071e3','Te damos la bienvenida a GECHIEN','Tu consultorio, tu estudio y tus herramientas clínicas en un solo lugar, también sin internet.'],
  [null,'consultas','Consultas','Expedientes, notas en formato subjetivo, objetivo, análisis y plan, recetas y agenda. Tus pacientes se guardan en tu cuenta.'],
  [null,'medicamentos','Medicamentos','Fichas con fuente oficial, calculadora de dosis paso a paso, comparador y receta.'],
  [null,'estudio','Estudio y Electrocardiograma','Temas del ENARM con resumen, preguntas y audio, y un curso completo de electrocardiograma con casos.'],
  [null,'herramientas','Herramientas','Más de cien escalas y calculadoras con bibliografía y texto listo para tu nota.'],
  ['<path d="M15 5l-7 7 7 7"/>','#8668ff','Nunca te pierdes','Atrás siempre arriba a la izquierda, ? para el tutorial de cada pantalla, el buscador para todo y Mis notas.']];
const tour=()=>{let i=0;const N=TOUR.length;
  openSheet('Bienvenida',`<div class="gxz gx-tour"><div class="gx-slides" id="tsl">${TOUR.map(([ic,c,t,d])=>{const g=ic?[c,c]:G.APPI[c];return `<section>${ic==='logo'?'<img class="gx-tlogo" src="icons/icon-192.png" alt="" width="96" height="96">':`<span class="gx-tic" style="--g1:${g[0]};--g2:${g[1]}">${icon(ic||c,40)}</span>`}<h2>${t}</h2><p>${d}</p></section>`}).join('')}</div>
   <div class="gx-dots" id="tdots">${TOUR.map((_,k)=>`<i class="${k?'':'on'}"></i>`).join('')}</div><div class="cx-row" style="justify-content:center"><button class="cxb gris" id="tSkip">Saltar</button><button class="cxb" id="tNext">Siguiente</button></div></div>`);
  const sl=$('#tsl'),dots=$$('#tdots i'),nx=$('#tNext');
  const pon=k=>{i=Math.max(0,Math.min(N-1,k));sl.scrollTo({left:i*sl.clientWidth,behavior:reduced?'auto':'smooth'});dots.forEach((d,n)=>d.classList.toggle('on',n===i));nx.textContent=i===N-1?'Empezar':'Siguiente'};
  let sT;sl.addEventListener('scroll',()=>{clearTimeout(sT);sT=setTimeout(()=>{const k=Math.round(sl.scrollLeft/sl.clientWidth);if(k!==i){i=k;dots.forEach((d,n)=>d.classList.toggle('on',n===i));nx.textContent=i===N-1?'Empezar':'Siguiente'}},80)},{passive:true});
  nx.onclick=()=>{vib();if(i>=N-1){store.set('gche2-tour',1);closeSheet()}else pon(i+1)};
  $('#tSkip').onclick=()=>{store.set('gche2-tour',1);closeSheet()}};

/* ---------- tutoriales con resaltado ---------- */
const TUT={
  inicio:[['[data-tut="mod-consultas"]','Tus módulos','Toca un módulo para entrar. Si lo mantienes presionado verás una vista previa de lo que contiene.'],
    ['#mEdit','Acomódalos a tu gusto','Con Editar puedes arrastrar los módulos o moverlos con las flechas al orden que prefieras.'],
    ['#hwid','Hora, fecha y clima','Toca el widget para desplegar el calendario del mes, tus citas de hoy y el pronóstico de la semana.'],
    ['#bSearch','Búsqueda universal','Desde cualquier pantalla encuentras pacientes, medicamentos, escalas, temas, notas y acciones como «nueva consulta».'],
    ['#bNotas','Mis notas','Todas tus notas en un solo lugar: rápidas, de estudio, de pacientes y de electrocardiograma, ordenadas por fecha.'],
    ['#bSync','Sincronización','La nube con palomita indica que todo ya está guardado en tu cuenta. Tócala para ver el detalle.'],
    ['#fabb','Acciones rápidas','Nueva consulta, consulta rápida, nota rápida, referir y Modo Enfoque, a un toque.'],
    ['#bHelp','Tutorial de cada pantalla','Toca ? cuando quieras volver a ver la explicación de la pantalla en la que estás.']],
  consultas:[['[data-tut="cx-buscar"]','Busca a tu paciente','Escribe nombre, teléfono o diagnóstico; los resultados aparecen justo abajo.'],
    ['[data-tut="cx-nuevo"]','Nuevo paciente','Elige el tipo de expediente (adulto, embarazada, pediátrico o adulto mayor) y llena la historia clínica por secciones.'],
    ['[data-tut="cx-rapida"]','Consulta rápida','Solo la nota en formato subjetivo, objetivo, análisis y plan, para cuando no hace falta la historia completa.'],
    ['[data-tut="cx-pacientes"]','Tus pacientes','Cambia entre Recientes, Todos, Archivados y Papelera. Con los tres puntos archivas o eliminas; en la pantalla táctil también puedes deslizar hacia la izquierda.'],
    ['[data-tut="cx-pend"]','Por terminar','Lo que todavía no firmas. Toca para continuar justo donde te quedaste.'],
    ['[data-tut="cx-agenda"]','Agenda','Calendario con tus citas y los pacientes que atendiste cada día.'],
    ['#backb','Regresar','El botón Atrás siempre está aquí, arriba a la izquierda.']],
  medicamentos:[['[data-tut="mx-buscar"]','Buscar','Por nombre, grupo o uso; también te muestra medicamentos similares del mismo grupo.'],
    ['[data-tut="mx-herr"]','Herramientas','Calculadora de dosis paso a paso, comparador lado a lado, receta con revisión de alergias y tus esquemas.'],
    ['[data-tut="mx-grupos"]','Grupos terapéuticos','Explora por grupo: analgésicos, antibióticos y más. Cada ficha trae su fuente oficial.']],
  estudio:[['[data-tut="es-continuar"]','Continuar','Regresa al último tema en el punto exacto donde lo dejaste.'],
    ['[data-tut="es-cal"]','Calendario semanal','Tus clases, estudio, guardias y consulta privada, con recordatorios.'],
    ['[data-tut="es-mat"]','Mis materias','Los temas del ENARM por área, con resumen ilustrado, preguntas tipo examen y repaso en audio.'],
    ['[data-tut="es-cursos"]','Mis cursos','Tu curso de farmacología y las Flashcards Madera, guardados solo en este dispositivo.'],
    ['[data-tut="es-prox"]','Próximamente','Repaso de hoy, Simulacros, Progreso y Cuaderno llegan en una próxima actualización.']],
  'estudio-1':[['[data-tut="sx-botones"]','Dos vistas','Listos para estudiar muestra los temas completos; Todas las materias, el temario por área.'],
    ['[data-tut="sx-areas"]','Áreas del ENARM','Elige el área y luego la materia. El anillo de cada materia muestra cuántos temas ya están listos.']],
  electrocardiograma:[[null,'Módulo Electrocardiograma','Aprende a leer el electrocardiograma con el curso de 46 lecciones, el atlas de 50 patologías y los casos clínicos.'],
    [null,'Practicar y Modo guardia','Niveles con vidas y estrellas, casos con monitor de signos vitales y algoritmos de taquicardia, bradicardia y paro.'],
    ['#backb','Regresar','Desde cualquier lección, el botón Atrás te devuelve un paso.']],
  herramientas:[['[data-tut="hx-buscar"]','Busca por lo que necesitas','Escribe el nombre o una palabra como «coma», «neumonía», «riñón» o «embarazo».'],
    ['[data-tut="hx-mas"]','Las más usadas','Accesos directos a las escalas más comunes. Dentro de cada una, la estrella la agrega a tus favoritas y aparecerá hasta arriba.'],
    ['[data-tut="hx-cats"]','Por especialidad','Todas las escalas ordenadas por especialidad; abajo está la lista completa de la A a la Z.']],
  notas:[['[data-tut="nt-tipos"]','Tipos de nota','Rápidas, de estudio, de pacientes y de electrocardiograma.'],
    ['[data-tut="nt-nueva"]','Nueva nota rápida','Para apuntes al momento; se guardan en este dispositivo.'],
    ['[data-tut="nt-lista"]','Por fecha','De la más reciente a la más antigua. Toca una para abrirla donde la escribiste.']]
};
const tutKey=h=>{h=h||'inicio';if(TUT[h])return h;if(/^estudio-1$/.test(h))return 'estudio-1';return null};
const visible=el=>{if(!el)return false;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return false;const s=getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none'};
const pasosDe=h=>{const k=tutKey(h);if(k)return TUT[k].filter(([s])=>!s||visible(document.querySelector(s)));
  const t=document.querySelector('#v-page h1'),l=document.querySelector('#v-page .lead');
  return [[null,t?t.textContent.trim():'Esta pantalla',l&&l.textContent.trim()?l.textContent.trim():'Aquí trabajas con el contenido de este módulo.'],['#backb','Regresar','El botón Atrás siempre está arriba a la izquierda; también puedes deslizar desde la orilla izquierda.'],['#bSearch','¿Buscas otra cosa?','El buscador encuentra pacientes, medicamentos, escalas, temas y notas desde aquí.']].filter(([s])=>!s||visible(document.querySelector(s)))};
let TU=null;
const tutorial=(h)=>{h=h===undefined?(location.hash.slice(1)||'inicio'):h;if($('#welcome')&&!$('#welcome').hidden)return;const steps=pasosDe(h);if(!steps.length)return;
  closeSheet();G.fab&&G.fab(false);const k=tutKey(h);if(k)store.set('gche2-tuto-'+k,1);TU={steps,i:0};pintaTU()};
const cierraTU=()=>{const o=$('#tu');if(o){o.classList.remove('on');setTimeout(()=>o.remove(),300)}TU=null};
const pintaTU=()=>{let o=$('#tu');
  if(!o){o=document.createElement('div');o.id='tu';o.className='tu';o.innerHTML='<div class="tu-hole"></div><div class="tu-pop" role="dialog" aria-modal="true"></div>';document.body.appendChild(o);
    o.addEventListener('click',e=>{const b=e.target.closest('[data-tu]');if(b&&b.dataset.tu==='skip'){vib();cierraTU();return}if(!TU)return;vib();if(TU.i>=TU.steps.length-1)cierraTU();else{TU.i++;pintaTU()}});
    requestAnimationFrame(()=>o.classList.add('on'))}
  const [sel,t,d]=TU.steps[TU.i],el=sel?document.querySelector(sel):null,n=TU.steps.length;
  const pop=o.querySelector('.tu-pop');pop.innerHTML=`<p class="tu-n">${TU.i+1} de ${n}</p><b>${esc(t)}</b><p>${esc(d)}</p><div class="tu-b"><button data-tu="skip">Saltar</button><button class="cxb sm">${TU.i===n-1?'Listo':'Siguiente'}</button></div>`;
  if(el){const r0=el.getBoundingClientRect();if(r0.top<70||r0.bottom>innerHeight-20)el.scrollIntoView({block:'center',behavior:reduced?'auto':'smooth'});setTimeout(()=>coloca(el),r0.top<70||r0.bottom>innerHeight-20?380:30)}else coloca(null)};
const coloca=el=>{const o=$('#tu');if(!o||!TU)return;const hole=o.querySelector('.tu-hole'),pop=o.querySelector('.tu-pop'),pad=8;
  if(el&&visible(el)){const r=el.getBoundingClientRect(),w=r.width+pad*2,h=r.height+pad*2;o.classList.remove('center');hole.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${w}px;height:${h}px;border-radius:${Math.min(30,h/2)}px`;
    const pw=Math.min(340,innerWidth-24),ph=pop.offsetHeight||160,below=r.bottom+pad+14+ph<innerHeight;let x=r.left+r.width/2-pw/2;x=Math.max(12,Math.min(innerWidth-pw-12,x));
    pop.style.cssText=`width:${pw}px;left:${x}px;top:${below?r.bottom+pad+14:Math.max(12,r.top-pad-14-ph)}px`}
  else{o.classList.add('center');hole.style.cssText=`left:${innerWidth/2}px;top:${innerHeight/2}px;width:0;height:0`;const pw=Math.min(360,innerWidth-24);pop.style.cssText=`width:${pw}px;left:${(innerWidth-pw)/2}px;top:${Math.max(20,innerHeight/2-110)}px`}};
addEventListener('resize',()=>{if(TU){const [sel]=TU.steps[TU.i];coloca(sel?document.querySelector(sel):null)}});
addEventListener('keydown',e=>{if(TU&&e.key==='Escape')cierraTU()});
addEventListener('hashchange',()=>{if(TU)cierraTU()});
const tutoriales=()=>{Object.keys(TUT).forEach(k=>localStorage.removeItem('gche2-tuto-'+k));store.set('gche2-tour',0);toast('Los tutoriales se volverán a mostrar');setTimeout(()=>{tour();esperaCierre().then(()=>tutorial())},300)};

/* ---------- arranque: aviso, novedades, perfil, bienvenida y tutorial del inicio ---------- */
let arrancado=false;
const arranque=async()=>{if(arrancado)return;arrancado=true;
  const vv=store.get('gche2-ver-vista',null),usado=yaUsada();
  const pasos=[];
  if(!store.get('gche2-aviso-no',false))pasos.push(()=>avisoSheet(true));
  if(vv!==G.VER){if(vv||usado)pasos.push(()=>novedades(false));else store.set('gche2-ver-vista',G.VER)}
  await G.need('base');await new Promise(r=>setTimeout(r,250));adoptaPerfil();
  if(!perfil()&&Date.now()-store.get('gche2-perfil-luego',0)>3*864e5)pasos.push(()=>perfilSheet(true));
  if(!store.get('gche2-tour',0)&&!usado)pasos.push(tour);
  for(const p of pasos){p();await esperaCierre();}
  if(!store.get('gche2-tuto-inicio',0)&&!(location.hash.slice(1)||'inicio').match(/^(?!inicio$)./))setTimeout(()=>tutorial('inicio'),450);
  else trasRuta(location.hash.slice(1))};

/* ---------- Mis notas ---------- */
const TIPOSN=[['todas','Todas','#0071e3','<path d="M4 6h16M4 12h16M4 18h10"/>'],['rapidas','Rápidas','#ff9f0a','<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>'],['estudio','Estudio','#8668ff','<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>'],['pacientes','Pacientes','#0071e3','<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'],['ecg','Electrocardiograma','#ff3b30','<path d="M3 12h4l2-5 3 10 3-13 2 8h4"/>']];
const disc=()=>store.get('gche2-disc',false);
const inic=n=>String(n||'').trim().split(/\s+/).filter(Boolean).slice(0,3).map(w=>w[0].toUpperCase()+'.').join(' ');
const todasNotas=()=>{const out=[];
  store.get('gche2-qnotas',[]).forEach(n=>{const L=String(n.t).split('\n');out.push({tipo:'rapidas',id:n.id,titulo:L[0],t:n.t,prev:L.slice(1).join('\n').trim(),ts:n.ts})});
  try{const enC=window.CX&&(CX.modo==='nube'||CX.modo==='local');const L=enC?CX.col('estudio').filter(o=>o&&o.nota):Object.values(store.get('gche2-notas',{}));
    L.forEach(o=>{if(!o.texto||!o.texto.trim())return;out.push({tipo:'estudio',id:o.id,titulo:o.tema||'Nota de estudio',sub:o.materia||'',t:o.texto,ts:o.fecha?Date.parse(o.fecha):null,h:window.SX&&SX.rutaNota?SX.rutaNota(o.id):'estudio-1'})})}catch(e){}
  try{if(window.CX&&CX.vivos)CX.vivos().forEach(P=>{(P.extras||[]).forEach(n=>{const nm=CX.nombreP(P);out.push({tipo:'pacientes',id:n.id,titulo:nm,t:n.t,ts:n.ts,h:'consultas-p-'+P.id})})})}catch(e){}
  try{const pn=store.get('gche2-ecg-paranota',null);if(pn&&(pn.t||pn.txt)&&Date.now()-pn.ts<864e5)out.push({tipo:'ecg',id:'paranota',titulo:'Interpretación por pegar en una nota',t:pn.t||pn.txt,ts:pn.ts,h:'electrocardiograma'});
    const D=store.get('gche2-ecg-dibujos',{}),defs=(window.ECGM&&ECGM.DEFS)||[];Object.keys(D).forEach(k=>{const d=D[k];const def=Array.isArray(defs)?defs.find(x=>x&&x.id===d.def):defs[d.def];out.push({tipo:'ecg',id:k,titulo:'Dibujo sobre el trazo'+(def&&(def.name||def.nombre)?' de '+(def.name||def.nombre):''),t:`${(d.tr||[]).length} trazos con la pluma`,ts:null,h:'electrocardiograma'})})}catch(e){}
  return out.sort((a,b)=>(b.ts||0)-(a.ts||0))};
const grupoFecha=ts=>{if(!ts)return 'Sin fecha';const d=new Date(ts),h=new Date();h.setHours(0,0,0,0);const dd=new Date(d);dd.setHours(0,0,0,0);const df=Math.round((h-dd)/864e5);
  if(df<=0)return 'Hoy';if(df===1)return 'Ayer';if(df<7)return 'Esta semana';if(d.getMonth()===h.getMonth()&&d.getFullYear()===h.getFullYear())return 'Este mes';return cap(d.toLocaleDateString('es-MX',{month:'long',year:'numeric'}))};
let NT='todas',NQ='';
const vNotas=(el,tipo)=>{if(tipo&&TIPOSN.some(x=>x[0]===tipo))NT=tipo;const all=todasNotas(),cnt=k=>k==='todas'?all.length:all.filter(n=>n.tipo===k).length;
  el.style.cssText='--c:#ff9f0a';
  el.innerHTML=`<div class="cx"><nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span><b>Mis notas</b></nav><div class="phead" id="phead"><div><h1 class="rise" style="--i:1">Mis notas</h1><p class="lead rise" style="--i:2">${all.length} ${all.length===1?'nota':'notas'}, de la más reciente a la más antigua.</p></div><div class="hact"><button class="cxb" id="ntNueva" data-tut="nt-nueva">${icon('<path d="M12 5v14M5 12h14"/>',18)}Nota rápida</button></div></div>
   <div class="gx-ntt rise" style="--i:3" data-tut="nt-tipos">${TIPOSN.map(([k,t,c,ic])=>`<button data-nt="${k}" class="${NT===k?'on':''}" style="--c:${c}"><span>${icon(ic,18)}</span><b>${t}</b><i>${cnt(k)}</i></button>`).join('')}</div>
   <label class="sinput cx-search glass rise" style="--i:4">${icon('search',18)}<input id="ntQ" type="search" placeholder="Buscar en tus notas" autocomplete="off" value="${esc(NQ)}" aria-label="Buscar en tus notas"></label>
   <div id="ntL" data-tut="nt-lista"></div>${disc()?'<p class="hint">Modo discreto: los nombres de pacientes se muestran solo con iniciales.</p>':''}</div>`;
  const pinta=()=>{const q=norm(NQ.trim());const L=all.filter(n=>(NT==='todas'||n.tipo===NT)&&(!q||norm(n.titulo+' '+n.t+' '+(n.sub||'')).includes(q)));const box=$('#ntL');
    if(!L.length){box.innerHTML=`<div class="gx-vacio glass">${icon('<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',36)}<b>${q?'Sin resultados':'Aún no hay notas aquí'}</b><p>${q?'Prueba con otra palabra.':NT==='estudio'?'Escribe notas dentro de cada tema, en la pestaña Mis notas o con la ventana flotante.':NT==='pacientes'?'En cada expediente, el botón Notas extras guarda apuntes que nunca se imprimen.':NT==='ecg'?'Dibuja con la S Pen sobre los trazos del módulo Electrocardiograma.':'Toca Nota rápida para escribir la primera.'}</p></div>`;return}
    const grupos=[];L.forEach(n=>{const g=grupoFecha(n.ts);let G0=grupos.find(x=>x[0]===g);if(!G0){G0=[g,[]];grupos.push(G0)}G0[1].push(n)});
    box.innerHTML=grupos.map(([g,ns],gi)=>`<p class="gx-ngh rise" style="--i:${Math.min(gi,6)+4}">${esc(g)}</p><div class="gx-nl glass rise" style="--i:${Math.min(gi,6)+5}">${ns.map(n=>{const tp=TIPOSN.find(x=>x[0]===n.tipo);const ti=n.tipo==='pacientes'&&disc()?inic(n.titulo):n.titulo;
      return `<button class="gx-nt" data-ni="${esc(n.tipo)}|${esc(n.id)}" style="--c:${tp[2]}"><span class="gx-ntic">${icon(tp[3],17)}</span><span class="gx-ntx"><b>${esc(ti)}</b>${(n.prev!==undefined?n.prev:n.t)?`<span>${esc(String(n.prev!==undefined?n.prev:n.t).slice(0,220))}</span>`:''}<small>${esc([tp[1],n.sub,n.ts?new Date(n.ts).toLocaleString('es-MX',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:store.get('gche2-h12',false)}):''].filter(Boolean).join(' · '))}</small></span>${icon(CHEV,16)}</button>`}).join('')}</div>`).join('')};
  pinta();
  $('#ntQ').addEventListener('input',e=>{NQ=e.target.value;pinta()});
  el.querySelector('.gx-ntt').onclick=e=>{const b=e.target.closest('[data-nt]');if(!b)return;NT=b.dataset.nt;vib();el.querySelectorAll('[data-nt]').forEach(x=>x.classList.toggle('on',x===b));pinta()};
  $('#ntNueva').onclick=()=>{vib();notaRapida(null,()=>vNotas(el))};
  $('#ntL').onclick=e=>{const b=e.target.closest('[data-ni]');if(!b)return;vib();const [tp,id]=b.dataset.ni.split('|');const n=all.find(x=>x.tipo===tp&&String(x.id)===id);if(!n)return;
    if(tp==='rapidas')notaRapida(n,()=>vNotas(el));else if(n.h)go(n.h)}};
const notaRapida=(n,despues)=>{openSheet(n?'Nota rápida':'Nueva nota rápida',`<div class="gxz"><textarea class="gx-ta" id="nrT" rows="6" placeholder="Escribe tu nota…">${n?esc(n.t):''}</textarea><p class="hint">Se guarda solo en este dispositivo. Para apuntes de un paciente usa Notas extras dentro de su expediente.</p><div class="cx-row"><button class="cxb" id="nrG">Guardar</button>${n?'<button class="cxb red" id="nrB">Borrar</button>':''}</div></div>`);
  const t=$('#nrT');setTimeout(()=>t&&t.focus(),320);
  $('#nrG').onclick=()=>{const v=t.value.trim();if(!v){t.focus();return}let L=store.get('gche2-qnotas',[]);if(n)L=L.map(x=>x.id===n.id?Object.assign({},x,{t:v,ts:Date.now()}):x);else L=[{id:Date.now().toString(36),t:v,ts:Date.now()},...L];store.set('gche2-qnotas',L.slice(0,200));vib('ok');closeSheet();toast('Nota guardada');G.renderPanel&&G.renderPanel();despues&&setTimeout(despues,320)};
  const bb=$('#nrB');if(bb)bb.onclick=()=>{const L0=store.get('gche2-qnotas',[]);store.set('gche2-qnotas',L0.filter(x=>x.id!==n.id));closeSheet();vib('warn');G.renderPanel&&G.renderPanel();despues&&setTimeout(despues,320);toastAct('Nota borrada','Deshacer',()=>{store.set('gche2-qnotas',L0);G.renderPanel&&G.renderPanel();despues&&despues()})}};

/* ---------- portada de Estudio y secciones que llegan después ---------- */
const PROX={3:['Repaso de hoy','Tarjetas del día con repetición espaciada y repaso en audio.','cards'],4:['Simulacros','Banco general cronometrado tipo ENARM con tus resultados.','timer'],6:['Progreso','Avance por materia, aciertos, temas débiles y racha.','chart'],7:['Cuaderno','Todas tus notas de estudio organizadas por materia.','book']};
const vEstudio=el=>{el.style.cssText='--c:#8668ff';const c=store.get('gche2-continuar',{}),e=c.est;const listos=Object.keys(window.SXTEMAS||{}).length;let sig=null;try{sig=window.EX&&EX.siguiente&&EX.siguiente()}catch(x){}
  const big=(t,s,ic,h,k,tut)=>`<a class="card kid glass rise gx-big" style="--i:${k+3}" href="#${h}" data-peek="${h}" data-tut="${tut}"><span class="glow"></span><span class="sheen"></span><span class="ic">${icon(ic,24)}</span><div><b>${t}</b><p>${s}</p></div><span class="go">${G.arrow}</span></a>`;
  el.innerHTML=`<div class="cx"><nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span><b>Estudio</b></nav><div class="phead" id="phead"><div><h1 class="rise" style="--i:1">Estudio</h1><p class="lead rise" style="--i:2">Calendario, materias, cursos y guías${listos?` · ${listos} temas listos para estudiar`:''}</p></div><div class="hact">${G.ILL?G.ILL.estudio:''}</div></div>
   ${e?`<a class="gx-cont glass rise" style="--i:3" href="#${esc(e.h)}" data-cont="est" data-tut="es-continuar"><span class="ic">${icon('<path d="M8 5v14l11-7z"/>',22)}</span><span><small>Continuar donde te quedaste</small><b>${esc(e.t||'Tu último tema')}</b><small>${esc(hace(e.ts))}</small></span>${G.arrow}</a>`:''}
   <div class="gx-bigs">${big('Calendario semanal',sig?`Sigue: ${esc(sig.titulo)} · ${esc(sig.cuando)}`:'Clases, estudio, guardias y consulta','cal','estudio-0',0,'es-cal')}${big('Mis materias','Áreas del ENARM, temas, preguntas y audio','books','estudio-1',1,'es-mat')}${big('Mis cursos','Farmacología y Flashcards Madera','folder','estudio-2',2,'es-cursos')}${big('Guías de Práctica Clínica','Las de tus rotaciones, con su sitio oficial','doc','estudio-5',3,'es-guias')}${big('Electrocardiograma','Curso, atlas y casos clínicos','electrocardiograma','electrocardiograma',4,'es-ecg')}</div>
   <p class="lbl rise" style="--i:9">Próximamente</p><div class="gx-prox" data-tut="es-prox">${[3,4,6,7].map((k,i)=>`<a class="gx-px glass rise" style="--i:${i+10}" href="#estudio-${k}"><span class="ic">${icon(PROX[k][2],20)}</span><b>${PROX[k][0]}</b><small>${PROX[k][1]}</small><em>Próximamente</em></a>`).join('')}</div></div>`};
const vProx=(el,k)=>{const p=PROX[k];el.style.cssText='--c:#8668ff';el.innerHTML=`<div class="cx"><nav class="crumbs rise" aria-label="Ruta"><a href="#inicio">Inicio</a><span>›</span><a href="#estudio">Estudio</a><span>›</span><b>${p[0]}</b></nav><div class="phead" id="phead"><div><h1 class="rise" style="--i:1">${p[0]}</h1><p class="lead rise" style="--i:2">${p[1]}</p></div></div>
  <div class="gx-vacio glass rise" style="--i:3">${icon(p[2],40)}<b>Llega en una próxima actualización</b><p>Mientras tanto, practica con las preguntas de cada tema en Mis materias y con el módulo Electrocardiograma.</p><div class="cx-row" style="justify-content:center"><a class="cxb" href="#estudio-1">Ir a Mis materias</a></div></div></div>`};

/* ---------- rutas propias ---------- */
const owns=h=>h==='notas'||h.startsWith('notas-')||h==='estudio'||/^estudio-[3467](-|$)/.test(h);
const show=(h,el)=>{try{if(h==='estudio')return vEstudio(el);const m=/^estudio-([3467])/.exec(h);if(m)return vProx(el,+m[1]);return vNotas(el,h.split('-')[1])}catch(e){console.error(e);logErr(e.message,'gechien.show');el.innerHTML=`<div class="cx"><h1>Algo salió mal</h1><p class="lead">${esc(e.message)}</p></div>`}};

/* ---------- inicio: widget, módulos con información viva y tarjetas ---------- */
const hace=ts=>{if(!ts)return'';const m=Math.round((Date.now()-ts)/6e4);return m<1?'Hace un momento':m<60?`Hace ${m} min`:m<1440?`Hace ${Math.round(m/60)} h`:`Hace ${Math.round(m/1440)} d`};
const fechaL=d=>cap(d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}));
const relojSVG=()=>`<svg class="hw-an" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="37" fill="var(--solid)" stroke="var(--line)"/>${Array.from({length:12},(_,i)=>{const a=i*30*Math.PI/180,r1=i%3?31:28;return `<line x1="${40+Math.sin(a)*r1}" y1="${40-Math.cos(a)*r1}" x2="${40+Math.sin(a)*34}" y2="${40-Math.cos(a)*34}" stroke="var(--ink2)" stroke-width="${i%3?1.5:2.6}" stroke-linecap="round"/>`}).join('')}<line id="hwH" x1="40" y1="40" x2="40" y2="21" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><line id="hwM" x1="40" y1="40" x2="40" y2="12" stroke="var(--ink)" stroke-width="2.8" stroke-linecap="round"/><line id="hwS" x1="40" y1="46" x2="40" y2="10" stroke="var(--blue)" stroke-width="1.4" stroke-linecap="round"/><circle cx="40" cy="40" r="2.6" fill="var(--blue)"/></svg>`;
let wxSig='';
const widget=(forzar)=>{const w=$('#hwid');if(!w)return;const an=store.get('gche2-reloj','digital')==='analogico',x=window.PX&&PX.wxResumen?PX.wxResumen():null,d=new Date();
  const sig=[an,x&&(x.temp+'|'+x.city+'|'+x.off+'|'+x.carga),d.toDateString(),G.h12()].join('/');if(!forzar&&sig===wxSig&&w.firstChild)return;wxSig=sig;
  w.innerHTML=`<button class="hw glass" id="hwB" data-tut="widget" aria-label="Hora, fecha y clima. Toca para ver el calendario y el pronóstico">
   <span class="hw-l">${an?relojSVG():''}<span class="hw-tx"><b class="hw-t" id="hwT">${esc(G.hm(d))}</b><small>${esc(fechaL(d))}</small></span></span>
   <span class="hw-r">${x?(x.off?`${x.ico}<small>Activar clima</small>`:x.carga?`${x.ico}<small>Clima…</small>`:`${x.ico}<span><b>${x.temp}°</b><small>${esc(x.city||x.txt)}</small></span>`):''}</span></button>`;
  $('#hwB').onclick=()=>{vib();G.need('base').then(()=>window.PX&&PX.hoySheet())};tick()};
const tick=()=>{const t=$('#hwT');if(t)t.textContent=G.hm();const hH=$('#hwH');if(hH){const d=new Date(),s=d.getSeconds(),m=d.getMinutes()+s/60,h=(d.getHours()%12)+m/60;hH.setAttribute('transform',`rotate(${h*30} 40 40)`);$('#hwM').setAttribute('transform',`rotate(${m*6} 40 40)`);$('#hwS').setAttribute('transform',`rotate(${s*6} 40 40)`)}
  const f=$('#gxFoco');if(f)focoTick()};
const racha=()=>{const A=store.get('gche2-actividad',{});let n=0;const d=new Date();if(!A[iso(d)])d.setDate(d.getDate()-1);for(let k=0;k<400;k++){if(A[iso(d)]){n++;d.setDate(d.getDate()-1)}else break}return n};
const semana=()=>{const A=store.get('gche2-actividad',{}),out=[];const d=new Date();d.setDate(d.getDate()-6);for(let k=0;k<7;k++){out.push([['D','L','M','M','J','V','S'][d.getDay()],A[iso(d)]||0,k===6]);d.setDate(d.getDate()+1)}return out};
const extras=()=>{const box=$('#hextra');if(!box)return;const c=store.get('gche2-continuar',{}),cards=[];
  const conts=[['est','Estudio','#8668ff','<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>'],['ecg','Electrocardiograma','#ff3b30','<path d="M3 12h4l2-5 3 10 3-13 2 8h4"/>']].filter(([k])=>c[k]);
  if(conts.length)cards.push(`<div class="hx2 glass rise" style="--i:10" data-tut="continuar"><h4>${icon('<path d="M8 5v14l11-7z"/>',16)}Continuar donde te quedaste</h4>${conts.map(([k,t,col,ic])=>`<a class="hx2-r" href="#${esc(c[k].h)}" data-cont="${k}" style="--c:${col}"><span class="gx-ntic">${icon(ic,16)}</span><span><b>${esc(c[k].t||t)}</b><small>${t} · ${esc(hace(c[k].ts))}</small></span>${icon(CHEV,16)}</a>`).join('')}</div>`);
  const n=racha(),S=semana(),mx=Math.max(1,...S.map(x=>x[1]));
  cards.push(`<a class="hx2 glass rise" style="--i:11" href="#estudio-0"><h4>${icon('<path d="M12 3c2 4 6 5 6 10a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 4 4 0-3 0-5 0-7z"/>',16)}Racha de estudio</h4><div class="hx2-ra"><b>${n}</b><span>${n===1?'día':'días'}${n?' seguidos':''}</span></div><div class="hx2-sem">${S.map(([l,v,hoyD])=>`<span class="${hoyD?'hoy':''}"><i style="height:${Math.round(8+v/mx*36)}px;opacity:${v?1:.25}"></i><small>${l}</small></span>`).join('')}</div></a>`);
  let tp=0;try{tp=window.KXP&&KXP.pendientes?KXP.pendientes().length:0}catch(e){}
  if(tp)cards.push(`<a class="hx2 glass rise" style="--i:12" href="#electrocardiograma-practicar-tarjetas"><h4>${icon('<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v11"/>',16)}Tarjetas por repasar</h4><div class="hx2-ra"><b>${tp}</b><span>de electrocardiograma para hoy</span></div></a>`);
  try{if(window.CX&&CX.vivos&&(CX.modo==='nube'||CX.modo==='local')){const np=CX.vivos().length,u=store.get('gche2-ultresp',0),oc=store.get('gche2-resp-oculto',0);
    if(np&&(!u||Date.now()-u>7*864e5)&&Date.now()-oc>7*864e5)cards.push(`<div class="hx2 glass rise hx2-warn" style="--i:13"><h4>${icon('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',16)}Respalda tus pacientes</h4><p>${u?'Tu último respaldo tiene más de una semana.':'Aún no descargas un respaldo de tus pacientes.'}</p><div class="cx-row"><button class="cxb sm" data-gx="respaldo">Respaldar</button><button class="cxb gris sm" data-gx="respOculta">Recordar en una semana</button></div></div>`)}}catch(e){}
  box.innerHTML=`<div class="hx2g">${cards.join('')}</div>`};
const infoMods=()=>{const set=(id,t)=>{const e=document.querySelector(`[data-minfo="${id}"]`);if(e)e.textContent=t||''};
  try{if(window.CX){if(CX.modo==='login')set('consultas','Inicia sesión para ver tus pacientes');else if(CX.modo==='nube'||CX.modo==='local'){const hoy=iso(new Date()),n=CX.col('citas').filter(c=>c.fecha===hoy&&c.estado!=='cancelada').length;set('consultas',n?`${n} ${n===1?'cita':'citas'} hoy`:'Sin citas hoy')}}}catch(e){}
  try{if(window.MXD)set('medicamentos',`${Object.keys(MXD.FICHAS||{}).length} fichas verificadas`)}catch(e){}
  try{let s=null;if(window.EX&&EX.siguiente)s=EX.siguiente();const L=Object.keys(window.SXTEMAS||{}).length;set('estudio',s?`Sigue: ${s.titulo}`:L?`${L} temas listos`:'')}catch(e){}
  try{if(window.KX&&KX.progreso){const p=KX.progreso();set('electrocardiograma',`Avance del curso: ${Math.round(p.pct||0)} %`)}}catch(e){}
  try{if(window.HXD)set('herramientas',`${HXD.T.length} escalas y calculadoras`)}catch(e){}};
const inicio=()=>{widget(true);extras();infoMods();if(EDIT)editMods(true,true)};
addEventListener('gx-cargado',e=>{if(e.detail==='base')G.renderPanel();if($('#v-home').classList.contains('on')){infoMods();extras();widget()}});
setInterval(()=>{if($('#v-home').classList.contains('on')&&!document.hidden){infoMods();widget()}},30000);

/* ---------- módulos editables: arrastrar o mover con flechas ---------- */
let EDIT=false,DR=null;
const guardaOrden=ids=>{G.ORDER.splice(0,G.ORDER.length,...ids);store.set('gche2-orden',ids);G.renderNav()};
const flip=(fn)=>{const cs=$$('#mods .mod'),r0=new Map(cs.map(c=>[c.dataset.mod,c.getBoundingClientRect()]));fn();
  $$('#mods .mod').forEach(c=>{const a=r0.get(c.dataset.mod),b=c.getBoundingClientRect();if(!a)return;const dx=a.left-b.left,dy=a.top-b.top;if(!dx&&!dy)return;c.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:reduced?1:380,easing:'cubic-bezier(.2,.8,.2,1)'})})};
const reordena=ids=>{flip(()=>{const box=$('#mods');ids.forEach(id=>{const c=box.querySelector(`[data-mod="${id}"]`);if(c)box.appendChild(c)})});guardaOrden(ids)};
const mover=(id,d)=>{const ids=G.ORDER.slice(),i=ids.indexOf(id),j=i+d;if(i<0||j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];vib();reordena(ids)};
const editMods=(on,silencio)=>{EDIT=on;const box=$('#mods'),b=$('#mEdit');if(!box)return;box.classList.toggle('medit',on);if(b)b.textContent=on?'Listo':'Editar';
  $$('#mods .mod').forEach(c=>{c.classList.remove('rise');c.style.opacity='';if(on&&!c.querySelector('.marr'))c.insertAdjacentHTML('beforeend',`<span class="marr"><button data-mmv="-1" aria-label="Mover antes">${icon('<path d="M15 5l-7 7 7 7"/>',18)}</button><button data-mmv="1" aria-label="Mover después">${icon(CHEV,18)}</button></span>`)});
  let rs=$('#mReset');if(on&&!rs){$('.mhead').insertAdjacentHTML('beforeend','<button class="ed" id="mReset">Restablecer</button>');rs=$('#mReset');rs.onclick=()=>{vib();reordena(G.ORDER0.slice())}}else if(!on&&rs)rs.remove();
  if(!silencio){vib();if(on)toast('Arrastra los módulos o usa las flechas')}};
document.addEventListener('click',e=>{if(e.target.closest('#mEdit')){editMods(!EDIT)}});
addEventListener('click',e=>{if(!EDIT)return;const c=e.target.closest('#mods .mod');if(!c)return;e.preventDefault();e.stopPropagation();const mv=e.target.closest('[data-mmv]');if(mv)mover(c.dataset.mod,+mv.dataset.mmv)},true);
addEventListener('pointerdown',e=>{if(!EDIT)return;const c=e.target.closest('#mods .mod');if(!c||e.target.closest('[data-mmv]'))return;e.stopPropagation();
  DR={c,id:c.dataset.mod,x:e.clientX,y:e.clientY,on:false,rs:$$('#mods .mod').map(m=>({id:m.dataset.mod,r:m.getBoundingClientRect()})),t:null};try{c.setPointerCapture(e.pointerId)}catch(x){}},true);
addEventListener('pointermove',e=>{if(!DR)return;const dx=e.clientX-DR.x,dy=e.clientY-DR.y;if(!DR.on){if(Math.hypot(dx,dy)<6)return;DR.on=true;DR.c.classList.add('arrastra');vib()}
  DR.c.style.transform=`translate(${dx}px,${dy}px) scale(1.05)`;let best=null,bd=1e9;DR.rs.forEach(o=>{if(o.id===DR.id)return;const cx=o.r.left+o.r.width/2,cy=o.r.top+o.r.height/2,d=Math.hypot(cx-e.clientX,cy-e.clientY);if(d<bd&&d<Math.max(o.r.width,o.r.height)*.7){bd=d;best=o.id}});
  if(best!==DR.t){$$('#mods .mod').forEach(m=>m.classList.toggle('blanco',m.dataset.mod===best));DR.t=best}},true);
const finDR=()=>{if(!DR)return;const d=DR;DR=null;d.c.classList.remove('arrastra');d.c.style.transform='';$$('#mods .mod').forEach(m=>m.classList.remove('blanco'));
  if(d.on&&d.t){const ids=G.ORDER.filter(x=>x!==d.id),j=ids.indexOf(d.t),i0=G.ORDER.indexOf(d.id),i1=G.ORDER.indexOf(d.t);ids.splice(i0<i1?j+1:j,0,d.id);vib('ok');reordena(ids)}};
addEventListener('pointerup',finDR,true);addEventListener('pointercancel',()=>{if(!DR)return;DR.t=null;finDR()},true);
addEventListener('hashchange',()=>{if(EDIT)editMods(false,true)});

/* ---------- Continuar donde te quedaste: se guarda el punto exacto ---------- */
const kindDe=h=>/^estudio-1-\d+-\d+-\d+$/.test(h)?'est':/^electrocardiograma-./.test(h)?'ecg':null;
let pend=null,sT=0;
const guardaPos=()=>{const h=location.hash.slice(1),k=kindDe(h);if(!k)return;const c=store.get('gche2-continuar',{}),t=document.querySelector('#v-page h1');c[k]={h,y:Math.round(scrollY),t:t?t.textContent.trim().slice(0,90):'',ts:Date.now()};store.set('gche2-continuar',c)};
addEventListener('scroll',()=>{const n=Date.now();if(n-sT>700){sT=n;setTimeout(guardaPos,720)}},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest('[data-cont]');if(!a)return;const c=store.get('gche2-continuar',{})[a.dataset.cont];if(c)pend={h:c.h,y:c.y}},true);

/* ---------- después de cada cambio de pantalla ---------- */
const trasRuta=h=>{h=h||'inicio';
  if(pend&&pend.h===h){const y=pend.y;pend=null;setTimeout(()=>scrollTo({top:y,behavior:reduced?'auto':'smooth'}),520)}
  if(kindDe(h))setTimeout(guardaPos,900);
  if(!arrancado)return;const k=tutKey(h);
  if(k&&!store.get('gche2-tuto-'+k,0))setTimeout(()=>{if((location.hash.slice(1)||'inicio')===h&&!$('#scrim').classList.contains('on')&&!TU)tutorial(h)},k==='inicio'?500:1100)};

/* ---------- sincronización y conexión ---------- */
const estado=()=>{if(!navigator.onLine)return['off','Sin internet','Todo lo que captures se guarda en este dispositivo y se sube solo cuando vuelva la conexión.'];
  if(!window.CX)return['up','Cargando','Conectando con tu cuenta…'];
  const m=CX.modo;if(m==='nube')return CX.pendiente?['up','Subiendo cambios','Hay cambios guardados en este dispositivo que se están subiendo a tu cuenta.']:['ok','Todo guardado en tu cuenta','Tus pacientes y tu progreso están guardados en tu cuenta de Google y se ven en tus otros dispositivos.'];
  if(m==='local')return['local','Modo de prueba','Los datos se guardan solo en este dispositivo. No captures pacientes reales en este modo.'];
  if(m==='login')return['login','Sin iniciar sesión','Inicia sesión con tu cuenta de Google en Consultas para guardar tus pacientes en la nube.'];
  if(m==='error')return['off','No se pudo conectar','Abre la app con internet una vez para conectar con tu cuenta.'];return['up','Conectando','Conectando con tu cuenta…']};
let stPrev='';
const syncPinta=()=>{const b=$('#bSync');if(!b)return;const [k,t]=estado();if(k!==stPrev){b.dataset.st=k;b.setAttribute('aria-label','Sincronización: '+t);b.title=t;stPrev=k}};
setInterval(syncPinta,2000);addEventListener('gx-cargado',syncPinta);
const syncSheet=()=>{const [k,t,d]=estado();const cls={ok:'#03aa49',up:'#0071e3',off:'#ff9f0a',local:'#8e8e93',login:'#8e8e93'}[k];
  openSheet('Sincronización',`<div class="gxz gx-sync"><span class="gx-syi" style="--c:${cls}">${icon('<path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.5 4.5 0 0 0 7 18z"/>',34)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p>${window.CX&&CX.modo==='nube'&&window.NUBE&&NUBE.user?`<p class="hint">Cuenta: ${esc(NUBE.user.correo||'')}</p>`:''}
   <div class="cx-row" style="justify-content:center">${k==='login'?'<button class="cxb" data-gx="irConsultas">Iniciar sesión</button>':''}<button class="cxb gris" data-gx="respaldo">Respaldo de pacientes</button></div></div>`)};
let offB=null;
const red=()=>{const on=navigator.onLine;if(!offB){offB=document.createElement('div');offB.className='gx-off';offB.setAttribute('role','status');offB.innerHTML=`${icon('<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01M3 3l18 18"/>',16)}<span>Sin internet. Todo se guarda y se sube después.</span>`;document.body.appendChild(offB)}
  offB.classList.toggle('on',!on);syncPinta()};
addEventListener('offline',red);addEventListener('online',()=>{red();toast('Conexión restablecida')});setTimeout(red,1500);

/* ---------- reportar un problema ---------- */
const reporte=()=>{const L=store.get(ERRK,[]);
  const txt=()=>[`GECHIEN versión ${G.VER}`,`Fecha: ${new Date().toLocaleString('es-MX')}`,`Pantalla: ${innerWidth} por ${innerHeight} · ${navigator.userAgent}`,`Conexión: ${navigator.onLine?'con internet':'sin internet'} · ${window.CX?CX.modo:'sin cargar'}`,'',L.length?'Errores registrados:':'Sin errores registrados.',...L.map(e=>`- ${new Date(e.ts).toLocaleString('es-MX')} · ${e.m} (${e.src}) en ${e.h||'inicio'} · v${e.v}`)].join('\n');
  openSheet('Reportar un problema',`<div class="gxz"><p>La app guarda aquí, solo en este dispositivo, los errores que ocurren (sin datos de pacientes). Copia el reporte y pégalo en tu conversación con Claude para corregirlo.</p>
   <div class="gx-rep">${L.length?L.slice(0,6).map(e=>`<div><b>${esc(e.m)}</b><small>${esc(new Date(e.ts).toLocaleString('es-MX',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))} · ${esc(e.src)} · ${esc(e.h||'inicio')}</small></div>`).join(''):'<p class="hint">No hay errores registrados. Si algo se ve mal, copia el reporte igualmente y describe lo que pasó.</p>'}</div>
   <div class="cx-row"><button class="cxb" id="repC">Copiar reporte</button>${L.length?'<button class="cxb gris" id="repB">Borrar registro</button>':''}</div></div>`);
  $('#repC').onclick=async()=>{try{await navigator.clipboard.writeText(txt());vib('ok');toast('Reporte copiado')}catch(e){const t=document.createElement('textarea');t.value=txt();document.body.appendChild(t);t.select();try{document.execCommand('copy');toast('Reporte copiado')}catch(x){toast('No se pudo copiar')}t.remove()}};
  const rb=$('#repB');if(rb)rb.onclick=()=>{store.set(ERRK,[]);toast('Registro borrado');reporte()}};

/* ---------- Modo Enfoque ---------- */
const ENF='gche2-enfoque';let enfMin=25,ultMin=0;
const focoTick=()=>{const e=store.get(ENF,null),f=$('#gxFoco');if(!e||!f)return;const r=e.fin-Date.now();
  if(r<=0){terminaFoco(true);return}const mm=Math.floor(r/6e4),ss=Math.floor(r/1e3)%60;f.querySelector('b').textContent=`${mm}:${String(ss).padStart(2,'0')}`;
  const m=Math.floor((Date.now()-e.ini)/6e4);if(m>ultMin){ultMin=m;const A=store.get('gche2-actividad',{}),k=iso(new Date());A[k]=(A[k]||0)+1;store.set('gche2-actividad',A)}};
const pintaFoco=()=>{const e=store.get(ENF,null);let f=$('#gxFoco');if(!e||e.fin<=Date.now()){if(f)f.remove();root.classList.remove('enfoque');return}
  root.classList.add('enfoque');if(!f){f=document.createElement('button');f.id='gxFoco';f.className='gx-foco';f.innerHTML=`${icon('target',16)}<span>Enfoque${e.que?' · '+esc(e.que):''}</span><b>--:--</b>`;f.onclick=()=>enfoque();document.body.appendChild(f)}ultMin=Math.floor((Date.now()-e.ini)/6e4);focoTick()};
const terminaFoco=(fin)=>{const e=store.get(ENF,null);store.set(ENF,null);pintaFoco();if(fin&&e){vib('ok');toast(`Terminaste tu sesión de enfoque: ${Math.round((e.fin-e.ini)/6e4)} minutos`)}};
const enfoque=()=>{const e=store.get(ENF,null);
  if(e&&e.fin>Date.now()){openSheet('Modo Enfoque',`<div class="gxz"><p>Llevas ${Math.round((Date.now()-e.ini)/6e4)} minutos${e.que?' de '+esc(e.que):''}. Quedan ${Math.ceil((e.fin-Date.now())/6e4)} minutos.</p><div class="cx-row"><button class="cxb red" id="enfFin">Terminar ahora</button></div></div>`);$('#enfFin').onclick=()=>{closeSheet();terminaFoco(true)};return}
  openSheet('Modo Enfoque',`<div class="gxz"><p>Oculta el botón de acciones y la campana mientras estudias, y cada minuto suma a tu racha de estudio.</p><p class="gx-lab">Duración</p><div class="chips" style="margin-top:6px">${[25,45,60,90].map(m=>`<button class="chip${m===enfMin?' on':''}" data-enm="${m}">${m} minutos</button>`).join('')}</div>
   <label class="gx-lab" for="enQ">¿Qué vas a estudiar? (opcional)</label><input class="gx-in" id="enQ" autocomplete="off" placeholder="Por ejemplo: Cardiología"><div class="cx-row"><button class="cxb" id="enfIni">Empezar</button></div></div>`);
  $('#sBody').querySelectorAll('[data-enm]').forEach(b=>b.onclick=()=>{enfMin=+b.dataset.enm;$$('[data-enm]').forEach(x=>x.classList.toggle('on',x===b));vib()});
  $('#enfIni').onclick=()=>{store.set(ENF,{ini:Date.now(),fin:Date.now()+enfMin*6e4,que:$('#enQ').value.trim().slice(0,40)});closeSheet();vib('ok');pintaFoco();toast('Modo Enfoque activado')}};
setTimeout(pintaFoco,800);

/* ---------- búsqueda universal: acciones, temas y notas ---------- */
const ACC=[['Nueva consulta','consultas-1','nueva consulta paciente nuevo expediente historia clinica','personplus'],['Consulta rápida','consultas-3','consulta rapida nota soap','bolt'],['Agenda y calendario de citas','consultas-0','agenda citas calendario','cal'],['Calculadora de dosis','medicamentos-calc','calculadora dosis peso pediatrica','calc'],['Comparar medicamentos','medicamentos-cmp','comparar comparador medicamentos','cmp'],['Receta','medicamentos-rx','receta recetar imprimir','rx'],['Nota rápida','f:nota','nota rapida apunte escribir','note'],['Mis notas','notas','notas mis notas apuntes','note'],['Modo Enfoque','f:enfoque','enfoque concentracion estudiar pomodoro temporizador','target'],['Cambiar modo claro u oscuro','f:tema','modo oscuro claro tema noche','moon'],['Vacunas: esquema y atrasados','herramientas-vacunas','vacunas esquema vacunacion','shield'],['Calendario de estudio','estudio-0','calendario estudio clases guardias horario','cal'],['Mis materias','estudio-1','materias temas enarm estudiar','books'],['Respaldar pacientes','f:respaldo','respaldo respaldar copia seguridad','folder'],['Perfil y ajustes','f:ajustes','ajustes configuracion perfil preferencias','person'],['Reportar un problema','f:reporte','error falla problema reportar','quest'],['Tutorial de esta pantalla','f:tuto','tutorial ayuda como usar','quest']];
const fila=(t,s,ic,c,attr)=>`<button ${attr} style="--c:${c}"><i></i><span><b style="font-size:15px">${esc(t)}</b><small>${esc(s)}</small></span>${icon(ic,18)}</button>`;
const buscar=(n,pos)=>{if(!n||n.length<2)return'';
  if(pos==='top'){const r=ACC.filter(([t,,k])=>norm(t+' '+k).split(/\s+/).some(w=>w.startsWith(n))||norm(t).includes(n)).slice(0,4);return r.length?`<p class="slabel" style="margin:14px 0 0">Acciones</p><div class="nlist">${r.map(([t,h,,ic])=>fila(t,'Acción',ic,'#0071e3',h.startsWith('f:')?`data-gxa="${h.slice(2)}"`:`data-h="${h}"`)).join('')}</div>`:''}
  let out='';
  try{const A=window.SXDATA,T=window.SXTEMAS||{};if(A){const r=[];A.forEach(([a,ms],i)=>ms.forEach((m,j)=>{m[2].forEach((t,k)=>{if(r.length<6&&norm(t[0]+' '+m[0]).includes(n)){const L=T[`${slug(m[0])}-${k+1}`];r.push(fila(L?L.titulo:t[0],`${m[0]} · ${L?'Listo para estudiar':'Tema del temario'}`,'books','#8668ff',`data-h="estudio-1-${i}-${j}-${k}"`))}})}));if(r.length)out+=`<p class="slabel" style="margin:14px 0 0">Temas de estudio</p><div class="nlist">${r.join('')}</div>`}}catch(e){}
  try{const N=todasNotas().filter(x=>norm(x.titulo+' '+x.t).includes(n)).slice(0,4);if(N.length)out+=`<p class="slabel" style="margin:14px 0 0">Notas</p><div class="nlist">${N.map(x=>fila(x.tipo==='pacientes'&&disc()?inic(x.titulo):x.titulo,String(x.t).slice(0,70),'note','#ff9f0a',x.h?`data-h="${x.h}"`:'data-gxa="notas"')).join('')}</div>`}catch(e){}
  return out};
const buscarVacio=()=>`<p class="slabel" style="margin:14px 0 0">Acciones rápidas</p><div class="chips gxz">${[['Nueva consulta','consultas-1'],['Calculadora de dosis','medicamentos-calc'],['Nota rápida','f:nota'],['Mis notas','notas'],['Modo Enfoque','f:enfoque']].map(([t,h])=>h.startsWith('f:')?`<button class="chip" data-gxa="${h.slice(2)}">${t}</button>`:`<button class="chip" data-h="${h}">${t}</button>`).join('')}</div>`;

/* ---------- acciones ---------- */
const accion=a=>{const S=G.SHEETS;switch(a){
  case 'nota':return notaRapida(null,()=>{if(location.hash==='#notas')G.route()});
  case 'notas':return go('notas');
  case 'enfoque':return enfoque();
  case 'tema':return G.toggleTheme();
  case 'respaldo':return G.need('base').then(()=>window.CX&&CX.respaldo());
  case 'respOculta':store.set('gche2-resp-oculto',Date.now());closeSheet();return extras();
  case 'ajustes':return S.me();
  case 'reporte':return reporte();
  case 'tuto':closeSheet();return setTimeout(()=>tutorial(),300);
  case 'tutos':closeSheet();return setTimeout(tutoriales,300);
  case 'novedades':return novedades(true);
  case 'aviso':return avisoSheet(true);
  case 'perfil':return perfilSheet(false);
  case 'medico':return G.need('base').then(()=>window.CX&&CX.perfil());
  case 'logo':return G.need('base').then(()=>window.CX&&CX.logoFirma());
  case 'enarm':closeSheet();return setTimeout(()=>window.PX&&PX.enarmSheet(),300);
  case 'ayuda':return S.help();
  case 'irConsultas':closeSheet();return go('consultas');
}};
/* hojas: acciones de Ajustes, formato de hora, tipo de reloj y botones de acción */
$('#sBody').addEventListener('click',e=>{
  const ax=e.target.closest('[data-gxa]');if(ax){e.stopPropagation();const a=ax.dataset.gxa;if(['nota','enfoque','reporte','ajustes','novedades','aviso','perfil','tuto','tutos'].includes(a)){accion(a)}else{closeSheet();setTimeout(()=>accion(a),280)}return}
  const g=e.target.closest('[data-gx]');if(g){e.stopPropagation();vib();accion(g.dataset.gx);return}
  const h=e.target.closest('[data-h12]');if(h){e.stopPropagation();store.set('gche2-h12',h.dataset.h12==='1');$$('[data-h12]').forEach(x=>x.classList.toggle('on',x===h));vib();G.renderPanel();widget(true);return}
  const r=e.target.closest('[data-reloj]');if(r){e.stopPropagation();store.set('gche2-reloj',r.dataset.reloj);$$('[data-reloj]').forEach(x=>x.classList.toggle('on',x===r));vib();widget(true);return}},true);
document.addEventListener('click',e=>{const b=e.target.closest('#hextra [data-gx]');if(b){vib();accion(b.dataset.gx)}});

/* ---------- hojas: agarradera y bajar con el dedo para cerrar ---------- */
{const sh=$('.sheet');if(sh&&!sh.querySelector('.grab')){sh.insertAdjacentHTML('afterbegin','<span class="grab" aria-hidden="true"></span>')}
  let y0=null,dy=0,act=false;const sc=$('#scrim');
  sh.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const enCab=e.target.closest('header,.grab');if(!enCab&&sc.scrollTop>2)return;if(!enCab&&!e.target.closest('h4,.grab'))return;y0=e.clientY;dy=0;act=false},{passive:true});
  addEventListener('pointermove',e=>{if(y0===null)return;dy=e.clientY-y0;if(!act&&dy>8){act=true;sh.style.transition='none'}if(act)sh.style.transform=`translateY(${Math.max(0,dy)}px)`},{passive:true});
  const fin=()=>{if(y0===null)return;y0=null;sh.style.transition='';if(act&&dy>110){vib();sh.style.transform=`translateY(${innerHeight}px)`;setTimeout(()=>{closeSheet();sh.style.transform=''},220)}else sh.style.transform='';act=false};
  addEventListener('pointerup',fin);addEventListener('pointercancel',fin)}

/* ---------- datos del perfil que llegan de la cuenta ---------- */
addEventListener('gx-cargado',()=>{setTimeout(adoptaPerfil,1500)});
{let n=0;const iv=setInterval(()=>{adoptaPerfil();if(++n>15||perfil())clearInterval(iv)},3000)}
G.setGreet();

window.GX={owns,show,arranque,tutorial,tutoriales,novedades,avisoSheet,perfilSheet,syncSheet,accion,buscar,buscarVacio,inicio,infoMods,tick,trasRuta,widget,notaRapida,enfoque,reporte};
})();
