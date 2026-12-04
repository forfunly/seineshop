import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {createMemoryRouter} from 'react-router';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/mobile-search-state-test.mjs', import.meta.url);
await build({stdin: {contents: `
  export {GlobalSearch, MobileSearchEntry} from './app/components/GlobalSearch.jsx';
  export {default as SearchInput} from './app/routes/search_.input.jsx';
  export {configure, calls} from 'search-test-router';
`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}, plugins: [{name: 'controlled-search-router', setup(builder) {
  builder.onResolve({filter: /^(react-router|search-test-router)$/}, () => ({path: 'router', namespace: 'search-test'}));
  builder.onLoad({filter: /.*/, namespace: 'search-test'}, () => ({loader: 'js', contents: `
    let current;
    export const calls = {loads: [], navigations: []};
    export const configure = (next) => {current = next;};
    export const Form = 'form'; export const Link = 'a';
    const load = (url) => calls.loads.push(url);
    export const useFetcher = () => ({state: current.fetcher?.state || 'idle', data: current.fetcher?.data, load});
    export const useLocation = () => current.location;
    export const useNavigate = () => (to, options) => calls.navigations.push({to, options});
  `}));
}}]});
const ui = await import(output.href);
const walk = (tree) => Array.isArray(tree) ? tree.flatMap(walk) : tree && typeof tree === 'object' ? [tree, ...walk(tree.props?.children)] : [];
function harness(component, props, initial) {
  const slots = []; let cursor; let dirty; let effects; let state = initial;
  const dispatcher = {
    useState(initial) {const index = cursor++; if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial; return [slots[index], (next) => {const value = typeof next === 'function' ? next(slots[index]) : next; if (!Object.is(value, slots[index])) {slots[index] = value; dirty = true;}}];},
    useRef(value) {const index = cursor++; return slots[index] ||= {current: value};},
    useEffect(callback, deps) {const index = cursor++; const old = slots[index]; if (!old || deps.some((item, index) => !Object.is(item, old.deps[index]))) {slots[index] = {deps, cleanup: old?.cleanup}; effects.push(() => {slots[index].cleanup?.(); slots[index].cleanup = callback();});}},
  };
  function render(next = state) {
    state = next; ui.configure(state); let tree;
    for (let iteration = 0; iteration < 10; iteration++) {
      cursor = 0; dirty = false; effects = [];
      const secret = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
      const previous = secret.current; secret.current = dispatcher;
      try {tree = component(props);} finally {secret.current = previous;}
      for (const node of walk(tree)) if (node.ref) node.ref.current = {focus() {}, showModal() {}, close() {}, contains() {return false;}};
      effects.forEach((effect) => effect());
      if (!dirty) return tree;
    }
    throw Error('hook render did not settle');
  }
  return {render, dispose() {for (const slot of slots) slot?.cleanup?.();}};
}
function environment() {
  const previous = {window: globalThis.window, document: globalThis.document};
  const values = new Map();
  globalThis.window = {localStorage: {getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value)}};
  const listeners = new Map();
  globalThis.document = {addEventListener: (name, callback) => listeners.set(name, callback), removeEventListener: (name) => listeners.delete(name)};
  return {listeners, storageEntries: () => [...values], restore() {for (const [key, value] of Object.entries(previous)) {if (value === undefined) delete globalThis[key]; else globalThis[key] = value;}}};
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'} actual events: scope replace keeps draft, scoped suggestion retains tracking, Back clears draft and reads only submitted history`, async () => {
    const env = environment();
    const location = {pathname: `${prefix}/search/input`, search: '', hash: '', key: 'input-entry', state: {}};
    const runner = harness(ui.GlobalSearch, {inputPage: true}, {location});
    try {
      let tree = runner.render();
      const input = () => walk(tree).find(({props}) => props?.name === 'q');
      input().props.onChange({target: {value: 'phone case'}}); tree = runner.render();
      assert.equal(input().props.value, 'phone case');
      assert.equal(walk(tree).some(({props}) => props?.className === 'search-recent' && walk(props.children).some(({type}) => type === 'a')), false, 'typing does not record recent words');
      walk(tree).find(({props}) => props?.className === 'search-scope-trigger').props.onClick(); tree = runner.render();
      const panel = walk(tree).find(({props}) => props?.className === 'search-scope-panel');
      walk(panel).find(({type, props}) => type === 'button' && props.children === (prefix === '/jp' ? 'Apple用アクセサリー' : prefix === '/de' ? 'Apple-Zubehör' : 'Apple Accessories')).props.onClick();
      const navigation = ui.calls.navigations.at(-1);
      assert.equal(navigation.to, `${prefix}/search/input?category=apple-accessories`);
      assert.equal(navigation.options.replace, true);
      const scoped = {...location, search: '?category=apple-accessories', key: 'scope-replace'};
      tree = runner.render({location: scoped});
      assert.equal(input().props.value, 'phone case', 'scope-only URL replacement preserves the current draft');
      assert.equal(walk(tree).find(({type}) => type === 'form').props.action, `${prefix}/collections/apple-accessories`);
      const data = {term: 'phone case', scope: 'apple-accessories', result: {total: 1, items: {queries: [{text: 'phone case red', trackingParameters: 'position=1&queryId=real-id'}]}}};
      tree = runner.render({location: scoped, fetcher: {state: 'idle', data}});
      const suggestion = walk(tree).find(({type, props}) => type === 'a' && props.to?.includes('queryId=real-id'));
      assert.ok(suggestion);
      const url = new URL(suggestion.props.to, 'https://www.seineshop.com');
      assert.equal(url.pathname, `${prefix}/collections/apple-accessories`);
      assert.equal(url.searchParams.get('scope'), 'collection');
      assert.equal(url.searchParams.get('q'), 'phone case red');
      assert.equal(url.searchParams.get('queryId'), 'real-id');
      const recentBefore = walk(tree).find(({props}) => props?.className === 'search-recent');
      assert.equal(walk(recentBefore).filter(({type}) => type === 'a').length, 0, 'prediction never becomes history on receipt');
      suggestion.props.onClick();
      tree = runner.render({location: scoped, fetcher: {state: 'idle', data}});
      assert.deepEqual(walk(walk(tree).find(({props}) => props?.className === 'search-recent')).filter(({type}) => type === 'a').map(({props}) => props.children), ['phone case red'], 'only clicking the suggestion commits it to history');
      walk(tree).find(({type}) => type === 'form').props.onSubmit();
      runner.dispose();
      // A genuine router PUSH to results and POP back preserves the input entry.
      const router = createMemoryRouter([{path: '*', element: null}], {initialEntries: [scoped]});
      const inputKey = router.state.location.key;
      await router.navigate(`${prefix}/collections/apple-accessories?q=phone+case&scope=collection`);
      await router.navigate(-1);
      assert.equal(router.state.location.key, inputKey);
      const returned = harness(ui.GlobalSearch, {inputPage: true}, {location: router.state.location});
      try {
        tree = returned.render();
        assert.equal(walk(tree).find(({props}) => props?.name === 'q').props.value, '');
        const recent = walk(tree).find(({props}) => props?.className === 'search-recent');
        const links = walk(recent).filter(({type}) => type === 'a');
        assert.deepEqual(links.map(({props}) => props.children), ['phone case', 'phone case red']);
        assert.equal(new URL(links[0].props.to, 'https://www.seineshop.com').searchParams.get('scope'), 'collection');
        tree.props.onBlur({currentTarget: {contains() {return false;}}, relatedTarget: null});
        env.listeners.get('pointerdown')({target: {}});
        tree = returned.render();
        assert.ok(walk(tree).some(({props}) => props?.className === 'search-recent'));
        assert.ok(walk(tree).some(({props}) => props?.className === 'global-search-panel'));
        assert.equal(walk(tree).find(({props}) => props?.name === 'q').props['aria-expanded'], true);
      } finally {returned.dispose(); router.dispose();}
    } finally {runner.dispose(); env.restore();}
  });
  test(`${prefix || 'en'} actual entry and back link events trust only the originating tab`, () => {
    const env = environment();
    const source = {pathname: `${prefix}/collections/apple-accessories`, search: '?scope=collection&q=case', hash: '#products', key: 'source'};
    const entry = harness(ui.MobileSearchEntry, {}, {location: source});
    let back;
    try {
      const link = entry.render(); link.props.onClick();
      const destination = {pathname: `${prefix}/search/input`, search: '?category=apple-accessories', hash: '', key: 'input', state: link.props.state};
      back = harness(ui.SearchInput, {}, {location: destination});
      const tree = back.render();
      const returnLink = walk(tree).find(({props}) => props?.className?.split(' ').includes('search-input-back'));
      assert.equal(returnLink.props.to, source.pathname + source.search + source.hash);
      assert.equal(returnLink.props.replace, true);
      globalThis.window = {};
      const direct = harness(ui.SearchInput, {}, {location: destination});
      try {assert.equal(walk(direct.render()).find(({props}) => props?.className?.split(' ').includes('search-input-back')).props.to, `${prefix}/`);} finally {direct.dispose();}
    } finally {entry.dispose(); back?.dispose(); env.restore();}
  });
}

