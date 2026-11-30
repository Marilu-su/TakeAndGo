# MVP-20 — Ensayo público y casos límite

**Estado al 29/11/2026.** El pedido #29 completó el flujo principal sobre el candidato mediante retiro manual. MVP-20 queda abierto para la decisión del equipo sobre la cobertura de los casos límite. MVP-04 queda abierto hasta vincular esa decisión al par servido y validar el guion, el diagrama cloud y las decisiones de IA aplicables. Los resultados se mantienen en la [matriz de MVP-13](MVP-13-casos-prueba.md#matriz-consolidada-al-29112026).

Completar un pedido nuevo hasta RETIRADO (`COMPLETED` en la API) sin editar la base durante el recorrido. Ejecutar los casos límite en la combinación de API y web confirmada para MVP-04. Registrar cada resultado exclusivamente en la [matriz de MVP-13](MVP-13-casos-prueba.md#registro-para-mvp-20). La matriz contiene los pasos completos y la evidencia previa. [MVP-20 #114](https://github.com/Marilu-su/TakeAndGo/issues/114) · [MVP-04 #98](https://github.com/Marilu-su/TakeAndGo/issues/98)

## Candidato propuesto para la defensa

| Componente | SHA propuesto | Evidencia del 29/11 |
| --- | --- | --- |
| Web en Vercel | `a667b501bcc9420612fde203e258bce830279d54` | `develop`, merge del PR #152. Producción Ready, PR CI y despliegue exitosos. [PR CI](https://github.com/Marilu-su/TakeAndGo/actions/runs/46211820503) · [Despliegue](https://github.com/Marilu-su/TakeAndGo/actions/runs/46212445167) |
| API en Render | `272e52cd3c82ab26a1ea2a81dac457fb5f2c4b4b` | SHA activo observado. Las diferencias con el SHA web se limitan a `apps/web`. [Evidencia #99](https://github.com/Marilu-su/TakeAndGo/issues/99#issuecomment-7259157531) |

Ivo registra los SHA servidos, URLs y hora antes y después de la pasada, y valida el guion, el [diagrama cloud](../diagrams/cloud-architecture.md) y las entradas aplicables de [AI-DECISIONS.md](../../AI-DECISIONS.md). Los logs de Render muestran `/health` periódico con HTTP `200` y latencias de 111–115 ms. La lectura pública confirmó `database: "ok"`. El monitor externo y su evaluación del cuerpo siguen por confirmar. El ruleset de `main` y `develop` se observó deshabilitado y requiere un mantenedor con permisos administrativos. [Evidencia #99](https://github.com/Marilu-su/TakeAndGo/issues/99#issuecomment-7259157531) · [Ruleset](https://github.com/Marilu-su/TakeAndGo/rules/23904079)

## Versiones de la pasada del 28/11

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
| CP-06 en público | Maca presenta los `403` de cola e inicio y fin de preparación de #29. El intento de retiro ajeno solo cuenta con el mensaje de UI. Pendientes el HTTP de ese intento y la confirmación directa ajena. |
| CA-03 de TDD-0010 | Maca y Lauti documentan si la advertencia operativa con HTTP `200` y `alreadyPickedUp: true` satisface CA-03. El cierre de #109 no documenta el acuerdo. |
| Webhook duplicado | Lauti e Ivo confirman un medio autorizado de reentrega y acceso a los registros para CP-04. |

El monitor externo y la protección de ramas son pendientes de infraestructura. El flujo principal ya se completó por retiro manual. La falta de lector limitó la variante QR, y una comprobación adicional de retiro ajeno requeriría un pedido listo en un ensayo autorizado.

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

## Propuesta de aceptación del ensayo

1. **Maca y Lauti** proponen acreditar el recorrido principal con [#29](MVP-13-casos-prueba.md#pedido-29-sobre-el-candidato-del-2911), incluido el retiro manual de CP-07. El QR se generó y quedó sin usar por falta de lector.
2. **El equipo** decide si acepta para #114 la evidencia histórica de rechazo, vencimiento, webhook duplicado, retiro QR y reutilización QR, junto con el alcance parcial público y la cobertura local de CP-06. Maca y Lauti registran por separado la decisión sobre CA-03. Si se exige ejecución completa en el candidato, aplicar solo las comprobaciones faltantes de la matriz en una pasada autorizada.
3. **Ivo** deja trazabilidad entre el ensayo y el par servido. Valida guion, diagrama cloud y decisiones de IA junto con la decisión de #114 para #98. Brenda confirma MenIA para la defensa. Registrar la conformidad antes de dar por cumplidos los criterios de cierre.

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
- **Aprobación.** #29 acredita un pedido nuevo hasta `COMPLETED` mediante el flujo normal, sin edición directa de la base. La aceptación de los casos límite con evidencia de distintos entornos y versiones requiere conformidad explícita del equipo. [Criterio de #114](https://github.com/Marilu-su/TakeAndGo/issues/114)

## Checklist de defensa del lunes 30/11

Con MVP-04 y MVP-20 cerrados, Ivo coordina con Maca, Lauti y Brenda la pasada corta de MVP-21 sobre el mismo despliegue. [MVP-21 #117](https://github.com/Marilu-su/TakeAndGo/issues/117)

- [ ] Confirmar URLs, SHA de web y API, `database: "ok"`, logs disponibles y señal del monitor.
- [ ] Abrir portada e iniciar sesión como cliente y staff. Verificar que el empleado tenga un único acceso a Cocina.
- [ ] Abrir SIS001, observar disponibilidad y realizar una consulta breve de MenIA.
- [ ] Confirmar ventana, pago sandbox con retorno, preparación y retiro en la pasada autorizada de MVP-21. Verificar disponibilidad de lector si se va a usar QR. Tener lista la alternativa manual ya acreditada en #29.
- [ ] Revisar guion, diagrama cloud y decisiones de IA de MVP-04. Dejar a mano la matriz y los enlaces de evidencia del candidato.
