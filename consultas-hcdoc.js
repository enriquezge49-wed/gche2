/* GECHIEN · Consultas: historia clínica en formato documento (desde 1.18.1).
   La app trae un borrador ya escrito en el orden del numeral 6.1 de la Norma Oficial Mexicana NOM-004-SSA3-2012,
   Del expediente clínico (Diario Oficial de la Federación, 15 de octubre de 2012), y, en la embarazada, con lo que pide
   para la primera consulta prenatal la Norma Oficial Mexicana NOM-007-SSA2-2016 (Diario Oficial de la Federación, 7 de abril de 2016).
   Marcas del borrador:
     [[texto]]  frase escrita en normal, resaltada en amarillo hasta que el médico la revise
     __         hueco por llenar
   La ficha de identificación, las alergias, los signos vitales y la somatometría se capturan como campos arriba del documento. */
(()=>{
'use strict';
const FUENTES=[
  ['Norma Oficial Mexicana NOM-004-SSA3-2012, Del expediente clínico, numeral 6.1 (Diario Oficial de la Federación, 15 de octubre de 2012)','https://www.dof.gob.mx/nota_detalle.php?codigo=5272787&fecha=15/10/2012'],
  ['Norma Oficial Mexicana NOM-007-SSA2-2016, Para la atención de la mujer durante el embarazo, parto y puerperio, y de la persona recién nacida (Diario Oficial de la Federación, 7 de abril de 2016)','https://www.dof.gob.mx/nota_detalle.php?codigo=5432289&fecha=07/04/2016']];

/* secciones: [título, tipos en que aparece ('' = todos), líneas] ; tipos: h adulto hombre, m adulto mujer, e embarazada, p pediátrico, g adulto mayor */
const SEC=[
 ['Datos de la consulta','',[
  'Tipo de interrogatorio: [[directo]]. Informante: [[el propio paciente]].',
  'Motivo de consulta, en palabras del paciente: __']],
 ['Ficha de identificación','',[
  'Estado civil: __. Escolaridad: __. Ocupación: __.',
  'Religión: __. Grupo étnico y lengua indígena: [[no se reconoce como parte de un grupo étnico; no habla lengua indígena]].',
  'Lugar de origen: __. Lugar de residencia: __. Domicilio: __.',
  'Servicio de salud con el que cuenta: __. Contacto de emergencia (nombre, parentesco y teléfono): __.']],
 ['Ficha del tutor','p',[
  'Nombre del tutor: __. Parentesco: __. Edad: __ años. Escolaridad: __. Ocupación: __. Teléfono: __.',
  'Quién lo cuida la mayor parte del día: __. Guardería o escuela y grado escolar: __.']],
 ['Cuidador y entorno','g',[
  'Cuidador principal (nombre, parentesco y teléfono): __. Vive con: __.',
  'Voluntad anticipada registrada: [[no]].']],
 ['Antecedentes heredofamiliares','',[
  '[[Interrogados y negados para diabetes mellitus, hipertensión arterial, cardiopatía isquémica, enfermedad renal crónica, cáncer, enfermedad tiroidea, enfermedad mental, epilepsia, asma y malformaciones congénitas.]]',
  'Padre: __. Madre: __. Hermanos: __.']],
 ['Antecedentes perinatales','p',[
  'Producto de la gesta número __, de un embarazo [[normoevolutivo]] con control prenatal de __ consultas.',
  'Nacimiento a las __ semanas de gestación, por vía __, en __. Peso al nacer: __ gramos. Talla al nacer: __ centímetros. Apgar: __ al minuto y __ a los 5 minutos.',
  'Complicaciones al nacer: [[negadas]]. Tamiz metabólico neonatal: __. Tamiz auditivo: __. Tamiz cardiaco: __.']],
 ['Alimentación','p',[
  'Lactancia materna: __ (exclusiva hasta los __ meses). Inicio de la alimentación complementaria a los __ meses.',
  'Alimentación actual: __.']],
 ['Desarrollo psicomotor e inmunizaciones','p',[
  'Desarrollo: [[adquiere los hitos esperados para su edad]]. Prueba de Evaluación del Desarrollo Infantil, si se aplicó: __.',
  'Inmunizaciones: __ (verificadas en la Cartilla Nacional de Salud: __).']],
 ['Antecedentes personales no patológicos','',[
  'Vivienda __, de __, con [[agua potable, drenaje y electricidad]]; habitan __ personas. Convivencia con animales: [[negada]].',
  'Higiene: [[baño y cambio de ropa diarios; cepillado dental tres veces al día]]. Alimentación: __. Actividad física: __.',
  'Tabaquismo: [[negado]]. Consumo de alcohol: [[negado]]. Consumo de otras sustancias: [[negado]].',
  'Inmunizaciones: __ (verificadas en la Cartilla Nacional de Salud: __).']],
 ['Antecedentes personales patológicos','',[
  'Enfermedades crónicas: [[negadas]]. Medicamentos que toma actualmente: [[ninguno]].',
  'Quirúrgicos: [[negados]]. Traumáticos: [[negados]]. Transfusionales: [[negados]]. Hospitalizaciones previas: [[negadas]].',
  'Enfermedades infecciosas y exantemáticas: [[negadas]].']],
 ['Antecedentes ginecoobstétricos','me',[
  'Menarca a los __ años. Ritmo menstrual: [[regular]], cada __ días, con duración de __ días. Fecha de última menstruación: __.',
  'Inicio de vida sexual a los __ años. Gestas: __. Partos: __. Cesáreas: __. Abortos: __. Embarazos ectópicos: __.',
  'Método de planificación familiar: __. Última citología cervical: __, con resultado __.',
  'Última exploración o estudio de mama: __.']],
 ['Embarazo actual','e',[
  'Fecha de última menstruación: __ (confiable: __). Semanas de gestación y fecha probable de parto: se calculan arriba con la fecha capturada.',
  'Consultas prenatales previas: __. Ultrasonido obstétrico: __.',
  'Síntomas del embarazo actual: [[niega sangrado transvaginal, salida de líquido por vagina, dolor abdominal, cefalea, alteraciones visuales, acúfenos y edema]]. Movimientos fetales: __.',
  'Suplementos: __. Vacunas aplicadas en este embarazo: __.',
  'Estudios prenatales: grupo sanguíneo y factor Rh __; biometría hemática __; glucosa __; examen general de orina __; prueba de virus de la inmunodeficiencia humana __; prueba de sífilis __.']],
 ['Antecedentes andrológicos','h',[
  'Inicio de vida sexual a los __ años. Método de planificación familiar: __.',
  'Síntomas urinarios bajos: [[negados]]. Antígeno prostático específico, si corresponde por edad y riesgo: __.']],
 ['Padecimiento actual','',[
  'Inicia hace __ (fecha de inicio: __), de forma __, con __.',
  'Evolución: __.',
  'Tratamientos recibidos: __. Estado actual: __.']],
 ['Interrogatorio por aparatos y sistemas','',[
  'Síntomas generales: [[niega fiebre, astenia, adinamia y pérdida de peso]].',
  'Cardiovascular: [[niega dolor torácico, palpitaciones, disnea, ortopnea y edema]].',
  'Respiratorio: [[niega tos, expectoración, disnea y sibilancias]].',
  'Digestivo: [[niega náusea, vómito, dolor abdominal, diarrea, estreñimiento, sangrado digestivo e ictericia]].',
  'Renal y urinario: [[niega disuria, polaquiuria, nicturia, hematuria e incontinencia]].',
  'Endocrino: [[niega poliuria, polidipsia, polifagia e intolerancia al frío o al calor]].',
  'Hematológico y linfático: [[niega palidez, sangrados anormales, equimosis y crecimientos ganglionares]].',
  'Musculoesquelético: [[niega artralgias, mialgias, rigidez y limitación funcional]].',
  'Nervioso: [[niega cefalea, mareo, convulsiones y pérdida de fuerza o de sensibilidad]].',
  'Psíquico: [[niega tristeza persistente, ansiedad, alteraciones del sueño e ideas de muerte]].',
  'Piel y anexos: [[niega lesiones, prurito, cambios de coloración y caída de cabello]].',
  'Órganos de los sentidos: [[niega disminución de la agudeza visual o auditiva, acúfenos y epistaxis]].',
  {m:'Genital: [[niega flujo vaginal anormal, sangrado transvaginal anormal y dolor pélvico]].',
   e:'Genital: [[niega flujo vaginal anormal y prurito vulvar]].',
   h:'Genital: [[niega secreción uretral, dolor testicular y lesiones genitales]].'}]],
 ['Exploración física','',[
  '@sv',
  'Habitus exterior: [[persona de edad aparente igual a la cronológica, consciente, orientada en tiempo, lugar y persona, cooperadora, con facies no característica, constitución mesomórfica, actitud libremente escogida, marcha sin alteraciones y adecuada coloración e hidratación de piel y mucosas]].',
  {p:'Cabeza: [[normocéfalo, fontanela anterior normotensa si aún no cierra; pupilas isocóricas y normorreflécticas; conductos auditivos y membranas timpánicas sin alteraciones; mucosa oral hidratada; faringe sin hiperemia]].',
   '':'Cabeza: [[normocéfalo, sin hundimientos ni exostosis; pupilas isocóricas y normorreflécticas; narinas permeables; mucosa oral hidratada; faringe sin hiperemia]].'},
  'Cuello: [[cilíndrico, tráquea central, sin adenomegalias, tiroides no palpable, pulsos carotídeos presentes y simétricos]].',
  'Tórax: [[con movimientos de amplexión y amplexación simétricos; murmullo vesicular presente, sin estertores ni sibilancias; ruidos cardiacos rítmicos, de buena intensidad, sin soplos]].',
  {m:'Mamas: [[simétricas, sin masas, retracciones ni secreción por el pezón; axilas sin adenomegalias]].',
   e:'Mamas: [[simétricas, con cambios propios del embarazo, sin masas ni secreción anormal]].'},
  {e:'Abdomen: [[globoso a expensas de útero gestante, no doloroso a la palpación]]. Fondo uterino: __ centímetros. Frecuencia cardiaca fetal: __ latidos por minuto. Situación, presentación y posición (después de las 28 semanas): __.',
   '':'Abdomen: [[plano, blando, depresible, no doloroso a la palpación, sin visceromegalias, con peristalsis presente]].'},
  'Genitales: __ (si se difiere la exploración, anota el motivo).',
  'Extremidades: [[íntegras, simétricas, sin edema, con pulsos periféricos presentes y llenado capilar menor de 2 segundos]].',
  'Neurológico: [[consciente, orientado, con funciones mentales superiores conservadas; pares craneales sin alteraciones; fuerza muscular 5 de 5 y sensibilidad conservada en las cuatro extremidades; reflejos osteotendinosos normales; sin signos meníngeos]].',
  'Piel: [[sin lesiones]].']],
 ['Valoración geriátrica integral','g',[
  'Funcionalidad: índice de Barthel __ puntos; escala de Lawton y Brody __ puntos.',
  'Cognición: __ (prueba aplicada y puntaje). Estado de ánimo: escala de depresión geriátrica de Yesavage __ puntos.',
  'Caídas en el último año: [[negadas]]. Estado nutricional: __. Número de medicamentos: __.',
  'Las escalas están en Herramientas.']],
 ['Resultados de estudios de laboratorio, gabinete y otros','',[
  '[[Sin estudios previos.]] __']],
 ['Diagnósticos o problemas clínicos','',[
  '1. __']],
 ['Pronóstico','',[
  'Para la vida: __. Para la función: __.']],
 ['Indicación terapéutica','',[
  '__']]
];

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const linea=t=>esc(t).replace(/\[\[(.+?)\]\]/g,'<mark class="hc-r">$1</mark>').replace(/__/g,'<span class="hc-h">___</span>');
const sexoDe=(tipo,sexo)=>tipo==='p'||tipo==='g'?(sexo==='Mujer'?'m':'h'):tipo;
/* un apartado aparece si su código incluye el tipo; en el adulto mayor también si incluye su sexo (ginecoobstétricos o andrológicos) */
const ve=(v,tipo,sx)=>!v||v.includes(tipo)||(tipo==='g'&&v.includes(sx));
const toma=(l,tipo,sx)=>typeof l==='string'?l:tipo in l?l[tipo]:tipo==='g'&&sx in l?l[sx]:'' in l?l['']:null;
/* borrador para un tipo de expediente; el sexo solo cuenta en el adulto mayor */
const plantilla=(tipo,sexo)=>{const sx=sexoDe(tipo,sexo);
  return SEC.filter(([,v])=>ve(v,tipo,sx)).map(([t,,ls],i)=>{
    const body=ls.map(l=>{if(l==='@sv')return '<div class="hc-auto" contenteditable="false" data-auto="sv"></div>';
      const x=toma(l,tipo,sx);return x==null?'':`<p>${linea(x)}</p>`}).join('');
    return `<section data-s="${i}"><h3 contenteditable="false">${esc(t)}</h3>${body}</section>`}).join('')};

/* limpieza: solo deja secciones, títulos, párrafos, listas y las dos marcas */
const OK={SECTION:1,H3:1,P:1,BR:1,B:1,STRONG:1,I:1,EM:1,U:1,UL:1,OL:1,LI:1,MARK:1,SPAN:1,DIV:1};
const limpia=html=>{const t=document.createElement('template');t.innerHTML=String(html||'');
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1||!OK[c.tagName]){if(c.nodeType===1&&c.textContent){c.replaceWith(document.createTextNode(c.textContent))}else c.remove();return}
    const keep={};if(c.tagName==='MARK'&&c.classList.contains('hc-r'))keep.class='hc-r';if(c.tagName==='SPAN'&&c.classList.contains('hc-h'))keep.class='hc-h';
    if(c.tagName==='SECTION'&&c.dataset.s!=null)keep['data-s']=c.dataset.s;if(c.tagName==='DIV'&&c.dataset.auto){keep['data-auto']=c.dataset.auto;keep.class='hc-auto';keep.contenteditable='false'}if(c.tagName==='H3')keep.contenteditable='false';
    [...c.attributes].forEach(a=>c.removeAttribute(a.name));Object.entries(keep).forEach(([k,v])=>c.setAttribute(k,v));
    if(c.tagName==='MARK'&&!keep.class||c.tagName==='SPAN'&&!keep.class){c.replaceWith(...c.childNodes);return}
    if(c.tagName==='DIV'&&!keep['data-auto']){walk(c);const p=document.createElement('p');p.append(...c.childNodes);c.replaceWith(p);return}
    walk(c)})};
  walk(t.content);return t.innerHTML};
