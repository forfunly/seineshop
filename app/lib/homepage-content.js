import {blogNavigation, blogArticleAssignments} from '../data/blog-navigation.js';
import {articlePath} from './blog-paths.js';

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
    return {id, title: value.title.trim().slice(0, 200), embed: `https://www.youtube-nocookie.com/embed/${id}?rel=0`, href: `https://www.youtube.com/watch?v=${id}`};
  } catch { return null; }
}
