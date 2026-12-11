import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createStaticHandler, createStaticRouter, StaticRouterProvider, Outlet} from 'react-router';
import postcss from 'postcss';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/mobile-search-layout-test.mjs', import.meta.url);
await build({stdin: {contents: `
  export {PageLayout} from './app/components/PageLayout.jsx';
  export {default as Input, handle, loader} from './app/routes/search_.input.jsx';
`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}, plugins: [{name: 'layout-unrelated-services', setup(builder) {
  // Keep the actual PageLayout, router matching, input and GlobalSearch. No cart operations.
  builder.onResolve({filter: /^~\/components\/(Header|Footer|Aside|CartMain)$/}, ({path, importer}) => importer.replaceAll('\\', '/').endsWith('/PageLayout.jsx') ? {path, namespace: 'layout-service'} : undefined);
  builder.onLoad({filter: /.*/, namespace: 'layout-service'}, ({path}) => ({loader: 'jsx', resolveDir: root, contents: path.endsWith('/Header') ? `export const Header = () => <header className="market-header">Site header</header>; export const HeaderMenu = () => null;`
    : path.endsWith('/Footer') ? `export const Footer = () => <footer className="market-footer">Site footer</footer>;`
      : path.endsWith('/Aside') ? `export const Aside = () => null; Aside.Provider = ({children}) => children;`
        : `export const CartMain = () => null;`}));
}}]});
const {PageLayout, Input, handle, loader} = await import(output.href);
async function render(path, compact = true) {
  const handler = createStaticHandler([{
    id: 'root', path: '/', element: React.createElement(PageLayout, {header: {shop: {}}}, React.createElement(Outlet)),
    children: [{path: '*', handle: compact ? handle : {}, loader, element: compact ? React.createElement(Input) : React.createElement('p', {id: 'normal-content'}, 'Ordinary page')}],
  }]);
  const context = await handler.query(new Request(`https://www.seineshop.com${path}`));
  assert.equal(context.statusCode, 200);
  return renderToStaticMarkup(React.createElement(StaticRouterProvider, {router: createStaticRouter(handler.dataRoutes, context), context, hydrate: false}));
}
const awaitReset = await readFile(`${root}/app/styles/reset.css`, 'utf8');
const css = postcss.parse(await readFile(`${root}/app/styles/search.css`, 'utf8'));
function declarations(selector, width) {
  const result = {};
  css.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return;
    for (let parent = rule.parent; parent; parent = parent.parent) {
      if (parent.type === 'atrule' && parent.name === 'media') {
        const max = parent.params.match(/max-width:\s*(\d+)px/);
        if (!max || width > Number(max[1])) return;
      }
    }
    rule.walkDecls(({prop, value}) => {result[prop] = value;});
  });
  return result;
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'} actual layout uses only the input route handle, keeps real main and exposes scoped form and both back links`, async () => {
    const html = await render(`${prefix}/search/input?category=apple-accessories`);
    assert.match(html, /class="page-layout page-layout--search-input"/);
    assert.equal((html.match(/<main\b/g) || []).length, 1);
    assert.match(html, /<main id="main-content">.*class="search-input-page"/s);
    assert.match(html, /<header class="market-header">/);
    assert.match(html, /<footer class="market-footer">/);
    assert.ok(html.includes(`action="${prefix}/collections/apple-accessories"`));
    assert.match(html, /name="scope" value="collection"/);
    assert.match(html, /class="search-input-bar"><a[^>]*search-input-back--mobile[^>]*>←<\/a><form/s);
    assert.match(html, /class="search-input-back search-input-back--desktop"/);
    assert.match(html, /class="search-input-scope-note">[^<]+<\/p>/);
    assert.match(html, /class="search-recent"/);
    assert.match(html, /class="global-search-explore"/);
    const ordinary = await render(`${prefix}/search`, false);
    assert.doesNotMatch(ordinary, /class="page-layout/);
    assert.match(ordinary, /^<header[^>]*>Site header<\/header><main id="main-content">/);
    assert.match(ordinary, /<\/main><footer[^>]*>Site footer<\/footer>$/);
    assert.doesNotMatch(ordinary, /page-layout--search-input/);
    assert.match(ordinary, /id="normal-content">Ordinary page/);
    const all = await render(`${prefix}/search/input`);
    assert.doesNotMatch(all, /class="search-input-scope-note"/);
    assert.ok(all.includes(`action="${prefix}/search"`));
  });
}
test('parsed responsive CSS limits compact chrome, keyword-only suggestions and controls to the input page at <=760, never hides main', () => {
  for (const selector of ['.page-layout--search-input > .market-header', '.page-layout--search-input > .market-footer', '.page-layout--search-input .search-scope-trigger', '.page-layout--search-input .search-content-suggestions', '.page-layout--search-input .global-search-products', ".page-layout--search-input .global-search[data-has-term='true'] .search-recent", ".page-layout--search-input .global-search[data-has-term='true'] .global-search-explore"]) {
    assert.equal(declarations(selector, 390).display, 'none');
    assert.equal(declarations(selector, 760).display, 'none');
    assert.equal(declarations(selector, 761).display, undefined);
    assert.equal(declarations(selector, 1280).display, undefined);
  }
  assert.equal(declarations('.page-layout--search-input .search-input-bar', 390).display, 'flex');
  assert.equal(declarations('.page-layout--search-input .search-input-page', 390).padding, '10px 12px 40px');
  assert.equal(declarations('.page-layout--search-input .search-keyword-suggestions a', 390).display, 'block');
  assert.equal(declarations('.page-layout--search-input .search-keyword-suggestions a', 1280).display, undefined);
  assert.equal(declarations('.search-input-clear', 1280).display, 'none');
  assert.equal(declarations('.page-layout--search-input .search-input-clear', 390).display, 'inline-flex');
  css.walkRules((rule) => {
    if (rule.selector.includes('main-content')) rule.walkDecls('display', ({value}) => assert.notEqual(value, 'none'));
    if (rule.selector.includes('page-layout--search-input') && !['.page-layout--search-input', '.page-layout--search-input > #main-content'].includes(rule.selector)) {
      let parent = rule.parent;
      while (parent && parent.type !== 'atrule') parent = parent.parent;
      assert.equal(parent?.name, 'media');
      assert.equal(parent?.params, '(max-width: 760px)');
    }
  });
});


