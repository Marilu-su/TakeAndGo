# Take&Go

Take&Go es una plataforma de pedidos anticipados para buffets de universidades, empresas y otras organizaciones. Ayuda a reducir las filas y a coordinar la preparación y el retiro de pedidos.

## Alcance del MVP

- El cliente inicia sesión, se asocia a un buffet, consulta el catálogo y arma un pedido con productos y adicionales. MenIA acepta consultas de texto sobre el catálogo del buffet.
- El cliente elige una ventana de retiro para el día y dispone de cinco minutos para pagar mientras se reserva el stock. El flujo contempla checkout de prueba con Mercado Pago, rechazo y vencimiento de reservas.
- El staff prepara el pedido en cocina y registra el retiro por QR o código manual. La API conserva la auditoría de la entrega y aplica los permisos por buffet.
- El administrador de buffet gestiona catálogo y stock, con registro de ajustes y reposiciones.

El [Master V2.0](docs/reference/v2/TAKEANDGO_MASTER_V2_0.md) y los [TDD](docs/reference/v2/tdds/TDD_INDEX_V1.md) incluyen funciones planificadas como pedidos para fechas futuras, MenIA por voz, CocIA predictiva, notificaciones, gestión de no retiro, puntos y canjes. La [matriz MVP-13](docs/qa/MVP-13-casos-prueba.md) reúne los casos de prueba y la evidencia de integración de MVP-18.

## Aplicación pública

