import {CHECKOUT_FLOWS, checkoutErrorClass, validDiagnosticId} from './checkout-diagnostics.js';

const KEY = 'seineCheckoutDiagnostic';
const MAX_AGE = 300000;
let active;
function current(browser) {
  try {
    const saved = active || JSON.parse(browser.sessionStorage.getItem(KEY) || 'null');
    return saved && validDiagnosticId(saved.id) && CHECKOUT_FLOWS.includes(saved.flow) && Date.now() - saved.at < MAX_AGE ? saved : null;
  } catch {return active && Date.now() - active.at < MAX_AGE ? active : null;}
}
export function reportCheckoutDiagnostic(attempt, event, error, browser = globalThis.window) {
  try {
    if (!browser || !attempt || Date.now() - attempt.at >= MAX_AGE) return;
    const body = JSON.stringify({id: attempt.id, flow: attempt.flow, event, errorClass: error ? checkoutErrorClass(error) : undefined, durationMs: Date.now() - attempt.at});
    const blob = new Blob([body], {type: 'application/json'});
    if (browser.navigator?.sendBeacon?.('/api/checkout-diagnostics', blob)) return;
    void browser.fetch('/api/checkout-diagnostics', {method: 'POST', headers: {'Content-Type': 'application/json'}, credentials: 'same-origin', body, keepalive: true, signal: AbortSignal.timeout(2500)}).catch(() => {});
  } catch { /* Offline, blocked reporting and unavailable storage never block checkout. */ }
}
export function beginCheckoutDiagnostic(flow, browser = globalThis.window) {
  try {
    const attempt = {id: browser.crypto.randomUUID(), flow, at: Date.now()};
    active = attempt;
    try {browser.sessionStorage.setItem(KEY, JSON.stringify(attempt));} catch { /* Memory fallback. */ }
    reportCheckoutDiagnostic(attempt, 'submit', null, browser);
    return attempt;
  } catch {return null;}
}
export function finishCheckoutDiagnostic(attempt, browser = globalThis.window) {
  if (!attempt || current(browser)?.id !== attempt.id) return;
  active = null;
  try {browser.sessionStorage.removeItem(KEY);} catch { /* No storage required. */ }
}
export function reportActiveCheckoutError(event, error, browser = globalThis.window) {
  const attempt = current(browser);
  reportCheckoutDiagnostic(attempt, event, error, browser);
  return attempt?.id || null;
}
/** Installed before hydration so a rendering failure during submission is observable. */
export function installCheckoutDiagnostics(browser = globalThis.window) {
  if (!browser) return () => {};
  const seen = new Set();
  const report = (event, error) => {
    const attempt = current(browser);
    const key = `${attempt?.id}:${event}`;
    if (!attempt || seen.has(key)) return;
    seen.add(key);
    if (seen.size > 32) seen.delete(seen.values().next().value);
    reportCheckoutDiagnostic(attempt, event, error, browser);
  };
  const runtime = (event) => {if (event.error) report('runtime_error', event.error);};
  const rejection = (event) => report('unhandled_rejection', event.reason);
  const restored = (event) => {
    if (event.persisted) {const attempt = current(browser); report('returned'); finishCheckoutDiagnostic(attempt, browser);}
  };
  browser.addEventListener('error', runtime);
  browser.addEventListener('unhandledrejection', rejection);
  browser.addEventListener('pageshow', restored);
  return () => {
    browser.removeEventListener('error', runtime);
    browser.removeEventListener('unhandledrejection', rejection);
    browser.removeEventListener('pageshow', restored);
  };
}
