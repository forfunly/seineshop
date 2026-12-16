import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {useLocale} from '~/lib/i18n';
import {HOME_VIDEOS} from '~/data/homepage';
import {homepageBlogGroups, homepageVideos, nextHomepageVideo} from '~/lib/homepage-content';
import {BUSINESS_ERRORS} from '~/lib/business-tools';

export function HomeBlog({data}) {
  const {t, localize, locale} = useLocale();
  const groups = homepageBlogGroups(data?.value);
  const [selected, setSelected] = useState('latest');
  const active = groups.find((group) => group.key === selected) || groups[0];
  return <section className="home-section home-blog" aria-labelledby="home-blog-title">
    <div className="home-content-heading"><h2 id="home-blog-title">{t('Seine Shop Blog')}</h2><Link to={localize('/blog/')}>{t('View All')} <span aria-hidden="true">›</span></Link></div>
    {active ? <><div className="home-blog-categories" aria-label={t('Blog categories')}>{groups.map((group) => <button type="button" key={group.key} aria-pressed={active.key === group.key} onClick={() => setSelected(group.key)}>{t(group.title)}</button>)}</div>
      <div className="home-blog-layout" data-columns={Math.min(3, active.articles.length)}>{active.articles.map((article) => <article className="home-blog-card" key={article.href}>
        <Link to={localize(article.href)}><span className={`home-blog-image${article.image?.url ? '' : ' home-blog-art'}`}>
          {article.image?.url ? <Image data={article.image} alt={t(article.image.altText || article.title)} loading="lazy" sizes="(max-width:760px) 94vw, (max-width:1100px) 46vw, 30vw"/> : <><svg viewBox="0 0 480 300" fill="none" aria-hidden="true"><circle cx="340" cy="60" r="130" fill="currentColor" opacity=".06"/><rect x="90" y="66" width="140" height="180" rx="12" stroke="currentColor" strokeWidth="2" transform="rotate(-12 90 66)"/><rect x="185" y="86" width="174" height="122" rx="10" fill="#fff" stroke="currentColor" strokeWidth="2"/><path d="M211 117h90m-90 20h120m-120 20h72m-72 20h104" stroke="currentColor" strokeWidth="3" opacity=".45"/></svg><span>Seine Shop</span></>}
        </span><div className="home-blog-card-copy"><time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale.code, {year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Shanghai'}).format(new Date(article.publishedAt))}</time><h3>{t(article.title)}</h3><p>{t(article.excerpt || '')}</p><span className="home-blog-read">{t('Read more')} <span aria-hidden="true">↗</span></span></div></Link>
      </article>)}</div></> : <p>{t(data?.status === 'unavailable' ? 'Articles are temporarily unavailable. Please try again later.' : 'No articles are available yet.')}</p>}
  </section>;
}

function HomeVideoPlayer({video: {id, embed, title}, onEnded}) {
  const {t} = useLocale();
  const host = useRef(null);
  const ended = useRef(onEnded);
  ended.current = onEnded;
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    import('~/lib/youtube-player.client').then(({mountYouTubePlayer}) => mountYouTubePlayer(host.current, {id, embed, title}, {
      onReady: () => setStatus('ready'), onPlaying: () => setStatus('ready'), onEnded: () => ended.current(),
      onError: () => setStatus('error'), onBlocked: () => setStatus('blocked'),
    }, controller.signal)).catch(() => {if (!controller.signal.aborted) setStatus('error');});
    return () => controller.abort();
  }, [id, embed, title, attempt]);
  return <><div ref={host} className="home-video-player"/>
    {status === 'loading' && <span className="home-video-loading" role="status">{t('Loading video…')}</span>}
    {status === 'blocked' && <span className="home-video-blocked" role="status">{t('Press play in the player to continue.')}</span>}
    {status === 'error' && <div className="home-video-error" role="alert"><p>{t('This video could not be loaded.')}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>{t('Try again')}</button></div>}
  </>;
}

function HomeVideoProduct({product}) {
  const {t, localize} = useLocale();
  const content = <>{product?.image ? <img src={product.image} alt="" loading="lazy" decoding="async" width="64" height="64"/> : <span className="home-video-product-image" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg></span>}<span className="home-video-product-copy"><strong>{product?.title || t('Featured product')}</strong><span>{t(product ? 'View product' : 'Product details coming soon')}</span></span>{product && <span aria-hidden="true">›</span>}</>;
  return product ? <Link className="home-video-product" to={localize(product.href)} aria-label={`${t('View product')}: ${product.title}`}>{content}</Link> : <div className="home-video-product home-video-product-placeholder">{content}</div>;
}

