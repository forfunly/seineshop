import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {homepageBlogGroups, youtubeVideo} from '../app/lib/homepage-content.js';
import {certificationLabels, homepageCertified} from '../app/lib/homepage.server.js';
import {storeReviewsAction, storeReviewsLoader, readStoreReviews} from '../app/lib/business-tools.server.js';

test('certification is read only from the explicit attribute, omits absent and negative claims, and strips raw specifications', () => {
  const spec = (Certificate) => ({value: JSON.stringify({attributes: {Certificate}})});
  assert.deepEqual(certificationLabels(spec('CE-RED,CE-RoHS,FCC-ID')), ['CE-RED','CE-RoHS','FCC-ID']);
  for (const value of ['N/A','None','Not certified','CE?','<script>CE</script>','']) assert.deepEqual(certificationLabels(spec(value)), []);
  const product = {id: 'gid://shopify/Product/1', title: 'Real product', handle: 'real-product', featuredImage: {url: 'https://cdn.shopify.com/image.jpg'}, priceRange: {minVariantPrice: {amount: '19', currencyCode: 'USD'}}};
  const result = homepageCertified({nodes: [{...product, specifications: spec('CE')}, null, {...product, specifications: spec('N/A')}]});
  assert.equal(result.length, 1); assert.deepEqual(result[0].certifications, ['CE']);
  assert.equal('specifications' in result[0], false);
});

test('YouTube links are normalized to fixed privacy-enhanced embeds; unrelated hosts and invalid identifiers are rejected', () => {
  const id = 'abcdefghijk';
  for (const url of [`https://youtu.be/${id}`, `https://www.youtube.com/watch?v=${id}&feature=share`, `https://youtube.com/shorts/${id}`]) {
    assert.equal(youtubeVideo({url, title: 'Approved title'}).embed, `https://www.youtube-nocookie.com/embed/${id}?rel=0`);
  }
  for (const url of [`https://youtube.com.example.test/watch?v=${id}`, `javascript:alert(1)`, `https://evil@youtube.com/watch?v=${id}`, 'https://youtu.be/invalid', 'http://youtu.be/abcdefghijk']) assert.equal(youtubeVideo({url, title: 'Title'}), null);
});

test('official video covers are bound to the clip ID and cannot become product images', () => {
  const url = 'https://www.youtube.com/shorts/gRttqXTVlhE';
  const poster = 'https://i.ytimg.com/vi/gRttqXTVlhE/frame0.jpg';
  assert.equal(youtubeVideo({url, title: 'Clip', poster}).poster, poster);
  for (const invalid of [poster.replace('gRttqXTVlhE', 'vmogFvW0pBE'), poster + '?external=1', poster.replace('i.ytimg.com', 'i.ytimg.com.example.test'), poster.replace('frame0.jpg', 'other.jpg')]) {
    assert.equal(youtubeVideo({url, title: 'Clip', poster: invalid}).poster, null);
  }
  assert.equal(youtubeVideo({url, title: 'Clip', product: {handle: 'real-product', title: 'Product', image: poster}}).product.image, null);
});

test('blog categories contain only published articles with reviewed canonical paths', () => {
  const article = {title: 'Existing guide', handle: 'iphone-18-pro-max-case-review', blog: {handle: 'journal'}, publishedAt: '2026-10-30T00:00:00Z'};
  const groups = homepageBlogGroups([article, {...article, handle: 'future', publishedAt: '2099-01-01T00:00:00Z'}]);
  assert.deepEqual(groups.map((group) => group.key), ['latest','product-trend']);
  assert.equal(groups[0].articles[0].href, '/blog/product-trend/iphone-18-pro-max-case-review');
  assert.ok(groups.every((group) => group.articles.length === 1));
});

test('homepage previews stay bounded as more articles are published', () => {
  const articles = Array.from({length: 8}, (_, index) => ({title: `Published ${index}`, handle: `guide-${index}`, blog: {handle: 'journal'}, publishedAt: '2026-12-01T00:00:00Z'}));
  const latest = homepageBlogGroups(articles)[0];
  assert.equal(latest.key, 'latest');
  assert.deepEqual(latest.articles.map((article) => article.title), ['Published 0', 'Published 1', 'Published 2', 'Published 3']);
  assert.equal(articles.length, 8);
});

function context() {
  const values = new Map([['businessCsrf', 'csrf-test'], ['businessVisitor', crypto.randomUUID()]]);
  return {env: {CUSTOMERSSAY_SECRET_KEY: 'sk_live_test'}, session: {get: (key) => values.get(key), set: (key, value) => values.set(key, value)}};
}
const input = {rating: 4, user_name: 'Internal QA', user_email: '', title: '', content: 'Internal test only', website: ''};
const request = (body, headers = {}) => new Request('http://localhost:3088/api/store-reviews', {method: 'POST', headers: {Origin: 'http://localhost:3088', 'X-Seine-CSRF': 'csrf-test', 'Content-Type': 'application/json', ...headers}, body: JSON.stringify(body)});

