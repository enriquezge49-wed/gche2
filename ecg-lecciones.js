/* GCHE2 · Electrocardiograma: contenido de las lecciones (unidades 1 y 2).
   Cada lección: exp (explicación), clave (puntos clave), perla, anim (pasos que mueven el escenario),
   prueba (práctica interactiva), examen (mini examen), audio (pregunta y respuesta) y refs (bibliografía). */
(()=>{
'use strict';
const REF={
  G:'Goldberger AL, Goldberger ZD, Shvilkin A. Goldberger’s Clinical Electrocardiography: A Simplified Approach. 10.ª edición. Elsevier; 2023.',
  GUY:'Hall JE, Hall ME. Guyton y Hall. Tratado de fisiología médica. 14.ª edición. Elsevier; 2021. Capítulos 9 a 13 (músculo cardiaco, excitación rítmica y electrocardiograma).',
  CTO:'Manual CTO de Medicina y Cirugía. 14.ª edición. Cardiología: electrofisiología y electrocardiograma.',
  AHA1:'Kligfield P, Gettes LS, Bailey JJ, et al. Recomendaciones para la estandarización e interpretación del electrocardiograma. Parte I: el electrocardiograma y su tecnología. Circulation. 2007;115:1306-1324.',
  AHA3:'Surawicz B, et al. Recomendaciones para la estandarización e interpretación del electrocardiograma. Parte III: trastornos de la conducción intraventricular. Circulation. 2009;119:e235-e240.',
  AHA4:'Rautaharju PM, et al. Recomendaciones para la estandarización e interpretación del electrocardiograma. Parte IV: segmento ST, ondas T y U, e intervalo QT. Circulation. 2009;119:e241-e250.',
  AHA5:'Hancock EW, et al. Recomendaciones para la estandarización e interpretación del electrocardiograma. Parte V: cambios asociados a hipertrofia de cavidades. Circulation. 2009;119:e251-e261.',
  AHA6:'Wagner GS, et al. Recomendaciones para la estandarización e interpretación del electrocardiograma. Parte VI: isquemia e infarto agudos. Circulation. 2009;119:e262-e270.',
  UDMI:'Thygesen K, et al. Cuarta definición universal del infarto de miocardio (2018). European Heart Journal. 2019;40:237-269.',
  SCA:'Byrne RA, et al. Guía 2023 de la Sociedad Europea de Cardiología para el manejo de los síndromes coronarios agudos. European Heart Journal. 2023;44:3720-3826.',
  VW:'Lei M, Wu L, Terrar DA, Huang CL. Clasificación modernizada de los fármacos antiarrítmicos cardiacos. Circulation. 2018;138:1879-1896.',
  PERI:'Schulz-Menger J, et al. Guía 2025 de la Sociedad Europea de Cardiología para el manejo de miocarditis y pericarditis. European Heart Journal. 2025;46:3952-4041.',
  BRADI:'Kusumoto FM, et al. Guía 2018 sobre bradicardia y retrasos de la conducción cardiaca. Circulation. 2019;140:e382-e482.'
};
const L=[[
/* ================= UNIDAD 1 · BASES ================= */
{ /* 1.1 Sistema de conducción */
exp:`<p>El corazón tiene su propio sistema eléctrico. Unas células especializadas generan el impulso y otras lo conducen, en un orden preciso, para que las aurículas se contraigan primero y los ventrículos después.</p>
<h4>El recorrido del impulso</h4>
<ol><li><b>Nodo sinusal.</b> En la aurícula derecha, junto a la desembocadura de la vena cava superior. Es el marcapasos natural porque es el que se descarga más rápido.</li>
<li><b>Aurículas y vías internodales</b> (anterior, media y posterior; el haz de Bachmann lleva el impulso a la aurícula izquierda). Al activarse las aurículas se dibuja la <b>onda P</b>.</li>
<li><b>Nodo auriculoventricular.</b> En el triángulo de Koch, en el piso de la aurícula derecha. Conduce muy lento: ese retraso permite que las aurículas terminen de vaciarse y se ve como el <b>segmento PR</b>.</li>
<li><b>Haz de His</b>, que atraviesa el esqueleto fibroso; es la única conexión eléctrica normal entre aurículas y ventrículos.</li>
<li><b>Rama derecha y rama izquierda</b> (esta se divide en fascículo anterior y posterior), y después las <b>fibras de Purkinje</b>, las más rápidas, que reparten el impulso por el endocardio. Al activarse los ventrículos se dibuja el <b>complejo QRS</b>.</li></ol>
<h4>Jerarquía de marcapasos</h4>
<p>Si un nivel falla, el siguiente toma el mando con su frecuencia propia (ritmo de escape):</p>
<ul><li>Nodo sinusal: 60 a 100 por minuto.</li><li>Unión auriculoventricular: 40 a 60 por minuto, QRS estrecho.</li><li>Ventrículos y Purkinje: 20 a 40 por minuto, QRS ancho.</li></ul>
<h4>Orden de la activación ventricular</h4>
<p>Primero se activa el tabique de izquierda a derecha (por eso hay una pequeña q en DI, aVL, V5 y V6, y una pequeña r en V1). Después la punta y las paredes libres, del endocardio al epicardio, y al final la base. La repolarización va al revés, del epicardio al endocardio, y por eso la onda T normal apunta hacia el mismo lado que el QRS.</p>
<h4>Irrigación y control nervioso</h4>
<p>El nodo sinusal recibe su arteria de la coronaria derecha en cerca del 60 % de las personas y de la circunfleja en el resto. El nodo auriculoventricular se irriga en la mayoría por la coronaria derecha (en la dominancia derecha), por eso el infarto inferior se acompaña de bradicardia y bloqueos. El simpático acelera el nodo sinusal y la conducción; el vago (acetilcolina) los frena.</p>`,
clave:['Nodo sinusal → aurículas (onda P) → nodo auriculoventricular (segmento PR) → His, ramas y Purkinje (QRS) → recuperación (onda T).','El nodo auriculoventricular es el punto de conducción más lento; las fibras de Purkinje, el más rápido.','Escapes: unión 40 a 60 por minuto con QRS estrecho; ventrículo 20 a 40 por minuto con QRS ancho.','El tabique se activa primero, de izquierda a derecha.'],
perla:'Infarto inferior con bradicardia o bloqueo auriculoventricular: piensa en la coronaria derecha, que irriga el nodo auriculoventricular en la mayoría de las personas.',
anim:[{t:'Mira el corazón: un punto amarillo se enciende en la aurícula derecha. Es el nodo sinusal descargando. Pon atención a la línea vertical del trazo: marca el mismo instante.',s:{def:'normal',lenta:1,bandas:0}},
{t:'La activación se extiende por ambas aurículas en amarillo mientras en el trazo se dibuja la onda P.',s:{lenta:1,bandas:1}},
{t:'El impulso se detiene en el nodo auriculoventricular (naranja): es el segmento PR, la línea plana entre la P y el QRS.',s:{lenta:1,bandas:1}},
{t:'Baja por el haz de His y sus ramas (líneas blancas) y los ventrículos se pintan de verde: complejo QRS. Después vienen el segmento ST y la recuperación en morado (onda T).',s:{lenta:1,bandas:1}},
{t:'Ahora compara con un bloqueo auriculoventricular de segundo grado tipo Wenckebach: el nodo se cansa, el PR se alarga y de pronto una P no pasa (el nodo se pinta de rojo).',s:{def:'wenck',lenta:1,bandas:0}}],
prueba:{tipo:'orden',titulo:'Ordena el recorrido del impulso',txt:'Toca los pasos en el orden en que ocurren.',items:['Nodo sinusal','Aurículas (onda P)','Nodo auriculoventricular (segmento PR)','Haz de His','Ramas derecha e izquierda','Fibras de Purkinje (QRS)']},
examen:[
{p:'Hombre de 70 años con bloqueo auriculoventricular completo. El ritmo de escape es de 35 por minuto con QRS de 160 milisegundos. ¿Dónde se origina el escape?',o:['Nodo sinusal','Unión auriculoventricular','Ventrículo (sistema de Purkinje o miocardio)','Aurícula izquierda'],r:2,e:'Un escape lento (20 a 40 por minuto) con QRS ancho nace en el ventrículo. El escape de la unión es de 40 a 60 por minuto con QRS estrecho.'},
{p:'¿Qué estructura del sistema de conducción tiene la velocidad de conducción más lenta?',o:['Fibras de Purkinje','Nodo auriculoventricular','Haz de His','Músculo auricular'],r:1,e:'El nodo auriculoventricular retrasa el impulso (segmento PR) para que las aurículas terminen de llenar los ventrículos. Purkinje es el más rápido.'},
{p:'La pequeña onda q que normalmente aparece en DI, aVL, V5 y V6 se debe a:',o:['Activación de la aurícula izquierda','Activación del tabique de izquierda a derecha','Repolarización auricular','Activación tardía de la base'],r:1,e:'El tabique se activa primero, de izquierda a derecha; ese vector se aleja de las derivaciones laterales (q pequeña) y se acerca a V1 (r pequeña).'},
{p:'Paciente con infarto inferior que presenta bradicardia sinusal y bloqueo auriculoventricular de primer grado. La arteria más probablemente afectada es:',o:['Descendente anterior','Circunfleja','Coronaria derecha','Tronco de la coronaria izquierda'],r:2,e:'La coronaria derecha irriga la cara inferior y, en la mayoría, el nodo sinusal y el nodo auriculoventricular.'}],
audio:[['¿Dónde está el nodo sinusal?','En la aurícula derecha, junto a la desembocadura de la vena cava superior. Es el marcapasos natural del corazón.'],['¿Qué representa el segmento PR?','La pausa del impulso en el nodo auriculoventricular, que permite que las aurículas terminen de vaciarse en los ventrículos.'],['¿Cuál es la frecuencia de un escape de la unión y uno ventricular?','Unión: 40 a 60 por minuto con QRS estrecho. Ventrículo: 20 a 40 por minuto con QRS ancho.'],['¿Por qué la onda T normal va hacia el mismo lado que el QRS?','Porque la repolarización avanza al revés que la despolarización, del epicardio al endocardio, y eso produce una onda del mismo signo.']],
refs:['G','GUY','CTO']},

{ /* 1.2 Potencial de acción */
exp:`<p>Cada onda del electrocardiograma es la suma de millones de potenciales de acción. Entenderlos explica las ondas, los efectos de los electrolitos y cómo actúan los antiarrítmicos.</p>
<h4>Célula de trabajo (aurículas y ventrículos)</h4>
<ul><li><b>Fase 4 (reposo):</b> potencial de unos −90 milivoltios, mantenido por la salida de potasio. En el trazo corresponde a la línea de base entre la T y la siguiente P.</li>
<li><b>Fase 0 (despolarización rápida):</b> se abren los canales rápidos de sodio y entra sodio. Corresponde al <b>QRS</b> en los ventrículos (y a la onda P en las aurículas).</li>
<li><b>Fase 1 (repolarización temprana):</b> breve salida de potasio. Coincide con el punto J.</li>
<li><b>Fase 2 (meseta):</b> entra calcio por los canales tipo L y sale potasio; el voltaje se mantiene. Corresponde al <b>segmento ST</b>, normalmente plano. El calcio que entra dispara la contracción.</li>
<li><b>Fase 3 (repolarización):</b> sale potasio y la célula vuelve al reposo. Corresponde a la <b>onda T</b>.</li></ul>
<h4>Células marcapasos (nodo sinusal y nodo auriculoventricular)</h4>
<p>No tienen reposo estable: en la fase 4 se despolarizan solas por la corriente «funny» (entrada de sodio) y por canales de calcio tipo T. La fase 0 es lenta y depende del calcio (tipo L), no del sodio. Por eso los betabloqueadores y los calcioantagonistas no dihidropiridínicos frenan el nodo.</p>
<h4>Clasificación de los antiarrítmicos (Vaughan Williams)</h4>
<ul><li><b>Clase I, bloquean el sodio (fase 0):</b> Ia procainamida y quinidina (ensanchan QRS y alargan QT); Ib lidocaína y mexiletina; Ic flecainida y propafenona (ensanchan el QRS).</li>
<li><b>Clase II, betabloqueadores:</b> reducen la pendiente de la fase 4 del nodo; frecuencia más baja y PR más largo.</li>
<li><b>Clase III, bloquean el potasio (fase 3):</b> amiodarona, sotalol, dofetilida, ibutilida; alargan el QT.</li>
<li><b>Clase IV, calcioantagonistas no dihidropiridínicos:</b> verapamilo y diltiazem; frenan el nodo auriculoventricular.</li>
<li>Otros: adenosina (bloqueo transitorio del nodo), digoxina y magnesio.</li></ul>`,
clave:['Fase 0 = QRS (entrada de sodio); fase 2 = segmento ST (meseta por calcio); fase 3 = onda T (salida de potasio); fase 4 = línea de base.','En los nodos la fase 0 depende del calcio y la fase 4 sube sola (corriente «funny»).','Clase I sodio, II betabloqueador, III potasio (alarga QT), IV calcio.','El potasio y el calcio de la sangre cambian la forma de la T y la duración del ST.'],
perla:'Los fármacos de clase III (amiodarona, sotalol) y la clase Ia alargan el QT y pueden provocar torsade de pointes; vigila el QT corregido.',
anim:[{t:'Explora el potencial de acción. Toca cada fase de la gráfica para ver qué ion se mueve y con qué parte del trazo coincide.',s:{def:'normal',lenta:1,bandas:1},html:'potencial'},
{t:'Fíjate en el segmento ST (rosa): es la meseta, la fase 2. En la isquemia o en la hipercalcemia esta meseta cambia.',s:{lenta:1,bandas:1}},
{t:'Hiperpotasemia: el exceso de potasio acelera la fase 3 y la onda T se vuelve alta y picuda. Mueve el control de potasio en el atlas para ver cómo empeora.',s:{def:'hiperk',lenta:0,bandas:1}},
{t:'Hipocalcemia: la meseta (fase 2) se alarga y el segmento ST se estira; el QT se alarga sin que la T cambie mucho.',s:{def:'hipoca',bandas:1}}],
prueba:{tipo:'elige',titulo:'Relaciona fase y trazo',rondas:[
 {p:'¿Con qué parte del trazo coincide la fase 0 del músculo ventricular?',o:['Onda P','Complejo QRS','Segmento ST','Onda T'],r:1,e:'La fase 0 (entrada rápida de sodio) es la despolarización ventricular: el QRS.'},
 {p:'¿Qué ion entra durante la meseta (fase 2)?',o:['Sodio','Potasio','Calcio','Cloro'],r:2,e:'Entra calcio por los canales tipo L, equilibrado con la salida de potasio. Corresponde al segmento ST.'},
 {p:'La amiodarona, de clase III, actúa sobre todo en:',o:['Fase 0, bloqueando el sodio','Fase 3, bloqueando el potasio','Fase 4 del nodo, bloqueando receptores beta','Fase 2, abriendo canales de calcio'],r:1,e:'La clase III bloquea la salida de potasio, prolonga la fase 3 y, por eso, alarga el QT.'},
 {p:'En el nodo sinusal, la fase 0 depende principalmente de:',o:['Canales rápidos de sodio','Canales de calcio tipo L','Salida de potasio','Bomba de sodio y potasio'],r:1,e:'Las células nodales despolarizan lento con calcio tipo L; por eso los calcioantagonistas frenan el nodo.'}]},
examen:[
{p:'La onda T del electrocardiograma corresponde a la fase del potencial de acción ventricular:',o:['0','1','2','3'],r:3,e:'La fase 3, repolarización por salida de potasio, se refleja como onda T.'},
{p:'Un fármaco que ensancha el QRS a frecuencias altas y está contraindicado en cardiopatía estructural es:',o:['Lidocaína','Flecainida','Metoprolol','Verapamilo'],r:1,e:'La flecainida (clase Ic) bloquea con fuerza los canales de sodio: ensancha el QRS y es proarrítmica con cardiopatía estructural.'},
{p:'¿Qué clase de antiarrítmicos reduce la pendiente de la fase 4 del nodo sinusal mediante bloqueo adrenérgico?',o:['Clase I','Clase II','Clase III','Clase IV'],r:1,e:'Los betabloqueadores (clase II) disminuyen la corriente de marcapasos estimulada por el simpático.'},
{p:'El potencial de reposo de la célula ventricular se mantiene sobre todo por:',o:['Entrada de calcio','Salida de potasio','Entrada de sodio','Entrada de cloro'],r:1,e:'La membrana en reposo es muy permeable al potasio; su salida mantiene cerca de −90 milivoltios.'}],
audio:[['¿Qué fase corresponde al QRS?','La fase 0: entrada rápida de sodio en el músculo ventricular.'],['¿Qué fase corresponde al segmento ST?','La fase 2, la meseta, por entrada de calcio y salida de potasio.'],['¿Qué fase corresponde a la onda T?','La fase 3, la repolarización por salida de potasio.'],['¿Cuáles son las cuatro clases de Vaughan Williams?','Clase I bloquea sodio, clase II betabloqueadores, clase III bloquea potasio y alarga el QT, clase IV calcioantagonistas no dihidropiridínicos.']],
refs:['GUY','VW','G','CTO']},

{ /* 1.3 Papel, velocidad y calibración */
exp:`<p>El electrocardiograma se registra sobre papel cuadriculado. Saber leer la cuadrícula es lo que permite medir.</p>
<h4>Eje horizontal: tiempo</h4>
<ul><li>Velocidad estándar: <b>25 milímetros por segundo</b>.</li>
<li>Cuadro chico (1 milímetro) = <b>40 milisegundos</b> (0.04 segundos).</li>
<li>Cuadro grande (5 milímetros) = <b>200 milisegundos</b> (0.2 segundos).</li>
<li>5 cuadros grandes = 1 segundo; 30 cuadros grandes = 6 segundos.</li></ul>
<h4>Eje vertical: voltaje</h4>
<ul><li>Calibración estándar: <b>10 milímetros = 1 milivoltio</b>.</li>
<li>Cuadro chico = 0.1 milivoltios.</li>
<li>Al inicio de cada renglón aparece el <b>pulso de calibración</b>: un escalón de 10 milímetros de alto. Si mide 5 milímetros, el trazo está a media ganancia y los voltajes se ven a la mitad; si mide 20, al doble.</li></ul>
<h4>Antes de interpretar, verifica</h4>
<ol><li>Nombre, fecha y hora.</li><li>Velocidad (25 milímetros por segundo) y calibración (10 milímetros por milivoltio).</li><li>Que no haya artefactos ni electrodos invertidos.</li></ol>
<p>A 50 milímetros por segundo todo se ve el doble de ancho: un QRS normal parecería ancho y la frecuencia, la mitad. Por eso siempre se revisa la velocidad.</p>
<h4>Cómo se acomoda el trazo de 12 derivaciones</h4>
<p>El formato habitual tiene 4 columnas de 2.5 segundos (DI, DII, DIII; aVR, aVL, aVF; V1 a V3; V4 a V6) y abajo una <b>tira de ritmo</b> de 10 segundos, casi siempre de DII, para analizar el ritmo.</p>`,
clave:['25 milímetros por segundo: cuadro chico 40 milisegundos, cuadro grande 200 milisegundos.','10 milímetros = 1 milivoltio: cuadro chico 0.1 milivoltios.','Revisa el pulso de calibración antes de medir voltajes.','La tira de ritmo de abajo suele ser DII y dura 10 segundos.'],
perla:'Antes de diagnosticar hipertrofia o bajo voltaje, mira el pulso de calibración: una ganancia a la mitad o al doble cambia todos los criterios de voltaje.',
anim:[{t:'Activa el calibrador y arrastra de un borde a otro de un cuadro grande: verás 200 milisegundos y 5 cuadritos chicos.',s:{def:'normal',lenta:0,bandas:0,pausa:1}},
{t:'Mide ahora la altura del pulso de calibración del inicio de cada renglón: 10 milímetros, es decir, 1 milivoltio.',s:{pausa:1}},
{t:'En la tira de ritmo de abajo (DII) se ven 10 segundos completos; arriba, cada columna dura 2.5 segundos.',s:{pausa:0,bandas:1}}],
prueba:{tipo:'elige',titulo:'Mide con el calibrador',txt:'Usa el botón Calibrador del escenario para medir y luego responde.',rondas:[
 {def:'normal',p:'Mide la distancia entre dos ondas R seguidas en la tira de ritmo. ¿Cuántos milisegundos hay aproximadamente?',o:['Unos 400 milisegundos','Unos 800 milisegundos','Unos 1200 milisegundos','Unos 1600 milisegundos'],r:1,e:'A 75 por minuto, el ciclo dura 60/75 = 0.8 segundos: 800 milisegundos, unos 4 cuadros grandes.'},
 {def:'normal',p:'Un complejo QRS mide 2.5 cuadros chicos de ancho. ¿Cuánto dura?',o:['25 milisegundos','100 milisegundos','250 milisegundos','400 milisegundos'],r:1,e:'2.5 × 40 milisegundos = 100 milisegundos. Normal: menos de 120.'},
 {def:'normal',p:'El pulso de calibración mide 5 milímetros de alto. ¿Qué significa?',o:['Velocidad doble','Ganancia a la mitad: los voltajes se ven a la mitad','Ganancia al doble','Es normal'],r:1,e:'A 5 milímetros por milivoltio, cada onda se ve a la mitad de su voltaje real; hay que multiplicar por 2.'}]},
examen:[
{p:'A la velocidad estándar, un cuadro grande del papel equivale a:',o:['40 milisegundos','100 milisegundos','200 milisegundos','1 segundo'],r:2,e:'Cuadro grande = 5 milímetros = 0.2 segundos a 25 milímetros por segundo.'},
{p:'Una onda R mide 18 cuadros chicos de alto con calibración estándar. Su voltaje es:',o:['0.18 milivoltios','1.8 milivoltios','18 milivoltios','3.6 milivoltios'],r:1,e:'Cada cuadro chico vale 0.1 milivoltios: 18 × 0.1 = 1.8 milivoltios.'},
{p:'Si el electrocardiograma se registró por error a 50 milímetros por segundo:',o:['La frecuencia calculada saldrá al doble','Los complejos se verán más angostos','Los complejos se verán el doble de anchos y la frecuencia calculada saldrá a la mitad','No cambia nada'],r:2,e:'A doble velocidad el papel corre más: todo se estira el doble y entre R y R hay el doble de cuadros.'}],
audio:[['¿Cuánto vale un cuadro chico en tiempo?','40 milisegundos a 25 milímetros por segundo.'],['¿Cuánto vale un cuadro grande?','200 milisegundos, es decir, 0.2 segundos.'],['¿Cuál es la calibración estándar?','10 milímetros por cada milivoltio; un cuadro chico vale 0.1 milivoltios.'],['¿Qué revisas antes de interpretar?','Datos del paciente, velocidad, calibración, artefactos y colocación de electrodos.']],
refs:['AHA1','G','CTO']},

{ /* 1.4 Derivaciones y electrodos */
exp:`<p>Con 10 electrodos se obtienen 12 derivaciones. Cada derivación es un «punto de vista» del corazón: cuando la activación avanza <b>hacia</b> el polo positivo de una derivación, se registra una onda positiva; cuando se <b>aleja</b>, negativa; cuando va perpendicular, isodifásica.</p>
<h4>Plano frontal (6 derivaciones de miembros)</h4>
<ul><li><b>Bipolares de Einthoven:</b> DI (brazo izquierdo menos brazo derecho, 0°), DII (pierna izquierda menos brazo derecho, +60°), DIII (pierna izquierda menos brazo izquierdo, +120°). Ley de Einthoven: DII = DI + DIII.</li>
<li><b>Monopolares aumentadas de Goldberger:</b> aVR (−150°), aVL (−30°), aVF (+90°).</li></ul>
<h4>Plano horizontal (6 precordiales)</h4>
<ul><li><b>V1:</b> 4.º espacio intercostal, borde derecho del esternón.</li>
<li><b>V2:</b> 4.º espacio intercostal, borde izquierdo del esternón.</li>
<li><b>V3:</b> a la mitad entre V2 y V4.</li>
<li><b>V4:</b> 5.º espacio intercostal, línea medioclavicular.</li>
<li><b>V5:</b> línea axilar anterior, a la altura de V4.</li>
<li><b>V6:</b> línea axilar media, a la altura de V4.</li></ul>
<p>Electrodos de miembros, con los colores del código de la Comisión Electrotécnica Internacional (el más usado en México): brazo derecho rojo, brazo izquierdo amarillo, pierna izquierda verde y pierna derecha negro (la tierra). En el código de la Asociación Americana del Corazón son blanco, negro, rojo y verde. Lo importante es el lugar, no el color.</p>
<h4>Derivaciones adicionales</h4>
<ul><li><b>Derechas (V3R a V6R):</b> en espejo de las precordiales, del lado derecho. V4R busca infarto del ventrículo derecho.</li>
<li><b>Posteriores (V7 a V9):</b> a la altura de V6, en la línea axilar posterior (V7), la línea escapular (V8) y junto a la columna (V9). Buscan infarto posterior.</li></ul>
<h4>Error frecuente: brazos invertidos</h4>
<p>Si se cambian los cables de los brazos, DI se invierte por completo (P, QRS y T negativas), DII y DIII se intercambian, aVR y aVL también, y aVF no cambia. Las precordiales salen normales: eso lo distingue de la dextrocardia, en la que la onda R va disminuyendo de V1 a V6.</p>`,
clave:['Hacia el polo positivo: onda positiva; alejándose: negativa; perpendicular: isodifásica.','DI 0°, DII +60°, DIII +120°, aVF +90°, aVL −30°, aVR −150°.','V1 y V2 en el 4.º espacio junto al esternón; V4 en el 5.º espacio, línea medioclavicular; V5 y V6 a la misma altura.','Brazos invertidos: DI todo negativo con precordiales normales.'],
perla:'DI con P, QRS y T negativas y precordiales normales: revisa los cables de los brazos antes de pensar en dextrocardia.',
anim:[{t:'Arrastra los electrodos al torso en la pestaña «Pruébalo tú». Aquí, mira las 12 derivaciones de un trazo normal: casi todas positivas, excepto aVR, que mira desde el hombro derecho.',s:{def:'normal',caras:0,lenta:0}},
{t:'Ahora los cables de los brazos están invertidos: DI se volvió negativa (P, QRS y T), aVR y aVL se intercambiaron y las precordiales quedaron igual.',s:{def:'normal',inv:1}},
{t:'Regresamos a la colocación correcta. Compara DI y aVR con el paso anterior.',s:{def:'normal',inv:0}}],
prueba:{tipo:'electrodos',titulo:'Coloca los 10 electrodos',txt:'Arrastra cada electrodo a su lugar en el torso. Cuando termines, prueba invertir los brazos y observa el trazo.'},
examen:[
{p:'El electrodo de V4 se coloca en:',o:['4.º espacio intercostal, línea medioclavicular','5.º espacio intercostal, línea medioclavicular','5.º espacio intercostal, línea axilar anterior','4.º espacio intercostal, borde izquierdo del esternón'],r:1,e:'V4: 5.º espacio intercostal en la línea medioclavicular. V5 y V6 van a la misma altura, en las líneas axilar anterior y media.'},
{p:'Un electrocardiograma muestra DI con P, QRS y T negativas, aVR positiva y progresión normal de la R en las precordiales. Lo más probable es:',o:['Dextrocardia','Inversión de los cables de los brazos','Infarto lateral','Bloqueo de rama izquierda'],r:1,e:'En la inversión de brazos las precordiales son normales; en la dextrocardia la R disminuye de V1 a V6.'},
{p:'¿Qué derivación tiene su polo positivo a +90°?',o:['DII','aVF','DIII','aVL'],r:1,e:'aVF mira desde abajo (+90°). DII está a +60° y DIII a +120°.'},
{p:'Para buscar infarto del ventrículo derecho se registra:',o:['V7 a V9','V4R','aVR','V1 en el 2.º espacio intercostal'],r:1,e:'La elevación del ST en V4R (derivación derecha) indica infarto del ventrículo derecho, casi siempre por oclusión proximal de la coronaria derecha.'}],
audio:[['¿Dónde va V1?','En el cuarto espacio intercostal, en el borde derecho del esternón.'],['¿Dónde va V4?','En el quinto espacio intercostal, en la línea medioclavicular izquierda.'],['¿Qué dice la ley de Einthoven?','Que DII es igual a DI más DIII.'],['¿Cómo reconoces los brazos invertidos?','DI sale negativa en la P, el QRS y la T, aVR y aVL se intercambian, y las precordiales son normales.']],
refs:['AHA1','G','CTO']},

{ /* 1.5 Ondas, segmentos e intervalos */
exp:`<p>Activa «Bandas de ondas» en el escenario mientras lees: cada parte del latido se pinta de un color.</p>
<h4>Ondas</h4>
<ul><li><b>Onda P</b> (despolarización auricular): positiva en DI, DII y aVF, negativa en aVR. Duración menor de 120 milisegundos y altura menor de 2.5 milímetros en DII.</li>
<li><b>Complejo QRS</b> (despolarización ventricular): Q es la primera onda negativa, R la primera positiva y S la negativa después de la R. Duración normal menor de 120 milisegundos (habitual 80 a 100).</li>
<li><b>Onda T</b> (repolarización ventricular): asimétrica (sube lento y baja más rápido), positiva en DI, DII y V3 a V6, negativa en aVR; puede ser negativa en DIII y V1.</li>
<li><b>Onda U</b>: pequeña, después de la T, del mismo signo; se hace evidente en la hipopotasemia y la bradicardia.</li></ul>
<h4>Segmentos (líneas entre ondas)</h4>
<ul><li><b>Segmento PR:</b> del final de la P al inicio del QRS; pausa en el nodo auriculoventricular. Su descenso orienta a pericarditis.</li>
<li><b>Segmento ST:</b> del punto J (final del QRS) al inicio de la T; normalmente al nivel de la línea de base. Su elevación o descenso es la clave de la isquemia.</li></ul>
<h4>Intervalos (incluyen ondas)</h4>
<ul><li><b>Intervalo PR:</b> del inicio de la P al inicio del QRS. Normal: <b>120 a 200 milisegundos</b> (3 a 5 cuadros chicos).</li>
<li><b>Duración del QRS:</b> menor de 120 milisegundos (menos de 3 cuadros chicos).</li>
<li><b>Intervalo QT:</b> del inicio del QRS al final de la T. Depende de la frecuencia: se corrige (QT corregido). Normal menor de 450 milisegundos en hombres y menor de 460 en mujeres.</li></ul>
<p>La línea de base de referencia es el segmento TP (entre el final de la T y la siguiente P), o el segmento PR si la frecuencia es alta.</p>`,
clave:['P = aurículas; QRS = ventrículos; T = recuperación ventricular; U = repolarización tardía.','Segmento = línea entre ondas; intervalo = incluye ondas.','PR 120 a 200 milisegundos; QRS menor de 120; QT corregido menor de 450 (hombres) o 460 (mujeres).','El ST se compara con la línea de base (segmento TP o PR).'],
perla:'«Intervalo» incluye ondas y «segmento» no. El PR que se mide para los bloqueos es el intervalo, desde el inicio de la P.',
anim:[{t:'Con las bandas de ondas activadas, mira la tira de ritmo: amarillo P, turquesa segmento PR, verde QRS con Q, R y S marcadas, rosa segmento ST, morado T y celeste U.',s:{def:'normal',bandas:1,lenta:1}},
{t:'Debajo del trazo aparecen medidos el intervalo PR y el QT del último latido. Compáralos con los valores normales.',s:{bandas:1,lenta:0}},
{t:'Hipopotasemia: la T se aplana y aparece una onda U grande. Compara la banda celeste con el paso anterior.',s:{def:'hipok',bandas:1}}],
prueba:{tipo:'fase',titulo:'Encuentra cada parte',txt:'Toca en el trazo la parte que se te pide. Puedes usar la cámara lenta o la pausa.',objetivos:[['p','una onda P'],['qrs','un complejo QRS'],['st','un segmento ST'],['t','una onda T'],['pr','un segmento PR']]},
examen:[
{p:'El intervalo PR normal en el adulto mide:',o:['80 a 120 milisegundos','120 a 200 milisegundos','200 a 280 milisegundos','Menos de 100 milisegundos'],r:1,e:'De 120 a 200 milisegundos (3 a 5 cuadros chicos). Más de 200 es bloqueo auriculoventricular de primer grado; menos de 120 sugiere preexcitación o ritmo de la unión.'},
{p:'El segmento ST se extiende desde:',o:['El inicio de la P hasta el QRS','El punto J hasta el inicio de la onda T','El inicio del QRS hasta el final de la T','El final de la T hasta la siguiente P'],r:1,e:'Del punto J (final del QRS) al inicio de la T. Del inicio del QRS al final de la T es el intervalo QT.'},
{p:'¿En qué derivación la onda P y la onda T son normalmente negativas?',o:['DII','aVF','aVR','V5'],r:2,e:'aVR mira desde el hombro derecho; la activación normal se aleja de ella.'},
{p:'Una onda U prominente es característica de:',o:['Hiperpotasemia','Hipopotasemia','Hipercalcemia','Pericarditis'],r:1,e:'En la hipopotasemia la T se aplana, el ST desciende y la U crece.'}],
audio:[['¿Qué representa la onda P?','La despolarización de las aurículas.'],['¿Cuánto mide el PR normal?','De 120 a 200 milisegundos.'],['¿Cuál es la diferencia entre segmento e intervalo?','El segmento es la línea entre dos ondas; el intervalo incluye al menos una onda.'],['¿Cuál es el QT corregido normal?','Menor de 450 milisegundos en hombres y menor de 460 en mujeres.']],
refs:['AHA4','G','CTO']},

{ /* 1.6 Caras y arterias */
exp:`<p>Activa «Ver caras» en el escenario: cada grupo de derivaciones mira una pared del ventrículo izquierdo.</p>
<h4>Caras, derivaciones y arteria habitual</h4>
<ul><li><b>Inferior</b> (azul): DII, DIII y aVF. Coronaria derecha en la mayoría (80 a 90 %); circunfleja en el resto.</li>
<li><b>Lateral</b> (verde): DI, aVL, V5 y V6. Circunfleja o ramas diagonales de la descendente anterior. DI y aVL son la lateral alta.</li>
<li><b>Septal</b> (rosa): V1 y V2. Descendente anterior (ramas septales).</li>
<li><b>Anterior</b> (amarillo): V3 y V4. Descendente anterior.</li>
<li><b>Posterior:</b> no tiene derivación directa en el trazo estándar; se ve en espejo en V1 a V3 (descenso del ST y R alta) y directamente en V7 a V9. Circunfleja o coronaria derecha.</li>
<li><b>Ventrículo derecho:</b> V4R. Coronaria derecha proximal.</li>
<li><b>aVR</b> no pertenece a ninguna cara: mira la cavidad. Su elevación con descenso difuso del ST sugiere isquemia subendocárdica extensa (tronco o tres vasos).</li></ul>
<h4>Derivaciones contiguas y cambios recíprocos</h4>
<p>Para diagnosticar infarto con elevación del ST se necesitan cambios en <b>dos derivaciones contiguas</b> (de la misma cara). La pared opuesta muestra descenso del ST (<b>cambio recíproco</b>), que apoya que la elevación es por infarto y no por pericarditis. Ejemplos: inferior con espejo en aVL y DI; lateral alta con espejo en DIII y aVF; anterior extenso con espejo inferior.</p>
<h4>Umbrales de elevación del ST (cuarta definición universal)</h4>
<ul><li>1 milímetro en todas las derivaciones, excepto V2 y V3.</li>
<li>V2 y V3: 2 milímetros en hombres de 40 años o más, 2.5 en hombres menores de 40 y 1.5 en mujeres.</li>
<li>V7 a V9: 0.5 milímetros. V3R y V4R: 0.5 milímetros (1 en hombres menores de 30 años).</li></ul>`,
clave:['Inferior: DII, DIII, aVF (coronaria derecha). Lateral: DI, aVL, V5, V6 (circunfleja). Septal V1 y V2, anterior V3 y V4 (descendente anterior).','Se necesitan dos derivaciones contiguas.','El cambio recíproco apoya el infarto.','Posterior: espejo en V1 a V3 y elevación en V7 a V9.'],
perla:'Infarto inferior: toma siempre V4R. Si hay infarto del ventrículo derecho, evita nitratos y diuréticos y da volumen si hay hipotensión.',
anim:[{t:'Con «Ver caras» activado, mira el infarto inferior: el ST está elevado en los recuadros azules (DII, DIII y aVF) y descendido en aVL (recíproco). En el corazón, la zona lesionada está abajo.',s:{def:'iam_inf',caras:1,lenta:0,bandas:0}},
{t:'Infarto anterior: la elevación está en V1 a V4 (rosa y amarillo). La arteria es la descendente anterior.',s:{def:'iam_ant',caras:1}},
{t:'Infarto lateral: elevación en DI, aVL, V5 y V6 (verde) con espejo inferior.',s:{def:'iam_lat',caras:1}},
{t:'Infarto posterior: no hay elevación en el trazo estándar, sino descenso del ST en V1 a V3. Es la imagen en espejo.',s:{def:'iam_post',caras:1}}],
prueba:{tipo:'derivs',titulo:'Marca la cara afectada',txt:'Observa el trazo y marca las derivaciones con elevación del ST.',rondas:[{def:'iam_inf',ok:[1,2,5],cara:'inferior (coronaria derecha o circunfleja)'},{def:'iam_lat',ok:[0,4,10,11],cara:'lateral (circunfleja o diagonal)'},{def:'iam_ant',ok:[6,7,8,9],cara:'anterior y septal (descendente anterior)'}]},
examen:[
{p:'Elevación del ST en DII, DIII y aVF con descenso en aVL. La arteria más probable es:',o:['Descendente anterior','Coronaria derecha','Primera diagonal','Tronco de la coronaria izquierda'],r:1,e:'Infarto inferior: coronaria derecha en la mayoría; el espejo en aVL es típico.'},
{p:'¿Qué derivaciones confirman un infarto posterior?',o:['V3R y V4R','V7 a V9','aVR y V1','DI y aVL'],r:1,e:'V7 a V9 miran directamente la pared posterior; una elevación de 0.5 milímetros o más lo confirma.'},
{p:'Mujer de 55 años con dolor torácico. ¿Cuál es el umbral de elevación del ST en V2 y V3 para ella?',o:['0.5 milímetros','1 milímetro','1.5 milímetros','2.5 milímetros'],r:2,e:'En mujeres el umbral en V2 y V3 es de 1.5 milímetros (cuarta definición universal del infarto).'},
{p:'Elevación del ST en V1 a V4. La cara y la arteria son:',o:['Inferior, coronaria derecha','Lateral, circunfleja','Anterior y septal, descendente anterior','Posterior, circunfleja'],r:2,e:'V1 y V2 septal, V3 y V4 anterior: descendente anterior.'}],
audio:[['¿Qué derivaciones ven la cara inferior?','DII, DIII y aVF. La arteria habitual es la coronaria derecha.'],['¿Qué derivaciones ven la cara lateral?','DI, aVL, V5 y V6. Circunfleja o diagonal.'],['¿Qué es un cambio recíproco?','El descenso del ST en la pared opuesta a la que tiene elevación; apoya el diagnóstico de infarto.'],['¿Qué haces en un infarto inferior?','Tomar V4R para buscar infarto del ventrículo derecho y, si lo hay, evitar nitratos y dar volumen si hay hipotensión.']],
refs:['UDMI','AHA6','SCA','G']}
],
[
/* ================= UNIDAD 2 · LECTURA EN 8 PASOS ================= */
{ /* 2.1 Ritmo */
exp:`<p>Lee siempre en el mismo orden: <b>ritmo, frecuencia, eje, PR, QRS, QT, ST y T, crecimientos</b>. Así no se te pasa nada. El primer paso es el ritmo; mira la tira de ritmo (DII).</p>
<h4>Tres preguntas</h4>
<ol><li><b>¿Es regular?</b> Compara la distancia entre ondas R. Puedes marcar dos R con el calibrador y desplazarlo.</li>
<li><b>¿Hay onda P antes de cada QRS y un QRS después de cada P?</b></li>
<li><b>¿La P es sinusal?</b> Positiva en DI, DII y aVF y negativa en aVR, con PR constante.</li></ol>
<h4>Criterios de ritmo sinusal</h4>
<ul><li>Onda P sinusal antes de cada QRS.</li><li>Intervalo PR constante, de 120 a 200 milisegundos.</li><li>Frecuencia de 60 a 100 por minuto (menos de 60 bradicardia sinusal; más de 100 taquicardia sinusal).</li></ul>
<h4>Patrones de irregularidad</h4>
<ul><li><b>Regularmente irregular:</b> la irregularidad se repite (bigeminismo, Wenckebach, arritmia sinusal respiratoria, que se acorta al inspirar y se alarga al espirar).</li>
<li><b>Irregularmente irregular:</b> sin patrón. Sin ondas P: <b>fibrilación auricular</b>. Con P de 3 o más formas distintas: <b>taquicardia auricular multifocal</b>.</li>
<li><b>Latido prematuro:</b> extrasístole auricular (P distinta, QRS estrecho) o ventricular (QRS ancho, sin P, pausa compensadora).</li></ul>`,
clave:['Orden fijo: ritmo, frecuencia, eje, PR, QRS, QT, ST y T, crecimientos.','Sinusal: P positiva en DII y negativa en aVR antes de cada QRS, PR constante.','Irregularmente irregular sin P = fibrilación auricular.','La arritmia sinusal respiratoria es normal, sobre todo en jóvenes.'],
perla:'Taquicardia irregularmente irregular sin ondas P: fibrilación auricular hasta demostrar lo contrario.',
anim:[{t:'Arritmia sinusal: hay P sinusal antes de cada QRS, pero la distancia entre latidos cambia con la respiración.',s:{def:'arritmia_sinusal',bandas:0,lenta:0}},
{t:'Fibrilación auricular: no hay ondas P (en el corazón las aurículas parpadean) y los QRS llegan sin ningún patrón.',s:{def:'fa'}},
{t:'Extrasístoles ventriculares: un latido adelantado, ancho, sin P, seguido de una pausa. En el corazón el impulso nace en el ventrículo.',s:{def:'ev'}}],
prueba:{tipo:'elige',titulo:'¿Qué ritmo es?',txt:'Mira el trazo del escenario en cada ronda.',rondas:[
 {def:'normal',p:'¿Cómo describes este ritmo?',o:['Sinusal regular','Fibrilación auricular','Ritmo de la unión','Taquicardia auricular multifocal'],r:0,e:'P sinusal antes de cada QRS, PR constante y distancias iguales.'},
 {def:'fa',p:'¿Cómo describes este ritmo?',o:['Sinusal con extrasístoles','Irregularmente irregular sin ondas P','Regular con P bloqueadas','Arritmia sinusal'],r:1,e:'No hay ondas P y los intervalos entre R no siguen ningún patrón: fibrilación auricular.'},
 {def:'arritmia_sinusal',p:'Hay P sinusal antes de cada QRS y las distancias cambian de forma cíclica. Es:',o:['Fibrilación auricular','Arritmia sinusal respiratoria','Bloqueo auriculoventricular','Taquicardia auricular multifocal'],r:1,e:'Variación cíclica con la respiración, con P sinusal: arritmia sinusal, un hallazgo normal.'},
 {def:'tam',p:'Ritmo irregular con ondas P de al menos tres formas distintas. Es:',o:['Fibrilación auricular','Flutter auricular','Taquicardia auricular multifocal (si pasa de 100 por minuto)','Ritmo sinusal'],r:2,e:'P de tres o más morfologías e irregular: taquicardia auricular multifocal, típica de la enfermedad pulmonar obstructiva crónica descompensada.'}]},
examen:[
{p:'¿Qué hallazgo NO es criterio de ritmo sinusal?',o:['P positiva en DII','P negativa en aVR','PR constante','QRS menor de 120 milisegundos'],r:3,e:'El ancho del QRS no define el ritmo sinusal: un ritmo sinusal puede tener bloqueo de rama.'},
{p:'Hombre de 68 años con palpitaciones. Trazo irregularmente irregular, sin ondas P, QRS estrecho a 130 por minuto. El diagnóstico es:',o:['Taquicardia sinusal','Flutter auricular 2:1','Fibrilación auricular con respuesta ventricular rápida','Taquicardia supraventricular por reentrada'],r:2,e:'Irregularmente irregular sin P: fibrilación auricular; a más de 110 por minuto se dice con respuesta ventricular rápida.'},
{p:'Joven sano con P sinusal antes de cada QRS y frecuencia que aumenta en la inspiración y disminuye en la espiración. Conducta:',o:['Holter y anticoagulación','Ninguna, es una variante normal','Betabloqueador','Marcapasos'],r:1,e:'La arritmia sinusal respiratoria es fisiológica (reflejo vagal).'}],
audio:[['¿Cuál es el orden de lectura?','Ritmo, frecuencia, eje, PR, QRS, QT, segmento ST y onda T, y crecimientos.'],['¿Cuáles son los criterios de ritmo sinusal?','P positiva en DI, DII y aVF y negativa en aVR antes de cada QRS, PR constante y frecuencia de 60 a 100.'],['¿Qué significa irregularmente irregular?','Que la distancia entre latidos cambia sin ningún patrón; sin ondas P es fibrilación auricular.'],['¿Qué es la arritmia sinusal respiratoria?','Una variación normal de la frecuencia con la respiración, con P sinusal en todos los latidos.']],
refs:['G','AHA4','CTO']},

{ /* 2.2 Frecuencia */
exp:`<p>Hay tres métodos. Elige según el ritmo.</p>
<h4>1. Método de 300 (rápido, ritmo regular)</h4>
<p>Cuenta los <b>cuadros grandes</b> entre dos R seguidas y divide 300 entre ese número. Memoriza la secuencia: una R cae sobre una línea gruesa; las siguientes líneas valen <b>300, 150, 100, 75, 60, 50</b>.</p>
<h4>2. Método de 1500 (preciso, ritmo regular)</h4>
<p>Cuenta los <b>cuadros chicos</b> entre dos R y divide 1500 entre ese número. Ejemplo: 20 cuadros chicos → 75 por minuto.</p>
<h4>3. Método de 6 segundos (ritmo irregular)</h4>
<p>Cuenta los QRS que hay en 6 segundos (30 cuadros grandes) y multiplica por 10. Es el método para la fibrilación auricular. En la tira de ritmo de 10 segundos también puedes contar todos los QRS y multiplicar por 6.</p>
<h4>Interpretación</h4>
<ul><li>Menos de 60 por minuto: bradicardia.</li><li>60 a 100: normal.</li><li>Más de 100: taquicardia. Una taquicardia regular de 150 por minuto con QRS estrecho debe hacerte buscar flutter auricular 2:1.</li></ul>
<p>Si las aurículas y los ventrículos van a distinta frecuencia (bloqueos, disociación), calcula las dos por separado: la de las P y la de los QRS.</p>`,
clave:['300 entre cuadros grandes; 1500 entre cuadros chicos; QRS en 6 segundos × 10.','Secuencia: 300, 150, 100, 75, 60, 50.','Irregular: usa el método de 6 segundos.','En los bloqueos calcula por separado la frecuencia auricular y la ventricular.'],
perla:'Taquicardia regular de QRS estrecho a 150 por minuto exacta: busca ondas F de flutter con conducción 2:1 en DII, DIII, aVF y V1.',
anim:[{t:'Ritmo a 75 por minuto: entre R y R hay 4 cuadros grandes (300 ÷ 4 = 75), o 20 cuadros chicos (1500 ÷ 20 = 75). Usa el calibrador para comprobarlo.',s:{def:'normal',par:{rate:75},pausa:1}},
{t:'Taquicardia sinusal: menos cuadros entre R y R. Cuenta y divide.',s:{def:'taqui_sinusal',par:{rate:125},pausa:0}},
{t:'Fibrilación auricular: el ritmo es irregular, así que cuenta los QRS en la tira de 10 segundos y multiplica por 6.',s:{def:'fa',pausa:0}}],
prueba:{tipo:'elige',titulo:'Calcula la frecuencia',txt:'Usa el calibrador o cuenta cuadros en la tira de ritmo.',rondas:[
 {def:'normal',par:{rate:75},p:'Ritmo regular. ¿Cuál es la frecuencia?',o:['50 por minuto','75 por minuto','100 por minuto','150 por minuto'],r:1,e:'4 cuadros grandes entre R y R: 300 ÷ 4 = 75.'},
 {def:'bradi_sinusal',par:{rate:50},p:'¿Cuál es la frecuencia?',o:['50 por minuto','60 por minuto','75 por minuto','40 por minuto'],r:0,e:'6 cuadros grandes: 300 ÷ 6 = 50. Bradicardia sinusal.'},
 {def:'taqui_sinusal',par:{rate:150},p:'¿Cuál es la frecuencia?',o:['100 por minuto','125 por minuto','150 por minuto','200 por minuto'],r:2,e:'2 cuadros grandes: 300 ÷ 2 = 150.'},
 {def:'fa',par:{rate:110},p:'Ritmo irregular. Cuenta los QRS de la tira de 10 segundos y multiplica por 6. ¿Qué intervalo es el más cercano?',o:['50 a 70 por minuto','90 a 130 por minuto','150 a 180 por minuto','Más de 200 por minuto'],r:1,e:'La frecuencia media de este trazo es de unos 110 por minuto; en ritmos irregulares siempre se informa la frecuencia promedio.'}]},
examen:[
{p:'Entre dos R hay 25 cuadros chicos. La frecuencia es:',o:['50 por minuto','60 por minuto','75 por minuto','100 por minuto'],r:1,e:'1500 ÷ 25 = 60 por minuto.'},
{p:'¿Qué método es el adecuado en la fibrilación auricular?',o:['300 entre cuadros grandes','1500 entre cuadros chicos','Contar QRS en 6 segundos y multiplicar por 10','Medir solo un intervalo RR'],r:2,e:'Con ritmo irregular cualquier intervalo aislado engaña; se cuenta durante 6 segundos.'},
{p:'Taquicardia regular de QRS estrecho a 150 por minuto exactos. Debes descartar primero:',o:['Taquicardia sinusal','Flutter auricular con conducción 2:1','Fibrilación ventricular','Bloqueo de rama derecha'],r:1,e:'El flutter típico tiene aurículas a unos 300 por minuto; con conducción 2:1 el ventrículo late a 150.'}],
audio:[['¿Cómo calculas la frecuencia con cuadros grandes?','Divides 300 entre el número de cuadros grandes que hay entre dos ondas R.'],['¿Y con cuadros chicos?','Divides 1500 entre el número de cuadros chicos entre dos R.'],['¿Qué método usas si el ritmo es irregular?','Cuentas los QRS en 6 segundos y multiplicas por 10.'],['¿Cuál es la secuencia de líneas gruesas?','300, 150, 100, 75, 60 y 50.']],
refs:['G','CTO']},

{ /* 2.3 Eje eléctrico */
exp:`<p>El eje es la dirección promedio de la activación ventricular en el plano frontal. Se expresa en grados sobre el sistema hexaxial (DI a 0°, aVF a +90°).</p>
<h4>Valores</h4>
<ul><li><b>Normal:</b> de −30° a +90°.</li><li><b>Desviado a la izquierda:</b> de −30° a −90°.</li><li><b>Desviado a la derecha:</b> de +90° a +180°.</li><li><b>Extremo</b> (tierra de nadie): de −90° a ±180°.</li></ul>
<h4>Método rápido: DI y aVF</h4>
<ul><li>DI positivo y aVF positivo: normal (0° a +90°).</li>
<li>DI positivo y aVF negativo: mira DII. Si DII es positivo, el eje está entre 0° y −30° (normal); si es negativo, desviación a la izquierda.</li>
<li>DI negativo y aVF positivo: desviación a la derecha.</li>
<li>DI negativo y aVF negativo: eje extremo.</li></ul>
<h4>Método de la derivación isodifásica</h4>
<p>Busca la derivación del plano frontal con el QRS más isodifásico (tan positivo como negativo). El eje es <b>perpendicular</b> a ella, hacia la derivación perpendicular en la que el QRS es positivo. Ejemplo: QRS isodifásico en DIII (+120°) → el eje es +30° o −150°; si DI es positivo, el eje es +30°.</p>
<h4>Causas frecuentes</h4>
<ul><li><b>Izquierda:</b> hemibloqueo anterior izquierdo (la causa más común), hipertrofia ventricular izquierda, infarto inferior, preexcitación.</li>
<li><b>Derecha:</b> hipertrofia ventricular derecha, tromboembolia pulmonar, enfermedad pulmonar obstructiva crónica, hemibloqueo posterior izquierdo, infarto lateral, personas delgadas y niños, dextrocardia.</li></ul>`,
clave:['Normal de −30° a +90°.','DI y aVF positivos = normal; DI positivo con aVF negativo: decide con DII.','El eje es perpendicular a la derivación isodifásica.','Izquierda: hemibloqueo anterior izquierdo. Derecha: sobrecarga derecha.'],
perla:'Eje izquierdo (más allá de −45°) con qR en aVL y rS en DII, DIII y aVF: hemibloqueo anterior izquierdo.',
anim:[{t:'Gira el vector en la rueda hexaxial de la pestaña «Pruébalo tú»: el trazo del escenario cambia al momento. Aquí ves un eje normal.',s:{def:'@eje:60'}},
{t:'Eje a −60°: DI positivo, aVF y DII negativos. Desviación a la izquierda, como en el hemibloqueo anterior izquierdo.',s:{def:'@eje:-60'}},
{t:'Eje a +120°: DI negativo y aVF positivo. Desviación a la derecha.',s:{def:'@eje:120'}}],
prueba:{tipo:'eje',titulo:'Rueda hexaxial',txt:'Arrastra la flecha. Las derivaciones se vuelven positivas, negativas o isodifásicas, y el trazo del escenario cambia igual.',rondas:[
 {def:'@eje:-50',p:'Mira DI, DII y aVF en el escenario. ¿Cómo está el eje?',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:1,e:'DI positivo, aVF negativo y DII negativo: desviación a la izquierda.'},
 {def:'@eje:130',p:'¿Cómo está el eje?',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:2,e:'DI negativo con aVF positivo: desviación a la derecha.'},
 {def:'@eje:-10',p:'DI positivo, aVF ligeramente negativo y DII positivo. El eje es:',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:0,e:'Con DII positivo el eje está entre 0° y −30°: todavía normal.'},
 {def:'@eje:-150',p:'¿Cómo está el eje?',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:3,e:'DI y aVF negativos: eje extremo (piensa en ritmo ventricular o electrodos invertidos).'}]},
examen:[
{p:'QRS positivo en DI, negativo en aVF y negativo en DII. El eje es:',o:['Normal','Desviado a la izquierda','Desviado a la derecha','Extremo'],r:1,e:'DII negativo ubica el eje más allá de −30°: desviación a la izquierda.'},
{p:'Mujer de 30 años con disnea súbita, taquicardia y patrón S1Q3T3. El eje esperado es:',o:['Desviado a la izquierda','Desviado a la derecha','Extremo','Sin cambios'],r:1,e:'La sobrecarga aguda del ventrículo derecho en la tromboembolia pulmonar desvía el eje a la derecha.'},
{p:'El QRS es isodifásico en aVL (−30°) y positivo en DII. El eje es aproximadamente:',o:['−30°','+60°','+150°','−120°'],r:1,e:'Perpendicular a aVL son +60° y −120°; como DII (+60°) es positivo, el eje es +60°.'},
{p:'La causa más frecuente de desviación del eje a la izquierda es:',o:['Hipertrofia ventricular derecha','Hemibloqueo anterior izquierdo','Tromboembolia pulmonar','Dextrocardia'],r:1,e:'El hemibloqueo anterior izquierdo es la causa más común de eje izquierdo.'}],
audio:[['¿Cuál es el eje normal?','De menos 30 a más 90 grados.'],['¿Cómo usas DI y aVF?','Si ambos son positivos, el eje es normal; DI positivo con aVF negativo obliga a mirar DII; DI negativo con aVF positivo es desviación a la derecha.'],['¿Qué es la derivación isodifásica?','La que tiene el QRS tan positivo como negativo; el eje es perpendicular a ella.'],['Di dos causas de eje a la derecha.','Hipertrofia ventricular derecha y tromboembolia pulmonar; también el hemibloqueo posterior izquierdo.']],
refs:['G','AHA3','CTO']},

{ /* 2.4 Intervalo PR */
exp:`<p>Mide el PR desde el <b>inicio de la onda P</b> hasta el <b>inicio del QRS</b>, en la derivación donde se vea más largo (habitualmente DII). Normal: <b>120 a 200 milisegundos</b> (3 a 5 cuadros chicos).</p>
<h4>PR largo (más de 200 milisegundos)</h4>
<ul><li><b>Bloqueo auriculoventricular de primer grado:</b> PR largo y constante, todas las P conducen.</li>
<li><b>Segundo grado Mobitz I (Wenckebach):</b> el PR se alarga latido a latido hasta que una P no conduce; después de la pausa el PR vuelve a ser corto. Suele estar en el nodo y ser benigno.</li>
<li><b>Segundo grado Mobitz II:</b> PR constante (normal o largo) y de pronto una P no conduce. Está por debajo del nodo, con riesgo de bloqueo completo: indica marcapasos.</li>
<li><b>Bloqueo 2:1:</b> una P sí y otra no; no se puede distinguir Mobitz I de II solo con ese trazo (el QRS ancho sugiere Mobitz II).</li>
<li><b>Tercer grado:</b> ninguna P conduce; las P y los QRS van cada uno a su ritmo (el PR cambia todo el tiempo).</li></ul>
<h4>PR corto (menos de 120 milisegundos)</h4>
<ul><li><b>Preexcitación (Wolff-Parkinson-White):</b> PR corto con onda delta (empastamiento inicial del QRS) y QRS ancho.</li>
<li><b>Ritmo de la unión o auricular bajo:</b> P negativa en DII, DIII y aVF con PR corto (o P después del QRS).</li></ul>
<h4>Segmento PR</h4>
<p>El <b>descenso del segmento PR</b> (con elevación en aVR) es característico de la pericarditis aguda.</p>`,
clave:['PR normal 120 a 200 milisegundos, medido desde el inicio de la P.','Primer grado: PR largo constante. Wenckebach: se alarga hasta que una P no pasa. Mobitz II: PR fijo y P que no pasa.','PR corto con onda delta: preexcitación.','Descenso del segmento PR: pericarditis.'],
perla:'Mobitz II o bloqueo de tercer grado en un paciente con síntomas: marcapasos (transcutáneo mientras tanto). La atropina sirve poco si el bloqueo está por debajo del nodo.',
anim:[{t:'Bloqueo de primer grado: activa las bandas de ondas y mira la medida del PR debajo del trazo: más de 200 milisegundos, igual en todos los latidos.',s:{def:'bav1',bandas:1,lenta:0}},
{t:'Wenckebach: el PR se alarga en cada latido hasta que una P se bloquea. En el corazón, el nodo se pinta de rojo cuando la P no pasa.',s:{def:'wenck',bandas:1}},
{t:'Mobitz II: el PR no cambia y de pronto una P no conduce.',s:{def:'mobitz2',bandas:1}},
{t:'Preexcitación: PR corto, onda delta y una vía accesoria (línea rosa en el corazón) que se salta el nodo.',s:{def:'wpw',bandas:1}}],
prueba:{tipo:'elige',titulo:'Identifica el trastorno del PR',txt:'Usa las bandas de ondas y el calibrador.',rondas:[
 {def:'bav1',p:'¿Qué ves?',o:['PR normal','Bloqueo auriculoventricular de primer grado','Wenckebach','Preexcitación'],r:1,e:'PR mayor de 200 milisegundos, constante, y todas las P conducen.'},
 {def:'wenck',p:'¿Qué ves?',o:['Mobitz II','Wenckebach (Mobitz I)','Bloqueo completo','Extrasístoles auriculares bloqueadas'],r:1,e:'PR que se alarga progresivamente hasta que una P no conduce.'},
 {def:'mobitz2',p:'¿Qué ves?',o:['Wenckebach','Mobitz II','Primer grado','Ritmo sinusal normal'],r:1,e:'PR constante con P que de pronto no conduce: Mobitz II, indicación de marcapasos.'},
 {def:'wpw',p:'¿Qué ves?',o:['Bloqueo de rama derecha','Preexcitación (PR corto con onda delta)','Ritmo de la unión','Primer grado'],r:1,e:'PR corto, onda delta y QRS ancho: patrón de Wolff-Parkinson-White.'}]},
examen:[
{p:'Hombre de 75 años con mareo. PR constante de 180 milisegundos y cada tercer onda P no va seguida de QRS; QRS de 140 milisegundos. El diagnóstico y la conducta son:',o:['Wenckebach; observar','Mobitz II; marcapasos','Primer grado; nada','Bloqueo completo; atropina como tratamiento definitivo'],r:1,e:'PR fijo con P bloqueadas y QRS ancho: Mobitz II, infranodal, con indicación de marcapasos.'},
{p:'El hallazgo que define el bloqueo auriculoventricular de primer grado es:',o:['PR mayor de 200 milisegundos con todas las P conducidas','PR que se alarga progresivamente','P no conducidas con PR fijo','Disociación auriculoventricular'],r:0,e:'Es solo un retraso: todas las P conducen.'},
{p:'Joven con palpitaciones. PR de 100 milisegundos, empastamiento inicial del QRS y QRS de 120 milisegundos. Corresponde a:',o:['Ritmo de la unión','Preexcitación ventricular','Bloqueo de rama izquierda','Hiperpotasemia'],r:1,e:'PR corto con onda delta: vía accesoria (Wolff-Parkinson-White).'},
{p:'Descenso del segmento PR en derivaciones inferiores con elevación del PR en aVR sugiere:',o:['Infarto auricular','Pericarditis aguda','Hipopotasemia','Bloqueo de primer grado'],r:1,e:'Es un signo característico de pericarditis aguda.'}],
audio:[['¿Cuánto mide el PR normal?','De 120 a 200 milisegundos.'],['¿Cómo es el Wenckebach?','El PR se alarga latido a latido hasta que una onda P no conduce; después vuelve a empezar.'],['¿Cómo es el Mobitz II?','El PR es constante y de pronto una P no conduce; indica marcapasos.'],['¿Qué significa un PR corto con onda delta?','Preexcitación por una vía accesoria, el patrón de Wolff-Parkinson-White.']],
refs:['BRADI','G','CTO']},

{ /* 2.5 Complejo QRS */
exp:`<p>Del QRS se evalúan tres cosas: <b>duración, morfología y voltaje</b>, además de buscar ondas Q.</p>
<h4>Duración</h4>
<ul><li>Normal: menos de 120 milisegundos (habitual 80 a 100).</li><li>110 a 119: retraso de la conducción incompleto.</li>
<li>120 o más: <b>QRS ancho</b>. Causas: bloqueo de rama, ritmo ventricular o marcapasos, preexcitación, hiperpotasemia, fármacos que bloquean el sodio (clase Ic, antidepresivos tricíclicos).</li></ul>
<h4>Bloqueos de rama (QRS de 120 milisegundos o más)</h4>
<ul><li><b>Rama derecha:</b> rsR' («orejas de conejo») en V1 y V2; S ancha y empastada en DI, aVL, V5 y V6. La T va al lado contrario de la parte final del QRS.</li>
<li><b>Rama izquierda:</b> R ancha, empastada o con muesca en DI, aVL, V5 y V6, sin q septal; QS o rS en V1. Dificulta diagnosticar infarto (usa los criterios de Sgarbossa).</li></ul>
<h4>Progresión de la R en las precordiales</h4>
<p>La R crece de V1 a V5 y la S disminuye. La <b>zona de transición</b> (R igual a S) suele estar en V3 o V4. Una pobre progresión de R sugiere infarto anterior antiguo, hipertrofia o electrodos mal colocados.</p>
<h4>Ondas Q patológicas</h4>
<p>Según la cuarta definición universal: en V2 y V3, cualquier Q de 20 milisegundos o más (o complejo QS); en DI, DII, aVL, aVF y V4 a V6, Q de 30 milisegundos o más y de al menos 1 milímetro de profundidad, en dos derivaciones contiguas. Indican necrosis (infarto antiguo). Una q pequeña en DIII o aVR es normal.</p>
<h4>Voltaje</h4>
<ul><li><b>Bajo voltaje:</b> QRS menor de 5 milímetros en todas las de miembros o menor de 10 en todas las precordiales. Causas: derrame pericárdico, obesidad, enfisema, hipotiroidismo, miocardiopatía infiltrativa.</li>
<li><b>Voltaje alto:</b> hipertrofia ventricular (lección 2.8) o personas jóvenes y delgadas.</li></ul>`,
clave:['QRS normal menor de 120 milisegundos; 120 o más es ancho.','Rama derecha: rsR\' en V1 y S ancha en DI y V6. Rama izquierda: R ancha en DI y V6 sin q, QS en V1.','Transición normal en V3 o V4.','Q patológica: 30 milisegundos o más y 1 milímetro de profundidad en dos contiguas (en V2 y V3, 20 milisegundos).'],
perla:'Bloqueo de rama izquierda nuevo y dolor torácico: ya no se trata automáticamente como infarto; usa los criterios de Sgarbossa y el estado clínico del paciente.',
anim:[{t:'Bloqueo de rama derecha: en el corazón la rama derecha tiene una cruz roja y el ventrículo derecho se activa tarde. Mira V1 (rsR\') y la S ancha de DI y V6.',s:{def:'brd',lenta:1,bandas:0}},
{t:'Bloqueo de rama izquierda: ahora es el ventrículo izquierdo el que se activa tarde. R ancha en DI, aVL, V5 y V6, y QS en V1.',s:{def:'bri',lenta:1}},
{t:'Extrasístole ventricular: el QRS es ancho porque nace en el músculo y no usa el sistema de Purkinje.',s:{def:'ev',lenta:0}}],
prueba:{tipo:'elige',titulo:'Analiza el QRS',txt:'Mira V1, DI y V6 en el escenario.',rondas:[
 {def:'brd',p:'¿Qué trastorno es?',o:['Bloqueo de rama derecha','Bloqueo de rama izquierda','Preexcitación','Normal'],r:0,e:'rsR\' en V1 y S ancha en DI y V6.'},
 {def:'bri',p:'¿Qué trastorno es?',o:['Bloqueo de rama derecha','Bloqueo de rama izquierda','Hemibloqueo anterior','Hipertrofia ventricular derecha'],r:1,e:'R ancha sin q en DI y V6, QS en V1, QRS de 120 milisegundos o más.'},
 {def:'derrame',p:'Los QRS son pequeños y cambian de altura latido a latido. Piensa en:',o:['Hipertrofia ventricular izquierda','Derrame pericárdico con alternancia eléctrica','Bloqueo de rama','Hiperpotasemia'],r:1,e:'Bajo voltaje con alternancia eléctrica: el corazón se balancea dentro del derrame.'}]},
examen:[
{p:'QRS de 150 milisegundos con rsR\' en V1 y S ancha en DI y V6. El diagnóstico es:',o:['Bloqueo de rama izquierda','Bloqueo de rama derecha','Hemibloqueo posterior','Preexcitación'],r:1,e:'Patrón clásico de bloqueo completo de rama derecha.'},
{p:'¿Cuál es criterio de bajo voltaje?',o:['QRS menor de 5 milímetros en todas las derivaciones de miembros','R en aVL mayor de 11 milímetros','Q mayor de 40 milisegundos','QRS mayor de 120 milisegundos'],r:0,e:'Menos de 5 milímetros en todas las de miembros o menos de 10 en todas las precordiales.'},
{p:'Una onda Q de 40 milisegundos y 3 milímetros de profundidad en DII, DIII y aVF indica:',o:['Variante normal','Infarto inferior antiguo','Bloqueo de rama derecha','Hiperpotasemia'],r:1,e:'Q patológica en dos o más derivaciones inferiores contiguas: necrosis inferior.'},
{p:'¿Qué electrolito, en exceso, puede ensanchar el QRS hasta un patrón sinusoidal?',o:['Calcio','Potasio','Magnesio','Sodio'],r:1,e:'La hiperpotasemia grave ensancha el QRS y lo une con la T: es una urgencia (gluconato de calcio).'}],
audio:[['¿Cuánto mide un QRS normal?','Menos de 120 milisegundos.'],['¿Cómo es el bloqueo de rama derecha?','QRS ancho con rsR prima en V1 y S ancha en DI y V6.'],['¿Cómo es el bloqueo de rama izquierda?','QRS ancho con R ancha y sin q en DI, aVL, V5 y V6, y QS en V1.'],['¿Dónde está la transición normal de la R?','En V3 o V4, donde la R es igual a la S.']],
refs:['AHA3','UDMI','G','CTO']},

{ /* 2.6 Intervalo QT */
exp:`<p>El QT va del <b>inicio del QRS al final de la onda T</b>. Representa toda la actividad eléctrica de los ventrículos. Mídelo en la derivación donde sea más largo (habitualmente DII, V2 o V3) y sin incluir la onda U.</p>
<h4>Corrección por frecuencia</h4>
<p>A mayor frecuencia, menor QT; por eso se corrige:</p>
<ul><li><b>Bazett:</b> QT corregido = QT ÷ raíz cuadrada del intervalo RR (en segundos). El más usado, pero sobrecorrige a frecuencias altas.</li>
<li><b>Fridericia:</b> QT ÷ raíz cúbica del RR. Más exacto con taquicardia o bradicardia.</li>
<li>Regla rápida: con frecuencia de 60 a 100, si el QT mide menos de la mitad del RR, probablemente es normal.</li></ul>
<p>La calculadora de QT corregido está en Herramientas de GECHIEN.</p>
<h4>Valores</h4>
<ul><li>Normal: menor de <b>450 milisegundos en hombres</b> y menor de <b>460 en mujeres</b>.</li>
<li><b>500 o más</b>: riesgo alto de torsade de pointes.</li><li>QT corto: menor de 340 a 360 milisegundos (hipercalcemia, digoxina, síndrome de QT corto).</li></ul>
<h4>Causas de QT largo</h4>
<ul><li><b>Fármacos:</b> antiarrítmicos Ia y III (amiodarona, sotalol), macrólidos, fluoroquinolonas, haloperidol, ondansetrón, metadona, antidepresivos tricíclicos.</li>
<li><b>Electrolitos:</b> hipopotasemia, hipomagnesemia, hipocalcemia.</li>
<li>Congénito, hipotermia, isquemia, hemorragia intracraneal, bradicardia intensa.</li></ul>`,
clave:['QT: del inicio del QRS al final de la T.','Bazett: QT ÷ raíz cuadrada del RR. Fridericia: raíz cúbica.','Normal: menor de 450 milisegundos (hombres) o 460 (mujeres); 500 o más es riesgo alto.','Fármacos, hipopotasemia, hipomagnesemia e hipocalcemia alargan el QT.'],
perla:'Torsade de pointes: sulfato de magnesio 2 gramos intravenosos; corrige potasio y magnesio y suspende los fármacos que alargan el QT.',
anim:[{t:'Activa las bandas de ondas: debajo del trazo aparece medido el QT del último latido. Este es un QT normal.',s:{def:'normal',bandas:1}},
{t:'QT largo: la T empieza y termina más lejos del QRS. Mueve el control de QT corregido en el atlas para alargarlo más.',s:{def:'qtlargo',bandas:1}},
{t:'Torsade de pointes: taquicardia ventricular polimorfa que gira alrededor de la línea de base; aparece sobre un QT largo.',s:{def:'torsade',bandas:0}}],
prueba:{tipo:'qtc',titulo:'Calcula el QT corregido',txt:'Mide el QT y el RR con el calibrador del escenario, escríbelos y compara con la fórmula de Bazett.'},
examen:[
{p:'QT medido de 400 milisegundos con RR de 0.64 segundos. El QT corregido por Bazett es:',o:['400 milisegundos','450 milisegundos','500 milisegundos','560 milisegundos'],r:2,e:'Raíz cuadrada de 0.64 = 0.8; 400 ÷ 0.8 = 500 milisegundos: prolongado y de riesgo.'},
{p:'¿Cuál de estos fármacos alarga el QT?',o:['Amoxicilina','Claritromicina','Paracetamol','Metformina'],r:1,e:'Los macrólidos (claritromicina, eritromicina) alargan el QT.'},
{p:'Mujer con QT corregido de 520 milisegundos que presenta taquicardia ventricular polimorfa con pulso. El tratamiento inicial es:',o:['Amiodarona','Sulfato de magnesio 2 gramos intravenosos','Adenosina','Verapamilo'],r:1,e:'En la torsade de pointes el magnesio es de primera elección; la amiodarona alarga aún más el QT.'},
{p:'¿Qué alteración electrolítica acorta el QT?',o:['Hipocalcemia','Hipercalcemia','Hipopotasemia','Hipomagnesemia'],r:1,e:'La hipercalcemia acorta la fase 2 (segmento ST) y el QT.'}],
audio:[['¿Desde dónde hasta dónde se mide el QT?','Desde el inicio del QRS hasta el final de la onda T.'],['¿Cuál es la fórmula de Bazett?','QT corregido igual a QT entre la raíz cuadrada del intervalo RR en segundos.'],['¿Cuál es el QT corregido normal?','Menor de 450 milisegundos en hombres y menor de 460 en mujeres; 500 o más es riesgo alto.'],['¿Qué das en torsade de pointes?','Sulfato de magnesio, 2 gramos intravenosos, y corriges potasio y magnesio.']],
refs:['AHA4','G','CTO']},

{ /* 2.7 Segmento ST y onda T */
exp:`<p>Compara el <b>punto J</b> (final del QRS) con la línea de base (segmento TP o PR) y luego mira la forma de la T.</p>
<h4>Elevación del ST</h4>
<ul><li><b>Infarto agudo:</b> elevación convexa (en «lomo de delfín»), en derivaciones de una cara, con cambio recíproco. Umbrales en la lección 1.6.</li>
<li><b>Pericarditis:</b> elevación cóncava y difusa (casi todas las derivaciones), sin recíprocos salvo aVR y V1, con descenso del PR.</li>
<li><b>Repolarización precoz:</b> elevación cóncava con muesca en el punto J, en jóvenes; estable en el tiempo.</li>
<li>Otras: bloqueo de rama izquierda, hipertrofia ventricular izquierda, Brugada, aneurisma ventricular, hiperpotasemia.</li></ul>
<h4>Descenso del ST</h4>
<ul><li><b>Isquemia subendocárdica:</b> descenso horizontal o descendente de 0.5 milímetros o más en dos derivaciones contiguas. Si es difuso con elevación en aVR, piensa en tronco o tres vasos.</li>
<li><b>Recíproco</b> de una elevación en la cara opuesta.</li>
<li><b>Digoxina:</b> descenso «en cubeta» (cóncavo) con QT corto.</li>
<li>Sobrecarga ventricular, hipopotasemia, infarto posterior (en V1 a V3).</li></ul>
<h4>Onda T</h4>
<ul><li><b>Picuda y alta:</b> hiperpotasemia (estrecha y simétrica) o fase hiperaguda del infarto (ancha).</li>
<li><b>Invertida:</b> isquemia, evolución del infarto, Wellens (V2 y V3, estenosis crítica de la descendente anterior), sobrecarga ventricular, bloqueo de rama, tromboembolia pulmonar (V1 a V4), eventos del sistema nervioso central (T gigantes invertidas).</li>
<li><b>Aplanada</b> con U prominente: hipopotasemia.</li></ul>`,
clave:['Compara el punto J con el segmento TP o PR.','Infarto: elevación convexa, localizada y con recíproco. Pericarditis: cóncava, difusa y con descenso del PR.','Descenso difuso con elevación en aVR: tronco o tres vasos.','T picuda: hiperpotasemia o hiperaguda; T invertida en V2 y V3 sin dolor: Wellens.'],
perla:'Síndrome de Wellens: T profundas o bifásicas en V2 y V3 en un paciente ya sin dolor. No hacer prueba de esfuerzo: va a coronariografía.',
anim:[{t:'Infarto anterior agudo: elevación convexa del ST en V1 a V4 con descenso recíproco inferior. En el corazón, la zona lesionada es la anterior.',s:{def:'iam_ant',caras:1,bandas:0}},
{t:'Pericarditis: elevación cóncava en casi todas las derivaciones y descenso del segmento PR. El pericardio se ve inflamado en el corazón.',s:{def:'pericarditis',caras:1}},
{t:'Isquemia subendocárdica difusa: descenso del ST en muchas derivaciones con elevación en aVR.',s:{def:'subendo',caras:0}},
{t:'Wellens: T invertidas profundas en V2 y V3. Indica estenosis crítica de la descendente anterior.',s:{def:'wellens',caras:1}}],
prueba:{tipo:'elige',titulo:'¿Qué le pasa al ST?',txt:'Activa «Ver caras» si te ayuda.',rondas:[
 {def:'iam_inf',p:'¿Qué ves?',o:['Pericarditis','Infarto inferior con elevación del ST','Repolarización precoz','Isquemia subendocárdica'],r:1,e:'Elevación en DII, DIII y aVF con recíproco en aVL.'},
 {def:'pericarditis',p:'¿Qué ves?',o:['Infarto anterior','Pericarditis aguda','Hiperpotasemia','Brugada'],r:1,e:'Elevación cóncava difusa con descenso del PR.'},
 {def:'digital',p:'Descenso del ST «en cubeta» con QT corto. Sugiere:',o:['Isquemia','Efecto de la digoxina','Hipocalcemia','Infarto posterior'],r:1,e:'Es el efecto digitálico; no significa intoxicación por sí solo.'},
 {def:'hiperk',p:'T alta, estrecha y simétrica. Piensa en:',o:['Hipopotasemia','Hiperpotasemia','Hipercalcemia','Repolarización precoz'],r:1,e:'T picuda en «tienda de campaña»: hiperpotasemia.'}]},
examen:[
{p:'Hombre de 25 años con dolor torácico que mejora al inclinarse hacia adelante. Elevación cóncava del ST en casi todas las derivaciones y descenso del PR. El tratamiento de primera línea es:',o:['Trombólisis','Ácido acetilsalicílico o antiinflamatorio no esteroideo más colchicina','Heparina','Cateterismo urgente'],r:1,e:'Pericarditis aguda: antiinflamatorio (ácido acetilsalicílico o ibuprofeno) más colchicina (Guía 2025 de la Sociedad Europea de Cardiología).'},
{p:'Descenso difuso del ST en 8 derivaciones con elevación del ST en aVR sugiere:',o:['Pericarditis','Isquemia del tronco de la coronaria izquierda o de tres vasos','Repolarización precoz','Efecto digitálico'],r:1,e:'Es el patrón de isquemia subendocárdica difusa por lesión del tronco o enfermedad de tres vasos.'},
{p:'Paciente que tuvo dolor anginoso ayer, hoy asintomático, con T profundas invertidas en V2 y V3. Lo indicado es:',o:['Prueba de esfuerzo','Alta con ácido acetilsalicílico','Coronariografía','Holter'],r:2,e:'Síndrome de Wellens: estenosis crítica de la descendente anterior; la prueba de esfuerzo está contraindicada.'}],
audio:[['¿Con qué comparas el segmento ST?','Con la línea de base, el segmento TP o el segmento PR.'],['¿Cómo diferencias infarto de pericarditis?','El infarto es convexo, localizado y con cambio recíproco; la pericarditis es cóncava, difusa y con descenso del PR.'],['¿Qué sugiere la elevación del ST en aVR con descenso difuso?','Isquemia del tronco de la coronaria izquierda o de tres vasos.'],['¿Qué es el síndrome de Wellens?','T invertidas profundas o bifásicas en V2 y V3 sin dolor; indica estenosis crítica de la descendente anterior.']],
refs:['AHA4','AHA6','UDMI','SCA','PERI','G']},

{ /* 2.8 Crecimientos e hipertrofias */
exp:`<p>Los criterios de voltaje solo valen con calibración estándar (10 milímetros por milivoltio) y en adultos.</p>
<h4>Crecimiento auricular derecho (P pulmonar)</h4>
<p>P alta y picuda: <b>más de 2.5 milímetros en DII</b> (o más de 1.5 en la parte inicial de V1). Causas: hipertensión pulmonar, enfermedad pulmonar obstructiva crónica, cardiopatías congénitas.</p>
<h4>Crecimiento auricular izquierdo (P mitral)</h4>
<p>P ancha, <b>120 milisegundos o más</b>, con muesca en DII; en V1, porción negativa final de al menos 1 milímetro de profundidad y 40 milisegundos de duración. Causas: estenosis mitral, hipertensión, insuficiencia mitral.</p>
<h4>Hipertrofia ventricular izquierda</h4>
<ul><li><b>Sokolow-Lyon:</b> S en V1 + R en V5 o V6 de <b>35 milímetros o más</b>.</li>
<li><b>Cornell:</b> R en aVL + S en V3 mayor de <b>28 milímetros en hombres</b> o <b>20 en mujeres</b>.</li>
<li>R en aVL de 11 milímetros o más.</li>
<li>Apoyan: crecimiento auricular izquierdo, eje izquierdo y <b>patrón de sobrecarga</b> (descenso del ST e inversión asimétrica de la T en V5, V6, DI y aVL).</li></ul>
<h4>Hipertrofia ventricular derecha</h4>
<ul><li>R mayor que S en V1 (R/S mayor de 1) o R en V1 de 7 milímetros o más.</li><li>Desviación del eje a la derecha.</li><li>S profunda en V5 y V6; sobrecarga derecha en V1 a V3.</li></ul>
<p>Si encuentras R alta en V1, descarta antes infarto posterior, bloqueo de rama derecha, preexcitación y dextrocardia.</p>`,
clave:['P mayor de 2.5 milímetros en DII: aurícula derecha. P de 120 milisegundos o más con muesca: aurícula izquierda.','Sokolow-Lyon: S V1 + R V5 o V6 de 35 milímetros o más.','Cornell: R aVL + S V3 mayor de 28 (hombres) o 20 (mujeres).','Derecha: R/S mayor de 1 en V1 y eje a la derecha.'],
perla:'Hipertenso con S en V1 + R en V5 de 38 milímetros y T asimétricas invertidas en V5 y V6: hipertrofia ventricular izquierda con sobrecarga.',
anim:[{t:'Hipertrofia ventricular izquierda: QRS muy altos en las precordiales y patrón de sobrecarga en V5 y V6. En el corazón la pared del ventrículo izquierdo es más gruesa.',s:{def:'hvi',caras:0}},
{t:'Hipertrofia ventricular derecha: R alta en V1 y eje a la derecha.',s:{def:'hvd'}},
{t:'Crecimiento auricular izquierdo: P ancha con muesca en DII y porción negativa grande en V1.',s:{def:'cai',lenta:1}},
{t:'Crecimiento auricular derecho: P alta y picuda en DII.',s:{def:'cad',lenta:1}}],
prueba:{tipo:'elige',titulo:'¿Qué cavidad está crecida?',txt:'Usa el calibrador para medir voltajes (10 milímetros = 1 milivoltio).',rondas:[
 {def:'hvi',p:'¿Qué encuentras?',o:['Hipertrofia ventricular izquierda','Hipertrofia ventricular derecha','Bloqueo de rama izquierda','Normal'],r:0,e:'Voltajes altos en las precordiales con sobrecarga lateral.'},
 {def:'hvd',p:'¿Qué encuentras?',o:['Infarto posterior','Hipertrofia ventricular derecha','Hipertrofia ventricular izquierda','Normal'],r:1,e:'R dominante en V1 con eje a la derecha.'},
 {def:'cad',p:'P alta y picuda en DII. Corresponde a:',o:['Crecimiento auricular izquierdo','Crecimiento auricular derecho','Hiperpotasemia','Normal'],r:1,e:'P pulmonar: más de 2.5 milímetros en DII.'},
 {def:'cai',p:'P ancha con muesca en DII. Corresponde a:',o:['Crecimiento auricular izquierdo','Crecimiento auricular derecho','Flutter','Normal'],r:0,e:'P mitral: 120 milisegundos o más con muesca.'}]},
examen:[
{p:'S en V1 de 15 milímetros y R en V5 de 24 milímetros. Según Sokolow-Lyon:',o:['No cumple','Cumple hipertrofia ventricular izquierda','Cumple hipertrofia ventricular derecha','No se puede valorar'],r:1,e:'15 + 24 = 39 milímetros, mayor o igual a 35.'},
{p:'Mujer con R en aVL de 9 milímetros y S en V3 de 14 milímetros. Por Cornell:',o:['No cumple','Cumple (más de 20 milímetros en mujeres)','Cumple solo en hombres','Es bajo voltaje'],r:1,e:'9 + 14 = 23 milímetros; en mujeres el límite es 20.'},
{p:'Paciente con estenosis mitral. La onda P esperada es:',o:['Alta y picuda en DII','Ancha con muesca en DII y negativa profunda en V1','Ausente','Invertida en DII'],r:1,e:'La estenosis mitral dilata la aurícula izquierda: P mitral.'},
{p:'R/S mayor de 1 en V1 con eje a +120°. Lo más probable es:',o:['Hipertrofia ventricular izquierda','Hipertrofia ventricular derecha','Hemibloqueo anterior','Normal'],r:1,e:'R dominante en V1 y eje a la derecha: hipertrofia ventricular derecha.'}],
audio:[['¿Cuál es el criterio de Sokolow-Lyon?','S en V1 más R en V5 o V6 de 35 milímetros o más.'],['¿Cuál es el criterio de Cornell?','R en aVL más S en V3 mayor de 28 milímetros en hombres o de 20 en mujeres.'],['¿Cómo es la P del crecimiento auricular derecho?','Alta y picuda, de más de 2.5 milímetros en DII.'],['¿Cómo es la P del crecimiento auricular izquierdo?','Ancha, de 120 milisegundos o más, con muesca en DII.']],
refs:['AHA5','G','CTO']},

{ /* 2.9 Redacta tu interpretación */
exp:`<p>Un buen informe sigue siempre el mismo orden y termina con una conclusión. Así lo escribes en la nota médica:</p>
<ol><li><b>Ritmo:</b> sinusal o el que sea, regular o irregular.</li><li><b>Frecuencia</b> (auricular y ventricular si son distintas).</li><li><b>Eje</b> en grados o como normal, izquierdo, derecho o extremo.</li><li><b>Intervalo PR.</b></li><li><b>QRS:</b> duración, morfología, ondas Q, progresión de R.</li><li><b>QT y QT corregido.</b></li><li><b>Segmento ST y onda T</b>, con las derivaciones afectadas.</li><li><b>Crecimientos e hipertrofias.</b></li><li><b>Conclusión</b> en una línea y comparación con un trazo previo si existe.</li></ol>
<h4>Ejemplo normal</h4>
<p class="ek-cita">Ritmo sinusal, frecuencia de 75 por minuto, eje +60°, intervalo PR de 160 milisegundos, QRS de 90 milisegundos con progresión normal de la R, QT corregido de 410 milisegundos, sin alteraciones del segmento ST ni de la onda T, sin crecimientos. Conclusión: electrocardiograma normal.</p>
<h4>Ejemplo patológico</h4>
<p class="ek-cita">Ritmo sinusal, frecuencia de 68 por minuto, eje +80°, PR de 170 milisegundos, QRS de 90 milisegundos, QT corregido de 420 milisegundos, elevación del segmento ST de 3 milímetros en DII, DIII y aVF con descenso recíproco en aVL. Conclusión: infarto agudo con elevación del ST de cara inferior; se solicita V4R.</p>
<p>En la pestaña «Pruébalo tú» llenas cada paso y el texto se arma solo, listo para copiar. Más adelante se podrá pegar directo en la nota del paciente en Consultas.</p>`,
clave:['Mismo orden siempre: ritmo, frecuencia, eje, PR, QRS, QT, ST y T, crecimientos, conclusión.','Escribe las derivaciones afectadas y los milímetros.','Compara con trazos previos cuando existan.','La conclusión resume el diagnóstico electrocardiográfico.'],
perla:'En el examen y en la guardia, sigue el orden aunque el diagnóstico salte a la vista: así no se te pasa un QT largo o un bloqueo asociado.',
anim:[{t:'Lee este trazo con los 8 pasos y después ve a «Pruébalo tú» para redactarlo.',s:{def:'normal',bandas:1,caras:0}},
{t:'Ahora uno patológico: aplica el mismo orden.',s:{def:'iam_inf',bandas:0,caras:1}}],
prueba:{tipo:'redacta',titulo:'Redacta tu interpretación',txt:'Elige cada hallazgo; el texto se arma abajo, listo para copiar en la nota.'},
examen:[
{p:'¿Cuál es el orden correcto de la lectura sistemática?',o:['ST, ritmo, eje, frecuencia','Ritmo, frecuencia, eje, PR, QRS, QT, ST y T, crecimientos','Eje, QRS, ritmo, ST','Frecuencia, ST, QT, ritmo'],r:1,e:'Siempre ritmo y frecuencia primero, y al final ST, T y crecimientos.'},
{p:'En la conclusión de un infarto inferior, ¿qué conviene agregar?',o:['Que se solicitan V4R (y V7 a V9 si se sospecha posterior)','Nada más','El eje en radianes','La marca del electrocardiógrafo'],r:0,e:'En el infarto inferior siempre se buscan extensión al ventrículo derecho y a la pared posterior.'},
{p:'Un informe correcto del QT incluye:',o:['Solo el QT medido','El QT medido y el QT corregido','Solo la frecuencia','El intervalo PR'],r:1,e:'El QT depende de la frecuencia; se informa el corregido (y la fórmula si es necesario).'}],
audio:[['¿Cuáles son los 8 pasos?','Ritmo, frecuencia, eje, intervalo PR, QRS, QT, segmento ST y onda T, y crecimientos.'],['¿Con qué termina el informe?','Con una conclusión de una línea y la comparación con trazos previos.'],['¿Qué agregas en un infarto inferior?','La solicitud de V4R y, si hay sospecha, de V7 a V9.']],
refs:['G','AHA4','CTO']}
]];
window.ECGL={L,REF};
})();
