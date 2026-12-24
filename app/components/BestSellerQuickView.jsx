import {createContext, useContext, useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Link, useFetcher, useFetchers, useLocation, useNavigationType} from 'react-router';
import {CartForm, Image, Money} from '@shopify/hydrogen';
import {addDownload, useDownloadList} from '~/lib/download-list';
import {toggleFavorite, useWishlist} from '~/lib/wishlist';
import {useLocale} from '~/lib/i18n';
import {canShowBulkBuy, bulkPriceTotal, bulkUnitPrice, stepBulkQuantity} from '~/lib/bulk-buy';
import {validPurchaseQuantity} from '~/lib/wholesale';
import {useAside} from './Aside';
import {AddToCartButton} from './AddToCartButton';
import {CheckoutForm} from './CheckoutForm';
import {CartAnalyticsInput} from './CommerceAnalytics';
import {ProductBulkBuy} from './ProductBulkBuy';

const icons = {
  cart: (
    <>
      <path d="M2 3h3l3 12h11l3-8M9 19h.01M18 19h.01M12 8h6m-3-3v6" />
      <circle cx="9" cy="20" r=".7" />
      <circle cx="18" cy="20" r=".7" />
    </>
  ),
  copy: (
    <>
      <path d="M8 4H4v12h4" />
      <rect x="8" y="8" width="12" height="12" rx="1" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  heart: (
    <path d="M12 20S3 14.5 3 8.8a4.5 4.5 0 0 1 9-1.2 4.5 4.5 0 0 1 9 1.2C21 14.5 12 20 12 20Z" />
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  grid: <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z" />,
  list: <path d="M3 4h5v5H3zm0 11h5v5H3zm9-9h9m-9 11h9" />,
};

export function CatalogIcon({name}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function cardDetailsUrl(path, variant, searchTerm, trackingParameters) {
  const params = new URLSearchParams(searchTerm !== undefined ? trackingParameters : '');
  if (searchTerm !== undefined) params.set('q', searchTerm);
  for (const {name, value} of variant?.selectedOptions || []) params.set(name, value);
  return params.size ? `${path}?${params}` : path;
}

/** One color per card, retaining the selected model and all other options. */
export function cardColorVariants(variants = [], selected) {
  const colorOption = selected?.selectedOptions?.find(({name}) => /^(color|colour)$/i.test(name));
  if (!colorOption) return [];
  const fixed = selected.selectedOptions.filter(({name}) => name !== colorOption.name);
  const colors = new Map();
  for (const variant of variants) {
    if (!fixed.every(({name, value}) => variant.selectedOptions?.some((option) => option.name === name && option.value === value))) continue;
    const color = variant.selectedOptions?.find(({name}) => name === colorOption.name)?.value;
    if (color && (!colors.has(color) || variant.id === selected.id)) colors.set(color, variant);
  }
  return [...colors.values()];
}

const CollectionCardsContext = createContext(null);
// Browser-window scoped, IDs only: never share customer state between SSR requests.
const cardHistory = new WeakMap();
const MAX_CARD_HISTORY = 50;
const MAX_CARD_CHOICES = 100;

export function CollectionCardsProvider({children}) {
  const favorites = useWishlist();
  const [quickProduct, setQuickProduct] = useState(null);
  const {key, pathname, search, hash} = useLocation();
  const navigationType = useNavigationType();
  const url = pathname + search + hash;
  const [selection, setSelection] = useState(null);
  const choices = selection?.key === key && selection.url === url ? selection.choices : {};
  const previewHere = quickProduct?.key === key && quickProduct.url === url;
  useEffect(() => {
    setQuickProduct((current) => current?.key === key && current.url === url ? current : null);
  }, [key, url]);
  const openPreview = (product) => setQuickProduct({...product, key, url});
  useEffect(() => {
    const saved = cardHistory.get(window)?.get(key);
    setSelection({key, url, choices: navigationType === 'POP' && saved?.url === url ? saved.choices : {}});
  }, [key, url, navigationType]);
  function chooseVariant(handle, id) {
    const next = {...choices};
    delete next[handle];
    next[handle] = id;
    if (Object.keys(next).length > MAX_CARD_CHOICES) delete next[Object.keys(next)[0]];
    setSelection({key, url, choices: next});
    if (typeof window === 'undefined') return;
    let history = cardHistory.get(window);
    if (!history) {history = new Map(); cardHistory.set(window, history);}
    history.delete(key);
    history.set(key, {url, choices: next});
    if (history.size > MAX_CARD_HISTORY) history.delete(history.keys().next().value);
  }
  return (
    <CollectionCardsContext.Provider value={{favorites, toggleFavorite, setQuickProduct: openPreview, choices, chooseVariant}}>
      {children}
      {previewHere && (
        <CollectionQuickView
          key={quickProduct.product.id}
          product={quickProduct.product}
          initialVariant={quickProduct.variant}
          previewProduct={quickProduct.previewProduct}
          searchTerm={quickProduct.searchTerm}
          onClose={() => setQuickProduct(null)}
        />
      )}
    </CollectionCardsContext.Provider>
  );
}

export function CollectionProductCard({product, loading, badge, searchTerm}) {
  const {favorites, toggleFavorite, setQuickProduct, choices, chooseVariant} = useContext(CollectionCardsContext);
  const favorite = favorites?.includes(product.handle) ?? false;
  const onFavorite = () => toggleFavorite(product.handle);
  const {t, localize} = useLocale();
  const title = t(product.title);
  const [requested, setRequested] = useState(false);
  const cardRef = useRef(null);
  useEffect(() => {
    if (requested || !window.matchMedia('(hover: none)').matches) return;
    // Touchscreens have no hover. Fetch only cards entering the viewport,
    // rather than adding a variant query to every server-rendered card.
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setRequested(true);
        observer.disconnect();
      }
    });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [requested]);
  const choice = choices[product.handle] || null;
  const setChoice = (id) => chooseVariant(product.handle, id);
  // A restored ID must load fresh data even before hover/focus on desktop.
  const {result, error} = usePreviewProduct(requested || choice ? product.handle : null);
  const variant =
    result?.variants.nodes.find(({id}) => id === (choice || product.filteredVariant?.id)) ||
    (result && product.filteredVariant) || result?.selectedOrFirstAvailableVariant;
  const onPreview = () => setQuickProduct({product, variant: choice ? variant || {id: choice} : product.filteredVariant ?? null, previewProduct: result, searchTerm});
  const image =
    choice && variant?.image ? variant.image : product.featuredImage;
  const filteredPath = product.modelPaths?.[choice || product.filteredVariant?.id];
  const itemUrl = localize(filteredPath || `/products/${product.handle}`);
  const detailUrl = cardDetailsUrl(itemUrl, choice && !filteredPath ? variant : null, searchTerm, product.trackingParameters);
  const pendingChoice = Boolean(choice && !result && !error);
  const {hash} = useLocation();
  return (
    <article
      ref={cardRef}
      className="collection-product-card"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setRequested(true);
      }}
      onFocus={() => setRequested(true)}
      onPointerDown={() => setRequested(true)}
    >
      <Link className="product-item" to={pendingChoice ? hash || '#' : detailUrl} aria-label={title}
        aria-busy={pendingChoice || undefined}
        onClick={(event) => {if (pendingChoice) event.preventDefault();}}
      >
        {image && (
          <Image
            aspectRatio="1/1"
            data={image}
            alt={image.altText || title}
            loading={loading}
            sizes="(max-width: 760px) calc((100vw - 64px) / 2), (max-width: 1240px) calc((100vw - 310px) / 3), (max-width: 1440px) calc((100vw - 370px) / 4), 250px"
            srcSetOptions={{startingWidth: 160, incrementSize: 80, intervals: 9}}
          />
        )}
        <div className="collection-product-card-copy">
          {badge && <span className="collection-product-card-badge">{t(badge)}</span>}
          <h3 title={title}>{title}</h3>
        </div>
      </Link>
      {pendingChoice && <small role="status">{t('Loading...')}</small>}
      <div className="collection-product-card-price">
        <Money
          data={
            choice && variant?.price
              ? variant.price
              : product.priceRange.minVariantPrice
          }
        />
      </div>
      {searchTerm !== undefined && <p className="browse-card-category">{t(product.productType || product.vendor)}</p>}
      <div className="collection-product-card-tools">
        <button
          type="button"
          onClick={onFavorite}
          aria-pressed={favorite}
          aria-label={`${t('Save on this device')}: ${title}`}
          title={t('Save on this device')}
        >
          <CatalogIcon name="heart" />
        </button>
        <button
          type="button"
          onClick={onPreview}
          aria-haspopup="dialog"
          aria-label={`${t('Quick View')}: ${title}`}
          title={t('Quick View')}
        >
          <CatalogIcon name="eye" />
        </button>
      </div>
      <div className="collection-product-card-panel">
        {variant ? (
          <>
            <HoverCart key={variant.id} variant={variant} product={product}>
              {canShowBulkBuy(result) && <ProductBulkBuy handle={product.handle} title={title} initialVariantId={variant.id} initialImage={variant.image || product.featuredImage} triggerClassName="collection-product-card-bulk"/>}
            </HoverCart>
            {variant.sku && (
              <HoverSku key={`sku-${variant.id}`} sku={variant.sku} />
            )}
            <div
              className="collection-product-card-swatches"
              aria-label={t('Options')}
            >
              {cardColorVariants(result.variants.nodes, variant).map((option) => (
                <button
                  type="button"
                  key={option.id}
                  onClick={() => setChoice(option.id)}
                  aria-pressed={option.id === variant.id}
                  aria-label={t(option.selectedOptions.find(({name}) => /^(color|colour)$/i.test(name)).value)}
                  title={t(option.selectedOptions.find(({name}) => /^(color|colour)$/i.test(name)).value)}
                >
                  {option.image || product.featuredImage ? (
                    <Image
                      data={option.image || product.featuredImage}
                      alt=""
                      aspectRatio="1/1"
                      sizes="32px"
                      loading="lazy"
                    />
                  ) : (
                    t(option.title)
                  )}
                </button>
              ))}
              {result.variants.pageInfo.hasNextPage && (
                <Link to={detailUrl}>{t('View full details')}</Link>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="collection-product-card-buy-row">
              <input
                data-clarity-mask="true"
                type="number"
                value="1"
                readOnly
                disabled
                aria-label={t('Quantity')}
              />
              <button
                type="button"
                onClick={onPreview}
                aria-haspopup="dialog"
                aria-label={t('Quick View')}
                title={t('Quick View')}
              >
                <CatalogIcon name="cart" />
              </button>
            </div>
            {requested && (
              <small role="status">
                {t(error ? 'Quick View is unavailable.' : 'Loading...')}
              </small>
            )}
          </>
        )}
      </div>
    </article>
  );
}

function HoverSku({sku}) {
  const {t} = useLocale();
  const [status, setStatus] = useState('');
  return (
    <div className="collection-product-card-sku">
      <span>
        {t('Item No.')}: <strong>{sku}</strong>
      </span>
      <button
        type="button"
        aria-label={t('Copy item number')}
        title={t('Copy item number')}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(sku);
            setStatus(t('Copied'));
          } catch {
            setStatus(t('Could not copy'));
          }
        }}
      >
        <CatalogIcon name="copy" />
      </button>
      <small role="status">{status}</small>
    </div>
  );
}

