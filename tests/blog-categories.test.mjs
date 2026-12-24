import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, Outlet, useRouteError} from 'react-router';
import {parse, validate, buildClientSchema} from 'graphql';
import {loadCategoryArticles, loadBlogCategory, categoryBreadcrumbs, CATEGORY_ARTICLES_QUERY} from '../app/lib/blog-categories.js';
import {blogNavigation} from '../app/data/blog-navigation.js';
import {resourceLoader} from '../app/lib/sitemaps.server.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/blog-categories-test.mjs', import.meta.url);
await build({stdin: {contents: `
  export {BlogNavigation} from './app/components/BlogNavigation.jsx';
  export {default as Category, loader as categoryLoader, links as categoryLinks} from './app/routes/blog.$categoryHandle.$entryHandle.jsx';
  export {loader as legacyCategoryLoader} from './app/routes/blogs.category.$categoryHandle.($subcategoryHandle).jsx';
  export {default as Blog, loader as blogLoader, links as blogLinks} from './app/routes/blog._index.jsx';
  export {loader as legacyBlogLoader} from './app/routes/blogs.$blogHandle._index.jsx';
  export {default as Tag, loader as tagLoader, links as tagLinks} from './app/routes/blogs.tag.$tagHandle.jsx';
  export {default as Article, loader as articleLoader, links as articleLinks} from './app/routes/blog.$articleHandle.jsx';
  export {default as ShopifyArticle, loader as shopifyLoader, links as shopifyLinks} from './app/routes/blogs.$blogHandle.$articleHandle.jsx';
  export {SiteSeo} from './app/components/SiteSeo.jsx';
`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}, loader: {'.css': 'empty'}, plugins: [{name: 'stylesheet-url-boundary', setup(builder) {
  builder.onResolve({filter: /\.css\?url$/}, ({path}) => ({path, namespace: 'stylesheet-url'}));
  builder.onLoad({filter: /.*/, namespace: 'stylesheet-url'}, ({path}) => ({contents: `export default ${JSON.stringify('/app/styles/' + path.split('/').at(-1).replace('?url', ''))};`, loader: 'js'}));
}}]});
const ui = await import(output.href);
const origin = 'https://www.seineshop.com';
const titleHandle = 'how-to-buy-wholesale-phone-cases';
const published = (handle = titleHandle, blog = 'news') => ({id: `article:${blog}/${handle}`, handle, title: `Published ${handle}`, excerpt: 'Real test excerpt', contentHtml: '<p>Published merchant content</p>', tags: [], publishedAt: '2026-11-30T02:03:11Z', blog: {handle: blog, title: blog === 'news' ? 'News' : 'Journal'}});
const connection = (nodes = [published()], more = false, cursor = null) => ({articles: {nodes, pageInfo: {hasNextPage: more, endCursor: cursor}}});
const store = (read = async () => connection()) => ({i18n: {language: 'EN'}, query: async (query, options) => {
  if (query.includes('JournalCategoryArticles')) return read(options?.variables, query);
  if (query.includes('ShopifyBlogArticle(')) return {blog: {handle: 'news', title: 'News', articleByHandle: options.variables.article === titleHandle ? published() : null}};
  if (query.includes('JournalLinkedProduct')) return {product: null};
  if (query.includes('ShopifyBlogArticlePaths')) return {articles: {nodes: [published()], pageInfo: {hasNextPage: false}}};
  if (query.includes('SeineArticleModificationDates')) return {sitemap: {pagesCount: {count: 1}, resources: {items: [{handle: titleHandle, updatedAt: '2026-12-05T01:00:00Z'}]}}};
  throw new Error('unexpected query');
}});
const args = (categoryHandle, subcategoryHandle, suffix = '', storefront = store()) => ({request: new Request(`${origin}/blog/${categoryHandle}/${subcategoryHandle ? `${subcategoryHandle}/` : ''}${suffix}`), params: {categoryHandle, subcategoryHandle}, context: {storefront}});
async function render(path, storefront = store(), indexable = true) {
  function RootError() {const error = useRouteError(); return React.createElement(React.Fragment, null, React.createElement(ui.SiteSeo), React.createElement('p', {role: 'alert'}, String(error.status)));}
  const handler = createStaticHandler([{errorElement: React.createElement(RootError), id: 'root', path: '/', loader: () => ({seoSettings: {origin, indexable, journalIndexable: true}}), element: React.createElement(React.Fragment, null, React.createElement(ui.SiteSeo), React.createElement(Outlet)), children: [
    {id: 'category', path: ':locale?/blog/:categoryHandle/:entryHandle', loader: (args) => ui.categoryLoader({...args, context: {storefront}}), element: React.createElement(ui.Category)},
    {id: 'legacy-category', path: ':locale?/blogs/category/:categoryHandle/:subcategoryHandle?', loader: ui.legacyCategoryLoader},
    {id: 'legacy-home', path: ':locale?/blogs', loader: ({request}) => import('../app/lib/shopify-blog.js').then(({redirectBlogPath}) => redirectBlogPath(request, '/blog/'))},
    {id: 'legacy-tag', path: ':locale?/blogs/tag/:tagHandle', loader: ui.tagLoader},
    {id: 'legacy-blog', path: ':locale?/blogs/:blogHandle', loader: (args) => ui.legacyBlogLoader({...args, context: {storefront}})},
    {id: 'blog', path: ':locale?/blog', loader: (args) => ui.blogLoader({...args, context: {storefront}}), element: React.createElement(ui.Blog)},
    {id: 'tag', path: ':locale?/blog/tag/:tagHandle', loader: ui.tagLoader, element: React.createElement(ui.Tag)},
    {id: 'article', path: ':locale?/blog/:articleHandle', loader: (args) => ui.articleLoader({...args, context: {storefront}}), element: React.createElement(ui.Article)},
    {id: 'shopify', path: ':locale?/blogs/:blogHandle/:articleHandle', loader: (args) => ui.shopifyLoader({...args, context: {storefront}}), element: React.createElement(ui.ShopifyArticle)},
  ]}]);
  const context = await handler.query(new Request(origin + path));
  if (context instanceof Response) return {response: context};
  const html = renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
  return {html, context, data: context.loaderData.category || context.loaderData.blog || context.loaderData.article};
}
const scripts = (html) => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/g)].flatMap((match) => JSON.parse(match[1]));

