---
type: Seguimiento
title: Sprint 3 — revisiones e integración en MacroLog
description: Decisiones y comprobaciones de los PR 21 y 19 recibidos en el repositorio propio.
timestamp: 2026-12-09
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
