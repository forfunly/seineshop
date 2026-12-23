import test from 'node:test';
import assert from 'node:assert/strict';
import {galleryLens, galleryStep, gallerySwipe, productGallery} from '../app/lib/product-gallery.js';
import {collectionSearchQuery, parseCollectionFilters} from '../app/lib/collection-filters.js';

test('SKU gallery retains all photos and separates the selected color and detail photos', () => {
  const images = [
    {url:'https://cdn.shopify.com/a/123A-1.webp'},
    {url:'https://cdn.shopify.com/a/800x800_123A-2_abcd.webp'},
    {url:'https://cdn.shopify.com/a/123B-1.webp'},
    {url:'https://cdn.shopify.com/a/1000x1000_123-1.webp',altText:'Product detail — Example'},
  ];
  const result = productGallery(images, images[2], '123B');
  assert.equal(result.all.length,4);
  assert.deepEqual(result.selected,[images[2]]);
  assert.deepEqual(result.details,[images[3]]);
  assert.equal(productGallery(images,images[0],'123A').selected.length,2);
  assert.equal(productGallery(images,undefined,'other').selected.length,4);
  assert.deepEqual(productGallery([],undefined,''),{all:[],selected:[],details:[]});
});

test('collection search remains scoped and supports source-style page size', () => {
  assert.equal(collectionSearchQuery('clear','iphone-duo'),'tag:"iPhone Duo" AND ("clear")');
  assert.equal(collectionSearchQuery('clear'),'tag:seineshop-best-sellers AND ("clear")');
  assert.equal(parseCollectionFilters(new URLSearchParams('size=60')).size,60);
  assert.equal(parseCollectionFilters(new URLSearchParams('size=900')).size,40);
});

test('category paging keeps every matching product and round-trips previous pages', async () => {
  const {paginateCategoryProducts} = await import('../app/lib/collection-filters.js');
  const products = Array.from({length:127}, (_,id)=>({id,productType:'Screen Protectors'}));
  const first = paginateCategoryProducts(products,['Screen Protectors'],80,new URLSearchParams());
  assert.equal(first.totalCount,127);
  assert.equal(first.nodes.length,80);
  const next = paginateCategoryProducts(products,['Screen Protectors'],80,new URLSearchParams({cursor:first.pageInfo.endCursor,direction:'next'}));
  assert.equal(next.nodes.length,47);
  assert.equal(next.nodes[0].id,80);
  const previous = paginateCategoryProducts(products,['Screen Protectors'],80,new URLSearchParams({cursor:next.pageInfo.startCursor,direction:'previous'}));
  assert.deepEqual(previous.nodes,first.nodes);
  assert.equal(paginateCategoryProducts(products,['Other'],80,new URLSearchParams()).nodes.length,0);
});


test('gallery navigation clamps desktop controls and can loop touch and preview', () => {
  assert.equal(galleryStep(0, -1, 7), 0);
  assert.equal(galleryStep(6, 1, 7), 6);
  assert.equal(galleryStep(0, -1, 7, true), 6);
  assert.equal(galleryStep(6, 1, 7, true), 0);
  assert.equal(galleryStep(0, -1, 0, true), 0);
});

test('gallery swipe distinguishes horizontal gestures from taps and page scrolling', () => {
  assert.equal(gallerySwipe(-80, 18), 1);
  assert.equal(gallerySwipe(54, 0), -1);
  assert.equal(gallerySwipe(20, 1), 0);
  assert.equal(gallerySwipe(49, 50), 0);
});


test('original SKU cover stays with newly appended numbered photos', () => {
  const cover = {url: 'https://cdn.shopify.com/files/400x400_6604026278A.webp?v=1'};
  const extra = {url: 'https://cdn.shopify.com/files/800x800_6604026278A-2.webp?v=2'};
  const other = {url: 'https://cdn.shopify.com/files/800x800_6604026278B-1.webp'};
  assert.deepEqual(productGallery([cover, extra, other], null, '6604026278A').selected, [cover, extra]);
});


test('hover magnifier follows the image, clamps to edges, and excludes letterbox space', () => {
  const frame = {left: 10, top: 20, width: 400, height: 400};
  assert.equal(galleryLens(frame, 800, 400, 210, 100), null);
  assert.deepEqual(galleryLens(frame, 800, 400, 210, 220),
    {left: 160, top: 170, size: 100, positionX: 50, positionY: 50, ratio: 2});
  assert.deepEqual(galleryLens(frame, 800, 400, 409, 319),
    {left: 310, top: 220, size: 100, positionX: 100, positionY: 100, ratio: 2});
  assert.equal(galleryLens(frame, 0, 0, 210, 220), null);
});

test('variant file references join the selected gallery even when filenames do not contain the SKU', () => {
  const cover = {id: 'cover', url: 'https://cdn.shopify.com/123A-1.webp'};
  const other = {id: 'other', url: 'https://cdn.shopify.com/123B-1.webp'};
  const extra = {id: 'extra', url: 'https://cdn.shopify.com/additional.webp'};
  assert.deepEqual(productGallery([cover, other], cover, '123A', [extra, extra]).selected, [cover, extra]);
  assert.deepEqual(productGallery([cover, other], other, '123B').selected, [other]);
});

test('native and supplemental references to the same photo share one gallery entry', () => {
  const url = 'https://cdn.shopify.com/photo-black.jpg?v=1';
  const native = {id: 'native-id', url};
  const supplemental = {id: 'supplemental-id', url};
  const result = productGallery([native], native, 'QA', [supplemental]);
  assert.equal(result.all.length, 1);
  assert.equal(result.selected.length, 1);
});

test('explicit variant galleries keep other colors out of both gallery and detail images', () => {
  const black = {id: 'black', url: 'https://cdn.shopify.com/black.jpg', altText: 'Product detail — Black'};
  const blue = {id: 'blue', url: 'https://cdn.shopify.com/blue.jpg', altText: 'Product detail — Blue'};
  const extra = {id: 'extra', url: 'https://cdn.shopify.com/black-extra.jpg', altText: 'Product detail — Black'};
  const result = productGallery([black, blue, extra], black, 'QA-BLACK', [black, extra]);
  assert.deepEqual(result.selected, [black, extra]);
  assert.deepEqual(result.details, [black, extra]);
  assert.equal(result.all.length, 3);
});
