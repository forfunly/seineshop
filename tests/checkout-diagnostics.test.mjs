import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createCheckoutDiagnostic, createDiagnosticLimiter, receiveCheckoutDiagnostic} from '../app/lib/checkout-diagnostics.server.js';
import {beginCheckoutDiagnostic, finishCheckoutDiagnostic, installCheckoutDiagnostics, reportCheckoutDiagnostic} from '../app/lib/checkout-diagnostics-client.js';
import {createBuyNowCheckout, createSavedCartCheckout} from '../app/lib/checkout.server.js';
import {saveOrderReview} from '../app/lib/order-review.server.js';

const id = '12345678-1234-4123-8123-123456789012';
const origin = 'https://www.seineshop.com';
const request = (payload, headers = {}, method = 'POST') => new Request(`${origin}/api/checkout-diagnostics`, {method, headers: {Origin: origin, 'Content-Type': 'application/json', ...headers}, ...(method === 'POST' ? {body: typeof payload === 'string' ? payload : JSON.stringify(payload)} : {})});
function fixture() {
  const form = new FormData();
  form.set('_diagnosticId', id); form.set('quantity', '1'); form.set('merchandiseId', 'gid://shopify/ProductVariant/1');
  const logs = [];
  const diagnostic = createCheckoutDiagnostic(new Request(`${origin}/de/checkout?secret=hidden`), form, 'buy-now', (line) => logs.push(JSON.parse(line)));
  return {form, logs, diagnostic};
}

test('transport errors retain their stage, correlation and safe class without error text, form values or URLs', async () => {
  const {form, logs, diagnostic} = fixture();
  const result = await createBuyNowCheckout(form, {create: async () => {throw Object.assign(new TypeError('secret-email@example.com https://secret/token'), {status: 503});}}, {}, diagnostic);
  assert.ok(result.errors.length);
  const failure = logs.find((line) => line.event === 'failed');
  assert.equal(failure.id, id); assert.equal(failure.stage, 'cart_create');
  assert.equal(failure.errorClass, 'TypeError'); assert.equal(failure.upstreamStatus, 503); assert.equal(failure.locale, 'de');
  assert.doesNotMatch(JSON.stringify(logs), /secret|example\.com|ProductVariant|checkoutUrl/);
});

test('Shopify stock failures retain only known codes, and broken diagnostics never block checkout', async () => {
  const {form, logs, diagnostic} = fixture();
  await createBuyNowCheckout(form, {create: async () => ({errors: [{code: 'OUT_OF_STOCK', message: 'secret'}, {code: 'SECRET_CUSTOMER_DATA'}]})}, {}, diagnostic);
  assert.deepEqual(logs.find((line) => line.event === 'failed').upstreamCodes, ['OUT_OF_STOCK']);
  assert.doesNotMatch(JSON.stringify(logs), /secret|SECRET/);
  const broken = createCheckoutDiagnostic(new Request(origin), form, 'cart', () => {throw new Error('sink offline');});
  const result = await createBuyNowCheckout(form, {create: async () => ({cart: {id: 'private-cart', checkoutUrl: `${origin}/checkouts/private-token`}})}, {}, broken);
  assert.equal(result.cartId, 'private-cart');
});

test('review write failure is identifiable without leaking the order note', async () => {
  const {form, logs, diagnostic} = fixture();
  form.set('note', 'secret order note'); form.set('quantity:line', '1');
  const result = await saveOrderReview(form, {
    get: async () => ({id: 'cart', totalQuantity: 1, lines: {nodes: [{id: 'line', quantity: 1, merchandise: {}}]}}),
    updateNote: async () => {throw new TypeError('private upstream body');},
  }, diagnostic);
  assert.ok(result.errors.length);
  assert.equal(logs.at(-1).stage, 'review_note');
  assert.doesNotMatch(JSON.stringify(logs), /secret|private upstream/);
});

test('optional analytics failure is recorded separately and preserves the checkout URL', async () => {
  const {form, logs, diagnostic} = fixture();
  const result = await createSavedCartCheckout(form, {
    get: async () => ({id: 'cart', totalQuantity: 1, checkoutUrl: `${origin}/checkouts/private-token`}),
    updateAttributes: async () => {throw new TypeError('secret');},
  }, {}, null, diagnostic);
  assert.equal(result.checkoutUrl, `${origin}/checkouts/private-token`);
  assert.equal(logs.at(-1).event, 'nonblocking_failure');
  assert.equal(logs.at(-1).stage, 'analytics_attributes');
});

