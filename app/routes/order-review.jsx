import {useEffect, useState} from 'react';
import {data, redirectDocument, useFetcher, useLoaderData, Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useLocale} from '~/lib/i18n';
import {localeFromPath} from '~/lib/locale';
import {reviewWeights, totalReviewWeights, PACKAGING_KEY, REVIEW_ERROR} from '~/lib/order-review';
import {CheckoutForm} from '~/components/CheckoutForm';
import {createSavedCartCheckout} from '~/lib/checkout.server';
import {reviewCart, saveOrderReview, addReviewItems} from '~/lib/order-review.server';
import {createCheckoutDiagnostic} from '~/lib/checkout-diagnostics.server';

const privateHeaders = {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow'};
export const headers = () => privateHeaders;
export const meta = () => [{title: 'Order info | Seine Shop'}, {name: 'robots', content: 'noindex,nofollow'}];
export async function loader({request, context}) {
  const purchase = new URL(request.url).searchParams.get('purchase') || '';
  const diagnostic = createCheckoutDiagnostic(request, null, 'review-load');
  try {
    diagnostic.step('review_load');
    const cart = await reviewCart(context, purchase)?.get({numCartLines: 250});
    if (cart?.errors?.length) throw new Error('Cart unavailable');
    return data({cart: cart ? {lines: cart.lines, cost: cart.cost, totalQuantity: cart.totalQuantity, note: cart.note, attributes: (cart.attributes || []).filter(({key}) => key === PACKAGING_KEY)} : null, purchase}, {headers: privateHeaders});
  } catch (error) {
    diagnostic.failure(error);
    return data({cart: null, purchase, unavailable: true, diagnosticId: diagnostic.id}, {status: 503, headers: {...privateHeaders, ...diagnostic.headers}});
  }
}
export async function action({request, context}) {
  let diagnostic = createCheckoutDiagnostic(request, null, 'review');
  const headers = () => ({...privateHeaders, ...diagnostic.headers});
  const failure = (status, result = {errors: [{message: REVIEW_ERROR}]}) => {
    diagnostic.record('response_failed');
    return data({...result, diagnosticId: diagnostic.id}, {status, headers: headers()});
  };
  try {
    if (request.headers.get('Origin') !== new URL(request.url).origin) {
      diagnostic.step('origin_check'); diagnostic.failure();
      return failure(403);
    }
    const form = await request.formData();
    const intent = ['bulk', 'save'].find((value) => form.getAll('intent').includes(value)) || 'review';
    diagnostic = createCheckoutDiagnostic(request, form, intent);
    diagnostic.record('received');
    diagnostic.step('review_cart_bind');
    const purchase = new URL(request.url).searchParams.get('purchase') || '';
    const cart = reviewCart(context, purchase);
    const saved = cart ? await saveOrderReview(form, cart, diagnostic) : {errors: [{message: REVIEW_ERROR}]};
    if (saved.errors.length) return failure(422, {errors: saved.errors});
    if (intent === 'bulk') {
      const result = await addReviewItems(form, cart, context.storefront, diagnostic);
      if (result.errors) return failure(422, result);
      diagnostic.record('saved');
      return data(result, {headers: headers()});
    }
    if (intent === 'save') {
      diagnostic.record('saved');
      return data({saved: true}, {headers: headers()});
    }
    const result = await createSavedCartCheckout(form, cart, context.env, context.customerAccount, diagnostic);
    if (!result.checkoutUrl) return failure(422, result);
    diagnostic.step('hosted_redirect');
    const url = new URL(result.checkoutUrl);
    url.searchParams.set('locale', localeFromPath(new URL(request.url).pathname).code);
    diagnostic.record('redirect_prepared');
    return redirectDocument(url.href, {status: 303, headers: headers()});
  } catch (error) {
    diagnostic.failure(error);
    return failure(503);
  }
}

export default function OrderReview() {
  const {cart, purchase, unavailable, diagnosticId} = useLoaderData();
  const {t, localize} = useLocale();
  const fetcher = useFetcher();
  const [bulkOpen, setBulkOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (fetcher.state === 'idle' && fetcher.data?.saved) setDirty(false);
  }, [fetcher.state, fetcher.data]);
  const lines = cart?.lines?.nodes || [];
  const weights = totalReviewWeights(lines);
  const actionUrl = localize('/order-review') + (purchase ? `?purchase=${encodeURIComponent(purchase)}` : '');
  return <div className="order-review" data-clarity-mask="true">
    <nav aria-label={t('Checkout progress')}><ol className="order-review-steps">{['Order info', 'Address', 'Payment', 'Complete'].map((step, i) => <li key={step} aria-current={i === 0 ? 'step' : undefined}><span>{i + 1}</span>{t(step)}</li>)}</ol></nav>
    <header className="order-review-heading"><div><h1>{t('Order info')}</h1><p>{t('Review your items before choosing delivery and payment.')}</p></div><Link to={localize('/cart')}>{t('Manage Cart')}</Link></header>
    {!lines.length ? <section className="order-review-panel"><h2>{t(unavailable ? REVIEW_ERROR : 'Your cart is empty')}</h2><Link to={localize('/cart')}>{t('View cart')}</Link>{diagnosticId && <p>{t('Diagnostic ID')}: <code>{diagnosticId}</code></p>}</section> :
      <CheckoutForm fetcher={fetcher} intent="review" action={actionUrl} onChange={() => setDirty(true)}>
        <div className="order-review-layout"><div>
          <section className="order-review-panel"><div className="order-review-section-heading"><h2>{t('Shopping Cart')}</h2><span>{lines.length} {t('Items')} · {cart.totalQuantity} {t('Pieces')}</span></div>
            <div className="order-review-tools"><label>{t('Item No. or Title')}<input data-clarity-mask="true" type="search" onKeyDown={(event) => {if (event.key === 'Enter') event.preventDefault();}} value={filter} onChange={(event) => setFilter(event.target.value)}/></label><a href="#order-bulk" onClick={() => setBulkOpen(true)}>{t('Bulk Buy')}</a><a href="#order-bulk" onClick={() => setBulkOpen(true)}>{t('Add Items Info')}</a></div>
            <div className="order-review-table"><table><thead><tr>{['Product Name', 'Gross(kg)', 'Volume(kg)', 'Price', 'Quantity', 'Amount'].map((label) => <th key={label} scope="col">{t(label)}</th>)}</tr></thead><tbody>{lines.map((line) => <tr key={line.id} hidden={!!filter && !`${line.merchandise.sku} ${line.merchandise.product.title}`.toLowerCase().includes(filter.toLowerCase())}>
              <td><div className="order-review-product">{line.merchandise.image && <Image data={line.merchandise.image} width={72} height={72}/>}<div><Link to={localize(`/products/${line.merchandise.product.handle}`)}>{line.merchandise.product.title}</Link><p>SKU: {line.merchandise.sku || '—'}</p><p>MOQ: {line.merchandise.quantityRule?.minimum || 1}</p>{line.merchandise.selectedOptions?.filter(({value}) => value !== 'Default Title').map(({name, value}) => <p key={name}>{name}: {value}</p>)}</div></div></td>
              <td>{reviewWeights(line.merchandise).gross ?? '—'}</td><td>{reviewWeights(line.merchandise).volume ?? '—'}</td><td><Money data={line.cost.amountPerQuantity}/></td><td><label><span className="sr-only">{t('Quantity')} — {line.merchandise.product.title}</span><input data-clarity-mask="true" type="number" required name={`quantity:${line.id}`} defaultValue={line.quantity} min={line.merchandise.quantityRule?.minimum || 1} max={Math.min(9999, line.merchandise.quantityRule?.maximum || 9999)} step={line.merchandise.quantityRule?.increment || 1}/></label></td><td><Money data={line.cost.totalAmount}/></td>
            </tr>)}</tbody></table></div>
            <details open={bulkOpen} onToggle={(event) => setBulkOpen(event.currentTarget.open)} id="order-bulk" className="order-review-bulk"><summary>{t('Add Items Info')}</summary><label htmlFor="order-items">{t('Enter one SKU and quantity per line, separated by a comma. Up to 20 items.')}</label><textarea data-clarity-mask="true" id="order-items" name="items" rows={4} maxLength={2000} placeholder="6601161776A, 2"/><button type="submit" name="intent" value="bulk" className="order-review-save">{t('Add items')}</button></details>
            <Link to={localize('/search')}>{t('Browse more items')}</Link>
          </section>
          <section className="order-review-panel"><h2><label htmlFor="order-note">{t('Add Remarks to the Order')}</label></h2><textarea data-clarity-mask="true" id="order-note" name="note" rows={5} maxLength={2000} defaultValue={cart.note || ''}/>
            <label className="order-review-checkbox"><input data-clarity-mask="true" type="checkbox" name="removeLogo" value="yes" defaultChecked={!!cart.attributes?.find(({key, value}) => key === PACKAGING_KEY && value)}/><span>{t('Remove the Seine Shop logo from the package')}</span></label><p className="order-review-muted">{t('Packaging requests are subject to confirmation.')}</p>
          </section>
        </div><aside className="order-review-panel order-review-summary"><h2>{t('Order summary')}</h2><dl><div><dt>{t('Subtotal')}</dt><dd><Money data={cart.cost.subtotalAmount}/></dd></div><div><dt>{t('Estimated total')}</dt><dd><Money data={cart.cost.totalAmount}/></dd></div><div><dt>{t('Gross weight / Volume weight')}</dt><dd>{weights.map((weight) => weight === null ? t('Not provided') : `${weight} kg`).join(' / ')}</dd></div></dl><p>{t('Shipping and taxes calculated at checkout.')}</p><p>{t('Choose your shipping method in the next step.')}</p>
          <button type="submit" className="cart-checkout" disabled={cart.lines.pageInfo?.hasNextPage}>{t(fetcher.state !== 'idle' ? 'Saving…' : 'Proceed to Checkout')}</button>
          <button type="submit" name="intent" value="save" className="order-review-save">{t('Save order information')}</button>
          {dirty && <p role="status">{t('Save your changes to update the order summary.')}</p>}
          <p className="cart-checkout-note">{t('Secure checkout by Shopify')}</p>
          {fetcher.data?.errors?.length > 0 && <p role="alert">{fetcher.data.errors.map(({message}) => t(message)).join(' ')}</p>}
          {!dirty && fetcher.data?.saved && fetcher.state === 'idle' && <p role="status">{t('Order information saved.')}</p>}
          {cart.lines.pageInfo?.hasNextPage && <p role="alert">{t('Please review a smaller cart before checkout.')}</p>}
        </aside></div>
      </CheckoutForm>}
  </div>;
}
