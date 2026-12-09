# GCHE2

App personal de consultas, medicamentos, estudio y herramientas clínicas del Dr. Genaro Chicatti Enríquez.

- Versión 1.0.0 (Fase 1): diseño y navegación completa, instalable y con funcionamiento sin internet.
- Se publica con GitHub Pages.

## Versión 1.1.0: Consultas

- Inicio de sesión con Google y base de datos en Firebase (proyecto gche2-f0012). Cada médico solo ve sus propios pacientes.
- Funciona sin internet: lo capturado se guarda en el dispositivo y se sube al conectar.
- Pacientes, expediente con resumen fijo, historia clínica en 5 versiones, nota SOAP, consulta rápida, referencia, agenda y documentos para imprimir o guardar en PDF.

## Versión 1.6.0: Estudio con materias y cursos

- Mis materias: 7 áreas, 34 materias y 421 temas del Manual CTO de Medicina y Cirugía, 14.ª edición, con fuente por tema y notas privadas. Los resúmenes y las preguntas se agregan conforme se estudia cada tema.
- Mis cursos: el curso de Farmacología se abre en un visor dentro de la app (pdf.js, en `lib/`). Los documentos y su índice de búsqueda se guardan solo en el dispositivo; nunca van a este repositorio.

## Versión 1.7.0: Madera y Guías de Práctica Clínica

- Mis cursos ahora tiene dos cursos: Farmacología y Flashcards Madera (4 partes, 1095 páginas, con lista de temas y buscador). Como en Farmacología, los documentos y su índice solo viven en el dispositivo.
- Guías de Práctica Clínica: 84 guías de 58 temas de las rotaciones del Programa de Internado Rotatorio de Pregrado del IESIT, con buscador y enlace a cada guía.

## Versión 1.10.0: primeros temas completos de Estudio

- Diabetes tipo 2 (Endocrinología, tema 5), hipertensión arterial (Cardiología, tema 14) e infecciones respiratorias agudas altas (Enfermedades Infecciosas, tema 6): resumen, 30 preguntas tipo ENARM con opciones revueltas y explicación, repaso en audio con la voz del dispositivo, y fuentes.
- El contenido vive en `estudio-temas.js`, redactado con palabras propias a partir de la bibliografía citada; solo enlaza a sitios .gob.mx.

## 1.13.0

- Estudio: tema completo de insuficiencia cardiaca (Cardiología, tema 4): crónica, aguda, en niños y cardiopatías congénitas, con resumen ilustrado e interactivo, 52 preguntas tipo ENARM, audio y fuentes.

## 1.12.0

- Estudio: siete temas de consulta completos (resumen ilustrado e interactivo, preguntas tipo ENARM, audio y fuentes): diabetes tipo 2, hipertensión arterial, infecciones respiratorias altas, dislipidemia y obesidad, infección de vías urinarias, diarrea aguda, y dispepsia con reflujo gastroesofágico.
- `estudio-ilustrado.js` se genera desde los modelos de cada tema; las fotos clínicas están en `img/estudio/` con sus créditos en `img/estudio/CREDITOS.md`.

## 1.17.0

- Estudio: diabetes mellitus tipo 2 pasa a ser una presentación interactiva (`pres/diabetes-tipo-2.html`, registrada en `estudio-pres.js`): 45 diapositivas con ilustraciones animadas, calculadoras, dos casos clínicos de opción múltiple, perlas, comparación entre la Guía de Práctica Clínica, el PRONAM y el Harrison, examen de 20 preguntas y Camino al simulacro.
- Barra de estudio dentro de la presentación: resaltador, lápiz con Deshacer y Rehacer (también con toque de dos dedos), notas por diapositiva, favoritas, buscador, tamaño de letra y videoclase de YouTube que recuerda el minuto.
- Los datos de la presentación viven en la colección `estudio` de la cuenta: `pres-{clave}`, `pres-{clave}-ink-{diapositiva}` y `nota-pres-{clave}-{diapositiva}` (estas últimas salen en Mis notas).
- El fondo animado se pausa mientras hay una presentación abierta.
