import {createContext, useContext, useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {useFetcher, useRouteLoaderData} from 'react-router';
import {CartForm, Image, Money} from '@shopify/hydrogen';
import {useLocale} from '~/lib/i18n';
import {useModalDialog} from '~/lib/use-modal-dialog';
import {bulkGalleryImages, bulkPriceTotal, bulkPriceTiers, bulkUnitPrice, stepBulkQuantity, bulkQuantityLimits, MAX_CART_LINES, validBulkQuantity} from '~/lib/bulk-buy';
import {useAside} from './Aside';
import {CartAnalyticsInput} from './CommerceAnalytics';

// An isolated host may supply a complete, validated connection. The storefront
// keeps its existing paginated request when no provider is mounted.
export const BulkProductLoader = createContext(null);

export function ProductBulkBuy({handle, title, disabled, triggerClassName = '', initialVariantId, initialImage}) {
  const loadProduct = useContext(BulkProductLoader);
  const {t, localize} = useLocale();
  const {open} = useAside();
  const cart = useFetcher();
  const rootCart = useRouteLoaderData('root')?.cart;
  const [savedCart, setSavedCart] = useState(null);
  useEffect(() => {
    let current = true;
    Promise.resolve(rootCart).then((value) => {if (current) setSavedCart(value);}, () => {if (current) setSavedCart(null);});
    return () => {current = false;};
  }, [rootCart]);
  const headingId = useId();
  const [portalTarget, setPortalTarget] = useState(null);
  useEffect(() => setPortalTarget(document.body), []);
  const {dialogRef, triggerRef, closeButtonRef, openDialog, closeDialog} = useModalDialog({enabled: Boolean(portalTarget)});
  const [active, setActive] = useState(false);
  const [variants, setVariants] = useState([]);
  const [images, setImages] = useState([]);
  const [leadTime, setLeadTime] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  const [previewedId, setPreviewedId] = useState(null);
  const [copyStatus, setCopyStatus] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [allQuantity, setAllQuantity] = useState('');
  const [quantities, setQuantities] = useState({});
  const [pageInfo, setPageInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const requestRef = useRef(null);
  const submitted = useRef(false);
  const busy = cart.state !== 'idle';

  async function loadPage(after = null) {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    const timer = setTimeout(() => {
      controller.abort();
      if (requestRef.current === controller) setLoadError(true);
    }, 15000);
    setLoading(true);
    setLoadError(false);
    try {
      const params = new URLSearchParams({handle});
      if (after) params.set('after', after);
      let product;
      if (loadProduct) {
        product = await loadProduct(handle, initialVariantId, controller.signal);
      } else {
        const response = await fetch(`${localize('/api/product-variants')}?${params}`, {signal: controller.signal});
        if (!response.ok) throw new Error('unavailable');
        ({product} = await response.json());
      }
      if (!Array.isArray(product?.variants?.nodes) || !product.variants.pageInfo ||
        (product.variants.pageInfo.hasNextPage && (!product.variants.pageInfo.endCursor || product.variants.pageInfo.endCursor === after))) throw new Error('invalid');
      if (controller.signal.aborted) return;
      setVariants((previous) => {
        const entries = new Map((after ? previous : []).map((variant) => [variant.id, variant]));
        for (const variant of product.variants.nodes) entries.set(variant.id, variant);
        return [...entries.values()];
      });
      setImages(product.images?.nodes || []);
      setLeadTime(product.leadTime?.value || null);
      if (!after) {
        const initial = product.variants.nodes.find((variant) => variant.id === initialVariantId && variant.availableForSale) || product.variants.nodes.find((variant) => variant.availableForSale);
        setFocusedId(initial?.id);
        if (initial) setQuantities({[initial.id]: stepBulkQuantity(0, initial.quantityRule, 1)});
      }
      setPageInfo(product.variants.pageInfo);
    } catch (error) {
      if (!controller.signal.aborted) setLoadError(loadProduct && error?.message ? error.message : true);
    } finally {
      clearTimeout(timer);
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (!submitted.current || cart.state !== 'idle' || !cart.data) return;
    submitted.current = false;
    setOutcome(cart.data);
    if (cart.data.cart && !cart.data.errors?.length && !cart.data.warnings?.length) {
      closeDialog();
      requestAnimationFrame(() => open('cart'));
    }
  }, [cart.state, cart.data, closeDialog, open]);

  useEffect(() => {if (active) closeButtonRef.current?.focus({preventScroll: true});}, [active, closeButtonRef]);

  const close = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setLoading(false);
    setActive(false);
  };
  const viewCart = () => {
    closeDialog();
    requestAnimationFrame(() => open('cart'));
  };
  const selected = variants.filter((variant) => variant.availableForSale && Number(quantities[variant.id]) > 0);
  const invalid = variants.some((variant) => variant.availableForSale && !validBulkQuantity(quantities[variant.id] ?? '0', variant.quantityRule));
  const lines = selected.map((variant) => ({
    merchandiseId: variant.id,
    quantity: Number(quantities[variant.id]),
    // Hydrogen's pending cart needs display data; the server strips this before writing.
    selectedVariant: {...variant, product: {handle, title}},
  }));
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const currency = variants[0]?.price.currencyCode;
  const sameCurrency = selected.every((variant) => variant.price.currencyCode === currency);
  const total = bulkPriceTotal(selected.map((variant) => ({variant, quantity: quantities[variant.id]})));
  const mustCheckCart = Boolean(outcome?.cart || outcome?.uncertain);
  const canSubmit = lines.length > 0 && lines.length <= MAX_CART_LINES && !invalid && sameCurrency && !busy && !loading && !mustCheckCart;

  const focused = variants.find((variant) => variant.id === focusedId) || variants[0];
  const gallery = (previewedId ? bulkGalleryImages(focused?.image, images, focused?.sku) : [focused?.image || initialImage].filter(Boolean)).slice(0, 6);
  const colorOptions = variants.length > 0 && variants.every((variant) => variant.selectedOptions?.length === 1 && /^(colou?r|farbe|カラー|色|颜色)$/i.test(variant.selectedOptions[0].name));
  const tiers = bulkPriceTiers(focused);
  const focusedPrice = focused && bulkUnitPrice(focused, quantities[focused.id]);
  const cartCounts = new Map();
  for (const line of savedCart?.lines?.nodes || []) cartCounts.set(line.merchandise?.id, (cartCounts.get(line.merchandise?.id) || 0) + line.quantity);
  const focusVariant = (variant) => {setFocusedId(variant.id); setPreviewedId(variant.id); if (focusedId !== variant.id) setImageIndex(0);};

  return <>
    <button type="button" ref={triggerRef} className={`pdp-bulk-entry ${triggerClassName}`.trim()} aria-haspopup="dialog" disabled={disabled || !portalTarget} onClick={() => {
      setVariants([]); setImages([]); setLeadTime(null); setFocusedId(null); setPreviewedId(null); setCopyStatus(null); setImageIndex(0); setAllQuantity(''); setQuantities({}); setPageInfo(null); setOutcome(null); setActive(true);
      openDialog();
      void loadPage();
    }}>{t('Bulk Buy')} <span aria-hidden="true">↗</span></button>
    {portalTarget && createPortal(<dialog ref={dialogRef} className="pdp-bulk-dialog" aria-labelledby={headingId} onClose={close}>
      {active && <>
        <button type="button" className="pdp-bulk-backdrop" tabIndex={-1} aria-label={t('Close')} onClick={closeDialog}/>
        <section className="pdp-bulk-panel">
        {gallery.length > 0 && <div className="pdp-bulk-gallery" aria-label={t('Product images')}>
          <div className="pdp-bulk-gallery-main">
            <Image key={gallery[imageIndex]?.url || gallery[0].url} data={gallery[imageIndex] || gallery[0]} alt={t(focused?.title || title)} width={500} height={500} sizes="(max-width: 760px) 240px, (max-width: 1239px) 293px, 500px" loading="eager"/>
            {gallery.length > 1 && <>
              <button type="button" aria-label={t('Previous image')} disabled={imageIndex === 0} onClick={() => setImageIndex((index) => index - 1)}>‹</button>
              <button type="button" aria-label={t('Next image')} disabled={imageIndex >= gallery.length - 1} onClick={() => setImageIndex((index) => index + 1)}>›</button>
              <span aria-live="polite">{imageIndex + 1} / {gallery.length}</span>
            </>}
          </div>
        </div>}
          <div className="pdp-bulk-heading">
            <div><h2 id={headingId}>{t(colorOptions ? 'Same Model in Different Color' : 'Same Model in Different Options')}</h2><p className="sr-only">{t('Choose quantities for multiple options')}</p></div>
            <button type="button" ref={closeButtonRef} aria-label={t('Close')} onClick={closeDialog}>×</button>
          </div>
          <p className="pdp-bulk-product">{title}{focused && focused.title !== 'Default Title' ? ` - ${t(focused.title)}` : ''}</p>
          {focused?.sku && <div className="pdp-bulk-sku"><span>{t('Item No.')}: <strong>{focused.sku}</strong></span><button type="button" aria-label={t('Copy item number')} title={t('Copy item number')} onClick={async () => {
            const sku = focused.sku;
            try {await navigator.clipboard.writeText(sku); setCopyStatus({sku, message: 'Copied'});}
            catch {setCopyStatus({sku, message: 'Could not copy'});}
          }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M8 4H4v12h4"/><rect x="8" y="8" width="12" height="12" rx="1"/></svg></button><small className="sr-only" role="status">{copyStatus?.sku === focused.sku ? t(copyStatus.message) : ''}</small>{leadTime && <span className="pdp-bulk-lead-time">{t('Estimated Lead Time')}: {t(leadTime)}</span>}</div>}
          {tiers.length > 0 && <div className="pdp-bulk-tiers" aria-label={`${t('Unit price')} — ${t(focused.title)}`}>{tiers.map((tier) => <div key={tier.minimumQuantity} className={focusedPrice === tier.price ? 'is-active' : ''}><span>{tier.minimumQuantity}+ {t('pieces')}</span><Money data={tier.price}/></div>)}</div>}
          <cart.Form method="post" action={localize('/cart')} onSubmit={(event) => {
            if (!canSubmit || submitted.current) {event.preventDefault(); return;}
            setOutcome(null);
            submitted.current = true;
          }}>
            <input type="hidden" name={CartForm.INPUT_NAME} value={JSON.stringify({action: CartForm.ACTIONS.LinesAdd, inputs: {lines}})}/>
            <CartAnalyticsInput />
            <div className="pdp-bulk-scroll">
            <fieldset disabled={busy || mustCheckCart} className="pdp-bulk-options">
              <legend className="sr-only">{t('Options and quantities')}</legend>
              <table className="pdp-bulk-table">
                <thead><tr><th>{t(colorOptions ? 'Color' : 'Options')}</th><th>{t('Price')}</th><th>{t('MOQ')}</th><th><div className="pdp-bulk-modify"><input data-clarity-mask="true" aria-label={t('Quantity for all loaded options')} type="text" inputMode="numeric" value={allQuantity} onChange={(event) => setAllQuantity(event.target.value)}/><button type="button" disabled={loading || !variants.some((variant) => variant.availableForSale) || variants.some((variant) => variant.availableForSale && !validBulkQuantity(allQuantity, variant.quantityRule))} onClick={() => setQuantities((previous) => ({...previous, ...Object.fromEntries(variants.filter((variant) => variant.availableForSale).map((variant) => [variant.id, allQuantity]))}))}>{t(pageInfo?.hasNextPage ? 'Modify loaded options' : 'Modify All')}</button></div></th><th>{t('Amount')}</th></tr></thead>
                <tbody>{variants.map((variant) => {
                  const quantity = quantities[variant.id] ?? '0';
                  const limits = bulkQuantityLimits(variant.quantityRule);
                  const valid = validBulkQuantity(quantity, variant.quantityRule);
                  const purchasable = variant.availableForSale && Number(stepBulkQuantity(0, variant.quantityRule, 1)) > 0;
                  const price = bulkUnitPrice(variant, quantity);
                  // A complete connection can appear under a stationary mouse.
                  // Keep the linked SKU visible until the pointer actually moves.
                  const hover = (event) => {
                    if (event.pointerType === 'mouse' && previewedId !== variant.id) focusVariant(variant);
                  };
                  return <tr className={`pdp-bulk-row ${focused?.id === variant.id && previewedId ? 'is-selected' : ''}`} key={variant.id}
                    onPointerEnter={loadProduct ? undefined : hover}
                    onPointerMove={loadProduct ? hover : undefined}>
                    <td><button type="button" className="pdp-bulk-variant" aria-pressed={focused?.id === variant.id} onClick={() => focusVariant(variant)}>
                      {variant.image && <Image data={variant.image} alt="" width={32} height={32} sizes="32px" loading="lazy"/>}
                      <span><strong>{t(variant.title)}</strong>{variant.sku && <small className="sr-only">SKU: {variant.sku}</small>}{!variant.availableForSale && <small>{t('Sold out')}</small>}</span>
                    </button></td>
                    <td><Money data={price}/></td>
                    <td>{limits.minimum}</td>
                    <td><div className="pdp-bulk-quantity">
                      <button type="button" aria-label={`${t('Decrease quantity')} — ${t(variant.title)}`} disabled={!purchasable || Number(quantity) <= 0} onClick={() => {focusVariant(variant); setQuantities((previous) => ({...previous, [variant.id]: stepBulkQuantity(previous[variant.id], variant.quantityRule, -1)}));}}>−</button>
                      <input data-clarity-mask="true" aria-label={`${t('Quantity')} — ${t(variant.title)}${variant.sku ? ` (${variant.sku})` : ''}`} aria-invalid={!valid} type="number" min="0" max={limits.maximum} step={limits.increment} inputMode="numeric" value={quantity} disabled={!purchasable} onFocus={() => focusVariant(variant)} onChange={(event) => setQuantities((previous) => ({...previous, [variant.id]: event.target.value}))}/>
                      <button type="button" aria-label={`${t('Increase quantity')} — ${t(variant.title)}`} disabled={!purchasable || Number(quantity) >= Math.floor(limits.maximum / limits.increment) * limits.increment} onClick={() => {focusVariant(variant); setQuantities((previous) => ({...previous, [variant.id]: stepBulkQuantity(previous[variant.id], variant.quantityRule, 1)}));}}>+</button>
                    </div>{cartCounts.has(variant.id) && <small className="pdp-bulk-cart-count">{t('In cart')}: {cartCounts.get(variant.id)}</small>}{(limits.minimum > 1 || limits.increment > 1 || limits.maximum < 9999) && <small className="pdp-bulk-rule">{t('Min / Step / Max')}: {limits.minimum} / {limits.increment} / {limits.maximum}</small>}</td>
                    <td><Money data={valid && variant.availableForSale ? bulkPriceTotal([{variant, quantity}]) : {...price, amount: '0'}}/></td>
                  </tr>;
                })}</tbody>
              </table>
            </fieldset>
          {loading && <p role="status">{t('Loading options…')}</p>}
          {loadError && <div role="alert"><p>{typeof loadError === 'string' ? loadError : t('Options could not be loaded. Your quantities have been kept.')}</p><button className="pdp-bulk-secondary" type="button" disabled={loading || busy} onClick={() => loadPage(pageInfo?.endCursor)}>{t('Try again')}</button></div>}
          {!loading && !loadError && pageInfo?.hasNextPage && <button className="pdp-bulk-secondary" type="button" disabled={busy || mustCheckCart} onClick={() => loadPage(pageInfo.endCursor)}>{t('Load more options')}</button>}
          {!loading && !loadError && pageInfo && !variants.length && <p role="status">{t('No options available.')}</p>}
          {invalid && <p role="alert">{t('Choose zero or a whole quantity that meets each option’s minimum, step and maximum.')}</p>}
          {lines.length > MAX_CART_LINES && <p role="alert">{t('Choose up to 250 different options per purchase.')}</p>}
          {outcome?.errors?.length > 0 && <div role="alert">{[...new Set(outcome.errors.map((error) => error.message))].map((message) => <p key={String(message)}>{t(message)}</p>)}</div>}
          {outcome?.warnings?.length > 0 && <div role="status">{[...new Set(outcome.warnings.map((warning) => warning.message))].map((message) => <p key={String(message)}>{t(message)}</p>)}</div>}
          {mustCheckCart && <p role="status">{t('Review your cart before adding these items again. Shopify may have adjusted quantities or availability.')}</p>}
          <p className="pdp-bulk-note">{t('Current unit prices apply. Shipping, taxes and any discounts are confirmed in your cart and at checkout.')}</p>
            </div>
          <div className="pdp-bulk-footer">
            <div aria-live="polite"><span>{t('Qty')}: <strong>{totalQuantity}</strong></span><span>{t('Total price')}: <strong>{currency && !invalid && sameCurrency && (total || !selected.length) ? <Money data={total || {amount: '0', currencyCode: currency}}/> : '—'}</strong></span></div>
            <div className="pdp-bulk-actions">{mustCheckCart && <button type="button" className="pdp-bulk-secondary" onClick={viewCart}>{t('View cart')}</button>}<button className="pdp-bulk-add" type="submit" disabled={!canSubmit}>{t(busy ? 'Adding…' : 'Add to Cart')}</button></div>
          </div>
        </cart.Form>
        </section>
      </>}
    </dialog>, portalTarget)}
  </>;
}
