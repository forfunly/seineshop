import journalStyles from '~/styles/journal.css?url';
export const links = () => [{rel: 'stylesheet', href: journalStyles}];
import {useLoaderData} from 'react-router';
import journal from '~/data/journal.json';
import {data} from 'react-router';
import {loadBlogCategory, findBlogCategory} from '~/lib/blog-categories';
import {articlePath, categoryPath} from '~/lib/blog-paths';
import {redirectBlogPath} from '~/lib/shopify-blog';
import {stripLocale} from '~/lib/locale';
import {JournalIndex} from '~/components/JournalIndex';
import {redirectLegacyNewsArticle} from '~/lib/shopify-blog';
import {JournalArticle} from '~/components/JournalArticle';

export async function loader(args) {
  const {params, request} = args;
  if (findBlogCategory(params.articleHandle)) {
    const path = categoryPath(params.articleHandle);
    if (stripLocale(new URL(request.url).pathname) !== path) return redirectBlogPath(request, path);
    const result = await loadBlogCategory({...args, params: {categoryHandle: params.articleHandle}});
    if (result instanceof Response) return result;
    return data(result, {headers: result.blogCategory.total === 0 || result.blogCategory.search ? {'X-Robots-Tag': 'noindex, follow'} : {}});
  }
  const article = journal.find((item) => item.handle === params.articleHandle);
  if (article) return redirectBlogPath(request, articlePath(article.blog.handle, article.handle));
  return redirectLegacyNewsArticle(args);
}
export const headers = ({loaderHeaders}) => loaderHeaders;

export async function loadEditorialArticle({params, context}) {
  const article = journal.find((item) => item.handle === params.articleHandle);
  if (!article) throw new Response('Not found', {status: 404});
  const products = {};
  await Promise.all(
    (article.recommendations || []).map(async (item) => {
      try {
        const {product} = await context.storefront.query(PRODUCT_QUERY, {
          variables: {handle: item.handle, ...context.storefront.i18n},
        });
        if (product) products[item.handle] = product;
      } catch {
        // Keep editorial content readable when commerce is temporarily unavailable.
      }
    }),
  );
  return {article, products, editorial: true};
}

export default function Article() {
  const result = useLoaderData();
  return result.blogCategory ? <JournalIndex {...result} /> : <JournalArticle article={result.article} products={result.products} />;
}

const PRODUCT_QUERY = `#graphql
  query JournalLinkedProduct($handle: String!, $country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id handle availableForSale
      priceRange { minVariantPrice { amount currencyCode } }
    }
  }
`;