function HoverCart({variant, product, children}) {
  const {t, localize} = useLocale();
  const {open} = useAside();
  const fetcher = useFetcher();
  const formId = useId();
  const previous = useRef(null);
  const min = Math.ceil((variant.quantityRule?.minimum ?? 1) / (variant.quantityRule?.increment ?? 1)) * (variant.quantityRule?.increment ?? 1);
  const max = Math.min(9999, variant.quantityRule?.maximum ?? 9999);
  const step = variant.quantityRule?.increment ?? 1;
  const [quantity, setQuantity] = useState(min);
  const number = Number(quantity);
  const valid = validPurchaseQuantity(quantity, variant.quantityRule);
  const busy = fetcher.state !== 'idle';
  useEffect(() => {
    if (busy || !fetcher.data || previous.current === fetcher.data) return;
    previous.current = fetcher.data;
    if (
      fetcher.data.cart &&
      !fetcher.data.errors?.length &&
      !fetcher.data.uncertain
    )
      open('cart');
  }, [busy, fetcher.data, open]);
  const action = {
    action: CartForm.ACTIONS.LinesAdd,
    inputs: {
      lines: [
        {
          merchandiseId: variant.id,
          quantity: number,
          selectedVariant: {
            ...variant,
            product: {handle: product.handle, title: product.title},
          },
        },
      ],
    },
  };
  return (
    <>
      <div className="collection-product-card-buy-row" aria-busy={busy}>
        <input
          data-clarity-mask="true"
          type="number"
          inputMode="numeric"
          form={formId}
          min={min}
          max={max}
          step={step}
          required
          value={quantity}
          onChange={(event) => setQuantity(event.currentTarget.value)}
          aria-label={t('Quantity')}
          disabled={busy || !variant.availableForSale}
        />
        <button
          type="submit"
          form={formId}
          disabled={!valid || busy || !variant.availableForSale}
          aria-label={t(variant.availableForSale ? 'Add to Cart' : 'Sold out')}
          title={t(variant.availableForSale ? 'Add to Cart' : 'Sold out')}
        >
          <CatalogIcon name="cart" />
        </button>
        {children}
      </div>
      {createPortal(
        <fetcher.Form
          id={formId}
          method="post"
          action={localize('/cart')}
          hidden
          onSubmit={(event) => {
            if (!valid || busy || !variant.availableForSale)
              event.preventDefault();
          }}
        >
          <input
            type="hidden"
            name={CartForm.INPUT_NAME}
            value={JSON.stringify(action)}
          />
          <CartAnalyticsInput />
        </fetcher.Form>,
        document.body,
      )}
      {fetcher.data?.errors?.length > 0 && (
        <small role="alert">
          {fetcher.data.errors.map(({message}) => message).join(' ')}
        </small>
      )}
      {fetcher.data?.warnings?.length > 0 && (
        <small role="status">
          {fetcher.data.warnings.map(({message}) => message).join(' ')}
        </small>
      )}
    </>
  );
}

