import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getContainerWidthClass, getShadowClass } from '../../lib/appearance';
import { PortfolioImage } from '../../components/common/PortfolioImage';

export const BlogPage: React.FC = () => {
  const { data } = usePortfolio();
  const { appearance, blogPosts } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [tag, setTag] = useState('All');

  const published = useMemo(
    () =>
      blogPosts
        .filter((p) => p.published)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [blogPosts]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(published.map((p) => p.category)))],
    [published]
  );

  const tags = useMemo(
    () => ['All', ...Array.from(new Set(published.flatMap((p) => p.tags))).sort()],
    [published]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return published.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (tag !== 'All' && !p.tags.includes(tag)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [published, category, tag, search]);

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10`}>
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[var(--accent)]">Editorial &amp; Field Notes</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Writing on Systems, Craft &amp; Performance
        </h1>
        <p className={`text-base ${theme.muted}`}>
          Long-form essays and practical engineering notes from building fast, durable software.
        </p>
      </header>

      <div className={`pb-6 border-b ${theme.border} space-y-4`}>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles or tags..."
              aria-label="Search blog articles"
              className={`w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm ${theme.surface} border ${theme.border} focus:outline-none focus:border-[var(--accent)]`}
              style={{ borderRadius: 'var(--radius-button)' }}
            />
          </div>

          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            aria-label="Filter by tag"
            className={`px-3 py-2.5 min-h-[44px] text-sm ${theme.surface} border ${theme.border}`}
            style={{ borderRadius: 'var(--radius-button)' }}
          >
            {tags.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Tags' : `Tag: ${t}`}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 min-h-[40px] text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                category === cat
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : `${theme.surface} ${theme.border} ${theme.muted}`
              }`}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={`py-16 text-center border ${theme.border} space-y-3`} style={{ borderRadius: 'var(--radius-card)' }}>
          <p className="text-base font-medium">No articles match your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setTag('All');
            }}
            className="px-4 py-2 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white"
            style={{ borderRadius: 'var(--radius-button)' }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article
              key={post.id}
              className={`${theme.surface} border ${theme.border} ${shadowClass} overflow-hidden flex flex-col justify-between`}
              style={{ borderRadius: 'var(--radius-card)' }}
            >
              <div>
                {post.coverImage && (
                  <Link to={`/blog/${post.slug}`} className="block">
                    <PortfolioImage
                      src={post.coverImage}
                      alt={post.title}
                      title={post.title}
                      aspectClass="aspect-[16/9]"
                    />
                  </Link>
                )}
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.readTimeMinutes} min read</span>
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight leading-snug">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="hover:text-[var(--accent)] transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className={`text-sm ${theme.muted} line-clamp-3`}>{post.excerpt}</p>
                </div>
              </div>

              <div className="px-6 pb-5 pt-3 border-t border-stone-200/70 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs">
                <span className={`${theme.muted} truncate`}>{post.tags.join(' · ')}</span>
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent)] whitespace-nowrap shrink-0"
                >
                  Read <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
