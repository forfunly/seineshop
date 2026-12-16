import {HOME_CATEGORIES, HOME_CERTIFIED_PRODUCT_IDS} from '../data/homepage.js';
import {loadCategoryArticles} from './blog-categories.js';
import {localeFromPath} from './locale.js';

export function publicProducts(connection) {
  if (!Array.isArray(connection?.nodes)) throw new Error('Incomplete homepage product connection');
  return connection.nodes.filter((product) => product?.id && product.handle && product.title && product.featuredImage?.url && product.priceRange?.minVariantPrice);
}

export function homepageMerchandising(data) {
  if (!data || data.errors?.length || !data.newest) throw new Error('Homepage merchandising unavailable');
  const result = {newest: publicProducts(data.newest)};
  for (const key of ['best', 'europe', 'trending', 'certified']) {
    result[key] = data[key] === null ? [] : publicProducts(data[key]?.products);
  }
  return result;
}

export function homepageCategories(data) {
  if (!data || data.errors?.length) throw new Error('Homepage categories unavailable');
  return HOME_CATEGORIES.flatMap(([key, title, query]) => {
    if (!Array.isArray(data[key]?.nodes)) throw new Error('Incomplete homepage category response');
    const image = data[key].nodes.find((product) => product.featuredImage?.url)?.featuredImage;
    return image ? [{key, title, image, href: `/search?${new URLSearchParams({q: query})}`}] : [];
  });
}

export function homepageBrands(data) {
  if (!data || data.errors?.length) throw new Error('Homepage brands unavailable');
  const brands = new Map();
  for (const key of ['ycaden', 'hatPrince', 'dux', 'nillkin', 'enkay', 'rock', 'baseus', 'hoco', 'sanag', 'usams', 'imak', 'mcdodo']) {
    const connection = data[key];
    if (!Array.isArray(connection?.nodes)) throw new Error('Incomplete homepage brand response');
    for (const product of publicProducts(connection)) {
      const label = product.vendor?.trim();
      if (!label || /^seine\s*shop$/i.test(label)) continue;
      if (!brands.has(label)) brands.set(label, {label, products: [], href: `/search?${new URLSearchParams({q: `vendor:"${label}"`})}`});
      const brand = brands.get(label);
      if (!brand.products.some(({id}) => id === product.id)) brand.products.push(product);
    }
  }
  return [...brands.values()];
}

export function certificationLabels(metafield) {
  try {
    const value = JSON.parse(metafield?.value || 'null')?.attributes?.Certificate;
    if (typeof value !== 'string') return [];
    return [...new Set(value.split(/[,;，]/).map((label) => label.trim()).filter((label) =>
      /^(?:CE(?:-(?:RED|RoHS|EMC|LVD))?|FCC(?:-(?:ID|SDoC))?|RoHS|UKCA|UL|ETL|PSE|RCM|CB|KC|BIS|BQB|MSDS|UN38\.3)$/i.test(label),
    ))];
  } catch { return []; }
}

export function homepageCertified(data) {
  if (!Array.isArray(data?.nodes) || data.errors?.length) throw new Error('Certification products unavailable');
  return publicProducts({nodes: data.nodes}).flatMap(({specifications, ...product}) => {
    const certifications = certificationLabels(specifications);
    return certifications.length ? [{...product, certifications}] : [];
  });
}

export async function loadHomepage(context, request = new Request('https://www.seineshop.com/')) {
  const read = async (query, adapt, variables = {}) => {
    try {
      const data = await context.storefront.query(query, {variables, cache: context.storefront.CacheShort()});
      return {status: 'ready', value: adapt(data)};
    } catch {
      return {status: 'unavailable', value: null};
    }
  };
  const [merchandising, categories, brands, certified, articles] = await Promise.all([
    read(HOME_MERCHANDISING_QUERY, homepageMerchandising),
    read(HOME_CATEGORIES_QUERY, homepageCategories),
    read(HOME_BRANDS_QUERY, homepageBrands),
    read(HOME_CERTIFIED_QUERY, homepageCertified, {ids: HOME_CERTIFIED_PRODUCT_IDS}),
    loadCategoryArticles(context.storefront, localeFromPath(new URL(request.url).pathname).language)
      .then((value) => ({status: 'ready', value}))
      .catch(() => ({status: 'unavailable', value: null})),
  ]);
  return {merchandising, categories, brands, certified, articles};
}

export const HOME_CERTIFIED_QUERY = `#graphql
  query HomeCertificationProducts($ids: [ID!]!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    nodes(ids: $ids) { ... on Product { id title handle vendor availableForSale
      featuredImage { id url altText width height }
      priceRange { minVariantPrice { amount currencyCode } }
      specifications: metafield(namespace: "custom", key: "technical_specifications") { value }
    } }
  }
`;

