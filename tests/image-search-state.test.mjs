import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {UNSAFE_LocationContext} from 'react-router';

// Run real route state/effects/events. Only Router data transport, image decoding
// and CDN responses are controlled; this is not real visual-match/download QA.
const symbol = Symbol.for('image-search-state-test');
const previousRuntime = globalThis[symbol];
const previousFetch = globalThis.fetch;
let runtime;
const output = new URL('../.cache/image-search-state-test.mjs', import.meta.url);
await build({
  entryPoints: [fileURLToPath(new URL('../app/routes/image-search.jsx', import.meta.url))],
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
  alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  plugins: [{name: 'image-state-boundaries', setup(builder) {
    builder.onResolve({filter: /^(react-router|~\/lib\/visual-search|~\/components\/)/}, ({path, importer}) =>
      importer.replaceAll('\\', '/').endsWith('/image-search.jsx') ? {path, namespace: 'image-state-stub'} : undefined);
    builder.onLoad({filter: /.*/, namespace: 'image-state-stub'}, ({path}) => {
      const shared = `const runtime = new Proxy({}, {get: (_, key) => globalThis[Symbol.for('image-search-state-test')][key], set: (_, key, value) => {globalThis[Symbol.for('image-search-state-test')][key] = value; return true;}});`;
      const modules = {
        'react-router': `${shared} export const Link = 'a'; export const data = (data, init) => ({data, init}); export const useLoaderData = () => runtime.initial; export const useLocation = () => runtime.location; export const useFetcher = ({key}) => runtime.fetcher(key);`,
        '~/lib/visual-search': `${shared} export const consumeSearchImage = () => {const file = runtime.pendingFile; runtime.pendingFile = null; return file;}; export const describeImage = async (value) => {runtime.described.push(value); return runtime.describe(value);}; export const visualDistance = () => 0;`,
        '~/components/ImageSearchUpload': 'export function ImageSearchUpload() {}',
        '~/components/BestSellerQuickView': 'export function CollectionCardsProvider() {} export function CollectionProductCard() {}',
      };
      return {contents: modules[path], loader: 'js'};
    });
  }}],
});
const {default: ImageSearch} = await import(output.href);
function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree || typeof tree !== 'object') return [];
  return [tree, ...nodes(tree.props?.children)];
}
function text(tree) {
  if (typeof tree === 'string' || typeof tree === 'number') return String(tree);
  if (Array.isArray(tree)) return tree.map(text).join('');
  return tree?.props ? text(tree.props.children) : '';
}
const ids = (tree) => nodes(tree).filter((node) => node.props?.product).map((node) => node.props.product.id).sort();
function batch(cursor, id, next, scope = '') {
  return {items: [{id, handle: id, thumbnail: {url: `https://cdn.shopify.com/${id}.jpg`}}],
    batchCursor: cursor, categoryHandle: scope, requestId: '', pageInfo: {hasNextPage: next !== null, endCursor: next}};
}
function setup(prefix = '') {
  const records = new Map();
  const fetchers = new Map();
  runtime = {location: {key: 'history-1', pathname: `${prefix}/image-search`, search: '', hash: ''},
    initial: batch('', 'first', 'page-2'), pendingFile: null, loads: [], described: [], describe: async (value) => value,
    fetcher(key) {
      if (!fetchers.has(key)) fetchers.set(key, {state: 'idle', data: undefined, load(url) {
        this.state = 'loading'; runtime.loads.push({key, url});
      }});
      return fetchers.get(key);
    }};
  globalThis[symbol] = runtime;
  globalThis.fetch = async (url) => ({ok: true, blob: async () => ({thumbnail: String(url)})});
  let dirty = false;
  let tree;
  let frameEffects = [];
  function owner(Component, props, key) {
    let record = records.get(key);
    if (!record) {record = {states: [], refs: [], effects: [], alive: true}; records.set(key, record);}
    let state = 0;
    let ref = 0;
    let effect = 0;
    const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
    const previous = dispatcher.current;
    dispatcher.current = {
      useState(initial) {
        const index = state++;
        if (!(index in record.states)) record.states[index] = typeof initial === 'function' ? initial() : initial;
        return [record.states[index], (value) => {
          if (!record.alive) return;
          const next = typeof value === 'function' ? value(record.states[index]) : value;
          if (!Object.is(next, record.states[index])) {record.states[index] = next; dirty = true;}
        }];
      },
      useRef(initial) {const index = ref++; return record.refs[index] ||= {current: initial};},
      useEffect(callback, deps) {
        const index = effect++;
        const old = record.effects[index];
        if (!old || !deps || deps.some((value, i) => !Object.is(value, old.deps[i]))) {
          frameEffects.push(() => {old?.cleanup?.(); record.effects[index] = {deps, cleanup: callback()};});
        }
      },
      useContext: (context) => context === UNSAFE_LocationContext ? {location: runtime.location} : null,
    };
    try {return Component(props);} finally {dispatcher.current = previous;}
  }
  function render() {
    dirty = false; frameEffects = [];
    const route = owner(ImageSearch, {}, 'route');
    // A route-local keyed session, if used, must actually remount on navigation.
    if (typeof route.type === 'function') {
      const key = `session:${route.key}`;
      for (const [otherKey, record] of records) if (otherKey.startsWith('session:') && otherKey !== key && record.alive) {
        record.alive = false; record.effects.forEach((effect) => effect.cleanup?.());
      }
      tree = owner(route.type, route.props, key);
    } else tree = route;
    frameEffects.forEach((effect) => effect());
    return tree;
  }
  async function settle() {
    for (let i = 0; i < 30; i++) {
      render();
      await new Promise((resolve) => setImmediate(resolve));
      if (!dirty) return tree;
    }
    assert.fail('component did not settle (possible automatic retry/effect loop)');
  }
  return {
    get tree() {return tree;}, render, settle,
    upload(file) {nodes(tree).find((node) => node.props?.onFile).props.onFile(file);},
    next() {
      const button = nodes(tree).find((node) => node.type === 'button' && node.props.className === 'navigation-button');
      assert.ok(button, 'scan/retry button is available');
      assert.equal(button.props.disabled, false);
      button.props.onClick();
      return runtime.loads.at(-1);
    },
    respond(request, response) {
      const url = new URL(request.url, 'https://www.seineshop.com');
      const fetcher = fetchers.get(request.key);
      fetcher.state = 'idle';
      fetcher.data = {...response, categoryHandle: url.searchParams.get('category') || '',
        batchCursor: url.searchParams.get('after') || '', requestId: url.searchParams.get('requestId') || ''};
    },
    remount() {
      for (const record of records.values()) {record.alive = false; record.effects.forEach((effect) => effect.cleanup?.());}
      records.clear();
    },
    dispose() {for (const record of records.values()) {record.alive = false; record.effects.forEach((effect) => effect.cleanup?.());}},
  };
}
function count(tree, expected) {
  const status = nodes(tree).find((node) => node.props?.role === 'status' && text(node).includes(String(expected)));
  assert.ok(status, `comparison total remains ${expected}`);
}
for (const [prefix, unavailable] of [
  ['', 'Product images are temporarily unavailable.'],
  ['/jp', '商品画像'],
  ['/de', 'Produktbilder'],
]) {
  test(`${prefix || 'en'}: two successful batches, third-page error, explicit same-cursor retry preserves results and counts`, async () => {
    const ui = setup(prefix);
    try {
      await ui.settle();
      const file = {name: 'file-a'};
      ui.upload(file);
      await ui.settle();
      assert.deepEqual(ids(ui.tree), ['first']); count(ui.tree, 1);
      const second = ui.next(); await ui.settle();
      assert.equal(new URL(second.url, 'https://www.seineshop.com').searchParams.get('after'), 'page-2');
      ui.respond(second, batch('page-2', 'second', 'page-3'));
      await ui.settle();
      assert.deepEqual(ids(ui.tree), ['first', 'second']); count(ui.tree, 2);
      const third = ui.next(); await ui.settle();
      ui.respond(third, {error: true, items: []});
      await ui.settle();
      assert.deepEqual(ids(ui.tree), ['first', 'second']); count(ui.tree, 2);
      assert.ok(nodes(ui.tree).some((node) => node.props?.role === 'alert' && text(node).includes(unavailable)));
      assert.equal(runtime.loads.length, 2, 'failure does not retry automatically');
      const firstComparisons = runtime.described.filter((value) => value.thumbnail?.includes('/first.jpg')).length;
      assert.equal(firstComparisons, 1, 'failure never rescans the first page');
      const retry = ui.next(); await ui.settle();
      assert.equal(new URL(retry.url, 'https://www.seineshop.com').searchParams.get('after'), 'page-3');
      ui.respond(retry, batch('page-3', 'third', null));
      await ui.settle();
      assert.deepEqual(ids(ui.tree), ['first', 'second', 'third']); count(ui.tree, 3);
      assert.ok(!nodes(ui.tree).some((node) => node.props?.role === 'alert'));
      assert.equal(runtime.loads.length, 3);
      ui.respond(retry, batch('page-3', 'third', null));
      await ui.settle(); count(ui.tree, 3);
      assert.equal(runtime.described.filter((value) => value.thumbnail?.includes('/third.jpg')).length, 1, 'a replayed successful batch cannot count twice');
      assert.equal(runtime.described.filter((value) => value === file).length, 3, 'the same uploaded file is retained for all three successful comparisons');
    } finally {ui.dispose();}
  });
}

