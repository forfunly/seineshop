import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';
import {startPreview} from '../scripts/inquiry-preview.mjs';

// Opt-in Chrome QA. Resolve the browser driver from the tester's tooling,
// without adding a dependency to the storefront or its normal unit test run.
const {chromium} = createRequire(import.meta.url)('playwright');

function fixture(handle, number) {
  const nodes = ['Green', 'Antique White', 'Black'].map((title, index) => ({
    id: 'gid://shopify/ProductVariant/' + (number * 10 + index),
    sku: handle + '-' + index,
    title,
    availableForSale: true,
    selectedOptions: [{name: 'Color', value: title}],
    price: {amount: '1.00', currencyCode: 'USD'},
    quantityRule: {minimum: 1, increment: 1, maximum: null},
  }));
  return {
    id: 'gid://shopify/Product/' + number,
    handle,
    title: 'Internal QA ' + handle,
    images: {nodes: []},
    variants: {nodes, pageInfo: {hasNextPage: false}},
  };
}

for (const width of [390, 1366]) {
  test(`reload white after manually choosing black at ${width}px`, async (t) => {
    const server = await startPreview();
    t.after(() => server.close());
    const base = 'http://127.0.0.1:' + server.address().port;
    const browser = await chromium.launch({channel: 'chrome'});
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: {width, height: 900},
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    page.setDefaultTimeout(5000);
    const products = new Map([
      ['first', fixture('first', 1)],
      ['other', fixture('other', 2)],
    ]);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.route('**/*', (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== base || req.method() !== 'GET') {
        errors.push(req.method() + ' ' + url.pathname);
        return route.abort();
      }
      if (url.pathname === '/api/product-variants') {
        return route.fulfill({json: {product: products.get(url.searchParams.get('handle'))}});
      }
      if (url.pathname.startsWith('/api/')) {
        errors.push(url.pathname);
        return route.abort();
      }
      return route.continue();
    });
    await page.goto(base);
    const click = (name) => page.getByRole('button', {name, exact: true}).click();
    const load = async (handle) => {
      const input = page.locator('input[name=handle]');
      await input.fill('/products/' + handle + '?Color=Antique+White');
      await click('载入商品');
      await page.waitForFunction(() => document.querySelector('input[name=handle]').value === '');
    };
    const card = (handle) =>
      page.locator('.collection-product-card').filter({hasText: 'Internal QA ' + handle});
    const first = card('first'),
      other = card('other');
    async function choose(item, color) {
      if (width > 760) await item.hover();
      await item
        .locator('.collection-product-card-swatches')
        .getByRole('button', {name: color, exact: true})
        .click();
    }
    const selected = (item) =>
      item.locator('.collection-product-card-swatches [aria-pressed=true]').getAttribute('title');
    await load('first');
    assert.equal(await selected(first), 'Antique White');
    await choose(first, 'Black');
    assert.equal(await selected(first), 'Black');
    await load('first');
    assert.equal(await selected(first), 'Antique White');
    await load('other');
    await other.locator('a.product-item').click();
    await click('加入跨款询价');
    await page.getByLabel('数量待定').check();
    await page.getByLabel('定制要求').fill('QA label');
    await click('保存到清单');
    await click('← 返回选品');
    const list = page.locator('.draft-list');
    const before = await list.innerText();
    await choose(other, 'Green');
    const quantity = other.locator('.collection-product-card-buy-row input');
    await quantity.fill('7');
    await choose(first, 'Black');
    assert.equal(await selected(first), 'Black');
    await load('first');
    assert.equal(await selected(first), 'Antique White');
    assert.equal(await selected(other), 'Green');
    assert.equal(await quantity.inputValue(), '7');
    assert.equal(await list.innerText(), before);
    assert.match(await first.locator('a.product-item').getAttribute('href'), /Color=Antique\+White/);
    if (width > 760) await first.hover();
    await first.locator('[title="Quick View"]').click();
    assert.equal(
      await page.locator('.collection-card-preview-options [aria-pressed=true]').innerText(),
      'Antique White',
    );
    await page.keyboard.press('Escape');
    if (width > 760) await first.hover();
    const entry = first.locator('.pdp-bulk-entry');
    if (width === 390) await entry.tap();
    else await entry.click();
    const bulk = page.locator('.pdp-bulk-dialog[open] .pdp-bulk-quantity input');
    await bulk.nth(2).waitFor();
    const sku = page.locator('.pdp-bulk-dialog[open] .pdp-bulk-sku strong');
    assert.equal(await sku.innerText(), 'first-1');
    // Rows can appear under a stationary cursor as the dialog loads.
    const green = page.locator('.pdp-bulk-row').first();
    await green.dispatchEvent('pointerover', {pointerType: 'mouse', bubbles: true});
    assert.equal(await sku.innerText(), 'first-1');
    await green.hover();
    assert.equal(await sku.innerText(), 'first-0');
    assert.deepEqual(await bulk.evaluateAll((nodes) => nodes.map((n) => Number(n.value))), [0, 1, 0]);
    await page.keyboard.press('Escape');
    await first.locator('a.product-item').click();
    assert.match(await page.locator('.draft-detail').innerText(), /Antique White · first-1/);
    await page.locator('.pdp-quantity input').fill('8');
    await click('加入跨款询价');
    await click('保存到清单');
    await click('重新核验并预览');
    const review = page.locator('.draft-dialog[open]');
    const result = await review.innerText();
    assert.match(result, /Antique White · first-1/);
    assert.match(result, /QA label/);
    assert.match(result, /8 件/);
    assert.match(result, /数量待定/);
    assert.doesNotMatch(result, /Black/);
    await click('返回清单');
    await click('← 返回选品');
    assert.equal(await selected(other), 'Green');
    await choose(first, 'Black');
    assert.equal(await selected(first), 'Black');
    assert.deepEqual(errors, []);
  });
}
