import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const base = 'https://www.seineshop.com';
function reconcile(products, rows) {
  const result = spawnSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), ['-c', `
import importlib.util,json,sys
spec=importlib.util.spec_from_file_location('sitemap_audit','scripts/audit-sitemaps.py')
audit=importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
data=json.load(sys.stdin)
print(json.dumps(audit.reconcile(data['products'],data['rows'])))
`], {cwd: new URL('..', import.meta.url), input: JSON.stringify({products, rows}), encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}
const product = {id: 'one', handle: 'public-product', updatedAt: '2026-11-01T12:02:00Z'};
const row = (prefix, date = product.updatedAt) => ({url: `${base}/sitemap.${prefix || 'en'}.products-1.xml`, entries: [{loc: `${base}${prefix}/products/public-product`, lastmod: date}]});

test('full reconciliation detects a missing language URL and does not confuse empty shards with missing products', () => {
  const result = reconcile([product], [row(''), row('/jp'), {url:'empty.xml',entries:[]}]);
  assert.deepEqual(result.languages.en.missing, []);
  assert.deepEqual(result.languages.ja.missing, []);
  assert.deepEqual(result.languages.de.missing, [`${base}/de/products/public-product`]);
  assert.deepEqual(result.emptyShards, ['empty.xml']);
});

test('obsolete and duplicate product URLs remain visible in audit output', () => {
  const result = reconcile([product], [row(''), row(''), {url:'old.xml',entries:[{loc:`${base}/products/obsolete`,lastmod:product.updatedAt}]}]);
  assert.deepEqual(result.duplicates, [`${base}/products/public-product`]);
  assert.deepEqual(result.languages.en.extra, [`${base}/products/obsolete`]);
});

test('audit compares actual instants rather than fractional-second serialization', () => {
  const result = reconcile([product], [row('', '2026-11-01T12:02:00.000Z'), row('/jp', '2026-11-01T20:02:00+08:00'), row('/de', '2026-12-04T12:02:00Z')]);
  assert.deepEqual(result.languages.en.dateDifferences, []);
  assert.deepEqual(result.languages.ja.dateDifferences, []);
  assert.equal(result.languages.de.dateDifferences.length, 1);
});
