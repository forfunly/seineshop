/** Normalize the simple definition lists produced by catalog imports. */
const plainText = (html) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").trim();

/** Read only the complete, public customer-price section. Never infer checkout discounts. */
export function descriptionQuoteTiers(html = '') {
  const sections = [...html.matchAll(/<section\b[^>]*aria-label="Volume pricing"[^>]*>([\s\S]*?)<\/section>/g)];
  if (sections.length !== 1) return [];
  const body = sections[0][1];
  if (!body.includes('based on the quantity of a single SKU.') ||
      !body.includes('They are not applied automatically at checkout.')) return [];
  const items = [...body.matchAll(/<li>([^<]+)<\/li>/g)];
  if (items.length < 2 || items.length > 8) return [];
  const tiers = [];
  for (const [, text] of items) {
    const match = /^(\d[\d,]*)(?:–(\d[\d,]*)| pieces or more)(?: pieces)?: USD (\d+\.\d{2}) each( \(request a quote\))?$/.exec(text);
    if (!match) return [];
    const minimumQuantity = Number(match[1].replaceAll(',', ''));
    const maximumQuantity = match[2] ? Number(match[2].replaceAll(',', '')) : null;
    const amount = match[3];
    const quoteOnly = Boolean(match[4]);
    const previous = tiers.at(-1);
    if (!Number.isSafeInteger(minimumQuantity) || minimumQuantity < 1 ||
        (maximumQuantity !== null && (!Number.isSafeInteger(maximumQuantity) || maximumQuantity < minimumQuantity)) ||
        !Number.isFinite(Number(amount)) || Number(amount) <= 0 ||
        (previous ? previous.maximumQuantity === null || minimumQuantity !== previous.maximumQuantity + 1 ||
          Number(amount) > Number(previous.price.amount) || !quoteOnly : minimumQuantity !== 1 || quoteOnly)) return [];
    tiers.push({minimumQuantity, maximumQuantity, price: {amount, currencyCode: 'USD'}, quoteOnly});
  }
  return tiers.at(-1).maximumQuantity === null ? tiers : [];
}

export function prepareProductDetails(html = '') {
  /** @type {Array<[string, string]>} */
  const rows = [];
  let description = html.replace(/<dl\b[^>]*>([\s\S]*?)<\/dl>/gi, (original, body) => {
    const pairs = [...body.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/gi)];
    // Preserve unfamiliar markup instead of dropping any product information.
    const remainder = body.replace(/<dt\b[^>]*>[\s\S]*?<\/dt>\s*<dd\b[^>]*>[\s\S]*?<\/dd>/gi, '').trim();
    if (!pairs.length || remainder || pairs.some(([, key, value]) => /<(?!br\s*\/?>)[^>]+>/i.test(key + value))) return original;
    for (const [, key, value] of pairs) rows.push([plainText(key), plainText(value.replace(/<br\s*\/?>/gi, '; '))]);
    return '';
  });
  description = description.replace(/<p>Package contents:\s*([^<]*)<\/p>/gi, (_, value) => {
    rows.push(['Package contents', plainText(value)]);
    return '';
  });
  // Imported plain-text paragraphs contain newline-separated features.
  description = description.replace(/<p>([^<]*)<\/p>/gi, (_, content) => {
    const lines = content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    return lines.length > 1 ? lines.map((line) => `<p>${line}</p>`).join('') : `<p>${content}</p>`;
  });
  return {description, rows: rows.filter(([key, value]) => key && value)};
}
