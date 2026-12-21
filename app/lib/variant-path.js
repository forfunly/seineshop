// Generate once from the English catalog. Never parse hyphenated names at runtime.
function slug(value) {
  if (typeof value !== 'string') throw new Error('Missing URL value');
  const token = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!token) throw new Error('Empty URL token');
  return token;
}

export function variantHandle(handle, sku, options) {
  if (
    typeof sku !== 'string' ||
    slug(handle) !== handle ||
    !/^ss-?[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(sku)
  )
    throw new Error('Expected canonical handle and permanent Seine Shop SKU');
  const priority = (name) =>
    ({model: 0, color: 2, colour: 2})[name.toLowerCase()] ?? 1;
  const parts = [handle];
  for (const {value} of [...options].sort(
    (a, b) => priority(a.name) - priority(b.name),
  )) {
    if (value === 'Default Title') continue;
    const token = slug(value);
    parts.push(
      handle.endsWith('-iphone') ? token.replace(/^iphone-/, '') : token,
    );
  }
  return [...parts, slug(sku)].join('-');
}

// The third registry field freezes the original English model and color.
export function modelAliases(handle, [sku, original, dimensions]) {
  if (!dimensions) return {};
  const [group, color] = dimensions;
  const parts = group.split(/\s*\/\s*/);
  const aliases = {};
  for (const part of parts) {
    if (!part) throw Error('Missing model');
    const model = /^iPhone /i.test(part) ? part : 'iPhone ' + part;
    if (Object.hasOwn(aliases, model)) throw Error('Duplicate model');
    aliases[model] =
      parts.length === 1
        ? original
        : variantHandle(handle, sku, [
            {name: 'Model', value: model},
            {name: 'Color', value: color},
          ]);
  }
  return aliases;
}
