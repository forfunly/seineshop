import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import process from 'node:process';
import {variantHandle, modelAliases, sharedVariantHandle} from '../app/lib/variant-path.js';

function number(id, type) {
  const prefix = 'gid://shopify/' + type + '/';
  if (!id?.startsWith(prefix) || !/^\d+$/.test(id.slice(prefix.length)))
    throw Error('Invalid Shopify ID');
  return id.slice(prefix.length);
}
export function configureSharedModelRoutes(existing, productId) {
  const result = structuredClone(existing);
  const product = result[productId];
  if (!product) throw Error('Unknown product');
  product.sharedModel = true;
  for (const [id, record] of Object.entries(product.variants)) {
    product.variants[id] = [record[0], sharedVariantHandle(product.handle, record), record[2]];
  }
  return mergeRoutes(result, []);
}

export function mergeRoutes(existing, products) {
  const result = structuredClone(existing);
  if (!Array.isArray(products)) throw Error('Missing products');
  const seen = new Set();
  for (const p of products) {
    const id = number(p.id, 'Product');
    if (
      !p.variants?.nodes?.length ||
      p.variants.pageInfo?.hasNextPage !== false
    )
      throw Error('Incomplete variants');
    const row = (result[id] ??= {handle: p.handle, variants: {}});
    if (row.handle !== p.handle)
      throw Error('Handle migration requires review');
    if (p.variantTitles === true) row.variantTitles = true;
    if (p.singleVariantUrl === true) row.singleVariantUrl = true;
    for (const v of p.variants.nodes) {
      const vid = number(v.id, 'ProductVariant');
      if (seen.has(vid) || !v.selectedOptions?.length)
        throw Error('Duplicate or incomplete variant');
      seen.add(vid);
      const {Model, Color} = Object.fromEntries(
        v.selectedOptions.map((o) => [o.name, o.value]),
      );
      if (row.sharedModel && (v.selectedOptions.length !== 2 || !Model?.startsWith('iPhone ') || !Color))
        throw Error('Shared model URLs require original model and color');
      const generated = row.sharedModel
        ? sharedVariantHandle(p.handle, [v.sku, null, [Model, Color]])
        : variantHandle(p.handle, v.sku, v.selectedOptions);
      const prior = row.variants[vid];
      if (prior && prior[0] !== v.sku) throw Error('Permanent SKU changed');
      const record = (row.variants[vid] ??= [v.sku, generated]);
      if (
        v.selectedOptions.length === 2 &&
        (row.singleVariantUrl ? Boolean(Model) : Model?.startsWith('iPhone ')) &&
        Color &&
        !record[2]
      ) {
        if (record[1] !== generated)
          throw Error('Review original options before registering aliases');
        record.push([Model, Color]);
      }
    }
  }
  const paths = new Set(),
    skus = new Set(),
    ids = new Set();
  for (const p of Object.values(result)) {
    if (paths.has(p.handle)) throw Error('Duplicate handle');
    paths.add(p.handle);
    for (const [id, record] of Object.entries(p.variants)) {
      const [sku, alias] = record;
      if (ids.has(id) || skus.has(sku.toLowerCase()) || paths.has(alias))
        throw Error('Duplicate variant identity or URL');
      paths.add(alias);
      for (const link of Object.values(modelAliases(p.handle, record, p.sharedModel, p.singleVariantUrl))) {
        if (link === alias) continue;
        if (paths.has(link)) throw Error('Duplicate model URL');
        paths.add(link);
      }
      skus.add(sku.toLowerCase());
      ids.add(id);
    }
  }
  return result;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = new URL('../app/data/variant-routes.json', import.meta.url);
  try {
    let raw = '';
    for await (const chunk of process.stdin.setEncoding('utf8')) raw += chunk;
    const input = JSON.parse(raw);
    const existing = JSON.parse(readFileSync(file, 'utf8'));
    const productId = process.argv.find((arg) => arg.startsWith('--shared-model-product='))?.split('=')[1];
    const result = productId
      ? configureSharedModelRoutes(existing, productId)
      : mergeRoutes(existing, input.nodes);
    if (process.argv.includes('--write'))
      writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
    process.stdout.write(
      JSON.stringify({
        products: Object.keys(result).length,
        variants: Object.values(result).reduce(
          (n, p) => n + Object.keys(p.variants).length,
          0,
        ),
      }) + '\n',
    );
  } catch (error) {
    process.stderr.write(
      (error instanceof SyntaxError ? 'Invalid JSON' : error.message) + '\n',
    );
    process.exitCode = 1;
  }
}
