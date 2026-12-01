import {journalBlogPath, loadShopifyBlogArticle, mergeBlogCards, redirectBlogPath, shopifyArticlePath, wholesaleArticleHandle} from '~/lib/shopify-blog';
import {useLocale} from '~/lib/i18n';
import {blogArticles, blogTags} from '~/lib/journal';
import {JournalIndex} from '~/components/JournalIndex';
import {Link, useLoaderData} from 'react-router';
import {Image, getPaginationVariables} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  return [
    {
      title: `Hydrogen | ${data?.blog.title ?? ''} blog`,
    },
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData();

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);
  if (criticalData instanceof Response) return criticalData;
  return {
    ...deferredData,
    ...criticalData,
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, request, params}) {
  const articles = blogArticles(params.blogHandle);
  if (articles.length) {
    let cards = articles;
    if (params.blogHandle === 'journal') {
      try {
        const result = await loadShopifyBlogArticle({context, request, params: {
          blogHandle: 'journal', articleHandle: wholesaleArticleHandle,
        }});
        if (!(result instanceof Response)) cards = mergeBlogCards(articles, [result.article]);
      } catch (error) {
        if (!(error instanceof Response && error.status === 404)) throw error;
      }
    }
    return {
      blog: articles[0].blog,
      articles: cards,
      tags: blogTags(params.blogHandle),
      editorial: true,
    };
  }
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 4,
  });
  if (!params.blogHandle) {
    throw new Response(`blog not found`, {
      status: 404,
    });
  }
  const [{blog}] = await Promise.all([
    context.storefront.query(BLOGS_QUERY, {
      variables: {
        blogHandle: params.blogHandle,
        ...paginationVariables,
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);
  if (!blog?.articles) {
    throw new Response('Not found', {
      status: 404,
    });
  }
  redirectIfHandleIsLocalized(request, {
    handle: params.blogHandle,
    data: blog,
  });
  if (params.blogHandle === 'news') {
    const {nodes, pageInfo} = blog.articles;
    if (nodes.length === 1 && nodes[0].handle === wholesaleArticleHandle && !pageInfo.hasNextPage && !pageInfo.hasPreviousPage) {
      return redirectBlogPath(request, journalBlogPath);
    }
  }
  return {blog};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 * @param {Route.LoaderArgs}
 */
function loadDeferredData() {
  return {};
}
export default function Blog() {
  const {t} = useLocale();
  /** @type {LoaderReturnData} */
  const {blog, editorial, articles: editorialArticles, tags} = useLoaderData();
  if (editorial)
    return (
      <JournalIndex articles={editorialArticles} blog={blog} tags={tags} />
    );
  const {articles} = blog;
  return (
    <div className="blog">
      <h1>{t(blog.title)}</h1>
      <div className="blog-grid">
        <PaginatedResourceSection connection={articles}>
          {({node: article, index}) => (
            <ArticleItem
              article={article}
              key={article.id}
              loading={index < 2 ? 'eager' : 'lazy'}
            />
          )}
        </PaginatedResourceSection>
      </div>
    </div>
  );
}

/**
 * @param {{
 *   article: ArticleItemFragment;
 *   loading?: HTMLImageElement['loading'];
 * }}
 */
function ArticleItem({article, loading}) {
  const {t, localize, locale} = useLocale();
  const publishedAt = new Intl.DateTimeFormat(locale.code, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(article.publishedAt));
  return (
    <div className="blog-article" key={article.id}>
      <Link to={localize(shopifyArticlePath(article.blog.handle, article.handle))}>
        {article.image && (
          <div className="blog-article-image">
            <Image
              alt={t(article.image.altText || article.title)}
              aspectRatio="3/2"
              data={article.image}
              loading={loading}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>
        )}
        <h3>{t(article.title)}</h3>
        <small>{t(publishedAt)}</small>
      </Link>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/blog
const BLOGS_QUERY = `#graphql
  query Blog(
    $language: LanguageCode
    $blogHandle: String!
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(language: $language) {
    blog(handle: $blogHandle) {
      title
      handle
      seo {
        title
        description
      }
      articles(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        nodes {
          ...ArticleItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          hasNextPage
          endCursor
          startCursor
        }

      }
    }
  }
  fragment ArticleItem on Article {
    author: authorV2 {
      name
    }
    contentHtml
    handle
    id
    image {
      id
      altText
      url
      width
      height
    }
    publishedAt
    title
    blog {
      handle
    }
  }
`;

/** @typedef {import('./+types/blogs.$blogHandle._index').Route} Route */
/** @typedef {import('storefrontapi.generated').ArticleItemFragment} ArticleItemFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
