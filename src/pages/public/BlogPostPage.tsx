import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getBodyScaleClass, getShadowClass } from '../../lib/appearance';
import { PortfolioImage } from '../../components/common/PortfolioImage';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data } = usePortfolio();
  const { appearance, blogPosts, profile } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const bodyScaleClass = getBodyScaleClass(appearance.bodyScale);
  const shadowClass = getShadowClass(appearance.shadowDepth);
  const [copied, setCopied] = useState(false);

  const post = blogPosts.find((p) => p.slug === slug && p.published);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold">Article Not Found</h1>
        <p className={`text-sm ${theme.muted}`}>
          This essay may have been unpublished or moved.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>
      </div>
    );
  }

  const related = blogPosts
    .filter((p) => p.published && p.id !== post.id)
    .slice(0, 2);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/blog"
          className={`inline-flex items-center gap-1.5 text-sm ${theme.muted} hover:text-stone-950 dark:hover:text-white`}
        >
          <ArrowLeft className="w-4 h-4" /> All Articles
        </Link>
        <button
          type="button"
          onClick={handleCopyUrl}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] text-xs font-medium border ${theme.border}`}
          style={{ borderRadius: 'var(--radius-button)' }}
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
          {copied ? 'Link Copied' : 'Copy Link'}
        </button>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
          <span className="text-[var(--accent)] font-medium">{post.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{post.publishedAt}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{post.readTimeMinutes} min read</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.15] text-balance">
          {post.title}
        </h1>
        <p className={`text-base sm:text-lg ${theme.muted} leading-relaxed`}>{post.excerpt}</p>
        <div className={`text-xs ${theme.muted}`}>
          By {profile.name} · {post.tags.join(' · ')}
        </div>
      </header>

      {post.coverImage && (
        <PortfolioImage
          src={post.coverImage}
          alt={post.title}
          title={post.title}
          priority
          aspectClass="aspect-[16/9]"
          className={`border ${theme.border}`}
        />
      )}

      <div className={`space-y-5 ${bodyScaleClass} leading-[1.75]`}>
        {post.content.split('\n\n').map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {related.length > 0 && (
        <section className={`pt-10 border-t ${theme.border} space-y-4`}>
          <h2 className="text-lg font-semibold">Continue Reading</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((rel) => (
              <Link
                key={rel.id}
                to={`/blog/${rel.slug}`}
                className={`${theme.surface} border ${theme.border} ${shadowClass} p-5 space-y-1.5 hover:border-[var(--accent)] transition-colors`}
                style={{ borderRadius: 'var(--radius-card)' }}
              >
                <div className={`text-xs ${theme.muted} tabular-nums`}>
                  {rel.category} · {rel.readTimeMinutes} min read
                </div>
                <div className="font-semibold text-base">{rel.title}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
