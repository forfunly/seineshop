import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement, Fragment} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider} from 'react-router';
import {parseCollectionFilters} from '../app/lib/collection-filters.js';
import {categories} from '../app/data/navigation.js';
import {browsePhone, phoneCollection} from '../app/lib/iphone-pro-collection.js';
import messages from '../app/locales/messages.json' with {type: 'json'};

const output = new URL('../.cache/collection-category-navigation-test.mjs', import.meta.url);
await build({
  stdin: {contents: `
    export {CatalogSection} from './app/components/CatalogSection.jsx';
    export {IphoneProCollection} from './app/components/IphoneProCollection.jsx';
    export {SiteSeo} from './app/components/SiteSeo.jsx';
  `, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {CatalogSection, IphoneProCollection, SiteSeo} = await import(output.href);

async function render(prefix, handle, query = '', options = {}) {
  const props = {
    collection: {handle, title: options.title || 'Apple Accessories', description: 'Catalog', products: {nodes: [], filters: options.filters || []}},
    browse: parseCollectionFilters(new URLSearchParams(query)),
  };
  const phone = phoneCollection(handle);
  const element = options.phone ? createElement(IphoneProCollection, {...props, series: phone.series, phone: browsePhone([], phone.category, new URLSearchParams(query))}) : createElement(CatalogSection, props);
  const handler = createStaticHandler([{
    id: 'root', path: '/', element: createElement(Fragment, null, createElement(SiteSeo), createElement(Outlet)),
    loader: () => ({localization: {country: {currency: {isoCode: 'USD'}}}, seoSettings: {origin: 'https://www.seineshop.com', indexable: true}}),
    children: [{path: '*', loader: () => props, element}],
  }]);
  const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/collections/${handle}${query ? `?${query}` : ''}`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(createElement(StaticRouterProvider, {
    router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false,
  }));
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: Apple landing exposes existing subcategories and published series without fabricating products`, async () => {
    const html = await render(prefix, 'apple-accessories');
    assert.match(html, /collection-category-navigation/);
    for (const child of categories.find(({handle}) => handle === 'apple-accessories').children) {
      assert.ok(html.includes(`href="${prefix}${child.url}"`));
    }
    for (const handle of ['iphone-duo', 'iphone-18-pro-max', 'iphone-18-pro', 'iphone-18']) {
      assert.ok(html.includes(`href="${prefix}/collections/${handle}"`));
    }
    assert.ok(html.includes(`href="${prefix}/collections"`));
    assert.doesNotMatch(html, /browse-clear|class="collection-product-card"/);
    const empty = html.match(/class="browse-empty">(.*?)<\/div>/s)?.[1];
    assert.ok(empty);
    assert.doesNotMatch(empty, /Try a different search|clear your filters|Clear filters/);
  });
  test(`${prefix || 'en'}: family landing links live series, while filtering retains recovery`, async () => {
    const html = await render(prefix, 'iphone-accessories');
    assert.ok(html.includes(`href="${prefix}/collections/iphone-18-pro-max"`));
    const filtered = await render(prefix, 'apple-accessories', 'filter=' + encodeURIComponent(JSON.stringify({productType: 'Cases'})));
    assert.match(filtered, /browse-clear/);
    assert.match(filtered, /class="browse-empty">.*?href="/s);
    const searched = await render(prefix, 'apple-accessories', 'q=missing-case');
    assert.match(searched, /browse-clear/);
    assert.match(searched, /class="browse-empty">.*?href="/s);
  });
}
test('unrelated leaf collections do not acquire Apple series navigation', async () => {
  const html = await render('', 'screen-protectors');
  assert.doesNotMatch(html, /collection-category-navigation/);
  assert.doesNotMatch(html, /iphone-18-pro-max/);
});

const breadcrumb = (html) => html.match(/<nav[^>]*class="(?:browse-breadcrumb|ipc-crumbs)"[^>]*>(.*?)<\/nav>/s)?.[1];
const decode = (text) => text.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const translated = (title, prefix) => messages[title]?.[prefix === '/jp' ? 'ja' : 'de'] && prefix ? messages[title][prefix === '/jp' ? 'ja' : 'de'] : title;
const breadcrumbSchema = (html) => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/g)].flatMap((match) => JSON.parse(match[1])).find((item) => item['@type'] === 'BreadcrumbList');
for (const prefix of ['', '/jp', '/de']) {
  for (const [handle, parents, phone] of [
    ['iphone-accessories', ['apple-accessories'], false],
    ['iphone-18-pro-max', ['apple-accessories', 'iphone-accessories'], false],
    ['bands-straps', ['smartwatch-accessories'], false],
    ['iphone-18-pro', ['apple-accessories', 'iphone-accessories'], true],
    ['iphone-18-cases', ['apple-accessories', 'iphone-accessories', 'iphone-18'], true],
    ['iphone-18-pro-screen-protectors', ['apple-accessories', 'iphone-accessories', 'iphone-18-pro'], true],
  ]) {
    test(`${prefix || 'en'}: ${handle} visible and structured breadcrumbs share the exact localized parent chain`, async () => {
      const html = await render(prefix, handle, '', {phone, title: 'Current collection'});
      const crumb = breadcrumb(html);
      assert.ok(crumb);
      const links = [...crumb.matchAll(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map((match) => ({href: decode(match[1]), label: decode(match[2].replace(/<[^>]+>/g, ''))}));
      assert.deepEqual(links.map(({href}) => href), [`${prefix}/`, ...parents.map((parent) => `${prefix}/collections/${parent}`)]);
      assert.equal(links[0].label, translated('Home', prefix));
      assert.equal((crumb.match(/aria-current="page"/g) || []).length, 1);
      assert.match(crumb, /aria-current="page">Current collection<\/span>/);
      const schema = breadcrumbSchema(html).itemListElement;
      assert.deepEqual(schema.map(({position}) => position), schema.map((_, index) => index + 1));
      assert.deepEqual(schema.slice(0, -1).map(({item, name}) => ({href: new URL(item).pathname, label: name})), links);
      assert.equal(schema.at(-1).item, `https://www.seineshop.com${prefix}/collections/${handle}`);
      assert.equal(schema.at(-1).name, 'Current collection');
    });
  }
  for (const handle of ['iphone-18-pro-max', 'iphone-duo']) {
    test(`${prefix || 'en'}: ${handle} category entry uses only returned native facets and resets pagination`, async () => {
      const input = JSON.stringify({productType: 'Cases'});
      const filters = [{id: 'filter.p.product_type', label: 'Product Categories', type: 'LIST', values: [{id: 'cases', label: 'Cases', input, count: 12}]}];
      const html = await render(prefix, handle, 'sort=price-asc&cursor=old&direction=next', {filters});
      const nav = html.match(/<nav[^>]*class="browse-category-links"[^>]*>(.*?)<\/nav>/s)?.[1];
      assert.ok(nav);
      const links = [...nav.matchAll(/href="([^"]*)"/g)].map((match) => new URL(decode(match[1]), 'https://www.seineshop.com'));
      assert.equal(links.length, 2);
      assert.equal(links[1].pathname, `${prefix}/collections/${handle}`);
      assert.equal(links[1].searchParams.get('filter'), input);
      assert.equal(links[1].searchParams.get('sort'), 'price-asc');
      assert.equal(links[1].searchParams.has('cursor'), false);
      assert.equal(links[1].searchParams.has('direction'), false);
      assert.doesNotMatch(nav, new RegExp(`${handle}-(cases|screen-protectors)`));
      const absent = await render(prefix, handle);
      assert.doesNotMatch(absent, /class="browse-category-links"/);
      const empty = await render(prefix, handle, '', {filters: [{...filters[0], values: []}]});
      assert.doesNotMatch(empty, /class="browse-category-links"/);
    });
  }
}
test('unregistered handles and discovery pages do not inherit parents by prefix', async () => {
  for (const handle of ['iphone-18-pro-max-cases', 'iphone-18-future', 'best-sellers']) {
    const html = await render('', handle, '', {title: 'Independent collection'});
    const crumb = breadcrumb(html);
    assert.deepEqual([...crumb.matchAll(/href="([^"]*)"/g)].map((match) => match[1]), ['/']);
    assert.equal(breadcrumbSchema(html).itemListElement.length, 2);
  }
});

for (const prefix of ['', '/jp', '/de']) {
  for (const handle of ['iphone-18-pro-max', 'iphone-duo']) {
    test(`${prefix || 'en'}: ${handle} exposes native category_group inputs without product_type`, async () => {
      const input = JSON.stringify({productMetafield: {namespace: 'custom', key: 'category_group', value: 'Screen Protectors'}});
      const facet = {id: 'filter.p.m.custom.category_group', label: 'Product categories', type: 'LIST', values: [{id: 'screen', label: 'Screen Protectors', input, count: 7}]};
      const html = await render(prefix, handle, 'sort=price-asc&cursor=old&direction=next', {filters: [facet]});
      const nav = html.match(/<nav[^>]*class="browse-category-links"[^>]*>(.*?)<\/nav>/s)?.[1];
      assert.ok(nav);
      const links = [...nav.matchAll(/href="([^"]*)"/g)].map((match) => new URL(decode(match[1]), 'https://www.seineshop.com'));
      assert.equal(links.length, 2);
      assert.equal(links[1].pathname, `${prefix}/collections/${handle}`);
      assert.equal(links[1].searchParams.get('filter'), input);
      assert.equal(links[1].searchParams.get('sort'), 'price-asc');
      assert.equal(links[1].searchParams.has('cursor'), false);
      assert.equal(links[1].searchParams.has('direction'), false);
      assert.deepEqual(parseCollectionFilters(links[1].searchParams).filters, [JSON.parse(input)]);
      assert.ok(nav.includes(translated('Screen Protectors', prefix)));
      assert.doesNotMatch(nav, new RegExp(`${handle}-(cases|screen-protectors)`));
      const emptyProductType = {id: 'filter.p.product_type', type: 'LIST', values: []};
      const fallback = await render(prefix, handle, '', {filters: [emptyProductType, facet]});
      assert.match(fallback, /class="browse-category-links"/);
      for (const values of [[], undefined]) {
        const empty = await render(prefix, handle, '', {filters: [{...facet, values}]});
        assert.doesNotMatch(empty, /class="browse-category-links"/);
      }
    });
  }
}
