import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test, after} from 'node:test';
import {buildClientSchema, parse, validate} from 'graphql';

const route = await readFile(
  new URL('../app/routes/api.collection-preview.$handle.jsx', import.meta.url),
  'utf8',
);
const {loader} = await import(
  `data:text/javascript,${encodeURIComponent(route)}`
);

function context(query) {
  return {storefront: {query}};
}

test('quick view queries a single handle with a valid Storefront operation', async () => {
  const schema = JSON.parse(
    await readFile(
      new URL(
        '../node_modules/@shopify/hydrogen/dist/storefront.schema.json',
        import.meta.url,
      ),
      'utf8',
    ),
  );
  const storefront = buildClientSchema(schema.data || schema);
  const expected = {handle: 'case-a', title: 'Case A'};
  const response = await loader({
    params: {handle: 'case-a'},
    context: context((query, {variables}) => {
      assert.deepEqual(variables, {handle: 'case-a'});
      assert.deepEqual(validate(storefront, parse(query)), []);
      assert.match(query, /selectedOptions \{ name value \}/);
      assert.match(query, /quantityPriceBreaks\(first: 100\)/);
      return {product: expected};
    }),
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await response.json(), {product: expected});
});

test('quick view rejects invalid handles and does not expose upstream errors', async () => {
  const result = await loader({
    params: {handle: '..'},
    context: context(() => assert.fail('must not query invalid handle')),
  });
  assert.equal(result.status, 404);
  const unavailable = await loader({
    params: {handle: 'case-a'},
    context: context(() => {
      throw new Error('private upstream failure');
    }),
  });
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), {product: null});
  const missing = await loader({
    params: {handle: 'missing'},
    context: context(() => ({product: null})),
  });
  assert.equal(missing.status, 404);
});

// Shallow-render the actual components with React's hook dispatcher. Child
// integrations are inert: no DOM, network, cart writes or added dependencies.
const {build} = await import('esbuild');
const {fileURLToPath} = await import('node:url');
const React = await import('react');
const runtime = {prefix: '', fetchers: [], checkout: {state: 'idle', data: null}, context: null, location: {key: 'initial', pathname: '/collections/all', search: '', hash: ''}, navigationType: 'POP'};
const previousRuntime = globalThis[Symbol.for('collection-preview-test')];
const previousDocument = globalThis.document;
const previousWindow = globalThis.window;
const previousFetch = globalThis.fetch;
globalThis.window = {matchMedia: () => ({matches: false})};
globalThis[Symbol.for('collection-preview-test')] = runtime;
globalThis.document = {body: {}};

const output = new URL('../.cache/collection-preview-components-test.mjs', import.meta.url);
await build({
  entryPoints: [fileURLToPath(new URL('../app/components/BestSellerQuickView.jsx', import.meta.url))],
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic',
  plugins: [{name: 'preview-test-integrations', setup(builder) {
    builder.onLoad({filter: /BestSellerQuickView\.jsx$/}, async ({path}) => ({
      contents: `${await readFile(path, 'utf8')}\nexport {CollectionQuickView, PreviewPurchase, PreviewGallery, usePreviewProduct};`, loader: 'jsx',
    }));
    builder.onResolve({filter: /^(react-router|react-dom|~\/lib\/|\.\/)/}, ({path, importer, namespace}) => {
      if (!importer.endsWith('BestSellerQuickView.jsx') && namespace !== 'preview-stub') return;
      return {path, namespace: 'preview-stub'};
    });
    builder.onLoad({filter: /.*/, namespace: 'preview-stub'}, async ({path}) => {
      if (path === '~/lib/bulk-buy' || path === '~/lib/wholesale') return {
        contents: await readFile(new URL(path === '~/lib/bulk-buy' ? '../app/lib/bulk-buy.js' : '../app/lib/wholesale.js', import.meta.url), 'utf8'), loader: 'js',
        resolveDir: fileURLToPath(new URL('../app/lib', import.meta.url)),
      };
      if (path === './wholesale.js') return {contents: await readFile(new URL('../app/lib/wholesale.js', import.meta.url), 'utf8'), loader: 'js'};
      if (path === './AddToCartButton') return {
        contents: await readFile(new URL('../app/components/AddToCartButton.jsx', import.meta.url), 'utf8'), loader: 'jsx',
        resolveDir: fileURLToPath(new URL('..', import.meta.url)),
      };
      const shared = "const runtime = globalThis[Symbol.for('collection-preview-test')];";
      const modules = {
        'react-router': `${shared} export const Link = 'a'; export const useFetcher = () => ({...runtime.checkout, Form: 'form'}); export const useFetchers = () => runtime.fetchers; export const useLocation = () => runtime.location; export const useNavigationType = () => runtime.navigationType;`,
        'react-dom': 'export const createPortal = (children) => children;',
        '~/lib/i18n': `${shared} export const useLocale = () => ({t: (text) => text, localize: (path) => runtime.prefix + path});`,
        '~/lib/download-list': 'export const useDownloadList = () => []; export function addDownload() {}',
        '~/lib/wishlist': 'export const useWishlist = () => []; export function toggleFavorite() {}',
        './Aside': `${shared} export const useAside = () => ({open: () => {runtime.opened = (runtime.opened || 0) + 1;}});`,
        './CommerceAnalytics': 'export function CartAnalyticsInput() {}',
      };
      return {contents: modules[path] || `export function ${path.slice(2)}() {}`, loader: 'js'};
    });
  }}],
});
const components = await import(output.href);
const {CollectionCardsProvider, CollectionProductCard, CollectionQuickView, PreviewPurchase, PreviewGallery, usePreviewProduct} = components;

