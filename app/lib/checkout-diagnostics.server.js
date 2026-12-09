import {CHECKOUT_FLOWS, CLIENT_EVENTS, DIAGNOSTIC_FIELD, checkoutErrorClass, validDiagnosticId} from './checkout-diagnostics.js';

const HEADERS = {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Content-Type': 'application/json; charset=utf-8'};
const respond = (status) => new Response(null, {status, headers: HEADERS});
const SHOPIFY_CODES = new Set(['INVALID', 'INVALID_INPUT', 'INVALID_MERCHANDISE_LINE', 'MERCHANDISE_NOT_FOUND', 'OUT_OF_STOCK', 'INSUFFICIENT_STOCK', 'QUANTITY_NOT_APPLICABLE', 'MAXIMUM_EXCEEDED', 'MINIMUM_NOT_MET', 'LESS_THAN', 'GREATER_THAN', 'VALIDATION_CUSTOM', 'CART_NOT_FOUND', 'THROTTLED', 'ACCESS_DENIED', 'INTERNAL_SERVER_ERROR']);
const TRANSPORT_CODES = new Set(['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_SOCKET']);

/** Runtime logs are the sink; a broken logger must never change checkout behavior. */
export function createCheckoutDiagnostic(request, form, flow = 'buy-now', write = (line) => console.warn(line)) {
  const posted = form?.get(DIAGNOSTIC_FIELD);
  const id = validDiagnosticId(posted) ? posted : crypto.randomUUID();
  const started = Date.now();
  let stage = 'received';
  const record = (event, details = {}) => {
    try {
      const codes = [...new Set((details.errors || []).map(({code}) => code).filter((code) => SHOPIFY_CODES.has(code)))].slice(0, 5);
      const status = Number(details.error?.status ?? details.error?.response?.status);
      const transport = details.error?.cause?.code ?? details.error?.code;
      write(JSON.stringify({
        kind: 'checkout_diagnostic', version: 1, id, source: 'server',
        flow: CHECKOUT_FLOWS.includes(flow) ? flow : 'review',
        locale: /^\/(jp|de)(\/|$)/.exec(new URL(request.url).pathname)?.[1] || 'en',
        event, stage, at: new Date().toISOString(), durationMs: Date.now() - started,
        ...(details.error ? {errorClass: checkoutErrorClass(details.error)} : {}),
        ...(Number.isInteger(status) && status >= 400 && status <= 599 ? {upstreamStatus: status} : {}),
        ...(codes.length ? {upstreamCodes: codes} : {}),
        ...(TRANSPORT_CODES.has(transport) ? {transportCode: transport} : {}),
      }));
    } catch { /* Diagnostics cannot interrupt checkout. */ }
  };
  return {
    id,
    headers: {'X-Checkout-Diagnostic': id},
    record,
    step(value) {stage = value; record('stage');},
    failure(error, errors) {record('failed', {error, errors});},
  };
}

/** Bounded, best-effort per-worker quota; no IP, cookie or customer identifiers. */
export function createDiagnosticLimiter() {
  let windowStart = 0;
  let count = 0;
  const attempts = new Map();
  return (id, now = Date.now()) => {
    if (now - windowStart >= 60000) {windowStart = now; count = 0; attempts.clear();}
    if (count >= 120 || (attempts.get(id) || 0) >= 8) return false;
    count++;
    attempts.set(id, (attempts.get(id) || 0) + 1);
    return true;
  };
}
const allowReport = createDiagnosticLimiter();

export async function receiveCheckoutDiagnostic(request, write = (line) => console.warn(line), allow = allowReport) {
  if (request.method !== 'POST') return respond(405);
  if (request.headers.get('Origin') !== new URL(request.url).origin || request.headers.get('Sec-Fetch-Site') === 'cross-site') return respond(403);
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return respond(415);
  if (Number(request.headers.get('Content-Length')) > 1024) return respond(413);
  const reader = request.body?.getReader();
  if (!reader) return respond(400);
  let timer;
  let payload;
  try {
    const bytes = await Promise.race([
      (async () => {
        const chunks = []; let length = 0;
        for (;;) {
          const {done, value} = await reader.read();
          if (done) break;
          length += value.byteLength;
          if (length > 1024) throw new RangeError();
          chunks.push(...value);
        }
        return new Uint8Array(chunks);
      })(),
      new Promise((_, reject) => {timer = setTimeout(() => reject(new Error()), 1500);}),
    ]);
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    void reader.cancel().catch(() => {});
    return respond(error instanceof RangeError ? 413 : 400);
  } finally {clearTimeout(timer);}
  if (!payload || !validDiagnosticId(payload.id) || !CLIENT_EVENTS.includes(payload.event) || !CHECKOUT_FLOWS.includes(payload.flow)) return respond(400);
  if (!allow(payload.id)) return respond(429);
  try {
    write(JSON.stringify({
      kind: 'checkout_diagnostic', version: 1, id: payload.id, source: 'browser',
      event: payload.event, flow: payload.flow, at: new Date().toISOString(),
      errorClass: checkoutErrorClass({name: payload.errorClass}),
      durationMs: Math.max(0, Math.min(300000, Math.round(Number(payload.durationMs) || 0))),
    }));
  } catch {return respond(503);}
  return respond(204);
}
