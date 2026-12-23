import {HydratedRouter} from 'react-router/dom';
import {startTransition, StrictMode} from 'react';
import {hydrateRoot} from 'react-dom/client';
import {NonceProvider} from '@shopify/hydrogen';
import {installCheckoutDiagnostics, reportActiveCheckoutError} from '~/lib/checkout-diagnostics-client';
import {loadLocaleMessages, setLocaleMessagesLoader} from '~/lib/i18n';
import {localeFromPath} from '~/lib/locale';
import {moveExtensionOverlays} from '~/lib/extension-overlays';

// Each language dictionary is a separate cacheable chunk; English pages load none.
const LOCALE_DICTIONARIES = {
  ja: () => import('virtual:seine-locale/ja'),
  de: () => import('virtual:seine-locale/de'),
};
setLocaleMessagesLoader((code) => LOCALE_DICTIONARIES[code]?.() ?? Promise.reject(new Error(`No dictionary for ${code}`)));

if (!window.location.origin.includes('webcache.googleusercontent.com')) {
  installCheckoutDiagnostics();
  // Hydrate after the current language dictionary is ready so the client matches the server HTML.
  // If the dictionary still fails after one retry, keep the server-rendered page as plain HTML:
  // hydrating without it would replace every Japanese or German string with English.
  // Plain links and forms keep working as full page loads, which retry the dictionary.
  void loadLocaleMessages(localeFromPath(window.location.pathname).code).then((ready) => {
    if (!ready) {
      console.warn('Language data could not be loaded; the page stays in server-rendered mode.');
      return;
    }
    startTransition(() => {
      // Extract nonce from existing script tags
      const existingNonce = document.querySelector('script[nonce]')?.nonce;

      moveExtensionOverlays(document);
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
    });
  });
}
