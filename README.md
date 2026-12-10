# MacroLog

Aplicación SaaS para registrar comidas y consultar las calorías y proteínas de cada día. Incluye registro, confirmación por correo, inicio y cierre de sesión y administración de usuarios.

- [Aplicación desplegada en Render](https://macrolog-sprint1.onrender.com/).
- [Estado del servicio](https://macrolog-sprint1.onrender.com/api/health).
- [Repositorio](https://github.com/AdrianMompo/macrolog-sprint1).

La portada y el endpoint de salud respondieron con HTTP 200 el 10 de diciembre de 2026. Esto acredita disponibilidad en esa comprobación, sin identificar el commit desplegado ni verificar todos los flujos.

## Tecnologías y arquitectura

| Tecnología | Función en el proyecto |
| --- | --- |
| Node.js 22, JavaScript ES Modules y Express 5 | Ejecutan el servidor y organizan la API mediante routers y middleware. |
| HTML, CSS y JavaScript sin framework | Presentan los formularios y el dashboard; el cliente HTTP utiliza la API del mismo origen. |
| PostgreSQL y `pg` | Persisten usuarios, comidas y tokens; los repositorios encapsulan el SQL parametrizado. |
| `express-session` y `connect-pg-simple` | Mantienen sesiones en el servidor y las almacenan en PostgreSQL. |
| `bcryptjs` | Genera y comprueba los hashes de las contraseñas. |
| Brevo, mediante API REST | Envía los enlaces de confirmación cuando esta función está activada. |
| Vitest y Supertest | Comprueban servicios y comportamiento HTTP con dependencias de prueba. |
| GitHub Actions y Render | Declaran CI y alojamiento; la configuración versionada está en `.github/workflows/ci.yml` y `render.yaml`. |

Estas funciones explican la organización observable. Las motivaciones personales todavía pendientes de documentar se conservan en el [registro de decisiones](docs/decisiones.md).

```text
public/                  Presentación y controladores del navegador
public/js/apiClient.js   Comunicación HTTP con la API
src/api/                 Rutas y respuestas HTTP
src/services/            Validación, permisos y lógica de negocio
src/repositories/        Acceso a datos en PostgreSQL o memoria para pruebas
src/config/              Composición de dependencias e inicialización de tablas
src/middleware/          Sesión, errores y límites de reenvío
src/app.js               Construcción de Express por inyección de dependencias
src/server.js            Entorno, PostgreSQL, almacén de sesiones y arranque
tests/                   Pruebas automatizadas
```

El navegador llama a los routers, estos delegan en servicios y los servicios utilizan repositorios. Express sirve también `public/`; el navegador no accede directamente a PostgreSQL. Los repositorios en memoria se usan en las pruebas, pero el arranque normal necesita una base PostgreSQL.

## Instalación y configuración local

Requisitos: Git, Node.js 22 con npm y una base PostgreSQL de desarrollo que acepte conexiones TLS. El pool actual activa SSL; una instalación local sin TLS no basta. Usa una base vacía y separada de producción, con permisos para crear tablas e índices. El arranque inicializa el esquema, incluida la tabla de sesiones.

Desde PowerShell:

```powershell
git clone https://github.com/AdrianMompo/macrolog-sprint1.git
cd macrolog-sprint1
npm ci
Copy-Item .env.example .env
```

Completa `.env` antes de arrancar. La copia se hace una sola vez; conserva tu configuración en ejecuciones posteriores.

| Variable | Configuración |
| --- | --- |
| `NODE_ENV` | `development` para desarrollo local. |
| `PORT` | `3000` por defecto. |
| `SESSION_SECRET` | Secreto aleatorio propio; no lo publiques ni lo reutilices de producción. |
| `DATABASE_URL` | URL privada de la base PostgreSQL de desarrollo con TLS. |
| `REQUIRE_EMAIL_CONFIRMATION` | Debe ser explícita: `false` permite probar localmente sin enviar correos; `true` exige la configuración de Brevo. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Opcionales. Si se indican ambas y no existe ese correo, el arranque crea el administrador. Contraseña de al menos ocho caracteres. |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Necesarias con confirmación activada; remitente autorizado y nombre no vacío. |
| `APP_BASE_URL` | Necesaria con confirmación activada. URL pública HTTPS sin credenciales, query ni fragmento; en desarrollo también se admite HTTP con host `localhost`. |
| `NODE_VERSION` | Referencia para la versión de Node; escribirla en `.env` no instala ni cambia el ejecutable local. |

Puedes generar un secreto local con:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Guárdalo en `SESSION_SECRET` dentro de tu `.env`. Este archivo está excluido de Git. No copies credenciales a `.env.example`, issues o documentación. Para administrar, inicia sesión con la cuenta configurada en tu entorno y accede a `/admin.html`; las credenciales se facilitan por un canal privado.

En producción, `NODE_ENV=production` exige `REQUIRE_EMAIL_CONFIRMATION=true`, la configuración de correo y una URL HTTPS. La cookie usa `HttpOnly`, `SameSite=Lax` y `Secure` en producción. `render.yaml` no contiene toda la configuración privada del servicio: las variables necesarias deben establecerse en el proveedor.

## Ejecución

Con `.env` completado y PostgreSQL disponible:

```powershell
npm run dev
```

Abre `http://localhost:3000` o el puerto que hayas configurado. Este comando utiliza `node --watch` para reiniciar al cambiar archivos. Para arrancar sin vigilancia:

```powershell
npm start
```

Detén el proceso anterior con `Ctrl+C` antes de iniciar otro en el mismo puerto. No hay un paso de compilación del frontend.

## Pruebas

Después de `npm ci`, ejecuta la suite completa:

```powershell
npm test
```

Para limitar la ejecución a autenticación y al servicio de comidas:

```powershell
npm test -- tests/auth.api.test.js tests/meal.service.test.js
```

Las pruebas rutinarias no necesitan `.env`, PostgreSQL ni credenciales de Brevo. Utilizan memoria, dobles SQL y un emisor de correo de prueba; no acreditan integración con PostgreSQL real, entrega de correos ni navegación en producción. GitHub Actions ejecuta `npm ci` y `npm test` en PR hacia `main` y en push a `main`.

## Documentación y contribuciones

Consulta las [decisiones técnicas](docs/decisiones.md) y el [seguimiento del Sprint 3](docs/sprint-3.md). Antes de proponer un cambio, revisa las issues y los PR existentes. Trabaja en una rama, comprueba los cambios y abre un PR hacia `main` con el problema, la solución y las pruebas realizadas.
