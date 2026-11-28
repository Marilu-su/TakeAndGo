# Arquitectura implementada de Take&Go

Take&Go tiene una aplicación web Next.js y una API modular Express. La web presenta el flujo de compra, cocina, retiro y administración. La API aplica permisos y reglas de negocio y persiste los datos en PostgreSQL mediante Prisma. Los nueve módulos de negocio se ejecutan en el mismo proceso de API y comparten la base. La demo usa Vercel para la web, Render para la API y Neon para PostgreSQL. [README principal](../../README.md) · [ADR de stack](ADR-0001-cloud-stack.md) · [Evidencia de integración](../qa/MVP-13-casos-prueba.md)

## Vista general

```mermaid
flowchart LR
    UI["Navegador y web Next.js"]
    AUTH["Neon Auth"]
    DB[("PostgreSQL mediante Prisma")]
    MP["Mercado Pago"]
    GEM["Gemini opcional"]
    subgraph API["API Express"]
        ROUTES["Routers HTTP"]
        AUTHZ["Resolución de actor"]
        JOBS["Procesos periódicos"]
        subgraph MODULES["Módulos de negocio"]
            ORG["Organization"]
            CUST["Customer"]
            CAT["Catalog"]
            STOCK["Stock"]
            ORD["Order"]
            PAY["Payment"]
            KIT["Kitchen"]
            PICK["Pickup"]
            MEN["MenIA"]
        end
        DATA["Repositorios y adaptadores de persistencia"]
        ROUTES --> AUTHZ
        ROUTES --> MODULES
        JOBS --> KIT
        JOBS --> PAY
        AUTHZ --> DATA
        MODULES --> DATA
    end
    UI -->|"HTTPS y JSON"| ROUTES
    UI -->|"Sesión vía Next.js"| AUTH
    AUTHZ -->|"JWKS"| AUTH
    DATA --> DB
    PAY -->|"Crear y consultar pagos, reembolsar"| MP
    MP -->|"Webhook"| ROUTES
    MEN -->|"Consulta de texto si está configurado"| GEM
```

### Organización del código

- **Web.** `src/app` organiza las páginas por acceso, cliente, staff y administración de buffet. Los componentes de `src/components` mantienen estado de interacción, como el carrito, la cola y el checkout. `src/lib` concentra el cliente HTTP, la obtención del token de sesión y utilidades de presentación. `SessionShell` carga el actor y presenta navegación por contexto. [Rutas web](../../apps/web/src/app/) · [Cliente de sesión](../../apps/web/src/lib/session.ts) · [SessionShell](../../apps/web/src/components/session-shell.tsx)
- **API.** `app.ts` compone la aplicación, instala CORS, logging y JSON, monta routers bajo `/api/v1` y registra el tratamiento de errores. `index.ts` abre el puerto y arranca los procesos periódicos. `shared` contiene tipos de actor, helpers HTTP y errores de dominio. La infraestructura común incluye autenticación y conexión Prisma. [Composición HTTP](../../apps/api/src/app.ts) · [Arranque](../../apps/api/src/index.ts) · [Código compartido](../../apps/api/src/shared/) · [Infraestructura común](../../apps/api/src/infrastructure/)

## Capas y dependencias

| Capa | Responsabilidad en el código |
| --- | --- |
| `domain` | Tipos y reglas de negocio, como estados del pedido, ventanas y autorización de catálogo. Algunos contratos de repositorio viven aquí, como `OrderRepository`. |
| `application` | Casos de uso que coordinan acciones, como crear un pedido, iniciar el pago o habilitar el retiro. También define puertos en módulos como Catalog y Pickup. |
| `infrastructure` | Routers Express, factories de composición, repositorios Prisma y adaptadores de proveedores. Algunos routers combinan validación y coordinación, como Order al consultar el catálogo. Stock expone varias operaciones del repositorio directamente a su router. |

`createApp(overrides)` combina dependencias predeterminadas con sustituciones explícitas. Las factories de módulos y los constructores de casos de uso conectan repositorios, puertos y relojes. Esto permite probar, por ejemplo, un router con un resolutor de actor simulado. Parte de la composición sigue siendo concreta: algunos routers reciben factories de Prisma directamente y el caso de uso de pedidos tiene un resolutor de catálogo Prisma predeterminado. Cada módulo organiza sus carpetas según sus necesidades. [Composición](../../apps/api/src/app.ts) · [Caso de uso de pedido](../../apps/api/src/modules/order/application/createOrderUseCase.ts)

