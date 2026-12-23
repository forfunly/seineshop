import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {build} from 'esbuild';

// Run separately with Chrome and playwright-core available to Node. No store or network.
const {chromium} = createRequire(import.meta.url)('playwright-core');

test('React 18 document hydration with extension hosts', async (t) => {
  const {outputFiles} = await build({
    entryPoints: ['app/entry.client.jsx'],
    bundle: true,
    write: false,
    jsx: 'automatic',
    alias: {'~': './app'},
    define: {'process.env.NODE_ENV': '"production"'},
    plugins: [
      {
        name: 'offline-page',
        setup(builder) {
          builder.onResolve(
            {filter: /^(react-router\/dom|virtual:seine-locale\/.*)$/},
            ({path}) => ({path, namespace: 'fixture'}),
          );
          builder.onLoad({filter: /.*/, namespace: 'fixture'}, ({path}) => ({
            loader: 'jsx',
            resolveDir: process.cwd(),
            contents:
              path === 'react-router/dom'
                ? `
            import {useEffect} from 'react';
            export function HydratedRouter() {
              useEffect(() => { window.ready = true; }, []);
              return <html><head/><body><button onClick={() => window.clicked = true}>Quote</button></body></html>;
            }
          `
                : 'export default {}',
          }));
        },
      },
    ],
  });
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--disable-extensions'],
  });
  t.after(() => browser.close());
  for (const scenario of [
    'clean',
    'popup',
    'sidebar',
    'overlays',
    'staggered',
    'reverse',
    'append fallback',
    'after commit',
    'nested',
    'unknown',
  ]) {
    await t.test(scenario, async (subtest) => {
      const page = await browser.newPage();
      subtest.after(() => page.close());
      const codes = new Set();
      page.on('console', (message) => {
        const code = message.text().match(/Minified React error #(\d+)/)?.[1];
        if (code) codes.add(code);
      });
      await page.setContent(
        '<!doctype html><html><head></head><body><button>Quote</button></body></html>',
      );
      await page.evaluate((mode) => {
        window.original = [
          document.documentElement,
          document.body,
          document.querySelector('button'),
        ];
        const root = document.documentElement;
        const add = (kind, parent = root) => {
          const popup = kind === 'popup';
          const host = document.createElement(popup ? 'div' : 'plasmo-csui');
          host.id = popup ? 'immersive-translate-popup' : 'aitdk-sidebar';
          window.original.push(host, host.attachShadow({mode: 'closed'}));
          parent.append(host);
          return host;
        };
        if (mode === 'clean') return;
        if (mode === 'unknown') {
          root.append(document.createElement('div'));
          return;
        }
        if (mode === 'after commit') {
          window.addLateHosts = () => [add('popup'), add('sidebar')];
          return;
        }
        if (mode === 'nested') {
          const container = document.createElement('div');
          document.body.append(container);
          const hosts = [add('popup', container), add('sidebar', container)];
          window.nestedHostsUnmoved = () =>
            hosts.every((host) => host.parentNode === container);
          return;
        }
        if (mode === 'popup' || mode === 'sidebar') {
          add(mode);
          return;
        }
        if (mode === 'append fallback') document.body.moveBefore = undefined;
        const first = add(mode === 'reverse' ? 'sidebar' : 'popup');
        if (mode === 'staggered' || mode === 'reverse') {
          // The second host arrives after the initial scan, before React commits.
          const observer = new MutationObserver(() => {
            if (first.parentNode !== document.body) return;
            observer.disconnect();
            add(mode === 'reverse' ? 'popup' : 'sidebar');
            window.insertedBeforeCommit = !window.ready;
          });
          observer.observe(root, {childList: true});
        } else {
          add('sidebar');
        }
      }, scenario);
      await page.evaluate(outputFiles[0].text);
      await page.waitForFunction(() => window.ready, null, {timeout: 5000});
      if (scenario === 'after commit') {
        const untouched = await page.evaluate(async () => {
          const hosts = window.addLateHosts();
          await new Promise(requestAnimationFrame);
          return hosts.every(
            (host) => host.parentNode === document.documentElement,
          );
        });
        assert.equal(untouched, true);
      }
      if (scenario === 'nested') {
        assert.ok(await page.evaluate(() => window.nestedHostsUnmoved()));
      }
      if (scenario === 'staggered' || scenario === 'reverse') {
        assert.equal(
          await page.evaluate(() => window.insertedBeforeCommit),
          true,
        );
      }
      const kept = await page.evaluate(() =>
        window.original.every((node) => node.isConnected),
      );
      if (scenario === 'unknown') {
        assert.equal(kept, false);
        assert.ok(codes.has('418') && codes.has('423'));
      } else {
        assert.deepEqual([...codes], []);
        assert.equal(kept, true);
        await page.locator('button').click();
        assert.ok(await page.evaluate(() => window.clicked));
      }
    });
  }
});

test('quote lines match the current selection when showModal runs', async (t) => {
  const {outputFiles} = await build({
    stdin: {
      loader: 'jsx',
      resolveDir: process.cwd(),
      contents: `
        import {createRoot} from 'react-dom/client';
        import {MemoryRouter} from 'react-router';
        import {BusinessInquiry} from './app/components/ProductBusiness';
        const root = createRoot(document.querySelector('main'));
        const product = {title: 'Internal QA', handle: 'qa', images: {nodes: []}};
        window.openQuote = ([sku, quantity]) => root.render(
          <MemoryRouter>
            <BusinessInquiry product={product} variant={{id: sku, sku, title: sku}}
              request={{type: 'Wholesale', quantity}} quantity="1" />
          </MemoryRouter>
        );
      `,
    },
    bundle: true,
    write: false,
    jsx: 'automatic',
    alias: {'~': './app'},
    define: {'process.env.NODE_ENV': '"production"'},
  });
  const browser = await chromium.launch({channel: 'chrome'});
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setContent('<main></main>');
  await page.evaluate(() => {
    // Keep setup pending. Prefill must already be correct before any response.
    window.fetch = () => new Promise(() => {});
    const show = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      window.atOpen = [
        this.querySelector('.inquiry-variant-row small')?.textContent,
        this.querySelector('.inquiry-variant-row input')?.value,
      ];
      show.call(this);
    };
  });
  await page.evaluate(outputFiles[0].text);
  for (const expected of [
    ['QA-BLACK', '500'],
    ['QA-BLUE', '10000'],
  ]) {
    await page.evaluate((pair) => window.openQuote(pair), expected);
    await page.locator('dialog[open]').waitFor({timeout: 5000});
    assert.deepEqual(await page.evaluate(() => window.atOpen), expected);
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state: 'hidden'});
  }
});
