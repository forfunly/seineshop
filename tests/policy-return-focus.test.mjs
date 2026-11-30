import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

// Exercise the real hook with controlled router transitions, effect lifetimes
// and animation frames, without adding a DOM or React testing dependency.
const asModule = (source) => `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const runtimeUrl = asModule(`
  let state;
  let effect;
  let cleanup;
  export function configure(next) {
    cleanup?.();
    cleanup = undefined;
    effect = undefined;
    state = next;
  }
  export function useRef() { return {current: state.root}; }
  export function useLocation() { return state.location; }
  export function useNavigationType() { return state.type; }
  export function useEffect(callback) { effect = callback; }
  export function commit() { cleanup = effect?.(); }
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
