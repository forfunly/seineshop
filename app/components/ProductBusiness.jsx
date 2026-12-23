import {useEffect, useState} from 'react';
import {Money} from '@shopify/hydrogen';
import {useFetchers, useNavigation} from 'react-router';
import {ProductInquiryForm} from './ProductInquiryForm';
import {useLocale} from '~/lib/i18n';
import {useModalDialog} from '~/lib/use-modal-dialog';
import {SALES_EMAIL} from '~/lib/wholesale';
import {bulkPriceTiers} from '~/lib/bulk-buy';
import {descriptionQuoteTiers} from '~/lib/product-details';

export function SalesContact() {
  const {t} = useLocale();
  return <div role="complementary" className="pdp-sales-contact" aria-label={t('Your business contact')}>
    <span className="pdp-sales-avatar" aria-hidden="true">S</span><div><strong>{t('Talk to Steven')}</strong><p>{t('Bulk orders · OEM · ODM')}</p><a href={`mailto:${SALES_EMAIL}`}>{SALES_EMAIL}</a></div>
  </div>;
}

export function WholesaleTiers({quantity, setQuantity, variant, descriptionHtml, onRequest}) {
  const {t} = useLocale();
  const navigation = useNavigation();
  const fetchers = useFetchers();
  const busy = navigation.state !== 'idle' || fetchers.some((fetcher) => fetcher.state !== 'idle');
  const tiers = bulkPriceTiers(variant);
  const active = [...tiers].reverse().find((tier) => Number(quantity) >= tier.minimumQuantity);
  const quoteTiers = tiers.length === 1 ? descriptionQuoteTiers(descriptionHtml) : [];
  if (quoteTiers.length) return <QuotePriceTiers tiers={quoteTiers} busy={busy} onRequest={onRequest} quantity={quantity} setQuantity={setQuantity}/>;
  return <section className="pdp-wholesale" aria-label={t('Quantity options')}>
    <div className="pdp-quantity-tiers">{tiers.map((tier)=><button key={tier.minimumQuantity} type="button" disabled={busy} aria-pressed={active === tier} onClick={()=>setQuantity(String(tier.minimumQuantity))}>
      <span>{tier.minimumQuantity}+ {t('pieces')}</span><strong><Money data={tier.price}/></strong>
    </button>)}</div>
    <p>{t(tiers.length > 1 ? 'Unit price follows the quantity selected. Shipping and taxes are calculated at checkout.' : 'Online orders use the displayed unit price. Contact us for a separate bulk-order quote.')}</p>
  </section>;
}

/** Public customer prices only. Quote actions keep the selected SKU and cart quantity. */
export function QuotePriceTiers({tiers, busy, onRequest, quantity = '1', setQuantity}) {
  const {t, locale} = useLocale();
  const numbers = new Intl.NumberFormat(locale.code);
  const active = [...tiers].reverse().find((tier) => Number(quantity) >= tier.minimumQuantity);
  return <section className="pdp-wholesale pdp-quote-tiers" aria-label={t('Volume pricing')}>
    <div className="pdp-quote-tier-grid">{tiers.map((tier) => <button type="button" className="pdp-quote-tier" key={tier.minimumQuantity}
      aria-pressed={active === tier} disabled={busy || (tier.quoteOnly ? !onRequest : !setQuantity)}
      title={t(tier.quoteOnly ? 'Request a quote' : 'Online unit price')}
      onClick={(event) => tier.quoteOnly ? onRequest('Wholesale', event.currentTarget, tier.minimumQuantity) : setQuantity(String(tier.minimumQuantity))}>
      <span>{numbers.format(tier.minimumQuantity)} + {t('pieces')}</span>
      <strong>US${tier.price.amount}</strong>
    </button>)}</div>
    <p>{t('Prices shown in USD for one SKU. Bulk tiers require a quote and are not applied automatically at checkout.')}</p>
  </section>;
}

const steps = ['Share your requirements', 'Receive a quotation', 'Review a sample', 'Confirm your order', 'Production & quality review', 'Shipping & follow-up'];
export function BusinessInquiry({product, variant, quantity, request, onRequest}) {
  const {t} = useLocale();
  const [type, setType] = useState('Wholesale');
  const [preparedRequest, setPreparedRequest] = useState(null);
  const {dialogRef, triggerRef, closeButtonRef, openDialog, closeDialog} = useModalDialog({lightDismiss: true});
  useEffect(() => {
    // Wait for the form's prefill update to commit before showing the dialog.
    if (!request || preparedRequest !== request) return;
    if (['Wholesale', 'OEM', 'ODM'].includes(request.type)) setType(request.type);
    triggerRef.current = request.trigger;
    openDialog();
  }, [request, preparedRequest, openDialog, triggerRef]);
  return <section className="pdp-business" id="business-inquiry" aria-labelledby="business-heading">
    <div className="pdp-business-intro"><p className="pdp-eyebrow">SEINE SHOP BUSINESS</p><h2 id="business-heading">{t('Built around your business.')}</h2><p>{t('Ask about volume pricing, branded packaging, logo customization or a new product concept.')}</p><SalesContact/></div>
    <div className="pdp-business-details">
      <div className="pdp-business-modes" aria-label={t('Inquiry type')}>{['Wholesale','OEM','ODM'].map((mode)=><button type="button" key={mode} aria-pressed={type===mode} onClick={()=>setType(mode)}>{t(mode)}</button>)}</div>
      <h3>{t(type === 'Wholesale' ? 'A quote for your next order.' : type === 'OEM' ? 'Your brand. A considered finish.' : 'From concept to a product brief.')}</h3>
      <p>{t(type === 'Wholesale' ? 'Tell us the quantity, variants and delivery country. Steven will confirm the available price and fulfillment details.' : type === 'OEM' ? 'Discuss logo placement, packaging and labeling for this product. Availability depends on the model and quantity.' : 'Share your design, features and target market. We will review feasibility and the development requirements.')}</p>
      <ol className="pdp-business-steps">{steps.map((step,index)=><li key={step}><span>{String(index+1).padStart(2,'0')}</span>{t(step)}</li>)}</ol>
      <p className="pdp-business-note">{t('Customization availability, minimum order quantity, sample costs and lead times are confirmed by quotation.')}</p>
      <button ref={triggerRef} type="button" className="pdp-inquiry-button" onClick={(event)=>onRequest(type, event.currentTarget)}>{t('Request a quote')} ↗</button>
    </div>
    <dialog ref={dialogRef} className="pdp-inquiry-dialog" aria-labelledby="inquiry-title">
      <div className="pdp-inquiry-content"><div className="pdp-inquiry-heading"><h2 id="inquiry-title">{t('Request a quote')}</h2><button ref={closeButtonRef} type="button" aria-label={t('Close')} onClick={closeDialog}>×</button></div>
      <div className="inquiry-product-summary">
        {(variant?.image || product.images?.nodes?.[0]) && <img src={(variant?.image || product.images.nodes[0]).url} alt="" width="72" height="72"/>}
        <div><p>{t(product.title)}</p><p className="pdp-inquiry-sku">SKU: {variant?.sku || '—'} · {t(variant?.title)}</p>{variant?.price && <p>{t('Current unit price')}: <strong><Money as="span" data={variant.price}/></strong></p>}</div>
      </div>
      <ProductInquiryForm product={product} variant={variant} quantity={request?.quantity ?? quantity} type={request?.type || type} openRequest={request} onPrepared={setPreparedRequest} onCancel={closeDialog}/></div>
    </dialog>
  </section>;
}
