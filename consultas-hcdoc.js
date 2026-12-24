/* GECHIEN · Consultas: historia clínica en formato documento (desde 1.18.1).
   La app trae un borrador ya escrito en el orden del numeral 6.1 de la Norma Oficial Mexicana NOM-004-SSA3-2012,
   Del expediente clínico (Diario Oficial de la Federación, 15 de octubre de 2012), y, en la embarazada, con lo que pide
   para la primera consulta prenatal la Norma Oficial Mexicana NOM-007-SSA2-2016 (Diario Oficial de la Federación, 7 de abril de 2016).
   En pediatría el machote cambia por grupo de edad (rn, la, pre, esc, ado); el del adolescente considera la NOM-047-SSA2-2015.
   Marcas del borrador:
     [[texto]]  frase escrita en normal, resaltada en amarillo hasta que el médico la revise
     __         hueco por llenar
     (texto)    guía en gris: no cuenta como pendiente y no se imprime
   La ficha de identificación, las alergias, los signos vitales y la somatometría se capturan como campos arriba del documento. */
(()=>{
'use strict';
const FUENTES=[
  ['Norma Oficial Mexicana NOM-004-SSA3-2012, Del expediente clínico, numeral 6.1 (Diario Oficial de la Federación, 15 de octubre de 2012)','https://www.dof.gob.mx/nota_detalle.php?codigo=5272787&fecha=15/10/2012'],
  ['Norma Oficial Mexicana NOM-007-SSA2-2016, Para la atención de la mujer durante el embarazo, parto y puerperio, y de la persona recién nacida (Diario Oficial de la Federación, 7 de abril de 2016)','https://www.dof.gob.mx/nota_detalle.php?codigo=5432289&fecha=07/04/2016'],
  ['Guía de Práctica Clínica, Control y seguimiento de la salud en la niña y el niño menor de 5 años en el primer nivel de atención, Instituto Mexicano del Seguro Social','https://www.imss.gob.mx/sites/all/statics/guiasclinicas/029GER.pdf'],
  ['Norma Oficial Mexicana NOM-047-SSA2-2015, Para la atención a la salud del grupo etario de 10 a 19 años de edad (Diario Oficial de la Federación, 12 de agosto de 2015)','https://sidof.segob.gob.mx/notas/docFuente/5403545']];
const fuentes=(tipo,g)=>[FUENTES[0],...(tipo==='e'?[FUENTES[1]]:tipo==='p'?[FUENTES[g==='ado'?3:2]]:[])];

/* secciones: [título, tipos en que aparece ('' = todos), líneas] ; tipos: h adulto hombre, m adulto mujer, e embarazada, p pediátrico, g adulto mayor.
   Cuarto elemento: grupos de edad en que aparece si es pediátrico. En una línea, la clave puede ser el grupo (rn, la, pre, esc, ado); null la quita. */
const SEC=[
 ['Datos de la consulta','',[
  {ado:'Tipo de interrogatorio: [[mixto]]. Informante y parentesco: [[el propio paciente y su madre]]. Confiabilidad de la información: [[buena]].',
   p:'Tipo de interrogatorio: [[indirecto]]. Informante y parentesco: [[la madre]]. Confiabilidad de la información: [[buena]].',
   '':'Tipo de interrogatorio: [[directo]]. Informante y parentesco: [[el propio paciente]]. Confiabilidad de la información: [[buena]].'},
  'Tipo de atención: [[consulta externa, primera vez]]. Referido por: [[acude por iniciativa propia]].',
  {p:'Motivo de consulta, en palabras del paciente o de su familiar: __','':'Motivo de consulta, en palabras del paciente: __'}]],
 ['Ficha de identificación','',[
  'Lugar y fecha de nacimiento: __. Nacionalidad: [[mexicana]]. Clave Única de Registro de Población: __.',
  {rn:null,la:null,p:'Escolaridad: __.','':'Estado civil: __. Escolaridad: __. Ocupación actual: __. Ocupaciones anteriores: __.'},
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
  {p:'Hermanos (número, sexo, edad y enfermedades): __.','':'Hermanos (número, sexo, edad y enfermedades): __. Hijos (número, edad y enfermedades): __. Cónyuge: __.'},
  '[[Interrogados y negados en familiares de primer y segundo grado: diabetes mellitus, hipertensión arterial, dislipidemia, cardiopatía isquémica o muerte súbita antes de los 55 años en hombres o 65 en mujeres, enfermedad vascular cerebral, enfermedad renal crónica, cáncer (mama, ovario, colon, próstata, estómago), enfermedad tiroidea, enfermedades autoinmunes, enfermedades hematológicas y de la coagulación, tuberculosis, asma, alergias, epilepsia, enfermedad mental, demencia, consumo de sustancias, malformaciones congénitas y enfermedades genéticas.]]',
  'Consanguinidad entre los padres: [[negada]].']],
 ['Antecedentes perinatales','p',[
  {ado:'Producto de la gesta número __, nacido a las __ semanas por vía __, con peso de __ gramos. Complicaciones al nacer u hospitalización neonatal: [[negadas]].',esc:'Producto de la gesta número __, nacido a las __ semanas por vía __, con peso de __ gramos. Apgar: __. Complicaciones al nacer u hospitalización neonatal: [[negadas]]. Tamices neonatales: __.',
   p:'Producto de la gesta número __, de un embarazo [[normoevolutivo, planeado y deseado]], con control prenatal desde el mes __ y __ consultas. Edad de la madre al embarazo: __ años.'},
  {ado:null,esc:null,p:'Durante el embarazo: ácido fólico __; [[sin infecciones, sangrado, hipertensión, diabetes ni exposición a tabaco, alcohol, medicamentos teratógenos o radiación]]. Pruebas de virus de la inmunodeficiencia humana y sífilis en la madre: __.'},
  {ado:null,esc:null,p:'Nacimiento a las __ semanas de gestación, por vía __, en __. Indicación si fue cesárea: __.'},
  {ado:null,esc:null,p:'Peso al nacer: __ gramos. Talla: __ centímetros. Perímetro cefálico: __ centímetros. Apgar: __ al minuto y __ a los 5 minutos. Silverman: __.'},
  {ado:null,esc:null,p:'Lloró y respiró al nacer: [[sí, sin maniobras avanzadas de reanimación]]. Ictericia, fototerapia, oxígeno, incubadora u hospitalización neonatal: [[negados]]. Días de estancia: __.'},
  {ado:null,esc:null,p:'Tamiz metabólico neonatal: __. Tamiz auditivo: __. Tamiz cardiaco: __. Tamiz visual: __. Tamiz de cadera: __.'}]],
 ['Alimentación','p',[
  {esc:null,ado:null,p:'Lactancia materna: __ (exclusiva hasta los __ meses, total hasta los __ meses). Sucedáneos, tipo y preparación: __.'},
  {rn:null,esc:null,ado:null,p:'Inicio de la alimentación complementaria a los __ meses, con __. Integración a la dieta familiar: __ meses.'},
  {rn:'Tomas en 24 horas: __. Duración de cada toma: __ minutos. Técnica de lactancia y agarre: __.',p:'Alimentación actual en 24 horas (desayuno, comida, cena y colaciones): __. Bebidas azucaradas y ultraprocesados: __. Alimentos que no tolera: [[ninguno]].'},
  'Suplementos (hierro, vitamina D, vitamina A): __.']],
 ['Desarrollo psicomotor','p',[
  {esc:null,p:'Sostuvo la cabeza: __ meses. Se sentó sin apoyo: __ meses. Gateó: __ meses. Caminó solo: __ meses. Primeras palabras: __ meses. Frases de dos palabras: __ meses. Control de esfínteres: __.'},
  'Desarrollo motor grueso, motor fino, lenguaje, social y conocimiento: [[adquiere los hitos esperados para su edad]]. Prueba de Evaluación del Desarrollo Infantil, si se aplicó: __.',
  {la:'Sueño: __ horas al día. Tiempo de pantallas al día: __ horas. Estimulación en casa: __.',p:'Desempeño escolar, conducta y convivencia: [[adecuados para su edad]]. Tiempo de pantallas al día: __ horas. Sueño: __ horas al día.'}],'la pre esc'],
 ['Valoración del recién nacido','p',[
  'Días de vida: __. Peso al egreso: __ gramos. Pérdida o ganancia de peso desde el nacimiento: __.',
  'Pañales mojados en 24 horas: __. Evacuaciones en 24 horas: __. Primera evacuación antes de las 48 horas: __. Cordón umbilical: [[limpio, sin secreción ni eritema]], desprendimiento: __.',
  'Ictericia: [[negada]] (si es positiva: día en que inició __, zonas __). Grupo sanguíneo y factor Rh de la madre: __.',
  'Datos de alarma: [[sin rechazo al alimento, vómito, fiebre o temperatura baja, dificultad para respirar, letargia, convulsiones ni color azulado]].',
  'Vacunas al nacer (contra tuberculosis y hepatitis B): __. Vitamina K: __. Profilaxis ocular: __. Posición para dormir y traslado seguro en automóvil: __.'],'rn'],
 ['Valoración del lactante','p',[
  'Desarrollo que muestra hoy: sigue con la mirada __; responde al sonido __; sostiene la cabeza __; toma objetos __; se sienta __; se pone de pie __; balbucea o dice palabras __.',
  'Datos de alarma del desarrollo: [[sin pérdida de habilidades, asimetría de movimientos, flacidez, rigidez ni falta de contacto visual]].',
  'Cadera, según los signos por edad (abducción, simetría de pliegues y longitud de extremidades): __. Visión (fijación, seguimiento, reflejo rojo y alineación ocular): __.',
  'Dentición: __. Higiene bucal: __. Suplementos indicados: __.',
  'Prevención de accidentes (caídas, asfixia, quemaduras, intoxicaciones, asiento de seguridad): __.'],'la'],
 ['Valoración del preescolar','p',[
  'Lenguaje (frases, se entiende lo que dice): __. Juego y convivencia: __. Control de esfínteres de día y de noche: __. Se viste y come solo: __.',
  'Agudeza visual con optotipos infantiles: ojo derecho __, ojo izquierdo __. Alineación ocular: [[sin estrabismo]]. Audición: __.',
  'Marcha y pies: __. Salud bucal y caries: __. Hábitos de sueño: __.',
  'Datos de alarma del desarrollo: [[sin pérdida de habilidades, aislamiento, lenguaje ausente ni torpeza progresiva]].',
  'Prevención de accidentes y maltrato (hogar, vía pública, ahogamiento, asiento de seguridad): __.'],'pre'],
 ['Valoración del escolar','p',[
  'Grado escolar: __. Rendimiento: __. Atención y conducta en clase: __. Relación con compañeros; acoso escolar: [[negado]].',
  'Agudeza visual: ojo derecho __, ojo izquierdo __. Audición: __. Salud bucal y caries: __. Postura y columna: __.',
  'Riesgo metabólico: familiares con diabetes, hipertensión o dislipidemia __; acantosis nigricans [[ausente]]; actividad física __ minutos al día.',
  'Uso de casco y cinturón: __. Uso de internet y pantallas con supervisión: __. Persona de confianza en casa: __.'],'esc'],
 ['Valoración del adolescente','p',[
  '(Ofrece una parte de la entrevista a solas y explica la confidencialidad y sus límites.)',
  'Parte de la entrevista a solas: __. Hogar y con quién vive: __. Escuela o trabajo: __. Actividades y amistades: __. Uso de redes sociales: __.',
  'Imagen corporal y hábitos de alimentación: __. Sueño: __ horas. Ánimo: __. Ideas de muerte o de hacerse daño (pregúntalo de forma directa): __.',
  'Seguridad: violencia en casa, escuela o noviazgo __; cinturón, casco y conducción __.',
  {ado_m:'Desarrollo puberal: telarca __ años; menarca __ años; ritmo menstrual __; dismenorrea __; fecha de última menstruación __.',ado:'Desarrollo puberal: inicio de cambios __ años; cambio de voz __; dudas o molestias genitales __.'},
  'Vida sexual activa: __. Edad de inicio: __. Preservativo y método anticonceptivo: __. Infecciones de transmisión sexual: [[negadas]]. Embarazos: __. Vacuna contra el virus del papiloma humano: __.'],'ado'],
 ['Antecedentes personales no patológicos','',[
  'Vivienda: __ (propia, rentada o prestada), de __ (materiales de piso, paredes y techo), con __ habitaciones; habitan __ personas. [[Cuenta con agua potable, drenaje, electricidad y recolección de basura]]. Combustible para cocinar: [[gas]].',
  'Convivencia con animales (especie, número y vacunación): [[negada]].',
  {rn:null,la:'Higiene: [[baño y cambio de ropa diarios; lavado de manos de los cuidadores; limpieza bucal]].',p:'Higiene: [[baño y cambio de ropa diarios; lavado de manos antes de comer y después de ir al baño; cepillado dental]]. Última revisión dental: __.','':'Higiene: [[baño y cambio de ropa diarios; lavado de manos antes de comer y después de ir al baño; cepillado dental tres veces al día]]. Última revisión dental: __.'},
  {p:null,'':'Alimentación: __ comidas al día; consumo semanal de frutas y verduras __, carnes __, leguminosas __, cereales __, bebidas azucaradas __, sal añadida __. Agua: __ litros al día.'},
  {rn:null,la:null,p:'Actividad física y juego (tipo y minutos al día): __.','':'Actividad física (tipo, minutos y días por semana): __. Sueño: __ horas por noche, [[reparador]].'},
  {p:'Exposición ambiental (humo de leña, polvos, solventes, plaguicidas): [[negada]]. Humo de tabaco en casa: [[negado]].','':'Exposición laboral o ambiental (humo de leña, polvos, solventes, plaguicidas, ruido, radiación): [[negada]].'},
  'Viajes en los últimos 6 meses: [[negados]]. Contacto con personas enfermas: [[negado]].',
  {rn:null,la:null,pre:null,esc:null,'':'Tatuajes y perforaciones: [[negados]].'},
  {rn:null,la:null,'':'Pasatiempos y red de apoyo: __.'}]],
 ['Tabaco, alcohol y otras sustancias','',[
  'Tabaquismo: [[negado]] (si es positivo: edad de inicio __, cigarrillos al día __, años de consumo __, índice tabáquico __ paquetes por año, fecha en que lo dejó __). Humo de segunda mano y vapeadores: [[negados]].',
  'Alcohol: [[negado]] (si es positivo: edad de inicio __, tipo y cantidad por ocasión __, frecuencia __, última vez __).',
  'Otras sustancias psicoactivas: [[negadas]] (si es positivo: cuál __, vía __, frecuencia __, última vez __). Uso de medicamentos sin receta para dormir, para el ánimo o para el dolor: [[negado]].'],'ado'],
 ['Inmunizaciones y tamizajes','',[
  'Inmunizaciones: __ (verificadas en la Cartilla Nacional de Salud: __). Última dosis contra influenza: __. Contra la enfermedad por coronavirus 2019: __. Contra tétanos: __. Reacciones a vacunas: [[negadas]].',
  {rn:null,la:'Tamizajes recientes: hemoglobina __.',p:'Tamizajes recientes: agudeza visual __; audición __; hemoglobina __.',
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
  {rn:null,la:'Crisis convulsivas: [[negadas]].',p:'Crisis convulsivas y otras enfermedades neurológicas: [[negadas]]. Conducta o salud mental, con tratamientos previos: [[negados]].','':'Neurológicos (epilepsia, enfermedad vascular cerebral, migraña): [[negados]]. Salud mental (depresión, ansiedad, tratamientos previos): [[negados]].'},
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
 ['Interrogatorio por aparatos y sistemas','p',[
  {rn:'Síntomas generales: [[los cuidadores niegan fiebre, temperatura baja, llanto inconsolable, somnolencia excesiva y rechazo al alimento]].',p:'Síntomas generales: [[los cuidadores niegan fiebre, decaimiento, llanto inconsolable, irritabilidad, falta de apetito y detención del peso]].'},
  'Cardiovascular y respiratorio: [[niegan coloración azulada, sudoración o cansancio al comer, pausas respiratorias, dificultad para respirar, tos, sibilancias y ruidos al respirar]].',
  'Digestivo: [[niegan vómito, regurgitación con mal aumento de peso, distensión abdominal, diarrea, estreñimiento, sangre en las evacuaciones y evacuaciones blancas]].',
  'Urinario y genital: [[niegan disminución de la orina, llanto al orinar, orina con sangre o mal olor y alteraciones genitales]].',
  'Nervioso y musculoesquelético: [[niegan convulsiones, movimientos anormales, flacidez, rigidez y falta de movimiento de una extremidad]].',
  'Piel, ojos y oídos: [[niegan coloración amarilla, manchas, lesiones, palidez, secreción ocular, desviación de los ojos, salida de líquido por el oído y falta de respuesta al sonido]].'],'rn la'],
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
   h:'Genital: [[niega secreción uretral, dolor o masas testiculares y lesiones genitales]].'}],'pre esc ado'],
 ['Exploración física','p',[
  '@sv',
  'Condiciones de la exploración: [[con consentimiento verbal del responsable, en brazos o en mesa, con temperatura e iluminación adecuadas]]. Acompañante presente: __.',
  {rn:'Aspecto general: [[despierto, reactivo, con llanto vigoroso, buen tono, postura en flexión, coloración rosada, hidratado, sin datos de dificultad respiratoria]]. Edad gestacional por exploración, si aplica: __.',
   p:'Aspecto general: [[despierto, reactivo, se consuela, interactúa con su cuidador, coloración rosada, hidratado, sin datos de dificultad respiratoria, llenado capilar menor de 2 segundos]].'},
  'Crecimiento: peso para la edad percentil __; talla para la edad percentil __; peso para la talla percentil __; perímetro cefálico percentil __. Interpretación: __.',
  {rn:'Cabeza: [[normocéfalo, suturas móviles, sin caput ni cefalohematoma]]. Fontanela anterior: [[normotensa]], de __ por __ centímetros. Fontanela posterior: __.',p:'Cabeza: [[normocéfalo, sin deformidades]]. Fontanela anterior: [[normotensa]], de __ por __ centímetros.'},
  'Ojos: [[apertura espontánea, conjuntivas rosadas, escleras blancas, pupilas reactivas, sin secreción]]. Reflejo rojo: [[presente y simétrico]].',
  {rn:'Oídos, nariz y boca: [[pabellones bien implantados, narinas permeables, paladar íntegro, sin dientes ni lesiones, frenillo lingual sin limitación, succión vigorosa]].',p:'Oídos, nariz y boca: [[conductos permeables, membranas timpánicas íntegras y aperladas, narinas permeables, mucosa oral hidratada, faringe sin hiperemia]]. Dientes: __.'},
  'Cuello y clavículas: [[cuello móvil, sin masas; clavículas íntegras, sin crepitación]].',
  'Tórax y pulmones: [[simétrico, sin tiros intercostales, retracción xifoidea, aleteo nasal ni quejido; murmullo vesicular presente en ambos hemitórax, sin agregados]].',
  'Corazón: [[ruidos rítmicos, de buen tono, sin soplos]]. Pulsos braquiales y femorales: [[presentes, simétricos]].',
  {rn:'Abdomen: [[blando, depresible, sin masas ni visceromegalias, peristalsis presente]]. Cordón umbilical: [[limpio, con dos arterias y una vena]].',p:'Abdomen: [[blando, depresible, no doloroso, sin masas ni visceromegalias, peristalsis presente, sin hernias]].'},
  {rn:'Genitales: [[acordes a su sexo, sin malformaciones; en el niño, testículos en bolsa escrotal]]. Ano: [[permeable, en posición normal]].',p:'Genitales: [[acordes a su sexo, sin alteraciones; en el niño, testículos en bolsa escrotal]]. Región anal: [[sin lesiones]]. Zona del pañal: [[sin dermatitis]].'},
  {rn:'Cadera: maniobras de Barlow y Ortolani [[negativas]]. Abducción: [[completa y simétrica]].',p:'Cadera: abducción [[completa y simétrica]]; pliegues y longitud de extremidades [[simétricos]].'},
  'Columna y extremidades: [[columna íntegra, sin fositas ni mechones de pelo; extremidades simétricas, móviles, con número normal de dedos; pies sin deformidad]].',
  {rn:'Neurológico: [[tono adecuado; reflejos de Moro, búsqueda, succión, prensión palmar y plantar y marcha automática presentes y simétricos]].',p:'Neurológico: [[alerta, tono y fuerza adecuados, movimientos simétricos, desarrollo acorde a su edad, reflejos primitivos acordes a su edad]].'},
  'Piel: [[íntegra, sin ictericia, cianosis, palidez ni lesiones]]. Manchas o señas particulares: __.'],'rn la'],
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
  'Adenopatías en cuello, axilas e ingles: [[no palpables]].'],'pre esc ado'],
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
const guia=t=>t.split(/(\[\[.+?\]\])/).map(x=>x.startsWith('[[')?x:x.replace(/ ?\((?:si es positiv[oa][^)]*|[^()_]*)\)/g,m=>`{{${m}}}`)).join('');
const linea=t=>esc(guia(t)).replace(/\{\{(.+?)\}\}/g,'<span class="hc-g">$1</span>').replace(/\[\[(.+?)\]\]/g,'<mark class="hc-r">$1</mark>').replace(/__/g,'<span class="hc-h">___</span>');
const sexoDe=(tipo,sexo)=>tipo==='p'||tipo==='g'?(sexo==='Mujer'?'m':'h'):tipo;
/* un apartado aparece si su código incluye el tipo; en el adulto mayor también si incluye su sexo (ginecoobstétricos o andrológicos) */
const ve=(v,tipo,sx,gs,g)=>(!v||v.includes(tipo)||(tipo==='g'&&v.includes(sx)))&&(tipo!=='p'||!gs||gs.split(' ').includes(g));
const toma=(l,tipo,sx,g)=>{if(typeof l==='string')return l;for(const k of tipo==='p'?[g+'_'+sx,g,'p','']:tipo==='g'?['g',sx,'']:[tipo,''])if(k in l)return l[k];return null};
/* grupo de edad pediátrico: recién nacido hasta 28 días, lactante hasta 2 años, preescolar hasta 6, escolar hasta 10 y adolescente */
const GR={rn:'Recién nacido',la:'Lactante',pre:'Preescolar',esc:'Escolar',ado:'Adolescente'};
const grupo=anios=>anios==null?'esc':anios<29/365.25?'rn':anios<2?'la':anios<6?'pre':anios<10?'esc':'ado';
/* borrador para un tipo de expediente; el sexo cuenta en el adulto mayor y en el adolescente */
const plantilla=(tipo,sexo,g='esc')=>{const sx=sexoDe(tipo,sexo);
  return SEC.filter(([,v,,gs])=>ve(v,tipo,sx,gs,g)).map(([t,,ls],i)=>{
    const body=ls.map(l=>{if(l==='@sv')return '<div class="hc-auto" contenteditable="false" data-auto="sv"></div>';
      const x=toma(l,tipo,sx,g);return x==null?'':`<p>${linea(x)}</p>`}).join('');
    return `<section data-s="${i}"><h3 contenteditable="false">${esc(t)}</h3>${body}</section>`}).join('')};

