import {useEffect, useMemo, useRef, useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {useLocale} from '~/lib/i18n';
import {HOME_VIDEOS} from '~/data/homepage';
import {homepageBlogGroups, homepageVideos, nextHomepageVideo, STORE_REVIEW_SUBMISSIONS_ENABLED} from '~/lib/homepage-content';
import {BUSINESS_ERRORS} from '~/lib/business-tools';

export function HomeBlog({data}) {
  const {t, localize, locale} = useLocale();
  const groups = homepageBlogGroups(data?.value || []);
  const [selected, setSelected] = useState('latest');
  const active = groups.find((group) => group.key === selected) || groups[0];
  const articleCard = (article, lead = false) => <article className={`home-blog-card${lead ? ' home-blog-lead' : ' home-blog-compact'}`} key={article.href}>
    <Link to={localize(article.href)}><span className={`home-blog-image${article.image?.url ? '' : ' home-blog-art'}`}>
      {article.image?.url ? <Image data={article.image} alt={t(article.image.altText || article.title)} loading="lazy" sizes={lead ? '(max-width:760px) 92vw, 46vw' : '(max-width:760px) 100px, 160px'}/> : <><svg viewBox="0 0 640 360" fill="none" aria-hidden="true"><rect x="350" y="20" width="155" height="270" rx="24" fill="#fff" stroke="#729c80" strokeWidth="3" transform="rotate(12 350 20)"/><rect x="372" y="45" width="110" height="190" rx="10" fill="#d9e9de" transform="rotate(12 372 45)"/><rect x="135" y="70" width="228" height="270" rx="14" fill="#fff" stroke="#c0d4c5" strokeWidth="2" transform="rotate(-8 135 70)"/><path d="m168 132 8 8 18-22m-20 65 8 8 18-22m-20 65 8 8 18-22" stroke="#447957" strokeWidth="5" strokeLinecap="round"/><path d="m216 124 102-14m-96 65 102-14m-96 65 102-14" stroke="#b3cbbb" strokeWidth="7" strokeLinecap="round"/></svg><span>Seine Shop</span></>}
    </span><div className="home-blog-card-copy"><time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale.code, {year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Shanghai'}).format(new Date(article.publishedAt))}</time><h3>{t(article.title)}</h3><p>{t(article.excerpt || '')}</p></div></Link>
  </article>;
  return <section className="home-section home-blog" aria-labelledby="home-blog-title">
    <div className="home-blog-heading"><h2 id="home-blog-title">{t('Seine Shop Blog')}</h2>{active && <div className="home-blog-categories" aria-label={t('Blog categories')}>{groups.map((group) => <button type="button" key={group.key} aria-pressed={active.key === group.key} onClick={() => setSelected(group.key)}>{t(group.title)}</button>)}</div>}<Link className="home-blog-all" to={localize('/blog/')}>{t('All articles')} <span aria-hidden="true">&#8250;</span></Link></div>
    {active ? <div className="home-blog-layout" data-count={active.articles.length} data-columns={active.articles.length > 1 ? 2 : 1}>{articleCard(active.articles[0], true)}{active.articles.length > 1 && <div className="home-blog-list">{active.articles.slice(1).map((article) => articleCard(article))}</div>}</div> : <p>{t(data?.status === 'loading' ? 'Loading…' : data?.status === 'unavailable' ? 'Articles are temporarily unavailable. Please try again later.' : 'No articles are available yet.')}</p>}
  </section>;
}

function HomeVideoPlayer({video: {id, embed, title}, playback, onEnded, onPause, onStatus}) {
  const {t} = useLocale();
  const host = useRef(null);
  const controller = useRef(null);
  const current = useRef({playback, onEnded, onPause, onStatus});
  current.current = {playback, onEnded, onPause, onStatus};
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const update = (value) => {setStatus(value); current.current.onStatus(value);};
    update('loading');
    import('~/lib/youtube-player.client').then(({mountYouTubePlayer}) => mountYouTubePlayer(host.current, {id, embed, title, playback: current.current.playback, prebuffer: window.matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)').matches}, {
      onReady: () => update('ready'), onPlaying: () => update('playing'), onEnded: () => current.current.onEnded(),
      onPause: () => current.current.onPause(), onError: () => update('error'), onBlocked: () => update('blocked'),
    }, abort.signal)).then((control) => {
      if (abort.signal.aborted) return;
      controller.current = control;
      control?.setPlayback(current.current.playback);
    }).catch(() => {if (!abort.signal.aborted) update('error');});
    return () => {abort.abort(); controller.current = null;};
  }, [id, embed, title, attempt]);
  useEffect(() => {controller.current?.setPlayback(playback);}, [playback]);
  return <><div ref={host} className="home-video-player" aria-hidden={playback !== 'full'}/>
    {playback !== 'idle' && <>
      {(status === 'loading' || status === 'ready') && <span className="home-video-loading" role="status">{t('Loading video…')}</span>}
      {status === 'blocked' && <button type="button" className="home-video-retry" onClick={() => controller.current?.setPlayback(current.current.playback)}><span>{t('Play video')}</span></button>}
      {status === 'error' && <div className="home-video-error" role="alert"><p>{t('This video could not be loaded.')}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>{t('Try again')}</button></div>}
    </>}
  </>;
}

