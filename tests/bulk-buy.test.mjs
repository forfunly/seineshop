import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addPurchaseLines, bulkGalleryImages, bulkPriceTotal, bulkPriceTiers, bulkUnitPrice, stepBulkQuantity, bulkQuantityLimits, canShowBulkBuy, purchaseLines, validBulkQuantity} from '../app/lib/bulk-buy.js';
import {productVariantsLoader} from '../app/lib/product-variants.server.js';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement, useContext} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CartForm} from '@shopify/hydrogen';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, UNSAFE_DataRouterStateContext} from 'react-router';

const renderedCartModule = new URL('../.cache/bulk-cart-render-test.mjs', import.meta.url);
await build({
  stdin: {contents: "export {CartMain} from './app/components/CartMain.jsx'; export {Aside} from './app/components/Aside.jsx';", resolveDir: fileURLToPath(new URL('..', import.meta.url)), loader: 'jsx'},
  outfile: fileURLToPath(renderedCartModule), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {CartMain, Aside} = await import(renderedCartModule.href);

test('bulk variant response renders new optimistic lines before an empty or existing cart responds', async () => {
  const variants = ['Orange', 'Red'].map((color, index) => ({
    id: `gid://shopify/ProductVariant/${index + 1}`, title: color, sku: `QA-${index}`,
    availableForSale: true, price: {amount: '12.46', currencyCode: 'USD'},
    selectedOptions: [{name: 'Color', value: color}],
  }));
  const response = await productVariantsLoader({request: new Request('https://example.com/api/product-variants?handle=qa-case'), context: {storefront: {
    CacheNone: () => ({}), query: async (query) => ({product: {variants: {nodes: variants.map((variant) => {
      const {selectedOptions, ...fields} = variant;
      return /selectedOptions\s*\{\s*name\s+value\s*\}/.test(query) ? {...fields, selectedOptions} : fields;
    })}}}),
  }}});
  const {product} = await response.json();
  const lines = product.variants.nodes.map((variant, index) => ({
    merchandiseId: variant.id, quantity: index === 0 ? 2 : 1,
    selectedVariant: {...variant, product: {handle: 'qa-case', title: 'Internal QA Case'}},
  }));
  const formData = new FormData();
  formData.set(CartForm.INPUT_NAME, JSON.stringify({action: CartForm.ACTIONS.LinesAdd, inputs: {lines}}));
  for (const cart of [null, {lines: {nodes: []}, totalQuantity: 0}, {
    lines: {nodes: [{id: 'existing-line', quantity: 1, merchandise: {...variants[0], product: {handle: 'qa-case', title: 'Internal QA Case'}}}]}, totalQuantity: 1,
  }]) {
    function PendingCart() {
      const state = useContext(UNSAFE_DataRouterStateContext);
      return createElement(UNSAFE_DataRouterStateContext.Provider, {value: {...state, fetchers: new Map([['bulk-qa', {state: 'submitting', formData}]])}},
        createElement(Aside.Provider, null, createElement(CartMain, {layout: 'page', cart})));
    }
    const handler = createStaticHandler([{path: '*', element: createElement(PendingCart)}]);
    const context = await handler.query(new Request('https://www.seineshop.com/cart'));
    const router = createStaticRouter(handler.dataRoutes, context);
    const html = renderToStaticMarkup(createElement(StaticRouterProvider, {router, context, hydrate: false}));
    assert.match(html, /Color: Orange/);
    assert.match(html, /Color: Red/);
    assert.match(html, /Color=Orange/);
    assert.match(html, /Color=Red/);
    assert.doesNotMatch(html, /Oops|Cannot read properties/);
    assert.equal((html.match(/class="cart-line"/g) || []).length, 2);
    assert.match(html, /aria-label="Increase quantity"[^>]*disabled/);
  }
});

const line = (id = 1, quantity = 2) => ({merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity});

test('bulk modal keeps pointer interaction when its hover panel stops receiving pointer events', () => {
  const styles = readFileSync(new URL('../app/styles/brand.css', import.meta.url), 'utf8');
  assert.match(styles, /\.pdp-bulk-dialog\{[^}]*pointer-events:auto/);
  assert.match(styles, /\.pdp-bulk-dialog::backdrop\{[^}]*pointer-events:auto/);
});

test('bulk modal form is portaled outside collection filter forms after hydration', () => {
  const component = readFileSync(new URL('../app/components/ProductBulkBuy.jsx', import.meta.url), 'utf8');
  const hook = readFileSync(new URL('../app/lib/use-modal-dialog.js', import.meta.url), 'utf8');
  assert.match(component, /setPortalTarget\(document\.body\)/);
  assert.match(component, /portalTarget && createPortal\(<dialog/);
  assert.match(component, /enabled: Boolean\(portalTarget\)/);
  assert.match(hook, /if \(!enabled\) return/);
  assert.match(hook, /\[lightDismiss, enabled\]/);
});

test('bulk purchase forwards all chosen variants and strips client prices and optimistic metadata', async () => {
  const inputs = [{...line(), price: '0.01', selectedVariant: {price: '0.01'}, attributes: [{key: 'discount', value: '100%'}]}, line(2, 3)];
  const result = await addPurchaseLines(inputs, {addLines: async (lines) => {
    assert.deepEqual(lines, [line(), line(2, 3)]);
    return {cart: {id: 'saved-cart'}};
  }});
  assert.equal(result.cart.id, 'saved-cart');
  assert.equal(inputs[0].price, '0.01');
});

test('rejects duplicates, invalid variants, quantities and oversized requests before Shopify writes', async () => {
  for (const inputs of [undefined, {}, [], [null], [line(), line()], [line(0)], [{...line(), merchandiseId: 'gid://shopify/Product/1'}], ...[0, -1, 1.5, 10000, '2', null, Infinity].map((q) => [line(1, q)]), Array.from({length: 251}, (_, i) => line(i + 1))]) {
    assert.equal(purchaseLines(inputs), null);
    const result = await addPurchaseLines(inputs, {addLines: () => assert.fail('Invalid lines must not mutate Shopify')});
    assert.ok(result.errors.length);
  }
  assert.equal(purchaseLines(Array.from({length: 250}, (_, i) => line(i + 1, 9999))).length, 250);
});

test('preserves stock warnings and marks uncertain writes without retrying or exposing errors', async () => {
  const partial = {cart: {id: 'saved'}, warnings: [{message: 'Adjusted stock'}]};
  assert.deepEqual(await addPurchaseLines([line()], {addLines: async () => partial}), partial);
  let calls = 0;
  const result = await addPurchaseLines([line()], {addLines: async () => {calls++; throw new Error('private details');}});
  assert.equal(calls, 1);
  assert.equal(result.uncertain, true);
  assert.ok(!JSON.stringify(result).includes('private details'));
});

test('bulk quantity input rejects fractions, scientific notation and empty values', () => {
  for (const value of ['0', '1', '9999', 5]) assert.equal(validBulkQuantity(value), true);
  for (const value of ['', ' ', '1.5', '1e2', '-1', '10000', null]) assert.equal(validBulkQuantity(value), false);
});

test('card bulk entry needs distinct options and a purchasable variant, not a price threshold', () => {
  const variant = (id, availableForSale = true, quantityRule) => ({id, availableForSale, quantityRule});
  const product = (nodes) => ({variants: {nodes}});
  for (const value of [null, {}, product([]), product([variant('a')]), product([variant('a'), variant('a')]), product([variant('a', false), variant('b', false)])]) assert.equal(canShowBulkBuy(value), false);
  assert.equal(canShowBulkBuy(product([variant('a'), variant('b', false)])), true);
  assert.equal(canShowBulkBuy(product([variant('a', true, {minimum: 10000}), variant('b', false)])), false);
  assert.equal(canShowBulkBuy({...product([variant('a', false), variant('b', false)]), selectedOrFirstAvailableVariant: variant('after-first-100')}), true);
});

test('bulk quantities honor actual minimum, maximum and increments, with zero meaning not selected', () => {
  const rule = {minimum: 6, maximum: 30, increment: 3};
  for (const quantity of [0, 6, 9, 30]) assert.equal(validBulkQuantity(quantity, rule), true);
  for (const quantity of [1, 3, 7, 31, '1e1']) assert.equal(validBulkQuantity(quantity, rule), false);
  assert.deepEqual(bulkQuantityLimits({minimum: 2, maximum: 20000, increment: 2}), {minimum: 2, maximum: 9999, increment: 2});
  assert.equal(validBulkQuantity(9999, {increment: 2}), false);
});

test('variant paging forwards locale and cursor without app credentials or private fields', async () => {
  const product = {id: 'gid://shopify/Product/1', variants: {nodes: [line()], pageInfo: {hasNextPage: true, endCursor: 'next'}}};
  const response = await productVariantsLoader({request: new Request('https://example.com/jp/api/product-variants?handle=charger&after=previous'), context: {storefront: {
    i18n: {country: 'JP', language: 'JA'}, CacheNone: () => 'no-store', query: async (query, options) => {
      assert.deepEqual(options, {variables: {handle: 'charger', after: 'previous', country: 'JP', language: 'JA'}, cache: 'no-store'});
      assert.match(query, /variants\(first: 50, after: \$after\)/);
      assert.match(query, /quantityRule \{ minimum maximum increment \}/);
      assert.match(query, /selectedOptions \{ name value \}/);
      assert.doesNotMatch(query, /sourcing|source_|customer|email|token/i);
      assert.deepEqual([...query.matchAll(/metafield\([^)]*\)/g)].map(([field]) => field), ['metafield(namespace: "custom", key: "lead_time")']);
      return {product};
    },
  }}});
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.match(response.headers.get('X-Robots-Tag'), /noindex/);
  assert.deepEqual(await response.json(), {product});
});

test('invalid paging never queries Shopify and lookup failures remain private and recoverable', async () => {
  for (const query of ['', '?handle=../bad', '?handle=good&after=', `?handle=good&after=${'x'.repeat(1025)}`]) {
    const response = await productVariantsLoader({request: new Request(`https://example.com/api/product-variants${query}`), context: {storefront: {query: () => assert.fail('Invalid query')}}});
    assert.equal(response.status, 400);
  }
  for (const [query, status] of [[async () => ({product: null}), 404], [async () => {throw new Error('secret');}, 503]]) {
    const response = await productVariantsLoader({request: new Request('https://example.com/api/product-variants?handle=good'), context: {storefront: {CacheNone: () => ({}), query}}});
    assert.equal(response.status, status);
    assert.match(response.headers.get('X-Robots-Tag'), /noindex/);
    assert.doesNotMatch(await response.text(), /secret/);
  }
});


test('bulk tier totals use each variant quantity, never mix currencies or invent absent discounts', () => {
  const price = (amount, currencyCode = 'USD') => ({amount, currencyCode});
  const variant = {price: price('10'), quantityPriceBreaks: {nodes: [
    {minimumQuantity: 10, price: price('8')}, {minimumQuantity: 2, price: price('9')},
    {minimumQuantity: 20, price: price('1', 'EUR')}, {minimumQuantity: 30, price: price('NaN')},
  ], pageInfo: {hasNextPage: false}}};
  assert.deepEqual(bulkPriceTiers(variant).map((tier) => tier.minimumQuantity), [1, 2, 10]);
  for (const [quantity, amount] of [[0, '10'], [1, '10'], [2, '9'], [9, '9'], [10, '8'], [99, '8']]) assert.equal(bulkUnitPrice(variant, quantity).amount, amount);
  assert.equal(bulkUnitPrice({price: price('7')}, 9999).amount, '7');
  assert.equal(bulkUnitPrice({...variant, quantityPriceBreaks: {...variant.quantityPriceBreaks, pageInfo: {hasNextPage: true}}}, 9999).amount, '10');
});

test('bulk step buttons jump between permitted quantities including zero and bounded maximum', () => {
  const rule = {minimum: 5, increment: 3, maximum: 20};
  for (const [quantity, direction, expected] of [[0, 1, '6'], [6, 1, '9'], [18, 1, '18'], [18, -1, '15'], [6, -1, '0'], [0, -1, '0'], [7, 1, '9'], ['', 1, '6']]) assert.equal(stepBulkQuantity(quantity, rule, direction), expected);
  assert.equal(stepBulkQuantity(0, {minimum: 20, maximum: 10}, 1), '0');
});

test('variant preview starts with its own image and keeps real gallery order without duplicates', () => {
  const red = {url: 'red.jpg'}, blue = {url: 'blue.jpg'}, detail = {url: 'detail.jpg'};
  assert.deepEqual(bulkGalleryImages(blue, [red, blue, detail, null]), [blue, red, detail]);
  assert.deepEqual(bulkGalleryImages(null, []), []);
});

test('bulk purchase gallery and real quantity tiers validate against the installed Storefront schema', async () => {
  const {buildClientSchema, parse, validate} = await import('graphql');
  const schema = JSON.parse(readFileSync(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8'));
  const response = await productVariantsLoader({request: new Request('https://example.com/api/product-variants?handle=qa'), context: {storefront: {
    CacheNone: () => ({}), query: async (query) => {
      assert.deepEqual(validate(buildClientSchema(schema.data || schema), parse(query)), []);
      assert.match(query, /images\(first: 100\)/);
      assert.match(query, /quantityPriceBreaks\(first: 100\)/);
      return {product: {id: 'qa'}};
    },
  }}});
  assert.equal(response.status, 200);
});


test('SKU gallery keeps only actual images belonging to the focused option when names identify it', () => {
  const image = (sku, n) => ({url: `https://cdn.shopify.com/files/${sku}-${n}.webp`});
  const gallery = [image('QA-A', 1), image('QA-A', 2), image('QA-B', 1), image('QA-B', 2)];
  assert.deepEqual(bulkGalleryImages(gallery[2], gallery, 'QA-B'), gallery.slice(2));
  assert.deepEqual(bulkGalleryImages(gallery[0], gallery, 'unknown'), gallery);
});


test('purchase totals retain decimal precision across currencies, options and tier boundaries', () => {
  const variant = (amount, currencyCode = 'USD', extra = {}) => ({price: {amount, currencyCode}, ...extra});
  assert.deepEqual(bulkPriceTotal([{variant: variant('0.10'), quantity: 3}]), {amount: '0.30', currencyCode: 'USD'});
  assert.deepEqual(bulkPriceTotal([{variant: variant('99', 'JPY'), quantity: 3}]), {amount: '297', currencyCode: 'JPY'});
  assert.deepEqual(bulkPriceTotal([{variant: variant('1.234', 'KWD'), quantity: 3}]), {amount: '3.702', currencyCode: 'KWD'});
  const tiered = variant('3.19', 'USD', {quantityPriceBreaks: {nodes: [{minimumQuantity: 10, price: {amount: '2.87', currencyCode: 'USD'}}]}});
  assert.equal(bulkPriceTotal([{variant: tiered, quantity: 9}]).amount, '28.71');
  assert.equal(bulkPriceTotal([{variant: tiered, quantity: 10}]).amount, '28.70');
  assert.equal(bulkPriceTotal([{variant: tiered, quantity: 10}, {variant: variant('0.1'), quantity: 3}]).amount, '29.00');
  assert.equal(bulkPriceTotal([{variant: variant('1'), quantity: 2}, {variant: variant('1', 'EUR'), quantity: 2}]), null);
  for (const quantity of ['1e1', 1.5, -1, 10000]) assert.equal(bulkPriceTotal([{variant: variant('2'), quantity}]), null);
  assert.equal(bulkPriceTotal([{variant: variant('2', 'USD', {quantityRule: {minimum: 6, increment: 3, maximum: 18}}), quantity: 7}]), null);
  assert.equal(bulkPriceTotal([{variant: variant('NaN'), quantity: 1}]), null);
  assert.equal(bulkPriceTotal([]), null);
});
