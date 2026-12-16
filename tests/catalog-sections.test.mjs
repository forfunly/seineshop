import test from 'node:test';
import assert from 'node:assert/strict';
import {selectionSearchQuery, retiredCatalogSelections, brandDirectory, catalogNavGroups, catalogSection, catalogSections, usesCatalogResults} from '../app/data/catalog-sections.js';
import {paginateScopedProducts, paginateReleaseProducts} from '../app/lib/collection-filters.js';

test('every catalogue navigation entry resolves to a unique section handle', () => {
  assert.equal(new Set(catalogSections.map(([, handle]) => handle)).size, catalogSections.length);
  for (const section of catalogSections) assert.equal(catalogSection(section[1]), section);
  assert.equal(catalogSection('unknown'), undefined);
});

test('scoped results match all terms within supplied collection members and paginate', () => {
  const members = [
    {title: 'Clear iPhone Case', vendor: 'Example'},
    {title: 'iPhone Charger', vendor: 'Example'},
    {title: 'iPhone Rugged case', vendor: 'Example'},
  ];
  const first = paginateScopedProducts(members, 'IPHONE case', 1, new URLSearchParams());
  assert.equal(first.totalCount, 2);
  assert.equal(first.nodes[0], members[0]);
  const next = paginateScopedProducts(members, 'IPHONE case', 1, new URLSearchParams({cursor: first.pageInfo.endCursor, direction: 'next'}));
  assert.equal(next.nodes[0], members[2]);
  assert.equal(next.pageInfo.hasNextPage, false);
});


test('catalog overflow retains only secondary destinations', () => {
  assert.deepEqual(catalogNavGroups.featured.map(([, handle]) => handle), ['new-arrivals', 'best-sellers', 'everyday-carry', 'charging-essentials']);
  assert.deepEqual(catalogNavGroups.overflow.map(([, handle]) => handle), ['certified-products', 'brands']);
  assert.deepEqual(catalogNavGroups.brands.map(([, handle]) => handle), ['handpicked-brands']);
  assert.deepEqual(catalogSections.filter(([, handle]) => usesCatalogResults(handle)).map(([, handle]) => handle), ['everyday-carry', 'charging-essentials']);
});


test('release dates come only from real publications within the last 30 UTC dates', () => {
  const now = Date.parse('2026-11-26T10:00:00Z');
  const products = [
    {publishedAt: '2026-11-25T18:00:00Z'},
    {publishedAt: '2026-11-25T08:00:00Z'},
    {publishedAt: '2026-10-28T00:00:00Z'},
    {publishedAt: '2026-10-27T23:59:59Z'},
    {publishedAt: '2026-11-27T00:00:00Z'},
    {},
  ];
  const browse = {size: 2, sort: 'newest'};
  const result = paginateReleaseProducts(products, browse, new URLSearchParams({release: 'recent'}), now);
  assert.deepEqual(result.releaseDates, [{date: '2026-11-25', count: 2}, {date: '2026-10-28', count: 1}]);
  assert.equal(result.totalCount, 3);
  assert.deepEqual(result.nodes, products.slice(0, 2));
  const next = paginateReleaseProducts(products, browse, new URLSearchParams({release: 'recent', cursor: result.pageInfo.endCursor}), now);
  assert.deepEqual(next.nodes, [products[2]]);
  const exact = paginateReleaseProducts(products, browse, new URLSearchParams({release: '2026-10-27'}), now);
  assert.deepEqual(exact.nodes, [products[3]]);
  assert.equal(paginateReleaseProducts([], browse, new URLSearchParams({release: 'recent'}), now).release, 'recent');
  assert.equal(paginateReleaseProducts(products, browse, new URLSearchParams({release: 'invalid'}), now).release, '');
});


test('brand directory counts only actual collection products and deduplicates categories', () => {
  const items = brandDirectory([{vendor: 'Example', productType: 'Cases'}, {vendor: 'Example', productType: 'Cases'}, {vendor: 'Example', productType: 'Cables'}, {vendor: '', productType: 'Cases'}, {vendor: 'Other', productType: 'Cases'}]);
  assert.equal(items.length, 2);
  assert.deepEqual(items[0].categories, ['Cases', 'Cables']);
  assert.equal(items[0].count, 3);
  assert.deepEqual(JSON.parse(items[0].input), {productVendor: 'Example'});
  assert.deepEqual(brandDirectory([]), []);
});

test('selection searches retain fixed use-case boundaries when customers refine results',()=>{
 const q=selectionSearchQuery('charging-essentials','USB C \"charger\"');
 assert.ok(q.startsWith('('));assert.ok(q.includes('-title:case'));assert.ok(q.includes(' AND ("USB" AND "C" AND "charger")'));
 assert.equal(selectionSearchQuery('unknown','USB'),null);
 assert.deepEqual(Object.values(retiredCatalogSelections),['everyday-carry','charging-essentials']);
});

const {build}=await import('esbuild');
const {fileURLToPath}=await import('node:url');
const bundle=new URL('../.cache/catalog-selections-route-test.mjs',import.meta.url);
await build({stdin:{contents:`export {loader as collectionLoader} from './app/routes/collections.$handle.jsx'; export {loader as discoveryLoader} from './app/routes/discover.$section.jsx';`,resolveDir:fileURLToPath(new URL('..',import.meta.url))},outfile:fileURLToPath(bundle),bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic',alias:{'~':fileURLToPath(new URL('../app',import.meta.url))},loader:{'.css':'text'}});
const {collectionLoader,discoveryLoader}=await import(bundle.href);
test('full selection listings use bounded native filters, price sorting and cursor pagination',async()=>{
 const filters=[{available:true}],calls=[];
 const context={storefront:{query:async(query,options)=>{calls.push({query,...options});return {search:{nodes:[{id:'public-product'}],totalCount:55,productFilters:[{id:'availability'}],pageInfo:{hasNextPage:true,endCursor:'next-page'}}};}}};
 const request=new Request('https://www.seineshop.com/de/collections/charging-essentials?q=USB&sort=price-asc&size=24&filter='+encodeURIComponent(JSON.stringify(filters[0])));
 const result=await collectionLoader({context,params:{handle:'charging-essentials'},request});
 assert.equal(result.collection.title,'Charging Essentials');assert.equal(result.collection.searchTotal,55);assert.equal(result.collection.products.filters[0].id,'availability');
 assert.ok(calls[0].query.includes('CollectionSearch'));assert.equal(calls[0].variables.sortKey,'PRICE');assert.equal(calls[0].variables.first,24);assert.deepEqual(calls[0].variables.filters,filters);assert.equal(calls[0].variables.query,selectionSearchQuery('charging-essentials','USB'));
 calls.length=0;await collectionLoader({context,params:{handle:'everyday-carry'},request:new Request('https://www.seineshop.com/collections/everyday-carry?direction=previous&cursor=opaque&size=24')});
 assert.equal(calls[0].variables.last,24);assert.equal(calls[0].variables.startCursor,'opaque');
});
test('retired collection and discover links redirect directly in the same language and preserve query parameters',async()=>{
 for(const prefix of ['', '/jp','/de'])for(const [old,next]of Object.entries(retiredCatalogSelections))for(const type of ['collections','discover']){
  const request=new Request(`https://www.seineshop.com${prefix}/${type}/${old}?sort=price-asc`);
  const args={context:{},params:type==='collections'?{handle:old}:{section:old},request};
  await assert.rejects((type==='collections'?collectionLoader:discoveryLoader)(args),r=>r.status===301&&r.headers.get('Location')===`${prefix}/collections/${next}?sort=price-asc`);
 }
});
