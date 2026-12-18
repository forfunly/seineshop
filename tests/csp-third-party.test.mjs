import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source = readFileSync(new URL('../app/entry.server.jsx', import.meta.url), 'utf8');
const directive = (name) => {
  const match = source.match(new RegExp(`${name}: \\[([\\s\\S]*?)\\]`));
  assert.ok(match, `${name} is configured`);
  return [...match[1].matchAll(/'(https:\/\/[^']+)'/g)].map((m) => m[1]);
};

test('Clarity c.gif beacon is allowed only as an image source', () => {
  assert.ok(directive('imgSrc').includes('https://c.bing.com'));
  for (const name of ['scriptSrc', 'connectSrc', 'frameSrc']) {
    assert.ok(!directive(name).some((s) => s.includes('bing.com')), `${name} must not allow bing.com`);
  }
});

test('Shopify consent metrics endpoint (privacy banner and perf-kit) is allowed only as a connect source', () => {
  assert.ok(directive('connectSrc').includes('https://otlp-http-production.shopifysvc.com'));
  for (const name of ['scriptSrc', 'imgSrc', 'frameSrc']) {
    assert.ok(!directive(name).some((s) => s.includes('shopifysvc.com')), `${name} must not allow shopifysvc.com`);
  }
});

test('the new sources are exact hosts, not wildcards', () => {
  assert.doesNotMatch(source, /\*\.bing\.com|\*\.shopifysvc\.com/);
});
