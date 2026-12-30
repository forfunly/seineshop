const COLOR_ALIASES = new Map(Object.entries({
  '蓝色': 'Blue', '绿色': 'Green', '橙色': 'Orange', '黄色': 'Yellow', '粉色': 'Pink', '透明': 'Transparent',
}));

export function catalogColorLabel(value) {
  const label = typeof value === 'string' ? value.trim() : '';
  return COLOR_ALIASES.get(label) || label;
}

export function catalogDisplayTitle(title = '') {
  return title.replace(/(\s[-–—]\s)([^-–—]+)$/, (suffix, separator, color) => {
    const translation = COLOR_ALIASES.get(color.trim());
    return translation ? separator + translation : suffix;
  });
}

// Use native options only. A shared model group remains one complete label.
export function productVariantDisplayTitle(title, selectedOptions = []) {
  const model = selectedOptions.find(({name}) => /^model$/i.test(name))?.value?.trim();
  const color = selectedOptions.find(({name}) => /^colou?r$/i.test(name))?.value?.trim();
  if (!model) {
    const style = selectedOptions.find(({name}) => /^style$/i.test(name))?.value?.trim();
    const details = [style, color ? catalogColorLabel(color) : null].filter(Boolean);
    return details.length ? `${title} – ${details.join(' – ')}` : title;
  }
  const base = title.replace(/\biPhone\b\s*/i, '').trim();
  return `${base} for ${model}${color ? ` – ${catalogColorLabel(color)}` : ''}`;
}
