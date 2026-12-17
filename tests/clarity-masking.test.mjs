import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const MASK = 'data-clarity-mask="true"';
const jsxFiles = (dir) => readdirSync(dir, {withFileTypes: true}).flatMap((entry) =>
  entry.isDirectory() ? jsxFiles(join(dir, entry.name)) : entry.name.endsWith('.jsx') ? [join(dir, entry.name)] : []);
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('Clarity replays keep page copy readable: the body is not masked as a whole', () => {
  assert.match(read('app/root.jsx'), /<body>/);
  assert.doesNotMatch(read('app/root.jsx'), /<body[^>]*data-clarity-mask/);
});

test('every visible input, textarea and select is masked for Clarity', () => {
  const missing = [];
  for (const file of jsxFiles(new URL('../app', import.meta.url).pathname)) {
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(/<(input|textarea|select)(?=[\s/>])/g)) {
      const lineStart = source.lastIndexOf('\n', match.index) + 1;
      if (source.slice(lineStart, match.index).trimStart().startsWith('*')) continue;
      const rest = source.slice(match.index + match[0].length, match.index + match[0].length + 400);
      const head = rest.includes('/>') ? rest.slice(0, rest.indexOf('/>')) : rest;
      if (head.includes(MASK) || (match[1] === 'input' && head.includes('type="hidden"'))) continue;
      missing.push(`${file.slice(file.indexOf('/app/') + 1)}:${source.slice(0, match.index).split('\n').length}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('forms and personal-information areas are masked as whole regions', () => {
  const regions = {
    'app/components/ProductInquiryForm.jsx': /<form\n\s+data-clarity-mask="true"/,
    'app/components/ProductReviews.jsx': /<form\n\s+data-clarity-mask="true"/,
    'app/components/HomepageContent.jsx': /id="home-store-review-form" data-clarity-mask="true"/,
    'app/components/ProductShippingOptions.jsx': /className="pdp-shipping-form" data-clarity-mask="true"/,
    'app/components/CartSummary.jsx': /className=\{className\} data-clarity-mask="true"/,
    'app/routes/help.$handle.jsx': /className="help-form" id=\{formId\} data-clarity-mask="true"/,
    'app/routes/page.order-tracking.jsx': /<form onSubmit=\{track\} data-clarity-mask="true">[\s\S]*className="tracking-results" data-clarity-mask="true"/,
    'app/routes/account.jsx': /className="account" data-clarity-mask="true"/,
    'app/routes/dropshipping.jsx': /className="dropship-workspace" data-clarity-mask="true"/,
    'app/routes/order-review.jsx': /className="order-review" data-clarity-mask="true"/,
  };
  for (const [path, pattern] of Object.entries(regions)) assert.match(read(path), pattern, path);
});
