'use client';
import { useState, type FormEvent } from 'react';
import { money, type Product } from '@/lib/types';
import type { CartLine } from '@/lib/cart';
export function categoryArtwork(category: string) {
  const name = category.toLocaleLowerCase('es');
  if (/café|cafeter|bebida|infusi/.test(name)) return { icon: '☕', tone: 'drink' };
  if (/pan|pastel|dulce|postre/.test(name)) return { icon: '🥐', tone: 'bakery' };
  if (/ensalada|salud|verdura/.test(name)) return { icon: '🥗', tone: 'fresh' };
  if (/sandwich|sándwich|tostado/.test(name)) return { icon: '🥪', tone: 'sandwich' };
  return { icon: '🍽️', tone: 'meal' };
}

export function ProductPicker({ product, category = '', add }: { product: Product; category?: string; add: (line: CartLine) => void }) {
  const [message, setMessage] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const selected = new Set(form.getAll('addition').map(String));
    add({ productId: product.id, name: product.name, priceCents: product.priceCents, quantity: Number(form.get('quantity')), additions: product.additions.filter(a => selected.has(a.id)) });
    setMessage('Producto agregado al carrito.');
  }
  const artwork = categoryArtwork(category);
  return <form className="product-card" onSubmit={submit}>
    <div className="product-art" data-tone={artwork.tone}><span aria-hidden="true">{artwork.icon}</span>{artwork.tone !== 'meal' && <small className="art-caption">Imagen ilustrativa</small>}</div>
    <div className="product-details">
      <h3>{product.name}</h3>{product.description && <p>{product.description}</p>}{product.dietaryTags?.length ? <p>Apto: {product.dietaryTags.map(tag => ({ VEGETARIAN: 'vegetariano', VEGAN: 'vegano', GLUTEN_FREE: 'sin TACC' }[tag] || tag)).join(', ')}</p> : null}{product.allergensVerified ? <p>Alérgenos declarados: {product.allergens?.length ? product.allergens.join(', ') : 'ninguno'}</p> : <p>Información de alérgenos no revisada</p>}<p className="price">{money(product.priceCents)}</p>
    {product.additions.length > 0 && <fieldset className="product-additions"><legend>Adicionales opcionales</legend>{product.additions.map(a => <label key={a.id}><span><input type="checkbox" name="addition" value={a.id} />{a.name} · +{money(a.priceCents)}</span></label>)}</fieldset>}
    <label className="quantity-field">Cantidad de {product.name}<input name="quantity" type="number" min={1} max={2147483647} step={1} required defaultValue={1} /></label><button className="product-add">Agregar al carrito</button>{message && <p className="product-feedback" role="status">{message}</p>}
    </div>
  </form>;
}