/* machotes por padecimiento: entran en «Padecimiento actual», «Exploración física» e «Indicación terapéutica» */
const secDe=(root,t)=>[...root.querySelectorAll('section')].find(s=>norm((s.querySelector('h3')||{}).textContent)===norm(t));
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const agrega=(root,p)=>{const mete=(t,ls)=>{let s=secDe(root,t);if(!s){s=document.createElement('section');s.dataset.s='x';s.innerHTML=`<h3 contenteditable="false">${esc(t)}</h3>`;root.append(s)}s.insertAdjacentHTML('beforeend',ls.map(l=>`<p>${l}</p>`).join(''));return s};
  const s=mete('Padecimiento actual',[`<b>${esc(p.n)}</b>`,...p.pa.map(linea)]);const T=[...s.querySelectorAll('p')].filter(x=>x.textContent===p.n).pop();
  mete('Exploración física',p.ef.map(linea));if(p.es)mete('Indicación terapéutica',[`<span class="hc-g">Para ${esc(p.n.toLowerCase())}, la guía menciona: ${esc(p.es)}.</span>`]);return T||s};
const trozo=p=>[...p.pa,...p.ef].map(linea).join('');

/* opciones para tocar en un hueco o en una frase: se buscan por el texto que va justo antes */
const SN=['sí','no'],CAL=['bueno','regular','malo'],PR=['bueno','reservado','malo'],AP=['presente','ausente'];
const TAM=['normal','alterado','pendiente','no se realizó','se desconoce'];
const OPC=[
 [/tipo de interrogatorio: $/,['directo','indirecto','mixto']],[/informante y parentesco: $/,['el propio paciente','la madre','el padre','cónyuge','hijo o hija','cuidador']],[/confiabilidad de la informacion: $/,['buena','regular','mala']],
 [/tipo de atencion: $/,['consulta externa, primera vez','consulta externa, subsecuente','urgencia','domiciliaria']],[/referido por: $/,['acude por iniciativa propia','familiar','otro médico','unidad de salud']],
 [/nacionalidad: $/,['mexicana','extranjera']],[/estado civil: $/,['soltero','soltera','casado','casada','unión libre','divorciado','divorciada','viudo','viuda']],
 [/escolaridad: $/,['ninguna','preescolar','primaria','secundaria','bachillerato','licenciatura','posgrado','no sabe leer ni escribir']],[/(ocupacion( actual)?|ocupaciones anteriores): $/,['hogar','estudiante','empleado','empleada','comerciante','campesino','obrero','chofer','docente','jubilado','jubilada','sin empleo']],
 [/religion: $/,['católica','cristiana evangélica','testigo de Jehová','ninguna']],[/numero de afiliacion: $/,['Instituto Mexicano del Seguro Social','Instituto de Seguridad y Servicios Sociales de los Trabajadores del Estado','Servicios de Salud del IMSS-BIENESTAR','seguro privado','ninguno']],
 [/factor rh( de la madre)?:? $/,['O positivo','A positivo','B positivo','AB positivo','O negativo','A negativo','B negativo','AB negativo','lo desconoce']],
 [/vivienda: $/,['propia','rentada','prestada']],[/ de $/,['piso de cemento, paredes de tabique y techo de losa','piso firme, paredes de tabique y techo de lámina','piso de tierra, paredes de madera y techo de lámina'],/vivienda: [^.]*$/],
 [/combustible para cocinar: $/,['gas','leña','electricidad']],[/convivencia con animales[^:]*: $/,['negada','perro, vacunado','perro, sin vacunar','gato, vacunado','gato, sin vacunar','aves de corral']],
 [/tabaquismo: $/,['negado','activo','suspendido']],[/alcohol: $/,['negado','ocasional','cada fin de semana','diario','suspendido']],
 [/vida sexual activa: $/,SN],[/preservativo[^:]*: $/,['siempre','a veces','nunca']],[/ritmo menstrual:? $/,['regular','irregular']],[/cantidad:? $/,['escasa','moderada','abundante']],[/dismenorrea:? $/,['negada','leve','moderada','incapacitante']],
 [/metodo (de planificacion familiar|anticonceptivo)[^:]*: $/,['ninguno','preservativo','hormonal oral','inyectable','implante subdérmico','dispositivo intrauterino','oclusión tubaria bilateral','vasectomía']],
 [/por via $/,['vaginal','abdominal (cesárea)']],[/situacion $/,['longitudinal','transversa','oblicua']],[/posicion $/,['dorso izquierdo','dorso derecho']],[/presentacion $/,['cefálica','pélvica','transversa']],[/altura $/,['libre','abocado','encajado']],
 [/movimientos fetales: $/,['presentes','disminuidos','ausentes','aún no perceptibles']],[/confiable: $/,SN],[/tamiz [^:]*: $|tamices neonatales: $/,TAM],[/riesgo obstetrico: $/,['bajo','alto']],
 [/lactancia materna: $/,['exclusiva','mixta','no recibió']],[/control de esfinteres[^:]*: $/,['completo','solo de día','todavía no']],
 [/de forma $|de inicio $|inicio: $/,['súbita','gradual']],[/localizacion:? $/,['cabeza','garganta','tórax','epigastrio','mesogastrio','hipogastrio','fosa iliaca derecha','región lumbar','extremidades']],
 [/irradia(cion|do a):? $/,['sin irradiación','espalda','brazo izquierdo','cuello','hombro derecho','fosa iliaca derecha','ingle','pierna']],[/caracter:? $/,['opresivo','punzante','cólico','ardoroso','pulsátil','sordo','quemante']],
 [/intensidad( del dolor)?:? $|de la exploracion: $/,['0','1','2','3','4','5','6','7','8','9','10'],null,/^ de 10/],[/horario $/,['matutino','vespertino','nocturno','sin horario fijo']],[/frecuencia $/,['continuo','intermitente','diario','semanal']],
 [/estado actual: $/,['con mejoría','sin cambios','con empeoramiento']],[/(aumenta|disminuye) con: $/,['movimiento','reposo','alimentos','esfuerzo','analgésicos','nada en especial']],
 [/para la (vida|funcion): $/,PR],[/apego: $/,CAL],[/ojo (derecho|izquierdo) $/,['20/20','20/25','20/30','20/40','20/50','20/70','20/100','20/200']],[/fondo de ojo: $/,['sin alteraciones','no se realizó','no valorable']],
 [/acompanante presente: $/,['sí, familiar','sí, personal de enfermería','no']],[/(genitales|region anal y tacto rectal): $/,['sin alteraciones','se difiere a petición del paciente','se difiere porque no está indicado para el motivo de consulta']],
 [/etapa de tanner: $/,['1','2','3','4','5']],[/clasificacion: $/,['sin deshidratación','con deshidratación','choque'],/hidratacion/],[/tipo de dolor: $/,['mecánico','inflamatorio']],[/mecanismo: $/,['inversión','eversión']],[/grado del esguince: $/,['I','II','III','IV']],[/mano dominante: $/,['derecha','izquierda']],
 [/(ojo rojo|en el hombro|del tobillo) $/,['derecho','izquierdo','ambos']],[/dolor de oido $/,['derecho','izquierdo','en ambos lados']],[/(color|membrana timpanica):? $/,['aperlada, íntegra y móvil','roja y abombada','opaca','perforada'],/timpan/],
 [/secrecion: $/,['ninguna','acuosa','mucosa','purulenta']],[/estado de alerta $/,['alerta','irritable','letárgico','inconsciente']],[/llenado capilar $/,['1','2','3','4']],[/mucosa oral $/,['húmeda','seca']],[/lagrimas $/,AP],[/ojos $/,['normales','hundidos']],
 [/(cantidad|volumen): $/,['escasa','moderada','abundante']],[/hace $/,['1 día','2 días','3 días','5 días','1 semana','2 semanas','1 mes','6 meses','1 año']],
 [/(giordano|lasegue|murphy|rovsing|psoas|obturador|mcburney|rebote|talopercusion|bostezo|neer|yocum|jobe|kennedy|ortolani)[^.;:]* $/,['negativo','positivo','no se realizó']]
];
const nor2=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u00a0/g,' ');
/* antes y después: texto del mismo párrafo; marca: la frase viene en normal */
const opciones=(antes,despues,marca)=>{const a=nor2(antes),d=nor2(despues);
  const o=OPC.find(([re,,cx,ds])=>re.test(a)&&(!cx||cx.test(a))&&(!ds||ds.test(d)));if(o)return{l:o[1],p:1};
  if(marca)return{l:[],p:0};
  if(/^ (de cada|anos|meses|semanas|horas|minutos|dias|kilo|gramos|centimetros|grados|puntos|latidos|segundos|paquetes|de 10|por ciento|miligramos|milimetros|litros|consultas|evacuaciones|habitaciones|personas|comidas)/.test(d))return{l:[],p:0,num:1};
  if(/[;:] ?[^:;.]*$|: $/.test(a)||/^[;.,]/.test(d))return{l:['sí','no','negado','normal'],p:0};return{l:[],p:0}};