test('every Journal route declares the shared stylesheet for server-rendered heads, including Shopify detail', () => {
  for (const links of [ui.categoryLinks, ui.blogLinks, ui.tagLinks, ui.articleLinks, ui.shopifyLinks]) {
    assert.ok(links().some((link) => link.rel === 'stylesheet' && link.href === '/app/styles/journal.css'));
  }
  assert.ok(ui.shopifyLinks().some((link) => link.href === '/app/styles/wholesale-article.css'));
});

test('navigation exposes accessible mobile control, overflow disclosure and real search form', async () => {
  const {html} = await render('/blog/');
  assert.match(html, /class="blog-category-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="[^"]+"/);
  assert.match(html, /aria-label="More categories"[^>]*aria-controls="[^"]+"[^>]*aria-expanded="false"/);
  assert.match(html, /role="search"/);
  assert.match(html, /action="\/blog\/"/);
  assert.match(html, /name="q"/);
});

test('complete published reads paginate, retain unknown posts in Latest and reject resolved errors and damaged pages', async () => {
  const cursors = [];
  const result = await loadCategoryArticles(store(async ({after}) => {cursors.push(after); return after ? connection([published('other')]) : connection([published()], true, 'next');}), 'EN');
  assert.deepEqual(cursors, [null, 'next']); assert.equal(result.length, 3);
  assert.ok(result.some((article) => article.href === `/blog/business-thrive/${titleHandle}`));
  for (const read of [async () => ({errors: [{message: 'private error'}]}), async () => ({...connection(), errors: [{message: 'partial'}]}), async () => ({}), async () => connection([], true, 'next'), async () => connection([published()], true, null), async () => connection([published()], true, 'loop')]) {
    await assert.rejects(loadCategoryArticles(store(read), 'EN'));
  }
  const emptyErrors = await loadCategoryArticles(store(async () => ({...connection(), errors: []})), 'EN');
  assert.equal(emptyErrors.length, 2);
});

test('reviewed article assignments are exact, hierarchical, preserve primary topic and do not infer titles/tags', async () => {
  const apple = await loadBlogCategory(args('product-trend', 'top-picks-recommendations'));
  assert.equal(apple.articles.length, 1); assert.equal(apple.articles[0].handle, 'iphone-18-pro-max-case-review');
  const business = await loadBlogCategory(args('business-thrive', 'how-to-series'));
  assert.equal(business.articles[0].href, `/blog/business-thrive/${titleHandle}`);
  const unrelated = await loadBlogCategory(args('model-compatibility-comparison', 'apple-models', '', store(async () => connection([{...published('random'), title: 'Apple Models Wholesale', tags: ['Apple Models', 'Wholesale']}]))));
  assert.equal(unrelated.blogCategory.total, 0);
  assert.deepEqual(categoryBreadcrumbs(apple.articles[0]).map((item) => item.path), ['/blog/product-trend/', '/blog/product-trend/top-picks-recommendations/']);
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: actual category route renders real hierarchy, retained topic, active submenu and localized canonical/alternates`, async () => {
    const path = '/blog/product-trend/top-picks-recommendations/';
    const {html, context} = await render(prefix + path, store(), false);
    assert.equal(context.statusCode, 200);
    assert.match(html, /<details open="">/);
    for (const item of blogNavigation) {
      const url = item.handle === 'latest' ? '/blog/' : `/blog/${item.handle}/`;
      assert.ok(html.includes(`href="${prefix}${url}"`));
      for (const child of item.children || []) assert.ok(html.includes(`href="${prefix}${url}${child.handle}/"`));
    }
    assert.ok([...html.matchAll(/<a\b([^>]*)>/g)].some((match) => match[1].includes(`href="${prefix}${path}"`) && match[1].includes('aria-current="page"')));
    assert.ok(html.includes(`href="${prefix}/blog/tag/iphone-18"`));
    assert.ok(html.includes(`href="${prefix}/blog/product-trend/iphone-18-pro-max-case-review"`));
    assert.ok(html.includes(`rel="canonical" href="${origin}${prefix}${path}"`));
    assert.ok(html.includes('content="index, follow, max-image-preview:large"'));
    assert.ok(html.includes(`href="${origin}/jp${path}"`));
    const itemList = scripts(html).find((item) => item['@type'] === 'CollectionPage');
    assert.equal(itemList.mainEntity.itemListElement[0].url, `${origin}${prefix}/blog/product-trend/iphone-18-pro-max-case-review`);
  });

  test(`${prefix || 'en'}: detail renders category parent/child and the retained iPhone18 topic; wholesale keeps canonical Journal URL`, async () => {
    const {html} = await render(`${prefix}/blog/product-trend/iphone-18-pro-max-case-review`);
    assert.ok(html.includes(`href="${prefix}/blog/product-trend/top-picks-recommendations/"`));
    assert.ok(html.includes(`href="${prefix}/blog/tag/iphone-18"`));
    const crumbs = scripts(html).filter((item) => item['@type'] === 'BreadcrumbList');
    assert.equal(crumbs.length, 1);
    assert.ok(crumbs[0].itemListElement.some((item) => item.item === `${origin}${prefix}/blog/product-trend/top-picks-recommendations/`));
    const detail = await render(`${prefix}/blog/business-thrive/${titleHandle}`);
    assert.ok(detail.html.includes(`href="${prefix}/blog/business-thrive/how-to-series/"`));
    assert.ok(detail.html.includes(`rel="canonical" href="${origin}${prefix}/blog/business-thrive/${titleHandle}"`));
    const listing = await render(`${prefix}/blog/`);
    const urls = scripts(listing.html).find((item) => item['@type'] === 'CollectionPage').mainEntity.itemListElement.map((item) => item.url);
    assert.ok(urls.includes(`${origin}${prefix}/blog/business-thrive/${titleHandle}`));
    assert.ok(!urls.includes(`${origin}${prefix}/blog/${titleHandle}`));
  });

  test(`${prefix || 'en'}: Latest alias redirects with query; known empty topics are honest/noindex and unknown/invalid requests fail`, async () => {
    const redirect = await render(`${prefix}/blog/latest?page=2&ref=x`);
    assert.equal(redirect.response.status, 301); assert.equal(redirect.response.headers.get('location'), `${prefix}/blog/?page=2&ref=x`);
    const empty = await render(`${prefix}/blog/brand-partnership/brand-distribution/`);
    assert.equal(empty.context.statusCode, 200); assert.equal(empty.data.blogCategory.total, 0);
    assert.ok(empty.html.includes('content="noindex, follow"'));
    assert.equal(empty.context.loaderHeaders.category.get('X-Robots-Tag'), 'noindex, follow');
    for (const path of ['/blog/business-thrive/apple-models', '/blog/unknown', '/blog/latest/unknown', '/blog/business-thrive/?page=0', '/blog/business-thrive/?page=abc', '/blog/business-thrive/?page=2']) {
      const bad = await render(prefix + path); assert.ok(bad.context, `${path} unexpectedly redirected to ${bad.response?.headers.get("location")}`); assert.equal(bad.context.statusCode, 404, path);
      assert.ok(bad.html.includes('content="noindex, follow"'));
      assert.doesNotMatch(bad.html, /rel="canonical"|rel="alternate"|application\/ld\+json/);
    }
  });
}

test('real loader/renderer paginates all published posts in sets of twelve, with no invented pages', async () => {
  const pages = [];
  const storefront = store(async ({after}) => {pages.push(after); return after ? connection([published('last')]) : connection(Array.from({length: 12}, (_, i) => published(`post-${i}`)), true, 'second');});
  const first = await render('/blog/', storefront);
  assert.equal(first.data.blogCategory.total, 14); assert.equal(first.data.articles.length, 12);
  assert.ok(first.html.includes('rel="next"')); assert.ok(!first.html.includes('rel="prev"'));
  const second = await render('/jp/blog/?page=2', storefront);
  assert.equal(second.data.articles.length, 2); assert.ok(second.html.includes('rel="prev"')); assert.ok(!second.html.includes('rel="next"'));
  assert.ok(second.html.includes('rel="canonical" href="https://www.seineshop.com/jp/blog/?page=2"'));
  assert.equal(new Set([...first.data.articles, ...second.data.articles].map((a) => a.href)).size, 14);
  assert.deepEqual(pages, [null, 'second', null, 'second']);
  assert.equal((await render('/blog/?page=3', storefront)).context.statusCode, 404);
});

test('API failures and partial data surface 503/noindex, not false category emptiness or diagnostic text', async () => {
  for (const read of [async () => {throw new Error('private diagnostic');}, async () => ({...connection(), errors: [{message: 'private diagnostic'}]}), async () => connection([published()], true, 'loop')]) {
    const result = await render('/de/blog/business-thrive/', store(read));
    assert.equal(result.context.statusCode, 503);
    assert.ok(result.html.includes('content="noindex, follow"'));
    assert.doesNotMatch(result.html, /rel="canonical"|rel="alternate"|application\/ld\+json/);
    assert.equal(result.context.actionHeaders?.article, undefined);
    assert.ok(!result.html.includes('private diagnostic'));
    assert.equal(result.data, undefined);
  }
});

test('category URLs in three-language sitemaps include only topics with real published members', async () => {
  for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
    const response = await resourceLoader({request: new Request(`${origin}/sitemap.xml`), params: {language, resource: 'blog-collections-1'}, context: {env: {PUBLIC_SITE_URL: origin, PUBLIC_JOURNAL_INDEXABLE: 'true'}, storefront: store()}});
    const xml = await response.text();
    for (const path of ['/blog/business-thrive/', '/blog/business-thrive/how-to-series/', '/blog/product-trend/top-picks-recommendations/']) assert.ok(xml.includes(`${origin}${prefix}${path}`));
    for (const path of ['/blog/latest', '/blog/brand-partnership', '/blog/the-ceo-blog', '/blogs/news']) assert.ok(!xml.includes(`${origin}${prefix}${path}`));
    // Each listing carries the newest date among its listed articles.
    for (const entry of [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1])) assert.match(entry, /<lastmod>20\d\d-\d\d-\d\d/);
  }
});

test('published Article query validates against the installed official Storefront schema', async () => {
  const schema = buildClientSchema(JSON.parse(await readFile(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8')));
  assert.deepEqual(validate(schema, parse(CATEGORY_ARTICLES_QUERY)), []);
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: legacy blog URLs redirect directly to final routes, preserving query and language`, async () => {
    const map = [
      ['/blogs/journal', '/blog/'], ['/blogs', '/blog/'],
      ['/blogs/category/product-trend/top-picks-recommendations', '/blog/product-trend/top-picks-recommendations/'],
      ['/blogs/category/business-thrive', '/blog/business-thrive/'],
      ['/blogs/journal/iphone-18-pro-max-case-review', '/blog/product-trend/iphone-18-pro-max-case-review'],
      ['/blog/iphone-18-pro-max-case-review', '/blog/product-trend/iphone-18-pro-max-case-review'],
      ['/blogs/news/how-to-buy-wholesale-phone-cases', '/blog/business-thrive/how-to-buy-wholesale-phone-cases'],
      ['/blogs/journal/how-to-buy-wholesale-phone-cases', '/blog/business-thrive/how-to-buy-wholesale-phone-cases'],
      ['/blog/how-to-buy-wholesale-phone-cases', '/blog/business-thrive/how-to-buy-wholesale-phone-cases'],
      ['/blogs/tag/iphone-18', '/blog/tag/iphone-18'],
      ['/blog/product-trend', '/blog/product-trend/'],
      ['/blog/product-trend/iphone-18-pro-max-case-review/', '/blog/product-trend/iphone-18-pro-max-case-review'],
      ['/blog', '/blog/'],
    ];
    for (const [old, target] of map) {
      const {response} = await render(prefix + old + '?ref=legacy');
      assert.equal(response?.status, 301, old);
      assert.equal(response.headers.get('location'), prefix + target + '?ref=legacy', old);
      assert.equal((await render(prefix + target)).context.statusCode, 200, target);
    }
  });
  test(`${prefix || 'en'}: search filters actual articles, stays noindex and gives an honest empty result`, async () => {
    const result = await render(prefix + '/blog/?q=iPhone');
    assert.equal(result.data.articles.length, 1);
    assert.equal(result.data.articles[0].handle, 'iphone-18-pro-max-case-review');
    assert.match(result.html, /content="noindex, follow"/);
    assert.doesNotMatch(result.html, /rel="alternate"/);
    const none = await render(prefix + '/blog/?q=doesnotmatchanything');
    assert.equal(none.context.statusCode, 200);
    assert.equal(none.data.articles.length, 0);
  });
}

const worksheetRow = `<tr>${'<td>1</td>'.repeat(8)}</tr>`;
const worksheet =
  '<div style="overflow-x:auto" role="region" aria-label="Plan" tabindex="0"><table>' +
  `<thead><tr>${'<th scope="col">Column</th>'.repeat(8)}</tr></thead>` +
  `<tbody>${worksheetRow.repeat(3)}</tbody></table></div>`;
const guideBody = (first) =>
  `<p>Intro</p><h2>${first}</h2><p>A</p><h2>B</h2><p>B</p><h2>C</h2><p>C</p>` +
  `<h2>D</h2><p>Plan</p>${worksheet}<h2>E</h2><h3>Q</h3><p>A</p><h2>F</h2>` +
  '<p><a href="mailto:hello@seineshop.com">Email</a></p>';

async function renderGuide(prefix, contentHtml, handle = titleHandle) {
  const path = handle === titleHandle ? `/blog/business-thrive/${handle}` : `/blogs/news/${handle}`;
  const {html, context} = await render(prefix + path, {
    query: async (query) => {
      assert.match(query, /ShopifyBlogArticle\(/);
      return {blog: {handle: 'news', articleByHandle: {...published(handle), contentHtml}}};
    },
  });
  assert.equal(context.statusCode, 200);
  return html.slice(html.indexOf('<article '));
}

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: guide renders the first four headings and a single localized worksheet gallery`, async () => {
    const first = prefix === '/jp' ? '機種を選ぶ' : 'Choose models';
    const html = await renderGuide(prefix, guideBody(first));
    const ids = ['models', 'moq', 'samples', 'order-sheet'];
    assert.deepEqual([...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]), ids);
    assert.deepEqual([...html.matchAll(/<h2 id="([^"]+)" class="wholesale-step">/g)].map(m => m[1]), ids);
    assert.ok(html.includes(`href="#models">${first}</a>`));
    assert.ok(html.includes('>D</h2></div><div class="wholesale-product-examples">'));
    assert.equal(html.match(/class="wholesale-gallery"/g)?.length, 1);
    assert.ok(html.includes(`<p>Plan</p>${worksheet}<h2>E</h2><h3>Q</h3><p>A</p><h2>F</h2>`));
    const gallery = html.split('class="wholesale-gallery">')[1].split('<p>Plan</p>')[0];
    assert.equal(gallery.match(/<img /g)?.length, 3);
    assert.equal(gallery.split(`href="${prefix}/products/`).length - 1, 3);
    assert.ok(gallery.includes(`href="${prefix}/collections/iphone-18-pro-max"`));
    assert.ok(html.includes(`href="${prefix}/wholesale"`));
    assert.ok(html.includes('href="mailto:hello@seineshop.com"'));
    if (prefix === '/jp') {
      assert.equal(gallery.match(/alt="[^"]*[ぁ-んァ-ン][^"]*"/g)?.length, 3);
      assert.equal(gallery.match(/>[^<]*[ぁ-んァ-ン][^<]*<\/a>/g)?.length, 4);
      assert.doesNotMatch(gallery.replace(/(?:href|src|srcSet)="[^"]*"/g, ''), /SKU|\d{10}/);
    } else {
      assert.ok(gallery.includes('alt="Transparent phone case"'));
      assert.ok(gallery.includes('>Clear TPU case</a>'));
    }
  });
}

