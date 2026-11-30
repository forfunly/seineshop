import {useLocale} from '~/lib/i18n';
import {localeFromPath, localizePath} from '~/lib/locale';
import {Link, redirect, useLoaderData} from 'react-router';

/**
 * @type {Route.MetaFunction}
 */
export const meta = ({data}) => {
  return [
    {
      title: `Hydrogen | ${data?.policy?.title ?? ''}`,
    },
  ];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({params, context, request}) {
  if (!params.handle) {
    throw new Response('No handle was passed in', {
      status: 404,
    });
  }
  const policyName = params.handle.replace(/-([a-z])/g, (_, m1) =>
    m1.toUpperCase(),
  );
  const data = await context.storefront.query(POLICY_CONTENT_QUERY, {
    variables: {
      privacyPolicy: false,
      shippingPolicy: false,
      termsOfService: false,
      refundPolicy: false,
      [policyName]: true,
      language: context.storefront.i18n?.language,
    },
  });
  const policy = data.shop?.[policyName];
  // A missing refund policy is not a published returns promise. Keep the
  // fallback temporary so this URL works directly once a policy exists.
  if (params.handle === 'refund-policy' && data.shop?.refundPolicy === null) {
    const locale = localeFromPath(new URL(request.url).pathname);
    return redirect(localizePath('/support#returns', locale), {
      status: 302,
      headers: {'Cache-Control': 'no-store'},
    });
  }
  if (!policy) {
    throw new Response('Could not find the policy', {
      status: 404,
    });
  }
  return {
    policy,
  };
}
export default function Policy() {
  const {t, localize} = useLocale();
  /** @type {LoaderReturnData} */
  const {policy} = useLoaderData();
  return (
    <div className="policy">
      <br />
      <br />
      <div>
        <Link to={localize('/policies')}>{t('\u2190 Back to Policies')}</Link>
      </div>
      <br />
      <h1>{t(policy.title)}</h1>
      <div
        dangerouslySetInnerHTML={{
          __html: policy.body,
        }}
      />
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/Shop
const POLICY_CONTENT_QUERY = `#graphql
  fragment Policy on ShopPolicy {
    body
    handle
    id
    title
    url
  }
  query Policy(
    $country: CountryCode
    $language: LanguageCode
    $privacyPolicy: Boolean!
    $refundPolicy: Boolean!
    $shippingPolicy: Boolean!
    $termsOfService: Boolean!
  ) @inContext(language: $language, country: $country) {
    shop {
      privacyPolicy @include(if: $privacyPolicy) {
        ...Policy
      }
      shippingPolicy @include(if: $shippingPolicy) {
        ...Policy
      }
      termsOfService @include(if: $termsOfService) {
        ...Policy
      }
      refundPolicy @include(if: $refundPolicy) {
        ...Policy
      }
    }
  }
`;

/**
 * @typedef {keyof Pick<
 *   Shop,
 *   'privacyPolicy' | 'shippingPolicy' | 'termsOfService' | 'refundPolicy'
 * >} SelectedPolicies
 */

/** @typedef {import('./+types/policies.$handle').Route} Route */
/** @typedef {import('@shopify/hydrogen/storefront-api-types').Shop} Shop */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
