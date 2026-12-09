import {data, redirect} from 'react-router';
import {createBuyNowCheckout} from '~/lib/checkout.server';
import {localeFromPath, localizePath} from '~/lib/locale';

export async function action({request, context}) {
  const headers = {'Cache-Control': 'private, no-store'};
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return data({errors: [{message: 'Checkout is temporarily unavailable. Please try again or use your cart.'}]}, {status: 403, headers});
  }
  const formData = await request.formData();
  const locale = localeFromPath(new URL(request.url).pathname);
  const reviewPath = localizePath('/order-review', locale);
  if (formData.get('intent') === 'cart') return redirect(reviewPath, {status: 303, headers});
  const result = await createBuyNowCheckout(formData, context.cart, context.env);
  if (!result.cartId) return data({errors: result.errors?.length ? result.errors : [{message: 'Checkout is temporarily unavailable. Please try again or use your cart.'}]}, {status: 422, headers});
  const purchase = crypto.randomUUID();
  const reviews = Object.entries(context.session.get('purchaseReviews') || {}).slice(-2);
  context.session.set('purchaseReviews', Object.fromEntries([...reviews, [purchase, result.cartId]]));
  return redirect(`${reviewPath}?purchase=${purchase}`, {status: 303, headers});
}

export function loader() {
  return new Response('Method not allowed', {status: 405, headers: {Allow: 'POST', 'Cache-Control': 'no-store'}});
}
