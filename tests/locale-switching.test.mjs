import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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

test('language changes load the dictionary in the root client loader instead of remounting the page', () => {
  const root = source('root.jsx');
  assert.doesNotMatch(root, /useLocaleMessagesVersion|Fragment key=/);
  assert.match(root, /export async function clientLoader\(\{request, serverLoader\}\)/);
  assert.match(root, /Promise\.all\(\[serverLoader\(\), loadLocaleMessages\(code\)\]\)/);
  // The language switch must revalidate the root so the client loader runs.
  assert.match(root, /localeFromPath\(currentUrl\.pathname\)\.code !==\s*localeFromPath\(nextUrl\.pathname\)\.code/);
  assert.match(root, /<link rel="modulepreload" href=\{localeDictionaryUrl\}/);
});

test('review boundaries are keyed by product so the next product is not held back by reviews', () => {
  const product = source('routes/products.$handle.jsx');
  const boundaries = product.match(/<Suspense[^>]*>/g) || [];
  assert.equal(boundaries.length, 2);
  for (const boundary of boundaries) assert.match(boundary, /key=\{product\.id\}/);
});
