import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as React from 'react';
import {UNSAFE_LocationContext} from 'react-router';
import messages from '../app/locales/messages.json' with {type: 'json'};

const output = new URL('../.cache/global-search-dialog-test.mjs', import.meta.url);
await build({
  entryPoints: [fileURLToPath(new URL('../app/components/GlobalSearch.jsx', import.meta.url))],
  outfile: fileURLToPath(output), bundle: true, platform: 'node', format: 'esm',
  packages: 'external', jsx: 'automatic', alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  plugins: [{name: 'search-router-test-boundaries', setup(builder) {
    builder.onResolve({filter: /^react-router$/}, ({path, importer}) => importer.replaceAll('\\', '/').endsWith('/GlobalSearch.jsx') ? {path, namespace: 'search-router-test'} : undefined);
    builder.onLoad({filter: /.*/, namespace: 'search-router-test'}, () => ({contents: `export const Form = 'form'; export const Link = 'a'; export const useFetcher = () => ({state: 'idle', load() {}}); export const useLocation = () => ({pathname: '/', search: '', key: 'qa-search'}); export const useNavigate = () => () => {};`, loader: 'js'}));
  }}],
});
const {GlobalSearch} = await import(output.href);
function nodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  if (!tree || typeof tree !== 'object') return [];
  return [tree, ...nodes(tree.props?.children)];
}
function render(prefix = '', open = false) {
  const dispatcher = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
  const previous = dispatcher.current;
  let state = 0;
  let ref = 0;
  const states = ['', open, '', false];
  const updates = [];
  const calls = {show: 0, focus: 0, close: 0};
  const refs = [{showModal() {calls.show++;}, close() {calls.close++;}}, {focus() {calls.focus++;}}, null, {focus() {}}, null];
  dispatcher.current = {
    useState: () => {const index = state++; return [states[index], (value) => updates.push([index, value])];},
    useRef: () => ({current: refs[ref++]}),
    useEffect() {},
    useContext: (context) => context === UNSAFE_LocationContext ? {location: {pathname: `${prefix}/`, key: 'qa-search'}} : null,
  };
  try {return {tree: GlobalSearch(), calls, updates};} finally {dispatcher.current = previous;}
}
for (const [prefix, language] of [['', 'en'], ['/jp', 'ja'], ['/de', 'de']]) {
  test(`${language}: camera uses native modal and restores trigger focus without cancelling native Escape`, () => {
    const {tree, calls, updates} = render(prefix);
    const camera = nodes(tree).find(({props}) => props?.className === 'search-image-trigger');
    camera.props.onClick();
    assert.equal(calls.show, 1);
    assert.deepEqual(updates, [[1, false], [3, false]]);
    const dialog = nodes(tree).find(({type}) => type === 'dialog');
    assert.equal(camera.props['aria-haspopup'], 'dialog');
    assert.equal(dialog.props['aria-labelledby'], 'image-search-dialog-title');
    assert.equal(dialog.props.onCancel, undefined, 'native cancel must remain enabled');
    let prevented = 0;
    tree.props.onKeyDown({key: 'Escape', preventDefault() {prevented++;}, stopPropagation() {}});
    assert.equal(prevented, 0, 'native Escape default is not prevented by the search handler');
    dialog.props.onClose();
    assert.equal(calls.focus, 1);
    nodes(dialog).find(({type}) => type === 'button').props.onClick();
    assert.equal(calls.close, 1);
  });
  test(`${language}: visible suggested terms and search destinations share the same localized query`, () => {
    const {tree} = render(prefix, true);
    const terms = ['iPhone case', 'wireless charger', 'screen protector', 'USB cable'];
    for (const term of terms) {
      const label = language === 'en' ? term : messages[term]?.[language];
      assert.ok(label && label !== (language === 'en' ? '' : term), `${term} needs a real ${language} label`);
      const links = nodes(tree).filter(({type, props}) => type === 'a' && props.children === label);
      assert.equal(links.length, 2, 'quick links and the expanded panel use the same translated term');
      for (const {props} of links) {
        const url = new URL(props.to, 'https://www.seineshop.com');
        assert.equal(url.pathname, `${prefix}/search`);
        assert.equal(url.searchParams.get('q'), label);
      }
    }
  });
}
test('search introduction has Japanese and German translations instead of falling back to English', () => {
  const key = 'Find the right accessory. Refine by category, availability and price.';
  for (const language of ['ja', 'de']) assert.ok(messages[key]?.[language] && messages[key][language] !== key);
});
