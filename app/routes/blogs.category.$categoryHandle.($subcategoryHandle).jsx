import {categoryPath} from '~/lib/blog-paths';
import {redirectBlogPath} from '~/lib/shopify-blog';
import {findBlogCategory} from '~/lib/blog-categories';

export function loader({params, request}) {
  const {categoryHandle, subcategoryHandle} = params;
  if (!findBlogCategory(categoryHandle, subcategoryHandle)) throw new Response('Not found', {status: 404});
  return redirectBlogPath(request, categoryPath(categoryHandle, subcategoryHandle));
}
export default function LegacyCategory() {return null;}
