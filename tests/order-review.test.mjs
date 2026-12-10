import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCart, saveOrderReview, PACKAGING_KEY, PACKAGING_VALUE} from '../app/lib/order-review.server.js';
import {reviewWeights, totalReviewWeights} from '../app/lib/order-review.js';
function fixture() {
  const state = {id:'owned', totalQuantity:2, note:'', attributes:[{key:'keep',value:'original'}], lines:{nodes:[{id:'line1',quantity:2,merchandise:{quantityRule:{minimum:2,maximum:8,increment:2}}}],pageInfo:{hasNextPage:false}}};
  const form = new FormData();form.set('note','Internal QA: packaging request');form.set('removeLogo','yes');form.set('quantity:line1','4');
  const cart = {get:async()=>structuredClone(state),updateLines:async(lines)=>{state.lines.nodes[0].quantity=lines[0].quantity;return {cart:state};},updateNote:async(note)=>{state.note=note;return {cart:state};},updateAttributes:async(attrs)=>{state.attributes=attrs;return {cart:state};}};
  return {state,form,cart};
}
test('review saves only owned quantities and persists requirements while preserving attributes',async()=>{
  const {state,form,cart}=fixture();
  form.set('quantity:attacker','1');form.set('price','0.01');
  assert.equal((await saveOrderReview(form,cart)).errors.length,0);
  assert.equal(state.lines.nodes[0].quantity,4);
  assert.equal(state.note,form.get('note'));
  assert.deepEqual(state.attributes,[{key:'keep',value:'original'},{key:PACKAGING_KEY,value:PACKAGING_VALUE}]);
  form.delete('removeLogo');assert.equal((await saveOrderReview(form,cart)).errors.length,0);
  assert.equal(state.attributes.find(({key})=>key===PACKAGING_KEY).value,'');
});
test('invalid quantity, incomplete cart and oversized note cannot mutate requirements',async()=>{
  for(const invalid of ['1','3','10','0','NaN']) {
    const {form,cart}=fixture();form.set('quantity:line1',invalid);cart.updateNote=()=>assert.fail('invalid form must not mutate');
    assert.ok((await saveOrderReview(form,cart)).errors.length);
  }
  const {form,cart,state}=fixture();form.set('note','x'.repeat(2001));assert.ok((await saveOrderReview(form,cart)).errors.length);
  form.set('note','QA');state.lines.pageInfo.hasNextPage=true;assert.ok((await saveOrderReview(form,cart)).errors.length);
});
test('warnings, transport failure and readback mismatch never report saved',async()=>{
  for(const mode of ['warning','network','readback']) {
    const {form,cart}=fixture();cart.updateNote=async()=>{if(mode==='network')throw new Error('secret');return mode==='warning'?{cart:{id:'owned'},warnings:[{message:'adjusted'}]}:{cart:{id:'owned'}};};
    const result=await saveOrderReview(form,cart);assert.ok(result.errors.length);assert.ok(!JSON.stringify(result).includes('secret'));
  }
});
test('purchase context binds every call to a session-owned cart and rejects unknown purchase',async()=>{
  const purchase='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';const calls=[];
  const cart=Object.fromEntries(['get','updateLines','updateNote','updateAttributes','updateBuyerIdentity'].map((method)=>[method,(...args)=>calls.push([method,...args])]));
  const context={cart,session:{get:()=>({[purchase]:'owned-private-cart'})}};
  assert.equal(reviewCart(context,''),cart);assert.equal(reviewCart(context,'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),null);
  const bound=reviewCart(context,purchase);bound.get({cartId:'attacker'});bound.updateNote('QA');bound.updateBuyerIdentity({});
  assert.equal(calls[0][1].cartId,'owned-private-cart');assert.deepEqual(calls[1][2],{cartId:'owned-private-cart'});assert.deepEqual(calls[2][2],{cartId:'owned-private-cart'});
});
test('weight totals require complete public data and do not guess from dimensions',()=>{
  const merchandise={technicalSpecifications:{value:JSON.stringify({attributes:{'Gross Weight':'0.12 kg','Volume Weight':'0.2'}})}};
  assert.deepEqual(reviewWeights(merchandise),{gross:0.12,volume:0.2});assert.deepEqual(totalReviewWeights([{merchandise,quantity:2}]),['0.240','0.400']);
  assert.deepEqual(totalReviewWeights([{merchandise,quantity:1},{merchandise:{},quantity:1}]),[null,null]);
});

test('bulk input rejects malformed rows and ambiguous SKUs before adding anything',async()=>{
 const {addReviewItems}=await import('../app/lib/order-review.server.js');
 for(const items of ['bad sku, 2','sku,0','sku,2\nsku,3','sku,2,3']) {
  const form=new FormData();form.set('items',items);
  assert.ok((await addReviewItems(form,{addLines:()=>assert.fail('invalid batch')},{query:()=>assert.fail('invalid input')})).errors);
 }
 const form=new FormData();form.set('items','SKU,2');
 const storefront={CacheNone:()=>({}),query:async()=>({predictiveSearch:{products:[{variants:{pageInfo:{hasNextPage:false},nodes:[{id:'v1',sku:'SKU'},{id:'v2',sku:'SKU'}]}}]}})};
 assert.ok((await addReviewItems(form,{get:async()=>({id:'cart',lines:{nodes:[]}}),addLines:()=>assert.fail('ambiguous SKU')},storefront)).errors);
});
test('bulk purchase resolves exact public SKU and ignores browser pricing',async()=>{
 const {addReviewItems}=await import('../app/lib/order-review.server.js');
 const form=new FormData();form.set('items','SKU,2');form.set('price','0.01');
 const storefront={CacheNone:()=>({}),query:async()=>({predictiveSearch:{products:[{variants:{pageInfo:{hasNextPage:false},nodes:[{id:'v1',sku:'SKU',availableForSale:true,quantityRule:{minimum:1,maximum:10,increment:1}}]}}]}})};
 let added=false;
 const cart={
  addLines:async(lines)=>{
   assert.deepEqual(lines,[{merchandiseId:'v1',quantity:2}]);
   added=true;
   return {cart:{id:'cart'}};
  },
  get:async()=>({id:'cart',lines:{nodes:added?[{quantity:2,merchandise:{id:'v1'}}]:[]}}),
 };
 assert.equal((await addReviewItems(form,cart,storefront)).saved,true);
});
