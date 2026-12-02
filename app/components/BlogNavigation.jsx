import '~/styles/journal.css';
import {Link} from 'react-router';
import {blogTags} from '~/lib/journal';
import {useLocale} from '~/lib/i18n';
import {blogNavigation} from '~/data/blog-navigation';
import {categoryPath, categoryBreadcrumbs} from '~/lib/blog-categories';

export function BlogNavigation({category = 'latest', subcategory}) {
  const {t, localize} = useLocale();
  return <nav className="blog-category-navigation" aria-label={t('Blog categories')}>
    <ul>{blogNavigation.map((item) => <li key={item.handle}>
      {item.children ? <details key={`${item.handle}-${category}-${subcategory || ''}`} open={category === item.handle}>
        <summary>{t(item.title)}</summary>
        <Link to={localize(categoryPath(item.handle))} aria-current={category === item.handle && !subcategory ? 'page' : undefined}>{t(item.title)}</Link>
        <ul>{item.children.map((child) => <li key={child.handle}>
          <Link to={localize(categoryPath(item.handle, child.handle))} aria-current={subcategory === child.handle && category === item.handle ? 'page' : undefined}>{t(child.title)}</Link>
        </li>)}</ul>
      </details> : <Link to={localize(categoryPath(item.handle))} aria-current={category === item.handle ? 'page' : undefined}>{t(item.title)}</Link>}
    </li>)}</ul>
  </nav>;
}

export function BlogBreadcrumbs({article, category}) {
  const {t, localize} = useLocale();
  const trail = article ? categoryBreadcrumbs(article) : category ? [
    ...(category.parent.handle !== 'latest' ? [{title: category.parent.title, path: categoryPath(category.parent.handle)}] : []),
    ...(category.child ? [{title: category.child.title, path: categoryPath(category.parent.handle, category.child.handle)}] : []),
  ] : [];
  const topics = article?.tags?.filter((tag) => tag.handle && blogTags().some((known) => known.handle === tag.handle)) || [];
  return <><nav className="journal-breadcrumb" aria-label={t('Breadcrumb')}>
    <Link to={localize('/')}>{t('Home')}</Link><span aria-hidden="true"> / </span>
    <Link to={localize('/blogs/journal')} aria-current={!article && category?.parent.handle === 'latest' ? 'page' : undefined}>{t('Blog & News')}</Link>
    {trail.map((item, index) => <span key={item.path}> / <Link to={localize(item.path)} aria-current={!article && index === trail.length - 1 ? 'page' : undefined}>{t(item.title)}</Link></span>)}
    {article && <span aria-current="page"> / {t(article.title)}</span>}
  </nav>
    {topics.length > 0 && <nav className="journal-tags" aria-label={t('Blog topics')}>
      {topics.map((tag) => <Link key={tag.handle} to={localize(`/blogs/tag/${tag.handle}`)}>{t(tag.title)}</Link>)}
    </nav>}
  </>;
}
