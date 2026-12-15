import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {createElement, Fragment} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider} from 'react-router';
import {LOCALES} from '../app/lib/locale.js';
import {supportLinks} from '../app/data/header-destinations.js';
import {randomUUID} from 'node:crypto';

const output = new URL('../.cache/footer-direct-links-test.mjs', import.meta.url);
await build({
  stdin: {contents: `
    export {Footer} from './app/components/Footer.jsx';
    export {default as Support} from './app/routes/support.jsx';
    export {default as Help, loader as helpLoader} from './app/routes/help.$handle.jsx';
    export {default as Wholesale, loader as wholesaleLoader} from './app/routes/wholesale.jsx';
    export {SiteSeo} from './app/components/SiteSeo.jsx';
    export {loader as policyLoader} from './app/routes/policies.$handle.jsx';
  `, resolveDir: fileURLToPath(new URL('..', import.meta.url))},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
});
const {Footer, Support, Help, helpLoader, Wholesale, wholesaleLoader, SiteSeo, policyLoader} = await import(output.href);
const origin = 'https://www.seineshop.com';
const country = {isoCode: 'US', name: 'United States', currency: {isoCode: 'USD', symbol: '$'}};

async function render(path) {
  const shell = createElement(Fragment, null, createElement(SiteSeo), createElement(Outlet), createElement(Footer));
  const handler = createStaticHandler([{
    id: 'root', path: '/', element: shell, loader: () => ({localization: {country, availableCountries: [country]}, seoSettings: {origin, indexable: true}}),
    children: [
      {path: ':locale?', element: createElement('main')},
      {id: 'routes/products.$handle', path: ':locale?/products/:handle', element: createElement('main'), loader: () => ({product: {id: 'gid://shopify/Product/1'}})},
      {path: ':locale?/support', element: createElement(Support)},
      {path: ':locale?/wholesale', element: createElement(Wholesale), loader: wholesaleLoader},
      {path: ':locale?/help/:handle', element: createElement(Help), loader: helpLoader},
    ],
  }]);
  const context = await handler.query(new Request(origin + path));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(createElement(StaticRouterProvider, {
    router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false,
  }));
}

