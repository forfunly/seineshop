import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {CartForm} from '@shopify/hydrogen';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, UNSAFE_LocationContext} from 'react-router';
import {buildClientSchema, parse, validate} from 'graphql';

const symbol = Symbol.for('cart-quantity-test');
const previous = globalThis[symbol];
const runtime = {fetcher: {state: 'idle', data: undefined, submit() {}}};
globalThis[symbol] = runtime;
const output = new URL('../.cache/cart-quantity-test.mjs', import.meta.url);
await build({
  stdin: {contents: `export {CartLineItem, CartLineQuantity} from './app/components/CartLineItem.jsx'; export {Aside} from './app/components/Aside.jsx'; export {action} from './app/routes/cart.jsx'; export {CART_QUERY_FRAGMENT} from './app/lib/fragments.js';`, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  plugins: [{name: 'quantity-boundaries', setup(builder) {
    builder.onLoad({filter: /\/CartLineItem\.jsx$/}, async ({path}) => ({loader: 'jsx', contents: `${await readFile(path, 'utf8')}\nexport {CartLineQuantity};`}));
    builder.onResolve({filter: /^react-router$/}, ({path, importer}) => importer.replaceAll('\\', '/').endsWith('/CartLineItem.jsx') ? {path, namespace: 'quantity-router'} : undefined);
    builder.onLoad({filter: /.*/, namespace: 'quantity-router'}, () => ({loader: 'js', contents: `export {Link} from 'react-router'; export const useFetcher = () => globalThis[Symbol.for('cart-quantity-test')].fetcher;`, resolveDir: fileURLToPath(new URL('..', import.meta.url))}));
  }}],
});
const {CartLineItem, CartLineQuantity, Aside, action, CART_QUERY_FRAGMENT} = await import(output.href);
const lineId = 'gid://shopify/CartLine/11111111-aaaa-bbbb-cccc-222222222222?cart=qa-cart';
const messages = JSON.parse(await readFile(new URL('../app/locales/messages.json', import.meta.url), 'utf8'));
const checkLabel = (prefix) => prefix === '/jp' ? messages['Check your cart'].ja : prefix === '/de' ? messages['Check your cart'].de : 'Check your cart';
function line(quantity = 2, rule = {minimum: 1, increment: 1, maximum: null}) {
  return {id: lineId, quantity, cost: {totalAmount: {amount: '6.16', currencyCode: 'USD'}}, merchandise: {
    id: 'gid://shopify/ProductVariant/1', quantityRule: rule, product: {handle: 'qa-case', title: 'QA Case'},
    selectedOptions: [{name: 'Color', value: 'Black'}, {name: 'Size', value: 'A & B'}],
  }};
}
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
function harness(initialLine = line(), prefix = '') {
  const states = [], refs = [], effects = [];
  let dirty = false, tree, props = {line: initialLine, layout: 'page'};
  const submissions = [];
  runtime.fetcher = {state: 'idle', data: undefined, submit(form, options) {submissions.push({form, options});}};
  function render() {
    let s = 0, r = 0, e = 0;
    const pending = [];
    const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
    const old = dispatcher.current;
    dispatcher.current = {
      useState(initial) {const index = s++; if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
        return [states[index], (value) => {const next = typeof value === 'function' ? value(states[index]) : value; if (!Object.is(next, states[index])) {states[index] = next; dirty = true;}}];},
      useRef(initial) {const index = r++; return refs[index] ||= {current: initial};},
      useId: () => 'qa-quantity',
      useEffect(callback, deps) {const index = e++; const old = effects[index]; if (!old || deps.some((value, i) => !Object.is(value, old.deps[i]))) pending.push(() => {old?.cleanup?.(); effects[index] = {deps, cleanup: callback()};});},
      useContext: (context) => context === UNSAFE_LocationContext ? {location: {pathname: `${prefix}/cart`}} : {close() {}},
    };
    try {tree = CartLineQuantity(props);} finally {dispatcher.current = old;}
    pending.forEach((callback) => callback());
    return tree;
  }
  function settle() {for (let i = 0; i < 15; i++) {dirty = false; render(); if (!dirty) return tree;} assert.fail('quantity effects did not settle');}
  const input = () => nodes(tree).find((node) => node.type === 'input' && node.props.type !== 'hidden');
  return {get tree() {return tree;}, submissions, settle, input,
    change(value) {assert.ok(input(), 'quantity must be an editable native input'); input().props.onChange({currentTarget: {value}, target: {value}}); settle();},
    enter(value) {let prevented = 0; input().props.onKeyDown({key: 'Enter', currentTarget: {value}, preventDefault() {prevented++;}}); assert.equal(prevented, 1);},
    blur(value) {input().props.onBlur({currentTarget: {value}});},
    busy() {runtime.fetcher.state = 'submitting'; settle();},
    reply(data) {runtime.fetcher.state = 'idle'; runtime.fetcher.data = data; settle();},
    setLine(next) {props = {...props, line: next}; settle();},
    setLayout(layout) {props = {...props, layout}; settle();},
  };
}
function submitted(ui, index = 0) {
  const {form, options} = ui.submissions[index];
  assert.equal(options.method.toLowerCase(), 'post');
  return CartForm.getFormInput(form);
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: Enter then blur submits once using the real CartForm protocol and locale`, () => {
    const ui = harness(line(), prefix); ui.settle(); ui.change('4');
    ui.enter('4'); ui.blur('4'); ui.enter('4');
    assert.equal(ui.submissions.length, 1, 'immediate duplicate events are locked even before fetcher updates');
    assert.equal(ui.submissions[0].options.action, `${prefix}/cart`);
    assert.deepEqual(submitted(ui), {action: CartForm.ACTIONS.LinesUpdate, inputs: {lines: [{id: lineId, quantity: 4}]}});
    ui.busy(); ui.reply({cart: {lines: {nodes: [line(4)]}}});
    ui.blur('4'); assert.equal(ui.submissions.length, 1, 'confirmed value does not resubmit before parent revalidation');
    ui.setLine(line(4));
    assert.equal(ui.input().props.value, '4');
  });
}

test('blur submits one valid change; invalid, zero, unchanged and optimistic values never write', () => {
  for (const value of ['', '0', '-1', '1.5', '1e2', '10000', 'abc', '2']) {
    const ui = harness(); ui.settle(); ui.change(value); ui.blur(value);
    assert.equal(ui.submissions.length, 0, value);
  }
  const optimistic = harness({...line(), isOptimistic: true}); optimistic.settle();
  assert.equal(optimistic.input().props.disabled, true);
  optimistic.change('3'); optimistic.blur('3'); assert.equal(optimistic.submissions.length, 0);
  const ui = harness(); ui.settle(); ui.change('3'); ui.blur('3'); assert.equal(ui.submissions.length, 1);
});

test('real quantity minimum, increment and maximum constrain input and both step buttons', () => {
  const rule = {minimum: 4, increment: 2, maximum: 8};
  const ui = harness(line(4, rule)); ui.settle();
  assert.equal(ui.input().props.inputMode, 'numeric');
  assert.equal(ui.input().props.min, 4); assert.equal(ui.input().props.max, 8); assert.equal(ui.input().props.step, 2);
  const minus = nodes(ui.tree).find((node) => node.props?.name === 'decrease-quantity');
  assert.equal(minus.props.disabled, true);
  for (const value of ['2', '5', '10']) {ui.change(value); ui.blur(value); assert.equal(ui.submissions.length, 0);}
  ui.change('6'); ui.enter('6'); assert.equal(submitted(ui).inputs.lines[0].quantity, 6);
  const maximum = harness(line(8, rule)); maximum.settle();
  assert.equal(nodes(maximum.tree).find((node) => node.props?.name === 'increase-quantity').props.disabled, true);
  const plus = harness(line(4, rule)); plus.settle();
  nodes(plus.tree).find((node) => node.props?.name === 'increase-quantity').props.onClick({preventDefault() {}});
  assert.equal(submitted(plus).inputs.lines[0].quantity, 6);
});

test('drawer keeps its read-only quantity and CartForm controls while respecting authoritative step boundaries', () => {
  const ui = harness(line(4, {minimum: 4, increment: 2, maximum: 8})); ui.setLayout('aside');
  assert.equal(ui.input(), undefined);
  const forms = nodes(ui.tree).filter((node) => node.props?.lines);
  assert.equal(forms[0].props.lines[0].quantity, 4);
  assert.equal(forms[1].props.lines[0].quantity, 6);
  assert.equal(nodes(ui.tree).find((node) => node.props?.name === 'decrease-quantity').props.disabled, true);
  ui.setLine(line(8, {minimum: 4, increment: 2, maximum: 8}));
  assert.equal(nodes(ui.tree).find((node) => node.props?.name === 'increase-quantity').props.disabled, true);
  ui.busy();
  assert.equal(nodes(ui.tree).find((node) => node.props?.name === 'decrease-quantity').props.disabled, true);
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: drawer displays server rejection and an explicit localized check-cart recovery`, () => {
    for (const response of [{errors: [{message: 'private rejection'}]}, {warnings: [{message: 'adjusted'}]}, {uncertain: true}]) {
      const ui = harness(line(), prefix); ui.setLayout('aside'); ui.busy(); ui.reply(response);
      assert.ok(nodes(ui.tree).some((node) => node.props?.role === 'alert'));
      assert.equal(nodes(ui.tree).find((node) => node.type === 'a').props.href, `${prefix}/cart`);
      assert.equal(text(nodes(ui.tree).find((node) => node.type === 'a')), checkLabel(prefix));
      assert.equal(nodes(ui.tree).find((node) => node.props?.name === 'increase-quantity').props.disabled, true);
      assert.ok(!text(ui.tree).includes('private rejection'));
      assert.equal(ui.submissions.length, 0, 'never automatically retry a drawer mutation');
    }
  });
}

