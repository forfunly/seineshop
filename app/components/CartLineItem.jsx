import {useLocale} from '~/lib/i18n';
import {CartForm, Image} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';
import {Link, useFetcher} from 'react-router';
import {useEffect, useId, useRef, useState} from 'react';
import {ProductPrice} from './ProductPrice';
import {useAside} from './Aside';

/**
 * A single line item in the cart. It displays the product image, title, price.
 * It also provides controls to update the quantity or remove the line item.
 * If the line is a parent line that has child components (like warranties or gift wrapping), they are
 * rendered nested below the parent line.
 * @param {{
 *   layout: CartLayout;
 *   line: CartLine;
 *   childrenMap: LineItemChildrenMap;
 * }}
 */
export function CartLineItem({layout, line, childrenMap}) {
  const {t, localize} = useLocale();
  const {id, merchandise} = line;
  const {product, image, selectedOptions} = merchandise;
  const lineItemUrl = useVariantUrl(product.handle, selectedOptions);
  const {close} = useAside();
  const lineItemChildren = childrenMap[id];
  const childrenLabelId = `cart-line-children-${id}`;
  return (
    <li key={id} className="cart-line">
      <div className="cart-line-inner">
        {image && (
          <Image
            alt={t(product.title)}
            aspectRatio="1/1"
            data={image}
            height={100}
            loading="lazy"
            width={100}
          />
        )}

        <div className="cart-line-content">
          {layout === 'page' ? (
            <>
              <Link className="cart-line-title--desktop" prefetch="intent" to={localize(lineItemUrl)} target="_blank" rel="noopener noreferrer">
                <p><strong>{t(product.title)}</strong></p>
              </Link>
              <Link className="cart-line-title--mobile" prefetch="intent" to={localize(lineItemUrl)}>
                <p><strong>{t(product.title)}</strong></p>
              </Link>
            </>
          ) : (
            <Link prefetch="intent" to={localize(lineItemUrl)} onClick={close}>
              <p><strong>{t(product.title)}</strong></p>
            </Link>
          )}
          <ProductPrice price={line?.cost?.totalAmount} />
          <ul>
            {selectedOptions.filter((option) => option.value !== 'Default Title').map((option) => (
              <li key={option.name}>
                <small>
                  {t(option.name)}: {t(option.value)}
                </small>
              </li>
            ))}
          </ul>
          <CartLineQuantity line={line} layout={layout} />
        </div>
      </div>

      {t(
        lineItemChildren ? (
          <div>
            <p id={childrenLabelId} className="sr-only">
              {t('Line items with')}
              {t(product.title)}
            </p>
            <ul
              aria-labelledby={childrenLabelId}
              className="cart-line-children"
            >
              {lineItemChildren.map((childLine) => (
                <CartLineItem
                  childrenMap={childrenMap}
                  key={childLine.id}
                  line={childLine}
                  layout={layout}
                />
              ))}
            </ul>
          </div>
        ) : null,
      )}
    </li>
  );
}

/**
 * Provides the controls to update the quantity of a line item in the cart.
 * These controls are disabled when the line item is new, and the server
 * hasn't yet responded that it was successfully added to the cart.
 * @param {{line: CartLine, layout: CartLayout}}
 */
