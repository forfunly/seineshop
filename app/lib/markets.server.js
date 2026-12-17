import {LOCALIZATION_QUERY, isCountryCode, marketReturnTo} from './markets.js';

export async function readMarketLocalization(storefront, preferredCountry) {
  // Query from a trusted context before accepting a submitted or old session country.
  const {localization} = await storefront.query(LOCALIZATION_QUERY, {
    variables: {country: 'US', language: storefront.i18n.language},
    cache: storefront.CacheNone(),
  });
  const countries = localization?.availableCountries;
  if (!countries?.length) throw new Error('Store markets are unavailable');
  const country = countries.find((item) => item.isoCode === preferredCountry)
    || countries.find((item) => item.isoCode === localization.country?.isoCode)
    || countries[0];
  return {...localization, country};
}

export const getMarketLocalization = (context) => context.marketLocalization
  || readMarketLocalization(context.storefront, context.storefront.i18n.country);

export async function applyMarket(form, context) {
  const country = form.get('country');
  const destination = marketReturnTo(form.get('returnTo'), form.get('language'));
  if (!isCountryCode(country) || !destination) return {error: 'Choose a supported country and language.'};
  let localization;
  try { localization = await getMarketLocalization(context); }
  catch { return {error: 'Country options are unavailable. Please try again.'}; }
  const selected = localization.availableCountries.find((item) => item.isoCode === country);
  if (!selected || selected.currency.isoCode !== form.get('currency')) return {error: 'Country or currency options have changed. Please refresh and try again.'};
  if (context.cart.getCartId()) {
    const result = await context.cart.updateBuyerIdentity({countryCode: country});
    if (result.errors?.length || result.warnings?.length || !result.cart) return {error: 'Your cart could not be updated. Please review your cart and try again.'};
  }
  context.session.set('marketCountry', country);
  return {destination};
}
