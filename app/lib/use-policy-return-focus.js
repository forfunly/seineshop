import {useEffect, useRef} from 'react';
import {useLocation, useNavigationType} from 'react-router';

// Only keep recent in-app departures; no customer data or persistent storage.
const departures = new Map();
const policyTargets = ['/policies/shipping-policy', '/policies/refund-policy'];

/** Restore an explicitly allowed link only on return to its exact history entry. */
export function usePolicyReturnFocus(allowedTargets = policyTargets) {
  const {key, pathname, search, hash} = useLocation();
  const navigationType = useNavigationType();
  const policyFocusRef = useRef(null);
  const url = pathname + search + hash;
  const recorded = departures.get(key);
  // Read-only render snapshot for a native dialog's initial focus. Reading does
  // not consume the departure or weaken the deferred focus guard below.
  const returnPolicyTarget = navigationType === 'POP' && recorded?.url === url &&
    allowedTargets.includes(recorded.target) ? recorded.target : null;

  function rememberPolicyFocus(event) {
    const link = event.currentTarget;
    const target = link.getAttribute('data-policy-return-focus');
    if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      (link.target && link.target !== '_self') || link.hasAttribute('download') ||
      !allowedTargets.includes(target)) return;
    departures.delete(key);
    departures.set(key, {url, target});
    if (departures.size > 50) departures.delete(departures.keys().next().value);
  }

  useEffect(() => {
    const departure = departures.get(key);
    if (navigationType !== 'POP' || departure?.url !== url) return;
    const root = policyFocusRef.current;
    if (!root) return;
    const document = root.ownerDocument;
    const view = document.defaultView;
    // Run after the router's scroll restoration; cancel if navigation changes.
    const frame = view.requestAnimationFrame(() => {
      departures.delete(key);
      if (!root.isConnected ||
        (document.activeElement && document.activeElement !== document.body &&
          document.activeElement !== document.documentElement)) return;
      const link = [...root.querySelectorAll('[data-policy-return-focus]')]
        .find((element) => element.getAttribute('data-policy-return-focus') === departure.target);
      if (!link) return;
      const details = link.closest('details');
      if (details) details.open = true;
      link.focus({preventScroll: true});
    });
    return () => view.cancelAnimationFrame(frame);
  }, [key, navigationType, url]);

  return {policyFocusRef, rememberPolicyFocus, returnPolicyTarget};
}