test('rapid changes and uncertain/failed responses retain check-cart feedback without automatic retries', () => {
  for (const response of [{warnings: [{message: 'adjusted'}], cart: {lines: {nodes: [line(3)]}}}, {errors: [{message: 'upstream failed'}]}, {uncertain: true}, {}, {cart: {lines: {nodes: [line(2)]}}}]) {
    const ui = harness(); ui.settle(); ui.change('3'); ui.enter('3'); ui.change('4'); ui.blur('4');
    assert.equal(ui.submissions.length, 1);
    ui.busy(); assert.equal(ui.input().props.disabled, true);
    ui.reply(response);
    assert.ok(nodes(ui.tree).some((node) => node.props?.role === 'alert'));
    assert.ok(text(ui.tree).includes('Check your cart'));
    ui.blur('4'); ui.settle(); assert.equal(ui.submissions.length, 1);
    ui.setLine(line(3));
    assert.ok(nodes(ui.tree).some((node) => node.props?.role === 'alert'), 'a prop update alone must not erase uncertain feedback');
  }
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: failed update offers a native reload to check the real cart, not a retry mutation`, () => {
    const ui = harness(line(), prefix); ui.settle(); ui.change('3'); ui.enter('3'); ui.busy();
    ui.reply({uncertain: true});
    const link = nodes(ui.tree).find((node) => node.type === 'a');
    assert.ok(link, 'uncertain state must have an explicit recovery path');
    assert.equal(link.props.href, `${prefix}/cart`);
    assert.equal(text(link), checkLabel(prefix));
    assert.equal(link.props.onClick, undefined, 'native document navigation re-reads the cart');
    assert.equal(ui.submissions.length, 1);
    assert.equal(ui.input().props.disabled, true, 'do not silently retry before checking');
  });
}

test('retained data cannot confirm a new request; success unlocks controls and acknowledges before props catch up', () => {
  const ui = harness(); ui.settle();
  runtime.fetcher.data = {cart: {lines: {nodes: [line(3)]}}}; ui.settle();
  ui.change('3'); ui.enter('3'); ui.settle();
  assert.equal(ui.input().props.disabled, true);
  assert.ok(nodes(ui.tree).some((node) => node.props?.role === 'status'));
  ui.busy(); ui.reply({cart: {lines: {nodes: [line(3)]}}});
  assert.equal(ui.input().props.disabled, false);
  assert.ok(!nodes(ui.tree).some((node) => node.props?.role === 'status'));
  ui.blur('3'); assert.equal(ui.submissions.length, 1);
  nodes(ui.tree).find((node) => node.props?.name === 'increase-quantity').props.onClick();
  assert.equal(submitted(ui, 1).inputs.lines[0].quantity, 4);
});

test('a rejected asynchronous submission exposes check-cart recovery without an automatic retry', async () => {
  const ui = harness(); ui.settle();
  runtime.fetcher.submit = () => Promise.reject(new Error('private network diagnostic'));
  ui.change('3'); ui.enter('3');
  await new Promise((resolve) => setImmediate(resolve)); ui.settle();
  assert.ok(nodes(ui.tree).some((node) => node.type === 'a' && node.props.href === '/cart'));
  assert.ok(!text(ui.tree).includes('private network diagnostic'));
  assert.equal(ui.input().props.disabled, true);
});

test('mouse blur followed by the already-captured plus click submits only the draft and then unlocks', () => {
  const ui = harness(); ui.settle(); ui.change('4');
  const plus = nodes(ui.tree).find((node) => node.props?.name === 'increase-quantity');
  ui.blur('4'); plus.props.onClick();
  assert.equal(ui.submissions.length, 1, 'a click racing the blur cannot submit a second quantity');
  assert.equal(submitted(ui).inputs.lines[0].quantity, 4);
  ui.busy(); ui.reply({cart: {lines: {nodes: [line(4)]}}});
  assert.equal(ui.input().props.disabled, false);
  nodes(ui.tree).find((node) => node.props?.name === 'increase-quantity').props.onClick();
  assert.equal(submitted(ui, 1).inputs.lines[0].quantity, 5);
});

test('quantity rule aligns minimum to a valid increment and caps a larger maximum at 9999', () => {
  const ui = harness(line(4, {minimum: 3, increment: 2, maximum: 20000})); ui.settle();
  assert.equal(ui.input().props.min, 4); assert.equal(ui.input().props.max, 9999);
  ui.change('3'); ui.blur('3'); ui.settle(); assert.equal(ui.submissions.length, 0);
  assert.equal(ui.input().props['aria-invalid'], true);
  const max = harness(line(9998, {minimum: 1, increment: 2, maximum: null})); max.settle();
  assert.equal(nodes(max.tree).find((node) => node.props?.name === 'increase-quantity').props.disabled, true);
});

async function request(lines, overrides = {}) {
  let writes = 0, reads = 0, submittedLines, readOptions;
  const form = new FormData(); form.set(CartForm.INPUT_NAME, JSON.stringify({action: CartForm.ACTIONS.LinesUpdate, inputs: {lines}}));
  const cart = {get: async (options) => {reads++; readOptions = options; return {id: 'qa-cart', lines: {nodes: [line(4, {minimum: 4, increment: 2, maximum: 8})]}};},
    updateLines: async (value) => {writes++; submittedLines = value; return {cart: {id: 'qa-cart', lines: {nodes: [line(value[0].quantity)]}}};},
    setCartId: () => new Headers(), ...overrides};
  const result = await action({request: new Request('https://www.seineshop.com/cart', {method: 'POST', body: form}), context: {cart}});
  return {body: result.data, status: result.init?.status || 200, headers: new Headers(result.init?.headers), writes, reads, submittedLines, readOptions};
}

test('LinesUpdate rejects invalid quantities/ids, duplicates and foreign cart lines before mutation', async () => {
  for (const lines of [null, [], [{id: lineId, quantity: 0}], [{id: lineId, quantity: -1}], [{id: lineId, quantity: 1.5}], [{id: lineId, quantity: '6'}], [{id: lineId, quantity: 10000}], [{id: 'not-a-line', quantity: 6}], [{id: lineId, quantity: 6}, {id: lineId, quantity: 8}], [{id: 'gid://shopify/CartLine/foreign', quantity: 6}]]) {
    const result = await request(lines);
    assert.equal(result.writes, 0, JSON.stringify(lines));
    assert.equal(result.status, 400);
    assert.ok(result.body.errors?.length);
    assert.equal(result.headers.get('Cache-Control'), 'private, no-store');
  }
});

test('LinesUpdate validates authoritative rule, strips unsupported fields and skips unchanged updates', async () => {
  for (const quantity of [2, 5, 10]) {const result = await request([{id: lineId, quantity}]); assert.equal(result.writes, 0); assert.ok(result.body.errors?.length);}
  const result = await request([{id: lineId, quantity: 6, merchandiseId: 'forged', quantityRule: {minimum: 1}, attributes: [{key: 'x', value: 'y'}]}]);
  assert.equal(result.writes, 1); assert.deepEqual(result.submittedLines, [{id: lineId, quantity: 6}]);
  const unchanged = await request([{id: lineId, quantity: 4}]); assert.equal(unchanged.writes, 0); assert.ok(unchanged.body.cart);
});

test('LinesUpdate read/write failures return uncertain feedback and never automatically retry', async () => {
  const result = await request([{id: lineId, quantity: 6}], {updateLines: async () => {throw new Error('private diagnostic');}});
  assert.equal(result.body.uncertain, true); assert.ok(result.body.errors?.length);
  assert.ok(!JSON.stringify(result.body).includes('private diagnostic'));
  const unavailable = await request([{id: lineId, quantity: 6}], {get: async () => ({errors: [{message: 'private diagnostic'}]})});
  assert.equal(unavailable.writes, 0); assert.equal(unavailable.body.uncertain, true);
});

test('LinesUpdate fails closed on null/partial/throwing reads, overlarge batches and unconfirmed writes', async () => {
  for (const current of [null, {lines: {nodes: [line(4)]}, errors: [{message: 'private diagnostic'}]}]) {
    const result = await request([{id: lineId, quantity: 6}], {get: async () => current});
    assert.equal(result.writes, 0); assert.equal(result.status, 503); assert.equal(result.body.uncertain, true);
    assert.ok(!JSON.stringify(result.body).includes('private diagnostic'));
  }
  const readThrow = await request([{id: lineId, quantity: 6}], {get: async () => {throw new Error('private diagnostic');}});
  assert.equal(readThrow.writes, 0); assert.equal(readThrow.body.uncertain, true);
  const tooMany = await request(Array.from({length: 251}, (_, index) => ({id: `gid://shopify/CartLine/${index}`, quantity: 6})));
  assert.equal(tooMany.reads, 0); assert.equal(tooMany.writes, 0);
  const empty = await request([{id: lineId, quantity: 6}], {updateLines: async () => undefined});
  assert.equal(empty.body.uncertain, true);
});