test('browser relay accepts finite diagnostic data and discards arbitrary sensitive fields', async () => {
  const logs = [];
  const result = await receiveCheckoutDiagnostic(request({id, event: 'runtime_error', flow: 'review', errorClass: 'TypeError', durationMs: 32, email: 'secret@example.com', url: 'https://private/checkout', stack: 'secret'}), (line) => logs.push(JSON.parse(line)), () => true);
  assert.equal(result.status, 204); assert.equal(logs.length, 1);
  assert.equal(logs[0].source, 'browser'); assert.equal(logs[0].errorClass, 'TypeError');
  assert.equal(result.headers.get('Cache-Control'), 'private, no-store');
  assert.match(result.headers.get('Content-Type'), /charset=utf-8/);
  assert.match(result.headers.get('X-Robots-Tag'), /noindex/);
  assert.doesNotMatch(JSON.stringify(logs), /secret|private|email|url|stack/);
});

test('diagnostic relay rejects cross-origin, invalid vocabulary, malformed and oversized requests without logging', async () => {
  const payload = {id, event: 'waiting', flow: 'review'};
  const write = () => assert.fail('Rejected input must not be logged');
  for (const [req, status] of [
    [request(payload, {Origin: 'https://other.example'}), 403],
    [request(payload, {'Sec-Fetch-Site': 'cross-site'}), 403],
    [request(payload, {'Content-Type': 'text/plain'}), 415],
    [request(payload, {}, 'GET'), 405],
    [request('{broken'), 400],
    [request({id: 'attacker\nforged', event: 'waiting', flow: 'review'}), 400],
    [request({...payload, event: 'user secret'}), 400],
    [request({...payload, flow: 'user secret'}), 400],
    [request('x'.repeat(1025)), 413],
    [request(payload, {'Content-Length': '1025'}), 413],
  ]) assert.equal((await receiveCheckoutDiagnostic(req, write)).status, status);
});

test('diagnostic quotas bound per-attempt and per-worker report volume and logging errors are contained', async () => {
  const allow = createDiagnosticLimiter();
  for (let i = 0; i < 8; i++) assert.equal(allow(id, 100000), true);
  assert.equal(allow(id, 100000), false);
  for (let i = 0; i < 112; i++) assert.equal(allow(String(i), 100000), true);
  assert.equal(allow('extra', 100000), false);
  assert.equal(allow(id, 160001), true);
  assert.equal((await receiveCheckoutDiagnostic(request({id, event: 'waiting', flow: 'review'}), () => {}, () => false)).status, 429);
  assert.equal((await receiveCheckoutDiagnostic(request({id, event: 'waiting', flow: 'review'}), () => {throw new Error();}, () => true)).status, 503);
});

test('browser records only active checkout faults, deduplicates and clears on back/forward return', async () => {
  const reports = [], listeners = new Map(), storage = new Map();
  const browser = {
    crypto, navigator: {sendBeacon: (path, blob) => {reports.push({path, blob}); return true;}},
    sessionStorage: {setItem: (key, value) => storage.set(key, value), getItem: (key) => storage.get(key), removeItem: (key) => storage.delete(key)},
    addEventListener: (key, fn) => listeners.set(key, fn), removeEventListener: (key) => listeners.delete(key),
  };
  const remove = installCheckoutDiagnostics(browser);
  listeners.get('error')({error: new Error('unrelated')}); assert.equal(reports.length, 0);
  const attempt = beginCheckoutDiagnostic('review', browser);
  listeners.get('error')({error: new TypeError('secret')});
  listeners.get('error')({error: new TypeError('secret')});
  listeners.get('unhandledrejection')({reason: new Error('private')});
  listeners.get('pageshow')({persisted: true});
  listeners.get('error')({error: new Error('unrelated after return')});
  const bodies = await Promise.all(reports.map(async ({blob}) => JSON.parse(await blob.text())));
  assert.deepEqual(bodies.map(({event}) => event), ['submit', 'runtime_error', 'unhandled_rejection', 'returned']);
  assert.ok(bodies.every((body) => body.id === attempt.id));
  assert.doesNotMatch(JSON.stringify(bodies), /secret|private|unrelated/);
  assert.equal(storage.size, 0); remove(); assert.equal(listeners.size, 0);
});