for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'} input page explicit clear resets real query and focus without navigation or storage writes`, () => {
    const env = environment();
    const location = {pathname: `${prefix}/search/input`, search: '?category=apple-accessories', key: 'clear-entry', state: {}};
    const runner = harness(ui.GlobalSearch, {inputPage: true}, {location});
    try {
      let tree = runner.render();
      walk(tree).find(({props}) => props?.name === 'q').props.onChange({target: {value: 'phone'}});
      tree = runner.render();
      assert.equal(tree.props['data-has-term'], true);
      const clear = walk(tree).find(({props}) => props?.className === 'search-input-clear');
      assert.ok(clear);
      assert.equal(clear.props.type, 'button');
      assert.ok(clear.props['aria-label']);
      let focus = 0;
      walk(tree).find(({props}) => props?.name === 'q').ref.current.focus = () => focus++;
      const navigations = ui.calls.navigations.length;
      const storageBefore = JSON.stringify(env.storageEntries());
      clear.props.onClick();
      assert.equal(focus, 1);
      tree = runner.render();
      assert.equal(tree.props['data-has-term'], false);
      assert.equal(walk(tree).find(({props}) => props?.name === 'q').props.value, '');
      assert.equal(ui.calls.navigations.length, navigations);
      assert.equal(JSON.stringify(env.storageEntries()), storageBefore);
      assert.ok(walk(tree).some(({props}) => props?.className === 'global-search-explore'));
      assert.ok(walk(tree).some(({props}) => props?.className === 'search-recent'));
      assert.equal(walk(tree).find(({props}) => props?.className === 'search-input-scope-note').props.children, prefix === '/jp' ? 'Apple用アクセサリー' : prefix === '/de' ? 'Apple-Zubehör' : 'Apple Accessories');
      assert.equal(walk(tree).find(({props}) => props?.name === 'scope').props.value, 'collection');
    } finally {runner.dispose(); env.restore();}
  });
}

