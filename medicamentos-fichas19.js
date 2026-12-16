/* GECHIEN 1.19.0 · Datos nuevos de las fichas de Medicamentos (tanda 1: analgésicos, antiinflamatorios y antibióticos).
   Se suman a las fichas verificadas de medicamentos-fichas.js y medicamentos-fichas2.js sin cambiar sus dosis.
   Presentaciones y riesgo en el embarazo: Cuadro Básico del Instituto Mexicano del Seguro Social (derivado del Compendio Nacional de Insumos para la Salud).
   Mecanismo, sobredosis, adulto mayor, hígado y diabetes: etiquetas oficiales (Administración de Alimentos y Medicamentos de Estados Unidos; metamizol: Agencia Española de Medicamentos).
   Revisión: 16 de diciembre de 2026. */
(()=>{
'use strict';
const F=window.MXD&&window.MXD.FICHAS;if(!F)return;
const X=(id,o)=>{if(F[id])F[id].x=o};
const N1='Instituto Mexicano del Seguro Social. Cuadro Básico de Medicamentos, Grupo N.º 1 Analgesia (Compendio Nacional de Insumos para la Salud). Actualización del 16 de febrero de 2026.';
const N6='Instituto Mexicano del Seguro Social. Cuadro Básico de Medicamentos, Grupo N.º 6 Enfermedades Infecciosas y Parasitarias (Compendio Nacional de Insumos para la Salud). Actualización del 27 de julio de 2026.';
const N20='Instituto Mexicano del Seguro Social. Cuadro Básico de Medicamentos, Grupo N.º 20 Reumatología y Traumatología (Compendio Nacional de Insumos para la Salud). Actualización del 1 de noviembre de 2026.';
const N11='Instituto Mexicano del Seguro Social. Cuadro Básico de Medicamentos, Grupo N.º 11 Intoxicaciones: acetilcisteína y naloxona. Actualización del 16 de febrero de 2026.';
const REF='Etiqueta de referencia';
/* textos comunes de las etiquetas */
const AINE_S=['Letargia, somnolencia, náusea, vómito y dolor en el epigastrio, que suelen ceder con tratamiento de soporte','Puede haber sangrado del tubo digestivo','Raros: hipertensión arterial, insuficiencia renal aguda, depresión respiratoria y coma'];
const AINE_M=['Tratamiento sintomático y de soporte','Carbón activado (60 a 100 g en adultos; 1 a 2 g por kilo en niños) o un catártico osmótico si hay síntomas y llega en las primeras 4 horas, o si la sobredosis es grande (5 a 10 veces la dosis habitual)','La diuresis forzada, alcalinizar la orina, la hemodiálisis y la hemoperfusión probablemente no sirven, porque el fármaco se une mucho a las proteínas'];
const AINE_MAY=['Mayor riesgo de efectos graves cardiovasculares, digestivos y renales','Si el beneficio lo justifica, iniciar en la parte baja del rango de dosis y vigilar efectos adversos'];
const SOP='Sin antídoto específico: tratamiento de soporte';
const MAY_REN=['La etiqueta no encontró diferencias de eficacia ni seguridad con los adultos jóvenes','Se elimina sobre todo por el riñón y la función renal suele estar disminuida en el adulto mayor: elegir la dosis con cuidado y vigilar la función renal'];
const QUIN_DM=['Las quinolonas alteran la glucosa (hiperglucemia o hipoglucemia sintomáticas), sobre todo en diabéticos con hipoglucemiantes orales, como glibenclamida, o con insulina','Vigilar la glucosa de cerca; si aparece hipoglucemia, suspender y valorar'];
const QUIN_MAY=['Mayor riesgo de tendinitis y rotura de tendones (Aquiles, mano, hombro), sobre todo con corticoesteroides; puede aparecer hasta meses después','Usar con precaución y avisar que suspenda ante dolor o inflamación de un tendón'];

X('paracetamol',{cat:'B (tabletas, gotas y supositorios); C (solución inyectable)',
 mec:['Inhibe la síntesis de prostaglandinas, sobre todo en el sistema nervioso central, y actúa sobre el centro termorregulador del hipotálamo: quita el dolor y baja la fiebre','Casi no tiene efecto antiinflamatorio periférico, por eso no sustituye a un antiinflamatorio'],
 pres:[['tab','Tableta de 500 mg','Envase con 10 tabletas','010.000.0104.00','a','500 mg'],['got','Solución oral, 100 mg por mililitro','Gotero calibrado a 0.5 y 1 mililitro, envase con 15 mililitros','010.000.0106.00','p','100 mg/mL'],['sus','Suspensión de 160 mg en 5 mililitros','Frasco con jeringa o vaso dosificador','Venta libre · '+REF,'p','160 mg/5 mL'],['sup','Supositorio de 300 mg','Envase con 3 supositorios','010.000.0105.00','p','300 mg'],['sup','Supositorio de 100 mg','Envase con 3 supositorios','010.000.0514.00','p','100 mg'],['iny','Solución inyectable, 500 mg en 50 mililitros','Envase con 4 o con 10 frascos','010.000.5720.01','ap','500 mg/50 mL'],['iny','Solución inyectable, 1 g en 100 mililitros','Envase con 4 o con 10 frascos','010.000.5721.01','a','1 g/100 mL']],
 conc:[['Gotas 100 mg en 1 mililitro',100,1],['Suspensión 160 mg en 5 mililitros',160,5],['Inyectable 10 mg en 1 mililitro',10,1]],
 big:{a:'1,000 mg cada 6 horas',p:'15 mg por kilo por toma',e:'Dosis de adulto, la menor eficaz',l:'Compatible',m:'Dosis de adulto',r:'Alargar el intervalo',h:'Contraindicado si es grave'},
 lim:{mgkgToma:15,mgkgDia:75,mgToma:1000,mgDia:4000,hMin:4},
 tox:{d:'150 mg por kilo',dn:'En una sola ingesta en 24 horas; en adultos, alrededor de 7.5 a 10 gramos. A partir de las 4 horas se mide la concentración y se ubica en el nomograma de Rumack-Matthew.',
  s:['Primeras horas: náusea, vómito, sudoración y malestar general','El daño al hígado puede no notarse hasta las 48 a 72 horas','Concentración mayor de 300 microgramos por mililitro a las 4 horas: daño hepático en 90 % de los pacientes'],
  m:['Medir la concentración de paracetamol lo antes posible, pero no antes de 4 horas después de la ingesta','Pruebas de función hepática al inicio y cada 24 horas'],
  ant:'N-acetilcisteína',bags:1,
  antd:['Intravenosa, esquema de 21 horas por kilo de peso: 150 mg en 1 hora, luego 50 mg en 4 horas y luego 100 mg en 16 horas','Oral (cuadro básico, clave 010.000.4326.00, ampolletas de 200 mg por mililitro): 140 mg por kilo de inicio y luego 70 mg por kilo cada 4 horas, hasta 18 dosis o 72 horas','Se suspende solo si la concentración de paracetamol es menor de 10 microgramos por mililitro y la razón internacional normalizada es menor de 2; si no, se continúa']},
 mayor:['La etiqueta no encontró diferencias de eficacia ni seguridad con los adultos jóvenes; no puede descartarse mayor sensibilidad en algunos','Respetar el máximo diario y contar el paracetamol de los antigripales combinados'],
 hep:['Contraindicado en insuficiencia hepática grave o enfermedad hepática activa grave','Usar con precaución en insuficiencia hepática o enfermedad hepática activa','Precaución en alcoholismo, desnutrición crónica e hipovolemia grave'],
 ren:['Insuficiencia renal grave (depuración de creatinina de 30 o menos): intervalos más largos y menor dosis total al día'],
 fx:[N1,'Administración de Alimentos y Medicamentos de Estados Unidos. Acetaminophen injection: secciones 8.5, 8.6 y 10 (sobredosis). Información para prescribir.','Administración de Alimentos y Medicamentos de Estados Unidos. ACETADOTE (acetylcysteine) injection. Información para prescribir.',N11,'Dart RC, Mullins ME, Matoushek T, et al. Management of acetaminophen poisoning in the US and Canada: a consensus statement. JAMA Network Open. 2023;6(8):e2327739.']});

X('ibuprofeno',{cat:'X (según el cuadro básico); evitar sobre todo desde la semana 20',
 mec:['Inhibe la ciclooxigenasa, la enzima que forma las prostaglandinas: controla la inflamación, el dolor y la fiebre'],
 pres:[['tab','Tableta o cápsula de 200 mg','Envase con 10','010.000.5940.00','a','200 mg'],['tab','Tableta o cápsula de 400 mg','Envase con 10 o con 36','010.000.5941.00','a','400 mg'],['cap','Tableta o cápsula de 600 mg','Envase con 10, 20 o 30','010.000.5942.00','a','600 mg'],['sus','Suspensión oral, 2 g en 100 mililitros (100 mg en 5 mililitros)','Envase con 120 mililitros y medida dosificadora','010.000.5943.00','p','100 mg/5 mL'],['got','Suspensión oral, 40 mg por mililitro','Gotero calibrado, envase con 15 mililitros','010.000.5944.00','p','40 mg/mL']],
 conc:[['Suspensión 100 mg en 5 mililitros',100,5],['Gotas 40 mg en 1 mililitro',40,1]],
 big:{a:'400 a 800 mg cada 6 a 8 horas',p:'5 a 10 mg por kilo por toma',e:'Evitar',l:'Valorar',m:'La dosis menor eficaz',r:'Evitar si es avanzada',h:'Precaución'},
 lim:{mgkgToma:10,mgkgDia:40},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica. Describe a una niña de 12 kilos con apnea y cianosis tras tragar de 7 a 10 tabletas de 400 mg, que se recuperó a las 12 horas con soporte.',
  s:['Somnolencia y estupor, apnea en niños pequeños','Náusea, vómito y dolor abdominal'],
  m:['Vía aérea, oxígeno y líquidos intravenosos','Vigilancia en terapia intensiva si hay apnea o alteración del estado de alerta'],ant:null},
 mayor:['Tratar con precaución a los mayores de 65 años','Mayor riesgo de sangrado, úlcera y perforación digestiva; la mayoría de los sangrados mortales son en adultos mayores o debilitados'],
 hep:['Puede elevar las transaminasas; rara vez causa hepatitis grave o insuficiencia hepática','Suspender si aparecen síntomas o signos de daño hepático'],
 dm:['El cuadro básico advierte riesgo cardiovascular mayor en pacientes con factores conocidos, entre ellos diabetes','Aumenta el efecto de los hipoglucemiantes orales y de la insulina (interacción del cuadro básico): vigilar la glucosa'],
 fx:[N1,'Administración de Alimentos y Medicamentos de Estados Unidos. Ibuprofen tablets: Warnings, Precautions (Geriatric Use) y Overdosage. Información para prescribir.']});

X('naproxeno',{cat:'B (según el cuadro básico); evitar sobre todo desde la semana 20',
 mec:['Inhibe la ciclooxigenasa 1 y 2 y con ello la síntesis de prostaglandinas: efecto antiinflamatorio, analgésico y antipirético'],
 pres:[['tab','Tableta de 250 mg','Envase con 30 tabletas','010.000.3407.00','a','250 mg'],['sus','Suspensión oral, 125 mg en 5 mililitros','Envase con 100 mililitros','010.000.3419.00','p','125 mg/5 mL']],
 conc:[['Suspensión 125 mg en 5 mililitros',125,5]],
 big:{a:'500 mg cada 12 horas',p:'5 mg por kilo cada 12 horas',e:'Evitar',l:'Valorar',m:'La dosis menor eficaz',r:'No si la depuración es menor de 30',h:'La dosis menor eficaz'},
 lim:{mgDia:1500},
 tox:{d:null,dn:'La etiqueta aclara que no se sabe qué dosis pone en peligro la vida. Se absorbe rápido: esperar concentraciones altas y tempranas.',s:AINE_S.concat(['Algunos pacientes han tenido convulsiones, sin estar claro si fueron por el fármaco']),m:AINE_M,ant:null},
 mayor:AINE_MAY,
 hep:['Precaución cuando se necesitan dosis altas; puede requerir ajuste','Usar la dosis eficaz más baja'],
 ren:['No se recomienda con insuficiencia renal moderada a grave (depuración de creatinina menor de 30)'],
 fx:[N20,'Administración de Alimentos y Medicamentos de Estados Unidos. Naproxen tablets: secciones 8.5, 8.6, 8.7 y 10. Información para prescribir.']});

X('diclofenaco',{cat:'B (oral e inyectable, según el cuadro básico); evitar sobre todo desde la semana 20',
 mec:['Inhibe la ciclooxigenasa 1 y 2 y con ello la síntesis de prostaglandinas: efecto analgésico, antiinflamatorio y antipirético'],
 pres:[['cap','Cápsula o gragea de liberación prolongada de 100 mg','Envase con 20','010.000.3417.00','a','100 mg'],['amp','Solución inyectable, 75 mg en 3 mililitros','Envase con 2 ampolletas','010.000.5501.00','a','75 mg/3 mL']],
 conc:[['Inyectable 75 mg en 3 mililitros',75,3]],
 big:{a:'50 mg cada 8 horas',p:'No establecido',e:'Evitar',l:'Valorar',m:'Iniciar con la dosis baja',r:'Evitar si es avanzada',h:'Puede requerir menos dosis'},
 lim:{mgDia:150},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:AINE_S,m:AINE_M,ant:null},
 mayor:AINE_MAY,
 hep:['Casi todo se elimina por el hígado: en enfermedad hepática puede necesitarse una dosis menor','Puede elevar las transaminasas; vigilar'],
 ren:['Evitar en enfermedad renal avanzada','Vigilar la función renal si hay insuficiencia renal o hepática, insuficiencia cardiaca, deshidratación o hipovolemia'],
 fx:[N20,'Administración de Alimentos y Medicamentos de Estados Unidos. Diclofenac sodium delayed-release tablets: Precautions, Clinical Pharmacology y Overdosage. Información para prescribir.']});

