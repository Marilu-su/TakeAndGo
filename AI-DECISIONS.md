# AI-DECISIONS.md V2 — Take&Go

Este documento registra decisiones relevantes donde una herramienta de Inteligencia Artificial haya influido en código, arquitectura, testing o documentación técnica.

No es necesario registrar interacciones triviales. El objetivo es mantener trazabilidad sobre las propuestas realizadas por IA y su posterior validación humana.

---

## Plantilla

### YYYY-MM-DD — [Título de la decisión]

**TDD / Issue:**  
**Autor humano:**  
**Herramienta/modelo:**  
**Prompt / instrucción utilizada:**  

#### Problema

Describir qué se necesitaba resolver.

#### Contexto dado a la IA

Resumir archivos, reglas, restricciones y antecedentes utilizados.

No incluir secretos, credenciales, tokens ni información sensible.

#### Propuesta de la IA

Resumir qué solución, cambio o enfoque sugirió o generó la IA.

#### Validación humana

Indicar qué revisó el integrante o el equipo, documentación consultada y verificaciones realizadas.

#### Correcciones o cambios hechos por el equipo

Registrar qué partes de la propuesta se modificaron, descartaron o ajustaron y por qué.

---

## Decisiones

### 2026-09-24 — Estrategia Git y flujo de Pull Requests para Checkpoint 1

**TDD / Issue:** CHK1-02 — Definir estrategia de repositorio y ramas  
**Autor humano:** Suarez Luana  
**Herramienta/modelo:** ChatGPT — GPT-5.6 Sol  
**Prompt / instrucción utilizada:** Guiar paso a paso la creación del repositorio y definir una estrategia Git apropiada para el trabajo de cuatro integrantes en Take&Go.

#### Problema

Era necesario definir una estrategia de trabajo Git que permitiera desarrollar Take&Go en paralelo entre cuatro integrantes, mantener trazabilidad individual y cumplir con los requisitos de ingeniería establecidos para el Checkpoint 1.

#### Contexto dado a la IA

Se consideraron:

- la consigna oficial del Trabajo Práctico Integrador;
- la necesidad de conservar historial individual de Git;
- el uso obligatorio de Pull Requests cruzados;
- el trabajo paralelo entre cuatro integrantes;
- la necesidad de mantener una rama estable y una rama de integración;
- la utilización de GitHub Projects;
- el desarrollo incremental de Take&Go.

#### Propuesta de la IA

Se propuso utilizar:

- `main` como rama estable;
- `develop` como rama de integración;
- ramas independientes por tarea, utilizando prefijos como `feature/`, `docs/` y `fix/`;
- Pull Requests hacia `develop`;
- protección de `main` y `develop`;
- una aprobación obligatoria de otro integrante antes de realizar el merge;
- eliminación de la rama de trabajo después de su integración;
- Conventional Commits para mantener un historial claro.

#### Validación humana

La estrategia fue revisada durante la configuración real del repositorio.

Se verificó:

- creación y publicación de `main` y `develop`;
- creación de ramas independientes;
- funcionamiento del acceso mediante SSH;
- creación de Pull Requests hacia `develop`;
- configuración de reglas de protección de ramas;
- creación de un GitHub Project para el Checkpoint 1.

#### Correcciones o cambios hechos por el equipo

Durante la validación humana se realizaron los siguientes ajustes:

- se decidió utilizar mensajes de commit con descripción en español;
- se descartó asignar un revisor fijo a cada integrante;
- se estableció que cualquier integrante distinto del autor puede aprobar una Pull Request;
- se definió una aprobación mínima obligatoria;
- GitHub Actions y los status checks obligatorios se configurarán cuando existan frontend y backend mínimos sobre los cuales ejecutar validaciones reales.

---

### 2026-09-26 — Inicialización del frontend y consumo del health check

**TDD / Issue:** #10 — Inicializar frontend  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Guiar paso a paso la inicialización del frontend de Take&Go en `apps/web` con Next.js y TypeScript, y la implementación de una página que consulte `GET /health` del backend según el contrato de integración del Checkpoint 1.

#### Problema

Era necesario crear la base del frontend y demostrar la comunicación frontend → backend requerida por el Checkpoint 1, sin depender de que el backend estuviera terminado.

#### Contexto dado a la IA

Se consideraron:

- la consigna oficial del Trabajo Práctico Integrador;
- el One-Pager de Take&Go;
- la división de tareas del Checkpoint 1;
- `docs/architecture/CHK1-INTEGRATION-CONTRACT.md`;
- la convención de ramas y Conventional Commits.

#### Propuesta de la IA

Se propuso:

- inicializar el proyecto con `create-next-app` (TypeScript, ESLint, App Router, Tailwind, carpeta `src`);
- obtener la URL del backend desde `NEXT_PUBLIC_API_URL`, con un `.env.example` versionado;
- separar la consulta al backend en `src/lib/health.ts`, con timeout de 5 segundos y mensajes de error diferenciados;
- implementar la consulta desde el navegador, para validar la comunicación real frontend → backend;
- contemplar un campo opcional `database` en la respuesta de `/health`;


#### Validación humana

Se verificó:

- ejecución local con `npm run dev`;
- estado de error sin backend disponible;
- estado operativo mediante un servidor mock local de `/health`, ubicado fuera del repositorio;
- bloqueo de la solicitud por el navegador al quitar el encabezado CORS del mock;
- que `.env.local` no quedara versionado;
- ejecución exitosa de `npm run lint` y `npm run build`.

#### Correcciones o cambios hechos por el equipo

