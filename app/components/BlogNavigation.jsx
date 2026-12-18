import {useEffect, useId, useRef, useState} from 'react';
import {Form, Link, useLocation} from 'react-router';
import {blogTags} from '~/lib/journal';
import {useLocale} from '~/lib/i18n';
import {blogNavigation} from '~/data/blog-navigation';
import {categoryPath, categoryBreadcrumbs, articleCategories} from '~/lib/blog-categories';

const groups = blogNavigation.filter((item) => item.children);
const Chevron = () => <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;

export function BlogNavigation({category = 'latest', subcategory, search = ''}) {
  const {t, localize, locale} = useLocale();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [nested, setNested] = useState('');
  const [visible, setVisible] = useState(3);
  const [flyoutRight, setFlyoutRight] = useState(false);
  const menuId = useId();
  const triggerRef = useRef(null);
  const navigationRef = useRef(null);
  const measureRef = useRef(null);
  const closeTimer = useRef(null);
  const close = () => {setOpen(false); triggerRef.current?.focus();};
  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const openGroup = (handle) => {cancelClose(); setActive(handle); setNested('');};
  const queueClose = () => {cancelClose(); closeTimer.current = window.setTimeout(() => {setActive(''); setNested('');}, 180);};
  useEffect(() => {setOpen(false); setActive(''); setNested('');}, [location.pathname, location.search]);
  useEffect(() => {
    const root = navigationRef.current;
    const calculate = () => {
      const measure = measureRef.current;
      if (!measure || !root.isConnected) return;
      const widths = [...measure.children].map((item) => item.getBoundingClientRect().width);
      const searchWidth = root.querySelector('.blog-search').getBoundingClientRect().width;
      const budget = root.clientWidth - searchWidth - widths[0] - widths[1] - widths.at(-1) - 16;
      let used = 0, count = 0;
      for (const width of widths.slice(2, -1)) {if (used + width > budget) break; used += width; count++;}
      // The overflow control is unnecessary if every category fits without it.
      if (used + (widths.slice(2, -1).slice(count).reduce((a, b) => a + b, 0)) <= budget + widths.at(-1)) count = groups.length;
      setVisible(count);
      setActive(''); setNested('');
    };
    const observer = new ResizeObserver(calculate);
    observer.observe(root);
    let disposed = false;
    document.fonts?.ready.then(() => {if (!disposed) calculate();});
    calculate();
    return () => {disposed = true; observer.disconnect(); window.clearTimeout(closeTimer.current);};
  }, [locale.code]);
  useEffect(() => {
    const outside = (event) => {if (!navigationRef.current?.contains(event.target)) {setActive(''); setNested('');}};
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  useEffect(() => {
    if (!active) return;
    const keydown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      const handle = nested || active;
      if (nested) setNested(''); else setActive('');
      navigationRef.current.querySelector(`[data-blog-trigger="${handle}"]`)?.focus();
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [active, nested]);
  useEffect(() => {
    if (!open) return;
    const mobile = window.matchMedia('(max-width: 760px)');
    if (!mobile.matches) {setOpen(false); return;}
    const panel = navigationRef.current;
    const fitPanel = () => {
      if (triggerRef.current && panel.isConnected) panel.style.setProperty('--blog-panel-height', `${Math.max(160, window.innerHeight - triggerRef.current.getBoundingClientRect().bottom - 16)}px`);
    };
    fitPanel();
    window.addEventListener('resize', fitPanel);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => [...panel.querySelectorAll('button, a[href], summary, input')].filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
    triggerRef.current?.focus();
    const keydown = (event) => {
      if (event.key === 'Escape') {event.preventDefault(); setOpen(false); triggerRef.current?.focus();}
      if (event.key !== 'Tab') return;
      const items = focusable(), first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus();}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus();}
    };
    const resized = () => {if (!mobile.matches) setOpen(false);};
    document.addEventListener('keydown', keydown);
    mobile.addEventListener('change', resized);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('resize', fitPanel);
      document.removeEventListener('keydown', keydown);
      mobile.removeEventListener('change', resized);
    };
  }, [open]);
  const current = (parent, child) => category === parent && subcategory === child ? 'page' : undefined;
  const children = (item) => <ul className="blog-flyout" id={`${menuId}-${item.handle}`}>
    {item.children.map((child) => <li key={child.handle}><Link to={localize(categoryPath(item.handle, child.handle))} aria-current={current(item.handle, child.handle)}>{t(child.title)}</Link></li>)}
  </ul>;
  const chooseSide = (element) => {
    const rect = element.closest('.blog-nav-group').getBoundingClientRect();
    setFlyoutRight(rect.right + 280 <= window.innerWidth - 8 || rect.left < 280);
  };
  const toggleKey = (event, handle, second = false) => {
    if (event.key === 'ArrowDown' || (second && event.key === 'ArrowRight')) {
      event.preventDefault();
      if (second) {chooseSide(event.currentTarget); setNested(handle);} else openGroup(handle);
      requestAnimationFrame(() => document.getElementById(`${menuId}-${handle}`)?.querySelector('a,button')?.focus());
    }
  };
  const group = (item, second = false) => <li key={item.handle} className="blog-nav-group" data-active={category === item.handle} data-expanded={(second ? nested : active) === item.handle} data-flyout-right={second && flyoutRight}
    onPointerEnter={(event) => {if (event.pointerType !== 'mouse') return; if (second) {chooseSide(event.currentTarget); cancelClose(); setNested(item.handle);} else openGroup(item.handle);}}>
    <div className="blog-nav-heading">
      <Link to={localize(categoryPath(item.handle))} aria-current={current(item.handle)}>{t(item.title)}</Link>
      <button type="button" aria-label={`${t('Blog categories')}: ${t(item.title)}`} aria-expanded={(second ? nested : active) === item.handle} aria-controls={`${menuId}-${item.handle}`} data-blog-trigger={item.handle}
        onKeyDown={(event) => toggleKey(event, item.handle, second)}
        onClick={(event) => {cancelClose(); if (second) {chooseSide(event.currentTarget); setNested(nested === item.handle ? '' : item.handle);} else {setActive(active === item.handle ? '' : item.handle); setNested('');}}}><Chevron /></button>
    </div>{children(item)}
  </li>;
  return <div ref={navigationRef} className="blog-category-navigation" role={open ? 'dialog' : 'navigation'} aria-modal={open ? true : undefined} aria-label={t('Blog categories')} data-open={open}
    onBlur={(event) => {if (!event.currentTarget.contains(event.relatedTarget)) {setActive(''); setNested('');}}}>
    <button ref={triggerRef} className="blog-category-toggle" type="button" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((value) => !value)}>
      <span className="blog-category-menu-icon" aria-hidden="true"><span /><span /><span /></span>{t('Blog categories')}
    </button>
    {open && <button className="blog-category-backdrop" type="button" tabIndex={-1} aria-label={t('Close')} onClick={close} />}
    <div id={menuId} className="blog-category-panel">
      <ul className="blog-desktop-menu" onPointerEnter={cancelClose} onPointerLeave={(event) => {if (event.pointerType === 'mouse') queueClose();}}>
        <li className="blog-nav-home"><Link to={localize('/blog/')}>{t('Blog')}</Link></li>
        <li className="blog-nav-latest" onPointerEnter={(event) => {if (event.pointerType === 'mouse') openGroup('');}}><Link to={localize('/blog/')} aria-current={current('latest')}>{t('Latest')}</Link></li>
        {groups.slice(0, visible).map((item) => group(item))}
        {visible < groups.length && <li className="blog-nav-more" data-expanded={active === 'more'} onPointerEnter={(event) => {if (event.pointerType === 'mouse') openGroup('more');}}>
          <button type="button" aria-label={t('More categories')} aria-controls={`${menuId}-more`} aria-expanded={active === 'more'} data-blog-trigger="more" onKeyDown={(event) => toggleKey(event, 'more')} onClick={() => {cancelClose(); setActive(active === 'more' ? '' : 'more'); setNested('');}}><span aria-hidden="true">•••</span></button>
          <ul id={`${menuId}-more`} className="blog-flyout blog-overflow">{groups.slice(visible).map((item) => group(item, true))}</ul>
        </li>}
      </ul>
      <div className="blog-mobile-menu">
        <Link to={localize('/blog/')}>{t('Blog')}</Link>
        <Link to={localize('/blog/')} aria-current={current('latest')}>{t('Latest')}</Link>
        {groups.map((item) => <details key={`${location.pathname}-${item.handle}`} open={category === item.handle}>
          <summary>{t(item.title)}</summary>
          <Link to={localize(categoryPath(item.handle))} aria-current={current(item.handle)}>{t(item.title)}</Link>
          <ul>{item.children.map((child) => <li key={child.handle}><Link to={localize(categoryPath(item.handle, child.handle))} aria-current={current(item.handle, child.handle)}>{t(child.title)}</Link></li>)}</ul>
        </details>)}
      </div>
      <Form key={search} role="search" aria-label={t('Search Blog')} className="blog-search" action={localize('/blog/')} method="get">
        <label className="visually-hidden" htmlFor={`${menuId}-search`}>{t('Search Blog')}</label>
        <input data-clarity-mask="true" id={`${menuId}-search`} name="q" type="search" maxLength={200} placeholder={t('Search Blog')} defaultValue={search} />
        <button type="submit" aria-label={t('Search Blog')}><svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="m12 12 5 5" stroke="currentColor" strokeWidth="1.5"/></svg></button>
      </Form>
    </div>
    <div ref={measureRef} className="blog-nav-measure" aria-hidden="true">
      <span className="blog-nav-home">{t('Blog')}</span><span>{t('Latest')}</span>
      {groups.map((item) => <span className="blog-measure-group" key={item.handle}>{t(item.title)}<Chevron /></span>)}<span>•••</span>
    </div>
  </div>;
}

