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
              <span className={`journal-card-cover${a.image ? '' : ' journal-card-cover-empty'}`}>{a.image ? (
                <Image
                  data={a.image}
                  alt={a.image.altText || ''}
                  sizes="(max-width: 760px) 94vw, (max-width: 1100px) 46vw, 30vw"
                  loading="lazy"
                />
              ) : <svg viewBox="0 0 480 300" fill="none" aria-hidden="true"><circle cx="340" cy="60" r="130" fill="currentColor" opacity=".06"/><rect x="90" y="66" width="140" height="180" rx="12" stroke="currentColor" strokeWidth="2" transform="rotate(-12 90 66)"/><rect x="185" y="86" width="174" height="122" rx="10" fill="#fff" stroke="currentColor" strokeWidth="2"/><path d="M211 117h90m-90 20h120m-120 20h72m-72 20h104" stroke="currentColor" strokeWidth="3" opacity=".45"/></svg>}</span>
              <div className="journal-card-copy">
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