```mermaid
flowchart TD
    WEB["Componente web y cliente HTTP"]
    HTTP["Router Express: resuelve actor y valida entrada"]
    USE["Caso de uso: coordina la operación"]
    RULE["Dominio: estados, reglas y contratos"]
    ADAPTER["Repositorio o adaptador de infraestructura"]
    PG[("PostgreSQL")]
    OUT["Respuesta JSON o error HTTP"]
    WEB --> HTTP
    HTTP --> USE
    USE --> RULE
    USE -->|"Mediante puerto donde existe"| ADAPTER
    ADAPTER --> PG
    USE -->|"Resultado"| HTTP
    HTTP --> OUT
```

El diagrama muestra el camino habitual de una operación como la creación de un pedido. El router puede aplicar reglas adicionales de autorización y traducir fallos de dominio a HTTP. Los errores inesperados pasan por el middleware general. [Router de pedidos](../../apps/api/src/modules/order/infrastructure/http/orderRoutes.ts) · [Errores de dominio](../../apps/api/src/shared/http/domainErrorHandler.ts)

### Módulos actuales

| Módulo | Responsabilidad y dependencias principales |
| --- | --- |
| Organization | Organizaciones, buffets, configuración, horarios y asignación de staff. Order consulta la configuración de horario a través de un adaptador y MenIA obtiene el contexto del buffet. |
| Customer | Alta de perfil, membresías y preferencias. Catalog usa la membresía para el acceso al buffet. Order usa preferencias y catálogo autorizado antes de crear el pedido. |
| Catalog | Categorías, productos, adicionales y disponibilidad. Usa los ámbitos de Organization, las membresías de Customer y la disponibilidad de Stock. Provee catálogo a Order y MenIA. |
| Stock | Saldos disponibles y reservados, movimientos, ajustes, reposición y revisión semanal. Order lo usa al reservar. Los adaptadores de Payment y Pickup coordinan sus propias escrituras de stock con estados de pedidos. |
| Order | Ventanas, reserva, snapshots, historial y cancelación. Combina horarios de Organization, catálogo y Stock. Expone el repositorio que reutilizan Kitchen y Payment. |
| Payment | Inicio y consulta de checkout, avisos, resultado del proveedor y compensación de pagos tardíos. Usa Order y un adaptador Prisma que coordina pago, pedido y stock. Tiene adaptadores para Mercado Pago y el proveedor simulado. |
| Kitchen | Cola y transiciones de preparación. Reutiliza el repositorio de Order. Finalizar preparación registra `preparedAt` y el proceso periódico habilita el retiro cuando corresponde. |
| Pickup | Emite QR y código manual para el titular, busca pedidos listos por código y confirma la entrega por staff autorizado. Usa adaptadores Prisma para actualizar pedido, credencial y stock conjuntamente. |
| MenIA | Consulta de texto sobre el catálogo disponible del buffet. Usa Customer, Organization y Catalog. La composición elige Gemini cuando está configurado y un respondedor determinístico en ausencia de esa configuración. La consulta se mantiene separada de la creación de pedidos. |

## Autenticación y autorización

La web obtiene la sesión mediante Neon Auth. El cliente solicita el token a `/api/auth/token` y lo envía como `Bearer` a Express. La API valida el JWT con JWKS, emisor y audiencia. El resolutor busca primero `StaffScope` por identidad autenticada. Para clientes usa el ID interno de `Customer` como `actor.userId`. El rol de aplicación se resuelve en la API y las operaciones validan el ámbito correspondiente.

- `CUSTOMER` accede al catálogo del buffet al que está asociado y a sus propios pedidos.
- `STORE_EMPLOYEE` opera cocina y retiro en el buffet asignado.
- `STORE_ADMIN` también puede operar cocina y retiro y administra el catálogo y stock del buffet asignado.
- `ORGANIZATION_ADMIN` gestiona su organización y sus buffets según la operación.

La navegación muestra opciones según el contexto de sesión. La comprobación de permisos se aplica en la API. El webhook de pagos usa una ruta pública y valida la firma cuando el secreto del proveedor está configurado. [ADR de autenticación](ADR-0002-autenticacion.md) · [Resolución de actor](../../apps/api/src/infrastructure/auth/createActorResolver.ts) · [Rutas de pago](../../apps/api/src/modules/payment/infrastructure/http/paymentRoutes.ts)

## Persistencia, transacciones y procesos periódicos

