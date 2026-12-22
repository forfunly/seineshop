import {validPurchaseQuantity} from '../app/lib/wholesale.js';

// Use the same public, uncached variant connection as Bulk Buy. Never validate
// against the card's partial, potentially stale preview.
export async function readProduct(handle, request = fetch, signal) {
  const params = new URLSearchParams({handle});
  const nodes = [];
  const cursors = new Set();
  let first;
  for (;;) {
    const response = await request('/api/product-variants?' + params, {
      cache: 'no-store',
      signal: signal ?? AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('商品暂时无法核验，请重试。');
    const {product} = await response.json();
    first ??= product;
    const {pageInfo, nodes: page} = product?.variants ?? {};
    if (
      !product?.id ||
      product.handle !== handle ||
      first.id !== product.id ||
      !Array.isArray(page) ||
      typeof pageInfo?.hasNextPage !== 'boolean'
    ) {
      throw new Error('商品数据不完整。');
    }
    nodes.push(...page);
    if (!pageInfo.hasNextPage) break;
    const cursor = pageInfo.endCursor;
    if (!cursor || cursors.has(cursor)) throw new Error('规格分页异常。');
    cursors.add(cursor);
    params.set('after', cursor);
  }
  if (!nodes.length || new Set(nodes.map((v) => v.id)).size !== nodes.length)
    throw new Error('规格数据异常。');
  return {...first, variants: {nodes, pageInfo: {hasNextPage: false}}};
}

export function linkedVariant(product, params) {
  const variants = product.variants.nodes;
  const choices = [...params].filter(([name]) => !/^(utm_.*|gclid|fbclid|_pos|_sid|_ss|q)$/i.test(name));
  if (!choices.length) return variants.find((v) => v.availableForSale) ?? variants[0];
  const matches = variants.filter((v) =>
    choices.every(([name, value]) =>
      name === 'variant'
        ? v.id === value || v.id === 'gid://shopify/ProductVariant/' + value
        : v.selectedOptions.some((o) => o.name === name && o.value === value),
    ),
  );
  if (matches.length !== 1 || !matches[0].availableForSale) return null;
  return matches[0];
}

export async function readBulkProduct(original, id, signal, request = fetch) {
  const product = await readProduct(original.handle, request, signal);
  const previous = original.variants.nodes.find((v) => v.id === id);
  const selected = product.variants.nodes.find((v) => v.id === id);
  if (
    !previous?.availableForSale ||
    !selected?.availableForSale ||
    !sameVariant(selection(original, previous, null), selection(product, selected, null))
  )
    throw new Error('所选规格已变化或停卖，请关闭批购窗后重新选择。');
  return product;
}

export function selection(product, variant, quantity, fields = {}) {
  if (
    !product?.id ||
    !variant?.id ||
    variant.availableForSale !== true ||
    !product.variants.nodes.some((v) => v.id === variant.id)
  ) {
    throw new Error('规格已失效，请重新选择。');
  }
  if (quantity !== null && !validPurchaseQuantity(quantity, variant.quantityRule))
    throw new Error('请填写符合规格限制的正整数，或勾选数量待定。');
  return {
    handle: product.handle,
    productId: product.id,
    title: product.title,
    variantId: variant.id,
    variant: variant.title,
    sku: variant.sku,
    options: variant.selectedOptions.map(({name, value}) => [name, value]),
    model: fields.model?.trim() || '',
    custom: fields.custom?.trim() || '',
    note: fields.note?.trim() || '',
    quantity: quantity === null ? null : Number(quantity),
  };
}

export function rowKey(row) {
  return JSON.stringify([row.productId, row.variantId, row.model, row.custom]);
}

// Stage the entire batch. A cancelled conflict must not import other cart lines.
export function propose(rows, incoming, editing = null) {
  if (editing !== null && (incoming.length !== 1 || !rows.some((r) => rowKey(r) === editing)))
    throw new Error('原行已变化，请重新选择。');
  const next = new Map(rows.map((row) => [rowKey(row), row]));
  const changes = [];
  const seen = new Set();
  for (const item of incoming) {
    const key = rowKey(item);
    if (seen.has(key) || (editing !== null && editing !== key && next.has(key)))
      throw new Error('相同规格、机型和定制要求已存在，请修改对应行。');
    seen.add(key);
    const previous = next.get(editing ?? key);
    const row = {...item};
    if (previous?.cartLineId) row.cartLineId = previous.cartLineId;
    if (previous && editing === null && !item.note) row.note = previous.note;
    if (previous && previous.variantId === row.variantId && !sameVariant(previous, row))
      throw new Error('原规格信息已变化，请移除旧行再选择。');
    if (
      previous &&
      (previous.quantity !== row.quantity || previous.note !== row.note || rowKey(previous) !== key)
    ) {
      changes.push({previous, row});
    }
    // Keep the original position even when editing changes the grouping key.
    next.set(editing ?? key, row);
  }
  return {rows: [...next.values()], changes};
}

function sameVariant(a, b) {
  return (
    a.productId === b.productId &&
    a.variantId === b.variantId &&
    a.sku === b.sku &&
    a.title === b.title &&
    a.variant === b.variant &&
    JSON.stringify(a.options) === JSON.stringify(b.options)
  );
}

// Cart ownership survives edits to the buyer's grouping key. Only the original
// row follows that cart line; an explicitly added standard copy is independent.
export function proposeCart(rows, lines, extraIds = new Set()) {
  const sources = new Map();
  const next = new Map(rows.map((row) => [rowKey(row), row]));
  for (const row of rows) {
    if (!row.cartLineId) continue;
    if (sources.has(row.cartLineId)) throw new Error('购物车行重复，请核对清单。');
    sources.set(row.cartLineId, row);
  }
  const seen = new Set();
  const entries = lines.map(({id, merchandise, quantity}) => {
    if (!id || seen.has(id)) throw new Error('购物车行标识无效，请核对购物车。');
    seen.add(id);
    const standard = selection(merchandise.product, merchandise, quantity);
    const key = rowKey(standard);
    const previous = sources.get(id) ?? next.get(key);
    if (previous && (!sameVariant(previous, standard) || (previous.cartLineId && previous.cartLineId !== id)))
      throw new Error('购物车规格已变化，请重新选择。');
    const row = {...(previous ?? standard), quantity, cartLineId: id};
    next.set(rowKey(row), row);
    const canAddStandard = !next.has(key);
    const addStandard = canAddStandard && extraIds.has(id);
    if (addStandard) next.set(key, standard);
    return {previous, row, canAddStandard, addStandard};
  });
  return {rows: [...next.values()], entries};
}

export async function verify(rows, read = readProduct) {
  const products = new Map();
  for (const row of rows) {
    if (!products.has(row.handle)) products.set(row.handle, await read(row.handle));
    const product = products.get(row.handle);
    const variant = product.variants.nodes.find((v) => v.id === row.variantId);
    try {
      const current = selection(product, variant, row.quantity, row);
      if (!sameVariant(current, row)) {
        throw new Error('规格信息变更');
      }
    } catch {
      throw new Error(`${row.title} · ${row.variant} 已变化或不可用，请移除后重选。`);
    }
  }
}