X('ketorolaco',{cat:'C (según el cuadro básico); evitar sobre todo desde la semana 20',
 mec:['Inhibe la ciclooxigenasa y con ello la síntesis de prostaglandinas: analgésico potente de uso corto'],
 pres:[['amp','Solución inyectable, 30 mg en 1 mililitro','Envase con 3 frascos ámpula o 3 ampolletas','010.000.3422.00','ap','30 mg/mL'],['tab','Tableta de 10 mg','Solo como continuación de la vía inyectable','Fuera del cuadro básico · '+REF,'a','10 mg']],
 conc:[['Inyectable 30 mg en 1 mililitro',30,1]],
 big:{a:'30 mg cada 6 horas (inyectable)',p:'Dosis única de 0.5 a 1 mg por kilo',e:'Evitar',l:'Valorar',m:'15 mg cada 6 horas; máximo 60 mg al día',r:'Contraindicado si es avanzada',h:'Precaución'},
 lim:{mgkgToma:1,mgToma:30},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica. Una sola sobredosis se ha asociado con dolor abdominal, náusea, vómito, hiperventilación, úlcera péptica, gastritis erosiva e insuficiencia renal.',s:AINE_S.concat(['Pueden aparecer reacciones anafilactoides']),m:AINE_M,ant:null},
 mayor:['Se elimina más lento y el adulto mayor es más sensible a sus efectos adversos: extrema precaución, dosis reducida y vigilancia','65 años o más: 15 mg cada 6 horas por vía inyectable, máximo 60 mg al día; por vía oral, 10 mg y luego 10 mg cada 4 a 6 horas, máximo 40 mg al día'],
 hep:['La etiqueta no da un ajuste específico; precaución y vigilancia en enfermedad hepática'],
 fx:[N1,'Administración de Alimentos y Medicamentos de Estados Unidos. Ketorolac tromethamine tablets: Dosage and Administration, Precautions (Geriatric Use) y Overdosage. Información para prescribir.']});

