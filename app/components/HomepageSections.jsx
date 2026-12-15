import {useEffect, useId, useRef, useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {useLocale} from '~/lib/i18n';
import {categories} from '~/data/navigation';
import {HOME_SERVICES, HOME_FEATURES, HOME_SECTIONS, HOME_SLIDES} from '~/data/homepage';
import {CategoryIcon} from './CategoryIcon';
import {CollectionProductCard} from './BestSellerQuickView';
import {HeaderIcon} from './HeaderIcon';

export function ServiceIcon({name}) {
  const shapes = {
    cart: <><path d="M3 3h2l3 12h11l3-9H6M9 19h.01M18 19h.01"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
    support: <><path d="M3 13v-2a9 9 0 0 1 18 0v2M4 12h3v7H4zM17 12h3v7h-3zM17 20c-1 2-3 2-5 2"/></>,
    sourcing: <><rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M8 10h8M8 14h5m-5 4h6"/></>,
    custom: <><path d="m4 19 15-15 2 2L6 21H3v-3M4 3l17 17M3 4l2-2 5 5-3 3M15 16l3-3 4 4-3 3"/></>,
    package: <><path d="m3 7 9-5 9 5v12l-9 4-9-4V7Zm0 0 9 5 9-5M12 12v11M8 4l9 5v5"/></>,
    category: <><path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/></>,
    brands: <><path d="m3 8 4-5h10l4 5-9 14L3 8Zm0 0h18M7 3l5 19 5-19"/></>,
  };
  return <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name] || shapes.support}</svg>;
}

export function HomeCategoryNavigation() {
  const {t, localize} = useLocale();
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {if (!ref.current?.contains(event.target)) setOpen(null);};
    const closeKey = (event) => {if (event.key === 'Escape') {ref.current?.querySelector('[aria-expanded="true"]')?.focus(); setOpen(null);}};
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeKey);
    return () => {document.removeEventListener('pointerdown', closeOutside); document.removeEventListener('keydown', closeKey);};
  }, [open]);
  return <nav className="home-category-navigation" aria-label={t('Shop by category')} ref={ref}>
    <ul>{categories.map((category) => <li key={category.handle} onMouseEnter={() => setOpen(category.handle)} onMouseLeave={() => setOpen(null)}>
      <div className="home-category-entry"><Link to={localize(category.url)}><CategoryIcon category={category.handle}/><span>{t(category.title)}</span></Link><button type="button" aria-label={`${t('Browse categories')}: ${t(category.title)}`} aria-expanded={open === category.handle} aria-controls={`home-category-${category.handle}`} onKeyDown={(event) => {if (event.key === 'Escape') setOpen(null);}} onClick={() => setOpen(open === category.handle ? null : category.handle)}>›</button></div>
      <div id={`home-category-${category.handle}`} className="home-category-flyout" hidden={open !== category.handle}>
        <h2><Link to={localize(category.url)}>{t(category.title)}</Link></h2>
        <ul>{category.links.map(([title, href]) => <li key={href}><Link to={localize(href)}>{t(title)}</Link></li>)}</ul>
      </div>
    </li>)}</ul>
  </nav>;
}

