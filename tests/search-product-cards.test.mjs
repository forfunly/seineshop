import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider} from 'react-router';

const output = new URL('../.cache/search-product-cards-test.mjs', import.meta.url);
await build({
  stdin: {contents: `export {default as Search, loader} from './app/routes/search.jsx';`, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {Search, loader} = await import(output.href);
const product = {
  id: 'gid://shopify/Product/1', handle: 'qa-phone-case', title: 'QA Phone Case',
  productType: 'Phone Cases', vendor: 'QA Vendor', availableForSale: true,
  featuredImage: {url: 'https://cdn.shopify.com/qa-case.jpg', width: 400, height: 400, altText: 'QA case'},
  priceRange: {minVariantPrice: {amount: '10', currencyCode: 'USD'}},
  trackingParameters: 'position=1&queryId=real-search-id',
};

async function render(prefix, {empty = false, filtered = true} = {}) {
  const params = new URLSearchParams({q: 'phone case', sort: 'price-desc', size: '24', view: 'list', cursor: 'qa-next'});
  if (filtered) params.append('filter', JSON.stringify({productType: 'Phone Cases'}));
  const queries = [];
  const storefront = {i18n: {country: 'US', language: 'EN'}, query: async (query, {variables}) => {
    queries.push({query, variables});
    return {
      products: {nodes: empty ? [] : [product], totalCount: empty ? 0 : 2,
        productFilters: [{id: 'filter.p.product_type', type: 'LIST', label: 'Product categories', values: [{id: 'case', label: 'Phone Cases', count: 2, input: JSON.stringify({productType: 'Phone Cases'})}]}],
        pageInfo: {hasNextPage: !empty, hasPreviousPage: true, startCursor: 'qa-start', endCursor: 'qa-end'}},
      articles: {nodes: [{id: 'article-1', title: 'QA Article', handle: 'qa-article', blog: {handle: 'journal'}}]},
      pages: {nodes: [{id: 'page-1', title: 'QA Page', handle: 'qa-page'}]},
    };
  }};
  const handler = createStaticHandler([{
    id: 'root', path: '/', element: createElement(Outlet),
    loader: () => ({localization: {country: {currency: {isoCode: 'USD'}}}}),
    children: [{path: ':locale?/search', element: createElement(Search), loader: (args) => loader({...args, context: {storefront}})}],
  }]);
  const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/search?${params}`));
  assert.equal(context.statusCode, 200);
  const html = renderToStaticMarkup(createElement(StaticRouterProvider, {
    router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false,
  }));
  return {html, queries};
}

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: real search route renders shared actionable cards without widening the first query`, async () => {
    const {html, queries} = await render(prefix);
    const heading = prefix === '/de' ? 'Suchergebnisse für „phone case“'
      : prefix === '/jp' ? '「phone case」の検索結果' : 'Search results for “phone case”';
    assert.ok(html.includes(heading), 'search result heading must use the current interface language');
    assert.match(html, /browse-grid--list collection-card-grid/);
    assert.match(html, /class="collection-product-card"/);
    assert.match(html, /class="collection-product-card-tools"/);
    assert.match(html, /aria-haspopup="dialog"/);
    assert.match(html, /class="collection-product-card-panel"/);
    assert.match(html, /class="browse-card-category">Phone Cases/);
    const href = html.match(/class="product-item"[^>]*href="([^"]+)"/)?.[1];
    assert.ok(href);
    const url = new URL(href.replaceAll('&amp;', '&'), 'https://www.seineshop.com');
    assert.equal(url.pathname, `${prefix}/products/qa-phone-case`);
    assert.equal(url.searchParams.get('q'), 'phone case');
    assert.equal(url.searchParams.get('queryId'), 'real-search-id');
    assert.ok(html.includes(`${prefix}/blogs/journal/qa-article`));
    assert.ok(html.includes(`${prefix}/pages/qa-page`));
    assert.match(html, /cursor=qa-end/);
    assert.match(html, /direction=previous/);
    assert.match(html, /sort=price-desc/);
    assert.equal(queries.length, 1, 'SSR must not fetch all product previews');
    assert.equal(queries[0].variables.sortKey, 'PRICE');
    assert.equal(queries[0].variables.reverse, true);
    assert.equal(queries[0].variables.endCursor, 'qa-next');
    assert.deepEqual(queries[0].variables.filters, [{productType: 'Phone Cases'}]);
    assert.doesNotMatch(queries[0].query, /quantityRule|variants\(first:/);
  });
  test(`${prefix || 'en'}: empty product search keeps content results and existing recovery links`, async () => {
    const {html} = await render(prefix, {empty: true, filtered: false});
    assert.doesNotMatch(html, /class="collection-product-card"/);
    assert.ok(html.includes(`${prefix}/collections`));
    assert.ok(html.includes(`${prefix}/help/contact`));
    assert.ok(html.includes(`${prefix}/blogs/journal/qa-article`));
    assert.ok(html.includes(`${prefix}/pages/qa-page`));
  });
}