// Share only in-flight reads within one browser window. Settled reads are
// removed so returning to a list still checks current prices and availability.
const previewRequests = new WeakMap();
function requestPreviewProduct(url) {
  let pending = previewRequests.get(window);
  if (!pending) {pending = new Map(); previewRequests.set(window, pending);}
  if (!pending.has(url)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const request = fetch(url, {headers: {Accept: 'application/json'}, signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error('Product unavailable');
        return response.json();
      })
      .finally(() => {clearTimeout(timer); pending.delete(url);});
    pending.set(url, request);
  }
  return pending.get(url);
}

function usePreviewProduct(handle, initialProduct) {
  const {localize} = useLocale();
  const url = handle
    ? localize(`/api/collection-preview/${encodeURIComponent(handle)}`)
    : null;
  const [load, setLoad] = useState(null);
  useEffect(() => {
    if (!url || initialProduct) return;
    let active = true;
    requestPreviewProduct(url)
      .then(({product}) => {
        if (active)
          setLoad({url, result: product, error: !product});
      })
      .catch(() => {
        if (active)
          setLoad({url, result: null, error: true});
      });
    return () => {active = false;};
  }, [url, initialProduct]);
  if (initialProduct) return {result: initialProduct, error: false};
  return load?.url === url ? load : {result: null, error: false};
}

