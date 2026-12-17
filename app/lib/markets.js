import {LOCALES, localizePath} from './locale.js';
export const isCountryCode = (value) => typeof value === 'string' && /^[A-Z]{2}$/.test(value);
export function marketReturnTo(value, language) {
  const locale = LOCALES.find((item) => item.code === language);
  if (!locale) return null;
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\\\r\n]/.test(value)) return localizePath('/', locale);
  const url = new URL(value, 'https://return.invalid');
  if (url.origin !== 'https://return.invalid') return localizePath('/', locale);
  return localizePath(url.pathname, locale) + url.search + url.hash;
}
export const LOCALIZATION_QUERY = `#graphql
  query MarketLocalization($country: CountryCode!, $language: LanguageCode!) @inContext(country: $country, language: $language) {
    localization {
      country { isoCode name currency { isoCode name symbol } }
      availableCountries { isoCode name currency { isoCode name symbol } }
    }
  }
`;
