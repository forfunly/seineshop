import {catalogColorLabel} from '~/lib/catalog-labels';
import {Image, Money} from '@shopify/hydrogen';
import {validPurchaseQuantity} from '~/lib/wholesale';
import {bulkPriceTotal, bulkQuantityLimits, stepBulkQuantity} from '~/lib/bulk-buy';
import {useLocale} from '~/lib/i18n';
import {Link, useNavigate, useFetcher, useFetchers, useNavigation} from 'react-router';
import {useEffect, useId, useRef, useState} from 'react';
import {AddToCartButton} from './AddToCartButton';
import {useAside} from './Aside';
import {ProductModeRequest} from './ProductPurchaseModes';
import {ProductBulkBuy} from './ProductBulkBuy';
import {ProductShippingOptions} from './ProductShippingOptions';
import {CheckoutForm} from './CheckoutForm';

/**
 * @param {{
 *   productOptions: MappedProductOptions[];
 *   product: ProductFragment;
 *   variantPaths?: Record<string, string> | null;
 *   selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
 *   quantity: string;
 *   setQuantity: (quantity: string) => void;
 *   purchaseMode?: string;
 *   onRequest?: (mode: string, trigger: HTMLButtonElement) => void;
 * }}
 */
export function ProductForm({product, variantPaths, productOptions, selectedVariant, quantity, setQuantity, purchaseMode = 'Wholesale', onRequest}) {
  const {t, localize} = useLocale();
  const navigate = useNavigate();
  const {open} = useAside();
  const checkout = useFetcher();
  const checkoutErrors = [...new Set((checkout.data?.errors || []).map(({message}) => String(message)))];
  const fetchers = useFetchers();
  const navigation = useNavigation();
  const quantityId = useId();
  const rule = selectedVariant?.quantityRule;
  const limits = bulkQuantityLimits(rule);
  const firstQuantity = Math.ceil(limits.minimum / limits.increment) * limits.increment;
  const lastQuantity = Math.floor(limits.maximum / limits.increment) * limits.increment;
  const validQuantity = validPurchaseQuantity(quantity, rule);
  const total = validQuantity && selectedVariant ? bulkPriceTotal([{variant: selectedVariant, quantity}]) : null;
  const busy = navigation.state !== 'idle' || fetchers.some((fetcher) => fetcher.state !== 'idle');
  const unavailable = !selectedVariant?.availableForSale || !validQuantity || busy;
  const orderedOptions = [...productOptions].sort((a, b) => Number(b.name === 'Model') - Number(a.name === 'Model'));
  const bulkOption = orderedOptions.find((option) => option.optionValues.length > 1)?.name;
  return (
    <div className="product-form">
      {orderedOptions.map((option) => {
        // Always show the compatible model, including products with one model.
        if (option.optionValues.length === 1 && option.name !== 'Model') return null;
        const isColor = /^(color|colour)$/i.test(option.name);
        const isModel = option.name === 'Model';
        const appleOnly = isModel && option.optionValues.every((value) => /^iPhone\b/.test(value.name));
        const OptionGrid = isModel ? ModelOptionGrid : 'div';
        return (
          <div className={`product-options${isColor ? ' pdp-color-options' : ''}${isModel ? ' pdp-model-options' : ''}`} key={option.name}>
            <div className="product-options-heading"><h5>{t(isModel ? 'select model:' : isColor ? 'Same Model in Different Color' : option.name)}{isColor && <span className="sr-only"> {t(catalogColorLabel(option.optionValues.find((value) => value.selected)?.name))}</span>}</h5>
              {appleOnly && <select data-clarity-mask="true" aria-label={t('Compatible brand')} defaultValue="Apple"><option value="Apple">Apple</option></select>}
              {purchaseMode === 'Wholesale' && (isColor || option.name === bulkOption) && <ProductBulkBuy handle={product.handle} title={product.title} initialVariantId={selectedVariant?.id} initialImage={selectedVariant?.image} disabled={busy}/>}
            </div>
            <OptionGrid className="product-options-grid">
              {option.optionValues.map((value) => {
                const {
                  name,
                  handle,
                  variantUriQuery,
                  selected,
                  available,
                  exists,
                  isDifferentProduct,
                } = value;
                const optionImage = isColor ? product.options?.find((item) => item.name === option.name)?.optionValues.find((item) => item.name === name)?.firstSelectableVariant?.image : null;
                const label = optionImage ? <Image data={optionImage} alt="" width={40} height={40} sizes="40px" loading="lazy"/> : <span className="pdp-option-text">{t(catalogColorLabel(name))}</span>;
                const variantPath = variantPaths?.[value.variant?.id];
                if (isDifferentProduct || (variantPath && exists && !selected && !busy)) {
                  // Use a real link for variants with a registered permalink.
                  return (
                    <Link
                      className="product-options-item"
                      key={option.name + name}
                      aria-label={t(catalogColorLabel(name))}
                      title={t(catalogColorLabel(name))}
                      prefetch="intent"
                      preventScrollReset
                      replace
                      to={localize(variantPath || `/products/${handle}?${variantUriQuery}`)}
                      style={{
                        border: selected
                          ? '1px solid black'
                          : '1px solid transparent',
                        opacity: available ? 1 : 0.3,
                      }}
                    >
                      {label}
                    </Link>
                  );
                } else {
                  const target = `/products/${product.handle}?${variantUriQuery}`;
                  return (
                    <button
                      type="button"
                      className={`product-options-item${exists && !selected ? ' link' : ''}`}
                      key={option.name + name}
                      aria-label={t(catalogColorLabel(name))}
                      title={t(catalogColorLabel(name))}
                      style={{
                        border: selected
                          ? '1px solid black'
                          : '1px solid transparent',
                        opacity: available ? 1 : 0.3,
                      }}
                      disabled={!exists || busy}
                      aria-pressed={selected}
                      onClick={() => {
                        if (!selected) {
                          void navigate(localize(target), {
                            replace: true,
                            preventScrollReset: true,
                          });
                        }
                      }}
                    >
                      {label}
                    </button>
                  );
                }
              })}
            </OptionGrid>
          </div>
        );
      })}
      {purchaseMode === 'Wholesale' ? <><div className="pdp-quantity-row">
        <label htmlFor={quantityId}>{t('Quantity')}</label>
        <div className="pdp-quantity">
          <button type="button" aria-label={t('Decrease quantity')} disabled={busy || Number(quantity) <= firstQuantity} onClick={() => setQuantity(String(Math.max(firstQuantity, Number(stepBulkQuantity(quantity, rule, -1)))))}>−</button>
          <input data-clarity-mask="true" id={quantityId} type="number" min={firstQuantity} max={lastQuantity} step={limits.increment} inputMode="numeric" value={quantity} disabled={busy} onChange={(event) => setQuantity(event.target.value)} />
          <button type="button" aria-label={t('Increase quantity')} disabled={busy || Number(quantity) >= lastQuantity} onClick={() => setQuantity(stepBulkQuantity(quantity, rule, 1))}>+</button>
        </div>
      </div>
      {(limits.minimum > 1 || limits.increment > 1 || limits.maximum < 9999) && <p>{t('Min / Step / Max')}: {limits.minimum} / {limits.increment} / {limits.maximum}</p>}
      {!validQuantity && <p role="alert">{t('Choose a whole quantity that meets the minimum, step and maximum.')}</p>}
      {total && <div className="pdp-order-total"><span>{t('Total at current unit price')}</span><strong><Money data={total} /></strong></div>}
      <div className="pdp-purchase-actions">
        <AddToCartButton
          disabled={unavailable}
          onClick={() => open('cart')}
          lines={selectedVariant ? [{merchandiseId: selectedVariant.id, quantity: Number(quantity), selectedVariant}] : []}
        >
          {t(selectedVariant?.availableForSale ? 'Add to cart' : 'Sold out')}
        </AddToCartButton>
        <CheckoutForm fetcher={checkout}>
          <input type="hidden" name="merchandiseId" value={selectedVariant?.id || ''} />
          <input type="hidden" name="quantity" value={quantity} />
          <button className="pdp-buy-now" type="submit" disabled={unavailable}>
            {t(checkout.state !== 'idle' ? 'Opening checkout…' : 'Buy now')}
          </button>
          {checkoutErrors.length > 0 && <div className="pdp-purchase-error" role="alert">{checkoutErrors.map((message) => <p key={String(message)}>{t(message)}</p>)}</div>}
        </CheckoutForm>
      </div>
      <p className="pdp-checkout-note">{t('Secure checkout by Shopify. Shipping and taxes calculated at checkout.')}</p>
      <ProductShippingOptions key={selectedVariant?.id} variant={selectedVariant} quantity={quantity} disabled={unavailable}/>
      </> : <ProductModeRequest mode={purchaseMode} onRequest={onRequest} variant={selectedVariant} busy={busy} handle={product.handle}/>}
    </div>
  );
}

