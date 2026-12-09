import {blogArticleAssignments} from '../data/blog-navigation.js';

export const journalBlogPath = '/blog/';
export const tagPath = (tag) => `/blog/tag/${tag}`;
export const categoryPath = (category, subcategory) => category === 'latest'
  ? journalBlogPath
  : `/blog/${category}/${subcategory ? `${subcategory}/` : ''}`;
export const articleAssignment = (blog, article) => blogArticleAssignments.find(
  (item) => item.blog === blog && item.article === article,
);
// Unreviewed Shopify articles retain their existing public identity until classified.
export function articlePath(blog, article) {
  const assignment = articleAssignment(blog, article);
  return assignment ? `/blog/${assignment.category}/${article}` : `/blogs/${blog}/${article}`;
}