- [Web de demo en Vercel](https://take-and-go-web.vercel.app/)
- [API de demo en Render](https://takeandgo.onrender.com/)

Estas son las URLs registradas en la [pasada de integración del 28/11/2026](docs/qa/MVP-13-casos-prueba.md#evidencia-de-integración-de-mvp-18--28112026). Los SHA del candidato de defensa requieren confirmación por separado.

## Tecnologías y repositorio

| Ruta | Contenido |
| --- | --- |
| [apps/web](apps/web/) | Next.js 16.4.6, React 19.2.8 y TypeScript. |
| [apps/api](apps/api/) | API modular con Node.js, Express 5 y TypeScript. PostgreSQL y Prisma 7 para persistencia. |
| [apps/api/prisma](apps/api/prisma/) | Esquema, migraciones versionadas y seed de desarrollo. |
| [docs](docs/) | Arquitectura, contratos, casos de QA y referencias de producto. |
| [.github/workflows](.github/workflows/) | GitHub Actions para CI y despliegue web. |

El acceso autenticado usa Neon Auth. El checkout de integración usa Mercado Pago con cuentas de prueba. La web pública se despliega en Vercel y la API de demo corre en Render.

## Ejecutar en local

### Requisitos e instalación

Usá Git, **Node.js 24.22.0**, **npm 11.19.1** y **PostgreSQL 16** como referencia de CI. Docker es opcional para ejecutar PostgreSQL. Las versiones de Node y npm están fijadas en [`.node-version`](.node-version) y los manifiestos de [API](apps/api/package.json) y [web](apps/web/package.json).

```bash
git clone https://github.com/Marilu-su/TakeAndGo.git
cd TakeAndGo
(cd apps/api && npm ci)
(cd apps/web && npm ci)
```

En PowerShell, entrá a cada aplicación por separado y usá `npm.cmd` si la política de ejecución bloquea `npm.ps1`. Creá `apps/api/.env` y `apps/web/.env.local` copiando los respectivos archivos `.env.example`.

### Variables de entorno

| Archivo | Valores y propósito |
| --- | --- |
| [API, plantilla](apps/api/.env.example) | `PORT=3001`, `CORS_ORIGIN=http://localhost:3000` y `FRONTEND_URL=http://localhost:3000`. Configurá `DATABASE_URL` para la instancia local. Usá `PAYMENT_PROVIDER=fake` para simular pagos y dejá `PUBLIC_API_URL` vacío en local. |
| [Web, plantilla](apps/web/.env.example) | `NEXT_PUBLIC_API_URL=http://localhost:3001`. |
| Autenticación | Para recorrer pantallas autenticadas, configurá `NEON_AUTH_URL` en la API y `NEON_AUTH_BASE_URL` en la web con el mismo entorno de Auth autorizado. Generá un secreto local de al menos 32 caracteres para `NEON_AUTH_COOKIE_SECRET`. El seed prepara datos de negocio. Las cuentas y los ámbitos se preparan por separado. |
| MenIA | Con `MENIA_API_KEY` vacío, la API usa el respondedor determinístico local. La integración con Gemini se configura en la API. |

Mantené los archivos de entorno locales fuera de Git. Para configuraciones de integración y sandbox, consultá [T08](docs/architecture/T08-INFRAESTRUCTURA-CI-CD.md) y el [contrato de checkout](docs/contracts/MVP-05-contrato-checkout.md).

### PostgreSQL y Prisma

Creá una instancia local aislada. El perfil habitual de persistencia usa `127.0.0.1:5434/takeandgo`, con un rol y contraseña locales. El repositorio no incluye un Docker Compose versionado. Si elegís Docker, definí `POSTGRES_PASSWORD` con una contraseña exclusiva de desarrollo en la sesión antes de ejecutar este comando. Usá una instancia identificada si el puerto ya está ocupado.

```bash
docker run -d --name takeandgo-local -p 127.0.0.1:5434:5432 -e POSTGRES_DB=takeandgo -e POSTGRES_USER=takeandgo_local -e POSTGRES_PASSWORD postgres:16
docker exec takeandgo-local pg_isready -U takeandgo_local -d takeandgo
```

Usá en `DATABASE_URL` una URL como `postgresql://takeandgo_local:CONTRASEÑA_LOCAL@127.0.0.1:5434/takeandgo`, reemplazando el marcador y codificando los caracteres reservados de la contraseña si corresponde. Confirmá la identidad y el destino local antes de aplicar migraciones o cargar datos.

Desde `apps/api`:

```bash
npm run db:generate -- --config prisma7.config.ts
npm run db:deploy -- --config prisma7.config.ts
```

`npm ci` ejecuta la generación de Prisma Client mediante `postinstall`. El primer comando permite regenerarlo explícitamente. `db:deploy` aplica las [migraciones versionadas](apps/api/prisma/migrations/) con la [configuración Prisma del repositorio](apps/api/prisma7.config.ts). Si necesitás datos iniciales para probar la aplicación, ejecutá `npm run db:seed -- --config prisma7.config.ts` únicamente sobre tu base local de desarrollo.

### Arranque

1. Desde `apps/api`, ejecutá `npm run dev`. La API responde en [localhost:3001](http://localhost:3001/health). En `GET /health`, verificá `database: "ok"`: HTTP `200` por sí solo indica que responde la API.
2. Desde `apps/web`, ejecutá `npm run dev` y abrí [localhost:3000](http://localhost:3000).
3. Para ejecutar la versión compilada, corré `npm run build` y luego `npm start` en cada aplicación.

## Validación y colaboración

| Aplicación | Pruebas | Tipos | Build |
| --- | --- | --- | --- |
| API (`apps/api`) | `npm test` | `npm run typecheck` | `npm run build` |
| Web (`apps/web`) | `npm test` | `npm run typecheck` | `npm run build` |

En un checkout nuevo de la web, generá los tipos de Next con `npm exec -- next typegen` antes del typecheck. El análisis estático se ejecuta con `npm run lint`.

**Está prohibido ejecutar pruebas de persistencia contra Neon o cualquier base compartida.** Para pruebas de API sin persistencia, ejecutá `npm test` sin `DATABASE_URL` en el entorno del proceso. Para integrar con persistencia, proporcioná explícitamente la conexión del PostgreSQL local aislado y verificá listener, base, rol e identidad de la instancia antes de ejecutar las pruebas. El guard valida el perfil de conexión. Consultá el [procedimiento de integración aislada](docs/contracts/MVP-09-integracion-E2.md) para el perfil específico de E.2.

GitHub Actions selecciona las comprobaciones de API y web según los cambios del PR. El despliegue web documentado se dispara ante pushes relevantes a `develop` o manualmente. Para trabajar en el repositorio, seguí el flujo de ramas, revisión cruzada y pull requests de [CONTRIBUTING.md](CONTRIBUTING.md). [CI/CD y entornos](docs/architecture/T08-INFRAESTRUCTURA-CI-CD.md)

## Documentación técnica

- [Guía de API](apps/api/README.md) y [guía web](apps/web/README.md). Para versiones, comandos de arranque y despliegue vigentes, usá este README y T08.
- [Arquitectura implementada y módulos](docs/architecture/ARQUITECTURA-IMPLEMENTADA.md), [decisión de arquitectura](docs/architecture/ADR-0001-cloud-stack.md), [diagrama cloud de referencia](docs/diagrams/cloud-architecture.md) y [ADR de autenticación](docs/architecture/ADR-0002-autenticacion.md).
- Contratos de [ventanas de retiro](docs/contracts/MVP-09-ventanas-retiro.md), [checkout web](docs/contracts/MVP-10-checkout-web.md), [cocina](docs/contracts/MVP-11-cocina-operativa.md) y [retiro QR y manual](docs/contracts/MVP-12-retiro-qr-manual.md).
- [Registro de decisiones asistidas por IA](AI-DECISIONS.md).

Proyecto de Desarrollo de Software Cloud, UTN Facultad Regional La Plata, ciclo 2026.
