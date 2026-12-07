import React from 'react';
import {
  Briefcase,
  Download,
  FileText,
  FolderKanban,
  HardDrive,
  Layers,
  MessageSquareQuote,
  Palette,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatBytes } from '../../lib/sanitize';

export type AdminSectionId =
  | 'overview'
  | 'content'
  | 'appearance'
  | 'builder'
  | 'media'
  | 'settings';

interface AdminOverviewProps {
  onNavigate: (tab: AdminSectionId) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ onNavigate }) => {
  const { data, localBytesUsed, snapshots, lastSavedAt, hasLocalEdits } = usePortfolio();

  const stats = [
    {
      label: 'Projects',
      total: data.projects.length,
      published: data.projects.filter((p) => p.published).length,
      icon: FolderKanban,
    },
    {
      label: 'Skills',
      total: data.skills.length,
      published: data.skills.filter((s) => s.published).length,
      icon: Sparkles,
    },
    {
      label: 'Services',
      total: data.services.length,
      published: data.services.filter((s) => s.published).length,
      icon: Wrench,
    },
    {
      label: 'Experience & Edu',
      total: data.experiences.length,
      published: data.experiences.filter((e) => e.published).length,
      icon: Briefcase,
    },
    {
      label: 'Blog Posts',
      total: data.blogPosts.length,
      published: data.blogPosts.filter((b) => b.published).length,
      icon: FileText,
    },
    {
      label: 'Testimonials',
      total: data.testimonials.length,
      published: data.testimonials.filter((t) => t.published).length,
      icon: MessageSquareQuote,
    },
  ];

  const handleQuickExportSnapshot = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-stone-600 dark:text-neutral-400">
            Live inventory of your portfolio content, local browser persistence, and deployment workflow.
          </p>
        </div>
        <button
          type="button"
          onClick={handleQuickExportSnapshot}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Export JSON Backup
        </button>
      </div>

      {/* Real Content Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigate('content')}
              className="text-left p-5 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl hover:border-[var(--accent)] transition-colors space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500 dark:text-neutral-400">
                  {stat.label}
                </span>
                <Icon className="w-4 h-4 text-[var(--accent)]" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-semibold tabular-nums">{stat.total}</span>
                <span className="text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
                  {stat.published} published · {stat.total - stat.published} draft
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions & Local Storage Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl space-y-4">
          <h2 className="text-base font-semibold">Quick Workspace Jumps</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('content')}
              className="p-4 text-left border border-stone-200 dark:border-neutral-800 rounded-lg hover:border-[var(--accent)] space-y-1"
            >
              <div className="text-sm font-medium">Manage Portfolio Content</div>
              <div className="text-xs text-stone-500 dark:text-neutral-400">
                Add, edit, reorder, or publish projects, posts, and skills.
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('appearance')}
              className="p-4 text-left border border-stone-200 dark:border-neutral-800 rounded-lg hover:border-[var(--accent)] space-y-1"
            >
              <div className="text-sm font-medium flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[var(--accent)]" />
                Customize Theme &amp; Fonts
              </div>
              <div className="text-xs text-stone-500 dark:text-neutral-400">
                Apply presets, edit colors, typography, and spacing.
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('builder')}
              className="p-4 text-left border border-stone-200 dark:border-neutral-800 rounded-lg hover:border-[var(--accent)] space-y-1"
            >
              <div className="text-sm font-medium flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[var(--accent)]" />
                Visual Page Builder
              </div>
              <div className="text-xs text-stone-500 dark:text-neutral-400">
                Reorder, hide, add, or live-preview homepage sections.
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('media')}
              className="p-4 text-left border border-stone-200 dark:border-neutral-800 rounded-lg hover:border-[var(--accent)] space-y-1"
            >
              <div className="text-sm font-medium">Firebase Media Manager</div>
              <div className="text-xs text-stone-500 dark:text-neutral-400">
                Upload images, copy URLs, and manage Firebase Storage assets.
              </div>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl space-y-4">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-base font-semibold">Local Persistence &amp; Publishing</h2>
          </div>

          <dl className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-stone-200/70 dark:border-neutral-800">
              <dt className="text-stone-500 dark:text-neutral-400">Storage Mode</dt>
              <dd className="font-medium">
                {hasLocalEdits ? 'Local Edits Active' : 'Bundled Static Defaults'}
              </dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-stone-200/70 dark:border-neutral-800">
              <dt className="text-stone-500 dark:text-neutral-400">LocalStorage Footprint</dt>
              <dd className="font-mono tabular-nums">{formatBytes(localBytesUsed)}</dd>
            </div>
            <div className="flex justify-between py-1.5 border-b border-stone-200/70 dark:border-neutral-800">
              <dt className="text-stone-500 dark:text-neutral-400">IndexedDB Snapshots</dt>
              <dd className="font-mono tabular-nums">{snapshots.length} saved</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-stone-500 dark:text-neutral-400">Last Auto-Save</dt>
              <dd className="font-mono tabular-nums">
                {lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString() : 'Not modified yet'}
              </dd>
            </div>
          </dl>

          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <div className="font-semibold">Static Redeployment Required for Public Visitors</div>
            <p>
              Edits save immediately in this browser’s LocalStorage. To publish changes globally on Cloudflare Pages, export your JSON backup in Settings, update <code className="font-mono">src/data/defaultPortfolio.ts</code>, and push to GitHub.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