export function HomeHero({categoryImages, best}) {
  const {t, localize} = useLocale();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const ref = useRef(null);
  const slides = HOME_SLIDES;
  const go = (index) => setActive((index + slides.length) % slides.length);
  useEffect(() => {
    if (paused || interacting || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {if (!document.hidden) setActive((index) => (index + 1) % slides.length);}, 6500);
    return () => clearInterval(timer);
  }, [paused, interacting, slides.length]);
  return <section className="home-hero" ref={ref} aria-label={t('Featured selections')} aria-roledescription={t('carousel')} onMouseEnter={() => setInteracting(true)} onMouseLeave={() => {if (!ref.current?.contains(document.activeElement)) setInteracting(false);}} onFocus={() => setInteracting(true)} onBlur={(event) => {if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);}}>
    <h1 className="sr-only">{t('Seine Shop — Mobile accessories and wholesale')}</h1>
    {slides.map((slide, index) => {
      const image = categoryImages.find(({key}) => key === slide.key)?.image || (slide.key === 'best' ? best?.[0]?.featuredImage : null);
      return <div key={slide.key} id={`home-slide-${index}`} className={`home-slide home-slide--${slide.tone}`} hidden={active !== index}>
        <div className="home-slide-copy"><span className="home-slide-eyebrow">{t(slide.eyebrow)}</span>
          <h2>{t(slide.title)}</h2>
          <p>{t(slide.description)}</p><Link className="home-button" to={localize(slide.href)}>{t(slide.action)}</Link>
        </div>
        <div className="home-slide-art" aria-hidden="true">
          {slide.image ? <img src={slide.image} alt="" width="600" height="600" loading={index ? 'lazy' : 'eager'}/> : image ? <Image data={image} alt="" loading={index ? 'lazy' : 'eager'} sizes="(max-width:760px) 200px, 460px"/> : <div className="home-packaging-art"><ServiceIcon name="package"/><span>Seine Shop</span></div>}
        </div>
      </div>;
    })}
    <button type="button" className="home-arrow home-hero-previous" aria-label={t('Previous slide')} onClick={() => {go(active - 1); setPaused(true);}}>‹</button>
    <button type="button" className="home-arrow home-hero-next" aria-label={t('Next slide')} onClick={() => {go(active + 1); setPaused(true);}}>›</button>
    <div className="home-hero-dots" aria-label={t('Choose a slide')}>{slides.map((slide, index) => <button key={slide.key} type="button" aria-label={`${t('Show slide')} ${index + 1}: ${t(slide.eyebrow)}`} aria-controls={`home-slide-${index}`} aria-current={active === index ? 'true' : undefined} onClick={() => {go(index); setPaused(true);}}/>)}</div>
    <button type="button" className="home-hero-pause" aria-label={t(paused ? 'Play slideshow' : 'Pause slideshow')} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
  </section>;
}

export function HomeServicePanel() {
  const {t, localize} = useLocale();
  return <aside className="home-services"><h2>{t('Wholesale Made Simple')}</h2><p>{t('One-Stop Wholesale Service')}</p><div className="home-service-list">{HOME_SERVICES.map((service) => <Link key={service.title} to={localize(service.href)}><ServiceIcon name={service.icon}/><div><h3>{t(service.title)}</h3><p>{t(service.description)}</p></div></Link>)}</div></aside>;
}

export function HomeBenefits() {
  const {t, localize} = useLocale();
  return <nav className="home-benefits" aria-label={t('Shopping with Seine Shop')}>{HOME_FEATURES.map(([title, description, href]) => <Link key={title} to={localize(href)}><strong>{t(title)}</strong><span>{t(description)}</span></Link>)}</nav>;
}

export function HomeShortcuts() {
  const {t, localize} = useLocale();
  const shortcuts = [['Category', '/collections', 'category'], ['Wholesale', '/wholesale', 'cart'], ['Packaging & Labelling', '/labeling-and-packaging-service', 'package'], ['Handpicked Brands', '/collections/handpicked-brands', 'brands']];
  return <nav className="home-shortcuts" aria-label={t('Shopping shortcuts')}>{shortcuts.map(([title, href, icon]) => <Link key={title} to={localize(href)}><span><ServiceIcon name={icon}/></span><h2>{t(title)}</h2></Link>)}</nav>;
}

