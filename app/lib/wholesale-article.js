const stepIds = ['models', 'moq', 'samples', 'order-sheet'];
const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};

// Accept only the markup used by this guide. Never repair or sanitize the
// merchant's HTML: an unsupported attribute or tag cancels the entire split.
const guideTag =
  /^<(\/?)(h2|h3|p|ul|ol|li|a|div|table|thead|tbody|tr|th|td|strong|em|span)([ \t\n\r][^>]*)?>$/i;

// Match a full set of quoted attributes in any order, without treating
// names inside another value (or data-href) as the actual attribute.
const permittedAttributes = {
  a: {href: /^mailto:hello@seineshop\.com$/},
  th: {scope: /^col$/},
  div: {
    role: /^region$/,
    tabindex: /^0$/,
    'aria-label': /[\p{L}\p{N}]/u,
    style: /^overflow-x:\s*auto;?$/,
  },
};

function validAttributes(type, raw) {
  const expected = permittedAttributes[type];
  if (!expected) return !/[^ \t\n\r]/.test(raw);
  const missing = new Set(Object.keys(expected));
  const attr = /[ \t\n\r]+([a-z-]+)=(?:"([^"]*)"|'([^']*)')/gy;
  let offset = 0;
  for (const match of raw.matchAll(attr)) {
    const [token, key, doubleQuoted, singleQuoted] = match;
    if (
      !missing.delete(key) ||
      !expected[key].test(doubleQuoted ?? singleQuoted)
    ) {
      return false;
    }
    offset += token.length;
  }
  return !missing.size && !/[^ \t\n\r]/.test(raw.slice(offset));
}

// Decode text runs separately, before joining inline formatting. Don't guess
// how a browser will parse an unsupported name or an invalid numeric reference.
function decodeText(text) {
  const decoded = text.replace(
    /&(?:(amp|lt|gt|quot|apos|nbsp|#\d+|#[xX][\da-fA-F]+);|(?=[a-zA-Z0-9#]))/g,
    (_, key) => {
      if (!key) return '\uFFFD';
      if (key[0] !== '#') return entities[key];
      const code = Number(key.slice(1).replace(/^x/i, '0x'));
      return code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
        ? String.fromCodePoint(code)
        : '\uFFFD';
    },
  );
  return /[\p{Cc}\uFFFD]/u.test(decoded.replace(/[\n\r\t]/g, ''))
    ? null
    : decoded;
}

const containers = ['div', 'table', 'thead', 'tbody', 'tr', 'ul', 'ol'];

// Each text block must actually contain readable copy. The worksheet shape
// corresponds to the three illustrated examples, in their published order.
function completeBlock({type, children, text}, parent) {
  const shape = children.join(' ');
  switch (type) {
    case 'div':
      return shape === 'table';
    case 'table':
      return shape === 'thead tbody';
    case 'thead':
      return shape === 'tr';
    case 'tbody':
      return shape === 'tr tr tr';
    case 'tr': {
      const expected = parent === 'thead' ? 'th' : 'td';
      return (
        children.length === 8 && children.every((cell) => cell === expected)
      );
    }
    case 'ul':
    case 'ol':
      return children.length > 0 && children.every((child) => child === 'li');
    default:
      return (
        /[\p{L}\p{N}]/u.test(
          text.replace(/\p{Default_Ignorable_Code_Point}/gu, ''),
        ) &&
        children.every(
          (child) =>
            ['strong', 'em', 'span'].includes(child) ||
            (type === 'p' && child === 'a'),
        )
      );
  }
}

// Introduction, three steps, worksheet, questions, contact. Only top-level
// blocks count, so the gallery never splits an open element.
const sections = [
  /^(?:p )*$/,
  /^(?:p )+(?:ul (?:p )*)?$/,
  /^(?:p )+(?:ol (?:p )*)?$/,
  /^(?:p )+(?:ul (?:p )*)?$/,
  /^(?:p )+div (?:p )*$/,
  /^(?:h3 p )+$/,
  /^(?:p )+$/,
];

export function wholesaleArticleParts(html) {
  const fallback = {steps: [], before: html ?? '', after: null};
  if (typeof html !== 'string' || !html) return fallback;
  const headings = [];
  const stack = [];
  let section = '';
  let hasContact = false;
  for (const token of html.matchAll(/<[^<>]*>|[^<]+|</g)) {
    const [raw] = token;
    if (!raw.startsWith('<')) {
      const block = stack.at(-1);
      if (!block || containers.includes(block.type)) {
        if (raw.trim()) return fallback;
        continue;
      }
      const text = decodeText(raw);
      if (text === null) return fallback;
      block.text += text;
      continue;
    }

    const match = guideTag.exec(raw);
    if (!match) return fallback;
    const [, closing, name, attrs = ''] = match;
    const type = name.toLowerCase();
    if (!closing) {
      if (!validAttributes(type, attrs)) return fallback;
      if (type === 'a') {
        if (headings.length !== 6 || hasContact) return fallback;
        hasContact = true;
      }
      stack.push({type, text: '', children: []});
      continue;
    }

    const block = stack.pop();
    const parent = stack.at(-1);
    if (
      /[^ \t\n\r]/.test(attrs) ||
      block?.type !== type ||
      !completeBlock(block, parent?.type)
    ) {
      return fallback;
    }
    if (parent) {
      parent.children.push(type);
      if (!containers.includes(parent.type)) parent.text += block.text;
    } else if (type === 'h2') {
      const text = block.text.replace(/\s+/g, ' ').trim();
      if (
        headings.length >= 6 ||
        !sections[headings.length].test(section) ||
        headings.some((heading) => heading.text === text)
      ) {
        return fallback;
      }
      headings.push({end: token.index + raw.length, text});
      section = '';
    } else {
      section += type + ' ';
    }
  }
  if (
    stack.length ||
    headings.length !== 6 ||
    !sections[6].test(section) ||
    !hasContact
  ) {
    return fallback;
  }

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
