import {Fragment} from 'react';
import {Link} from 'react-router';
import {useLocale} from '~/lib/i18n';
import {collectionBreadcrumbs} from '~/lib/collection-hierarchy';

export function CollectionBreadcrumbs({collection, className = 'browse-breadcrumb', separator = '/'}) {
  const {t, localize} = useLocale();
  const crumbs = collectionBreadcrumbs(collection);
  return <nav className={className} style={{flexWrap: 'wrap'}} aria-label={t('Breadcrumb')}>
    {crumbs.map(({title, path}, index) => <Fragment key={path}>
      {index > 0 && separator && <span aria-hidden="true">{separator}</span>}
      {index === crumbs.length - 1
        ? <span aria-current="page">{t(title)}</span>
        : <Link to={localize(path)}>{t(title)}</Link>}
    </Fragment>)}
  </nav>;
}
