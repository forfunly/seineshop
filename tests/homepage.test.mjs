import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement, Fragment} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider} from 'react-router';
import {HOME_CATEGORIES} from '../app/data/homepage.js';
import {homepageMerchandising, homepageCategories, homepageBrands, loadHomepage, HOME_MERCHANDISING_QUERY, HOME_CATEGORIES_QUERY, HOME_BRANDS_QUERY} from '../app/lib/homepage.server.js';

const product = {id:'gid://shopify/Product/1', title:'Example accessory', handle:'example-accessory', vendor:'Example Brand', featuredImage:{url:'https://cdn.shopify.com/example.jpg',width:600,height:600},priceRange:{minVariantPrice:{amount:'2.27',currencyCode:'USD'}}};
const merchandising = {newest:{nodes:[product]},best:{products:{nodes:[product]}},certified:null,...Object.fromEntries(['straps','bands','holders','wireless','cables','banks'].map(key=>[key,{nodes:[]}]))};
const categoryData = Object.fromEntries(HOME_CATEGORIES.map(([key])=>[key,{nodes:[product]}]));
const brands = Object.fromEntries(['ycaden','hatPrince','dux','nillkin','enkay','rock','baseus','hoco','sanag','usams','imak','mcdodo'].map(key=>[key,{nodes:[]} ]));
brands.ycaden.nodes = [product,product,{...product,id:'2',vendor:'Seine Shop'}];

test('unpopulated curated selections and certification stay empty without inventing evidence',()=>{
 const result=homepageMerchandising(merchandising);
 assert.equal(result.newest[0].priceRange.minVariantPrice.amount,'2.27');
 assert.equal(result.best.length,1);
 for(const key of ['everyday','charging','certified']) assert.deepEqual(result[key],[]);
 assert.throws(()=>homepageMerchandising({...merchandising,straps:undefined}));
 assert.throws(()=>homepageMerchandising({...merchandising,errors:[{message:'partial'}]}));
});
test('featured categories use real images and encoded searchable destinations, including empty and incomplete responses',()=>{
 const result=homepageCategories(categoryData);
 assert.equal(result.length,18);
 assert.equal(new URL(result.find(x=>x.key==='carplay').href,'https://example.test').searchParams.get('q'),'CarPlay adapter');
 assert.equal(homepageCategories({...categoryData,iphone:{nodes:[]}}).length,17);
 assert.throws(()=>homepageCategories({...categoryData,iphone:undefined}));
});
test('brand cards come from actual product vendors and link to that vendor, without own-brand duplicates',()=>{
 const result=homepageBrands(brands);
 assert.equal(result.length,1);
 assert.equal(result[0].label,'Example Brand');
 assert.equal(result[0].products.length,1);
 assert.equal(new URL(result[0].href,'https://example.test').searchParams.get('q'),'vendor:"Example Brand"');
 assert.throws(()=>homepageBrands({...brands,ycaden:undefined}));
 const partial={...brands};delete partial.hoco;assert.throws(()=>homepageBrands(partial));
});
test('one unavailable homepage source does not erase the other independently loaded sections',async()=>{
 const storefront={CacheShort:()=>({mode:'short'}),CacheLong:()=>({mode:'long'}),query:async(query)=>{
  if(query===HOME_CATEGORIES_QUERY)throw new Error('network');
  if(query===HOME_MERCHANDISING_QUERY)return merchandising;
  if(query===HOME_BRANDS_QUERY)return brands;
  throw new Error('Unexpected query');
 }};
 const result=await loadHomepage({storefront});
 assert.equal(result.merchandising.status,'ready');
 // Lower sections are deferred promises that settle independently and never reject.
 assert.equal(typeof result.brands.then,'function');
 assert.equal((await result.brands).status,'ready');
 assert.deepEqual(await result.categories,{status:'unavailable',value:null});
});

