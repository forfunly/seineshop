import test from 'node:test';
import assert from 'node:assert/strict';
import {siteGuideResponse} from '../app/lib/site-guide.js';
import {siteSettings} from '../app/lib/seo.js';
import {localizePath, LOCALES} from '../app/lib/locale.js';

test('public guide returns UTF-8 text with canonical storefront discovery links', async () => {
  const response = siteGuideResponse({origin: 'https://www.seineshop.com', indexable: true});
  assert.equal(response.headers.get('Content-Type'), 'text/plain; charset=utf-8');
  assert.equal(response.headers.get('X-Robots-Tag'), null);
  const text = await response.text();
  for (const path of ['/collections/iphone-duo', '/sitemap.xml', '/robots.txt', '/policies']) assert.ok(text.includes(`https://www.seineshop.com${path}`));
  assert.ok(!/source_snapshot|source_urls|sourcing_record|inventoryQuantity|api\/|token/i.test(text));
});

test('preview guide retains noindex and resource URL is not localized', () => {
  const settings = siteSettings({PUBLIC_SITE_URL: 'https://www.seineshop.com', PUBLIC_INDEXABLE: 'true'}, 'https://preview.example.com/llms.txt');
  assert.equal(siteGuideResponse(settings).headers.get('X-Robots-Tag'), 'noindex');
  for (const locale of LOCALES) assert.equal(localizePath('/llms.txt', locale), '/llms.txt');
});

for (const [format, contentType] of [['agents', 'text/markdown'], ['full', 'text/plain']]) {
  test(`${format} guide serves public buyer instructions and preserves preview protections`, async () => {
    const response = siteGuideResponse({origin: 'https://www.seineshop.com', indexable: true}, format);
    assert.equal(response.headers.get('Content-Type'), `${contentType}; charset=utf-8`);
    const text = await response.text();
    assert.match(text, /^# Seine Shop\n/);
    for (const section of ['Agent Instructions', 'Catalog integration', 'Browser integration', 'Interaction guidelines', 'Procurement and contact', 'Platform']) assert.ok(text.includes(section));
    for (const path of ['/agents.md', '/llms-full.txt', '/sitemap.xml', '/help/contact', '/jp/', '/de/']) assert.ok(text.includes(`https://www.seineshop.com${path}`));
    assert.match(text, /日本語/);
    assert.match(text, /Shopify-hosted checkout/);
    assert.doesNotMatch(text, /source_snapshot|source_urls|sourcing_record|inventoryQuantity|localhost|\.env|\.myshopify\.com/);
    const preview = siteSettings({PUBLIC_SITE_URL: 'https://www.seineshop.com', PUBLIC_INDEXABLE: 'true'}, 'https://preview.example.com/agents.md');
    assert.equal(siteGuideResponse(preview, format).headers.get('X-Robots-Tag'), 'noindex');
    for (const locale of LOCALES) {
      for (const path of ['/agents.md', '/llms-full.txt']) assert.equal(localizePath(path, locale), path);
    }
  });
}

test('full guide adds specific buyer checks without replacing agent instructions', async () => {
  const full = await siteGuideResponse({origin: 'https://www.seineshop.com', indexable: true}, 'full').text();
  for (const section of ['Detailed product selection', 'Identity and compatibility', 'Variants, price and quantity', 'Specifications and package contents', 'Customer information and policies', 'Language and source-of-truth guidance']) assert.ok(full.includes(section));
  assert.ok(full.includes('An inquiry is not a paid order'));
});