X('metamizol',{cat:'X (según el cuadro básico)',
 mec:['Pirazolona analgésica no narcótica con efecto analgésico, antipirético y espasmolítico','Su mecanismo no se conoce por completo: el metamizol y su metabolito principal (4-metilaminoantipirina) actúan en el sistema nervioso central y en la periferia; a dosis altas inhibe la síntesis de prostaglandinas'],
 pres:[['com','Comprimido de 500 mg','Envase con 10 comprimidos','010.000.0108.00','a','500 mg'],['amp','Solución inyectable, 1 g en 2 mililitros','Envase con 3 ampolletas','010.000.0109.00','ap','1 g/2 mL']],
 conc:[['Inyectable 1 g en 2 mililitros (500 mg en 1 mililitro)',500,1]],
 big:{a:'500 a 1,000 mg cada 6 a 8 horas',p:'8 a 16 mg por kilo por dosis',e:'Evitar',l:'Valorar',m:'Reducir la dosis',r:'Evitar dosis altas repetidas',h:'Evitar dosis altas repetidas'},
 lim:{mgkgToma:16,mgToma:1000,mgDia:4000},
 tox:{d:null,dn:'La ficha técnica no fija una dosis tóxica.',
  s:['Náusea, vómito y dolor abdominal','Deterioro de la función renal o insuficiencia renal aguda (por ejemplo, nefritis intersticial)','Más raro: mareo, somnolencia, coma, convulsiones, hipotensión, choque y taquicardia','Con dosis muy altas la orina puede verse rojiza (ácido rubazónico)'],
  m:['Si la toma fue reciente: carbón activado para limitar la absorción','El metabolito principal se elimina con hemodiálisis, hemofiltración, hemoperfusión o filtración del plasma','Ante reacción grave (choque): suspender, vía aérea libre, oxígeno; pueden necesitarse simpaticomiméticos, expansores del plasma o glucocorticoides'],ant:null},
 mayor:['Reducir la dosis en personas de edad avanzada, pacientes debilitados y con depuración de creatinina disminuida, porque los metabolitos se eliminan más lento'],
 hep:['La eliminación es más lenta: evitar dosis altas repetidas','En tratamientos cortos no es necesario reducir la dosis'],
 ren:['La eliminación es más lenta: evitar dosis altas repetidas','En tratamientos cortos no es necesario reducir la dosis'],
 fx:[N1,'Agencia Española de Medicamentos y Productos Sanitarios, Centro de Información de Medicamentos. Ficha técnica de NOLOTIL 575 mg cápsulas duras: secciones 4.2, 4.9 y 5.1.']});

X('celecoxib',{cat:'C (según el cuadro básico); evitar sobre todo desde la semana 20',
 mec:['Inhibe de forma selectiva la ciclooxigenasa 2 y con ello la síntesis de prostaglandinas: efecto analgésico, antiinflamatorio y antipirético','Se une 97 % a las proteínas del plasma, se metaboliza en el hígado y su vida media es de unas 11 horas'],
 pres:[['cap','Cápsula de 100 mg','Envase con 20 cápsulas','010.000.5505.00','ap','100 mg'],['cap','Cápsula de 200 mg','Envase con 10 cápsulas','010.000.5506.00','a','200 mg']],
 conc:[],
 big:{a:'200 mg al día',p:'50 a 100 mg cada 12 horas',e:'Evitar',l:'Valorar',m:'Iniciar con la dosis baja',r:'No en la grave',h:'Moderada: la mitad de la dosis'},
 lim:{mgDia:400},
 tox:{d:null,dn:'En estudios, hasta 2,400 mg al día por 10 días no causaron toxicidad grave. No hubo sobredosis en los ensayos clínicos.',s:AINE_S,m:AINE_M.slice(0,2).concat(['Por su unión a proteínas (más de 97 %) la diálisis probablemente no sirve']),ant:null},
 mayor:AINE_MAY,
 hep:['Insuficiencia hepática moderada (Child-Pugh B): reducir la dosis diaria 50 %','Insuficiencia hepática grave (Child-Pugh C): no se recomienda'],
 ren:['No se recomienda en insuficiencia renal grave'],
 fx:[N20,'Administración de Alimentos y Medicamentos de Estados Unidos. CELEBREX (celecoxib) capsules: secciones 8.5, 8.6, 8.7, 10 y 12.1. Información para prescribir.']});

