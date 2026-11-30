# Take&Go — API

Backend modular de Take&Go con Node.js, TypeScript, Express, PostgreSQL y Prisma.

## Preparar la persistencia local

Usá **Node.js 24.22.0** y **npm 11.19.1**, las versiones fijadas por el repositorio. CI utiliza **PostgreSQL 16**. El lockfile de la API fija la CLI de Prisma en **7.10.1**, y `@prisma/client` y `@prisma/adapter-pg` en **7.10.0**. [Runtime y CI](../../docs/architecture/T08-INFRAESTRUCTURA-CI-CD.md#ci-y-runtime)

Prepará una instancia PostgreSQL local aislada con la base `takeandgo`, un rol de desarrollo propio y una contraseña exclusiva. El perfil habitual para pruebas escucha en `127.0.0.1:5434`. El [README principal](../../README.md#postgresql-y-prisma) incluye un ejemplo para iniciar PostgreSQL 16 con Docker. Confirmá el puerto, la base y el rol antes de usar la conexión.

Desde `apps/api`, ejecutá `npm ci` y copiá [`.env.example`](.env.example) a `.env`. En PowerShell, podés usar `Copy-Item .env.example .env` y `npm.cmd` si la política de ejecución bloquea `npm.ps1`.

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión de la API y de Prisma CLI. Formato local: `postgresql://ROL:CLAVE_LOCAL@127.0.0.1:5434/takeandgo`. Reemplazá los marcadores y codificá caracteres reservados de la contraseña cuando corresponda. |
| `PORT`, `CORS_ORIGIN` | Puerto de la API y origen de la web. Para el arranque local habitual, `3001` y `http://localhost:3000`. |
| `NEON_AUTH_URL` | Servicio de identidad requerido para peticiones autenticadas. Usá el mismo entorno de Auth autorizado en la web. Esta variable es independiente de la conexión PostgreSQL. |
| `PAYMENT_PROVIDER` | Usá `fake` para desarrollo local con pagos simulados. |

Guardá los valores reales fuera de Git. Una variable de proceso ya definida puede prevalecer sobre el valor de `.env`. Comprobá el destino efectivo antes de ejecutar comandos que escriban en la base.

## Prisma Client, migraciones y seed

Los comandos se ejecutan desde `apps/api`. [`prisma7.config.ts`](prisma7.config.ts) selecciona [el esquema](prisma/schema.prisma), [el directorio de migraciones](prisma/migrations/), la conexión y el comando de seed.

| Operación | Comando |
| --- | --- |
| Generar o regenerar Prisma Client | `npm run db:generate -- --config prisma7.config.ts` |
| Aplicar migraciones versionadas pendientes | `npm run db:deploy -- --config prisma7.config.ts` |
| Crear y aplicar una migración en una base local de desarrollo | `npm run db:migrate -- --config prisma7.config.ts --name nombre_descriptivo` |
| Cargar datos iniciales en la base local de desarrollo | `npm run db:seed -- --config prisma7.config.ts` |
| Inspeccionar la base local con Prisma Studio | `npm run db:studio -- --config prisma7.config.ts` |

`npm ci` también ejecuta `prisma generate` mediante `postinstall`. El cliente generado queda en `src/generated/prisma` y se mantiene fuera de Git. Para preparar una base nueva, aplicá las migraciones versionadas y, si necesitás datos de demo, ejecutá el seed. Para cambiar el modelo, revisá el SQL generado y versioná el esquema junto con la nueva migración. Conservá el historial de migraciones ya integradas.

El [seed](prisma/seed.ts) prepara la organización UTN FRLP, el buffet SIS001, su horario de retiro, tres categorías, tres productos, dos adicionales, sus asociaciones y saldos iniciales. Usa `upsert` con actualizaciones vacías para conservar registros y saldos existentes. Las cuentas de Auth, asignaciones de staff, pedidos y pagos se preparan por separado.

## Modelo e integridad

| Área | Entidades y relaciones principales |
| --- | --- |
| Organización e identidad | `Organization` agrupa `Store`. Cada buffet tiene código único y puede tener un `StorePickupSchedule`. `CustomerStoreMembership` vincula clientes y buffets con clave compuesta. `StaffScope` vincula un usuario autenticado con su organización y, según el rol, con un buffet. |
| Catálogo y stock | `Category`, `Product` y `Addition` pertenecen a un buffet. Las claves foráneas compuestas mantienen las relaciones categoría–producto y producto–adicional dentro del mismo buffet. Cada producto o adicional con seguimiento tiene un registro de stock único. `StockMovement` registra los cambios de inventario. |
| Pedido y retiro | `Order` pertenece a un cliente y buffet, con número único dentro del buffet. `OrderItem` y `OrderItemAddition` conservan nombres y precios históricos aunque se elimine el vínculo al catálogo. `PickupToken` guarda un hash único vinculado al pedido. |
| Pago | `Payment` tiene una relación única por pedido e identificadores de proveedor únicos cuando existen. `PaymentCompensation` registra a lo sumo una compensación por pago. |

El esquema documenta relaciones y claves. El SQL de migraciones añade reglas como el orden y los límites de los horarios de retiro. La unicidad del nombre activo de una categoría usa `storeId` y `activeNameKey`. [Esquema Prisma](prisma/schema.prisma) · [Migración de horarios](prisma/migrations/20261127220000_horario_buffet_demo/migration.sql)

Los repositorios reutilizan [`getPrisma()`](src/infrastructure/database/prisma.ts), que inicializa el cliente una vez por proceso con `PrismaPg` y `DATABASE_URL`. Cuando un flujo comparte una transacción, los repositorios reciben su cliente transaccional.

- **Pedido y stock.** La creación de la reserva toma un bloqueo transaccional por buffet y escribe pedido, ítems, adicionales, saldos y movimientos en la misma transacción. Si falla la reserva, se revierte la creación. [Adaptador de reservas](src/modules/order/infrastructure/prismaOrderReservation.ts)
- **Pago y vencimiento.** El adaptador aplica transiciones condicionales de pago y pedido, y libera stock cuando corresponde dentro de la transacción. Las claves únicas y las condiciones de estado limitan la repetición de efectos. [Adaptador de pago y stock](src/modules/payment/infrastructure/prismaPaymentOrderStockAdapter.ts) · [Contrato de checkout](../../docs/contracts/MVP-05-contrato-checkout.md)
- **Retiro.** La confirmación efectiva registra actor, fecha y método, y consume el reservado en la misma transacción. Repetir la credencial exacta devuelve el estado existente y conserva stock y auditoría. [Contrato de retiro](../../docs/contracts/MVP-12-retiro-qr-manual.md)

## Entornos y pruebas de persistencia

| Entorno | Uso |
| --- | --- |
| PostgreSQL local | Desarrollo, migraciones, seed y pruebas de persistencia en una instancia aislada identificada. |
| GitHub Actions | PostgreSQL 16 efímero por job, en el perfil `127.0.0.1:5434/takeandgo`. El workflow aplica migraciones antes de ejecutar la suite. |
| Neon | Persistencia gestionada del entorno desplegado. Las conexiones y los cambios de esquema se gestionan como parte del despliegue autorizado. |

**Está prohibido ejecutar pruebas de persistencia contra Neon o cualquier base compartida.** Para pruebas sin persistencia, ejecutá `npm test` con `DATABASE_URL` ausente del entorno del proceso. Para persistencia, verificá listener, base, rol e identidad de la instancia local antes de habilitarla. Exportá la conexión autorizada en el proceso de pruebas. El guard se precarga por npm y se importa en los archivos de persistencia para cubrir la ejecución directa. Rechaza una URL explícita fuera del perfil sin mostrar credenciales. La comprobación de URL por sí sola no acredita la identidad de la instancia.

Las integraciones con verificación de identidad conservan sus controles adicionales. El perfil específico de E.2 exige activación explícita, rol dedicado, base descartable y verificación de su marcador. [Guard de pruebas](test/support/testDatabaseUrl.ts) · [API CI](../../.github/workflows/api-ci.yml) · [Procedimiento E.2](../../docs/contracts/MVP-09-integracion-E2.md) · [Arquitectura cloud](../../docs/diagrams/cloud-architecture.md)

## Ejecución

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Compila a JavaScript en `dist` |
| `npm start` | Ejecuta la versión compilada |
| `npm test` | Ejecuta los tests con el guard de conexión |
| `npm run typecheck` | Verifica tipos sin compilar |

## Health check

Mientras la API responde, `GET /health` devuelve HTTP `200`, `status: "ok"`, `service: "take-and-go-api"` y un `timestamp` ISO 8601. La disponibilidad de PostgreSQL se lee en `database`. El valor es `"ok"` si responde `SELECT 1`, y `"error"` ante un fallo de conexión, configuración ausente o vencimiento del timeout de tres segundos. [Comprobación de base](src/infrastructure/database/checkDatabase.ts) · [Contrato de integración](../../docs/architecture/CHK1-INTEGRATION-CONTRACT.md#health-check-del-backend)

## Endpoints

### Organización y buffets

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/v1/organizations/:organizationId/stores` | Crea un buffet en la organización (solo ORGANIZATION_ADMIN de esa organización) |

Cuerpo:

```json
{
  "name": "Buffet Sistemas",
  "code": "SIS001"
}
```

| Código | Caso |
| --- | --- |
| `201` | Buffet creado, en estado `PENDING_SETUP` |
| `400` | Faltan `name` o `code` (`INVALID_REQUEST`) |
| `401` | Usuario no autenticado (`UNAUTHENTICATED`) |
| `403` | El usuario no administra esa organización (`FORBIDDEN`) |
| `404` | La organización no existe (`ORGANIZATION_NOT_FOUND`) |
| `409` | El código ya existe (`STORE_CODE_ALREADY_EXISTS`) |
| `422` | Código o nombre inválidos (`INVALID_STORE_CODE`, `INVALID_STORE_NAME`) |

### Categorías

Solo el administrador del buffet (STORE_ADMIN) puede administrar sus categorías.

Dentro de un mismo buffet no puede haber dos categorías **activas** con el mismo nombre. La comparación no distingue mayúsculas de minúsculas e ignora los espacios al principio y al final ("Bebidas", "bebidas" y " BEBIDAS " son el mismo nombre). Las categorías desactivadas no cuentan: al desactivar una categoría, su nombre queda libre para una nueva. Buffets diferentes pueden usar los mismos nombres.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/v1/stores/:storeId/categories` | Crea una categoría (cuerpo: `{ "name": "Bebidas" }`) |
| `GET` | `/api/v1/stores/:storeId/categories` | Lista todas las categorías del buffet, activas e inactivas |
| `PATCH` | `/api/v1/stores/:storeId/categories/:categoryId` | Renombra una categoría (cuerpo: `{ "name": "Bebidas frías" }`) |
| `POST` | `/api/v1/stores/:storeId/categories/:categoryId/deactivate` | Desactiva una categoría sin borrarla |

| Código | Caso |
| --- | --- |
| `200` / `201` | Operación exitosa |
| `400` | Falta `name` (`INVALID_REQUEST`) |
| `401` | Usuario no autenticado (`UNAUTHENTICATED`) |
| `403` | El usuario no administra ese buffet (`FORBIDDEN`) |
| `404` | El buffet o la categoría no existen (`STORE_NOT_FOUND`, `CATEGORY_NOT_FOUND`) |
| `409` | Ya existe una categoría activa con ese nombre en el buffet (`CATEGORY_NAME_ALREADY_EXISTS`) |
| `422` | Nombre inválido (`INVALID_CATEGORY_NAME`) |

### Productos

Solo el administrador del buffet (STORE_ADMIN) puede administrar sus productos. Los precios se expresan en **centavos** como números enteros (por ejemplo, `150000` = $1.500) para evitar errores de redondeo. El tiempo base de preparación se expresa en **segundos**.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/v1/stores/:storeId/products` | Crea un producto |
| `GET` | `/api/v1/stores/:storeId/products` | Lista los productos del buffet, activos e inactivos |
| `PATCH` | `/api/v1/stores/:storeId/products/:productId` | Modifica uno o más campos de un producto |
| `POST` | `/api/v1/stores/:storeId/products/:productId/deactivate` | Desactiva un producto sin borrarlo |
| `GET` | `/api/v1/stores/:storeId/products/:productId/additions` | Lista los adicionales configurados para el producto |
| `PUT` | `/api/v1/stores/:storeId/products/:productId/additions` | Reemplaza la lista de adicionales del producto |

Cuerpo para crear un producto (`description` es opcional):

```json
{
  "categoryId": "id-de-la-categoria",
  "name": "Café con leche",
  "description": "Taza grande",
  "priceCents": 150000,
  "basePreparationSeconds": 120
}
```

Cuerpo para configurar adicionales (una lista vacía quita todos):

```json
{
  "additionIds": ["id-adicional-1", "id-adicional-2"]
}
```

La categoría y los adicionales deben pertenecer al mismo buffet que el producto. Esta regla también está garantizada por la base de datos mediante claves foráneas compuestas. Configurar adicionales es una operación atómica: si algún adicional es inválido, no se guarda ningún cambio.

### Adicionales

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/v1/stores/:storeId/additions` | Crea un adicional (cuerpo: `{ "name": "Queso", "priceCents": 30000 }`) |
| `GET` | `/api/v1/stores/:storeId/additions` | Lista los adicionales del buffet, activos e inactivos |
| `PATCH` | `/api/v1/stores/:storeId/additions/:additionId` | Modifica el nombre o el precio |
| `POST` | `/api/v1/stores/:storeId/additions/:additionId/deactivate` | Desactiva un adicional sin borrarlo |

El tiempo extra de preparación por adicional no se configura en cada adicional: es un único valor por buffet (30 segundos por defecto), que se incorporará junto con los parámetros de planificación de cocina.

### Errores de productos y adicionales

| Código | Caso |
| --- | --- |
| `400` | Faltan campos, tienen un tipo incorrecto o la modificación no indica ningún campo (`INVALID_REQUEST`) |
| `401` | Usuario no autenticado (`UNAUTHENTICATED`) |
| `403` | El usuario no administra ese buffet (`FORBIDDEN`) |
| `404` | El buffet, el producto o el adicional no existen (`STORE_NOT_FOUND`, `PRODUCT_NOT_FOUND`, `ADDITION_NOT_FOUND`) |
| `422` | Nombre, precio o tiempo inválidos (`INVALID_PRODUCT_NAME`, `INVALID_ADDITION_NAME`, `INVALID_PRICE`, `INVALID_PREPARATION_TIME`), o categoría o adicional de otro buffet (`INVALID_CATEGORY_SCOPE`, `INVALID_ADDITION_SCOPE`) |

### Catálogo del buffet

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v1/stores/:storeId/catalog` | Devuelve el catálogo del buffet tal como lo ve el cliente |

El catálogo agrupa los productos por categoría e incluye, para cada producto, su precio base, su tiempo de preparación y sus adicionales con el precio de cada uno. Solo muestra lo que se puede pedir:

- categorías, productos y adicionales **activos** (una categoría desactivada oculta todos sus productos);
- productos y adicionales **con disponibilidad**;
- categorías que tengan al menos un producto para mostrar.

```json
{
  "storeId": "id-del-buffet",
  "categories": [
    {
      "id": "id-categoria",
      "name": "Bebidas",
      "products": [
        {
          "id": "id-producto",
          "name": "Café con leche",
          "description": null,
          "priceCents": 150000,
          "basePreparationSeconds": 120,
          "additions": [
            { "id": "id-adicional", "name": "Leche de almendras", "priceCents": 50000 }
          ]
        }
      ]
    }
  ]
}
```

**Quién puede verlo:**

| Rol | Acceso |
| --- | --- |
| CUSTOMER | Si está asociado al buffet |
| STORE_EMPLOYEE / STORE_ADMIN | Si pertenece a ese buffet |
| ORGANIZATION_ADMIN y otros | No (`403`) |

**Disponibilidad:** el catálogo oculta los productos y adicionales sin stock disponible. Un producto o adicional sin registro de stock se considera de stock no controlado y se muestra como disponible (`StockCatalogAvailability`).

**Uso desde otros módulos:** pedidos y MenIA deben obtener el catálogo mediante `getStoreCatalog` de `catalogModule`, sin acceder a las tablas del catálogo.

### Stock

Solo el administrador del buffet (STORE_ADMIN) puede consultar y modificar el stock. Todas las operaciones de stock de un buffet se serializan con la reserva de pedidos (bloqueo por buffet), para que un ajuste no pise reservas simultáneas. Cada cambio queda registrado como movimiento con cantidad, motivo, actor y momento.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v1/stores/:storeId/stock` | Stock disponible y reservado de cada producto y adicional |
| `PUT` | `/api/v1/stores/:storeId/stock` | Ajuste: fija el disponible (`{ "productId" o "additionId", "availableStock", "reason" }`) |
| `POST` | `/api/v1/stores/:storeId/stock/restock` | Reposición: suma unidades (`{ "productId" o "additionId", "quantity", "reason" }`) |
| `GET` | `/api/v1/stores/:storeId/stock/movements?limit=50` | Historial de movimientos, del más reciente al más antiguo (máximo 200) |
| `POST` | `/api/v1/stores/:storeId/stock/weekly-review` | Revisión semanal: registra lo contado (`{ "items": [{ "productId" o "additionId", "countedStock" }] }`) |
| `GET` | `/api/v1/stores/:storeId/stock/weekly-review` | Indica si la revisión de la semana actual está hecha |

**Revisión semanal:** el administrador carga las unidades contadas físicamente. El disponible pasa a ser lo contado menos lo reservado por pedidos. La operación es todo o nada: si un ítem es inválido, no se guarda ninguno. Si lo contado es menor que lo reservado, se rechaza con `STOCK_BELOW_RESERVED` (`422`). La semana empieza el lunes a las 00:00, hora de Argentina (UTC-3, sin horario de verano).

| Código | Caso |
| --- | --- |
| `400` | Datos inválidos (`INVALID_REQUEST`) |
| `401` / `403` | Sin autenticación o sin permisos sobre el buffet |
| `404` | Producto o adicional de otro buffet (`PRODUCT_NOT_FOUND`, `ADDITION_NOT_FOUND`) |
| `422` | Cantidad contada menor que la reservada (`STOCK_BELOW_RESERVED`) |

## Autenticación

La autenticación se realiza con **Neon Auth** (ver `docs/architecture/ADR-0002-autenticacion.md`). La API no maneja contraseñas: verifica el JWT que envía el frontend en cada request.

```
Authorization: Bearer <token>
```

A partir del token, la API identifica al usuario:

1. Si tiene un rol de staff (`StaffScope`), actúa como `ORGANIZATION_ADMIN`, `STORE_ADMIN` o `STORE_EMPLOYEE`.
2. Si no, si está registrado como cliente, actúa como `CUSTOMER`.
3. Si no tiene ninguno de los dos, no tiene permisos y los endpoints protegidos responden `401`.

Los roles y permisos se deciden en este backend. El rol genérico que incluye el JWT de Neon Auth no se usa.

### Endpoints de identidad

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v1/me` | Devuelve el usuario autenticado: rol, organización y buffet |
| `POST` | `/api/v1/me/customer` | Registra como cliente al usuario autenticado (cuerpo: `{ "name": "Ana" }`). El email se toma del token |

### Obtener un token de prueba

```bash
npx tsx scripts/get-test-token.ts <email> <contraseña> [nombre]
```

Con nombre, crea la cuenta en Neon Auth antes de iniciar sesión. El token dura 15 minutos.

### Asignar roles de staff

La administración de staff desde la aplicación queda fuera del alcance del MVP. Para asignar roles se usa un script (el usuario debe haber creado su cuenta antes):

```bash
npx tsx scripts/assign-staff-role.ts <email> STORE_ADMIN <código-de-buffet>
npx tsx scripts/assign-staff-role.ts <email> STORE_EMPLOYEE <código-de-buffet>
npx tsx scripts/assign-staff-role.ts <email> ORGANIZATION_ADMIN <id-de-organización>
```

Cada usuario tiene como máximo un rol de staff: asignar uno nuevo reemplaza el anterior. Los roles se vinculan al id del usuario, no a su email, porque el registro en Neon Auth es abierto y no verifica el email.