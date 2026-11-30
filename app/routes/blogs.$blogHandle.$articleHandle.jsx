import {Image} from '@shopify/hydrogen';
import {Link, useLoaderData} from 'react-router';
import {useLocale} from '~/lib/i18n';
import {loadShopifyBlogArticle} from '~/lib/shopify-blog';

export const loader = loadShopifyBlogArticle;

export default function ShopifyBlogArticle() {
  const {article} = useLoaderData();
  const {locale, localize} = useLocale();
  return (
    <article className="article">
      <Link to={localize(`/blogs/${article.blog.handle}`)}>{article.blog.title}</Link>
      <h1>{article.title}</h1>
      {article.author?.name && <p>{article.author.name}</p>}
      <p><time dateTime={article.publishedAt}>
        {new Intl.DateTimeFormat(locale.code, {dateStyle: 'long', timeZone: 'UTC'}).format(new Date(article.publishedAt))}
      </time></p>
      {article.image && <Image data={article.image} alt={article.image.altText || ''} />}
      {/* Article HTML is the published content authored by the shop in Shopify. */}
      <div dangerouslySetInnerHTML={{__html: article.contentHtml}} />
    </article>
  );
}
