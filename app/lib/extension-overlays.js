// React 18 rejects extra siblings of head/body when hydrating the document,
// but leaves trailing nodes inside body alone. Preserve the original hosts.
const OVERLAYS = 'div#immersive-translate-popup, plasmo-csui#aitdk-sidebar';

export function watchExtensionOverlays({documentElement, body}) {
  if (!body) return () => {};

  function moveHost(node) {
    if (node.parentNode !== documentElement || !node.matches?.(OVERLAYS))
      return;
    if (body.moveBefore) body.moveBefore(node, null);
    else body.appendChild(node);
  }

  // Moving one host can trigger another extension before React's first commit.
  // Watch only additions directly under html, never changes inside body.
  const observer = new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach(moveHost);
  });
  observer.observe(documentElement, {childList: true});
  Array.from(documentElement.children).forEach(moveHost);
  return () => observer.disconnect();
}
