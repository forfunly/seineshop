import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {transform} from 'esbuild';

// Exercise the real hook with controlled router transitions, effect lifetimes
// and animation frames, without adding a DOM or React testing dependency.
const asModule = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const runtimeUrl = asModule(`
  let state;
  let effects = [];
  let cleanups = [];
  export function configure(next) {
    cleanups.forEach((cleanup) => cleanup?.());
    cleanups = [];
    effects = [];
    state = next;
  }
  export function useRef() { return {current: state.root}; }
  export function useLocation() { return state.location; }
  export function useNavigationType() { return state.type; }
  export function useEffect(callback) { effects.push(callback); }
  export function commit() { cleanups = effects.map((effect) => effect()); }
  export function useState(initial) { return [initial, () => {}]; }
  export function useFetcher() { return {load() {}}; }
  export function useWishlist() { return []; }
  export function useLocale() {
    const prefix = state.location.pathname.match(/^\\/(jp|de)(?:\\/|$)/)?.[0].slice(0, 3) || '';
    return {t: (text) => text, localize: (path) => prefix + path};
  }
  export function Link() {}
  export function data() {}
  export function CollectionCardsProvider() {}
  export function CollectionProductCard() {}
  export function readHandles() {}
  export function toggleFavorite() {}
  export function jsx(type, props, ...children) { return {type, props: {...props, children}}; }
`);
const runtime = await import(runtimeUrl);
const source = (await readFile(new URL('../app/lib/use-policy-return-focus.js', import.meta.url), 'utf8'))
  .replace("from 'react'", `from '${runtimeUrl}'`)
  .replace("from 'react-router'", `from '${runtimeUrl}'`);
const {usePolicyReturnFocus} = await import(asModule(source));

function fixture({faq = false} = {}) {
  let frameId = 0;
  const frames = new Map();
  const document = {body: {}, documentElement: {}};
  document.activeElement = document.body;
  document.defaultView = {
    requestAnimationFrame(callback) {frames.set(++frameId, callback); return frameId;},
    cancelAnimationFrame(id) {frames.delete(id);},
  };
  const calls = [];
  const links = ['shipping', 'refund'].map((policy) => {
    const details = faq ? {open: false} : null;
    return {
      target: '',
      details,
      getAttribute: (name) => name === 'data-policy-return-focus' ? `/policies/${policy}-policy` : null,
      hasAttribute: () => false,
      closest: () => details,
      focus(options) {
        if (details) assert.equal(details.open, true, 'expand the answer before focusing its link');
        calls.push({policy, options});
        document.activeElement = this;
      },
    };
  });
  const root = {ownerDocument: document, isConnected: true, querySelectorAll: () => links};
  return {
    root, document, links, calls, frames,
    flush() {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((callback) => callback());
    },
  };
}

function PolicyReturnFocusHarness() {
  return usePolicyReturnFocus();
}

function enter(ui, location, type = 'POP') {
  runtime.configure({root: ui.root, location, type});
  const hook = PolicyReturnFocusHarness();
  runtime.commit();
  return hook;
}

function click(hook, link, overrides = {}) {
  hook.rememberPolicyFocus({currentTarget: link, button: 0, defaultPrevented: false, ...overrides});
}

for (const prefix of ['', '/jp', '/de']) {
  for (const page of ['support', 'help/faq']) {
    test(`${prefix || 'en'} ${page}: POP restores the exact policy trigger and opens its answer`, () => {
      for (const policyIndex of [0, 1]) {
        const location = {key: randomUUID(), pathname: `${prefix}/${page}`, search: page === 'help/faq' ? '?topic=shipping&q=policy' : '', hash: page === 'support' ? '#orders' : ''};
        const before = fixture({faq: page === 'help/faq'});
        const hook = enter(before, location);
        assert.equal(before.frames.size, 0, 'direct entry must not request focus');
        click(hook, before.links[policyIndex]);
        enter(fixture(), {...location, key: randomUUID(), pathname: `${prefix}/policies/refund-policy`}, 'PUSH');
        const returned = fixture({faq: page === 'help/faq'});
        enter(returned, location);
        assert.equal(returned.frames.size, 1);
        returned.flush();
        assert.deepEqual(returned.calls, [{policy: policyIndex ? 'refund' : 'shipping', options: {preventScroll: true}}]);
        assert.equal(returned.document.activeElement, returned.links[policyIndex]);
        enter(returned, location);
        assert.equal(returned.frames.size, 0, 'consume the departure after restoring');
      }
    });
  }
}

