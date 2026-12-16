import {useRef, useState} from 'react';
import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {useLocale} from '~/lib/i18n';
import {HOME_VIDEOS} from '~/data/homepage';
import {homepageBlogGroups, youtubeVideo} from '~/lib/homepage-content';
import {BUSINESS_ERRORS} from '~/lib/business-tools';

export function HomeBlog({data}) {
  const {t, localize, locale} = useLocale();
  const groups = homepageBlogGroups(data?.value);
  const [selected, setSelected] = useState('latest');
  const active = groups.find((group) => group.key === selected) || groups[0];
  const card = (article, featured = false) => <article key={article.href} className={featured ? 'home-blog-feature' : 'home-blog-story'}>
    <Link to={localize(article.href)}>{article.image?.url ? <span className="home-blog-image"><Image data={article.image} alt={t(article.image.altText || article.title)} loading="lazy" sizes={featured ? '(max-width:760px) 90vw, 650px' : '(max-width:760px) 28vw, 190px'}/></span> : featured ? <span className="home-blog-fallback" aria-hidden="true"><span>Seine Shop</span><strong>{t('Guides for your everyday tech')}</strong></span> : null}
      <div><time dateTime={article.publishedAt}>{new Intl.DateTimeFormat(locale.code, {year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Shanghai'}).format(new Date(article.publishedAt))}</time>
        <h3>{t(article.title)}</h3>{article.excerpt && <p>{t(article.excerpt)}</p>}<span className="home-blog-read">{t('Read more')} <span aria-hidden="true">↗</span></span></div>
    </Link>
  </article>;
  return <section className="home-section home-blog" aria-labelledby="home-blog-title">
    <div className="home-content-heading"><h2 id="home-blog-title">{t('Seine Shop Blog')}</h2><Link to={localize('/blog/')}>{t('View All')} <span aria-hidden="true">›</span></Link></div>
    {active ? <><div className="home-blog-categories" aria-label={t('Blog categories')}>{groups.map((group) => <button type="button" key={group.key} aria-pressed={active.key === group.key} onClick={() => setSelected(group.key)}>{t(group.title)}</button>)}</div>
      <div className="home-blog-layout">{card(active.articles[0], true)}<div className="home-blog-stories">{active.articles.slice(1).map((article) => card(article))}</div></div></> : <p>{t(data?.status === 'unavailable' ? 'Articles are temporarily unavailable. Please try again later.' : 'No articles are available yet.')}</p>}
  </section>;
}

export function HomeVideos({videos = HOME_VIDEOS}) {
  const {t} = useLocale();
  const available = videos.map(youtubeVideo).filter(Boolean);
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const video = available[selected] || available[0];
  return <section className="home-section home-videos" aria-labelledby="home-video-title">
    <div className="home-content-heading"><h2 id="home-video-title">{t('Seine Shop on YouTube')}</h2><span>YouTube</span></div>
    <div className="home-video-window">{video ? playing ? <iframe key={video.id} src={video.embed} title={t(video.title)} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <button type="button" className="home-video-poster" onClick={() => setPlaying(true)} aria-label={`${t('Play video')}: ${t(video.title)}`}><span className="home-video-play" aria-hidden="true">▶</span><strong>{t(video.title)}</strong><span>{t('Play video')}</span></button> : <div className="home-video-poster home-video-placeholder"><span className="home-video-play" aria-hidden="true">▶</span><strong>Seine Shop</strong><p>{t('Everyday technology. A way of life.')}</p><span>{t('Videos coming soon')}</span></div>}</div>
    {video && <div className="home-video-caption"><p>{t('Playing a video connects to YouTube.')}</p><a href={video.href} target="_blank" rel="noopener noreferrer">{t('Watch on YouTube')} ↗</a></div>}
    {available.length > 1 && <div className="home-video-list">{available.map((item, index) => <button type="button" key={item.id} aria-pressed={video.id === item.id} onClick={() => {setSelected(index); setPlaying(false);}}>{t(item.title)}</button>)}</div>}
  </section>;
}

export function HomeReviewForm() {
  const {t, localize} = useLocale();
  const [open, setOpen] = useState(false);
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
    <div><span className="home-review-eyebrow">Seine Shop</span><h2 id="home-review-title">{t('Share your Seine Shop experience')}</h2><p>{t('How was your experience? Leave a store review to help us improve.')}</p>
      <button className="home-review-button" type="button" aria-expanded={open} aria-controls="home-store-review-form" onClick={() => setOpen((value) => !value)}>{t(open ? 'Close' : 'Write a store review')} <span aria-hidden="true">↗</span></button></div>
    <div id="home-store-review-form" hidden={!open}>{success ? <div role="status"><h3>{t('Thank you for your review.')}</h3><p>{t('Your review has been received. It will appear according to our review approval settings.')}</p></div> : <form onSubmit={submit}>
      <fieldset disabled={busy || uncertain}><legend>{t('Your rating')}</legend><div className="home-review-ratings">{[1,2,3,4,5].map((rating) => <label key={rating}><input type="radio" name="rating" value={rating} required/><span>{rating} ★</span></label>)}</div>
        <div className="home-review-fields"><label>{t('Your name')}<input name="user_name" autoComplete="nickname" maxLength={150} required/></label><label>{t('Email (optional)')}<input name="user_email" type="email" autoComplete="email" maxLength={254}/></label></div>
        <p className="home-review-privacy">{t('Your email address will not be displayed publicly.')}</p><label>{t('Review title')}<input name="title" maxLength={200}/></label>
        <label>{t('Your review')}<textarea name="content" rows={5} maxLength={4000} required/></label>
        <label className="home-review-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
        <button type="submit" className="home-review-button">{t(busy ? 'Submitting…' : 'Submit review')}</button>
      </fieldset>{error && <p role="alert">{t(BUSINESS_ERRORS[error] || BUSINESS_ERRORS.unavailable)}</p>}
    </form>}</div>
  </section>;
}
