import {HydratedRouter} from 'react-router/dom';
import {startTransition, StrictMode} from 'react';
import {hydrateRoot} from 'react-dom/client';
import {NonceProvider} from '@shopify/hydrogen';
import {installCheckoutDiagnostics, reportActiveCheckoutError} from '~/lib/checkout-diagnostics-client';

if (!window.location.origin.includes('webcache.googleusercontent.com')) {
  installCheckoutDiagnostics();
  startTransition(() => {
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
  });
}
