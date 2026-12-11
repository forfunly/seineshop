import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, UNSAFE_LocationContext} from 'react-router';

const output = new URL('../.cache/cart-navigation-render-test.mjs', import.meta.url);
await build({
  stdin: {contents: `export {CartBadge, HeaderActionPopover} from './app/components/Header.jsx'; export {CartMain} from './app/components/CartMain.jsx'; export {Aside} from './app/components/Aside.jsx'; export {default as Wishlist} from './app/routes/wishlist.jsx';`, resolveDir: fileURLToPath(new URL('..', import.meta.url)), loader: 'jsx'},
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
  alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  plugins: [{name: 'cart-header-test', setup(builder) {
    builder.onLoad({filter: /\/Header\.jsx$/}, async ({path}) => ({contents: `${await readFile(path, 'utf8')}\nexport {CartBadge, HeaderActionPopover};`, loader: 'jsx'}));
    // Analytics is not a cart-link dependency. Keep actual Hydrogen cart/price rendering.
    builder.onResolve({filter: /^@shopify\/hydrogen$/}, ({path, importer}) => importer.replaceAll('\\', '/').endsWith('/Header.jsx') ? {path, namespace: 'header-analytics-test'} : undefined);
    builder.onLoad({filter: /.*/, namespace: 'header-analytics-test'}, () => ({contents: `export {Money, useOptimisticCart} from '@shopify/hydrogen'; export const useAnalytics = () => ({publish() {}, shop: {}, cart: null, prevCart: null});`, loader: 'js', resolveDir: fileURLToPath(new URL('..', import.meta.url))}));
  }}],
});
const {CartBadge, CartMain, Aside, HeaderActionPopover, Wishlist} = await import(output.href);
const money = {amount: '10.00', currencyCode: 'USD'};
function cartFixture(empty = false) {
  return {id: 'gid://shopify/Cart/internal-qa', totalQuantity: empty ? 0 : 2,
    checkoutUrl: 'https://checkout.shopify.com/internal-qa', discountCodes: [], appliedGiftCards: [],
    cost: {subtotalAmount: money, totalAmount: money},
    lines: {nodes: empty ? [] : ['Black', 'Green'].map((color, index) => ({
      id: `line-${index}`, quantity: 1, cost: {totalAmount: money, amountPerQuantity: money},
      merchandise: {id: `gid://shopify/ProductVariant/${index + 1}`, title: color, availableForSale: true, price: money,
        product: {id: 'gid://shopify/Product/1', handle: 'qa-yikatu-case', title: 'QA YIKATU Case'},
        selectedOptions: [{name: 'Color', value: color}, {name: 'Size', value: 'A & B'}]},
    }))}};
}
async function renderCart(prefix, {header = false, layout = 'aside', empty = false} = {}) {
  const cart = cartFixture(empty);
  const element = createElement(Aside.Provider, null, header
    ? createElement(CartBadge, {count: cart.totalQuantity, summary: cart})
    : createElement(CartMain, {layout, cart}));
  const handler = createStaticHandler([{path: '*', element}]);
  const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/cart`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
}
const links = (html) => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((match) => ({attributes: match[1], text: match[2], href: match[1].match(/href="([^"]*)"/)?.[1].replaceAll('&amp;', '&')}));

function shallowRender(Component, props, prefix, observations) {
  const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
  const previous = dispatcher.current;
  dispatcher.current = {
    useContext: (context) => context === UNSAFE_LocationContext
      ? {location: {pathname: `${prefix}/collections/best-sellers`, key: 'qa-entry'}}
      : {open: () => observations.opened++, close() {}},
    useState: (initial) => [initial, (value) => observations.states.push(value)],
    useRef: () => ({current: null}),
    useEffect() {},
  };
  try {return Component(props);} finally {dispatcher.current = previous;}
}

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'}: header cart normal click navigates directly while mouse hover still opens the mini-cart`, () => {
    const observations = {opened: 0, states: []};
    const badge = shallowRender(CartBadge, {count: 2, summary: cartFixture()}, prefix, observations);
    assert.equal(badge.type, HeaderActionPopover);
    const popover = shallowRender(HeaderActionPopover, badge.props, prefix, observations);
    popover.props.onPointerEnter({pointerType: 'mouse'});
    assert.equal(observations.states.at(-1), true, 'mouse hover remains enabled');
    const trigger = popover.props.children[0];
    assert.equal(trigger.props.to, `${prefix}/cart`);
    assert.equal(trigger.props.target, undefined);
    let prevented = 0;
    const previousWindow = globalThis.window;
    globalThis.window = {location: {href: 'https://www.seineshop.com/collections/best-sellers'}};
    try {
      for (const modifiers of [{}, {metaKey: true}, {ctrlKey: true}]) {
        trigger.props.onClick({preventDefault: () => prevented++, ...modifiers});
      }
    } finally {
      if (previousWindow === undefined) delete globalThis.window; else globalThis.window = previousWindow;
    }
    assert.equal(prevented, 0, 'normal and modified anchor navigation must not be intercepted');
    assert.equal(observations.opened, 0, 'header click must not open the cart drawer');
  });
}