const output=new URL('../.cache/homepage-test.mjs',import.meta.url);
await build({stdin:{contents:`export {default as Homepage} from './app/routes/_index.jsx'; export {Footer} from './app/components/Footer.jsx';`,resolveDir:fileURLToPath(new URL('..',import.meta.url))},outfile:fileURLToPath(output),bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic',alias:{'~':fileURLToPath(new URL('../app',import.meta.url))},loader:{'.css':'text'}});
const {Homepage,Footer}=await import(output.href);
for(const [prefix,title,empty] of [['','Featured Categories','There are no everyday accessories to show yet.'],['/jp','注目のカテゴリー','現在、持ち歩き用アクセサリーはありません。'],['/de','Ausgewählte Kategorien','Derzeit sind keine Accessoires für unterwegs verfügbar.']]) {
 test(`${prefix||'English'}: homepage renders discoverable product/service links and truthful localized empty sections`,async()=>{
  const country={isoCode:'US',name:'United States',currency:{isoCode:'USD',symbol:'$'}};
  const handler=createStaticHandler([{id:'root',path:'/',loader:()=>({localization:{country,availableCountries:[country]}}),element:createElement(Fragment,null,createElement(Outlet),createElement(Footer)),children:[{path:':locale?',loader:()=>({merchandising:{status:'ready',value:homepageMerchandising(merchandising)},categories:{status:'ready',value:homepageCategories(categoryData)},brands:{status:'ready',value:homepageBrands(brands)}}),element:createElement(Homepage)}]}]);
  const context=await handler.query(new Request(`https://www.seineshop.com${prefix}/`));
  assert.equal(context.statusCode,200);
  const html=renderToStaticMarkup(createElement(StaticRouterProvider,{router:createStaticRouter(handler.dataRoutes,context),context,hydrate:false}));
  assert.ok(html.includes(title));assert.ok(html.includes(empty));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  for(const href of ['/products/example-accessory','/wholesale','/labeling-and-packaging-service','/help/payment-methods','/account/profile','/collections/everyday-carry','/collections/charging-essentials'])assert.ok(html.includes(`href="${prefix}${href}"`),href);
  assert.ok(html.includes('mailto:hello@seineshop.com'));
  assert.ok(html.includes('role="tablist"'));assert.ok(html.includes('aria-controls='));
  assert.doesNotMatch(html,/trustpilot|5\.0 stars|certified badge/i);
  assert.match(html,/id="home-store-review-form"/);
  assert.match(html,/name="rating"/);
  assert.match(html,/name="user_email"/);
 });
}

test('curated selections balance groups, omit unavailable and repeated products and preserve real money',()=>{
 const p=(id,extra={})=>({...product,id,availableForSale:true,...extra});
 const data={...merchandising,straps:{nodes:[p('s1'),product,p('sold',{availableForSale:false}),p('s2')]},bands:{nodes:[p('b1'),p('s1')]},holders:{nodes:[p('h1')]},wireless:{nodes:[p('w1'),p('s1')]},cables:{nodes:[p('c1')]},banks:{nodes:[p('w1'),p('p1')]}};
 const value=homepageMerchandising(data);
 assert.deepEqual(value.everyday.map(p=>p.id),['s1','b1','h1','s2']);
 assert.deepEqual(value.charging.map(p=>p.id),['w1','c1','p1']);
 assert.equal(value.charging[0].priceRange.minVariantPrice.amount,'2.27');
 assert.equal(value.newest.length,1);assert.equal(value.best.length,1);
});

test('homepage reads only the newest journal page and awaits only first-screen queries',async()=>{
 const {HOME_ARTICLES_QUERY}=await import('../app/lib/blog-categories.js');
 const {HOME_HERO_QUERY}=await import('../app/lib/homepage.server.js');
 const calls=[];
 let releaseArticles;
 const storefront={CacheShort:()=>({mode:'short'}),CacheLong:()=>({mode:'long'}),query:async(query,options)=>{
  calls.push({query,cache:options.cache?.mode});
  if(query===HOME_MERCHANDISING_QUERY)return merchandising;
  if(query===HOME_HERO_QUERY)return {iphone:{nodes:[product]},watch:{nodes:[]},stylus:{nodes:[product]}};
  if(query===HOME_ARTICLES_QUERY)return new Promise((resolve)=>{releaseArticles=()=>resolve({articles:{nodes:[{id:'a',handle:'qa-article',title:'QA article',publishedAt:'2026-01-01T00:00:00Z',blog:{handle:'news',title:'News'}}]}});});
  throw new Error('network');
 }};
 const result=await loadHomepage({storefront});
 assert.deepEqual(result.hero.value.map(({key})=>key),['iphone','stylus']);
 assert.equal(calls.filter(({query})=>query===HOME_ARTICLES_QUERY).length,1);
 assert.match(HOME_ARTICLES_QUERY,/articles\(first: 6,/);
 assert.doesNotMatch(HOME_ARTICLES_QUERY,/pageInfo/);
 assert.equal(calls.find(({query})=>query===HOME_CATEGORIES_QUERY).cache,'long');
 assert.equal(calls.find(({query})=>query===HOME_BRANDS_QUERY).cache,'long');
 releaseArticles();
 const articles=await result.articles;
 assert.equal(articles.status,'ready');
 assert.ok(articles.value.some((article)=>article.handle==='qa-article'));
 assert.equal((await result.certified).status,'unavailable');
});

test('deferred homepage sections render loading states before their data arrives',async()=>{
 const country={isoCode:'US',name:'United States',currency:{isoCode:'USD',symbol:'$'}};
 const pending=new Promise(()=>{});
 const handler=createStaticHandler([{id:'root',path:'/',loader:()=>({localization:{country,availableCountries:[country]}}),element:createElement(Fragment,null,createElement(Outlet),createElement(Footer)),children:[{path:':locale?',loader:()=>({merchandising:{status:'ready',value:homepageMerchandising(merchandising)},hero:{status:'ready',value:[]},categories:pending,brands:pending,certified:pending,articles:pending}),element:createElement(Homepage)}]}]);
 const context=await handler.query(new Request('https://www.seineshop.com/'));
 const html=renderToStaticMarkup(createElement(StaticRouterProvider,{router:createStaticRouter(handler.dataRoutes,context),context,hydrate:false}));
 assert.ok(html.includes('Featured Categories'));
 assert.ok(html.includes('Loading…'));
 assert.doesNotMatch(html,/temporarily unavailable/);
});