function harness(Component, initialStates = []) {
  const states = [...initialStates];
  const refs = [];
  let effects = [];
  return {flushEffects() {effects.forEach((effect) => effect()); effects = [];}, render(props) {
    let cursor = 0;
    let refCursor = 0;
    effects = [];
    const internals = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
    const previous = internals.ReactCurrentDispatcher.current;
    internals.ReactCurrentDispatcher.current = {
      useState(initial) {
        const index = cursor++;
        if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
        return [states[index], (value) => {states[index] = typeof value === 'function' ? value(states[index]) : value;}];
      },
      useEffect(callback) {effects.push(callback);},
      useRef(initial) {
        const index = refCursor++;
        return refs[index] ||= {current: initial};
      },
      useId: () => 'preview-test',
      useContext: () => runtime.context,
    };
    try {return Component(props);} finally {internals.ReactCurrentDispatcher.current = previous;}
  }};
}

test('hover and Quick View share an in-flight read, then fetch fresh data on later visits', async () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  const requests = [];
  const resolvers = [];
  globalThis.fetch = (url) => {
    requests.push(url);
    return new Promise((resolve) => resolvers.push(resolve));
  };
  try {
    const card = harness(() => usePreviewProduct('qa-case'));
    const dialog = harness(() => usePreviewProduct('qa-case'));
    card.render({}); card.flushEffects();
    dialog.render({}); dialog.flushEffects();
    assert.deepEqual(requests, ['/api/collection-preview/qa-case']);
    resolvers.shift()({ok: true, json: async () => ({product})});
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(card.render({}).result, product);
    assert.equal(dialog.render({}).result, product);
    const later = harness(() => usePreviewProduct('qa-case'));
    later.render({}); later.flushEffects();
    assert.equal(requests.length, 2, 'settled reads must not freeze prices across visits');
    resolvers.shift()({ok: false});
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(later.render({}).error, true);
    const retry = harness(() => usePreviewProduct('qa-case'));
    retry.render({}); retry.flushEffects();
    assert.equal(requests.length, 3, 'failed reads must not poison future requests');
    resolvers.shift()({ok: true, json: async () => ({product})});
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(retry.render({}).result, product);
    const seeded = harness(() => usePreviewProduct('qa-case', product));
    assert.equal(seeded.render({}).result, product);
    seeded.flushEffects();
    assert.equal(requests.length, 3, 'an already loaded card opens without another request');
  } finally {globalThis.fetch = previousFetch;}
});

test('pending preview reads remain separate for different languages and browser windows', async () => {
  const requests = [];
  let resolveAll;
  const response = new Promise((resolve) => {resolveAll = resolve;});
  globalThis.fetch = (url) => {requests.push(url); return response;};
  try {
    for (const prefix of ['', '/de', '/jp']) {
      runtime.prefix = prefix;
      const read = harness(() => usePreviewProduct('qa-case'));
      read.render({}); read.flushEffects();
    }
    globalThis.window = {matchMedia: () => ({matches: false})};
    runtime.prefix = '';
    const otherWindow = harness(() => usePreviewProduct('qa-case'));
    otherWindow.render({}); otherWindow.flushEffects();
    assert.deepEqual(requests, ['/api/collection-preview/qa-case', '/de/api/collection-preview/qa-case', '/jp/api/collection-preview/qa-case', '/api/collection-preview/qa-case']);
  } finally {
    resolveAll({ok: true, json: async () => ({product})});
    await new Promise((resolve) => setImmediate(resolve));
    globalThis.fetch = previousFetch;
    runtime.prefix = '';
  }
});
function elements(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(elements);
  return [tree, ...elements(tree.props?.children)];
}
const find = (tree, predicate) => elements(tree).find(predicate);
const child = (tree, type) => find(tree, (element) => element.type === type);
const option = (tree, id) => find(tree, (element) => element.type === 'button' && element.key === id);
const image = (name) => ({url: `https://cdn.shopify.com/${name}.jpg`, altText: name});
const variants = ['Black', 'Gray', 'Sold out'].map((color, index) => ({
  id: `gid://shopify/ProductVariant/${index + 1}`, title: color, sku: `QA-${color}`,
  availableForSale: index !== 2, image: image(color),
  price: {amount: String(10 + index), currencyCode: 'USD'},
  selectedOptions: [{name: 'Color', value: color}, {name: 'Size', value: 'A & B'}],
  quantityRule: index === 1 ? {minimum: 2, maximum: 8, increment: 2} : {minimum: 1, maximum: 5, increment: 1},
}));
const product = {id: 'product-1', handle: 'qa-case', title: 'QA case', featuredImage: variants[0].image,
  priceRange: {minVariantPrice: variants[0].price}, selectedOrFirstAvailableVariant: variants[0],
  variants: {nodes: variants, pageInfo: {hasNextPage: false}}, images: {nodes: [variants[0].image]},
};
const loaded = () => ({url: `${runtime.prefix}/api/collection-preview/qa-case`, result: product, error: false});