test('offline reporting and unavailable storage never throw or prevent a new checkout attempt', () => {
  const browser = {crypto, navigator: {sendBeacon: () => false}, sessionStorage: {setItem() {throw new Error();}, getItem() {throw new Error();}, removeItem() {throw new Error();}}, fetch: () => Promise.reject(new Error('offline'))};
  const attempt = beginCheckoutDiagnostic('buy-now', browser);
  assert.ok(attempt.id);
  assert.doesNotThrow(() => reportCheckoutDiagnostic(attempt, 'submit_error', new Error('private'), browser));
  assert.doesNotThrow(() => finishCheckoutDiagnostic(attempt, browser));
});

const output = new URL('../.cache/checkout-diagnostics-route-test.mjs', import.meta.url);
await build({stdin: {contents: `export {action as checkoutAction} from './app/routes/checkout.jsx'; export {action as reviewAction, loader as reviewLoader} from './app/routes/order-review.jsx';`, resolveDir: fileURLToPath(new URL('..', import.meta.url)), loader: 'jsx'}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))}});
const {checkoutAction, reviewAction, reviewLoader} = await import(output.href);

test('real actions return the matching diagnostic ID for failures, including no-JS and malformed forms', async (t) => {
  const logs = []; t.mock.method(console, 'warn', (line) => logs.push(JSON.parse(line)));
  const {form} = fixture(); form.set('quantity', '0');
  const req = (body, path = '/checkout') => new Request(origin + path, {method: 'POST', headers: {Origin: origin}, body});
  const invalid = await checkoutAction({request: req(form), context: {cart: {create: () => assert.fail('Invalid cart')}}});
  assert.equal(invalid.init.status, 422); assert.equal(invalid.data.diagnosticId, id);
  assert.equal(invalid.init.headers['X-Checkout-Diagnostic'], id);
  assert.ok(logs.some((entry) => entry.id === id && entry.event === 'failed' && entry.stage === 'validate_selection'));
  const malformed = await checkoutAction({request: req('not a form'), context: {}});
  assert.equal(malformed.init.status, 503); assert.match(malformed.data.diagnosticId, /^[a-f0-9-]{36}$/);
  form.delete('_diagnosticId');
  const noJs = await checkoutAction({request: req(form), context: {}});
  assert.equal(noJs.init.status, 422); assert.ok(noJs.data.diagnosticId);
  const review = await reviewAction({request: req(form, '/order-review'), context: {cart: {get: async () => {throw new TypeError('private');}}}});
  assert.equal(review.init.status, 422); assert.ok(review.data.diagnosticId);
  const load = await reviewLoader({request: new Request(origin + '/order-review'), context: {cart: {get: async () => {throw new TypeError('private');}}}});
  assert.equal(load.init.status, 503); assert.equal(load.data.unavailable, true); assert.ok(load.data.diagnosticId);
  assert.doesNotMatch(JSON.stringify(logs), /private|secret/);
});

test('successful checkout prepares a redirect and logs no checkout token, while preserving the original cart', async (t) => {
  const logs = []; t.mock.method(console, 'warn', (line) => logs.push(JSON.parse(line)));
  const {form} = fixture(); const values = new Map();
  const result = await checkoutAction({request: new Request(origin + '/checkout', {method: 'POST', headers: {Origin: origin}, body: form}), context: {
    cart: {create: async () => ({cart: {id: 'private-cart', checkoutUrl: `${origin}/checkouts/private-token`}}), setCartId: () => assert.fail('Saved cart must be preserved')},
    session: {get: (key) => values.get(key), set: (key, value) => values.set(key, value)},
  }});
  assert.equal(result.status, 303); assert.match(result.headers.get('Location'), /^\/order-review\?purchase=/);
  assert.equal(result.headers.get('X-Checkout-Diagnostic'), id);
  assert.equal(logs.at(-1).event, 'redirect_prepared'); assert.equal(logs.at(-1).stage, 'review_redirect');
  assert.doesNotMatch(JSON.stringify(logs), /private|token|checkouts|cartId/);
  assert.ok(logs.every((entry) => entry.id === id));
});
