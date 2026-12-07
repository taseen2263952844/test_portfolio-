import React, { useState } from 'react';
import { ArrowUpRight, Award, Briefcase, GraduationCap } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getContainerWidthClass, getShadowClass } from '../../lib/appearance';
import { safeUrl } from '../../lib/sanitize';

type FilterTab = 'all' | 'work' | 'education' | 'credentials';

export const ExperiencePage: React.FC = () => {
  const { data } = usePortfolio();
  const { appearance, experiences, credentials } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const [tab, setTab] = useState<FilterTab>('all');

  const workItems = experiences
    .filter((e) => e.published && e.kind === 'work')
    .sort((a, b) => a.order - b.order);
  const eduItems = experiences
    .filter((e) => e.published && e.kind === 'education')
    .sort((a, b) => a.order - b.order);
  const credItems = credentials.filter((c) => c.published).sort((a, b) => a.order - b.order);

  const tabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'work', label: 'Professional' },
    { id: 'education', label: 'Education' },
    { id: 'credentials', label: 'Certifications & Awards' },
  ];

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10`}>
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[var(--accent)]">Curriculum Vitae</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Experience, Education &amp; Credentials
        </h1>
        <p className={`text-base ${theme.muted}`}>
          Chronological record of engineering leadership roles, academic background, and verified certifications.
        </p>
      </header>

      <div className="flex flex-wrap gap-2 pb-4 border-b border-stone-200 dark:border-neutral-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 min-h-[40px] text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : `${theme.surface} ${theme.border} ${theme.muted}`
            }`}
            style={{ borderRadius: 'var(--radius-button)' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'all' || tab === 'work') && workItems.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-xl font-semibold tracking-tight">Professional Timeline</h2>
          </div>
          <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
            {workItems.map((item) => (
              <div
                key={item.id}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8"
              >
                <div className="md:col-span-3 space-y-1">
                  <div className="text-sm font-medium tabular-nums">{item.period}</div>
                  <div className={`text-xs ${theme.muted}`}>{item.location}</div>
                </div>
                <div className="md:col-span-9 space-y-2.5">
                  <div>
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <div className="text-sm font-medium text-[var(--accent)]">{item.organization}</div>
                  </div>
                  <p className={`text-sm ${theme.muted} leading-relaxed`}>{item.summary}</p>
                  {item.highlights.length > 0 && (
                    <ul className={`space-y-1 text-sm ${theme.muted}`}>
                      {item.highlights.map((h, i) => (
                        <li key={i}>— {h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {(tab === 'all' || tab === 'education') && eduItems.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-xl font-semibold tracking-tight">Education</h2>
          </div>
          <div className={`divide-y ${theme.border} border-y ${theme.border}`}>
            {eduItems.map((item) => (
              <div
                key={item.id}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8"
              >
                <div className="md:col-span-3 space-y-1">
                  <div className="text-sm font-medium tabular-nums">{item.period}</div>
                  <div className={`text-xs ${theme.muted}`}>{item.location}</div>
                </div>
                <div className="md:col-span-9 space-y-2">
                  <div>
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <div className="text-sm font-medium text-[var(--accent)]">{item.organization}</div>
                  </div>
                  <p className={`text-sm ${theme.muted} leading-relaxed`}>{item.summary}</p>
                  {item.highlights.length > 0 && (
                    <ul className={`space-y-1 text-sm ${theme.muted}`}>
                      {item.highlights.map((h, i) => (
                        <li key={i}>— {h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {(tab === 'all' || tab === 'credentials') && credItems.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-xl font-semibold tracking-tight">Certifications &amp; Achievements</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {credItems.map((cred) => {
              const verifyHref = safeUrl(cred.verificationUrl);
              return (
                <article
                  key={cred.id}
                  className={`${theme.surface} border ${theme.border} ${shadowClass} p-5 flex flex-col justify-between gap-4`}
                  style={{ borderRadius: 'var(--radius-card)' }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-neutral-400">
                      <span className="capitalize">{cred.kind}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{cred.date}</span>
                    </div>
                    <h3 className="text-base font-semibold">{cred.title}</h3>
                    <div className={`text-xs font-medium ${theme.muted}`}>{cred.issuer}</div>
                    <p className={`text-sm ${theme.muted}`}>{cred.description}</p>
                  </div>
                  <div className="pt-3 border-t border-stone-200/70 dark:border-neutral-800 flex items-center justify-between text-xs">
                    <span className={`font-mono ${theme.muted}`}>{cred.credentialId || 'Verified'}</span>
                    {verifyHref && (
                      <a
                        href={verifyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                      >
                        Verify <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