export function BlogBreadcrumbs({article, category}) {
  const {t, localize} = useLocale();
  const trail = article ? categoryBreadcrumbs(article) : category ? [
    ...(category.parent.handle !== 'latest' ? [{title: category.parent.title, path: categoryPath(category.parent.handle)}] : []),
    ...(category.child ? [{title: category.child.title, path: categoryPath(category.parent.handle, category.child.handle)}] : []),
  ] : [];
  const assignment = article && articleCategories(article);
  const topics = article?.tags?.filter((tag) => tag.handle && blogTags().some((known) => known.handle === tag.handle)) || [];
  return <><nav className="journal-breadcrumb" aria-label={t('Breadcrumb')}>
    <Link to={localize('/')}>{t('Home')}</Link><span aria-hidden="true"> / </span>
    <Link to={localize('/blog/')} aria-current={!article && category?.parent.handle === 'latest' ? 'page' : undefined}>{t('Blog & News')}</Link>
    {trail.map((item, index) => <span key={item.path}> / <Link to={localize(item.path)} aria-current={!article && index === trail.length - 1 ? 'page' : undefined}>{t(item.title)}</Link></span>)}
    {article && <span aria-current="page"> / {t(article.title)}</span>}
  </nav>
    {article && <BlogNavigation category={assignment?.parent.handle || ''} subcategory={assignment?.child?.handle} />}
    {topics.length > 0 && <nav className="journal-tags" aria-label={t('Blog topics')}>
      {topics.map((tag) => <Link key={tag.handle} to={localize(`/blog/tag/${tag.handle}`)}>{t(tag.title)}</Link>)}
    </nav>}
  </>;
}