- La IA sugirió inicialmente mensajes de commit en inglés; se corrigieron a español para respetar la convención definida por el equipo.
- Se decidió conservar los archivos `AGENTS.md` y `CLAUDE.md` generados por Next.js en `apps/web`, ya que son regenerados por la herramienta.
- Se sugirió en la revisión del contrato de integración (PR #24) documentar la configuración de CORS y agregar el estado de la base de datos al health check.

---

### 2026-09-26 — Despliegue del frontend en Vercel

**TDD / Issue:** #14 — Desplegar frontend  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Despliegue del frontend de `apps/web` en Vercel.

#### Problema

Era necesario desplegar el frontend para el Checkpoint 1. La integración de Vercel con GitHub no permitía importar el repositorio, ya que pertenece a la cuenta de otra integrante y la app de Vercel solo tenía acceso a los repositorios propios.

#### Contexto dado a la IA

- contrato de integración del Checkpoint 1;
- estructura del monorepo con el frontend en `apps/web`.

#### Propuesta de la IA

- desplegar mediante la CLI de Vercel desde `apps/web`, sin depender de la integración con GitHub;
- no conectar el repositorio a Vercel durante la configuración, por falta de permisos sobre la cuenta dueña del repositorio;
- configurar `NEXT_PUBLIC_API_URL` desde el panel de Vercel y no desde archivos locales;
- dejar el despliegue automático para una etapa posterior mediante GitHub Actions.

#### Validación humana

Se verificó:

- que el proyecto quedó publicado en https://take-and-go-web.vercel.app;
- que el sitio muestra el estado de error esperado al no tener configurada la URL del backend, lo que confirma que `.env.local` no fue incluido en el despliegue;
- que la carpeta `.vercel` generada por la CLI quedó excluida de Git.

#### Correcciones o cambios hechos por el equipo

- El despliegue automático queda pendiente de coordinación con la integrante responsable de CI/CD.

### 2026-09-27 — Definición de Arquitectura Cloud y ADR-0001

**TDD / Issue:** Checkpoint 1 - Infraestructura y Arquitectura Cloud (Issues #2, #18, #19, #31)  
**Autor humano:** Romero Olmo Macarena  
**Herramienta/modelo:** Asistente de IA (Compañero colaborativo guiado)  
**Prompt / instrucción utilizada:** Guiar paso a paso la creación del ADR-0001 y el diagrama de infraestructura Cloud en formato Mermaid cumpliendo con el Checkpoint 1.

#### Problema

Era necesario definir, formalizar y documentar la arquitectura cloud-native del sistema Take&Go exigida para el Checkpoint 1, asegurando la trazabilidad de las decisiones de infraestructura (Node.js, TypeScript, PostgreSQL gestionado y Prisma ORM bajo arquitectura hexagonal).

#### Contexto dado a la IA

- Fuentes de verdad oficiales: `TAKEANDGO_MASTER_V2_0.md` (Sección 9 y 10), el One-Pager del proyecto y las reglas de higiene de ingeniería (`AGENTS.md`).
- Restricción estricta: Operar bajo un flujo iterativo y pausado ("regla de oro"), sin inventar reglas de negocio ni saltarse validaciones técnicas.

#### Propuesta de la IA

- Estructuración de la especificación técnica para el archivo `docs/architecture/ADR-0001-cloud-stack.md`.
- Generación de la especificación visual de la infraestructura en código Mermaid para el archivo `docs/diagrams/cloud-architecture.md`, separando la capa de cliente (PaaS), CDN, cómputo (API modular), IA (MenIA y CocIA) y persistencia gestionada.

#### Validación humana

- Revisión y validación de los componentes arquitectónicos frente a los requerimientos funcionales del MVP (transacciones ACID de todo o nada para stock y puntos).
- Ejecución manual de los commits siguiendo estrictamente el estándar de Conventional Commits (`docs(architecture): ...` y `docs(diagrams): ...`) y apertura del Pull Request hacia `develop`.

#### Correcciones o cambios hechos por el equipo

- Se realizaron ajustes de formato en el código Mermaid del diagrama para garantizar su correcta visualización y se mantuvieron los mensajes de commit en ingles.

---

### 2026-10-07 — Configuración de PostgreSQL y Prisma

**TDD / Issue:** C2-07 — Configurar PostgreSQL + Prisma  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Dudas en onfiguración de PostgreSQL y Prisma en `apps/api`

#### Problema

Era necesario incorporar la capa de base de datos compartida del backend: conexión a PostgreSQL, Prisma, cliente único, migraciones, seed y verificación de la conexión.

#### Contexto dado a la IA

- definición de alcance de C2-07 acordada por el equipo;
- documentación oficial de Prisma ORM 7, consultada durante la sesión.

#### Propuesta de la IA

- Utilizar Prisma ORM 7 en lugar de Prisma 8, por ser la versión estable con documentación y ecosistema más maduros, frente a una versión 8 recién publicada con cambios de paradigma.
- Utilizar Neon como PostgreSQL gestionado para desarrollo, con una base por integrante y estructura compartida mediante migraciones.
- Corregir el orden de carga de variables de entorno en `index.ts`.
- Diferir la primera migración a C2-06, ya que C2-07 no incluye modelos de negocio.

#### Validación humana

Se verificó:

- versión 7.10.0 de `prisma` y `@prisma/client`;
- conexión a Neon mediante `prisma migrate status`;
- que `.env` y `src/generated` no se versionan;
- ejecución exitosa de `npm run typecheck` y de los tests;
- `GET /health` con `database: "ok"` usando la base real;
- integración local Frontend → Backend → PostgreSQL desde la página del frontend;
- ejecución de `npm run db:seed`.

#### Correcciones o cambios hechos por el equipo

- `prisma init` generó carpetas de skills para asistentes de IA (`.agents`, `.claude`, `.windsurf`) y `skills-lock.json`; se eliminaron por no formar parte de la tarea.
- Se reemplazó la conexión con pooler de Neon por la conexión directa, requerida por las migraciones.
- Se detectó que `.env.example` quedaba ignorado por una regla `.env*`; se agregó la excepción `!.env.example` en `apps/api/.gitignore`.
- El equipo definió que la primera migración y el seed con datos se incorporen en C2-06.

---

### 2026-10-07 — Organización y buffets (TDD-0003)

**TDD / Issue:** C2-06 — Implementar Organization y Buffet 
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Preguntas sobre la implementación de Organization y Store en etapas, con arquitectura hexagonal y tests en cada etapa.

#### Problema

Implementar el organizaciones y buffets sin que exista todavía la autenticación, sin dejar afuera las reglas de autorización.

#### Propuesta de la IA

- Estructura por módulo: `src/modules/organization/{domain,application,infrastructure}`, con `src/shared` para errores de dominio y el `Actor`.
- Unicidad del código garantizada por la constraint de la base (P2002 → `STORE_CODE_ALREADY_EXISTS`), para cubrir pedidos concurrentes.
- `GetStoreConfiguration` como contrato interno entre módulos, sin control de permisos de usuario.
- Traducción centralizada de errores de dominio a códigos HTTP.
- Resolver de actor inyectable que, hasta TDD-0001, no identifica usuarios (`401`).


#### Validación humana

Se verificó:

- migración desde base vacía (`prisma migrate reset`) y seed idempotente ejecutado dos veces;
- 37 tests (dominio, casos de uso, HTTP e integración con PostgreSQL);
- `401` del endpoint sin autenticación mediante una request manual.

#### Correcciones o cambios hechos por el equipo

- La IA propuso inicialmente implementar los endpoints sin control de permisos y dejar el RBAC pendiente. El equipo lo rechazó porque contradice lo planificado, y definió separar autenticación de autorización (implementada y testeada ahora mediante un `Actor`).
- Se decidió normalizar el código de buffet a mayúsculas, ya que el master no define si distingue mayúsculas y minúsculas; queda a validar con C2-04 (asociación por código).
- Los códigos de error `INVALID_STORE_CODE`, `INVALID_STORE_NAME`, `INVALID_REQUEST`, `ORGANIZATION_NOT_FOUND` y `STORE_NOT_FOUND` se nombraron siguiendo el estilo de los existentes.
- Solo se expuso por HTTP la creación de buffets; los casos de uso de baja y configuración de anticipación quedan implementados y testeados, pendientes de exponer.
- Se reemplazó `sslmode=require` por `sslmode=verify-full` a partir de un aviso de seguridad de `pg`.

---

### 2026-10-09 — Customer y persistencia

**TDD / Issue:** C2-03 — Customer + persistencia  
**Autor humano:** Suarez Luana  
**Herramienta/modelo:** ChatGPT — GPT-5.6 Sol  
**Prompt / instrucción utilizada:** Asistir en las decisiones de diseño para implementar Customer y su persistencia respetando la arquitectura y el alcance definido para C2-03.

#### Problema

Era necesario definir cómo incorporar Customer al backend sin mezclar responsabilidades correspondientes a autenticación o a la asociación Customer-Buffet.

#### Contexto dado a la IA

Se consideraron:

- la arquitectura modular existente `domain / application / infrastructure`;
- el módulo `organization` de C2-06 como referencia;
- PostgreSQL + Prisma ya configurados en C2-07;
- la separación de alcance entre C2-03, C2-04 y TDD-0001.

#### Propuesta de la IA

Se propusieron las siguientes decisiones:

- modelar `Customer` inicialmente con `id`, `name` y `email`;
- mantener contraseña y demás datos de autenticación fuera del dominio Customer hasta implementar TDD-0001;
- mantener la relación Customer-Buffet fuera de C2-03 y resolverla en C2-04;
- normalizar el email antes de persistirlo y garantizar su unicidad mediante una constraint de PostgreSQL;
- mantener la capa de aplicación desacoplada de Prisma mediante `CustomerRepositoryPort`;
- traducir la violación de unicidad de Prisma a un error de dominio `CUSTOMER_EMAIL_ALREADY_EXISTS`;
- mantener para Customer la misma separación `domain / application / infrastructure` utilizada por el módulo Organization;
- no exponer todavía un endpoint HTTP de registro de Customer, ya que el registro completo depende de autenticación y de la asociación inicial a un buffet.

#### Validación humana

El equipo revisó estas decisiones contra el alcance de C2-03 y la arquitectura ya implementada.

Se verificó además que la solución mantiene separados dominio, aplicación e infraestructura y que la persistencia y la unicidad del email funcionan mediante pruebas automatizadas.

#### Correcciones o cambios hechos por el equipo

- Se descartó implementar contraseña o autenticación dentro de Customer por pertenecer a TDD-0001.
- Se descartó incorporar la relación Customer-Buffet dentro de C2-03 por pertenecer a C2-04.
- Se decidió no crear un endpoint HTTP parcial de registro para evitar definir prematuramente un contrato que dependa de funcionalidades todavía no implementadas.

---

### 2026-10-11 — Categorías del catálogo

**TDD / Issue:** C2-08 — Implementar categorías del catálogo  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Implementación de categorías del catálogo por buffet, siguiendo la estructura y los patrones definidos en C2-06.

#### Problema

Cada buffet necesita organizar su catálogo en categorías que solo su administrador pueda gestionar. El módulo de catálogo debía verificar que el buffet existe sin acceder directamente a las tablas del módulo de organización.

#### Contexto dado a la IA

- reglas de catálogo del documento funcional del equipo: cada categoría pertenece a un buffet, solo el administrador del buffet modifica su catálogo y desactivar no elimina;
- estructura de módulos y patrones de C2-06 (Actor, puertos, inyección de dependencias);

#### Propuesta de la IA

- Nuevo módulo `catalog`, donde también se ubicarán productos y adicionales.
- Autorización exclusiva del STORE_ADMIN del buffet; el ORGANIZATION_ADMIN no opera el catálogo.
- Puerto `StoreScopePort` en el catálogo, implementado mediante el contrato `GetStoreConfiguration` del módulo de organización, para no acceder a tablas de otro módulo.
- Desactivación mediante `POST .../deactivate` en lugar de `DELETE`, ya que la categoría no se elimina.
- Helper `requireActor` para centralizar la respuesta `401`.

#### Validación humana

Se verificó:

- migración de `Category` y seed idempotente con tres categorías de ejemplo;
- 77 tests (dominio, casos de uso, HTTP e integración con PostgreSQL, incluido el puente entre módulos);
- `401` de los endpoints sin autenticación mediante una request manual.

#### Correcciones o cambios hechos por el equipo

- Queda pendiente definir con el equipo si el nombre de una categoría debe ser único dentro de un buffet, ya que no está especificado.


---

### 2026-10-12 — Asociación Customer-Buffet

**TDD / Issue:** C2-04 — Customer ↔ Buffet
**Autor humano:** Suarez Luana
**Herramienta/modelo:** ChatGPT — GPT-5.6 Sol
**Prompt / instrucción utilizada:** Asistir en las decisiones de diseño para implementar la asociación entre Customer y Buffet mediante código, respetando las reglas funcionales y la arquitectura modular existente.

#### Problema

Era necesario permitir que un Customer pudiera asociarse a uno o más buffets mediante su código, evitando asociaciones duplicadas y manteniendo desacopladas las capas de aplicación y persistencia.

#### Contexto dado a la IA

Se consideraron:

- el modelo Customer implementado en C2-03;
- Organization y Store implementados en C2-06;
- PostgreSQL y Prisma configurados en C2-07;
- la regla funcional que permite a un Customer asociarse inmediatamente a múltiples buffets mediante código;
- el formato existente de código de buffet de tres letras y tres números;
- la arquitectura modular `domain / application / infrastructure`.

#### Propuesta de la IA

Se propusieron las siguientes decisiones:

- representar la relación mediante una entidad explícita `CustomerStoreMembership`;
- utilizar la clave compuesta `customerId + storeId` como identidad de la asociación para impedir duplicados;
- reutilizar `StoreCode` y su normalización existente en lugar de duplicar la validación del código dentro de Customer;
- incorporar `findByCode` al contrato de Store para resolver la asociación mediante el código del buffet;
- mantener la persistencia desacoplada mediante `CustomerStoreMembershipRepositoryPort`;
- traducir una violación de unicidad a `CUSTOMER_ALREADY_ASSOCIATED_TO_STORE`;
- implementar casos de uso separados para asociar un Customer y consultar sus buffets asociados;
- no agregar campos adicionales a la asociación que no estén definidos por los requerimientos actuales;
- no exponer todavía endpoints HTTP específicos de Customer-Buffet mientras la identidad del Customer autenticado dependa de la implementación de autenticación.

#### Validación humana

Se verificó:

- la migración y persistencia real de `CustomerStoreMembership` en PostgreSQL;
- la posibilidad de asociar un Customer a más de un buffet;
- el rechazo de asociaciones duplicadas;
- la validación y normalización del código de buffet;
- los casos de Customer inexistente y Buffet inexistente;
- la consulta de todos los buffets asociados;
- ejecución exitosa de `npm run typecheck`;
- ejecución exitosa de 90 pruebas automatizadas.

#### Correcciones o cambios hechos por el equipo

- Se evitó agregar `joinedAt`, estado u otros atributos a `CustomerStoreMembership` porque no son necesarios para el alcance actual.
- Se reutilizó la validación existente de `StoreCode` en lugar de crear una segunda regla dentro del módulo Customer.
- Se mantuvo fuera de C2-04 la exposición HTTP dependiente de autenticación para no definir prematuramente cómo se obtiene la identidad del Customer.

---

### 2026-10-12 — Estrategia de pruebas integradas Customer-Buffet

**TDD / Issue:** C2-05 — Tests Customer/Buffet
**Autor humano:** Suarez Luana
**Herramienta/modelo:** ChatGPT — GPT-5.6 Sol
**Prompt / instrucción utilizada:** Definir qué pruebas adicionales aportarían valor para Customer-Buffet sin duplicar la cobertura unitaria e integración ya desarrollada en C2-03 y C2-04.

#### Problema

Era necesario completar la cobertura de Customer-Buffet sin repetir pruebas ya existentes sobre dominio, casos de uso y repositorios.

#### Contexto dado a la IA

Se consideraron:

- las pruebas existentes de Customer de C2-03;
- las pruebas unitarias e integración de Customer-Buffet desarrolladas en C2-04;
- los casos de uso conectados mediante `customerModule`;
- la persistencia real en PostgreSQL mediante Prisma.

#### Propuesta de la IA

Se decidió concentrar C2-05 en pruebas de flujo integrado que atraviesen aplicación, repositorios Prisma y PostgreSQL.

Se cubrieron:

- creación de Customer, asociación mediante código y posterior consulta del buffet;
- asociación de un mismo Customer a buffets de distintas organizaciones;
- normalización del código y rechazo de asociaciones duplicadas;
- aislamiento de asociaciones entre distintos Customers.

Se descartó agregar más pruebas que repitieran escenarios ya cubiertos en C2-03 y C2-04.

#### Validación humana

Se verificó:

- ejecución exitosa de `npm run typecheck`;
- ejecución exitosa de 94 pruebas automatizadas;
- ejecución real de los nuevos flujos contra PostgreSQL;
- limpieza de los datos creados por cada prueba.

#### Correcciones o cambios hechos por el equipo

- Se evitó duplicar pruebas unitarias ya existentes.
- Se concentró C2-05 en escenarios integrados de mayor alcance.
- No se agregaron pruebas HTTP de Customer-Buffet porque esos endpoints dependen todavía de la integración de autenticación.

---

### 2026-10-12 — Productos y adicionales

**TDD / Issue:** C2-09 — Implementar productos y adicionales  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Asistir en la implementación de productos y adicionales del catálogo, con precios seguros, aislamiento entre buffets y configuración atómica de adicionales por producto.

#### Problema

Cada buffet necesita cargar productos con precio y tiempo de preparación, y adicionales con precio propio asociables a sus productos. Había que impedir que productos, categorías y adicionales de distintos buffets se mezclaran, y manejar el dinero sin errores de redondeo.

#### Contexto dado a la IA

- reglas del documento funcional del equipo: cada producto pertenece a una única categoría, un producto puede tener cero o más adicionales con precio propio, los precios los define el administrador del buffet, el dinero no se maneja con decimales binarios y desactivar no elimina;
- módulo de catálogo y patrones de C2-08;
- decisión del equipo sobre el tiempo extra de preparación de los adicionales.

#### Propuesta de la IA

- Precios en centavos como enteros (`priceCents`), tanto en la base como en la API, para evitar errores de redondeo de los números decimales.
- Tiempo base de preparación en segundos (`basePreparationSeconds`), para usar la misma unidad que el tiempo extra de los adicionales.
- Claves foráneas compuestas (`id` + `storeId`) para que la base de datos impida asociar un producto a una categoría de otro buffet, o un adicional de otro buffet a un producto, como segunda línea de defensa además de la validación del dominio.
- Reemplazo de los adicionales de un producto dentro de una transacción, para que la operación sea atómica.
- Mismo error para recursos inexistentes y de otro buffet, para no revelar información de otros buffets.
- `PUT` para reemplazar la lista completa de adicionales y `PATCH` para modificaciones parciales.

#### Validación humana

Se verificó:

- migración con las claves compuestas y seed idempotente con productos, adicionales y sus asociaciones;
- 139 tests, incluido un test de integración contra PostgreSQL que comprueba que la base rechaza mezclar buffets y que la transacción deshace los cambios cuando un adicional es inválido;
- respuesta `401` de los endpoints sin autenticación mediante una request manual.

#### Correcciones o cambios hechos por el equipo

- El documento funcional y la especificación técnica del catálogo no coincidían sobre el tiempo extra de los adicionales. El equipo definió un único valor por buffet (30 segundos por defecto), por lo que el adicional no tiene tiempo de preparación propio; ese parámetro se incorporará junto con la planificación de cocina.
- La descripción del producto se definió como opcional.

---

### 2026-10-13 — Consulta del catálogo del buffet

**TDD / Issue:** C2-10 — Consultar el catálogo del buffet y tests  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Asistir en la implementación de la consulta del catálogo de un buffet tal como lo ve el cliente, reutilizable por otros módulos y con autorización por buffet.

#### Problema

El cliente necesita ver el catálogo de un buffet agrupado por categorías, con solo lo que puede pedir. El catálogo también debía quedar disponible para pedidos y MenIA, y el stock todavía no existe.

#### Contexto dado a la IA

- reglas del documento funcional del equipo: el catálogo se muestra agrupado por categorías, primero el precio base y luego los adicionales con su precio, y lo que no tiene disponibilidad no se muestra;
- decisión del equipo sobre el acceso: el catálogo no es público; lo ven los clientes asociados al buffet y su personal;
- módulos de organización, catálogo y customer ya integrados.

#### Propuesta de la IA

- Puerto de disponibilidad con una implementación provisoria que considera todo disponible, para que el módulo de stock lo reemplace sin modificar el catálogo.
- Separación entre el contrato interno `getStoreCatalog` (para pedidos y MenIA, sin control de usuario) y `viewStoreCatalog` (para el endpoint, con autorización).
- Verificación de la asociación cliente-buffet mediante el contrato público del módulo de customer (`listCustomerStores`), sin acceder a sus tablas.

#### Validación humana

Se verificó:

- 165 tests, incluido un test de integración contra PostgreSQL que arma un catálogo completo con elementos activos e inactivos y verifica el acceso de un cliente asociado y el rechazo de uno no asociado, con los módulos reales conectados;
- que ningún dato de otros buffets aparezca en el catálogo.

#### Correcciones o cambios hechos por el equipo

- El equipo definió quién puede ver el catálogo, ya que el documento funcional no lo establecía explícitamente: clientes asociados y personal del buffet, sin acceso del administrador de la organización.
- Mientras no exista la autenticación, se asume que el `userId` de un CUSTOMER corresponde al id de su Customer; debe confirmarse al implementar la autenticación.
- Se decidió ocultar las categorías sin productos para mostrar.

---

### 2026-10-14 — Nombres de categoría únicos por buffet

**TDD / Issue:** C2-22 — Impedir nombres de categoría duplicados en un buffet  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Asistir en la implementación de la regla de nombres de categoría únicos definida por el equipo, garantizándola también a nivel base de datos.

#### Problema

El equipo definió que un buffet no puede tener dos categorías activas con el mismo nombre, sin distinguir mayúsculas ni espacios al principio y al final, y que las categorías desactivadas no deben bloquear su nombre. La regla debía cumplirse aunque lleguen dos pedidos simultáneos.

#### Contexto dado a la IA

- regla definida por el equipo;
- modelo y repositorio de categorías de C2-08;
- inexistencia de una funcionalidad para reactivar categorías.

#### Propuesta de la IA

- Columna `activeNameKey` con el nombre normalizado solo para categorías activas (`NULL` para las desactivadas), y restricción única sobre `(storeId, activeNameKey)`. Como PostgreSQL no considera duplicados los valores `NULL`, las categorías desactivadas no bloquean el nombre.
- Esta alternativa se eligió frente a un índice único parcial, que Prisma no puede representar en el schema y que podría eliminarse en migraciones posteriores.
- Migración editada para completar la clave de las categorías activas existentes antes de crear la restricción.
- Normalización centralizada en el dominio (`categoryNameKey`) y traducción del error de unicidad a `CATEGORY_NAME_ALREADY_EXISTS` (409).
- Unificación del repositorio en memoria de categorías usado por los tests.

#### Validación humana

Se verificó:

- aplicación de la migración sobre una base con categorías existentes;
- 171 tests, incluido un test de integración contra PostgreSQL que comprueba el rechazo de duplicados normalizados, la posibilidad de usar el mismo nombre en otro buffet y la liberación del nombre al desactivar una categoría.

#### Correcciones o cambios hechos por el equipo

- El equipo definió la regla y decidió que solo cuenten las categorías activas, ya que no existe la opción de reactivar.
- Si en el futuro se agrega la reactivación de categorías, deberá verificarse que el nombre no esté ocupado; la restricción de la base ya lo impediría.

---

### 2026-10-15 — Autenticación con Neon Auth

**TDD / Issue:** C2-21 — Implementar autenticación mínima  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Asistir en la evaluación de servicios de autenticación y en la integración del elegido con el backend, manteniendo los roles y permisos en Take&Go.

#### Problema

La API no identificaba usuarios y todos los endpoints protegidos respondían `401`, lo que impedía aplicar las reglas de autorización ya implementadas y recorrer el flujo en la demo.

#### Contexto dado a la IA

- consigna del TPI, que promueve servicios gestionados;
- propuesta inicial del equipo de evaluar Supabase Auth;
- mecanismo de Actor y resolver de identidad preparado desde C2-06;
- módulos de organización, catálogo y customer.

#### Propuesta de la IA

- Prueba de integración previa a la decisión (registro, inicio de sesión, obtención y verificación del JWT).
- Modelo `StaffScope` para los roles de staff y campo `authUserId` en Customer, vinculados por id de usuario y no por email.
- Resolución del Actor: staff primero, luego cliente; sin ninguno, sin permisos.
- Scripts para asignar roles y obtener tokens de prueba.

#### Validación humana

Se verificó:

- prueba de integración con Neon Auth antes de adoptar la decisión;
- 210 tests, incluidos los de verificación de tokens con claves generadas en el test;
- recorrido de punta a punta con un usuario real: `GET /me` identificó al usuario como STORE_ADMIN de SIS001 y el catálogo del buffet se obtuvo autenticado;
- registro de un cliente con `POST /me/customer`.

#### Correcciones o cambios hechos por el equipo

- El equipo había propuesto Supabase Auth; tras la comparación y la prueba se adoptó Neon Auth, documentado en `ADR-0002`.
- Se usó la versión 5 de `jose`, ya que la más reciente solo soporta módulos ESM y la API usa CommonJS.
- La integración de Neon Auth con Better Auth está en beta; se mitigó dependiendo solo del estándar JWT/JWKS.
- Los endpoints HTTP de asociación de clientes a buffets (C2-04) quedan pendientes de definir con su responsable.
### 2026-11-05 — Sesión frontend con Neon Auth

**Solicitud:** Checkpoint 2 frontend, plan aprobado por Luana en este chat.

Se integró el SDK oficial `@neondatabase/auth` mediante route handlers de Next.js, formularios de registro/login, cierre de sesión y obtención de JWT por solicitud. Los roles se consultan a `/api/v1/me`; la API conserva la autoridad de autorización. No se guardan JWT en localStorage. Se documentan las variables de servidor en `.env.example`, sin credenciales.

Validación automatizada: ESLint sin errores; TypeScript solo informa el catálogo vacío preexistente, pendiente del siguiente bloque. Se incorporan pruebas del cliente HTTP (JWT, errores, 204 y conexión). La prueba real de Neon requiere configurar el frontend. El typecheck inicial del backend falla por el test ajeno sin seguimiento, que se mantiene intacto. Validación humana de este bloque: pendiente; no se afirma revisión del equipo.

### 2026-11-05 — Buffets del cliente conectados

Se exponen GET/POST `/api/v1/me/stores` reutilizando los casos de uso existentes. El Customer se deriva exclusivamente del Actor; se rechazan anónimos y staff. La pantalla reemplaza demos por datos reales, asociación por código y selección del buffet con navegación al catálogo. Pruebas HTTP: 2 exitosas (aislamiento de identidad, 401/403 y validación). Baseline backend fuera del sandbox: 244 exitosas y 2 omitidas por requerir PostgreSQL local. Validación humana pendiente.

### 2026-11-05 — Catálogo conectado

Se implementa el catálogo por buffet con categorías, descripciones, precios en centavos, adicionales, búsqueda y estados loading/error/empty. Se consume GET `/api/v1/stores/:storeId/catalog` con JWT; el backend verifica membresía o scope de staff. Las 17 pruebas existentes de catálogo, agrupación y autorización pasan. La disponibilidad del catálogo aún usa el adaptador provisional del backend, pendiente de integrar con stock. Se agregan comandos explícitos de typecheck y tests frontend. Validación humana pendiente.

### 2026-11-05 — Administración de buffets

Se agrega listado por organización con puerto de lectura y autorización del dominio; se expone la desactivación reutilizando su caso de uso. La UI de ORGANIZATION_ADMIN consume listado/creación/desactivación con confirmación. Los buffets nuevos conservan PENDING_SETUP; no se inventa activación ni edición sin contrato. Las 15 pruebas de organización y aislamiento pasan. Build frontend con Webpack exitoso (Turbopack falla al iniciar su proceso CSS en este equipo). Validación humana pendiente.

### 2026-11-05 — Gestión de catálogo

Se integran formularios de creación, edición y desactivación de categorías/productos/adicionales, confirmación explícita y reemplazo de adicionales por producto. Se usan exclusivamente los endpoints existentes y el storeId del Actor para administración. La conversión de moneda admite coma o punto y rechaza precisión excesiva y desbordamiento. Verificación: 6 tests frontend, 18 contratos HTTP y ESLint/TypeScript exitosos. Validación humana pendiente.

### 2026-11-05 — Carrito y resumen

Se agregan cantidades, selección de adicionales, variantes por producto, eliminación y resumen en el catálogo activo. El carrito se mantiene en memoria de esa pantalla y no mezcla buffets ni usuarios. Los totales son estimaciones en centavos; nunca se envían precios calculados por el navegador a la API. Diez pruebas frontend exitosas, incluido cálculo, variantes, cantidades inválidas y desbordamiento. Validación humana pendiente.

### 2026-11-05 — Pedidos y reservas integrados

Se protegen creación/listado/detalle/cancelación con Actor CUSTOMER, propiedad y catálogo autorizado. Se ignoran customerId y precios del navegador y se validan cantidades y adicionales permitidos por producto. La UI confirma la reserva, consulta historial y detalle, actualiza estado y cancela reservas pendientes. No incorpora pagos ni operaciones de cocina/retiro.

Se detectó que la persistencia anterior creaba el pedido antes de reservar stock. Se agrega una transacción compartida para creación/reserva, numeración serializada por buffet y decrementos condicionados por disponibilidad. La cancelación usa transición condicional RESERVED→CANCELLED y libera stock en la misma transacción; no interviene en pedidos confirmados. La liberación global de reservas queda como operación interna, sin acceso desde frontend.

Verificación: 10 pruebas específicas exitosas, incluida PostgreSQL real con dos solicitudes por la última unidad, rollback sin pedido huérfano y cancelación repetida/concurrente sin liberar dos veces. Datos temporales eliminados. Validación humana pendiente.

### 2026-11-05 — Disponibilidad real y consulta de stock

El catálogo consulta stock por buffet y oculta productos y adicionales agotados. Los elementos sin registro conservan la semántica existente de stock sin control. Se incorpora GET `/api/v1/stores/:storeId/stock` para STORE_ADMIN del buffet y una pantalla de consulta de disponibles y reservados; se verifica autorización antes de acceder a datos.

Validación al retomar: 256 pruebas backend exitosas, 2 omitidas que requieren PostgreSQL local; incluye integración PostgreSQL de reservas, agotamiento del catálogo y cancelación. Frontend: ESLint, TypeScript y 10 pruebas exitosas. El typecheck backend conserva los errores del test ajeno sin seguimiento, que no se modifica ni versiona. Validación humana pendiente.

### 2026-11-05 — Accesos de inicio y sesión vencida

La portada conserva el diagnóstico de conexión y agrega accesos a buffets, pedidos, login, registro y administración. La ausencia de JWT se representa como ApiError 401 para que la protección de rutas redirija al login; los errores del servicio conservan su estado HTTP. No se cambia la autorización del backend. Validación humana pendiente.

Verificación de cierre: 13 pruebas frontend, ESLint, TypeScript y build Webpack exitosos. En navegador se comprobaron formularios de acceso/registro y redirección de buffets sin sesión al login. Se detectó la ausencia del secreto de cookies local y se generó en `.env.local` ignorado por Git, sin mostrarlo ni versionarlo. El endpoint de token pasó de 503 por configuración incompleta a 401 UNAUTHORIZED sin sesión. La prueba con una cuenta autenticada sigue pendiente.

### 2026-11-09 — Integración del frontend con cocina y retiro

**TDD / Issue:** PR #86, rama `feature/C2-frontend-rutas-base`.

**Autor humano:** Luana Suarez (solicitud; revisión del resultado pendiente).

**Herramienta/modelo:** Codex.
**Prompt / instrucción utilizada:** incorporar develop, resolver conflictos, verificar y actualizar el PR del frontend.

Se incorpora `develop` en `b322e8d`, conservando los módulos de cocina y retiro junto con la identidad derivada del Actor, la validación de propiedad y catálogo, y las reservas/cancelaciones transaccionales del frontend. Los códigos de retiro se excluyen de creación, listado, detalle y cancelación de pedidos; se agrega una prueba de regresión para estas cuatro respuestas.

Verificación automatizada: 326 pruebas backend aprobadas, ninguna fallida y 3 omitidas; incluye integración PostgreSQL de reservas y retiros concurrentes. Las migraciones pendientes se aplicaron en la base configurada. Frontend: TypeScript y 13 pruebas aprobadas. El código versionado del backend pasa la comprobación de tipos excluyendo únicamente el test local sin seguimiento `associateCustomerToStore.test.ts`; el comando estándar sigue fallando por ese archivo, que se conserva intacto y fuera del commit. No se afirma validación humana ni recorrido autenticado completo.

### 2026-11-09 — Claridad de acceso y alta de cliente

**TDD / Issue:** pendiente de asignación por el equipo.

**Autor humano:** Luana Suarez.

**Herramienta/modelo:** Codex.

**Problema:** el inicio no distinguía compra del acceso del personal, el alta podía volver a pedir el nombre si fallaba la creación del perfil y el login enviaba cualquier rol no cliente a administración.

**Decisión funcional preservada:** el registro público crea clientes. La organización asigna los permisos de staff; elegir el acceso de personal no asigna un rol.

**Cambio realizado:** se presentan por separado el recorrido de compra y el acceso para personal/administradores, se conserva temporalmente el nombre para precargar un perfil pendiente y el login dirige solo los roles administradores a administración. STORE_EMPLOYEE recibe un aviso explícito de que el acceso de cocina todavía no está disponible.

**Validación humana:** pendiente.

### 2026-11-10 — C3-01: comunicación vertical de MenIA

**TDD / Issue:** C3-01, especificación suministrada en el chat para el bloque de Ivo.
**Herramienta:** Codex. **Validación humana:** pendiente de revisión del equipo.

Se implementa un módulo hexagonal con puertos de lectura de buffet/asociación y
un `MeniaResponder` determinístico reemplazable en C3-02. La API valida el Actor
CUSTOMER, asociación y buffet ACTIVE. Un GET de contexto carga datos reales sin
iniciar conversaciones. El POST acepta únicamente texto de hasta 2000 unidades
UTF-16; no persiste mensajes ni ejecuta acciones. La interfaz utiliza sesión existente,
estado temporal por buffet y reintentos sin duplicar mensajes. No se modifica el
inicio global del cliente ni se integra un LLM.

Se agregan pruebas de dominio/aplicación, HTTP, estado y componentes, incluyendo
React → Express por HTTP real con identidad de prueba. Se añaden únicamente
dependencias de desarrollo para el DOM de pruebas. Alcance, archivos, resultados y
limitaciones de validación documentados en `docs/C3-01-MENIA.md`.

La rama `codex/C3-01-menia` fue autorizada explícitamente por el usuario desde
`origin/develop`; los commits atómicos responden a su instrucción directa, que
prevalece sobre la prohibición anterior contenida en la especificación adjunta.
---

### 2026-11-18 — Stock: reposición, historial y revisión semanal

**TDD / Issue:** T07 — Stock: reposición, ajustes auditables y revisión semanal  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude 
**Prompt / instrucción utilizada:** Asistir en la revisión del módulo de stock existente, reutilizando lo integrado en el PR #89.

#### Problema

El stock solo podía fijarse con un ajuste manual. No era posible reponer unidades, consultar el historial de movimientos ni registrar la revisión semanal que pide el documento funcional (RN-090 y RN-091).

#### Contexto dado a la IA

- auditoría transaccional de T03;
- módulo de stock y ajuste manual integrados en el PR #89;
- reglas del documento funcional sobre ajustes auditables y revisión de los lunes.

#### Propuesta de la IA

- Detectar que el ajuste manual no usaba el bloqueo por buffet de la reserva de pedidos, por lo que un ajuste simultáneo podía pisar una reserva; se agregó el mismo bloqueo a todas las operaciones de stock.
- Reposición con incremento atómico, en vez de fijar el valor.
- Endpoint de historial con el nombre del producto o adicional.
- Revisión semanal todo o nada, que descuenta lo reservado de lo contado y agrupa los movimientos con un identificador de revisión.

#### Validación humana

Se verificó:

- 344 tests aprobados, incluidas pruebas contra PostgreSQL de reposiciones simultáneas y de revisión semanal todo o nada;
- prueba manual con un usuario real STORE_ADMIN: reposición, revisión semanal, estado de la semana e historial.

#### Correcciones o cambios hechos por el equipo

- El documento funcional no define qué registra el sistema en la revisión de los lunes; se definió como carga de unidades contadas por el administrador del buffet. Queda abierto si también deben poder hacerla los empleados.
- La semana se calcula en hora de Argentina (UTC-3), ya que los buffets objetivo están en el país; la zona horaria por buffet queda para T06.
- Los fakes de `orderStock.test.ts` están desactualizados respecto de la interfaz de pedidos (errores de tipos solo en el editor); no se corrigieron por estar fuera del alcance de T07.

### T08 — Check agregado de PR y políticas de infraestructura

Codex propuso reutilizar las suites de API y web en un workflow de PR sin filtros de rutas a nivel de evento. Se verificó localmente la selección de suites y el resultado agregado con 27 casos. La revisión humana, la ejecución en GitHub y la activación de protecciones están pendientes. El [documento de infraestructura T08](docs/architecture/T08-INFRAESTRUCTURA-CI-CD.md) registra la decisión, la evidencia anterior de frontend y los pendientes de autenticación, npm audit y fuentes.

---


### 2026-11-26 — Pagos: iniciar el checkout en Mercado Pago sandbox

**TDD / Issue:** MVP-06 — Iniciar el pago en el sandbox  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Dudas en el endpoint para iniciar el pago según el contrato de MVP-05, reutilizando el módulo de pagos existente.

#### Problema

El módulo de pagos tenía la lógica interna (crear el pago de forma idempotente, aplicar resultados, compensar pagos tardíos), pero no estaba conectado a ningún proveedor real ni expuesto por HTTP (brecha B1 de T03). Un pedido quedaba en RESERVADO sin forma de pagarlo.

#### Contexto dado a la IA

- contrato de checkout de MVP-05;
- auditoría transaccional de T03;
- módulo `payment` existente y sus pruebas.

#### Propuesta de la IA

- Adaptador de Mercado Pago (Checkout Pro, API de Preferences) detrás de la interfaz `PaymentPort` ya existente: crea una preferencia con el total del pedido, vencimiento igual a la reserva y el id del pago como referencia externa.
- Proveedor simulado (`PAYMENT_PROVIDER=fake`) para desarrollar la web sin Mercado Pago; queda bloqueado si `NODE_ENV=production`.
- Endpoint `POST /api/v1/orders/:orderId/payment`, solo para el cliente dueño del pedido. Repetir la solicitud devuelve el mismo pago y el mismo link.
- Se guardan la preferencia y el link en dos columnas nuevas de `Payment` (`providerPreferenceId`, `checkoutUrl`). `providerPaymentId` queda para el id del pago real, que se conoce recién cuando el cliente paga (MVP-07).

#### Validación humana

Se verificó:

- 366 tests aprobados, incluidas pruebas del adaptador con respuestas simuladas de Mercado Pago (éxito, error, sin respuesta) y del repositorio contra PostgreSQL;
- prueba manual: creación de un pedido y apertura del checkout del sandbox con la cuenta de prueba de comprador.

#### Correcciones o cambios hechos por el equipo

- Se eligió la API de Preferences en lugar de la nueva API de Orders: Mercado Pago mantiene su soporte y cubre todo lo necesario (vencimiento del link, consulta del pago, avisos y reembolsos). Cambiar de API implicaría modificar solo el adaptador.
- Se excluyen los pagos en efectivo: se acreditan después de los 5 minutos de reserva.
- En local no se pide webhook ni vuelta automática, porque Mercado Pago solo acepta URLs públicas; el estado se resuelve al consultar el pago (MVP-07).
- En la prueba manual, el link del sandbox fallaba al iniciar sesión con la cuenta de prueba, y pagar sin cuenta da error porque el comprador no es de prueba. Funcionó el checkout normal (`MERCADOPAGO_SANDBOX=false`) iniciando sesión con la cuenta de prueba de comprador y pagando con tarjeta de prueba.

---

### 2026-11-26 — Pagos: confirmar el pedido con el resultado del proveedor

**TDD / Issue:** MVP-07 — Recibir el resultado y confirmar el pedido una sola vez  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Implementar la consulta del estado del pago y el aviso de Mercado Pago según el contrato de MVP-05, con confirmación idempotente.

#### Problema

Después de MVP-06 el cliente podía pagar en Mercado Pago, pero nuestro sistema no se enteraba: el pedido quedaba en RESERVADO aunque el pago estuviera aprobado.

#### Contexto dado a la IA

- contrato de checkout de MVP-05;
- módulo `payment` existente, en especial `ProcessPaymentResultUseCase` y la transacción que confirma el pedido o libera el stock;
- prueba manual de MVP-06 con las cuentas de prueba.

#### Propuesta de la IA

- `GET /api/v1/orders/:orderId/payment`: si el pago sigue pendiente, consulta a Mercado Pago por la referencia externa (el id de nuestro pago), aplica el resultado y responde el estado para la pantalla (`checkoutState`).
- `POST /api/v1/payments/webhooks/mercadopago`: público. Valida la firma del aviso (HMAC SHA-256 con la clave del webhook) y consulta el pago real a Mercado Pago; nunca confía en el contenido del aviso.
- Se guarda el id del pago real de Mercado Pago (`providerPaymentId`), necesario para reembolsar pagos tardíos en MVP-08.

#### Validación humana

Se verificó:

- 397 tests aprobados, incluida una prueba contra PostgreSQL con tres avisos y una consulta simultáneos (el pedido se confirma una sola vez) y dos consultas simultáneas de un rechazo (el stock se libera una sola vez);
- prueba manual completa con la API local: pedido, pago con la cuenta de prueba de comprador y confirmación del pedido al consultar el estado.

#### Correcciones o cambios hechos por el equipo

- Un aviso de rechazo no cancela el pedido: en Checkout Pro el cliente puede reintentar con otra tarjeta. El rechazo se aplica cuando el cliente vuelve a la web; si no vuelve, la reserva vence sola (MVP-08).
- Se agregó el estado `CANCELLED` al contrato para pedidos cancelados por el cliente antes de pagar.
- Si no está configurada la clave del webhook, el aviso se procesa igual: el resultado siempre se consulta a Mercado Pago con nuestro token, así que un aviso falso no puede confirmar un pedido.
- El webhook no se puede probar en local (Mercado Pago necesita una URL pública); se prueba con la API desplegada en MVP-17.

---

### 2026-11-26 — Pagos: vencimiento de reservas y reembolso de pagos tardíos

**TDD / Issue:** MVP-08 — Rechazo, vencimiento a los 5 minutos y pagos tardíos  
**Autor humano:** Flores Lautaro  
**Herramienta/modelo:** Claude (Anthropic) — Claude Opus 5.5  
**Prompt / instrucción utilizada:** Llevar la reserva a 5 minutos, vencer automáticamente las reservas sin pagar y reembolsar en el sandbox los pagos aprobados después del vencimiento.

#### Problema

La auditoría de T03 marcó tres brechas: la reserva duraba 15 minutos en lugar de 5 (B3), nadie liberaba las reservas vencidas (B4) y la compensación de pagos tardíos existía pero no estaba conectada a ningún proveedor.

#### Contexto dado a la IA

- auditoría transaccional de T03;
- `ReleaseExpiredReservationsUseCase` y `expireOrder` (vencimiento atómico con liberación de stock);
- `ProcessLatePaymentCompensationUseCase` y su repositorio;
- integración con Mercado Pago de MVP-06 y MVP-07.

#### Propuesta de la IA

- Reserva de 5 minutos (`RESERVATION_MINUTES`), que también es el vencimiento del link de pago.
- Proceso automático cada 30 segundos dentro del servidor, igual al de habilitación de retiros: vence las reservas sin pagar (pedido EXPIRED, stock liberado) y revisa en Mercado Pago los pagos de pedidos vencidos en los últimos 30 minutos.
- Si un pago se aprobó después del vencimiento, no confirma el pedido: se reembolsa en Mercado Pago (`POST /v1/payments/:id/refunds`) y el pago queda REFUNDED. Funciona aunque no llegue el aviso, porque el proceso consulta el pago.
- El reembolso usa una clave de idempotencia (`refund-<id del pago>`): reintentarlo nunca devuelve el dinero dos veces.
- Un pedido con problemas al vencer no frena el vencimiento de los demás.

#### Validación humana

Se verificó:

- 411 tests aprobados, incluida una prueba contra PostgreSQL: dos pedidos vencidos, uno pagado tarde; el proceso corre dos veces, el stock se libera y el pago tardío se reembolsa una sola vez;
- prueba manual con la API local: un pedido sin pagar pasa a EXPIRED a los 5 minutos y la API informa el stock liberado.

#### Correcciones o cambios hechos por el equipo

- La compensación existente no reintentaba nunca un reembolso que había fallado (quedaba PENDIENTE para siempre). Ahora, si quedó pendiente más de un minuto, se reintenta; mientras es reciente se respeta, por si otro proceso lo está haciendo.
- El proceso corre dentro del servidor: la API desplegada tiene que quedar siempre encendida durante la demo (se coordina con MVP-01).

---

### 2026-11-27 — Pedidos: ventana de retiro para hoy

- **TDD / Issue:** T11 / TDD-0007 / MVP-09 (#104)
- **Autora humana:** Macarena Romero Olmo
- **Herramienta/modelo:** Codex (OpenAI), basado en GPT-6
- **Prompt / instrucción utilizada:** Implementar por bloques la consulta, selección y reserva de una ventana de retiro de hoy, y verificar el flujo en PostgreSQL descartable.

#### Problema

El flujo existente podía reservar pedidos y stock. Faltaba ofrecer una ventana del día y comprobarla al reservar.

#### Contexto dado a la IA

- Master, TDD-0005, TDD-0007 y TDD-0008, y contrato MVP-05.
- Horario de demo de SIS001 y alcance de factibilidad temporal.

#### Propuesta de la IA

- Compartir las reglas temporales entre consulta y creación. Revalidar después del bloqueo del buffet y calcular el vencimiento de pago con la misma lectura del reloj.
- Reutilizar el checkout existente y actualizar las opciones al abrir el resumen del carrito.

#### Validación humana

Se revisaron y aprobaron los bloques A a E.2. El equipo confirmó la interpretación de RN-057 y RN-059. La evidencia de las 99 pruebas y los límites del ensayo están en el [informe de E.2](docs/contracts/MVP-09-integracion-E2.md).

#### Correcciones o cambios hechos por el equipo

- Se eligió resolver SIS001 por código y exigir la selección para el buffet de demo habilitado.
- Se mantuvo la capacidad de cocina como bloqueo y se pospuso el recorrido con autenticación real y la verificación pública.

---

### 2026-11-27 — Pedidos: checkout y estado en la web

- **TDD / Issue:** T15 / TDD-0007 / MVP-10 (#106)
- **Autora humana:** Macarena Romero Olmo
- **Herramienta/modelo:** Codex (OpenAI), basado en GPT-6
- **Prompt / instrucción utilizada:** Implementar por bloques el inicio de pago, el retorno, la consulta y los estados del checkout con respuestas simuladas.

#### Problema

El backend ya gestionaba el checkout y la verificación del pago. El cliente necesitaba iniciar ese flujo desde el detalle del pedido y ver su resultado.

#### Contexto dado a la IA

- Contrato MVP-05, TDD-0007 y flujo de reserva de MVP-09.
- Rama dependiente del commit aprobado de MVP-09. Verificación real del proveedor asignada a MVP-18.

#### Propuesta de la IA

- Usar el enlace entregado por la API tras validarlo, consultar el estado al volver o ante una acción explícita, y continuar cada tres segundos mientras esté pendiente.
- Separar el estado del pago del estado operativo del pedido. Compartir el bloqueo de acciones y conservar los datos de retiro.

#### Validación humana

Se revisaron y aprobaron los bloques A a F. La evidencia de 102 pruebas, el build y la matriz de aceptación están en el [contrato web de MVP-10](docs/contracts/MVP-10-checkout-web.md).

#### Correcciones o cambios hechos por el equipo

- La auditoría F bloqueó otro intento de pago si falla la primera verificación. Una reserva vigente vuelve a habilitar el inicio cuando la API informa que no hay un pago iniciado.
- Se mantuvo fuera de alcance el timeout de la solicitud de sesión. Quedaron pendientes el recorrido interactivo, el sandbox real y la regresión conjunta con `develop`.

---

### 2026-11-27 — Cocina operativa

- **TDD / Issue:** T18 / TDD-0009 / MVP-11 (#107)
- **Autora humana:** Macarena Romero Olmo
- **Herramienta/modelo:** Codex (OpenAI), basado en GPT-6
- **Prompt / instrucción utilizada:** Reutilizar el flujo de cocina y comprobar la activación automática del retiro con PostgreSQL aislado.

#### Problema

La cola web volvía a ofrecer finalizar un pedido que ya estaba preparado y permitía solicitudes duplicadas.

#### Contexto dado a la IA

Flujo C2-18 (#55), Master, TDD-0007 a TDD-0009 y horarios funcionales de MVP-09.

#### Propuesta de la IA

Mostrar la preparación terminada a partir de `preparedAt`, bloquear las acciones por pedido y probar el proceso periódico existente con dos buffets y autenticación local.

#### Validación humana

Se revisaron y aprobaron los bloques A, B y C. El [contrato de cocina operativa](docs/contracts/MVP-11-cocina-operativa.md) reúne la evidencia y el procedimiento de prueba.

#### Correcciones o cambios hechos por el equipo

Se mantuvieron la actualización manual y el formulario de retiro existente. La validación en navegador y en el entorno público quedó pendiente.

---

### 2026-11-27 — Retiro por QR y código manual

- **TDD / Issue:** T19 / TDD-0010 / MVP-12 (#109)
- **Autora humana:** Macarena Romero Olmo
- **Herramienta/modelo:** Codex (OpenAI), basado en GPT-6
- **Prompt / instrucción utilizada:** Distinguir una entrega efectiva de una repetición y comprobar el recorrido de cocina a retiro con inventario consistente.

#### Problema

El resultado HTTP anterior permitía que el formulario mostrara la misma confirmación para una entrega nueva y un reintento idempotente.

#### Contexto dado a la IA

Master, TDD-0010, contrato de cocina de MVP-11 y adaptadores existentes de retiro e inventario.

#### Propuesta de la IA

Conservar la idempotencia y añadir `alreadyPickedUp` al resultado verificado para distinguir ambos casos en el formulario. La transacción original conserva una sola entrega, auditoría y consumo. Mantener los códigos HTTP existentes mientras se acuerda el criterio final.

#### Validación humana

Se revisaron y aprobaron los bloques B1, B2, C1 y C2. El [contrato de MVP-12](docs/contracts/MVP-12-retiro-qr-manual.md) reúne las pruebas DOM, la evidencia PostgreSQL del proceso periódico y la regresión.

#### Correcciones o cambios hechos por el equipo

Se conservó el `200` para la repetición válida como decisión provisional. Queda pendiente acordar si #109 requiere un rechazo HTTP además del rechazo operativo.

---

### 2026-11-27 — CI de API e integración web de MenIA

- **TDD / Issue:** T08 / T32 / TDD-0006 / MVP-03 (#99)
- **Autor humano:** Equipo Take&Go
- **Herramienta/modelo:** Codex (OpenAI), basado en GPT-6
- **Prompt / instrucción utilizada:** Ejecutar Web CI ante cambios de API y comprobar que el check agregado rechace fallos u omisiones de la suite.

#### Problema

La integración web de MenIA levanta Express e importa código de apps/api. El selector anterior permitía omitir Web CI en PR con cambios de API.

#### Contexto dado a la IA

Documentación de T08, selector de PR CI y dependencia de la integración web de MenIA documentada en el PR #127.

#### Propuesta de la IA

Seleccionar API y Web ante cambios no documentales en apps/api. Mantener solo API para un cambio aislado en api-ci.yml, solo Web para cambios de frontend y omitir ambas suites en PR documentales.

#### Validación humana

Revisión manual pendiente. En la verificación local, node --test .github/ci/pr-check.test.mjs pasó 28/28 pruebas, incluidas la omisión y la falla de Web CI cuando ambas suites están seleccionadas.

#### Correcciones o cambios hechos por el equipo

El equipo definió las excepciones para cambios aislados del workflow de API y para Markdown dentro de apps/api.

---

### 2026-11-28 — Aislamiento de PostgreSQL durante pruebas

- **TDD / Issue:** P0-02, T08 / #99.
- **Autor humano:** Macarena Romero Olmo.
- **Herramienta/modelo:** Codex, sin variante de modelo consignada.
- **Prompt / instrucción utilizada:** Proteger y validar la ejecución por npm y directa con el perfil local de pruebas.

#### Problema

Algunos tests de persistencia se activaban con solo tener `DATABASE_URL`. Una sesión que heredara la conexión de demo podía escribir fixtures en la base compartida.

#### Contexto dado a la IA

Los tests de cocina y retiro ya restringían el destino y algunos comprobaban un marcador de la instancia. CI usa PostgreSQL efímero y las pruebas puras deben poder ejecutarse sin conexión configurada.

#### Propuesta de la IA

Centralizar el guard antes de Prisma, precargarlo desde npm e importarlo en los 25 archivos de persistencia para cubrir la ejecución directa. Conservar los perfiles autorizados, eliminar la carga automática de dotenv en esos tests y rechazar destinos inválidos sin exponer sus valores. [Commit `3998f86`](https://github.com/Marilu-su/TakeAndGo/commit/3998f862774e4163682521f4172627023d3d6174)

#### Validación humana

Macarena revisó y aprobó avanzar con la validación focalizada. Codex verificó el listener, base, rol y marcador de la instancia aislada, aplicó su única migración pendiente y ejecutó 11 pruebas focalizadas sin fallos ni omisiones. El typecheck oficial pasó. La comparación de tipos de tests conservó los mismos 51 diagnósticos. La CI de API y web de #144 pasó antes de la integración. [CI #144](https://github.com/Marilu-su/TakeAndGo/actions/runs/46181581414)

#### Correcciones o cambios hechos por el equipo

La validación quedó limitada a PostgreSQL local identificado. El guard verifica el perfil de conexión y se conserva la comprobación operativa de identidad de la instancia. [PR #144](https://github.com/Marilu-su/TakeAndGo/pull/144) · [Guía de persistencia](apps/api/README.md#entornos-y-pruebas-de-persistencia)

---

### 2026-11-28 — Evidencia de checkout, cocina y retiro

- **TDD / Issue:** TDD-0007, TDD-0009, TDD-0010 / #106, #109, #114 y #115.
- **Autor humano:** Macarena Romero Olmo.
- **Herramienta/modelo:** ChatGPT para revisión de la evidencia de la sesión y Codex para contrastar y consolidar documentación. Sin variantes consignadas.
- **Prompt / instrucción utilizada:** Alinear CP-05 y CP-07 con el contrato vigente y consolidar la pasada del 28/11 sin repetirla.

#### Problema

La matriz aún describía un comportamiento anterior del retiro. La pasada pública de integración requería registrar qué se observó y qué quedaba por comprobar sobre el candidato.

#### Contexto dado a la IA

Contrato de checkout, cocina y retiro, casos de MVP-13, estado persistido observado por el equipo y evidencia histórica del webhook aportada por Lautaro. [MVP-12](docs/contracts/MVP-12-retiro-qr-manual.md) · [Webhook de MVP-17](https://github.com/Marilu-su/TakeAndGo/issues/110#issuecomment-7241396444)

#### Propuesta de la IA

Conservar una sola matriz de referencia y añadir la evidencia de MVP-18 en ella. Distinguir HTTP `200` con `alreadyPickedUp: true` y advertencia de no volver a entregar en el QR repetido, de la búsqueda manual posterior, cuyo contrato devuelve `404`. La confirmación directa con credencial exacta conserva estado, stock y auditoría.

#### Validación humana

Macarena y el equipo realizaron la pasada pública, verificaron compra aprobada hasta retiro, rechazo y vencimiento sin pago, y contrastaron estados y stock en Neon. Las observaciones de interfaz se revisaron en la sesión de ChatGPT. Codex contrastó contratos, código y pruebas y revisó la trazabilidad de los resultados. Los códigos HTTP públicos de las repeticiones quedaron sin captura directa. [Matriz y evidencia](docs/qa/MVP-13-casos-prueba.md#evidencia-de-integración-de-mvp-18--28112026)

#### Correcciones o cambios hechos por el equipo

Los PR #145 y #147 quedaron integrados. CP-04 conserva su evidencia histórica. CP-06 público sigue bloqueado por falta de staff autorizado de otro buffet y el consenso sobre CA-03 sigue pendiente. La pasada de MVP-20 requiere confirmar ambos SHA del candidato y conserva sus resultados como no ejecutados. [PR #145](https://github.com/Marilu-su/TakeAndGo/pull/145) · [PR #147](https://github.com/Marilu-su/TakeAndGo/pull/147)

---

### 2026-11-28 — Regresiones web del carrito y navegación de Cocina

- **TDD / Issue:** INC-01 e INC-03 en la pasada de MVP-18 / #115.
- **Autor humano:** Macarena Romero Olmo.
- **Herramienta/modelo:** Codex, sin variante de modelo consignada.
- **Prompt / instrucción utilizada:** Comparar resumen y payload con componentes reales del carrito, y retirar el enlace redundante de Cocina con cobertura DOM.

#### Problema

Un pedido observado mostró un adicional en el resumen y persistió sin él. Por separado, el empleado veía dos enlaces «Cocina».

#### Contexto dado a la IA

Evidencia de MVP-18, componentes reales de catálogo y carrito, `SessionShell`, JSDOM y React Testing Library existentes.

#### Propuesta de la IA

Interceptar HTTP para comprobar cuatro recorridos del carrito, incluida la combinación de variantes con y sin adicional. En navegación, eliminar el segundo enlace condicionado por `staff` y comprobar por DOM que el empleado vea uno y el administrador conserve «Cocina y retiros».

#### Validación humana

Macarena revisó la investigación y decidió detenerla sin cambios productivos para INC-01. También identificó en GitHub la condición redundante de Cocina. Codex verificó que los cuatro flujos del carrito conservaran adicionales y que la regresión del empleado fallara antes y pasara después del cambio. Las suites completas registraron 77 pruebas para carrito y 75 para Cocina, sin fallos u omisiones en las respectivas ramas. [PR #148](https://github.com/Marilu-su/TakeAndGo/pull/148) · [PR #149](https://github.com/Marilu-su/TakeAndGo/pull/149)

#### Correcciones o cambios hechos por el equipo

INC-01 quedó sin reproducir. Se retiró de la suite activa el caso artificial que agrupaba dos envíos antes de renderizar: ambas actualizaciones partían del mismo `lines` capturado y la segunda reemplazaba la primera línea. El resultado esperado para una corrección independiente es conservar ambas líneas. El cambio de Cocina eliminó solo el enlace redundante y conservó el acceso administrativo.

---

### 2026-11-28 — Contrato de health y documentación técnica de cierre

- **TDD / Issue:** P1-02, #99 y bloque documental #6, #18, #21, #27, #28, #29 y #30.
- **Autor humano:** Macarena Romero Olmo.
- **Herramienta/modelo:** Codex, sin variante de modelo consignada.
- **Prompt / instrucción utilizada:** Revisar compatibilidad del health de Render y documentar el sistema implementado, sus comandos y evidencias.

#### Problema

Cambiar el código HTTP de health afectaba el contrato de consumidores y el check de Render. La documentación principal también mezclaba requisitos obsoletos, alcance objetivo y configuración de demo.

#### Contexto dado a la IA

Comportamiento de `checkDatabaseConnection()`, portada web, pruebas del endpoint, ADR, workflows, manifiestos y evidencia de integración del 28/11.

#### Propuesta de la IA

Escalar el cambio de semántica de health al responsable de infraestructura y mantener el contrato vigente. Actualizar el README principal, la guía PostgreSQL y Prisma y la arquitectura implementada. Separar en T08 y en el diagrama cloud la evidencia histórica, la demo observada y la promoción objetivo.

#### Validación humana

Macarena indicó conservar el contrato y dejar P1-02 pendiente de acuerdo con Ivo. Codex verificó que la API responde HTTP `200` aun si `database` informa error. Contrastó los comandos con scripts y lockfiles, el modelo con Prisma, y documentó las limitaciones de la evidencia de despliegue. En la auditoría de CI, las 28 pruebas del selector y gate pasaron. [Contrato de health](apps/api/README.md#health-check) · [Infraestructura y CI](docs/architecture/T08-INFRAESTRUCTURA-CI-CD.md)

#### Correcciones o cambios hechos por el equipo

El cambio de health quedó sin implementar. La documentación conserva los SHA servidos y la verificación efectiva del monitoreo y las protecciones como pendientes. La validación Mermaid fue estructural. [README `6638709`](https://github.com/Marilu-su/TakeAndGo/commit/66387097cae29340d900c56e0bc3a12d4d5cd39b) · [Prisma `f56aede`](https://github.com/Marilu-su/TakeAndGo/commit/f56aedec25c672c1d422aea2cccfba810e6b6029) · [Arquitectura `4a00d2e`](https://github.com/Marilu-su/TakeAndGo/commit/4a00d2ee2820b0935ab1e325c1c4787ca709a0eb) · [Cloud `50ef7c1`](https://github.com/Marilu-su/TakeAndGo/commit/50ef7c17a20d575fc1dfde7c1db36fd2d80dbf5b)
