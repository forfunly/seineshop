import assert from 'node:assert/strict';
import test from 'node:test';
import {CHATORA_ORIGIN, CHATORA_SITE_ID, shouldLoadChatora, loadChatoraWidget} from '../app/lib/chatora.js';

test('Chatora uses the dedicated SeineShop site on both production hostnames', () => {
  assert.equal(CHATORA_ORIGIN, 'https://livechat.customerssay.ai');
  assert.equal(CHATORA_SITE_ID, 'ce132f41-56aa-4da3-9d16-9cfb4cddcbe3');
  for (const url of ['https://www.seineshop.com/', 'https://seineshop.com/de/']) {
    assert.equal(shouldLoadChatora(url), true, url);
  }
});

test('Chatora is disabled for local, preview, HTTP and unrelated hosts', () => {
  for (const url of [
    'http://localhost:3001/', 'https://preview.myshopify.dev/',
    'http://www.seineshop.com/', 'https://www.meilanwholesale.com/',
    'https://www.seineshop.com.example.org/',
  ]) {
    assert.equal(shouldLoadChatora(url), false, url);
  }
});


test('client widget loader sets the Seineshop ID and nonce and runs only once', () => {
  const scripts = [];
  const doc = {
    createElement: (tag) => ({tag, dataset: {}}),
    getElementById: (id) => scripts.find((script) => script.id === id),
    head: {appendChild: (script) => scripts.push(script)},
  };
  loadChatoraWidget(doc, 'test-nonce');
  loadChatoraWidget(doc, 'test-nonce');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].tag, 'script');
  assert.equal(scripts[0].dataset.websiteId, CHATORA_SITE_ID);
  assert.equal(scripts[0].src, `${CHATORA_ORIGIN}/widget/l.js`);
  assert.equal(scripts[0].nonce, 'test-nonce');
  assert.equal(scripts[0].async, true);
});
