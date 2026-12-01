import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {buildClientSchema, getVariableValues, Kind, parse, validate} from 'graphql';
import {categories} from '../app/data/navigation.js';

// Real route loaders, mocked Storefront responses only. No actual image decoding,
// similarity search, browser interaction, CDN request or file download is tested.
const output = new URL('../.cache/image-tools-loaders-test.mjs', import.meta.url);
await build({
  stdin: {
    contents: `export {loader as downloads, headers as downloadHeaders} from './app/routes/downloads.jsx';
      export {loader as imageSearch, headers as imageHeaders} from './app/routes/image-search.jsx';`,
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic',
  alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {downloads, imageSearch, downloadHeaders, imageHeaders} = await import(output.href);
const schema = buildClientSchema(JSON.parse(await readFile(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8')));
function harness(response, i18n = {country: 'US', language: 'EN'}) {
  const calls = [];
  return {calls, context: {storefront: {i18n, async query(query, options) {
    const call = {query, ...options};
    calls.push(call);
    if (response instanceof Error) throw response;
    return response;
  }}}};
}
async function invoke(loader, path, mock) {
  const result = await loader({request: new Request(`https://www.seineshop.com${path}`), context: mock.context});
  return {body: result.data, status: result.init?.status || 200, headers: new Headers(result.init?.headers)};
}
function noindex(headers) {assert.equal(headers.get('X-Robots-Tag'), 'noindex, follow');}
function privateDownload(headers) {
  noindex(headers);
  assert.equal(headers.get('Cache-Control'), 'private, no-store');
}
const pageInfo = (hasNextPage, endCursor) => ({hasNextPage, endCursor});

for (const [prefix, language] of [['', 'EN'], ['/jp', 'JA'], ['/de', 'DE']]) {
  test(`${language}: downloads passes real handle, locale and opaque cursor to one read query per page`, async () => {
    for (const [after, info] of [[null, pageInfo(true, 'next+/=')], ['next+/=', pageInfo(false, null)]]) {
      const product = {handle: 'qa-case', title: 'QA Case', images: {nodes: [{id: 'gid://shopify/Image/1', url: 'https://cdn.shopify.com/qa.jpg', altText: null}], pageInfo: info}};
      const mock = harness({product}, {language, country: 'US'});
      const params = new URLSearchParams({handle: product.handle, ...(after && {after})});
      const result = await invoke(downloads, `${prefix}/downloads?${params}`, mock);
      assert.equal(result.status, 200);
      assert.deepEqual(result.body, {downloadProduct: product, handle: product.handle});
      privateDownload(result.headers);
      assert.equal(mock.calls.length, 1, 'pagination is explicit, not an automatic full scan');
      assert.deepEqual(mock.calls[0].variables, {language, country: 'US', handle: product.handle, after});
      assert.match(mock.calls[0].query, /images\(first: 100, after: \$after\)/);
    }
  });

  test(`${language}: image catalog returns thumbnail candidates, cursor and locale without variants`, async () => {
    const candidate = {id: 'gid://shopify/Product/1', handle: 'qa-case', thumbnail: {url: 'https://cdn.shopify.com/qa.jpg'}};
    for (const after of [null, 'catalog-next+/=']) {
      const info = pageInfo(!after, after ? null : 'catalog-next+/=');
      const mock = harness({products: {nodes: [candidate, {id: 'no-image'}, {id: 'empty-image', thumbnail: {url: ''}}], pageInfo: info}}, {language, country: 'US'});
      const result = await invoke(imageSearch, `${prefix}/image-search${after ? `?after=${encodeURIComponent(after)}` : ''}`, mock);
      assert.deepEqual(result.body.items, [candidate]);
      assert.deepEqual(result.body.pageInfo, info);
      assert.equal(result.body.batchCursor, after || '');
      noindex(result.headers);
      assert.equal(mock.calls.length, 1);
      assert.deepEqual(mock.calls[0].variables, {language, country: 'US', after});
      assert.match(mock.calls[0].query, /products\(first: 60, after: \$after, sortKey: UPDATED_AT, reverse: true\)/);
      assert.doesNotMatch(mock.calls[0].query, /\bvariants\s*\(|\bmutation\b|metafields?|source_url/);
    }
  });
}

test('downloads empty input makes no query; invalid handles fail before Storefront access', async () => {
  for (const path of ['/downloads', '/downloads?handle=']) {
    const mock = harness(new Error('must not query'));
    const result = await invoke(downloads, path, mock);
    assert.deepEqual(result.body, {downloadProduct: null, handle: ''});
    privateDownload(result.headers);
    assert.equal(mock.calls.length, 0);
  }
  for (const handle of ['../secret', 'https://example.com', 'bad handle', 'UPPERCASE', '<script>', 'a'.repeat(256)]) {
    const mock = harness(new Error('must not query'));
    const result = await invoke(downloads, `/downloads?${new URLSearchParams({handle})}`, mock);
    assert.equal(result.status, 400);
    assert.deepEqual(result.body, {downloadProduct: null, handle, unavailable: true});
    privateDownload(result.headers);
    assert.equal(mock.calls.length, 0);
  }
});

test('downloads distinguishes an inaccessible product from a thrown query failure; both stay private', async () => {
  for (const [response, unavailable] of [[{product: null}, false], [new Error('upstream private diagnostic'), true]]) {
    const result = await invoke(downloads, '/downloads?handle=qa-case', harness(response));
    assert.equal(result.body.downloadProduct, null);
    assert.equal(Boolean(result.body.unavailable), unavailable);
    assert.equal(result.status, 200, 'existing loader uses an inline error state');
    assert.ok(!JSON.stringify(result.body).includes('upstream private diagnostic'));
    privateDownload(result.headers);
  }
});

test('image category uses only registered handles and forwards pagination to the collection query', async () => {
  const category = categories[0];
  const mock = harness({collection: {products: {nodes: [], pageInfo: pageInfo(true, 'category-next')}}});
  const result = await invoke(imageSearch, `/image-search?${new URLSearchParams({category: category.handle, after: 'category-cursor'})}`, mock);
  assert.equal(result.body.category, category.title);
  assert.deepEqual(result.body.pageInfo, pageInfo(true, 'category-next'));
  assert.deepEqual(mock.calls[0].variables, {country: 'US', language: 'EN', handle: category.handle, after: 'category-cursor'});
  assert.match(mock.calls[0].query, /collection\(handle: \$handle\)/);
  noindex(result.headers);
});

test('unknown category currently falls back to catalog; hostile-looking input remains a GraphQL variable', async () => {
  const after = '\") { shop { id } } #';
  const mock = harness({products: {nodes: [], pageInfo: pageInfo(false, null)}});
  const result = await invoke(imageSearch, `/image-search?${new URLSearchParams({category: 'https://example.com/internal', after})}`, mock);
  assert.equal(result.body.category, undefined);
  assert.equal(result.body.batchCursor, after);
  assert.equal(mock.calls[0].variables.handle, undefined);
  assert.equal(mock.calls[0].variables.after, after);
  assert.ok(!mock.calls[0].query.includes(after));
  assert.match(mock.calls[0].query, /query ImageCatalog/);
});

test('image search reports thrown query failures without exposing upstream diagnostics', async () => {
  const category = categories[0];
  for (const suffix of ['', `?category=${category.handle}`]) {
    const result = await invoke(imageSearch, `/image-search${suffix}`, harness(new Error('upstream private diagnostic')));
    assert.equal(result.body.error, true);
    assert.deepEqual(result.body.items, []);
    assert.equal(result.status, 200);
    assert.ok(!JSON.stringify(result.body).includes('upstream private diagnostic'));
    noindex(result.headers);
  }
});

test('current image loader treats a null collection as empty, not an explicit upstream failure', async () => {
  const result = await invoke(imageSearch, `/image-search?category=${categories[0].handle}`, harness({collection: null}));
  assert.deepEqual(result.body.items, []);
  assert.equal(result.body.error, undefined);
  assert.equal(result.body.pageInfo, undefined);
  noindex(result.headers);
});

test('route header exports retain their distinct policies: downloads private, image catalog noindex', () => {
  privateDownload(new Headers(downloadHeaders()));
  noindex(new Headers(imageHeaders()));
  // Public image candidates contain no uploaded image or per-device list.
  // Do not claim the image route currently has a private/no-store response.
  assert.equal(new Headers(imageHeaders()).get('Cache-Control'), null);
});

test('captured real queries and variables validate offline against installed official Storefront 2026-04 schema', async () => {
  const {SFAPI_VERSION} = await import('../node_modules/@shopify/hydrogen/node_modules/@shopify/hydrogen-react/dist/node-prod/storefront-api-constants.mjs');
  assert.equal(SFAPI_VERSION, '2026-04', 'review schema expectations explicitly when upgrading Hydrogen');
  const requests = [];
  for (const [loader, path] of [
    [downloads, '/downloads?handle=qa-case&after=next'],
    [imageSearch, '/image-search?after=next'],
    [imageSearch, `/image-search?category=${categories[0].handle}&after=next`],
  ]) {
    const mock = harness({product: null, products: {nodes: [], pageInfo: pageInfo(false, null)}});
    await invoke(loader, path, mock);
    requests.push(...mock.calls);
  }
  const operations = new Set();
  for (const {query, variables} of requests) {
    const document = parse(query);
    assert.deepEqual(validate(schema, document).map(({message}) => message), []);
    for (const definition of document.definitions.filter(({kind}) => kind === Kind.OPERATION_DEFINITION)) {
      assert.equal(definition.operation, 'query', 'no writes are issued');
      operations.add(definition.name.value);
      const coerced = getVariableValues(schema, definition.variableDefinitions, variables);
      assert.deepEqual(coerced.errors?.map(({message}) => message) || [], []);
    }
  }
  assert.deepEqual([...operations].sort(), ['DownloadImages', 'ImageCatalog', 'ImageCategory']);
});


test('a failed next-page read is not retried or returned as successful prior-page data', async () => {
  for (const [loader, path] of [
    [downloads, '/downloads?handle=qa-case&after=broken'],
    [imageSearch, '/image-search?after=broken'],
  ]) {
    const mock = harness(new Error('failed next page'));
    const result = await invoke(loader, path, mock);
    assert.equal(mock.calls.length, 1);
    assert.equal(mock.calls[0].variables.after, 'broken');
    assert.equal(loader === downloads ? result.body.unavailable : result.body.error, true);
    noindex(result.headers);
  }
});

test('current loaders rely on query throwing: a resolved GraphQL errors envelope is not flagged', async () => {
  // Characterization, not an endorsement: future explicit error handling should
  // change this expectation. Neither route exposes diagnostic text to the client.
  const diagnostic = 'upstream private diagnostic';
  for (const [loader, path, response] of [
    [downloads, '/downloads?handle=qa-case', {product: null}],
    [imageSearch, `/image-search?category=${categories[0].handle}`, {collection: null}],
  ]) {
    const result = await invoke(loader, path, harness({...response, errors: [{message: diagnostic}]}));
    assert.equal(result.body.error, undefined);
    assert.equal(result.body.unavailable, undefined);
    assert.ok(!JSON.stringify(result.body).includes(diagnostic));
  }
});