for (const [prefix, text] of [['', 'GET INSPIRED'], ['/jp', 'インスピレーションを見つける'], ['/de', 'INSPIRIEREN LASSEN']]) {
  test(`${prefix || 'en'}: wishlist empty inspiration link goes to the localized home page`, async () => {
    const handler = createStaticHandler([{path: '*', element: createElement(Wishlist)}]);
    const context = await handler.query(new Request(`https://www.seineshop.com${prefix}/wishlist`));
    const html = renderToStaticMarkup(createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
    assert.equal(context.statusCode, 200);
    const inspiration = links(html).find((link) => link.text === text);
    assert.ok(inspiration, 'inspiration action must use the current locale');
    assert.equal(inspiration.href, `${prefix}/`);
    assert.doesNotMatch(inspiration.attributes, /target="_blank"/);
    assert.ok(!links(html).some(({href}) => href === `${prefix}/collections`));
  });
}

for (const [prefix, secure] of [['/jp', 'Shopifyの安全な決済'], ['/de', 'Sicherer Checkout mit Shopify']]) {
  test(`${prefix}: standalone secure-checkout note is localized in both cart layouts`, async () => {
    for (const layout of ['aside', 'page']) {
      const html = await renderCart(prefix, {layout});
      assert.ok(html.includes(secure));
      assert.ok(!html.includes('Secure checkout by Shopify'));
    }
  });
}

for (const [prefix, viewCart, taxNote] of [
  ['', 'View cart', 'Shipping and taxes calculated at checkout.'],
  ['/jp', 'カートを見る', '送料・税金は購入手続きで計算されます。'],
  ['/de', 'Warenkorb ansehen', 'Versand und Steuern werden an der Kasse berechnet.'],
]) {
  test(`${prefix || 'en'}: mini-cart keeps distinct actual options for two lines of the same product`, async () => {
    const html = await renderCart(prefix, {header: true});
    const productLinks = links(html).filter(({href}) => href?.includes('/products/qa-yikatu-case'));
    assert.equal(productLinks.length, 2);
    for (const [index, color] of ['Black', 'Green'].entries()) {
      const url = new URL(productLinks[index].href, 'https://www.seineshop.com');
      assert.equal(url.pathname, `${prefix}/products/qa-yikatu-case`);
      assert.equal(url.searchParams.get('Color'), color);
      assert.equal(url.searchParams.get('Size'), 'A & B');
      assert.doesNotMatch(productLinks[index].attributes, /target="_blank"/);
    }
  });
  test(`${prefix || 'en'}: populated and empty drawers expose localized full-cart navigation without changing page links`, async () => {
    for (const empty of [false, true]) {
      const html = await renderCart(prefix, {empty});
      const fullCart = links(html).filter(({href, text}) => href === `${prefix}/cart` && text === viewCart);
      assert.equal(fullCart.length, 1);
      assert.doesNotMatch(fullCart[0].attributes, /target="_blank"/);
      const page = await renderCart(prefix, {layout: 'page', empty});
      assert.equal(links(page).filter(({href, text}) => href === `${prefix}/cart` && text === viewCart).length, 0);
    }
  });
  test(`${prefix || 'en'}: drawer and cart page render the localized shipping/taxes note`, async () => {
    for (const layout of ['aside', 'page']) {
      const html = await renderCart(prefix, {layout});
      assert.ok(html.includes(taxNote));
      if (prefix) assert.ok(!html.includes('Shipping and taxes calculated at checkout.'));
      // Existing full-cart/drawer line links must keep working, too.
      assert.ok(links(html).some(({href}) => href?.includes(`${prefix}/products/qa-yikatu-case?Color=Black`)));
    }
  });
}
