'use client';
import Link from 'next/link';
import { useResource } from '@/lib/use-resource';
import type { Actor } from '@/lib/session';
import { ResourceState } from '@/components/resource-state';
import { OrganizationAdmin } from '@/components/organization-admin';
import { StoreStaffAdmin } from '@/components/store-staff-admin';
export default function AdminPage() {
  const resource = useResource<Actor>('/api/v1/me');
  const actor = resource.data;
  return <main className="page orders-page workspace-page">
    <header className="order-page-heading">
      <div><h1>Administración</h1><p>{actor?.role === 'ORGANIZATION_ADMIN' ? 'Gestioná los buffets y los accesos de tu organización.' : 'Gestioná el catálogo, las existencias y el personal de tu buffet.'}</p></div>
      {actor && <span className="order-badge" data-tone="pending">{actor.role === 'ORGANIZATION_ADMIN' ? 'Administrador de organización' : 'Administrador de buffet'}</span>}
    </header><ResourceState {...resource} retry={resource.reload} />
    {actor?.role === 'ORGANIZATION_ADMIN' && actor.organizationId && <OrganizationAdmin organizationId={actor.organizationId} />}
    {actor?.role === 'STORE_ADMIN' && actor.storeId && <><section className="workspace-pair" aria-label="Gestión del buffet">
      <article className="panel form-stack workspace-card"><h2>Catálogo</h2><p>Administrá categorías, productos y adicionales de tu buffet.</p><Link className="button" href="/admin/catalogo">Administrar catálogo</Link></article>
      <article className="panel form-stack workspace-card"><h2>Inventario</h2><p>Consultá existencias, reservas y movimientos.</p><Link className="button secondary" href="/admin/stock">Consultar stock</Link></article>
    </section><StoreStaffAdmin storeId={actor.storeId} /></>}
  </main>;
}
