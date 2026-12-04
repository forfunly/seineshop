import journalStyles from '~/styles/journal.css?url';
export const links = () => [{rel: 'stylesheet', href: journalStyles}];
import {useLoaderData} from 'react-router';
import journal from '~/data/journal.json';
import {redirectLegacyNewsArticle} from '~/lib/shopify-blog';
import {JournalArticle} from '~/components/JournalArticle';

export async function loader({params, context, request}) {
  const article = journal.find((item) => item.handle === params.articleHandle);
  if (!article) return redirectLegacyNewsArticle({params, context, request});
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
  const {article, products} = useLoaderData();
  return <JournalArticle article={article} products={products} />;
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