test('PUSH/REPLACE, other history entries and changed filters cannot restore a saved trigger', () => {
  const location = {key: randomUUID(), pathname: '/help/faq', search: '?topic=returns', hash: ''};
  const before = fixture();
  click(enter(before, location), before.links[1]);
  for (const [type, next] of [
    ['PUSH', location], ['REPLACE', location],
    ['POP', {...location, key: randomUUID()}],
    ['POP', {...location, search: '?topic=shipping'}],
    ['POP', {...location, pathname: '/support'}],
    ['POP', {...location, hash: '#another-section'}],
  ]) {
    const ui = fixture();
    enter(ui, next, type);
    ui.flush();
    assert.deepEqual(ui.calls, []);
  }
});

test('modified clicks, cancelled clicks and new-tab/download links do not create restoration records', () => {
  for (const overrides of [{ctrlKey: true}, {metaKey: true}, {shiftKey: true}, {altKey: true}, {button: 1}, {defaultPrevented: true}]) {
    const ui = fixture();
    const location = {key: randomUUID(), pathname: '/support', search: '', hash: ''};
    click(enter(ui, location), ui.links[0], overrides);
    enter(ui, location);
    assert.equal(ui.frames.size, 0);
  }
  for (const linkOverrides of [{target: '_blank'}, {hasAttribute: () => true}, {getAttribute: () => '/collections'}]) {
    const ui = fixture();
    const location = {key: randomUUID(), pathname: '/support', search: '', hash: ''};
    click(enter(ui, location), {...ui.links[0], ...linkOverrides});
    enter(ui, location);
    assert.equal(ui.frames.size, 0);
  }
});

test('return restoration does not override existing focus or focus a removed/filtered-out trigger', () => {
  for (const condition of ['user-focus', 'disconnected', 'filtered-out']) {
    const location = {key: randomUUID(), pathname: '/help/faq', search: '?topic=returns', hash: ''};
    const before = fixture();
    click(enter(before, location), before.links[1]);
    const ui = fixture({faq: true});
    enter(ui, location);
    if (condition === 'user-focus') ui.document.activeElement = {id: 'search'};
    if (condition === 'disconnected') ui.root.isConnected = false;
    if (condition === 'filtered-out') ui.root.querySelectorAll = () => [];
    ui.flush();
    assert.deepEqual(ui.calls, []);
    assert.equal(ui.links[1].details.open, false);
  }
});

test('navigation cancels pending focus; a Strict Mode effect replay can still restore', () => {
  const location = {key: randomUUID(), pathname: '/support', search: '', hash: '#returns'};
  const before = fixture();
  click(enter(before, location), before.links[1]);
  const returned = fixture();
  enter(returned, location);
  enter(fixture(), {...location, key: randomUUID(), pathname: '/search'}, 'PUSH');
  returned.flush();
  assert.deepEqual(returned.calls, []);
  enter(returned, location);
  enter(returned, location);
  assert.equal(returned.frames.size, 1, 'effect cleanup cancels only the previous frame');
  returned.flush();
  assert.equal(returned.calls.length, 1);
});

// Execute the real empty-state route and its actual hook together. Only unrelated
// storage, translations and data loading are stubbed; no DOM dependency is added.
const wishlistSource = (await readFile(new URL('../app/routes/wishlist.jsx', import.meta.url), 'utf8'))
  .replace(/from '(react|react-router|~\/components\/BestSellerQuickView|~\/lib\/wishlist|~\/lib\/i18n)'/g, `from '${runtimeUrl}'`)
  .replace("from '~/lib/use-policy-return-focus'", `from '${asModule(source)}'`);