test('LinesUpdate reads 250 authoritative members and does not call an unseen paginated member invalid', async () => {
  const normal = await request([{id: lineId, quantity: 6}]);
  assert.deepEqual(normal.readOptions, {numCartLines: 250});
  const partial = {id: 'qa-cart', lines: {nodes: [line(4, {minimum: 4, increment: 2, maximum: 8})], pageInfo: {hasNextPage: true}}};
  const visible = await request([{id: lineId, quantity: 6}], {get: async () => partial});
  assert.equal(visible.writes, 1, 'a read member still has authoritative quantity rules');
  const unseen = await request([{id: 'gid://shopify/CartLine/unseen', quantity: 6}], {get: async () => partial});
  assert.equal(unseen.writes, 0); assert.equal(unseen.status, 503); assert.equal(unseen.body.uncertain, true);
});

test('child/component cart lines are validated and updated against their own authoritative rule', async () => {
  const child = line(4, {minimum: 4, increment: 2, maximum: 8});
  const parent = {...line(), id: 'gid://shopify/CartLine/parent', lineComponents: [child]};
  const result = await request([{id: lineId, quantity: 6}], {get: async () => ({id: 'qa-cart', lines: {nodes: [parent]}})});
  assert.deepEqual(result.submittedLines, [{id: lineId, quantity: 6}]);
  const rejected = await request([{id: lineId, quantity: 5}], {get: async () => ({id: 'qa-cart', lines: {nodes: [parent]}})});
  assert.equal(rejected.writes, 0);
  const ui = harness(child); ui.settle(); ui.change('6'); ui.enter('6'); ui.busy();
  ui.reply({cart: {lines: {nodes: [{...parent, lineComponents: [{...child, quantity: 6}]}]}}});
  assert.equal(ui.input().props.disabled, false); assert.equal(ui.input().props.value, '6');
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: complete-cart native title links preserve options and responsive strategy; drawer stays same-tab`, async () => {
    for (const layout of ['page', 'aside']) {
      const handler = createStaticHandler([{path: '*', element: React.createElement(Aside.Provider, null, React.createElement(CartLineItem, {layout, line: line(), childrenMap: {}}))}]);
      const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/cart`));
      const html = renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
      const links = [...html.matchAll(/<a\b([^>]*)>[\s\S]*?<\/a>/g)].filter((match) => match[1].includes('/products/qa-case'));
      assert.equal(links.length, layout === 'page' ? 2 : 1);
      for (const link of links) {
        const url = new URL(link[1].match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&'), 'https://www.seineshop.com');
        assert.equal(url.pathname, `${prefix}/products/qa-case`); assert.equal(url.searchParams.get('Color'), 'Black'); assert.equal(url.searchParams.get('Size'), 'A & B');
      }
      if (layout === 'page') {
        assert.ok(links.some((match) => match[1].includes('target="_blank"') && match[1].includes('rel="noopener noreferrer"')));
        assert.ok(links.some((match) => !match[1].includes('target=')));
        assert.match(html, /<input[^>]*inputMode="numeric"|<input[^>]*inputmode="numeric"/);
      } else {assert.doesNotMatch(links[0][1], /target=/);}
      assert.ok(html.includes('6.16'), 'real line total is not recalculated from draft quantity');
    }
  });
}