test('an old upload response cannot become the new file batch or change the next cursor', async () => {
  const ui = setup();
  try {
    await ui.settle(); ui.upload({name: 'file-a'}); await ui.settle();
    const oldRequest = ui.next(); await ui.settle();
    ui.upload({name: 'file-b'}); await ui.settle();
    assert.deepEqual(ids(ui.tree), ['first']); count(ui.tree, 1);
    ui.respond(oldRequest, batch('page-2', 'old-file-only', 'wrong-next'));
    await ui.settle();
    assert.deepEqual(ids(ui.tree), ['first']); count(ui.tree, 1);
    const next = ui.next();
    assert.equal(new URL(next.url, 'https://www.seineshop.com').searchParams.get('after'), 'page-2');
  } finally {ui.dispose();}
});

test('category/history change cancels old comparison and rejects the previous category response', async () => {
  const ui = setup();
  try {
    await ui.settle(); ui.upload({name: 'file-a'}); await ui.settle();
    const oldRequest = ui.next(); await ui.settle();
    runtime.location = {...runtime.location, key: 'history-2', search: '?category=cell-phone-accessories'};
    runtime.initial = batch('', 'new-category', 'new-next', 'cell-phone-accessories');
    runtime.pendingFile = {name: 'new-category-file'};
    await ui.settle();
    ui.respond(oldRequest, batch('page-2', 'old-category-only', 'wrong-next'));
    await ui.settle();
    assert.deepEqual(ids(ui.tree), ['new-category']); count(ui.tree, 1);
    const next = ui.next();
    const url = new URL(next.url, 'https://www.seineshop.com');
    assert.equal(url.searchParams.get('category'), 'cell-phone-accessories');
    assert.equal(url.searchParams.get('after'), 'new-next');
  } finally {ui.dispose();}
});

