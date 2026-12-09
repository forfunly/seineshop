// Shared finite vocabulary. Never serialize an exception, URL or form values.
export const DIAGNOSTIC_FIELD = '_diagnosticId';
export const validDiagnosticId = (value) => typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
export const CHECKOUT_FLOWS = ['buy-now', 'cart', 'review', 'save', 'bulk', 'review-load'];
export const CLIENT_EVENTS = ['submit', 'submit_error', 'waiting', 'runtime_error', 'unhandled_rejection', 'route_error', 'render_error', 'returned'];
export function checkoutErrorClass(error) {
  const name = error?.name;
  return ['TypeError', 'RangeError', 'SyntaxError', 'AbortError', 'TimeoutError', 'NetworkError', 'GraphQLError', 'Error'].includes(name) ? name : 'UnknownError';
}
