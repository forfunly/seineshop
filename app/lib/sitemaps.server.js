import {isVariantAlias} from './variant-routes.server.js';
import {articlePath, journalBlogPath, tagPath} from './blog-paths.js';
import {categoryBreadcrumbs, loadCategoryArticles, populatedCategoryPaths} from './blog-categories.js';
import {shopifyBlogArticleEntries} from './shopify-blog.js';
import {NEW_ARRIVALS_PATH} from '../data/discovery-navigation.js';
import {catalogSelections, retiredCatalogSelections} from '../data/catalog-sections.js';
import {PHONE_COLLECTIONS, PHONE_CATEGORIES, phoneCollection, phoneProductKinds} from './iphone-pro-collection.js';
import {LOCALES, localizePath} from './locale.js';
import journal from '../data/journal.json' with {type: 'json'};
import {indexableHelpPaths} from '../data/header-destinations.js';
import {siteSettings} from './seo.js';

export const SITEMAP_LANGUAGE = 'en';
export const RESOURCE_TYPES = [
  'products',
  'collections',
  'articles',
  'blog-collections',
  'blog-tags',
  'pages',
  'policies',
];
// Real editorial update: shared phone category links, guidance and translations.
const PHONE_CONTENT_MODIFIED = '2026-12-15';
const REMOTE_TYPES = {
  collections: 'COLLECTION',
  pages: 'PAGE',
};
export const PRODUCTS_PER_SITEMAP = 250;
// Private /order-review and machine guides (/agents.md, /llms.txt) are not search landing pages.
const STATIC_PAGES = ['/', '/collections', '/support', '/page/order-tracking', '/wholesale', '/labeling-and-packaging-service', '/discover/b20a', ...indexableHelpPaths];
// Substantive source-content edits verified in this task; never a build/request clock.
const STATIC_PAGE_MODIFIED = {
  // Homepage merchandising and service layout revised on this content date.
  '/': '2026-12-17',
  '/collections/all': '2026-12-09',
  '/help/about-us': '2026-12-03',
  '/help/intellectual-property': '2026-12-03',
  '/help/faq': '2026-12-02',
  '/help/payment-methods': '2026-12-02',
  '/help/why-choose-us': '2026-12-02',
  '/wholesale': '2026-12-02',
  '/labeling-and-packaging-service': '2026-12-02',
  // 2026-12-16 evidence pass (git history of each page's own source; see docs/qa/2026-12-16-indexnow.md).
  '/collections': '2026-11-27',
  '/support': '2026-12-03',
  '/page/order-tracking': '2026-11-12',
  '/discover/b20a': '2026-11-01',
  '/help/contact': '2026-12-03',
  '/help/api': '2026-11-27',
  '/help/ai-assistant-setup-guide': '2026-11-27',
};
export const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
const prefix =
  '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Human-readable sitemap: https://www.seineshop.com/sitemap-view -->\n';
