import journalStyles from '~/styles/journal.css?url';
export const links = () => [{rel: 'stylesheet', href: journalStyles}];
import {useLoaderData, data} from 'react-router';
import {loadBlogCategory} from '~/lib/blog-categories';
import {JournalIndex} from '~/components/JournalIndex';

export async function loader(args) {
  const result = await loadBlogCategory(args);
  if (result instanceof Response) return result;
  return data(result, {headers: result.blogCategory.total === 0 ? {'X-Robots-Tag': 'noindex, follow'} : {}});
}
export const headers = ({loaderHeaders}) => loaderHeaders;
export default function BlogCategory() {
  const {articles, blog, blogCategory} = useLoaderData();
  return <JournalIndex articles={articles} blog={blog} blogCategory={blogCategory} />;
}