function CollectionQuickView({product: card, initialVariant, previewProduct, searchTerm, onClose}) {
  const {t, localize} = useLocale();
  const dialog = useRef(null);
  const titleId = useId();
  const {result, error} = usePreviewProduct(card.handle, previewProduct);
  // One option owner drives the gallery, details URL and purchase controls.
  const [variantId, setVariantId] = useState(initialVariant?.id ?? null);
  const variant = result
    ? result.variants.nodes.find(({id}) => id === variantId) || (variantId === card.filteredVariant?.id ? card.filteredVariant : null) || result.selectedOrFirstAvailableVariant
    : initialVariant;
  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previous;
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({preventScroll: true});
    };
  }, []);
  const downloadList = useDownloadList();
  const filteredPath = card.modelPaths?.[variant?.id];
  const itemUrl = localize(filteredPath || `/products/${card.handle}`);
  const detailsUrl = cardDetailsUrl(itemUrl, filteredPath ? null : variant, searchTerm, card.trackingParameters);
  const images = result?.images.nodes.length
    ? result.images.nodes
    : card.featuredImage ? [card.featuredImage] : [];
  const previewImages = variant?.image
    ? [variant.image, ...images.filter(({url}) => url !== variant.image.url)]
    : images;
  return createPortal(
    <dialog
      ref={dialog}
      className="collection-card-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="collection-card-dialog-content">
        <button
          className="collection-card-dialog-close"
          type="button"
          onClick={onClose}
          aria-label={t('Close')}
        >
          ×
        </button>
        <PreviewGallery
          key={variant?.id || 'default'}
          images={previewImages}
          detailsUrl={detailsUrl}
          title={card.title}
        />
        <div className="collection-card-preview-details">
          <h2 id={titleId}>{t(result?.title || card.title)}</h2>
          <div className="download-list-action"><button type="button" onClick={() => addDownload(card.handle)} disabled={downloadList.includes(card.handle)}>{t(downloadList.includes(card.handle) ? 'Saved to download list' : 'Save images to download list')}</button> <Link to={localize('/downloads')}>{t('Images Download List')}</Link></div>
          {error ? (
            <p role="alert">
              {t('Quick View is unavailable.')}{' '}
              <Link to={detailsUrl} target="_blank" rel="noopener noreferrer">{t('View full details')}</Link>
            </p>
          ) : result ? (
            <PreviewPurchase
              product={result}
              variant={variant}
              onVariantChange={setVariantId}
              detailsUrl={detailsUrl}
              onClose={onClose}
            />
          ) : (
            <p role="status">{t('Loading...')}</p>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

function PreviewGallery({images, title, detailsUrl}) {
  const {t} = useLocale();
  const [index, setIndex] = useState(0);
  const active = images[index];
  return (
    <div className="collection-card-preview-gallery">
      <div className="collection-card-preview-thumbs">
        {images.length > 1 &&
          images.map((image, i) => (
            <button
              key={image.url}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              aria-label={`${t('Product image')} ${i + 1}`}
            >
              <Image data={image} aspectRatio="1/1" alt="" sizes="48px" />
            </button>
          ))}
      </div>
      <div className="collection-card-preview-main-image">
        {active && (
          <Image
            data={active}
            aspectRatio="1/1"
            alt={active.altText || title}
            sizes="(max-width: 760px) 80vw, 400px"
          />
        )}
        {images.length > 1 && (
          <div className="collection-card-preview-nav">
            <button
              type="button"
              aria-label={t('Previous image')}
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label={t('Next image')}
              disabled={index === images.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              ›
            </button>
          </div>
        )}
        <Link to={detailsUrl} target="_blank" rel="noopener noreferrer">{t('View full details')} ›</Link>
      </div>
    </div>
  );
}

function PreviewPurchase({product, variant, onVariantChange, detailsUrl, onClose}) {
  const {t, localize} = useLocale();
  const {open} = useAside();
  const checkout = useFetcher();
  const fetchers = useFetchers();
  const purchaseActions = [localize('/cart'), localize('/checkout')];
  const busy = checkout.state !== 'idle' || fetchers.some((fetcher) =>
    fetcher.state !== 'idle' && fetcher.formMethod?.toUpperCase() === 'POST' &&
    purchaseActions.includes(new URL(fetcher.formAction || '/', 'https://www.seineshop.com').pathname),
  );
  const variants = product.variants.nodes;
  const minimum = Number(stepBulkQuantity(0, variant?.quantityRule, 1));
  const maximum = Math.min(9999, variant?.quantityRule?.maximum ?? 9999);
  const increment = variant?.quantityRule?.increment ?? 1;
  const [quantity, setQuantity] = useState(minimum);
  const valid = validPurchaseQuantity(quantity, variant?.quantityRule);
  const total = valid && variant ? bulkPriceTotal([{variant, quantity}]) : null;
  const disabled = !variant?.availableForSale || !valid || busy;
  return (
    <>
      <div className="collection-card-preview-meta">
        {variant?.sku && (
          <span>
            {t('Item No.')}: {variant.sku}
          </span>
        )}
        {product.leadTime?.value && (
          <span>
            {t('Estimated Lead Time')}: {t(product.leadTime.value)}
          </span>
        )}
      </div>
      {variant?.price && (
        <div className="collection-card-preview-price">
          <Money data={bulkUnitPrice(variant, quantity)} />
        </div>
      )}
      {variants.length > 1 && (
        <fieldset className="collection-card-preview-options" disabled={busy}>
          <legend>{t('Options')}</legend>
          {variants.map((choice) => (
            <button
              type="button"
              key={choice.id}
              aria-pressed={choice.id === variant?.id}
              onClick={() => {
                if (busy) return;
                onVariantChange(choice.id);
                setQuantity(stepBulkQuantity(0, choice.quantityRule, 1));
              }}
            >
              {choice.image && (
                <Image
                  data={choice.image}
                  alt=""
                  aspectRatio="1/1"
                  sizes="36px"
                />
              )}
              {t(choice.title)}
              {!choice.availableForSale && ` · ${t('Sold out')}`}
            </button>
          ))}
          {product.variants.pageInfo.hasNextPage && (
            <Link to={detailsUrl} target="_blank" rel="noopener noreferrer">{t('View full details')}</Link>
          )}
        </fieldset>
      )}
      <div className="collection-card-preview-quantity">
        <button
          type="button"
          aria-label={t('Decrease quantity')}
          disabled={busy || !valid || Number(quantity) - increment < minimum}
          onClick={() => setQuantity(stepBulkQuantity(quantity, variant.quantityRule, -1))}
        >
          −
        </button>
        <input
          data-clarity-mask="true"
          type="number"
          inputMode="numeric"
          aria-label={t('Quantity')}
          min={minimum}
          max={maximum}
          step={increment}
          value={quantity}
          disabled={busy}
          onChange={(event) => setQuantity(event.currentTarget.value)}
        />
        <button
          type="button"
          aria-label={t('Increase quantity')}
          disabled={busy || !valid || Number(quantity) + increment > maximum}
          onClick={() => setQuantity(stepBulkQuantity(quantity, variant.quantityRule, 1))}
        >
          +
        </button>
      </div>
      {total && (
        <div className="collection-card-preview-total">
          {t('Total')}:{' '}
          <strong>
            <Money
              data={total}
            />
          </strong>
        </div>
      )}
      <div className="collection-card-preview-actions">
        <CheckoutForm fetcher={checkout}>
          <input type="hidden" name="merchandiseId" value={variant?.id || ''} />
          <input type="hidden" name="quantity" value={quantity} />
          <button
            className="collection-card-preview-buy"
            type="submit"
            disabled={disabled}
          >
            {t(checkout.state !== 'idle' ? 'Opening checkout…' : 'Buy now')}
          </button>
          {[...new Set(checkout.data?.errors?.map(({message}) => message))].map(
            (message) => (
              <p role="alert" key={message}>
                {t(message)}
              </p>
            ),
          )}
        </CheckoutForm>
        <AddToCartButton
          disabled={disabled || checkout.state !== 'idle'}
          lines={
            variant
              ? [
                  {
                    merchandiseId: variant.id,
                    quantity: Number(quantity),
                    selectedVariant: {
                      ...variant,
                      product: {handle: product.handle, title: product.title},
                    },
                  },
                ]
              : []
          }
          onSuccess={() => {
            onClose();
            open('cart');
          }}
        >
          {variant?.availableForSale ? 'Add to Cart' : 'Sold out'}
        </AddToCartButton>
      </div>
    </>
  );
}
