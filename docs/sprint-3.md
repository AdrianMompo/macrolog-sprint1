---
type: Seguimiento
title: Sprint 3 — revisiones e integración en MacroLog
description: Revisiones, respuestas y decisiones sobre las aportaciones recibidas en MacroLog.
timestamp: 2026-12-10
---

# Sprint 3 — gestión de revisiones

Esta tanda corresponde a la gestión de MacroLog como autor. No se contabiliza como una nueva aportación a proyectos ajenos.

Se contrastó la guía de participación del Sprint 3, apartado «Si eres el autor del repositorio»: Discussions activo, PR abierto durante al menos 48 horas o revisión de un compañero, visibilidad y respuestas antes de integrar. Ambos PR superaban las 48 horas y tenían revisión de compañeros. Discussions estaba activo; en esta tanda se añadió la etiqueta `se-busca-revisión` antes de integrar. No se atribuye esa etiqueta a una fecha anterior.

## PR #21 — validación de UUID y cuerpos de autenticación

- [PR #21](https://github.com/AdrianMompo/macrolog-sprint1/pull/21), abierto el 1 de diciembre. HEAD revisado: `6598763ff24fc30e27d24f21d7050fec453a8178`.
- [Revisión de Fernan196](https://github.com/AdrianMompo/macrolog-sprint1/pull/21#pullrequestreview-6150502353): aplicar la comprobación de objeto JSON también en `/confirm` y `/resend-confirmation`.
- Decisión: aceptar la observación. El HEAD contiene `requireObjectBody` en los cuatro POST de autenticación y pruebas de cuerpos ausentes, arrays, objetos sin el campo esperado y peticiones válidas. La [respuesta existente](https://github.com/AdrianMompo/macrolog-sprint1/pull/21#discussion_r4774943127) distingue el error de la ruta del rechazo previo de valores primitivos por `express.json()`. Se verificó esa diferencia; el hilo ya estaba resuelto.
- `npm test -- tests/auth.api.test.js tests/user.service.test.js`: **93 pruebas pasan**. `npm test`: **496 pruebas pasan**.
- [CI del HEAD](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/46954401845): `success`, comprobado antes de integrar. Sin conflictos ni conversaciones pendientes.
- Integrado el 9 de diciembre, conservando el historial mediante merge: [`3a97a2d5fe5c7279bc410c710a5f6719326d4bb9`](https://github.com/AdrianMompo/macrolog-sprint1/commit/3a97a2d5fe5c7279bc410c710a5f6719326d4bb9).
- [CI de main después de la integración](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/48313350120): `success`.

## PR #19 — pruebas de MealService

- [PR #19](https://github.com/AdrianMompo/macrolog-sprint1/pull/19), de AAGS21, abierto el 25 de noviembre. HEAD revisado: `7a3a0a0f7465e04a6acb119403cf024599106842`.
- [Rizzzoos: aislamiento al listar](https://github.com/AdrianMompo/macrolog-sprint1/pull/19#discussion_r4698570776). Decisión: aceptar. El test comprueba que el dueño recibe su comida y el otro usuario una lista vacía. La respuesta y el código coinciden. Al quitar el filtro de propietario en una copia de pruebas, ese test falla.
- [Samuuell18: aceptación de límites](https://github.com/AdrianMompo/macrolog-sprint1/pull/19#discussion_r4754328985). Decisión: aceptar. Hay casos independientes para un nombre de exactamente 100 caracteres y proteínas con exactamente dos decimales (`12.34`).
- [Samuuell18: suggestion con ambos límites](https://github.com/AdrianMompo/macrolog-sprint1/pull/19#discussion_r4754428663). Decisión: adaptar el ejemplo a dos tests, como explica la respuesta existente. Cada fallo identifica el límite afectado. Cambiar `> 100` por `>= 100` hace fallar el test del nombre; restringir la expresión a un decimal hace fallar el de proteínas.
- También se comprobó la [respuesta al comentario sobre separar cuatro comprobaciones](https://github.com/AdrianMompo/macrolog-sprint1/pull/19#issuecomment-7357326735): fecha inválida, update vacío y UUID inválido en update y delete tienen tests distintos.
- `npm test -- tests/meal.service.test.js`: **25 pruebas pasan**. Las tres mutaciones se probaron por separado y produjeron el fallo esperado; se restauraron y no se incluyeron en ningún commit.
- Los tres hilos se resolvieron el 9 de diciembre después de comprobar el HEAD, las respuestas, los tests y las mutaciones.
- [CI del HEAD](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/46713626556): `success`. Se comprobó además la combinación con el main que ya incluía el PR #21: **515 pruebas pasan** y no hay conflictos.
- Integrado el 9 de diciembre, conservando el historial de AAGS21 y las correcciones: [`109e27d10841d2cfab96b5ddb8040167c2cb9e06`](https://github.com/AdrianMompo/macrolog-sprint1/commit/109e27d10841d2cfab96b5ddb8040167c2cb9e06).
- [CI de main después de ambas integraciones](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/48313782069): `success`. Sus padres incluyen el merge del PR #21 y el HEAD del PR #19.

## Comprobación y límites

Las ejecuciones locales usaron Node 22.16.0, Vitest 5.0.4 y dependencias instaladas con `npm ci`. Se trabajó en una copia aislada para conservar los archivos locales sin seguimiento del clon habitual. `git diff --check` pasó.

La referencia de merge de GitHub para el PR #19 apuntaba inicialmente al main anterior. Esa ejecución pasó 495 pruebas, pero no se utilizó para validar la combinación nueva: se preparó un merge local con `3a97a2d` y `7a3a0a0`, que pasó las 515 pruebas indicadas. El árbol resultante, `e21988e97b44a4ef53c2bead24ea70fff57e12af`, coincide con el árbol del merge publicado.

La suite usa memoria y dobles de repositorio, incluidos los tests del adaptador PostgreSQL. Esta tanda no acredita una integración con PostgreSQL real, navegación manual ni un despliegue. Los avisos de dependencias de `npm ci` se conservan; no se modificaron versiones ni reglas de CI.

## Cierre como autor — 10 de diciembre de 2026

La tanda final atiende el PR #22, las issues #14 y #17 y Discussion #16. No añade aportaciones externas ni recalcula la auditoría del Sprint. Se conservan las motivaciones personales marcadas como `TODO(alumno)`. Se ha integrado #22 tras revisión y CI verde; no se ha realizado ningún despliegue manual.

### PR #22 — atributos de cookie y destrucción de sesión

- [PR de DanielPozM](https://github.com/AdrianMompo/macrolog-sprint1/pull/22). Base: `9ab5e9719966217e0263e148e611691e6b1766ee`; HEAD: `f7e7f86f74b1d7f39609323a393a5a948ea17478`. El diff completo modifica únicamente la ruta de logout y su prueba.
- Decisión: aceptar e integrar el cambio después de la review y del CI verde. [Respuesta del mantenedor](https://github.com/AdrianMompo/macrolog-sprint1/pull/22#issuecomment-7580951250).
- La ruta espera a `destroySession` antes de limpiar la cookie. El cambio conserva `path`, `domain`, `httpOnly`, `secure` y `sameSite`, sin copiar `maxAge` ni la fecha de expiración original.
- Se precisa el alcance del defecto: la base ya destruye la sesión. En la configuración actual, tanto la cookie de login como la cabecera anterior usan `/` y no se fija dominio. Según el [modelo de almacenamiento de RFC 6265](https://www.rfc-editor.org/rfc/rfc6265#section-5.3), la identidad depende de nombre, dominio y ruta. La ausencia de los otros atributos no demuestra por sí sola que el navegador conservara la cookie o que la sesión siguiera autorizada.
- [Review de VelaElDios](https://github.com/AdrianMompo/macrolog-sprint1/pull/22#pullrequestreview-6268820825): ambas sugerencias no bloqueantes se contestan individualmente. Se mantiene la lectura directa de la cookie por el contrato del middleware; un guard solo ahí no resolvería una sesión ausente. El helper y la constante compartida se consideran una mejora de mantenimiento fuera de este arreglo, sin comprometer una tarea ni una fecha. Una extracción debería usar un módulo independiente para evitar un ciclo entre `app.js` y el router.
- Seguridad de CI: workflow y dependencias sin cambios respecto a la base; evento `pull_request`, runner hospedado, `npm ci` y `npm test`, sin referencias a secretos ni pasos de despliegue. Tras revisar código y scripts se autorizó la ejecución pendiente. [CI del HEAD](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/48353994978): `success`.

Comprobaciones ejecutadas en una copia aislada con Node 22.16.0 y Vitest 5.0.4:

| Comprobación | Resultado |
| --- | --- |
| `npm ci` | Correcto. |
| `npm test -- tests/auth.api.test.js tests/meal.service.test.js` | 93 pruebas pasan. |
| `npm test` en el HEAD de #22 | 516 pruebas pasan, 17 archivos. |
| Pruebas nuevas con la ruta de la base | Fallan ambos casos de logout por faltar `HttpOnly`; detectan la diferencia de atributos. |
| Control HTTP de base y HEAD, con y sin configuración de producción | Login válido; logout 204; entrada eliminada en `MemoryStore`; cookie antigua devuelve `authenticated: false` en `/session`; logout anónimo 204. |
| Mutación temporal: omitir `destroySession` conservando `clearCookie` | Fallan ambos casos al encontrar la sesión en el almacén. Restaurado el HEAD, pasan los dos. |
| `git diff --check` y estado del worktree de #22 | Correctos; no se publican mutantes ni cambios al PR. |

Estas pruebas separan la cabecera de borrado de la invalidación efectiva del lado servidor. Usan HTTP y memoria; no acreditan un navegador ni PostgreSQL real para el logout del PR.

### Issue #14 — documentación de instalación y uso

Se acepta la [propuesta de Rizzzoos](https://github.com/AdrianMompo/macrolog-sprint1/issues/14). El [README](../README.md) incorpora URL pública, función de las tecnologías, arquitectura por capas, requisitos, instalación, configuración, arranque y pruebas. Explica que la aplicación necesita PostgreSQL con TLS y diferencia ese arranque de los adaptadores en memoria usados por la suite. No publica credenciales ni completa motivaciones personales sin fuente.

La portada y `/api/health` del despliegue respondieron con HTTP 200 durante esta tanda. Se comprobaron `Copy-Item .env.example .env`, el generador de secreto, `npm ci`, `npm start` y `npm run dev`. Ambos arranques locales respondieron a salud, login y consulta de sesión con PostgreSQL **17.12 real y TLS**, en una base temporal de loopback y con correo desactivado; la cuenta creada en el primer arranque permitió login en el segundo. Los procesos se detuvieron y se retiró el `.env` temporal. Esta comprobación de arranque es independiente de las pruebas en memoria del PR #22.

La primera versión de la rama documental, basada en `9ab5e97`, pasó **515 pruebas** y 92 pruebas específicas. Después se ha incorporado la base de `main` que ya incluye #22, con su regresión de logout. El CI de `dfa33db` terminó correctamente en la ejecución [48556201215](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/48556201215). El PR #23 recibió una revisión de Luis-Lorenzo y se integró en `64907b5` después de contestarla, resolver el hilo y comprobar el CI del HEAD. El [CI del merge](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/48649713062) terminó correctamente y #14 quedó cerrada.

### Issue #17 — decisión del autor

Se analiza la [propuesta de Samuuell18](https://github.com/AdrianMompo/macrolog-sprint1/issues/17). La validación actual admite 100 kcal con 50 g de proteína; se comprobó en memoria tanto en creación como mediante PATCH parcial. Esto confirma la ausencia de comparación cruzada, sin demostrar una infracción de un requisito acordado.

Se ha respondido en [la issue #17](https://github.com/AdrianMompo/macrolog-sprint1/issues/17#issuecomment-7581317293): la opción preferida es un aviso no bloqueante en el formulario. No se adopta un rechazo HTTP 400 ni un umbral rígido, porque los valores nutricionales pueden estar redondeados. Antes de implementar habría que acordar un margen con ejemplos y comparar los valores efectivos al editar, también con PATCH parcial. La mejora queda abierta, sin cambio de API ni compromiso de fecha. Véase D-16 en [decisiones](decisiones.md).

### Discussion #16 — objetivos y barras semanales

[Respuesta a JoseManuelR2](https://github.com/AdrianMompo/macrolog-sprint1/discussions/16#discussioncomment-20285225). Se valora el encaje de un resumen semanal, pero se deja abierta la elección entre suma semanal y media diaria, el intervalo y el tratamiento de días sin registros. La barra no debería ocultar el total real al superar el objetivo. Se pide concretar qué comparación sería útil; no se promete funcionalidad ni plazo.


## Cierre del Sprint 3 — 10 de diciembre de 2026

La selección de entrega contiene tres aportaciones de distinto tipo y de tres proyectos:

1. [AAGS21 #11 — PR de aislamiento de SQLite en Vitest](https://github.com/AAGS21/mi-proyecto-sprint1/pull/11). Integrado en `main`, con dos aprobaciones y CI satisfactorio en el merge.
2. [Procesos2627 #49 — review sobre valoraciones únicas e integridad de comentarios](https://github.com/777alvertooo/Procesos2627/pull/49#pullrequestreview-6240237980). La corrección asociada se incorporó mediante #50 a la rama de #49; el mantenedor integró el conjunto en `main` y el CI del merge pasó.
3. [Brote #6 — suggested change para recargar las tareas después de la limpieza](https://github.com/MariaMartinez128/Brote/pull/6#discussion_r4757957963). La sugerencia está publicada y anclada. El 10 de diciembre el PR se fusionó en `3f076a6`, aunque la mantenedora publicó un comentario anunciando su rechazo por decisión de producto. Se comprobó que `main` apunta a ese merge y que `public/js/ui/tasks.js` conserva el filtrado local original. Nuestra sugerencia sigue sin aplicar. Se ha solicitado aclaración a la mantenedora en [la respuesta publicada](https://github.com/MariaMartinez128/Brote/pull/6#issuecomment-7600927853).

La respuesta a la issue #17 queda publicada como decisión de producto no bloqueante. La respuesta a Discussion #16 y la documentación de la issue #14 están recogidas en esta tanda.

MacroLog #22 se ha integrado mediante el [merge `93b0f7d`](https://github.com/AdrianMompo/macrolog-sprint1/commit/93b0f7d6c1c640928e0f10ff308302698175f83b), tras la aprobación de VelaElDios y CI verde. #23 recibió una revisión inline de Luis-Lorenzo el 10 de diciembre. Se atendió con una aclaración del README y una respuesta razonada. Se integró en `64907b5`, con CI del HEAD y del merge satisfactorios, y cerró #14. No se ha realizado ningún despliegue manual. PATRIK #29 está integrado en `main` mediante `fd028e913548b8ac6fbe015b16635915f8d702db`, con [CI del merge satisfactorio](https://github.com/PATRIK-21-ops/Proyecto_procesos/actions/runs/48584774928). Su procedimiento de mantenimiento y rotación de SESSION_SECRET está documentado para el propietario en docs/procesos.md; esta revisión no acredita que se haya ejecutado el despliegue. SplitMate #45 sigue abierto en `e96eff1`, con el workflow corregido y docs/decisiones.md fuera del diff. Se ha solicitado al mantenedor comprobar el CI y validar Atlas en [la respuesta publicada](https://github.com/B1lly05/SplitMate/pull/45#issuecomment-7593675469). El CI anterior pertenece a otro HEAD y la validación en Atlas sigue pendiente.

El documento de tres aportaciones se entrega por separado. Esta documentación no convierte las respuestas, merges ni seguimientos en aportaciones puntuables adicionales.


### Verificación de cierre y contabilidad

El inventario conservador contiene doce aportaciones externas en siete proyectos, con 49 puntos brutos y el volumen limitado a 30. La review #49 y la corrección #50 se registran como una sola aportación. Las semanas 2 y 3 cumplen dos aportaciones y la semana 1 queda sin acreditar. El componente cuantitativo calculado con la guía es 9,33/10. Las respuestas y merges de MacroLog corresponden a la evaluación como autor.

La selección conserva #11 y #49 y utiliza Brote #6 como suggested change para presentar tres niveles distintos en tres proyectos. Rizzzoos #25 queda como reserva con impacto integrado, aunque repite el nivel de review y carece de comentario inline propio. La guía no exige PDF.


### Revisión de Luis-Lorenzo en #23

Luis propuso añadir `?sslmode=require` a la URL de ejemplo. Se comprobó la precedencia con las dependencias fijadas en el lockfile, sin abrir conexiones ni utilizar credenciales reales. El cliente conserva `{ rejectUnauthorized: false }` con la URL del README y utiliza un objeto SSL vacío con el parámetro propuesto. La documentación oficial confirma que `sslmode` reemplaza el objeto SSL proporcionado al pool. Se conserva el ejemplo y se añade la explicación al README. Esta comprobación de configuración no acredita una conexión nueva con PostgreSQL. La revisión se contesta antes de integrar.