export function CartLineQuantity({line, layout}) {
  const {t, localize} = useLocale();
  const fetcher = useFetcher({key: getUpdateKey([line?.id])});
  const inputId = useId();
  const [draft, setDraft] = useState(String(line?.quantity ?? ''));
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedQuantity, setConfirmedQuantity] = useState(line?.quantity);
  const pending = useRef(null);
  const confirmed = useRef(line?.quantity);
  const needsCheck = useRef(false);
  const rule = line?.merchandise?.quantityRule;
  const increment = rule?.increment || 1;
  const minimum = Math.ceil(Math.max(1, rule?.minimum ?? 1) / increment) * increment;
  const maximum = Math.min(9999, rule?.maximum ?? 9999);

  useEffect(() => {
    if (!pending.current && !needsCheck.current) {
      confirmed.current = line?.quantity;
      setConfirmedQuantity(line?.quantity);
      setDraft(String(line?.quantity ?? ''));
    }
  }, [line?.id, line?.quantity]);

  useEffect(() => {
    if (layout !== 'page' && fetcher.state === 'idle' &&
      (fetcher.data?.errors?.length || fetcher.data?.warnings?.length || fetcher.data?.uncertain)) {
      needsCheck.current = true;
      setFeedback('check');
    }
  }, [layout, fetcher.state, fetcher.data]);

  useEffect(() => {
    const request = pending.current;
    if (!request) return;
    if (fetcher.state !== 'idle') {
      request.observedBusy = true;
      return;
    }
    // Retained fetcher data is not the response to a newly submitted mutation.
    if (!request.observedBusy && fetcher.data === request.previousData) return;
    const response = fetcher.data;
    const remaining = [...(response?.cart?.lines?.nodes || [])];
    let updated;
    while (remaining.length) {
      const item = remaining.shift();
      if (item.id === line?.id) {
        updated = item;
        break;
      }
      remaining.push(...(item.lineComponents || []));
    }
    const success = !response?.errors?.length && !response?.warnings?.length &&
      !response?.uncertain && updated?.quantity === request.quantity;
    pending.current = null;
    setSubmitting(false);
    if (success) {
      confirmed.current = request.quantity;
      setConfirmedQuantity(request.quantity);
      setDraft(String(request.quantity));
      setFeedback('');
    } else {
      needsCheck.current = true;
      setFeedback('check');
    }
  }, [fetcher.state, fetcher.data, line?.id]);

  const busy = submitting || !!pending.current || fetcher.state !== 'idle';
  const disabled = !!line?.isOptimistic || busy || needsCheck.current;
  function update(value) {
    if (disabled || pending.current || needsCheck.current) return;
    const quantity = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(quantity) ||
      quantity < minimum || quantity > maximum || quantity % increment !== 0) {
      setFeedback('invalid');
      return;
    }
    if (quantity === confirmed.current) {
      setFeedback('');
      return;
    }
    const request = {quantity, previousData: fetcher.data, observedBusy: false};
    pending.current = request;
    const checkCart = () => {
      if (pending.current !== request) return;
      pending.current = null;
      setSubmitting(false);
      needsCheck.current = true;
      setFeedback('check');
    };
    setSubmitting(true);
    setFeedback('');
    setDraft(String(quantity));
    const form = new FormData();
    form.set(CartForm.INPUT_NAME, JSON.stringify({
      action: CartForm.ACTIONS.LinesUpdate,
      inputs: {lines: [{id: line.id, quantity}]},
    }));
    try {
      Promise.resolve(fetcher.submit(form, {method: 'post', action: localize('/cart')}))
        .catch(checkCart);
    } catch {
      checkCart();
    }
  }
  const feedbackContent = feedback && (
    <div id={`${inputId}-feedback`} className="cart-quantity-feedback" role="alert">
      {feedback === 'check' ? <>
        {t('We could not confirm your cart update. Check your cart before trying again.')}{' '}
        <a href={localize('/cart')}>{t('Check your cart')}</a>
      </> : t('Choose a whole quantity from 1 to 9999 that meets this option’s minimum, step and maximum.')}
    </div>
  );
  if (layout === 'page' && line && typeof line.quantity !== 'undefined') {
    const quantity = confirmedQuantity;
    return (
      <div className="cart-line-quantity">
        <div className="cart-quantity-stepper">
          <button type="button" aria-label={t('Decrease quantity')} name="decrease-quantity"
            disabled={disabled || quantity - increment < minimum}
            onClick={() => update(String(quantity - increment))}>−</button>
          <input data-clarity-mask="true" id={inputId} className="cart-quantity-input" type="number" inputMode="numeric"
            aria-label={t('Quantity')} min={minimum} max={maximum} step={increment}
            value={draft} disabled={disabled} aria-invalid={feedback === 'invalid' || undefined}
            aria-describedby={feedback ? `${inputId}-feedback` : undefined}
            onChange={(event) => setDraft(event.currentTarget.value)}
            onBlur={(event) => update(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                update(event.currentTarget.value);
              }
            }} />
          <button type="button" aria-label={t('Increase quantity')} name="increase-quantity"
            disabled={disabled || quantity + increment > maximum}
            onClick={() => update(String(quantity + increment))}>+</button>
        </div>
        <CartLineRemoveButton lineIds={[line.id]} disabled={disabled} />
        {busy && <span role="status">{t('Updating…')}</span>}
        {feedbackContent}
      </div>
    );
  }
  if (!line || typeof line?.quantity === 'undefined') return null;
  const {id: lineId, quantity} = line;
  const prevQuantity = Math.max(minimum, quantity - increment);
  const nextQuantity = quantity + increment;
  return (
    <div className="cart-line-quantity">
      <div className="cart-quantity-stepper">
      <CartLineUpdateButton
        lines={[
          {
            id: lineId,
            quantity: prevQuantity,
          },
        ]}
      >
        <button
          aria-label={t('Decrease quantity')}
          disabled={quantity - increment < minimum || disabled}
          name="decrease-quantity"
          value={prevQuantity}
        >
          <span>&#8722; </span>
        </button>
      </CartLineUpdateButton>
      <span className="cart-quantity-value" aria-label={t('Quantity')} aria-live="polite">{quantity}</span>
      <CartLineUpdateButton
        lines={[
          {
            id: lineId,
            quantity: nextQuantity,
          },
        ]}
      >
        <button
          aria-label={t('Increase quantity')}
          name="increase-quantity"
          value={nextQuantity}
          disabled={quantity + increment > maximum || disabled}
        >
          <span>&#43;</span>
        </button>
      </CartLineUpdateButton>
      </div>
      <CartLineRemoveButton lineIds={[lineId]} disabled={disabled} />
      {feedbackContent}
    </div>
  );
}

