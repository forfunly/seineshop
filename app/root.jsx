import {LOCALIZATION_QUERY, MARKET_COUNTRIES} from '~/lib/markets';
import {localeFromPath} from '~/lib/locale';
import {SiteSeo} from '~/components/SiteSeo';
import {siteSettings} from '~/lib/seo';
import {Analytics, getShopAnalytics, useNonce} from '@shopify/hydrogen';
import {
  Outlet,
  useLocation,
  useRouteError,
  isRouteErrorResponse,
  Links,
  Scripts,
  ScrollRestoration,
  useRouteLoaderData,
} from 'react-router';
import favicon from '~/assets/favicon.svg';
import {FOOTER_QUERY, HEADER_QUERY} from '~/lib/fragments';
import resetStyles from '~/styles/reset.css?url';
import appStyles from '~/styles/app.css?url';
import mobileStyles from '~/styles/mobile.css?url';
import brandStyles from '~/styles/brand.css?url';
import cartStyles from '~/styles/cart.css?url';
import headerStyles from '~/styles/header.css?url';
import searchStyles from '~/styles/search.css?url';
import navigationPageStyles from '~/styles/navigation-pages.css?url';
import footerStyles from '~/styles/footer.css?url';
import {PageLayout} from './components/PageLayout';
import {CommerceAnalytics} from './components/CommerceAnalytics';
import {ClarityAnalytics} from './components/ClarityAnalytics';
import {useEffect, useState} from 'react';
import {reportActiveCheckoutError} from '~/lib/checkout-diagnostics-client';
import {useLocale} from '~/lib/i18n';

/**
 * This is important to avoid re-fetching root queries on sub-navigations
 * @type {ShouldRevalidateFunction}
 */
export const shouldRevalidate = ({formMethod, currentUrl, nextUrl}) => {
  if (
    localeFromPath(currentUrl.pathname).code !==
    localeFromPath(nextUrl.pathname).code
  )
    return true;
  // revalidate when a mutation is performed e.g add to cart, login...
  if (formMethod && formMethod !== 'GET') return true;

  // revalidate when manually revalidating via useRevalidator
  if (currentUrl.toString() === nextUrl.toString()) return true;

  // Defaulting to no revalidation for root loader data to improve performance.
  // When using this feature, you risk your UI getting out of sync with your server.
  // Use with caution. If you are uncomfortable with this optimization, update the
  // line below to `return defaultShouldRevalidate` instead.
  // For more details see: https://remix.run/docs/en/main/route/should-revalidate
  return false;
};

/**
 * The main and reset stylesheets are added in the Layout component
 * to prevent a bug in development HMR updates.
 *
 * This avoids the "failed to execute 'insertBefore' on 'Node'" error
 * that occurs after editing and navigating to another page.
 *
 * It's a temporary fix until the issue is resolved.
 * https://github.com/remix-run/remix/issues/9242
 */
export function links() {
  return [
    {
      rel: 'preconnect',
      href: 'https://cdn.shopify.com',
    },
    {
      rel: 'preconnect',
      href: 'https://shop.app',
    },
    {rel: 'icon', type: 'image/svg+xml', href: favicon},
  ];
}

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  if (args.params.locale && !['jp', 'de'].includes(args.params.locale))
    throw new Response('Not found', {status: 404});
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  const {storefront, env} = args.context;

  return {
    ...deferredData,
    ...criticalData,
    seoSettings: siteSettings(env, args.request.url),
    localNavigationPreview: ['localhost', '127.0.0.1', '[::1]'].includes(new URL(args.request.url).hostname),
    publicStoreDomain: env.PUBLIC_STORE_DOMAIN,
    clarityEnabled: env.PUBLIC_CLARITY_ENABLED === 'true',
    shop: getShopAnalytics({
      storefront,
      publicStorefrontId: env.PUBLIC_STOREFRONT_ID,
    }),
    consent: {
      checkoutDomain: env.PUBLIC_CHECKOUT_DOMAIN,
      storefrontAccessToken: env.PUBLIC_STOREFRONT_API_TOKEN,
      withPrivacyBanner: false,
      // localize the privacy banner
      country: args.context.storefront.i18n.country,
      language: args.context.storefront.i18n.language,
    },
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context}) {
  const {storefront} = context;

  const [header, marketData] = await Promise.all([
    storefront.query(HEADER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        headerMenuHandle: 'main-menu', // Adjust to your header menu handle
      },
    }),
    storefront.query(LOCALIZATION_QUERY),
  ]);

  return {header, localization: {...marketData.localization, availableCountries: marketData.localization.availableCountries.filter((item) => MARKET_COUNTRIES.includes(item.isoCode))}};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({context}) {
  const {storefront, customerAccount, cart} = context;

  // defer the footer query (below the fold)
  const footer = storefront
    .query(FOOTER_QUERY, {
      cache: storefront.CacheLong(),
      variables: {
        footerMenuHandle: 'footer', // Adjust to your footer menu handle
      },
    })
    .catch((error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });
  return {
    cart: cart.get(),
    isLoggedIn: customerAccount.isLoggedIn(),
    footer,
  };
}

/**
 * @param {{children?: React.ReactNode}}
 */
export function Layout({children}) {
  const nonce = useNonce();
  const locale = localeFromPath(useLocation().pathname);

  return (
    <html lang={locale.code}>
      <head>
        <meta charSet="utf-8" />
        {/* Google tag (gtag.js): initialize once in the shared document head. */}
        <script
          async
          nonce={nonce}
          src="https://www.googletagmanager.com/gtag/js?id=G-BKLZMJ9EP7"
        />
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BKLZMJ9EP7');
          `,
          }}
        />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="stylesheet" href={resetStyles}></link>
        <link rel="stylesheet" href={appStyles}></link>
        <link rel="stylesheet" href={mobileStyles}></link>
        <link rel="stylesheet" href={brandStyles}></link>
        <link rel="stylesheet" href={cartStyles}></link>
        <link rel="stylesheet" href={headerStyles} />
        <link rel="stylesheet" href={searchStyles} />
        <link rel="stylesheet" href={navigationPageStyles} />
        <link rel="stylesheet" href={footerStyles} />
        <SiteSeo />
        <Links />
      </head>
      <body data-clarity-mask="true">
        {children}
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  /** @type {RootLoader} */
  const data = useRouteLoaderData('root');

  if (!data) {
    return <Outlet />;
  }

  return (
    <Analytics.Provider
      cart={data.cart}
      shop={data.shop}
      consent={data.consent}
    >
      <CommerceAnalytics />
      <ClarityAnalytics enabled={data.clarityEnabled} />
      <PageLayout {...data}>
        <Outlet />
      </PageLayout>
    </Analytics.Provider>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const {t} = useLocale();
  const [diagnosticId, setDiagnosticId] = useState(null);
  useEffect(() => {setDiagnosticId(reportActiveCheckoutError('route_error', error));}, [error]);
  let errorMessage = 'Unknown error';
  let errorStatus = 500;

  if (isRouteErrorResponse(error)) {
    errorMessage = error?.data?.message ?? error.data;
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="route-error">
      <h1>Oops</h1>
      <h2>{errorStatus}</h2>
      {diagnosticId && <p>{t('Diagnostic ID')}: <code>{diagnosticId}</code></p>}
      {errorMessage && (
        <fieldset>
          <pre>{errorMessage}</pre>
        </fieldset>
      )}
    </div>
  );
}

/** @typedef {LoaderReturnData} RootLoader */

/** @typedef {import('react-router').ShouldRevalidateFunction} ShouldRevalidateFunction */
/** @typedef {import('./+types/root').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
