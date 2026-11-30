'use client';
import Link from 'next/link';
import { useActor } from '@/components/session-shell';
import { StockView } from '@/components/stock-view';
export default function Page() {
  const actor = useActor();
  return <main className="page orders-page workspace-page"><Link className="back-link" href="/admin">← Panel</Link><header className="order-page-heading"><div><h1>Disponibilidad y reservas</h1><p>Revisá cantidades y registrá cambios de inventario del buffet.</p></div></header>{actor.role === 'STORE_ADMIN' && actor.storeId ? <StockView storeId={actor.storeId} /> : <p className="error" role="alert">Se requiere el rol de administrador de buffet.</p>}</main>;
}