test('guide navigation renders plain text once, preserving inline markup only in the body', async () => {
  const first = '<strong>One</strong> <em>item</em>&nbsp;&amp; &#x32; &lt;em&gt;';
  const html = await renderGuide('/jp', guideBody(first));
  assert.ok(html.includes('href="#models">One item &amp; 2 &lt;em&gt;</a>'));
  assert.ok(html.includes(`class="wholesale-step">${first}</h2>`));
});

async function assertGuideFallback(changed) {
  const html = await renderGuide('/jp', changed);
  assert.ok(html.includes(`class="wholesale-copy">${changed ?? ''}</div>`));
  assert.doesNotMatch(html, /wholesale-(toc|step|gallery|product-examples)/);
  assert.doesNotMatch(html, /href="#(?:models|moq|samples|order-sheet)"/);
}

test('an unexpected guide structure preserves the entire body without partial enhancements', async () => {
  const body = guideBody('First');
  for (const changed of [
    null,
    body.replace('First', 'B'),
    body.replace('<h2>B</h2>', ''),
    body + '<h2>Extra</h2>',
    body.replace('First', '&nbsp;'),
    body.replace('First', '<span hidden>Invisible</span>'),
    body.replace('<h2>D</h2>', '<div><h2>D</h2></div>'),
    body.replace('</h2>', ''),
    body.replace(worksheet, ''),
    body.replace(worksheet, '') + worksheet,
    body + worksheet,
    '<p id="models">Other</p>' + body,
    '<!-- <h2>First</h2> -->' + body,
  ]) {
    await assertGuideFallback(changed);
  }
});

