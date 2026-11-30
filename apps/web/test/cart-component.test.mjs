import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { afterEach, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { loadTs } from './helpers/load-ts.mjs';

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost:3000',
  pretendToBeVisual: true,
});
for (const key of ['window', 'document', 'HTMLElement', 'Node', 'MutationObserver', 'FormData']) {
  globalThis[key] = dom.window[key];
}
globalThis.self = dom.window;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { createElement } = await import('react');
const { cleanup, fireEvent, render, waitFor, within } = await import('@testing-library/react');
const { AppRouterContext } = createRequire(import.meta.url)('next/dist/shared/lib/app-router-context.shared-runtime');
const { StoreCatalog } = await loadTs('components/catalog.tsx');
afterEach(cleanup);

const apiBase = 'http://api.example.test';
const almondMilk = { id: 'almond-milk', name: 'Leche de almendras', priceCents: 50000 };
const catalog = {
  storeId: 'demo',
  categories: [{
    id: 'food',
    name: 'Comidas y bebidas',
    products: [
      { id: 'coffee', name: 'Café con leche', priceCents: 150000, additions: [almondMilk] },
      { id: 'croissant', name: 'Medialuna', priceCents: 80000, additions: [] },
    ],
  }],
};
const pickupWindow = {
  promisedFrom: '2026-11-28T21:00:00Z',
  promisedTo: '2026-11-28T21:05:00Z',
  toleranceUntil: '2026-11-28T21:10:00Z',
};

async function openCatalog(t) {
  const previous = process.env.NEXT_PUBLIC_API_URL;
  process.env.NEXT_PUBLIC_API_URL = apiBase;
  t.after(() => {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_API_URL;
    else process.env.NEXT_PUBLIC_API_URL = previous;
  });
  const posts = [];
  const unexpected = [];
  t.after(() => assert.deepEqual(unexpected, [], 'No debe haber solicitudes fuera del flujo simulado'));
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const method = options.method ?? 'GET';
    if (method === 'GET' && url === '/api/auth/token') return Response.json({ token: 'jwt-prueba' });
    assert.equal(options.headers?.get('Authorization'), 'Bearer jwt-prueba');
    if (method === 'GET' && url === `${apiBase}/api/v1/stores/demo/catalog`) {
      return Response.json(catalog);
    }
    if (method === 'GET' && url === `${apiBase}/api/v1/stores/demo/pickup-windows`) {
      return Response.json({ requiresPickupWindow: true, windows: [pickupWindow] });
    }
    if (method === 'POST' && url === `${apiBase}/api/v1/orders`) {
      assert.equal(options.headers.get('Content-Type'), 'application/json');
      posts.push(JSON.parse(options.body));
      return Response.json({ id: 'order-1' }, { status: 201 });
    }
    unexpected.push({ method, url });
    throw new Error('Solicitud HTTP inesperada en la prueba del carrito');
  });
  const router = { push: t.mock.fn(), prefetch: t.mock.fn() };
  const view = render(createElement(AppRouterContext.Provider, { value: router },
    createElement(StoreCatalog, { storeId: 'demo' })));
  const coffee = (await view.findByRole('heading', { name: 'Café con leche' })).closest('form');
  const croissant = view.getByRole('heading', { name: 'Medialuna' }).closest('form');
  const cart = within(view.getByRole('region', { name: 'Carrito de compras' }));
  return { coffee, croissant, cart, posts, router };
}

function addProduct(form) {
  fireEvent.click(within(form).getByRole('button', { name: 'Agregar al carrito' }));
}

const almondCheckbox = form => within(form).getByRole('checkbox', { name: /Leche de almendras/ });
const coffeeItem = (withAlmondMilk = true) => ({
  productId: 'coffee', quantity: 1, additionIds: withAlmondMilk ? ['almond-milk'] : [],
});
const croissantItem = { productId: 'croissant', quantity: 1, additionIds: [] };

