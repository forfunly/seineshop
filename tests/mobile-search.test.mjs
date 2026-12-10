import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, Outlet} from 'react-router';
import {readRecentSearches, rememberSearch, searchScope, searchInputUrl, rememberSearchSource, searchReturnUrl, deviceSearchStorage} from '../app/lib/mobile-search.js';
import messages from '../app/locales/messages.json' with {type: 'json'};
import {localEntries, resourceLoader, indexLoader} from '../app/lib/sitemaps.server.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/mobile-search-route-test.mjs', import.meta.url);
await build({stdin: {contents: `
  export {default as Input, loader} from './app/routes/search_.input.jsx';
  export {MobileSearchEntry} from './app/components/GlobalSearch.jsx';
  export {SiteSeo} from './app/components/SiteSeo.jsx';
`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}});
const {Input, loader, MobileSearchEntry, SiteSeo} = await import(output.href);
// Exercise the actual file-route registration, not a manually assumed child path.
globalThis.__reactRouterAppDirectory = `${root}/app`;
const configOutput = new URL('../.cache/mobile-search-routes-test.mjs', import.meta.url);
await build({entryPoints: [`${root}/app/routes.js`], outfile: fileURLToPath(configOutput), bundle: true, platform: 'node', format: 'esm', packages: 'external'});
const routes = await (await import(configOutput.href)).default;
delete globalThis.__reactRouterAppDirectory;
const inputRoute = routes.find(({file}) => file === 'routes/search_.input.jsx');

test('input route is a localized root sibling, never swallowed by SearchPage', () => {
  assert.ok(inputRoute);
  assert.equal(inputRoute.path, ':locale?/search/input');
  assert.ok(!routes.find(({file}) => file === 'routes/search.jsx')?.children?.some(({file}) => file === inputRoute.file));
  assert.equal(inputRoute.children, undefined);
});
async function render(path, entry = false) {
  const handler = createStaticHandler([{
    id: 'root', path: '/', loader: () => ({seoSettings: {origin: 'https://www.seineshop.com', indexable: true}}),
    element: React.createElement(React.Fragment, null, React.createElement(SiteSeo), React.createElement(Outlet)),
    children: entry ? [{path: '*', element: React.createElement(MobileSearchEntry)}] : [{...inputRoute, loader, element: React.createElement(Input)}],
  }]);
  const context = await handler.query(new Request(`https://www.seineshop.com${path}`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: direct SSR input is usable without storage, noindex, blank and has a home fallback`, async () => {
    const html = await render(`${prefix}/search/input?category=apple-accessories&q=ignored`);
    assert.match(html, /class="search-input-page"/);
    const labels = prefix === '/jp'
      ? ['最近の検索', 'この端末には最近の検索履歴がありません。', '戻る']
      : prefix === '/de'
        ? ['Letzte Suchanfragen', 'Auf diesem Gerät gibt es noch keine letzten Suchanfragen.', 'Zurück']
        : ['Recent searches', 'No recent searches on this device.', 'Back'];
    assert.ok(html.includes(`<h2 id="search-recent-title">${labels[0]}</h2>`));
    assert.ok(html.includes(`<p>${labels[1]}</p>`));
    assert.ok(html.includes(`aria-label="${labels[2]}"`));
    if (prefix) {
      assert.doesNotMatch(html, />Recent searches<|>No recent searches on this device\.<|aria-label="Back"/);
      const language = prefix === '/jp' ? 'ja' : 'de';
      assert.equal(messages['Recent searches'][language], labels[0]);
      assert.equal(messages['No recent searches on this device.'][language], labels[1]);
      assert.equal(messages.Back[language], labels[2]);
    }

    assert.match(html, /name="q"[^>]*value=""/);
    assert.ok(html.includes(`action="${prefix}/collections/apple-accessories"`));
    assert.match(html, /name="scope" value="collection"/);
    assert.ok(html.includes(`href="${prefix}/"`));
    assert.match(html, /name="robots" content="noindex, follow"/);
    assert.ok(html.includes(prefix ? messages['Hot Search:'][prefix === '/jp' ? 'ja' : 'de'] : 'Hot Search:'));
    assert.doesNotMatch(html, /ignored|value="phone case"/);
    assert.equal(deviceSearchStorage(), undefined);
    for (const type of ['pages', 'collections', 'articles']) assert.ok(!localEntries(type).some(({path}) => path === `${prefix}/search/input`));
  });
  test(`${prefix || 'en'}: header entry preserves a real collection scope without leaking query into the input`, async () => {
    const html = await render(`${prefix}/collections/apple-accessories?scope=collection&q=phone+case`, true);
    assert.ok(html.includes(`href="${prefix}/search/input?category=apple-accessories"`));
    assert.doesNotMatch(html, /q=phone/);
    assert.equal(searchInputUrl(`${prefix}/`, '?category=unknown'), `${prefix}/search/input`);
  });
  test(`${prefix || 'en'}: source proof is browser-local, validated and otherwise returns the same-language home`, () => {
    const browser = {};
    const source = {key: 'origin-entry', url: `${prefix}/collections/apple-accessories?sort=price-asc#items`};
    const path = `${prefix}/search/input`;
    assert.equal(searchReturnUrl(browser, source, path), `${prefix}/`);
    rememberSearchSource(browser, source);
    assert.equal(searchReturnUrl(browser, source, path), source.url);
    assert.equal(searchReturnUrl({}, source, path), `${prefix}/`);
    assert.equal(searchReturnUrl(browser, {...source, url: '/outside'}, path), `${prefix}/`);
    for (const url of ['https://evil.example/', '//evil.example/', '/\\evil.example/', '/search/input', `${prefix}/search/input`, 'javascript:alert(1)', '/\n/evil.example']) {
      const invalid = {key: url, url};
      rememberSearchSource(browser, invalid);
      assert.equal(searchReturnUrl(browser, invalid, path), `${prefix}/`);
    }
    assert.equal(searchReturnUrl(browser, null, path), `${prefix}/`);
  });
}
test('loader is private/no-store and has no storefront dependency', async () => {
  const response = loader();
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, follow');
  assert.deepEqual(await response.json(), {});
});
test('recent terms are bounded, deduplicated, language-isolated text, and tolerate inaccessible/corrupt storage', () => {
  const values = new Map();
  const storage = {getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value)};
  assert.equal(searchScope('apple-accessories'), 'apple-accessories');
  assert.equal(searchScope('not-a-category'), '');
  assert.deepEqual(readRecentSearches(undefined, 'en'), []);
  for (let index = 0; index < 15; index++) rememberSearch(storage, 'en', `term ${index}`);
  assert.equal(readRecentSearches(storage, 'en').length, 10);
  rememberSearch(storage, 'en', ' term 10 ');
  assert.equal(readRecentSearches(storage, 'en')[0], 'term 10');
  assert.equal(readRecentSearches(storage, 'en').length, 10);
  assert.deepEqual(readRecentSearches(storage, 'ja'), []);
  rememberSearch(storage, 'de', 'Handyhülle');
  assert.deepEqual(readRecentSearches(storage, 'de'), ['Handyhülle']);
  assert.deepEqual(readRecentSearches(storage, 'ja'), []);
  rememberSearch(storage, 'ja', 'あ'.repeat(200));
  assert.equal(readRecentSearches(storage, 'ja')[0].length, 120);
  const broken = {getItem() {throw Error('denied');}, setItem() {throw Error('quota');}};
  assert.doesNotThrow(() => rememberSearch(broken, 'en', 'phone case'));
  assert.deepEqual(readRecentSearches(broken, 'en'), []);
  storage.setItem('seine-search-recent-v1:en', '{not json');
  assert.deepEqual(readRecentSearches(storage, 'en'), []);
  storage.setItem('seine-search-recent-v1:en', JSON.stringify([{}, null, 2, '', 'valid', 'valid', 'a'.repeat(121)]));
  assert.deepEqual(readRecentSearches(storage, 'en'), ['valid']);
});

