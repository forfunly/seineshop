import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {indexLoader, resourceLoader, urlset, localEntries, readSitemapProducts} from '../app/lib/sitemaps.server.js';
const env = {PUBLIC_SITE_URL: 'https://www.seineshop.com', PUBLIC_INDEXABLE: 'true', PUBLIC_JOURNAL_INDEXABLE: 'true'};
const storefront = {query: async (query, {variables} = {}) => {
  if (query.includes('SeineSitemapProducts')) {
    const start = Number(variables.after || 0), end = Math.min(start + 250, 501);
    return {products:{nodes:Array.from({length:end-start},(_,i)=>{const n=variables.reverse?500-start-i:start+i;return {id:String(n+1),handle:n?`test-product-${n}`:'test-product',updatedAt:'2026-10-29T00:00:00Z'};}),pageInfo:{hasNextPage:end<501,endCursor:String(end)}}};
  }
  if (query.includes('SeineSitemapNewArrivals')) return {products:{nodes:[{updatedAt:'2026-12-10T00:00:00Z'},{updatedAt:'2026-12-12T08:00:00Z'}]}};
  if (query.includes('SeineArticleModificationDates')) return {sitemap:{pagesCount:{count:0},resources:{items:[]}}};
  if (query.includes('SeineSitemapCounts')) return {products:{pagesCount:{count:3}},collections:{pagesCount:{count:1}},pages:{pagesCount:{count:0}}};
  if (query.includes('SeineSitemapCollections')) return {collections:{nodes:[{handle:'full',updatedAt:'2026-10-29T00:00:00Z',products:{nodes:[{id:'1'}]}},{handle:'empty',products:{nodes:[]}}],pageInfo:{hasNextPage:false,endCursor:null}}};
  if (query.includes('JournalCategoryArticles')) return {articles:{nodes:[{id:'published-1',handle:'how-to-buy-wholesale-phone-cases',title:'Wholesale guide',publishedAt:'2026-11-30T02:03:11Z',blog:{handle:'news',title:'News'}}],pageInfo:{hasNextPage:false}}};
  if (query.includes('ShopifyBlogArticlePaths')) return {articles:{nodes:[{handle:'how-to-buy-wholesale-phone-cases',blog:{handle:'news'}}],pageInfo:{hasNextPage:false}}};
  if (query.includes('SeineSitemapPolicies')) return {shop:{privacyPolicy:{handle:'privacy-policy'},refundPolicy:null}};
  return {sitemap:{resources:{items:variables.type === 'PAGE' ? [{handle:'contact'}] : [{handle:'test-product',updatedAt:'2026-10-29T00:00:00Z'}]}}};
}};
const args = (resource, overrides={}) => ({request:new Request('https://www.seineshop.com/sitemap.xml'),context:{env:{...env,...overrides},storefront},params:{language:'en',resource}});
test('index is flat, language-scoped and keeps every product shard',async()=>{
 const xml=await (await indexLoader(args())).text();
 assert.equal((xml.match(/<sitemap>/g)||[]).length,27);
 for(const path of ['products-1','products-3','collections-1','articles-1','blog-collections-1','blog-tags-1','pages-1','policies-1']) assert.ok(xml.includes(`/sitemap.en.${path}.xml`));
 assert.ok(!xml.includes('sitemap-static'));
});
test('catalog indexing gate and staging remain protected',async()=>{
 const xml=await (await indexLoader(args('',{PUBLIC_INDEXABLE:'false'}))).text();
 assert.ok(!xml.includes('products-'));assert.ok(xml.includes('articles-'));
 const a=args();a.request=new Request('https://preview.example/sitemap.xml');
 assert.ok(!(await (await indexLoader(a)).text()).includes('<sitemap>'));
});
test('pages fallback lists only real custom routes, collections omit empty ones',async()=>{
 const pages=await (await resourceLoader(args('pages-1'))).text();assert.ok(pages.includes('/support'));assert.ok(pages.includes('/wholesale'));assert.ok(pages.includes('/discover/new-arrivals')); for (const handle of ['eu-top-rankings','trending-products','certified-products','brand-distributor','handpicked-brands']) assert.ok(!pages.includes(`/discover/${handle}`));assert.ok(!pages.includes('/account'));assert.ok(!pages.includes('/dropshipping'));assert.ok(!pages.includes('/api/'));
 for (const language of ['en', 'ja', 'de']) {
  const a=args('pages-1'); a.params.language=language;
  const xml=await (await resourceLoader(a)).text();
  assert.doesNotMatch(xml, /\/(?:agents\.md|llms(?:-full)?\.txt)/);
 }
 const collections=await (await resourceLoader(args('collections-1'))).text();assert.ok(collections.includes('/collections/full'));assert.ok(!collections.includes('/collections/empty'));
});
test('blog paths match canonical article and global tag routes',()=>{
 assert.ok(localEntries('articles').every(e=>e.path.startsWith('/blog/')));
 assert.ok(localEntries('blog-tags').every(e=>e.path.startsWith('/blog/tag/')));
 assert.equal(localEntries('articles',0).length,0);
});
test('invalid language, page and type return 404',async()=>{
 for(const resource of ['products-0','products-4','products-1junk','articles-2','unknown-1']) await assert.rejects(resourceLoader(args(resource)), e=>e.status===404);
 const a=args('products-1');a.params.language='zh';await assert.rejects(resourceLoader(a),e=>e.status===404);
});
test('XML escapes, deduplicates and omits invented modification times',()=>{
 const xml=urlset([{path:'/pages/a&b'},{path:'/pages/a&b'},{path:'/support',updatedAt:'invalid'}],'https://www.seineshop.com');
 assert.equal((xml.match(/<url>/g)||[]).length,2);assert.ok(xml.includes('a&amp;b'));assert.ok(!xml.includes('<lastmod>'));
});

