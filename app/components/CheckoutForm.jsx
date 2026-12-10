import {useEffect, useRef, useState} from 'react';
import {useLocale} from '~/lib/i18n';
import {getCheckoutAnalytics} from '~/lib/ga4-client';
import {DIAGNOSTIC_FIELD} from '~/lib/checkout-diagnostics';
import {beginCheckoutDiagnostic, finishCheckoutDiagnostic, reportCheckoutDiagnostic} from '~/lib/checkout-diagnostics-client';

/** Normal form fallback remains available without JS or a functioning Google tag. */
export function CheckoutForm({fetcher, children, intent = 'buy-now', action: formAction, onChange}) {
  const {localize, t} = useLocale();
  const pending = useRef(false);
  const [reading, setReading] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [attemptId, setAttemptId] = useState(null);
  const attempt = useRef(null);
  const timeout = useRef(null);
  const beforeData = useRef(null);
  const action = formAction || localize('/checkout');
  const diagnosticId = (fetcher.data !== beforeData.current && fetcher.data?.diagnosticId) || attemptId;
  const reset = fetcher.reset;
  useEffect(() => {
    if (fetcher.state !== 'idle' || !attempt.current || fetcher.data === beforeData.current) return;
    clearTimeout(timeout.current);
    setWaiting(false);
    finishCheckoutDiagnostic(attempt.current);
    attempt.current = null;
  }, [fetcher.state, fetcher.data]);
  useEffect(() => {
    const restore = (event) => {
      if (!event.persisted) return;
      // External redirects can leave a suspended fetcher in the back/forward cache.
      pending.current = false;
      setReading(false);
      setWaiting(false);
      clearTimeout(timeout.current);
      finishCheckoutDiagnostic(attempt.current);
      attempt.current = null;
      reset();
    };
    const leaving = () => clearTimeout(timeout.current);
    window.addEventListener('pageshow', restore);
    window.addEventListener('pagehide', leaving);
    return () => {
      clearTimeout(timeout.current);
      window.removeEventListener('pageshow', restore);
      window.removeEventListener('pagehide', leaving);
    };
  }, [reset]);
  return <fetcher.Form onChange={onChange} method="post" action={action} onSubmit={async (event) => {
    event.preventDefault();
    if (pending.current || fetcher.state !== 'idle') return;
    pending.current = true;
    setReading(true);
    const values = new FormData(event.currentTarget);
    const submitter = event.nativeEvent.submitter;
    if (submitter?.name) values.set(submitter.name, submitter.value);
    const flow = ['bulk', 'save'].find((value) => values.getAll('intent').includes(value)) || intent;
    const diagnostic = beginCheckoutDiagnostic(flow);
    attempt.current = diagnostic;
    beforeData.current = fetcher.data;
    setAttemptId(diagnostic?.id || null);
    setWaiting(false);
    setSubmitError(false);
    if (diagnostic) values.set(DIAGNOSTIC_FIELD, diagnostic.id);
    timeout.current = setTimeout(() => {
      reportCheckoutDiagnostic(diagnostic, 'waiting');
      setWaiting(true);
    }, 20000);
    try {
      // Analytics is optional, even if its implementation unexpectedly rejects.
      const context = await getCheckoutAnalytics().catch(() => ({}));
      for (const [key, value] of Object.entries(context)) {
        if (typeof value === 'string') values.set(key, value);
      }
      await fetcher.submit(values, {method: 'post', action});
    } catch (error) {
      clearTimeout(timeout.current);
      reportCheckoutDiagnostic(diagnostic, 'submit_error', error);
      finishCheckoutDiagnostic(diagnostic);
      attempt.current = null;
      setSubmitError(true);
    } finally {
      pending.current = false;
      setReading(false);
    }
  }}>
    <input type="hidden" name="intent" value={intent}/>
    <fieldset disabled={reading || fetcher.state !== 'idle'} style={{border: 0, padding: 0, margin: 0, minWidth: 0}}>
      {children}
    </fieldset>
    {waiting && <p role="status">{t('Checkout is taking longer than expected. Please wait before trying again.')}</p>}
    {submitError && <p role="alert">{t('Checkout is temporarily unavailable. Please try again or use your cart.')}</p>}
    {(waiting || submitError || fetcher.data?.errors?.length > 0) && diagnosticId && <p>{t('Diagnostic ID')}: <code>{diagnosticId}</code></p>}
  </fetcher.Form>;
}