/* datos ya revisados de la historia que sirven en la nota: se omite lo que sigue en amarillo o con huecos */
const datos=html=>{const t=document.createElement('template');t.innerHTML=html||'';const o={};
  const sec=n=>secDe(t.content,n),busca=(s,re)=>{if(!s)return'';const p=[...s.querySelectorAll('p')].find(x=>re.test(nor2(x.textContent)));if(!p)return'';const c=p.cloneNode(true);c.querySelectorAll('.hc-g').forEach(x=>x.remove());
    c.querySelectorAll('mark.hc-r,span.hc-h').forEach(x=>x.textContent='\u0001');return c.textContent.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ])/).filter(x=>!x.includes('\u0001')).join(' ').trim()};
  const lim=(x,re)=>{const v=x.replace(/^[^:]*: ?/,'').replace(/\.$/,'').trim();return v&&(!re||re.test(nor2(x)))?v:''};
  const pp=sec('Antecedentes personales patológicos'),neg=/^(negad[oa]s?|ningun[oa]|sin dato|no aplica)$/i;
  const fr=(re,corte)=>{const x=busca(pp,re).split(corte||/\u0002/)[0].trim();return re.test(nor2(x))?lim(x):''};
  o.cron=fr(/^enfermedades cronicas/);o.meds=fr(/^medicamentos actuales/,/ (?:Apego|Herbolaria)\b/);o.quir=fr(/^quirurgicos/);o.hosp=fr(/^hospitalizaciones/);
  const m=busca(sec('Datos de la consulta'),/^motivo de consulta/);o.motivo=lim(m);
  const tb=busca(sec('Tabaco, alcohol y otras sustancias'),/^tabaquismo/).split('. ')[0];o.tab=/^tabaquismo/i.test(tb)?lim(tb):'';
  o.neg=x=>neg.test(x);return o};
