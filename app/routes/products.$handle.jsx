import {modelLinks, resolveVariantPath, productPaths, legacyVariantRedirect} from '~/lib/variant-routes.server';
import {catalogColorLabel, catalogDisplayTitle, productVariantDisplayTitle} from '~/lib/catalog-labels';
import {readProductReviews} from '~/lib/business-tools.server';
import {productRating} from '~/lib/business-tools';
import {ProductRating, ProductReviews, ProductReviewsLoading} from '~/components/ProductReviews';
import {SiteSeo} from '~/components/SiteSeo';
import {Image} from '@shopify/hydrogen';
import {productGallery} from '~/lib/product-gallery';
import {prepareProductDetails} from '~/lib/product-details';
import {BusinessInquiry, SalesContact, WholesaleTiers} from '~/components/ProductBusiness';
import {Suspense, useEffect, useState} from 'react';
import {ProductStickyBar} from '~/components/ProductStickyBar';
import {ProductBuyingGuide} from '~/components/ProductBuyingGuide';
import {useLocale} from '~/lib/i18n';
import {ProductCommerceView} from '~/components/CommerceAnalytics';
import {Await, Link, useLoaderData, useFetchers, useNavigation} from 'react-router';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductSpecifications} from '~/components/ProductSpecifications';
import {ProductPrice} from '~/components/ProductPrice';
import {bulkUnitPrice, stepBulkQuantity} from '~/lib/bulk-buy';
import {validPurchaseQuantity} from '~/lib/wholesale';
import {ProductGallery} from '~/components/ProductGallery';
import {ProductForm} from '~/components/ProductForm';
import {ProductWishlistButton} from '~/components/ProductWishlistButton';
import {ProductPurchaseModes} from '~/components/ProductPurchaseModes';
import {redirectIfHandleIsLocalized, replacedProductRedirect} from '~/lib/redirect';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  return [
    {
      title: `SeineShop | ${data?.variantTitle ?? data?.product.title ?? ''}`,
    },
    {
      rel: 'canonical',
      href: `/products/${data?.product.handle}`,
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
  // Reviews stream in after the first byte; a failed review read only affects the review area.
  const reviews = readProductReviews(args.context, args.request, criticalData.product.id).catch(() => ({status: 'unavailable', reviews: [], summary: null, page: 1, hasNextPage: false}));
  return {
    reviews,
    ...deferredData,
    ...criticalData,
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, params, request}) {
  const {handle} = params;
  const {storefront} = context;
  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }
  const replacement = replacedProductRedirect(request, handle);
  if (replacement) throw new Response(null, {status: 301, headers: {Location: replacement}});
  const route = await resolveVariantPath(storefront, handle);
  const baseHandle = route?.handle ?? handle;
  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {
        handle: baseHandle,
        selectedOptions: route?.selectedOptions ?? getSelectedProductOptions(request),
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);
  if (!product?.id) {
    throw new Response(null, {
      status: 404,
    });
  }

  const variantPaths = productPaths(product, route);
  if (!route && variantPaths) {
    const destination = legacyVariantRedirect(request.url, product.selectedOrFirstAvailableVariant, variantPaths);
    if (destination) throw new Response(null, {status: 301, headers: {Location: destination}});
  }
  while (product.images.pageInfo.hasNextPage) {
    const {product: next} = await storefront.query(PRODUCT_IMAGES_QUERY, {
      variables: {handle: baseHandle, after: product.images.pageInfo.endCursor},
    });
    if (!next || next.images.pageInfo.endCursor === product.images.pageInfo.endCursor) throw new Error('Unable to load complete product gallery');
    product.images.nodes.push(...next.images.nodes);
    product.images.pageInfo = next.images.pageInfo;
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {
    handle: baseHandle,
    data: product,
  });
  const title = catalogDisplayTitle(product.title);
  const variantTitleEnabled = Boolean(route) && (route.variantTitles === true || ['geometric-wallet-stand-case-for-iphone', 'ring-kickstand-protective-iphone-case'].includes(baseHandle));
  return {
    variantTitleEnabled,
    variantTitle: variantTitleEnabled ? productVariantDisplayTitle(title, product.selectedOrFirstAvailableVariant?.selectedOptions) : null,
    variantPaths,
    models: modelLinks(product, route),
    product: {...product, title},
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData() {
  // Put any API calls that is not critical to be available on first page render
  // For example: product reviews, product recommendations, social feeds.

  return {};
}
export default function Product() {
  const {t, localize} = useLocale();
  /** @type {LoaderReturnData} */
  const {product, reviews, variantPaths, variantTitleEnabled, models = []} = useLoaderData();
  const [quantity, setQuantity] = useState(() => stepBulkQuantity(0, product.selectedOrFirstAvailableVariant?.quantityRule, 1));
  const [purchaseMode, setPurchaseMode] = useState('Wholesale');
  const [inquiryRequest, setInquiryRequest] = useState(null);
  const navigation = useNavigation();
  const fetchers = useFetchers();
  const busy = navigation.state !== 'idle' || fetchers.some((fetcher) => fetcher.state !== 'idle');
  useEffect(() => {setInquiryRequest(null); setPurchaseMode('Wholesale'); setQuantity('1');}, [product.id]);
  const requestInquiry = (type, trigger, quoteQuantity) => setInquiryRequest({type, trigger, quantity: quoteQuantity, productId: product.id});
  const hasBuyingGuide = product.handle === 'b-20a-3-in-1-foldable-wireless-charging-station';

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );
  const unitPrice = bulkUnitPrice(selectedVariant, quantity);
  const minimum = selectedVariant?.quantityRule?.minimum ?? 1;
  const increment = selectedVariant?.quantityRule?.increment ?? 1;
  const maximum = selectedVariant?.quantityRule?.maximum ?? 9999;
  useEffect(() => {
    setQuantity((previous) => validPurchaseQuantity(previous, {minimum, increment, maximum}) ? previous : String(Math.ceil(minimum / increment) * increment));
  }, [selectedVariant?.id, minimum, increment, maximum]);

  // Registered products keep a clean SPU or SKU path after hydration.
  useSelectedOptionInUrlParam(variantPaths ? [] : selectedVariant?.selectedOptions || []);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });
  const {descriptionHtml} = product;
  const title = variantTitleEnabled ? productVariantDisplayTitle(product.title, selectedVariant?.selectedOptions) : product.title;
  const downloadImagesUrl = `${localize('/downloads')}?${new URLSearchParams({handle: product.handle})}`;
  const details = prepareProductDetails(descriptionHtml);
  const supplemental = (selectedVariant?.supplementalGallery?.references?.nodes || [])
    .map((node) => node?.image).filter(Boolean);
  const gallery = productGallery(product.images.nodes, selectedVariant?.image, selectedVariant?.sku, supplemental);
  const detailImages = gallery.details.length ? gallery.details : gallery.selected;
  return (
    <div className="pdp-page">
      <nav className="pdp-breadcrumbs" aria-label={t('Breadcrumb')}>
        <Link to={localize('/')}>{t('Home')}</Link><span aria-hidden="true">/</span>
        <Link to={localize('/collections/all')}>{t('Shop')}</Link><span aria-hidden="true">/</span><span>{t(title)}</span>
      </nav>
      <div className="pdp-layout">
        <div className="pdp-visual-column"><ProductGallery key={selectedVariant?.id} images={product.images.nodes} selectedImage={selectedVariant?.image} sku={selectedVariant?.sku} title={t(title)} supplemental={supplemental} /><div className="pdp-service-links"><Link to={downloadImagesUrl}>{t('Download Images')}</Link></div><SalesContact/></div>
        <div className="pdp-summary">
          <ProductPurchaseModes mode={purchaseMode} onChange={setPurchaseMode} disabled={busy}/>
          <p className="pdp-eyebrow">SEINESHOP / {t('Everyday essentials')}</p>
          <h1>{t(title)}</h1>
          {selectedVariant?.sku && <p className="pdp-sku">{t('Item No.')}: {selectedVariant.sku}</p>}
          {/* A new key per product shows the next product at once while its reviews load. */}
          <Suspense key={product.id} fallback={<ProductRating summary={null}/>}>
            <Await resolve={reviews} errorElement={<ProductRating summary={null}/>}>
              {(result) => <ProductRating summary={result.status === 'ready' ? result.summary : result.status === 'unconfigured' ? productRating(product) : null}/>}
            </Await>
          </Suspense>
          <div className="pdp-price-quote-row">
            <ProductPrice price={purchaseMode === 'Wholesale' ? unitPrice : selectedVariant?.price} compareAtPrice={selectedVariant?.compareAtPrice} />
            <button type="button" className="pdp-quote-entry" disabled={busy} onClick={(event) => requestInquiry(purchaseMode, event.currentTarget)}>{t('Request a quote')} <span aria-hidden="true">↗</span></button>
          </div>
          {purchaseMode === 'Wholesale' && <WholesaleTiers quantity={quantity} setQuantity={setQuantity} variant={selectedVariant} descriptionHtml={descriptionHtml} onRequest={requestInquiry} />}
          {purchaseMode === 'Customization' && <p className="pdp-mode-note">{t('Reference unit price. Customized products are quoted separately.')}</p>}
          <p className={`pdp-availability ${selectedVariant?.availableForSale ? 'is-available' : ''}`}>
            <span aria-hidden="true">●</span> {t(selectedVariant?.availableForSale ? 'Available to order' : 'Sold out')}
          </p>
          <div id="product-purchase" tabIndex={-1}>
            {models.length > 0 && <div className="product-options">
              <div className="product-options-heading"><h5>{t('Compatible with')}</h5></div>
              <div className="product-options-grid">{models.map(({name,path,selected}) =>
                <Link className="product-options-item" key={name} to={localize(path)} preventScrollReset aria-current={selected ? 'page' : undefined} style={{border:selected ? '1px solid currentColor' : undefined}}>{name}</Link>
              )}</div>
            </div>}
            <ProductForm variantPaths={variantPaths} product={product} key={product.id} productOptions={productOptions} selectedVariant={selectedVariant} quantity={quantity} setQuantity={setQuantity} purchaseMode={purchaseMode} onRequest={requestInquiry} />
            <ProductWishlistButton handle={product.handle} />
          </div>
          {purchaseMode === 'Wholesale' && <><div className="pdp-payment-methods" role="group" aria-label={t('Payment options')}>
            {[['shop-pay', 'Shop Pay'], ['visa', 'Visa'], ['mastercard', 'Mastercard'], ['paypal', 'PayPal']].map(([key, name]) => (
              <span className={`pdp-payment-logo pdp-payment-logo--${key}`} key={key}>
                <img src={`/images/payments/${key}.svg`} alt={name} width="60" height="38" loading="lazy" />
              </span>
            ))}
          </div>
          <p className="pdp-payment-availability">{t('Available payment options are shown at checkout for your location and device.')}</p></>}
          <div className="pdp-service-links">
            <Link to={localize('/support#orders')}>{t('Orders & delivery')} ↗</Link>
            <Link to={localize('/support#returns')}>{t('Returns & refunds')} ↗</Link>
            <Link to={localize('/support#compatibility')}>{t('Product compatibility')} ↗</Link>
          </div>
        </div>
      </div>
      <div className="pdp-service-strip">
        <div><span aria-hidden="true">↗</span><div><strong>{t('Secure checkout')}</strong><p>{t('Pay through Shopify')}</p></div></div>
        <div><span aria-hidden="true">□</span><div><strong>{t('Delivery options')}</strong><p>{t('See rates before you pay')}</p></div></div>
        <div><span aria-hidden="true">↺</span><div><strong>{t('Returns & refunds')}</strong><Link to={localize('/policies')}>{t('View store policies')}</Link></div></div>
        <div><span aria-hidden="true">?</span><div><strong>{t('Here to help')}</strong><a href="mailto:hello@seineshop.com">hello@seineshop.com</a></div></div>
      </div>
      <nav className="pdp-section-nav" aria-label={t('Explore this product')}>
        <a href="#product-description">{t('Product Descriptions')}</a>
        <a href="#product-specifications">{t('Specifications')}</a>
        <a href="#product-photos">{t('More images')}</a>
        <a href="#product-reviews">{t('Customer reviews')}</a>
        <a href="#business-inquiry">{t('Wholesale & customization')}</a>
        {hasBuyingGuide && <><a href="#product-features">{t('Features')}</a><a href="#product-compatibility">{t('Compatibility')}</a></>}
        {hasBuyingGuide && <a href="#product-faq">{t('Questions & answers')}</a>}
      </nav>
      <section className="pdp-details" id="product-specs" aria-label={t('Product details')}>
        <div id="product-description"><h2>{t('Product Descriptions')}</h2>
          <div className="pdp-description" dangerouslySetInnerHTML={{__html: details.description}} />
        </div>
        <div id="product-specifications"><ProductSpecifications metafield={selectedVariant?.technicalSpecifications || product.technicalSpecifications} extraRows={details.rows} /></div>
      </section>
      {hasBuyingGuide && <ProductBuyingGuide />}
      <section className="pdp-more-images" id="product-photos" aria-labelledby="product-photos-heading">
        <h2 id="product-photos-heading">{t('More images')}</h2>
        <p className="pdp-service-links"><Link to={downloadImagesUrl}>{t('Download Images')}</Link></p>
        <p>{selectedVariant?.title === 'Default Title' ? t(title) : t(catalogColorLabel(selectedVariant?.title))}</p>
        <div>{detailImages.map((image) => <Image key={image.url} data={image} alt={image.altText || title} loading="lazy" sizes="(min-width: 900px) 700px, 100vw" />)}</div>
      </section>
      <Suspense key={`reviews-${product.id}`} fallback={<ProductReviewsLoading/>}>
        <Await resolve={reviews} errorElement={<SiteSeo part="product"/>}>
          {(result) => <><ProductReviews key={`reviews-${product.id}`} product={product} initialData={result}/><SiteSeo part="product" reviews={result}/></>}
        </Await>
      </Suspense>
      <BusinessInquiry key={`inquiry-${product.id}`} product={product} variant={selectedVariant} quantity={quantity} request={inquiryRequest?.productId === product.id ? inquiryRequest : null} onRequest={requestInquiry}/>
      <ProductStickyBar title={title} variant={selectedVariant} quantity={quantity} purchaseMode={purchaseMode} onRequest={requestInquiry}/>
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
      <ProductCommerceView product={product} variant={selectedVariant}/>
    </div>
  );
}
const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    quantityRule { minimum maximum increment }
    quantityPriceBreaks(first: 100) {
      nodes { minimumQuantity price { amount currencyCode } }
      pageInfo { hasNextPage }
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    technicalSpecifications: metafield(namespace: "custom", key: "technical_specifications") { value }
    supplementalGallery: metafield(namespace: "custom", key: "supplemental_gallery") {
      references(first: 25) { nodes { ... on MediaImage { image { id url altText width height } } } }
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
`;
const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    rating: metafield(namespace: "reviews", key: "rating") { value }
    ratingCount: metafield(namespace: "reviews", key: "rating_count") { value }
    reviewsSummary: metafield(namespace: "customerssay", key: "reviews_summary") { value }
    images(first: 250) {
      nodes { id url altText width height }
      pageInfo { hasNextPage endCursor }
    }
    technicalSpecifications: metafield(namespace: "custom", key: "technical_specifications") {
      value
    }
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
`;
const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
`;

/** @typedef {import('./+types/products.$handle').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */

const PRODUCT_IMAGES_QUERY = `#graphql
  query ProductGalleryImages($handle: String!, $after: String, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      images(first: 250, after: $after) {
        nodes { id url altText width height }
        pageInfo { hasNextPage endCursor }
      }
    }
  }
`;
