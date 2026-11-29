# MVP-20 — Ensayo público y casos límite

**Estado.** La pasada del 28/11/2026 obtuvo evidencia funcional sobre un par identificado. MVP-20 queda abierto por cobertura incompleta. Los resultados por caso, pedidos y conciliación de stock se mantienen en la [matriz única de MVP-13](MVP-13-casos-prueba.md#registro-para-mvp-20).

Completar un pedido nuevo hasta RETIRADO (`COMPLETED` en la API) sin editar la base durante el recorrido. Ejecutar los casos límite en la combinación de API y web confirmada para MVP-04. Registrar cada resultado exclusivamente en la [matriz de MVP-13](MVP-13-casos-prueba.md#registro-para-mvp-20). La matriz contiene los pasos completos y la evidencia previa. [MVP-20 #114](https://github.com/Marilu-su/TakeAndGo/issues/114) · [MVP-04 #98](https://github.com/Marilu-su/TakeAndGo/issues/98)

## Versiones e identificación de la pasada

| Componente | URL | Evidencia de identificación |
| --- | --- | --- |
| API en Render | [API de demo](https://takeandgo.onrender.com) | `2e69db39d6275c2299028e81097a38448d2d07fa`, observado activo desde las 20:12 ART. Coincide con el `develop` verificado. |
| Web en Vercel | [Web de demo](https://take-and-go-web.vercel.app) | `44670e780f9b0d462a0fff337d1713326bc54b65`, verificado directamente en el panel como Ready, Latest, Production y Current para `take-and-go-web.vercel.app`. |

El 28/11 a las 20:22:20 ART, `/health` informó `status: "ok"` y `database: "ok"`. El diff de Git entre los SHA de web y API contiene solo documentación del PR #150. Las observaciones del panel y de health identifican el par durante la sesión. Quedó sin acreditar una reconfirmación de ambos SHA al finalizar la pasada. [PR #150](https://github.com/Marilu-su/TakeAndGo/pull/150) · [Infraestructura y CI](../architecture/T08-INFRAESTRUCTURA-CI-CD.md#despliegue-y-observabilidad-de-la-demo)

### Condiciones de inicio para las verificaciones restantes

- [ ] **Ivo** confirma ambos SHA, URL, CI, migraciones, comunicación web–API y salud de PostgreSQL. En `/health`, comprobar `database: "ok"` además del HTTP. Verificar los logs y la señal del monitor que se usará durante el ensayo.
- [ ] **Ivo y Maca** confirman SIS001 activo, catálogo, adicional asociado, saldos disponibles y reservados, y ventanas ofrecidas para el día en `America/Argentina/Buenos_Aires`. El stock esperado se toma del saldo efectivo de la sesión. [Preparación de MVP-13](MVP-13-casos-prueba.md#preparación-común) · [Ventanas de retiro](../contracts/MVP-09-ventanas-retiro.md)
- [ ] Preparar sesiones separadas de `CUSTOMER` asociado a SIS001, `STORE_EMPLOYEE` de SIS001 y `STORE_EMPLOYEE` habilitado en otro buffet real. Si se necesita observar inventario por interfaz, preparar también el acceso autorizado de `STORE_ADMIN` de SIS001. Verificar cada ámbito. Preparar lector QR y alternativa manual.
- [ ] **Lauti e Ivo** confirman vendedor y comprador de prueba, retorno web, webhook y reentrega autorizada del mismo aviso para CP-04. La configuración informada usa credenciales de prueba y `MERCADOPAGO_SANDBOX=false`. Verificar el entorno efectivo antes de pagar. [Contrato de pago](../contracts/MVP-05-contrato-checkout.md)
- [ ] **Maca** acuerda el orden, las ventanas y la carpeta de evidencia. Verifica con Lauti el criterio de CA-03 que se usará para evaluar el segundo retiro. [Contrato de retiro](../contracts/MVP-12-retiro-qr-manual.md#cumplimiento-y-pendientes-de-109)
- [ ] **Brenda e Ivo** confirman el proveedor activo de MenIA en el candidato. Preparar una consulta con presupuesto y productos disponibles para la comprobación de catálogo.

### Bloqueos y pendientes

| Pendiente | Responsable propuesto y condición |
| --- | --- |
| Reconfirmación del par desplegado | Vercel y Render quedaron identificados durante la sesión. Ivo verifica ambos nuevamente al retomar el ensayo y registra el par al cierre. |
| Staff de otro buffet | Ivo confirma una cuenta existente y autorizada en un segundo buffet real. Sin esa cuenta, CP-06 queda bloqueado. |
| CA-03 de TDD-0010 | Maca y Lauti acuerdan con el equipo si la advertencia operativa con HTTP `200` y `alreadyPickedUp: true` satisface #109. Hasta entonces, CP-05 no acredita el cierre de ese criterio. |
| Monitoreo efectivo | Ivo demuestra acceso a logs, intervalo y señal evaluada, incluido cómo se detecta un error de PostgreSQL con HTTP `200`. [MVP-03 #99](https://github.com/Marilu-su/TakeAndGo/issues/99) |
| Protección de ramas | Ivo y el mantenedor verifican el ruleset efectivo y qué checks y aprobaciones exige. La auditoría anterior lo observó deshabilitado. Dejar constancia antes de acreditar el candidato de MVP-04. [Ruleset](https://github.com/Marilu-su/TakeAndGo/rules/23904079) |

Si falta una condición global, dejar pendiente el inicio definitivo. Si falta una condición de un caso, documentar el bloqueo y su responsable en la matriz. La evaluación de los casos restantes no acredita el cierre de #114 mientras falte un criterio obligatorio.

## Evidencias ya disponibles

| Fuente | Alcance acreditado |
| --- | --- |
| MVP-10, #106 cerrado | Evidencia automatizada de pendiente, confirmado, rechazado y vencido. La pasada pública anterior observó apertura del sandbox, retorno, aprobación, rechazo y vencimiento sin pago. [Evidencia #106](https://github.com/Marilu-su/TakeAndGo/issues/106#issuecomment-7247220877) · [Contrato de checkout web](../contracts/MVP-10-checkout-web.md) |
| MVP-12 y MVP-18, #109 y #115 con evidencias publicadas | En la pasada pública anterior del 28/11, #20 llegó a retiro QR, #21 fue rechazado con liberación, #22 venció sin pago y #24 se retiró manualmente. Las repeticiones conservaron stock y auditoría. El HTTP idempotente de repetición y el `403` de aislamiento cuentan con prueba local. Los pedidos #25 a #28 y la observación adicional con pago pendiente están en el registro de MVP-20. [Evidencia #109](https://github.com/Marilu-su/TakeAndGo/issues/109#issuecomment-7247236422) · [Evidencia #115](https://github.com/Marilu-su/TakeAndGo/issues/115#issuecomment-7247247515) · [Registro MVP-18](MVP-13-casos-prueba.md#evidencia-de-integración-de-mvp-18--28112026) |
| MVP-17, #110 | El equipo registró tres reentregas del mismo aviso aceptadas y sin movimientos adicionales. Es evidencia histórica para preparar CP-04. [Registro del webhook](https://github.com/Marilu-su/TakeAndGo/issues/110#issuecomment-7241396444) |
| MVP-19, #116 | Tres consultas satisfactorias en la web pública de SIS001: desayuno hasta $3.000, con café con leche y medialuna por $2.300. Productos inexistentes, con alternativas disponibles. Comida salada sin café hasta $3.000, con sándwich de miga por $2.500. El equipo contrastó precios y disponibilidad mediante lectura. El comportamiento es consistente con el respondedor LLM de Gemini de la versión desplegada. El modelo exacto quedó sin confirmar. [Evidencia #116](https://github.com/Marilu-su/TakeAndGo/issues/116#issuecomment-7247106335) |
| INC-03 | El PR #149 eliminó la duplicación de «Cocina» y #115 registra la validación posterior en público. Durante el smoke del candidato, comprobar un enlace Cocina para el empleado y «Cocina y retiros» para el administrador de buffet, si participa. [PR #149](https://github.com/Marilu-su/TakeAndGo/pull/149) · [Validación pública](https://github.com/Marilu-su/TakeAndGo/issues/115#issuecomment-7247247515) |

La [pasada sobre versiones identificadas](MVP-13-casos-prueba.md#pasada-del-28112026-sobre-versiones-identificadas) registra la evidencia obtenida con los pedidos #25 a #28. Las referencias históricas siguen disponibles para interpretar los casos pendientes.

## Secuencia de referencia para verificaciones pendientes

1. **Fijar la pasada.** Maca registra fecha, hora local, participantes, URLs, ambos SHA y saldo de partida. Planifica ventanas escalonadas para los casos que requieren entrega, con margen para la antelación, el pago y la preparación. Brenda revisa acceso, catálogo y una consulta de MenIA como cliente. Guarda recomendación, productos, precios y disponibilidad observada. Verifica que la consulta no cree pedidos.
2. **Abrir la primera ventana con CP-01.** Crear el pedido con adicional y completar checkout y preparación. Antes de reservar, elegir una ventana ofrecida que permita pagar, preparar y retirar. Durante la espera de la habilitación, ejecutar CP-02 y CP-03 solo si pueden aislarse sus movimientos por pedido y se mantiene atención sobre la ventana de CP-01. Si comparten un saldo que no se puede atribuir, ejecutarlos uno por vez.
3. **Completar QR y repetición.** Terminar CP-01 dentro de su ventana. Usar la siguiente ventana planificada para CP-05, con un pedido nuevo para ese caso y dos presentaciones de la misma credencial de ese pedido. Así se conserva el saldo y la auditoría de su primera entrega como referencia.
4. **Separar la verificación del webhook.** Lauti e Ivo ejecutan CP-04 con un pedido nuevo y una forma autorizada de reentregar el aviso. Observar la primera confirmación por webhook antes de que la consulta web reconcilie el pago. Coordinar la entrega del pedido aprobado dentro de su ventana o dejarlo identificado según MVP-13.
5. **Intercalar los controles de permisos y retiro manual.** En CP-06, comprobar permisos en cada estado antes de la acción del staff propio. Programar CP-07 en otra ventana o con margen dentro del mismo bloque, con un pedido distinto de los de QR y CP-06. Confirmar el manual y repetir su búsqueda.
6. **Conciliar y cerrar la pasada.** Confirmar los SHA nuevamente, revisar tiempos, estados y movimientos por pedido, y registrar resultados y bloqueos en MVP-13. Usar la vía autorizada para cancelar reservas restantes o dejar que expiren.

### Datos, resultados esperados y evidencia

La tabla guía la ejecución. Los pasos, variantes y resultados observados se mantienen en MVP-13.

| Caso | Datos y resultado esperado | Evidencia mínima |
| --- | --- | --- |
| [CP-01](MVP-13-casos-prueba.md#cp-01--compra-exitosa) | Pedido nuevo con Café con leche y un adicional disponible según la preparación común, ventana del día y pago aprobado. `RESERVED → CONFIRMED → PREPARING → READY_FOR_PICKUP → COMPLETED` por QR y un consumo por línea de stock controlado. | Referencia, ventana, resultado de pago, preparación, retiro, actor, saldos y movimientos. |
| [CP-02](MVP-13-casos-prueba.md#cp-02--pago-rechazado) | Pedido nuevo con reserva vigente y pago de prueba rechazado. Al reconciliar, pago `REJECTED`, pedido `CANCELLED` y liberación única. | Rechazo del proveedor y de la UI, estados de API observados y movimientos antes y después de la segunda consulta. |
| [CP-03](MVP-13-casos-prueba.md#cp-03--reserva-vencida) | Pedido nuevo sin iniciar pago. Usar otro pedido de control para la variante con intención pendiente si se dispone de ella. El proceso vence la reserva, bloquea continuar y libera una vez. | `reservedUntil`, hora real del proceso, estados, saldos y respuesta HTTP solo si se capturó. Identificar qué variante se ejecutó. |
| [CP-04](MVP-13-casos-prueba.md#cp-04--evento-de-pago-duplicado) | Compra nueva aprobada y reentrega autorizada del mismo aviso válido. Una sola confirmación y sin movimientos extra. | Referencia saneada del evento, recepción inicial, reentrega, respuestas y comparación de pedido, pago y movimientos. |
| [CP-05](MVP-13-casos-prueba.md#cp-05--qr-reutilizado) | Pedido listo de SIS001. Primera entrega y repetición de su QR exacto. Esperar la advertencia de retiro previo y `alreadyPickedUp: true` con HTTP `200` según el contrato vigente. No debe haber otra entrega ni consumo. | HTTP y cuerpo saneado, texto de la alerta, fecha, actor, método, saldos y movimientos de ambas presentaciones. Aplicar el criterio acordado de CA-03. |
| [CP-06](MVP-13-casos-prueba.md#cp-06--permisos-entre-buffets) | Staff de otro buffet real y pedido de SIS001 en los estados pertinentes. Verificar rechazo de cola, preparación y retiro con actor ajeno. El staff propio completa el flujo. | Ámbitos de ambas sesiones, HTTP `403` según el caso y comparación de estado, credencial, stock y auditoría. |
| [CP-07](MVP-13-casos-prueba.md#cp-07--retiro-por-código-manual) | Pedido nuevo listo y código manual. Una entrega efectiva. La búsqueda posterior devuelve `404`. Si se prueba la confirmación directa autorizada, debe devolver el resultado idempotente. | Emisión, búsqueda, primera confirmación y búsqueda posterior. Capturar cada HTTP observado y comparar auditoría y movimientos. |

La cola y la transición por ventana se verifican según el [contrato de cocina](../contracts/MVP-11-cocina-operativa.md). Los contratos definen los resultados esperados. Registrar como observado solo lo que se pueda acreditar durante la pasada.

## Evidencia, verificación posterior y decisión

- **Antes.** Asignar un identificador a la pasada y capturar el par confirmado, origen web, hora, roles y saldos. Verificar que el monitor y los logs permitan observar expiración, activación de retiro y webhook. Usar pedidos nuevos y ventanas ofrecidas, sin editar la base.
- **Durante.** Etiquetar cada captura o extracto de lectura con pasada, caso e ID de pedido. Conservar tiempo, estado, actor o ámbito y movimientos por línea. Ocultar datos de pago, credenciales, cabeceras, QR, códigos y firmas. Vincular incidencias con el caso, impacto, responsable y evidencia.
- **Después.** Reconfirmar el par servido y conciliar la UI con las respuestas y los movimientos observados. Registrar los resultados, incidencias y enlaces en MVP-13. Maca revisa la matriz con los responsables y vincula la decisión de cierre con #114 y #98.
- **Si cambia un SHA.** Detener la pasada, conservar las evidencias con el par anterior y registrar el nuevo. Revisar el alcance del cambio y repetir el recorrido y los casos de cierre necesarios para acreditar el par definitivo. Conservar el historial en la misma matriz.
- **Aprobación.** Con el candidato identificado y sus precondiciones acreditadas, exigir un pedido nuevo hasta `COMPLETED` sin editar la base, CP-01 a CP-06 con resultados conformes, y CP-07 documentado como cobertura complementaria. Resolver bloqueos e incidencias que comprometan el flujo o su evidencia antes de cerrar. [Criterio de #114](https://github.com/Marilu-su/TakeAndGo/issues/114)

## Smoke del día de la defensa

Con MVP-04 y MVP-20 cerrados, Ivo coordina con Maca, Lauti y Brenda la pasada corta de MVP-21 sobre el mismo despliegue. [MVP-21 #117](https://github.com/Marilu-su/TakeAndGo/issues/117)

- [ ] Confirmar URLs, SHA de web y API, `database: "ok"`, logs disponibles y señal del monitor.
- [ ] Abrir portada e iniciar sesión como cliente y staff. Verificar que el empleado tenga un único acceso a Cocina.
- [ ] Abrir SIS001, observar disponibilidad y realizar una consulta breve de MenIA.
- [ ] Confirmar una ventana ofrecida, un pago de prueba con retorno, preparación y retiro. Tener lista la alternativa manual.
- [ ] Revisar guion, diagrama cloud y decisiones de IA de MVP-04. Dejar a mano la matriz y los enlaces de evidencia del candidato.
