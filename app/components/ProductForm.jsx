import {catalogColorLabel} from '~/lib/catalog-labels';
import {Image, Money} from '@shopify/hydrogen';
import {validPurchaseQuantity} from '~/lib/wholesale';
import {bulkPriceTotal, bulkQuantityLimits, stepBulkQuantity} from '~/lib/bulk-buy';
import {useLocale} from '~/lib/i18n';
import {Link, useNavigate, useFetcher, useFetchers, useNavigation} from 'react-router';
import {useId} from 'react';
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
 *   optionImages?: Record<string, any>;
 *   selectedVariant: ProductFragment['selectedOrFirstAvailableVariant'];
 *   quantity: string;
 *   setQuantity: (quantity: string) => void;
 *   purchaseMode?: string;
 *   onRequest?: (mode: string, trigger: HTMLButtonElement) => void;
 * }}
 */
export function ProductForm({product, productOptions, selectedVariant, quantity, setQuantity, optionImages = {}, purchaseMode = 'Wholesale', onRequest}) {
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
  const bulkOption = productOptions.find((option) => option.optionValues.length > 1)?.name;
  return (
    <div className="product-form">
      {productOptions.map((option) => {
        // If there is only a single value in the option values, don't display the option
        if (option.optionValues.length === 1) return null;
        return (
          <div className="product-options" key={option.name}>
            <div className="product-options-heading"><h5>{t(option.name)} <span className="pdp-option-selected">{t(catalogColorLabel(option.optionValues.find((value) => value.selected)?.name))}</span></h5>{purchaseMode === 'Wholesale' && option.name === bulkOption && <ProductBulkBuy handle={product.handle} title={product.title} initialVariantId={selectedVariant?.id} initialImage={selectedVariant?.image} disabled={busy}/>}</div>
            <div className="product-options-grid">
              {option.optionValues.map((value) => {
                const {
                  name,
                  handle,
                  variantUriQuery,
                  selected,
                  available,
                  exists,
                  isDifferentProduct,
                  swatch,
                } = value;
                if (isDifferentProduct) {
                  // SEO
                  // When the variant is a combined listing child product
                  // that leads to a different url, we need to render it
                  // as an anchor tag
                  return (
                    <Link
                      className="product-options-item"
                      key={option.name + name}
                      aria-label={t(catalogColorLabel(name))}
                      prefetch="intent"
                      preventScrollReset
                      replace
                      to={localize(`/products/${handle}?${variantUriQuery}`)}
                      style={{
                        border: selected
                          ? '1px solid black'
                          : '1px solid transparent',
                        opacity: available ? 1 : 0.3,
                      }}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} variantImage={optionImages[`${option.name}:${name}`]} />
                    </Link>
                  );
                } else {
                  // SEO
                  // When the variant is an update to the search param,
                  // render it as a button with javascript navigating to
                  // the variant so that SEO bots do not index these as
                  // duplicated links
                  return (
                    <button
                      type="button"
                      className={`product-options-item${exists && !selected ? ' link' : ''}`}
                      key={option.name + name}
                      aria-label={t(catalogColorLabel(name))}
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
                          void navigate(`?${variantUriQuery}`, {
                            replace: true,
                            preventScrollReset: true,
                          });
                        }
                      }}
                    >
                      <ProductOptionSwatch swatch={swatch} name={name} variantImage={optionImages[`${option.name}:${name}`]} />
                    </button>
                  );
                }
              })}
            </div>
            <br />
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

/**
 * @param {{
 *   swatch?: Maybe<ProductOptionValueSwatch> | undefined;
 *   name: string;
 *   variantImage?: any;
 * }}
 */
function ProductOptionSwatch({swatch, name, variantImage}) {
  const {t} = useLocale();
  if (variantImage) return <span className="pdp-option-photo"><Image data={variantImage} alt="" aria-hidden="true" sizes="64px" loading="lazy" /><span>{t(catalogColorLabel(name))}</span></span>;
  const image = swatch?.image?.previewImage?.url;
  const color = swatch?.color;
  if (!image && !color) return <span className="pdp-option-text">{['Black', 'White'].includes(name) && <span className={`pdp-color-dot ${name.toLowerCase()}`} aria-hidden="true" />}{t(catalogColorLabel(name))}</span>;
  return (
    <div
      aria-label={t(catalogColorLabel(name))}
      className="product-option-label-swatch"
      style={{
        backgroundColor: color || 'transparent',
      }}
    >
      {!!image && <img src={image} alt={t(name)} width="20" height="20" />}
    </div>
  );
}

/** @typedef {import('@shopify/hydrogen').MappedProductOptions} MappedProductOptions */
/** @typedef {import('@shopify/hydrogen/storefront-api-types').Maybe} Maybe */
/** @typedef {import('@shopify/hydrogen/storefront-api-types').ProductOptionValueSwatch} ProductOptionValueSwatch */
/** @typedef {import('storefrontapi.generated').ProductFragment} ProductFragment */
