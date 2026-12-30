// Keep API batch limits separate from the complete source-SKU manifest.
export function reviewedImageFilename(handle, index, sourceUrl) {
  const extension = new URL(sourceUrl).pathname.match(/\.(jpe?g|png|webp|gif)$/i)?.[1]?.toLowerCase();
  if (!extension) throw Error('Unsupported original image extension');
  return `${handle}-${index + 1}.${extension}`;
}
export function missingVariantBatches(expected, existing, size = 200) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 250) throw Error('Invalid batch size');
  const desired = new Set(expected.map((v) => v.sku));
  const present = new Set(existing.map((v) => v.sku));
  if (desired.size !== expected.length || present.size !== existing.length) throw Error('Duplicate SKU');
  if (existing.some((v) => !desired.has(v.sku))) throw Error('Unexpected existing SKU');
  const missing = expected.filter((v) => !present.has(v.sku));
  const batches = [];
  for (let offset = 0; offset < missing.length; offset += size) batches.push(missing.slice(offset, offset + size));
  return batches;
}
