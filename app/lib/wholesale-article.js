const stepIds = ['models', 'moq', 'samples', 'order-sheet'];
const guideTag =
  /^<(\/?)(h2|h3|p|ul|ol|li|a|div|table|thead|tbody|tr|th|td|strong|em|span)(\s[^>]*)?>$/i;
const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};

// Decode once for React text nodes only. Keep the merchant's HTML in the body.
function headingText(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-f]+);/gi, (match, key) => {
      if (!key.startsWith('#')) return entities[key.toLowerCase()];
      const code = Number(key.slice(1).replace(/^x/i, '0x'));
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
        ? String.fromCodePoint(code)
        : match;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

// Only split this guide at a top-level boundary. Its six sections are four
// steps (one worksheet in step four), questions, and the contact section.
export function wholesaleArticleParts(html) {
  const fallback = {steps: [], before: html ?? '', after: null};
  if (!html) return fallback;
  const headings = [];
  const stack = [];
  let tableFound = false;
  let textStart = 0;
  for (const tag of html.matchAll(/<[^<>]*>|</g)) {
    const [token] = tag;
    const match = guideTag.exec(token);
    if (!match || /\s(?:id|hidden)\b|wholesale-step/i.test(token)) {
      return fallback;
    }
    const [, closing, name, attrs = ''] = match;
    const type = name.toLowerCase();
    if (closing) {
      if (attrs.trim() || stack.pop() !== type) return fallback;
      if (type === 'h2') {
        const text = headingText(html.slice(textStart, tag.index));
        if (!text || headings.some((heading) => heading.text === text)) {
          return fallback;
        }
        headings.push({end: tag.index + token.length, text});
      }
      continue;
    }
    if (
      stack[0] === 'h2' &&
      (attrs.trim() || !['strong', 'em', 'span'].includes(type))
    ) {
      return fallback;
    }
    if (type === 'h2') {
      if (stack.length || attrs.trim() || headings.length === 6) return fallback;
      textStart = tag.index + token.length;
    }
    if (type === 'table') {
      if (tableFound || headings.length !== 4) return fallback;
      tableFound = true;
    }
    stack.push(type);
  }
  if (stack.length || headings.length !== 6 || !tableFound) return fallback;

  const steps = stepIds.map((id, index) => [id, headings[index].text]);
  const end = headings[3].end;
  let index = 0;
  const before = html
    .slice(0, end)
    .replace(
      /<h2\s*>/gi,
      () => `<h2 id="${stepIds[index++]}" class="wholesale-step">`,
    );
  return {steps, before, after: html.slice(end)};
}
