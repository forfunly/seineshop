import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {buildClientSchema, parse, validate} from 'graphql';
import {publishedNavigationSeries} from '../app/data/collection-navigation.js';
import {
  ENDPOINT, API_VERSION, PARENTS, createReader, readCollection,
  auditParentMembers, summarizeMembership, runCli,
} from '../scripts/audit-parent-collection-members.mjs';

const id = (n) => `gid://shopify/Product/${n}`;
const product = (n) => ({id: id(n), handle: `product-${n}`, title: `Product ${n}`});
const permissions = () => ({value: {categoryGroup: 'access_denied', compatibleModels: 'access_denied'}});
function page(handle, numbers, {next = false, cursor = 'end', ...extra} = {}) {
  return {data: {collection: {id: `gid://shopify/Collection/${handle}`, handle, title: handle,
    products: {nodes: numbers.map(product), pageInfo: {hasNextPage: next, endCursor: cursor}}, ...extra}}};
}
const response = (value) => ({ok: true, json: async () => value});

test('complete cursor traversal preserves lightweight products and denied evidence', async () => {
  const requests = [];
  const result = await readCollection(async (query, variables) => {
    requests.push({query, variables});
    return variables.after ? page('iphone-18', [3], {cursor: 'end-2'}) : page('iphone-18', [1, 2], {next: true, cursor: 'opaque-1'});
  }, 'iphone-18', permissions());
  assert.equal(result.complete, true);
  assert.equal(result.pages, 2);
  assert.equal(result.observedCount, 3);
  assert.deepEqual(requests.map(({variables}) => variables.after), [null, 'opaque-1']);
  assert.deepEqual(result.products[0].evidence.categoryGroup, {status: 'access_denied'});
  assert.ok(requests.every(({query}) => !/variants|search\s*\(/.test(query)));
});

test('union, pairwise/all intersections and duplicate memberships use Product.id', () => {
  const collection = (handle, numbers) => ({handle, complete: true, publicState: 'readable', products: numbers.map(product)});
  const series = [collection('a', [1, 2]), collection('b', [2, 3]), collection('c', [2, 4])];
  const result = summarizeMembership(series, [collection('parent', [2, 5])]);
  assert.equal(result.unionCount, 4);
  assert.deepEqual(result.union.find((p) => p.id === id(2)).series, ['a', 'b', 'c']);
  assert.equal(result.duplicateMembershipCount, 2);
  assert.deepEqual(result.duplicateMemberships, [{id: id(2), series: ['a', 'b', 'c']}]);
  assert.deepEqual(result.allIntersection, [id(2)]);
  assert.ok(result.pairwise.every((pair) => pair.ids.length === 1 && pair.ids[0] === id(2)));
  assert.deepEqual(result.parentComparisons[0], {handle: 'parent', comparable: true,
    intersection: [id(2)], seriesUnionOnly: [id(1), id(3), id(4)], parentOnly: [id(5)]});
});

test('missing required live series fails, missing public parent is not a backend absence claim', async () => {
  const read = async () => ({data: {collection: null}});
  const series = await readCollection(read, 'iphone-18', permissions());
  assert.equal(series.complete, false);
  assert.match(series.error, /Required live series/);
  const parent = await readCollection(read, PARENTS[0], permissions(), {required: false});
  assert.equal(parent.complete, true);
  assert.equal(parent.publicState, 'not_publicly_readable');
  const summary = summarizeMembership([series], [parent]);
  assert.equal(summary.validForCompleteScope, false);
  assert.equal(summary.parentComparisons[0].comparable, false);
});

for (const [name, pages] of [
  ['missing cursor', [page('series', [1], {next: true, cursor: null})]],
  ['empty advancing page', [page('series', [], {next: true})]],
  ['unexpected empty terminal page', [page('series', [1], {next: true}), page('series', [])]],
  ['cursor loop', [page('series', [1], {next: true, cursor: 'x'}), page('series', [2], {next: true, cursor: 'x'})]],
  ['longer cursor cycle', [page('series', [1], {next: true, cursor: 'x'}), page('series', [2], {next: true, cursor: 'y'}), page('series', [3], {next: true, cursor: 'x'})]],
  ['repeated page with new cursor', [page('series', [1], {next: true, cursor: 'x'}), page('series', [1], {cursor: 'y'})]],
  ['duplicate within page', [page('series', [1, 1])]],
  ['disappearing collection', [page('series', [1], {next: true}), {data: {collection: null}}]],
  ['wrong collection', [page('wrong', [1])]],
  ['malformed node', [page('series', [1], {extra: undefined, products: {nodes: [{}], pageInfo: {hasNextPage: false, endCursor: 'x'}}})]],
  ['GraphQL error', [{errors: [{extensions: {code: 'THROTTLED'}}]}]],
]) {
  test(`${name} is explicitly incomplete, never silently truncated`, async () => {
    let calls = 0;
    const result = await readCollection(async () => {
      assert.ok(calls < pages.length, 'must terminate before another request');
      return pages[calls++];
    }, 'series', permissions());
    assert.equal(result.complete, false);
    assert.ok(result.error);
    assert.equal(calls, pages.length);
  });
}

function mockStore({missing, denied = true, fail = false, brokenCursor = false} = {}) {
  const requests = [];
  const handles = publishedNavigationSeries().map(({handle}) => handle);
  const fetchImpl = async (endpoint, init) => {
    const body = JSON.parse(init.body);
    requests.push({endpoint, init, body});
    if (fail) throw new Error('Public API unavailable');
    if (body.query.includes('ParentMemberEvidenceProbe')) {
      return response({data: {node: {id: body.variables.id, categoryGroup: null, compatibleModels: {value: '["iPhone 18"]'}}},
        ...(denied ? {errors: [{extensions: {code: 'ACCESS_DENIED'}, path: ['node', 'categoryGroup']}]} : {})});
    }
    const {handle, after} = body.variables;
    if (handle === missing || PARENTS.includes(handle)) return response({data: {collection: null}});
    const n = handles.indexOf(handle) + 1;
    const value = after ? page(handle, [n + 10], {cursor: `end-${handle}`}) : page(handle, [1, n + 20], {next: true, cursor: brokenCursor ? null : `next-${handle}`});
    if (body.query.includes('compatibleModels:')) {
      for (const node of value.data.collection.products.nodes) {
        node.compatibleModels = {value: '["iPhone 18"]'};
        node.categoryGroup = null;
      }
    }
    return response(value);
  };
  return {fetchImpl, requests, handles};
}

test('full audit follows every actual live navigation series, records permissions and never writes APIs', async () => {
  const mock = mockStore();
  const report = await auditParentMembers({fetchImpl: mock.fetchImpl});
  assert.equal(report.complete, true);
  assert.equal(report.source.apiVersion, API_VERSION);
  assert.equal(report.source.authentication, 'tokenless');
  assert.equal(report.source.automaticRetries, false);
  assert.equal(report.scope.membershipReviewed, false);
  assert.match(report.scope.claim, /NOT all Apple/);
  assert.deepEqual(report.series.map(({handle}) => handle), mock.handles);
  assert.equal(mock.handles.length, publishedNavigationSeries().length);
  assert.ok(report.series.every((c) => c.observedCount === 3 && c.pages === 2));
  assert.equal(report.summary.unionCount, 1 + mock.handles.length * 2);
  assert.equal(report.summary.duplicateMembershipCount, mock.handles.length - 1);
  assert.ok(report.parents.every((p) => p.publicState === 'not_publicly_readable'));
  assert.equal(report.evidencePermissions.categoryGroup, 'access_denied');
  assert.deepEqual(report.series[0].products[0].evidence.compatibleModels, {status: 'returned', value: '["iPhone 18"]'});
  for (const {endpoint, init, body} of mock.requests) {
    assert.equal(endpoint, ENDPOINT);
    assert.equal(init.method, 'POST');
    assert.equal(init.redirect, 'error');
    assert.equal(init.credentials, 'omit');
    assert.deepEqual(Object.keys(init.headers).sort(), ['Content-Type', 'User-Agent']);
    const operations = parse(body.query).definitions.filter((d) => d.kind === 'OperationDefinition');
    assert.ok(operations.length && operations.every((op) => op.operation === 'query'));
    assert.doesNotMatch(body.query, /variants|search\s*\(|source_snapshot|source_url/);
  }
});

test('readable null evidence is not conflated with denied access', async () => {
  const report = await auditParentMembers({fetchImpl: mockStore({denied: false}).fetchImpl});
  assert.equal(report.complete, true);
  assert.deepEqual(report.series[0].products[0].evidence.categoryGroup, {status: 'no_value_returned'});
});

test('publicly readable parents are fully paginated before computing differences', async () => {
  const mock = mockStore();
  const report = await auditParentMembers({fetchImpl: async (endpoint, init) => {
    const {variables} = JSON.parse(init.body);
    if (!PARENTS.includes(variables.handle)) return mock.fetchImpl(endpoint, init);
    const value = variables.after ? page(variables.handle, [99], {cursor: 'parent-end'}) : page(variables.handle, [1], {next: true, cursor: 'parent-next'});
    for (const node of value.data.collection.products.nodes) node.compatibleModels = null;
    return response(value);
  }});
  assert.equal(report.complete, true);
  assert.ok(report.parents.every((p) => p.pages === 2 && p.observedCount === 2));
  assert.ok(report.summary.parentComparisons.every((p) => p.comparable && p.seriesUnionOnly.length === publishedNavigationSeries().length * 2));
  assert.deepEqual(report.summary.parentComparisons[0].parentOnly, [id(99)]);
  assert.deepEqual(report.summary.parentComparisons[0].intersection, [id(1)]);
});

test('all emitted queries validate against installed official Storefront schema', async () => {
  const schema = buildClientSchema(JSON.parse(await readFile(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8')));
  const mock = mockStore({denied: false});
  await auditParentMembers({fetchImpl: mock.fetchImpl});
  for (const query of new Set(mock.requests.map(({body}) => body.query))) {
    assert.deepEqual(validate(schema, parse(query)).map(({message}) => message), []);
  }
});

test('reader rejects mutations before any network request', async () => {
  let calls = 0;
  const read = createReader({fetchImpl: async () => {calls++;}});
  await assert.rejects(read('mutation { cartCreate { cart { id } } }', {}), /refuses mutations/);
  await assert.rejects(read('query { shop { name } } mutation { cartCreate { cart { id } } }', {}), /refuses mutations/);
  assert.equal(calls, 0);
});

test('direct CLI rejects unsupported output flag with a nonzero process exit', () => {
  const result = spawnSync(process.execPath, ['scripts/audit-parent-collection-members.mjs', '--output', 'public/report.json'], {cwd: new URL('../', import.meta.url), encoding: 'utf8'});
  assert.equal(result.status, 1);
  assert.match(result.stderr, /INCOMPLETE: Usage/);
});

test('unexpected evidence errors fail instead of downgrading them to missing fields', async () => {
  const result = await readCollection(async (query) => query.includes('EvidenceProbe')
    ? {errors: [{extensions: {code: 'THROTTLED'}}]}
    : page('series', [1]), 'series', {value: null});
  assert.equal(result.complete, false);
  assert.match(result.error, /Unexpected error/);
});

test('CLI returns nonzero and preserves incomplete report on missing series / API outage / broken pagination', async () => {
  for (const options of [{missing: publishedNavigationSeries()[0].handle}, {fail: true}, {brokenCursor: true}]) {
    const mock = mockStore(options);
    let saved, output = '';
    const code = await runCli([], {fetchImpl: mock.fetchImpl, writeReport: async (report) => {saved = report; return '.cache/mock.json';}, stdout: {write: (chunk) => {output += chunk;}}});
    assert.equal(code, 1);
    assert.equal(saved.complete, false);
    assert.ok(saved.series.some((series) => !series.complete && series.error));
    assert.equal(JSON.parse(output).complete, false);
    assert.equal(saved.summary.validForCompleteScope, false);
    if (options.fail) assert.equal(mock.requests.length, publishedNavigationSeries().length + PARENTS.length, 'one request per handle, no automatic retries');
  }
});

test('HTTP failures and invalid JSON are not retried', async () => {
  for (const fetchImpl of [async () => ({ok: false, status: 503}), async () => ({ok: true, json: async () => {throw new Error('Invalid JSON');}})]) {
    let calls = 0;
    const read = createReader({fetchImpl: (...args) => {calls++; return fetchImpl(...args);}});
    await assert.rejects(read('query { shop { name } }', {}));
    assert.equal(calls, 1);
  }
});

test('endpoint / CLI rejects arbitrary URLs, credentials, redirects destinations and output paths before fetch', async () => {
  let calls = 0;
  const fetchImpl = async () => {calls++; throw new Error('must not run');};
  for (const endpoint of ['http://127.0.0.1/admin', ENDPOINT + '?x=1', ENDPOINT + '#x', ENDPOINT.replace('https://', 'https://user:secret@'), ENDPOINT.replace('2026-04', '2025-01')]) {
    assert.throws(() => createReader({endpoint, fetchImpl}), /Only the fixed/);
    await assert.rejects(runCli(['--endpoint', endpoint], {fetchImpl}));
  }
  await assert.rejects(runCli(['--output', 'app/public/report.json'], {fetchImpl}), /Usage/);
  assert.equal(calls, 0);
});

test('partial source scope cannot produce authoritative parent differences', () => {
  const summary = summarizeMembership([{handle: 'series', complete: false, products: [product(1)]}], [{handle: 'parent', complete: true, publicState: 'readable', products: [product(2)]}]);
  assert.equal(summary.validForCompleteScope, false);
  assert.deepEqual(summary.parentComparisons, [{handle: 'parent', comparable: false}]);
});
