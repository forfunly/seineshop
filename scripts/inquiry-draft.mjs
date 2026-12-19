import {validPurchaseQuantity} from '../app/lib/wholesale.js';

// Use the same public, uncached variant connection as Bulk Buy. Never validate
// against the card's partial, potentially stale preview.
export async function readProduct(handle, request = fetch) {
  const params = new URLSearchParams({handle});
  const nodes = [];
  const cursors = new Set();
  let first;
  for (;;) {
    const response = await request('/api/product-variants?' + params, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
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
  return {...first, variants: {nodes}};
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
    const row = previous && editing === null && !item.note ? {...item, note: previous.note} : item;
    if (previous && previous.variantId === row.variantId && !sameVariant(previous, row))
      throw new Error('原规格信息已变化，请移除旧行再选择。');
    if (
      previous &&
      (previous.quantity !== row.quantity || previous.note !== row.note || rowKey(previous) !== key)
    ) {
      changes.push({previous, row});
    }
    if (editing !== null && editing !== key) next.delete(editing);
    next.set(key, row);
  }
  return {rows: [...next.values()], changes};
}

function sameVariant(a, b) {
  return (
    a.productId === b.productId &&
    a.sku === b.sku &&
    a.title === b.title &&
    a.variant === b.variant &&
    JSON.stringify(a.options) === JSON.stringify(b.options)
  );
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