test('Japanese and German sitemaps prefix every resource URL', async () => {
 for (const [language, prefix] of [['ja','jp'], ['de','de']]) {
  const a=args('products-1'); a.params.language=language;
  const xml=await (await resourceLoader(a)).text();
  assert.ok(xml.includes(`https://www.seineshop.com/${prefix}/products/test-product`));
 }
});

 test('language alternates are reciprocal and include self plus default', async () => {
  let expected;
  for (const language of ['en', 'ja', 'de']) {
   const a=args('products-1'); a.params.language=language;
   const xml=await (await resourceLoader(a)).text();
   const links=[...xml.slice(0,xml.indexOf('</url>')).matchAll(/<xhtml:link[^>]+\/>/g)].map(m=>m[0]);
   assert.equal(links.length,4);
   assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
   assert.ok(links.some(link=>link.includes('hreflang="ja"') && link.includes('/jp/products/')));
   if(expected) assert.deepEqual(links,expected); else expected=links;
  }
 });
 test('images come from Shopify resources and escape query parameters', async () => {
  const a=args('products-1');
  a.context={...a.context,storefront:{query:async(query, options)=>query.includes('SeineSitemapProducts')
   ? {products:{nodes:[{id:'photo',handle:'photo',featuredImage:{url:'https://cdn.shopify.com/image.jpg?v=1&width=900'}}],pageInfo:{hasNextPage:false}}}
   : storefront.query(query, options)}};
  const xml=await (await resourceLoader(a)).text();
  assert.ok(xml.includes('<image:loc>https://cdn.shopify.com/image.jpg?v=1&amp;width=900</image:loc>'));
  assert.ok(!urlset([{path:'/photo',image:'javascript:alert(1)'}],env.PUBLIC_SITE_URL).includes('<image:image>'));
 });

test('root sitemap filenames match the router as one parameter', async () => {
 const {matchPath} = await import('react-router');
 const {sitemapPath} = await import('../app/lib/sitemaps.server.js');
 for (const language of ['en','ja','de']) {
  const result = matchPath(':sitemap.xml', sitemapPath('products', 10, language));
  assert.equal(result.params.sitemap, `sitemap.${language}.products-10`);
 }
});

 test('Shopify relative image filepaths resolve to the shop CDN', async () => {
  const {sitemapImageUrl} = await import('../app/lib/sitemaps.server.js');
  assert.equal(sitemapImageUrl('files/b20a.webp', 'ps83if-c4.myshopify.com'), 'https://ps83if-c4.myshopify.com/cdn/shop/files/b20a.webp');
  assert.equal(sitemapImageUrl('javascript:alert(1)', 'ps83if-c4.myshopify.com'), undefined);
 });

