import {validPurchaseQuantity} from './wholesale.js';
import {checkoutAnalyticsAttributes, GA4_CONTEXT_KEYS} from './ga4-commerce.js';
import {checkoutServerAttributes, SERVER_PROOF_KEY} from './ga4-server.server.js';
/** Create a separate buy-now checkout without replacing the shopper's saved cart. */
export async function createBuyNowCheckout(formData, cart, env = {}, diagnostic) {
  diagnostic?.step('validate_selection');
  const merchandiseId = formData.get('merchandiseId');
  const quantity = Number(formData.get('quantity'));
  if (
    typeof merchandiseId !== 'string' ||
    !/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(merchandiseId) ||
    !validPurchaseQuantity(quantity)
  ) {
    diagnostic?.failure();
    return {errors: [{message: 'Choose a valid option and a quantity from 1 to 9999.'}]};
  }
  try {
    // Shopify determines the current price, availability, tax and shipping.
    diagnostic?.step('analytics_context');
    const attributes = [...checkoutAnalyticsAttributes(formData), ...await checkoutServerAttributes(formData, env)];
    diagnostic?.step('cart_create');
    const result = await cart.create({lines: [{merchandiseId, quantity}], ...(attributes.length ? {attributes} : {})});
    if (result.errors?.length || result.warnings?.length) {
      diagnostic?.failure(null, [...(result.errors || []), ...(result.warnings || [])]);
      return {errors: [...(result.errors || []), ...(result.warnings || [])]};
    }
    diagnostic?.step('checkout_url');
    const url = new URL(result.cart?.checkoutUrl || '');
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid checkout');
    return {checkoutUrl: url.href, cartId: result.cart?.id, errors: []};
  } catch (error) {
    diagnostic?.failure(error);
    return {errors: [{message: 'Checkout is temporarily unavailable. Please try again or use your cart.'}]};
  }
}

/** Resume the real saved cart, preserving all unrelated checkout attributes. */
export async function createSavedCartCheckout(formData, cart, env = {}, customerAccount, diagnostic) {
  try {
    diagnostic?.step('cart_read');
    const saved = await cart.get();
    if (!saved?.id || !saved.totalQuantity || saved.errors?.length) throw new Error('Missing cart');
    let checkoutUrl = saved.checkoutUrl;
    if (customerAccount && await customerAccount.isLoggedIn()) {
      diagnostic?.step('buyer_identity');
      // Hydrogen obtains the identity from the server session, never from form fields.
      const attached = await cart.updateBuyerIdentity({});
      if (attached.errors?.length || attached.warnings?.length || !attached.cart?.checkoutUrl) {
        diagnostic?.failure(null, [...(attached.errors || []), ...(attached.warnings || [])]);
        throw new Error('Customer cart attachment unavailable');
      }
      checkoutUrl = attached.cart.checkoutUrl;
    }
    diagnostic?.step('checkout_url');
    const url = new URL(checkoutUrl);
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Invalid checkout');
    diagnostic?.step('analytics_context');
    const attributes = [
      ...(saved.attributes || []).filter(({key}) => ![...GA4_CONTEXT_KEYS, SERVER_PROOF_KEY].includes(key)),
      ...checkoutAnalyticsAttributes(formData),
      ...await checkoutServerAttributes(formData, env),
    ];
    // Analytics failure must not block a valid checkout or repeat a purchase write.
    diagnostic?.step('analytics_attributes');
    try {
      const result = await cart.updateAttributes(attributes);
      if (result?.errors?.length) diagnostic?.record('nonblocking_failure', {errors: result.errors});
    } catch (error) {diagnostic?.record('nonblocking_failure', {error});}
    return {checkoutUrl: url.href, errors: []};
  } catch (error) {
    diagnostic?.failure(error);
    return {errors: [{message: 'Checkout is temporarily unavailable. Please try again or use your cart.'}]};
  }
}
