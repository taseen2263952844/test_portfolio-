import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { getThemeSurfaceClasses } from '../../context/PortfolioContext';
import {
  getBodyScaleClass,
  getButtonClasses,
  getContainerWidthClass,
  getShadowClass,
} from '../../lib/appearance';
import { safeUrl } from '../../lib/sanitize';
import { PageSection, PortfolioData, ProjectItem } from '../../types/portfolio';
import { SkillIcon, SocialIcon } from '../common/DynamicIcon';
import { PortfolioImage } from '../common/PortfolioImage';

interface HomeSectionRendererProps {
  section: PageSection;
  data: PortfolioData;
  onSelectProject?: (project: ProjectItem) => void;
  previewMode?: boolean;
}

export const HomeSectionRenderer: React.FC<HomeSectionRendererProps> = ({
  section,
  data,
  onSelectProject,
  previewMode = false,
}) => {
  const { appearance, profile, projects, skills, services, experiences, blogPosts, testimonials, socialLinks, contact } =
    data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);
  const bodyScaleClass = getBodyScaleClass(appearance.bodyScale);

  const sectionPadY =
    appearance.sectionSpacing === 'compact'
      ? 'py-10 md:py-12'
      : appearance.sectionSpacing === 'airy'
        ? 'py-16 md:py-24'
        : 'py-12 md:py-16';

  const cardBase = `${theme.surface} border ${theme.border} ${shadowClass}`;

  const renderHeader = (ctaTo?: string, ctaLabel?: string) => (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 md:mb-10">
      <div className="max-w-2xl space-y-2">
        {section.kicker && (
          <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
            {section.kicker}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
          {section.title}
        </h2>
        {section.subtitle && (
          <p className={`text-sm sm:text-base ${theme.muted} leading-relaxed`}>
            {section.subtitle}
          </p>
        )}
      </div>
      {ctaTo && ctaLabel && !previewMode && (
        <Link
          to={ctaTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 py-1"
        >
          {ctaLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );

  // 1. HERO SECTION
  if (section.type === 'hero') {
    const isCentered = section.layout === 'centered';
    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          <div
            className={
              isCentered
                ? 'max-w-3xl mx-auto text-center space-y-6'
                : 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch'
            }
          >
            <div
              className={
                isCentered
                  ? 'space-y-6'
                  : 'lg:col-span-7 flex flex-col justify-between space-y-6'
              }
            >
              <div className="space-y-4">
                <p className="text-xs sm:text-sm font-medium text-[var(--accent)]">
                  {section.kicker || profile.role}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[3.25rem] font-semibold tracking-tight leading-[1.08] text-balance">
                  {section.title || profile.headline}
                </h1>
                <p className={`${bodyScaleClass} ${theme.muted} max-w-2xl ${isCentered ? 'mx-auto' : ''}`}>
                  {profile.subheadline}
                </p>
              </div>

              <div className={`space-y-5 ${isCentered ? 'flex flex-col items-center' : ''}`}>
                <div className="flex flex-wrap items-center gap-3">
                  {previewMode ? (
                    <span
                      className={getButtonClasses('primary', appearance.buttonStyle)}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      {section.customCtaLabel || 'Explore Projects'}
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  ) : (
                    <Link
                      to={safeUrl(section.customCtaUrl, '/projects')}
                      className={getButtonClasses('primary', appearance.buttonStyle)}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      {section.customCtaLabel || 'Explore Projects'}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}

                  {!previewMode && (
                    <Link
                      to="/contact"
                      className={getButtonClasses('secondary', appearance.buttonStyle)}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      Get in Touch
                    </Link>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 dark:text-neutral-400">
                  <span>{profile.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.availability}</span>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  {socialLinks
                    .filter((s) => s.visible && safeUrl(s.url))
                    .sort((a, b) => a.order - b.order)
                    .map((link) => (
                      <a
                        key={link.id}
                        href={safeUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={link.label}
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center border ${theme.border} ${theme.muted} hover:text-stone-950 dark:hover:text-white transition-colors`}
                        style={{ borderRadius: 'var(--radius-button)' }}
                      >
                        <SocialIcon platform={link.platform} className="w-4 h-4" />
                      </a>
                    ))}
                </div>
              </div>
            </div>

            {!isCentered && (
              <div className="lg:col-span-5">
                <PortfolioImage
                  src={profile.portraitUrl}
                  alt={profile.name}
                  title={profile.name}
                  priority
                  aspectClass="aspect-square lg:aspect-auto lg:h-full min-h-[280px] max-h-[460px]"
                  className={`border ${theme.border}`}
                />
              </div>
            )}
          </div>

          {/* Full-width 4-column metric strip below hero split */}
          {profile.metrics.length > 0 && (
            <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t ${theme.border}`}>
              {profile.metrics.slice(0, 4).map((metric) => (
                <div key={metric.id} className="space-y-1">
                  <div className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums font-display">
                    {metric.value}
                  </div>
                  <div className="text-sm font-medium">{metric.label}</div>
                  <div className={`text-xs ${theme.muted}`}>{metric.context}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 2. FEATURED PROJECTS SECTION
  if (section.type === 'projects') {
    const visibleProjects = projects
      .filter((p) => p.published)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
      .slice(0, section.itemLimit || 3);

    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          {renderHeader(section.customCtaUrl || '/projects', section.customCtaLabel || 'All Projects')}

          {visibleProjects.length === 0 ? (
            <p className={`text-sm ${theme.muted}`}>No published projects yet.</p>
          ) : section.layout === 'list' ? (
            <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
              {visibleProjects.map((project) => (
                <div
                  key={project.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.technologies.slice(0, 3).join(' / ')}</span>
                    </div>
                    <h3 className="text-lg font-semibold">{project.title}</h3>
                    <p className={`text-sm ${theme.muted}`}>{project.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProject?.(project)}
                    className={`px-4 py-2 min-h-[44px] text-sm font-medium border ${theme.border} hover:border-[var(--accent)] whitespace-nowrap shrink-0`}
                    style={{ borderRadius: 'var(--radius-button)' }}
                  >
                    View Case Study
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProjects.map((project, index) => {
                const isBentoLead = section.layout === 'bento' && index === 0 && visibleProjects.length >= 3;
                return (
                  <article
                    key={project.id}
                    className={`${cardBase} overflow-hidden flex flex-col ${
                      isBentoLead ? 'md:col-span-2' : ''
                    }`}
                    style={{ borderRadius: 'var(--radius-card)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProject?.(project)}
                      className="text-left block w-full focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    >
                      <PortfolioImage
                        src={project.coverImage}
                        alt={project.title}
                        title={project.title}
                        aspectClass={isBentoLead ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                      />
                    </button>
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                          <span>{project.category}</span>
                          {project.year && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{project.year}</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-lg sm:text-xl font-semibold tracking-tight">
                          <button
                            type="button"
                            onClick={() => onSelectProject?.(project)}
                            className="text-left hover:text-[var(--accent)] transition-colors"
                          >
                            {project.title}
                          </button>
                        </h3>
                        <p className={`text-sm ${theme.muted} line-clamp-2`}>{project.summary}</p>
                      </div>

                      <div className="pt-3 border-t border-stone-200/70 dark:border-neutral-800 flex items-center justify-between gap-3 text-xs">
                        <span className={`${theme.muted} truncate`}>
                          {project.technologies.slice(0, 3).join(' · ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectProject?.(project)}
                          className="inline-flex items-center gap-1 font-medium text-[var(--accent)] whitespace-nowrap shrink-0 py-1"
                        >
                          Details <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 3. ABOUT SUMMARY SECTION
  if (section.type === 'about') {
    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-2">
              {section.kicker && (
                <p className="text-xs font-medium text-[var(--accent)]">{section.kicker}</p>
              )}
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                {section.title}
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className={`${bodyScaleClass} ${theme.muted}`}>{profile.shortBio}</p>
              <p className={`text-sm ${theme.muted}`}>{profile.philosophy}</p>
              <div className="text-xs text-stone-500 dark:text-neutral-400">
                <span className="font-medium text-stone-800 dark:text-neutral-200 mr-2">
                  Focus &amp; Interests:
                </span>
                {profile.interests.join(' · ')}
              </div>
              {!previewMode && (
                <div className="pt-1">
                  <Link
                    to={section.customCtaUrl || '/about'}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
                  >
                    {section.customCtaLabel || 'Read Full Biography'}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 4. SERVICES SECTION
  if (section.type === 'services') {
    const visibleServices = services
      .filter((s) => s.published)
      .sort((a, b) => a.order - b.order)
      .slice(0, section.itemLimit || 3);

    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          {renderHeader(section.customCtaUrl || '/services', section.customCtaLabel || 'View Services')}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleServices.map((srv, idx) => (
              <div
                key={srv.id}
                className={`${cardBase} p-6 flex flex-col justify-between gap-5`}
                style={{ borderRadius: 'var(--radius-card)' }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
                    <span>0{idx + 1}.</span>
                    {srv.cadence && <span>{srv.cadence}</span>}
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight">{srv.title}</h3>
                  <p className={`text-sm ${theme.muted} leading-relaxed`}>{srv.summary}</p>
                  {srv.deliverables.length > 0 && (
                    <ul className={`space-y-1.5 pt-2 text-xs ${theme.muted}`}>
                      {srv.deliverables.slice(0, 3).map((d, i) => (
                        <li key={i}>— {d}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {srv.pricing && (
                  <div className="pt-4 border-t border-stone-200/70 dark:border-neutral-800 flex items-center justify-between text-sm">
                    <span className="font-medium tabular-nums">{srv.pricing}</span>
                    {!previewMode && (
                      <Link
                        to={`/contact?service=${encodeURIComponent(srv.title)}`}
                        className="text-xs font-medium text-[var(--accent)] hover:underline"
                      >
                        Inquire
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 5. SKILLS SECTION
  if (section.type === 'skills') {
    const visibleSkills = skills
      .filter((s) => s.published)
      .sort((a, b) => a.order - b.order)
      .slice(0, section.itemLimit || 8);

    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          {renderHeader(section.customCtaUrl || '/skills', section.customCtaLabel || 'Explore Skills')}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleSkills.map((skill) => (
              <div
                key={skill.id}
                className={`${cardBase} p-4 space-y-3`}
                style={{ borderRadius: 'var(--radius-card)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SkillIcon name={skill.iconName} className="w-4 h-4 text-[var(--accent)] shrink-0" />
                    <span className="text-sm font-medium truncate">{skill.name}</span>
                  </div>
                  <span className="text-xs tabular-nums text-stone-500 dark:text-neutral-400 shrink-0">
                    {skill.proficiency}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-stone-200 dark:bg-neutral-800 overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-stone-500 dark:text-neutral-400">
                  <span>{skill.category}</span>
                  <span className="tabular-nums">{skill.years}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 6. EXPERIENCE PREVIEW SECTION
  if (section.type === 'experience') {
    const visibleExp = experiences
      .filter((e) => e.published)
      .sort((a, b) => a.order - b.order)
      .slice(0, section.itemLimit || 4);

    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          {renderHeader(
            section.customCtaUrl || '/experience',
            section.customCtaLabel || 'Full Timeline'
          )}

          <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
            {visibleExp.map((exp) => (
              <div
                key={exp.id}
                className="py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
              >
                <div className="md:col-span-3 text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
                  {exp.period}
                </div>
                <div className="md:col-span-4">
                  <div className="text-base font-semibold">{exp.title}</div>
                  <div className={`text-sm ${theme.muted}`}>
                    {exp.organization} · {exp.location}
                  </div>
                </div>
                <div className={`md:col-span-5 text-sm ${theme.muted}`}>{exp.summary}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 7. TESTIMONIALS SECTION
  if (section.type === 'testimonials') {
    const visibleTestimonials = testimonials
      .filter((t) => t.published)
      .sort((a, b) => a.order - b.order)
      .slice(0, section.itemLimit || 3);

    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          {renderHeader()}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleTestimonials.map((item) => (
              <figure
                key={item.id}
                className={`${cardBase} p-6 flex flex-col justify-between gap-5`}
                style={{ borderRadius: 'var(--radius-card)' }}
              >
                <blockquote className="text-sm sm:text-base leading-relaxed">
                  “{item.quote}”
                </blockquote>
                <figcaption className="pt-4 border-t border-stone-200/70 dark:border-neutral-800 space-y-1">
                  {item.outcome && (
                    <div className="text-xs font-medium text-[var(--accent)]">{item.outcome}</div>
                  )}
                  <div className="text-sm font-semibold">{item.author}</div>
                  <div className={`text-xs ${theme.muted}`}>
                    {item.role} · {item.organization}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 8. BLOG PREVIEW SECTION
  if (section.type === 'blog') {
    const visiblePosts = blogPosts
      .filter((p) => p.published)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, section.itemLimit || 3);

    return (
      <section className={`${sectionPadY} border-b ${theme.border}`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          {renderHeader(section.customCtaUrl || '/blog', section.customCtaLabel || 'Read All Articles')}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visiblePosts.map((post) => (
              <article
                key={post.id}
                className={`${cardBase} p-5 sm:p-6 flex flex-col justify-between gap-4`}
                style={{ borderRadius: 'var(--radius-card)' }}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{post.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight leading-snug">
                    {previewMode ? (
                      post.title
                    ) : (
                      <Link
                        to={`/blog/${post.slug}`}
                        className="hover:text-[var(--accent)] transition-colors"
                      >
                        {post.title}
                      </Link>
                    )}
                  </h3>
                  <p className={`text-sm ${theme.muted} line-clamp-3`}>{post.excerpt}</p>
                </div>
                {!previewMode && (
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    Read Essay <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 9. CONTACT CTA SECTION
  if (section.type === 'contact') {
    return (
      <section className={sectionPadY}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
          <div
            className={`${cardBase} p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            <div className="lg:col-span-8 space-y-3">
              {section.kicker && (
                <p className="text-xs font-medium text-[var(--accent)]">{section.kicker}</p>
              )}
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                {section.title}
              </h2>
              <p className={`text-sm sm:text-base ${theme.muted} max-w-2xl`}>
                {contact.availabilityNote || section.subtitle}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className={getButtonClasses('secondary', appearance.buttonStyle)}
                  style={{ borderRadius: 'var(--radius-button)' }}
                >
                  <Mail className="w-4 h-4" />
                  Email Directly
                </a>
              )}
              {!previewMode && (
                <Link
                  to={section.customCtaUrl || '/contact'}
                  className={getButtonClasses('primary', appearance.buttonStyle)}
                  style={{ borderRadius: 'var(--radius-button)' }}
                >
                  {section.customCtaLabel || 'Contact Form'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 10. CUSTOM BANNER / CUSTOM TEXT SECTIONS (Visual Page Builder)
  return (
    <section className={`${sectionPadY} border-b ${theme.border}`}>
      <div className={`${containerClass} mx-auto px-4 sm:px-6`}>
        <div
          className={
            section.type === 'custom_banner'
              ? `${cardBase} p-8 sm:p-10 ${section.layout === 'centered' ? 'text-center max-w-3xl mx-auto' : ''}`
              : `${section.layout === 'centered' ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}`
          }
          style={section.type === 'custom_banner' ? { borderRadius: 'var(--radius-card)' } : undefined}
        >
          {section.kicker && (
            <p className="text-xs font-medium text-[var(--accent)] mb-2">{section.kicker}</p>
          )}
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance mb-3">
            {section.title}
          </h2>
          {section.subtitle && (
            <p className={`text-base ${theme.muted} mb-4`}>{section.subtitle}</p>
          )}
          {section.customBody && (
            <div className={`text-sm sm:text-base ${theme.muted} leading-relaxed space-y-3 mb-6`}>
              {section.customBody.split('\n\n').map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}
          {section.customCtaLabel && safeUrl(section.customCtaUrl) && !previewMode && (
            <Link
              to={safeUrl(section.customCtaUrl, '/contact')}
              className={getButtonClasses('primary', appearance.buttonStyle)}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              {section.customCtaLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};
