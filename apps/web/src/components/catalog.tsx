'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useResource } from '@/lib/use-resource';
import { money, type Catalog } from '@/lib/types';
import { ResourceState } from './resource-state';
import { addCartLine, cartTotal, type CartLine } from '@/lib/cart';
import { CartPanel } from './cart-panel';
import { ProductPicker } from './product-picker';
import { MeniaCatalogAssistant } from './menia-chat';

export function StoreCatalog({ storeId }: { storeId: string }) {
  const resource = useResource<Catalog>(`/api/v1/stores/${encodeURIComponent(storeId)}/catalog`);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [lines, setLines] = useState<CartLine[]>([]);
  const [error, setError] = useState('');
  function changeCart(next: CartLine[]) {
    try { cartTotal(next); setLines(next); setError(''); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el carrito.'); }
  }
  function add(line: CartLine) {
    try { changeCart(addCartLine(lines, line)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo agregar el producto.'); }
  }
  const categories = resource.data?.categories.map(category => ({ ...category, products: category.products.filter(product => `${product.name} ${product.description || ''}`.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es'))) })).filter(category => category.products.length);
  const visibleCategories = categories?.filter(category => !activeCategory || category.id === activeCategory);
  return <main className="page catalog-page">
    <div className="market-layout">
      <div className="market-main">
        <header className="market-hero">
          <Link href="/buffets" className="back-link">← Mis buffets</Link>
          <h1>Catálogo del buffet</h1>
          <p>Elegí tu próxima comida y reservá tu horario de retiro.</p>
          <label className="catalog-search">
            <span className="sr-only">Buscar productos</span>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscá por nombre o descripción" />
          </label>
        </header>
        {resource.data && resource.data.categories.length > 0 && <div className="category-tabs" aria-label="Categorías">
          <button type="button" aria-pressed={!activeCategory} onClick={() => setActiveCategory('')}>Todas</button>
          {resource.data.categories.map(category => <button type="button" key={category.id} aria-pressed={activeCategory === category.id} onClick={() => setActiveCategory(category.id)}>{category.name}</button>)}
        </div>}
        <ResourceState {...resource} retry={resource.reload} />
        {resource.data && !visibleCategories?.length && <div className="panel empty-state">
          <h2>No hay productos para mostrar</h2>
          <p>{query ? 'Probá con otra búsqueda.' : 'Esta selección todavía no tiene productos.'}</p>
        </div>}
        {visibleCategories?.map(category => <section key={category.id} className="catalog-section">
          <h2>{category.name}</h2>
          <div className="product-grid">{category.products.map(product => <ProductPicker key={product.id} product={product} category={category.name} add={add} />)}</div>
        </section>)}
        <MeniaCatalogAssistant storeId={storeId} onSelectProduct={title => { setActiveCategory(''); setQuery(title); }} />
      </div>
      <aside className="market-sidebar" aria-label="Resumen de compra">
        {error && <p role="alert" className="error">{error}</p>}
        <CartPanel lines={lines} change={changeCart} storeId={storeId} />
      </aside>
    </div>
    {lines.length > 0 && <a className="button mobile-cart" href="#carrito">Ver carrito · {money(cartTotal(lines))}</a>}
  </main>;
}