export const HOME_MERCHANDISING_QUERY = `#graphql
  query HomeMerchandising($country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    newest: products(first: 18, sortKey: CREATED_AT, reverse: true) { nodes { ...HomeProduct } }
    best: collection(handle: "best-sellers") { products(first: 18) { nodes { ...HomeProduct } } }
    europe: collection(handle: "eu-top-rankings") { products(first: 18) { nodes { ...HomeProduct } } }
    trending: collection(handle: "trending-products") { products(first: 18) { nodes { ...HomeProduct } } }
    certified: collection(handle: "certified-products") { products(first: 12) { nodes { ...HomeProduct } } }
  }
  fragment HomeProduct on Product { id title handle vendor availableForSale
      featuredImage { id url altText width height }
      priceRange { minVariantPrice { amount currencyCode } } }
`;

export const HOME_CATEGORIES_QUERY = `#graphql
  query HomeCategoryImages($country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    iphone: products(first: 1, query: "iPhone") { nodes { id featuredImage { id url altText width height } } }
    printer: products(first: 1, query: "printer") { nodes { id featuredImage { id url altText width height } } }
    remote: products(first: 1, query: "remote control") { nodes { id featuredImage { id url altText width height } } }
    stylus: products(first: 1, query: "stylus") { nodes { id featuredImage { id url altText width height } } }
    endoscope: products(first: 1, query: "endoscope") { nodes { id featuredImage { id url altText width height } } }
    christmas: products(first: 1, query: "Christmas") { nodes { id featuredImage { id url altText width height } } }
    lights: products(first: 1, query: "indoor light") { nodes { id featuredImage { id url altText width height } } }
    cycling: products(first: 1, query: "cycling") { nodes { id featuredImage { id url altText width height } } }
    outdoors: products(first: 1, query: "outdoor") { nodes { id featuredImage { id url altText width height } } }
    laptop: products(first: 1, query: "laptop bag") { nodes { id featuredImage { id url altText width height } } }
    console: products(first: 1, query: "game console") { nodes { id featuredImage { id url altText width height } } }
    watch: products(first: 1, query: "smart watch") { nodes { id featuredImage { id url altText width height } } }
    camera: products(first: 1, query: "action camera") { nodes { id featuredImage { id url altText width height } } }
    charger: products(first: 1, query: "desktop charger") { nodes { id featuredImage { id url altText width height } } }
    digitalCamera: products(first: 1, query: "digital camera") { nodes { id featuredImage { id url altText width height } } }
    cable: products(first: 1, query: "cable adapter") { nodes { id featuredImage { id url altText width height } } }
    carplay: products(first: 1, query: "CarPlay adapter") { nodes { id featuredImage { id url altText width height } } }
    controller: products(first: 1, query: "game controller") { nodes { id featuredImage { id url altText width height } } }
  }
`;

export const HOME_BRANDS_QUERY = `#graphql
  query HomeBrandProducts($country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    ycaden: products(first: 2, query: "vendor:YCADEN") { nodes { ...HomeBrandProduct } }
    hatPrince: products(first: 2, query: "vendor:'Hat Prince'") { nodes { ...HomeBrandProduct } }
    dux: products(first: 2, query: "vendor:'DUX DUCIS'") { nodes { ...HomeBrandProduct } }
    nillkin: products(first: 2, query: "vendor:NILLKIN") { nodes { ...HomeBrandProduct } }
    enkay: products(first: 2, query: "vendor:ENKAY") { nodes { ...HomeBrandProduct } }
    rock: products(first: 2, query: "vendor:ROCK") { nodes { ...HomeBrandProduct } }
    baseus: products(first: 2, query: "vendor:Baseus") { nodes { ...HomeBrandProduct } }
    hoco: products(first: 2, query: "vendor:HOCO") { nodes { ...HomeBrandProduct } }
    sanag: products(first: 2, query: "vendor:Sanag") { nodes { ...HomeBrandProduct } }
    usams: products(first: 2, query: "vendor:USAMS") { nodes { ...HomeBrandProduct } }
    imak: products(first: 2, query: "vendor:IMAK") { nodes { ...HomeBrandProduct } }
    mcdodo: products(first: 2, query: "vendor:MCDODO") { nodes { ...HomeBrandProduct } }
  }
  fragment HomeBrandProduct on Product { id title handle vendor availableForSale
      featuredImage { id url altText width height }
      priceRange { minVariantPrice { amount currencyCode } } }
`;
