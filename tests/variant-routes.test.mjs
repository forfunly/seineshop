import test from 'node:test';
import assert from 'node:assert/strict';
import routes from '../app/data/variant-routes.json' with {type: 'json'};
import {variantHandle, sharedModelName, modelAliases} from '../app/lib/variant-path.js';
import {
  resolveVariantPath,
  productPaths,
  legacyVariantRedirect,
} from '../app/lib/variant-routes.server.js';
import {mergeRoutes, configureSharedModelRoutes} from '../scripts/variant-routes.mjs';
import {readSitemapProducts} from '../app/lib/sitemaps.server.js';
import {replacedProductRedirect} from '../app/lib/redirect.js';

test('published replacement redirects retain language and remove obsolete specifications', () => {
  const old = 'for-iphone-18-pro-max-17-pro-max-case-ring-holder-kickstand-pc-tpu-shockproof-phone-cover-navy-blue-6601176424a';
  for (const prefix of ['', '/de', '/jp']) {
    const request = new Request(`https://www.seineshop.com${prefix}/products/${old}?Model=iPhone+18+Pro+Max&Color=Navy+Blue&variant=old&utm_source=reference`);
    assert.equal(replacedProductRedirect(request, old), `${prefix}/products/ring-kickstand-protective-iphone-case?utm_source=reference`);
    assert.equal(replacedProductRedirect(request, 'unknown-product'), null);
  }
});

const selectedOptions = [
  {name: 'Color', value: 'Dark Blue'},
  {name: 'Model', value: 'iPhone 17 Pro / 18 Pro'},
];
function fixture() {
  return {
    id: 'gid://shopify/Product/1',
    handle: 'case-for-iphone',
    variants: {
      nodes: [
        {
          id: 'gid://shopify/ProductVariant/2',
          sku: 'SS-W01-BK-01',
          selectedOptions: structuredClone(selectedOptions),
        },
      ],
      pageInfo: {hasNextPage: false},
    },
  };
}
test('single path segment keeps shared model and SKU; stable across renamed options', () => {
  const p = fixture(),
    registry = mergeRoutes({}, [p]);
  const slug = variantHandle(
    p.handle,
    p.variants.nodes[0].sku,
    selectedOptions,
  );
  assert.equal(slug, 'case-for-iphone-17-pro-18-pro-dark-blue-ss-w01-bk-01');
  assert.equal(registry[1].variants[2][1], slug);
  p.variants.nodes[0].selectedOptions[0].value = 'Blue';
  assert.deepEqual(mergeRoutes(registry, [p]), registry);
  p.variants.nodes[0].sku = 'SS-new';
  assert.throws(() => mergeRoutes(registry, [p]), /SKU changed/);
});

