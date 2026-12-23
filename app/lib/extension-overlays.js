// React 18 rejects extra siblings of head/body when hydrating the document,
// but leaves trailing nodes inside body alone. Preserve the original hosts.
const OVERLAYS = 'div#immersive-translate-popup, plasmo-csui#aitdk-sidebar';

export function moveExtensionOverlays({documentElement, body}) {
  if (!body) return;
  for (const node of Array.from(documentElement.children)) {
    if (!node.matches(OVERLAYS)) continue;
    if (body.moveBefore) body.moveBefore(node, null);
    else body.appendChild(node);
  }
}
