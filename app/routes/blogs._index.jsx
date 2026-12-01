import {journalBlogPath, redirectBlogPath} from '~/lib/shopify-blog';

export function loader({request}) {
  return redirectBlogPath(request, journalBlogPath);
}

export default function Blogs() {
  return null;
}
