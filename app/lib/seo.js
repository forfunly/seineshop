import {blogNavigation} from '../data/blog-navigation.js';
import {stripLocale} from './locale.js';
import {journalPaths} from './journal.js';
export function siteSettings(env, requestUrl) {
  const request = new URL(requestUrl);
  let origin = request.origin;
  if (env.PUBLIC_SITE_URL) {
    const configured = new URL(env.PUBLIC_SITE_URL);
    if (configured.protocol !== 'https:')
      throw new Error('PUBLIC_SITE_URL must use HTTPS');
    origin = configured.origin;
  }
  const productionOrigin =
    Boolean(env.PUBLIC_SITE_URL) &&
    origin === request.origin &&
    request.protocol === 'https:';
  return {
    origin,
    journalIndexable:
      productionOrigin && env.PUBLIC_JOURNAL_INDEXABLE === 'true',
    indexable:
      Boolean(env.PUBLIC_SITE_URL) &&
      env.PUBLIC_INDEXABLE === 'true' &&
      origin === request.origin &&
      request.protocol === 'https:',
  };
}

export function canonicalUrl(origin, pathname, search = '') {
  const url = new URL(pathname, origin);
  const params = new URLSearchParams(search);
  // Each pagination URL is self-canonical. Tracking and sort/filter parameters are omitted.
  for (const key of ['page', 'cursor', 'direction']) {
    const value = params.get(key);
    if (value && !(key === 'page' && value === '1'))
      url.searchParams.set(key, value);
  }
  return url.href;
}

export function plainText(value = '') {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function jsonLd(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function pageTitle(value, page) {
  const base = value.replace(/\s*\|\s*Seine\s*Shop$/i, '');
  const suffix = page && page !== '1' ? ` — Page ${page}` : '';
  return `${base}${suffix}${/^Seine\s*Shop$/i.test(base) ? '' : ' | Seine Shop'}`;
}

export function isJournalPath(pathname) {
  const clean = stripLocale(pathname);
  if (journalPaths().includes(clean)) return true;
  const match = /^\/blog\/([^/]+)(?:\/([^/]+))?\/$/.exec(clean);
  if (!match) return false;
  const category = blogNavigation.find((item) => item.handle === match[1] && item.handle !== 'latest');
  return !!category && (!match[2] || !!category.children?.some((child) => child.handle === match[2]));
}

/** Keep complete words, including long model numbers, in generated snippets. */
export function searchSnippet(value, limit = 160) {
  const text = plainText(value);
  if (text.length <= limit) return text;
  // Prefer complete sentences over a fragment of the next feature.
  const sample = text.slice(0, limit);
  const sentence = [...sample.matchAll(/[。！？]|[.!?](?=\s)/gu)].pop();
  if (sentence && sentence.index >= limit * 0.45) return sample.slice(0, sentence.index + 1);
  let end = 0;
  for (const {segment, index, isWordLike} of snippetWords.segment(text)) {
    if (index + segment.length >= limit) break;
    if (isWordLike) end = index + segment.length;
  }
  return end ? text.slice(0, end) + '…' : text;
}

const snippetWords = new Intl.Segmenter('ja', {granularity: 'word'});

export function productSchemaName(title) {
  if (!title || title.length <= 150) return title;
  const clause = title.split(/,\s+|\s+(?:with|mit|[-–—])\s+/i)[0];
  if (clause.length >= 50 && clause.length <= 150) return clause;
  const snippet = searchSnippet(title, 150);
  if (snippet.length <= 150) return snippet;
  // A single unbroken identifier may have no word boundary.
  return title.slice(0, 149).replace(/[\uD800-\uDBFF]$/u, '') + '…';
}

function productTitle(custom, name, handle, code) {
  // The source SEO field may stop midway through a word, even after translation.
  if (!name) return custom;
  const last = custom.match(/[a-z]+$/i)?.[0]?.toLowerCase();
  const slug = (handle || '').split('-');
  const partial = last && !slug.includes(last) && slug.some(word => word.startsWith(last));
  const prefix = name.toLowerCase().startsWith(custom.toLowerCase());
  const clipped = (prefix && /[\p{L}\p{N}]/u.test(name.charAt(custom.length))) ||
    /(?:\s(?:with|for|and|mit|für|und)|[+&/|–-]|…|\.{3})$/i.test(custom) ||
    (partial && (custom.length >= 50 || last.length === 1) && !name.toLowerCase().split(/\s+/).includes(last));
  if (custom && !clipped && custom !== name &&
      !(code === 'ja' && /[ぁ-んァ-ヿ一-龯]/u.test(name) && !/[ぁ-んァ-ヿ一-龯]/u.test(custom))) return custom;
  // Prefer a complete clause over an arbitrary character cutoff.
  if (name.length <= 80) return name;
  const clauses = name.split(/,\s+|\s+(?:[-–—]|with|mit|Built-in|Compatible with|Full Coverage|Skin-Friendly|Sensitive Touch)\s+/i);
  if (clauses[0].length >= 44) return clauses[0];
  return name;
}

export function commerceMetadata(content, kind, code = 'en') {
  const name = plainText(content.title || '');
  const custom = plainText(content.seo?.title || '').replace(/\s*\|\s*Seine\s*Shop$/i, '');
  const summary = plainText(content.seo?.description || '');
  const body = plainText(content.description || '')
    .replace(/\.(?=Check your|Bitte überprüfen|Prüfen Sie|Überprüfen Sie)/g, '. ')
    .split(/\s+【/u)[0];
  const product = kind === 'product';
  const title = product ? productTitle(custom, name, content.handle, code) : custom || name;
  const fallback = {
    ja: product ? `${name}の仕様と対応機種をご確認ください。` : `${name}の商品一覧。素材や機能、対応機種を比較できます。`,
    de: product ? `${name} – Details und Kompatibilität prüfen.` : `${name} – Materialien, Funktionen und Kompatibilität vergleichen.`,
    en: product ? `${name} — specifications and compatibility.` : `${name} — compare materials, features and compatibility.`,
  };
  // Imported SEO fields sometimes stop at the field limit mid-sentence.
  const clipped = summary.length >= 145 && !/[.!?。！？]$/u.test(summary) &&
    (body.startsWith(summary) || /【|Compare features/i.test(summary));
  const description = [clipped ? '' : summary, body].find(text =>
    text && text !== name &&
    !/Shop online at Seine\s*Shop|Compare features and check exact|Brand N\/A|Case Feature |\bN\/A Color\b/i.test(text) &&
    !(code === 'ja' && /[ぁ-んァ-ヿ一-龯]/u.test(name) && !/[ぁ-んァ-ヿ一-龯]/u.test(text)),
  );
  return {title, description: description || fallback[code] || fallback.en};
}

/** Describe only the products actually rendered on this collection page. */
export function collectionSchema(collection, canonical, origin, localize = (path) => path) {
  const items = (collection.products?.nodes || []).map((product, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: new URL(localize(`/products/${product.handle}`), origin).href,
    name: product.title,
  }));
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${canonical}#collection`,
    url: canonical,
    name: collection.title,
    description: plainText(collection.description || ''),
    mainEntity: {
      '@type': 'ItemList',
      '@id': `${canonical}#products`,
      numberOfItems: items.length,
      itemListElement: items,
    },
  };
}