test('navigation sections enter each collection sitemap only once published with products', async () => {
 const {catalogSections} = await import('../app/data/catalog-sections.js');
 for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
  const a = args('collections-1');
  a.params.language = language;
  a.context.storefront = {query: async (query, options) => query.includes('SeineSitemapCollections')
    ? {collections: {nodes: catalogSections.slice(0, 2).map(([, handle], index) => ({handle, products: {nodes: index ? [] : [{id: '1'}]}})), pageInfo: {hasNextPage: false}}}
    : storefront.query(query, options)};
  const xml = await (await resourceLoader(a)).text();
  assert.ok(xml.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}/collections/new-arrivals</loc>`));
  assert.ok(!xml.includes('/collections/best-sellers'));
  assert.ok(!xml.includes('/collections/certified-products'));
 }
});

test('public support pages are present and personal tooling and empty offers are absent', async () => {
 const {indexableHelpPaths} = await import('../app/data/header-destinations.js');
 for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
  const a = args('pages-1');
  a.params.language = language;
  const xml = await (await resourceLoader(a)).text();
  assert.equal(xml.split(`<loc>${env.PUBLIC_SITE_URL}${prefix}/help/payment-methods</loc>`).length - 1, 1);
  for (const path of ['/support', '/page/order-tracking', '/wholesale', ...indexableHelpPaths]) assert.equal(xml.split(`<loc>${env.PUBLIC_SITE_URL}${prefix}${path}</loc>`).length - 1, 1);
  for (const path of ['/wishlist', '/downloads', '/account/credits', '/image-search', '/help/coupons', '/api/catalog', '/api/contact']) assert.ok(!xml.includes(path));
 }
});

test('base and Pro collections contribute only their own nonempty child URLs', async () => {
  const a = args('collections-1');
  a.params.language = 'de';
  const pageInfo = {hasNextPage: false, endCursor: null};
  a.context.storefront = {query: (query, options) => {
    if (query.includes('SeineSitemapCollections')) return {collections:{nodes:['iphone-18','iphone-18-pro','iphone-17-pro-max','iphone-duo'].map(handle=>({handle,products:{nodes:[{id:handle}]}})),pageInfo}};
    if (query.includes('IphoneProSitemapMembers')) return {collection:{products:{nodes:[{productType:options.variables.handle==='iphone-18'?'Phone Cases':'Screen Protectors'}],pageInfo}}};
    return storefront.query(query, options);
  }};
  const xml = await (await resourceLoader(a)).text();
  for(const path of ['iphone-18','iphone-18-cases','iphone-18-pro','iphone-18-pro-screen-protectors','iphone-17-pro-max','iphone-17-pro-max-screen-protectors','iphone-duo','iphone-duo-screen-protectors']) assert.ok(xml.includes(`<loc>https://www.seineshop.com/de/collections/${path}</loc>`),path);
  for(const path of ['iphone-18-screen-protectors','iphone-18-pro-cases','iphone-17-pro-max-cases','iphone-duo-cases']) assert.ok(!xml.includes(`<loc>https://www.seineshop.com/de/collections/${path}</loc>`),path);
});


test('registered empty Apple navigation pages stay outside every collection sitemap', async () => {
  const emptyHandles = ['apple-accessories', 'iphone-accessories', 'ipad-accessories', 'ipod-accessories', 'macbook-accessories', 'airpods-accessories', 'apple-airtag-accessories', 'apple-pencil-accessories', 'apple-homeview-accessories'];
  for (const language of ['en', 'ja', 'de']) {
    const a = args('collections-1');
    a.params.language = language;
    a.context.storefront = {query: async (query, options) => query.includes('SeineSitemapCollections')
      ? {collections: {nodes: [{handle: 'full', products: {nodes: [{id: '1'}]}}, ...emptyHandles.map((handle) => ({handle, products: {nodes: []}}))], pageInfo: {hasNextPage: false}}}
      : storefront.query(query, options)};
    const xml = await (await resourceLoader(a)).text();
    for (const handle of emptyHandles) assert.ok(!xml.includes(`/collections/${handle}`));
  }
});

