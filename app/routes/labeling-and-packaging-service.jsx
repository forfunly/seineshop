import {useState} from 'react';
import {Link} from 'react-router';
import {Contact} from './help.$handle';
import {useLocale} from '~/lib/i18n';
import {wholesaleContactPath, wholesaleInquiryTopic} from '~/lib/contact';
import {useModalDialog} from '~/lib/use-modal-dialog';
import stylesheet from '~/styles/packaging-service.css?url';

const title = 'Packaging & Labelling';
const description = 'Discuss branded packaging samples, production or customer-specified label printing and application.';
const packagingSteps = [
  ['Share Your Requirements', 'Share the product, quantity, packaging concept and brand artwork you want us to review.'],
  ['Receive Your Quote', 'Confirm the packaging specification, sample requirements, price and timing with our team.'],
  ['Review & Confirm', 'Review the proposed artwork or sample and confirm the agreed production requirements.'],
  ['Arrange Production', 'We can coordinate branded packaging production with the factory against the agreed requirements.'],
];
const labellingSteps = [
  ['Share Your Requirements', 'Provide the final label content, dimensions, quantity and intended placement for each product.'],
  ['Receive Your Quote', 'Confirm printing, application requirements, price and timing for your request.'],
  ['Review & Confirm', 'Check the label proof and placement instructions before confirming the work.'],
  ['Arrange Labelling', 'We can arrange for the warehouse or supplier to print and apply the agreed customer labels.'],
];
const questions = [
  ['What is the minimum order quantity for custom packaging?', 'Quantity requirements are confirmed for each packaging request. Share your expected quantity so our team can check the options.'],
  ['Do you offer samples for custom packaging?', 'We can arrange branded packaging samples. Sample specifications, charges and timing are confirmed individually before proceeding.'],
  ['Can I customize the packaging design?', 'Share your brand artwork and packaging requirements. Our team can contact the factory to discuss a suitable sample and production specification.'],
  ['How long does custom packaging take?', 'Sample and production timing depend on the agreed requirements. Contact us for confirmation rather than relying on a standard lead time.'],
];
export const links = () => [{rel: 'stylesheet', href: stylesheet}];
export const loader = () => ({page: {title, description}});

function ServiceSketch({label = false}) {
  return <svg viewBox="0 0 360 240" aria-hidden="true" focusable="false" className="packaging-sketch">
    {label ? <><rect x="55" y="35" width="250" height="170" rx="16" /><path d="M85 80h100m-100 24h150m-150 24h75m25 35h75" /><path d="M85 150v30m9-30v30m13-30v30m7-30v30m17-30v30m8-30v30m11-30v30" /></> : <><path d="M65 80 180 30l115 50v110l-115 35-115-35Z" /><path d="m65 80 115 40 115-40M180 120v105M126 53l112 45" /><rect x="92" y="115" width="57" height="45" rx="5" /><path d="m103 130 34 11m-34 0 26 9" /></>}
  </svg>;
}

