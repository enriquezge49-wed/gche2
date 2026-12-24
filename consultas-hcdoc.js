/* GECHIEN · Consultas: historia clínica en formato documento (desde 1.18.1).
   La app trae un borrador ya escrito en el orden del numeral 6.1 de la Norma Oficial Mexicana NOM-004-SSA3-2012,
   Del expediente clínico (Diario Oficial de la Federación, 15 de octubre de 2012), y, en la embarazada, con lo que pide
   para la primera consulta prenatal la Norma Oficial Mexicana NOM-007-SSA2-2016 (Diario Oficial de la Federación, 7 de abril de 2016).
   Marcas del borrador:
     [[texto]]  frase escrita en normal, resaltada en amarillo hasta que el médico la revise
     __         hueco por llenar
     (texto)    guía en gris: no cuenta como pendiente y no se imprime
   La ficha de identificación, las alergias, los signos vitales y la somatometría se capturan como campos arriba del documento. */
(()=>{
'use strict';
const FUENTES=[
  ['Norma Oficial Mexicana NOM-004-SSA3-2012, Del expediente clínico, numeral 6.1 (Diario Oficial de la Federación, 15 de octubre de 2012)','https://www.dof.gob.mx/nota_detalle.php?codigo=5272787&fecha=15/10/2012'],
  ['Norma Oficial Mexicana NOM-007-SSA2-2016, Para la atención de la mujer durante el embarazo, parto y puerperio, y de la persona recién nacida (Diario Oficial de la Federación, 7 de abril de 2016)','https://www.dof.gob.mx/nota_detalle.php?codigo=5432289&fecha=07/04/2016']];

/* secciones: [título, tipos en que aparece ('' = todos), líneas] ; tipos: h adulto hombre, m adulto mujer, e embarazada, p pediátrico, g adulto mayor */
const SEC=[
 ['Datos de la consulta','',[
  'Tipo de interrogatorio: [[directo]]. Informante y parentesco: [[el propio paciente]]. Confiabilidad de la información: [[buena]].',
  'Tipo de atención: [[consulta externa, primera vez]]. Referido por: [[acude por iniciativa propia]].',
  'Motivo de consulta, en palabras del paciente: __']],
 ['Ficha de identificación','',[
  'Lugar y fecha de nacimiento: __. Nacionalidad: [[mexicana]]. Clave Única de Registro de Población: __.',
  'Estado civil: __. Escolaridad: __. Ocupación actual: __. Ocupaciones anteriores: __.',
  'Religión: __. Grupo étnico y lengua indígena: [[no se reconoce como parte de un grupo étnico; no habla lengua indígena; no requiere intérprete]].',
  'Domicilio completo (calle, número, colonia, municipio, estado y código postal): __. Lugar de residencia y tiempo de vivir ahí: __.',
  'Servicio de salud con el que cuenta y número de afiliación: __. Contacto de emergencia (nombre, parentesco y teléfono): __.',
  'Grupo sanguíneo y factor Rh: __.']],
 ['Ficha del tutor','p',[
  'Nombre de la madre: __. Edad: __ años. Escolaridad: __. Ocupación: __. Teléfono: __.',
  'Nombre del padre: __. Edad: __ años. Escolaridad: __. Ocupación: __. Teléfono: __.',
  'Persona que autoriza la atención y parentesco: __. Identificación oficial presentada: __.',
  'Quién lo cuida la mayor parte del día: __. Guardería o escuela y grado escolar: __.']],
 ['Cuidador y entorno','g',[
  'Cuidador principal (nombre, parentesco y teléfono): __. Vive con: __. Horas del día que pasa solo: __.',
  'Barreras y apoyos en el hogar (escaleras, barras, iluminación): __. Dispositivos de apoyo (lentes, auxiliar auditivo, bastón, andadera): __.',
  'Ingreso propio, pensión o dependencia económica: __. Voluntad anticipada registrada: [[no]].']],
 ['Antecedentes heredofamiliares','',[
  'Abuelos paternos: __. Abuelos maternos: __.',
  'Padre (edad, vivo o finado, causa y enfermedades): __.',
  'Madre (edad, viva o finada, causa y enfermedades): __.',
  'Hermanos (número, sexo, edad y enfermedades): __. Hijos (número, edad y enfermedades): __. Cónyuge: __.',
  '[[Interrogados y negados en familiares de primer y segundo grado: diabetes mellitus, hipertensión arterial, dislipidemia, cardiopatía isquémica o muerte súbita antes de los 55 años en hombres o 65 en mujeres, enfermedad vascular cerebral, enfermedad renal crónica, cáncer (mama, ovario, colon, próstata, estómago), enfermedad tiroidea, enfermedades autoinmunes, enfermedades hematológicas y de la coagulación, tuberculosis, asma, alergias, epilepsia, enfermedad mental, demencia, consumo de sustancias, malformaciones congénitas y enfermedades genéticas.]]',
  'Consanguinidad entre los padres: [[negada]].']],
 ['Antecedentes perinatales','p',[
  'Producto de la gesta número __, de un embarazo [[normoevolutivo, planeado y deseado]], con control prenatal desde el mes __ y __ consultas. Edad de la madre al embarazo: __ años.',
  'Durante el embarazo: ácido fólico __; [[sin infecciones, sangrado, hipertensión, diabetes ni exposición a tabaco, alcohol, medicamentos teratógenos o radiación]]. Pruebas de virus de la inmunodeficiencia humana y sífilis en la madre: __.',
  'Nacimiento a las __ semanas de gestación, por vía __, en __. Indicación si fue cesárea: __.',
  'Peso al nacer: __ gramos. Talla: __ centímetros. Perímetro cefálico: __ centímetros. Apgar: __ al minuto y __ a los 5 minutos. Silverman: __.',
  'Lloró y respiró al nacer: [[sí, sin maniobras avanzadas de reanimación]]. Ictericia, fototerapia, oxígeno, incubadora u hospitalización neonatal: [[negados]]. Días de estancia: __.',
  'Tamiz metabólico neonatal: __. Tamiz auditivo: __. Tamiz cardiaco: __. Tamiz visual: __. Tamiz de cadera: __.']],
 ['Alimentación','p',[
  'Lactancia materna: __ (exclusiva hasta los __ meses, total hasta los __ meses). Sucedáneos, tipo y preparación: __.',
  'Inicio de la alimentación complementaria a los __ meses, con __. Integración a la dieta familiar: __ meses.',
  'Alimentación actual en 24 horas (desayuno, comida, cena y colaciones): __. Bebidas azucaradas y ultraprocesados: __. Alimentos que no tolera: [[ninguno]].',
  'Suplementos (hierro, vitamina D, vitamina A): __.']],
 ['Desarrollo psicomotor','p',[
  'Sostuvo la cabeza: __ meses. Se sentó sin apoyo: __ meses. Gateó: __ meses. Caminó solo: __ meses. Primeras palabras: __ meses. Frases de dos palabras: __ meses. Control de esfínteres: __.',
  'Desarrollo motor grueso, motor fino, lenguaje, social y conocimiento: [[adquiere los hitos esperados para su edad]]. Prueba de Evaluación del Desarrollo Infantil, si se aplicó: __.',
  'Desempeño escolar, conducta y convivencia: [[adecuados para su edad]]. Tiempo de pantallas al día: __ horas. Sueño: __ horas al día.']],
 ['Antecedentes personales no patológicos','',[
  'Vivienda: __ (propia, rentada o prestada), de __ (materiales de piso, paredes y techo), con __ habitaciones; habitan __ personas. [[Cuenta con agua potable, drenaje, electricidad y recolección de basura]]. Combustible para cocinar: [[gas]].',
  'Convivencia con animales (especie, número y vacunación): [[negada]].',
  'Higiene: [[baño y cambio de ropa diarios; lavado de manos antes de comer y después de ir al baño; cepillado dental tres veces al día]]. Última revisión dental: __.',
  'Alimentación: __ comidas al día; consumo semanal de frutas y verduras __, carnes __, leguminosas __, cereales __, bebidas azucaradas __, sal añadida __. Agua: __ litros al día.',
  'Actividad física (tipo, minutos y días por semana): __. Sueño: __ horas por noche, [[reparador]].',
  'Exposición laboral o ambiental (humo de leña, polvos, solventes, plaguicidas, ruido, radiación): [[negada]].',
  'Viajes en los últimos 6 meses: [[negados]]. Contacto con personas enfermas: [[negado]]. Tatuajes y perforaciones: [[negados]].',
  'Pasatiempos y red de apoyo: __.']],
 ['Tabaco, alcohol y otras sustancias','',[
  'Tabaquismo: [[negado]] (si es positivo: edad de inicio __, cigarrillos al día __, años de consumo __, índice tabáquico __ paquetes por año, fecha en que lo dejó __). Humo de segunda mano y vapeadores: [[negados]].',
  'Alcohol: [[negado]] (si es positivo: edad de inicio __, tipo y cantidad por ocasión __, frecuencia __, última vez __).',
  'Otras sustancias psicoactivas: [[negadas]] (si es positivo: cuál __, vía __, frecuencia __, última vez __). Uso de medicamentos sin receta para dormir, para el ánimo o para el dolor: [[negado]].']],
 ['Inmunizaciones y tamizajes','',[
  'Inmunizaciones: __ (verificadas en la Cartilla Nacional de Salud: __). Última dosis contra influenza: __. Contra la enfermedad por coronavirus 2019: __. Contra tétanos: __. Reacciones a vacunas: [[negadas]].',
  {p:'Tamizajes recientes: agudeza visual __; audición __; hemoglobina __.',
   m:'Tamizajes recientes con fecha y resultado: glucosa __; presión arterial __; perfil de lípidos __; citología o prueba de virus del papiloma humano __; mastografía __; virus de la inmunodeficiencia humana __; hepatitis C __; colon y recto __.',
   e:'Tamizajes recientes con fecha y resultado: glucosa __; presión arterial __; citología o prueba de virus del papiloma humano __; hepatitis B __; hepatitis C __.',
   h:'Tamizajes recientes con fecha y resultado: glucosa __; presión arterial __; perfil de lípidos __; próstata __; virus de la inmunodeficiencia humana __; hepatitis C __; colon y recto __.'}]],
 ['Antecedentes personales patológicos','',[
  'Enfermedades crónicas (diagnóstico, fecha, tratamiento, control y complicaciones): [[negadas]].',
  'Alergias a medicamentos, alimentos, látex o ambientales, con el tipo de reacción: __.',
  'Medicamentos actuales (nombre genérico, dosis, vía, frecuencia y desde cuándo): [[ninguno]]. Apego: __. Herbolaria, suplementos y remedios: [[negados]].',
  'Quirúrgicos (procedimiento, fecha, hospital, anestesia y complicaciones): [[negados]].',
  'Traumáticos (fracturas, traumatismo craneoencefálico, accidentes, con fecha y secuelas): [[negados]].',
  'Transfusionales (fecha, componente, motivo y reacciones): [[negados]].',
  'Hospitalizaciones previas (fecha, motivo, días y hospital): [[negadas]].',
  'Enfermedades de la infancia y exantemáticas: [[negadas]]. Infecciosas (tuberculosis, hepatitis, dengue, paludismo, coronavirus 2019, parasitosis): [[negadas]].',
  'Neurológicos (epilepsia, enfermedad vascular cerebral, migraña): [[negados]]. Salud mental (depresión, ansiedad, tratamientos previos): [[negados]].',
  'Discapacidad y uso de prótesis, órtesis o dispositivos implantados: [[negados]].']],
 ['Antecedentes de salud sexual','hmeg',[
  'Inicio de vida sexual a los __ años. Vida sexual activa: __. Número de parejas en el último año: __. Uso de preservativo: __.',
  'Infecciones de transmisión sexual, con fecha y tratamiento: [[negadas]]. Vacuna contra el virus del papiloma humano: __.']],
 ['Antecedentes ginecoobstétricos','me',[
  'Menarca: __ años. Telarca: __ años. Pubarca: __ años. Ritmo menstrual: [[regular]], cada __ días, con duración de __ días, cantidad __. Dismenorrea: [[negada]]. Fecha de última menstruación: __.',
  'Gestas: __. Partos: __. Cesáreas: __. Abortos: __. Embarazos ectópicos: __. Molas: __. Fecha del último evento obstétrico: __.',
  'De cada embarazo: año, semanas de gestación, vía de resolución, peso del recién nacido, complicaciones y estado actual del hijo: __.',
  'Antecedente de preeclampsia, diabetes gestacional, hemorragia obstétrica, parto pretérmino u óbito: [[negado]].',
  'Método de planificación familiar actual y tiempo de uso: __. Métodos anteriores: __. Lactancia (duración en cada hijo): __.',
  'Última citología cervical o prueba de virus del papiloma humano: __, con resultado __. Última exploración o estudio de mama: __, con resultado __.',
  'Menopausia: __ años. Síntomas climatéricos: [[negados]]. Terapia hormonal: [[negada]]. Sangrado después de la menopausia: [[negado]].']],
 ['Embarazo actual','e',[
  'Fecha de última menstruación: __ (confiable: __). Semanas de gestación y fecha probable de parto: se calculan arriba con la fecha capturada. Semanas por ultrasonido del primer trimestre: __.',
  'Embarazo [[planeado y deseado]]. Consultas prenatales previas: __, desde la semana __. Peso antes del embarazo: __ kilogramos. Ganancia de peso hasta hoy: __ kilogramos.',
  'Ultrasonidos obstétricos, con fecha, semanas y hallazgos: __. Placenta y líquido amniótico: __.',
  'Síntomas del embarazo actual: [[niega sangrado transvaginal, salida de líquido por vagina, contracciones, dolor abdominal, cefalea, alteraciones visuales, acúfenos, dolor en epigastrio, edema de cara o manos, fiebre y síntomas urinarios]]. Movimientos fetales: __, desde la semana __.',
  'Ácido fólico, hierro y calcio (dosis y desde cuándo): __. Vacunas aplicadas en este embarazo: __.',
  'Estudios prenatales: grupo sanguíneo y factor Rh __; biometría hemática __; glucosa __; curva de tolerancia a la glucosa __; creatinina __; examen general de orina __; urocultivo __; prueba de virus de la inmunodeficiencia humana __; prueba de sífilis __; hepatitis B __.',
  'Factores de riesgo para preeclampsia, diabetes gestacional, parto pretérmino y tromboembolia: __. Clasificación del riesgo obstétrico: __.',
  'Plan de seguridad: hospital donde se atenderá __; traslado __; acompañante __; donador de sangre __. Método anticonceptivo elegido para después del parto: __.']],
 ['Antecedentes andrológicos','h',[
  'Desarrollo puberal: [[sin alteraciones]]. Paternidad (número de hijos): __. Método de planificación familiar: __. Circuncisión: __.',
  'Síntomas urinarios bajos (chorro débil, goteo, urgencia, nicturia): [[negados]]. Disfunción eréctil: [[negada]]. Criptorquidia, varicocele, hernia inguinal: [[negados]].',
  'Antígeno prostático específico y tacto rectal previos, si corresponde por edad y riesgo: __.']],
 ['Padecimiento actual','',[
  'Inicia hace __ (fecha de inicio: __), de forma __ (súbita o gradual), en relación con __.',
  'Síntoma principal: localización __, irradiación __, tipo o carácter __, intensidad __ de 10, duración __, frecuencia __ y horario __.',
  'Aumenta con: __. Disminuye con: __. Síntomas acompañantes: __. Síntomas negados de importancia para el caso: __.',
  'Evolución en orden cronológico hasta hoy: __.',
  'Tratamientos previos de tipo convencional (medicamento, dosis, días y respuesta): __. Alternativos: [[negados]]. Tradicionales: [[negados]].',
  'Atención previa por este padecimiento (dónde, cuándo y diagnóstico que le dieron): __. Episodios similares: [[negados]].',
  'Repercusión en su vida diaria, trabajo o escuela: __. Lo que le preocupa o espera de la consulta: __. Estado actual: __.']],
 ['Interrogatorio por aparatos y sistemas','',[
  'Síntomas generales: [[niega fiebre, escalofríos, diaforesis nocturna, astenia, adinamia, hiporexia y cambios de peso no intencionales]].',
  'Cardiovascular: [[niega dolor torácico, palpitaciones, disnea de esfuerzo, ortopnea, disnea paroxística nocturna, síncope, lipotimia, edema y claudicación intermitente]].',
  'Respiratorio: [[niega tos, expectoración, hemoptisis, disnea, sibilancias, dolor pleurítico, rinorrea, ronquidos y pausas respiratorias al dormir]].',
  'Digestivo: [[niega halitosis, disfagia, odinofagia, pirosis, regurgitación, náusea, vómito, hematemesis, dolor y distensión abdominal, diarrea, estreñimiento, cambios en el hábito intestinal, melena, hematoquecia, ictericia, acolia y prurito anal]].',
  'Renal y urinario: [[niega disuria, polaquiuria, urgencia, tenesmo vesical, nicturia, hematuria, orina espumosa, incontinencia, dolor lumbar, cambios en el chorro y expulsión de cálculos]].',
  'Endocrino y metabólico: [[niega poliuria, polidipsia, polifagia, intolerancia al frío o al calor, temblor, cambios en la voz, aumento de volumen del cuello y cambios en la distribución del vello]].',
  'Hematológico y linfático: [[niega palidez, sangrado de encías, epistaxis, equimosis, petequias, sangrados prolongados y crecimientos ganglionares]].',
  'Musculoesquelético: [[niega artralgias, rigidez matutina, aumento de volumen articular, mialgias, debilidad, dolor de espalda, deformidades y limitación funcional]].',
  'Nervioso: [[niega cefalea, mareo, vértigo, convulsiones, pérdida del estado de alerta, pérdida de fuerza o de sensibilidad, parestesias, temblor, alteraciones de la marcha, del habla y de la memoria]].',
  {p:'Conducta y ánimo: [[niega irritabilidad persistente, tristeza, miedos, aislamiento, problemas de sueño, enuresis y cambios en el rendimiento escolar]].',
   '':'Psíquico: [[niega tristeza persistente, pérdida de interés, ansiedad, irritabilidad, alteraciones del sueño, alucinaciones e ideas de muerte]]. Violencia o maltrato: [[negados]].'},
  'Piel y anexos: [[niega lesiones, prurito, cambios de coloración, lunares que cambian, heridas que no cierran, caída de cabello y cambios en las uñas]].',
  'Órganos de los sentidos: [[niega disminución de la agudeza visual, visión doble, ojo rojo, secreción ocular, disminución de la audición, acúfenos, otalgia, otorrea, alteraciones del olfato y del gusto]].',
  {m:'Genital y mamas: [[niega flujo vaginal anormal, prurito vulvar, sangrado transvaginal anormal, dolor pélvico, dolor con las relaciones, masas en las mamas, dolor y secreción por el pezón]].',
   e:'Genital y mamas: [[niega flujo vaginal anormal, prurito vulvar, masas en las mamas y secreción anormal por el pezón]].',
   h:'Genital: [[niega secreción uretral, dolor o masas testiculares y lesiones genitales]].'}]],
 ['Exploración física','',[
  '@sv',
  'Condiciones de la exploración: [[con consentimiento verbal del paciente, privacidad e iluminación adecuadas]]. Acompañante presente: __.',
  {p:'Habitus exterior: [[edad aparente igual a la cronológica, despierto, reactivo, con interacción adecuada para su edad, bien conformado, sin facies característica, sin datos de dificultad respiratoria, con buena coloración e hidratación de piel y mucosas y llenado capilar inmediato]].',
   '':'Habitus exterior: [[persona de edad aparente igual a la cronológica, consciente, orientada en tiempo, lugar y persona, cooperadora, con facies no característica, constitución mesomórfica, íntegra, bien conformada, actitud libremente escogida, marcha sin alteraciones, sin movimientos anormales, vestido acorde al clima, adecuada higiene y adecuada coloración e hidratación de piel y mucosas]].'},
  {p:'Crecimiento: peso para la edad percentil __; talla para la edad percentil __; peso para la talla o índice de masa corporal percentil __; perímetro cefálico percentil __. Interpretación: __.',g:'Peso habitual: __ kilogramos. Pérdida de peso en 6 meses: __. Perímetro de pantorrilla: __ centímetros.',h:'Dolor al momento de la exploración: __ de 10.',m:'Dolor al momento de la exploración: __ de 10.',e:'Dolor al momento de la exploración: __ de 10.'},
  {p:'Cabeza: [[normocéfalo, sin hundimientos ni exostosis, suturas adecuadas, fontanela anterior normotensa si aún no cierra, cabello bien implantado]].',
   '':'Cabeza: [[normocéfalo, sin hundimientos, exostosis ni puntos dolorosos; cabello bien implantado, de distribución y consistencia adecuadas; cara simétrica]].'},
  'Ojos: [[párpados sin alteraciones, conjuntivas rosadas, escleras blancas, pupilas isocóricas de 3 milímetros, normorreflécticas a la luz y a la acomodación, movimientos oculares conservados]]. Agudeza visual: ojo derecho __, ojo izquierdo __. Fondo de ojo: __.',
  'Oídos: [[pabellones bien implantados, conductos auditivos permeables, membranas timpánicas íntegras, aperladas y con cono luminoso presente]].',
  'Nariz: [[narinas permeables, tabique central, mucosa rosada, cornetes sin hipertrofia, sin secreción; senos paranasales no dolorosos]].',
  'Boca y faringe: [[labios y mucosa oral hidratados, lengua central y móvil, encías sin sangrado, piezas dentales en buen estado, paladar íntegro, úvula central, amígdalas sin hipertrofia ni exudado, faringe sin hiperemia]].',
  'Cuello: [[cilíndrico, simétrico, móvil, tráquea central y desplazable, tiroides no palpable, sin adenomegalias, sin ingurgitación yugular, pulsos carotídeos presentes, simétricos y sin soplos]].',
  'Tórax y pulmones: [[tórax simétrico, sin uso de músculos accesorios; amplexión y amplexación conservadas; vibraciones vocales simétricas; claro pulmonar a la percusión; murmullo vesicular presente en ambos hemitórax, sin estertores, sibilancias ni frote]].',
  'Corazón: [[choque de la punta en quinto espacio intercostal, línea medioclavicular izquierda; ruidos cardiacos rítmicos, de buen tono e intensidad, sincrónicos con el pulso, sin desdoblamientos, soplos, galope ni frote]].',
  {m:'Mamas y axilas: [[simétricas, sin cambios en la piel, sin masas, retracciones ni secreción por el pezón; axilas sin adenomegalias]].',
   e:'Mamas y axilas: [[simétricas, con cambios propios del embarazo, sin masas ni secreción anormal; axilas sin adenomegalias]].',
   h:'Región mamaria y axilas: [[sin ginecomastia, masas ni adenomegalias]].',p:'Región mamaria y axilas: [[acordes a su edad, sin masas ni adenomegalias]]. Etapa de Tanner: __.'},
  {e:'Abdomen: [[globoso a expensas de útero gestante, no doloroso a la palpación, tono uterino normal, sin contracciones]]. Fondo uterino: __ centímetros. Frecuencia cardiaca fetal: __ latidos por minuto. Maniobras de Leopold (después de las 28 semanas): situación __, posición __, presentación __, altura __.',
   '':'Abdomen: [[plano, sin cicatrices ni red venosa; peristalsis presente, de intensidad y frecuencia normales, sin soplos; timpánico a la percusión, matidez hepática conservada; blando, depresible, no doloroso a la palpación superficial ni profunda, sin masas, visceromegalias, hernias ni datos de irritación peritoneal]]. Signos de Murphy, McBurney y Rovsing: [[negativos]]. Giordano: [[negativo bilateral]].'},
  'Genitales: __ (si se difiere la exploración, anota el motivo).',
  {p:'Región anal: [[permeable, sin lesiones]] (si se difiere, anota el motivo).','':'Región anal y tacto rectal: __ (si se difiere o no está indicado, anota el motivo).'},
  'Columna: [[curvaturas conservadas, sin dolor a la palpación de apófisis espinosas, movilidad completa; Lasègue negativo bilateral]].',
  'Extremidades superiores: [[íntegras, simétricas, arcos de movilidad completos, fuerza 5 de 5, sin edema, pulsos presentes, llenado capilar menor de 2 segundos]].',
  'Extremidades inferiores: [[íntegras, simétricas, arcos de movilidad completos, fuerza 5 de 5, sin edema, sin várices ni datos de trombosis venosa, pulsos femoral, poplíteo, tibial posterior y pedio presentes y simétricos, llenado capilar menor de 2 segundos]]. Pies: [[sin úlceras, deformidades ni alteraciones de la sensibilidad]].',
  'Neurológico: [[escala de coma de Glasgow 15 puntos; lenguaje fluido y coherente; memoria, atención y juicio conservados; nervios craneales I a XII sin alteraciones; tono y trofismo normales; sensibilidad superficial y profunda conservada; reflejos osteotendinosos 2 de 4, simétricos; respuesta plantar flexora; coordinación y equilibrio conservados, Romberg negativo; sin signos meníngeos]].',
  'Estado mental: [[aspecto y conducta adecuados, ánimo eutímico, pensamiento de curso y contenido normales]].',
  'Piel y anexos: [[sin lesiones, buena turgencia, uñas sin alteraciones]]. Cicatrices, tatuajes o señas particulares: __.',
  'Adenopatías en cuello, axilas e ingles: [[no palpables]].']],
 ['Valoración geriátrica integral','g',[
  'Funcionalidad: índice de Barthel __ puntos; escala de Lawton y Brody __ puntos.',
  'Cognición: __ (prueba aplicada y puntaje). Estado de ánimo: escala de depresión geriátrica de Yesavage __ puntos. Delirium: [[sin datos]].',
  'Caídas en el último año: [[negadas]]. Marcha y equilibrio (prueba y tiempo): __. Fragilidad: __. Sarcopenia: __.',
  'Estado nutricional (prueba y puntaje): __. Número de medicamentos: __. Medicamentos potencialmente inapropiados: __.',
  'Continencia urinaria y fecal: [[conservada]]. Visión y audición: __. Lesiones por presión: [[ausentes]]. Sobrecarga del cuidador: __.',
  '(Las escalas están en Herramientas.)']],
 ['Resultados de estudios de laboratorio, gabinete y otros','',[
  'Laboratorio previo y actual, con fecha y valores: [[sin estudios previos]].',
  'Imagen, con fecha y conclusión: [[sin estudios previos]].',
  'Electrocardiograma y otros estudios: [[sin estudios previos]].']],
 ['Análisis e integración clínica','',[
  'Resumen del caso (edad, sexo, antecedentes de importancia, síntomas y hallazgos positivos): __.',
  'Diagnóstico sindromático: __. Diagnósticos diferenciales y por qué se apoyan o se descartan: __.',
  'Escalas aplicadas y su resultado: __. Factores de riesgo identificados: __.']],
 ['Diagnósticos o problemas clínicos','',[
  'Diagnóstico principal (con clave de la Clasificación Internacional de Enfermedades, si la usas): 1. __',
  'Otros diagnósticos o problemas activos: 2. __',
  'Problemas inactivos o en vigilancia: __']],
 ['Pronóstico','',[
  'Para la vida: __. Para la función: __. Condiciones de las que depende: __.']],
 ['Indicación terapéutica','',[
  'Medicamentos (nombre genérico, presentación, dosis, vía, frecuencia y duración): __',
  'Medidas generales, alimentación y actividad física: __',
  'Estudios solicitados y para qué: __. Procedimientos realizados: [[ninguno]].',
  'Referencia o interconsulta: [[no requiere por ahora]]. Incapacidad o justificante: [[no]].',
  'Vacunas y acciones preventivas que le tocan: __',
  'Datos de alarma explicados para acudir a urgencias: __',
  'Próxima cita y qué se va a revisar: __']],
 ['Información al paciente y consentimiento','',[
  {p:'[[Se explicó al responsable del menor, en lenguaje claro, el diagnóstico, el pronóstico, el tratamiento, sus beneficios, riesgos y alternativas; se resolvieron sus dudas y está de acuerdo con el plan.]]',
   '':'[[Se explicó al paciente, en lenguaje claro, el diagnóstico, el pronóstico, el tratamiento, sus beneficios, riesgos y alternativas; se resolvieron sus dudas y está de acuerdo con el plan.]]'},
  'Aviso de privacidad: [[aceptado]]. Carta de consentimiento informado, si el procedimiento la requiere: [[no aplica]].',
  'Personas autorizadas para recibir información: __.']]
];

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* lo que va entre paréntesis sin dato propio, y los detalles «si es positivo», son guía: en gris, no cuentan como pendiente ni se imprimen */
const guia=t=>t.split(/(\[\[.+?\]\])/).map(x=>x.startsWith('[[')?x:x.replace(/ ?\((?:si es positivo[^)]*|[^()_]*)\)/g,m=>`{{${m}}}`)).join('');
const linea=t=>esc(guia(t)).replace(/\{\{(.+?)\}\}/g,'<span class="hc-g">$1</span>').replace(/\[\[(.+?)\]\]/g,'<mark class="hc-r">$1</mark>').replace(/__/g,'<span class="hc-h">___</span>');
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
    const keep={};if(c.tagName==='MARK'&&c.classList.contains('hc-r'))keep.class='hc-r';if(c.tagName==='SPAN'&&c.classList.contains('hc-h'))keep.class='hc-h';if(c.tagName==='SPAN'&&c.classList.contains('hc-g'))keep.class='hc-g';
    if(c.tagName==='SECTION'&&c.dataset.s!=null)keep['data-s']=c.dataset.s;if(c.tagName==='DIV'&&c.dataset.auto){keep['data-auto']=c.dataset.auto;keep.class='hc-auto';keep.contenteditable='false'}if(c.tagName==='H3')keep.contenteditable='false';
    [...c.attributes].forEach(a=>c.removeAttribute(a.name));Object.entries(keep).forEach(([k,v])=>c.setAttribute(k,v));
    if(c.tagName==='MARK'&&!keep.class||c.tagName==='SPAN'&&!keep.class){c.replaceWith(...c.childNodes);return}
    if(c.tagName==='DIV'&&!keep['data-auto']){walk(c);const p=document.createElement('p');p.append(...c.childNodes);c.replaceWith(p);return}
    walk(c)})};
  walk(t.content);return t.innerHTML};
