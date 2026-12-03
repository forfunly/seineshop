import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import postcss from 'postcss';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = new URL('../.cache/faq-state-test.mjs', import.meta.url);
await build({stdin: {contents: `export {FAQ} from './app/routes/help.$handle.jsx'; export {configure, calls} from 'faq-test-router';`, resolveDir: root}, outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', alias: {'~': `${root}/app`}, plugins: [{name: 'controlled-faq-router', setup(builder) {
  builder.onResolve({filter: /^(react-router|faq-test-router)$/}, () => ({path: 'router', namespace: 'faq-test'}));
  builder.onLoad({filter: /.*/, namespace: 'faq-test'}, () => ({loader: 'js', contents: `
    let current; export const calls = [];
    export const configure = (next) => {current = next;};
    export const Link = 'a';
    export const useLocation = () => current;
    export const useNavigationType = () => current.navigationType || 'PUSH';
    export const useNavigate = () => (to, options) => calls.push({to, options});
    export const useSearchParams = () => [new URLSearchParams(current.search), (params, options) => calls.push({to: current.pathname + '?' + params, options})];
    export const useLoaderData = () => ({});
  `}));
}}]});
const {FAQ, configure, calls} = await import(output.href);
const walk = (tree) => Array.isArray(tree) ? tree.flatMap(walk) : tree && typeof tree === 'object' ? [tree, ...walk(tree.props?.children)] : [];
const click = (overrides = {}) => ({button: 0, defaultPrevented: false, preventDefault() {this.defaultPrevented = true;}, ...overrides});
function fixture(initial, mobile = true) {
  const previous = globalThis.window;
  const media = {matches: mobile, listeners: new Set(), addEventListener(_, callback) {this.listeners.add(callback);}, removeEventListener(_, callback) {this.listeners.delete(callback);}};
  globalThis.window = {matchMedia: () => media};
  let location = initial; const slots = []; let cursor; let effects;
  const frames = new Map(); let frameId = 0;
  const document = {body: {}, documentElement: {}, defaultView: {requestAnimationFrame(callback) {frames.set(++frameId, callback); return frameId;}, cancelAnimationFrame(id) {frames.delete(id);}}};
  document.activeElement = document.body;
  const back = {id: 'back-to-faqs'};
  const focus = []; const modal = {ownerDocument: document, isConnected: true, links: [], open: false, shows: 0, closes: 0,
    querySelectorAll() {return this.links;},
    showModal() {this.open = true; this.shows++; document.activeElement = this.links.find((link) => link.hasAttribute('autofocus')) || back;},
    close() {this.open = false; this.closes++;}};
  const grid = {querySelector: (selector) => ({focus: (options) => focus.push({selector, options})})};
  const dispatcher = {
    useRef(value) {const index = cursor++; return slots[index] ||= {current: value};},
    useEffect(callback, deps) {const index = cursor++; const old = slots[index]; if (!old || deps.some((value, index) => !Object.is(value, old.deps[index]))) {slots[index] = {deps, cleanup: old?.cleanup}; effects.push(() => {slots[index].cleanup?.(); slots[index].cleanup = callback();});}},
  };
  return {modal, focus, media, document, back, flush() {const pending = [...frames.values()]; frames.clear(); pending.forEach((callback) => callback());},
    render(next = location) {
      location = next; configure(location); cursor = 0; effects = [];
      const secret = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
      const old = secret.current; secret.current = dispatcher;
      let tree; try {tree = FAQ();} finally {secret.current = old;}
      for (const node of walk(tree)) if (node.ref) node.ref.current = node.type === 'dialog' ? modal : grid;
      const answer = walk(tree).find(({type, props}) => typeof type === 'function' && type.name === 'FAQAnswer' && props.dialog);
      modal.links = answer ? walk(answer.type(answer.props)).filter(({props}) => props?.['data-policy-return-focus']).map(({props}) => {
        const attributes = new Map([['data-policy-return-focus', props['data-policy-return-focus']]]);
        return {target: '', props, getAttribute: (name) => attributes.get(name), hasAttribute: (name) => attributes.has(name), setAttribute: (name, value) => attributes.set(name, value), removeAttribute: (name) => attributes.delete(name), closest: () => null, focus() {document.activeElement = this;}};
      }) : [];
      effects.forEach((effect) => effect());
      return tree;
    },
    dispose() {for (const slot of slots) slot?.cleanup?.(); if (previous === undefined) delete globalThis.window; else globalThis.window = previous;},
  };
}
const find = (tree, className) => walk(tree).find(({props}) => props?.className === className);
for (const prefix of ['', '/jp', '/de']) {
  test(`${prefix || 'en'} actual FAQ events push stable question, mobile native modal, Escape/Back restore filtered list and question trigger`, () => {
    const list = {pathname: `${prefix}/help/faq`, search: '?topic=shipping&q=', hash: '', key: 'list', state: {}};
    const runner = fixture(list);
    try {
      let tree = runner.render();
      const link = walk(tree).find(({props}) => props?.to?.includes('question=shipping-options'));
      assert.ok(link);
      const event = click();
      link.props.onClick(event);
      const navigation = calls.at(-1);
      // The summary's bubbled click must not navigate a second time.
      const before = calls.length;
      walk(tree).find(({type, props}) => type === 'summary' && walk(props.children).includes(link)).props.onClick(event);
      assert.equal(calls.length, before);
      const url = new URL(navigation.to, 'https://www.seineshop.com');
      assert.equal(url.searchParams.get('topic'), 'shipping');
      assert.equal(url.searchParams.get('question'), 'shipping-options');
      assert.equal(navigation.options.state.faqListKey, 'list');
      const answer = {...list, search: url.search, key: 'answer', state: navigation.options.state};
      tree = runner.render(answer);
      assert.equal(runner.modal.open, true);
      assert.ok(find(tree, 'faq-answer-back').props.to.includes('topic=shipping'));
      assert.ok(!find(tree, 'faq-answer-back').props.to.includes('question='));
      walk(tree).find(({type}) => type === 'dialog').props.onCancel(click());
      assert.equal(calls.at(-1).to, -1);
      tree = runner.render({...list, navigationType: 'POP'});
      assert.equal(runner.modal.open, false);
      assert.equal(runner.focus.at(-1).selector, '[data-question="shipping-options"] summary a');
      assert.deepEqual(runner.focus.at(-1).options, {preventScroll: true});
      tree = runner.render({...answer, navigationType: 'POP'});
      assert.equal(runner.modal.open, true, 'Forward restores the URL-owned answer');
      assert.equal(walk(tree).filter(({type, props}) => type === 'details' && props.open).length, 1);
    } finally {runner.dispose();}
  });
  test(`${prefix || 'en'} direct deep link cannot trust serialized state or leave FAQ, desktop retains details and resize closes modal`, () => {
    const location = {pathname: `${prefix}/help/faq`, search: '?topic=privacy&question=personal-information', key: 'direct', state: {faqListKey: 'forged', faqListUrl: `${prefix}/help/faq?topic=privacy`}};
    const runner = fixture(location, false);
    try {
      const tree = runner.render();
      assert.equal(runner.modal.open, false);
      assert.equal(walk(tree).filter(({type, props}) => type === 'details' && props.open).length, 1);
      runner.media.matches = true; runner.media.listeners.forEach((callback) => callback());
      assert.equal(runner.modal.open, true);
      find(tree, 'faq-answer-back').props.onClick(click());
      assert.equal(calls.at(-1).to, `${prefix}/help/faq?topic=privacy`);
      assert.equal(calls.at(-1).options.replace, true);
      runner.media.matches = false; runner.media.listeners.forEach((callback) => callback());
      assert.equal(runner.modal.open, false);
    } finally {runner.dispose();}
  });
}