test('new approved products can opt into native specification titles', () => {
  const p = fixture();
  p.variantTitles = true;
  const registry = mergeRoutes({}, [p]);
  assert.equal(registry[1].variantTitles, true);
  assert.equal(mergeRoutes(registry, [{...p, variantTitles: false}])[1].variantTitles, true);
  assert.equal(mergeRoutes({}, [fixture()])[1].variantTitles, undefined);
});
test('rejects unverified SKUs, partial pages, duplicate IDs, SKUs and handle collisions', () => {
  const p = fixture();
  assert.throws(() => variantHandle(p.handle, '123456A', selectedOptions));
  assert.throws(() => mergeRoutes({}, [p, p]), /Duplicate/);
  p.variants.pageInfo.hasNextPage = true;
  assert.throws(() => mergeRoutes({}, [p]), /Incomplete/);
  const b = fixture(),
    c = fixture();
  c.id += '3';
  c.variants.nodes[0].id += '3';
  c.handle = 'second';
  assert.throws(() => mergeRoutes({}, [b, c]), /Duplicate/);
  c.handle = mergeRoutes({}, [b])[1].variants[2][1];
  c.variants.nodes[0].sku = 'SS-3';
  assert.throws(() => mergeRoutes({}, [b, c]), /Duplicate/);
});
test('every registered path round trips by Shopify identity and localized selection', async () => {
  const seen = new Set();
  for (const [pid, p] of Object.entries(routes)) {
    for (const [vid, [sku, alias]] of Object.entries(p.variants)) {
      assert.match(alias, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(alias.endsWith('-' + sku.toLowerCase()) && !seen.has(alias));
      seen.add(alias);
      const product = {
        id: 'gid://shopify/Product/' + pid,
        handle: p.handle,
        options: [],
      };
      const current = {
        id: 'gid://shopify/ProductVariant/' + vid,
        sku,
        product,
        selectedOptions: [{name: 'Farbe', value: 'Schwarz'}],
      };
      const route = await resolveVariantPath(
        {
          query: async (_, args) => {
            assert.equal(args.variables.id, current.id);
            return {node: current};
          },
        },
        alias,
      );
      assert.deepEqual(route.selectedOptions, current.selectedOptions);
      const links = productPaths(
        {...product, selectedOrFirstAvailableVariant: current},
        route,
      );
      assert.deepEqual(links, {[current.id]: '/products/' + alias});
      assert.throws(
        () =>
          productPaths(
            {
              ...product,
              selectedOrFirstAvailableVariant: {...current, id: 'different'},
            },
            route,
          ),
        (e) => e.status === 404,
      );
    }
  }
  assert.ok(seen.size >= 238);
});
test('unpublished, stale or unrelated variants cannot display default product', async () => {
  const [sku, alias] = Object.values(Object.values(routes)[0].variants)[0];
  for (const node of [null, {sku, id: 'other'}])
    await assert.rejects(
      resolveVariantPath({query: async () => ({node})}, alias),
      (e) => e.status === 404,
    );
  assert.equal(await resolveVariantPath({}, 'legacy-handle'), null);
  await assert.rejects(
    readSitemapProducts({
      query: async () => ({
        products: {
          nodes: [{handle: alias, id: 'p'}],
          pageInfo: {hasNextPage: false},
        },
      }),
    }),
    /collides/,
  );
});
test('old complete options redirect to localized permalink; partial or conflicting choices never guess', () => {
  const base = 'https://www.seineshop.com/jp/products/case?';
  const redirect = (q) =>
    legacyVariantRedirect(
      base + q,
      {id: '1', selectedOptions},
      {1: '/products/case-blue-ss01'},
    );
  const params = new URLSearchParams(
    selectedOptions.map((o) => [o.name, o.value]),
  );
  assert.equal(
    redirect(params + '&utm_source=x'),
    '/jp/products/case-blue-ss01?utm_source=x',
  );
  for (const q of [
    '',
    'Color=Dark+Blue',
    params + '&Color=Red',
    params + '&variant=2',
  ])
    assert.equal(redirect(q), null);
});

test('Hydrogen loader and real purchase form resolve a shared model and expose its adjacent color link', async () => {
  const {fileURLToPath} = await import('node:url');
  const {build} = await import('esbuild');
  const {createElement: h} = await import('react');
  const {renderToStaticMarkup} = await import('react-dom/server');
  const {createStaticHandler, createStaticRouter, StaticRouterProvider} =
    await import('react-router');
  const output = new URL('../.cache/variant-route-render.mjs', import.meta.url);
  await build({
    stdin: {
      contents: `
   export {loader} from './app/routes/products.$handle.jsx';
   export {ProductForm} from './app/components/ProductForm.jsx';
   export {Aside} from './app/components/Aside.jsx';
   export {getProductOptions} from '@shopify/hydrogen';`,
      resolveDir: fileURLToPath(new URL('..', import.meta.url)),
    },
    outfile: fileURLToPath(output),
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    jsx: 'automatic',
    alias: {'~': fileURLToPath(new URL('../app', import.meta.url))},
  });
  const {loader, ProductForm, Aside, getProductOptions} = await import(
    output.href
  );
  const [pid, group] = Object.entries(routes).find(([, p]) =>
    p.handle.startsWith('geometric-wallet'),
  );
  const colors = ['Black', 'Blue'],
    model = 'iPhone 17 Pro / 18 Pro';
  const product = {
    id: 'gid://shopify/Product/' + pid,
    handle: group.handle,
    title: 'QA case',
    images: {nodes: [], pageInfo: {hasNextPage: false}},
    encodedVariantExistence: 'v1_0:0,1:0,',
    encodedVariantAvailability: 'v1_0:0,1:0,',
  };
  const variants = colors.map((color, i) => {
    const [vid, [sku, alias]] = Object.entries(group.variants).find(([, v]) =>
      v[1].includes('18-pro-17-pro-' + color.toLowerCase() + '-'),
    );
    return {
      id: 'gid://shopify/ProductVariant/' + vid,
      sku,
      alias,
      price: {amount: String(10 + i), currencyCode: 'USD'},
      availableForSale: true,
      product: {id: product.id, handle: product.handle},
      selectedOptions: [
        {name: 'Color', value: color},
        {name: 'Model', value: model},
      ],
    };
  });
  product.options = [
    {
      name: 'Color',
      optionValues: colors.map((name, i) => ({
        name,
        firstSelectableVariant: variants[i],
      })),
    },
    {
      name: 'Model',
      optionValues: [{name: model, firstSelectableVariant: variants[0]}],
    },
  ];
  for (const [i, current] of variants.entries()) {
    const other = variants[1 - i];
    const url = 'https://www.seineshop.com/de/products/' + current.alias;
    const storefront = {
      query: async (query, {variables}) => {
        if (query.includes('VariantPathSelection')) {
          assert.equal(variables.id, current.id);
          return {node: current};
        }
        assert.equal(variables.handle, group.handle);
        assert.deepEqual(variables.selectedOptions, current.selectedOptions);
        return {
          product: {
            ...product,
            selectedOrFirstAvailableVariant: current,
            adjacentVariants: [other],
          },
        };
      },
    };
    const record = group.variants[current.id.split('/').pop()];
    const oldPaths = [
      ...Object.values(modelAliases(group.handle, record)),
      variantHandle(group.handle, current.sku, current.selectedOptions),
    ].filter((path) => path !== current.alias);
    for (const old of new Set(oldPaths)) {
      for (const prefix of ['', '/de', '/jp']) {
        await assert.rejects(loader({
          context: {storefront: {query: async (_, {variables}) => {
            assert.equal(variables.handle, old);
            return {product: null};
          }}, env: {}},
          request: new Request('https://www.seineshop.com' + prefix + '/products/' + old + '?utm_source=qa'),
          params: {handle: old},
        }), (response) => response.status === 404 && !response.headers.has('Location'));
      }
    }
    const data = await loader({
      context: {storefront, env: {}},
      request: new Request(url),
      params: {handle: current.alias},
    });
    assert.equal(data.variantTitleEnabled, true);
    assert.equal(data.variantTitle, `QA case for ${model} – ${colors[i]}`);
    assert.equal(data.product.title, 'QA case');
    const element = h(
      Aside.Provider,
      null,
      h(ProductForm, {
        product: data.product,
        productOptions: getProductOptions(data.product),
        variantPaths: data.variantPaths,
        selectedVariant: data.product.selectedOrFirstAvailableVariant,
        quantity: '1',
        setQuantity: () => {},
      }),
    );
    const handler = createStaticHandler([{path: '*', element}]);
    const context = await handler.query(new Request(url));
    const html = renderToStaticMarkup(
      h(StaticRouterProvider, {
        router: createStaticRouter(handler.dataRoutes, context),
        context,
        hydrate: false,
      }),
    );
    assert.ok(html.includes('href="/de/products/' + other.alias + '"'));
    assert.ok(html.includes('pdp-model-options') && html.includes(model), 'single compatible model remains visible');
    assert.ok(html.includes('name="merchandiseId" value="' + current.id + '"'));
    assert.ok(html.includes('cartFormInput') && html.includes(current.sku));
  }
});

test('model filters share exact merchandise, retain color context and separate Pro Max', async () => {
  const {phoneModels, phoneSelection, modelLinks, isVariantAlias} =
    await import('../app/lib/variant-routes.server.js');
  const {browsePhone, indexPhoneProduct} =
    await import('../app/lib/iphone-pro-collection.js');
  for (const [pid, p] of Object.entries(routes).filter(([, entry]) => !entry.singleVariantUrl && Object.values(entry.variants).some((record) => record[2]?.[0].includes(' / ')))) {
    const id = 'gid://shopify/Product/' + pid;
    const index = indexPhoneProduct({
      id,
      routeModels: phoneModels(id),
      priceRange: {minVariantPrice: {amount: '1'}},
    });
    const pick = (model, color = 'Black') =>
      phoneSelection(id, {Model: [model], Color: [color]});
    const black = pick('iPhone 17 Pro');
    assert.equal(black.id, pick('iPhone 18 Pro').id);
    assert.notEqual(black.id, pick('iPhone 17 Pro Max').id);
    assert.equal(pick('iPhone 17 Pro', 'Unknown'), null);
    assert.equal(
      phoneSelection(id, {Model: ['iPhone 17 Pro', 'iPhone 18 Pro']}),
      null,
    );
    for (const model of ['iPhone 17 Pro', 'iPhone 18 Pro']) {
      assert.deepEqual(
        browsePhone([index], null, new URLSearchParams({'filter.Model': model}))
          .ids,
        [id],
      );
      const {links} = pick(model);
      const product = {
        id,
        handle: p.handle,
        options: [],
        adjacentVariants: Object.keys(links).map((vid) => ({
          id: vid,
          sku: p.variants[vid.split('/').pop()][0],
        })),
      };
      for (const current of product.adjacentVariants) {
        const alias = links[current.id].slice(10);
        assert.ok(isVariantAlias(alias));
        assert.ok(alias.includes(p.sharedModel ? '18-pro-17-pro-' : model.toLowerCase().replaceAll(' ', '-') + '-'));
        product.selectedOrFirstAvailableVariant = current;
        const route = await resolveVariantPath(
          {query: async () => ({node: {...current, product, selectedOptions}})},
          alias,
        );
        const shared = Boolean(p.sharedModel);
        assert.equal(route.model, shared ? undefined : model);
        assert.deepEqual(productPaths(product, route), links);
        if (shared) assert.deepEqual(modelLinks(product, route), []);
        else assert.equal(modelLinks(product, route).find((x) => x.selected).name, model);
      }
    }
  }
});


test('C final shared model URLs are deterministic and unregistered proposals do not redirect', async () => {
  assert.equal(sharedModelName('iPhone 17 Pro / 18 Pro'), 'iPhone 18 Pro / 17 Pro');
  assert.equal(sharedModelName('iPhone 18 Pro / 17 Pro'), 'iPhone 18 Pro / 17 Pro');
  const configured = configureSharedModelRoutes(routes, '9925120426243');
  assert.deepEqual(configured, routes);
  assert.deepEqual(configured['9925116100867'], routes['9925116100867']);
  const {phoneSelection, isVariantAlias} = await import('../app/lib/variant-routes.server.js');
  const product = routes['9925120426243'];
  const id = 'gid://shopify/Product/9925120426243';
  assert.equal(product.sharedModel, true);
  assert.deepEqual(phoneSelection(id, {Model: ['iPhone 17 Pro']}), phoneSelection(id, {Model: ['iPhone 18 Pro']}));
  let excluded = 0;
  for (const record of Object.values(product.variants)) {
    const [sku, canonical, [model, color]] = record;
    assert.equal(record.length, 3);
    const proposals = new Set([
      ...Object.values(modelAliases(product.handle, record)),
      variantHandle(product.handle, sku, [{name: 'Model', value: model}, {name: 'Color', value: color}]),
    ]);
    proposals.delete(canonical);
    assert.ok(isVariantAlias(canonical));
    for (const proposal of proposals) {
      assert.equal(isVariantAlias(proposal), false);
      assert.equal(await resolveVariantPath({query: () => assert.fail('Unregistered proposals must not query a variant')}, proposal), null);
      excluded++;
    }
  }
  assert.ok(excluded > 0);
});


test('later source refreshes retain final shared model URLs without adding proposal aliases', () => {
  const id = '9925120426243';
  const product = routes[id];
  const source = {id: 'gid://shopify/Product/' + id, handle: product.handle, variants: {
    pageInfo: {hasNextPage: false},
    nodes: [{id: 'gid://shopify/ProductVariant/999', sku: 'SS-W02-BK-99', selectedOptions: [
      {name: 'Color', value: 'Black'}, {name: 'Model', value: 'iPhone 17 Pro / 18 Pro'},
    ]}],
  }};
  const result = mergeRoutes(routes, [source]);
  assert.equal(result[id].variants[999][1], product.handle + '-18-pro-17-pro-black-ss-w02-bk-99');
  assert.equal(result[id].variants[999].length, 3);
  assert.deepEqual(mergeRoutes(result, [source]), result);
});


test('ring replacement has one exact URL per source specification and no iPhone 18 fit', async () => {
  const {phoneModels, phoneSelection} = await import('../app/lib/variant-routes.server.js');
  const id = 'gid://shopify/Product/9932528091395';
  const p = routes['9932528091395'];
  assert.equal(Object.keys(p.variants).length, 78);
  assert.ok(phoneModels(id).every((model) => !model.includes('18')));
  assert.equal(phoneSelection(id, {Model: ['iPhone 18 Pro']}), null);
  assert.equal(phoneSelection(id, {Model: ['iPhone 18 Pro Max']}), null);
  for (const [vid, [sku, alias, [model, color]]] of Object.entries(p.variants)) {
    const selection = phoneSelection(id, {Model: [model], Color: [color]});
    assert.equal(selection.id, 'gid://shopify/ProductVariant/' + vid);
    assert.equal(alias, variantHandle(p.handle, sku, [{name: 'Model', value: model}, {name: 'Color', value: color}]));
  }
});


test('complete source model groups retain exactly one fixed URL across phone brands', () => {
  for (const model of ['Google Pixel 7 / Pixel 7 Pro', 'iPhone 17 Pro / 18 Pro', 'Samsung Galaxy S20 / S20 FE']) {
    const p = fixture();
    p.singleVariantUrl = true;
    p.variants.nodes[0].selectedOptions.find(o => o.name === 'Model').value = model;
    const registry = mergeRoutes({}, [p]);
    const row = registry[1];
    const record = row.variants[2];
    assert.equal(row.singleVariantUrl, true);
    assert.deepEqual(record[2], [model, 'Dark Blue']);
    assert.deepEqual(modelAliases(p.handle, record, false, row.singleVariantUrl), {[model]: record[1]});
    assert.equal(new Set(Object.values(modelAliases(p.handle, record, false, true))).size, 1);
    assert.deepEqual(mergeRoutes(registry, [p]), registry);
  }
});
