import {data, redirect} from 'react-router';
import {createBuyNowCheckout} from '~/lib/checkout.server';
import {localeFromPath, localizePath} from '~/lib/locale';
import {createCheckoutDiagnostic} from '~/lib/checkout-diagnostics.server';

export async function action({request, context}) {
  let diagnostic = createCheckoutDiagnostic(request);
  const headers = () => ({'Cache-Control': 'private, no-store', ...diagnostic.headers});
  const failure = (status, errors) => data({diagnosticId: diagnostic.id, errors: errors?.length ? errors : [{message: 'Checkout is temporarily unavailable. Please try again or use your cart.'}]}, {status, headers: headers()});
  try {
    if (request.headers.get('Origin') !== new URL(request.url).origin) {
      diagnostic.step('origin_check'); diagnostic.failure();
      return failure(403);
    }
    const formData = await request.formData();
    diagnostic = createCheckoutDiagnostic(request, formData, formData.get('intent') === 'cart' ? 'cart' : 'buy-now');
    diagnostic.record('received');
    const locale = localeFromPath(new URL(request.url).pathname);
    const reviewPath = localizePath('/order-review', locale);
    if (formData.get('intent') === 'cart') {
      diagnostic.step('review_redirect'); diagnostic.record('redirect_prepared');
      return redirect(reviewPath, {status: 303, headers: headers()});
    }
    const result = await createBuyNowCheckout(formData, context.cart, context.env, diagnostic);
    if (!result.cartId) {diagnostic.record('response_failed'); return failure(422, result.errors);}
    diagnostic.step('review_session');
    const purchase = crypto.randomUUID();
    const reviews = Object.entries(context.session.get('purchaseReviews') || {}).slice(-2);
    context.session.set('purchaseReviews', Object.fromEntries([...reviews, [purchase, result.cartId]]));
    diagnostic.step('review_redirect'); diagnostic.record('redirect_prepared');
    return redirect(`${reviewPath}?purchase=${purchase}`, {status: 303, headers: headers()});
  } catch (error) {
    diagnostic.failure(error);
    return failure(503);
  }
}

export function loader() {
  return new Response('Method not allowed', {status: 405, headers: {Allow: 'POST', 'Cache-Control': 'no-store'}});
}
