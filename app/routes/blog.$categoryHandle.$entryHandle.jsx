import {data, useLoaderData} from 'react-router';
import journal from '~/data/journal.json';
import {blogArticleAssignments} from '~/data/blog-navigation';
import {findBlogCategory, loadBlogCategory} from '~/lib/blog-categories';
import {articlePath, categoryPath} from '~/lib/blog-paths';
import {stripLocale} from '~/lib/locale';
import {loadShopifyBlogArticle, redirectBlogPath} from '~/lib/shopify-blog';
import {loadEditorialArticle} from './blog.$articleHandle';
import ShopifyArticle, {links} from './blogs.$blogHandle.$articleHandle';
import {JournalArticle} from '~/components/JournalArticle';
import {JournalIndex} from '~/components/JournalIndex';
export {links};
export const headers = ({loaderHeaders}) => loaderHeaders;
export async function loader(args) {
  const {categoryHandle, entryHandle} = args.params;
  const match = findBlogCategory(categoryHandle, entryHandle);
  if (match) {
    const path = categoryPath(categoryHandle, entryHandle);
    if (stripLocale(new URL(args.request.url).pathname) !== path) return redirectBlogPath(args.request, path);
    const result = await loadBlogCategory({...args, params: {categoryHandle, subcategoryHandle: entryHandle}});
    return data(result, {headers: result.blogCategory.total === 0 || result.blogCategory.search ? {'X-Robots-Tag': 'noindex, follow'} : {}});
  }
  const assignment = blogArticleAssignments.find((item) => item.category === categoryHandle && item.article === entryHandle);
  if (!assignment) throw new Response('Not found', {status: 404});
  const path = articlePath(assignment.blog, entryHandle);
  if (stripLocale(new URL(args.request.url).pathname) !== path) return redirectBlogPath(args.request, path);
  const params = {...args.params, blogHandle: assignment.blog, articleHandle: entryHandle};
  if (journal.some((item) => item.handle === entryHandle && item.blog.handle === assignment.blog)) return loadEditorialArticle({...args, params});
  return loadShopifyBlogArticle({...args, params});
}
export default function BlogEntry() {
  const result = useLoaderData();
  if (result.blogCategory) return <JournalIndex {...result} />;
  if (result.editorial) return <JournalArticle article={result.article} products={result.products} />;
  return <ShopifyArticle />;
}