test('FAQ category/search updates keep real filters, clear old question and unknown questions never create modal', () => {
  const runner = fixture({pathname: '/help/faq', search: '?topic=returns&question=return-shipping', key: 'filter', state: {}});
  try {
    const tree = runner.render();
    walk(tree).find(({type}) => type === 'input').props.onChange({target: {value: 'refund'}});
    const url = new URL(calls.at(-1).to, 'https://www.seineshop.com');
    assert.equal(url.searchParams.get('topic'), 'returns'); assert.equal(url.searchParams.get('q'), 'refund');
    assert.equal(url.searchParams.has('question'), false); assert.equal(calls.at(-1).options.replace, true);
    const filtered = runner.render({pathname: '/help/faq', search: '?topic=returns&q=refund', key: 'filtered', state: {}});
    assert.equal(runner.focus.length, 0, 'editing search must not steal focus to an old answer');
    walk(filtered).find(({type, props}) => type === 'button' && props.children === 'Taxes & Customs').props.onClick();
    assert.equal(new URL(calls.at(-1).to, 'https://www.seineshop.com').searchParams.get('topic'), 'taxes');
    const unknown = runner.render({pathname: '/help/faq', search: '?question=unknown', key: 'unknown', state: {}});
    assert.equal(walk(unknown).some(({type}) => type === 'dialog'), false);
    assert.equal(runner.modal.open, false);
  } finally {runner.dispose();}
});