test('Shopify articles use canonical blog paths in localized article and collection sitemaps', async () => {
 const post = '/blog/business-thrive/how-to-buy-wholesale-phone-cases';
 for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
  for (const [resource, path] of [['articles-1', post], ['blog-collections-1', '/blog/']]) {
   const a = args(resource);
   a.params.language = language;
   const xml = await (await resourceLoader(a)).text();
   assert.ok(xml.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}${path}</loc>`));
   assert.ok(!xml.includes('/blog/how-to-buy-wholesale-phone-cases'));
  }
 }
});

test('published delivery and return policies appear once with reciprocal localized URLs', async () => {
 for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
  const a = args('policies-1');
  a.params.language = language;
  a.context.storefront = {query: (query, options) => query.includes('SeineSitemapPolicies')
   ? {shop: {shippingPolicy: {handle: 'shipping-policy'}, refundPolicy: {handle: 'refund-policy'}}}
   : storefront.query(query, options)};
  const xml = await (await resourceLoader(a)).text();
  for (const handle of ['shipping-policy', 'refund-policy']) {
   assert.equal(xml.split(`<loc>${env.PUBLIC_SITE_URL}${prefix}/policies/${handle}</loc>`).length - 1, 1);
   for (const [code, languagePrefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
    assert.ok(xml.includes(`hreflang="${code}" href="${env.PUBLIC_SITE_URL}${languagePrefix}/policies/${handle}"`));
   }
  }
  assert.ok(!xml.includes('/support#'));
 }
});

test('FAQ topic and question states never create additional sitemap URLs', async () => {
 for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
  const a = args('pages-1'); a.params.language = language;
  const response = await resourceLoader(a);
  assert.match(response.headers.get('content-type'), /charset=utf-8/i);
  const xml = await response.text();
  assert.equal(xml.split(`<loc>${env.PUBLIC_SITE_URL}${prefix}/help/faq</loc>`).length - 1, 1);
  assert.doesNotMatch(xml, /(?:question|topic)=/);
 }
});

test('lastmod accepts only real W3C calendar dates and zoned times without inventing precision', () => {
 const valid = ['2026-12-02', '2024-02-29', '2026-12-02T10:30Z', '2026-12-02T10:30:12.125+08:00'];
 for (const updatedAt of valid) assert.ok(urlset([{path:'/dated',updatedAt}],env.PUBLIC_SITE_URL).includes(`<lastmod>${updatedAt}</lastmod>`), updatedAt);
 const invalid = [undefined, null, '', '123', 'December 2, 2026', '2026-2-2', '2026-02-29', '2026-02-30', '2026-04-31', '0000-01-01', '2026-13-01', '2026-00-01', '2026-01-00', '2026-12-02T24:00:00Z', '2026-12-02T10:60:00Z', '2026-12-02T10:30:60Z', '2026-12-02T10:30:00', '2026-12-02T10:30:00+25:00', '2026-12-02T10:30:00+08:60', 1796169600000];
 for (const updatedAt of invalid) assert.doesNotMatch(urlset([{path:'/undated',updatedAt}],env.PUBLIC_SITE_URL), /<lastmod>/, String(updatedAt));
});

test('real remote resource and local editorial modification dates survive all language mappings', async () => {
 for (const [language,prefix] of [['en',''],['ja','/jp'],['de','/de']]) {
  for (const [resource,path,date] of [['products-1','/products/test-product','2026-10-29T00:00:00Z'],['collections-1','/collections/full','2026-10-29T00:00:00Z'],['pages-1','/pages/about','2026-11-15T12:30:00+02:00'],['articles-1','/blog/product-trend/iphone-18-pro-max-case-review','2026-11-01T08:00:00Z']]) {
   const a=args(resource);a.params.language=language;
   a.context.storefront={query:(query,options)=>query.includes('SeineSitemapResources')&&options.variables.type==='PAGE'
    ? {sitemap:{resources:{items:[{handle:'about',updatedAt:date}]}}}:storefront.query(query,options)};
   const xml=await (await resourceLoader(a)).text();
   const entry=[...xml.matchAll(/<url>[\s\S]*?<\/url>/g)].map(m=>m[0]).find(block=>block.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}${path}</loc>`));
   assert.ok(entry,path);assert.ok(entry.includes(`<lastmod>${date}</lastmod>`),entry);
   assert.equal((entry.match(/<xhtml:link/g)||[]).length,4);
  }
 }
});

test('Shopify publication dates do not masquerade as article modification dates', async () => {
 const a=args('articles-1');
 a.context.storefront={query:(query,options)=>query.includes('ShopifyBlogArticlePaths')
  ? {articles:{nodes:[{handle:'only-published',publishedAt:'2026-12-01T00:00:00Z',blog:{handle:'journal'}}],pageInfo:{hasNextPage:false}}}:storefront.query(query,options)};
 const xml=await (await resourceLoader(a)).text();
 const entry=[...xml.matchAll(/<url>[\s\S]*?<\/url>/g)].map(m=>m[0]).find(block=>block.includes('/blogs/journal/only-published</loc>'));
 assert.ok(entry);assert.doesNotMatch(entry,/<lastmod>/);
});

