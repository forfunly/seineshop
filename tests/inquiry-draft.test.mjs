import test from 'node:test';
import assert from 'node:assert/strict';
import {
  linkedVariant,
  readBulkProduct,
  selection,
  rowKey,
  propose,
  proposeCart,
  verify,
  readProduct,
} from '../scripts/inquiry-draft.mjs';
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

function line(index, quantity, id = 'cart-' + index) {
  return {id, quantity, merchandise: {...product.variants.nodes[index], product}};
}

function editRow(rows, id, fields) {
  const previous = rows.find((r) => r.cartLineId === id);
  const {cartLineId, ...editorFields} = previous;
  assert.equal(cartLineId, id);
  return propose(rows, [{...editorFields, ...fields}], rowKey(previous)).rows;
}

test('reimport after editing a cart line keeps 50, explicit standard copy makes 70 only once', () => {
  const cart = [line(0, 20), line(1, 30)];
  const initial = proposeCart([], cart).rows;
  const draft = editRow(initial, 'cart-0', {model: 'X', custom: 'Label', note: 'Blue'});
  const unchanged = proposeCart(draft, cart);
  assert.deepEqual(unchanged.rows, draft);
  assert.deepEqual(
    unchanged.entries.map((e) => e.canAddStandard),
    [true, false],
  );
  assert.equal(
    unchanged.rows.reduce((n, r) => n + r.quantity, 0),
    50,
  );
  const withCopy = proposeCart(draft, cart, new Set(['cart-0']));
  assert.equal(withCopy.entries[0].addStandard, true);
  assert.deepEqual(withCopy.rows, [...draft, row(20)]);
  assert.equal(
    withCopy.rows.reduce((n, r) => n + r.quantity, 0),
    70,
  );
  const repeated = proposeCart(withCopy.rows, cart, new Set(['cart-0']));
  assert.deepEqual(repeated.rows, withCopy.rows);
  assert.equal(repeated.entries[0].canAddStandard, false);
  assert.deepEqual(cart, [line(0, 20), line(1, 30)]);
});

test('cart diff lists each addition and change, cancellation keeps 55 and all custom fields', () => {
  const initial = proposeCart([], [line(0, 20), line(1, 30)]).rows;
  const customized = editRow(initial, 'cart-0', {custom: 'Label', model: 'X', note: 'Blue'});
  const draft = editRow(customized, 'cart-1', {quantity: 35});
  const before = structuredClone(draft);
  const cart = [line(0, 20), line(1, 30)];
  const proposal = proposeCart(draft, cart);
  assert.deepEqual(
    proposal.entries.map((e) => [e.previous.quantity, e.row.quantity]),
    [
      [20, 20],
      [35, 30],
    ],
  );
  assert.deepEqual(proposal.rows, customized);
  const other = {...product, id: 'q', handle: 'other', title: 'Other'};
  cart.push({
    id: 'cart-2',
    quantity: 5,
    merchandise: {...variant('c'), product: {...other, variants: {nodes: [variant('c')]}}},
  });
  const staged = proposeCart(draft, cart, new Set(['cart-0']));
  assert.equal(staged.entries[2].previous, undefined);
  assert.equal(staged.entries[2].row.sku, 'test-c');
  assert.equal(staged.entries[2].row.quantity, 5);
  assert.equal(
    staged.rows.reduce((n, r) => n + r.quantity, 0),
    75,
  );
  assert.deepEqual(draft, before);
  assert.equal(
    draft.reduce((n, r) => n + r.quantity, 0),
    55,
  );
});

test('editing the customized second line from 30 to 35 never imports 30 as a silent extra', () => {
  const cart = [line(0, 20), line(1, 30)];
  const draft = editRow(proposeCart([], cart).rows, 'cart-1', {quantity: 35, custom: 'Label'});
  const result = proposeCart(draft, cart);
  assert.equal(result.entries[1].previous.quantity, 35);
  assert.equal(result.entries[1].row.quantity, 30);
  assert.equal(result.entries[1].row.custom, 'Label');
  assert.equal(result.entries[1].canAddStandard, true);
  assert.equal(result.rows.length, 2);
  assert.deepEqual(
    draft.map((r) => r.quantity),
    [20, 35],
  );
});

test('source survives repeat edits, direct selection, unknown quantity and cart reordering', () => {
  const cart = [line(0, 20), line(1, 30)];
  let rows = proposeCart([], cart).rows;
  rows = propose(rows, [row(20, {note: 'Keep'})]).rows;
  rows = editRow(rows, 'cart-0', {model: 'X'});
  rows = editRow(rows, 'cart-0', {quantity: null, custom: 'Label'});
  const proposal = proposeCart(rows, [line(1, 30), line(0, 25)]);
  assert.equal(proposal.entries[1].previous.quantity, null);
  assert.deepEqual(proposal.entries[1].row, {
    ...row(25, {model: 'X', custom: 'Label', note: 'Keep'}),
    cartLineId: 'cart-0',
  });
  assert.equal(rows.find((r) => r.cartLineId === 'cart-0').quantity, null);
  assert.throws(() => proposeCart(rows, [line(1, 20, 'cart-0')]));
  assert.throws(() => proposeCart(rows, [cart[0], cart[0]]));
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
  assert.deepEqual(result.rows, [edit, rows[1]]);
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

test('a link selects only its unique, available variant and never defaults on a mismatch', () => {
  const select = (query) => linkedVariant(product, new URLSearchParams(query));
  assert.equal(select('utm_source=test').id, 'a');
  assert.equal(select('Option=b&utm_source=test').id, 'b');
  assert.equal(select('variant=b').id, 'b');
  for (const query of ['Option=Gone', 'Option=a&Option=b', 'variant=a&Option=b', 'Option=', 'Size=b'])
    assert.equal(select(query), null);
  const ambiguous = structuredClone(product);
  ambiguous.variants.nodes[0].selectedOptions[0].value = 'b';
  assert.equal(linkedVariant(ambiguous, new URLSearchParams('Option=b')), null);
  const sold = structuredClone(product);
  sold.variants.nodes[1].availableForSale = false;
  assert.equal(linkedVariant(sold, new URLSearchParams('Option=b')), null);
});

test('bulk resolves item 51 before prefilling, blocking missing, changed, or sold selections', async () => {
  const nodes = Array.from({length: 51}, (_, i) => variant(String(i + 1)));
  const original = {...product, variants: {nodes}};
  const read = (last) => async (url) => {
    const first = !url.includes('after=next');
    return Response.json({
      product: {
        ...product,
        variants: {
          nodes: first ? nodes.slice(0, 50) : last,
          pageInfo: {hasNextPage: first, endCursor: 'next'},
        },
      },
    });
  };
  const result = await readBulkProduct(original, '51', undefined, read([nodes[50]]));
  assert.equal(result.variants.nodes[50].id, '51');
  assert.equal(result.variants.pageInfo.hasNextPage, false);
  for (const last of [[], [{...nodes[50], availableForSale: false}], [{...nodes[50], sku: 'changed'}]])
    await assert.rejects(readBulkProduct(original, '51', undefined, read(last)), /重新选择/);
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
  const script = await (await fetch(base + '/preview.js')).text();
  assert.match(script, /pdp-bulk-dialog/);
  assert.doesNotMatch(script, /checkout-diagnostics|shipping-quote|pdp-shipping-entry|gaClientId/);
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