/* lo que falta revisar: frases en amarillo y huecos */
const pendientes=root=>{const out=[];root.querySelectorAll('section').forEach(s=>{const t=(s.querySelector('h3')||{}).textContent||'';
  const r=s.querySelectorAll('mark.hc-r').length,h=s.querySelectorAll('span.hc-h:not(.hc-g .hc-h)').length;if(r||h)out.push({t,r,h,s})});return out};
const cuenta=html=>{const t=document.createElement('template');t.innerHTML=html||'';return t.content.querySelectorAll('mark.hc-r,span.hc-h:not(.hc-g .hc-h)').length};
/* versión para imprimir: sin marcas; los huecos que quedaron se ven como línea */
const impresion=(html,svHTML)=>{const t=document.createElement('template');t.innerHTML=limpia(html);
  t.content.querySelectorAll('mark.hc-r').forEach(m=>m.replaceWith(...m.childNodes));
  t.content.querySelectorAll('span.hc-g').forEach(m=>m.remove());
  t.content.querySelectorAll('span.hc-h').forEach(m=>m.replaceWith(document.createTextNode('________')));
  t.content.querySelectorAll('[data-auto="sv"]').forEach(d=>{const x=document.createElement('div');x.innerHTML=svHTML||'';d.replaceWith(...x.childNodes)});
  t.content.querySelectorAll('section').forEach(s=>{s.className='ps';s.removeAttribute('data-s');s.querySelectorAll('p').forEach(p=>{p.className='pl';if(!p.textContent.trim())p.remove()})});
  t.content.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
  return t.innerHTML};
