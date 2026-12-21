import {localeFromPath, localizePath} from './locale.js';
import registry from '../data/variant-routes.json' with {type: 'json'};

const byPath = new Map();
const products = new Map();
for (const [id, {handle, variants}] of Object.entries(registry)) {
  const productId = 'gid://shopify/Product/' + id;
  const paths = new Map();
  products.set(productId, paths);
  for (const [vid, [sku, alias]] of Object.entries(variants)) {
    const variantId = 'gid://shopify/ProductVariant/' + vid;
    const entry = {handle, productId, variantId, sku, alias};
    byPath.set(alias, entry);
    paths.set(variantId, entry);
  }
}

export function isVariantAlias(handle) {
  return byPath.has(handle);
}

const LOOKUP = `#graphql
  query VariantPathSelection($id: ID!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    node(id: $id) {
      ... on ProductVariant {
        id sku product { id handle } selectedOptions { name value }
      }
    }
  }
`;

function missing() {
  throw new Response(null, {status: 404});
}

// Look up localized options through Storefront, never through Admin or English slug parsing.
export async function resolveVariantPath(storefront, handle) {
  const route = byPath.get(handle);
  if (!route) return null;
  const {node} = await storefront.query(LOOKUP, {
    variables: {id: route.variantId},
  });
  if (
    node?.id !== route.variantId ||
    node.sku !== route.sku ||
    node.product?.id !== route.productId ||
    node.product.handle !== route.handle ||
    !node.selectedOptions?.length
  )
    missing();
  return {...route, selectedOptions: node.selectedOptions};
}

export function productPaths(product, route) {
  const current = product.selectedOrFirstAvailableVariant;
  if (
    route &&
    (product.id !== route.productId ||
      current?.id !== route.variantId ||
      current.sku !== route.sku ||
      product.handle !== route.handle)
  )
    missing();
  const paths = products.get(product.id);
  if (!paths) return null;
  // Expose only options returned by this storefront in this market.
  const links = {};
  const candidates = [
    current,
    ...(product.adjacentVariants ?? []),
    ...product.options.flatMap((o) =>
      o.optionValues.map((v) => v.firstSelectableVariant),
    ),
  ];
  for (const variant of candidates) {
    const entry = paths.get(variant?.id);
    if (entry && entry.sku === variant.sku && entry.handle === product.handle)
      links[entry.variantId] = '/products/' + entry.alias;
  }
  return links;
}

// Redirect only a complete, exact selection. A fallback variant must never
// turn a stale color/model query into a cached redirect to a different SKU.
export function legacyVariantRedirect(input, variant, paths) {
  const target = paths[variant?.id];
  if (!target || !variant.selectedOptions?.length) return null;
  const url = new URL(input);
  for (const {name, value} of variant.selectedOptions) {
    const values = url.searchParams.getAll(name);
    if (values.length !== 1 || values[0] !== value) return null;
    url.searchParams.delete(name);
  }
  if (url.searchParams.has('variant')) return null;
  return localizePath(target, localeFromPath(url.pathname)) + url.search;
}