test('the worksheet and mail link accept reordered attributes and either quote style', async () => {
  const body = guideBody('First')
    .replace('style="overflow-x:auto" role="region"', "role='region' style='overflow-x: auto;'")
    .replace('href="mailto:hello@seineshop.com"', "href='mailto:hello@seineshop.com'");
  const html = await renderGuide('/jp', body);
  assert.ok(html.includes('class="wholesale-gallery"'));
  assert.ok(html.includes("href='mailto:hello@seineshop.com'"));
});

test('malformed or ambiguous attributes cannot swallow an injected anchor', async () => {
  const body = guideBody('First');
  for (const opening of ['<p title=">', "<p title='>", '<p title="x"hidden>', '<p style="display:none">']) {
    await assertGuideFallback(body.replace('<p>', opening));
  }
  await assertGuideFallback(body.replace('aria-label="Plan"', 'aria-label="Plan'));
  await assertGuideFallback(body.replace('scope="col"', 'scope="col'));
});

test('only a complete worksheet with three rows of eight populated cells gets the gallery', async () => {
  const body = guideBody('First');
  for (const changed of [
    body.replace(/<table>.*?<\/table>/, '<table></table>'),
    body.replace(/<tbody>.*?<\/tbody>/, '<tbody></tbody>'),
    body.replace(worksheetRow, ''),
    body.replace(worksheetRow, worksheetRow.repeat(2)),
    body.replace('<td>1</td>', ''),
    body.replace('<td>1</td>', '<td>&#8203;</td>'),
    body.replace('<td>1</td>', '<th scope="col">1</th>'),
    body.replace(/<thead>.*?<\/thead>/, ''),
  ]) {
    await assertGuideFallback(changed);
  }
});

