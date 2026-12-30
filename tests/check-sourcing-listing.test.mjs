import test from 'node:test';
import assert from 'node:assert/strict';
import {usdSellingPrice, checkSourcingListing} from '../scripts/check-sourcing-listing.mjs';

function listing() {
  return {sourceSkuCoverage:{sourceSkuIds:['123456'],excluded:[]},store:'ps83if-c4.myshopify.com', authorized:true, deduplicationChecked:true, fx:{cnyPerUsd:'7',rounding:'ceil-cent'}, source:{url:'https://detail.1688.com/offer/123.html',company:'Private Example Supplier',capturedAt:'2026-12-22T12:00:00+08:00',exportStatus:'yes',originalSnapshotArchived:true},privateFieldsCompatible:true,privateFieldsStorefrontNone:true,historyPreserved:true,certificatesReviewed:true,allSourceFunctionsArchived:true,handle:'floral-wallet-case',publicCopyReviewed:true,claimsEvidenceReviewed:true,public:{title:'Floral Wallet Case'},images:[{reviewed:true,hasChinese:false,hasWatermark:false,ipApproved:true,sourceUrl:'https://example.invalid/image.jpg'}],variants:[{sourceSku:'123456',sku:'SS-EXAMPLE-01',options:{Model:'iPhone 17',Color:'Blue'},compatibilityVerified:true,imageMatched:true,stock:25,moq:2,currency:'CNY',unit:'piece',price:'3.72',tiers:[{kind:'regular',from:2,to:null,cny:'10.40',usd:'3.72'}],tax:'unknown',freight:'unknown',leadTime:'unknown',mixTerms:'unknown',tierSharingTerms:'unknown',tierMode:'quote'}]};
}
test('fixed rate and cents use exact decimal arithmetic and one multiplier',()=>{
  for(const [input,expected] of [['12','4.29'],['11.50','4.11'],['10','3.58'],['10.40','3.72'],['3.68','1.32'],['26.00','9.29'],['2.8','1.00']]) assert.equal(usdSellingPrice(input),expected);
  for(const input of ['0','-1','sample','1e2']) assert.throws(()=>usdSellingPrice(input));
});
test('prepared listing passes but cannot claim publication',()=>{
  const p=listing();p.sourceSkuCoverage={sourceSkuIds:['123456'],excluded:[]};
  assert.equal(checkSourcingListing(p).passed,true);
  assert.equal(checkSourcingListing(listing(),'published').passed,false);
});
test('critical sourcing errors fail closed',()=>{
  const cases=[p=>p.fx.cnyPerUsd='6.7',p=>p.source.exportStatus='no',p=>p.images[0].hasChinese=true,p=>p.images[0].hasWatermark=true,p=>p.images[0].ipApproved=false,p=>p.variants[0].compatibilityVerified=false,p=>p.privateFieldsStorefrontNone=false,p=>p.variants[0].price='4.00',p=>p.variants[0].tiers[0].kind='promotion',p=>p.variants[0].tiers[0].usd='3.71',p=>p.variants.push(structuredClone(p.variants[0])),p=>p.public.title='1688.com supplier'];
  for(const change of cases){const p=listing();change(p);assert.equal(checkSourcingListing(p).passed,false);}
});
test('source privacy checks include SEO, translations, image alts and public SKU specifications',()=>{
  const cases=[
    p=>p.shopify={seo:{description:'https://detail.1688.com/offer/123.html'}},
    p=>p.translations={ja:{body_html:'Private Example Supplier'}},
    p=>p.images[0].alt='https://cbu01.alicdn.com/image.jpg',
    p=>p.variants[0].publicSpecifications={company:'Private Example Supplier'},
  ];
  for(const change of cases){const p=listing();change(p);assert.ok(checkSourcingListing(p).issues.includes('sourceLeak'));}
});
test('only completed online readback satisfies publication gate',()=>{
  const p=listing();p.sourceSkuCoverage={sourceSkuIds:['123456'],excluded:[]};for(const flag of ['adminReadbackVerified','mediaReady','variantLinksVerified','canonicalVerified','sitemapVerified','publicLeakCheckPassed','localesVerified','firstPublishedAtVerified'])p[flag]=true;
  assert.equal(checkSourcingListing(p,'published').passed,true);
});
test('every source SKU must be imported or explicitly excluded',()=>{
  const p=listing();p.sourceSkuCoverage={sourceSkuIds:['123456','789'],excluded:[]};
  assert.ok(checkSourcingListing(p).issues.includes('incompleteSourceSkus'));
  p.sourceSkuCoverage.excluded=[{sourceSku:'789',reason:'Unspecified model requires supplier confirmation'}];
  assert.equal(checkSourcingListing(p).passed,true);
  p.sourceSkuCoverage.excluded[0].reason='';
  assert.ok(checkSourcingListing(p).issues.includes('sourceSkuExclusionReason'));
});
