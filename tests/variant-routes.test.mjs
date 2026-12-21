import test from 'node:test';
import assert from 'node:assert/strict';
import routes from '../app/data/variant-routes.json' with {type: 'json'};
import {variantHandle} from '../app/lib/variant-path.js';
import {
  resolveVariantPath,
  productPaths,
  legacyVariantRedirect,
} from '../app/lib/variant-routes.server.js';
import {mergeRoutes} from '../scripts/variant-routes.mjs';
import {readSitemapProducts} from '../app/lib/sitemaps.server.js';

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
      v[1].includes('17-pro-18-pro-' + color.toLowerCase() + '-'),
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
    const data = await loader({
      context: {storefront, env: {}},
      request: new Request(url),
      params: {handle: current.alias},
    });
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
    assert.ok(html.includes('name="merchandiseId" value="' + current.id + '"'));
    assert.ok(html.includes('cartFormInput') && html.includes(current.sku));
  }
});

test('model filters share exact merchandise, retain color context and separate Pro Max', async () => {
  const {phoneModels, phoneSelection, modelLinks, isVariantAlias} =
    await import('../app/lib/variant-routes.server.js');
  const {browsePhone, indexPhoneProduct} =
    await import('../app/lib/iphone-pro-collection.js');
  for (const [pid, p] of Object.entries(routes)) {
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
        assert.ok(
          alias.includes(model.toLowerCase().replaceAll(' ', '-') + '-'),
        );
        product.selectedOrFirstAvailableVariant = current;
        const route = await resolveVariantPath(
          {query: async () => ({node: {...current, product, selectedOptions}})},
          alias,
        );
        assert.equal(route.model, model);
        assert.deepEqual(productPaths(product, route), links);
        assert.equal(
          modelLinks(product, route).find((x) => x.selected).name,
          model,
        );
      }
    }
  }
});