export function xmlResponse(body, enabled = true) {
  return new Response(prefix + body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      ...(!enabled ? {'X-Robots-Tag': 'noindex'} : {}),
    },
  });
}
export function sitemapImageUrl(filepath, shopDomain) {
  if (!filepath) return undefined;
  if (/^https?:\/\//.test(filepath)) return filepath;
  if (filepath.startsWith('//')) return `https:${filepath}`;
  if (!shopDomain || !/^(files|products)\//.test(filepath)) return undefined;
  return `https://${shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')}/cdn/shop/${filepath}`;
}
// Accept W3C dates only; Date.parse alone normalizes impossible calendar dates.
function modificationDate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText, hour, minute, second, zone] = match;
  const year = Number(yearText), month = Number(monthText), day = Number(dayText);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (!year || month < 1 || month > 12 || day < 1 || day > days[month - 1]) return null;
  if (hour !== undefined && (Number(hour) > 23 || Number(minute) > 59 || Number(second || 0) > 59)) return null;
  if (zone && zone !== 'Z' && (Number(zone.slice(1, 3)) > 23 || Number(zone.slice(4)) > 59)) return null;
  return value;
}
// Listing pages change when any listed item changes: use the newest item date,
// and omit lastmod for the whole listing if any member lacks a trusted date.
export function mergeEntryDates(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const group = groups.get(entry.path);
    if (group) group.push(entry);
    else groups.set(entry.path, [entry]);
  }
  return [...groups.values()].map((group) => {
    const first = {...group[0]};
    delete first.updatedAt;
    const dates = group.map(({updatedAt}) => modificationDate(updatedAt));
    if (dates.some((date) => !date)) return first;
    return {...first, updatedAt: dates.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a))};
  });
}
export function urlset(entries, origin) {
  const seen = new Set();
  const unique = entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });
  return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${unique.map(({path, updatedAt, image, alternates = []}) => {
    const date = modificationDate(updatedAt);
    const modified = date ? `\n    <lastmod>${escapeXml(date)}</lastmod>` : '';
    const imageTag = image && /^https?:\/\//.test(image)
      ? `\n    <image:image><image:loc>${escapeXml(image)}</image:loc></image:image>` : '';
    const links = alternates.map(({language, path: alternatePath}) =>
      `\n    <xhtml:link rel="alternate" hreflang="${escapeXml(language)}" href="${escapeXml(origin + alternatePath)}"/>`,
    ).join('');
    return `  <url>\n    <loc>${escapeXml(origin + path)}</loc>${modified}${imageTag}${links}\n  </url>`;
  }).join('\n')}\n</urlset>`;
}
export function localEntries(type, now = Date.now()) {
  const published = journal.filter((a) => Date.parse(a.publishedAt) <= now);
  if (type === 'articles')
    return published.map((a) => ({
      path: articlePath(a.blog.handle, a.handle),
      updatedAt: a.updatedAt,
    }));
  if (type === 'blog-collections')
    return [
      ...published.map((a) => ({path: journalBlogPath, updatedAt: a.updatedAt})),
    ];
  if (type === 'blog-tags')
    return mergeEntryDates(published.flatMap((a) =>
      (a.tags || []).map((t) => ({path: tagPath(t.handle), updatedAt: a.updatedAt})),
    ));
  return [];
}
export const isAllowed = (type, settings) =>
  settings.indexable ||
  (settings.journalIndexable &&
    ['articles', 'blog-collections', 'blog-tags'].includes(type));
export const sitemapPath = (type, page = 1, language = 'en') =>
  `/sitemap.${language}.${type}-${page}.xml`;
export const COUNTS_QUERY = `#graphql
  query SeineSitemapCounts {
    pages: sitemap(type: PAGE) { pagesCount { count } }
  }
