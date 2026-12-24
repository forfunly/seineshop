import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, UNSAFE_DataRouterStateContext, UNSAFE_LocationContext} from 'react-router';

// Render the real product route and gallery with real Router/locale behavior.
// Isolate unrelated purchase/review/business widgets; no API, CDN or download runs.
const output = new URL('../.cache/product-image-download-test.mjs', import.meta.url);
await build({
  stdin: {contents: `export {default as Product} from './app/routes/products.$handle.jsx';`, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  plugins: [{name: 'product-image-download-boundaries', setup(builder) {
    builder.onResolve({filter: /^(@shopify\/hydrogen|~\/components\/)/}, ({path, importer}) =>
      importer.replaceAll('\\', '/').endsWith('/products.$handle.jsx') && path !== '~/components/ProductGallery'
        ? {path, namespace: 'product-download-test'} : undefined);
    builder.onLoad({filter: /.*/, namespace: 'product-download-test'}, ({path}) => ({loader: 'js', resolveDir: fileURLToPath(new URL('..', import.meta.url)), contents: path === '@shopify/hydrogen'
      ? `export {Image} from '@shopify/hydrogen'; export const Analytics = {ProductView: () => null};
        export const useOptimisticVariant = (variant) => variant;
        export const getProductOptions = () => []; export const getAdjacentAndFirstAvailableVariants = () => [];
        export function useSelectedOptionInUrlParam() {} export function getSelectedProductOptions() {return [];}`
      : `import {createElement} from 'react';
        export const ProductForm = ({selectedVariant}) => createElement('div', {'data-purchase-variant': selectedVariant?.id});
        ${['ProductRating', 'ProductReviews', 'BusinessInquiry', 'SalesContact', 'WholesaleTiers', 'ProductStickyBar', 'ProductBuyingGuide', 'ProductCommerceView', 'ProductSpecifications', 'ProductPrice', 'ProductWishlistButton', 'ProductPurchaseModes', 'ProductReviewsLoading', 'SiteSeo'].map((name) => `export const ${name} = () => null;`).join('\n')}`,
    }));
  }}],
});
const {Product} = await import(output.href);
function fixture(handle, color) {
  const image = {id: 'gid://shopify/ProductImage/1', url: 'https://cdn.shopify.com/qa.jpg', width: 400, height: 400, altText: 'QA photo'};
  const variant = {id: `gid://shopify/ProductVariant/${color === 'Black' ? 1 : 2}`, title: color, sku: `QA-${color}`, availableForSale: true,
    price: {amount: '10', currencyCode: 'USD'}, image, selectedOptions: [{name: 'Color', value: color}]};
  return {id: 'gid://shopify/Product/1', handle, title: 'QA product', descriptionHtml: '<p>QA details</p>', images: {nodes: [image]}, options: [], selectedOrFirstAvailableVariant: variant};
}
function elements(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return [tree, ...elements(tree.props?.children)];
}
async function render(prefix, product, routeData = {}) {
  const url = `https://www.seineshop.com${prefix}/products/${encodeURIComponent(product.handle)}?Color=${product.selectedOrFirstAvailableVariant.title}`;
  const handler = createStaticHandler([{id: 'product', path: '*', element: React.createElement(Product), loader: () => ({product, reviews: {status: 'unconfigured'}, ...routeData})}]);
  const context = await handler.query(new Request(url));
  assert.equal(context.statusCode, 200);
  const html = renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
  return {html, context};
}

test('product H1 changes with shared model and color only on enabled variant pages', async () => {
  for (const [model, color] of [['iPhone 17 Pro Max / 18 Pro Max', 'Black'], ['iPhone 17 Pro / 18 Pro', 'Red']]) {
    const product = fixture('geometric-wallet-stand-case-for-iphone', color);
    product.title = 'Geometric PU Leather iPhone Wallet Case with Wrist Strap';
    product.selectedOrFirstAvailableVariant.selectedOptions.push({name: 'Model', value: model});
    const {html} = await render('', product, {variantTitleEnabled: true});
    assert.ok(html.includes(`<h1>Geometric PU Leather Wallet Case with Wrist Strap for ${model} – ${color}</h1>`));
    const parent = await render('', product);
    assert.ok(parent.html.includes(`<h1>${product.title}</h1>`));
  }
});
function downloadLinks(html) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter((match) => match[1].includes('/downloads?'));
}
for (const [prefix, label] of [['', 'Download Images'], ['/jp', '画像をダウンロード'], ['/de', 'Bilder herunterladen']]) {
  test(`${prefix || 'en'}: gallery and More images render native current-product download links across handle/variant changes`, async () => {
    for (const handle of ['b-20a-3-in-1-foldable-wireless-charging-station', 'qa-other-product']) {
      for (const color of ['Black', 'Green']) {
        const product = fixture(handle, color);
        const before = JSON.stringify(product);
        const {html, context} = await render(prefix, product);
        const anchors = downloadLinks(html);
        assert.equal(anchors.length, 2);
        for (const anchor of anchors) {
          const href = anchor[1].match(/href="([^"]+)"/)?.[1].replaceAll('&amp;', '&');
          const url = new URL(href, 'https://www.seineshop.com');
          assert.equal(url.pathname, `${prefix}/downloads`);
          assert.deepEqual([...url.searchParams], [['handle', handle]]);
          assert.doesNotMatch(anchor[1], /\b(download|target|role)=/);
          assert.equal(anchor[2], label);
        }
        const visual = html.split('class="pdp-visual-column"')[1]?.split('class="pdp-summary"')[0];
        const more = html.match(/<section[^>]*id="product-photos"[\s\S]*?<\/section>/)?.[0];
        assert.equal(downloadLinks(visual || '').length, 1, 'one visible entry beside the gallery');
        assert.equal(downloadLinks(more || '').length, 1, 'one entry in More images');
        assert.ok(html.includes(`data-purchase-variant="${product.selectedOrFirstAvailableVariant.id}"`));
        assert.deepEqual(context.loaderData.product.product.selectedOrFirstAvailableVariant.selectedOptions, [{name: 'Color', value: color}]);
        assert.equal(JSON.stringify(product), before, 'adding navigation must not alter product/variant data');
      }
    }
  });
}