test('responsive CSS exposes exactly one native title at desktop and <=760px, without viewport JS', async () => {
  const css = await readFile(new URL('../app/styles/cart.css', import.meta.url), 'utf8');
  assert.match(css, /\.cart-line-title--mobile\s*\{\s*display:\s*none/);
  const mobile = css.match(/@media\s*\(max-width:\s*760px\)\s*\{([\s\S]*?)\}\s*\}/)?.[1];
  assert.ok(mobile, 'same breakpoint as approved mobile policy');
  assert.match(mobile, /\.cart-line-title--desktop\s*\{\s*display:\s*none/);
  assert.match(mobile, /\.cart-line-title--mobile\s*\{\s*display:\s*block/);
});

test('cart fragments query quantityRule for both normal and component lines against official schema', async () => {
  const schema = buildClientSchema(JSON.parse(await readFile(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8')));
  const document = parse(`query CartQuantity($id: ID!, $numCartLines: Int = 250) {cart(id: $id) {...CartApiQuery}} ${CART_QUERY_FRAGMENT}`);
  assert.deepEqual(validate(schema, document).map(({message}) => message), []);
  const variants = document.definitions.filter((definition) => ['CartLine', 'CartLineComponent'].includes(definition.name?.value));
  assert.equal(variants.length, 2);
  for (const fragment of variants) {
    const merchandise = fragment.selectionSet.selections.find((field) => field.name?.value === 'merchandise');
    assert.ok(merchandise.selectionSet.selections[0].selectionSet.selections.some((field) => field.name?.value === 'quantityRule'));
  }
});

after(() => {if (previous === undefined) delete globalThis[symbol]; else globalThis[symbol] = previous;});