export function HomeVideos({videos = HOME_VIDEOS}) {
  const {t} = useLocale();
  const available = homepageVideos(videos);
  const [playing, setPlaying] = useState(null);
  const [continuous, setContinuous] = useState(true);
  const rail = useRef(null);
  const cards = useRef(new Map());
  const start = (id, moveFocus = false) => {
    setPlaying(id);
    const card = cards.current.get(id);
    // Only the horizontal rail moves; playback never pulls the page vertically.
    if (card && rail.current) rail.current.scrollTo({left: rail.current.scrollLeft + card.getBoundingClientRect().left - rail.current.getBoundingClientRect().left, behavior: 'auto'});
    if (moveFocus) card?.focus({preventScroll: true});
  };
  const finish = (id) => {
    const next = nextHomepageVideo(available, id, continuous);
    const focused = cards.current.get(id)?.contains(document.activeElement);
    if (next) start(next, focused);
    else {if (focused) cards.current.get(id)?.focus({preventScroll: true}); setPlaying(null);}
  };
  const browse = (direction) => rail.current?.scrollBy({left: direction * rail.current.clientWidth * 0.8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  return <section className="home-section home-videos" aria-labelledby="home-video-title">
    <div className="home-content-heading"><div><h2 id="home-video-title">{t('Seine Shop on YouTube')}</h2><p className="home-video-intro">{t('Everyday technology. A way of life.')}</p></div>
      <div className="home-video-arrows"><button type="button" aria-label={t('Previous videos')} aria-controls="home-video-rail" onClick={() => browse(-1)}>‹</button><button type="button" aria-label={t('Next videos')} aria-controls="home-video-rail" onClick={() => browse(1)}>›</button></div></div>
    <div className="home-video-rail" id="home-video-rail" ref={rail} role="region" aria-label={t('Video playlist')}>
      {available.length ? available.map((video, index) => <article className={`home-video-card${playing === video.id ? ' is-playing' : ''}`} key={video.id} ref={(node) => {if (node) cards.current.set(video.id, node); else cards.current.delete(video.id);}} tabIndex={-1} aria-label={video.title}>
        <div className="home-video-window">{playing === video.id ? <HomeVideoPlayer video={video} onEnded={() => finish(video.id)}/> : <button type="button" className="home-video-poster" onClick={() => start(video.id)} aria-label={`${t('Play video')}: ${video.title}`}>
          {video.poster && <img src={video.poster} alt="" loading="lazy" decoding="async" width="360" height="640"/>}<span className="home-video-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span className="home-video-play" aria-hidden="true">▶</span>{!video.poster && <strong>{video.title}</strong>}</button>}</div>
        <HomeVideoProduct product={video.product}/><div className="home-video-card-caption"><h3>{video.title}</h3><a href={video.href} target="_blank" rel="noopener noreferrer" aria-label={`${t('Watch on YouTube')}: ${video.title}`}>{t('Watch on YouTube')} ↗</a></div>
      </article>) : Array.from({length: 4}, (_, index) => <div className="home-video-card" key={index}><div className="home-video-window"><div className="home-video-poster home-video-placeholder"><span className="home-video-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span className="home-video-placeholder-mark" aria-hidden="true">▶</span><strong>Seine Shop</strong><span>{t('Videos coming soon')}</span></div></div><HomeVideoProduct product={null}/></div>)}
    </div>
    <div className="home-video-caption">{available.length ? <><label className="home-video-continuous"><input type="checkbox" checked={continuous} onChange={(event) => setContinuous(event.target.checked)}/>{t('Play videos in order')}</label><p>{t('Playing a video connects to YouTube.')}</p></> : <p>{t('Videos coming soon')}</p>}</div>
  </section>;
}

export function HomeReviewForm() {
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
    <div className="home-review-story"><span className="home-review-eyebrow">{t('A note from Seine Shop')}</span><h2 id="home-review-title">{t('Your everyday experience matters.')}</h2><p className="home-review-thanks">{t('Thank you for making Seine Shop part of your everyday life.')}</p><p>{t('What worked well? What could be better? Your honest feedback helps us improve the products we choose and the way we serve you.')}</p>
      <ul className="home-review-reasons"><li><span aria-hidden="true">↗</span><div><strong>{t('Help someone choose with confidence.')}</strong><p>{t('Share the details you wish you knew before ordering.')}</p></div></li><li><span aria-hidden="true">♡</span><div><strong>{t('Help us make the next experience better.')}</strong><p>{t('Tell us what you loved and what needs more care.')}</p></div></li></ul><div className="home-review-brand"><strong>Seine Shop</strong><span>{t('Everyday technology. A way of life.')}</span></div>
    </div>
    <div id="home-store-review-form">{success ? <div role="status"><h3>{t('Thank you for your review.')}</h3><p>{t('Your review has been received. It will appear according to our review approval settings.')}</p></div> : <form onSubmit={submit}><h3>{t('Tell us how it went')}</h3><p className="home-review-form-intro">{t('A store review is about your shopping experience.')}</p>
      <fieldset disabled={busy || uncertain}><legend>{t('Your rating')} <span aria-hidden="true">*</span></legend><div className="home-review-rating-row"><div className="home-review-ratings">{[1,2,3,4,5].map((value) => <label key={value}><input type="radio" name="rating" value={value} required checked={rating === value} onChange={() => setRating(value)} aria-label={`${t('Your rating')}: ${value} / 5`}/><span data-active={rating >= value} aria-hidden="true">★</span></label>)}</div><span className="home-review-rating-hint" aria-live="polite">{rating ? `${rating} / 5` : t('Choose a rating')}</span></div>
        <div className="home-review-fields"><label>{t('Your name')} <span aria-hidden="true">*</span><input name="user_name" autoComplete="nickname" maxLength={150} required/></label><label>{t('Email (optional)')}<input name="user_email" type="email" autoComplete="email" maxLength={254}/></label></div>
        <p className="home-review-privacy">{t('Your email address will not be displayed publicly.')}</p><label>{t('Review title (optional)')}<input name="title" maxLength={200}/></label>
        <label>{t('Your review')} <span aria-hidden="true">*</span><textarea name="content" rows={4} maxLength={4000} placeholder={t('What would you like others to know about your experience?')} required/></label>
        <label className="home-review-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
        <p className="home-review-required">{t('Fields marked * are required. Honest feedback of every rating is welcome.')}</p><button type="submit" className="home-review-button">{t(busy ? 'Submitting…' : 'Submit review')}</button>
      </fieldset>{error && <p role="alert">{t(BUSINESS_ERRORS[error] || BUSINESS_ERRORS.unavailable)}</p>}
    </form>}<p className="home-review-help">{t('Need help with an order?')} <Link to={localize('/help/contact')}>{t('Contact us')}</Link></p></div>
  </section>;
}