const antecedentes=html=>{const d=datos(html),L=[['Enfermedades crónicas',d.cron],['Medicamentos actuales',d.meds],['Cirugías',d.quir],['Hospitalizaciones',d.hosp],['Tabaquismo',d.tab]].filter(x=>x[1]);return L.map(([k,v])=>`${k}: ${v}.`).join(' ')};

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
/* «Etiqueta: valor. Etiqueta: valor.» se acomoda en columnas; el texto es el mismo. Los párrafos con negritas o sin ese patrón se dejan como están */
const NOMP=/lugar|domicilio|residencia|contacto|nombre|cuidador|informante/i,CORTE=/(?<=\.\u0002?)\s+(?=\u0001?[A-ZÁÉÍÓÚÑ][^.:;]{1,80}: ?)/;
const par=x=>(x.match(/[(\u0001]/g)||[]).length===(x.match(/[)\u0002]/g)||[]).length;
const campos=(p,ac)=>{if([...p.querySelectorAll('*')].some(n=>!/^(B|STRONG)$/.test(n.tagName)))return;const q=p.cloneNode(true);q.querySelectorAll('b,strong').forEach(b=>b.replaceWith('\u0001'+b.textContent+'\u0002'));
  const L=q.textContent.replace(/\s+/g,' ').trim().split(CORTE).map(x=>x.match(/^([^.:;]{2,110}): ?(.*)$/));if(!L.length||L.some(x=>!x||!par(x[1])||!par(x[2])||/^(Inicia|Refiere|Presenta)\b/.test(x[1])))return;
  const prev=p.previousElementSibling,d=prev&&prev.classList.contains('pg')?prev:document.createElement('div'),lim=x=>x.replace(/[\u0001\u0002]/g,'');d.className='pg';
  L.forEach(([,k0,v0])=>{const k=lim(k0).trim(),b=/\u0001/.test(v0),v1=lim(v0).replace(/\s*\.$/,'').trim(),v=/^\S*\d\S*$/.test(v1)?v1:ac(v1,NOMP.test(k)),c=document.createElement('div'),e=document.createElement('span'),t=document.createElement(b?'b':'span');
    e.className='k';e.textContent=k;t.textContent=v?v.charAt(0).toLocaleUpperCase('es-MX')+v.slice(1):'Sin dato';c.append(e,t);if(k.length>62||v.length>44||/^(grupo étnico|domicilio|dispositivos? de apoyo)/i.test(k))c.className='an';if(/^(sin dato|no aplica|no se registró|)$/i.test(v))c.classList.add('sd');d.append(c)});if(d===prev)p.remove();else p.replaceWith(d)};
