import test from 'node:test';
import assert from 'node:assert/strict';
import {missingVariantBatches, reviewedImageFilename} from '../scripts/sourcing-variant-batches.mjs';
const variants = (n) => Array.from({length:n}, (_,i) => ({sku:`EXAMPLE-${i}`}));
test('image filenames retain the original extension without source identity',()=>{
  assert.equal(reviewedImageFilename('example-case',0,'https://example.invalid/private-name.PNG?q=1'),'example-case-1.png');
  assert.equal(reviewedImageFilename('example-case',2,'https://example.invalid/abc.jpg'),'example-case-3.jpg');
  assert.throws(()=>reviewedImageFilename('example-case',0,'https://example.invalid/unsupported'));
});
test('306 SKU product keeps all 206 remaining variants in bounded batches', () => {
  const all=variants(306), batches=missingVariantBatches(all,all.slice(0,100));
  assert.deepEqual(batches.map((b)=>b.length),[200,6]);
  assert.deepEqual(batches.flat(),all.slice(100));
});
test('retry after a completed batch creates only the remaining SKUs',()=>{
  const all=variants(501);
  assert.deepEqual(missingVariantBatches(all,all.slice(0,300)).map(b=>b.length),[200,1]);
  assert.deepEqual(missingVariantBatches(all,all),[]);
});
test('foreign or duplicate identities and oversized batches fail closed',()=>{
  assert.throws(()=>missingVariantBatches(variants(1),[{sku:'FOREIGN'}]));
  assert.throws(()=>missingVariantBatches([{sku:'A'},{sku:'A'}],[]));
  assert.throws(()=>missingVariantBatches(variants(2),[...variants(1),...variants(1)]));
  for(const size of [0,251,1.5])assert.throws(()=>missingVariantBatches([],[],size));
});
