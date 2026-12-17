import {useCallback, useEffect, useRef, useState} from 'react';
import {Link, useLoaderData, useLocation, useNavigate, useSearchParams} from 'react-router';
import {faqQuestions, faqTopicDefinitions} from '~/data/faq';
import {helpPage, supportLinks} from '~/data/header-destinations';
import {useLocale} from '~/lib/i18n';
import {contactTopics, initialContactTopic, validateContact} from '~/lib/contact';
import {usePolicyReturnFocus} from '~/lib/use-policy-return-focus';
import {contactLeadType} from '~/lib/ga4-lead';
import {sendLeadEvent} from '~/lib/ga4-client';

const EMAIL = 'hello@seineshop.com';
export const faqTopics = faqTopicDefinitions.map(([, title]) => title);

export function loader({params, request}) {
  const page = helpPage(params.handle);
  if (!page) throw new Response('Page not found', {status: 404});
  return {page, handle: params.handle, ...(params.handle === 'contact' && {
    initialTopic: initialContactTopic(new URL(request.url).searchParams),
  })};
}

const contactFeedback = {
  accepted: 'Your message has been accepted for sending. Thank you for contacting us.',
  invalid: 'Please check the highlighted fields and submit again.',
  forbidden: 'Your form session has expired. Reload the form and try again.',
  limited: 'Too many attempts. Please wait ten minutes before trying again.',
  conflict: 'This submission reference was already used. Edit your message before submitting again.',
  uncertain: 'We could not confirm the send result. Your message is still here. Retry without changing it to reuse the same submission reference.',
  unavailable: 'We could not send your message. Your details have been kept. Please try again or contact us by email.',
  unconfigured: 'The contact form is temporarily unavailable. Please use the email address shown here.',
};

