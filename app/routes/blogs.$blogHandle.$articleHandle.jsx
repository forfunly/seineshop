import journalStyles from '~/styles/journal.css?url';
import {BlogBreadcrumbs} from '~/components/BlogNavigation';
import {Image} from '@shopify/hydrogen';
import {Link, useLoaderData} from 'react-router';
import {useLocale} from '~/lib/i18n';
import {loadShopifyBlogArticle, wholesaleArticleHandle} from '~/lib/shopify-blog';
import wholesaleStyles from '~/styles/wholesale-article.css?url';

export const loader = loadShopifyBlogArticle;
export const links = () => [{rel: 'stylesheet', href: journalStyles}, {rel: 'stylesheet', href: wholesaleStyles}];

const checklist = [
  ['models', 'Pick Your Models First, Then Your Styles'],
  ['moq', 'Ask How the MOQ and Mixed Orders Work'],
  ['samples', 'Get Samples and Check the Fit'],
  ['order-sheet', 'Plan Your First Order on One Sheet'],
];

// Catalog photos for the exact SKUs in the article’s first-order worksheet.
const worksheetCases = [
  [
    '6601223322A',
    'Clear TPU case',
    'Transparent phone case',
    '1793294789',
    'for-iphone-18-pro-max-17-pro-max-case-anti-fingerprint-crystal-clear-tpu-phone-cover-transparent-6601223322a',
  ],
  [
    '6601232510A',
    'Magnetic kickstand case',
    'Orange case with a kickstand and sliding camera cover',
    '1793294574',
    'for-iphone-18-pro-max-17-pro-max-case-magnetic-kickstand-sliding-camera-cover-shockproof-pc-tpu-phone-shell-orange-6601232510a',
  ],
  [
    '6601244825A',
    'KZDOO Iceguard magnetic case',
    'Clear KZDOO Iceguard case with a magnetic ring',
    '1793294568',
    'kzdoo-iceguard-series-case-for-iphone-18-pro-max-17-pro-max-magnetic-anti-yellowing-ai-button-pc-tpu-back-cover-clear-6601244825a',
  ],
];

function WorksheetGallery() {
  const {localize, t} = useLocale();
  return (
    <div className="wholesale-product-examples">
      <div className="wholesale-gallery">
        {worksheetCases.map(([sku, label, alt, version, handle]) => (
          <figure key={sku}>
            <Image
              data={{
                url: `https://cdn.shopify.com/s/files/1/0850/2830/7203/files/400x400_${sku}.webp?v=${version}`,
                width: 400,
                height: 400,
              }}
              alt={alt}
              sizes="(max-width: 520px) 90px, (max-width: 820px) 28vw, 240px"
              loading="lazy"
            />
            <figcaption>
              <strong>
                <Link to={localize(`/products/${handle}`)}>{label}</Link>
              </strong>
              <span>SKU {sku}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p>
        <Link to={localize('/collections/iphone-18-pro-max')}>
          {t('Browse the iPhone 18 Pro Max collection')}
        </Link>
      </p>
    </div>
  );
}

export default function ShopifyBlogArticle() {
  const {article} = useLoaderData();
  const {locale, localize, t} = useLocale();
  const isWholesale =
    article.blog.handle === 'journal' &&
    article.handle === wholesaleArticleHandle;
  const date = new Intl.DateTimeFormat(locale.code, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(article.publishedAt));
  const blogLink = (
    <Link to={localize(`/blogs/${article.blog.handle}`)}>
      {article.blog.title}
    </Link>
  );
  const image = article.image && (
    <Image data={article.image} alt={article.image.altText || ''} />
  );
  let html = article.contentHtml;
  const steps = isWholesale
    ? checklist.filter(([, heading]) => html.includes(`<h2>${heading}</h2>`))
    : [];
  for (const [id, heading] of steps) {
    html = html.replace(
      `<h2>${heading}</h2>`,
      `<h2 id="${id}" class="wholesale-step">${heading}</h2>`,
    );
  }
  // Article HTML is the published content authored by the shop in Shopify.
  if (!isWholesale) {
    return (
      <article className="article">
        <BlogBreadcrumbs article={article} />
        {blogLink}
        <h1>{article.title}</h1>
        {article.author?.name && <p>{article.author.name}</p>}
        <p>
          <time dateTime={article.publishedAt}>{date}</time>
        </p>
        {image}
        <div dangerouslySetInnerHTML={{__html: html}} />
      </article>
    );
  }
  const worksheetHeading = `<h2 id="order-sheet" class="wholesale-step">${checklist[3][1]}</h2>`;
  const worksheetStart = html.indexOf(worksheetHeading);
  const worksheetEnd = worksheetStart + worksheetHeading.length;
  return (
    <article className="wholesale-article">
      <header className="wholesale-hero">
        <BlogBreadcrumbs article={article} />
        <h1>{article.title}</h1>
        <div className="wholesale-meta">
          {article.author?.name && <strong>{article.author.name}</strong>}
          <time dateTime={article.publishedAt}>{date}</time>
        </div>
        {image}
      </header>
      <div className="wholesale-layout">
        {steps.length > 0 && (
          <nav className="wholesale-toc" aria-label={t('In this article')}>
            <h2>{t('In this article')}</h2>
            <ol>
              {steps.map(([id, heading]) => (
                <li key={id}>
                  <a href={`#${id}`}>{heading}</a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="wholesale-body">
          {worksheetStart < 0 ? (
            <div
              className="wholesale-copy"
              dangerouslySetInnerHTML={{__html: html}}
            />
          ) : (
            <>
              <div
                className="wholesale-copy"
                dangerouslySetInnerHTML={{__html: html.slice(0, worksheetEnd)}}
              />
              <WorksheetGallery />
              <div
                dangerouslySetInnerHTML={{__html: html.slice(worksheetEnd)}}
              />
            </>
          )}
          <aside className="wholesale-next-step">
            <Link to={localize('/wholesale')}>
              {t('Wholesale Mobile Accessories')}
            </Link>
          </aside>
        </div>
      </div>
    </article>
  );
}
