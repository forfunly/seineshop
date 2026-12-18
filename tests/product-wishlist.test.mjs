import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider} from 'react-router';

const runtime = {product: null, variant: null};
const runtimeKey = Symbol.for('product-wishlist-test');
const previousRuntime = globalThis[runtimeKey];
const previousWindow = globalThis.window;
globalThis[runtimeKey] = runtime;
const output = new URL('../.cache/product-wishlist-test.mjs', import.meta.url);
await build({
  stdin: {contents: `export {default as Product} from './app/routes/products.$handle.jsx'; export {ProductWishlistButton} from './app/components/ProductWishlistButton.jsx'; export {useWishlist, toggleFavorite} from './app/lib/wishlist.js';`, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
  alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  plugins: [{name: 'product-route-test-boundaries', setup(builder) {
    builder.onResolve({filter: /^(react-router|@shopify\/hydrogen)$/}, ({path, importer}) => importer.replaceAll('\\', '/').endsWith('/products.$handle.jsx') ? {path, namespace: 'product-route-test'} : undefined);
    builder.onLoad({filter: /.*/, namespace: 'product-route-test'}, ({path}) => ({contents: path === 'react-router'
      ? `const runtime = globalThis[Symbol.for('product-wishlist-test')]; export const Link = 'a'; export const Await = ({resolve, children}) => children(resolve); export const useLoaderData = () => ({product: runtime.product, reviews: []}); export const useFetchers = () => []; export const useNavigation = () => ({state: 'idle'});`
      : `const runtime = globalThis[Symbol.for('product-wishlist-test')]; export const Image = 'img'; export const Analytics = {ProductView: 'qa-analytics'}; export const useOptimisticVariant = () => runtime.variant; export const getProductOptions = () => []; export const getAdjacentAndFirstAvailableVariants = () => []; export function useSelectedOptionInUrlParam() {} export function getSelectedProductOptions() {return [];}`, loader: 'js'}));
  }}],
});
const {Product, ProductWishlistButton, useWishlist, toggleFavorite} = await import(output.href);
const {UNSAFE_LocationContext} = await import('react-router');

function elements(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return [tree, ...elements(tree.props?.children)];
}
function environment() {
  const storage = new Map();
  const window = new EventTarget();
  window.localStorage = {getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value)};
  globalThis.window = window;
  return {window, storage};
}
function render(Component, props = {}, {prefix = '', server = false, subscriptions = []} = {}) {
  const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
  const previous = dispatcher.current;
  dispatcher.current = {
    useContext: (context) => context === UNSAFE_LocationContext ? {location: {pathname: `${prefix}/products/qa-wallet-case`, key: 'product-entry'}} : null,
    useState: (initial) => [initial, () => {}],
    useEffect() {},
    useMemo: (fn) => fn(),
    useRef: (initial) => ({current: initial}),
    useId: () => 'qa-wishlist-description',
    useSyncExternalStore(subscribe, snapshot, serverSnapshot) {
      if (server) return serverSnapshot();
      let changes = 0;
      const stop = subscribe(() => {changes++;});
      subscriptions.push({stop, changes: () => changes});
      return snapshot();
    },
  };
  try {return Component(props);} finally {dispatcher.current = previous;}
}
function fixture(color = 'Black', handle = 'qa-wallet-case') {
  runtime.variant = {id: `gid://shopify/ProductVariant/${color === 'Black' ? 1 : 2}`, sku: `QA-${color}`, title: color, availableForSale: true,
    price: {amount: '10', currencyCode: 'USD'}, selectedOptions: [{name: 'Color', value: color}]};
  runtime.product = {id: 'gid://shopify/Product/1', handle, title: 'QA Wallet Case', descriptionHtml: '<p>QA case</p>',
    images: {nodes: []}, options: [], selectedOrFirstAvailableVariant: runtime.variant};
}
function wishlistElement(prefix = '') {
  const tree = render(Product, {}, {prefix});
  const purchase = elements(tree).find((node) => node.props?.id === 'product-purchase');
  assert.ok(purchase, 'existing purchase area remains');
  const entry = elements(purchase).find((node) => node.type?.name === 'ProductWishlistButton');
  assert.ok(entry, 'real product route must expose current-product wishlist near purchase controls');
  assert.equal(entry.props.handle, runtime.product.handle);
  return entry;
}
const button = (tree) => elements(tree).find((node) => node.type === 'button');
const text = (tree) => {
  if (typeof tree === 'string') return tree;
  if (Array.isArray(tree)) return tree.map(text).join('');
  return tree?.props ? text(tree.props.children) : '';
};

