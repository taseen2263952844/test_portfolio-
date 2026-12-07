import React, { useMemo, useState } from 'react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getContainerWidthClass, getShadowClass } from '../../lib/appearance';
import { SkillIcon } from '../../components/common/DynamicIcon';

export const SkillsPage: React.FC = () => {
  const { data } = usePortfolio();
  const { appearance, skills } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);
  const shadowClass = getShadowClass(appearance.shadowDepth);

  const [selectedCategory, setSelectedCategory] = useState('All');

  const publishedSkills = useMemo(
    () => skills.filter((s) => s.published).sort((a, b) => a.order - b.order),
    [skills]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(publishedSkills.map((s) => s.category)))],
    [publishedSkills]
  );

  const grouped = useMemo(() => {
    const visible =
      selectedCategory === 'All'
        ? publishedSkills
        : publishedSkills.filter((s) => s.category === selectedCategory);
    const map = new Map<string, typeof visible>();
    visible.forEach((s) => {
      const list = map.get(s.category) || [];
      list.push(s);
      map.set(s.category, list);
    });
    return Array.from(map.entries());
  }, [publishedSkills, selectedCategory]);

  return (
    <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10`}>
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[var(--accent)]">Capabilities Matrix</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
          Technical Skills &amp; Craft Disciplines
        </h1>
        <p className={`text-base ${theme.muted}`}>
          Proficiency across frontend systems engineering, design architecture, and edge deployment workflows.
        </p>
      </header>

      <div className="flex flex-wrap gap-2 pb-4 border-b border-stone-200 dark:border-neutral-800">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 min-h-[40px] text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : `${theme.surface} ${theme.border} ${theme.muted}`
            }`}
            style={{ borderRadius: 'var(--radius-button)' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <p className={`text-sm ${theme.muted}`}>No skills published yet.</p>
      ) : (
        <div className="space-y-12">
          {grouped.map(([catName, items]) => (
            <section key={catName} className="space-y-4">
              <h2 className="text-lg font-semibold tracking-tight">{catName}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((skill) => (
                  <div
                    key={skill.id}
                    className={`${theme.surface} border ${theme.border} ${shadowClass} p-5 space-y-3`}
                    style={{ borderRadius: 'var(--radius-card)' }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SkillIcon name={skill.iconName} className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        <span className="font-medium text-sm truncate">{skill.name}</span>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-neutral-400">
                        {skill.proficiency}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-stone-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)]"
                        style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
                      />
                    </div>
                    <div className={`text-xs ${theme.muted} flex items-center justify-between`}>
                      <span>Experience</span>
                      <span className="tabular-nums">{skill.years}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