/* datos de la consulta: interrogatorio, informante, confiabilidad y referido por; después tipo de atención y, a su lado, el motivo */
const consulta=s=>{const G0=s.querySelector('.pg');if(!G0)return;const C=[...s.querySelectorAll('.pg>div')],f=q=>C.find(c=>q.test(c.firstChild.textContent)),O=[/^tipo de interrogatorio/i,/^informante/i,/^confiabilidad/i,/^referido/i].map(f),t=f(/^tipo de atención/i),m=f(/^motivo de consulta/i);if(O.some(x=>!x)||!t||!m)return;
  const L=[...O,t,m];[...O,t].forEach(c=>{c.classList.remove('an');c.classList.add('c1')});m.classList.remove('an');m.classList.add('c3');G0.prepend(...L);s.querySelectorAll('.pg').forEach(p=>{if(!p.children.length)p.remove()})};
const impresion=(html,svHTML,ac=x=>x)=>{const t=document.createElement('template');t.innerHTML=limpia(html);
  t.content.querySelectorAll('mark.hc-r').forEach(m=>m.replaceWith(...m.childNodes));
  t.content.querySelectorAll('span.hc-g').forEach(m=>m.remove());
  t.content.querySelectorAll('span.hc-h').forEach(m=>m.replaceWith(document.createTextNode('________')));
  t.content.querySelectorAll('[data-auto="sv"]').forEach(d=>{const x=document.createElement('div');x.innerHTML=svHTML||'';d.replaceWith(...x.childNodes)});
  t.content.querySelectorAll('section').forEach(s=>{s.className='ps';s.removeAttribute('data-s');s.querySelectorAll('p').forEach(p=>{p.className='pl';if(!p.textContent.trim())p.remove();else campos(p,ac)});if(/^datos de la consulta/i.test((s.querySelector('h3')||{}).textContent||''))consulta(s)});
  t.content.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
  return t.innerHTML};