const compiledWishlist = await transform(`import {jsx as __jsx} from '${runtimeUrl}';\n${wishlistSource}`, {loader: 'jsx', jsxFactory: '__jsx', format: 'esm'});
const {default: Wishlist} = await import(asModule(compiledWishlist.code));
function findInspiration(node) {
  if (!node || typeof node !== 'object') return;
  if (node.props?.to?.endsWith('/') && node.props.children?.includes('GET INSPIRED')) return node;
  return (node.props?.children || []).flat(Infinity).map(findInspiration).find(Boolean);
}
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'} wishlist: keyboard activation then home and POP restores the real inspiration link`, () => {
    const location = {key: randomUUID(), pathname: `${prefix}/wishlist`, search: '', hash: ''};
    const before = fixture();
    runtime.configure({root: before.root, location, type: 'POP'});
    const tree = Wishlist();
    runtime.commit();
    const action = findInspiration(tree);
    assert.ok(action);
    assert.equal(action.props.to, `${prefix}/`);
    assert.equal(tree.props.ref.current, before.root, 'scope restoration to the actual page');
    assert.equal(before.frames.size, 0, 'ordinary entry does not steal focus');
    assert.equal(typeof action.props.onClick, 'function');
    const target = action.props['data-policy-return-focus'];
    const link = {...before.links[0], getAttribute: () => target};
    // Enter on a native link produces an unmodified primary click.
    action.props.onClick({currentTarget: link, button: 0, defaultPrevented: false});
    runtime.configure({root: fixture().root, location: {...location, key: randomUUID(), pathname: `${prefix}/`}, type: 'PUSH'});
    const returned = fixture();
    returned.links[0].getAttribute = () => target;
    for (const [type, next] of [['PUSH', location], ['REPLACE', location], ['POP', {...location, key: randomUUID()}], ['POP', location]]) {
      runtime.configure({root: returned.root, location: next, type});
      Wishlist();
      runtime.commit();
      returned.flush();
      assert.equal(returned.calls.length, type === 'POP' && next === location ? 1 : 0);
    }
    assert.equal(returned.document.activeElement, returned.links[0]);
  });
}

test('home is opt-in: existing policy callers still reject an unrelated home departure', () => {
  const location = {key: randomUUID(), pathname: '/support', search: '', hash: ''};
  const ui = fixture();
  click(enter(ui, location), {...ui.links[0], getAttribute: () => '/'});
  enter(ui, location);
  ui.flush();
  assert.deepEqual(ui.calls, []);
});

test('read-only return target is available before frames only for the recorded exact POP and allowed policy', () => {
  const location = {key: randomUUID(), pathname: '/help/faq', search: '?topic=shipping&question=shipping-options', hash: ''};
  const before = fixture();
  assert.equal(enter(before, location).returnPolicyTarget, null);
  click(enter(before, location), before.links[0]);
  for (const [type, next] of [
    ['PUSH', location], ['REPLACE', location], ['POP', {...location, key: randomUUID()}],
    ['POP', {...location, search: '?topic=shipping&question=track-order'}],
    ['POP', {...location, pathname: '/jp/help/faq'}], ['POP', {...location, hash: '#changed'}],
  ]) assert.equal(enter(fixture(), next, type).returnPolicyTarget, null);
  const returned = fixture();
  const first = enter(returned, location);
  assert.equal(first.returnPolicyTarget, '/policies/shipping-policy');
  assert.equal(enter(returned, location).returnPolicyTarget, '/policies/shipping-policy', 'reading does not consume the record');
  runtime.configure({root: returned.root, location, type: 'POP'});
  assert.equal(usePolicyReturnFocus(['/policies/refund-policy']).returnPolicyTarget, null, 'target remains scoped to the current caller');
  enter(returned, location);
  returned.document.activeElement = {id: 'user-selected-input'};
  returned.flush();
  assert.deepEqual(returned.calls, [], 'the original activeElement guard is unchanged');
  assert.equal(enter(returned, location).returnPolicyTarget, null, 'a consumed attempt cannot affect another opening');
});