export default function PackagingService() {
  const {t, localize} = useLocale();
  const [mode, setMode] = useState('packaging');
  const [formReady, setFormReady] = useState(false);
  const {dialogRef, triggerRef, closeButtonRef, openDialog, closeDialog} = useModalDialog({lightDismiss: true});
  const openInquiry = (event) => {
    triggerRef.current = event.currentTarget;
    setFormReady(true);
    openDialog();
  };
  const onPackagingToggle = (event) => {
    const current = event.currentTarget;
    if (!current.open || !window.matchMedia('(min-width: 761px)').matches) return;
    for (const sibling of current.parentElement.querySelectorAll(':scope > details')) {
      if (sibling !== current) sibling.open = false;
    }
  };
  const action = <button className="packaging-action" type="button" onClick={openInquiry}>{t('Share Your Requirements')}</button>;
  return <div className="packaging-service">
    <nav className="navigation-breadcrumb" aria-label={t('Breadcrumb')}><Link to={localize('/')}>{t('Home')}</Link> / <Link to={localize('/wholesale')}>{t('Wholesale')}</Link> / <span aria-current="page">{t(title)}</span></nav>
    <header className="packaging-hero">
      <div><p className="eyebrow">{t('Packaging for your brand')}</p><h1>{t(title)}</h1><p>{t(description)}</p><ul><li>{t('Branded packaging samples and production')}</li><li>{t('Customer-specified label printing and application')}</li><li>{t('Requirements confirmed for each request')}</li></ul>{action}<p><Link to={localize(wholesaleContactPath)}>{t('Contact our team')} →</Link></p></div>
      <figure><ServiceSketch /><figcaption>{t('Packaging illustration — not a product or customer sample.')}</figcaption></figure>
    </header>
    <section id="packaging-options" aria-labelledby="packaging-options-title">
      <h2 id="packaging-options-title">{t('Custom Packaging Solutions')}</h2><p className="packaging-intro">{t('Tell us about your packaging concept. Our team can contact the factory to arrange branded samples and production.')}</p>
      {[
        ['Brand artwork', 'Share your logo, colors and final artwork, together with any instructions for how they should appear on the packaging.'],
        ['Product and packaging requirements', 'Include the product reference, dimensions, expected quantity and any packaging concept or reference you want us to review.'],
        ['Samples and production', 'Ask us to arrange a sample and discuss the production requirements. Materials, quantities, charges and timing are confirmed for your request.'],
      ].map(([heading, body], index) => <details className="packaging-disclosure" key={heading} open={index === 0} onToggle={onPackagingToggle}><summary><h3>{t(heading)}</h3></summary><div className="packaging-detail"><span className="packaging-number" aria-hidden="true">0{index + 1}</span><p>{t(body)}</p></div></details>)}
      <aside className="packaging-callout"><div><h3>{t('Have your own packaging concept?')}</h3><p>{t('Share your product details, artwork and expected quantity so we can discuss your request.')}</p></div>{action}</aside>
    </section>
    <section id="labelling-solutions" className="packaging-labels" aria-labelledby="labelling-title">
      <figure><ServiceSketch label /><figcaption>{t('Label illustration — supply your own final content and placement instructions.')}</figcaption></figure>
      <div><h2 id="labelling-title">{t('Custom Labelling Solutions')}</h2><p>{t('We can arrange for the warehouse or supplier to print and apply customer-specified labels.')}</p><dl>{[
        ['Label content', 'Provide the final text or artwork and identify which product or SKU each label belongs to.'],
        ['Size and placement', 'Tell us the label dimensions, quantity and placement instructions for review.'],
        ['Printing and application', 'Confirm the label proof and agreed instructions with our team before printing and application.'],
      ].map(([heading, body]) => <div key={heading}><dt>{t(heading)}</dt><dd>{t(body)}</dd></div>)}</dl></div>
    </section>
    <section id="packaging-process" aria-labelledby="packaging-process-title"><h2 id="packaging-process-title">{t('How Packaging & Labelling Works')}</h2>
      <div className="packaging-mode" role="group" aria-label={t('Service process')}><button type="button" aria-pressed={mode === 'packaging'} onClick={() => setMode('packaging')}>{t('Packaging Made Better')}</button><button type="button" aria-pressed={mode === 'labelling'} onClick={() => setMode('labelling')}>{t('Labelling Made Easy')}</button></div>
      {[[packagingSteps, 'packaging'], [labellingSteps, 'labelling']].map(([steps, key]) => <div key={key} hidden={mode !== key}><ol className="packaging-steps">{steps.map(([heading, body], index) => <li key={heading}><span className="packaging-number" aria-hidden="true">0{index + 1}</span><h3>{t(heading)}</h3><p>{t(body)}</p></li>)}</ol></div>)}
    </section>
    <section id="packaging-inquiry" className="packaging-inquiry" aria-labelledby="packaging-inquiry-title"><div><h2 id="packaging-inquiry-title">{t('Tell us what you need')}</h2><p>{t('Share your product details, artwork and expected quantity so we can discuss your request.')}</p><p>{t('For artwork or reference files, email our team. This form does not upload attachments.')}</p><a href="mailto:hello@seineshop.com">hello@seineshop.com</a></div><Contact initialTopic={wholesaleInquiryTopic} formOnly formId="packaging-inline-form" /></section>
    <section id="packaging-faq" aria-labelledby="packaging-faq-title"><h2 id="packaging-faq-title">{t('Frequently Asked Questions')}</h2>{questions.map(([question, answer], index) => <details className="packaging-disclosure" key={question} open={index === 0}><summary><h3>{t(question)}</h3></summary><p>{t(answer)}</p></details>)}</section>
    <dialog ref={dialogRef} className="packaging-dialog" aria-labelledby="packaging-dialog-title"><header><h2 id="packaging-dialog-title">{t('Tell us what you need')}</h2><button ref={closeButtonRef} type="button" onClick={closeDialog} aria-label={t('Close')}>×</button></header><p>{t('For artwork or reference files, email our team. This form does not upload attachments.')}</p>{formReady && <Contact initialTopic={wholesaleInquiryTopic} formOnly formId="packaging-modal-form" />}</dialog>
  </div>;
}