test('mobile static suggestions remove rounded clipping rather than adding inset, with a single explicit clear and compact usable camera', () => {
  const panel = '.page-layout--search-input .global-search-panel';
  const cancel = ".page-layout--search-input .market-search > input[type='search']::-webkit-search-cancel-button";
  const camera = '.page-layout--search-input .search-image-trigger';
  for (const width of [390, 760]) {
    assert.equal(declarations(panel, width)['border-radius'], '0');
    assert.equal(declarations(panel, width).overflow, 'visible');
    assert.equal(declarations('.search-input-page .global-search-panel', width).padding, '0');
    assert.equal(declarations(cancel, width).display, 'none');
    assert.equal(declarations(cancel, width)['-webkit-appearance'], 'none');
    assert.equal(declarations(camera, width).display, 'inline-flex');
    assert.equal(declarations(camera, width).flex, '0 0 32px');
  }
  for (const width of [761, 1280]) {
    assert.equal(declarations(panel, width).overflow, undefined);
    assert.equal(declarations(cancel, width).display, undefined);
    assert.equal(declarations(camera, width).display, undefined);
  }
  // The 390px row leaves >200px of editable text, even with Clear visible.
  const basis = (selector) => Number(declarations(selector, 390).flex.split(' ').at(-1).replace('px', ''));
  const available = 390 - 24 - 32 - 8 - 2 - 20 - basis(camera)
    - basis('.page-layout--search-input .search-input-clear')
    - basis(".page-layout--search-input .market-search > button[type='submit']");
  assert.ok(available >= 200, `editable width budget: ${available}`);
  const reset = postcss.parse(awaitReset);
  let margin;
  reset.walkRules('body > main', (rule) => rule.walkDecls('margin', (decl) => {margin = decl.value;}));
  assert.equal(declarations('.page-layout--search-input > #main-content', 1280).margin, margin);
});