test('packaging service appears once per language in pages only with its confirmed content date, never query variants', async () => {
 for (const [language,prefix] of [['en',''],['ja','/jp'],['de','/de']]) {
  for (const resource of ['pages-1','products-1','collections-1','articles-1','blog-collections-1','blog-tags-1','policies-1']) {
   const a=args(resource);a.params.language=language;
   a.request=new Request('https://www.seineshop.com/sitemap.xml?handle=example&utm_source=test');
   const xml=await (await resourceLoader(a)).text();
   const loc=`<loc>${env.PUBLIC_SITE_URL}${prefix}/labeling-and-packaging-service</loc>`;
   assert.equal(xml.split(loc).length-1,resource==='pages-1'?1:0,resource);
   assert.doesNotMatch(xml, /<loc>[^<]*\?/);
   if(resource==='pages-1') {
    const entries=[...xml.matchAll(/<url>[\s\S]*?<\/url>/g)].map(m=>m[0]);
    assert.ok(entries.find(block=>block.includes(loc)).includes('<lastmod>2026-12-02</lastmod>'));
    for(const [path,date] of [['/support','2026-12-03'],['/help/api','2026-11-27']]) assert.ok(entries.find(block=>block.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}${path}</loc>`)).includes(`<lastmod>${date}</lastmod>`),path);
   }
  }
 }
});

test('local editorial articles without updatedAt omit lastmod rather than falling back to publication', async () => {
 const {build} = await import('esbuild');
 const result = await build({
  entryPoints: [fileURLToPath(new URL('../app/lib/sitemaps.server.js', import.meta.url))],
  bundle: true, write: false, platform: 'node', format: 'esm',
  plugins: [{name: 'editorial-date-fixture', setup(builder) {
   builder.onLoad({filter: /[\\/]data[\\/]journal\.json$/}, () => ({loader: 'json', contents: JSON.stringify([
    {handle:'publication-only',blog:{handle:'journal'},publishedAt:'2026-01-01T00:00:00Z'},
    {handle:'modified',blog:{handle:'journal'},publishedAt:'2026-01-01T00:00:00Z',updatedAt:'2026-02-01T00:00:00Z'},
   ])}));
  }}],
 });
 const fixture = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
 const entries = fixture.localEntries('articles', Date.parse('2026-12-02'));
 assert.equal(entries.length,2);
 assert.doesNotMatch(fixture.urlset([entries[0]],env.PUBLIC_SITE_URL), /<lastmod>/);
 assert.match(fixture.urlset([entries[1]],env.PUBLIC_SITE_URL), /<lastmod>2026-02-01T00:00:00Z<\/lastmod>/);
});

test('only verified substantive static edits receive fixed lastmod, never the request clock', async () => {
 for (const [language,prefix] of [['en',''],['ja','/jp'],['de','/de']]) {
  const a=args('pages-1');a.params.language=language;
  const xml=await (await resourceLoader(a)).text();
  const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
  for(const path of ['/help/faq','/help/payment-methods','/help/why-choose-us','/wholesale','/labeling-and-packaging-service']) {
   const entry=entries.find(e=>e.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}${path}</loc>`));
   assert.ok(entry?.includes('<lastmod>2026-12-02</lastmod>'),path);
  }
  const home=entries.find(e=>e.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}/</loc>`));
  assert.match(home, /<lastmod>2026-12-17<\/lastmod>/);
  for(const [path,date] of [['/collections','2026-11-27'],['/support','2026-12-03'],['/page/order-tracking','2026-11-12'],['/discover/b20a','2026-11-01'],['/help/contact','2026-12-03'],['/help/api','2026-11-27'],['/help/ai-assistant-setup-guide','2026-11-27']]) {
   const entry=entries.find(e=>e.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}${path}</loc>`));
   assert.ok(entry?.includes(`<lastmod>${date}</lastmod>`),path);
  }
  // New arrivals listing: newest update among its 24 newest products, not the request clock.
  const arrivals=entries.find(e=>e.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}/discover/new-arrivals</loc>`));
  assert.match(arrivals, /<lastmod>2026-12-12T08:00:00Z<\/lastmod>/);
  // Every pages entry now carries a trusted date.
  assert.ok(entries.every(e=>e.includes('<lastmod>')));
 }
});

test('new arrivals omit lastmod when any listed product lacks a trusted date', async () => {
 const a=args('pages-1');
 a.context={...a.context,storefront:{query:async(query,options)=>query.includes('SeineSitemapNewArrivals')
  ? {products:{nodes:[{updatedAt:'2026-12-10T00:00:00Z'},{updatedAt:'bad'}]}}
  : storefront.query(query,options)}};
 const xml=await (await resourceLoader(a)).text();
 const entry=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]).find(e=>e.includes('/discover/new-arrivals</loc>'));
 assert.ok(entry && !entry.includes('<lastmod>'));
});

test('blog listings and tags take the newest listed article date, or omit it when one is unknown', async () => {
 const {mergeEntryDates} = await import('../app/lib/sitemaps.server.js');
 assert.deepEqual(mergeEntryDates([{path:'/blog/',updatedAt:'2026-11-01T08:00:00Z'},{path:'/blog/',updatedAt:'2026-12-01'},{path:'/x',updatedAt:'2026-01-01'}]),
  [{path:'/blog/',updatedAt:'2026-12-01'},{path:'/x',updatedAt:'2026-01-01'}]);
 assert.deepEqual(mergeEntryDates([{path:'/blog/',updatedAt:'2026-11-01'},{path:'/blog/'}]),[{path:'/blog/'}]);
 const dated=args('blog-collections-1');
 dated.context={...dated.context,storefront:{query:async(query,options)=>query.includes('SeineArticleModificationDates')
  ? {sitemap:{pagesCount:{count:1},resources:{items:[{handle:'how-to-buy-wholesale-phone-cases',updatedAt:'2026-12-05T01:00:00Z'}]}}}
  : storefront.query(query,options)}};
 for (const [resource, context] of [['blog-collections-1', dated.context]]) {
  const a=args(resource); a.context=context;
  const xml=await (await resourceLoader(a)).text();
  const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
  assert.ok(entries.length>0);
  const blog=entries.find(e=>e.includes('<loc>https://www.seineshop.com/blog/</loc>'));
  assert.match(blog, /<lastmod>2026-12-05T01:00:00Z<\/lastmod>/);
  assert.equal(entries.filter(e=>e.includes('<loc>https://www.seineshop.com/blog/</loc>')).length,1);
 }
 // Without a native date for the Shopify article, the listing that contains it omits lastmod.
 const xml=await (await resourceLoader(args('blog-collections-1'))).text();
 const blog=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]).find(e=>e.includes('<loc>https://www.seineshop.com/blog/</loc>'));
 assert.ok(blog && !blog.includes('<lastmod>'));
 const tags=await (await resourceLoader(args('blog-tags-1'))).text();
 for (const entry of [...tags.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1])) assert.match(entry, /<lastmod>/);
});

test('native ARTICLE sitemap modification times attach only to unambiguous canonical article paths', async () => {
 const a=args('articles-1');a.params.language='ja';const calls=[];
 a.context.storefront={query:(query,options)=>{
  if(query.includes('SeineArticleModificationDates')) {calls.push(options.variables.page);return {sitemap:{pagesCount:{count:2},resources:{items:options.variables.page===1?[{handle:'dated',updatedAt:'2026-12-01T10:00:00Z'},{handle:'shared',updatedAt:'2026-12-01T11:00:00Z'}]:[{handle:'dup-native',updatedAt:'2026-12-01T12:00:00Z'},{handle:'dup-native',updatedAt:'2026-12-01T13:00:00Z'}]}}};}
  if(query.includes('ShopifyBlogArticlePaths')) return {articles:{nodes:[['dated','news'],['shared','alpha'],['shared','beta'],['dup-native','news'],['not-matched','news']].map(([handle,blog])=>({handle,blog:{handle:blog}})),pageInfo:{hasNextPage:false}}};
  return storefront.query(query,options);
 }};
 const xml=await (await resourceLoader(a)).text();
 const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
 assert.deepEqual(calls,[1,2]);
 assert.match(entries.find(e=>e.includes('/jp/blogs/news/dated</loc>')),/<lastmod>2026-12-01T10:00:00Z<\/lastmod>/);
 for(const path of ['/alpha/shared','/beta/shared','/news/dup-native','/news/not-matched'])assert.doesNotMatch(entries.find(e=>e.includes(path+'</loc>')),/<lastmod>/);
});

test('unavailable native article date feed does not quietly output a partial successful sitemap',async()=>{
 const a=args('articles-1');
 a.context.storefront={query:(query,options)=>query.includes('SeineArticleModificationDates')?{errors:[{message:'not available'}]}:storefront.query(query,options)};
 await assert.rejects(resourceLoader(a));
});

test('new information entries have unique canonical dated URLs, inquiry utilities stay excluded in every language', async () => {
 for (const [language,prefix] of [['en',''],['ja','/jp'],['de','/de']]) {
  const a=args('pages-1');a.params.language=language;
  const response=await resourceLoader(a);
  assert.match(response.headers.get('content-type'), /application\/xml; charset=utf-8/);
  const xml=await response.text();
  const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]);
  for (const handle of ['about-us','intellectual-property']) {
   const matching=entries.filter(e=>e.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}/help/${handle}</loc>`));
   assert.equal(matching.length,1);
   assert.ok(matching[0].includes('<lastmod>2026-12-03</lastmod>'));
   assert.equal((matching[0].match(/<xhtml:link/g)||[]).length,4);
  }
  for(const handle of ['sourcing','feedback']) assert.ok(!xml.includes(`/help/${handle}`));
 }
});