for (const locale of LOCALES) {
  const {prefix, language} = locale;
  test(`${language}: payment help is discoverable and renders real checkout guidance`, async () => {
    const html = await render(`${prefix}/help/payment-methods`);
    const headings = {EN: 'Payment Methods', JA: 'お支払い方法', DE: 'Zahlungsmethoden'};
    assert.ok(html.includes(`<h1>${headings[language]}</h1>`));
    assert.ok(html.includes(`<title>${headings[language]} | Seine Shop</title>`));
    assert.ok(html.includes(`rel="canonical" href="${origin}${prefix}/help/payment-methods"`));
    assert.match(html, /content="index, follow, max-image-preview:large"/);
    for (const other of LOCALES) assert.ok(html.includes(`href="${origin}${other.prefix}/help/payment-methods"`));
    const content = html.match(/<div class="help-content help-payment-layout">([\s\S]*?)<\/div>\s*<\/div>/)?.[1];
    assert.ok(content);
    for (const path of ['/help/contact', '/policies/refund-policy']) assert.ok(content.includes(`href="${prefix}${path}"`));
    assert.match(content, /Shopify/);
    const incomplete = {
      EN: 'Do not treat an incomplete payment as successful.',
      JA: '未完了のお支払いを成功と判断しないでください。',
      DE: 'Betrachten Sie eine unvollständige Zahlung nicht als erfolgreich.',
    };
    assert.ok(content.includes(incomplete[language]));
    assert.doesNotMatch(content, /PayPal|Visa|Mastercard|PCI|buyer protection/i);
    const home = await render(`${prefix}/`);
    assert.ok(home.match(/<footer[\s\S]*?<\/footer>/)?.[0].includes(`href="${prefix}/help/payment-methods"`));
    const support = await render(`${prefix}/support`);
    assert.ok(support.match(/<nav class="help-crosslinks"[^>]*>([\s\S]*?)<\/nav>/)?.[1].includes(`href="${prefix}/help/payment-methods"`));
  });

  for (const [topic, activeIndex, destinations] of [
    ['shipping', 4, ['/page/order-tracking', '/policies/shipping-policy']],
    ['returns', 5, ['/policies/refund-policy', '/help/contact', '/policies/refund-policy', '/policies/refund-policy', '/help/contact', '/policies/refund-policy']],
  ]) {
    test(`${language}: FAQ SSR restores the ${topic} topic from its URL`, async () => {
      const html = await render(`${prefix}/help/faq?topic=${topic}`);
      const details = html.match(/<details\b[^>]*>[\s\S]*?<\/details>/g) || [];
      assert.equal(details.length, destinations.length);
      assert.deepEqual(details.map((entry) => [...entry.matchAll(/href="([^"]+)"/g)].map((match) => match[1]).find((href) => !href.includes('/help/faq?'))), destinations.map((path) => prefix + path));
      const buttons = html.match(/<aside>[\s\S]*?<\/aside>/)?.[0].match(/<button[^>]*>/g) || [];
      assert.equal(buttons.length, 9);
      assert.deepEqual(buttons.map((button) => button.includes('aria-pressed="true"')), Array.from({length: 9}, (_, index) => index === activeIndex));
    });
  }

  test(`${language}: FAQ SSR restores an unmatched search and shows no answers`, async () => {
    const term = `qa-no-results-${randomUUID()}`;
    const emptyMessage = {
      EN: 'No answers found. Try a different search.',
      JA: '回答が見つかりません。別のキーワードで検索してください。',
      DE: 'Keine Antworten gefunden. Versuchen Sie eine andere Suche.',
    };
    for (const topic of ['', 'shipping', 'returns']) {
      const html = await render(`${prefix}/help/faq?q=${term}${topic ? `&topic=${topic}` : ''}`);
      assert.match(html, new RegExp(`<input[^>]*type="search"[^>]*value="${term}"`));
      assert.doesNotMatch(html, /<details\b/);
      assert.ok(html.includes(`<p role="status">${emptyMessage[language]}</p>`));
    }
  });

  test(`${language}: FAQ SSR falls back to all topics for an unknown topic`, async () => {
    const baseline = await render(`${prefix}/help/faq`);
    const html = await render(`${prefix}/help/faq?topic=unknown-topic`);
    const details = html.match(/<details\b[^>]*>[\s\S]*?<\/details>/g) || [];
    assert.equal(details.length, 14);
    assert.deepEqual(details.map((entry) => entry.replaceAll('topic=unknown-topic&amp;', '')), baseline.match(/<details\b[^>]*>[\s\S]*?<\/details>/g));
    const buttons = html.match(/<aside>[\s\S]*?<\/aside>/)?.[0].match(/<button[^>]*>/g) || [];
    assert.equal(buttons.length, 9);
    assert.deepEqual(buttons.map((button) => button.includes('aria-pressed="true"')), [true, false, false, false, false, false, false, false, false]);
  });

  test(`${language}: footer opens the wholesale landing page and contact preselects wholesale`, async () => {
    const home = await render(`${prefix}/`);
    assert.ok(home.includes(`href="${prefix}/wholesale"`));
    assert.ok(home.includes(`href="${prefix}/policies/refund-policy"`));
    const product = await render(`${prefix}/products/test-product?Color=Red&Size=Large`);
    assert.ok(product.includes(`href="${prefix}/wholesale"`));
    assert.doesNotMatch(product, /#business-inquiry/);
    const landing = await render(`${prefix}/wholesale`);
    for (const destination of ['/help/contact?topic=wholesale#contact-form', '/collections']) {
      assert.ok(landing.includes(`class="navigation-button" href="${prefix}${destination}"`));
    }
    const headings = {EN: 'Wholesale Mobile Accessories', JA: 'モバイルアクセサリーの卸売', DE: 'Großhandel für Mobilzubehör'};
    assert.ok(landing.includes(`<h1>${headings[language]}</h1>`));
    assert.ok(landing.includes(`<title>${headings[language]} | Seine Shop</title>`));
    assert.ok(landing.includes(`rel="canonical" href="${origin}${prefix}/wholesale"`));
    assert.match(landing, /content="index, follow, max-image-preview:large"/);
    const wholesale = await render(`${prefix}/help/contact?topic=wholesale#contact-form`);
    assert.match(wholesale, /id="contact-form"/);
    assert.match(wholesale, /<option value="Wholesale Inquiry" selected="">/);
    assert.ok(wholesale.includes(`action="${prefix}/api/contact"`));
    for (const query of ['', '?topic=unknown']) {
      assert.match(await render(`${prefix}/help/contact${query}`), /<option value="General Inquiry" selected="">/);
    }
  });

  test(`${language}: support, FAQ, footer and Why Choose link directly to existing pages`, async () => {
    const support = await render(`${prefix}/support`);
    const section = (id) => support.match(new RegExp(`<section id="${id}">([\\s\\S]*?)</section>`))?.[1];
    const shipping = {EN: 'Shipping &amp; Taxes', JA: '配送・税金', DE: 'Versand und Steuern'};
    assert.ok(section('orders')?.includes(`<h2>${shipping[language]}</h2>`));
    assert.ok(section('compatibility'));
    for (const path of ['/policies/shipping-policy', '/page/order-tracking']) {
      assert.ok(section('orders').includes(`href="${prefix}${path}"`));
    }
    assert.ok(section('returns')?.includes(`href="${prefix}/policies/refund-policy"`));
    const helpNav = support.match(/<nav class="help-crosslinks"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    for (const [, path] of supportLinks) assert.ok(helpNav?.includes(`href="${prefix}${path}"`));

    const home = await render(`${prefix}/`);
    const footer = home.match(/<footer[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer?.includes(`href="${prefix}/help/contact"`));
    assert.ok(footer?.match(/<a [^>]*>[^<]*<\/a>/g)?.some((link) =>
      link.includes(`href="${prefix}/support#orders"`) && link.endsWith(`>${shipping[language]}</a>`)));
    assert.equal(footer?.match(/href="mailto:hello@seineshop\.com"/g)?.length, 1);

    const faq = await render(`${prefix}/help/faq`);
    const details = faq.match(/<details\b[^>]*>[\s\S]*?<\/details>/g);
    assert.ok(details?.some((entry) => entry.includes(`href="${prefix}/policies/refund-policy"`)));
    assert.ok(details?.some((entry) => entry.includes(`href="${prefix}/policies/shipping-policy"`)));
    const whyChoose = await render(`${prefix}/help/why-choose-us`);
    const cards = whyChoose.match(/<div class="help-contact-cards help-why-reasons">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(cards?.includes(`href="${prefix}/wholesale"`));
  });

  test(`${language}: refund policy serves real content or temporarily redirects to localized help`, async () => {
    const request = new Request(`${origin}${prefix}/policies/refund-policy`);
    const args = (query) => ({params: {handle: 'refund-policy'}, request, context: {storefront: {i18n: {language}, query}}});
    const policy = {title: 'Refund policy', body: '<p>Published policy</p>'};
    assert.deepEqual(await policyLoader(args((_, {variables}) => {
      assert.equal(variables.language, language);
      assert.equal(variables.refundPolicy, true);
      return {shop: {refundPolicy: policy}};
    })), {policy});
    const fallback = await policyLoader(args(() => ({shop: {refundPolicy: null}})));
    assert.equal(fallback.status, 302);
    assert.equal(fallback.headers.get('Location'), `${prefix}/support#returns`);
    assert.equal(fallback.headers.get('Cache-Control'), 'no-store');
    const unavailable = new Error('Policy data unavailable');
    await assert.rejects(policyLoader(args(() => {throw unavailable;})), (error) => error === unavailable);
    await assert.rejects(policyLoader({...args(() => ({shop: {shippingPolicy: null}})), params: {handle: 'shipping-policy'}}), (error) => error.status === 404);
  });
}

for (const {prefix, language} of LOCALES) {
  test(`${language}: all newly connected page entries are real localized footer links`, async () => {
    const html = await render(`${prefix}/`);
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
    for (const path of ['/help/about-us', '/help/intellectual-property', '/help/sourcing', '/help/feedback', '/help/faq', '/help/why-choose-us', '/wishlist', '/image-search', '/downloads']) {
      assert.equal(footer.split(`href="${prefix}${path}"`).length - 1, 1, path);
    }
  });
  test(`${language}: new information pages have real sections, localized metadata and intentional index rules`, async () => {
    for (const handle of ['about-us', 'intellectual-property', 'sourcing', 'feedback']) {
      const html = await render(`${prefix}/help/${handle}`);
      assert.equal((html.match(/<h1>/g) || []).length, 1);
      assert.ok(html.includes(`rel="canonical" href="${origin}${prefix}/help/${handle}"`));
      if (handle === 'sourcing' || handle === 'feedback') assert.doesNotMatch(html, /rel="alternate"/);
      else for (const other of LOCALES) assert.ok(html.includes(`href="${origin}${other.prefix}/help/${handle}"`));
      assert.ok(html.includes(handle === 'sourcing' || handle === 'feedback' ? 'content="noindex, follow"' : 'content="index, follow, max-image-preview:large"'));
      if (handle !== 'feedback') {
        const content = html.match(/<div class="help-entry-content">([\s\S]*?)<nav class="help-crosslinks"/)[1];
        assert.ok((content.match(/<section /g) || []).length >= 2);
        assert.ok(content.includes(`href="${prefix}/help/contact${handle === 'sourcing' ? '?topic=wholesale' : ''}"`));
      } else {
        assert.match(html, /id="feedback-form"/);
        assert.match(html, /<option value="Feedback" selected=""/);
        assert.ok(html.includes(`action="${prefix}/api/contact"`));
        assert.doesNotMatch(html, /type="file"/);
      }
      if (language !== 'EN') {
        assert.doesNotMatch(html, /<h1>(About Us|Intellectual Property|Sourcing|Give Feedback)<\/h1>/);
        assert.doesNotMatch(html, /<meta name="description" content="(?:Discover Seine Shop and find|Contact Seine Shop about a product listing|Share your product requirements|Tell Seine Shop about your shopping experience)/);
      }
    }
  });
}
