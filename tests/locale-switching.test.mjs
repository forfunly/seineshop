import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

// Bundle i18n the way the browser sees it: the full translation table is replaced by an empty object.
const output = new URL('../.cache/locale-switching-test.mjs', import.meta.url);
await build({
  stdin: {contents: `export * from './app/lib/i18n.jsx';`, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
  plugins: [{name: 'client-locale-table', setup(builder) {
    builder.onResolve({filter: /messages\.json$/}, () => ({path: 'client-table', namespace: 'client-locale-table'}));
    builder.onLoad({filter: /.*/, namespace: 'client-locale-table'}, () => ({contents: 'export default {};', loader: 'js'}));
  }}],
});
const i18n = await import(output.href);
const source = (path) => readFileSync(new URL(`../app/${path}`, import.meta.url), 'utf8');

// These run before German is loaded by a later test.
const request = (url, controller = new AbortController()) => ({request: new Request(url, {signal: controller.signal}), controller});

test('middleware falls back to a full page load when the dictionary stalls', async () => {
  i18n.setLocaleMessagesLoader(() => new Promise(() => {}));
  const reloads = [];
  const {request: req} = request('https://example.test/de/');
  // The middleware never settles after reloading, so only wait until it asks for the reload.
  void i18n.localeMessagesMiddleware({request: req}, async () => 'data', (url) => reloads.push(url));
  await new Promise((resolve) => setTimeout(resolve, i18n.LOCALE_MESSAGES_TIMEOUT_MS + 200));
  assert.deepEqual(reloads, ['https://example.test/de/']);
});

test('a cancelled navigation does not take over the page when its dictionary fails', async () => {
  i18n.setLocaleMessagesLoader(async () => {
    throw new Error('network');
  });
  const reloads = [];
  const {request: req, controller} = request('https://example.test/de/');
  controller.abort();
  assert.equal(await i18n.localeMessagesMiddleware({request: req}, async () => 'data', (url) => reloads.push(url)), 'data');
  assert.deepEqual(reloads, []);
});

test('a failed dictionary download is retried once before resolving', async () => {
  let calls = 0;
  i18n.setLocaleMessagesLoader(async () => {
    calls += 1;
    if (calls === 1) throw new Error('network');
    return {default: {Home: 'ホーム'}};
  });
  assert.equal(await i18n.loadLocaleMessages('ja'), true);
  assert.equal(calls, 2);
  assert.equal(i18n.translate('Home', 'ja'), 'ホーム');
  assert.equal(await i18n.loadLocaleMessages('ja'), true);
  assert.equal(calls, 2, 'a loaded dictionary is not downloaded again');
});

test('two failures resolve false without rejecting, and a later call can try again', async () => {
  let calls = 0;
  i18n.setLocaleMessagesLoader(async () => {
    calls += 1;
    throw new Error('network');
  });
  assert.equal(await i18n.loadLocaleMessages('de'), false);
  assert.equal(calls, 2);
  assert.equal(i18n.hasLocaleMessages('de'), false);
  i18n.setLocaleMessagesLoader(async () => ({default: {Home: 'Startseite'}}));
  assert.equal(await i18n.loadLocaleMessages('de'), true);
  assert.equal(i18n.translate('Home', 'de'), 'Startseite');
});

test('English never needs a dictionary', async () => {
  i18n.setLocaleMessagesLoader(() => Promise.reject(new Error('should not load')));
  assert.equal(await i18n.loadLocaleMessages('en'), true);
});

test('the client hydrates only when the dictionary is ready', () => {
  const entry = source('entry.client.jsx');
  assert.match(entry, /\.then\(\(ready\) => \{\s*if \(!ready\) \{[\s\S]*?return;\s*\}/);
  assert.ok(entry.indexOf('if (!ready)') < entry.indexOf('hydrateRoot('));
});

test('language changes load the dictionary in root client middleware, not a root clientLoader', () => {
  const root = source('root.jsx');
  assert.doesNotMatch(root, /useLocaleMessagesVersion|Fragment key=/);
  // A root clientLoader takes root out of the batched single-fetch request (one extra request per revalidation).
  assert.doesNotMatch(root, /export (async )?function clientLoader|export const clientLoader/);
  assert.match(root, /export const clientMiddleware = \[\(args, next\) => localeMessagesMiddleware\(args, next\)\]/);
  // The language switch must revalidate the root so header data follows the new language.
  assert.match(root, /localeFromPath\(currentUrl\.pathname\)\.code !==\s*localeFromPath\(nextUrl\.pathname\)\.code/);
  assert.match(root, /<link rel="modulepreload" href=\{localeDictionaryUrl\}/);
  assert.match(root, /<meta name=\{LOCALE_DICTIONARIES_META\} content=\{JSON\.stringify\(localeDictionaryUrls\)\}/);
});

test('a stalled download times out without leaving a pending entry', async () => {
  let calls = 0;
  i18n.setLocaleMessagesLoader(() => {
    calls += 1;
    return calls === 1 ? new Promise(() => {}) : Promise.resolve({default: {Cart: 'Warenkorb-x'}});
  });
  assert.equal(await i18n.loadLocaleMessages('xx', {timeoutMs: 30}), false);
  assert.equal(await i18n.loadLocaleMessages('xx', {timeoutMs: 30}), true);
  assert.equal(calls, 2);
  assert.equal(i18n.translate('Cart', 'xx'), 'Warenkorb-x');
});

test('the retry downloads the hashed dictionary URL with a fresh query string', async () => {
  const dir = new URL('../.cache/', import.meta.url);
  mkdirSync(dir, {recursive: true});
  const file = new URL('locale-retry-yy.mjs', dir);
  writeFileSync(file, 'export default {Cart: "retry-ok"};');
  const previousDocument = globalThis.document;
  globalThis.document = {querySelector: (selector) => (selector.includes(i18n.LOCALE_DICTIONARIES_META) ? {getAttribute: () => JSON.stringify({yy: file.href})} : null)};
  let calls = 0;
  try {
    i18n.setLocaleMessagesLoader(async () => {
      calls += 1;
      throw new Error('cached module failure');
    });
    assert.equal(await i18n.loadLocaleMessages('yy'), true);
    assert.equal(calls, 1, 'the retry does not repeat the cached import');
    assert.equal(i18n.translate('Cart', 'yy'), 'retry-ok');
  } finally {
    globalThis.document = previousDocument;
  }
});

test('middleware passes through when the dictionary is already loaded', async () => {
  let reloads = 0;
  const {request: req} = request('https://example.test/jp/cart');
  assert.equal(await i18n.localeMessagesMiddleware({request: req}, async () => 'data', () => (reloads += 1)), 'data');
  assert.equal(reloads, 0);
});

test('review boundaries are keyed by product so the next product is not held back by reviews', () => {
  const product = source('routes/products.$handle.jsx');
  const boundaries = product.match(/<Suspense[^>]*>/g) || [];
  assert.equal(boundaries.length, 2);
  for (const boundary of boundaries) assert.match(boundary, /key=\{(?:product\.id|`reviews-\$\{product\.id\}`)\}/);
});