test('private order review never enters sitemap index or localized public pages', async () => {
 assert.ok(!(await (await indexLoader(args())).text()).includes('order-review'));
 for(const language of ['en','ja','de']) {const a=args('pages-1');a.params.language=language;assert.ok(!(await (await resourceLoader(a)).text()).includes('order-review'));}
});

const productConnection = (nodes, hasNextPage = false, endCursor = null) =>
 ({products:{nodes,pageInfo:{hasNextPage,endCursor}}});
const publicProduct = (id, extra = {}) => ({id,handle:`product-${id}`,updatedAt:'2026-11-01T12:02:00Z',...extra});

test('public Product catalog overrides inflated native shard counts and generated feed timestamps', async () => {
 const a=args('products-1');
 a.context.storefront={query:(query,options)=>query.includes('SeineSitemapProducts')
  ? productConnection([publicProduct('one')])
  : query.includes('SeineSitemapCounts') ? {products:{pagesCount:{count:45}},pages:{pagesCount:{count:0}}}
  : query.includes('SeineSitemapResources')&&options.variables.type==='PRODUCT'
   ? {sitemap:{resources:{items:[{handle:'product-one',updatedAt:'2026-12-04T12:00:00Z'}]}}}
   : storefront.query(query,options)};
 const index=await (await indexLoader(a)).text();
 assert.ok(index.includes('/sitemap.en.products-1.xml'));
 assert.ok(!index.includes('/sitemap.en.products-2.xml'));
 const xml=await (await resourceLoader(a)).text();
 assert.match(xml, /<lastmod>2026-11-01T12:02:00Z<\/lastmod>/);
 assert.ok(!xml.includes('2026-12-04T12:00:00Z'));
 a.params.resource='products-40';
 await assert.rejects(resourceLoader(a),e=>e.status===404);
});