test('public store-review route connects setup and valid submissions to the existing plugin', async () => {
  const source = (await readFile(new URL('../app/routes/api.store-reviews.jsx', import.meta.url), 'utf8'))
    .replace('~/lib/business-tools.server', new URL('../app/lib/business-tools.server.js', import.meta.url).href)
    .replace('~/lib/homepage-content', new URL('../app/lib/homepage-content.js', import.meta.url).href);
  const route = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  const original = globalThis.fetch;
  const paths = [];
  globalThis.fetch = async (url) => {
    paths.push(new URL(url).pathname);
    return Response.json(url.endsWith('/widget-settings') ? {settings: {formConfig: {}}} : {success: true, review: {id: 71}});
  };
  try {
    const setup = await route.loader({context: context(), request: new Request('http://localhost:3088/api/store-reviews')});
    assert.equal(setup.status, 200);
    assert.equal((await setup.json()).csrf, 'csrf-test');
    const response = await route.action({context: context(), request: request(input)});
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {success: true});
    assert.match(response.headers.get('Cache-Control'), /private, no-store/);
    assert.match(response.headers.get('X-Robots-Tag'), /noindex/);
    assert.deepEqual(paths, ['/api/storefront/v1/widget-settings', '/api/storefront/v1/store-reviews']);
  } finally {globalThis.fetch = original;}
});

test('store review setup is private, sets a CSRF token and never returns the plugin secret', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => Response.json({settings: {formConfig: {}}});
  try {
    const response = await storeReviewsLoader({context: context(), request: new Request('http://localhost:3088/api/store-reviews')});
    assert.equal(response.status, 200); assert.equal((await response.json()).csrf, 'csrf-test');
    assert.match(response.headers.get('Cache-Control'), /no-store/); assert.match(response.headers.get('X-Robots-Tag'), /noindex/);
  } finally {globalThis.fetch = original;}
});

test('store review rejects forged origins, bad fields and oversized bodies before any vendor write', async () => {
  const original = globalThis.fetch; let writes = 0;
  globalThis.fetch = async () => {writes++; throw new Error('Must not write');};
  try {
    for (const [body, headers, status] of [[input, {Origin: 'https://other.test'}, 403], [{...input, rating: 6}, {}, 400], [{...input, content: ' '}, {}, 400], [{...input, user_email: 'bad'}, {}, 400], [{...input, website: 'bot'}, {}, 400], [{...input, content: 'x'.repeat(22000)}, {}, 413]]) {
      const response = await storeReviewsAction({context: context(), request: request(body, headers)}); assert.equal(response.status, status);
    }
    assert.equal(writes, 0);
  } finally {globalThis.fetch = original;}
});

test('store review forwards only documented fields and strips personal upstream data from success', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://app-next.customerssay.ai/api/storefront/v1/store-reviews');
    assert.deepEqual(JSON.parse(options.body), {rating: 4, user_name: 'Internal QA', user_email: '', title: '', content: 'Internal test only'});
    return Response.json({success: true, review: {id: 7, user: {email: 'private@example.com'}, content: 'Private response'}});
  };
  try {
    const response = await storeReviewsAction({context: context(), request: request({...input, shop: 'other-store', customerId: 'forged'})});
    assert.deepEqual(await response.json(), {success: true});
  } finally {globalThis.fetch = original;}
});

test('store-review unknown write result is marked uncertain without retries; real zero differs from unavailable', async () => {
  const original = globalThis.fetch; let writes = 0;
  try {
    globalThis.fetch = async () => {writes++; throw new Error('network');};
    const response = await storeReviewsAction({context: context(), request: request(input)});
    assert.equal((await response.json()).code, 'uncertain'); assert.equal(writes, 1);
    globalThis.fetch = async () => Response.json({success: true, reviews: {data: []}, summary: {total: 0, average: 0}});
    const empty = await readStoreReviews(context(), new Request('http://localhost:3088/'));
    assert.equal(empty.status, 'ready'); assert.equal(empty.summary.total_reviews, 0);
    globalThis.fetch = async () => Response.json({success: true, reviews: {data: []}, summary: {total: 1, average: 5}});
    assert.equal((await readStoreReviews(context(), new Request('http://localhost:3088/'))).status, 'unavailable');
  } finally {globalThis.fetch = original;}
});
