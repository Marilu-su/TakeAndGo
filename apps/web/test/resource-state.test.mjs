import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTs } from './helpers/load-ts.mjs';

test('reintentar la carga no envía el formulario que contiene el estado de error', async () => {
  const { ResourceState } = await loadTs('components/resource-state.tsx');
  const html = renderToStaticMarkup(createElement('form', null, createElement(ResourceState, {
    loading: false, error: 'No se pudo cargar.', retry() {},
  })));
  assert.match(html, /<button type="button"[^>]*>Reintentar<\/button>/);
});