test('actual localized sitemap index and generated page XML exclude utility input URLs', async () => {
  const env = {PUBLIC_SITE_URL: 'https://www.seineshop.com', PUBLIC_INDEXABLE: 'true'};
  const storefront = {query: async (query) => {
    if (query.includes('SeineSitemapCounts')) return {products: {pagesCount: {count: 0}}, collections: {pagesCount: {count: 0}}, pages: {pagesCount: {count: 1}}};
    if (query.includes('SeineSitemapProducts')) return {products: {nodes: [], pageInfo: {hasNextPage: false}}};
    if (query.includes('SeineSitemapCollections')) return {collections: {nodes: [], pageInfo: {hasNextPage: false}}};
    if (query.includes('SeineSitemapResources')) return {sitemap: {resources: {items: [{handle: 'published-page'}]}}};
    throw Error('unexpected sitemap query');
  }};
  const args = {request: new Request('https://www.seineshop.com/sitemap.xml'), context: {env, storefront}};
  const index = await (await indexLoader(args)).text();
  assert.doesNotMatch(index, /\/search(?:\/|<|\?)/);
  for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
    const response = await resourceLoader({...args, params: {language, resource: 'pages-1'}});
    const xml = await response.text();
    assert.ok(xml.includes(`https://www.seineshop.com${prefix}/support`));
    assert.ok(xml.includes(`https://www.seineshop.com${prefix}/pages/published-page`));
    assert.doesNotMatch(xml, /\/search(?:\/|<|\?)/);
  }
});
