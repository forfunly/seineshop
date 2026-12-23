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
  stdin: {contents: "export {QuotePriceTiers} from './app/components/ProductBusiness.jsx';", resolveDir: fileURLToPath(new URL('..', import.meta.url)), loader: 'jsx'},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {QuotePriceTiers} = await import(output.href);
for (const [path, heading] of [['/', 'Volume pricing'], ['/de/', 'Staffelpreise'], ['/jp/', '数量別価格']]) {
  test(`price cards render all tiers and quote actions in ${path}`, async () => {
    const handler = createStaticHandler([{path: '*', element: createElement(QuotePriceTiers, {tiers: descriptionQuoteTiers(html), busy: false, onRequest() {}})}]);
    const context = await handler.query(new Request(`https://example.com${path}`));
    const router = createStaticRouter(handler.dataRoutes, context);
    const rendered = renderToStaticMarkup(createElement(StaticRouterProvider, {router, context, hydrate: false}));
    assert.ok(rendered.includes(heading));
    for (const amount of ['4.48', '4.29', '3.73']) assert.ok(rendered.includes(`US$${amount}`));
    assert.equal((rendered.match(/<button/g) || []).length, 2);
    assert.doesNotMatch(rendered, /<input|aria-pressed|<form/);
  });
}

test('specification options contain text without product or swatch images and preserve URL navigation', () => {
  const source = readFileSync(new URL('../app/components/ProductForm.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /<Image|<img|ProductOptionSwatch|variantImage|optionImages/);
  assert.match(source, /aria-pressed=\{selected\}/);
  assert.match(source, /variantPaths\?\.\[value.variant\?\.id\]/);
  assert.match(source, /localize\(variantPath \|\|/);
});
