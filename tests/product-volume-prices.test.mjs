import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider} from 'react-router';
import {descriptionQuoteTiers} from '../app/lib/product-details.js';

const section = (rows) => `<section lang="en" aria-label="Volume pricing"><h3>Volume pricing</h3><p>Unit prices in US dollars, based on the quantity of a single SKU.</p><ul>${rows.map(row => `<li>${row}</li>`).join('')}</ul><p>They are not applied automatically at checkout.</p></section>`;
const rows = ['1–499 pieces: USD 4.48 each', '500–9,999 pieces: USD 4.29 each (request a quote)', '10,000 pieces or more: USD 3.73 each (request a quote)'];
const html = section(rows);

test('reads complete public customer tiers, preserving currency, ranges and quote status', () => {
  assert.deepEqual(descriptionQuoteTiers(html), [
    {minimumQuantity: 1, maximumQuantity: 499, price: {amount: '4.48', currencyCode: 'USD'}, quoteOnly: false},
    {minimumQuantity: 500, maximumQuantity: 9999, price: {amount: '4.29', currencyCode: 'USD'}, quoteOnly: true},
    {minimumQuantity: 10000, maximumQuantity: null, price: {amount: '3.73', currencyCode: 'USD'}, quoteOnly: true},
  ]);
  assert.deepEqual(descriptionQuoteTiers(), []);
});

test('unrecognized, incomplete, overlapping or unsafe prices leave native pricing untouched', () => {
  for (const invalid of [html + html, html.replace('500–', '499–'), html.replace('500–', '501–'), html.replace('4.29', '5.29'), html.replace('4.29', '-1.00'), html.replace('4.29', 'NaN'), html.replace('4.29', '4.299'), html.replace('USD', 'CNY'), html.replace('They are not applied automatically at checkout.', ''), section([rows[0], rows[1]]), section([rows[0], rows[1].replace(' (request a quote)', ''), rows[2]]), section(['1–0 pieces: USD 4.48 each', ...rows.slice(1)]), section([rows[0], '500 pieces or more: USD 4.29 each (request a quote)', rows[2]])]) assert.deepEqual(descriptionQuoteTiers(invalid), []);
});

const output = new URL('../.cache/product-volume-prices-test.mjs', import.meta.url);
await build({
  stdin: {contents: "export {QuotePriceTiers} from './app/components/ProductBusiness.jsx'; export {ProductForm} from './app/components/ProductForm.jsx'; export {Aside} from './app/components/Aside.jsx';", resolveDir: fileURLToPath(new URL('..', import.meta.url)), loader: 'jsx'},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {QuotePriceTiers, ProductForm, Aside} = await import(output.href);
for (const [path, heading] of [['/', 'Volume pricing'], ['/de/', 'Staffelpreise'], ['/jp/', '数量別価格']]) {
  test(`price cards render all tiers and quote actions in ${path}`, async () => {
    const handler = createStaticHandler([{path: '*', element: createElement(QuotePriceTiers, {tiers: descriptionQuoteTiers(html), busy: false, onRequest() {}, setQuantity() {}})}]);
    const context = await handler.query(new Request(`https://example.com${path}`));
    const router = createStaticRouter(handler.dataRoutes, context);
    const rendered = renderToStaticMarkup(createElement(StaticRouterProvider, {router, context, hydrate: false}));
    assert.ok(rendered.includes(heading));
    for (const amount of ['4.48', '4.29', '3.73']) assert.ok(rendered.includes(`US$${amount}`));
    assert.equal((rendered.match(/<button/g) || []).length, 3);
    assert.equal((rendered.match(/aria-pressed="true"/g) || []).length, 1);
    assert.doesNotMatch(rendered, /<input|<form/);
  });
}

test('specification options use color thumbnails, compact models and preserve URL navigation', () => {
  const source = readFileSync(new URL('../app/components/ProductForm.jsx', import.meta.url), 'utf8');
  assert.match(source, /isColor \? product\.options/);
  assert.match(source, /width=\{40\} height=\{40\}/);
  assert.match(source, /isModel \? ModelOptionGrid/);
  assert.match(source, /title=\{t\(catalogColorLabel\(name\)\)\}/);
  assert.match(source, /aria-pressed=\{selected\}/);
  assert.match(source, /variantPaths\?\.\[value.variant\?\.id\]/);
  assert.match(source, /localize\(variantPath \|\|/);
});

test('real product form puts compact models before color thumbnails with exact variant links', async () => {
  const image = (color) => ({url: `https://cdn.shopify.com/qa-${color}.jpg`, width: 400, height: 400});
  const option = (name, values) => ({name, optionValues: values.map((value, index) => ({name: value, selected: index === 0, exists: true, available: true, variant: {id: `gid://shopify/ProductVariant/${index + 1}`}, variantUriQuery: `${name}=${value}`}))});
  const product = {handle: 'qa-case', title: 'QA case', options: [{name: 'Color', optionValues: ['Black', 'Blue'].map((name) => ({name, firstSelectableVariant: {image: image(name)}}))}]};
  const variant = {id: 'gid://shopify/ProductVariant/1', sku: 'QA-BLACK', title: 'Black / iPhone 17', availableForSale: true, price: {amount: '4.48', currencyCode: 'USD'}, image: image('Black')};
  const element = createElement(Aside.Provider, null, createElement(ProductForm, {
    product, selectedVariant: variant, productOptions: [option('Color', ['Black', 'Blue']), option('Model', ['iPhone 17', 'iPhone 16'])],
    quantity: '1', setQuantity() {}, variantPaths: {'gid://shopify/ProductVariant/2': '/products/qa-blue'},
  }));
  const handler = createStaticHandler([{id: 'root', path: '*', loader: () => ({}), element}]);
  const context = await handler.query(new Request('https://example.com/products/qa-case'));
  const html = renderToStaticMarkup(createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
  assert.ok(html.indexOf('pdp-model-options') < html.indexOf('pdp-color-options'));
  const models = html.split('pdp-model-options')[1].split('pdp-color-options')[0];
  assert.doesNotMatch(models, /<img/);
  assert.match(models, /<option value="Apple" selected="">Apple<\/option>/);
  const colors = html.split('pdp-color-options')[1];
  assert.equal((colors.match(/<img/g) || []).length, 2);
  assert.match(colors, /href="\/products\/qa-blue"/);
  assert.match(colors, /title="Blue"/);
  assert.match(colors, /qa-Blue.jpg/);
});
