import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider} from 'react-router';
import postcss from 'postcss';
import messages from '../app/locales/messages.json' with {type: 'json'};

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/help-page-layout-test.mjs', import.meta.url);
await build({stdin: {contents: `export {default as Help, loader} from './app/routes/help.$handle.jsx';`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}});
const {Help, loader} = await import(output.href);
async function render(path) {
  const handler = createStaticHandler([{path: ':locale?/help/:handle', loader, element: React.createElement(Help)}]);
  const context = await handler.query(new Request(`https://www.seineshop.com${path}`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
}
for (const [prefix, lang] of [['', 'en'], ['/jp', 'ja'], ['/de', 'de']]) {
  const t = (key) => lang === 'en' ? key : messages[key]?.[lang];
  test(`${lang}: payment actual route has three real anchor sections, visible localized actions and bounded reading layout`, async () => {
    const html = await render(`${prefix}/help/payment-methods`);
    assert.match(html, /class="navigation-page help-page--payment"/);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.equal((html.match(/<h2\b/g) || []).length, 3);
    assert.match(html, /Shopify/);
    assert.match(html, /class="help-content help-payment-layout"/);
    const nav = html.match(/<nav class="help-payment-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav);
    for (const id of ['paying-at-checkout', 'payment-status', 'payment-refunds']) {
      assert.ok(nav.includes(`href="#${id}"`));
      assert.match(html, new RegExp(`<section id="${id}" aria-labelledby="${id}-title"`));
      assert.match(html, new RegExp(`<h2 id="${id}-title">`));
    }
    assert.equal((html.match(/class="help-payment-section"/g) || []).length, 3);
    assert.ok(html.includes(`class="help-page-action" href="${prefix}/help/contact"`));
    assert.ok(html.includes(`class="help-page-action" href="${prefix}/policies/refund-policy"`));
    assert.ok(html.includes(t('Payment status and questions')));
    assert.doesNotMatch(html, /PayPal|Mastercard|PCI|buyer protection/i);
  });
  test(`${lang}: why choose has hero contact action, three reasons, related services and an honest contact next step`, async () => {
    const html = await render(`${prefix}/help/why-choose-us`);
    assert.match(html, /class="navigation-page help-page--why"/);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.equal((html.match(/<h2\b/g) || []).length, 3);
    assert.equal((html.match(/<h3>/g) || []).length, 5);
    const hero = html.match(/<header class="navigation-hero">([\s\S]*?)<\/header>/)?.[1];
    assert.ok(hero.includes(`class="help-page-action" href="${prefix}/help/contact"`));
    assert.ok(hero.includes(t('Contact Us')));
    const reasons = html.match(/<div class="help-contact-cards help-why-reasons">([\s\S]*?)<\/div>/)?.[1];
    assert.equal((reasons.match(/<article>/g) || []).length, 3);
    for (const id of ['why-reasons', 'why-services', 'why-contact']) assert.match(html, new RegExp(`<section[^>]*aria-labelledby="${id}"`));
    for (const path of ['/wholesale', '/help/faq', '/collections']) assert.ok(reasons.includes(`href="${prefix}${path}"`));
    for (const key of ['Ways we can help', 'Related services', 'Choose your next step']) assert.ok(t(key) && html.includes(t(key)));
    const contact = html.match(/<section class="help-why-contact"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(contact.includes(`href="${prefix}/help/contact"`));
  });
  test(`${lang}: existing FAQ and contact do not opt into these layout modifiers`, async () => {
    for (const handle of ['faq', 'contact']) {
      const html = await render(`${prefix}/help/${handle}`);
      assert.match(html, /class="navigation-page"/);
      assert.doesNotMatch(html, /help-page--payment|help-page--why|help-payment-layout|help-why-reasons/);
    }
  });
}
const css = postcss.parse(await readFile(`${root}/app/styles/navigation-pages.css`, 'utf8'));
function declarations(selector, width) {
  const result = {};
  css.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    for (let parent = rule.parent; parent; parent = parent.parent) if (parent.type === 'atrule' && parent.name === 'media') {
      const max = parent.params.match(/max-width:\s*(\d+)px/);
      if (!max || width > Number(max[1])) return;
    }
    rule.walkDecls(({prop, value}) => {result[prop] = value;});
  });
  return result;
}
test('actual CSS scopes payment reading width/sidebar, mobile wrapping and aligned reason actions without changing shared defaults', () => {
  assert.equal(declarations('.help-page--payment .help-payment-content', 1440)['max-width'], '70ch');
  assert.equal(declarations('.help-page--payment .help-payment-layout', 1440)['grid-template-columns'], 'minmax(160px, 220px) minmax(0, 70ch)');
  assert.equal(declarations('.help-page--payment .help-payment-layout', 390)['grid-template-columns'], 'minmax(0, 1fr)');
  assert.equal(declarations('.help-page--payment .help-payment-nav', 390)['flex-wrap'], 'wrap');
  assert.equal(declarations('.help-page--why .help-why-reasons', 390)['grid-template-columns'], 'minmax(0, 1fr)');
  assert.equal(declarations('.help-page--why .help-why-reasons article', 1440).display, 'flex');
  assert.equal(declarations('.help-page--why .help-why-reasons article > a', 1440)['margin-top'], 'auto');
  for (const selector of ['.help-page--payment .help-page-action', '.help-page--why .help-page-action']) {
    assert.equal(declarations(selector, 390).background, 'var(--brand-green)');
    assert.equal(declarations(selector, 390)['white-space'], 'normal');
  }
  assert.equal(declarations('.help-contact-cards article', 1440).display, undefined);
  assert.equal(declarations('.help-content', 1440)['max-width'], undefined);
  css.walkRules((rule) => {
    if (!rule.selector.includes('.help-page--payment') && !rule.selector.includes('.help-page--why')) return;
    rule.walkDecls(({prop, value}) => {
      if (prop === 'display') assert.notEqual(value, 'none', 'core text stays rendered at all viewport sizes');
      if (prop === 'visibility') assert.notEqual(value, 'hidden');
    });
  });
});
