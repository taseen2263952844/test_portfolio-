import React, { useState } from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { HomeSectionRenderer } from '../../components/public/HomeSectionRenderer';
import { ProjectDetailModal } from '../../components/public/ProjectDetailModal';
import { ProjectItem } from '../../types/portfolio';

export const HomePage: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleSections = [...data.homeSections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      {visibleSections.length === 0 ? (
        <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-3">
          <h1 className="text-2xl font-semibold">Homepage Sections Hidden</h1>
          <p className="text-sm text-stone-500 dark:text-neutral-400">
            Enable or add sections in the Admin Visual Page Builder to customize this page.
          </p>
        </div>
      ) : (
        visibleSections.map((section) => (
          <HomeSectionRenderer
            key={section.id}
            section={section}
            data={data}
            onSelectProject={setSelectedProject}
          />
        ))
      )}

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