test('only Quick View detail exits open a new tab, preserving selected options and search tracking', () => {
  for (const prefix of ['', '/jp', '/de']) {
    runtime.prefix = prefix;
    runtime.fetchers = [];
    runtime.checkout = {state: 'idle', data: null};
    runtime.context = null;
    const card = {...product, trackingParameters: 'position=3&queryId=qa-search'};
    const preview = harness(CollectionQuickView, [loaded()]);
    const props = {product: card, initialVariant: variants[1], searchTerm: 'phone case', onClose() {}};
    const dialog = preview.render(props);
    const gallery = harness(PreviewGallery).render(child(dialog, PreviewGallery).props);
    const purchaseProps = {...child(dialog, PreviewPurchase).props, product: {...product, variants: {...product.variants, pageInfo: {hasNextPage: true}}}};
    const purchase = harness(PreviewPurchase).render(purchaseProps);
    const exits = [...elements(gallery), ...elements(purchase)].filter((element) => element.type === 'a' && element.props.to?.includes('/products/'));
    assert.equal(exits.length, 2);
    for (const link of exits) {
      assert.equal(link.props.target, '_blank');
      assert.ok(link.props.rel?.split(' ').includes('noopener'));
      const url = new URL(link.props.to, 'https://www.seineshop.com');
      assert.equal(url.pathname, `${prefix}/products/qa-case`);
      assert.equal(url.searchParams.get('Color'), 'Gray');
      assert.equal(url.searchParams.get('Size'), 'A & B');
      assert.equal(url.searchParams.get('q'), 'phone case');
      assert.equal(url.searchParams.get('queryId'), 'qa-search');
    }
    const unavailable = harness(CollectionQuickView, [{url: loaded().url, result: null, error: true}]).render(props);
    const fallback = find(unavailable, (element) => element.type === 'a' && element.props.to?.includes('/products/'));
    assert.equal(fallback.props.target, '_blank');
    assert.ok(fallback.props.rel?.includes('noopener'));
    runtime.context = harness(CollectionCardsProvider).render({}).props.value;
    const regular = harness(CollectionProductCard, [true, loaded()]).render({product: card, searchTerm: 'phone case'});
    const main = find(regular, (element) => element.props?.className === 'product-item');
    assert.equal(main.props.target, undefined, 'ordinary card links retain same-tab navigation');
  }
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: card choice reaches one preview owner, image, URL, quantity and cart payload`, () => {
    runtime.prefix = prefix;
    runtime.fetchers = [];
    runtime.checkout = {state: 'idle', data: null};
    const provider = harness(CollectionCardsProvider);
    runtime.context = provider.render({}).props.value;
    const card = harness(CollectionProductCard, [true, loaded()]);
    let tree = card.render({product});
    option(tree, variants[1].id).props.onClick();
    runtime.context = provider.render({}).props.value;
    tree = card.render({product});
    find(tree, (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
    const previewProps = child(provider.render({}), CollectionQuickView).props;
    assert.equal(previewProps.initialVariant.id, variants[1].id);
    const preview = harness(CollectionQuickView, [loaded()]);
    let dialog = preview.render(previewProps);
    const galleryProps = child(dialog, PreviewGallery).props;
    assert.deepEqual(galleryProps.images.map(({url}) => url), [variants[1].image.url, variants[0].image.url]);
    const gallery = harness(PreviewGallery).render(galleryProps);
    assert.equal(find(gallery, (element) => element.props?.data?.altText === 'Gray' && element.props?.sizes?.includes('400px')).props.data.url, variants[1].image.url);
    let purchaseElement = child(dialog, PreviewPurchase);
    assert.equal(purchaseElement.key, null, 'option changes must preserve the purchase component and fetcher');
    const purchase = harness(PreviewPurchase);
    let controls = purchase.render(purchaseElement.props);
    assert.equal(option(controls, variants[1].id).props['aria-pressed'], true);
    let quantity = find(controls, (element) => element.type === 'input' && element.props.type === 'number');
    assert.deepEqual([quantity.props.value, quantity.props.min, quantity.props.max, quantity.props.step], [2, 2, 8, 2]);
    const add = find(controls, (element) => element.props?.lines);
    assert.equal(add.props.lines[0].merchandiseId, variants[1].id);
    assert.equal(add.props.lines[0].quantity, 2);
    assert.equal(add.props.lines[0].selectedVariant.price.amount, '11');
    const details = new URL(galleryProps.detailsUrl, 'https://www.seineshop.com');
    assert.equal(details.pathname, `${prefix}/products/qa-case`);
    assert.equal(details.searchParams.get('Color'), 'Gray');
    assert.equal(details.searchParams.get('Size'), 'A & B');
    quantity.props.onChange({currentTarget: {value: '6'}});
    controls = purchase.render(purchaseElement.props);
    option(controls, variants[0].id).props.onClick();
    dialog = preview.render(previewProps);
    purchaseElement = child(dialog, PreviewPurchase);
    controls = purchase.render(purchaseElement.props);
    assert.equal(purchaseElement.key, null);
    assert.equal(option(controls, variants[0].id).props['aria-pressed'], true);
    assert.equal(find(controls, (element) => element.props?.lines).props.lines[0].quantity, 1);
    assert.equal(child(dialog, PreviewGallery).props.images[0].url, variants[0].image.url);
    assert.equal(new URL(child(dialog, PreviewGallery).props.detailsUrl, 'https://example.com').searchParams.get('Color'), 'Black');
    previewProps.onClose();
    runtime.context = provider.render({}).props.value;
    tree = card.render({product});
    find(tree, (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
    const reopened = child(provider.render({}), CollectionQuickView).props;
    assert.equal(child(harness(CollectionQuickView, [loaded()]).render(reopened), PreviewPurchase).props.variant.id, variants[1].id, 'reopening reads the current card, not the previous dialog choice');
  });
}

test('unselected and stale choices use the real default; sold-out selection stays unavailable', () => {
  runtime.prefix = '';
  for (const initialVariant of [undefined, {id: 'stale-id'}]) {
    const dialog = harness(CollectionQuickView, [loaded()]).render({product, initialVariant, onClose() {}});
    assert.equal(child(dialog, PreviewPurchase).props.variant.id, variants[0].id);
  }
  const dialog = harness(CollectionQuickView, [loaded()]).render({product, initialVariant: variants[2], onClose() {}});
  const controls = harness(PreviewPurchase).render(child(dialog, PreviewPurchase).props);
  assert.equal(find(controls, (element) => element.props?.lines).props.disabled, true);
});

test('pending add keeps purchase identity and freezes option/quantity changes until the response', () => {
  runtime.prefix = '';
  const preview = harness(CollectionQuickView, [loaded()]);
  const props = {product, initialVariant: variants[1], onClose() {}};
  const before = child(preview.render(props), PreviewPurchase);
  const purchase = harness(PreviewPurchase);
  runtime.fetchers = [{state: 'submitting', formMethod: 'POST', formAction: '/cart'}];
  let controls = purchase.render(before.props);
  assert.equal(child(controls, 'fieldset').props.disabled, true);
  option(controls, variants[0].id).props.onClick();
  const during = child(preview.render(props), PreviewPurchase);
  assert.equal(during.key, before.key);
  assert.equal(during.props.variant.id, variants[1].id);
  assert.equal(find(controls, (element) => element.type === 'input' && element.props.type === 'number').props.disabled, true);
  runtime.fetchers = [{state: 'loading', formMethod: 'POST', formAction: '/cart', data: {cart: {id: 'qa-cart'}}}];
  controls = purchase.render(during.props);
  assert.equal(child(controls, 'fieldset').props.disabled, true);
  runtime.fetchers = [];
  controls = purchase.render(child(preview.render(props), PreviewPurchase).props);
  assert.equal(child(controls, 'fieldset').props.disabled, false);
  assert.equal(find(controls, (element) => element.props?.lines).props.lines[0].merchandiseId, variants[1].id);
});

test('purchase locking ignores unrelated fetchers and recognizes localized cart/checkout POSTs', () => {
  for (const prefix of ['', '/jp', '/de']) {
    runtime.prefix = prefix;
    runtime.checkout = {state: 'idle', data: null};
    const props = {product, variant: variants[1], onVariantChange() {}, onClose() {}};
    const controls = harness(PreviewPurchase);
    runtime.fetchers = [
      {state: 'loading', formMethod: 'GET', formAction: `${prefix}/search?predictive&q=case`},
      {state: 'loading', formMethod: 'GET', formAction: `${prefix}/collections/all`},
      {state: 'submitting', formMethod: 'POST', formAction: `${prefix}/api/contact`},
      {state: 'loading'},
    ];
    assert.equal(child(controls.render(props), 'fieldset').props.disabled, false);
    for (const path of ['/cart', '/checkout']) {
      runtime.fetchers = [{state: 'submitting', formMethod: 'post', formAction: `https://www.seineshop.com${prefix}${path}?index`}];
      assert.equal(child(controls.render(props), 'fieldset').props.disabled, true);
    }
  }
  runtime.prefix = '';
  runtime.fetchers = [];
});