`getPrisma()` reutiliza el cliente del proceso con `PrismaPg`. Los repositorios que participan en una transacción reciben su cliente transaccional. La reserva bloquea el buffet y crea el pedido y sus snapshots junto con los cambios de inventario. Las transiciones condicionales de pago, pedido y stock protegen frente a resultados repetidos. La confirmación de retiro coordina el estado, la auditoría, la credencial y el consumo de stock. Una repetición con la credencial exacta devuelve el estado existente mediante `alreadyPickedUp: true`. La interpretación de CA-03 sigue pendiente de acuerdo. [Persistencia API](../../apps/api/README.md#modelo-e-integridad) · [Contrato de retiro](../contracts/MVP-12-retiro-qr-manual.md)

Ambos procesos arrancan al iniciar la API:

| Proceso | Frecuencia y efecto |
| --- | --- |
| Vencimiento | Cada 30 segundos libera reservas vencidas sin pagar y revisa pagos pendientes de pedidos recién vencidos para reconciliar aprobaciones tardías y compensarlas si corresponde. |
| Habilitación de retiro | Cada 10 segundos busca pedidos `PREPARING` con `preparedAt` registrado y cuya ventana prometida contiene el instante actual. La transición condicional marca `READY_FOR_PICKUP` solo si la ventana y el estado siguen vigentes. |

Cada proceso tiene un guard contra ejecuciones superpuestas dentro de la instancia. Las operaciones de base aplican sus propias condiciones de escritura. Los temporizadores viven en la API que los ejecuta. Un pedido preparado sin ventana o fuera de ella queda fuera de la activación automática. [Arranque y temporizadores](../../apps/api/src/index.ts) · [Vencimiento y pagos tardíos](../../apps/api/src/modules/payment/application/expireReservationsJob.ts) · [Activación de retiro](../../apps/api/src/modules/kitchen/application/activatePickupWhenEligibleUseCase.ts)

## Recorrido principal de un pedido

```mermaid
sequenceDiagram
    participant C as Web del cliente
    participant O as API Catalog y Order
    participant D as PostgreSQL
    participant P as API Payment
    participant M as Mercado Pago
    participant S as Web del staff
    participant K as API Kitchen y Pickup
    C->>O: Consulta catálogo y ventanas del día
    C->>O: Confirma ítems, adicionales y ventana
    O->>D: Crea pedido RESERVED y reserva stock en una transacción
    O-->>C: Pedido reservado
    C->>P: Inicia checkout
    P->>M: Crea preferencia de pago
    P-->>C: Enlace de checkout
    C->>M: Paga en el checkout
    opt Llega aviso del proveedor
        M->>P: Webhook de pago
        P->>M: Verifica resultado
        P->>D: Aplica aprobación si corresponde
    end
    C->>P: Consulta estado al regresar
    P->>M: Reconcilia si el pago sigue pendiente
    P-->>C: Pago aprobado y pedido confirmado
    S->>K: Inicia y finaliza preparación
    K->>D: Registra PREPARING y preparedAt
    K->>D: Proceso periódico habilita READY_FOR_PICKUP
    C->>K: Solicita QR o código manual
    K-->>C: Credencial de retiro
    S->>K: Confirma retiro con la credencial
    K->>D: Registra COMPLETED, auditoría y consumo de stock
    K-->>S: Resultado de retiro
```

El diagrama muestra una compra aprobada. El pago se inicia sobre una reserva vigente de cinco minutos. El retorno del checkout permite consultar el estado y la decisión de negocio se basa en la respuesta del proveedor. Ante rechazo o vencimiento se libera la reserva según el flujo aplicable. Para un retiro manual, el staff busca el pedido listo por código antes de confirmar. [Ventanas](../contracts/MVP-09-ventanas-retiro.md) · [Pago y webhook](../contracts/MVP-05-contrato-checkout.md) · [Checkout web](../contracts/MVP-10-checkout-web.md) · [Cocina](../contracts/MVP-11-cocina-operativa.md) · [Retiro](../contracts/MVP-12-retiro-qr-manual.md)

## Decisiones y límites actuales

- La API modular con una base compartida facilita transacciones que abarcan pedidos, pagos e inventario. El acoplamiento explícito entre módulos y el uso de Prisma en algunos adaptadores transversales requieren revisar ambos lados al cambiar contratos.
- La inyección por factories y constructores facilita pruebas con dobles. El alcance de la sustitución depende del punto de composición. Las pruebas de persistencia usan PostgreSQL local aislado o el servicio efímero de CI.
- Neon Auth delega la identidad y el repositorio conserva los roles de negocio. La combinación exige que API y web apunten al mismo entorno de Auth y que las asignaciones existan en PostgreSQL. [Infraestructura y CI/CD](T08-INFRAESTRUCTURA-CI-CD.md)
- Los procesos periódicos comparten la vida del proceso HTTP. El contrato vigente de `/health` conserva HTTP `200` mientras responde la API y expone el estado de PostgreSQL en el campo `database`. [Contrato de integración](CHK1-INTEGRATION-CONTRACT.md) · [Health de la API](../../apps/api/README.md#health-check)

El [Master V2.0](../reference/v2/TAKEANDGO_MASTER_V2_0.md) y el [diagrama cloud de referencia](../diagrams/cloud-architecture.md) describen una evolución más amplia. CocIA predictiva, voz en MenIA, pedidos futuros, notificaciones y fidelización forman parte de ese objetivo. La vista implementada de esta guía se limita al código versionado y a la infraestructura de demo documentada.
