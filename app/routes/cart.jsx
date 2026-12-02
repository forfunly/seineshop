import {useLocale} from '~/lib/i18n';
import {useLoaderData, data} from 'react-router';
import {CartForm} from '@shopify/hydrogen';
import {CartMain} from '~/components/CartMain';
import {addCartLinesWithAnalytics} from '~/lib/ga4-cart.server';
import {dispatchCartAnalytics} from '~/lib/ga4-server.server';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [
    {
      title: `Hydrogen | Cart`,
    },
  ];
};

/**
 * @type {HeadersFunction}
 */
export const headers = ({actionHeaders}) => actionHeaders;

/**
 * @param {Route.ActionArgs}
 */
export async function action({request, context}) {
  const {cart} = context;
  const formData = await request.formData();
  const {action, inputs} = CartForm.getFormInput(formData);
  if (!action) {
    throw new Error('No action provided');
  }
  let status = 200;
  let result;
  switch (action) {
    case CartForm.ACTIONS.LinesAdd:
      result = await addCartLinesWithAnalytics(inputs.lines, cart, formData.get('ga4') === '1');
      result = dispatchCartAnalytics(result, formData, context, fetch, request);
      break;
    case CartForm.ACTIONS.LinesUpdate: {
      const reject = (uncertain = false) => data({
        errors: [{message: 'We could not confirm your cart update. Check your cart before trying again.'}],
        uncertain,
      }, {status: uncertain ? 503 : 400, headers: {'Cache-Control': 'private, no-store'}});
      const lines = inputs.lines;
      if (!Array.isArray(lines) || !lines.length || lines.length > 250 ||
        lines.some((line) => !line || typeof line.id !== 'string' ||
          line.id.length > 2048 || !/^gid:\/\/shopify\/CartLine\/[^\s?#]+(?:\?[^\s#]+)?$/.test(line.id) ||
          !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 9999) ||
        new Set(lines.map((line) => line.id)).size !== lines.length) return reject();
      try {
        // cart.get() returns the cart directly; only server-read members/rules are authoritative.
        const current = await cart.get({numCartLines: 250});
        if (!current || current.errors?.length) return reject(true);
        const members = new Map();
        function collect(items) {
          for (const item of items || []) {
            members.set(item.id, item);
            collect(item.lineComponents);
          }
        }
        collect(current.lines?.nodes);
        for (const line of lines) {
          const member = members.get(line.id);
          if (!member) return reject(!!current.lines?.pageInfo?.hasNextPage);
          const rule = member.merchandise?.quantityRule;
          const increment = rule?.increment ?? 1;
          if (line.quantity < Math.max(1, rule?.minimum ?? 1) ||
            line.quantity > Math.min(9999, rule?.maximum ?? 9999) ||
            line.quantity % increment !== 0) return reject();
        }
        const changes = lines.filter((line) => members.get(line.id).quantity !== line.quantity)
          .map(({id, quantity}) => ({id, quantity}));
        result = changes.length ? await cart.updateLines(changes) : {cart: current};
        if (!result || (!result.cart && !result.errors?.length)) return reject(true);
      } catch {
        // A transport failure cannot establish whether a mutation reached Shopify.
        return reject(true);
      }
      break;
    }
    case CartForm.ACTIONS.LinesRemove:
      result = await cart.removeLines(inputs.lineIds);
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;

      // User inputted discount code
      const discountCodes = formDiscountCode ? [formDiscountCode] : [];

      // Combine discount codes already applied on cart
      discountCodes.push(...inputs.discountCodes);
      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesAdd: {
      const formGiftCardCode = inputs.giftCardCode;
      const giftCardCodes = formGiftCardCode ? [formGiftCardCode] : [];
      result = await cart.addGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesRemove: {
      const appliedGiftCardIds = inputs.giftCardCodes;
      result = await cart.removeGiftCardCodes(appliedGiftCardIds);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({
        ...inputs.buyerIdentity,
      });
      break;
    }
    default:
      throw new Error(`${action} cart action is not defined`);
  }
  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const {cart: cartResult, errors, warnings, uncertain} = result;
  headers.set('Cache-Control', 'private, no-store');
  const redirectTo = formData.get('redirectTo') ?? null;
  if (
    !errors?.length &&
    typeof redirectTo === 'string' &&
    redirectTo.startsWith('/') &&
    !redirectTo.startsWith('//') &&
    !redirectTo.includes('\\')
  ) {
    status = 303;
    headers.set('Location', redirectTo);
  }
  return data(
    {
      cart: cartResult,
      errors,
      warnings,
      uncertain,
      analytics: {
        cartId,
        ...(result.ga4 ? {ga4: result.ga4} : {}),
      },
    },
    {
      status,
      headers,
    },
  );
}

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  const {cart} = context;
  return data(await cart.get(), {
    headers: {
      'Cache-Control': 'private, no-store',
    },
  });
}
export default function Cart() {
  const {t} = useLocale();
  /** @type {LoaderReturnData} */
  const cart = useLoaderData();
  return (
    <div className="cart">
      <h1>{t('Cart')}</h1>
      <CartMain layout="page" cart={cart} />
    </div>
  );
}

/** @typedef {import('react-router').HeadersFunction} HeadersFunction */
/** @typedef {import('./+types/cart').Route} Route */
/** @typedef {import('@shopify/hydrogen').CartQueryDataReturn} CartQueryDataReturn */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
/** @typedef {ReturnType<typeof useActionData<typeof action>>} ActionReturnData */