test('stable option buttons and actual add completion preserve one response after selection', () => {
  runtime.prefix = '';
  runtime.fetchers = [];
  runtime.opened = 0;
  let closed = 0;
  const owner = harness(CollectionQuickView, [loaded()]);
  const props = {product, initialVariant: variants[1], onClose() {closed++;}};
  const purchase = harness(PreviewPurchase);
  let purchaseElement = child(owner.render(props), PreviewPurchase);
  let controls = purchase.render(purchaseElement.props);
  const triggerBefore = option(controls, variants[0].id);
  triggerBefore.props.onClick();
  const selectedPurchase = child(owner.render(props), PreviewPurchase);
  controls = purchase.render(selectedPurchase.props);
  const triggerAfter = option(controls, variants[0].id);
  // React reconciles this same unkeyed purchase and keyed button in place;
  // keyboard DOM focus itself remains a browser acceptance responsibility.
  assert.equal(selectedPurchase.type, purchaseElement.type);
  assert.equal(selectedPurchase.key, purchaseElement.key);
  assert.equal(triggerAfter.type, triggerBefore.type);
  assert.equal(triggerAfter.key, triggerBefore.key);
  assert.equal(triggerAfter.props['aria-pressed'], true);
  const add = find(controls, (element) => element.props?.lines);
  const cartForm = harness(add.type).render(add.props);
  const response = {state: 'submitting', data: null};
  let content = cartForm.props.children(response);
  const completionElement = find(content, (element) => element.props?.fetcher && element.props?.onSuccess);
  const completion = harness(completionElement.type);
  completion.render(completionElement.props);
  completion.flushEffects();
  assert.equal(closed, 0);
  response.state = 'idle';
  response.data = {cart: {id: 'qa-cart'}, errors: []};
  content = cartForm.props.children(response);
  const result = find(content, (element) => element.type === completionElement.type);
  completion.render(result.props);
  completion.flushEffects();
  completion.render(result.props);
  completion.flushEffects();
  assert.equal(closed, 1);
  assert.equal(runtime.opened, 1);
  response.data = {errors: [{message: 'Unavailable'}]};
  content = cartForm.props.children(response);
  completion.render(find(content, (element) => element.type === completionElement.type).props);
  completion.flushEffects();
  assert.equal(closed, 1, 'an error must not close the dialog as a success');
  assert.ok(elements(content).some((element) => element.props?.role === 'alert'));
});