test('input keyword-only status uses current real response, supports short queries and never invents suggestions from products', () => {
  const env = environment();
  const location = {pathname: '/search/input', search: '', key: 'keyword-status', state: {}};
  const runner = harness(ui.GlobalSearch, {inputPage: true}, {location});
  const text = (tree) => Array.isArray(tree) ? tree.map(text).join('') : tree && typeof tree === 'object' ? text(tree.props?.children) : String(tree ?? '');
  try {
    let tree = runner.render();
    const type = (value) => {walk(tree).find(({props}) => props?.name === 'q').props.onChange({target: {value}}); tree = runner.render();};
    type('p');
    assert.ok(walk(tree).some(({props}) => props?.className === 'search-short-query'));
    const shortLink = walk(tree).find(({props}) => props?.className === 'global-search-all');
    assert.equal(new URL(shortLink.props.to, 'https://www.seineshop.com').searchParams.get('q'), 'p');
    type('phone');
    tree = runner.render({location, fetcher: {state: 'loading', data: {term: 'old', result: {total: 1, items: {queries: [{text: 'stale'}]}}}}});
    assert.equal(text(walk(tree).find(({props}) => props?.className === 'search-status-keywords')), 'Searching…');
    assert.ok(!text(tree).includes('stale'));
    tree = runner.render({location, fetcher: {state: 'idle', data: {term: 'phone', scope: '', error: 'unavailable'}}});
    assert.equal(text(walk(tree).find(({props}) => props?.className === 'search-status-keywords')), 'Suggestions are unavailable. Press Search to try again.');
    tree = runner.render({location, fetcher: {state: 'idle', data: {term: 'phone', scope: '', result: {total: 1, items: {products: [{id: 'real', handle: 'phone-case', title: 'Real product'}]}}}}});
    assert.equal(text(walk(tree).find(({props}) => props?.className === 'search-status-keywords')), 'No suggestions yet. Try another word or search all products.');
    assert.equal(walk(tree).filter(({props}) => props?.className === 'search-keyword-suggestions').length, 0);
    assert.ok(walk(tree).some(({props}) => props?.className === 'global-search-all'));
    assert.equal(walk(tree).filter(({props}) => props?.className === 'search-input-scope-note').length, 0);
  } finally {runner.dispose(); env.restore();}
});


for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'} input clear is followed by existing accessible camera, opens upload dialog and restores trigger focus`, () => {
    const env = environment();
    const runner = harness(ui.GlobalSearch, {inputPage: true}, {location: {pathname: `${prefix}/search/input`, search: '?category=apple-accessories', key: 'camera-entry', state: {}}});
    try {
      let tree = runner.render();
      walk(tree).find(({props}) => props?.name === 'q').props.onChange({target: {value: 'phone'}});
      tree = runner.render();
      const form = walk(tree).find(({type}) => type === 'form');
      const children = React.Children.toArray(form.props.children);
      const clearIndex = children.findIndex(({props}) => props.className === 'search-input-clear');
      const camera = children[clearIndex + 1];
      assert.equal(camera.props.className, 'search-image-trigger');
      assert.equal(camera.props.type, 'button');
      assert.equal(camera.props['aria-haspopup'], 'dialog');
      assert.ok(camera.props['aria-label']);
      let opened = 0; let focused = 0;
      const dialog = walk(tree).find(({type}) => type === 'dialog');
      dialog.ref.current.showModal = () => opened++;
      camera.ref.current.focus = () => focused++;
      camera.props.onClick();
      assert.equal(opened, 1);
      dialog.props.onClose();
      assert.equal(focused, 1);
      assert.equal(walk(tree).find(({props}) => props?.name === 'scope').props.value, 'collection');
    } finally {runner.dispose(); env.restore();}
  });
}
