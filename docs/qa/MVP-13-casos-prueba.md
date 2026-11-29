# MVP-13 · Casos de prueba del MVP

T31 prepara los datos, pasos y resultados esperados de [#108](https://github.com/Marilu-su/TakeAndGo/issues/108). CP-01 a CP-06 cubren el criterio de cierre. CP-07 complementa el recorrido de retiro. La ejecución pública y el registro de resultados corresponden a [MVP-20 #114](https://github.com/Marilu-su/TakeAndGo/issues/114), sobre el candidato publicado de MVP-04.

## Preparación común

1. Ivo confirma las URL web y API, el entorno, los SHA desplegados y la disponibilidad del proceso periódico. Registrar fecha, hora y zona del ensayo. Verificar que el ambiente de demo y el proveedor de pago sean los autorizados.
2. El equipo de MVP-02 confirma Buffet Sistemas activo (`SIS001`), horarios, catálogo y saldo real. La configuración integrada usa `America/Argentina/Buenos_Aires`, apertura 08:00, cierre digital 21:30 y cierre operativo 22:00. Usar una ventana que ofrezca efectivamente la aplicación ese día. El inicio requiere al menos 20 minutos desde la solicitud, incluidos hasta cinco minutos para pagar. La ventana dura cinco minutos y la tolerancia otros cinco. La tolerancia debe terminar estrictamente antes del cierre operativo. Confirmar la configuración en el SHA desplegado. [PR #131](https://github.com/Marilu-su/TakeAndGo/pull/131) · [Contrato MVP-09](../contracts/MVP-09-ventanas-retiro.md)
3. El seed de referencia de [PR #130](https://github.com/Marilu-su/TakeAndGo/pull/130) contiene Café con leche (30 unidades iniciales), Sándwich de miga (20) y Medialuna (30). Los adicionales Leche de almendras (10) y Medialuna extra (15) están vinculados a Café con leche. Los números son del seed, y el saldo del ensayo se registra antes de cada caso. Usar un Café con leche y un adicional disponible para comprobar ambos tipos de inventario cuando corresponda. Si faltan datos o stock, registrar el bloqueo y coordinar su preparación mediante el flujo autorizado de MVP-02 antes de ensayar.
4. Obtener un `CUSTOMER` asociado a SIS001, un `STORE_EMPLOYEE` de SIS001 y otro `STORE_EMPLOYEE` de un segundo buffet real del ambiente de prueba. El equipo de demo asigna los ámbitos antes de la ejecución. Usar sesiones de navegador separadas y verificar sus roles. Lauti proporciona el acceso al sandbox autorizado y las cuentas de prueba de comprador y vendedor por el canal del equipo. La documentación no contiene credenciales. [Evidencia local de roles](../architecture/T08-INFRAESTRUCTURA-CI-CD.md) · [MVP-05, sandbox](../contracts/MVP-05-contrato-checkout.md#7-cómo-probar-un-pago-en-el-sandbox)
5. Usar un pedido nuevo por caso, salvo que un mismo intento sea el objeto de repetición dentro del caso. Capturar ID de pedido, estados y saldos `availableStock` y `reservedStock` de las líneas. Usar evidencia autorizada de lectura para los movimientos por referencia de pedido. Evitar operaciones simultáneas sobre el mismo stock o identificarlas por referencia. En evidencia compartida, ocultar tokens, QR, códigos manuales, cabeceras de autenticación y datos de pago.
6. Al terminar, conservar la trazabilidad de los pedidos completados. Para reservas pendientes usar la cancelación autorizada o dejar que el proceso de expiración las libere. Etiquetar los pedidos de ensayo con su ID en el registro, sin editar estados, balances ni auditoría en la base pública. Los fixtures de pruebas automatizadas se crean y eliminan exclusivamente en el entorno aislado.

### Borde del horario digital de SIS001

| Hora local de la solicitud | Resultado esperado | Evidencia |
| --- | --- | --- |
| 21:29:00 | Si se cumplen las demás precondiciones, se puede reservar para las 21:49. La ventana termina a las 21:54 y la tolerancia a las 21:59. | La prueba local de #131 obtuvo `201` y `RESERVED`. |
| Desde 21:29:01 y antes de las 21:30:00 | El redondeo al minuto siguiente desplaza el primer inicio posible a las 21:50. La tolerancia terminaría a las 22:00, por lo que no hay una ventana válida. | Resultado derivado del redondeo y del límite estricto en el código integrado. |
| 21:30:00 | Cierra el canal digital. El pedido para la ventana anteriormente ofrecida se rechaza. | La prueba local de #131 obtuvo `409 PICKUP_WINDOW_UNAVAILABLE` y comprobó que no hubo escrituras. |

La verificación de estos límites en el despliegue público queda pendiente de MVP-20. [Prueba local de creación de pedidos](../../apps/api/test/modules/order/createOrderPickupWindow.test.ts) · [Regla de generación de ventanas](../../apps/api/src/modules/order/domain/pickupWindow.ts)

### Evidencia local y alcance

| Frente | Evidencia previa | Alcance pendiente |
| --- | --- | --- |
| Reserva y checkout | MVP-09 verificó creación, ventana y stock con PostgreSQL. MVP-10 verificó la UI con respuestas simuladas. El repositorio incluye pruebas de confirmación, rechazo, expiración y avisos duplicados en `paymentConfirmationPersistence.test.ts`, `paymentOrderStockPersistence.test.ts`, `paymentRoutes.test.ts` y `expireReservationsJob.test.ts`. | Navegador real, proveedor sandbox y ejecución pública para los casos de este documento. |
| Cocina | El PR #132 se integró en `develop` en `15c4fec426f4aa877fb4c545e5db163302b5efc0` y la issue #107 está cerrada. La validación local comprobó la cola, el aislamiento y la activación periódica con PostgreSQL. | Verificar en navegador y en el entorno público. Registrar el SHA del candidato. |
| Retiro | El checkpoint local `fa506df2679f2a83f9b9c6278aa91dece31aeaef` conserva 25 pruebas unitarias/HTTP sin PostgreSQL, dos integraciones de persistencia/concurrencia, ocho pruebas DOM dirigidas y una integración HTTP con dos pedidos y PostgreSQL, todas aprobadas. | El checkpoint no está incorporado a `develop`. Pendientes la comprobación en navegador, lectura de QR con escáner, interfaz de staff y resolución del criterio HTTP de reutilización. |

[Contrato MVP-10](../contracts/MVP-10-checkout-web.md) · [Contrato MVP-11 integrado](../contracts/MVP-11-cocina-operativa.md) · [PR #132](https://github.com/Marilu-su/TakeAndGo/pull/132) · [Plan del checkpoint](https://docs.google.com/document/d/1HP8r4fZtZ1CRMrANtDGg-p33-y-NDrQ1KLqxvJ-DVpA)

## CP-01 — Compra exitosa

**Objetivo y trazabilidad.** Completar un pedido nuevo desde catálogo hasta retiro. #104, #106, #107, #109, #115 y #57.

**Roles, datos y dependencias.** Cliente y staff de SIS001, ventana del día, producto y adicional, sandbox de MVP-18 y candidato de MVP-20. Aplicar la preparación común. Reservar tiempo para completar la entrega dentro de la ventana y tolerancia.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Abrir el catálogo, agregar producto y adicional y elegir una ventana ofrecida. Registrar saldos y horario. | Los ítems están disponibles y la ventana corresponde al día local. |
| 2 | Confirmar el carrito. | Pedido `RESERVED` con ventana persistida y reserva de hasta cinco minutos. Para cada línea, el disponible baja y el reservado sube por la cantidad pedida. |
| 3 | Iniciar el pago, abrir el enlace del sandbox, usar la cuenta de comprador de prueba y el caso `APRO` de MVP-05. Volver al detalle. | La web consulta el resultado. `paymentStatus: APPROVED`, `orderStatus: CONFIRMED`, `checkoutState: CONFIRMED`. No hay otro descuento de disponible. |
| 4 | Localizarlo como staff, iniciar y finalizar la preparación. Actualizar la cola. | Pasa a `PREPARING`. Finalizar registra `preparedAt` y actor, conservando `PREPARING` hasta que el backend habilite el retiro dentro de la ventana prometida. Tras `READY_FOR_PICKUP`, desaparece del GET de cola. |
| 5 | Generar y presentar el QR. Confirmar como staff y actualizar el detalle del cliente. | `COMPLETED`, con fecha, actor y método QR. Disminuye el reservado por las cantidades entregadas. El disponible permanece igual y hay un solo consumo documentado por cada línea. |

**Evidencia y cierre.** Capturas de catálogo, ventana, estado de pago y cola, y extracto de auditoría y movimientos. Conservar el pedido completado. **Estado: no ejecutado de extremo a extremo en navegador, sandbox ni entorno público en MVP-13.**

## CP-02 — Pago rechazado

**Objetivo y trazabilidad.** Verificar rechazo, mensaje y liberación. #106, #115, #52 y RN-073.

**Roles, datos y dependencias.** Cliente titular, pedido nuevo con una reserva vigente y caso `OTHE` del sandbox documentado en MVP-05. Requiere MVP-08 y MVP-18. Preparar saldo y ventana conforme a la sección común.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Reservar e iniciar checkout antes del vencimiento. | `RESERVED`, con pago iniciado y stock reservado. |
| 2 | Ejecutar el rechazo sandbox y volver a la web sin aprobar otro pago en ese checkout. | El aviso de rechazo por sí solo no cancela. La consulta de estado reconcilia el rechazo mientras el pago está pendiente. Si se vence antes de confirmar el rechazo, registrar la situación y repetir con otro pedido. |
| 3 | Consultar el detalle y el inventario. | `paymentStatus: REJECTED`, `orderStatus: CANCELLED`, `checkoutState: REJECTED`. La web muestra «El pago fue rechazado» y ofrece volver al catálogo. El disponible se restaura y el reservado se reduce una sola vez, con movimientos `ORDER_CANCELLED` por las líneas liberadas. |
| 4 | Volver a consultar. | Se conservan los estados. La segunda consulta no libera stock otra vez. |

**Evidencia y cierre.** Registrar el resultado del proveedor de prueba, respuesta del GET de pago, UI y saldos antes y después. Conservar el pedido cancelado. **Estado: cobertura local automatizada previa. Navegador, sandbox y público pendientes para este caso.**

## CP-03 — Reserva vencida

**Objetivo y trazabilidad.** Verificar expiración, bloqueo del checkout y liberación automática. #104, #106, #115, #52, RN-070 y RN-074.

**Roles, datos y dependencias.** Cliente, reserva nueva y proceso de expiración activo. Para verificar el contrato HTTP sin una intención previa, usar un pedido sin pago iniciado. Para observar `checkoutState` con intención, usar un segundo pedido de control y mantener el pago pendiente en el sandbox. No usar el proveedor fake para comprobar que un pago iniciado permanece pendiente al consultar.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Crear la reserva, registrar `reservedUntil` y saldos. No aprobar un pago. | `RESERVED`, con decremento del disponible e incremento del reservado. |
| 2 | Dejar vencer los cinco minutos y observar el proceso automático. | El proceso se ejecuta al arrancar y cada 30 segundos. Tras procesar el pedido, queda `EXPIRED` y se libera la reserva mediante `ORDER_CANCELLED`. Observar el ciclo y registrar la demora real. |
| 3 | Recargar el detalle e intentar continuar por la interfaz. Si se comprueba la API autorizada, intentar iniciar el pago con el titular. | La interfaz comunica el vencimiento y no habilita otro pago. El POST devuelve `409 RESERVATION_EXPIRED` si el plazo venció y el pedido sigue `RESERVED`, o `409 ORDER_NOT_PAYABLE` si ya pasó a `EXPIRED`. Sin intención previa, el GET de pago puede devolver `404 PAYMENT_NOT_FOUND`. Con intención todavía pendiente, `checkoutState` es `EXPIRED` al vencer y `paymentStatus` puede seguir `PENDING`. |
| 4 | Volver a comprobar estados e inventario tras otro ciclo. | Disponible restaurado y ninguna segunda liberación. El pedido sigue `EXPIRED`. |

**Evidencia y cierre.** Registrar tiempos de reserva y proceso, detalle, respuesta HTTP si se consultó, y los movimientos. Dejar que expire cualquier pedido de control. **Estado: cobertura local automatizada previa. Navegador y público pendientes. Variante con pago pendiente en sandbox pendiente.**

## CP-04 — Evento de pago duplicado

**Objetivo y trazabilidad.** Verificar que el mismo aviso válido se aplica una sola vez. #108, #115, MVP-07 y MVP-17.

**Roles, datos y dependencias.** Cliente con una compra sandbox nueva. Lauti valida el pago y el aviso. Ivo confirma la recepción en la API del ambiente autorizado y el mecanismo de reentrega habilitado por el proveedor o el entorno. La UI no tiene una acción de reenvío.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Reservar e iniciar checkout. Aprobar en sandbox y coordinar las observaciones con Lauti sin usar la consulta web para confirmar primero. | Aviso válido recibido en `POST /api/v1/payments/webhooks/mercadopago`. La API verifica la firma con el entorno configurado, consulta al proveedor y aplica la aprobación. |
| 2 | Verificar el primer aviso y solicitar la reentrega autorizada del mismo evento. Si no hay un mecanismo disponible, registrar el caso público bloqueado y usar como evidencia separada el test aislado de avisos duplicados. | Un aviso válido procesado o repetido recibe `200`. La API devuelve error de firma para un aviso inválido. Una simulación local no cuenta como reentrega pública. |
| 3 | Comparar pago, pedido y movimientos para la misma referencia. | Un pago `APPROVED` y un pedido `CONFIRMED`. El stock sigue reservado para retiro. No se crean reservas, liberaciones ni consumos adicionales por el duplicado. |

**Evidencia y cierre.** Registrar referencia del evento, respuestas, órdenes y saldos sin firmas ni cabeceras. Completar la entrega del pedido aprobado por el flujo normal en el entorno de prueba o conservarlo identificado para el equipo. **Estado: cobertura local con proveedor simulado. Reentrega sandbox y validación pública pendientes.**

## CP-05 — QR reutilizado

**Objetivo y trazabilidad.** Demostrar una sola entrega física y un solo consumo. #109, #57 y RN-113 a RN-116. [CA-03 de TDD-0010](../reference/v2/tdds/TDD-0010_RETIRO_QR_Y_FALLBACK_MANUAL.md#ca-03--token-reutilizado) · [Contrato MVP-12](../contracts/MVP-12-retiro-qr-manual.md#contrato-http)

**Roles, datos y dependencias.** Titular y staff de SIS001. Pedido nuevo llevado a `READY_FOR_PICKUP` por el flujo normal en el ensayo público. Para el ensayo aislado se puede preparar un fixture listo. Usar su QR vigente y capturar saldos antes de confirmar.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Generar QR como titular y confirmar una vez como staff. | HTTP `200` con `alreadyPickedUp: false` y estado `COMPLETED`. La interfaz muestra «Retiro confirmado.». Se registran fecha, actor y método QR, y se consume el token. Baja el stock reservado y se agrega `ORDER_FULFILLED` por cada línea aplicable. El disponible permanece igual. |
| 2 | Presentar la misma credencial para el mismo pedido y buffet. Registrar versión y respuesta. | HTTP `200` con `alreadyPickedUp: true`, estado `COMPLETED` y `pickedUpAt` original. La interfaz muestra «Pedido ya retirado. No entregar nuevamente.». |
| 3 | Comparar inventario, uso del token y auditoría con la primera entrega. | Se conservan el uso original del token, la fecha, el actor y el método de retiro. Los saldos y el conteo de movimientos permanecen iguales tras el reintento. |

**Criterio pendiente.** CA-03 pide rechazar el QR reutilizado y la sección de idempotencia del TDD indica devolver el estado existente en un reintento. La implementación devuelve HTTP `200` y la interfaz advierte al staff que no debe volver a entregar el pedido. El equipo aún debe acordar si ese rechazo operativo satisface #109 o si exige un error HTTP. [Pendientes de MVP-12](../contracts/MVP-12-retiro-qr-manual.md#cumplimiento-y-pendientes-de-109)

**Evidencia y cierre.** Guardar respuesta HTTP, mensaje de interfaz, auditoría, saldos y movimientos antes, después y al repetir, con el QR oculto. Conservar el pedido completado. **Estado: integración local aprobada en el checkpoint. Navegador, escáner y público pendientes.**

## CP-06 — Permisos entre buffets

**Objetivo y trazabilidad.** Verificar aislamiento de cola, preparación y entrega. #107, #109, #57 y RN-115.

**Roles, datos y dependencias.** Titular, staff de SIS001 y staff de otro buffet comprobado. Preparar un pedido confirmado propio de SIS001 y, cuando esté listo, emitir su código manual como titular. Usar sesiones separadas y solicitudes autenticadas únicamente en el ambiente autorizado.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Consultar desde el buffet ajeno y solicitar la cola de SIS001 con ese actor. | Su propia cola no contiene pedidos de SIS001. El GET directo de cocina de SIS001 devuelve `403`. |
| 2 | Intentar iniciar como staff ajeno mientras está confirmado y finalizar como staff ajeno después de que el staff propio lo inicie. | Ambos POST al buffet propietario devuelven `403`. Cada rechazo deja el estado y auditoría de preparación intactos. |
| 3 | Cuando el pedido esté listo, intentar buscar el código y confirmar con el actor ajeno. | `403` al dirigir los POST al buffet propietario. La credencial, el pedido y el stock conservan sus valores. |
| 4 | Confirmar con el staff de SIS001. | Se permite una sola entrega y se registran el actor correcto y los movimientos esperados. |

**Evidencia y cierre.** Registrar rol y ámbito de ambos actores, códigos HTTP y estado antes y después de cada intento. Cerrar por la entrega autorizada dentro de la ventana y tolerancia. **Estado: aislamiento automatizado verificado por separado en MVP-11 y en el checkpoint de MVP-12. Recorrido conjunto en navegador y público pendiente.**

## CP-07 — Retiro por código manual

**Objetivo y trazabilidad.** Verificar el mecanismo manual en un pedido distinto del QR. #109 y RN-117 a RN-118. [CA-04 de TDD-0010](../reference/v2/tdds/TDD-0010_RETIRO_QR_Y_FALLBACK_MANUAL.md#ca-04--retiro-manual) · [Contrato MVP-12](../contracts/MVP-12-retiro-qr-manual.md#contrato-http)

**Roles, datos y dependencias.** Cliente titular, staff autorizado de SIS001 y pedido nuevo `READY_FOR_PICKUP`. Generarlo por el flujo normal en público y por fixture únicamente en integración aislada.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Generar el código manual como titular desde el detalle del pedido listo. | La emisión devuelve HTTP `201` y la interfaz muestra un código de 12 caracteres Base64URL. Se persiste su hash SHA-256. La comprobación de almacenamiento corresponde a la integración aislada. |
| 2 | Ingresar el código en el formulario de retiro de cocina y confirmar la entrega como staff del buffet. | La búsqueda devuelve HTTP `200` con el pedido en `READY_FOR_PICKUP`. La confirmación devuelve HTTP `200` con `alreadyPickedUp: false` y la interfaz muestra «Retiro confirmado.». El pedido queda `COMPLETED` con fecha, actor y método `MANUAL`. El reservado baja una vez, el disponible se conserva y se registran los movimientos `ORDER_FULFILLED`. |
| 3 | Volver a ingresar el mismo código en el formulario. Si se valida el reintento directo, enviar por separado la confirmación autorizada para el mismo pedido y buffet. | La búsqueda solo incluye pedidos listos y devuelve HTTP `404` para el pedido completado. El formulario se detiene en la búsqueda. La confirmación directa con el código exacto devuelve HTTP `200` con `alreadyPickedUp: true`, estado `COMPLETED` y fecha original. La auditoría, los saldos y los movimientos permanecen iguales. |

**Evidencia y cierre.** Guardar resultado de búsqueda y confirmación, auditoría y movimientos por referencia con el código oculto. Conservar el pedido completado. **Estado: integración local aprobada en el checkpoint. Navegador y entorno público pendientes.**

## Evidencia de integración de MVP-18 — 28/11/2026

El equipo realizó esta pasada en la aplicación pública con Mercado Pago sandbox y contrastó estados, auditoría y movimientos con lecturas en Neon. Las horas corresponden a Argentina (`America/Argentina/Buenos_Aires`, UTC−03:00). Las notas de esta sección son el registro consolidado. Las capturas se observaron durante la sesión, sin archivos adjuntos verificados en el repositorio. Las notas de evidencia local de cada caso describen la validación previa de MVP-13. [MVP-18 #115](https://github.com/Marilu-su/TakeAndGo/issues/115)

| Componente | Configuración observada o informada para la pasada |
| --- | --- |
| Web | [Vercel](https://take-and-go-web.vercel.app/). SHA efectivo pendiente de confirmar. |
| API | [Render](https://takeandgo.onrender.com). Servicio TakeAndGo, plan Free, rama `develop`, auto-deploy por commit, directorio `apps/api` y health check `/health`. Durante la auditoría se observó `86825675360a79f133301175634c2ef0484ab48e`. Faltó comprobar el SHA antes de cada escenario. |
| Persistencia | Neon `takeandgo-dev`, rama `production`, PostgreSQL 18, base `neondb`, 21 migraciones finalizadas. |
| Buffet | SIS001 activo. Apertura 08:00, cierre digital 21:30 y cierre operativo 22:00, hora argentina. |
| Pago | Mercado Pago sandbox. |

### Matriz de resultados de MVP-18

| Caso | Evidencia de la pasada | Resultado y alcance |
| --- | --- | --- |
| CP-00 | [Preparación del inventario](#cp-00--preparación-del-inventario) | Aprobada como preparación adicional, fuera de los siete casos oficiales. |
| CP-01 | [Pedido #20](#cp-01--compra-exitosa-y-retiro-qr) | Recorrido principal público aprobado. Cobertura parcial del criterio específico de producto con adicional en la compra por QR. |
| CP-02 | [Pedido #21](#cp-02--pago-rechazado-y-liberación) | Aprobado funcionalmente. Rechazo, cancelación y liberación única. |
| CP-03 | [Pedido #22](#cp-03--vencimiento-sin-pago) | Aprobado funcionalmente sin pago iniciado. Variante con pago pendiente y HTTP sin evidencia directa. |
| CP-04 | [Evidencia histórica de Lautaro](https://github.com/Marilu-su/TakeAndGo/issues/110#issuecomment-7241396444) | Histórica favorable, contrastada con persistencia. Sin nueva ejecución sobre el candidato de MVP-20. |
| CP-05 | [Reutilización del QR de #20](#cp-05--reutilización-del-qr) | Aprobado funcionalmente en público. HTTP y cuerpo de la repetición respaldados por contrato y prueba local. CA-03 pendiente de consenso. |
| CP-06 | [Aislamiento entre buffets](#cp-06--aislamiento-entre-buffets) | Aprobado localmente. Bloqueado en público por falta de staff autorizado de otro buffet. |
| CP-07 | [Pedido #24](#cp-07--retiro-manual) | Aprobado funcionalmente en público. Códigos HTTP y confirmación directa idempotente sin captura en esta pasada. |

### CP-00 — Preparación del inventario

A las 16:53:22, el equipo ingresó como `STORE_ADMIN` y realizó un ajuste autorizado por la interfaz administrativa. Café con leche pasó de 3 disponibles y 3 reservados a 20 disponibles y 3 reservados. Se registró un `INVENTORY_ADJUSTMENT` de +17, con responsable y motivo «Reposición para pruebas de integración MVP-18 y preparación de demo».

### CP-01 — Compra exitosa y retiro QR

El pedido **#20** (`26a01616`), Café con leche por $1.500, tuvo pago sandbox `APPROVED`, retorno a Take&Go y estado `CONFIRMED`. El staff inició la preparación y se registró su finalización a las 17:42:11, con responsable. El pedido continuó en `PREPARING` hasta que se observó la habilitación automática a las 18:03. La ventana fue 18:03–18:08, con tolerancia hasta 18:13.

Se generó el QR y el retiro se confirmó a las 18:06:13. El pedido quedó `COMPLETED`, con método QR y responsable registrado. Los saldos disponible/reservado fueron 20/3 al inicio, 19/4 tras reservar y 19/3 tras retirar. Se observó un `ORDER_RESERVED` de −1 y un `ORDER_FULFILLED` de 1. CP-07 complementa la cobertura de adicionales e ítems sin control de stock mediante retiro manual. Falta esa combinación en un mismo pedido con retiro QR.

### CP-02 — Pago rechazado y liberación

El pedido **#21** (`df31f2d8`) incluyó Café con leche, Leche de almendras y una Medialuna independiente, por $2.800. La operación de sandbox se contrastó con Neon. El pago quedó `REJECTED`, el pedido `CANCELLED` y la web mostró «El pago fue rechazado». El stock inicial y final fue 19/3, con un `ORDER_RESERVED` de −1 y un `ORDER_CANCELLED` de +1. La liberación del stock controlado se completó en presencia de ítems sin control de stock.

### CP-03 — Vencimiento sin pago

El pedido **#22** (`0cf8453c`) tuvo la misma combinación por $2.800. Se observó `RESERVED` con saldo 18/4. La reserva debía vencer a las 18:20:52.993 y el procesamiento se registró a las 18:21:07.911, unos 15 segundos después. El pedido quedó `EXPIRED` sin pago asociado, con saldo final 19/3 y un movimiento de reserva de −1 y otro de liberación de +1. La web mostró «Reserva vencida» y «Se venció el tiempo para pagar». Desaparecieron las acciones de pago y cancelación. La consulta de pago y su posible HTTP `404` quedaron sin comprobación directa.

### CP-04 — Webhook duplicado

El registro histórico indica HTTP `200` para el webhook válido, `401` para el aviso sin firma y `200` en tres reentregas de la misma notificación, sin movimientos de stock adicionales. Una lectura posterior mostró el pedido `f5663a5c` en `CONFIRMED`, pago `APPROVED` y un único movimiento de reserva. [Registro de MVP-17](https://github.com/Marilu-su/TakeAndGo/issues/110#issuecomment-7241396444)

### CP-05 — Reutilización del QR

Al volver a presentar la credencial exacta del pedido **#20**, la interfaz mostró «Pedido ya retirado. No entregar nuevamente.». Se conservaron `COMPLETED`, fecha original de retiro 18:06:13, método QR, responsable, saldo 19/3 y un único `ORDER_FULFILLED`. HTTP `200` con `alreadyPickedUp: true` corresponde al contrato y a la verificación local. La respuesta HTTP pública de esa repetición quedó sin captura directa. El consenso de CA-03 sigue pendiente. [Contrato MVP-12](../contracts/MVP-12-retiro-qr-manual.md#contrato-http)

### CP-06 — Aislamiento entre buffets

La lectura mostró nueve buffets, tres activos y seis `PENDING_SETUP`. SIS001 tenía dos asignaciones `STORE_ADMIN` y dos `STORE_EMPLOYEE`. Los demás buffets carecían de staff asignado. En PostgreSQL local aislado se verificó previamente HTTP `403` para el intento de retiro de staff de otro buffet. La pasada pública quedó bloqueada y se mantuvieron los permisos existentes. [Evidencia local de MVP-12](../contracts/MVP-12-retiro-qr-manual.md#evidencia-de-validación-local)

### CP-07 — Retiro manual

El pedido **#24** (`ee549cc2`) incluyó Café con leche, Leche de almendras y una Medialuna independiente, por $2.800. El pago sandbox fue `APPROVED` y el pedido se confirmó y preparó. La ventana fue 18:44–18:49. El retiro se confirmó a las 18:46:21 y el pedido quedó `COMPLETED`, con método `MANUAL` y responsable registrado. Se observó un `ORDER_RESERVED` de −1 y un `ORDER_FULFILLED` de 1.

Al reutilizar el código en el formulario, la web mostró «Pedido no encontrado o no disponible». Se conservaron el estado, la hora original, el saldo 18/3 y los movimientos. Los códigos HTTP específicos y el reintento directo idempotente siguen respaldados por las pruebas locales. Durante la misma etapa, el pedido **#23** venció automáticamente y liberó su reserva una vez.

### Incidencias de la pasada

| ID | Observación | Pendiente |
| --- | --- | --- |
| INC-01 | El resumen anterior de #12 mostraba $2.800. El pedido persistió $2.300 y quedó sin adicional. Se canceló y liberó su reserva. #16, #21, #22 y #24 persistieron correctamente la combinación. | Investigar con Maca y Lauti. Reproducción inconsistente y causa de código sin identificar. |
| INC-02 | El primer intento con cuenta personal dio un error de compatibilidad entre cuentas reales y de prueba. Con la cuenta de prueba, el botón Pagar quedó inicialmente deshabilitado. Luego se observaron aprobaciones y rechazos sandbox sin cambios de código o configuración. | Causa del botón deshabilitado pendiente de determinar. |
| INC-03 | La barra del empleado muestra dos enlaces «Cocina». | Revisar duplicación visual. |
| INC-04 | Cocina informa que el pedido está preparado. El cliente sigue viendo «En preparación» hasta la ventana. | Comportamiento conforme al contrato. Evaluar mejora de UX. |
| INC-05 | La cola mostró pedidos confirmados históricos, algunos con ventanas vencidas y uno sin ventana. El equipo los dejó intactos. | Revisar con cocina el alcance de MVP y las reglas de no retiro. |

### Criterios de cierre pendientes al finalizar la pasada de MVP-18

- **MVP-10.** La pasada respalda apertura de sandbox, retorno, aprobación, rechazo y vencimiento sin pago. Revisar la evidencia simulada de los cuatro estados con #106. El estado pendiente con pago iniciado y los controles interactivos que lista el contrato quedaron fuera de esta pasada. [Matriz de MVP-10](../contracts/MVP-10-checkout-web.md#matriz-de-aceptación-de-106) · [#106](https://github.com/Marilu-su/TakeAndGo/issues/106)
- **MVP-12.** Se observaron QR y manual en pedidos distintos y consumo único. Queda acordar la interpretación de CA-03 y comprobar en público el aislamiento con staff de otro buffet real. La respuesta HTTP de los reintentos se conserva como evidencia local. [#109](https://github.com/Marilu-su/TakeAndGo/issues/109)
- **MVP-18.** La evidencia funcional cubre compra hasta retiro, rechazo y vencimiento sin pago con liberación de stock. Maca y Lauti deben revisar la atribución de versiones, el alcance parcial de CP-01 y la variante con pago pendiente de CP-03, además de las incidencias abiertas, antes de decidir el cierre. [#115](https://github.com/Marilu-su/TakeAndGo/issues/115)
- **MVP-20.** Confirmar el candidato de MVP-04 y el par de SHA de API y web, reunir la evidencia de MVP-19, disponer de staff de otro buffet y acordar CA-03. Falta ejecutar la pasada del candidato con pedido nuevo y documentar allí los casos, incluido CP-04. [#98](https://github.com/Marilu-su/TakeAndGo/issues/98) · [#116](https://github.com/Marilu-su/TakeAndGo/issues/116) · [#114](https://github.com/Marilu-su/TakeAndGo/issues/114)

## Registro para MVP-20

### Pasada del 28/11/2026 sobre versiones identificadas

Entorno público de SIS001 con Mercado Pago sandbox. Horas en ART (UTC−03:00). El par web/API y el health de las 20:22:20 constan en el [procedimiento de MVP-20](MVP-20-ensayo-publico.md#versiones-de-la-pasada-del-2811). La identificación corresponde a las verificaciones informadas durante la sesión. Falta evidencia de una reconfirmación de ambos SHA después de todo el ensayo.

| Caso | Estado de la pasada | Resultado y alcance de la evidencia |
| --- | --- | --- |
| CP-01 | Parcial | Compra nueva con adicional, pago aprobado y traslado a `COMPLETED` por retiro manual en #25. El QR de #20 corresponde a la [pasada anterior](#cp-01--compra-exitosa-y-retiro-qr). Falta el recorrido con QR en el par identificado. |
| CP-02 | Aprobado funcionalmente en segundo intento | #26 no produjo un rechazo confirmado. En #27 se observaron `REJECTED`, `CANCELLED` y liberación única. |
| CP-03 | Vencimiento y liberación confirmados, evidencia de interfaz parcial | #28 venció sin pago. La interfaz llegó a cero y bloqueó el inicio del pago. El estado final se verificó en Neon, con captura final de pantalla pendiente. #26 aporta evidencia adicional con pago iniciado y pendiente. |
| CP-04 | Histórico, no reejecutado | Reentregas del webhook sin efectos adicionales registradas en MVP-17. Sin ejecución sobre el par de esta pasada. [Evidencia histórica](https://github.com/Marilu-su/TakeAndGo/issues/110#issuecomment-7241396444) |
| CP-05 | Evidencia previa, no reejecutado por QR | Advertencia y consumo único en la pasada pública de #20. HTTP idempotente respaldado por pruebas locales. Falta ejecutar el QR repetido sobre el par identificado y acordar CA-03. [Pasada anterior](#cp-05--reutilización-del-qr) |
| CP-06 | Cubierto en integración local, sin ejecución pública en esta pasada | HTTP `403` en integración aislada. La [matriz consolidada](#matriz-consolidada-al-29112026) incorpora el resultado público del 29/11. |
| CP-07 | Aprobado funcionalmente | #25 completó el retiro manual con consumo único y la interfaz rechazó la reutilización. Los códigos HTTP y el reintento directo idempotente quedaron sin captura en esta pasada. |

#### Observaciones por pedido

- **#25 · `2b25bdd1`.** Café con leche, Leche de almendras y Medialuna, por 280000 centavos. Pago `APPROVED`. Preparación finalizada a las 20:28:04 y retiro a las 20:45:36. Estado `COMPLETED`, método `MANUAL` y responsable registrado. Un `ORDER_RESERVED` de −1 y un `ORDER_FULFILLED` de 1. La interfaz rechazó la reutilización del código.
- **#26 · `3a3b76ac`.** Total de 280000 centavos. Mercado Pago mostró un error genérico. Se observó pago `PENDING` sin identificador del proveedor y pedido `EXPIRED`. Vencimiento previsto 20:35:09, procesado a las 20:35:21. Una reserva y una liberación. El intento de CP-02 fue insatisfactorio y la causa del error sigue sin determinar.
- **#27 · `846632da`.** Total de 280000 centavos. La operación `191130377109` coincidió con el identificador de proveedor persistido. Pago `REJECTED` y pedido `CANCELLED`, con un `ORDER_RESERVED` de −1 y un `ORDER_CANCELLED` de +1.
- **#28 · `1e003bf8`.** Total de 280000 centavos, sin pago iniciado. Vencimiento previsto 20:47:28, procesado a las 20:47:51. La UI bloqueó pagar al llegar a cero. Neon confirmó `EXPIRED`, con una reserva y una liberación. La pantalla final de vencimiento quedó sin captura.

**Conciliación de Café con leche.** Saldo inicial de 18 disponibles y 3 reservados. Saldo final de 17 disponibles y 3 reservados. La diferencia corresponde al consumo de #25. No se observaron movimientos duplicados.

### Preparación pública del 29/11/2026

- SIS001 recibió reposiciones desde **Administración → Stock → Registrar reposición**. Café con leche pasó de 18 a 20 disponibles (3 reservados), Medialuna de 2 a 20 (0 reservadas) y Sándwich de miga de 1 a 20 (0 reservados). Una lectura de Neon confirmó movimientos `RESTOCK` con fecha, motivo y actor. Registrar nuevamente los saldos al iniciar el ensayo. [Evidencia #100](https://github.com/Marilu-su/TakeAndGo/issues/100#issuecomment-7259044147)
- Desde `ORGANIZATION_ADMIN` se creó Económicas (`ABC123`, `PENDING_SETUP`) y se verificaron las asignaciones `STORE_ADMIN` y luego `STORE_EMPLOYEE`. El empleado accedió a su propia Cocina sin pedidos de SIS001 ni selector de otro buffet. La consulta autenticada a la cola de SIS001 devolvió `403` en producción. El ámbito se corroboró por lectura en Neon. [Evidencia #109](https://github.com/Marilu-su/TakeAndGo/issues/109#issuecomment-7258903778)

### Pedido #29 sobre el candidato del 29/11

- SIS001, pedido `e7413787-38ed-4a98-afd0-c20782e01581`. Café con leche, adicional de leche de almendras y medialuna por $2.800. Mercado Pago sandbox aprobó el pago con identificador del proveedor registrado. La confirmación del pedido se verificó en Neon.
- El staff de SIS001 inició y finalizó la preparación. La finalización quedó registrada a las 14:00:47. El retiro se habilitó al abrir la ventana de 14:13–14:18, hora argentina. Se generó el QR y quedó sin usar por falta de lector. El staff autorizado confirmó el retiro `MANUAL` a las 14:15:59. El pedido quedó `COMPLETED` con responsable registrado. La interfaz rechazó la reutilización del código manual.
- El empleado de ABC123 obtuvo HTTP `403` al consultar la cola de SIS001 y al intentar iniciar y finalizar la preparación de #29. Las lecturas posteriores de Neon confirmaron que los rechazos de preparación conservaron el estado y los movimientos del pedido. En el intento de retiro manual desde ABC123 se observó «Pedido no encontrado o no disponible». Quedó sin captura el HTTP del intento y no se ejecutó una confirmación directa de retiro con staff ajeno.
- La lectura final de Neon mostró dos `ORDER_RESERVED` y dos `ORDER_FULFILLED`, sin consumo duplicado. Disponible/reservado al cierre: Café con leche 19/3, Medialuna 19/0 y Sándwich de miga 20/0.

### Matriz consolidada al 29/11/2026

La columna de estado evalúa la cobertura del caso. El [par propuesto para defensa](MVP-20-ensayo-publico.md#candidato-propuesto-para-la-defensa) es posterior al ensayo del 28/11. La evidencia de ese ensayo conserva su par de origen.

| Caso | Estado | Evidencia en el candidato e histórica | Límite o decisión pendiente |
| --- | --- | --- | --- |
| CP-01 · Compra exitosa | Recorrido principal cumplido en el candidato, variante QR pendiente | #29 completado por retiro manual con adicional, pago aprobado y consumo único. QR generado. El retiro por QR de #20 es público del 28/11. | Sin lector, quedó pendiente usar el QR en el candidato. Acordar si se acepta el recorrido manual junto con el QR histórico. |
| CP-02 · Rechazo | Cumplido en evidencia pública histórica | #21 y #27 terminaron en rechazo, cancelación y liberación única el 28/11. | Sin ejecución en el candidato. Acordar si la evidencia histórica satisface este caso. |
| CP-03 · Vencimiento | Cumplido sin pago en evidencia pública histórica | #22 y #28 vencieron y liberaron la reserva el 28/11. #26 aporta un pago local `PENDING` sin ID de proveedor. | Sin ejecución en el candidato. La variante con pago pendiente confirmado por el proveedor queda sin acreditar. |
| CP-04 · Webhook duplicado | Cubierto históricamente y por simulación local | Reentrega registrada en #110 y pruebas automatizadas locales con proveedor simulado. | Sin reentrega en el candidato. Acordar si se acepta la cobertura existente. |
| CP-05 · QR reutilizado | Parcial | #20 mostró advertencia y consumo único en público el 28/11. HTTP `200` con `alreadyPickedUp: true` acreditado localmente. | Sin reintento QR en el candidato. El equipo debe dejar explícito el acuerdo sobre CA-03. |
| CP-06 · Aislamiento | Parcial en el candidato | Cola, inicio y fin de preparación rechazados con `403`. La UI rechazó el retiro manual ajeno. Neon corroboró la conservación del estado y los movimientos en preparación. | Falta el HTTP del intento de retiro ajeno y una confirmación directa de retiro con staff ajeno. El rechazo HTTP de retiro tiene cobertura automatizada local. |
| CP-07 · Retiro manual | Cumplido funcionalmente en el candidato | #29 completó por retiro manual autorizado, con consumo único y rechazo de reutilización en la UI. #24 y #25 aportan evidencia pública histórica. | La confirmación directa idempotente conserva su alcance automatizado local. |

Conservar esta pasada y agregar futuras ejecuciones a este registro con fecha, entorno, par de SHA, resultado, evidencia e incidencia.

**Fuentes de reglas y alcance.** [Master](../reference/v2/TAKEANDGO_MASTER_V2_0.md) · [TDD-0005](../reference/v2/tdds/TDD-0005_INVENTARIO_RESERVAS_Y_MOVIMIENTOS.md) · [TDD-0007](../reference/v2/tdds/TDD-0007_PEDIDOS_VENTANAS_PAGO_Y_REEMBOLSO.md) · [TDD-0009](../reference/v2/tdds/TDD-0009_COCINA_Y_VENTA_PRESENCIAL.md) · [TDD-0010](../reference/v2/tdds/TDD-0010_RETIRO_QR_Y_FALLBACK_MANUAL.md) · [#52](https://github.com/Marilu-su/TakeAndGo/issues/52) · [#57](https://github.com/Marilu-su/TakeAndGo/issues/57) · [#104](https://github.com/Marilu-su/TakeAndGo/issues/104) · [#106](https://github.com/Marilu-su/TakeAndGo/issues/106) · [#107](https://github.com/Marilu-su/TakeAndGo/issues/107) · [#109](https://github.com/Marilu-su/TakeAndGo/issues/109) · [#115](https://github.com/Marilu-su/TakeAndGo/issues/115).