function enterList(key, type = 'POP', pathname = '/collections/all', existing) {
  runtime.location = {key, pathname, search: '', hash: ''};
  runtime.navigationType = type;
  const provider = existing || harness(CollectionCardsProvider);
  provider.render({});
  provider.flushEffects();
  runtime.context = provider.render({}).props.value;
  return provider;
}
function selectCard(provider, id, item = product) {
  const card = harness(CollectionProductCard, [true, {...loaded(), url: `${runtime.prefix}/api/collection-preview/${item.handle}`, result: item}]);
  option(card.render({product: item}), id).props.onClick();
  runtime.context = provider.render({}).props.value;
}

test('a controlled card follows reloaded options without reading or changing list history', () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  const provider = enterList('controlled-card');
  selectCard(provider, variants[0].id);
  let selected = variants[1];
  const card = harness(CollectionProductCard, [false, null]);
  const render = () => card.render({
    product: {...product, selectedOrFirstAvailableVariant: selected},
    onVariantChange(next) { selected = next; },
  });
  assert.equal(option(render(), variants[1].id).props['aria-pressed'], true);
  option(render(), variants[0].id).props.onClick();
  assert.equal(selected.id, variants[0].id);
  selected = variants[1];
  const tree = render();
  assert.equal(option(tree, selected.id).props['aria-pressed'], true);
  assert.match(find(tree, (e) => e.props?.className === 'product-item').props.to, /Color=Gray/);
  assert.equal(find(tree, (e) => e.props?.initialVariantId).props.initialVariantId, selected.id);
  find(tree, (e) => e.props?.['aria-haspopup'] === 'dialog').props.onClick();
  assert.equal(child(provider.render({}), CollectionQuickView).props.initialVariant.id, selected.id);
  option(tree, variants[1].id).props.onClick();
  assert.equal(provider.render({}).props.value.choices[product.handle], variants[0].id);
});

