import test from 'node:test';
import assert from 'node:assert/strict';
import {selection, rowKey, propose, verify, readProduct} from '../scripts/inquiry-draft.mjs';
import {productEndpoint, startPreview} from '../scripts/inquiry-preview.mjs';

const variant = (id) => ({
  id,
  sku: 'test-' + id,
  title: id,
  availableForSale: true,
  selectedOptions: [{name: 'Option', value: id}],
  quantityRule: {minimum: 1, increment: 1, maximum: 100},
});
const product = {id: 'p', handle: 'test', title: 'Test', variants: {nodes: [variant('a'), variant('b')]}};
const row = (quantity, fields, index = 0) =>
  selection(product, product.variants.nodes[index], quantity, fields);

test('product, variant, model and custom request are independent dimensions', () => {
  const line = row(10);
  const batch = [
    line,
    row(10, {}, 1),
    row(10, {custom: 'Print'}),
    row(10, {model: 'X'}),
    row(null, {model: 'Y'}),
    {...line, productId: 'other'},
  ];
  assert.equal(new Set(batch.map(rowKey)).size, 6);
  assert.deepEqual(propose([], batch).rows, batch);
  assert.equal(rowKey(row(30, {model: ' X '})), rowKey(batch[3]));
});

test('copy is atomic, idempotent and keeps per-row notes without touching cart or siblings', () => {
  const cart = [row(30), row(20, {}, 1)];
  const original = structuredClone(cart);
  const draft = [row(35, {note: 'Label'}), row(null, {custom: 'Print'})];
  const proposed = propose(draft, cart);
  assert.deepEqual(proposed.changes, [{previous: draft[0], row: row(30, {note: 'Label'})}]);
  assert.deepEqual(draft, [row(35, {note: 'Label'}), row(null, {custom: 'Print'})]);
  assert.deepEqual(cart, original);
  assert.deepEqual(proposed.rows, [row(30, {note: 'Label'}), draft[1], cart[1]]);
  assert.deepEqual(propose(proposed.rows, cart), {changes: [], rows: proposed.rows});
});

test('explicitly unknown stays null, including on replacement and reimport', () => {
  const draft = [row(12), row(null, {}, 1)];
  const next = propose(draft, [row(null), row(15, {}, 1)]);
  assert.equal(next.changes.length, 2);
  assert.deepEqual(
    next.rows.map((r) => r.quantity),
    [null, 15],
  );
  for (const value of ['', 0, -1, 1.5, '1e2', 101, undefined]) assert.throws(() => row(value));
});

test('editing a key preserves other versions and never overwrites a sibling', () => {
  const rows = [row(30), row(20, {}, 1)];
  const edit = row(35, {custom: 'Print'});
  const result = propose(rows, [edit], rowKey(rows[0]));
  assert.equal(result.changes.length, 1);
  assert.deepEqual(result.rows, [rows[1], edit]);
  assert.throws(() => propose(rows, [rows[0]], rowKey(rows[1])));
  assert.throws(() => propose(rows, [edit], 'gone'));
  assert.throws(() => propose(rows, [edit, edit]));
  assert.throws(() => propose(rows, [{...rows[0], sku: 'reassigned'}]));
  assert.equal(propose(rows, [row(30, {note: 'New'})]).changes.length, 1);
});

test('fresh read per product, no cached success across checks', async () => {
  let calls = 0;
  const read = async () => {
    calls++;
    return product;
  };
  const rows = [row(4), row(null, {}, 1)];
  await verify(rows, read);
  await verify(rows, read);
  assert.equal(calls, 2);
  await assert.rejects(
    verify(rows, async () => {
      throw new Error('offline');
    }),
  );
});

test('unavailable, removed, reassigned and changed variants block review without losing input', async () => {
  const rows = [row(null, {custom: 'Local request'}), row(20, {}, 1)];
  const before = structuredClone(rows);
  for (const patch of [
    {availableForSale: false},
    {id: 'c'},
    {sku: 'other'},
    {title: 'Other'},
    {selectedOptions: [{name: 'Option', value: 'Other'}]},
  ]) {
    const changed = structuredClone(product);
    Object.assign(changed.variants.nodes[0], patch);
    await assert.rejects(verify(rows, async () => changed));
  }
  const changed = structuredClone(product);
  changed.variants.nodes[1].quantityRule.maximum = 10;
  await assert.rejects(verify(rows, async () => changed));
  await assert.rejects(verify(rows, async () => ({...product, id: 'other'})));
  assert.deepEqual(rows, before);
});

test('paginate to completion and reject looping, broken or incomplete connections', async () => {
  const response = (id, hasNextPage) =>
    Response.json({
      product: {
        ...product,
        variants: {nodes: [variant(id)], pageInfo: {hasNextPage, endCursor: 'cursor&next'}},
      },
    });
  const result = await readProduct('test', async (url) =>
    url.includes('after=cursor%26next') ? response('b', false) : response('a', true),
  );
  assert.deepEqual(result.variants.nodes, product.variants.nodes);
  await assert.rejects(readProduct('test', async () => response('a', true)));
  await assert.rejects(readProduct('test', async () => response('a', undefined)));
  await assert.rejects(readProduct('test', async () => new Response(null, {status: 503})));
});

test('only the two public product GET destinations are constructed', () => {
  assert.equal(
    productEndpoint('/api/product-variants?handle=test&private=ignored'),
    'https://www.seineshop.com/api/product-variants?handle=test',
  );
  assert.equal(
    productEndpoint('/api/collection-preview/test'),
    'https://www.seineshop.com/api/collection-preview/test',
  );
  for (const path of [
    '/cart',
    '/checkout',
    '/api/inquiry',
    '/api/product-variants?handle=../cart',
    '/api/collection-preview/a%2fb',
    '/api/product-variants?handle=https://example.com',
  ])
    assert.equal(productEndpoint(path), null);
});

test('local preview rejects writes, unrelated paths and foreign hosts', async (t) => {
  const server = await startPreview();
  t.after(() => server.close());
  const {address, port} = server.address();
  assert.equal(address, '127.0.0.1');
  const base = 'http://' + address + ':' + port;
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('Content-Security-Policy'), /form-action 'none'/);
  assert.match(page.headers.get('X-Robots-Tag'), /noindex/);
  for (const path of ['/cart', '/checkout', '/api/inquiry']) {
    assert.equal((await fetch(base + path)).status, 404);
    assert.equal((await fetch(base + path, {method: 'POST'})).status, 405);
  }
  assert.equal((await fetch(base + '/api/product-variants?handle=test', {method: 'POST'})).status, 405);
  const {get} = await import('node:http');
  const status = await new Promise((resolve, reject) => {
    get(base, {headers: {Host: 'example.com'}}, (res) => {
      res.resume();
      resolve(res.statusCode);
    }).on('error', reject);
  });
  assert.equal(status, 403);
});
