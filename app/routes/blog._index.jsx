import {data, useLoaderData} from 'react-router';
import {loadBlogCategory} from '~/lib/blog-categories';
import {journalBlogPath} from '~/lib/blog-paths';
import {redirectBlogPath} from '~/lib/shopify-blog';
import {stripLocale} from '~/lib/locale';
import {JournalIndex} from '~/components/JournalIndex';
import journalStyles from '~/styles/journal.css?url';
export const links = () => [{rel: 'stylesheet', href: journalStyles}];
export async function loader(args) {
  if (stripLocale(new URL(args.request.url).pathname) !== journalBlogPath) return redirectBlogPath(args.request, journalBlogPath);
  const result = await loadBlogCategory(args);
  return data(result, {headers: result.blogCategory.total === 0 || result.blogCategory.search ? {'X-Robots-Tag': 'noindex, follow'} : {}});
}
export const headers = ({loaderHeaders}) => loaderHeaders;
export default function BlogIndex() {return <JournalIndex {...useLoaderData()} />;}