test('POP restores only the original entry/card ID, not the temporary dialog selection or new visits', () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  let provider = enterList('list-original');
  selectCard(provider, variants[1].id);
  const other = {...product, id: 'product-2', handle: 'qa-other'};
  selectCard(provider, variants[2].id, other);
  let card = harness(CollectionProductCard, [true, loaded()]);
  let tree = card.render({product});
  find(tree, (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
  const previewProps = child(provider.render({}), CollectionQuickView).props;
  const dialog = harness(CollectionQuickView, [loaded()]);
  const purchaseProps = child(dialog.render(previewProps), PreviewPurchase).props;
  option(harness(PreviewPurchase).render(purchaseProps), variants[0].id).props.onClick();
  assert.equal(child(dialog.render(previewProps), PreviewPurchase).props.variant.id, variants[0].id);
  provider = enterList('detail-entry', 'PUSH', '/products/qa-case');
  assert.deepEqual(runtime.context.choices, {});
  provider = enterList('list-original');
  assert.equal(runtime.context.choices[product.handle], variants[1].id);
  assert.equal(runtime.context.choices[other.handle], variants[2].id);
  card = harness(CollectionProductCard, [false, loaded()]);
  tree = card.render({product});
  assert.equal(option(tree, variants[1].id).props['aria-pressed'], true);
  find(tree, (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
  assert.equal(child(provider.render({}), CollectionQuickView).props.initialVariant.id, variants[1].id);
  provider = enterList('new-visit', 'PUSH', '/collections/all', provider);
  assert.deepEqual(runtime.context.choices, {}, 'a retained provider must also reset for a new entry');
  enterList('list-original', 'POP', '/collections/different');
  assert.deepEqual(runtime.context.choices, {}, 'the URL must also match');
  enterList('list-original', 'REPLACE');
  assert.deepEqual(runtime.context.choices, {}, 'REPLACE is not a return restoration');
  enterList('list-original');
  assert.equal(runtime.context.choices[product.handle], variants[1].id);
  // A new browser window/tab has a different cache even with the same key.
  globalThis.window = {matchMedia: () => ({matches: false})};
  enterList('list-original');
  assert.deepEqual(runtime.context.choices, {});
});

test('restored IDs trigger fresh loading before hover and cannot buy a different SKU while pending', async () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  let provider = enterList('lazy-return');
  selectCard(provider, variants[1].id);
  provider = enterList('lazy-return');
  const requested = [];
  globalThis.fetch = async (url) => {
    requested.push(url);
    return {ok: true, json: async () => ({product})};
  };
  const card = harness(CollectionProductCard, [false, null]);
  let tree = card.render({product});
  assert.equal(find(tree, (element) => element.type === 'button' && element.props.type === 'submit'), undefined);
  find(tree, (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
  const props = child(provider.render({}), CollectionQuickView).props;
  assert.equal(props.initialVariant.id, variants[1].id, 'carry the ID even without fetched variant data');
  assert.equal(child(harness(CollectionQuickView, [null]).render(props), PreviewPurchase), undefined);
  card.flushEffects();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(requested, ['/api/collection-preview/qa-case']);
  tree = card.render({product});
  assert.equal(option(tree, variants[1].id).props['aria-pressed'], true);
  const hover = find(tree, (element) => element.props?.variant?.id === variants[1].id && element.props?.product);
  const hoverControls = harness(hover.type).render(hover.props);
  assert.equal(find(hoverControls, (element) => element.type === 'input' && element.props.type === 'number').props.min, 2);
  // Fresh data no longer contains Gray: both card and dialog use actual Black.
  const current = {...product, variants: {...product.variants, nodes: [variants[0]]}};
  tree = harness(CollectionProductCard, [false, {...loaded(), result: current}]).render({product});
  assert.equal(option(tree, variants[0].id).props['aria-pressed'], true);
  assert.equal(child(harness(CollectionQuickView, [{...loaded(), result: current}]).render(props), PreviewPurchase).props.variant.id, variants[0].id);
  globalThis.fetch = previousFetch;
});

test('history and per-list caches are bounded and only store IDs; server rendering does not share choices', () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  let provider = enterList('bounded-products');
  for (let index = 0; index < 102; index++) {
    runtime.context.chooseVariant(`qa-${index}`, variants[1].id);
    runtime.context = provider.render({}).props.value;
  }
  provider = enterList('bounded-products');
  assert.equal(Object.keys(runtime.context.choices).length, 100);
  assert.equal(runtime.context.choices['qa-0'], undefined);
  assert.ok(Object.values(runtime.context.choices).every((id) => id === variants[1].id));
  for (let index = 0; index < 51; index++) {
    provider = enterList(`bounded-entry-${index}`, 'PUSH');
    runtime.context.chooseVariant(product.handle, variants[1].id);
  }
  enterList('bounded-products');
  assert.deepEqual(runtime.context.choices, {});
  globalThis.window = undefined;
  const server = harness(CollectionCardsProvider);
  runtime.context = server.render({}).props.value;
  assert.deepEqual(runtime.context.choices, {}, 'SSR never reads a browser cache');
  runtime.context.chooseVariant(product.handle, variants[1].id);
  assert.deepEqual(harness(CollectionCardsProvider).render({}).props.value.choices, {}, 'another request starts empty');
});
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: search card and preview merge real options with search tracking`, () => {
    runtime.prefix = prefix;
    globalThis.window = {matchMedia: () => ({matches: false})};
    const provider = enterList(`search-tracking-${prefix}`, 'POP', `${prefix}/search`);
    const item = {...product, productType: 'Phone Cases', trackingParameters: 'queryId=qa%26id&position=2&Color=old&q=old'};
    const card = harness(CollectionProductCard, [true, {...loaded(), result: item}]);
    let tree = card.render({product: item, searchTerm: 'phone case & cover'});
    option(tree, variants[1].id).props.onClick();
    runtime.context = provider.render({}).props.value;
    tree = card.render({product: item, searchTerm: 'phone case & cover'});
    const checkUrl = (href, color) => {
      const url = new URL(href, 'https://www.seineshop.com');
      assert.equal(url.pathname, `${prefix}/products/qa-case`);
      assert.equal(url.searchParams.get('q'), 'phone case & cover');
      assert.equal(url.searchParams.get('queryId'), 'qa&id');
      assert.equal(url.searchParams.get('position'), '2');
      assert.equal(url.searchParams.get('Color'), color);
      assert.equal(url.searchParams.getAll('Color').length, 1);
      assert.equal(url.searchParams.get('Size'), 'A & B');
    };
    checkUrl(find(tree, (element) => element.props?.className === 'product-item').props.to, 'Gray');
    find(tree, (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
    const props = child(provider.render({}), CollectionQuickView).props;
    assert.equal(props.searchTerm, 'phone case & cover');
    const preview = harness(CollectionQuickView, [{...loaded(), result: item}]);
    let dialog = preview.render(props);
    checkUrl(child(dialog, PreviewGallery).props.detailsUrl, 'Gray');
    const purchase = harness(PreviewPurchase);
    let controls = purchase.render(child(dialog, PreviewPurchase).props);
    option(controls, variants[0].id).props.onClick();
    dialog = preview.render(props);
    checkUrl(child(dialog, PreviewGallery).props.detailsUrl, 'Black');
    checkUrl(child(dialog, PreviewPurchase).props.detailsUrl, 'Black');
    controls = purchase.render(child(dialog, PreviewPurchase).props);
    assert.equal(find(controls, (element) => element.props?.lines).props.lines[0].merchandiseId, variants[0].id);
    // Ordinary collection links must not acquire search tracking accidentally.
    tree = card.render({product: item});
    const ordinary = new URL(find(tree, (element) => element.props?.className === 'product-item').props.to, 'https://example.com');
    assert.equal(ordinary.searchParams.has('q'), false);
    assert.equal(ordinary.searchParams.has('queryId'), false);
    assert.equal(ordinary.searchParams.get('Color'), 'Gray');
  });
}

test('search terms and history entries isolate restored card selections', () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  runtime.location = {key: 'search-phone', pathname: '/search', search: '?q=phone+case', hash: ''};
  runtime.navigationType = 'POP';
  const provider = harness(CollectionCardsProvider);
  provider.render({}); provider.flushEffects();
  runtime.context = provider.render({}).props.value;
  selectCard(provider, variants[1].id);
  const original = {...runtime.location};
  runtime.location = {...original, key: 'search-cable', search: '?q=cable'};
  runtime.navigationType = 'PUSH';
  provider.render({}); provider.flushEffects();
  runtime.context = provider.render({}).props.value;
  assert.deepEqual(runtime.context.choices, {});
  runtime.context.chooseVariant(product.handle, variants[0].id);
  runtime.location = original;
  runtime.navigationType = 'POP';
  provider.render({}); provider.flushEffects();
  runtime.context = provider.render({}).props.value;
  assert.equal(runtime.context.choices[product.handle], variants[1].id);
  runtime.location = {...original, search: '?q=different'};
  provider.render({}); provider.flushEffects();
  assert.deepEqual(provider.render({}).props.value.choices, {});
});

test('preview disappears immediately on history changes and cannot revive on Forward', () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  const provider = enterList('dialog-original');
  selectCard(provider, variants[1].id);
  const card = harness(CollectionProductCard, [true, loaded()]);
  find(card.render({product}), (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
  assert.ok(child(provider.render({}), CollectionQuickView));
  const original = {...runtime.location};
  runtime.location = {...original, key: 'dialog-other'};
  assert.equal(child(provider.render({}), CollectionQuickView), undefined, 'hide before effects run');
  provider.flushEffects();
  runtime.location = original;
  assert.equal(child(provider.render({}), CollectionQuickView), undefined, 'Forward must not revive an old modal');
  provider.flushEffects();
  runtime.context = provider.render({}).props.value;
  assert.equal(runtime.context.choices[product.handle], variants[1].id);
  find(card.render({product}), (element) => element.props?.['aria-haspopup'] === 'dialog').props.onClick();
  assert.ok(child(provider.render({}), CollectionQuickView));
  runtime.location = {...original, search: '?q=different'};
  assert.equal(child(provider.render({}), CollectionQuickView), undefined, 'same key with a changed URL is also isolated');
});

test('restored choice pending link stays focusable and blocks default-SKU navigation, then resolves or falls back', () => {
  runtime.prefix = '';
  globalThis.window = {matchMedia: () => ({matches: false})};
  let provider = enterList('pending-link');
  selectCard(provider, variants[1].id);
  provider = enterList('pending-link');
  const tree = harness(CollectionProductCard, [false, null]).render({product, searchTerm: 'phone case'});
  const link = find(tree, (element) => element.props?.className === 'product-item');
  assert.equal(link.props.to, '#');
  assert.notEqual(link.props.tabIndex, -1);
  assert.equal(link.props['aria-busy'], true);
  let prevented = false;
  link.props.onClick({preventDefault() {prevented = true;}});
  assert.equal(prevented, true);
  runtime.location = {...runtime.location, hash: '#results'};
  const anchored = harness(CollectionProductCard, [false, null]).render({product});
  assert.equal(find(anchored, (element) => element.props?.className === 'product-item').props.to, '#results');
  runtime.location = {...runtime.location, hash: ''};
  assert.ok(elements(tree).some((element) => element.props?.role === 'status' && element.props.children === 'Loading...'));
  const ready = harness(CollectionProductCard, [false, loaded()]).render({product, searchTerm: 'phone case'});
  const readyLink = find(ready, (element) => element.props?.className === 'product-item');
  assert.equal(new URL(readyLink.props.to, 'https://example.com').searchParams.get('Color'), 'Gray');
  assert.notEqual(readyLink.props['aria-busy'], true);
  const failed = harness(CollectionProductCard, [false, {url: '/api/collection-preview/qa-case', result: null, error: true}]).render({product, searchTerm: 'phone case'});
  const failedLink = find(failed, (element) => element.props?.className === 'product-item');
  const failedUrl = new URL(failedLink.props.to, 'https://example.com');
  assert.equal(failedUrl.pathname, '/products/qa-case');
  assert.equal(failedUrl.searchParams.get('q'), 'phone case');
  assert.notEqual(failedLink.props['aria-busy'], true);
  let failedPrevented = false;
  failedLink.props.onClick?.({preventDefault() {failedPrevented = true;}});
  assert.equal(failedPrevented, false);
});

after(() => {
  globalThis[Symbol.for('collection-preview-test')] = previousRuntime;
  globalThis.document = previousDocument;
  globalThis.window = previousWindow;
  globalThis.fetch = previousFetch;
});


test('quick view uses real tier prices and exact totals at the boundary, then returns to the base price', () => {
  const tiered = {...variants[0], price: {amount: '0.10', currencyCode: 'USD'}, quantityRule: {minimum: 1, maximum: 100, increment: 1}, quantityPriceBreaks: {nodes: [{minimumQuantity: 10, price: {amount: '0.09', currencyCode: 'USD'}}]}};
  const props = {product: {...product, variants: {nodes: [tiered], pageInfo: {hasNextPage: false}}}, variant: tiered, detailsUrl: '/products/qa-case', onVariantChange() {}, onClose() {}};
  const purchase = harness(PreviewPurchase);
  for (const [quantity, unit, total] of [['9', '0.10', '0.90'], ['10', '0.09', '0.90'], ['11', '0.09', '0.99'], ['3', '0.10', '0.30']]) {
    let tree = purchase.render(props);
    find(tree, (e) => e.type === 'input' && e.props.type === 'number').props.onChange({currentTarget: {value: quantity}});
    tree = purchase.render(props);
    assert.equal(find(tree, (e) => e.props?.className === 'collection-card-preview-price').props.children.props.data.amount, unit);
    assert.equal(find(tree, (e) => e.props?.className === 'collection-card-preview-total').props.children.at(-1).props.children.props.data.amount, total);
  }
});
