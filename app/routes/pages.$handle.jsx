import {useLocale} from '~/lib/i18n';
import {localeFromPath, localizePath} from '~/lib/locale';
import {redirect, useLoaderData} from 'react-router';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  return [
    {
      title: `Hydrogen | ${data?.page.title ?? ''}`,
    },
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  if (args.params.handle === 'contact') {
    const {pathname, search} = new URL(args.request.url);
    return redirect(localizePath('/help/contact', localeFromPath(pathname)) + search, 301);
  }

  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData();

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);
  return {
    ...deferredData,
    ...criticalData,
  };
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, request, params}) {
  if (!params.handle) {
    throw new Error('Missing page handle');
  }
  const [{page}] = await Promise.all([
    context.storefront.query(PAGE_QUERY, {
      variables: {
        handle: params.handle,
      },
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);
  if (!page) {
    throw new Response('Not Found', {
      status: 404,
    });
  }
  redirectIfHandleIsLocalized(request, {
    handle: params.handle,
    data: page,
  });
  return {
    page,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData() {
  return {};
}
export default function Page() {
  const {t} = useLocale();
  /** @type {LoaderReturnData} */
  const {page} = useLoaderData();
  return (
    <div className="page">
      <header>
        <h1>{t(page.title)}</h1>
      </header>
      <div
        dangerouslySetInnerHTML={{
          __html: page.body,
        }}
      />
    </div>
  );
}
const PAGE_QUERY = `#graphql
  query Page(
    $language: LanguageCode,
    $country: CountryCode,
    $handle: String!
  )
  @inContext(language: $language, country: $country) {
    page(handle: $handle) {
      handle
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
`;

/** @typedef {import('./+types/pages.$handle').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
