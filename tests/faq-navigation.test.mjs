import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider} from 'react-router';
import messages from '../app/locales/messages.json' with {type: 'json'};
import {faqQuestions, faqTopicDefinitions} from '../app/data/faq.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/faq-navigation-test.mjs', import.meta.url);
await build({stdin: {contents: `export {default as Help, loader} from './app/routes/help.$handle.jsx';`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}});
const {Help, loader} = await import(output.href);
async function render(path) {
  const handler = createStaticHandler([{path: ':locale?/help/:handle', loader, element: React.createElement(Help)}]);
  const context = await handler.query(new Request(`https://www.seineshop.com${path}`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
}
for (const [prefix, language] of [['', 'en'], ['/jp', 'ja'], ['/de', 'de']]) {
  const t = (key) => language === 'en' ? key : messages[key]?.[language];
  test(`${language}: eight actual FAQ topics, six returns and tax/privacy policy answers`, async () => {
    const all = await render(`${prefix}/help/faq`);
    assert.equal((all.match(/aria-pressed=/g) || []).length, 9);
    for (const title of ['Taxes & Customs', 'Security & Privacy']) assert.ok(t(title) && all.includes(t(title).replaceAll('&', '&amp;')));
    const returns = await render(`${prefix}/help/faq?topic=returns`);
    assert.equal((returns.match(/<details\b/g) || []).length, 6);
    for (const [topic, question, path] of [['taxes', 'import-taxes', 'shipping-policy'], ['privacy', 'personal-information', 'privacy-policy']]) {
      const html = await render(`${prefix}/help/faq?topic=${topic}&question=${question}`);
      assert.match(html, new RegExp(`<details[^>]*data-question="${question}"[^>]*open=""`));
      assert.ok(html.includes(`href="${prefix}/policies/${path}"`));
      assert.match(html, /<a[^>]*rel="noopener noreferrer"[^>]*target="_blank"/);
      assert.match(html, /<dialog[^>]*aria-labelledby="faq-answer-title"/);
    }
  });
  test(`${language}: question deep link SSR remains readable without JS and has safe real list return`, async () => {
    const html = await render(`${prefix}/help/faq?topic=returns&question=return-shipping&q=`);
    assert.match(html, /data-question="return-shipping"[^>]*open=""/);
    assert.ok(t('Who pays for return shipping?'));
    assert.ok(html.includes(t('Who pays for return shipping?')));
    assert.ok(html.includes(`href="${prefix}/help/faq?topic=returns&amp;q="`));
    assert.match(html, /class="faq-question-link"[^>]*href="[^\"]*question=return-shipping/);
    const unknown = await render(`${prefix}/help/faq?question=not-a-question`);
    assert.doesNotMatch(unknown, /<details[^>]*open=/);
    assert.doesNotMatch(unknown, /<dialog/);
  });
}


test('FAQ IDs and original topic keys stay stable and every displayed question, answer and action has Japanese/German content', () => {
  assert.deepEqual(faqTopicDefinitions.map(([key]) => key), ['account', 'products', 'orders', 'shipping', 'returns', 'payment', 'taxes', 'privacy']);
  assert.equal(new Set(faqQuestions.map(({id}) => id)).size, 14);
  for (const item of faqQuestions) {
    assert.match(item.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(faqTopicDefinitions.some(([key]) => key === item.topic));
    for (const key of [item.question, item.answer, item.label]) for (const lang of ['ja', 'de']) assert.ok(messages[key]?.[lang], `${lang}: ${key}`);
  }
  for (const key of ['Taxes & Customs', 'Security & Privacy', 'Back to FAQs']) for (const lang of ['ja', 'de']) assert.ok(messages[key]?.[lang]);
});
