import {redirect} from 'react-router';

const REPLACED_PRODUCTS = new Map([
  ['for-iphone-18-pro-max-17-pro-max-case-ring-holder-kickstand-pc-tpu-shockproof-phone-cover-navy-blue-6601176424a', 'ring-kickstand-protective-iphone-case'],
]);

export function replacedProductRedirect(request, handle) {
  const replacement = REPLACED_PRODUCTS.get(handle);
  if (!replacement) return null;
  const url = new URL(request.url);
  url.pathname = url.pathname.replace(`/products/${handle}`, `/products/${replacement}`);
  // A replacement must not inherit an obsolete model or color selection.
  for (const key of ['Model', 'Color', 'variant']) url.searchParams.delete(key);
  return url.pathname + url.search;
}

/**
 * @param {Request} request
 * @param {...Array<{
 *     handle: string;
 *     data: {handle: string} & unknown;
 *   }>} [localizedResources]
 */
export function redirectIfHandleIsLocalized(request, ...localizedResources) {
  const url = new URL(request.url);
  let shouldRedirect = false;

  localizedResources.forEach(({handle, data}) => {
    if (handle !== data.handle) {
      url.pathname = url.pathname.replace(handle, data.handle);
      shouldRedirect = true;
    }
  });

  if (shouldRedirect) {
    throw redirect(url.toString());
  }
}
