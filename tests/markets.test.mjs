import test from 'node:test';
import assert from 'node:assert/strict';
import {marketReturnTo, isCountryCode} from '../app/lib/markets.js';
import {applyMarket, readMarketLocalization} from '../app/lib/markets.server.js';
const form = (currency='EUR') => new Map(Object.entries({country:'DE',language:'ja',currency,returnTo:'/products/charger?Color=White#details'}));
function setup(result={cart:{id:'cart'}}) {
 const events=[];
 return {events,context:{storefront:{i18n:{country:'US',language:'EN'},CacheNone:()=>({mode:'no-store'}),query:async()=>({localization:{availableCountries:[{isoCode:'DE',currency:{isoCode:'EUR'}}]}})},cart:{getCartId:()=> 'cart',updateBuyerIdentity:async(value)=>{events.push(value);return result;}},session:{set:(key,value)=>events.push({key,value})}}};
}
test('country and redirect validation blocks unsupported regions and external destinations',()=>{
 assert.equal(isCountryCode('invalid'),false);
 assert.equal(isCountryCode('Z1'),false);
 assert.equal(marketReturnTo('//evil.example','ja'),'/jp/');
 assert.equal(marketReturnTo('/\\evil.example','de'),'/de/');
 assert.equal(marketReturnTo('/products/charger?Color=White#details','ja'),'/jp/products/charger?Color=White#details');
 assert.equal(marketReturnTo('/','invalid'),null);
});
test('country change updates existing cart before saving preference and preserves variant URL',async()=>{
 const {context,events}=setup();const result=await applyMarket(form(),context);
 assert.equal(result.destination,'/jp/products/charger?Color=White#details');
 assert.deepEqual(events,[{countryCode:'DE'},{key:'marketCountry',value:'DE'}]);
});
test('tampered currency and failed cart repricing do not save a country',async()=>{
 const a=setup();assert.ok((await applyMarket(form('USD'),a.context)).error);assert.deepEqual(a.events,[]);
 const b=setup({errors:[{message:'unavailable'}]});assert.ok((await applyMarket(form(),b.context)).error);assert.equal(b.events.length,1);
});
test('new visitor does not get an empty cart created when saving preferences',async()=>{
 const {context,events}=setup();context.cart.getCartId=()=>undefined;
 assert.ok((await applyMarket(form(),context)).destination);
 assert.deepEqual(events,[{key:'marketCountry',value:'DE'}]);
});

const countries = [
 {isoCode:'US',name:'United States',currency:{isoCode:'USD'}},
 {isoCode:'NZ',name:'New Zealand',currency:{isoCode:'NZD'}},
];
test('newly opened Shopify country works without a code allowlist and closed country cannot mutate cart',async()=>{
 const {context,events}=setup(); let available=countries;
 context.storefront.query=async(_query,options)=>{
  assert.deepEqual(options.variables,{country:'US',language:'EN'});
  assert.deepEqual(options.cache,{mode:'no-store'});
  return {localization:{country:countries[0],availableCountries:available}};
 };
 const submitted=form('NZD');submitted.set('country','NZ');
 assert.ok((await applyMarket(submitted,context)).destination);
 assert.deepEqual(events,[{countryCode:'NZ'},{key:'marketCountry',value:'NZ'}]);
 events.length=0;available=[countries[0]];
 assert.ok((await applyMarket(submitted,context)).error);assert.deepEqual(events,[]);
 submitted.set('country','ZZ');
 assert.ok((await applyMarket(submitted,context)).error);assert.deepEqual(events,[]);
});
test('old country preference falls back to the Shopify default after market closes',async()=>{
 const {context}=setup();context.storefront.query=async()=>({localization:{country:countries[0],availableCountries:countries}});
 assert.equal((await readMarketLocalization(context.storefront,'NZ')).country.isoCode,'NZ');
 assert.equal((await readMarketLocalization(context.storefront,'MX')).country.isoCode,'US');
});
test('market lookup failure saves no preference or cart update',async()=>{
 const {context,events}=setup();context.storefront.query=async()=>{throw new Error('offline');};
 assert.ok((await applyMarket(form(),context)).error);assert.deepEqual(events,[]);
});
