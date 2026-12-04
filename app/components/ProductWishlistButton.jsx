import {useId} from 'react';
import {useLocale} from '~/lib/i18n';
import {toggleFavorite, useWishlist} from '~/lib/wishlist';

/** @param {{handle: string}} props */
export function ProductWishlistButton({handle}) {
  const {t} = useLocale();
  const saved = useWishlist().includes(handle);
  const scopeId = useId();
  return (
    <div className="pdp-wishlist-control">
      <button
        type="button"
        className="pdp-wishlist-button"
        aria-pressed={saved}
        aria-describedby={scopeId}
        onClick={() => toggleFavorite(handle)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false">
          <path d="M12 20S3 14.5 3 8.8a4.5 4.5 0 0 1 9-1.2 4.5 4.5 0 0 1 9 1.2C21 14.5 12 20 12 20Z" />
        </svg>
        {t('Add to Wishlist')}
      </button>
      <p role="status" aria-live="polite" aria-atomic="true" className="pdp-wishlist-status">
        {t(saved ? 'In your wishlist' : 'Not in your wishlist')}
      </p>
      <p id={scopeId} className="pdp-wishlist-scope">{t('Saved on this device.')}</p>
    </div>
  );
}
