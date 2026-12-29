# MacroLog

Aplicación web de seguimiento nutricional que permite registrar las comidas de cada día y consultar, de forma sencilla, las calorías y proteínas consumidas. Incluye cuentas de usuario, sesiones, gestión de comidas, administración y persistencia en PostgreSQL.

**Aplicación desplegada:** https://macrolog-sprint1.onrender.com/ · [Estado del servicio](https://macrolog-sprint1.onrender.com/api/health).

![CI](https://github.com/AdrianMompo/macrolog-sprint1/actions/workflows/ci.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)

---

## Índice

- [Descripción](#descripción)
- [Funcionalidades](#funcionalidades)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [API REST](#api-rest)
- [Modelo de datos y validaciones](#modelo-de-datos-y-validaciones)
- [Seguridad](#seguridad)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Configuración](#configuración)
- [Pruebas automatizadas](#pruebas-automatizadas)
- [Integración continua y despliegue](#integración-continua-y-despliegue)
- [Documentación adicional](#documentación-adicional)

## Descripción

MacroLog centraliza el registro manual de comidas y el seguimiento diario de dos valores nutricionales: **calorías** y **proteínas**. Cada usuario dispone de su propio espacio de trabajo, desde el que puede consultar un día concreto, añadir comidas y mantener actualizado su historial.

La aplicación está organizada en capas para separar la interfaz, la comunicación HTTP, las reglas de negocio y el acceso a datos. El backend está desarrollado con Node.js y Express, y utiliza PostgreSQL para almacenar usuarios, comidas y sesiones.

El objetivo es ofrecer una base sencilla y extensible: el usuario introduce los datos nutricionales de cada comida y MacroLog calcula los totales del día seleccionado. No depende de una base de datos externa de alimentos ni estima automáticamente los nutrientes.

## Funcionalidades

### Seguimiento nutricional

- **Registro de comidas:** nombre, calorías, gramos de proteína y fecha de consumo.
- **Resumen diario:** suma de calorías, suma de proteínas y número de comidas registradas para la fecha seleccionada.
- **Consulta por fecha:** permite navegar por distintos días y consultar únicamente las comidas de esa fecha.
- **Edición:** permite modificar los datos de una comida ya registrada, incluida su fecha.
- **Eliminación:** permite borrar una comida con confirmación previa.
- **Validación de datos:** comprueba los campos antes de guardar y vuelve a consultar el listado después de cada modificación.

En paneles estrechos, cada comida muestra sus nutrientes y acciones en varias líneas. Con teclado, al crear una comida el foco vuelve al nombre. Al guardar o cancelar una edición vuelve a la fila correspondiente. Tras borrar, pasa a la fila siguiente, a la anterior si era la última o al formulario si el día queda vacío. Si falla la recarga, «Reintentar carga» conserva ese destino. Si el usuario ha desplazado el foco a otro control durante la espera, se respeta su elección.

### Cuentas y sesiones

- Registro con correo electrónico y contraseña.
- Inicio y cierre de sesión.
- Acceso opcional con Google mediante OAuth 2.0 y OpenID Connect (RF-04).
- Consulta del estado de la sesión actual.
- Contraseñas almacenadas mediante hash con bcrypt.
- Sesiones persistidas en PostgreSQL.
- Estados de cuenta diferenciados: pendiente, activa y eliminada.
- Los formularios asocian los errores de registro al campo que requiere corrección. Si falla el acceso por credenciales incorrectas, el aviso sigue siendo genérico y el foco vuelve a la contraseña salvo que el usuario haya navegado a otro control. Los avisos de solicitudes anteriores se descartan al editar los datos o iniciar otra acción. Si falla la conexión y se pierde el foco, se recupera el botón para reintentar.

### Confirmación de correo

El proyecto incorpora un flujo de confirmación de cuenta mediante **Brevo**, activable mediante configuración:

- Cuando está habilitado, el registro crea una cuenta pendiente y envía un enlace de confirmación.
- Tras el registro, la interfaz usa `user.status` de la respuesta de `POST /api/auth/register`. Si es `active`, invita a iniciar sesión. Si es `pending`, indica que hay que revisar el correo y muestra el reenvío. El parámetro `registered` solo controla el aviso y no autentica al usuario.
- Los enlaces utilizan tokens aleatorios de un solo uso, almacenados como hash y con caducidad de 24 horas.
- Se pueden solicitar nuevos enlaces mediante un endpoint específico, protegido frente a solicitudes excesivas.
- Si se abre otro enlace en la misma pestaña de confirmación, la página procesa el nuevo fragmento, lo retira de la URL y solo muestra el resultado del último intento.
- En desarrollo se puede desactivar explícitamente la confirmación; en producción la configuración exige tenerla activada.

### Administración de usuarios

- Listado de las cuentas registradas.
- Consulta del estado de una cuenta.
- Eliminación de cuentas por parte de un administrador.
- Cada usuario también puede solicitar la eliminación de su propia cuenta.
- Creación opcional del administrador inicial mediante variables de entorno.

La baja de una cuenta se registra mediante una marca de eliminación (`deleted_at`), en lugar de borrar físicamente el registro del usuario.

## Tecnologías

| Tecnología | Uso en el proyecto |
|---|---|
| **Node.js 22** | Entorno de ejecución del backend. |
| **Express 5** | Servidor HTTP y definición de la API REST. |
| **JavaScript ES Modules** | Módulos del servidor y del cliente. |
| **HTML5 + CSS3 + JavaScript** | Interfaz web sin framework frontend. |
| **PostgreSQL** | Persistencia de usuarios, comidas y sesiones. |
| **node-postgres (pg)** | Conexión y consultas parametrizadas a PostgreSQL. |
| **express-session** | Gestión de sesiones de usuario. |
| **connect-pg-simple** | Almacenamiento de sesiones en PostgreSQL. |
| **openid-client** | Autorización con PKCE y validación de la identidad de Google. |
| **bcryptjs** | Hash y verificación de contraseñas. |
| **Brevo API** | Envío de correos de confirmación cuando está habilitado. |
| **Helmet** | Cabeceras HTTP de seguridad. |
| **Morgan** | Registro de peticiones HTTP. |
| **Vitest + Supertest** | Pruebas automatizadas de servicios y endpoints HTTP. |
| **GitHub Actions** | Integración continua. |
| **Render** | Configuración versionada para el despliegue del servicio web. |

## Arquitectura

MacroLog sigue una **arquitectura por capas**. Cada parte tiene una responsabilidad concreta y se comunica con la siguiente a través de interfaces definidas.

```mermaid
flowchart TD
    Browser["Navegador"]
    Frontend["Frontend<br/>HTML · CSS · JavaScript"]
    API["API REST<br/>Express"]
    Middleware["Middlewares<br/>sesión · autenticación · errores"]
    Services["Servicios<br/>reglas de negocio y validaciones"]
    Repositories["Repositorios<br/>acceso a datos"]
    Database[("PostgreSQL")]
    Brevo["Brevo API<br/>confirmación de correo"]

    Browser --> Frontend
    Frontend -->|"HTTP / JSON"| API
    API --> Middleware
    Middleware -->|"sesiones"| Database
    API --> Services
    Services --> Repositories
    Repositories --> Database
    Services -.->|"envío de confirmaciones"| Brevo
```

### Responsabilidades de cada capa

- **Presentación — `public/`:** contiene las páginas HTML, los estilos y los módulos JavaScript que gestionan la interfaz. El dashboard muestra el resumen nutricional y el listado de comidas.
- **Comunicación — `public/js/apiClient.js`:** centraliza las peticiones HTTP del navegador. Los módulos de interfaz utilizan este cliente en lugar de realizar llamadas dispersas a la API.
- **API — `src/api/`:** define las rutas REST, recibe las peticiones y delega las operaciones en los servicios.
- **Middlewares — `src/middleware/`:** gestionan la autenticación, el tratamiento de errores y la limitación de solicitudes de reenvío de confirmaciones.
- **Lógica de negocio — `src/services/`:** aplica las reglas de usuarios, comidas y confirmación de correo, además de validar los datos.
- **Acceso a datos — `src/repositories/`:** encapsula las operaciones de persistencia. La aplicación utiliza repositorios PostgreSQL y dispone de implementaciones en memoria para pruebas.
- **Configuración — `src/config/`:** crea la conexión a la base de datos, inicializa el esquema y compone las dependencias de la aplicación.

La composición de dependencias permite que los servicios reciban sus repositorios sin depender directamente de la implementación concreta de persistencia. De este modo, la lógica puede probarse con repositorios en memoria y la ejecución normal utilizar PostgreSQL.

## Estructura del proyecto

```text
macrolog-sprint1/
├── public/                         # Frontend
│   ├── index.html                  # Página de inicio
│   ├── register.html               # Registro
│   ├── login.html                  # Inicio de sesión
│   ├── confirm.html                # Confirmación de cuenta
│   ├── dashboard.html              # Panel nutricional
│   ├── admin.html                  # Administración de usuarios
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── apiClient.js             # Cliente HTTP centralizado
│       ├── dashboard.js             # Comidas y resumen diario
│       ├── admin.js                 # Gestión de usuarios
│       ├── register.js
│       ├── login.js
│       ├── confirm.js
│       ├── home.js
│       └── session.js
├── src/
│   ├── api/                         # Rutas REST
│   ├── config/                      # Base de datos y dependencias
│   ├── middleware/                  # Autenticación, errores y rate limit
│   ├── repositories/                # PostgreSQL y memoria
│   ├── services/                    # Lógica de negocio
│   │   └── emailTemplates/           # Plantillas de correo
│   ├── utils/                       # Errores, email, UUID y logging
│   ├── app.js                       # Composición de Express
│   └── server.js                    # Punto de entrada
├── tests/                           # Pruebas automatizadas
├── docs/
│   ├── decisiones.md                # Registro de decisiones técnicas
│   └── sprint-3.md                  # Revisiones e integraciones del Sprint 3
├── scripts/                         # Scripts auxiliares de verificación
├── .github/workflows/ci.yml         # Workflow de integración continua
├── .env.example                     # Plantilla de configuración
├── render.yaml                      # Configuración de despliegue
├── package.json
└── README.md
```

## API REST

La API utiliza JSON y está organizada bajo el prefijo `/api`.

### Estado del servicio

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/health` | Público | Devuelve el estado y la versión del servicio. |

### Autenticación y sesiones

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/auth/register` | Público | Registra una cuenta. |
| POST | `/api/auth/confirm` | Público | Confirma una cuenta mediante el token recibido por correo. |
| POST | `/api/auth/resend-confirmation` | Público | Solicita el reenvío del enlace de confirmación. |
| GET | `/api/auth/providers` | Público | Indica si Google está habilitado. |
| GET | `/api/auth/google` | Público, si está habilitado | Inicia la autorización. |
| GET | `/api/auth/google/callback` | Retorno de Google | Valida la identidad y abre la sesión o vuelve al formulario. |
| POST | `/api/auth/login` | Público | Comprueba las credenciales e inicia la sesión. |
| GET | `/api/auth/session` | Público | Devuelve si existe una sesión autenticada y los datos públicos del usuario. |
| POST | `/api/auth/logout` | Público (si existe una sesión) | Destruye la sesión actual y elimina la cookie. |

La confirmación de cuenta depende de `REQUIRE_EMAIL_CONFIRMATION`. Si está desactivada, el registro activa directamente la cuenta; si está activada, la cuenta debe confirmarse antes de iniciar sesión.

El panel y Administración envían `X-Expected-User-Id` con la cuenta que abrió la página. Si otra pestaña cambia de cuenta, las peticiones a comidas, usuarios o cierre de sesión reciben `409 SESSION_ACCOUNT_CHANGED` antes de ejecutar la operación. La página vuelve al inicio con un aviso. La cabecera es opcional por compatibilidad y nunca concede permisos. La identidad y el rol se siguen comprobando en el servidor.

El cierre de sesión permanece deshabilitado hasta verificar la cuenta de la página. Si el navegador conserva el panel o Administración en la caché de navegación, la página oculta su contenido al salir y vuelve a cargar la sesión al restaurarse.

### Usuarios

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/users` | Administrador | Lista las cuentas registradas. |
| GET | `/api/users/:id/active` | Administrador | Comprueba si una cuenta está activa. |
| DELETE | `/api/users/:id` | Administrador o propietario | Da de baja la cuenta indicada. |

En Administración, cada botón de comprobación y baja incluye el correo de su fila en el nombre accesible. Si la sesión cambia en otra pestaña, la siguiente petición que reciba un 401 o 403 retira la lista y los datos de la cabecera. Un 401 lleva al inicio de sesión y un 403 al panel de usuario.

Al dar de baja desde Administración, el cliente envía `X-Expected-Admin-Id` con el identificador de quien abrió el listado. El servidor exige que la sesión siga siendo de ese administrador. La cabecera solo restringe la operación y nunca concede permisos. Sin ella se conserva el contrato de baja propia o por administrador. El listado descarta resultados anteriores a su última actualización para evitar mostrar como activa una cuenta recién eliminada.

### Comidas

Todas las rutas de comidas requieren una sesión autenticada.

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/meals?date=YYYY-MM-DD` | Usuario autenticado | Devuelve las comidas del usuario y sus totales diarios. |
| POST | `/api/meals` | Usuario autenticado | Registra una comida. |
| PATCH | `/api/meals/:id` | Usuario autenticado | Modifica una comida propia. |
| DELETE | `/api/meals/:id` | Usuario autenticado | Elimina una comida propia. |

La consulta conserva el array `meals` y añade `totals`. El servicio calcula las calorías y las proteínas sobre el mismo listado, sumando las proteínas en centésimas de gramo. Los totales son números salvo cuando las calorías o las centésimas superan el rango entero seguro de JavaScript o la conversión a gramos pierde precisión. En ese caso solo el campo afectado se devuelve como cadena decimal exacta (por ejemplo, `"80000000000000.01"`). El panel formatea ambos tipos directamente con `Intl.NumberFormat`. Para un día sin comidas la respuesta es:

```json
{ "meals": [], "totals": { "calories": 0, "proteinGrams": 0 } }
```

Ejemplo del cuerpo para crear una comida:

```json
{
  "name": "Desayuno",
  "calories": 520,
  "proteinGrams": 32.5,
  "mealDate": "2026-12-10"
}
```

## Modelo de datos y validaciones

La inicialización del backend crea las tablas necesarias en PostgreSQL si todavía no existen.

| Tabla | Responsabilidad |
|---|---|
| `users` | Cuentas, credenciales cifradas mediante hash, rol y estado. |
| `meals` | Comidas asociadas a un usuario, con calorías, proteínas y fecha. |
| `email_confirmation_tokens` | Hashes de los tokens de confirmación, caducidad y estado de uso. |
| `user_sessions` | Sesiones persistidas por `connect-pg-simple`. |

### Reglas principales de validación

- El nombre de una comida debe contener entre 1 y 100 caracteres.
- Las calorías deben ser un entero no negativo dentro del rango seguro de JavaScript.
- Las proteínas deben ser un número no negativo con un máximo de dos decimales.
- La fecha debe existir realmente y utilizar el formato `YYYY-MM-DD`.
- Los identificadores de usuarios y comidas se validan como UUID.
- Las operaciones sobre comidas se realizan siempre dentro del ámbito del usuario propietario.

Los totales diarios se calculan a partir de las comidas devueltas para la fecha seleccionada. La interfaz muestra las calorías acumuladas, las proteínas acumuladas y el número de registros.

## Seguridad

La aplicación incorpora varias medidas para proteger las cuentas y separar los datos de cada usuario:

- **Contraseñas:** se almacenan mediante hashes generados con bcrypt; nunca se devuelve el hash en las respuestas públicas.
- **Sesiones:** se gestionan en el servidor y se persisten en PostgreSQL. La cookie utiliza `httpOnly`, `sameSite: lax` y `secure` en producción.
- **Regeneración de sesión:** el identificador de sesión se regenera al iniciar sesión.
- **Autorización:** las operaciones administrativas requieren el rol `admin`; las operaciones sobre comidas comprueban la identidad del propietario.
- **Aislamiento de datos:** las consultas de comidas filtran por usuario e identificador, también al editar o eliminar.
- **Validación:** se comprueban los datos de entrada y los UUID antes de ejecutar operaciones.
- **Confirmación de correo:** los tokens originales no se almacenan; se conserva su hash SHA-256. Los enlaces caducan a las 24 horas y solo pueden utilizarse una vez.
- **Limitación de solicitudes:** el reenvío de confirmaciones está protegido mediante límites de frecuencia.
- **Cabeceras HTTP:** Helmet añade cabeceras de seguridad.
- **Consultas SQL:** el acceso a PostgreSQL utiliza parámetros en las consultas.

## Instalación y ejecución local

### Requisitos

- Node.js **22.x** (la configuración de Render fija la versión 22.16.0).
- npm.
- Una instancia de PostgreSQL de desarrollo que acepte conexiones TLS. El pool de la aplicación utiliza SSL (`src/config/database.js`).

### 1. Clonar el repositorio

```bash
git clone https://github.com/AdrianMompo/macrolog-sprint1.git
cd macrolog-sprint1
```

### 2. Instalar dependencias

```bash
npm ci
```

### 3. Crear la base de datos

Crea una base de datos PostgreSQL para el proyecto. Por ejemplo:

```bash
createdb macrolog
```

La aplicación crea las tablas necesarias al arrancar. La base de datos debe existir previamente y el usuario de conexión debe tener permisos para crear las tablas e índices. El comando `createdb` solo crea la base: si tu servidor local no acepta TLS, necesitas habilitarlo en ese servidor o utilizar una base de desarrollo compatible con TLS, separada de producción.

### 4. Configurar las variables de entorno

Copia la plantilla:

```bash
cp .env.example .env
```

Edita `.env` y configura, como mínimo, `DATABASE_URL` y `SESSION_SECRET`. Para desarrollo local puedes comenzar con la confirmación de correo desactivada:

```env
NODE_ENV=development
PORT=3000
SESSION_SECRET=una-clave-larga-y-aleatoria
DATABASE_URL=postgresql://usuario:clave@servidor-con-tls:5432/macrolog
REQUIRE_EMAIL_CONFIRMATION=false
```

La aplicación ya activa TLS mediante el objeto `ssl` de `src/config/database.js`. El ejemplo deja esa configuración en el pool. Añadir `sslmode` a la URL hace que `node-postgres` sustituya ese objeto y puede cambiar la validación del certificado; cualquier ajuste de certificados debe coordinarse con la configuración del proveedor.

No reutilices literalmente el secreto de ejemplo en un entorno real.

### 5. Arrancar la aplicación

Modo desarrollo, con reinicio al detectar cambios:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

Abre [http://localhost:3000](http://localhost:3000).

## Configuración

Las variables disponibles se definen en `.env.example`.

| Variable | Obligatoria | Descripción |
|---|---|---|
| `NODE_ENV` | Recomendado | `development` o `production`. En producción debe establecerse como `production` y se exige confirmación de correo. |
| `PORT` | No | Puerto HTTP. Por defecto, `3000`. |
| `SESSION_SECRET` | Sí | Secreto utilizado para firmar las sesiones. |
| `DATABASE_URL` | Sí | Cadena de conexión a PostgreSQL. |
| `REQUIRE_EMAIL_CONFIRMATION` | Sí | Debe ser explícitamente `true` o `false`; en producción debe ser `true`. |
| `ADMIN_EMAIL` | No | Correo del administrador inicial. |
| `ADMIN_PASSWORD` | No | Contraseña del administrador inicial. Se deben configurar ambas variables para crearlo. |
| `BREVO_API_KEY` | Si se activa la confirmación | Clave de API de Brevo. |
| `BREVO_SENDER_EMAIL` | Si se activa la confirmación | Dirección remitente verificada en Brevo. |
| `BREVO_SENDER_NAME` | Si se activa la confirmación | Nombre del remitente; por ejemplo, `MacroLog`. |
| `APP_BASE_URL` | Con confirmación o Google | Origen de la aplicación para los enlaces y el retorno de OAuth. |
| `GOOGLE_CLIENT_ID` | Con Google | ID de cliente web. |
| `GOOGLE_CLIENT_SECRET` | Con Google | Secreto del cliente, solo en el servidor. |

Para generar un secreto de sesión aleatorio desde Node.js:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

### Activar el acceso con Google (RF-04)

Sin las dos credenciales de Google el acceso local sigue disponible. Si se configura solo una, el servidor rechaza la configuración. Para habilitar Google, crea un cliente web de [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), configura ambas variables y registra el retorno exacto de cada entorno.

- En desarrollo con `APP_BASE_URL=http://localhost:3000`, registra `http://localhost:3000/api/auth/google/callback`. Usa el mismo origen al entrar.
- En un entorno público usa el origen HTTPS sin rutas y añade `/api/auth/google/callback` al registrar el retorno. Por ejemplo, `https://app.example/api/auth/google/callback` es un marcador de posición.

El servidor solicita solo `openid email`. Guarda el estado, el verificador PKCE y el nonce en la sesión durante un intento válido por diez minutos. Si se inicia el acceso en varias pestañas, solo sigue vigente el último intento. Un retorno anterior no lo cancela. El servidor rechaza respuestas que incluyan a la vez un código y un error. Comprueba la firma y las declaraciones del ID token. Tras el acceso regenera la sesión y descarta los tokens del proveedor. Evita registrar la consulta del callback también en el proxy.

Al inicializar PostgreSQL se añade la columna opcional y única `users.google_sub`. Las cuentas locales conservan el valor nulo. La primera entrada con correo verificado crea un usuario confirmado de rol `user`, sin contraseña local (`!` marca el acceso local deshabilitado). No envía correo de Brevo. Las siguientes entradas requieren el mismo identificador y correo. Se rechazan las bajas y las coincidencias con otras cuentas, incluidas las de administración. No hay vinculación automática.

Ejecuta `npm test -- tests/googleLogin.test.js` para probar con un emisor simulado y firmas locales. La comprobación con el proveedor real requiere un cliente configurado y una cuenta de prueba autorizada.

### Activar la confirmación de correo

En desarrollo, establece `REQUIRE_EMAIL_CONFIRMATION=true` y completa las variables de Brevo y `APP_BASE_URL`. En local se permite una URL HTTP con hostname `localhost`.

En producción deben configurarse:

- `NODE_ENV=production`
- `REQUIRE_EMAIL_CONFIRMATION=true`
- `DATABASE_URL`
- `SESSION_SECRET`
- `BREVO_API_KEY`
- `BREVO_SENDER_EMAIL`
- `BREVO_SENDER_NAME`
- `APP_BASE_URL` con una URL pública HTTPS

Las claves y contraseñas deben configurarse como variables o secretos del entorno de ejecución, nunca subirse al repositorio.

## Pruebas automatizadas

El proyecto utiliza **Vitest** para ejecutar la suite y **Supertest** para probar la API HTTP.

Ejecutar todas las pruebas:

```bash
npm test
```

La suite cubre, entre otros aspectos:

- Registro, autenticación, sesiones y autorización.
- Gestión y estado de usuarios.
- Servicios y plantillas de confirmación de correo.
- Integración del servicio de correo con Brevo mediante pruebas controladas.
- Validación de comidas y operaciones de creación, consulta, edición y eliminación.
- Aislamiento de comidas entre usuarios.
- Repositorios y dependencias.
- Endpoint de salud y limitación de solicitudes.

Para el aislamiento de las pruebas se utilizan repositorios en memoria y dobles de prueba. El seguimiento del Sprint 3 documenta una ejecución combinada de **515 pruebas superadas** al validar las integraciones descritas allí. Consulta [docs/sprint-3.md](docs/sprint-3.md) para ver los PR, las revisiones, las comprobaciones y el alcance de aquella validación.

## Integración continua y despliegue

### GitHub Actions

El workflow [ci.yml](.github/workflows/ci.yml) se ejecuta cuando:

- Se abre o actualiza un pull request dirigido a `main`.
- Se publica un cambio en la rama `main`.

El pipeline utiliza Node.js 22, instala las dependencias mediante `npm ci` y ejecuta `npm test`. La configuración de Render establece el despliegue automático después de superar las comprobaciones.

### Render

El repositorio incluye [render.yaml](render.yaml), que define un servicio web con:

- Runtime Node.js.
- Región de Frankfurt.
- Plan Free.
- Instalación mediante `npm ci`.
- Arranque mediante `npm start`.
- Health check en `/api/health`.
- Despliegue desde `main` cuando las comprobaciones pasan.

**Importante:** el archivo `render.yaml` configura el servicio web, pero no crea una base de datos PostgreSQL. Para desplegar la aplicación es necesario disponer de PostgreSQL y configurar en el entorno de Render todas las variables requeridas, incluidas las de base de datos, sesión y confirmación de correo. La URL pública dependerá de esa configuración.

## Documentación adicional

- [Decisiones técnicas](docs/decisiones.md): registro de decisiones de arquitectura e implementación.
- [Seguimiento del Sprint 3](docs/sprint-3.md): revisiones recibidas, respuestas, pruebas, integración de PR y comprobaciones realizadas.
- [Workflow de CI](.github/workflows/ci.yml): definición de la integración continua.
- [Plantilla de entorno](.env.example): variables de configuración disponibles.
- [Configuración de Render](render.yaml): definición del servicio de despliegue.

---

**MacroLog** · Registro nutricional diario de comidas, calorías y proteínas.
