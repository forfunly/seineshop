import {MAX_PURCHASE_QUANTITY} from './wholesale.js';

export const MAX_CART_LINES = 250;
export const BULK_QUANTITY_ERROR = 'Choose a whole quantity from 0 to 9999 for each option.';
export const CART_LINES_ERROR = 'Choose up to 250 different options with quantities from 1 to 9999.';

export function bulkQuantityLimits(rule) {
  return {minimum: rule?.minimum ?? 1, maximum: Math.min(rule?.maximum ?? MAX_PURCHASE_QUANTITY, MAX_PURCHASE_QUANTITY), increment: rule?.increment ?? 1};
}

export function validBulkQuantity(value, rule) {
  if (!/^\d{1,4}$/.test(String(value))) return false;
  const quantity = Number(value);
  const {minimum, maximum, increment} = bulkQuantityLimits(rule);
  return quantity === 0 || (quantity >= minimum && quantity <= maximum && quantity % increment === 0);
}

/** Multiple real options, with at least one purchasable in this market. */
export function canShowBulkBuy(product) {
  const variants = product?.variants?.nodes;
  return Array.isArray(variants) && new Set(variants.map(({id}) => id).filter(Boolean)).size > 1 &&
    [...variants, product.selectedOrFirstAvailableVariant].some((variant) => variant?.availableForSale && bulkQuantityLimits(variant.quantityRule).minimum <= bulkQuantityLimits(variant.quantityRule).maximum);
}

/** Only send fields this storefront supports; Shopify determines prices and stock. */
export function purchaseLines(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > MAX_CART_LINES) return null;
  const seen = new Set();
  const clean = [];
  for (const line of lines) {
    if (!line || typeof line.merchandiseId !== 'string' ||
      !/^gid:\/\/shopify\/ProductVariant\/[1-9]\d*$/.test(line.merchandiseId) ||
      seen.has(line.merchandiseId) || typeof line.quantity !== 'number' ||
      !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_PURCHASE_QUANTITY) return null;
    seen.add(line.merchandiseId);
    clean.push({merchandiseId: line.merchandiseId, quantity: line.quantity});
  }
  return clean;
}

export async function addPurchaseLines(lines, cart) {
  const clean = purchaseLines(lines);
  if (!clean) return {errors: [{message: CART_LINES_ERROR}]};
  try {
    return await cart.addLines(clean);
  } catch {
    // A lost response can follow a successful write. Never automatically retry.
    return {uncertain: true, errors: [{message: 'We could not confirm your cart update. Check your cart before trying again.'}]};
  }
}

/** Resolve only complete Shopify price breaks in the variant's own currency. */
export function bulkPriceTiers(variant) {
  if (!variant?.price) return [];
  const tiers = [{minimumQuantity: bulkQuantityLimits(variant.quantityRule).minimum, price: variant.price}];
  const connection = variant.quantityPriceBreaks;
  if (connection?.pageInfo?.hasNextPage) return tiers;
  for (const tier of connection?.nodes || []) {
    if (Number.isInteger(tier.minimumQuantity) && tier.minimumQuantity >= tiers[0].minimumQuantity &&
      tier.price?.currencyCode === variant.price.currencyCode && Number.isFinite(Number(tier.price.amount)) && Number(tier.price.amount) >= 0) {
      const existing = tiers.findIndex((item) => item.minimumQuantity === tier.minimumQuantity);
      if (existing >= 0) tiers[existing] = tier;
      else tiers.push(tier);
    }
  }
  return tiers.sort((a, b) => a.minimumQuantity - b.minimumQuantity);
}

export function bulkUnitPrice(variant, quantity) {
  return bulkPriceTiers(variant).filter((tier) => tier.minimumQuantity <= Number(quantity)).at(-1)?.price || variant?.price;
}

/** Exact decimal arithmetic for estimates; the cart remains the price authority. */
export function bulkPriceTotal(items) {
  if (!items.length) return null;
  let currencyCode;
  const amounts = [];
  for (const {variant, quantity} of items) {
    const price = bulkUnitPrice(variant, quantity);
    if (!price?.currencyCode || !validBulkQuantity(quantity, variant.quantityRule) ||
      (currencyCode && currencyCode !== price.currencyCode)) return null;
    const match = /^(\d{1,24})(?:\.(\d{1,12}))?$/.exec(String(price.amount));
    if (!match) return null;
    currencyCode = price.currencyCode;
    const fraction = match[2] || '';
    amounts.push({units: BigInt(match[1] + fraction) * BigInt(quantity), scale: fraction.length});
  }
  const scale = Math.max(...amounts.map((amount) => amount.scale));
  const units = amounts.reduce((sum, amount) => sum + amount.units * 10n ** BigInt(scale - amount.scale), 0n);
  const digits = String(units).padStart(scale + 1, '0');
  return {currencyCode, amount: scale ? `${digits.slice(0, -scale)}.${digits.slice(-scale)}` : digits};
}

/** Increment buttons skip forbidden quantities and stop at the real purchase limit. */
export function stepBulkQuantity(value, rule, direction) {
  const {minimum, maximum, increment} = bulkQuantityLimits(rule);
  const first = Math.ceil(minimum / increment) * increment;
  const last = Math.floor(maximum / increment) * increment;
  if (first > last) return '0';
  const quantity = Number(value) || 0;
  if (direction > 0) return String(Math.min(last, quantity < first ? first : (Math.floor(quantity / increment) + 1) * increment));
  return String(quantity <= first ? 0 : Math.max(first, (Math.ceil(quantity / increment) - 1) * increment));
}

export function bulkGalleryImages(image, images = [], sku) {
  const matching = sku && images.filter((item) => {
    try {return decodeURIComponent(new URL(item.url).pathname.split('/').at(-1)).toLowerCase().startsWith(`${sku.toLowerCase()}-`);} catch {return false;}
  });
  if (matching?.length) images = matching;
  return [...new Map([image, ...images].filter((item) => item?.url).map((item) => [item.url, item])).values()];
}
