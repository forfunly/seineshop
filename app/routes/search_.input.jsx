import {Link, useLocation} from 'react-router';
import {GlobalSearch} from '~/components/GlobalSearch';
import {useLocale} from '~/lib/i18n';
import {searchReturnUrl} from '~/lib/mobile-search';
import {useEffect, useState} from 'react';

export const handle = {compactSearchInput: true};

export function loader() {
  return new Response('{}', {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, follow'}});
}
export default function SearchInput() {
  const location = useLocation();
  const {t, localize} = useLocale();
  const [back, setBack] = useState(localize('/'));
  useEffect(() => {setBack(searchReturnUrl(window, location.state?.searchInputSource, location.pathname));}, [location.key, location.pathname, location.state]);
  return <section className="search-input-page">
    <Link className="search-input-back search-input-back--desktop" to={back} replace aria-label={t('Back')}>← {t('Back')}</Link>
    <h1>{t('Search')}</h1>
    <GlobalSearch inputPage mobileBack={<Link className="search-input-back search-input-back--mobile" to={back} replace aria-label={t('Back')}>←</Link>} />
  </section>;
}
