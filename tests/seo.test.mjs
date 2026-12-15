import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalUrl,jsonLd,siteSettings} from '../app/lib/seo.js';
test('pagination keeps its own canonical while tracking is removed',()=>{assert.equal(canonicalUrl('https://www.seineshop.com','/collections/phone','?page=2&utm_source=email&sort=price'),'https://www.seineshop.com/collections/phone?page=2');assert.equal(canonicalUrl('https://www.seineshop.com','/collections/phone','?page=1'),'https://www.seineshop.com/collections/phone');});
test('staging cannot become indexable using production settings',()=>{assert.equal(siteSettings({PUBLIC_SITE_URL:'https://www.seineshop.com',PUBLIC_INDEXABLE:'true'},'https://preview.example.com/').indexable,false);assert.equal(siteSettings({PUBLIC_SITE_URL:'https://www.seineshop.com',PUBLIC_INDEXABLE:'true'},'https://www.seineshop.com/').indexable,true);assert.equal(siteSettings({},'http://localhost:3000/').indexable,false);});
test('JSON-LD prevents closing the script element with product content',()=>{const value={name:'</script><script>alert(1)</script>'};assert.ok(!jsonLd(value).includes('<'));assert.deepEqual(JSON.parse(jsonLd(value)),value);});

test('indexing requires an explicitly configured production origin', () => {
  assert.equal(siteSettings({PUBLIC_INDEXABLE: 'true'}, 'https://preview.example/').indexable, false);
});

const {pageTitle} = await import('../app/lib/seo.js');
test('imported SEO titles do not duplicate the store name', () => {
  assert.equal(pageTitle('Phone Case | SeineShop'), 'Phone Case | Seine Shop');
  assert.equal(pageTitle('Accessories | SeineShop', '2'), 'Accessories — Page 2 | Seine Shop');
});

const {collectionSchema} = await import('../app/lib/seo.js');
test('collection data describes the rendered page and localized product links', () => {
  const url = 'https://www.seineshop.com/de/collections/phone?cursor=abc&direction=next';
  const schema = collectionSchema({title: 'Cases', description: '<p>Protective cases</p>', products: {nodes: [{handle: 'clear-case', title: 'Clear case'}]}}, url, 'https://www.seineshop.com', (path) => `/de${path}`);
  assert.equal(schema['@type'], 'CollectionPage');
  assert.equal(schema.url, url);
  assert.equal(schema.description, 'Protective cases');
  assert.equal(schema.mainEntity.numberOfItems, 1);
  assert.equal(schema.mainEntity.itemListElement[0].url, 'https://www.seineshop.com/de/products/clear-case');
});

test('cursor pagination retains both cursor and direction in canonical URL', () => {
  assert.equal(canonicalUrl('https://www.seineshop.com', '/collections/phone', '?cursor=abc&direction=next&utm_source=mail'), 'https://www.seineshop.com/collections/phone?cursor=abc&direction=next');
});

const {commerceMetadata, searchSnippet} = await import('../app/lib/seo.js');
test('catalog imports recover clipped words while keeping edited titles and summaries', () => {
  const title = 'HOCO G13 25Pcs for iPhone 18 Pro Max Camera Lens Protector';
  const product = {title, seo: {title: title.slice(0, -1), description: title + '. Compare features and check exact devic'}};
  assert.equal(commerceMetadata(product, 'product').title, title);
  assert.doesNotMatch(commerceMetadata(product, 'product').description, /devic$/);
  const seo = {title: 'HOCO G13 lens protection', description: 'A set of 25 lens protectors.'};
  assert.deepEqual(commerceMetadata({...product, seo}, 'product'), seo);
  assert.equal(searchSnippet('A case for demanding conditions. Check your model.', 36), 'A case for demanding conditions.');
  assert.equal(searchSnippet('ケースは軽量です。機種を選んでください。', 14), 'ケースは軽量です。');
});