X('tramadol',{cat:'C (según el cuadro básico)',
 mec:['Analgésico de acción central: agonista de los receptores opioides, con mayor afinidad por el receptor mu','Además inhibe la recaptura de noradrenalina y serotonina, lo que suma a su efecto'],
 pres:[['cap','Cápsula o tableta de 50 mg','Liberación inmediata','Fuera del cuadro básico · '+REF,'a','50 mg'],['tlp','Tableta de liberación prolongada de 150 mg','Envase con 10 o con 30','040.000.6140.00','a','150 mg'],['tlp','Tableta de liberación prolongada de 200 mg','Envase con 10 o con 30','040.000.6141.00','a','200 mg'],['amp','Solución inyectable, 100 mg en 2 mililitros','Envase con 5 ampolletas','040.000.2106.00','a','100 mg/2 mL']],
 conc:[['Inyectable 100 mg en 2 mililitros',100,2]],
 big:{a:'50 a 100 mg cada 4 a 6 horas',p:'Contraindicado en menores de 12 años',e:'Evitar cerca del parto',l:'No recomendado',m:'Mayores de 75: máximo 300 mg al día',r:'Cada 12 horas; máximo 200 mg al día',h:'Cirrosis: 50 mg cada 12 horas'},
 lim:{mgToma:100,mgDia:400,hMin:4},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',
  s:['Depresión respiratoria, somnolencia que llega al estupor o al coma, flacidez muscular, piel fría y húmeda, pupilas puntiformes','A veces edema pulmonar, bradicardia, intervalo QT largo, hipotensión y muerte','Convulsiones y síndrome serotoninérgico','Con hipoxia puede haber midriasis en lugar de miosis'],
  m:['Prioridad: vía aérea permeable y protegida; ventilación asistida si hace falta','Oxígeno y vasopresores si hay choque; soporte vital avanzado si hay paro o arritmias','Las convulsiones se controlaron con barbitúricos o benzodiacepinas en estudios en animales','La hemodiálisis retira solo 7 % de la dosis: no sirve en la sobredosis'],
  ant:'Naloxona',antd:['Adultos: 0.4 a 2 mg intravenosa, intramuscular o subcutánea cada 3 minutos hasta obtener efecto; máximo 10 mg al día (cuadro básico, clave 040.000.0302.00, ampolletas de 0.4 mg)','Niños: 0.1 mg por kilo por dosis cada 3 minutos hasta obtener respuesta','Revierte solo parte de los síntomas del tramadol y aumenta el riesgo de convulsiones']},
 mayor:['Más estreñimiento, cansancio, debilidad, hipotensión al ponerse de pie y dispepsia que en menores de 65 años','Mayores de 75 años: no pasar de 300 mg al día'],
 hep:['Cirrosis: 50 mg cada 12 horas (dosis de la etiqueta de liberación inmediata)','La liberación prolongada no se recomienda en insuficiencia hepática grave (Child-Pugh C)'],
 ren:['Depuración de creatinina menor de 30: cada 12 horas, máximo 200 mg al día','En diálisis puede recibir su dosis habitual el día de la sesión'],
 dm:['Se han reportado hipoglucemias, algunas con hospitalización; la mayoría en pacientes con factores de riesgo como diabetes','Si se sospecha, medir la glucosa y valorar suspenderlo'],
 fx:[N1,N11,'Administración de Alimentos y Medicamentos de Estados Unidos. Tramadol hydrochloride tablets: secciones 2.3, 5, 10 y 12.1. Información para prescribir.','Administración de Alimentos y Medicamentos de Estados Unidos. Tramadol hydrochloride extended-release tablets: secciones 5.21, 8.5, 8.6 y 10. Información para prescribir.']});

