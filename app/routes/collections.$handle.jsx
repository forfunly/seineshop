import {CatalogSection} from '~/components/CatalogSection';
import {IphoneProCollection} from '~/components/IphoneProCollection';
import {isPhoneCollection} from '~/lib/iphone-pro-collection';
import {loadPhoneCollection} from '~/lib/iphone-pro-collection.server';
import {parseCollectionFilters, collectionSearchQuery, paginateCategoryProducts, paginateReleaseProducts} from '~/lib/collection-filters';
import {redirect, useLoaderData} from 'react-router';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import {CollectionTemplate} from '~/components/CollectionTemplate';
import {
  previewEnabled,
  previewCollection,
  collectionNodes,
} from '~/lib/catalog.server';
import {catalogSection, catalogSelections, retiredCatalogSelections, selectionSearchQuery, catalogPresentation, usesCatalogResults} from '~/data/catalog-sections';
import {paginateScopedProducts} from '~/lib/collection-filters';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
export async function loader({context, params, request}) {
  const destination = retiredCatalogSelections[params.handle];
  if (destination) {
    const url = new URL(request.url);
    url.pathname = url.pathname.replace(/\/collections\/[^/]+\/?$/, `/collections/${destination}`);
    throw redirect(url.pathname + url.search, 301);
  }
  if (catalogSelections[params.handle]) {
    const search = new URL(request.url).searchParams;
    const browse = parseCollectionFilters(search);
    if (!['featured', 'price-asc', 'price-desc'].includes(browse.sort)) browse.sort = 'featured';
    const {search: results} = await context.storefront.query(COLLECTION_SEARCH_QUERY, {variables: {
      query: selectionSearchQuery(params.handle, browse.q), filters: browse.filters,
      sortKey: browse.sort.startsWith('price-') ? 'PRICE' : 'RELEVANCE', reverse: browse.sort === 'price-desc',
      ...getPaginationVariables(request, {pageBy: browse.size}),
    }});
    if (!results) throw new Response('Products temporarily unavailable', {status: 503});
    return {collection: {handle: params.handle, title: catalogSection(params.handle)[0],
      description: catalogPresentation[params.handle].description,
      catalogSection: true, usesSearch: true, searchTotal: results.totalCount,
      products: {...results, filters: results.productFilters}}, preview: false, browse, types: []};
  }
  if (
    (params.handle === 'iphone-18-pro-max' ||
      collectionNodes.some((c) => c.handle === params.handle)) &&
    previewEnabled(context, request)
  )
    return previewCollection(request, params.handle);
  const search = new URL(request.url).searchParams;
  if (isPhoneCollection(params.handle)) return loadPhoneCollection(context, params.handle, search);
  const browse = parseCollectionFilters(search);
  const section = catalogSection(params.handle);
  const directoryResults = params.handle === 'brands' && !browse.selected.length;
  const releaseResults = params.handle === 'new-arrivals';
  const explicitScope = search.get('scope') === 'collection';
  const scopedSearch = (explicitScope || usesCatalogResults(params.handle)) && Boolean(browse.q);
  if (scopedSearch && explicitScope && !section && !collectionNodes.some((node) => node.handle === params.handle)) {
    throw new Response('Collection not found', {status: 404});
  }
  if (section?.[1] === 'new-arrivals' && !search.has('sort')) browse.sort = 'newest';
  const categories = params.handle === 'iphone-duo' ? browse.filters.filter((filter) => filter.productType).map((filter) => filter.productType) : [];
  const searching = !scopedSearch && ['best-sellers', 'iphone-duo'].includes(params.handle) && Boolean(browse.q);
  if (searching && !browse.sort.startsWith('price-')) browse.sort = 'featured';
  const variables = {
    handle: params.handle,
    filters: categories.length ? browse.filters.filter((filter) => !filter.productType) : browse.filters,
    sortKey: browse.sort.startsWith('price-') ? 'PRICE' : browse.sort === 'newest' ? 'CREATED' : browse.sort === 'best-selling' ? 'BEST_SELLING' : 'COLLECTION_DEFAULT',
    reverse: browse.sort === 'price-desc' || browse.sort === 'newest',
    ...((directoryResults || releaseResults || scopedSearch || (categories.length && !searching)) ? {first: 250} : getPaginationVariables(request, {pageBy: browse.size})),
  };
  let {collection} = await context.storefront.query(COLLECTION_QUERY, {variables});
  if ((directoryResults || releaseResults || scopedSearch || (categories.length && !searching)) && collection) {
    const products = [...collection.products.nodes];
    let pageInfo = collection.products.pageInfo;
    while (pageInfo.hasNextPage) {
      const {collection: next} = await context.storefront.query(COLLECTION_QUERY, {variables: {...variables, endCursor: pageInfo.endCursor}});
      if (!next || next.products.pageInfo.endCursor === pageInfo.endCursor) throw new Error('Incomplete category pagination');
      products.push(...next.products.nodes);
      pageInfo = next.products.pageInfo;
    }
    const page = directoryResults
      ? {nodes: products, pageInfo: {hasNextPage: false, hasPreviousPage: false}}
      : releaseResults
      ? paginateReleaseProducts(products, browse, search)
      : scopedSearch
      ? paginateScopedProducts(products, browse.q, browse.size, search)
      : paginateCategoryProducts(products, categories, browse.size, search);
    collection = {...collection, products: {...collection.products, ...page, filters: collection.products.filters.map((facet) => ({...facet, values: facet.values.map((value) => ({...value, count: undefined}))}))}, searchTotal: page.totalCount, ...(releaseResults ? {releaseDates: page.releaseDates, release: page.release} : {})};
  }
  if (searching && collection) {
    const {search: results} = await context.storefront.query(COLLECTION_SEARCH_QUERY, {variables: {
      ...variables, filters: browse.filters.filter((filter) => !filter.productType), query: collectionSearchQuery(browse.q, params.handle, categories), sortKey: browse.sort.startsWith('price-') ? 'PRICE' : 'RELEVANCE', reverse: browse.sort === 'price-desc',
    }});
    collection = {...collection, products: {...results, filters: results.productFilters}, searchTotal: results.totalCount, usesSearch: true};
  }
  if (!collection) {
    const pending = section
      ? {title: section[0], handle: section[1]}
      : collectionNodes.find((c) => c.handle === params.handle);
    if (!pending) throw new Response('Collection not found', {status: 404});
    collection = {
      title: pending.title,
      handle: pending.handle,
      description: '',
      products: {nodes: []},
    };
  }
  if (releaseResults && !collection.releaseDates) {
    const page = paginateReleaseProducts([], browse, search);
    collection = {...collection, releaseDates: page.releaseDates, release: page.release, searchTotal: 0};
  }
  if (section) collection = {...collection, title: section[0], catalogSection: true, shopifyDescription: collection.description};
  if (scopedSearch && explicitScope) collection = {...collection, scopedSearch: true};
  if (!collection.description)
    collection.description = `Explore ${collection.title.toLowerCase()} at SeineShop. Compare product specifications, materials and compatibility to find the right choice for your everyday needs.`;
  redirectIfHandleIsLocalized(request, {
    handle: params.handle,
    data: collection,
  });
  return {
    collection,
    preview: false,
    browse,
    types: [],
  };
}
export default function Collection() {
  const data = useLoaderData();
  return (
    <>
      {data.phone ? <IphoneProCollection {...data} /> : data.preview ? <CollectionTemplate {...data} /> : <CatalogSection {...data} />}
      {!data.preview && data.collection.id && (
        <Analytics.CollectionView
          data={{
            collection: {
              id: data.collection.id,
              handle: data.collection.handle,
            },
          }}
        />
      )}
    </>
  );
}
const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
    vendor
    productType
    publishedAt
    availableForSale
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
  }
`;

// NOTE: https://shopify.dev/docs/api/storefront/2022-04/objects/collection
const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $filters: [ProductFilter!]
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      seo { title description }
      products(
        filters: $filters,
        sortKey: $sortKey,
        reverse: $reverse,
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        filters { id label type values { id label count input } }
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
`;

/** @typedef {import('./+types/collections.$handle').Route} Route */
/** @typedef {import('storefrontapi.generated').ProductItemFragment} ProductItemFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */

const COLLECTION_SEARCH_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query CollectionSearch($query: String!, $filters: [ProductFilter!], $sortKey: SearchSortKeys, $reverse: Boolean, $first: Int, $last: Int, $startCursor: String, $endCursor: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    search(query: $query, types: [PRODUCT], unavailableProducts: SHOW, productFilters: $filters, sortKey: $sortKey, reverse: $reverse, first: $first, last: $last, before: $startCursor, after: $endCursor) {
      totalCount
      productFilters { id label type values { id label count input } }
      nodes { ... on Product { ...ProductItem } }
      pageInfo { hasPreviousPage hasNextPage endCursor startCursor }
    }
  }
`;
