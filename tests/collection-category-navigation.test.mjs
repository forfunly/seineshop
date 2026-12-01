import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider} from 'react-router';
import {parseCollectionFilters} from '../app/lib/collection-filters.js';
import {categories} from '../app/data/navigation.js';

const output = new URL('../.cache/collection-category-navigation-test.mjs', import.meta.url);
await build({
  entryPoints: [fileURLToPath(new URL('../app/components/CatalogSection.jsx', import.meta.url))],
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {CatalogSection} = await import(output.href);

async function render(prefix, handle, query = '') {
  const props = {
    collection: {handle, title: 'Apple Accessories', description: 'Catalog', products: {nodes: [], filters: []}},
    browse: parseCollectionFilters(new URLSearchParams(query)),
  };
  const handler = createStaticHandler([{
    id: 'root', path: '/', element: createElement(Outlet),
    loader: () => ({localization: {country: {currency: {isoCode: 'USD'}}}}),
    children: [{path: '*', element: createElement(CatalogSection, props)}],
  }]);
  const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/collections/${handle}${query ? `?${query}` : ''}`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(createElement(StaticRouterProvider, {
    router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false,
  }));
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: Apple landing exposes existing subcategories and published series without fabricating products`, async () => {
    const html = await render(prefix, 'apple-accessories');
    assert.match(html, /collection-category-navigation/);
    for (const child of categories.find(({handle}) => handle === 'apple-accessories').children) {
      assert.ok(html.includes(`href="${prefix}${child.url}"`));
    }
    for (const handle of ['iphone-duo', 'iphone-18-pro-max', 'iphone-18-pro', 'iphone-18']) {
      assert.ok(html.includes(`href="${prefix}/collections/${handle}"`));
    }
    assert.ok(html.includes(`href="${prefix}/collections"`));
    assert.doesNotMatch(html, /browse-clear|class="collection-product-card"/);
    const empty = html.match(/class="browse-empty">(.*?)<\/div>/s)?.[1];
    assert.ok(empty);
    assert.doesNotMatch(empty, /Try a different search|clear your filters|Clear filters/);
  });
  test(`${prefix || 'en'}: family landing links live series, while filtering retains recovery`, async () => {
    const html = await render(prefix, 'iphone-accessories');
    assert.ok(html.includes(`href="${prefix}/collections/iphone-18-pro-max"`));
    const filtered = await render(prefix, 'apple-accessories', 'filter=' + encodeURIComponent(JSON.stringify({productType: 'Cases'})));
    assert.match(filtered, /browse-clear/);
    assert.match(filtered, /class="browse-empty">.*?href="/s);
    const searched = await render(prefix, 'apple-accessories', 'q=missing-case');
    assert.match(searched, /browse-clear/);
    assert.match(searched, /class="browse-empty">.*?href="/s);
  });
}
test('unrelated leaf collections do not acquire Apple series navigation', async () => {
  const html = await render('', 'screen-protectors');
  assert.doesNotMatch(html, /collection-category-navigation/);
  assert.doesNotMatch(html, /iphone-18-pro-max/);
});