test('real FAQ CSS confines fullscreen and link policies to mobile with no fixed content width', async () => {
  const css = postcss.parse(await readFile(`${root}/app/styles/navigation-pages.css`, 'utf8'));
  const rules = [];
  css.walkRules((rule) => {if (rule.selector === '.faq-answer-dialog' && rule.parent.type === 'atrule') rules.push(rule);});
  assert.equal(rules.length, 1); assert.equal(rules[0].parent.params, '(max-width: 760px)');
  const values = Object.fromEntries(rules[0].nodes.filter((node) => node.type === 'decl').map(({prop, value}) => [prop, value]));
  assert.equal(values.width, '100%'); assert.equal(values['max-width'], 'none'); assert.equal(values['overflow-y'], 'auto');
  let hidden;
  css.walkRules('.faq-answer-dialog:not([open])', (rule) => rule.walkDecls('display', ({value}) => {hidden = value;}));
  assert.equal(hidden, 'none', 'SSR dialog is closed while details hold the visible answer');
});


test('modified and cancelled question clicks preserve native link handling without writing history', () => {
  const runner = fixture({pathname: '/help/faq', search: '?topic=returns', key: 'modified', state: {}});
  try {
    const tree = runner.render();
    const link = walk(tree).find(({props}) => props?.to?.includes('question=return-shipping'));
    for (const flags of [{ctrlKey: true}, {metaKey: true}, {shiftKey: true}, {altKey: true}, {button: 1}, {defaultPrevented: true}]) {
      const length = calls.length; link.props.onClick(click(flags)); assert.equal(calls.length, length);
    }
  } finally {runner.dispose();}
});


for (const [prefix, topic, question, path] of [
  ['', 'shipping', 'shipping-options', '/policies/shipping-policy'],
  ['/jp', 'returns', 'return-shipping', '/policies/refund-policy'],
  ['/de', 'privacy', 'personal-information', '/policies/privacy-policy'],
]) {
  test(`${prefix || 'en'} native FAQ modal autofocus restores the exact recorded policy on POP without overriding later user focus`, () => {
    const location = {pathname: `${prefix}/help/faq`, search: `?topic=${topic}&question=${question}`, hash: '', key: `policy-return-${topic}`, state: {}};
    const before = fixture(location);
    try {
      before.render();
      assert.equal(before.document.activeElement, before.back, 'ordinary answer opening retains default focus');
      const link = before.modal.links[0];
      assert.equal(link.getAttribute('data-policy-return-focus'), path);
      link.props.onClick(click({currentTarget: link}));
    } finally {before.dispose();}
    const returned = fixture({...location, navigationType: 'POP'});
    try {
      returned.render();
      assert.equal(returned.document.activeElement, returned.modal.links[0], 'showModal must select the policy, not its first Back link');
      assert.equal(returned.modal.links[0].hasAttribute('autofocus'), false, 'temporary native autofocus is removed after opening');
      const userFocus = {id: 'deliberate-new-focus'};
      returned.document.activeElement = userFocus;
      returned.flush();
      assert.equal(returned.document.activeElement, userFocus, 'deferred hook must never override real user focus');
      returned.media.matches = false; returned.media.listeners.forEach((callback) => callback());
      returned.media.matches = true; returned.media.listeners.forEach((callback) => callback());
      assert.equal(returned.document.activeElement, returned.back, 'a later viewport reopening does not reuse return autofocus');
    } finally {returned.dispose();}
  });
}