export function Contact({initialTopic, formOnly = false, formId = 'contact-form'} = {}) {
  const {t, localize} = useLocale();
  const [topic, setTopic] = useState(initialTopic ?? contactTopics[0]);
  const [setup, setSetup] = useState(null);
  const [setupError, setSetupError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const pending = useRef(false);
  const attempt = useRef(null);
  const feedbackRef = useRef(null);
  const endpoint = localize('/api/contact');
  const loadSetup = useCallback(async (signal) => {
    setLoading(true);
    setSetupError('');
    try {
      const response = await fetch(endpoint, {cache: 'no-store', credentials: 'same-origin', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000)});
      const data = await response.json();
      if (!response.ok || !data.csrf) throw new Error(data.code || 'unavailable');
      if (!signal?.aborted) setSetup(data);
    } catch (error) {
      if (!signal?.aborted) {setSetup(null); setSetupError(error instanceof Error && error.message === 'unconfigured' ? 'unconfigured' : 'unavailable');}
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [endpoint]);
  useEffect(() => {
    const controller = new AbortController();
    void loadSetup(controller.signal);
    return () => controller.abort();
  }, [loadSetup]);
  useEffect(() => {if (feedback) feedbackRef.current?.focus({preventScroll: true});}, [feedback]);

  async function submit(event) {
    event.preventDefault();
    if (pending.current || !setup) return;
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(['topic', 'name', 'email', 'reference', 'message', 'website'].map((key) => [key, String(formData.get(key) || '')]));
    const {errors} = validateContact(values);
    if (Object.keys(errors).length) {setFeedback({code: 'invalid', errors}); return;}
    const fingerprint = JSON.stringify(values);
    if (attempt.current?.fingerprint !== fingerprint) attempt.current = {fingerprint, id: crypto.randomUUID()};
    const submissionId = attempt.current.id;
    pending.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams({...values, csrf: setup.csrf, submissionId}),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      const code = response.ok && data.code === 'accepted' && data.submissionId === submissionId ? 'accepted' : response.ok ? 'uncertain' : data.code || 'unavailable';
      // Only a server-confirmed send counts as a lead; topic and form ID carry no visitor data.
      if (code === 'accepted') {
        const formType = contactLeadType(formId, values.topic);
        if (formType) sendLeadEvent(formType, formId, submissionId);
      }
      setFeedback({code, errors: data.errors});
    } catch {
      setFeedback({code: 'uncertain'});
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  const errorFor = (name) => feedback?.errors?.[name] ? <span className="help-field-error" id={`${formId}-error-${name}`}>{t(name === 'email' ? 'Enter a valid email address.' : 'Please check this field.')}</span> : null;
  const fieldProps = (name) => ({'aria-invalid': feedback?.errors?.[name] || undefined, 'aria-describedby': feedback?.errors?.[name] ? `${formId}-error-${name}` : undefined});
  return <>
    {!formOnly && <div className="help-contact-cards">
      <article><h2>{t('General Inquiry')}</h2><p>{t('Find answers to common product and order questions.')}</p><Link to={localize('/help/faq')}>{t('Explore FAQs')}</Link></article>
      <article><h2>{t('Feedback')}</h2><p>{t('Tell us about your shopping experience.')}</p><a href="#contact-form" onClick={() => {if (!busy) {setTopic('Feedback'); setFeedback(null);}}}>{t('Give Feedback')}</a></article>
      <article><h2>{t('Track package')}</h2><p>{t('Check an existing shipment using its tracking number.')}</p><Link to={localize('/page/order-tracking')}>{t('Track package')}</Link></article>
    </div>}
    <section className="help-form" id={formId} data-clarity-mask="true">
      <div><h2>{t('Get in Touch')}</h2><p>{t('Send your inquiry directly to our support team using this form.')}</p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
      <form method="post" action={endpoint} onChange={() => setFeedback(null)} onSubmit={submit} aria-busy={busy}>
        <fieldset disabled={busy}>
          <label>{t('Inquiry type')}<select data-clarity-mask="true" name="topic" value={topic} onChange={(event) => setTopic(event.target.value)} {...fieldProps('topic')}>{contactTopics.map((label) => <option key={label} value={label}>{t(label)}</option>)}</select>{errorFor('topic')}</label>
          <label>{t('Name')}<input data-clarity-mask="true" name="name" autoComplete="name" maxLength={100} required {...fieldProps('name')} />{errorFor('name')}</label>
          <label>{t('Email')}<input data-clarity-mask="true" name="email" autoComplete="email" type="email" maxLength={254} required {...fieldProps('email')} />{errorFor('email')}</label>
          <label>{t('Order number or item number')}<input data-clarity-mask="true" name="reference" maxLength={100} {...fieldProps('reference')} />{errorFor('reference')}</label>
          <label>{t('Message')}<textarea data-clarity-mask="true" name="message" rows={5} maxLength={1500} required {...fieldProps('message')} />{errorFor('message')}</label>
          <label className="help-contact-honeypot" aria-hidden="true">{t('Leave this field empty')}<input data-clarity-mask="true" name="website" autoComplete="off" tabIndex={-1} /></label>
          <button type="submit" disabled={!setup || loading || feedback?.code === 'accepted'}>{t(busy ? 'Sending message…' : loading ? 'Loading form…' : 'Send message')}</button>
        </fieldset>
        {setupError && <div role="alert"><p>{t(contactFeedback[setupError])}</p><button type="button" disabled={loading} onClick={() => void loadSetup(undefined)}>{t('Reload form')}</button></div>}
        {feedback && <div ref={feedbackRef} tabIndex={-1} role={feedback.code === 'accepted' ? 'status' : 'alert'} className="help-contact-result"><p>{t(contactFeedback[feedback.code] || contactFeedback.unavailable)}</p>{feedback.code === 'accepted' && <p>{t('Submission reference')}: {attempt.current?.id}</p>}{feedback.code === 'forbidden' && <button type="button" onClick={() => {setFeedback(null); void loadSetup(undefined);}}>{t('Reload form')}</button>}</div>}
        <noscript>{t('Enable JavaScript to use this form, or contact us by email.')}</noscript>
      </form>
    </section>
  </>;
}

function FAQAnswer({item, dialog = false, rememberPolicyFocus}) {
  const {t, localize} = useLocale();
  const policy = item.path.startsWith('/policies/');
  const mobileLink = <Link className={policy && !dialog ? 'faq-policy--mobile' : undefined} to={localize(item.path)} data-policy-return-focus={policy ? item.path : undefined} onClick={rememberPolicyFocus}>{t(item.label)} →</Link>;
  return <><p>{t(item.answer)}</p>{policy && !dialog && <Link className="faq-policy--desktop" to={localize(item.path)} target="_blank" rel="noopener noreferrer">{t(item.label)} →</Link>}{mobileLink}</>;
}

export function FAQ() {
  const {t, localize} = useLocale();
  const location = useLocation();
  const navigate = useNavigate();
  const {policyFocusRef: dialogRef, rememberPolicyFocus, returnPolicyTarget} = usePolicyReturnFocus(['/policies/shipping-policy', '/policies/refund-policy', '/policies/privacy-policy']);
  const dialogReturnTarget = useRef(null);
  dialogReturnTarget.current = returnPolicyTarget;
  const gridRef = useRef(null);
  const openedFrom = useRef(null);
  const lastQuestion = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const term = searchParams.get('q') || '';
  const topic = faqTopicDefinitions.some(([key]) => key === searchParams.get('topic')) ? searchParams.get('topic') : null;
  const visible = faqQuestions.filter((item) => (topic === null || item.topic === topic) && [t(item.question), t(item.answer), t(faqTopicDefinitions.find(([key]) => key === item.topic)[1])].some((text) => text.toLowerCase().includes(term.trim().toLowerCase())));
  const selected = visible.find((item) => item.id === searchParams.get('question'));
  const listParams = new URLSearchParams(searchParams);
  listParams.delete('question');
  const listUrl = `${localize('/help/faq')}${listParams.size ? `?${listParams}` : ''}`;
  function questionUrl(id) {
    const next = new URLSearchParams(listParams);
    next.set('question', id);
    return `${localize('/help/faq')}?${next}`;
  }
  function updateFilter(key, value) {
    // Editing filters is not an answer return; keep focus on the edited control.
    lastQuestion.current = null;
    const next = new URLSearchParams(listParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, {replace: true, preventScrollReset: true});
  }
  function openQuestion(event, item) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (selected?.id === item.id) {
      void navigate(listUrl, {replace: true, preventScrollReset: true});
      return;
    }
    // Only this mounted FAQ can authorize a one-step Back; direct entries never can.
    if (!selected) openedFrom.current = {key: location.key, listUrl};
    void navigate(questionUrl(item.id), {replace: Boolean(selected), preventScrollReset: true, state: selected ? location.state : {faqListKey: location.key, faqListUrl: listUrl}});
  }
  function closeAnswer(event) {
    event.preventDefault();
    const origin = openedFrom.current;
    if (origin && origin.key === location.state?.faqListKey && origin.listUrl === listUrl && location.state?.faqListUrl === listUrl) {
      openedFrom.current = null;
      void navigate(-1);
    } else void navigate(listUrl, {replace: true, preventScrollReset: true});
  }
  useEffect(() => {
    const dialog = dialogRef.current;
    const media = window.matchMedia('(max-width: 760px)');
    // Use once at opening, not on later resizes or after a user moves focus.
    let pendingPolicyTarget = dialogReturnTarget.current;
    function sync() {
      if (selected && media.matches && typeof dialog?.showModal === 'function') {
        if (!dialog.open) {
          const target = pendingPolicyTarget && [...dialog.querySelectorAll('[data-policy-return-focus]')]
            .find((link) => link.getAttribute('data-policy-return-focus') === pendingPolicyTarget);
          pendingPolicyTarget = null;
          const document = dialog.ownerDocument;
          const neutralFocus = !document.activeElement || document.activeElement === document.body ||
            document.activeElement === document.documentElement || document.activeElement === target;
          const nativeAutofocus = target && neutralFocus && !target.hasAttribute('autofocus');
          if (nativeAutofocus) target.setAttribute('autofocus', '');
          try {dialog.showModal();}
          finally {if (nativeAutofocus) target.removeAttribute('autofocus');}
        }
      } else if (dialog?.open) dialog.close();
    }
    sync();
    media.addEventListener('change', sync);
    return () => {media.removeEventListener('change', sync); if (dialog?.open) dialog.close();};
  }, [selected, dialogRef, dialogReturnTarget]);
  useEffect(() => {
    if (selected) lastQuestion.current = selected.id;
    else if (lastQuestion.current) {
      gridRef.current?.querySelector(`[data-question="${lastQuestion.current}"] summary a`)?.focus({preventScroll: true});
      lastQuestion.current = null;
    }
  }, [selected]);
  return <>
    <div className="help-faq-search"><h2>{t('Hi, how can we help you?')}</h2><label>{t('Search FAQs')}<input data-clarity-mask="true" type="search" value={term} onChange={(event) => updateFilter('q', event.target.value)} /></label></div>
    <div className="help-faq-grid" ref={gridRef}>
      <section><h2>{t('Frequently Asked Questions')}</h2>
        {!visible.length && <p role="status">{t('No answers found. Try a different search.')}</p>}
        {visible.map((item) => <details key={item.id} data-question={item.id} open={selected?.id === item.id || undefined}>
          <summary onClick={(event) => openQuestion(event, item)}><Link className="faq-question-link" to={questionUrl(item.id)} onClick={(event) => openQuestion(event, item)}>{t(item.question)}</Link></summary>
          <FAQAnswer item={item} rememberPolicyFocus={rememberPolicyFocus} />
        </details>)}
      </section>
      <aside><h2>{t('All FAQ topics')}</h2>
        <button type="button" aria-pressed={topic === null} onClick={() => updateFilter('topic', '')}>{t('All topics')}</button>
        {faqTopicDefinitions.map(([key, label]) => <button key={key} type="button" aria-pressed={topic === key} onClick={() => updateFilter('topic', key)}>{t(label)}</button>)}
      </aside>
    </div>
    {selected && <dialog className="faq-answer-dialog" ref={dialogRef} aria-labelledby="faq-answer-title" onCancel={closeAnswer}>
      <Link className="faq-answer-back" to={listUrl} onClick={closeAnswer}>{t('Back to FAQs')}</Link>
      <h2 id="faq-answer-title">{t(selected.question)}</h2>
      <FAQAnswer item={selected} dialog rememberPolicyFocus={rememberPolicyFocus} />
    </dialog>}
    <div className="navigation-empty"><h2>{t('Still need help?')}</h2><Link to={localize('/help/contact')}>{t('Contact Us')}</Link></div>
  </>;
}

function Coupons() {
  const {t, localize} = useLocale();
  return <div className="navigation-empty"><h2>{t('No public coupon offers right now')}</h2><p>{t('If you already have a discount code, enter it at checkout. Eligibility is confirmed there.')}</p><Link to={localize('/cart')}>{t('View cart')}</Link></div>;
}

function API() {
  const {t, localize} = useLocale();
  const [handle, setHandle] = useState('');
  const path = localize('/api/catalog');
  return <div className="help-content">
    <h2>{t('Public product lookup')}</h2><p>{t('Read title, description, price range and availability for a published product. This API cannot access accounts, place orders or modify data.')}</p>
    <pre><code>{`GET ${path}?handle={product-handle}`}</code></pre>
    <form method="get" action={path} className="help-api-test" target="_blank" rel="noopener"><label>{t('Product handle')}<input data-clarity-mask="true" name="handle" pattern="[a-z0-9][a-z0-9\\-]*" maxLength={255} value={handle} onChange={(event) => setHandle(event.target.value)} required /></label><button type="submit">{t('Open JSON result')}</button></form>
    <p>{t('The handle is the last part of a product page URL, after /products/.')}</p><Link to={localize('/collections')}>{t('Browse collections')}</Link>
  </div>;
}

function WhyChoose() {
  const {t, localize} = useLocale();
  return <div className="help-why-content">
    <section className="help-why-section" aria-labelledby="why-reasons">
      <h2 id="why-reasons">{t('Ways we can help')}</h2>
      <div className="help-contact-cards help-why-reasons">
        {[
          ['Device compatibility', 'Check exact fit and charging specifications before you choose.', '/collections', 'Browse collections'],
          ['Wholesale & custom orders', 'Ask Seine Shop about buying mobile accessories in bulk or request a quote for a specific product and variant.', '/wholesale', 'Wholesale'],
          ['Order support', 'Get help with account access, shipment tracking and store policies.', '/help/faq', 'Explore FAQs'],
        ].map(([title, copy, url, cta]) => <article key={title}><h3>{t(title)}</h3><p>{t(copy)}</p><Link to={localize(url)}>{t(cta)} →</Link></article>)}
      </div>
    </section>
    <section className="help-why-section" aria-labelledby="why-services">
      <h2 id="why-services">{t('Related services')}</h2>
      <div className="help-why-services">
        <article><h3>{t('Wholesale')}</h3><p>{t('Tell us the products and quantities you are considering. Use the wholesale page to choose how to inquire.')}</p><Link to={localize('/wholesale')}>{t('Wholesale')} →</Link></article>
        <article><h3>{t('FAQs')}</h3><p>{t('Read answers about product compatibility, orders, payment and published policies before choosing your next step.')}</p><Link to={localize('/help/faq')}>{t('Explore FAQs')} →</Link></article>
      </div>
    </section>
    <section className="help-why-contact" aria-labelledby="why-contact">
      <div><h2 id="why-contact">{t('Choose your next step')}</h2><p>{t('Browse the catalog if you are still choosing. For a product, order or wholesale question, contact our team with the details available to you.')}</p></div>
      <div className="help-why-actions"><Link className="help-page-action" to={localize('/help/contact')}>{t('Contact Us')}</Link><Link to={localize('/collections')}>{t('Browse collections')} →</Link></div>
    </section>
  </div>;
}

function AISetup() {
  const {t, localize} = useLocale();
  return <div className="help-content">
    <h2>{t('Use public catalog data with your assistant')}</h2>
    <ol>
      <li>{t('Open a Seine Shop product and copy its product handle.')}</li>
      <li>{t('Open the product lookup in the API guide and give the resulting URL to a web-enabled assistant.')}</li>
      <li>{t('Ask it to summarize the product specifications. Confirm current prices and availability on the storefront before ordering.')}</li>
    </ol>
    <p>{t('No account authorization or private credentials are needed. Do not share an order number or customer information with this public workflow.')}</p>
    <Link to={localize('/help/api')}>{t('Open API guide')}</Link> · <a href="/llms.txt">llms.txt</a>
  </div>;
}

function PaymentMethods() {
  const {t, localize} = useLocale();
  return <div className="help-content help-payment-layout">
    <nav className="help-payment-nav" aria-label={t('Payment Methods')}>
      <a href="#paying-at-checkout">{t('Paying at checkout')}</a>
      <a href="#payment-status">{t('Payment status and questions')}</a>
      <a href="#payment-refunds">{t('Returns & refunds')}</a>
    </nav>
    <div className="help-payment-content">
    <section id="paying-at-checkout" aria-labelledby="paying-at-checkout-title" className="help-payment-section">
      <h2 id="paying-at-checkout-title">{t('Paying at checkout')}</h2>
      <p>{t('Seine Shop uses Shopify-hosted checkout to complete payment. Available payment methods are shown at checkout and may vary by delivery region. Review the options offered for your order before paying.')}</p>
    </section>
    <section id="payment-status" aria-labelledby="payment-status-title" className="help-payment-section">
      <h2 id="payment-status-title">{t('Payment status and questions')}</h2>
      <p>{t('Opening checkout or submitting an order does not by itself confirm successful payment. Do not treat an incomplete payment as successful. If payment fails or the status is unclear, contact us with the order reference, if available. Do not send card details, passwords or verification codes.')}</p>
      <Link className="help-page-action" to={localize('/help/contact')}>{t('Contact Us')}</Link>
    </section>
    <section id="payment-refunds" aria-labelledby="payment-refunds-title" className="help-payment-section">
      <h2 id="payment-refunds-title">{t('Returns & refunds')}</h2>
      <p>{t('For refund conditions, read the published refund policy. Contact us if you have a question about your order.')}</p>
      <Link className="help-page-action" to={localize('/policies/refund-policy')}>{t('Refund Policy')}</Link>
    </section>
    </div>
  </div>;
}

function AboutUs() {
  const {t, localize} = useLocale();
  return <div className="help-entry-content">
    <section aria-labelledby="about-shopping"><h2 id="about-shopping">{t('Shop mobile accessories')}</h2><p>{t('Browse phone cases, screen protection and charging accessories. Check the exact device model, specifications, price and availability on each product page before ordering.')}</p><Link className="navigation-button" to={localize('/collections')}>{t('Browse collections')}</Link></section>
    <section aria-labelledby="about-services"><h2 id="about-services">{t('Related services')}</h2><div className="help-entry-grid">
      <article><h3>{t('Wholesale')}</h3><p>{t('Choose products and variants, then send the quantities and delivery destination for an inquiry.')}</p><Link to={localize('/wholesale')}>{t('Wholesale')} →</Link></article>
      <article><h3>{t('Packaging & Labelling')}</h3><p>{t('Discuss branded packaging samples, production or customer-specified label printing and application.')}</p><Link to={localize('/labeling-and-packaging-service')}>{t('Packaging & Labelling')} →</Link></article>
    </div></section>
    <section aria-labelledby="about-support"><h2 id="about-support">{t('Customer support')}</h2><p>{t('Read our published policies or contact us with a product or order question. Do not send passwords, payment card details or verification codes.')}</p><div className="help-entry-actions"><Link to={localize('/help/contact')}>{t('Contact Us')}</Link><Link to={localize('/policies')}>{t('Store policies')}</Link><Link to={localize('/blog/')}>{t('Blog & News')}</Link></div></section>
  </div>;
}

function IntellectualProperty() {
  const {t, localize} = useLocale();
  return <div className="help-entry-content">
    <section aria-labelledby="ip-details"><h2 id="ip-details">{t('Information to include')}</h2><ol><li>{t('The Seine Shop product URL and the specific content you are concerned about.')}</li><li>{t('Your name, contact email and relationship to the rights holder.')}</li><li>{t('A description of the right involved and supporting references or documentation.')}</li></ol></section>
    <section aria-labelledby="ip-contact"><h2 id="ip-contact">{t('Send your inquiry')}</h2><p>{t('Use the contact form to describe your concern. If supporting files are needed, send them by email to hello@seineshop.com. Do not include unnecessary personal or confidential information.')}</p><div className="help-entry-actions"><Link className="navigation-button" to={localize('/help/contact')}>{t('Contact Us')}</Link><a href="mailto:hello@seineshop.com">hello@seineshop.com</a></div></section>
  </div>;
}

function Sourcing() {
  const {t, localize} = useLocale();
  return <div className="help-entry-content">
    <section aria-labelledby="sourcing-details"><h2 id="sourcing-details">{t('Share your requirements')}</h2><p>{t('Include the product type or reference, required specifications, estimated quantity and delivery destination. Our team needs to confirm whether the request can be supported; submitting an inquiry does not confirm supply, pricing or a delivery date.')}</p><Link className="navigation-button" to={localize('/help/contact?topic=wholesale')}>{t('Send a wholesale inquiry')}</Link></section>
    <section aria-labelledby="sourcing-options"><h2 id="sourcing-options">{t('Choose your next step')}</h2><div className="help-entry-grid"><article><h3>{t('Search products')}</h3><p>{t('Check the existing catalog first for an available product and variant.')}</p><Link to={localize('/search')}>{t('Search products')} →</Link></article><article><h3>{t('Packaging & Labelling')}</h3><p>{t('Discuss branded packaging samples, production or customer-specified label printing and application.')}</p><Link to={localize('/labeling-and-packaging-service')}>{t('Packaging & Labelling')} →</Link></article></div></section>
  </div>;
}

function Feedback() {
  return <Contact formOnly initialTopic="Feedback" formId="feedback-form" />;
}

const templates = {contact: Contact, faq: FAQ, api: API, coupons: Coupons, 'payment-methods': PaymentMethods, 'why-choose-us': WhyChoose, 'ai-assistant-setup-guide': AISetup, 'about-us': AboutUs, 'intellectual-property': IntellectualProperty, sourcing: Sourcing, feedback: Feedback};
export default function HelpPage() {
  const {t, localize} = useLocale();
  const {page, handle, initialTopic} = useLoaderData();
  const Template = templates[handle];
  const modifier = handle === 'payment-methods' ? ' help-page--payment' : handle === 'why-choose-us' ? ' help-page--why' : '';
  return <div className={`navigation-page${modifier}`}>
    <nav className="navigation-breadcrumb" aria-label={t('Breadcrumb')}><Link to={localize('/')}>{t('Home')}</Link> / <Link to={localize('/support')}>{t('Support Center')}</Link> / {t(page.title)}</nav>
    <header className="navigation-hero"><h1>{t(page.title)}</h1><p>{t(page.description)}</p>{handle === 'why-choose-us' && <Link className="help-page-action" to={localize('/help/contact')}>{t('Contact Us')}</Link>}</header>
    <Template key={initialTopic ?? handle} initialTopic={initialTopic} />
    <nav className="help-crosslinks" aria-label={t('Support Center')}>{supportLinks.filter(([title]) => title !== page.title).map(([title, url]) => <Link key={url} to={localize(url)}>{t(title)}</Link>)}</nav>
  </div>;
}