async function confirmOrder({ cart, posts, router }, total, items) {
  fireEvent.click(cart.getByRole('button', { name: 'Revisar pedido' }));
  assert.ok(cart.getByRole('heading', { name: 'Resumen del pedido' }));
  assert.match(cart.getByText(/Total estimado/).textContent, total);
  const hour = await cart.findByRole('combobox', { name: 'Hora' });
  assert.equal(cart.queryByRole('combobox', { name: 'Minutos' }), null);
  fireEvent.change(hour, { target: { value: '18' } });
  const minutes = cart.getByRole('combobox', { name: 'Minutos' });
  assert.equal(cart.queryByText('Retiro de 18:00 a 18:05'), null);
  fireEvent.change(minutes, { target: { value: pickupWindow.promisedFrom } });
  assert.ok(cart.getByText('Retiro de 18:00 a 18:05'));
  assert.ok(cart.getByText('Tolerancia hasta las 18:10.'));
  const confirm = cart.getByRole('button', { name: 'Confirmar pedido' });
  assert.equal(confirm.disabled, false);
  fireEvent.click(confirm);
  await waitFor(() => assert.equal(router.push.mock.callCount(), 1));
  assert.deepEqual(router.push.mock.calls[0].arguments, ['/pedidos/order-1']);
  assert.deepEqual(posts, [{ storeId: 'demo', items, promisedFrom: pickupWindow.promisedFrom }]);
}

test('carrito DOM A: el resumen de $2.800 y el POST conservan ambos productos y el adicional', async t => {
  const flow = await openCatalog(t);
  fireEvent.click(almondCheckbox(flow.coffee));
  addProduct(flow.coffee);
  addProduct(flow.croissant);
  assert.ok(flow.cart.getByText('Leche de almendras'));
  await confirmOrder(flow, /\$\s*2\.800,00$/, [coffeeItem(), croissantItem]);
});

test('carrito DOM B: quitar y volver a agregar restaura el adicional en el resumen y el POST', async t => {
  const flow = await openCatalog(t);
  fireEvent.click(almondCheckbox(flow.coffee));
  addProduct(flow.coffee);
  fireEvent.click(flow.cart.getByRole('button', { name: 'Quitar Café con leche' }));
  assert.equal(flow.cart.queryByText('Leche de almendras'), null);
  assert.equal(almondCheckbox(flow.coffee).checked, true);
  addProduct(flow.coffee);
  assert.ok(flow.cart.getByText('Leche de almendras'));
  await confirmOrder(flow, /\$\s*2\.000,00$/, [coffeeItem()]);
});

test('carrito DOM C: el mismo producto con y sin adicional conserva líneas independientes', async t => {
  const flow = await openCatalog(t);
  addProduct(flow.coffee);
  fireEvent.click(almondCheckbox(flow.coffee));
  addProduct(flow.coffee);
  const [plain, customized] = flow.cart.getAllByRole('article');
  assert.equal(flow.cart.getAllByRole('article').length, 2);
  assert.equal(within(plain).queryByText('Leche de almendras'), null);
  assert.ok(within(customized).getByText('Leche de almendras'));
  for (const line of [plain, customized]) {
    assert.equal(within(line).getByRole('spinbutton').value, '1');
  }
  await confirmOrder(flow, /\$\s*3\.500,00$/, [coffeeItem(false), coffeeItem()]);
});

test('carrito DOM D: cambiar la selección del catálogo conserva la línea ya agregada', async t => {
  const flow = await openCatalog(t);
  fireEvent.click(almondCheckbox(flow.coffee));
  addProduct(flow.coffee);
  fireEvent.click(almondCheckbox(flow.coffee));
  assert.equal(almondCheckbox(flow.coffee).checked, false);
  assert.ok(flow.cart.getByText('Leche de almendras'));
  await confirmOrder(flow, /\$\s*2\.000,00$/, [coffeeItem()]);
});
