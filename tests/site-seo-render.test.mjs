import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider} from 'react-router';
import {productVariantDisplayTitle} from '../app/lib/catalog-labels.js';

// Render the real shared head inside React Router, including loader failures.
const output = new URL('../.cache/site-seo-render-test.mjs', import.meta.url);
await build({
  entryPoints: [fileURLToPath(new URL('../app/components/SiteSeo.jsx', import.meta.url))],
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic',
  alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {SiteSeo} = await import(output.href);

test('shared model variant titles update document/share metadata while retaining parent canonical', async () => {
  for (const prefix of ['', '/de', '/jp']) {
    for (const [model, color] of [['iPhone 17 Pro Max / 18 Pro Max', 'Black'], ['iPhone 17 Pro / 18 Pro', 'Red']]) {
      const product = {handle: 'geometric-wallet-stand-case-for-iphone', title: 'Geometric PU Leather iPhone Wallet Case with Wrist Strap',
        description: 'A wallet case with a wrist strap.', selectedOrFirstAvailableVariant: {id: 'variant', sku: 'QA-variant', price: {amount: '4.48', currencyCode: 'USD'}, availableForSale: true}};
      const variantTitle = productVariantDisplayTitle(product.title, [{name: 'Model', value: model}, {name: 'Color', value: color}]);
      const {html} = await renderHead(`${prefix}/products/qa-model-color`, {childData: {product, variantTitle, variantPaths: {variant: '/products/qa-model-color'}}});
      assert.ok(html.includes(`<title>${variantTitle} | Seine Shop</title>`));
      assert.ok(html.includes(`property="og:title" content="${variantTitle} | Seine Shop"`));
      assert.ok(html.includes(`rel="canonical" href="https://www.seineshop.com${prefix}/products/${product.handle}"`));
      assert.ok(html.includes(`"name":"${variantTitle}"`));
    }
  }
});

async function renderHead(path, {rootError = false, childError = false, missingSettings = false, childData = null} = {}) {
  const head = createElement(SiteSeo);
  const routes = [{
    id: 'root', path: '/', element: head, errorElement: head,
    loader: () => {
      if (rootError) throw new Response('Not found', {status: 404});
      return missingSettings ? {} : {seoSettings: {
        origin: 'https://www.seineshop.com', indexable: true,
      }};
    },
    children: [{path: '*', element: createElement('span'), loader: () => {
      if (childError) throw new Response('Not found', {status: 404});
      return childData;
    }}],
  }];
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(`https://www.seineshop.com${path}`));
  assert.ok(!(context instanceof Response));
  const router = createStaticRouter(handler.dataRoutes, context);
  return {status: context.statusCode, html: renderToStaticMarkup(
    createElement(StaticRouterProvider, {router, context, hydrate: false}),
  )};
}

test('root and child loader errors retain 404/noindex without canonical or content metadata', async () => {
  for (const options of [{rootError: true}, {childError: true}]) {
    const {html, status} = await renderHead('/ja', options);
    assert.equal(status, 404);
    assert.match(html, /404 \| Seine Shop/);
    assert.match(html, /noindex, follow/);
    assert.doesNotMatch(html, /canonical|alternate|og:url|application\/ld\+json|localhost/);
  }
});

test('missing site settings cannot create guessed canonical or indexable metadata', async () => {
  const {html} = await renderHead('/', {missingSettings: true});
  assert.match(html, /noindex, follow/);
  assert.doesNotMatch(html, /canonical|alternate|og:url|application\/ld\+json|localhost/);
});

test('healthy localized pages retain production canonical and language alternates', async () => {
  const {html, status} = await renderHead('/de/');
  assert.equal(status, 200);
  assert.match(html, /rel="canonical" href="https:\/\/www.seineshop.com\/de\/"/);
  assert.match(html, /hrefLang="ja" href="https:\/\/www.seineshop.com\/jp\/"/);
  assert.match(html, /index, follow, max-image-preview:large/);
  assert.match(html, /application\/ld\+json/);
});


test('merchandise navigation titles translate and release filters remain noindex', async () => {
  const {html} = await renderHead('/de/collections/new-arrivals?release=recent', {childData: {collection: {title: 'New Arrivals', catalogSection: true, handle: 'new-arrivals', products: {nodes: [{handle: 'real-product', title: 'Real product'}]}}}});
  assert.match(html, /<title>Neuheiten \| Seine Shop<\/title>/);
  assert.match(html, /noindex, follow/);
  assert.match(html, /rel="canonical" href="https:\/\/www.seineshop.com\/de\/collections\/new-arrivals"/);
});

test('personal image tools stay noindex without product structured data', async () => {
  const {html} = await renderHead('/downloads?handle=real-product', {childData: {downloadProduct: {handle: 'real-product', title: 'Real product'}, handle: 'real-product'}});
  assert.match(html, /<title>Images Download List \| Seine Shop<\/title>/);
  assert.match(html, /noindex, follow/);
  assert.doesNotMatch(html, /"@type":"Product"/);
});

test('FAQ question deep links are noindex with one localized FAQ canonical', async () => {
  for (const prefix of ['', '/jp', '/de']) {
    for (const query of ['?question=import-taxes', '?topic=taxes&question=import-taxes', '?question=unknown']) {
      const {html, status} = await renderHead(`${prefix}/help/faq${query}`);
      assert.equal(status, 200);
      assert.match(html, /noindex, follow/);
      assert.ok(html.includes(`rel="canonical" href="https://www.seineshop.com${prefix}/help/faq"`));
      assert.doesNotMatch(html, /href="[^\"]*(?:question=|topic=)/);
    }
    const {html} = await renderHead(`${prefix}/help/faq`);
    assert.match(html, /content="index, follow, max-image-preview:large"/);
  }
  const {html} = await renderHead('/collections/all?question=example');
  assert.match(html, /content="index, follow, max-image-preview:large"/);
});

test('localized homepages describe one storefront and publisher, with local canonicals', async () => {
  for (const path of ['/', '/jp/', '/de/']) {
    const {html} = await renderHead(path);
    const graph = JSON.parse(html.match(/<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/s)[1]);
    const org = graph.find(node => node['@type'] === 'Organization');
    const site = graph.find(node => node['@type'] === 'WebSite');
    assert.equal(org.name, 'Seine Shop');
    assert.equal(org['@id'], 'https://www.seineshop.com/#organization');
    assert.equal(site.publisher['@id'], org['@id']);
    assert.equal(site.url, 'https://www.seineshop.com/');
    assert.ok(html.includes(`rel="canonical" href="https://www.seineshop.com${path}"`));
  }
});

test('product snippets use localized copy and keep the selected offer intact', async () => {
  for (const [prefix, title, description] of [
    ['/jp', '折りたたみ式充電器', '折りたたんで持ち運べます。'],
    ['/de', 'Faltbares Ladegerät', 'Zum Transport lässt sich das Ladegerät zusammenklappen.'],
  ]) {
    const {html} = await renderHead(prefix + '/products/charger', {childData: {product: {
      title, description, seo: {description: 'Shop online at SeineShop.'},
      selectedOrFirstAvailableVariant: {sku: 'QA-1', price: {amount: '34.00', currencyCode: 'EUR'}, availableForSale: true},
    }}});
    assert.ok(html.includes(`name="description" content="${description}"`));
    assert.ok(html.includes(`property="og:description" content="${description}"`));
    assert.ok(html.includes(`"description":"${description}"`));
    assert.match(html, /"@type":"Offer"/);
    assert.doesNotMatch(html, /Shop online/);
  }
});

test('long merchant names retain the model and leave the full breadcrumb intact', async () => {
  const model = 'For iPhone 17 Pro Max Magnetic Case TPU + PC Phone Cover';
  const title = model + ' with High Aluminium-silicon Glass Screen Protector + Lens Protector + Card Holder - Transparent';
  const {html} = await renderHead('/jp/products/case', {childData: {product: {title, description: 'Case'}}});
  assert.ok(html.includes(`"name":"${model}"`));
  assert.ok(html.includes(`"name":"${title}"`));
});

test('variant offer is shareable while canonical and language links use the parent product', async () => {
  const {html} = await renderHead('/de/products/case-blue-ss01', {childData: {
    variantPaths: {v: '/products/case-blue-ss01'},
    product: {handle: 'case', title: 'Schutzhülle', description: 'Blau', selectedOrFirstAvailableVariant: {
      id: 'v', sku: 'SS01', price: {amount: '15', currencyCode: 'EUR'}, availableForSale: true,
    }},
  }});
  assert.ok(html.includes('rel="canonical" href="https://www.seineshop.com/de/products/case"'));
  assert.ok(html.includes('hrefLang="ja" href="https://www.seineshop.com/jp/products/case"'));
  assert.ok(html.includes('"url":"https://www.seineshop.com/de/products/case-blue-ss01"'));
});


test('C shared model URLs consolidate canonicals and language alternates to the SPU', async () => {
  const handle = 'geometric-wallet-stand-case-for-iphone';
  const alias = handle + '-18-pro-17-pro-black-ss-w02-bk-02';
  for (const prefix of ['', '/de', '/jp']) {
    const {html} = await renderHead(prefix + '/products/' + alias, {childData: {
      variantPaths: {v: '/products/' + alias},
      product: {handle, title: 'Geometric wallet case', description: 'Black', selectedOrFirstAvailableVariant: {
        id: 'v', sku: 'SS-W02-BK-02', price: {amount: '0', currencyCode: 'USD'}, availableForSale: false,
      }},
    }});
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert.ok(html.includes('rel="canonical" href="https://www.seineshop.com' + prefix + '/products/' + handle + '"'));
    assert.ok(html.includes('hrefLang="ja" href="https://www.seineshop.com/jp/products/' + handle + '"'));
    assert.ok(html.includes('"availability":"https://schema.org/OutOfStock"'));
  }
});
