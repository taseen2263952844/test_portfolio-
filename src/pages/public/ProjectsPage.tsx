import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Github, LayoutGrid, List, Search } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getContainerWidthClass, getShadowClass } from '../../lib/appearance';
import { safeUrl } from '../../lib/sanitize';
import { ProjectItem } from '../../types/portfolio';
import { PortfolioImage } from '../../components/common/PortfolioImage';
import { ProjectDetailModal } from '../../components/public/ProjectDetailModal';

export const ProjectsPage: React.FC = () => {
  const { data } = usePortfolio();
  const { appearance, projects } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [techFilter, setTechFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published).sort((a, b) => a.order - b.order),
    [projects]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(publishedProjects.map((p) => p.category)))],
    [publishedProjects]
  );

  const allTechnologies = useMemo(
    () => ['All', ...Array.from(new Set(publishedProjects.flatMap((p) => p.technologies))).sort()],
    [publishedProjects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedProjects.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (techFilter !== 'All' && !p.technologies.includes(techFilter)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q)) ||
        p.client.toLowerCase().includes(q)
      );
    });
  }, [publishedProjects, category, techFilter, search]);

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10`}>
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[var(--accent)]">Project Archive</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Selected Engineering &amp; Product Work
        </h1>
        <p className={`text-base ${theme.muted}`}>
          Browse production applications, design systems, and hardware companion software. Select any project for full architecture notes.
        </p>
      </header>

      {/* Filter & Search Toolbar */}
      <div className={`pb-6 border-b ${theme.border} space-y-4`}>
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, clients, or technologies..."
              aria-label="Search projects"
              className={`w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm ${theme.surface} border ${theme.border} focus:outline-none focus:border-[var(--accent)]`}
              style={{ borderRadius: 'var(--radius-button)' }}
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              aria-label="Filter by technology"
              className={`px-3 py-2.5 min-h-[44px] text-sm ${theme.surface} border ${theme.border} focus:outline-none focus:border-[var(--accent)]`}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              {allTechnologies.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Technologies' : t}
                </option>
              ))}
            </select>

            <div className={`flex items-center p-1 border ${theme.border}`} style={{ borderRadius: 'var(--radius-button)' }}>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid layout"
                className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors ${
                  viewMode === 'grid' ? 'bg-[var(--accent)] text-white' : theme.muted
                }`}
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List layout"
                className={`p-2 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors ${
                  viewMode === 'list' ? 'bg-[var(--accent)] text-white' : theme.muted
                }`}
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 min-h-[40px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                category === cat
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:text-stone-950 dark:hover:text-white`
              }`}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className={`py-16 text-center border ${theme.border} space-y-3`} style={{ borderRadius: 'var(--radius-card)' }}>
          <p className="text-base font-medium">No matching projects found</p>
          <p className={`text-sm ${theme.muted}`}>
            Try clearing your search query or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setTechFilter('All');
            }}
            className="px-4 py-2 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white"
            style={{ borderRadius: 'var(--radius-button)' }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
          {filtered.map((project) => {
            const liveHref = safeUrl(project.liveUrl);
            const githubHref = safeUrl(project.githubUrl);
            return (
              <article
                key={project.id}
                className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.year}</span>
                    {project.client && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{project.client}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-xl font-semibold">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-left hover:text-[var(--accent)] transition-colors"
                    >
                      {project.title}
                    </button>
                  </h2>
                  <p className={`text-sm ${theme.muted}`}>{project.summary}</p>
                  <div className={`text-xs ${theme.muted}`}>{project.technologies.join(' · ')}</div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {githubHref && (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} GitHub`}
                      className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center border ${theme.border} hover:border-[var(--accent)]`}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  {liveHref && (
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-3.5 py-2 min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium border ${theme.border} hover:border-[var(--accent)] whitespace-nowrap`}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      Demo <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="px-4 py-2 min-h-[44px] text-xs font-medium bg-[var(--accent)] text-white whitespace-nowrap"
                    style={{ borderRadius: 'var(--radius-button)' }}
                  >
                    Case Study
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => {
            const liveHref = safeUrl(project.liveUrl);
            const githubHref = safeUrl(project.githubUrl);
            return (
              <article
                key={project.id}
                className={`${theme.surface} border ${theme.border} ${shadowClass} overflow-hidden flex flex-col`}
                style={{ borderRadius: 'var(--radius-card)' }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="text-left block w-full"
                >
                  <PortfolioImage
                    src={project.coverImage}
                    alt={project.title}
                    title={project.title}
                    aspectClass="aspect-[4/3]"
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="text-left hover:text-[var(--accent)] transition-colors"
                      >
                        {project.title}
                      </button>
                    </h2>
                    <p className={`text-sm ${theme.muted} line-clamp-3`}>{project.summary}</p>
                    <div className={`text-xs ${theme.muted} pt-1`}>
                      {project.technologies.join(' · ')}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200/70 dark:border-neutral-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs">
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium hover:text-[var(--accent)]"
                        >
                          Live <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {githubHref && (
                        <a
                          href={githubHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1 ${theme.muted} hover:text-stone-950 dark:hover:text-white`}
                        >
                          <Github className="w-3.5 h-3.5" /> Code
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-medium text-[var(--accent)] hover:underline py-1"
                    >
                      Read Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
