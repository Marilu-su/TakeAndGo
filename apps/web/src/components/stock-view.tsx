'use client';
import { useRef, useState, type FormEvent } from 'react';
import { useResource } from '@/lib/use-resource';
import { ResourceState } from './resource-state';
import { sessionRequest } from '@/lib/session';
type StockItem = { id: string; name: string; stock: { availableStock: number; reservedStock: number } | null };
type Stock = { products: StockItem[]; additions: StockItem[] };
type Movement = {
  id: string;
  type: string;
  quantity: number;
  itemName: string | null;
  reason: string | null;
  createdAt: string;
};
const movementLabels: Record<string, string> = {
  INVENTORY_ADJUSTMENT: 'Ajuste de inventario',
  ORDER_RESERVED: 'Reserva de pedido',
  ORDER_CANCELLED: 'Liberación de reserva',
  ORDER_FULFILLED: 'Entrega de pedido',
  RESTOCK: 'Reposición',
  WEEKLY_REVIEW: 'Revisión semanal',
};
const movementDate = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Argentina/Buenos_Aires' });
export function StockView({ storeId }: { storeId: string }) {
  const path = `/api/v1/stores/${encodeURIComponent(storeId)}/stock`;
  const resource = useResource<Stock>(path);
  const movements = useResource<Movement[]>(`${path}/movements`);
  const restockPending = useRef(false);
  const [restocking, setRestocking] = useState<string>();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function adjust(event: FormEvent<HTMLFormElement>, kind: 'products' | 'additions', id: string) {
    event.preventDefault(); const values = new FormData(event.currentTarget);
    setError(''); setMessage('');
    try {
      await sessionRequest(`/api/v1/stores/${encodeURIComponent(storeId)}/stock`, { method: 'PUT', body: JSON.stringify({ ...(kind === 'products' ? { productId: id } : { additionId: id }), availableStock: Number(values.get('availableStock')), reason: String(values.get('reason')).trim() }) });
      setMessage('Stock actualizado y ajuste registrado.'); resource.reload(); movements.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el stock.'); }
  }
  async function restock(event: FormEvent<HTMLFormElement>, kind: 'products' | 'additions', id: string) {
    event.preventDefault();
    if (restockPending.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    restockPending.current = true;
    setRestocking(id); setError(''); setMessage('');
    try {
      await sessionRequest(`${path}/restock`, {
        method: 'POST',
        body: JSON.stringify({
          ...(kind === 'products' ? { productId: id } : { additionId: id }),
          quantity: Number(values.get('quantity')),
          reason: String(values.get('reason')).trim(),
        }),
      });
      form.reset();
      setMessage('Reposición registrada.');
      resource.reload(); movements.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo registrar la reposición.');
    } finally {
      restockPending.current = false;
      setRestocking(undefined);
    }
  }

  return <section className="form-stack">
    <div className="order-card-top">
      <h2>Stock del buffet</h2>
      <button className="secondary" disabled={resource.loading} onClick={resource.reload}>Actualizar stock</button>
    </div>
    <ResourceState {...resource} retry={resource.reload} />
    {error && <p role="alert" className="error">{error}</p>}
    {message && <p role="status" className="success">{message}</p>}
    {resource.data && (['products', 'additions'] as const).map(kind => <section className="form-stack" key={kind}>
      <h3>{kind === 'products' ? 'Productos' : 'Adicionales'}</h3>
      {resource.data![kind].length === 0 && <p className="empty-state">No hay elementos cargados.</p>}
      <div className="cards workspace-cards stock-cards">
        {resource.data![kind].map(item => <article className="panel form-stack workspace-card" key={item.id}>
          <h4>{item.name}</h4>
          {item.stock ? <dl className="stock-quantities">
            <div><dt>Disponible</dt><dd>{item.stock.availableStock}</dd></div>
            <div><dt>Reservado</dt><dd>{item.stock.reservedStock}</dd></div>
          </dl> : <p className="info">Sin control de stock configurado.</p>}
          <details className="workspace-disclosure">
            <summary>Ajustar stock</summary>
            <form className="form-stack" onSubmit={event => void adjust(event, kind, item.id)}>
              <label>Stock disponible<input type="number" name="availableStock" min={item.stock?.reservedStock ?? 0} step={1} defaultValue={item.stock?.availableStock ?? 0} required /></label>
              <label>Motivo del ajuste<input name="reason" maxLength={240} required /></label>
              <button>Guardar ajuste</button>
            </form>
          </details>
          {item.stock && <details className="workspace-disclosure">
            <summary>Registrar reposición</summary>
            <form className="form-stack" onSubmit={event => void restock(event, kind, item.id)}>
              <label>Cantidad a reponer<input name="quantity" type="number" min={1} max={100000} step={1} required /></label>
              <label>Motivo de la reposición<input name="reason" maxLength={240} required /></label>
              <button disabled={!!restocking}>{restocking === item.id ? 'Registrando…' : 'Guardar reposición'}</button>
            </form>
          </details>}
        </article>)}
      </div>
    </section>)}
    <section className="panel form-stack workspace-card" aria-labelledby="stock-movements">
      <div className="order-card-top">
        <div><h2 id="stock-movements">Movimientos de stock</h2><p className="muted">Fecha y hora de Buenos Aires.</p></div>
        <button className="secondary" disabled={movements.loading} onClick={movements.reload}>Actualizar movimientos</button>
      </div>
      <ResourceState {...movements} retry={movements.reload} />
      {movements.data?.length === 0 && <p className="empty-state">Todavía no hay movimientos registrados.</p>}
      {!!movements.data?.length && <div className="movement-table" role="region" aria-label="Historial de movimientos de stock" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Fecha</th><th scope="col">Elemento</th><th scope="col">Movimiento</th><th scope="col">Cantidad</th><th scope="col">Motivo</th></tr></thead>
          <tbody>{movements.data.map(movement => <tr key={movement.id}>
            <td><time dateTime={movement.createdAt}>{movementDate.format(new Date(movement.createdAt))}</time></td>
            <td>{movement.itemName ?? '—'}</td>
            <td>{movementLabels[movement.type] ?? movement.type}</td>
            <td className="movement-quantity">{movement.quantity > 0 ? '+' : ''}{movement.quantity}</td>
            <td>{movement.reason ?? '—'}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
  </section>;
}