test('download actions only navigate: no click handler, automatic download or storage write', () => {
  const product = fixture('qa-case', 'Black');
  const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
  const previous = dispatcher.current;
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, get() {throw new Error('download navigation must not access device storage');}});
  dispatcher.current = {
    useContext: (context) => context === UNSAFE_LocationContext
      ? {location: {pathname: '/products/qa-case', search: '?Color=Black'}}
      : context === UNSAFE_DataRouterStateContext
        ? {loaderData: {product: {product, reviews: {status: 'unconfigured'}}}, matches: [{route: {id: 'product'}}], navigation: {state: 'idle'}, fetchers: new Map()}
        : {matches: [{route: {id: 'product'}}]},
    useState: (initial) => [initial, () => {}], useEffect() {}, useMemo: (fn) => fn(),
  };
  try {
    const tree = Product();
    const links = elements(tree).filter((element) => typeof element.props?.to === 'string' && element.props.to.includes('/downloads?'));
    assert.equal(links.length, 2);
    for (const link of links) {
      assert.equal(link.props.onClick, undefined);
      assert.equal(link.props.download, undefined);
      assert.equal(link.props.target, undefined);
    }
  } finally {
    dispatcher.current = previous;
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage);
    else delete globalThis.localStorage;
  }
});

test('download URL encodes the complete loader handle as one parameter, never as extra query fields', async () => {
  // Synthetic encoding boundary only; not a claim that Shopify publishes this handle.
  const handle = 'qa-case&extra=1#fragment';
  const {html} = await render('/de', fixture(handle, 'Black'));
  const anchors = downloadLinks(html);
  assert.equal(anchors.length, 2);
  for (const anchor of anchors) {
    const href = anchor[1].match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&');
    const url = new URL(href, 'https://www.seineshop.com');
    assert.deepEqual([...url.searchParams], [['handle', handle]]);
    assert.equal(url.hash, '');
  }
});

for (const prefix of ['', '/de', '/jp']) {
  test(`${prefix || 'en'}: one color gallery without scope controls or other color detail images`, async () => {
    const black = {id: 'black', url: 'https://cdn.shopify.com/qa-black.jpg', width: 400, height: 400, altText: 'Product detail — Black'};
    const blue = {id: 'blue', url: 'https://cdn.shopify.com/qa-blue.jpg', width: 400, height: 400, altText: 'Product detail — Blue'};
    for (const [color, image, other] of [['Black', black, blue], ['Blue', blue, black]]) {
      const product = fixture('qa-color-gallery', color);
      product.images.nodes = [black, blue];
      product.selectedOrFirstAvailableVariant.image = image;
      product.selectedOrFirstAvailableVariant.supplementalGallery = {references: {nodes: [{image}]}};
      const {html} = await render(prefix, product);
      const gallery = html.match(/<section class="pdp-gallery"[\s\S]*?<\/section>/)?.[0];
      assert.ok(gallery);
      assert.ok(gallery.includes(image.url));
      assert.ok(!gallery.includes(other.url));
      assert.doesNotMatch(gallery, /pdp-gallery-scope|Selected option|All photos/);
      const details = html.match(/<section[^>]*id="product-photos"[\s\S]*?<\/section>/)?.[0];
      assert.ok(details?.includes(image.url));
      assert.ok(!details.includes(other.url));
    }
  });
}