test('every public product appears once across real 250-item shard boundaries in each language', async () => {
 for(const language of ['en','ja','de']) {
  const all=[];
  for(let page=1;page<=3;page++) {
   const a=args(`products-${page}`);a.params.language=language;
   const xml=await (await resourceLoader(a)).text();
   const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
   assert.equal(locs.length,page===3?1:250);
   all.push(...locs);
  }
  assert.equal(all.length,501);assert.equal(new Set(all).size,501);
 }
});

test('sold-out public products remain eligible and an empty catalog has no product shards', async () => {
 const a=args('products-1');
 a.context.storefront={query:(query,options)=>query.includes('SeineSitemapProducts')
  ? productConnection([publicProduct('sold-out',{availableForSale:false})]) : storefront.query(query,options)};
 assert.match(await (await resourceLoader(a)).text(), /products\/product-sold-out/);
 a.context.storefront={query:(query,options)=>query.includes('SeineSitemapProducts')
  ? productConnection([]) : storefront.query(query,options)};
 assert.doesNotMatch(await (await indexLoader(a)).text(),/\.products-/);
 await assert.rejects(resourceLoader(a),e=>e.status===404);
});

test('partial responses, repeated identities and stalled cursors never produce a successful partial product map', async () => {
 const invalid = [
  () => ({errors:[{message:'upstream unavailable'}]}),
  () => ({products:{nodes:[]}}),
  () => productConnection([],true,'next'),
  () => productConnection([publicProduct('a'),publicProduct('a')]),
  () => productConnection([publicProduct('a'),publicProduct('b',{handle:'product-a'})]),
  () => productConnection([publicProduct('a',{handle:'invalid?query'})]),
  (_q,{variables}) => productConnection([publicProduct(`${variables.reverse?'back':'front'}-${variables.after?'b':'a'}`)],true,'loop'),
 ];
 for(const query of invalid) await assert.rejects(readSitemapProducts({query}),/sitemap|Sitemap/);
});

