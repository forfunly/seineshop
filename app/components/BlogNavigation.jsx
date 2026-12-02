import '~/styles/journal.css';
import {useEffect, useId, useRef, useState} from 'react';
import {Link} from 'react-router';
import {blogTags} from '~/lib/journal';
import {useLocale} from '~/lib/i18n';
import {blogNavigation} from '~/data/blog-navigation';
import {categoryPath, categoryBreadcrumbs} from '~/lib/blog-categories';

export function BlogNavigation({category = 'latest', subcategory}) {
  const {t, localize} = useLocale();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const navigationRef = useRef(null);
  const close = () => {setOpen(false); triggerRef.current?.focus();};
  useEffect(() => {setOpen(false);}, [category, subcategory]);
  useEffect(() => {
    if (!open) return;
    const mobile = window.matchMedia('(max-width: 760px)');
    if (!mobile.matches) {setOpen(false); return;}
    const panel = navigationRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => [...panel.querySelectorAll('button, a[href], summary')].filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
    focusable()[0]?.focus();
    const keydown = (event) => {
      if (event.key === 'Escape') {event.preventDefault(); setOpen(false); triggerRef.current?.focus();}
      if (event.key !== 'Tab') return;
      const items = focusable();
      const first = items[0], last = items.at(-1);
      if (!panel.contains(document.activeElement)) {event.preventDefault(); (event.shiftKey ? last : first)?.focus();}
      else if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus();}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus();}
    };
    const resized = () => {if (!mobile.matches) setOpen(false);};
    document.addEventListener('keydown', keydown);
    mobile.addEventListener('change', resized);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', keydown);
      mobile.removeEventListener('change', resized);
    };
  }, [open]);
  return <div ref={navigationRef} className="blog-category-navigation" role={open ? 'dialog' : 'navigation'} aria-modal={open ? true : undefined} aria-label={t('Blog categories')} data-open={open}>
    <button ref={triggerRef} className="blog-category-toggle" type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((value) => !value)}>
      <span className="blog-category-menu-icon" aria-hidden="true"><span /><span /><span /></span>
      {t('Blog categories')}
    </button>
    {open && <button className="blog-category-backdrop" type="button" tabIndex={-1} aria-label={t('Close')} onClick={close} />}
    <div ref={panelRef} id={menuId} className="blog-category-panel">
    <ul>{blogNavigation.map((item) => <li key={item.handle}>
      {item.children ? <details key={`${item.handle}-${category}-${subcategory || ''}`} open={category === item.handle}>
        <summary>{t(item.title)}</summary>
        <Link to={localize(categoryPath(item.handle))} aria-current={category === item.handle && !subcategory ? 'page' : undefined}>{t(item.title)}</Link>
        <ul>{item.children.map((child) => <li key={child.handle}>
          <Link to={localize(categoryPath(item.handle, child.handle))} aria-current={subcategory === child.handle && category === item.handle ? 'page' : undefined}>{t(child.title)}</Link>
        </li>)}</ul>
      </details> : <Link to={localize(categoryPath(item.handle))} aria-current={category === item.handle ? 'page' : undefined}>{t(item.title)}</Link>}
    </li>)}</ul></div>
  </div>;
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
