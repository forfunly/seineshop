import {categoryBreadcrumbs, categoryPath} from '~/lib/blog-categories';
import {collectionBreadcrumbs} from '~/lib/collection-hierarchy';
import {shopifyArticlePath} from '~/lib/shopify-blog';
import {reviewSchema} from '~/lib/business-tools';
import {useLocale} from '~/lib/i18n';
import {stripLocale, localizePath, LOCALES} from '~/lib/locale';
import {
  useLocation,
  useMatches,
  useRouteError,
  isRouteErrorResponse,
} from 'react-router';
import {useNonce} from '@shopify/hydrogen';
import {
  canonicalUrl,
  plainText,
  productSchemaName,
  jsonLd,
  pageTitle,
  searchSnippet,
  commerceMetadata,
  collectionSchema,
  isJournalPath,
} from '~/lib/seo';

// part="product" renders only the Product JSON-LD in the page body, after deferred reviews resolve.
export function SiteSeo({part = 'head', reviews = null} = {}) {
  const location = useLocation();
  const {locale, t, localize} = useLocale();

  // Route loaders expose different content shapes to this shared head component.
  const matches =
    /** @type {Array<{id: string, data?: Record<string, any>}>} */ (
      useMatches()
    );
  const error = useRouteError();
  const nonce = useNonce();
  const root = Object(matches.find((m) => m.id === 'root')?.data);
  const data = Object([...matches].reverse().find((m) => m.data)?.data);
  const pathname = data.variantPaths && data.product?.handle
    ? `/products/${data.product.handle}`
    : stripLocale(location.pathname);
  const settings = root?.seoSettings;
  const content =
    data.product ||
    data.collection ||
    data.article ||
    data.blog ||
    data.page ||
    data.policy;
  const labels = {
    '/': 'Mobile Accessories, Wholesale & Custom Orders',
    '/collections': 'Shop Collections',
    '/collections/all': 'Shop All Accessories',
    '/search': 'Search',
    '/search/input': 'Search',
    '/cart': 'Your Shopping Bag',
    '/order-review': 'Order info',
    '/wishlist': 'Wishlist',
    '/image-search': 'Search by Image',
    '/downloads': 'Images Download List',
    '/policies': 'Store Policies',
    '/support': 'Support & Product Help',
    '/page/order-tracking': 'Order Tracking',
    '/dropshipping': 'Dropshipping workspace',
    '/blogs': 'Journal',
    '/discover/b20a': 'B-20A 3-in-1 Wireless Charging Station',
  };
  const descriptions = {
    '/search/input': 'Find the right accessory. Refine by category, availability and price.',
    '/dropshipping': 'Manage your store connection and product imports with Seine Shop.',
    '/page/order-tracking': 'Track your Seineshop delivery with your shipment tracking number. View carrier updates with 17TRACK and get help with your package.',
    '/': 'Shop phone cases, screen protectors, chargers and mobile accessories at SeineShop. Order online or request wholesale pricing and OEM/ODM customization.',
    '/support':
      'Get help with SeineShop product compatibility, orders, delivery and store policies. Contact our team with your product or order questions.',
    '/collections':
      'Browse SeineShop collections of phone accessories, protective cases, screen protection and everyday charging essentials.',
    '/collections/all':
      'Explore all available SeineShop accessories. Compare features, prices and exact device compatibility before choosing.',
    '/policies':
      'Find the published SeineShop store policies and information for your shopping experience.',
    '/blogs':
      'Read the latest published stories and accessory guides from SeineShop.',
    '/discover/b20a':
      'Explore the B-20A foldable 3-in-1 charging station for compatible phones, wireless earbuds and Samsung Galaxy Watch models.',
  };
  const commerce = data.product
    ? commerceMetadata(data.product, 'product', locale.code)
    : data.collection
      ? commerceMetadata(data.collection, 'collection', locale.code)
      : null;
  const baseTitle =
    data.variantTitle || (data.collection?.catalogSection ? data.collection.title : commerce?.title) || content?.seo?.title || content?.title || labels[pathname] || 'SeineShop';
  const pageNumber = new URLSearchParams(location.search).get('page');
  const title = error
    ? `${isRouteErrorResponse(error) ? error.status : 'Error'} | Seine Shop`
    : pageTitle(t(baseTitle), pageNumber);
  // A failed root loader has no trusted site settings. Error pages must not
  // advertise a guessed canonical, alternates or content structured data.
  if (error || !settings) {
    if (part === 'product') return null;
    return (
      <>
        <title>{title}</title>
        <meta name="robots" content="noindex, follow" />
      </>
    );
  }
  const description = searchSnippet(
    data.blogCategory ? `${t(data.blogCategory.child?.title || data.blogCategory.parent.title)} — ${t(content?.seo?.description)}` : t(
      commerce?.description || content?.seo?.description ||
        content?.description ||
        content?.excerpt ||
        content?.body ||
        content?.contentHtml ||
        descriptions[pathname] ||
        'Discover phone cases, screen protection, wireless charging and everyday smart essentials at SeineShop.',
    ),
  ).replace(/SeineShop/g, 'Seine Shop');
  const canonical = canonicalUrl(
    settings.origin,
    localizePath(pathname, locale),
    location.search,
  );
  const params = new URLSearchParams(location.search);
  const utility = /^\/(account|cart|order-review|search|preview|dropshipping|wishlist|downloads|image-search|help\/(coupons|sourcing|feedback))(\/|$)/.test(pathname);
  const filtered =
    (pathname === '/help/faq' && params.has('question')) ||
    [
      'q',
      'type',
      'brand',
      'sort',
      'sort_by',
      'topic',
      'filter',
      'min',
      'max',
      'size',
      'view',
      'release',
    ].some((key) => params.has(key)) ||
    [...params.keys()].some((key) => key.startsWith('filter.'));
  const noindex =
    (!settings.indexable &&
      !(settings.journalIndexable && (isJournalPath(pathname) || data.shopifyArticle || Boolean(data.blog?.articles)))) ||
    utility ||
    filtered ||
    data.preview ||
    data.blogCategory?.total === 0 ||
    data.collection?.products?.nodes?.length === 0 ||
    (pathname === '/collections/all' && data.products?.nodes?.length === 0) ||
    Boolean(error);
  const image =
    content?.featuredImage?.url ||
    content?.image?.url ||
    data.product?.selectedOrFirstAvailableVariant?.image?.url;
  const structured = [];
  if (!error && pathname === '/') {
    const organization = `${settings.origin}/#organization`;
    structured.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': organization,
      name: 'Seine Shop',
      url: `${settings.origin}/`,
      email: 'hello@seineshop.com',
    }, {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${settings.origin}/#website`,
      name: 'Seine Shop',
      url: `${settings.origin}/`,
      publisher: {'@id': organization},
    });
  }
  if (!error && data.collection && !data.preview) {
    structured.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: collectionBreadcrumbs(data.collection).map(({title: label, path}, index, crumbs) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: t(label),
        item: index === crumbs.length - 1 ? canonical : `${settings.origin}${localize(path)}`,
      })),
    });
    structured.push(collectionSchema(data.collection, canonical, settings.origin, localize));
  }
  const deferredReviews = typeof data.reviews?.then === 'function';
  if (!error && data.product && !data.preview) {
    const p = data.product,
      v = p.selectedOrFirstAvailableVariant;
    if (part !== 'product') structured.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: settings.origin},
        {'@type': 'ListItem', position: 2, name: 'Shop', item: `${settings.origin}/collections/all`},
        {'@type': 'ListItem', position: 3, name: p.title, item: canonical},
      ],
    });
    if (part === 'product' || !deferredReviews) structured.push({
      '@context': 'https://schema.org',
      '@type': 'Product',
      ...reviewSchema(part === 'product' ? reviews : data.reviews),
      name: productSchemaName(data.variantTitle || p.title),
      description: plainText(p.description),
      ...(image ? {image: [image]} : {}),
      ...(v?.sku ? {sku: v.sku} : {}),
      ...(v?.price
        ? {
            offers: {
              '@type': 'Offer',
              url: data.variantPaths?.[v.id]
                ? new URL(localizePath(data.variantPaths[v.id], locale), settings.origin).href
                : canonical,
              price: v.price.amount,
              priceCurrency: v.price.currencyCode,
              availability: `https://schema.org/${v.availableForSale ? 'InStock' : 'OutOfStock'}`,
            },
          }
        : {}),
    });
  }
  if (!error && data.blog && !data.article) {
    structured.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: baseTitle,
      description,
      url: canonical,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: (data.articles || data.blog.articles?.nodes || []).map(
          (article, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: article.title,
            url: settings.origin + localizePath(article.href || shopifyArticlePath(article.blog.handle, article.handle), locale),
          }),
        ),
      },
    });
    structured.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: 'Home', item: settings.origin},
        {
          '@type': 'ListItem',
          position: 2,
          name: t('Blog & News'),
          item: settings.origin + localizePath('/blog/', locale),
        },
        ...(data.blogCategory && data.blogCategory.parent.handle !== 'latest' ? [
          {title: data.blogCategory.parent.title, path: categoryPath(data.blogCategory.parent.handle)},
          ...(data.blogCategory.child ? [{title: data.blogCategory.child.title, path: categoryPath(data.blogCategory.parent.handle, data.blogCategory.child.handle)}] : []),
        ].map((item, index) => ({'@type': 'ListItem', position: index + 3, name: t(item.title), item: settings.origin + localizePath(item.path, locale)})) : []),
        ...(data.tag
          ? [
              {
                '@type': 'ListItem',
                position: 3,
                name: data.tag.title,
                item: canonical,
              },
            ]
          : []),
      ],
    });
  }
  if (!error && data.article) {
    const a = data.article;
    const trail = [{title: 'Home', path: '/'}, {title: 'Blog & News', path: '/blog/'}, ...categoryBreadcrumbs(a)];
    structured.push({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [...trail.map((item, index) => ({'@type': 'ListItem', position: index + 1, name: t(item.title), item: settings.origin + localizePath(item.path, locale)})),
        {'@type': 'ListItem', position: trail.length + 1, name: a.title, item: canonical}],
    });
    structured.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${canonical}#article`,
      headline: a.title,
      articleSection: 'Buying guides',
      keywords: (a.tags || []).map((tag) => tag.title).join(', '),
      ...(a.recommendations
        ? {
            about: {
              '@type': 'ItemList',
              name: 'Cases compared in this guide',
              itemListElement: a.recommendations.map((product, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: product.name,
                url: `${canonical}#${product.id}`,
              })),
            },
          }
        : {}),
      description,
      mainEntityOfPage: {'@type': 'WebPage', '@id': canonical},
      url: canonical,
      inLanguage: locale.code,
      datePublished: a.publishedAt,
      dateModified: a.updatedAt || a.publishedAt,
      ...(image ? {image: [image]} : {}),
      author: {
        '@type': data.editorial ? 'Organization' : 'Person',
        name: a.author?.name || 'SeineShop Editorial',
        url: new URL(a.author?.url || '/support', settings.origin).href,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Seine Shop',
        url: settings.origin,
      },
    });

  }
  const structuredData = part === 'product' ? structured.filter((item) => item['@type'] === 'Product') : structured;
  const structuredScript = (
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            JSON.parse(
              JSON.stringify(structuredData, (key, value) => {
                if (typeof value !== 'string') return value;
                // The storefront and its publisher have one identity across languages.
                if (pathname === '/') return value;
                if (
                  ['url', 'item', '@id'].includes(key) &&
                  value.startsWith(settings.origin)
                )
                  return (
                    settings.origin +
                    localize(value.slice(settings.origin.length) || '/')
                  );
                return ['name', 'headline', 'description'].includes(key)
                  ? t(value)
                  : value;
              }),
            ),
          ),
        }}
      />
  );
  if (part === 'product') return structuredData.length ? structuredScript : null;
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      {!noindex &&
        LOCALES.map((item) => (
          <link
            key={item.code}
            rel="alternate"
            hrefLang={item.code}
            href={canonicalUrl(
              settings.origin,
              localizePath(pathname, item),
              location.search,
            )}
          />
        ))}
      {!noindex && (
        <link
          rel="alternate"
          hrefLang="x-default"
          href={canonicalUrl(settings.origin, pathname, location.search)}
        />
      )}
      <meta
        property="og:locale"
        content={
          locale.code === 'ja'
            ? 'ja_JP'
            : locale.code === 'de'
              ? 'de_DE'
              : 'en_US'
        }
      />
      <meta
        name="robots"
        content={
          noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'
        }
      />
      <meta property="og:site_name" content="Seine Shop" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta
        property="og:type"
        content={
          data.article ? 'article' : data.product ? 'product' : 'website'
        }
      />
      <meta
        name="twitter:card"
        content={image ? 'summary_large_image' : 'summary'}
      />
      {data.article && (
        <meta
          property="article:published_time"
          content={data.article.publishedAt}
        />
      )}
      {data.article && (
        <meta
          property="article:modified_time"
          content={data.article.updatedAt || data.article.publishedAt}
        />
      )}
      {image && <meta property="og:image" content={image} />}
      {image && (
        <meta
          property="og:image:alt"
          content={content?.image?.altText || baseTitle}
        />
      )}
      {image && <meta name="twitter:image" content={image} />}
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {structuredScript}
    </>
  );
}