X('amoxicilina',{cat:'B (según el cuadro básico)',
 mec:['Penicilina bactericida: se une a las proteínas fijadoras de penicilina, inhibe la transpeptidasa e impide la síntesis de la pared bacteriana','No resiste las betalactamasas'],
 pres:[['cap','Cápsula de 500 mg','Envase con 12 cápsulas','010.000.2128.00','a','500 mg'],['pol','Suspensión oral, polvo con 7.5 g para 75 mililitros (500 mg en 5 mililitros)','Frasco para reconstituir','010.000.2127.00','p','500 mg/5 mL'],['tab','Tableta de 875 mg','Tableta recubierta','Fuera del cuadro básico · '+REF,'a','875 mg'],['pol','Suspensión de 250 o 400 mg en 5 mililitros','Frasco para reconstituir','Fuera del cuadro básico · '+REF,'p','250 mg/5 mL']],
 conc:[['Suspensión 500 mg en 5 mililitros',500,5],['Suspensión 250 mg en 5 mililitros',250,5],['Suspensión 400 mg en 5 mililitros',400,5],['Suspensión 200 mg en 5 mililitros',200,5]],
 big:{a:'500 mg cada 12 horas o 250 mg cada 8 horas',p:'25 a 45 mg por kilo al día',e:'Sin daño fetal',l:'Con precaución',m:'Cuidar la función renal',r:'Ajustar si la filtración es menor de 30',h:'Sin ajuste en la etiqueta'},
 lim:{mgDia:4000},
 tox:{d:'Menos de 250 mg por kilo',dn:'En un estudio de 51 niños, sobredosis menores de 250 mg por kilo no dieron síntomas importantes.',
  s:['Nefritis intersticial con insuficiencia renal oligúrica (pocos casos)','Cristaluria que puede llegar a insuficiencia renal, en niños y adultos','El daño renal parece revertir al suspenderla'],
  m:['Suspender, tratar los síntomas y dar soporte','Asegurar líquidos y buena diuresis para reducir la cristaluria','Se elimina por hemodiálisis'],ant:null},
 mayor:['La etiqueta no encontró diferencias con los adultos jóvenes; no puede descartarse mayor sensibilidad en algunos','Ajustar a la función renal'],
 hep:['La etiqueta no indica un ajuste específico'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Amoxicillin (AMOXIL): secciones 8.5 y 10. Información para prescribir.']});

X('amoxicilinaconacidoclavulanico',{cat:'B (según el cuadro básico)',
 mec:['La amoxicilina impide la síntesis de la pared bacteriana','El ácido clavulánico inhibe muchas betalactamasas y protege a la amoxicilina de ser destruida'],
 pres:[['tab','Tableta de 500/125 mg','Envase con 12 tabletas','010.000.2230.00','a','500/125'],['tab','Tableta de 875/125 mg','Envase con 10 tabletas','010.000.6281.00','a','875/125'],['pol','Suspensión oral, 125 mg de amoxicilina y 31.25 mg de clavulánico en 5 mililitros','Envase con 60 mililitros','010.000.2129.00','p','125/31.25'],['fa','Solución inyectable, 500 mg de amoxicilina y 100 mg de clavulánico','Frasco ámpula, con o sin 10 mililitros de diluyente','010.000.2130.00','ap','500/100 mg']],
 conc:[['Suspensión 125 mg en 5 mililitros (amoxicilina)',125,5],['Suspensión 400 mg en 5 mililitros (amoxicilina)',400,5],['Suspensión 600 mg en 5 mililitros (amoxicilina)',600,5]],
 big:{a:'875/125 mg cada 12 horas',p:'25 a 45 mg por kilo al día de amoxicilina',e:'Sin daño fetal',l:'Con precaución',m:'Cuidar la función renal',r:'No usar 875 mg si la filtración es menor de 30',h:'Vigilar la función hepática'},
 tox:{d:'Menos de 250 mg por kilo de amoxicilina',dn:'En niños, sobredosis menores de 250 mg por kilo de amoxicilina no dieron síntomas importantes.',
  s:['Nefritis intersticial con insuficiencia renal oligúrica','Cristaluria que puede llegar a insuficiencia renal'],
  m:['Suspender, tratar los síntomas y dar soporte','Líquidos y buena diuresis para reducir la cristaluria','Se elimina por hemodiálisis'],ant:null},
 mayor:['En los estudios, 32 % tenía 65 años o más, sin diferencias de eficacia ni seguridad','Se elimina por el riñón: elegir la dosis con cuidado y vigilar la función renal'],
 hep:['Contraindicada si hubo ictericia colestásica o disfunción hepática por amoxicilina con clavulánico','Usar con precaución si hay disfunción hepática y vigilar la función hepática'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. AUGMENTIN: secciones 4.2, 5, 8.5 y 10. Información para prescribir.']});

X('ampicilina',{cat:'B (según el cuadro básico)',
 mec:['Penicilina bactericida durante la multiplicación activa: bloquea las proteínas fijadoras de penicilina e inhibe la síntesis de la pared celular'],
 pres:[['cap','Tableta o cápsula de 500 mg','Envase con 20','010.000.1929.00','a','500 mg'],['pol','Suspensión oral, 250 mg en 5 mililitros','Polvo para 60 mililitros con dosificador','010.000.1930.00','p','250 mg/5 mL'],['fa','Solución inyectable, 500 mg','Frasco ámpula y 2 mililitros de diluyente','010.000.1931.00','ap','500 mg']],
 conc:[['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'250 a 500 mg cada 6 horas',p:'50 a 100 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Cuidar la función renal',r:'Alargar el intervalo',h:'Sin ajuste en la etiqueta'},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:[],m:['Suspender, tratar los síntomas y dar soporte','En insuficiencia renal se puede retirar con hemodiálisis, no con diálisis peritoneal'],ant:null},
 mayor:['La etiqueta no da una recomendación propia; ajustar a la función renal'],
 hep:['La etiqueta no indica un ajuste específico'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Ampicillin capsules: Clinical Pharmacology y Overdosage. Información para prescribir.']});

X('dicloxacilina',{cat:'B (según el cuadro básico)',
 mec:['Penicilina resistente a la penicilinasa: bactericida contra estafilococos productores de betalactamasa; inhibe la síntesis de la pared bacteriana'],
 pres:[['cap','Cápsula o comprimido de 500 mg','Envase con 20','010.000.1926.00','a','500 mg'],['pol','Suspensión oral, 250 mg en 5 mililitros','Polvo para 60 mililitros con dosificador','010.000.1927.00','p','250 mg/5 mL'],['fa','Solución inyectable, 250 mg','Frasco ámpula y 5 mililitros de diluyente','010.000.1928.00','ap','250 mg']],
 conc:[['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'125 a 250 mg cada 6 horas',p:'12.5 a 25 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Iniciar con la dosis baja',r:'Sin ajuste habitual',h:'Vigilar en uso prolongado'},
 tox:{d:null,dn:'La etiqueta no tiene sección de sobredosis.',s:[],m:['Tratamiento de soporte','No se elimina por diálisis: solo cantidades mínimas con hemodiálisis o diálisis peritoneal'],ant:null},
 mayor:['La etiqueta no encontró diferencias con los adultos jóvenes','Elegir la dosis con cuidado, desde la parte baja del rango'],
 hep:['Parte se inactiva en el hígado y se elimina por la bilis','En tratamientos prolongados, revisar periódicamente la función renal, hepática y la biometría'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Dicloxacillin sodium capsules: Clinical Pharmacology y Precautions. Información para prescribir.']});

X('penicilinagbenzatinica',{cat:'B (según el cuadro básico)',
 mec:['Bactericida durante la multiplicación activa: inhibe la síntesis del peptidoglicano y deja la pared celular inestable','La sal benzatínica se libera lento del músculo y mantiene concentraciones bajas por semanas'],
 pres:[['fa','Suspensión inyectable, 1,200,000 unidades','Frasco ámpula y 5 mililitros de diluyente','010.000.1925.00','a','1 200 000 UI'],['fa','Suspensión inyectable, 600,000 unidades','Frasco ámpula y 5 mililitros de diluyente','010.000.0071.00','p','600 000 UI'],['fa','Benzatínica compuesta: 600,000 benzatínica, 300,000 procaínica y 300,000 cristalina','Frasco ámpula y 3 mililitros de diluyente','010.000.1938.00','ap','1 200 000 UI']],
 conc:[],
 big:{a:'1,200,000 a 2,400,000 unidades, dosis única',p:'300,000 a 900,000 unidades según el peso',e:'Categoría B',l:'Valorar',m:'Desde la parte baja del rango',r:'Sin ajuste para dosis única',h:'Sin ajuste en la etiqueta'},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:['Hiperirritabilidad neuromuscular o convulsiones'],m:['Tratamiento de soporte; controlar las convulsiones'],ant:null},
 mayor:['La etiqueta no encontró diferencias con los adultos jóvenes','Se elimina por el riñón: elegir la dosis con cuidado y vigilar la función renal'],
 hep:['La etiqueta no indica un ajuste específico'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. BICILLIN L-A (penicillin G benzathine): Clinical Pharmacology, Geriatric Use y Overdosage. Información para prescribir.']});

X('cefalexina',{cat:'B (según el cuadro básico)',
 mec:['Cefalosporina de primera generación: se une a las proteínas fijadoras de penicilina e inhibe la síntesis de la pared bacteriana'],
 pres:[['cap','Tableta o cápsula de 500 mg','Envase con 20','010.000.1939.00','a','500 mg'],['pol','Suspensión de 250 mg en 5 mililitros','Frasco para reconstituir','Fuera del cuadro básico · '+REF,'p','250 mg/5 mL']],
 conc:[['Suspensión 125 mg en 5 mililitros',125,5],['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'250 mg cada 6 horas o 500 mg cada 12 horas',p:'25 a 50 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Cuidar la función renal',r:'Ajustar desde depuración menor de 30',h:'Vigilar el tiempo de protrombina'},
 lim:{mgDia:4000},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:['Náusea, vómito, molestia en el epigastrio, diarrea y hematuria'],m:['Medidas generales de soporte','La diuresis forzada, la diálisis y la hemoperfusión con carbón no han demostrado beneficio'],ant:null},
 mayor:['En estudios, 62 % tenía 65 años o más, sin diferencias de eficacia ni seguridad','Se elimina por el riñón: elegir la dosis con cuidado'],
 hep:['Puede alargar el tiempo de protrombina, sobre todo con insuficiencia renal o hepática, desnutrición, tratamientos largos o anticoagulantes: vigilarlo en ellos'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Cephalexin capsules: secciones 5.5, 8.5 y 10. Información para prescribir.']});

X('cefuroxima',{cat:'B (según el cuadro básico)',
 mec:['Cefalosporina de segunda generación: inhibe la síntesis de la pared bacteriana','La cefuroxima axetilo es la forma oral; se activa al absorberse'],
 pres:[['fa','Solución o suspensión inyectable, 750 mg','Frasco ámpula con 3, 5 o 10 mililitros de diluyente','010.000.5264.00','ap','750 mg'],['tab','Tableta de cefuroxima axetilo de 250 o 500 mg','Tableta recubierta','Fuera del cuadro básico · '+REF,'a','500 mg'],['pol','Suspensión de 125 o 250 mg en 5 mililitros','Frasco para reconstituir','Fuera del cuadro básico · '+REF,'p','250 mg/5 mL']],
 conc:[['Suspensión 125 mg en 5 mililitros',125,5],['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'250 a 500 mg cada 12 horas',p:'20 a 30 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Cuidar la función renal',r:'Alargar el intervalo',h:'Sin ajuste en la etiqueta'},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:['Irritación cerebral con convulsiones o encefalopatía (efecto de las cefalosporinas)'],m:['Tratamiento de soporte; controlar las convulsiones','La hemodiálisis y la diálisis peritoneal bajan su concentración'],ant:null},
 mayor:MAY_REN,
 hep:['La etiqueta no indica un ajuste específico'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Cefuroxime axetil tablets: secciones 8.5 y 10. Información para prescribir.']});

X('ceftriaxona',{cat:'B (según el cuadro básico)',
 mec:['Cefalosporina de tercera generación, bactericida: inhibe la síntesis de la pared bacteriana','Mantiene actividad frente a algunas betalactamasas'],
 pres:[['fa','Solución inyectable, 1 g','Frasco ámpula y 10 mililitros de diluyente','010.000.1937.00','ap','1 g']],
 conc:[['1 g en 10 mililitros (intravenosa)',1000,10]],
 big:{a:'1 a 2 g una vez al día',p:'50 a 75 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Sin ajuste hasta 2 g al día',r:'Sin ajuste aislado',h:'Sin ajuste aislado'},
 lim:{mgDia:4000},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica; las sobredosis reportadas fueron en insuficiencia renal grave.',s:['Encefalopatía, convulsiones, mioclonías y estado epiléptico no convulsivo'],m:['Suspender y dar tratamiento de soporte y sintomático','No se elimina con hemodiálisis ni con diálisis peritoneal'],ant:null},
 mayor:['Su farmacocinética casi no cambia con la edad','No requiere ajuste hasta 2 g al día si no hay insuficiencia renal y hepática graves'],
 hep:['Sin ajuste en insuficiencia hepática aislada','Con insuficiencia renal y hepática juntas: máximo 2 g al día'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Ceftriaxone for injection: Clinical Pharmacology, Geriatric Use y Overdosage. Información para prescribir.']});

X('azitromicina',{cat:'C (según el cuadro básico)',
 mec:['Macrólido: se une a la subunidad 50S del ribosoma y bloquea la síntesis de proteínas bacterianas','Vida media larga: permite esquemas de 1, 3 o 5 días'],
 pres:[['tab','Tableta de 500 mg','Envase con 3 o con 4 tabletas','010.000.1969.00','a','500 mg'],['tab','Tableta de 250 mg','Envase con 6 tabletas','010.000.6308.01','a','250 mg'],['pol','Suspensión de 200 mg en 5 mililitros','Frasco para reconstituir','Fuera del cuadro básico · '+REF,'p','200 mg/5 mL']],
 conc:[['Suspensión 200 mg en 5 mililitros',200,5],['Suspensión 100 mg en 5 mililitros',100,5]],
 big:{a:'500 mg el día 1 y 250 mg los días 2 a 5',p:'10 mg por kilo al día',e:'Categoría C',l:'Valorar',m:'Sin ajuste',r:'Sin ajuste en la etiqueta',h:'Precaución'},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:['Los mismos efectos que a dosis normales, sobre todo náusea, diarrea y vómito'],m:['Medidas generales sintomáticas y de soporte'],ant:null},
 mayor:['Por vía oral, su farmacocinética en personas de 65 a 85 años fue igual que en jóvenes','Sin diferencias de seguridad en estudios con adultos mayores'],
 hep:['No se ha establecido su farmacocinética en insuficiencia hepática','Contraindicada si hubo ictericia colestásica o daño hepático por azitromicina'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. ZITHROMAX (azithromycin): secciones 8.5, 10 y 12.3. Información para prescribir.']});

X('claritromicina',{cat:'C (según el cuadro básico)',
 mec:['Macrólido: se une a la subunidad 50S del ribosoma y suprime la síntesis de proteínas','Inhibe con fuerza el citocromo CYP3A4: muchas interacciones'],
 pres:[['tab','Tableta de 250 mg','Envase con 10 tabletas','010.000.2132.00','a','250 mg'],['pol','Suspensión: frasco con granulado de 2.5 g de claritromicina','Envase con un frasco de 60 mililitros','010.000.6278.00','p','2.5 g'],['tab','Tableta de 500 mg','Tableta recubierta','Fuera del cuadro básico · '+REF,'a','500 mg']],
 conc:[['Suspensión 125 mg en 5 mililitros',125,5],['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'250 a 500 mg cada 12 horas',p:'7.5 mg por kilo cada 12 horas',e:'Categoría C',l:'Valorar',m:'Ajustar si la renal es grave',r:'Mitad de dosis si la depuración es menor de 30',h:'Sin ajuste con riñón normal'},
 lim:{mgToma:500},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:['Dolor abdominal, vómito, náusea y diarrea'],m:['Eliminar pronto el fármaco no absorbido y dar soporte','La hemodiálisis y la diálisis peritoneal no cambian mucho su concentración'],ant:null},
 mayor:['Sus concentraciones suben con la edad, en paralelo con la baja de la función renal','Considerar ajuste si hay insuficiencia renal grave','Más susceptibles a torsade de pointes por intervalo QT largo'],
 hep:['Sin ajuste en insuficiencia hepática con función renal normal','Con insuficiencia renal grave, con o sin daño hepático: bajar la dosis o alargar el intervalo'],
 dm:['Se han reportado hipoglucemias en pacientes con hipoglucemiantes orales o insulina','También con disopiramida: vigilar la glucosa'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Clarithromycin tablets: secciones 7, 8.5, 8.6 y 10. Información para prescribir.']});

X('trimetoprimaconsulfametoxazol',{cat:'C (según el cuadro básico)',
 mec:['El sulfametoxazol compite con el ácido paraaminobenzoico e impide formar ácido dihidrofólico','La trimetoprima inhibe la dihidrofolato reductasa e impide formar ácido tetrahidrofólico','Bloquea dos pasos seguidos de la síntesis de ácidos nucleicos y proteínas bacterianas'],
 pres:[['tab','Comprimido o tableta de 80/400 mg','Envase con 20','010.000.1903.00','a','80/400'],['sus','Suspensión oral, 40/200 mg en 5 mililitros','Envase con 120 mililitros y dosificador','010.000.1904.00','p','40/200'],['amp','Solución inyectable, 160/800 mg en 3 mililitros','Envase con 6 ampolletas','010.000.5255.00','a','160/800'],['tab','Tableta de doble concentración, 160/800 mg','Tableta','Fuera del cuadro básico · '+REF,'a','160/800']],
 conc:[['Suspensión 40 mg de trimetoprima en 5 mililitros',40,5]],
 big:{a:'160/800 mg cada 12 horas',p:'8 mg por kilo al día de trimetoprima',e:'Categoría C',l:'Valorar',m:'Más reacciones graves',r:'Mitad de dosis con depuración de 15 a 30',h:'Contraindicado si el daño es marcado'},
 tox:{d:null,dn:'La etiqueta aclara que no se ha reportado qué dosis única da síntomas o pone en peligro la vida.',
  s:['Anorexia, cólico, náusea, vómito, mareo, cefalea, somnolencia e inconsciencia','Fiebre, hematuria y cristaluria','Tardíos: alteraciones de la sangre e ictericia','Uso crónico a dosis altas: depresión de la médula ósea (plaquetas y leucocitos bajos, anemia megaloblástica)'],
  m:['Lavado gástrico o vómito, líquidos orales abundantes y líquidos intravenosos si orina poco y la función renal es normal','Acidificar la orina aumenta la eliminación de la trimetoprima','Vigilar biometría y química sanguínea con electrolitos','La hemodiálisis es solo moderadamente eficaz'],
  ant:'Leucovorina (ácido folínico), solo si hay depresión de la médula ósea',antd:['5 a 15 mg al día hasta que se recupere la formación de células de la sangre']},
 mayor:['Mayor riesgo de reacciones graves, sobre todo con daño renal o hepático, deficiencia de folato u otros fármacos','Las más frecuentes: reacciones graves en la piel, depresión de la médula ósea, plaquetas bajas e hiperpotasemia'],
 hep:['Contraindicado en daño hepático marcado'],
 dm:['Puede causar hipoglucemia, sobre todo con insuficiencia renal, enfermedad hepática, desnutrición o dosis altas','Potencia a hipoglucemiantes orales como glibenclamida, glipizida, pioglitazona, repaglinida y metformina: medir la glucosa con más frecuencia'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. BACTRIM (sulfamethoxazole and trimethoprim): Contraindications, Precautions (Hypoglycemia, Geriatric Use) y Overdosage. Información para prescribir.']});

X('nitrofurantoina',{cat:'B (según el cuadro básico)',
 mec:['Las flavoproteínas bacterianas la reducen a compuestos reactivos que dañan las proteínas del ribosoma y otras moléculas','Así bloquea la síntesis de proteínas, el metabolismo energético y la síntesis de ácidos nucleicos y de la pared'],
 pres:[['cap','Cápsula de 100 mg','Envase con 40 cápsulas','010.000.1911.00','a','100 mg'],['sus','Suspensión oral, 25 mg en 5 mililitros','Envase con 120 mililitros','010.000.5302.00','p','25 mg/5 mL']],
 conc:[['Suspensión 25 mg en 5 mililitros',25,5]],
 big:{a:'100 mg cada 12 horas por 7 días',p:'5 a 7 mg por kilo al día en 4 tomas',e:'Categoría B',l:'Valorar',m:'Vigilar reacciones pulmonares',r:'Contraindicada si la depuración es menor de 60',h:'Contraindicada si hubo daño hepático previo'},
 lim:{mgkgDia:7,mgToma:100,mgDia:400},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica. Las sobredosis agudas solo han causado vómito.',s:['Vómito'],m:['La etiqueta indica vaciar el estómago','Líquidos abundantes para favorecer su salida por la orina','Se elimina con diálisis'],ant:null},
 mayor:['Más reacciones pulmonares, incluso mortales, en adultos mayores, ligadas al uso prolongado (6 meses o más)','La etiqueta no encontró otras diferencias con los adultos jóvenes'],
 hep:['Contraindicada si hubo ictericia colestásica o disfunción hepática por nitrofurantoína','Rara vez causa hepatitis, hepatitis crónica activa o necrosis hepática, a veces mortal'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. MACROBID (nitrofurantoin): Contraindications, Warnings, Geriatric Use y Overdosage. Información para prescribir.']});

X('fosfomicina',{cat:'Sin dato en el cuadro básico',
 mec:['Bactericida: inactiva la enzima enolpiruvil transferasa y bloquea el primer paso de la síntesis de la pared bacteriana'],
 pres:[['sob','Granulado de 3 g en sobre','Sobre de dosis única para disolver en agua','Fuera del cuadro básico · '+REF,'a','3 g']],
 conc:[],
 big:{a:'3 g en dosis única',p:'No establecido en menores de 12 años',e:'Valorar',l:'Valorar',m:'Dosis única habitual',r:'No si la depuración es menor de 10',h:'Sin ajuste en la etiqueta'},
 tox:{d:null,dn:'En animales, hasta 5 g por kilo fueron bien tolerados (50 a 125 veces la dosis humana).',s:['Pérdida de la función vestibular, disminución de la audición, sabor metálico y menor percepción de sabores'],m:['Tratamiento sintomático y de soporte'],ant:null},
 mayor:['La etiqueta no encontró diferencias con los adultos jóvenes','Elegir la dosis con cuidado por la mayor frecuencia de función hepática, renal o cardiaca disminuida'],
 hep:['La etiqueta no indica un ajuste específico'],
 fx:['Administración de Alimentos y Medicamentos de Estados Unidos. Fosfomycin tromethamine sachet: Precautions (Geriatric Use) y Overdosage. Información para prescribir.']});

X('ciprofloxacino',{cat:'C (según el cuadro básico)',
 mec:['Fluoroquinolona bactericida: inhibe la topoisomerasa II (ADN girasa) y la topoisomerasa IV, necesarias para replicar y reparar el ADN bacteriano'],
 pres:[['tab','Cápsula o tableta de 250 mg','Envase con 8','010.000.4255.00','a','250 mg'],['pol','Suspensión oral, 250 mg en 5 mililitros','Microesferas con 5 g y diluyente de 93 mililitros','010.000.4258.00','p','250 mg/5 mL'],['iny','Solución inyectable, 200 mg en 100 mililitros','Envase con 100 mililitros','010.000.4259.00','a','200 mg/100 mL'],['tab','Tableta de 500 mg','Tableta recubierta','Fuera del cuadro básico · '+REF,'a','500 mg']],
 conc:[['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'250 a 750 mg cada 12 horas',p:'10 a 20 mg por kilo cada 12 horas',e:'Categoría C',l:'No recomendada',m:'Vigilar los tendones',r:'Ajustar desde depuración de 50',h:'Sin cambios en cirrosis estable'},
 lim:{mgkgToma:20,mgToma:750},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:['En algunos casos, toxicidad renal reversible'],m:['Vigilar de cerca y dar soporte, con control de la función renal y del pH urinario; acidificar si hace falta para evitar la cristaluria','Antiácidos con magnesio, aluminio o calcio reducen su absorción','Mantener una buena hidratación','La hemodiálisis o la diálisis peritoneal retiran menos de 10 %'],ant:null},
 mayor:QUIN_MAY,
 hep:['En cirrosis estable no cambia su farmacocinética','No se ha estudiado en insuficiencia hepática aguda'],
 dm:QUIN_DM,
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. CIPRO (ciprofloxacin): secciones 5.19, 8.5, 8.6, 10 y 12.1. Información para prescribir.']});

X('levofloxacino',{cat:'C (según el cuadro básico)',
 mec:['Fluoroquinolona: inhibe la ADN girasa y la topoisomerasa IV e impide la replicación del ADN bacteriano'],
 pres:[['tab','Tableta de 500 mg','Envase con 7 tabletas','010.000.4299.00','a','500 mg'],['tab','Tableta de 750 mg','Envase con 7 tabletas','010.000.4300.00','a','750 mg'],['iny','Solución inyectable, 500 mg en 100 mililitros','Envase con 100 mililitros','010.000.4249.00','a','500 mg/100 mL']],
 conc:[],
 big:{a:'500 a 750 mg cada 24 horas',p:'Solo ántrax y peste',e:'Categoría C',l:'Valorar',m:'Vigilar los tendones',r:'Ajustar desde depuración de 50',h:'Sin ajuste esperado'},
 lim:{mgDia:750},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica; su toxicidad aguda es baja.',s:['En animales: ataxia, ptosis, temblor y convulsiones'],m:['Vaciar el estómago, vigilar y mantener una hidratación adecuada','No se elimina bien con hemodiálisis ni con diálisis peritoneal'],ant:null},
 mayor:QUIN_MAY,
 hep:['No hay estudios en insuficiencia hepática, pero como casi no se metaboliza no se espera que cambie'],
 dm:QUIN_DM,
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Levofloxacin tablets: secciones 5.13, 8.5, 8.6 y 10. Información para prescribir.']});

X('metronidazol',{cat:'B (según el cuadro básico)',
 mec:['Nitroimidazol: entra a la bacteria anaerobia o al protozoario, se reduce dentro de la célula y forma radicales que dañan el ADN','Actúa contra la mayoría de los anaerobios obligados, amibas, giardias y tricomonas'],
 pres:[['tab','Tableta de 500 mg','Envase con 20 o con 30','010.000.1308.00','a','500 mg'],['sus','Suspensión oral, 250 mg en 5 mililitros','Envase con 120 mililitros y dosificador','010.000.1310.00','p','250 mg/5 mL'],['amp','Solución inyectable, 200 mg en 10 mililitros','Envase con 2 ampolletas o frascos ámpula','010.000.1309.00','a','200 mg/10 mL'],['iny','Solución inyectable, 500 mg en 100 mililitros','Envase con 100 mililitros','010.000.1311.00','ap','500 mg/100 mL']],
 conc:[['Suspensión 250 mg en 5 mililitros',250,5]],
 big:{a:'500 a 750 mg cada 8 horas',p:'35 a 50 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Vigilar; puede requerir ajuste',r:'Sin ajuste',h:'Child-Pugh C: la mitad de la dosis'},
 tox:{d:null,dn:'Se han reportado dosis orales únicas de hasta 15 g.',s:['Náusea, vómito y ataxia','Con dosis altas repetidas (6 a 10.4 g cada tercer día por 5 a 7 días): convulsiones y neuropatía periférica'],m:['Tratamiento sintomático y de soporte'],ant:null},
 mayor:['Vigilar sus efectos adversos','La menor función hepática puede subir sus concentraciones y requerir ajuste de dosis'],
 hep:['Insuficiencia hepática grave (Child-Pugh C): reducir la dosis 50 %','Leve a moderada: sin ajuste, pero vigilar efectos adversos'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Metronidazole tablets: Clinical Pharmacology, Geriatric Use y Overdosage. Información para prescribir.']});

X('clindamicina',{cat:'B (según el cuadro básico)',
 mec:['Lincosamida bacteriostática: se une al ARN 23S de la subunidad 50S del ribosoma e inhibe la síntesis de proteínas'],
 pres:[['cap','Cápsula de 300 mg','Envase con 16 cápsulas','010.000.2133.00','a','300 mg'],['amp','Solución inyectable, 300 mg en 2 mililitros','Ampolleta','010.000.1973.00','ap','300 mg/2 mL'],['iny','Solución inyectable, 900 mg en 50 mililitros','Envase con 50 mililitros','010.000.1976.00','a','900 mg/50 mL']],
 conc:[['Suspensión de palmitato 75 mg en 5 mililitros',75,5],['Inyectable 150 mg en 1 mililitro',150,1]],
 big:{a:'150 a 450 mg cada 6 horas',p:'8 a 25 mg por kilo al día',e:'Categoría B',l:'Valorar',m:'Vigilar la diarrea',r:'Sin ajuste',h:'Sin ajuste'},
 tox:{d:null,dn:'La etiqueta solo tiene datos en animales (mortalidad con 855 mg por kilo intravenosa en ratones).',s:['En animales: convulsiones y depresión'],m:['Tratamiento de soporte','La hemodiálisis y la diálisis peritoneal no la retiran de la sangre'],ant:null},
 mayor:['La colitis por Clostridioides difficile es más frecuente y grave en mayores de 60 años: vigilar la diarrea','La edad sola no cambia su farmacocinética'],
 hep:['La vida media sube un poco en insuficiencia hepática marcada, pero la etiqueta indica que no hace falta cambiar la dosis'],
 ren:['La etiqueta indica que no hace falta cambiar la dosis en enfermedad renal'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. CLEOCIN (clindamycin): Clinical Pharmacology, Geriatric Use y Overdosage. Información para prescribir.']});

X('doxiciclina',{cat:'D (según el cuadro básico)',
 mec:['Tetraciclina bacteriostática: se une a la subunidad 30S del ribosoma e inhibe la síntesis de proteínas'],
 pres:[['cap','Cápsula o tableta de 100 mg','Envase con 10','010.000.1940.00','a','100 mg'],['cap','Cápsula o tableta de 50 mg','Envase con 28','010.000.1941.00','ap','50 mg']],
 conc:[],
 big:{a:'100 mg cada 12 horas',p:'2.2 mg por kilo cada 12 horas',e:'Evitar',l:'Valorar',m:'Sin ajuste en la etiqueta',r:'Sin ajuste',h:'Vigilar en uso prolongado'},
 lim:{mgToma:100},
 tox:{d:null,dn:'La etiqueta no fija una dosis tóxica.',s:[],m:['Suspender, tratar los síntomas y dar soporte','La diálisis no cambia su vida media: no sirve en la sobredosis'],ant:null},
 mayor:['La etiqueta no da una recomendación propia para el adulto mayor'],
 hep:['En tratamientos prolongados, revisar periódicamente la sangre y la función renal y hepática'],
 fx:[N6,'Administración de Alimentos y Medicamentos de Estados Unidos. Doxycycline hyclate: Clinical Pharmacology, Precautions y Overdosage. Información para prescribir.']});
})();
