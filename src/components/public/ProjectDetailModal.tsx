import React, { useEffect } from 'react';
import { ArrowUpRight, Github, X } from 'lucide-react';
import { ProjectItem } from '../../types/portfolio';
import { safeUrl } from '../../lib/sanitize';
import { PortfolioImage } from '../common/PortfolioImage';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const liveHref = safeUrl(project.liveUrl);
  const githubHref = safeUrl(project.githubUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-neutral-900 text-stone-900 dark:text-neutral-100 border border-stone-200 dark:border-neutral-800 p-6 sm:p-8"
        style={{ borderRadius: 'var(--radius-card)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-neutral-400 mb-2">
              <span>{project.category}</span>
              {project.client && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{project.client}</span>
                </>
              )}
              {project.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </>
              )}
            </div>
            <h2
              id="project-modal-title"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance"
            >
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 hover:bg-stone-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
            style={{ borderRadius: 'var(--radius-button)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <PortfolioImage
          src={project.coverImage}
          alt={project.title}
          title={project.title}
          aspectClass="aspect-[16/9] mb-6"
          className="border border-stone-200 dark:border-neutral-800"
        />

        <div className="space-y-4 text-stone-700 dark:text-neutral-300 leading-relaxed mb-6">
          {project.description.split('\n\n').map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="pt-5 border-t border-stone-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-stone-500 dark:text-neutral-400">
            <span className="font-medium text-stone-800 dark:text-neutral-200 mr-2">Stack:</span>
            {project.technologies.join(' · ')}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium border border-stone-300 dark:border-neutral-700 hover:bg-stone-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                <Github className="w-4 h-4" />
                Source
              </a>
            )}
            {liveHref && (
              <a
                href={liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 whitespace-nowrap shrink-0"
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                Live Demo
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
