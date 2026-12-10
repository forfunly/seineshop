import {PACKAGING_KEY, PACKAGING_VALUE, REVIEW_ERROR} from './order-review.js';
export {PACKAGING_KEY, PACKAGING_VALUE, REVIEW_ERROR} from './order-review.js';

/** Select only a cart owned by the current server session, never a posted cart ID. */
export function reviewCart(context, purchase) {
  if (!purchase) return context.cart;
  const id = /^[a-f0-9-]{36}$/.test(purchase) && context.session.get('purchaseReviews')?.[purchase];
  if (!id) return null;
  const bound = {};
  for (const method of ['get', 'addLines', 'updateLines', 'updateNote', 'updateAttributes', 'updateBuyerIdentity']) {
    bound[method] = (...args) => method === 'get'
      ? context.cart.get({...args[0], cartId: id})
      : context.cart[method](args[0], {cartId: id});
  }
  return bound;
}

/** Persist explicit requirements and verify the server's result before checkout. */
export async function saveOrderReview(form, cart, diagnostic) {
  try {
    diagnostic?.step('review_validate');
    const note = form.get('note');
    if (typeof note !== 'string' || note.length > 2000) throw new Error('Invalid note');
    diagnostic?.step('review_cart_read');
    const current = await cart.get({numCartLines: 250});
    if (!current?.id || !current.totalQuantity || current.errors?.length || current.lines?.pageInfo?.hasNextPage) throw new Error('Incomplete cart');
    diagnostic?.step('review_quantities_validate');
    const changes = [];
    const expected = new Map();
    for (const line of current.lines.nodes) {
      const values = form.getAll(`quantity:${line.id}`);
      const quantity = Number(values[0]);
      const rule = line.merchandise.quantityRule;
      if (values.length !== 1 || !Number.isSafeInteger(quantity) ||
        quantity < Math.max(1, rule?.minimum ?? 1) || quantity > Math.min(9999, rule?.maximum ?? 9999) ||
        quantity % (rule?.increment || 1)) throw new Error('Invalid quantity');
      expected.set(line.id, quantity);
      if (quantity !== line.quantity) changes.push({id: line.id, quantity});
    }
    const verifyMutation = (result) => {
      if (!result?.cart?.id || result.errors?.length || result.warnings?.length) {
        diagnostic?.failure(null, [...(result?.errors || []), ...(result?.warnings || [])]);
        throw new Error('Save failed');
      }
    };
    diagnostic?.step('review_quantities');
    if (changes.length) verifyMutation(await cart.updateLines(changes));
    diagnostic?.step('review_note');
    verifyMutation(await cart.updateNote(note));
    const packaging = form.get('removeLogo') === 'yes' ? PACKAGING_VALUE : '';
    diagnostic?.step('review_packaging');
    verifyMutation(await cart.updateAttributes([
      ...(current.attributes || []).filter(({key}) => key !== PACKAGING_KEY),
      {key: PACKAGING_KEY, value: packaging},
    ]));
    diagnostic?.step('review_readback');
    const saved = await cart.get({numCartLines: 250});
    if (!saved || saved.errors?.length || (saved.note || '') !== note ||
      (saved.attributes?.find(({key}) => key === PACKAGING_KEY)?.value || '') !== packaging ||
      saved.lines?.pageInfo?.hasNextPage || saved.lines?.nodes?.length !== expected.size ||
      saved.lines.nodes.some((line) => expected.get(line.id) !== line.quantity)) throw new Error('Readback failed');
    return {cart: saved, errors: []};
  } catch (error) {
    diagnostic?.failure(error);
    return {errors: [{message: REVIEW_ERROR}]};
  }
}

/** Exact SKU matches only; Shopify remains authoritative for price and stock. */
export async function addReviewItems(form, cart, storefront, diagnostic) {
  try {
    diagnostic?.step('bulk_validate');
    const text = form.get('items');
    if (typeof text !== 'string' || text.length > 2000) throw new Error('Invalid items');
    const rows = text.trim().split(/\n/).map((row) => row.trim().split(/[,\s]+/));
    if (!rows.length || rows.length > 20 || rows.some(([sku, quantity, extra]) =>
      !/^[A-Za-z0-9_-]{1,64}$/.test(sku || '') || extra || !/^\d+$/.test(quantity || '') || Number(quantity) < 1 || Number(quantity) > 9999)) throw new Error('Invalid rows');
    if (new Set(rows.map(([sku]) => sku.toLowerCase())).size !== rows.length) throw new Error('Duplicate SKU');
    diagnostic?.step('bulk_cart_read');
    const before = await cart.get({numCartLines:250});
    if (!before?.id || before.errors?.length || before.lines?.pageInfo?.hasNextPage) throw new Error('Incomplete cart');
    const quantities = new Map((before.lines?.nodes || []).map((line) => [line.merchandise.id, line.quantity]));
    diagnostic?.step('bulk_lookup');
    const lines = await Promise.all(rows.map(async ([sku, quantity]) => {
      const result = await storefront.query(REVIEW_SKU_QUERY, {variables:{query:sku}, cache:storefront.CacheNone()});
      const products = result.predictiveSearch?.products;
      if (!products || products.length >= 10) throw new Error('Incomplete lookup');
      const matches = products.flatMap((p) => p.variants.nodes)
        .filter((v) => v.sku?.toLowerCase() === sku.toLowerCase());
      if (matches.length !== 1 || products.some((p) => p.variants.pageInfo.hasNextPage)) throw new Error('Ambiguous SKU');
      const variant = matches[0], count = Number(quantity), rule = variant.quantityRule;
      if (!variant.availableForSale || count < rule.minimum || count + (quantities.get(variant.id) || 0) > Math.min(9999, rule.maximum || 9999) || count % rule.increment) throw new Error('Unavailable quantity');
      return {merchandiseId:variant.id,quantity:count};
    }));
    diagnostic?.step('bulk_add');
    const result = await cart.addLines(lines);
    if (!result?.cart?.id || result.errors?.length || result.warnings?.length) throw new Error('Add failed');
    diagnostic?.step('bulk_readback');
    const saved = await cart.get({numCartLines:250});
    if (!saved?.id || saved.errors?.length || lines.some(({merchandiseId}) => !saved.lines?.nodes?.some((line) => line.merchandise.id === merchandiseId && line.quantity === (quantities.get(merchandiseId) || 0) + lines.find((item) => item.merchandiseId === merchandiseId).quantity))) throw new Error('Readback failed');
    return {saved:true};
  } catch (error) {
    diagnostic?.failure(error);
    return {errors:[{message:'We could not confirm these items. Check the SKU and quantity, then review your order before trying again.'}]};
  }
}
const REVIEW_SKU_QUERY = `#graphql
  query OrderReviewSku($query: String!) {
    predictiveSearch(query: $query, types: [PRODUCT], searchableFields: [VARIANTS_SKU], limit: 10) {
      products { variants(first: 100) { pageInfo { hasNextPage } nodes { id sku availableForSale quantityRule { minimum maximum increment } } } }
    }
  }
`;