/** Match a compact model list while keeping every option reachable. */
function ModelOptionGrid({children, className}) {
  const {t} = useLocale();
  const id = useId();
  const grid = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const element = grid.current;
    if (!element) return;
    const measure = () => setOverflowing(element.scrollHeight > 116);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = grid.current;
    const selected = element?.querySelector('[aria-pressed="true"]');
    if (selected && selected.getBoundingClientRect().bottom - element.getBoundingClientRect().top > 84) setExpanded(true);
  }, [children]);
  return <div className={`pdp-model-list${expanded ? ' is-expanded' : ''}${overflowing ? ' has-overflow' : ''}`}>
    <div id={id} className="pdp-model-clip" onFocusCapture={(event) => {
      const clip = event.currentTarget.getBoundingClientRect();
      if (event.target.getBoundingClientRect().bottom > clip.bottom - 32) setExpanded(true);
    }}><div ref={grid} className={className}>{children}</div></div>
    {overflowing && <button type="button" className="pdp-model-more" aria-controls={id} aria-expanded={expanded} aria-label={t(expanded ? 'Show fewer models' : 'Show all models')} onClick={() => setExpanded(!expanded)}><span aria-hidden="true">{expanded ? '⌃' : '⌄'}</span></button>}
  </div>;
}

/** @typedef {import('@shopify/hydrogen').MappedProductOptions} MappedProductOptions */
/** @typedef {import('storefrontapi.generated').ProductFragment} ProductFragment */
