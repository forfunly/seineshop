import {HydratedRouter} from 'react-router/dom';
import {startTransition, StrictMode} from 'react';
import {hydrateRoot} from 'react-dom/client';
import {NonceProvider} from '@shopify/hydrogen';
import {installCheckoutDiagnostics, reportActiveCheckoutError} from '~/lib/checkout-diagnostics-client';
import {loadLocaleMessages, setLocaleMessagesLoader} from '~/lib/i18n';
import {localeFromPath} from '~/lib/locale';

// Each language dictionary is a separate cacheable chunk; English pages load none.
const LOCALE_DICTIONARIES = {
  ja: () => import('virtual:seine-locale/ja'),
  de: () => import('virtual:seine-locale/de'),
};
setLocaleMessagesLoader((code) => LOCALE_DICTIONARIES[code]?.() ?? Promise.reject(new Error(`No dictionary for ${code}`)));

if (!window.location.origin.includes('webcache.googleusercontent.com')) {
  installCheckoutDiagnostics();
  // Hydrate after the current language dictionary is ready so the client matches the server HTML.
  void loadLocaleMessages(localeFromPath(window.location.pathname).code).then(() => startTransition(() => {
    // Extract nonce from existing script tags
    const existingNonce = document.querySelector('script[nonce]')?.nonce;

    hydrateRoot(
      document,
      <StrictMode>
        <NonceProvider value={existingNonce}>
          <HydratedRouter />
        </NonceProvider>
      </StrictMode>,
      {onRecoverableError: (error, info) => {
        console.error(error, info.componentStack);
        reportActiveCheckoutError('render_error', error);
      }},
    );
  }));
}
