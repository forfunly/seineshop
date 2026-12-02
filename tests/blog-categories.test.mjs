import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, Outlet, useRouteError, UNSAFE_LocationContext} from 'react-router';
import {parse, validate, buildClientSchema} from 'graphql';
import {loadCategoryArticles, loadBlogCategory, categoryBreadcrumbs, CATEGORY_ARTICLES_QUERY} from '../app/lib/blog-categories.js';
import {blogNavigation} from '../app/data/blog-navigation.js';
import {resourceLoader} from '../app/lib/sitemaps.server.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/blog-categories-test.mjs', import.meta.url);
await build({stdin: {contents: `
  export {BlogNavigation} from './app/components/BlogNavigation.jsx';
  export {default as Category, loader as categoryLoader, links as categoryLinks} from './app/routes/blogs.category.$categoryHandle.($subcategoryHandle).jsx';
  export {default as Blog, loader as blogLoader, links as blogLinks} from './app/routes/blogs.$blogHandle._index.jsx';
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
  if (query.includes('ShopifyBlogArticle(')) return {blog: {handle: 'news', title: 'News', articleByHandle: published()}};
  if (query.includes('JournalLinkedProduct')) return {product: null};
  if (query.includes('ShopifyBlogArticlePaths')) return {articles: {nodes: [published()], pageInfo: {hasNextPage: false}}};
  throw new Error('unexpected query');
}});
const args = (categoryHandle, subcategoryHandle, suffix = '', storefront = store()) => ({request: new Request(`${origin}/blogs/category/${categoryHandle}${subcategoryHandle ? `/${subcategoryHandle}` : ''}${suffix}`), params: {categoryHandle, subcategoryHandle}, context: {storefront}});
async function render(path, storefront = store(), indexable = true) {
  function RootError() {const error = useRouteError(); return React.createElement(React.Fragment, null, React.createElement(ui.SiteSeo), React.createElement('p', {role: 'alert'}, String(error.status)));}
  const handler = createStaticHandler([{errorElement: React.createElement(RootError), id: 'root', path: '/', loader: () => ({seoSettings: {origin, indexable, journalIndexable: true}}), element: React.createElement(React.Fragment, null, React.createElement(ui.SiteSeo), React.createElement(Outlet)), children: [
    {id: 'category', path: ':locale?/blogs/category/:categoryHandle/:subcategoryHandle?', loader: (args) => ui.categoryLoader({...args, context: {storefront}}), element: React.createElement(ui.Category)},
    {id: 'blog', path: ':locale?/blogs/:blogHandle', loader: (args) => ui.blogLoader({...args, context: {storefront}}), element: React.createElement(ui.Blog)},
    {id: 'tag', path: ':locale?/blogs/tag/:tagHandle', loader: ui.tagLoader, element: React.createElement(ui.Tag)},
    {id: 'article', path: ':locale?/blog/:articleHandle', loader: (args) => ui.articleLoader({...args, context: {storefront}}), element: React.createElement(ui.Article)},
    {id: 'shopify', path: ':locale?/blogs/:blogHandle/:articleHandle', loader: (args) => ui.shopifyLoader({...args, context: {storefront}}), element: React.createElement(ui.ShopifyArticle)},
  ]}]);
  const context = await handler.query(new Request(origin + path));
  if (context instanceof Response) return {response: context};
  const html = renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
  return {html, context, data: context.loaderData.category || context.loaderData.blog};
}
const scripts = (html) => [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/g)].flatMap((match) => JSON.parse(match[1]));

test('every Journal route declares the shared stylesheet for server-rendered heads, including Shopify detail', () => {
  for (const links of [ui.categoryLinks, ui.blogLinks, ui.tagLinks, ui.articleLinks, ui.shopifyLinks]) {
    assert.ok(links().some((link) => link.rel === 'stylesheet' && link.href === '/app/styles/journal.css'));
  }
  assert.ok(ui.shopifyLinks().some((link) => link.href === '/app/styles/wholesale-article.css'));
});

test('mobile category menu uses one named button with stable controls and reversible expanded state', () => {
  const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
  const previous = dispatcher.current;
  let open = false;
  dispatcher.current = {
    useContext: (context) => context === UNSAFE_LocationContext ? {location: {pathname: '/de/blogs/journal'}} : null,
    useId: () => 'blog-menu-test',
    useRef: () => ({current: null}),
    useEffect() {},
    useState: () => [open, (value) => {open = typeof value === 'function' ? value(open) : value;}],
  };
  try {
    for (const expected of [false, true, false]) {
      const tree = ui.BlogNavigation({});
      const [button, backdrop, panel] = tree.props.children;
      assert.equal(button.type, 'button');
      assert.equal(button.props.type, 'button');
      assert.equal(button.props['aria-expanded'], expected);
      assert.equal(tree.props['data-open'], expected);
      assert.equal(button.props['aria-controls'], panel.props.id);
      assert.equal(tree.props.role, expected ? 'dialog' : 'navigation');
      assert.equal(tree.props['aria-modal'], expected ? true : undefined);
      assert.equal(Boolean(backdrop), expected);
      assert.equal(button.props.children[1], 'Blog-Kategorien');
      button.props.onClick();
    }
  } finally {
    dispatcher.current = previous;
  }
});

test('complete published reads paginate, retain unknown posts in Latest and reject resolved errors and damaged pages', async () => {
  const cursors = [];
  const result = await loadCategoryArticles(store(async ({after}) => {cursors.push(after); return after ? connection([published('other')]) : connection([published()], true, 'next');}), 'EN');
  assert.deepEqual(cursors, [null, 'next']); assert.equal(result.length, 3);
  assert.ok(result.some((article) => article.href === `/blogs/journal/${titleHandle}`));
  for (const read of [async () => ({errors: [{message: 'private error'}]}), async () => ({...connection(), errors: [{message: 'partial'}]}), async () => ({}), async () => connection([], true, 'next'), async () => connection([published()], true, null), async () => connection([published()], true, 'loop')]) {
    await assert.rejects(loadCategoryArticles(store(read), 'EN'));
  }
  const emptyErrors = await loadCategoryArticles(store(async () => ({...connection(), errors: []})), 'EN');
  assert.equal(emptyErrors.length, 2);
});

test('reviewed article assignments are exact, hierarchical, preserve primary topic and do not infer titles/tags', async () => {
  const apple = await loadBlogCategory(args('model-compatibility-comparison', 'apple-models'));
  assert.equal(apple.articles.length, 1); assert.equal(apple.articles[0].handle, 'iphone-18-pro-max-case-review');
  const business = await loadBlogCategory(args('business-thrive', 'how-to-series'));
  assert.equal(business.articles[0].href, `/blogs/journal/${titleHandle}`);
  const unrelated = await loadBlogCategory(args('product-trend', 'top-picks-recommendations', '', store(async () => connection([{...published('random'), title: 'Apple Models Wholesale', tags: ['Apple Models', 'Wholesale']}]))));
  assert.equal(unrelated.blogCategory.total, 0);
  assert.deepEqual(categoryBreadcrumbs(apple.articles[0]).map((item) => item.path), ['/blogs/category/model-compatibility-comparison', '/blogs/category/model-compatibility-comparison/apple-models']);
});

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: actual category route renders real hierarchy, retained topic, active submenu and localized canonical/alternates`, async () => {
    const path = '/blogs/category/model-compatibility-comparison/apple-models';
    const {html, context} = await render(prefix + path, store(), false);
    assert.equal(context.statusCode, 200);
    assert.match(html, /<details open="">/);
    for (const item of blogNavigation) {
      const url = item.handle === 'latest' ? '/blogs/journal' : `/blogs/category/${item.handle}`;
      assert.ok(html.includes(`href="${prefix}${url}"`));
      for (const child of item.children || []) assert.ok(html.includes(`href="${prefix}${url}/${child.handle}"`));
    }
    assert.ok([...html.matchAll(/<a\b([^>]*)>/g)].some((match) => match[1].includes(`href="${prefix}${path}"`) && match[1].includes('aria-current="page"')));
    assert.ok(html.includes(`href="${prefix}/blogs/tag/iphone-18"`));
    assert.ok(html.includes(`href="${prefix}/blog/iphone-18-pro-max-case-review"`));
    assert.ok(html.includes(`rel="canonical" href="${origin}${prefix}${path}"`));
    assert.ok(html.includes('content="index, follow, max-image-preview:large"'));
    assert.ok(html.includes(`href="${origin}/jp${path}"`));
    const itemList = scripts(html).find((item) => item['@type'] === 'CollectionPage');
    assert.equal(itemList.mainEntity.itemListElement[0].url, `${origin}${prefix}/blog/iphone-18-pro-max-case-review`);
  });

  test(`${prefix || 'en'}: detail renders category parent/child and the retained iPhone18 topic; wholesale keeps canonical Journal URL`, async () => {
    const {html} = await render(`${prefix}/blog/iphone-18-pro-max-case-review`);
    assert.ok(html.includes(`href="${prefix}/blogs/category/model-compatibility-comparison/apple-models"`));
    assert.ok(html.includes(`href="${prefix}/blogs/tag/iphone-18"`));
    const crumbs = scripts(html).filter((item) => item['@type'] === 'BreadcrumbList');
    assert.equal(crumbs.length, 1);
    assert.ok(crumbs[0].itemListElement.some((item) => item.item === `${origin}${prefix}/blogs/category/model-compatibility-comparison/apple-models`));
    const detail = await render(`${prefix}/blogs/journal/${titleHandle}`);
    assert.ok(detail.html.includes(`href="${prefix}/blogs/category/business-thrive/how-to-series"`));
    assert.ok(detail.html.includes(`rel="canonical" href="${origin}${prefix}/blogs/journal/${titleHandle}"`));
    const listing = await render(`${prefix}/blogs/journal`);
    const urls = scripts(listing.html).find((item) => item['@type'] === 'CollectionPage').mainEntity.itemListElement.map((item) => item.url);
    assert.ok(urls.includes(`${origin}${prefix}/blogs/journal/${titleHandle}`));
    assert.ok(!urls.includes(`${origin}${prefix}/blog/${titleHandle}`));
  });

  test(`${prefix || 'en'}: Latest alias redirects with query; known empty topics are honest/noindex and unknown/invalid requests fail`, async () => {
    const redirect = await render(`${prefix}/blogs/category/latest?page=2&ref=x`);
    assert.equal(redirect.response.status, 301); assert.equal(redirect.response.headers.get('location'), `${prefix}/blogs/journal?page=2&ref=x`);
    const empty = await render(`${prefix}/blogs/category/brand-partnership/brand-distribution`);
    assert.equal(empty.context.statusCode, 200); assert.equal(empty.data.blogCategory.total, 0);
    assert.ok(empty.html.includes('content="noindex, follow"'));
    assert.equal(empty.context.loaderHeaders.category.get('X-Robots-Tag'), 'noindex, follow');
    for (const path of ['/blogs/category/business-thrive/apple-models', '/blogs/category/unknown', '/blogs/category/latest/unknown', '/blogs/category/business-thrive?page=0', '/blogs/category/business-thrive?page=abc', '/blogs/category/business-thrive?page=2']) {
      const bad = await render(prefix + path); assert.equal(bad.context.statusCode, 404, path);
      assert.ok(bad.html.includes('content="noindex, follow"'));
      assert.doesNotMatch(bad.html, /rel="canonical"|rel="alternate"|application\/ld\+json/);
    }
  });
}

test('real loader/renderer paginates all published posts in sets of twelve, with no invented pages', async () => {
  const pages = [];
  const storefront = store(async ({after}) => {pages.push(after); return after ? connection([published('last')]) : connection(Array.from({length: 12}, (_, i) => published(`post-${i}`)), true, 'second');});
  const first = await render('/blogs/journal', storefront);
  assert.equal(first.data.blogCategory.total, 14); assert.equal(first.data.articles.length, 12);
  assert.ok(first.html.includes('rel="next"')); assert.ok(!first.html.includes('rel="prev"'));
  const second = await render('/jp/blogs/journal?page=2', storefront);
  assert.equal(second.data.articles.length, 2); assert.ok(second.html.includes('rel="prev"')); assert.ok(!second.html.includes('rel="next"'));
  assert.ok(second.html.includes('rel="canonical" href="https://www.seineshop.com/jp/blogs/journal?page=2"'));
  assert.equal(new Set([...first.data.articles, ...second.data.articles].map((a) => a.href)).size, 14);
  assert.deepEqual(pages, [null, 'second', null, 'second']);
  assert.equal((await render('/blogs/journal?page=3', storefront)).context.statusCode, 404);
});

test('API failures and partial data surface 503/noindex, not false category emptiness or diagnostic text', async () => {
  for (const read of [async () => {throw new Error('private diagnostic');}, async () => ({...connection(), errors: [{message: 'private diagnostic'}]}), async () => connection([published()], true, 'loop')]) {
    const result = await render('/de/blogs/category/business-thrive', store(read));
    assert.equal(result.context.statusCode, 503);
    assert.ok(result.html.includes('content="noindex, follow"'));
    assert.doesNotMatch(result.html, /rel="canonical"|rel="alternate"|application\/ld\+json/);
    assert.equal(result.context.actionHeaders?.category, undefined);
    assert.ok(!result.html.includes('private diagnostic'));
    assert.equal(result.data, undefined);
  }
});

test('category URLs in three-language sitemaps include only topics with real published members', async () => {
  for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
    const response = await resourceLoader({request: new Request(`${origin}/sitemap.xml`), params: {language, resource: 'blog-collections-1'}, context: {env: {PUBLIC_SITE_URL: origin, PUBLIC_JOURNAL_INDEXABLE: 'true'}, storefront: store()}});
    const xml = await response.text();
    for (const path of ['/blogs/category/business-thrive', '/blogs/category/business-thrive/how-to-series', '/blogs/category/model-compatibility-comparison/apple-models']) assert.ok(xml.includes(`${origin}${prefix}${path}`));
    for (const path of ['/blogs/category/latest', '/blogs/category/brand-partnership', '/blogs/category/the-ceo-blog', '/blogs/news']) assert.ok(!xml.includes(`${origin}${prefix}${path}`));
  }
});

test('published Article query validates against the installed official Storefront schema', async () => {
  const schema = buildClientSchema(JSON.parse(await readFile(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8')));
  assert.deepEqual(validate(schema, parse(CATEGORY_ARTICLES_QUERY)), []);
});