function HomeVideoProduct({product, caption}) {
  const {t, localize} = useLocale();
  if (!product) return <div className="home-video-card-caption"><h3>{t(caption)}</h3></div>;
  return <Link className="home-video-product" to={localize(product.href)} aria-label={`${t('View product')}: ${product.title}`}>
    {product.image && <img src={product.image} alt="" loading="lazy" decoding="async" width="44" height="44"/>}
    <span className="home-video-product-copy"><strong>{product.title}</strong></span><span className="home-video-product-arrow" aria-hidden="true">&#8599;</span>
  </Link>;
}

export function HomeVideos({videos = HOME_VIDEOS}) {
  const {t} = useLocale();
  const available = useMemo(() => homepageVideos(videos), [videos]);
  const [playing, setPlaying] = useState(null);
  const [preview, setPreview] = useState(false);
  const rail = useRef(null);
  const cards = useRef(new Map());
  const [prepared, setPrepared] = useState([]);
  const [statuses, setStatuses] = useState({});
  const active = useRef(playing);
  active.current = playing;
  useEffect(() => {
    let cancelled = false;
    let cleanup;
    import('~/lib/youtube-player.client').then(({prepareYouTubeOnIdle}) => {
      if (!cancelled) cleanup = prepareYouTubeOnIdle(() => setPrepared((previous) =>
        [...new Set([...previous, ...available.slice(0, 2).map((video) => video.id)])].slice(0, 2)));
    });
    return () => {cancelled = true; cleanup?.();};
  }, [available]);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const incoming = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target.dataset.videoId);
      if (incoming.length) setPrepared((previous) => [...new Set([...(active.current ? [active.current] : []), ...incoming, ...previous])].slice(0, 2));
    }, {rootMargin: '800px 0px'});
    for (const card of cards.current.values()) observer.observe(card);
    return () => observer.disconnect();
  }, [available]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {if (!entry.isIntersecting) setPlaying(null);});
    if (rail.current) observer.observe(rail.current);
    const pause = () => {if (document.hidden) setPlaying(null);};
    document.addEventListener('visibilitychange', pause);
    return () => {observer.disconnect(); document.removeEventListener('visibilitychange', pause);};
  }, []);
  const start = (id, isPreview = false, moveFocus = false) => {
    setPrepared((previous) => [id, ...previous.filter((value) => value !== id)].slice(0, 2));
    setPreview(isPreview);
    setPlaying(id);
    const card = cards.current.get(id);
    if (!isPreview && card && rail.current) rail.current.scrollTo({left: rail.current.scrollLeft + card.getBoundingClientRect().left - rail.current.getBoundingClientRect().left, behavior: 'auto'});
    if (moveFocus) card?.focus({preventScroll: true});
  };
  const hover = (event, id) => {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(any-hover: hover)').matches) return;
    start(id, true);
  };
  const leave = (id) => {
    if (preview && playing === id) setPlaying(null);
  };
  const finish = (id) => {
    const next = nextHomepageVideo(available, id, true);
    const focused = cards.current.get(id)?.contains(document.activeElement);
    if (next) start(next, false, focused);
    else {if (focused) cards.current.get(id)?.focus({preventScroll: true}); setPlaying(null);}
  };
  const browse = (direction) => rail.current?.scrollBy({left: direction * rail.current.clientWidth * 0.8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  const playIcon = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z" fill="currentColor"/></svg>;
  return <section className="home-section home-videos" aria-labelledby="home-video-title">
    <div className="home-video-heading"><h2 id="home-video-title">{t('See it in action')}</h2></div>
    <div className="home-video-rail" id="home-video-rail" data-count={available.length || 4} ref={rail} role="region" aria-label={t('Video playlist')}>
      {available.length ? available.map((video) => <article className={`home-video-card${playing === video.id ? ' is-playing' : ''}${playing === video.id && preview ? ' is-preview' : ''}`} key={video.id} data-video-id={video.id} ref={(node) => {if (node) cards.current.set(video.id, node); else cards.current.delete(video.id);}} tabIndex={-1} aria-label={video.title}>
        <div className="home-video-window" data-active={playing === video.id} data-status={statuses[video.id] || 'loading'} onPointerEnter={(event) => hover(event, video.id)} onPointerLeave={() => leave(video.id)}>
          {prepared.includes(video.id) && <HomeVideoPlayer video={video} playback={playing === video.id ? preview ? 'preview' : 'full' : 'idle'} onStatus={(status) => setStatuses((previous) => ({...previous, [video.id]: status}))} onPause={() => setPlaying(null)} onEnded={() => finish(video.id)}/>}
          <button type="button" className="home-video-poster" onClick={() => start(video.id)} aria-label={`${t('Play video')}: ${video.title}`} tabIndex={playing === video.id && statuses[video.id] === 'playing' ? -1 : 0} aria-hidden={playing === video.id && statuses[video.id] === 'playing'}>
            {video.poster && <img src={video.poster} alt="" loading="lazy" decoding="async" width="300" height="533"/>}<span className="home-video-play">{playIcon}</span>{!video.poster && <strong>{t(video.caption || video.title)}</strong>}
          </button>
          {playing === video.id && preview && <button type="button" className="home-video-preview-open" onClick={() => start(video.id)} aria-label={`${t('Play with sound')}: ${video.title}`}><span className="home-video-sound">{t('Sound on')} {playIcon}</span></button>}
        </div>
        <HomeVideoProduct product={video.product} caption={video.caption || video.title}/>
      </article>) : Array.from({length: 4}, (_, index) => <div className="home-video-card" key={index}><div className="home-video-window"><div className="home-video-poster home-video-placeholder"><span className="home-video-play">{playIcon}</span><strong>{t('Videos coming soon')}</strong></div></div></div>)}
    </div>
    {available.length > 2 && <div className="home-video-caption"><div className="home-video-arrows"><button type="button" aria-label={t('Previous videos')} aria-controls="home-video-rail" onClick={() => browse(-1)}>&#8249;</button><button type="button" aria-label={t('Next videos')} aria-controls="home-video-rail" onClick={() => browse(1)}>&#8250;</button></div></div>}
  </section>;
}

export function HomeReviewForm() {
  return STORE_REVIEW_SUBMISSIONS_ENABLED ? <StoreReviewForm/> : null;
}

function StoreReviewForm() {
  const {t, localize} = useLocale();
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const pending = useRef(false);
  const submit = async (event) => {
    event.preventDefault();
    if (pending.current || success || uncertain) return;
    const form = new FormData(event.currentTarget);
    pending.current = true; setBusy(true); setError('');
    let sent = false;
    try {
      const endpoint = localize('/api/store-reviews');
      const setupResponse = await fetch(endpoint, {credentials: 'same-origin', signal: AbortSignal.timeout(10000)});
      const setup = await setupResponse.json();
      if (!setupResponse.ok || !setup.csrf) {setError(setup.code || 'unavailable'); return;}
      const input = Object.fromEntries(['rating', 'user_name', 'user_email', 'title', 'content', 'website'].map((name) => [name, String(form.get(name) || '')]));
      sent = true;
      const response = await fetch(endpoint, {method: 'POST', credentials: 'same-origin', signal: AbortSignal.timeout(15000),
        headers: {'Content-Type': 'application/json', 'X-Seine-CSRF': setup.csrf}, body: JSON.stringify({...input, rating: Number(input.rating)})});
      const data = await response.json();
      if (!response.ok || data.success !== true) {
        const code = data.code || 'uncertain'; setError(code); setUncertain(code === 'uncertain'); return;
      }
      setSuccess(true);
    } catch {setError(sent ? 'uncertain' : 'unavailable'); setUncertain(sent);}
    finally {pending.current = false; setBusy(false);}
  };
  return <section className="home-reviews home-review-invitation" aria-labelledby="home-review-title">
    <div className="home-review-story"><span className="home-review-eyebrow">Seine Shop</span><h2 id="home-review-title">{t('Share your experience')}</h2><p>{t('Thank you for choosing Seine Shop. Your honest feedback helps others choose and helps us improve.')}</p><span className="home-review-slogan">{t('Everyday technology. A way of life.')}</span></div>
    <div id="home-store-review-form" data-clarity-mask="true">{success ? <div role="status"><h3>{t('Thank you for your review.')}</h3><p>{t('Your review has been received. It will appear according to our review approval settings.')}</p></div> : <form onSubmit={submit} aria-labelledby="home-review-title">
      <fieldset disabled={busy || uncertain}><legend className="sr-only">{t('A store review is about your shopping experience.')}</legend>
        <div className="home-review-rating-row"><span className="home-review-rating-label">{t('Your rating')} <span aria-hidden="true">*</span></span><div className="home-review-ratings">{[1,2,3,4,5].map((value) => <label key={value}><input data-clarity-mask="true" type="radio" name="rating" value={value} required checked={rating === value} onChange={() => setRating(value)} aria-label={`${t('Your rating')}: ${value} / 5`}/><span data-active={rating >= value} aria-hidden="true">★</span></label>)}</div><span className="home-review-rating-hint" aria-live="polite">{rating ? `${rating} / 5` : t('Choose a rating')}</span></div>
        <div className="home-review-fields"><label>{t('Your name')} <span aria-hidden="true">*</span><input data-clarity-mask="true" name="user_name" autoComplete="nickname" maxLength={150} required/></label><label>{t('Email (optional)')}<input data-clarity-mask="true" name="user_email" type="email" autoComplete="email" maxLength={254}/></label></div>
        <label>{t('Your review')} <span aria-hidden="true">*</span><textarea data-clarity-mask="true" name="content" rows={3} maxLength={4000} placeholder={t('What would you like others to know about your experience?')} required/></label>
        <label className="home-review-honeypot" aria-hidden="true">Website<input data-clarity-mask="true" name="website" tabIndex={-1} autoComplete="off"/></label>
        <div className="home-review-actions"><p className="home-review-privacy">{t('Your email address will not be displayed publicly.')}</p><button type="submit" className="home-review-button">{t(busy ? 'Submitting…' : 'Submit review')}</button></div>
      </fieldset>{error && <p role="alert">{t(BUSINESS_ERRORS[error] || BUSINESS_ERRORS.unavailable)}</p>}
    </form>}<p className="home-review-help">{t('Need help with an order?')} <Link to={localize('/help/contact')}>{t('Contact us')}</Link></p></div>
  </section>;
}
