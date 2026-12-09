import {articlePath, journalBlogPath, tagPath} from './blog-paths.js';
import journal from '../data/journal.json' with {type: 'json'};

export function blogArticles(handle) {
  return journal.filter((article) => article.blog.handle === handle);
}

export function blogTags(handle = '') {
  const articles = handle ? blogArticles(handle) : journal;
  const tags = new Map();
  for (const article of articles) {
    for (const tag of article.tags || []) {
      if (articles.some((item) => item.handle === tag.handle))
        throw new Error(
          `Blog tag conflicts with article handle: ${tag.handle}`,
        );
      tags.set(tag.handle, tag);
    }
  }
  return [...tags.values()];
}

export function journalPaths() {
  return [
    journalBlogPath,
    ...blogTags().map((tag) => tagPath(tag.handle)),
    ...journal.map((article) => articlePath(article.blog.handle, article.handle)),
  ];
}

export function articlesByTag(handle) {
  return journal.filter((article) =>
    article.tags?.some((tag) => tag.handle === handle),
  );
}
