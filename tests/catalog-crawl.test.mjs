import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement, Fragment} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider} from 'react-router';

const output = new URL('../.cache/catalog-crawl-test.mjs', import.meta.url);
await build({
  stdin: {contents: `
    export {default as Catalog, loader} from './app/routes/collections.all.jsx';
    export {Footer} from './app/components/Footer.jsx';
    export {SiteSeo} from './app/components/SiteSeo.jsx';
  `, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {Catalog, loader, Footer, SiteSeo} = await import(output.href);
const origin = 'https://www.seineshop.com';
const products = Array.from({length: 161}, (_, i) => ({
  id: String(i + 1), handle: `accessory-${i + 1}`, title: `Accessory ${i + 1}`,
  featuredImage: {url: `https://cdn.shopify.com/accessory-${i + 1}.jpg`, width: 600, height: 600},
  priceRange: {minVariantPrice: {amount: '10', currencyCode: 'USD'}},
}));
async function render(path, items = products) {
  const storefront = {query: async (_query, {variables: v}) => {
    const start = v.endCursor ? Number(v.endCursor) : v.startCursor ? Math.max(0, Number(v.startCursor) - v.last) : 0;
    const end = Math.min(items.length, start + (v.first || v.last));
    return {products: {nodes: items.slice(start, end), pageInfo: {
      hasPreviousPage: start > 0, hasNextPage: end < items.length,
      startCursor: String(start), endCursor: String(end),
    }}};
  }};
  const country = {isoCode: 'US', name: 'United States', currency: {isoCode: 'USD', symbol: '$'}};
  const handler = createStaticHandler([{
    id: 'root', path: '/', element: createElement(Fragment, null, createElement(SiteSeo), createElement(Outlet), createElement(Footer)),
    loader: () => ({localization: {country, availableCountries: [country]}, seoSettings: {origin, indexable: true}}),
    children: [{path: ':locale?/collections/all', element: createElement(Catalog), loader: (args) => loader({...args, context: {storefront}})}],
  }]);
  const context = await handler.query(new Request(new URL(path, origin)));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(createElement(StaticRouterProvider, {
    router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false,
  }));
}
const decode = (value) => value.replace(/&amp;/g, '&');
const productLinks = (html) => [...new Set([...html.matchAll(/href="([^"]*\/products\/accessory-\d+)"/g)].map((m) => m[1]))];
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: raw HTML exposes catalog, pagination and localized footer entry`, async () => {
    const path = `${prefix}/collections/all`;
    const follow = (href) => render(new URL(href, origin + path).href);
    const first = await render(path);
    assert.equal(productLinks(first).length, 80);
    assert.ok(productLinks(first).every((href) => href.startsWith(`${prefix}/products/`)));
    assert.match(first, /name="robots" content="index, follow/);
    assert.ok(first.includes(`rel="canonical" href="${origin}${path}"`));
    assert.match(first, new RegExp(`<footer[\\s\\S]*href="${path}"`));
    assert.equal((first.match(/loading="eager"/g) || []).length, 3);
    assert.equal((first.match(/loading="lazy"/g) || []).length, 77);
    const next = [...first.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => decode(m[1])).find((url) => url.includes('direction=next'));
    assert.ok(next);
    const second = await follow(next);
    assert.equal(productLinks(second).length, 80);
    assert.ok(productLinks(first).every((href) => !productLinks(second).includes(href)));
    const canonical = new URL(origin + path);
    canonical.searchParams.set('cursor', '80');
    canonical.searchParams.set('direction', 'next');
    assert.ok(second.includes(`rel="canonical" href="${canonical.href.replace(/&/g, '&amp;')}"`));
    const lastLink = [...second.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => decode(m[1])).find((url) => url.includes('direction=next'));
    const last = await follow(lastLink);
    assert.equal(productLinks(last).length, 1);
    assert.doesNotMatch(last, /<a\b[^>]*href="[^"]*direction=next/);
    const previous = [...second.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => decode(m[1])).find((url) => url.includes('direction=previous'));
    assert.deepEqual(productLinks(await follow(previous)), productLinks(first));
  });
  test(`${prefix || 'en'}: an empty catalog is not indexable`, async () => {
    assert.match(await render(`${prefix}/collections/all`, []), /name="robots" content="noindex, follow"/);
  });
}
