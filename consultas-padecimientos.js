/* GECHIEN 1.22.0 · Machotes por padecimiento para la historia clínica (window.PADE).
   Los datos que se preguntan y se buscan salen de la Guía de Práctica Clínica que se cita en cada uno (sitio oficial del Instituto Mexicano del Seguro Social);
   la redacción es de la app. No traen dosis ni tratamiento.
   Mismas marcas que consultas-hcdoc.js: [[normal por revisar]], __ hueco, (guía en gris que no se imprime).
   id, n nombre, t tipos (h m e p g), g grupos de edad si es pediátrico, sx solo ese sexo, k palabras para buscar,
   pa padecimiento actual, ef exploración dirigida, es estudios que menciona la guía, f [título, archivo o dirección, año] */
(()=>{
'use strict';
const B='https://www.imss.gob.mx/sites/all/statics/guiasclinicas/';
const P=[
{id:'dm',n:'Diabetes mellitus tipo 2',t:'hmg',k:'azucar glucosa',pa:[
 'Diabetes mellitus tipo 2 con diagnóstico desde hace __. Última hemoglobina glucosilada: __ por ciento, con fecha __. Glucosa en ayuno más reciente: __ miligramos por decilitro.',
 'Tratamiento actual (nombre, dosis y horario): __. Apego: __. Plan de alimentación y actividad física: __.',
 'Síntomas de glucosa alta: [[niega poliuria, polidipsia, polifagia y pérdida de peso]].',
 'Síntomas de glucosa baja: [[niega sudoración, palpitaciones, temblor, mareo, hambre, confusión y dificultad para hablar]].',
 'Datos de complicaciones: [[niega disminución de la visión, adormecimiento o ardor en los pies, úlceras, edema, dolor torácico y claudicación]].',
 'Factores de riesgo: familiares de primer grado con diabetes __; hipertensión arterial __; sedentarismo __; tabaquismo __.'],ef:[
 'Exploración dirigida por diabetes: acantosis nigricans [[ausente]]. Fondo de ojo: __. Pies: [[piel íntegra, sin úlceras, callosidades ni deformidades; pulsos pedio y tibial posterior presentes; sensibilidad conservada]].'],
 f:['Diagnóstico y tratamiento farmacológico de la diabetes mellitus tipo 2 en el primer nivel de atención','718GER',2018]},
{id:'has',n:'Hipertensión arterial',t:'hmg',k:'presion alta',pa:[
 'Hipertensión arterial con diagnóstico desde hace __. Cifras en casa: __ milímetros de mercurio. Última consulta de control: __.',
 'Tratamiento actual (nombre, dosis y horario): __. Apego: __. Consumo de sal: __.',
 'Datos de daño a órgano blanco: [[niega cefalea, acúfenos, fosfenos, alteraciones visuales, dolor torácico, disnea, palpitaciones, edema, disminución de la orina y pérdida de fuerza]].',
 'Datos que orientan a una causa secundaria: [[niega crisis de palpitaciones con sudoración y cefalea, ronquido con pausas al dormir, debilidad muscular, enfermedad renal y uso de medicamentos o sustancias que elevan la presión]].',
 'Factores de riesgo cardiovascular: tabaquismo __; dislipidemia __; glucosa alterada __; familiares con enfermedad cardiovascular temprana __.'],ef:[
 'Exploración dirigida por hipertensión: presión arterial en ambos brazos __. Pulso en reposo: __. Agudeza visual con cuadro de Snellen: __. Fondo de ojo: __. Soplos carotídeos o abdominales: [[ausentes]]. Pulsos periféricos: [[presentes y simétricos]].'],
 es:'citometría hemática, química sanguínea, electrolitos séricos, ácido úrico y perfil de lípidos; electrocardiograma de 12 derivaciones donde se cuente con el recurso',
 f:['Diagnóstico y tratamiento de la hipertensión arterial en el primer nivel de atención','076GRR',2014]},
{id:'obe',n:'Sobrepeso y obesidad',t:'hmg',k:'peso bajar',pa:[
 'Aumento de peso desde hace __. Peso máximo: __ kilogramos. Peso hace un año: __ kilogramos. Intentos previos para bajar de peso y resultado: __.',
 'Alimentación en 24 horas: __. Actividad física habitual: __.',
 'Síntomas de apnea del sueño: [[niega ronquido, pausas respiratorias y somnolencia durante el día]].',
 'Medicamentos que aumentan el peso: [[negados]]. Datos de otra causa (hipotiroidismo, síndrome de Cushing, síndrome de ovario poliquístico): [[negados]].',
 'Motivación y disposición al cambio: __.'],ef:[
 'Exploración dirigida: distribución de la grasa corporal __. Acantosis nigricans: [[ausente]]. Tiroides: [[no palpable]]. Estrías violáceas: [[ausentes]].'],
 es:'triglicéridos, colesterol de alta densidad y glucosa séricos',
 f:['Diagnóstico y tratamiento del sobrepeso y obesidad exógena','046GER',2018]},
{id:'far',n:'Faringoamigdalitis aguda',t:'hmegp',g:'pre esc ado',k:'garganta anginas amigdalas gripa',pa:[
 'Dolor de garganta desde hace __, de inicio __. Fiebre: __, máxima de __ grados Celsius.',
 'Datos a favor de origen viral: rinorrea __; tos __; disfonía __; congestión nasal __.',
 'Otros síntomas: [[niega cefalea, dolor abdominal, vómito, exantema y falta de apetito]].',
 'Datos de alarma: [[niega dificultad para respirar, imposibilidad para tragar saliva, dificultad para abrir la boca y voz apagada]].',
 'Antecedentes: cuadros en el último año __; reflujo gastroesofágico __; contacto con personas enfermas __.'],ef:[
 'Exploración dirigida: amígdalas __; exudado __; faringe __; adenopatía cervical anterior dolorosa __; petequias en paladar __; vesículas o aftas __.',
 'Criterios de Centor: fiebre __; exudado o inflamación amigdalina __; adenopatía cervical anterior dolorosa __; ausencia de tos __. Total: __ puntos.'],
 f:['Diagnóstico y tratamiento de faringoamigdalitis aguda','073GER',2009]},
{id:'iva',n:'Infección aguda de vías aéreas superiores',t:'p',g:'la pre esc ado',k:'gripa resfriado catarro tos mocos',pa:[
 'Cuadro de __ de evolución con rinorrea __, congestión nasal __, tos __ y dolor de garganta __. Fiebre: __, máxima de __ grados Celsius.',
 'Come y bebe: __. Orina: [[normal]]. Asiste a guardería o escuela: __. Contacto con personas enfermas: __. Humo de tabaco en casa: __.',
 'Datos de alarma: [[sin alteración del estado de alerta, convulsiones, dificultad para respirar, estridor, sibilancias, disminución de la orina, vómito persistente ni exantema]].'],ef:[
 'Exploración dirigida: frecuencia respiratoria contada en un minuto __. Tiros intercostales, aleteo nasal y quejido: [[ausentes]]. Mucosa nasal: __. Faringe y amígdalas: __. Membranas timpánicas: __. Campos pulmonares: __.'],
 f:['Diagnóstico y manejo de la infección aguda de vías aéreas superiores en pacientes mayores de 3 meses hasta 18 años de edad','062GER',2016]},
{id:'sin',n:'Sinusitis aguda',t:'hmeg',k:'rinosinusitis senos nariz',pa:[
 'Cuadro de __ de evolución. Síntomas mayores: rinorrea purulenta __; obstrucción nasal __ (de uno o de ambos lados); dolor facial __; disminución o pérdida del olfato __; fiebre __.',
 'Síntomas menores: cefalea __; tos __; mal aliento __; fatiga __; dolor de oído __; oído tapado __; dolor dental __.',
 'Predisponentes: infección respiratoria reciente __; rinitis alérgica __; fractura o desviación nasal __; reflujo gastroesofágico __; tabaquismo __; uso prolongado de gotas nasales __; inmunodepresión __.',
 'Datos de alarma: [[niega edema o enrojecimiento alrededor del ojo, visión doble, disminución de la visión, cefalea intensa, rigidez de cuello y confusión]].',
 'Episodios en el último año: __.'],ef:[
 'Exploración dirigida: secreción nasal __; mucosa y cornetes __; secreción por pared posterior de la faringe __; dolor a la presión de senos frontales __ y maxilares __. Región orbitaria: [[sin edema ni eritema, movimientos oculares conservados]].'],
 f:['Diagnóstico y tratamiento de sinusitis aguda','080GER','']},
{id:'neu',n:'Neumonía adquirida en la comunidad',t:'hmg',k:'pulmon tos fiebre',pa:[
 'Cuadro de __ de evolución. Tos: __. Expectoración: __. Fiebre: __, máxima de __ grados Celsius. Disnea: __. Dolor torácico al respirar: __.',
 'Riesgos: enfermedad pulmonar crónica __; tabaquismo __; alcoholismo __; uso reciente de antibióticos o corticoides __; infección viral previa __; dificultad para tragar o broncoaspiración __.',
 'Hospitalización en los últimos 90 días: [[negada]]. Vacunas contra influenza y neumococo: __.',
 'Datos de gravedad: [[niega confusión, disnea en reposo, coloración azulada, disminución de la orina e intolerancia a la vía oral]].'],ef:[
 'Exploración dirigida: estado de alerta __; uso de músculos accesorios __; vibraciones vocales __; percusión __; estertores crepitantes __, localizados en __; soplo tubario __.',
 'Escala CURB-65 (confusión, urea, frecuencia respiratoria, presión arterial y edad de 65 años o más): __ puntos.'],
 es:'radiografía de tórax ante la sospecha',
 f:['Prevención, diagnóstico y tratamiento de la neumonía adquirida en la comunidad','234GER',2017]},
{id:'oma',n:'Otitis media aguda',t:'p',g:'la pre esc ado',k:'oido dolor',pa:[
 'Dolor de oído __ desde hace __, de inicio __. Fiebre: __, máxima de __ grados Celsius. Disminución de la audición: __. Salida de líquido por el oído: __.',
 'En el niño pequeño: irritabilidad __; llanto sin causa aparente __; despierta por la noche __; se lleva la mano al oído __.',
 'Riesgos: guardería __; infección respiratoria actual __; convivencia con niños enfermos __; humo de tabaco __; cuadros previos __.',
 'Datos de alarma: [[sin inflamación ni dolor detrás de la oreja, desviación de la cara, vómito persistente ni somnolencia]].'],ef:[
 'Otoscopia derecha: conducto __; membrana timpánica __ (color, abombamiento, movilidad y perforación). Otoscopia izquierda: conducto __; membrana timpánica __.',
 'Región mastoidea: [[sin eritema, edema ni dolor]]. Simetría facial: [[conservada]].'],
 f:['Prevención, diagnóstico y tratamiento de la otitis media aguda en la edad pediátrica','496GER',2012]},
{id:'con',n:'Conjuntivitis',t:'hmegp',g:'la pre esc ado',k:'ojo rojo lagaña',pa:[
 'Ojo rojo __ (derecho, izquierdo o ambos) desde hace __. Secreción: __. Lagrimeo: __. Prurito: __. Ardor: __. Sensación de cuerpo extraño: __.',
 'Contacto con personas enfermas: __. Infección respiratoria reciente: __. Alergias: __. Uso de lentes de contacto: __. Exposición a irritantes: __. Gotas utilizadas: __.',
 'Datos de alarma: [[niega disminución de la visión, dolor ocular intenso, fotofobia intensa, traumatismo y cirugía ocular reciente]].'],ef:[
 'Exploración dirigida: agudeza visual, ojo derecho __ y ojo izquierdo __. Párpados: __. Conjuntiva: __. Secreción: __. Córnea: [[transparente]]. Pupilas: [[isocóricas y normorreflécticas]]. Ganglios preauriculares: __.'],
 f:['Diagnóstico y tratamiento de conjuntivitis en el primer nivel de atención','035GER',2015]},
{id:'asm',n:'Asma en menores de 18 años',t:'p',g:'la pre esc ado',k:'sibilancias silbido pecho bronquio',pa:[
 'Tos __, sibilancias __ y dificultad para respirar __ desde hace __. Predominio por la noche o en la madrugada: __. Episodios en los últimos 6 meses: __.',
 'Desencadenantes: infección respiratoria __; ejercicio __; humo de tabaco __; polvo __; animales con pelo __; humedad u hongos __; cambio de estación __.',
 'Antecedentes: asma en la familia __; dermatitis atópica, rinitis o alergias __; prematurez o ventilación mecánica __.',
 'Control en las últimas 4 semanas: síntomas de día __; despertares por la noche __; limitación de la actividad __; uso de medicamento de rescate __.',
 'Tratamiento actual y técnica de inhalación: __. Crisis graves, urgencias u hospitalizaciones previas: [[negadas]].'],ef:[
 'Exploración dirigida: habla en __ (oraciones, frases o palabras); frecuencia respiratoria contada en un minuto __; uso de músculos accesorios __; entrada de aire __; sibilancias __. Flujo espiratorio máximo, si coopera: __.'],
 es:'espirometría con broncodilatador cuando la edad lo permite',
 f:['Diagnóstico y tratamiento del asma en menores de 18 años en el primero y segundo niveles de atención','009GER','']},
{id:'ivu',n:'Infección de vías urinarias en la mujer',t:'mg',sx:'m',k:'orina cistitis ardor',pa:[
 'Cuadro de __ de evolución. Disuria: __. Polaquiuria: __. Urgencia para orinar: __. Tenesmo vesical: __. Sangre en la orina: __. Dolor suprapúbico: __.',
 'Datos de pielonefritis: [[niega fiebre mayor de 38 grados Celsius, escalofríos, dolor en la fosa renal, náusea y vómito]].',
 'Flujo o prurito vaginal: [[negados]]. Posibilidad de embarazo: __. Fecha de última menstruación: __.',
 'Episodios en el último año: __. Diabetes: __. Litiasis, sonda o alteraciones de la vía urinaria: [[negadas]]. Antibióticos recientes: __.'],ef:[
 'Exploración dirigida: dolor a la palpación suprapúbica __; puntos ureterales __; signo de Giordano derecho __ e izquierdo __.'],
 f:['Diagnóstico y tratamiento de la infección aguda, no complicada del tracto urinario en la mujer','077GER',2009]},
{id:'vag',n:'Vaginitis infecciosa',t:'m',k:'flujo vaginal cervicovaginitis',pa:[
 'Flujo vaginal desde hace __. Cantidad: __. Color: __. Consistencia: __. Mal olor: __. Prurito: __. Ardor o irritación: __. Dolor con las relaciones: __. Disuria: __.',
 'Localización de las molestias: __. Relación con el ciclo menstrual: __. Fecha de última menstruación: __. Posibilidad de embarazo: __.',
 'Riesgo de infección de transmisión sexual: cambio de pareja o más de una pareja en el último año __; uso de preservativo __; síntomas en la pareja __.',
 'Episodios en el último año: __. Diabetes o inmunodepresión: __. Antibióticos o duchas vaginales: __.',
 'Datos de enfermedad inflamatoria pélvica: [[niega dolor abdominal bajo, fiebre, escalofríos, náusea y vómito]].'],ef:[
 'Exploración dirigida, con consentimiento y acompañante: abdomen __; vulva __; con espejo, paredes vaginales __, cuello uterino __ y secreción __; tacto bimanual, dolor a la movilización del cuello __ y anexos __ (si se difiere, anota el motivo).'],
 f:['Diagnóstico y tratamiento de la vaginitis infecciosa en mujeres en edad reproductiva en primer nivel de atención','081GER_1','']},
{id:'dia',n:'Diarrea aguda en menores de 5 años',t:'p',g:'la pre',k:'gastroenteritis vomito deshidratacion',pa:[
 'Diarrea desde hace __. Evacuaciones en 24 horas: __. Consistencia: __. Moco: __. Sangre: [[negada]]. Vómitos en 24 horas: __. Fiebre: __. Cólico abdominal: __.',
 'Tolera líquidos por la boca: __. Lactancia materna: __. Suero oral: __. Última vez que orinó: __. Peso previo: __ kilogramos.',
 'Agua o alimentos sospechosos: __. Familiares enfermos: __. Guardería: __. Antibióticos previos: __. Vacuna contra rotavirus: __.',
 'Datos de alarma: [[sin letargia, irritabilidad continua, rechazo a la vía oral, vómito persistente, sangre en evacuaciones ni ausencia de orina]].'],ef:[
 'Estado de hidratación: estado de alerta __; ojos __; lágrimas __; mucosa oral __; turgencia de la piel __; coloración y temperatura de extremidades __; pulsos __; llenado capilar __ segundos; patrón respiratorio __. Clasificación: __ (sin deshidratación, con deshidratación o choque).',
 'Abdomen: __. Zona del pañal: __.'],
 f:['Prevención, diagnóstico y tratamiento de la diarrea aguda en niños de dos meses a cinco años en el primero y segundo nivel de atención','156GRR','']},
{id:'abd',n:'Dolor abdominal con sospecha de apendicitis',t:'hmegp',g:'pre esc ado',k:'apendice estomago',pa:[
 'Dolor abdominal de __ horas de evolución. Sitio donde inició: __. Migración a la fosa iliaca derecha: __. Intensidad: __ de 10. Aumenta con el movimiento o la tos: __.',
 'Falta de apetito: __. Náusea: __. Vómito (antes o después del dolor): __. Fiebre: __. Evacuaciones: __. Canaliza gases: __. Síntomas urinarios: __.',
 'En la mujer: fecha de última menstruación __; sangrado o flujo vaginal __; posibilidad de embarazo __.',
 'Analgésicos o antibióticos antes de la consulta: __. Cirugías abdominales previas: [[negadas]]. Última comida: __.'],ef:[
 'Exploración dirigida: ruidos peristálticos __; defensa o rigidez muscular __; masa palpable __; dolor en el punto de McBurney __; rebote __; Rovsing __; psoas __; obturador __; talopercusión __; Murphy __. Regiones inguinales y genitales: __.',
 '(La guía pide enviar a urgencias ante la sospecha; en el niño, valoración inmediata por cirugía.)'],
 es:'en urgencias, examen general de orina y fórmula blanca',
 f:['Diagnóstico de apendicitis aguda','031GER',2009]},
{id:'dis',n:'Dispepsia',t:'hmg',k:'gastritis agruras acidez reflujo estomago',pa:[
 'Dolor o ardor en epigastrio desde hace __. Llenura después de comer: __. Saciedad temprana: __. Pirosis o regurgitación: __. Relación con los alimentos: __.',
 'Uso de antiinflamatorios no esteroideos o ácido acetilsalicílico: __. Tabaco: __. Alcohol: __. Café, irritantes y horarios de comida: __.',
 'Tratamientos previos, incluido el de Helicobacter pylori, y respuesta: __.',
 'Datos de alarma: [[niega dificultad para tragar, vómito persistente, hematemesis, melena, pérdida de peso no intencionada, anemia, tos nocturna con broncoaspiración y familiares con cáncer gástrico]]. Inicio después de los 50 años: __.'],ef:[
 'Exploración dirigida: palidez [[ausente]]; dolor a la palpación en epigastrio __; masa abdominal [[no palpable]]; ganglios supraclaviculares [[no palpables]].'],
 f:['Diagnóstico y tratamiento de la dispepsia funcional','071GER','']},
{id:'ves',n:'Colecistitis y colelitiasis',t:'hmeg',k:'vesicula calculos biliar',pa:[
 'Dolor en el cuadrante superior derecho desde hace __, de inicio __, intensidad __ de 10, duración __, irradiado a __. Relación con alimentos grasos: __. Episodios previos: __.',
 'Náusea: __. Vómito: __. Fiebre: __. Escalofríos: __.',
 'Factores de riesgo: obesidad __; embarazo __; anticonceptivos orales o estrógenos __; dislipidemia __; pérdida rápida de peso __; familiares con litiasis biliar __.',
 'Datos de alarma: [[niega coloración amarilla de piel u ojos, orina oscura, evacuaciones claras, fiebre mayor de 39 grados Celsius y dolor en todo el abdomen]].'],ef:[
 'Exploración dirigida: ictericia [[ausente]]; signo de Murphy __; masa en cuadrante superior derecho __; resistencia muscular __; datos de irritación peritoneal [[ausentes]].',
 '(Ante la sospecha de colecistitis aguda, la guía pide envío urgente al segundo nivel.)'],
 f:['Diagnóstico y tratamiento de colecistitis y colelitiasis','237GER',2010]},
{id:'lum',n:'Lumbalgia',t:'hmg',k:'espalda cintura ciatica',pa:[
 'Dolor lumbar desde hace __ (aguda, menos de 6 semanas; subaguda, de 6 a 12; crónica, más de 12). Inicio: __. Desencadenante: __. Intensidad: __ de 10. Irradiación: __.',
 'Tipo de dolor: __ (mecánico o inflamatorio). Aumenta con: __. Disminuye con: __. Limitación para sus actividades: __.',
 'Ocupación y esfuerzos (cargas, posturas y movimientos repetidos): __. Estrés en el hogar o el trabajo: __. Episodios previos: __.',
 'Signos de alarma: [[niega cáncer previo, pérdida de peso, fiebre, dolor en reposo, traumatismo, osteoporosis, uso de esteroides e inmunodepresión]].',
 'Datos de cauda equina: [[niega retención o incontinencia urinaria, incontinencia fecal, adormecimiento en silla de montar y debilidad en ambas piernas]].'],ef:[
 'Exploración dirigida: postura y marcha __; contractura paravertebral __; dolor en apófisis espinosas __; movilidad __; signo de Lasègue derecho __ e izquierdo __ grados.',
 'Fuerza en extremidades inferiores: __. Sensibilidad: __. Reflejo rotuliano: __. Reflejo aquíleo: __. Marcha en puntas y talones: __.'],
 f:['Diagnóstico, tratamiento y prevención de lumbalgia aguda y crónica en el primer nivel de atención','045GER',2009]},
{id:'hom',n:'Hombro doloroso',t:'hmg',k:'hombro brazo manguito',pa:[
 'Dolor en el hombro __ desde hace __, de inicio __. Mano dominante: __. Intensidad: __ de 10. Localización: __. Irradiación: __. Dolor nocturno: __.',
 'Desencadenante: __. Actividades laborales, deportivas o del hogar con el brazo elevado: __. Limitación para vestirse o peinarse: __.',
 'Antecedentes: dolor previo del hombro __; traumatismo __; cirugía __; diabetes __; enfermedad tiroidea __; enfermedad reumática __. Tratamientos previos: __.',
 'Datos de alarma: [[niega fiebre, deformidad, dolor torácico, pérdida de peso y pérdida súbita de la fuerza]].'],ef:[
 'Exploración dirigida: inspección __; palpación __; movilidad activa __ y pasiva __; flexión __ grados, abducción __ grados, rotación externa __ y rotación interna __.',
 'Pruebas: Neer __; Hawkins-Kennedy __; Yocum __; Jobe __. Fuerza y sensibilidad distales: __.'],
 f:['Diagnóstico y tratamiento del síndrome de hombro doloroso en primer nivel de atención','085GER',2016]},
{id:'esg',n:'Esguince de tobillo',t:'hmgp',g:'ado',k:'torcedura pie tobillo',pa:[
 'Lesión del tobillo __ hace __. Mecanismo: __ (inversión o eversión). Chasquido: __. Pudo apoyar el pie después de la lesión: __. Intensidad del dolor: __ de 10.',
 'Aumento de volumen: __. Moretón: __. Esguinces previos: __. Atención recibida: __. Actividad deportiva o laboral: __.'],ef:[
 'Exploración dirigida: edema __; equimosis __; deformidad [[ausente]]; dolor en ligamento peroneoastragalino anterior __; maniobra de bostezo __; pulsos y sensibilidad distales [[conservados]].',
 'Reglas de Ottawa: dolor en los 6 centímetros distales posteriores de la tibia o del peroné __; incapacidad para apoyar el pie __; dolor en la base del quinto metatarsiano o en el escafoides __. Grado del esguince: __.'],
 es:'si las reglas de Ottawa son positivas, radiografías anteroposterior, lateral y anteroposterior con rotación medial de 15 a 30 grados',
 f:['Diagnóstico y manejo del esguince de tobillo en la fase aguda en el primer nivel de atención','034GER',2013]},
{id:'cef',n:'Cefalea y migraña',t:'hmg',k:'dolor de cabeza jaqueca',pa:[
 'Cefalea desde hace __. Días con dolor al mes: __. Duración de cada episodio: __. Localización: __. Carácter: __. Intensidad: __ de 10. Aumenta con la actividad física: __.',
 'Acompañantes: náusea __; vómito __; molestia con la luz __; molestia con el ruido __. Aura (síntomas visuales, sensitivos o del lenguaje que duran menos de una hora): __.',
 'Desencadenantes: estrés __; falta de sueño __; ayuno __; alimentos __; menstruación __. Familiares con migraña: __. Días al mes en que toma analgésicos: __.',
 'Datos de alarma: [[niega inicio súbito e intenso, fiebre, rigidez de cuello, déficit neurológico, convulsiones, cáncer, inmunodepresión, traumatismo reciente, inicio después de los 65 años, embarazo o puerperio y cambio progresivo en el patrón del dolor]].'],ef:[
 'Exploración dirigida: presión arterial en los campos de arriba. Fondo de ojo: __. Rigidez de nuca: [[ausente]]. Dolor en músculos pericraneales: __. Exploración neurológica: [[sin déficit focal, nervios craneales, fuerza, sensibilidad, coordinación y marcha conservados]].'],
 f:['Diagnóstico y tratamiento de cefalea tensional y migraña en el adulto','047GER',2016],f2:['Datos de alarma: Do TP y colaboradores. Red and orange flags for secondary headaches in clinical practice: SNNOOP10 list. Neurology, 2019','https://doi.org/10.1212/WNL.0000000000006697']},
{id:'dep',n:'Trastorno depresivo',t:'hmg',k:'tristeza animo depresion',pa:[
 'Ánimo triste la mayor parte del día: __. Pérdida de interés o de placer: __. Tiempo de evolución: __. Suceso relacionado: __.',
 'Sueño: __. Apetito y peso: __. Energía: __. Concentración: __. Culpa o baja autoestima: __. Inquietud o lentitud: __.',
 'Repercusión en el trabajo, la escuela o la familia: __. Episodios previos y tratamiento: __. Episodios de euforia o energía excesiva: [[negados]].',
 'Alcohol y otras sustancias: __. Enfermedades crónicas o dolor: __. Red de apoyo y con quién vive: __.',
 'Valoración del riesgo suicida (pregúntalo siempre de forma directa): ideas de muerte __; plan __; intentos previos __; familiares con suicidio __; desesperanza __.'],ef:[
 'Examen mental: aspecto y conducta __; ánimo y afecto __; lenguaje __; pensamiento __; percepción [[sin alucinaciones]]; juicio e introspección __. Escala aplicada y puntaje: __.'],
 f:['Diagnóstico y tratamiento del trastorno depresivo en el adulto','161GER',2015]},
{id:'ans',n:'Trastornos de ansiedad',t:'hmg',k:'nervios angustia panico',pa:[
 'Preocupación o ansiedad desde hace __ (la ansiedad generalizada pide al menos 6 meses). Situaciones que la provocan: __. Suceso relacionado: __.',
 'Síntomas físicos: palpitaciones __; sudoración __; temblor __; falta de aire __; opresión en el pecho __; náusea __; mareo __. Tensión muscular: __. Sueño: __.',
 'Crisis de inicio súbito con miedo a morir o a perder el control: __. Frecuencia: __. Situaciones que evita: __.',
 'Alcohol, tabaco, cafeína, medicamentos y otras sustancias: __. Enfermedades (tiroideas, cardiacas o respiratorias): __. Ansiedad en la infancia o en la familia: __.',
 'Repercusión en su vida diaria: __. Ánimo triste: __. Ideas de muerte (pregúntalo siempre de forma directa): __.'],ef:[
 'Exploración dirigida: tiroides [[no palpable]]; temblor __; ritmo cardiaco __. Examen mental: __. Escala aplicada y puntaje: __.'],
 es:'biometría hemática, glucosa, perfil de lípidos, electrolitos, enzimas hepáticas, creatinina, examen general de orina, hormonas tiroideas y electrocardiograma, solo si se sospecha otra enfermedad; prueba de embarazo si hace falta',
 f:['Diagnóstico y tratamiento de los trastornos de ansiedad en el adulto','392GER',2010]}
];
P.forEach(x=>{x.u=B+x.f[1]+'.pdf'});
window.PADE={L:P,de:(t,g,sx)=>P.filter(x=>x.t.includes(t)&&(t!=='p'||!x.g||x.g.split(' ').includes(g))&&(!x.sx||t!=='g'||x.sx===sx)).sort((a,b)=>a.n.localeCompare(b.n,'es'))};
})();