export function HorizontalRail({children, label, className = ''}) {
  const {t} = useLocale();
  const id = useId();
  const ref = useRef(null);
  const [edges, setEdges] = useState({start: true, end: false});
  const update = () => {
    const rail = ref.current;
    if (rail) setEdges({start: rail.scrollLeft <= 1, end: rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1});
  };
  useEffect(() => {
    update();
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [children]);
  const move = (direction) => {
    const rail = ref.current;
    if (!rail) return;
    const step = rail.firstElementChild;
    const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
    const column = step ? step.getBoundingClientRect().width + gap : rail.clientWidth;
    const columns = Math.max(1, Math.floor((rail.clientWidth + gap) / column));
    rail.scrollBy({left: direction * columns * column, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  };
  return <div className={`home-rail-shell ${className}`}>
    <div className="home-rail" ref={ref} id={id} role="group" aria-label={label} onScroll={update}>{children}</div>
    <button type="button" className="home-arrow home-rail-previous" disabled={edges.start} aria-controls={id} aria-label={`${t('Previous items')}: ${label}`} onClick={() => move(-1)}>‹</button>
    <button type="button" className="home-arrow home-rail-next" disabled={edges.end} aria-controls={id} aria-label={`${t('Next items')}: ${label}`} onClick={() => move(1)}>›</button>
  </div>;
}

export function HomeEmpty({message, unavailable = false}) {
  const {t, localize} = useLocale();
  return <div className="home-empty" role="status"><p>{t(unavailable ? 'Products are temporarily unavailable. Please try again later.' : message)}</p><Link to={localize('/collections/all')}>{t('Browse all products')} <span aria-hidden="true">›</span></Link></div>;
}

export function HomeProductRail({products, label}) {
  return <HorizontalRail label={label} className="home-product-rail">{products.map((product) => <CollectionProductCard key={product.id} product={product} loading="lazy"/>)}</HorizontalRail>;
}

export function HomeProductSections({merchandising}) {
  const {t, localize} = useLocale();
  const [active, setActive] = useState(0);
  const id = useId();
  const section = HOME_SECTIONS[active];
  const unavailable = merchandising.status !== 'ready';
  const products = merchandising.value?.[section.key] || [];
  return <>
    <section className="home-desktop-products home-section" aria-label={t('Product selections')}>
      <header className="home-section-heading"><div className="home-product-tabs" role="tablist" aria-label={t('Product selections')}>{HOME_SECTIONS.map((item, index) => <button key={item.key} type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (index + (event.key === 'ArrowLeft' ? -1 : 1) + 4) % 4;
        setActive(next); document.getElementById(`${id}-tab-${next}`)?.focus();
      }}><h2>{t(item.title)}</h2></button>)}</div><Link to={localize(section.href)}>{t('View All')} <span aria-hidden="true">›</span></Link></header>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
        {products.length ? <HomeProductRail key={section.key} products={products} label={t(section.title)}/> : <HomeEmpty unavailable={unavailable} message={section.empty}/>}
      </div>
    </section>
    <div className="home-mobile-products">{HOME_SECTIONS.slice(0, 3).map((item) => <section key={item.key} className="home-section"><HomeHeading title={item.title} href={item.href}/>{merchandising.value?.[item.key]?.length ? <HomeProductRail products={merchandising.value[item.key]} label={t(item.title)}/> : <HomeEmpty unavailable={unavailable} message={item.empty}/>}</section>)}</div>
  </>;
}

export function HomeHeading({title, href = undefined, linkLabel = 'View All'}) {
  const {t, localize} = useLocale();
  return <header className="home-section-heading"><h2>{t(title)}</h2>{href && <Link to={localize(href)}>{t(linkLabel)} <span aria-hidden="true">›</span></Link>}</header>;
}

export function HomeFeaturedCategories({data}) {
  const {t, localize} = useLocale();
  return <section className="home-section home-featured-categories"><HomeHeading title="Featured Categories" href="/collections"/>{data.value?.length ? <HorizontalRail className="home-category-rail" label={t('Featured Categories')}>{data.value.map((category) => <Link key={category.key} className="home-category-tile" to={localize(category.href)}><span><Image data={category.image} alt="" loading="lazy" sizes="(max-width:760px) 88px, 136px"/></span><h3>{t(category.title)}</h3></Link>)}</HorizontalRail> : <HomeEmpty unavailable={data.status !== 'ready'} message="There are no categories to show yet."/>}</section>;
}

export function HomeBrands({data}) {
  const {t, localize} = useLocale();
  return <>
    <Link className="home-brand-banner" to={localize('/wholesale')}><div><span>{t('Handpicked Brands')}</span><h2>{t('Find brands for your next product selection.')}</h2><b>{t('Request a quote')} <span aria-hidden="true">›</span></b></div><ServiceIcon name="brands"/></Link>
    <section className="home-section home-brands"><HomeHeading title="Top Brands" href="/collections/brands" linkLabel="View All Brands"/>{data.value?.length ? <HorizontalRail className="home-brand-rail" label={t('Top Brands')}>{data.value.map((brand) => <Link key={brand.label} className="home-brand-card" to={localize(brand.href)}><strong>{brand.label}</strong><div>{brand.products.map((product) => <Image key={product.id} data={product.featuredImage} alt={t(product.title)} loading="lazy" sizes="(max-width:760px) 90px, 170px"/>)}</div></Link>)}</HorizontalRail> : <HomeEmpty unavailable={data.status !== 'ready'} message="No brands have been added to this directory yet."/>}</section>
  </>;
}

export function HomeCertified({merchandising, compact = false}) {
  const {t, localize} = useLocale();
  const products = merchandising.value?.certified || [];
  if (compact) return <section className="home-certified-inset"><Link to={localize('/collections/certified-products')}><h2>{t('Certified Products')}</h2><span aria-hidden="true">›</span></Link>{products.length ? products.slice(0, 3).map((product) => <CollectionProductCard key={product.id} product={product} loading="lazy"/>) : <p>{t(merchandising.status === 'ready' ? 'No products with verified certification information are listed here yet.' : 'Products are temporarily unavailable. Please try again later.')}</p>}</section>;
  return <section className="home-section home-desktop-certified"><HomeHeading title="Certified Products" href="/collections/certified-products"/>{products.length ? <HomeProductRail products={products} label={t('Certified Products')}/> : <HomeEmpty unavailable={merchandising.status !== 'ready'} message="No products with verified certification information are listed here yet."/>}</section>;
}

export function HomeMobileTrends({merchandising}) {
  const {t, localize} = useLocale();
  const products = merchandising.value?.trending || [];
  return <section className="home-mobile-trends home-section"><HomeHeading title="Trending Products"/>
    <div className={`home-trend-columns${products.length ? '' : ' home-trend-columns--empty'}`}>
      <div>{products.length ? products.filter((_, index) => index % 2 === 0).map((product) => <CollectionProductCard key={product.id} product={product} loading="lazy"/>) : <HomeEmpty unavailable={merchandising.status !== 'ready'} message="No verified trends are available yet."/>}</div>
      <div><HomeCertified merchandising={merchandising} compact/>{products.filter((_, index) => index % 2 === 1).map((product) => <CollectionProductCard key={product.id} product={product} loading="lazy"/>)}</div>
    </div><Link className="home-view-more" to={localize('/collections/trending-products')}>{t('View All')} <span aria-hidden="true">›</span></Link>
  </section>;
}

export function HomeReviews() {
  const {t, localize} = useLocale();
  return <section className="home-reviews"><h2>{t('Customer reviews for Seine Shop')}</h2><div><p>{t('No store reviews are available here yet.')}</p><Link to={localize('/help/feedback')}>{t('Share your experience')} <span aria-hidden="true">›</span></Link></div></section>;
}

export function HomeMobileNavigation() {
  const {t, localize} = useLocale();
  return <nav className="home-mobile-navigation" aria-label={t('Mobile navigation')}>
    <Link to={localize('/')} aria-current="page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m2 11 10-9 10 9M5 9v13h5v-7h4v7h5V9"/></svg><span>{t('Home')}</span></Link>
    <Link to={localize('/collections')}><ServiceIcon name="category"/><span>{t('Category')}</span></Link>
    <Link to={localize('/cart')}><HeaderIcon name="trolley"/><span>{t('Cart')}</span></Link>
    <Link to={localize('/account')}><HeaderIcon name="user"/><span>{t('My account')}</span></Link>
  </nav>;
}
