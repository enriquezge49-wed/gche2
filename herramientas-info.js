/* GECHIEN 1.18.1 · Herramientas: columna de información (para qué sirve, ilustración animada, cómo se interpreta).
   Ilustraciones de líneas finas en SVG; las animaciones son de CSS y se detienen con «reducir movimiento».
   Los textos de «Para qué sirve» resumen las mismas referencias que cita cada herramienta en su bibliografía. */
(()=>{
'use strict';
const S=(b,lab)=>`<svg viewBox="0 0 240 160" role="img" aria-label="${lab}" class="hxa">${b}</svg>`;
const ecg=(y,x0=20,x1=220,cls='hxa-tr')=>`<path class="${cls}" pathLength="1" d="M${x0} ${y} H${x0+50} l8 -4 6 4 h8 l5 -26 6 44 5 -18 h12 l8 -8 8 8 H${x1}"/>`;
const heart='M120 132 C70 102 52 78 56 56 C60 34 86 26 104 38 C112 43 117 50 120 56 C123 50 128 43 136 38 C154 26 180 34 184 56 C188 78 170 102 120 132 Z';
const lungs=`<path class="hxa-ln" d="M120 26 V70 M120 70 C110 74 104 80 100 88 M120 70 C130 74 136 80 140 88"/>
  <g class="hxa-breathe"><path class="hxa-fill" d="M100 52 C76 44 52 62 46 96 C42 118 50 134 70 132 C88 130 102 120 104 100 Z"/><path class="hxa-fill" d="M140 52 C164 44 188 62 194 96 C198 118 190 134 170 132 C152 130 138 120 136 100 Z"/></g>`;
const brain=`<g class="hxa-float"><path class="hxa-fill" d="M120 36 C108 26 86 28 80 42 C64 42 56 58 62 70 C52 80 56 98 70 102 C72 118 92 124 104 116 C110 124 130 124 136 116 C148 124 168 118 170 102 C184 98 188 80 178 70 C184 58 176 42 160 42 C154 28 132 26 120 36 Z"/>
  <path class="hxa-ln" d="M120 36 V116 M92 56 C100 60 100 70 94 76 M148 56 C140 60 140 70 146 76 M84 90 C94 88 100 94 100 102 M156 90 C146 88 140 94 140 102"/></g>`;
const spark=(x,y,d=0)=>`<g class="hxa-spark" style="animation-delay:${d}s"><path class="hxa-ac" d="M${x} ${y-8} V${y+8} M${x-8} ${y} H${x+8}"/></g>`;
const kidney=(x,flip)=>`<path class="hxa-fill" transform="translate(${x} 0) scale(${flip?-1:1} 1)" d="M0 40 C-26 38 -40 62 -38 86 C-36 112 -16 128 4 120 C16 114 14 100 6 92 C0 86 0 74 6 68 C14 60 16 44 0 40 Z"/>`;
const drop=(x,y,d)=>`<path class="hxa-drop" style="animation-delay:${d}s" d="M${x} ${y} c-5 7 -7 11 -7 14 a7 7 0 0 0 14 0 c0 -3 -2 -7 -7 -14 z"/>`;
const baby=`<g class="hxa-float"><circle class="hxa-fill" cx="120" cy="64" r="30"/><path class="hxa-ln" d="M108 62 q4 -3 8 0 M124 62 q4 -3 8 0 M112 76 q8 6 16 0"/>
  <path class="hxa-fill" d="M88 104 C88 92 104 90 120 90 C136 90 152 92 152 104 L156 134 H84 Z"/><path class="hxa-ln" d="M120 34 c-4 -8 6 -12 6 -4"/></g>`;
const person=`<circle class="hxa-fill" cx="104" cy="40" r="14"/><path class="hxa-fill" d="M90 62 C92 56 116 56 118 62 L122 106 H86 Z"/><path class="hxa-ln" d="M94 106 L90 140 M114 106 L118 140 M118 70 L140 92"/><path class="hxa-ac hxa-sway" d="M140 92 V140"/>`;
const gauge=(a)=>`<path class="hxa-ln" d="M60 120 A60 60 0 0 1 180 120"/><path class="hxa-ok" d="M60 120 A60 60 0 0 1 90 68"/><path class="hxa-wa" d="M90 68 A60 60 0 0 1 150 68"/><path class="hxa-ba" d="M150 68 A60 60 0 0 1 180 120"/>
  <g class="hxa-needle" style="--a:${a}deg"><path class="hxa-ac" d="M120 120 L120 72"/><circle class="hxa-dot" cx="120" cy="120" r="6"/></g>`;
const bars=`<path class="hxa-ln" d="M40 130 H200 M40 130 V30"/>${[[60,60],[92,90],[124,44],[156,76]].map(([x,h],i)=>`<rect class="hxa-bar" style="animation-delay:${i*.12}s" x="${x}" y="${130-h}" width="22" height="${h}" rx="5"/>`).join('')}`;

/* ilustración por categoría */
const CAT={
 'Urgencias':S(`<rect class="hxa-fill" x="78" y="30" width="84" height="84" rx="18"/><path class="hxa-ac" d="M120 50 V94 M98 72 H142"/>${ecg(136,20,220)}`,'Urgencias'),
 'Cardiología':S(`<path class="hxa-fill hxa-beat" d="${heart}"/>${ecg(84,30,210)}`,'Corazón'),
 'Neumología':S(lungs,'Pulmones'),
 'Gastroenterología':S(`<g class="hxa-float"><path class="hxa-fill" d="M96 30 C96 52 82 58 78 76 C72 104 92 130 124 128 C156 126 170 100 160 78 C152 60 128 66 120 52 C114 42 116 34 118 28"/><path class="hxa-ln" d="M96 30 h22 M100 96 c10 8 26 8 36 -2"/></g>`,'Estómago'),
 'Nefrología y electrolitos':S(`<g class="hxa-float">${kidney(92,0)}${kidney(148,1)}</g>${drop(120,96,0)}${drop(120,96,.7)}${drop(120,96,1.4)}`,'Riñones'),
 'Endocrinología':S(`<rect class="hxa-fill" x="64" y="40" width="72" height="96" rx="14"/><rect class="hxa-ln" x="76" y="54" width="48" height="30" rx="6"/><text class="hxa-tx" x="100" y="75" text-anchor="middle">105</text><path class="hxa-ln" d="M136 110 H162"/>${drop(176,92,0)}`,'Glucómetro'),
 'Neurología':S(brain+spark(70,38,0)+spark(178,46,.6)+spark(176,118,1.2),'Cerebro'),
 'Salud mental':S(`<path class="hxa-fill" d="M70 140 C66 112 60 96 64 74 C70 40 100 24 128 28 C160 32 178 56 176 84 L186 100 C188 104 184 106 180 106 L178 120 C176 128 168 130 158 128 L156 140 Z"/><g class="hxa-float"><circle class="hxa-ac" cx="122" cy="74" r="16"/>${[0,60,120,180,240,300].map(a=>`<path class="hxa-ac" transform="rotate(${a} 122 74)" d="M122 48 V54"/>`).join('')}</g>`,'Salud mental'),
 'Infectología':S(`<g class="hxa-float"><circle class="hxa-fill" cx="104" cy="78" r="32"/>${[0,45,90,135,180,225,270,315].map(a=>`<g transform="rotate(${a} 104 78)"><path class="hxa-ln" d="M104 46 V34"/><circle class="hxa-dot" cx="104" cy="31" r="4"/></g>`).join('')}</g><g class="hxa-float2"><rect class="hxa-fill" x="150" y="96" width="50" height="22" rx="11" transform="rotate(-20 175 107)"/></g>`,'Microorganismos'),
 'Traumatología':S(`<g class="hxa-float"><path class="hxa-fill" d="M70 44 a14 14 0 1 1 22 -12 L150 112 a14 14 0 1 1 -10 22 a14 14 0 1 1 -22 -12 L60 56 a14 14 0 1 1 10 -12 z"/></g>`,'Hueso'),
 'Dermatología':S(`<path class="hxa-fill" d="M30 60 C70 50 170 50 210 60 V130 H30 Z"/><path class="hxa-ln" d="M30 84 H210 M30 108 H210"/><g class="hxa-pulse"><circle class="hxa-ac" cx="120" cy="56" r="12"/></g>`,'Piel'),
 'Pediatría':S(baby,'Niño'),
 'Ginecología y obstetricia':S(`<path class="hxa-fill" d="M120 30 C160 30 176 64 170 92 C164 120 140 136 120 136 C100 136 76 120 70 92 C64 64 80 30 120 30 Z"/><g class="hxa-float"><circle class="hxa-fill2" cx="128" cy="70" r="16"/><path class="hxa-fill2" d="M104 82 C100 104 116 116 136 110 C150 104 148 88 138 84"/></g>`,'Útero con feto'),
 'Geriatría':S(person,'Persona mayor'),
 'Valoración preoperatoria':S(`<rect class="hxa-fill" x="56" y="34" width="128" height="96" rx="14"/><path class="hxa-ln" d="M76 60 H164 M76 82 H140 M76 104 H152"/><path class="hxa-ac hxa-draw" pathLength="1" d="M148 92 l10 10 22 -26"/>`,'Lista preoperatoria'),
 'Nutrición':S(`<circle class="hxa-fill" cx="120" cy="84" r="52"/><circle class="hxa-ln" cx="120" cy="84" r="36"/><g class="hxa-float"><path class="hxa-fill2" d="M120 64 c-14 -8 -26 4 -22 20 c4 14 14 18 22 14 c8 4 18 0 22 -14 c4 -16 -8 -28 -22 -20 z"/><path class="hxa-ln" d="M120 64 c0 -8 4 -12 8 -14"/></g>`,'Plato'),
 'Laboratorio':S(`<path class="hxa-fill" d="M100 26 H140 M106 26 V70 L76 126 C72 134 78 140 86 140 H154 C162 140 168 134 164 126 L134 70 V26"/><path class="hxa-fill2" d="M90 110 H150 L160 128 C162 134 158 136 154 136 H86 C82 136 78 134 80 128 Z"/>${[0,1,2].map(i=>`<circle class="hxa-bub" style="animation-delay:${i*.6}s" cx="${110+i*10}" cy="120" r="4"/>`).join('')}`,'Tubo de ensayo'),
 'Conversores':S(`<g class="hxa-swap"><path class="hxa-ac" d="M60 62 H176 l-16 -14 M180 102 H64 l16 14"/></g><rect class="hxa-ln" x="30" y="44" width="28" height="36" rx="8"/><rect class="hxa-ln" x="182" y="84" width="28" height="36" rx="8"/>`,'Conversión'),
 'Interpretadores':S(gauge(-30),'Medidor'),
 'Epidemiología':S(bars,'Gráfica')};

/* ilustraciones propias de las herramientas más usadas */
const ESP={
 glasgow:S(`<g class="hxa-float"><path class="hxa-fill" d="M40 80 Q120 10 200 80 Q120 150 40 80 Z"/><circle class="hxa-fill2" cx="120" cy="80" r="26"/><circle class="hxa-dot" cx="120" cy="80" r="10"/><path class="hxa-lid" d="M40 80 Q120 10 200 80 Q120 40 40 80 Z"/></g>`,'Ojo'),
 news2:S(`<rect class="hxa-fill" x="30" y="30" width="180" height="104" rx="14"/>${ecg(70,40,200)}<text class="hxa-tx" x="48" y="118">120/80</text><text class="hxa-tx hxa-blink" x="150" y="118">98%</text>`,'Monitor de signos vitales'),
 alvarado:S(`<path class="hxa-fill" d="M70 24 C64 60 62 100 72 140 H168 C178 100 176 60 170 24"/><path class="hxa-ln" d="M120 40 V120 M84 80 H156"/><circle class="hxa-ac hxa-pulse" cx="146" cy="104" r="10"/><text class="hxa-tx" x="160" y="136">fosa iliaca derecha</text>`,'Abdomen con punto de McBurney'),
 heart:S(`<path class="hxa-fill hxa-beat" d="${heart}"/><path class="hxa-ac" d="M132 60 l-14 24 h16 l-14 26"/>`,'Corazón con dolor torácico'),
 wellstvp:S(`<path class="hxa-fill" d="M100 20 C96 60 90 90 92 120 C92 132 88 140 74 142 H122 C126 132 124 120 126 104 C130 76 136 50 134 20 Z"/><ellipse class="hxa-wa hxa-pulse" cx="112" cy="96" rx="20" ry="26"/><path class="hxa-ln" d="M150 70 h40 M150 90 h30 M150 110 h36"/>`,'Pierna con edema'),
 curb65:S(lungs+`<circle class="hxa-wa hxa-pulse" cx="72" cy="104" r="16"/>`,'Pulmones con consolidación'),
 childpugh:S(`<g class="hxa-float"><path class="hxa-fill" d="M40 70 C40 40 90 30 150 34 C196 38 210 56 200 72 C186 96 150 112 110 124 C70 136 40 110 40 70 Z"/><path class="hxa-fill2" d="M150 80 c8 -4 16 4 12 12 c-6 10 -20 6 -16 -4 z"/></g><path class="hxa-ln" d="M84 70 c10 6 24 6 34 0"/>`,'Hígado'),
 ckdepi:S(`<g class="hxa-float">${kidney(120,0)}</g><path class="hxa-ln" d="M124 76 C150 76 170 80 186 96"/>${drop(186,104,0)}${drop(186,104,.8)}<text class="hxa-tx" x="40" y="146">mililitros por minuto</text>`,'Riñón filtrando'),
 centor:S(`<path class="hxa-fill" d="M52 40 C52 110 80 140 120 140 C160 140 188 110 188 40 Z"/><path class="hxa-ln" d="M120 40 V64"/><circle class="hxa-wa" cx="92" cy="92" r="16"/><circle class="hxa-wa" cx="148" cy="92" r="16"/>${[[88,88],[96,96],[144,90],[152,98]].map(([x,y],i)=>`<circle class="hxa-dot hxa-blink" style="animation-delay:${i*.3}s" cx="${x}" cy="${y}" r="3"/>`).join('')}`,'Faringe con exudado'),
 qsofa:S(`${gauge(40)}<text class="hxa-tx" x="104" y="150">3 criterios</text>`,'Medidor de gravedad'),
 apgar:S(baby+`<path class="hxa-ac hxa-draw" pathLength="1" d="M176 40 l8 8 16 -18"/><text class="hxa-tx" x="174" y="76">1 y 5</text>`,'Recién nacido'),
 silverman:S(`<path class="hxa-fill" d="M70 30 C60 60 60 110 74 140 H166 C180 110 180 60 170 30 Z"/><g class="hxa-breathe"><path class="hxa-ac" d="M86 92 Q120 112 154 92"/><path class="hxa-ln" d="M100 60 v20 M120 56 v22 M140 60 v20"/></g>`,'Tórax con retracción'),
 sdg:S(`<path class="hxa-fill" d="M120 30 C160 30 176 64 170 92 C164 120 140 136 120 136 C100 136 76 120 70 92 C64 64 80 30 120 30 Z"/><g class="hxa-grow"><circle class="hxa-fill2" cx="122" cy="74" r="14"/><path class="hxa-fill2" d="M102 84 C98 102 112 114 130 108 C142 104 142 90 134 86"/></g><rect class="hxa-ln" x="182" y="26" width="38" height="40" rx="8"/><path class="hxa-ln" d="M182 38 H220"/>`,'Embarazo'),
 bishop:S(`<path class="hxa-fill" d="M60 30 C60 90 90 120 120 120 C150 120 180 90 180 30"/><path class="hxa-fill2" d="M104 120 C104 136 112 144 120 144 C128 144 136 136 136 120"/><g class="hxa-open"><path class="hxa-ac" d="M114 140 h12"/></g>`,'Cuello uterino'),
 barthel:S(person+`<path class="hxa-ln" d="M160 60 h44 M160 80 h36 M160 100 h40"/><path class="hxa-ac hxa-draw" pathLength="1" d="M150 56 l4 4 6 -8"/>`,'Actividades de la vida diaria')};
ESP.nihss=CAT['Neurología'];ESP.imc=S(`<path class="hxa-ln" d="M60 140 H180"/><rect class="hxa-fill" x="78" y="112" width="84" height="28" rx="8"/><text class="hxa-tx" x="104" y="131">kg</text><path class="hxa-ln" d="M200 140 V24"/>${[30,50,70,90,110].map(y=>`<path class="hxa-ln" d="M200 ${y} h-8"/>`).join('')}<g class="hxa-float"><circle class="hxa-fill2" cx="120" cy="54" r="12"/><path class="hxa-fill2" d="M108 70 h24 l4 40 h-32 z"/></g>`,'Peso y talla');

/* para qué sirve, cuando no basta el subtítulo */
const TXT={
 glasgow:'Mide el nivel de conciencia sumando tres respuestas: apertura ocular, respuesta verbal y respuesta motora. El total va de 3 a 15 y clasifica la gravedad del traumatismo craneoencefálico.',
 news2:'Suma puntos por cada signo vital alterado para detectar a tiempo el deterioro clínico del adulto y decidir cada cuánto vigilar y cuándo escalar la atención.',
 alvarado:'Estima la probabilidad de apendicitis aguda con síntomas, signos y la biometría hemática; ayuda a decidir entre observar, estudiar con imagen o valorar por cirugía.',
 heart:'Ordena el riesgo del paciente con dolor torácico en urgencias con historia, electrocardiograma, edad, factores de riesgo y troponina.',
 wellstvp:'Estima la probabilidad clínica de trombosis venosa profunda antes de pedir dímero D o ultrasonido.',
 curb65:'Gradúa la gravedad de la neumonía adquirida en la comunidad para decidir manejo ambulatorio, hospitalización o terapia intensiva.',
 childpugh:'Clasifica la función hepática en la cirrosis con bilirrubina, albúmina, tiempo de protrombina, ascitis y encefalopatía.',
 ckdepi:'Estima la filtración glomerular con creatinina, edad y sexo, con la ecuación de 2021 sin el coeficiente de raza, para estadificar la enfermedad renal crónica.',
 centor:'Estima la probabilidad de faringoamigdalitis por estreptococo del grupo A y orienta cuándo hacer prueba rápida o cultivo.',
 qsofa:'Identifica, fuera de terapia intensiva, al paciente con sospecha de infección que tiene más riesgo de mala evolución.',
 apgar:'Valora la adaptación del recién nacido al minuto y a los 5 minutos con cinco signos de 0 a 2 puntos.',
 silverman:'Gradúa la dificultad respiratoria del recién nacido con cinco signos; a mayor puntaje, mayor dificultad.',
 sdg:'Calcula las semanas de gestación y la fecha probable de parto a partir de la fecha de última menstruación.',
 bishop:'Valora si el cuello uterino es favorable para la inducción del trabajo de parto.',
 barthel:'Mide la independencia en las actividades básicas de la vida diaria; sirve para la valoración geriátrica y para dar seguimiento.',
 imc:'Relaciona el peso con la talla para clasificar el estado nutricional del adulto según la Organización Mundial de la Salud.',
 nihss:'Cuantifica el déficit neurológico del evento vascular cerebral; se usa al ingreso y para dar seguimiento.'};

const ilus=(id,cat)=>ESP[id]||CAT[cat]||CAT['Interpretadores'];
window.HXINFO={ilus,txt:id=>TXT[id]||'',propia:id=>!!ESP[id]};
})();