/* lo que falta revisar: frases en amarillo y huecos */
const pendientes=root=>{const out=[];root.querySelectorAll('section').forEach(s=>{const t=(s.querySelector('h3')||{}).textContent||'';
  const r=s.querySelectorAll('mark.hc-r').length,h=s.querySelectorAll('span.hc-h').length;if(r||h)out.push({t,r,h,s})});return out};
const cuenta=html=>{const t=document.createElement('template');t.innerHTML=html||'';return t.content.querySelectorAll('mark.hc-r,span.hc-h').length};
/* versión para imprimir: sin marcas; los huecos que quedaron se ven como línea */
const impresion=(html,svHTML)=>{const t=document.createElement('template');t.innerHTML=limpia(html);
  t.content.querySelectorAll('mark.hc-r').forEach(m=>m.replaceWith(...m.childNodes));
  t.content.querySelectorAll('span.hc-h').forEach(m=>m.replaceWith(document.createTextNode('________')));
  t.content.querySelectorAll('[data-auto="sv"]').forEach(d=>{const x=document.createElement('div');x.innerHTML=svHTML||'';d.replaceWith(...x.childNodes)});
  t.content.querySelectorAll('section').forEach(s=>{s.className='ps';s.removeAttribute('data-s');s.querySelectorAll('p').forEach(p=>{p.className='pl';if(!p.textContent.trim())p.remove()})});
  t.content.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
  return t.innerHTML};
const texto=html=>{const t=document.createElement('template');t.innerHTML=html||'';t.content.querySelectorAll('h3').forEach(h=>h.textContent='\n'+h.textContent.toUpperCase()+'\n');t.content.querySelectorAll('p,li').forEach(p=>p.append('\n'));return t.content.textContent.replace(/\n{3,}/g,'\n\n').trim()};

window.HCDOC={plantilla,limpia,pendientes,cuenta,impresion,texto,FUENTES,SEC};
})();