test('a superseded asynchronous file comparison cannot commit into a new upload', async () => {
  const ui = setup();
  try {
    await ui.settle();
    let release;
    runtime.describe = (value) => value.name === 'slow-file'
      ? new Promise((resolve) => {release = resolve;}) : Promise.resolve(value);
    ui.upload({name: 'slow-file'}); await ui.settle();
    ui.upload({name: 'fresh-file'}); await ui.settle();
    count(ui.tree, 1);
    release({name: 'slow-file'}); await ui.settle();
    assert.deepEqual(ids(ui.tree), ['first']); count(ui.tree, 1);
  } finally {ui.dispose();}
});

test('same-history remount does not consume retained matching fetcher data while a new request is loading', async () => {
  const ui = setup();
  try {
    await ui.settle(); ui.upload({name: 'old-session-file'}); await ui.settle();
    const oldRequest = ui.next(); await ui.settle();
    ui.respond(oldRequest, batch('page-2', 'retained-old-session', null));
    await ui.settle();
    assert.deepEqual(ids(ui.tree), ['first', 'retained-old-session']);
    ui.remount();
    await ui.settle(); ui.upload({name: 'new-session-file'}); await ui.settle();
    const newRequest = ui.next();
    assert.equal(newRequest.key, oldRequest.key, 'exercise reuse of the same Router fetcher key');
    assert.equal(new URL(newRequest.url, 'https://www.seineshop.com').searchParams.get('requestId'),
      new URL(oldRequest.url, 'https://www.seineshop.com').searchParams.get('requestId'), 'local counters may restart on remount');
    await ui.settle();
    assert.deepEqual(ids(ui.tree), ['first'], 'loading must not consume retained matching data');
    count(ui.tree, 1);
    ui.respond(newRequest, batch('page-2', 'fresh-session', null));
    await ui.settle();
    assert.deepEqual(ids(ui.tree), ['first', 'fresh-session']); count(ui.tree, 2);
  } finally {ui.dispose();}
});

test('failed initial batch permits only an explicit same-cursor retry and retains the chosen file', async () => {
  const ui = setup();
  try {
    runtime.initial = {items: [], error: true, batchCursor: 'first-cursor', categoryHandle: '', requestId: ''};
    await ui.settle(); const file = {name: 'retry-file'}; ui.upload(file); await ui.settle();
    assert.equal(runtime.loads.length, 0);
    assert.ok(nodes(ui.tree).some((node) => node.props?.role === 'alert'));
    const retry = ui.next(); await ui.settle();
    assert.equal(new URL(retry.url, 'https://www.seineshop.com').searchParams.get('after'), 'first-cursor');
    ui.respond(retry, batch('first-cursor', 'recovered-first', null));
    await ui.settle();
    assert.deepEqual(ids(ui.tree), ['recovered-first']); count(ui.tree, 1);
    assert.ok(runtime.described.includes(file));
    assert.equal(runtime.loads.length, 1);
  } finally {ui.dispose();}
});

after(() => {
  if (previousRuntime === undefined) delete globalThis[symbol]; else globalThis[symbol] = previousRuntime;
  globalThis.fetch = previousFetch;
});
