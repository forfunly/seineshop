import {articlePath} from '~/lib/blog-paths';
import {useLocale} from '~/lib/i18n';
import {Link} from 'react-router';
import {blogTags} from '~/lib/journal';
import {BlogNavigation, BlogBreadcrumbs} from './BlogNavigation';
import {Image} from '@shopify/hydrogen';
export function JournalIndex({
  articles,
  blog: suppliedBlog,
  tags: suppliedTags,
  activeTag,
  allArticlesPath,
  blogCategory,
}) {
  const {t, localize} = useLocale();
  const blog = suppliedBlog || articles[0]?.blog;
  const tags = suppliedTags || blogTags(blog?.handle);
  const pagePath = (page) => {
    const params = new URLSearchParams();
    if (blogCategory.search) params.set('q', blogCategory.search);
    if (page > 1) params.set('page', String(page));
    return blogCategory.path + (params.size ? `?${params}` : '');
  };
  return (
    <section className="journal-index">
      <BlogBreadcrumbs category={blogCategory} />
      <BlogNavigation category={blogCategory?.parent.handle || (activeTag ? '' : 'latest')} subcategory={blogCategory?.child?.handle} search={blogCategory?.search} />
      <p className="eyebrow">{t('THE SEINESHOP JOURNAL')}</p>
      <h1>
        {t(
          activeTag
            ? `${activeTag.title} guides & comparisons`
            : blog?.title || 'Good tech. Thoughtful choices.',
        )}
      </h1>
      <p className="journal-deck">
        {blogCategory && <>{t(blogCategory.child?.title || blogCategory.parent.title)} — </>}
        {t(
          activeTag?.description ||
            (blogCategory && blog?.seo?.description) ||
            'Accessory comparisons and practical guides, with the details that matter before you choose.',
        )}
      </p>
      {blog && (
        <nav className="journal-tags" aria-label={t('Blog topics')}>
          <Link
            to={localize(allArticlesPath || '/blog/')}
            aria-current={!activeTag && (!blogCategory || blogCategory.parent.handle === 'latest') ? 'page' : undefined}
          >
            {t('All articles')}
          </Link>
          {tags.map((tag) => (
            <Link
              key={tag.handle}
              to={localize(`/blog/tag/${tag.handle}`)}
              aria-current={
                activeTag?.handle === tag.handle ? 'page' : undefined
              }
            >
              {t(tag.title)}
            </Link>
          ))}
        </nav>
      )}
      {blogCategory?.search && <p role="status">{t('Search Blog')}: <strong>{blogCategory.search}</strong> · {blogCategory.total}</p>}
      {blogCategory?.total === 0 && <p role="status">{t(blogCategory.search ? 'No matching articles found.' : 'No published articles in this category yet.')}</p>}
      <div className="journal-index-grid">
        {articles.map((a) => (
          <article key={a.href || a.handle}>
            <Link to={localize(a.href || articlePath(a.blog?.handle || 'journal', a.handle))}>
              {a.image && (
                <Image
                  data={a.image}
                  alt={a.image.altText || ''}
                  sizes="(min-width: 760px) 400px, 90vw"
                  loading="eager"
                />
              )}
              <div>
                <p className="eyebrow">
                  {a.shopify ? t(a.blog.title) : <>{t('CASE COMPARISON \xB7')}{t(a.readTime)}</>}
                </p>
                <h2>{t(a.title)}</h2>
                <p>{t(a.excerpt)}</p>
                <span>{t('Read the guide \u2192')}</span>
              </div>
            </Link>
          </article>
        ))}
      </div>
      {blogCategory?.pageCount > 1 && <nav className="blog-pagination" aria-label={t('Pagination')}>
        {blogCategory.page > 1 && <Link rel="prev" to={localize(pagePath(blogCategory.page - 1))}>{t('Previous')}</Link>}
        <span>{blogCategory.page} / {blogCategory.pageCount}</span>
        {blogCategory.page < blogCategory.pageCount && <Link rel="next" to={localize(pagePath(blogCategory.page + 1))}>{t('Next')}</Link>}
      </nav>}
    </section>
  );
}