/**
 * A button that removes a line item from the cart. It is disabled
 * when the line item is new, and the server hasn't yet responded
 * that it was successfully added to the cart.
 * @param {{
 *   lineIds: string[];
 *   disabled: boolean;
 * }}
 */
function CartLineRemoveButton({lineIds, disabled}) {
  const {t, localize} = useLocale();
  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route={localize('/cart')}
      action={localize(CartForm.ACTIONS.LinesRemove)}
      inputs={{
        lineIds,
      }}
    >
      <button className="cart-remove" disabled={disabled} type="submit">
        {t('Remove')}
      </button>
    </CartForm>
  );
}

/**
 * @param {{
 *   children: React.ReactNode;
 *   lines: CartLineUpdateInput[];
 * }}
 */
function CartLineUpdateButton({children, lines}) {
  const {t, localize} = useLocale();
  const lineIds = lines.map((line) => line.id);
  return (
    <CartForm
      fetcherKey={getUpdateKey(lineIds)}
      route={localize('/cart')}
      action={localize(CartForm.ACTIONS.LinesUpdate)}
      inputs={{
        lines,
      }}
    >
      {t(children)}
    </CartForm>
  );
}

/**
 * Shares mutation state for controls affecting the same line. Complete-cart updates
 * additionally lock duplicate events while a request is pending; cancellation
 * is never treated as proof that Shopify rolled back a mutation.
 * @returns
 * @param {string[]} lineIds - line ids affected by the update
 */
function getUpdateKey(lineIds) {
  return [CartForm.ACTIONS.LinesUpdate, ...lineIds].join('-');
}

/** @typedef {OptimisticCartLine<CartApiQueryFragment>} CartLine */

/** @typedef {import('@shopify/hydrogen/storefront-api-types').CartLineUpdateInput} CartLineUpdateInput */
/** @typedef {import('~/components/CartMain').CartLayout} CartLayout */
/** @typedef {import('~/components/CartMain').LineItemChildrenMap} LineItemChildrenMap */
/** @typedef {import('@shopify/hydrogen').OptimisticCartLine} OptimisticCartLine */
/** @typedef {import('storefrontapi.generated').CartApiQueryFragment} CartApiQueryFragment */
/** @typedef {import('storefrontapi.generated').CartLineFragment} CartLineFragment */
