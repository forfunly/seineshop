import test from 'node:test';
import assert from 'node:assert/strict';
import {loadShopifyBlogArticle, redirectLegacyNewsArticle, shopifyBlogArticleEntries} from '../app/lib/shopify-blog.js';

const handle = 'how-to-buy-wholesale-phone-cases';
const article = {handle, title: 'First-Order Checklist', contentHtml: '<table></table>', tags: ['Wholesale']};
const args = (path, blogHandle, articleHandle, query) => ({
  request: new Request(`https://www.seineshop.com${path}`),
  params: {blogHandle, articleHandle}, context: {storefront: {query}},
});
const newsQuery = async (query, {variables}) => {
  assert.match(query, /articleByHandle/);
  assert.equal(variables.blog, 'news');
  return {blog: {handle: 'news', title: 'News', articleByHandle: variables.article === handle ? article : null}};
};

test('reads a published article by both Shopify handles and retains merchant HTML', async () => {
  const result = await loadShopifyBlogArticle(args(`/jp/blog/business-thrive/${handle}`, 'journal', handle, async (query, options) => {
    assert.equal(options.variables.language, 'JA');
    return newsQuery(query, options);
  }));
  assert.equal(result.article.contentHtml, article.contentHtml);
  assert.deepEqual(result.article.blog, {handle: 'journal', title: 'SeineShop Journal'});
  assert.deepEqual(result.article.tags, [{title: 'Wholesale'}]);
  assert.equal(result.shopifyArticle, true);
});

test('redirects the old News link without losing locale or search; missing content stays 404', async () => {
  const result = await redirectLegacyNewsArticle(args(`/de/blog/${handle}?utm_source=test`, undefined, handle, newsQuery));
  assert.equal(result.status, 301);
  assert.equal(result.headers.get('location'), `/de/blog/business-thrive/${handle}?utm_source=test`);
  await assert.rejects(loadShopifyBlogArticle(args('/blogs/news/missing', 'news', 'missing', newsQuery)), (error) => error.status === 404);
});

test('maintains existing Journal redirects without looking up Shopify', async () => {
  const unavailable = () => assert.fail('static paths must not call Shopify');
  const response = await loadShopifyBlogArticle(args('/jp/blogs/journal/iphone-18-pro-max-case-review', 'journal', 'iphone-18-pro-max-case-review', unavailable));
  assert.equal(response.headers.get('location'), '/jp/blog/product-trend/iphone-18-pro-max-case-review');
  const tag = await loadShopifyBlogArticle(args('/blogs/journal/iphone-18', 'journal', 'iphone-18', unavailable));
  assert.equal(tag.headers.get('location'), '/blog/tag/iphone-18');
});

test('paginates published Shopify paths and omits legacy aliases', async () => {
  const cursors = [];
  const entries = await shopifyBlogArticleEntries({query: async (_query, {variables}) => {
    cursors.push(variables.after);
    return {articles: variables.after
      ? {nodes: [{handle, blog: {handle: 'news'}}], pageInfo: {hasNextPage: false}}
      : {nodes: [{handle: 'iphone-18', blog: {handle: 'journal'}}], pageInfo: {hasNextPage: true, endCursor: 'next'}}};
  }}, 'EN');
  assert.deepEqual(cursors, [null, 'next']);
  assert.deepEqual(entries, [{path: `/blog/business-thrive/${handle}`, blogPath: '/blog/'}]);
});

 test('Journal shows Shopify posts with editorial articles, newest first and with canonical links', async () => {
  const {mergeBlogCards} = await import('../app/lib/shopify-blog.js');
  const editorial = {handle: 'iphone-18-pro-max-case-review', publishedAt: '2026-11-20T00:00:00Z'};
  const news = {...article, blog: {handle: 'news', title: 'News'}, publishedAt: '2026-11-30T02:03:11Z', image: null};
  const collision = {...editorial, blog: {handle: 'journal'}};
  const cards = mergeBlogCards([editorial], [collision, news, news]);
  assert.deepEqual(cards.map(({href}) => href), [`/blog/business-thrive/${handle}`, `/blog/product-trend/${editorial.handle}`]);
  assert.equal(cards[0].title, article.title);
  assert.equal(cards[0].image, null);
  assert.equal(cards[0].shopify, true);
 });

test('old wholesale article URL redirects without a Shopify read', async () => {
  const response = await loadShopifyBlogArticle(args('/jp/blogs/news/' + handle + '?ref=old', 'news', handle, () => assert.fail('redirect must not read Shopify')));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), '/jp/blog/business-thrive/' + handle + '?ref=old');
});

test('installed Storefront schema validates actual article paths without inventing updatedAt', async () => {
  const {readFile} = await import('node:fs/promises');
  const {buildClientSchema, parse, validate} = await import('graphql');
  const schema = buildClientSchema(JSON.parse(await readFile(new URL('../node_modules/@shopify/hydrogen/dist/storefront.schema.json', import.meta.url), 'utf8')));
  const fields = schema.getType('Article').getFields();
  assert.ok(fields.publishedAt);
  assert.equal(fields.updatedAt, undefined);
  assert.ok(schema.getType('SitemapResource').getFields().updatedAt);
  // The separate native sitemap resource has a date; Article paths do not.
  // Do not conflate a publication date with an actual content modification.
  await shopifyBlogArticleEntries({query: async (query) => {
    assert.deepEqual(validate(schema, parse(query)), []);
    return {articles: {nodes: [], pageInfo: {hasNextPage: false}}};
  }}, 'EN');
  assert.ok(validate(schema, parse('{ articles(first: 1) { nodes { updatedAt } } }')).length > 0);
});
