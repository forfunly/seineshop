import {blogNavigation, blogArticleAssignments} from '../data/blog-navigation.js';
import {articlePath} from './blog-paths.js';

// Store reviews use the existing Customerssay proxy and merchant moderation settings.
export const STORE_REVIEW_SUBMISSIONS_ENABLED = true;

export function homepageBlogGroups(articles = []) {
  const available = articles.filter((article) => article?.title && article.handle && article.blog?.handle &&
    Number.isFinite(Date.parse(article.publishedAt)) && Date.parse(article.publishedAt) <= Date.now());
  const cards = available.map((article) => ({...article, href: articlePath(article.blog.handle, article.handle)}));
  return blogNavigation.flatMap((category) => {
    const entries = category.handle === 'latest' ? cards : cards.filter((article) => blogArticleAssignments.some((assignment) =>
      assignment.category === category.handle && assignment.blog === article.blog.handle && assignment.article === article.handle));
    return entries.length ? [{key: category.handle, title: category.title, articles: entries.slice(0, 4)}] : [];
  });
}

export function youtubeVideo(value) {
  if (!value || typeof value.title !== 'string' || !value.title.trim()) return null;
  try {
    const url = new URL(value.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    let id;
    if (url.hostname === 'youtu.be') id = url.pathname.slice(1);
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
    }
    if (!/^[a-zA-Z0-9_-]{11}$/.test(id || '')) return null;
    const poster = videoPoster(value.poster, id);
    return {id, title: value.title.trim().slice(0, 200), caption: typeof value.caption === 'string' ? value.caption.trim().slice(0, 80) : null, poster, product: videoProduct(value.product), embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, href: `https://www.youtube.com/watch?v=${id}`};
  } catch { return null; }
}

export function homepageVideos(videos) {
  const unique = new Map();
  for (const value of Array.isArray(videos) ? videos : []) {
    const video = youtubeVideo(value);
    if (video && !unique.has(video.id)) unique.set(video.id, video);
  }
  return [...unique.values()];
}

export function nextHomepageVideo(videos, currentId, continuous) {
  const index = videos.findIndex((video) => video.id === currentId);
  return continuous && index >= 0 ? videos[index + 1]?.id || null : null;
}

function videoPoster(value, videoId) {
  if (typeof value !== 'string' || !(value.startsWith('/') && !value.startsWith('//') || value.startsWith('https://'))) return null;
  try {
    const image = new URL(value, 'https://www.seineshop.com');
    if (image.protocol !== 'https:' || image.username || image.password || image.port) return null;
    if (image.origin === 'https://www.seineshop.com') return image.pathname + image.search;
    if (videoId && image.hostname === 'i.ytimg.com' && image.pathname === `/vi/${videoId}/frame0.jpg` && !image.search && !image.hash) return image.href;
    return image.hostname === 'cdn.shopify.com' ? image.href : null;
  } catch {return null;}
}

function videoProduct(value) {
  if (!value || typeof value.handle !== 'string' || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(value.handle) || typeof value.title !== 'string' || !value.title.trim()) return null;
  return {href: `/products/${value.handle}`, title: value.title.trim().slice(0, 200), image: videoPoster(value.image)};
}
