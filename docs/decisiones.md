---
type: Decisiones
title: Decisiones técnicas de MacroLog
description: Decisiones de los Sprints 1 y 2 y seguimiento de revisiones del Sprint 3.
timestamp: 2026-12-10
---

# Decisiones de MacroLog

Este registro reconstruye elecciones presentes en el código y el historial de `ddbe86b`. No afirma que existiera previamente un registro formal de decisiones. «Vigente» se refiere a la base documentada. Las finalidades declaradas en PR se citan como tales; las razones personales no documentadas quedan para el alumno.

## D-01 · Node.js, ES Modules y Express

- Qué: backend JavaScript con módulos ES y Express; Node.js declarado en CI y Render.
- Evidencia: [package.json](../package.json), [app.js](../src/app.js), [CI](../.github/workflows/ci.yml) y [Render](../render.yaml); incorporación de la base en el [PR #1](https://github.com/AdrianMompo/macrolog-sprint1/pull/1).
- Por qué: TODO(alumno): ¿Qué criterios llevaron a elegir Node.js, JavaScript ES Modules y Express para este sprint?
- Estado: vigente.

## D-02 · Frontend vanilla servido por Express

- Qué: HTML, CSS y JavaScript, con controladores de interfaz y cliente HTTP separado, bajo el mismo origen que la API.
- Evidencia: [public/](../public/), [apiClient.js](../public/js/apiClient.js), [app.js](../src/app.js); los [PR #1](https://github.com/AdrianMompo/macrolog-sprint1/pull/1) y [#5](https://github.com/AdrianMompo/macrolog-sprint1/pull/5) describen la estructura y la interfaz.
- Por qué: el mismo origen y la separación de presentación y comunicación figuran en los requisitos suministrados. TODO(alumno): ¿Por qué elegiste JavaScript vanilla para la interfaz?
- Estado: vigente.

## D-03 · Repositorio inicial de usuarios en memoria

- Qué: implementación de acceso a usuarios mediante una colección en memoria, detrás de métodos de repositorio.
- Evidencia: [PR #3](https://github.com/AdrianMompo/macrolog-sprint1/pull/3), commit `8a6f97e`, [InMemoryUserRepository](../src/repositories/inMemoryUser.repository.js).
- Por qué: el PR documenta esta implementación inicial y sus pruebas, sin justificar la elección temporal. TODO(alumno): ¿Qué motivó empezar con memoria antes de integrar la base de datos?
- Estado: sustituida por D-04 en la aplicación. El adaptador se conserva para las pruebas, como declara el PR #6.

## D-04 · PostgreSQL en la aplicación y memoria en pruebas

- Qué: `pg` y un repositorio PostgreSQL en el arranque normal; el servicio conserva la inyección del repositorio. Las pruebas siguen usando memoria.
- Evidencia: [PR #6](https://github.com/AdrianMompo/macrolog-sprint1/pull/6), commit `fd8aceb`, [dependencies.js](../src/config/dependencies.js), [repositorio PostgreSQL](../src/repositories/postgresUser.repository.js), [contexto de pruebas](../tests/helpers/testContext.js).
- Por qué: el PR declara persistencia de usuarios y sesiones después de reinicios y conservación del repositorio en memoria para pruebas. Esa finalidad está documentada; la comprobación real de reinicios no se ha reproducido aquí. TODO(alumno): ¿Qué criterio motivó elegir PostgreSQL y, si se confirma, Neon como proveedor?
- Estado: vigente; sustituye D-03 para la ejecución normal.

## D-05 · Contraseñas mediante bcrypt

- Qué: `bcryptjs` para generar y comparar hashes; proyección pública de usuarios sin hash.
- Evidencia: [servicio de usuarios](../src/services/user.service.js), [pruebas](../tests/user.service.test.js) y [PR #3](https://github.com/AdrianMompo/macrolog-sprint1/pull/3).
- Por qué: el PR declara proteger las contraseñas y evitar que sus hashes salgan de la capa de negocio. No se atribuye al alumno una comparación con otros algoritmos que no esté documentada.
- Estado: vigente.

## D-06 · Sesiones de servidor persistidas en PostgreSQL

- Qué: `express-session`, cookie de sesión y `connect-pg-simple`; regeneración en login y destrucción en logout.
- Evidencia: [app.js](../src/app.js), [server.js](../src/server.js), [rutas de autenticación](../src/api/auth.routes.js), [PR #4](https://github.com/AdrianMompo/macrolog-sprint1/pull/4) y [PR #6](https://github.com/AdrianMompo/macrolog-sprint1/pull/6).
- Por qué: los PR declaran mantener la sesión entre peticiones y recargas y persistirla tras reinicios. TODO(alumno): ¿Qué criterios motivaron elegir sesiones de servidor para la autenticación?
- Estado: vigente. El almacenamiento en memoria usado por las pruebas no acredita persistencia en producción.

## D-07 · Vitest y Supertest

- Qué: pruebas de servicios y pruebas HTTP automatizadas mediante el script `npm test`.
- Evidencia: [package.json](../package.json), [tests/](../tests/) y [PR #1](https://github.com/AdrianMompo/macrolog-sprint1/pull/1).
- Por qué: el PR documenta la incorporación de pruebas automatizadas. TODO(alumno): ¿Por qué elegiste Vitest y Supertest y cómo decidiste los casos que debían cubrir?
- Estado: vigente.

## D-08 · CI en GitHub Actions y despliegue declarado en Render

- Qué: CI en PR y push a `main`; configuración de Render con despliegue desde `main` condicionado a comprobaciones satisfactorias.
- Evidencia: [workflow](../.github/workflows/ci.yml), [render.yaml](../render.yaml), [PR #1](https://github.com/AdrianMompo/macrolog-sprint1/pull/1) y [PR #2](https://github.com/AdrianMompo/macrolog-sprint1/pull/2).
- Por qué: el PR #2 declara automatizar el despliegue después de CI. TODO(alumno): ¿Qué criterios motivaron elegir GitHub Actions y Render?
- Estado: vigente como configuración versionada. Por verificar: configuración efectiva del servicio Render e historial de despliegues vinculados a CI.

## D-09 · Baja lógica y autorización en el servicio

- Qué: una baja actualiza `deletedAt`; el servicio autoriza al administrador o al propietario y comprueba que el actor está activo.
- Evidencia: [UserService.deleteUser](../src/services/user.service.js), [repositorio PostgreSQL](../src/repositories/postgresUser.repository.js), [pruebas de negocio](../tests/user.service.test.js).
- Por qué: los PR describen eliminación y permisos, pero no justifican conservar la fila. TODO(alumno): ¿Por qué elegiste baja lógica en lugar de eliminación física?
- Estado: vigente.

Las decisiones describen la implementación, sin convertir las menciones a OAuth en la Variante 6 en una decisión de autenticación funcional. [Requisitos](requisitos.md) mantiene OAuth y confirmación por correo como pendientes.

Las decisiones D-10 y D-11 corresponden a RF-02 en el Sprint 2 y están expresamente aprobadas por el alumno. Su estado vigente documenta la decisión adoptada, sin acreditar la implementación de RF-02.

## D-10 · Servicio de correo transaccional mediante Brevo

- Qué: utilizar Brevo mediante su API REST para enviar los correos transaccionales de confirmación de cuentas.
- Por qué: TODO(alumno): ¿Qué motivos te llevaron a elegir Brevo frente a otras alternativas?
- Estado: vigente.

## D-11 · Tratamiento de correos ya registrados

- Qué: mantener HTTP 409 EMAIL_ALREADY_EXISTS al intentar registrar un correo existente. El endpoint de reenvío de confirmación utilizará una respuesta genérica y solo enviará un nuevo enlace cuando la cuenta esté pendiente.
- Por qué: TODO(alumno): ¿Por qué decidiste mantener el 409 durante el registro y utilizar una respuesta genérica en el reenvío?
- Estado: vigente.

## D-12 · Validación compartida de UUID y cuerpos de autenticación

- Qué: normalizar UUID antes de consultar usuarios y comprobar que los POST de autenticación reciben un objeto JSON.
- Por qué: evitar errores internos con identificadores inválidos o cuerpos ausentes. Se acepta la revisión de Fernan196 para extender la comprobación a confirmación y reenvío.
- Estado: integrado mediante el PR #21 el 9 de diciembre de 2026. SHA, pruebas, CI y respuesta en el [seguimiento del Sprint 3](sprint-3.md#pr-21--validación-de-uuid-y-cuerpos-de-autenticación).

## D-13 · Pruebas independientes de límites y aislamiento de MealService

- Qué: integrar las pruebas de AAGS21 y las correcciones a las revisiones de Rizzzoos y Samuuell18. Se adaptan los límites a dos tests para distinguir sus fallos y se añade aislamiento en listByDate.
- Por qué: comprobar los valores que deben aceptarse y detectar si otro usuario recibe comidas ajenas. Tres mutaciones aisladas confirmaron que los tests fallan al introducir esos errores.
- Estado: integrado mediante el PR #19 el 9 de diciembre de 2026. Hilos, SHA, pruebas y CI en el [seguimiento del Sprint 3](sprint-3.md#pr-19--pruebas-de-mealservice).

## D-14 · Atributos de la cookie al cerrar sesión

- Qué: aceptar la corrección del [PR #22 de DanielPozM](https://github.com/AdrianMompo/macrolog-sprint1/pull/22), que reutiliza los atributos de la cookie después de esperar a la destrucción de la sesión.
- Por qué: mantener coherencia con la configuración de sesión y la invalidación de `/session`. La base ya destruía la sesión y usaba la ruta `/`; la ausencia de otros atributos no demuestra por sí sola un fallo de borrado en el navegador ni una sesión reutilizable.
- Revisión de VelaElDios: se mantiene el acceso directo a la cookie porque el middleware de sesión precede al router; un guard solo en esa lectura no cubriría la ausencia del middleware. El helper y la constante compartida son una mejora razonable de mantenimiento, pero quedan fuera del arreglo. Una eventual extracción debe evitar importar `app.js` desde el router, lo que crearía una dependencia circular.
- Estado: integrado en `main` mediante el [merge `93b0f7d`](https://github.com/AdrianMompo/macrolog-sprint1/commit/93b0f7d6c1c640928e0f10ff308302698175f83b), tras la aprobación de VelaElDios y el [CI del HEAD](https://github.com/AdrianMompo/macrolog-sprint1/actions/runs/48353994978) satisfactorio. [Respuesta del mantenedor](https://github.com/AdrianMompo/macrolog-sprint1/pull/22#issuecomment-7580951250).

## D-15 · README reproducible y configuración privada

- Qué: aceptar la [issue #14 de Rizzzoos](https://github.com/AdrianMompo/macrolog-sprint1/issues/14) y documentar URL, tecnologías, capas, instalación, variables, arranque y pruebas en el [README](../README.md).
- Por qué: el README anterior no permitía preparar el entorno. En particular, el arranque normal exige PostgreSQL con TLS y no utiliza los repositorios en memoria de las pruebas. La configuración de correo se distingue del modo local sin envíos.
- Revisión de Luis-Lorenzo en #23: propone añadir `sslmode=require`. Se conserva la URL sin ese parámetro y se explica su precedencia. Con `pg` 8.23.1 y `pg-connection-string` 2.14.1 se comprobó sin conectar a una base que el parámetro sustituye el objeto SSL del pool y cambia la validación del certificado. TLS ya está activado en `src/config/database.js`.
- Estado: documentación revisada en #23, preparada para integrar tras CI. La comprobación de opciones del cliente no acredita una conexión PostgreSQL nueva.

## D-16 · Aviso no bloqueante de coherencia nutricional

- Aportación: [issue #17 de Samuuell18](https://github.com/AdrianMompo/macrolog-sprint1/issues/17). Propone comparar calorías y proteínas y ofrece tanto rechazo en servidor como aviso en el cliente.
- Evidencia: `MealService` valida los campos por separado y admite PATCH parcial. La aceptación de 100 kcal con 50 g de proteína se comprobó en memoria, tanto en creación como en actualización parcial. Esto acredita la ausencia de comparación cruzada, pero no demuestra incumplimiento de un requisito acordado.
- Decisión comunicada en [la respuesta a la issue](https://github.com/AdrianMompo/macrolog-sprint1/issues/17#issuecomment-7581317293): preferir un aviso informativo en el formulario que permita guardar. No se adopta un rechazo HTTP 400 ni un umbral rígido, porque los valores nutricionales pueden estar redondeados. Antes de implementar habría que acordar un margen con ejemplos y comparar los valores efectivos al editar, también cuando el PATCH solo incluya uno de los campos.
- Estado: mejora futura, sin cambio de API ni compromiso de implementación o fecha.

## D-17 · Objetivos semanales como propuesta abierta

- Qué: [responder a JoseManuelR2 en Discussion #16](https://github.com/AdrianMompo/macrolog-sprint1/discussions/16#discussioncomment-20285225). Un resumen semanal encaja como ampliación del seguimiento diario.
- Por qué: antes de implementar barras hace falta distinguir suma semanal y media diaria, definir el intervalo y tratar los días sin registros sin interpretarlos como consumo cero. Si la barra se limita visualmente, debe conservarse el total real mostrado.
- Estado: conversación abierta; se pregunta qué comparación sería más útil. No se han acordado nuevas funcionalidades ni fechas.