const texto=html=>{const t=document.createElement('template');t.innerHTML=html||'';t.content.querySelectorAll('h3').forEach(h=>h.textContent='\n'+h.textContent.toUpperCase()+'\n');t.content.querySelectorAll('p,li').forEach(p=>p.append('\n'));return t.content.textContent.replace(/\n{3,}/g,'\n\n').trim()};

/* agrega a un documento sin firmar los apartados nuevos, sin tocar lo ya escrito: conserva cada sección por su título */
const titulos=html=>{const t=document.createElement('template');t.innerHTML=html||'';return [...t.content.querySelectorAll('section')].map(s=>[(s.querySelector('h3')||{}).textContent||'',s.outerHTML])};
const faltan=(html,tipo,sexo)=>{const ya=new Set(titulos(html).map(x=>x[0]));return titulos(plantilla(tipo,sexo)).filter(x=>!ya.has(x[0])).map(x=>x[0])};
const completa=(html,tipo,sexo)=>{const v=titulos(html),N=titulos(plantilla(tipo,sexo)),ya=new Map(v),nn=new Set(N.map(x=>x[0]));
  return N.map(([t,h])=>ya.has(t)?ya.get(t):h).join('')+v.filter(x=>!nn.has(x[0])).map(x=>x[1]).join('')};
/* huella del contenido al firmar: si alguien cambia el texto después, ya no coincide */
const huella=async x=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x));return [...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('')}catch(e){return''}};
window.HCDOC={faltan,completa,huella,plantilla,limpia,pendientes,cuenta,impresion,texto,FUENTES,SEC};
})();