const texto=html=>{const t=document.createElement('template');t.innerHTML=html||'';t.content.querySelectorAll('h3').forEach(h=>h.textContent='\n'+h.textContent.toUpperCase()+'\n');t.content.querySelectorAll('p,li').forEach(p=>p.append('\n'));return t.content.textContent.replace(/\n{3,}/g,'\n\n').trim()};

/* agrega a un documento sin firmar los apartados nuevos, sin tocar lo ya escrito: conserva cada sección por su título */
const titulos=html=>{const t=document.createElement('template');t.innerHTML=html||'';return [...t.content.querySelectorAll('section')].map(s=>[(s.querySelector('h3')||{}).textContent||'',s.outerHTML])};
const faltan=(html,base)=>{const ya=new Set(titulos(html).map(x=>x[0]));return titulos(base).filter(x=>!ya.has(x[0])).map(x=>x[0])};
const completa=(html,base)=>{const v=titulos(html),N=titulos(base),ya=new Map(v),nn=new Set(N.map(x=>x[0]));
  return N.map(([t,h])=>ya.has(t)?ya.get(t):h).join('')+v.filter(x=>!nn.has(x[0])).map(x=>x[1]).join('')};
/* huella del contenido al firmar: si alguien cambia el texto después, ya no coincide */
const huella=async x=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x));return [...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('')}catch(e){return''}};
window.HCDOC={fuentes,grupo,GR,agrega,trozo,opciones,datos,antecedentes,faltan,completa,huella,plantilla,limpia,pendientes,cuenta,impresion,texto,FUENTES,SEC};
})();