`;
export const PRODUCTS_QUERY = `#graphql
  query SeineSitemapProducts($after: String, $reverse: Boolean!) {
    products(first: 250, after: $after, sortKey: ID, reverse: $reverse) {
      nodes { id handle updatedAt featuredImage { url } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;
// PRODUCT sitemap resource timestamps represent feed generation in the observed
// upstream response. Read Product.updatedAt and complete cursor pagination instead.
export async function readSitemapProducts(storefront) {
  async function readPage(after, reverse) {
    const result = await storefront.query(PRODUCTS_QUERY, {
      variables: {after, reverse}, cache: storefront.CacheNone?.(),
    });
    const products = result.products;
    if (result.errors?.length || !Array.isArray(products?.nodes) ||
        typeof products.pageInfo?.hasNextPage !== 'boolean')
      throw new Error('Incomplete sitemap product catalog');
    return products;
  }
  const head = [], tail = [];
  const headIds = new Set(), tailIds = new Set();
  const frontCursors = new Set(), backCursors = new Set();
  let after = null, before = null;
  function collect(nodes, seen) {
    for (const product of nodes) {
      if (!product?.id || !product.handle || /[\s/?#]/.test(product.handle) || seen.has(product.id))
        throw new Error('Invalid or duplicate sitemap product identity');
      seen.add(product.id);
    }
  }
  function nextCursor(products, seen) {
    const next = products.pageInfo.endCursor;
    if (!products.nodes.length || !next || seen.has(next))
      throw new Error('Sitemap product pagination did not advance');
    seen.add(next);
    return next;
  }
  // Match the existing collection-index approach: walk both ends concurrently,
  // using only opaque Shopify cursors and verify the overlap before joining.
  for (;;) {
    const [front, back] = await Promise.all([readPage(after, false), readPage(before, true)]);
    collect(front.nodes, headIds); collect(back.nodes, tailIds);
    head.push(...front.nodes); tail.unshift(...[...back.nodes].reverse());
    const overlap = front.nodes.some(({id}) => tailIds.has(id)) || back.nodes.some(({id}) => headIds.has(id));
    if (overlap) {
      const start = head.findIndex(({id}) => id === tail[0]?.id);
      if (start < 0 || head.slice(start).some(({id}, i) => id !== tail[i]?.id))
        throw new Error('Sitemap product ordering changed during pagination');
    }
    if (overlap || !front.pageInfo.hasNextPage || !back.pageInfo.hasNextPage) {
      if (!overlap && (head.length || tail.length))
        throw new Error('Sitemap product catalog changed during pagination');
      const products = [...head, ...tail.filter(({id}) => !headIds.has(id))];
      const handles = new Set();
      return products.map((product) => {
        if (isVariantAlias(product.handle)) throw new Error('Variant URL collides with a sitemap product');
        if (handles.has(product.handle)) throw new Error('Duplicate sitemap product handle');
        handles.add(product.handle);
        return {path: `/products/${product.handle}`, updatedAt: product.updatedAt,
          image: product.featuredImage?.url};
      });
    }
    after = nextCursor(front, frontCursors);
    before = nextCursor(back, backCursors);
  }
}
const requestProductCatalogs = new WeakMap();
function productEntries(storefront, catalogCache) {
  if (!catalogCache) return readSitemapProducts(storefront);
  let pending = requestProductCatalogs.get(storefront);
  if (!pending) {
    pending = catalogCache.run({
      // Query deliberately has no visitor country/language context. Handles are
      // default-language identities; localized public URLs are added below.
      cacheKey: ['sitemap-products-v1', storefront.getShopifyDomain()],
      cacheStrategy: storefront.CacheCustom({mode: 'public', maxAge: 300, staleWhileRevalidate: 0}),
      shouldCacheResult: (result) => Array.isArray(result),
    }, () => readSitemapProducts(storefront));
    requestProductCatalogs.set(storefront, pending);
    pending.catch(() => requestProductCatalogs.delete(storefront));
  }
  return pending;
}
export const RESOURCES_QUERY = `#graphql
  query SeineSitemapResources($type: SitemapType!, $page: Int!) {
    sitemap(type: $type) { resources(page: $page) { items { handle updatedAt ... on SitemapResource { image { filepath } } } } }
  }
`;
const ARTICLE_MODIFICATION_QUERY = `#graphql
  query SeineArticleModificationDates($page: Int!) {
    sitemap(type: ARTICLE) {
      pagesCount { count }
      resources(page: $page) { items { handle updatedAt } }
    }
  }
`;
async function articleModificationEntries(storefront, articles) {
  const resources = [];
  let count = 1;
  for (let page = 1; page <= count; page++) {
    const result = await storefront.query(ARTICLE_MODIFICATION_QUERY, {variables: {page}});
    const sitemap = result.sitemap;
    if (result.errors?.length || !Number.isSafeInteger(sitemap?.pagesCount?.count) ||
        sitemap.pagesCount.count < 0 || !Array.isArray(sitemap.resources?.items)) {
      throw new Error('Article modification dates unavailable');
    }
    if (page === 1) count = sitemap.pagesCount.count;
    else if (count !== sitemap.pagesCount.count) throw new Error('Article sitemap changed during pagination');
    resources.push(...sitemap.resources.items);
  }
  const paths = new Map();
  const dates = new Map();
  const duplicateDates = new Set();
  for (const article of articles) {
    const handle = article.path.slice(article.path.lastIndexOf('/') + 1);
    paths.set(handle, (paths.get(handle) || 0) + 1);
  }
  for (const item of resources) {
    if (dates.has(item.handle)) duplicateDates.add(item.handle);
    dates.set(item.handle, item.updatedAt);
  }
  return articles.map(({path}) => {
    const handle = path.slice(path.lastIndexOf('/') + 1);
    // Native article sitemap items omit the blog identity. Never guess across
    // duplicate handles, even when one candidate happens to have a newer date.
    const updatedAt = paths.get(handle) === 1 && !duplicateDates.has(handle) ? dates.get(handle) : undefined;
    return {path, ...(updatedAt ? {updatedAt} : {})};
  });
}
export const NEW_ARRIVALS_DATES_QUERY = `#graphql
  query SeineSitemapNewArrivals {
    products(first: 24, sortKey: CREATED_AT, reverse: true) { nodes { updatedAt } }
  }
`;
// First page of /discover/new-arrivals (24 newest products): newest member update.
async function newArrivalsModified(storefront) {
  const result = await storefront.query(NEW_ARRIVALS_DATES_QUERY);
  const nodes = result?.products?.nodes;
  if (result?.errors?.length || !Array.isArray(nodes) || !nodes.length) return undefined;
  return mergeEntryDates(nodes.map(({updatedAt}) => ({path: NEW_ARRIVALS_PATH, updatedAt})))[0].updatedAt;
}
export const POLICIES_QUERY = `#graphql
  query SeineSitemapPolicies {
    shop {
      privacyPolicy { handle }
      shippingPolicy { handle }
      termsOfService { handle }
      refundPolicy { handle }
      subscriptionPolicy { handle }
    }
  }
`;
export const COLLECTIONS_QUERY = `#graphql
  query SeineSitemapCollections($after: String, $everydayQuery: String, $chargingQuery: String) {
    everyday: products(first: 1, query: $everydayQuery) { nodes { id } }
    charging: products(first: 1, query: $chargingQuery) { nodes { id } }
    collections(first: 250, after: $after) {
      nodes { handle updatedAt products(first: 1) { nodes { id } } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;
const PHONE_SITEMAP_MEMBERS = `#graphql
  query IphoneProSitemapMembers($handle: String!, $after: String) {
    collection(handle: $handle) {
      products(first: 150, after: $after) {
        nodes { productType category: metafield(namespace: "custom", key: "category_group") { value } }
        pageInfo { hasNextPage endCursor }
      }
    }
  }
`;
async function phoneSitemapEntries(storefront, handle, updatedAt) {
  const found = new Set();
  let after = null;
  const seen = new Set();
  while (found.size < PHONE_CATEGORIES.length) {
    const result = await storefront.query(PHONE_SITEMAP_MEMBERS, {variables: {handle, after}});
    const products = result.collection?.products;
    if (!products) break;
    for (const product of products.nodes) for (const kind of phoneProductKinds(product)) found.add(kind);
    if (!products.pageInfo.hasNextPage) break;
    if (!products.pageInfo.endCursor || seen.has(products.pageInfo.endCursor)) throw new Error('Incomplete collection sitemap membership');
    after = products.pageInfo.endCursor;
    seen.add(after);
  }
  return PHONE_CATEGORIES.filter(({key}) => found.has(key)).map(({key}) => ({path: `/collections/${handle}-${key}`, updatedAt}));
}
async function collectionEntries(storefront) {
  let after = '';
  const entries = [];
  do {
    /** @type {{collections: {nodes: Array<{handle: string, updatedAt: string, products: {nodes: Array<{id: string}>}}>, pageInfo: {hasNextPage: boolean, endCursor: string|null}}}} */
    const result = await storefront.query(COLLECTIONS_QUERY, {
      variables: {after: after || null, everydayQuery: catalogSelections['everyday-carry'].query, chargingQuery: catalogSelections['charging-essentials'].query},
    });
    const collections = result.collections;
    entries.push(
      ...collections.nodes
        .filter((c) => c.products.nodes.length && !retiredCatalogSelections[c.handle] && !catalogSelections[c.handle])
        .map((c) => ({
          path: `/collections/${c.handle}`,
          updatedAt: phoneCollection(c.handle) && !(Date.parse(c.updatedAt) > Date.parse(PHONE_CONTENT_MODIFIED)) ? PHONE_CONTENT_MODIFIED : c.updatedAt,
        })),
    );
    if (!after) for (const [key, handle] of [['everyday', 'everyday-carry'], ['charging', 'charging-essentials']]) {
      if (result[key]?.nodes?.length) entries.push({path: `/collections/${handle}`, updatedAt: '2026-12-16'});
    }
    after = collections.pageInfo.hasNextPage
      ? collections.pageInfo.endCursor
      : '';
  } while (after);
  const existing = new Set(entries.map(({path}) => path));
  const families = PHONE_COLLECTIONS.filter(({handle}) => existing.has(`/collections/${handle}`));
  const childEntries = await Promise.all(families.map(({handle}) => phoneSitemapEntries(storefront, handle, entries.find(({path}) => path === `/collections/${handle}`).updatedAt)));
  entries.push(...childEntries.flat().filter(({path}) => !existing.has(path)));
  return entries;
}
export async function sitemapCounts(storefront, settings, catalogCache) {
  const counts = settings.indexable ? await storefront.query(COUNTS_QUERY) : {};
  if (settings.indexable) {
    const products = await productEntries(storefront, catalogCache);
    counts.products = {pagesCount: {count: Math.ceil(products.length / PRODUCTS_PER_SITEMAP)}};
    counts.collections = {
      pagesCount: {
        count: Math.ceil((await collectionEntries(storefront)).length / 1000),
      },
    };
  }
  return Object.fromEntries(
    RESOURCE_TYPES.filter((type) => isAllowed(type, settings)).map((type) => [
      type,
      type === 'products' || REMOTE_TYPES[type]
        ? Math.max(
            type === 'pages' ? 1 : 0,
            counts[type]?.pagesCount?.count || 0,
          )
        : 1,
    ]),
  );
}
export async function indexLoader({request, context}) {
  const settings = siteSettings(context.env, request.url);
  const counts = await sitemapCounts(context.storefront, settings, context.catalogCache);
  const paths = LOCALES.flatMap((locale) =>
    Object.entries(counts).flatMap(([type, count]) =>
      Array.from({length: count}, (_, i) =>
        sitemapPath(type, i + 1, locale.code),
      ),
    ),
  );
  return xmlResponse(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <sitemap><loc>${escapeXml(settings.origin + path)}</loc></sitemap>`).join('\n')}\n</sitemapindex>`,
    settings.indexable || settings.journalIndexable,
  );
}
export async function resourceLoader({request, context, params}) {
  const match = /^([a-z-]+)-([1-9]\d*)$/.exec(params.resource || '');
  if (
    !LOCALES.some((locale) => locale.code === params.language) ||
    !match ||
    !RESOURCE_TYPES.includes(match[1])
  )
    throw new Response('Sitemap not found', {status: 404});
  const [, type, pageText] = match;
  const page = Number(pageText);
  const settings = siteSettings(context.env, request.url);
  const counts = await sitemapCounts(context.storefront, settings, context.catalogCache);
  if (!isAllowed(type, settings) || page > (counts[type] || 0))
    throw new Response('Sitemap not found', {status: 404});
  const locale = LOCALES.find((item) => item.code === params.language);
  let entries = localEntries(type);
  if (type === 'blog-collections') {
    const [cards, shopifyArticles] = await Promise.all([
      loadCategoryArticles(context.storefront, locale.language),
      shopifyBlogArticleEntries(context.storefront, locale.language),
    ]);
    const articleDates = new Map([...localEntries('articles'), ...await articleModificationEntries(context.storefront, shopifyArticles)]
      .map(({path, updatedAt}) => [path, updatedAt]));
    const listed = new Set(populatedCategoryPaths(cards));
    entries.push(...cards.flatMap((article) => {
      const updatedAt = articleDates.get(article.href);
      return [
        // The /blog/ index lists every published card.
        {path: journalBlogPath, updatedAt},
        ...categoryBreadcrumbs(article).filter(({path}) => listed.has(path)).map(({path}) => ({path, updatedAt})),
        ...(article.shopify && article.href.startsWith('/blogs/') ? [{path: `/blogs/${article.blog.handle}`, updatedAt}] : []),
      ];
    }));
    entries = mergeEntryDates(entries);
  }
  if (type === 'articles') {
    const articles = await shopifyBlogArticleEntries(context.storefront, locale.language);
    entries.push(...await articleModificationEntries(context.storefront, articles));
  }
  if (type === 'products') {
    entries = (await productEntries(context.storefront, context.catalogCache))
      .slice((page - 1) * PRODUCTS_PER_SITEMAP, page * PRODUCTS_PER_SITEMAP);
  } else if (type === 'collections') {
    entries = (await collectionEntries(context.storefront)).slice((page - 1) * 1000, page * 1000);
  } else if (REMOTE_TYPES[type]) {
    const result = await context.storefront.query(RESOURCES_QUERY, {
      variables: {type: REMOTE_TYPES[type], page},
    });
    entries = (result.sitemap?.resources?.items || []).map((item) => ({
      path: `/${type}/${item.handle}`,
      updatedAt: item.updatedAt,
      image: sitemapImageUrl(item.image?.filepath, context.env.PUBLIC_STORE_DOMAIN),
    }));
    // The empty Shopify contact page redirects to the localized help form.
    if (type === 'pages') entries = entries.filter(({path}) => path !== '/pages/contact');
    if (type === 'pages' && page === 1) {
      const paths = counts.products ? [...STATIC_PAGES, '/collections/all', NEW_ARRIVALS_PATH] : STATIC_PAGES;
      const newArrivals = counts.products ? await newArrivalsModified(context.storefront) : undefined;
      entries.unshift(...paths.map((path) => ({
        ...(path === NEW_ARRIVALS_PATH && newArrivals ? {updatedAt: newArrivals} : {}),
        path,
        // Confirmed substantive service content date, not request/build time.
        ...(STATIC_PAGE_MODIFIED[path] ? {updatedAt: STATIC_PAGE_MODIFIED[path]} : {}),
      })));
    }
  }
  if (type === 'policies') {
    const {shop} = await context.storefront.query(POLICIES_QUERY);
    entries = [
      {path: '/policies'},
      ...[
        'privacyPolicy',
        'shippingPolicy',
        'termsOfService',
        'refundPolicy',
        'subscriptionPolicy',
      ]
        .map((key) => shop[key])
        .filter((p) => p?.handle)
        .map((p) => ({path: `/policies/${p.handle}`})),
    ];
  }
  return xmlResponse(
    urlset(
      entries.map((entry) => ({
        ...entry,
        path: localizePath(entry.path, locale),
        alternates: [
          ...LOCALES.map((language) => ({language: language.code, path: localizePath(entry.path, language)})),
          {language: 'x-default', path: entry.path},
        ],
      })),
      settings.origin,
    ),
  );
}
