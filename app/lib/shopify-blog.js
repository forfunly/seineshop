import {blogArticles, blogTags} from './journal.js';
import {articlePath, articleAssignment, journalBlogPath, tagPath} from './blog-paths.js';
export {journalBlogPath} from './blog-paths.js';
import {localeFromPath, localizePath} from './locale.js';

export const wholesaleArticleHandle = 'how-to-buy-wholesale-phone-cases';
export const shopifyArticlePath = articlePath;

export function redirectBlogPath(request, path) {
  const url = new URL(request.url);
  return new Response(null, {
    status: 301,
    headers: {Location: localizePath(path, localeFromPath(url.pathname)) + url.search},
  });
}

export function mergeBlogCards(editorial, published) {
  const cards = new Map(editorial.map((article) => {
    const href = articlePath(article.blog?.handle || 'journal', article.handle);
    return [href, {...article, href}];
  }));
  for (const article of published) {
    const blog = article.blog.handle;
    if (blogArticles(blog).some((item) => item.handle === article.handle) ||
        blogTags(blog).some((tag) => tag.handle === article.handle)) continue;
    const href = shopifyArticlePath(blog, article.handle);
    cards.set(href, {...article, href, shopify: true});
  }
  return [...cards.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

const ARTICLE_QUERY = `#graphql
  query ShopifyBlogArticle($blog: String!, $article: String!, $language: LanguageCode)
    @inContext(language: $language) {
    blog(handle: $blog) {
      title handle
      articleByHandle(handle: $article) {
        title handle contentHtml excerpt publishedAt tags
        author: authorV2 { name }
        image { url altText width height }
        seo { title description }
      }
    }
  }
`;

const ARTICLES_QUERY = `#graphql
  query ShopifyBlogArticlePaths($after: String, $language: LanguageCode)
    @inContext(language: $language) {
    articles(first: 250, after: $after) {
      nodes { handle blog { handle } }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export async function loadShopifyBlogArticle({params, request, context}) {
  const {blogHandle, articleHandle} = params;
  const url = new URL(request.url);
  const locale = localeFromPath(url.pathname);
  const localRedirect = (path) => new Response(null, {
    status: 301,
    headers: {Location: `${localizePath(path, locale)}${url.search}`},
  });
  if (blogArticles(blogHandle).some((item) => item.handle === articleHandle)) {
    return localRedirect(articlePath(blogHandle, articleHandle));
  }
  if (blogTags(blogHandle).some((tag) => tag.handle === articleHandle)) {
    return localRedirect(tagPath(articleHandle));
  }
  if (articleAssignment(blogHandle, articleHandle) && localizePath(shopifyArticlePath(blogHandle, articleHandle), locale) !== url.pathname) {
    return localRedirect(shopifyArticlePath(blogHandle, articleHandle));
  }
  const isJournalWholesale = ['journal', 'news'].includes(blogHandle) && articleHandle === wholesaleArticleHandle;
  const sourceBlog = isJournalWholesale ? 'news' : blogHandle;
  const {blog} = await context.storefront.query(ARTICLE_QUERY, {
    variables: {blog: sourceBlog, article: articleHandle, language: locale.language},
  });
  if (!blog?.articleByHandle) throw new Response('Not found', {status: 404});
  const {articleByHandle: article, ...parent} = blog;
  if (parent.handle !== sourceBlog || article.handle !== articleHandle || localizePath(shopifyArticlePath(parent.handle, article.handle), locale) !== url.pathname) {
    return localRedirect(shopifyArticlePath(parent.handle, article.handle));
  }
  return {article: {...article, tags: (article.tags || []).map((title) => ({title})), blog: isJournalWholesale ? blogArticles('journal')[0].blog : parent}, shopifyArticle: true};
}

// The previous News listing linked to the unscoped Journal route.
export async function redirectLegacyNewsArticle({params, request, context}) {
  const result = await loadShopifyBlogArticle({
    context, request, params: {...params, blogHandle: 'news'},
  });
  if (result instanceof Response) return result;
  const url = new URL(request.url);
  return new Response(null, {
    status: 301,
    headers: {Location: `${localizePath(shopifyArticlePath(result.article.blog.handle, result.article.handle), localeFromPath(url.pathname))}${url.search}`},
  });
}

export async function shopifyBlogArticleEntries(storefront, language) {
  let after = null;
  const entries = [];
  do {
    const {articles} = await storefront.query(ARTICLES_QUERY, {variables: {after, language}});
    for (const article of articles?.nodes || []) {
      const blog = article.blog.handle;
      if (blogArticles(blog).some((item) => item.handle === article.handle) ||
          blogTags(blog).some((tag) => tag.handle === article.handle)) continue;
      entries.push({path: shopifyArticlePath(blog, article.handle), blogPath: articlePath(blog, article.handle).startsWith('/blog/') ? journalBlogPath : `/blogs/${blog}`});
    }
    const pageInfo = articles?.pageInfo;
    after = pageInfo?.hasNextPage && pageInfo.endCursor !== after ? pageInfo.endCursor : null;
  } while (after);
  return entries;
}
