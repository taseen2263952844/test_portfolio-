import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getButtonClasses, getContainerWidthClass, getShadowClass } from '../../lib/appearance';

export const ServicesPage: React.FC = () => {
  const { data } = usePortfolio();
  const { appearance, services } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const published = services.filter((s) => s.published).sort((a, b) => a.order - b.order);

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12`}>
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[var(--accent)]">Advisory &amp; Engineering</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Services &amp; Engagement Models
        </h1>
        <p className={`text-base ${theme.muted}`}>
          Structured engagements designed to ship measurable product improvements, clean architecture, and durable design systems.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {published.map((srv, idx) => (
          <article
            key={srv.id}
            className={`${theme.surface} border ${theme.border} ${shadowClass} p-6 sm:p-7 flex flex-col justify-between gap-6`}
            style={{ borderRadius: 'var(--radius-card)' }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
                <span>0{idx + 1}.</span>
                {srv.cadence && <span>{srv.cadence}</span>}
              </div>

              <h2 className="text-xl font-semibold tracking-tight">{srv.title}</h2>
              <p className="text-sm font-medium">{srv.summary}</p>
              <p className={`text-sm ${theme.muted} leading-relaxed`}>{srv.description}</p>

              {srv.deliverables.length > 0 && (
                <div className="pt-2 space-y-2">
                  <div className="text-xs font-medium text-stone-500 dark:text-neutral-400">
                    Key Deliverables
                  </div>
                  <ul className="space-y-2">
                    {srv.deliverables.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-stone-200/70 dark:border-neutral-800 space-y-4">
              {srv.pricing && (
                <div className="flex items-baseline justify-between">
                  <span className={`text-xs ${theme.muted}`}>Indicative Rate</span>
                  <span className="text-lg font-semibold tabular-nums">{srv.pricing}</span>
                </div>
              )}
              <Link
                to={`/contact?service=${encodeURIComponent(srv.title)}`}
                className={`${getButtonClasses('primary', appearance.buttonStyle)} w-full`}
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                Request Engagement
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