test('a complete manifest is shared inside a request, store-scoped and failures are retried', async () => {
 const a=args('products-1');let reads=0,runs=0;const keys=[];
 const sf={...storefront,getShopifyDomain:()=> 'public-shop.example',CacheCustom:(value)=>value,
  query:(query,options)=>query.includes('SeineSitemapProducts')
   ? (reads++,productConnection([publicProduct('cached')])) : storefront.query(query,options)};
 a.context.storefront=sf;
 a.context.catalogCache={run:async(options,fn)=>{runs++;keys.push(options.cacheKey);assert.equal(options.cacheStrategy.staleWhileRevalidate,0);const value=await fn();assert.ok(options.shouldCacheResult(value));return value;}};
 await indexLoader(a);await resourceLoader(a);
 assert.equal(reads,2);assert.equal(runs,1);assert.ok(keys[0].includes('public-shop.example'));
 let attempts=0;
 a.context.storefront={...sf,query:(query,options)=>query.includes('SeineSitemapProducts')
  ? (++attempts<=2?{errors:[{message:'temporary'}]}:productConnection([publicProduct('recovered')])) : storefront.query(query,options)};
 await assert.rejects(indexLoader(a));
 assert.match(await (await resourceLoader(a)).text(),/product-recovered/);
 assert.equal(attempts,4);
});

test('complete catalog homepage enters each page sitemap only with public products', async () => {
 for (const [language, prefix] of [['en', ''], ['ja', '/jp'], ['de', '/de']]) {
  const a = args('pages-1');
  a.params.language = language;
  const xml = await (await resourceLoader(a)).text();
  assert.equal(xml.split(`<loc>${env.PUBLIC_SITE_URL}${prefix}/collections/all</loc>`).length - 1, 1);
  assert.match(xml, /\/collections\/all<\/loc>\s*<lastmod>2026-12-09<\/lastmod>/);
  assert.ok(!xml.includes('cursor='));
  assert.ok(!xml.includes('/pages/contact</loc>'));
  assert.equal(xml.split(`<loc>${env.PUBLIC_SITE_URL}${prefix}/help/contact</loc>`).length - 1, 1);
  a.context = {...a.context, storefront: {query: (query, options) => query.includes('SeineSitemapProducts')
   ? {products: {nodes: [], pageInfo: {hasNextPage: false}}}
   : storefront.query(query, options)}};
  const empty = await (await resourceLoader(a)).text();
  assert.ok(!empty.includes('/collections/all</loc>'));
 }
});


test('phone editorial dates reach parent and real children without replacing newer native dates', async () => {
 const a=args('collections-1');
 const pageInfo={hasNextPage:false,endCursor:null};
 a.context.storefront={query:(query,options)=> {
  if(query.includes('SeineSitemapCollections')) return {collections:{nodes:[
   {handle:'iphone-duo',updatedAt:'2026-11-12T00:00:00Z',products:{nodes:[{id:'1'}]}},
   {handle:'iphone-18',updatedAt:'2026-12-16T12:00:00Z',products:{nodes:[{id:'2'}]}},
   {handle:'unrelated',updatedAt:'2026-11-01T00:00:00Z',products:{nodes:[{id:'3'}]}},
  ],pageInfo}};
  if(query.includes('IphoneProSitemapMembers')) return {collection:{products:{nodes:[{productType:'Phone Cases'}],pageInfo}}};
  return storefront.query(query,options);
 }};
 const xml=await (await resourceLoader(a)).text();
 const entries=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([,entry])=>entry);
 for(const [handle,date] of [['iphone-duo','2026-12-15'],['iphone-duo-cases','2026-12-15'],['iphone-18','2026-12-16T12:00:00Z'],['iphone-18-cases','2026-12-16T12:00:00Z'],['unrelated','2026-11-01T00:00:00Z']]) {
  const entry=entries.find(e=>e.includes(`/collections/${handle}</loc>`));
  assert.ok(entry?.includes(`<lastmod>${date}</lastmod>`),handle);
 }
});


test('curated selection maps include only populated canonical listings and exclude retired ranking URLs',async()=>{
 const a=args('collections-1');
 a.context={...a.context,storefront:{query:async(query,options)=>{
  const result=await storefront.query(query,options);
  if(query.includes('SeineSitemapCollections'))return {...result,everyday:{nodes:[{id:'published'}]},charging:{nodes:[]},collections:{...result.collections,nodes:[...result.collections.nodes,{handle:'eu-top-rankings',products:{nodes:[{id:'legacy'}]}},{handle:'trending-products',products:{nodes:[{id:'legacy-2'}]}}]}};
  return result;
 }}};
 for(const [language,prefix]of [['en',''],['ja','/jp'],['de','/de']]){
  a.params.language=language;const xml=await(await resourceLoader(a)).text();
  assert.ok(xml.includes(`<loc>${env.PUBLIC_SITE_URL}${prefix}/collections/everyday-carry</loc>`));
  assert.ok(xml.includes('<lastmod>2026-12-16</lastmod>'));
  for(const handle of ['charging-essentials','eu-top-rankings','trending-products'])assert.ok(!xml.includes(`/collections/${handle}</loc>`));
 }
});
