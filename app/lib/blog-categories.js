import journal from '../data/journal.json' with {type: 'json'};
import messages from '../locales/messages.json' with {type: 'json'};
import {blogNavigation, blogArticleAssignments} from '../data/blog-navigation.js';
import {mergeBlogCards, shopifyArticlePath, redirectBlogPath} from './shopify-blog.js';
import {localeFromPath} from './locale.js';

export const BLOG_PAGE_SIZE = 12;
export {categoryPath} from './blog-paths.js';
import {categoryPath, journalBlogPath} from './blog-paths.js';
export function findBlogCategory(category, subcategory) {
  const parent = blogNavigation.find((item) => item.handle === category);
  const child = subcategory && parent?.children?.find((item) => item.handle === subcategory);
  return parent && (!subcategory || child) ? {parent, child: child || null} : null;
}
export function articleCategories(article) {
  const assignment = blogArticleAssignments.find((item) => item.article === article.handle && item.blog === article.blog?.handle);
  return assignment ? findBlogCategory(assignment.category, assignment.subcategory) : null;
}
export function categoryBreadcrumbs(article) {
  const match = articleCategories(article);
  return match ? [
    {title: match.parent.title, path: categoryPath(match.parent.handle)},
    ...(match.child ? [{title: match.child.title, path: categoryPath(match.parent.handle, match.child.handle)}] : []),
  ] : [];
}
export function populatedCategoryPaths(articles) {
  return [...new Set(articles.flatMap((article) => categoryBreadcrumbs(article).map((item) => item.path)))];
}

export const CATEGORY_ARTICLES_QUERY = `#graphql
  query JournalCategoryArticles($after: String, $language: LanguageCode) @inContext(language: $language) {
    articles(first: 250, after: $after, sortKey: PUBLISHED_AT, reverse: true) {
      nodes { id handle title excerpt publishedAt tags blog { handle title } image { url altText width height } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;
export async function loadCategoryArticles(storefront, language) {
  const published = [];
  const seen = new Set();
  let after = null;
  do {
    const result = await storefront.query(CATEGORY_ARTICLES_QUERY, {variables: {after, language}, ...(storefront.CacheShort ? {cache: storefront.CacheShort()} : {})});
    const connection = result?.articles;
    if (result?.errors?.length || !Array.isArray(connection?.nodes) ||
      typeof connection.pageInfo?.hasNextPage !== 'boolean') throw new Error('Incomplete journal read');
    for (const article of connection.nodes) {
      if (!article.handle || !article.blog?.handle || !article.title || !Number.isFinite(Date.parse(article.publishedAt))) {
        throw new Error('Incomplete journal article');
      }
      const key = `${article.blog.handle}/${article.handle}`;
      if (seen.has(key)) throw new Error('Repeated journal article page');
      seen.add(key);
      published.push(article);
    }
    const page = connection.pageInfo;
    if (!page.hasNextPage) break;
    if (!connection.nodes.length || !page.endCursor || page.endCursor === after || seen.has(`cursor:${page.endCursor}`)) {
      throw new Error('Incomplete journal pagination');
    }
    after = page.endCursor;
    seen.add(`cursor:${after}`);
  } while (after !== null);
  const now = Date.now();
  const available = (article) => Date.parse(article.publishedAt) <= now;
  return mergeBlogCards(journal.filter(available), published.filter(available));
}

export const HOME_ARTICLES_QUERY = `#graphql
  query HomeJournalArticles($language: LanguageCode) @inContext(language: $language) {
    articles(first: 6, sortKey: PUBLISHED_AT, reverse: true) {
      nodes { id handle title excerpt publishedAt tags blog { handle title } image { url altText width height } }
    }
  }
`;
// The homepage shows only the newest articles, so it reads one page instead of the full archive.
export async function loadHomepageArticles(storefront, language) {
  const result = await storefront.query(HOME_ARTICLES_QUERY, {variables: {language}, ...(storefront.CacheShort ? {cache: storefront.CacheShort()} : {})});
  if (result?.errors?.length || !Array.isArray(result?.articles?.nodes)) throw new Error('Incomplete journal read');
  const now = Date.now();
  const published = result.articles.nodes.filter((article) => article.handle && article.blog?.handle && article.title &&
    Number.isFinite(Date.parse(article.publishedAt)) && Date.parse(article.publishedAt) <= now);
  return mergeBlogCards(journal.filter((article) => Date.parse(article.publishedAt) <= now), published);
}

export async function loadBlogCategory({context, request, params = {}}) {
  const category = params.categoryHandle || 'latest';
  const match = findBlogCategory(category, params.subcategoryHandle);
  if (!match) throw new Response('Not found', {status: 404});
  const pageText = new URL(request.url).searchParams.get('page') || '1';
  if (!/^[1-9]\d*$/.test(pageText) || !Number.isSafeInteger(Number(pageText))) throw new Response('Not found', {status: 404});
  if (category === 'latest' && params.categoryHandle) return redirectBlogPath(request, journalBlogPath);
  let all;
  try {
    all = await loadCategoryArticles(context.storefront, localeFromPath(new URL(request.url).pathname).language);
  } catch {
    const key = 'Articles are temporarily unavailable. Please try again later.';
    const locale = localeFromPath(new URL(request.url).pathname);
    throw new Response(messages[key]?.[locale.code] || key, {
      status: 503, headers: {'X-Robots-Tag': 'noindex, follow', 'Cache-Control': 'private, no-store'},
    });
  }
  const categorized = category === 'latest' ? all : all.filter((article) => {
    const assigned = articleCategories(article);
    return assigned?.parent.handle === category && (!match.child || assigned.child?.handle === match.child.handle);
  });
  const search = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 200);
  const language = localeFromPath(new URL(request.url).pathname).code;
  const translate = (value) => messages[value]?.[language] || value || '';
  const words = search.toLocaleLowerCase(language).split(/\s+/).filter(Boolean);
  const filtered = words.length ? categorized.filter((article) => {
    const text = [article.title, article.excerpt].map(translate).join(' ').toLocaleLowerCase(language);
    return words.every((word) => text.includes(word));
  }) : categorized;
  const page = Number(pageText);
  const pageCount = Math.max(1, Math.ceil(filtered.length / BLOG_PAGE_SIZE));
  if (page > pageCount) throw new Response('Not found', {status: 404});
  const title = match.child?.title || match.parent.title;
  const description = match.child?.description || match.parent.description;
  return {
    blog: {handle: 'journal', title, seo: {title, description}},
    articles: filtered.slice((page - 1) * BLOG_PAGE_SIZE, page * BLOG_PAGE_SIZE),
    editorial: true,
    blogCategory: {...match, total: filtered.length, page, pageCount, path: categoryPath(category, match.child?.handle), search},
  };
}

// Resolve reviewed canonical card links while retaining source identity.
export const categoryArticlePath = (article) => article.href || shopifyArticlePath(article.blog.handle, article.handle);
