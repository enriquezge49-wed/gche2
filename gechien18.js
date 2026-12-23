/* GECHIEN 1.18.0: frase del día, panel Hoy compacto, barra deslizante en las pestañas, animación al eliminar y acceso a la app EKG */
(()=>{
const G=window.G,{$,$$,icon,store,vib,openSheet,closeSheet,esc}=G;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||store.get('gche2-anim',true)===false;

/* ---------- frases del día: solo frases reales con autor y obra verificados ----------
   Las de autores en otro idioma son traducción propia al español del pasaje citado. */
const MED='Médicos célebres',EST='Motivación para el estudio',VID='Reflexiones de vida';
const FRASES=[
 [MED,'La vida es breve; el arte, largo; la ocasión, fugaz; la experiencia, engañosa; el juicio, difícil.','Hipócrates, Aforismos, sección I, 1'],
 [EST,'Mientras se aplaza, la vida pasa.','Séneca, Cartas a Lucilio, carta 1'],
 [VID,'Una vida sin examen no merece ser vivida.','Sócrates, en la Apología de Platón, 38a'],
 [MED,'Estudiar los fenómenos de la enfermedad sin libros es navegar un mar sin carta; estudiar los libros sin pacientes es no salir al mar.','William Osler, «Books and Men», 1901'],
 [EST,'Todo hombre puede ser, si se lo propone, escultor de su propio cerebro.','Santiago Ramón y Cajal, Reglas y consejos sobre investigación científica, 1897'],
 [VID,'El alma se tiñe del color de sus pensamientos.','Marco Aurelio, Meditaciones, libro V, 16'],
 [MED,'La medicina es una ciencia de la incertidumbre y un arte de la probabilidad.','William Osler, en Aforismos de su enseñanza junto a la cama, de W. B. Bean, 1950'],
 [EST,'No es que tengamos poco tiempo, sino que perdemos mucho.','Séneca, Sobre la brevedad de la vida, 1'],
 [VID,'Nadie se baña dos veces en el mismo río.','Heráclito, fragmento citado por Platón en el Crátilo, 402a'],
 [MED,'Practica dos cosas en las enfermedades: ayudar o, al menos, no dañar.','Hipócrates, Epidemias, libro I, 11'],
 [EST,'Las raíces de la educación son amargas, pero sus frutos son dulces.','Aristóteles, según Diógenes Laercio, Vidas de los filósofos, libro V, 18'],
 [VID,'Yo soy yo y mi circunstancia, y si no la salvo a ella no me salvo yo.','José Ortega y Gasset, Meditaciones del Quijote, 1914'],
 [MED,'En el campo de la observación, el azar solo favorece a los espíritus preparados.','Louis Pasteur, discurso en la Facultad de Ciencias de Lille, 1854'],
 [EST,'La mente no es un vaso que haya que llenar, sino una leña que hay que encender.','Plutarco, Sobre cómo se debe escuchar, 18'],
 [VID,'De las cosas, unas dependen de nosotros y otras no.','Epicteto, Enquiridión, 1'],
 [MED,'El médico que solo sabe medicina, ni medicina sabe.','José de Letamendi, catedrático de Patología General en Madrid, siglo XIX'],
 [EST,'Aprender sin pensar es inútil; pensar sin aprender es peligroso.','Confucio, Analectas, 2.15'],
 [VID,'No nos perturban las cosas, sino las opiniones que tenemos de ellas.','Epicteto, Enquiridión, 5'],
 [MED,'La práctica de la medicina es un arte, no un oficio; una vocación, no un negocio; una vocación en la que tu corazón trabajará tanto como tu cabeza.','William Osler, «The Master-Word in Medicine», en Aequanimitas'],
 [EST,'La gota horada la piedra.','Ovidio, Cartas desde el Ponto, libro IV, 10'],
 [VID,'Un viaje de mil li comienza con un paso.','Lao Tsé, Tao Te Ching, 64'],
 [MED,'Todas las cosas son veneno y nada existe sin veneno; solo la dosis hace que una cosa no sea veneno.','Paracelso, Siete defensas, tercera defensa, 1538'],
 [EST,'Quien ya empezó tiene hecha la mitad: atrévete a saber.','Horacio, Epístolas, libro I, 2, 40'],
 [VID,'Lo que no quieras para ti, no lo hagas a los demás.','Confucio, Analectas, 15.24'],
 [MED,'En el médico o en el cirujano ninguna cualidad se iguala a la imperturbabilidad.','William Osler, «Aequanimitas», discurso de despedida en la Universidad de Pensilvania, 1889'],
 [EST,'Lo que hay que hacer después de haberlo aprendido, lo aprendemos haciéndolo.','Aristóteles, Ética a Nicómaco, libro II, 1'],
 [VID,'Una golondrina no hace verano, ni tampoco un solo día.','Aristóteles, Ética a Nicómaco, libro I, 7'],
 [MED,'La medicina es una ciencia social, y la política no es otra cosa que medicina en gran escala.','Rudolf Virchow, Die medizinische Reform, 1848'],
 [EST,'No basta saber, hay que aplicar; no basta querer, hay que hacer.','Johann Wolfgang von Goethe, Los años de peregrinaje de Wilhelm Meister, 1829'],
 [VID,'El corazón tiene razones que la razón no conoce.','Blaise Pascal, Pensamientos, 1670'],
 [MED,'El arte es yo; la ciencia es nosotros.','Claude Bernard, Introducción al estudio de la medicina experimental, 1865'],
 [EST,'Si he visto más lejos es porque estoy sobre hombros de gigantes.','Isaac Newton, carta a Robert Hooke, 5 de febrero de 1676'],
 [VID,'Entre los individuos, como entre las naciones, el respeto al derecho ajeno es la paz.','Benito Juárez, manifiesto del 15 de julio de 1867'],
 [MED,'¿Para qué pensar? ¿Por qué no hacer el experimento?','John Hunter, carta a Edward Jenner, 2 de agosto de 1775'],
 [EST,'Lo importante es no dejar de hacerse preguntas.','Albert Einstein, entrevista en la revista Life, 2 de mayo de 1955'],
 [VID,'No hay viento favorable para el que no sabe a qué puerto se dirige.','Séneca, Cartas a Lucilio, carta 71'],
 [MED,'Puede parecer extraño enunciar como primer requisito de un hospital que no debe hacer daño a los enfermos.','Florence Nightingale, Notas sobre hospitales, 1863'],
 [EST,'El que lee mucho y anda mucho, ve mucho y sabe mucho.','Miguel de Cervantes, Don Quijote de la Mancha, segunda parte, capítulo 25'],
 [VID,'Sufrimos más en la imaginación que en la realidad.','Séneca, Cartas a Lucilio, carta 13'],
 [MED,'El secreto de la atención del paciente está en interesarse por el paciente.','Francis W. Peabody, «The Care of the Patient», JAMA, 1927'],
 [EST,'Los hombres aprenden mientras enseñan.','Séneca, Cartas a Lucilio, carta 7'],
 [VID,'Si no es correcto, no lo hagas; si no es verdad, no lo digas.','Marco Aurelio, Meditaciones, libro XII, 17'],
 [MED,'El mejor médico es también filósofo.','Galeno, título de su tratado Que el mejor médico es también filósofo'],
 [EST,'Quien está en todas partes no está en ninguna.','Séneca, Cartas a Lucilio, carta 2'],
 [VID,'La mejor manera de vengarte es no parecerte al que te hizo daño.','Marco Aurelio, Meditaciones, libro VI, 6'],
 [MED,'Aprende a ver, a oír, a sentir y a oler, y sabrás que solo con la práctica puedes volverte experto.','William Osler, citado por W. S. Thayer en «Osler the Teacher»'],
 [EST,'Si Aristóteles hubiera guisado, mucho más hubiera escrito.','Sor Juana Inés de la Cruz, Respuesta a sor Filotea de la Cruz, 1691'],
 [VID,'El universo es cambio; la vida, opinión.','Marco Aurelio, Meditaciones, libro IV, 3'],
 [MED,'No hay cuestiones agotadas, sino hombres agotados en las cuestiones.','Santiago Ramón y Cajal, Reglas y consejos sobre investigación científica, 1897'],
 [EST,'Ser culto es el único modo de ser libre.','José Martí, «Maestros ambulantes», 1884'],
 [VID,'Cada uno es artífice de su ventura.','Miguel de Cervantes, Don Quijote de la Mancha, segunda parte, capítulo 66'],
 [MED,'Donde hay amor al ser humano, hay también amor al arte de la medicina.','Hipócrates, Preceptos, 6'],
 [EST,'Saber que se sabe lo que se sabe y que no se sabe lo que no se sabe: ese es el verdadero saber.','Confucio, Analectas, 2.17'],
 [VID,'Caminante, no hay camino, se hace camino al andar.','Antonio Machado, Campos de Castilla, «Proverbios y cantares», XXIX, 1912'],
 [MED,'La palabra maestra en medicina es «trabajo».','William Osler, «The Master-Word in Medicine», 1903'],
 [EST,'La filosofía es el cultivo del alma.','Cicerón, Disputaciones tusculanas, libro II, 13'],
 [VID,'La libertad es uno de los más preciosos dones que a los hombres dieron los cielos.','Miguel de Cervantes, Don Quijote de la Mancha, segunda parte, capítulo 58'],
 [MED,'Vive en compartimentos de un solo día: el de hoy.','William Osler, «A Way of Life», Universidad de Yale, 1913'],
 [EST,'El tiempo es dinero.','Benjamin Franklin, Consejos a un joven comerciante, 1748'],
 [VID,'Sé fiel a ti mismo.','William Shakespeare, Hamlet, acto I, escena 3']
];
const diaN=(d=new Date())=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
const fraseHoy=()=>FRASES[((diaN()%FRASES.length)+FRASES.length)%FRASES.length];

/* ---------- panel Hoy compacto (como la barra izquierda de la muestra) ---------- */
const mini=()=>{const x=window.PX&&PX.wxResumen?PX.wxResumen():null,d=new Date(),f=d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'}),[c,t,a]=fraseHoy();
  const wx=!x?'':x.off?`<span class="pm-wx" data-wxon role="button" tabindex="0">${x.ico}<span><b>Clima</b><small>Toca para activar</small></span></span>`:x.carga?`<span class="pm-wx">${x.ico}<span><b>Clima…</b><small>Buscando tu ubicación</small></span></span>`:`<span class="pm-wx" data-wx role="button" tabindex="0">${x.ico}<span><b>${x.temp}°</b><small>${esc(x.txt)} · ${x.max}° / ${x.min}°</small></span></span>`;
  return `<div class="pmini"><button class="pm-t" data-hoy aria-label="Ver el día completo"><b id="pmT">${esc(G.hm(d))}</b><span>${esc(f.charAt(0).toUpperCase()+f.slice(1))}</span></button>${wx}<p class="pm-q"><span>«${esc(t)}»</span><em>${esc(a)}</em></p></div>`};

/* ---------- barra deslizante en todas las pestañas internas ---------- */
const SEG='.cxseg,.sx-tabs,.lee-tabs,.gx-ntt,.bx-f,[role="tablist"]:not([data-tut="sx-botones"])';
const POS=new Map();
const llave=el=>el.id||el.dataset.tut||(el.className||'').replace(/\b(rise|gseg)\b/g,'').trim()+'|'+location.hash.split('-').slice(0,3).join('-');
const pinta=el=>{if(el.closest('.tabs,.ptabs'))return;const bs=[...el.children].filter(c=>c.tagName==='BUTTON'||c.tagName==='A');if(bs.length<2)return;
  let ind=el.querySelector(':scope>.gsi');const k=llave(el);
  if(!ind){el.classList.add('gseg');ind=document.createElement('span');ind.className='gsi';ind.setAttribute('aria-hidden','true');el.prepend(ind);const p=POS.get(k);if(p){ind.style.transition='none';ind.style.transform=`translate(${p.l}px,${p.t}px)`;ind.style.width=p.w+'px';ind.style.height=p.h+'px';ind.offsetWidth;ind.style.transition=''}}
  const on=bs.find(b=>b.classList.contains('on')||b.getAttribute('aria-selected')==='true');
  if(!on){ind.style.opacity=0;return}
  const l=on.offsetLeft,t=on.offsetTop,w=on.offsetWidth,h=on.offsetHeight;if(!w)return;
  ind.style.opacity=1;ind.style.transform=`translate(${l}px,${t}px)`;ind.style.width=w+'px';ind.style.height=h+'px';POS.set(k,{l,t,w,h})};
let segR=0;const segTodo=()=>{if(segR)return;segR=requestAnimationFrame(()=>{segR=0;$$(SEG).forEach(pinta)})};
new MutationObserver(segTodo).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{if(e.target.closest(SEG))setTimeout(segTodo,0)},true);
addEventListener('resize',segTodo);addEventListener('hashchange',()=>setTimeout(segTodo,60));

/* ---------- animación al eliminar: «Eliminando…» y el elemento se va antes de desaparecer ---------- */
const BIN='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><g class="g18-lid"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/></g><path d="M6 7l1 13h10l1-13"/><path class="g18-hoja" d="M10 2.5h4"/><path d="M10 11v6M14 11v6"/></svg>';
let delT=null;
const eliminando=(el,fn,txt)=>{vib('warn');let t=$('#g18Del');if(!t){t=document.createElement('div');t.id='g18Del';t.className='g18-del';t.setAttribute('role','status');document.body.appendChild(t)}
  t.innerHTML=`<span class="g18-bin">${BIN}</span><b>${esc(txt||'Eliminando…')}</b><i></i>`;t.classList.remove('on');t.offsetWidth;t.classList.add('on');
  const ms=reduced?60:720;
  if(el&&el.animate&&!reduced){const r=el.getBoundingClientRect(),cs=getComputedStyle(el);el.style.overflow='hidden';el.style.pointerEvents='none';
    el.animate([{opacity:1,transform:'none',height:r.height+'px',marginTop:cs.marginTop,marginBottom:cs.marginBottom},{opacity:.35,transform:'translateX(-26px) scale(.97)',height:r.height+'px',marginTop:cs.marginTop,marginBottom:cs.marginBottom,offset:.55},{opacity:0,transform:'translateX(-40px) scale(.94)',height:'0px',marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px'}],{duration:ms,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'})}
  clearTimeout(delT);setTimeout(()=>{try{fn&&fn()}catch(e){console.error(e)}},ms);delT=setTimeout(()=>t.classList.remove('on'),ms+260)};
G.eliminando=eliminando;

/* ---------- EKG, app aparte: abre la instalada; si no está, ofrece instalarla ---------- */
const abreEKG=async()=>{vib();let inst=null;
  try{if(navigator.getInstalledRelatedApps){const L=await navigator.getInstalledRelatedApps();inst=L.some(a=>a.platform==='webapp'&&/\/ekg\//i.test(a.url||a.id||''))||null}}catch(e){}
  if(inst){window.open(G.EKGURL,'_blank','noopener');return}
  openSheet('EKG, app aparte',`<div class="cx g18-ekg"><div class="g18-ekgh"><span class="appic" style="--g1:#ff6b5e;--g2:#e0241b">${icon('electrocardiograma',30)}</span><p>Tu aplicación de electrocardiograma: curso, atlas, casos clínicos y monitor. Funciona aparte de GECHIEN.</p></div>
   <p class="hint">Si ya la tienes instalada, «Abrir EKG» la abre en su propia ventana. Para instalarla, ábrela y toca «Instalar» o, en el menú del navegador, «Instalar aplicación».</p>
   <div class="cx-row"><a class="cxb red" href="${G.EKGURL}" target="_blank" rel="noopener" data-g18x>Abrir EKG</a><a class="cxb gris" href="${G.EKGURL}" target="_blank" rel="noopener" data-g18x>Instalar EKG</a><button class="cxb gris" data-g18x>Ahora no</button></div></div>`)};
document.addEventListener('click',e=>{const a=e.target.closest('[data-ekg]');if(a){e.preventDefault();e.stopPropagation();G.closeSides&&G.closeSides();abreEKG();return}
  if(e.target.closest('[data-g18x]'))setTimeout(closeSheet,60)});

/* vista previa fuera de la app publicada: una etiqueta lo recuerda */
if(location.hostname!=='enriquezge49-wed.github.io'&&!/^gechien\.[a-z0-9-]+\.workers\.dev$/.test(location.hostname)&&!/^(localhost|127\.)/.test(location.hostname)){const v=document.createElement('div');v.className='g18-vista';v.textContent='Vista previa '+(G.VER||'')+' · no es tu app; los datos se quedan aquí';document.body.appendChild(v)}
window.GX18={FRASES,fraseHoy,mini,eliminando,abreEKG,segTodo};
})();
