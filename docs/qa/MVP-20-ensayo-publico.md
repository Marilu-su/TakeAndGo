# MVP-20 — Ensayo público y casos límite

**Estado al 28/11/2026.** Preparación para revisión. CP-01 a CP-07, el acceso público y MenIA están **No ejecutados** en MVP-20. El inicio está bloqueado hasta confirmar el candidato y sus dependencias.

## Objetivo y alcance

Completar un pedido nuevo desde la web pública hasta RETIRADO (`COMPLETED` en la API), sin editar la base durante el recorrido. El cliente inicia sesión, consulta MenIA y el catálogo, elige una ventana del día y paga con Mercado Pago de prueba. El staff prepara y entrega el pedido. El ensayo cubre también los casos límite de MVP-13 y deja evidencia vinculada al entorno y al par de SHA desplegados. [Issue #114](https://github.com/Marilu-su/TakeAndGo/issues/114) · [Plan del checkpoint MVP](https://docs.google.com/document/d/1HP8r4fZtZ1CRMrANtDGg-p33-y-NDrQ1KLqxvJ-DVpA)

## Dependencias

| Dependencia | Condición de entrada |
| --- | --- |
| MVP-13 | Usar sus datos, pasos, resultados esperados y matriz de ejecución. [Casos y registro](MVP-13-casos-prueba.md#registro-para-mvp-20) |
| MVP-04 | Ivo identifica el candidato publicado, con cambios integrados, CI verde de MVP-03 y SHA completos de API y web. MVP-04 se cierra con evidencia de MVP-20 sobre ese despliegue. [#98](https://github.com/Marilu-su/TakeAndGo/issues/98) |
| MVP-02 | Buffet precargado con horarios, catálogo y stock repetible. Acceso público y permisos de cliente y staff verificados. Preparar también staff de otro buffet para CP-06. [#100](https://github.com/Marilu-su/TakeAndGo/issues/100) |
| MVP-17 | Aviso de prueba recibido y validado por la API pública con una sola confirmación. Confirmar mecanismo autorizado de reentrega para CP-04. [#110](https://github.com/Marilu-su/TakeAndGo/issues/110) |
| MVP-18 | Ensayo de integración sandbox pendiente. Verificar compra, rechazo y vencimiento con liberación de stock. El flujo exitoso depende de MVP-06, MVP-07 y MVP-09 a MVP-12. MVP-08 completa el circuito de pago y stock. [#115](https://github.com/Marilu-su/TakeAndGo/issues/115) |
| MVP-19 | Consulta de cliente en la web pública con recomendación acorde al stock de demo. Depende de MVP-01, MVP-02, MVP-15 y MVP-16. Puede prepararse en paralelo con MVP-17 y MVP-18. [#116](https://github.com/Marilu-su/TakeAndGo/issues/116) |

### Alcance de la evidencia disponible

- **Local previa.** MVP-13 documenta cobertura automatizada, respuestas simuladas e integraciones aisladas. La validación de interfaz de #106 usa respuestas simuladas. [MVP-13](MVP-13-casos-prueba.md#evidencia-local-y-alcance) · [#106](https://github.com/Marilu-su/TakeAndGo/issues/106)
- **Integración sandbox de MVP-18.** Su ensayo real está pendiente. Cuando se ejecute, registrar sus hallazgos en #115 con el entorno y la versión correspondientes.
- **Ensayo público de MVP-20.** Para aprobar se necesita evidencia obtenida durante la ejecución sobre el candidato público de MVP-04.

## Entorno de demo informado

| Componente | URL informada | SHA desplegado |
| --- | --- | --- |
| API | [Render](https://takeandgo.onrender.com) | `37953b261b9b0d12c08dc434250cccfaa3e8c602`, último activo informado por Ivo, pendiente de confirmar para el ensayo |
| Web | [Vercel](https://take-and-go-web.vercel.app) | Pendiente de confirmación |

El candidato de MVP-04 sigue pendiente de confirmación. La base Git de preparación es `6596898ea6ab4a4c6ab5911102121ffa53cd4849`. El plan de pago prevé credenciales de prueba con `MERCADOPAGO_SANDBOX=false`. Ivo y Lauti deben confirmar la configuración efectiva, el enlace de checkout y las cuentas de prueba antes de usarlo.

## Checklist previo

- [ ] Ivo confirma las URL, ambos SHA, CI verde, la API a la que apunta la web y la configuración efectiva de Render. Confirmar HTTPS, CORS, autenticación, migraciones aplicadas, conectividad, logs y procesos periódicos de expiración y habilitación de retiro. [Infraestructura T08](../architecture/T08-INFRAESTRUCTURA-CI-CD.md)
- [ ] Ivo confirma SIS001 activo, catálogo, stock de producto y adicional, horarios vigentes en `America/Argentina/Buenos_Aires`, ventana disponible y tolerancia. Lauti verifica que el horario elegido permite completar pago, cocina y retiro. [Preparación común de MVP-13](MVP-13-casos-prueba.md#preparación-común) · [MVP-09](../contracts/MVP-09-ventanas-retiro.md)
- [ ] Preparar sesiones separadas de cliente asociado a SIS001, staff de SIS001 y staff de otro buffet. Confirmar acceso y ámbito de cada cuenta. Intercambiar accesos por el canal autorizado del equipo.
- [ ] Ivo y Lauti confirman retorno web, comprador y vendedor de prueba, firma y validación del webhook, y mecanismo autorizado de reentrega. [MVP-05](../contracts/MVP-05-contrato-checkout.md) · [MVP-10](../contracts/MVP-10-checkout-web.md)
- [ ] Maca confirma que están listos los recorridos de cocina y retiro, el lector QR, el ingreso manual y el acceso autorizado de lectura para verificar estados y movimientos. Acordar el criterio de #109 sobre el segundo uso de la misma credencial, incluido el tratamiento de un `200` idempotente y el mensaje mostrado al staff. [MVP-11](../contracts/MVP-11-cocina-operativa.md) · [MVP-12](../contracts/MVP-12-retiro-qr-manual.md) · [#109](https://github.com/Marilu-su/TakeAndGo/issues/109)
- [ ] Maca reúne responsables, confirma las evidencias de MVP-17 a MVP-19 y acuerda fecha, hora, zona y carpeta de evidencias. Preparar pedidos nuevos y evitar casos simultáneos que compartan stock.

## Responsabilidades propuestas

| Persona | Ejecución y correcciones |
| --- | --- |
| Maca | Coordina #114, conduce la compra hasta RETIRADO, valida QR repetido, permisos y retiro manual con staff, consolida la matriz y coordina correcciones de checkout web, cocina y retiro. |
| Ivo | Confirma y registra entorno, despliegues, CI, datos y roles. Observa logs y procesos periódicos. Coordina correcciones de infraestructura y prepara con el equipo el material de defensa. |
| Lauti | Verifica ventana y saldos, conduce pago, rechazo, expiración y evento duplicado con Ivo. Investiga y corrige desvíos de pago, ventanas e inventario de su frente. |
| Brenda | Verifica portada, login y registro del candidato y conduce la consulta pública de MenIA durante la compra. Corrige desvíos de MenIA y coordina los de interfaz de acceso. |

## Orden de ejecución

1. Fijar el par de SHA y completar el checklist. Desde la portada, verificar navegación hacia login y registro, y entrada con las cuentas de demo. Revisar el acceso renovado en escritorio y móvil, incluidos enlaces del flujo de cliente y acceso de staff. Registrar cualquier desvío antes de iniciar la compra. [PR #138](https://github.com/Marilu-su/TakeAndGo/pull/138)
2. Durante la visita al catálogo con el cliente de demo, ejecutar la verificación de MenIA descrita abajo. Continuar con [CP-01 — Compra exitosa](MVP-13-casos-prueba.md#cp-01--compra-exitosa) hasta RETIRADO, sin editar la base.
3. Ejecutar [CP-02 — Pago rechazado](MVP-13-casos-prueba.md#cp-02--pago-rechazado) y [CP-03 — Reserva vencida](MVP-13-casos-prueba.md#cp-03--reserva-vencida) con sus datos de prueba y saldos de partida.
4. Coordinar con Ivo y Lauti [CP-04 — Evento de pago duplicado](MVP-13-casos-prueba.md#cp-04--evento-de-pago-duplicado). Si el ambiente carece de reentrega autorizada, registrar el impedimento en la matriz.
5. Ejecutar [CP-05 — QR reutilizado](MVP-13-casos-prueba.md#cp-05--qr-reutilizado), [CP-06 — Permisos entre buffets](MVP-13-casos-prueba.md#cp-06--permisos-entre-buffets) y [CP-07 — Retiro por código manual](MVP-13-casos-prueba.md#cp-07--retiro-por-código-manual). Reservar pedidos distintos para QR y código manual conforme a #109.
6. Revisar la evidencia, conciliar resultados con la matriz y registrar las incidencias. Conservar la trazabilidad de pedidos y dejar que las reservas pendientes expiren o se cancelen por la vía autorizada de MVP-13.

### Verificación pública de MenIA

Brenda inicia sesión como cliente de SIS001 y envía una consulta de texto desde el catálogo. Captura buffet, consulta, respuesta, tarjetas y catálogo o saldo observado en ese momento. Contrasta las recomendaciones con los productos disponibles del buffet y verifica que una tarjeta en el catálogo permita localizar el producto. Comprueba la apertura de la pantalla dedicada y que la consulta no cree ni modifique el pedido. Si el asistente falla, registra el mensaje y comprueba si se puede seguir comprando desde el catálogo. Guarda el resultado de MenIA en #116 con el par de SHA y enlaza la evidencia desde #114. [Contrato de MenIA](../C3-01-MENIA.md) · [PR #139](https://github.com/Marilu-su/TakeAndGo/pull/139) · [PR #140](https://github.com/Marilu-su/TakeAndGo/pull/140)

## Evidencias e incidencias

1. Identificar cada pasada por fecha, hora y zona, URL de API y web, ambos SHA, buffet y participantes. Guardar capturas y extractos de solo lectura en la carpeta acordada. Identificar cada archivo por pasada y caso.
2. Por caso, enlazar evidencias de los pasos definidos en MVP-13. Incluir ID de pedido, rol y ámbito del actor, estados observados, saldos antes y después, y movimientos por línea cuando apliquen. Para CP-04, registrar también la referencia del evento. Ocultar credenciales, tokens, QR, códigos manuales, cabeceras, firmas y datos de pago.
3. Durante el ensayo autorizado, completar únicamente la [matriz de MVP-13](MVP-13-casos-prueba.md#registro-para-mvp-20) con entorno, SHA, fecha, resultado real, estado, evidencia y observaciones. Si un caso no se pudo iniciar, conservarlo como no ejecutado y anotar el bloqueo. Si se interrumpió, registrar hasta dónde llegó. En #114 enlazar la matriz y el material de la pasada, con la decisión de cierre.
4. Por cada desvío, registrar en #114 o en una issue enlazada el caso, la pasada y sus SHA, el resultado esperado y observado, impacto, evidencia, responsable, corrección propuesta y referencia del cambio. El responsable verifica la corrección en la nueva pasada y enlaza la fila correspondiente de la matriz. Llevar allí el estado del caso.

## Aprobación, bloqueo y repetición

- **Aprobado.** Candidato de MVP-04 identificado, pedido nuevo en RETIRADO (`COMPLETED`) sin edición de base, CP-01 a CP-06 conformes con evidencia y criterio de #109 acordado. CP-07 ejecutado y documentado como cobertura complementaria. La consulta pública de MenIA corresponde al stock real y el acceso permite completar el recorrido. Todas las evidencias de cierre corresponden al mismo par desplegado y los desvíos que comprometen el flujo o su evidencia están resueltos.
- **Bloqueado.** Falta confirmar el candidato, alguna dependencia obligatoria, los permisos, datos o mecanismos requeridos, o falta evidencia de un caso de cierre. También bloquean un retiro sin trazabilidad, un desvío de pago o inventario, un fallo de aislamiento o el incumplimiento del criterio de retiro acordado. Registrar responsable y condición de desbloqueo. Si CP-07 falla, documentar el impacto sobre #109 y la defensa antes de decidir el cierre.
- **Cambio de SHA.** Si cambia API o web, Ivo registra el nuevo par y confirma que las URL sirven esos despliegues. Si el cambio ocurre durante la pasada, detenerla y conservar su evidencia asociada al par anterior. Revisar el diff y priorizar los casos afectados y los que motivaron la corrección. Repetir el recorrido completo con pedido nuevo, la verificación de acceso y MenIA y los casos de cierre sobre el par que se presentará. Repetir CP-07 para documentar el retiro manual en ese par. Agregar una pasada identificable en la misma matriz y conservar el historial con sus SHA originales.

## Checklist final para la defensa

- [ ] Ivo reúne guion, diagrama cloud y referencias a las decisiones de IA aplicables, con CI verde, URL y ambos SHA publicados. [MVP-04 #98](https://github.com/Marilu-su/TakeAndGo/issues/98)
- [ ] Maca verifica el enlace desde #114 a la matriz y a las evidencias del candidato. Revisar incidencias, correcciones verificadas y disponibilidad de cuentas, stock, horarios, lector QR y alternativa manual.
- [ ] Con MVP-04 y MVP-20 cerrados, Ivo coordina la pasada corta de MVP-21 sobre el despliegue que se va a presentar. Recorrer login, catálogo, MenIA, pago de prueba, cocina y retiro. [Plan del checkpoint MVP](https://docs.google.com/document/d/1HP8r4fZtZ1CRMrANtDGg-p33-y-NDrQ1KLqxvJ-DVpA)