for (const [prefix, label, saved, notSaved, scope] of [
  ['', 'Add to Wishlist', 'In your wishlist', 'Not in your wishlist', 'Saved on this device.'],
  ['/jp', 'お気に入りに追加', 'お気に入りに登録済み', 'お気に入りに未登録', 'この端末に保存されます。'],
  ['/de', 'Zur Merkliste hinzufügen', 'In Ihrer Merkliste', 'Nicht in Ihrer Merkliste', 'Auf diesem Gerät gespeichert.'],
]) {
  test(`${prefix || 'en'}: actual product purchase entry toggles handle storage with a stable accessible name and separate state`, () => {
    const {storage} = environment();
    fixture();
    const entry = wishlistElement(prefix);
    const subscriptions = [];
    try {
      let tree = render(entry.type, entry.props, {prefix, subscriptions});
      let control = button(tree);
      assert.equal(control.props.type, 'button', 'must not submit purchase form');
      assert.equal(control.props['aria-pressed'], false);
      assert.equal(text(control), label);
      assert.ok(text(tree).includes(scope));
      assert.ok(text(tree).includes(notSaved));
      const name = control.props['aria-label'] || text(control);
      const descriptionId = control.props['aria-describedby'];
      assert.ok(descriptionId);
      assert.ok(elements(tree).some((node) => node.props?.id === descriptionId));
      assert.ok(elements(control).some((node) => node.type === 'svg' && node.props['aria-hidden'] === 'true'));
      const liveRegion = elements(tree).find((node) => node.props?.role === 'status');
      assert.ok(liveRegion, 'state feedback must be separate from toggle label');
      assert.equal(liveRegion.props['aria-live'], 'polite');
      control.props.onClick();
      assert.deepEqual(JSON.parse(storage.get('seine-best-seller-favorites')), ['qa-wallet-case']);
      tree = render(entry.type, entry.props, {prefix, subscriptions});
      control = button(tree);
      assert.equal(control.props['aria-pressed'], true);
      assert.equal(control.props['aria-label'] || text(control), name);
      assert.ok(text(tree).includes(saved));
      control.props.onClick();
      tree = render(entry.type, entry.props, {prefix, subscriptions});
      assert.equal(button(tree).props['aria-pressed'], false);
      assert.deepEqual(JSON.parse(storage.get('seine-best-seller-favorites')), []);
      assert.equal(button(tree).props['aria-label'] || text(button(tree)), name);
    } finally {subscriptions.forEach(({stop}) => stop());}
  });
}

test('variant changes preserve handle membership, new products do not inherit it, shared observers synchronize', () => {
  const {window, storage} = environment();
  fixture();
  const subscriptions = [];
  try {
    const HeaderObserver = () => useWishlist();
    const ListObserver = () => useWishlist();
    assert.deepEqual(render(HeaderObserver, {}, {subscriptions}), []);
    assert.deepEqual(render(ListObserver, {}, {subscriptions}), []);
    let entry = wishlistElement();
    button(render(entry.type, entry.props, {subscriptions})).props.onClick();
    assert.ok(subscriptions.slice(0, 2).every((subscription) => subscription.changes() === 1));
    assert.deepEqual(render(HeaderObserver, {}, {subscriptions}), ['qa-wallet-case']);
    assert.deepEqual(render(ListObserver, {}, {subscriptions}), ['qa-wallet-case']);
    fixture('Gray');
    entry = wishlistElement();
    assert.equal(button(render(entry.type, entry.props, {subscriptions})).props['aria-pressed'], true);
    assert.deepEqual(JSON.parse(storage.get('seine-best-seller-favorites')), ['qa-wallet-case']);
    fixture('Black', 'qa-other-case');
    const other = wishlistElement();
    assert.equal(button(render(other.type, other.props, {subscriptions})).props['aria-pressed'], false);
    toggleFavorite('qa-wallet-case'); // Existing list/card action updates PDP through the same event.
    fixture();
    entry = wishlistElement();
    assert.equal(button(render(entry.type, entry.props, {subscriptions})).props['aria-pressed'], false);
    storage.set('seine-best-seller-favorites', '["qa-wallet-case"]');
    window.dispatchEvent(new Event('storage'));
    assert.equal(button(render(entry.type, entry.props, {subscriptions})).props['aria-pressed'], true);
  } finally {subscriptions.forEach(({stop}) => stop());}
});

test('SSR uses an empty device snapshot and never reads browser storage', () => {
  fixture();
  const entry = wishlistElement();
  delete globalThis.window;
  const tree = render(entry.type, entry.props, {server: true});
  assert.equal(button(tree).props['aria-pressed'], false);
});

test('real React Router SSR renders localized native toggle with a valid scope description', async () => {
  delete globalThis.window;
  for (const [prefix, label] of [['', 'Add to Wishlist'], ['/jp', 'お気に入りに追加'], ['/de', 'Zur Merkliste hinzufügen']]) {
    const handler = createStaticHandler([{path: '*', element: React.createElement(ProductWishlistButton, {handle: 'qa-wallet-case'})}]);
    const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/products/qa-wallet-case?Color=Black`));
    const html = renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
    assert.equal(context.statusCode, 200);
    assert.match(html, /<button type="button"[^>]*aria-pressed="false"/);
    assert.ok(html.includes(label));
    const scopeId = html.match(/aria-describedby="([^"]+)"/)?.[1];
    assert.ok(scopeId && html.includes(`id="${scopeId}"`));
    assert.match(html, /role="status" aria-live="polite" aria-atomic="true"/);
    assert.doesNotMatch(html, /<form|<a\b|cross-device|sign in/i);
  }
});

test('storage denial retains existing same-window fallback without a backend call', () => {
  const {window} = environment();
  fixture();
  const entry = wishlistElement();
  window.localStorage = {getItem() {throw new Error('blocked');}, setItem() {throw new Error('blocked');}};
  const subscriptions = [];
  try {
    button(render(entry.type, entry.props, {subscriptions})).props.onClick();
    assert.equal(button(render(entry.type, entry.props, {subscriptions})).props['aria-pressed'], true);
    button(render(entry.type, entry.props, {subscriptions})).props.onClick();
    assert.equal(button(render(entry.type, entry.props, {subscriptions})).props['aria-pressed'], false);
  } finally {subscriptions.forEach(({stop}) => stop());}
});

after(() => {
  if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
  if (previousRuntime === undefined) delete globalThis[runtimeKey]; else globalThis[runtimeKey] = previousRuntime;
});
