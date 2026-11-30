import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { loadTs } from './helpers/load-ts.mjs';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost:3000' });
for (const key of ['window', 'document', 'HTMLElement', 'Node', 'MutationObserver', 'FormData']) {
  globalThis[key] = dom.window[key];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createElement } = await import('react');
const { cleanup, fireEvent, render, waitFor, within } = await import('@testing-library/react');
const { StockView } = await loadTs('components/stock-view.tsx');
after(() => dom.window.close());

test('stock: reposición y ajuste usan el ámbito y payload existentes, se excluyen y refrescan movimientos', async t => {
  const previous = process.env.NEXT_PUBLIC_API_URL;
  process.env.NEXT_PUBLIC_API_URL = 'http://api.example.test';
  t.after(() => {
    cleanup();
    if (previous === undefined) delete process.env.NEXT_PUBLIC_API_URL;
    else process.env.NEXT_PUBLIC_API_URL = previous;
  });
  const stock = '/api/v1/stores/buffet%20local/stock';
  let quantity = 8;
  let historyReads = 0;
  const mutations = [];
  const unexpected = [];
  const history = [];
  let releaseRestock;
  const pendingRestock = new Promise(resolve => { releaseRestock = resolve; });
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url === '/api/auth/token') return Response.json({ token: 'local-fixture' });
    const urlInfo = new URL(url);
    const method = options.method ?? 'GET';
    if (urlInfo.origin !== 'http://api.example.test' || options.headers.get('Authorization') !== 'Bearer local-fixture') {
      unexpected.push({ url, method });
      return Response.json({}, { status: 404 });
    }
    if (urlInfo.pathname === stock && method === 'GET') return Response.json({
      products: [], additions: [{ id: 'milk', name: 'Leche extra', stock: { availableStock: quantity, reservedStock: 2 } }],
    });
    if (urlInfo.pathname === stock + '/movements' && method === 'GET') {
      historyReads++;
      return Response.json(history);
    }
    const restock = method === 'POST' && urlInfo.pathname === stock + '/restock';
    if (restock || (method === 'PUT' && urlInfo.pathname === stock)) {
      mutations.push({ method, body: JSON.parse(options.body) });
      if (restock) await pendingRestock;
      quantity = restock ? 11 : 10;
      history.unshift({
        id: method, type: restock ? 'RESTOCK' : 'INVENTORY_ADJUSTMENT',
        quantity: restock ? 3 : -1, itemName: 'Leche extra',
        reason: restock ? 'Turno tarde' : 'Conteo físico', createdAt: '2026-11-28T15:00:00Z',
      });
      return Response.json({}, { status: restock ? 201 : 200 });
    }
    unexpected.push({ url, method });
    return Response.json({}, { status: 404 });
  });
  const view = render(createElement(StockView, { storeId: 'buffet local' }));
  await view.findByText('Todavía no hay movimientos registrados.');
  const card = within((await view.findByRole('heading', { name: 'Leche extra' })).closest('article'));
  const restockForm = card.getByLabelText('Cantidad a reponer').form;
  const adjustForm = card.getByLabelText('Stock disponible').form;
  fireEvent.change(card.getByLabelText('Cantidad a reponer'), { target: { value: '3' } });
  fireEvent.change(card.getByLabelText('Motivo de la reposición'), { target: { value: ' Turno tarde ' } });
  fireEvent.submit(restockForm);
  fireEvent.submit(restockForm);
  fireEvent.submit(adjustForm);
  await waitFor(() => assert.equal(mutations.length, 1));
  releaseRestock();
  await view.findByText('Turno tarde');
  assert.equal(view.getByText('11').tagName, 'DD');

  const refreshed = within(view.getByRole('heading', { name: 'Leche extra' }).closest('article'));
  fireEvent.change(refreshed.getByLabelText('Stock disponible'), { target: { value: '10' } });
  fireEvent.change(refreshed.getByLabelText('Motivo del ajuste'), { target: { value: 'Conteo físico' } });
  fireEvent.submit(refreshed.getByLabelText('Stock disponible').form);
  await view.findByText('Conteo físico');
  assert.equal(view.getByText('10').tagName, 'DD');
  assert.deepEqual(mutations, [
    { method: 'POST', body: { additionId: 'milk', quantity: 3, reason: 'Turno tarde' } },
    { method: 'PUT', body: { additionId: 'milk', availableStock: 10, reason: 'Conteo físico' } },
  ]);
  assert.equal(historyReads, 3);
  assert.deepEqual(unexpected, []);
});
