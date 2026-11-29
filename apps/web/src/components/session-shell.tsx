'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BrandMark } from './brand-mark';
import { authClient } from '@/lib/auth/client';
import { getActor, type Actor } from '@/lib/session';
import { ApiError } from '@/lib/api';
const ActorContext = createContext<Actor | undefined>(undefined);
export function useActor() {
  const actor = useContext(ActorContext);
  if (!actor) throw new Error('Se requiere una sesión de Take&Go.');
  return actor;
}
export function SessionShell({ children, admin = false, staff = false }: { children: ReactNode; admin?: boolean; staff?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [actor, setActor] = useState<Actor>();
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    getActor().then(value => {
      if (!active) return;
      const allowed = staff ? ['STORE_EMPLOYEE', 'STORE_ADMIN'].includes(value.role) : admin ? ['STORE_ADMIN', 'ORGANIZATION_ADMIN'].includes(value.role) : value.role === 'CUSTOMER';
      if (!allowed) setError('Tu cuenta no tiene permisos para acceder a esta sección.'); else setActor(value);
    }).catch(cause => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) router.replace('/login');
      else if (cause instanceof ApiError && cause.status === 403) router.replace('/alta-cliente');
      else setError(cause instanceof Error ? cause.message : 'No se pudo verificar la sesión.');
    });
    return () => { active = false; };
  }, [admin, staff, router, revision]);
  async function logout() {
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(result.error.message);
      setActor(undefined); router.replace('/login'); router.refresh();
    } catch { setError('No se pudo cerrar la sesión. Reintentá.'); }
  }
  const home = staff ? '/cocina' : admin ? '/admin' : '/buffets';
  const navigation = [
    { href: home, label: staff ? 'Cocina' : admin ? 'Administración' : 'Mis buffets' },
    ...(!admin && !staff ? [
      { href: '/pedidos', label: 'Mis pedidos' },
      { href: '/perfil', label: 'Perfil y preferencias' },
      { href: '/organizacion/nueva', label: 'Crear organización' },
    ] : []),
    ...(admin && actor?.role === 'STORE_ADMIN' ? [{ href: '/cocina', label: 'Cocina y retiros' }] : []),
  ];
  return <><header className="site-header">
    <div className="site-header-inner">
      <Link className="brand" href={home}><BrandMark /><span>Take&amp;Go</span></Link>
      <nav aria-label="Navegación principal">
        {navigation.map(({ href, label }) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : pathname?.startsWith(href + '/') ? 'location' : undefined}>{label}</Link>)}
      </nav>
      <button className="secondary logout-button" onClick={logout}>Cerrar sesión</button>
    </div>
  </header>{error ? <main className="page"><p role="alert" className="error">{error}</p><button onClick={() => { setError(''); setRevision(v => v + 1); }}>Reintentar</button></main> : actor ? <ActorContext.Provider value={actor}>{children}</ActorContext.Provider> : <main className="page" role="status">Verificando sesión…</main>}</>;
}