test('empty steps, incomplete questions and a missing or misplaced contact link keep the original copy', async () => {
  const body = guideBody('First');
  const contact = '<a href="mailto:hello@seineshop.com">Email</a>';
  for (const changed of [
    body.slice(0, body.lastIndexOf('</h2>') + 5),
    body.replace('<p>B</p>', ''),
    body.replace('<p>C</p>', '<p> &nbsp;&#x200b;</p>'),
    body.replace('<p>Plan</p>', ''),
    body.replace('<h3>Q</h3><p>A</p>', '<h3>Q</h3>'),
    body.replace(contact, 'Email'),
    body.replace(contact, '').replace('Intro', contact),
    body.replace(contact, contact.repeat(2)),
    body.replace('href="mailto:', 'data-href="mailto:'),
    body.replace('href="mailto:', '\u00a0href="mailto:'),
    body.replace('href="mailto:', 'href="" href="mailto:'),
    body.replace('mailto:hello@seineshop.com', 'mailto:'),
    body.replace('>Email</a>', '>&nbsp;</a>'),
  ]) {
    await assertGuideFallback(changed);
  }
});

test('unreadable headings and ambiguous character references disable all guide enhancements', async () => {
  for (const first of [
    '&#8203;', '\u200b\ufeff', '<em>&#x200d;</em>', 'A &ndash; B',
    'A &AMP B', 'A &Amp; B', 'A &#x110000;', 'A &#0;', 'A &#128;',
  ]) {
    await assertGuideFallback(guideBody(first));
  }
});

test('unrelated articles keep their own markup even with the same six sections', async () => {
  const body = guideBody('First');
  const html = await renderGuide('/jp', body, 'another-guide');
  assert.ok(html.includes(body));
  assert.doesNotMatch(html, /wholesale-(toc|step|gallery|article)/);
});
