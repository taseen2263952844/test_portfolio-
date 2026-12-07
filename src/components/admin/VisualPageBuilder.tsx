import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  LayoutTemplate,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO_DATA } from '../../data/defaultPortfolio';
import { clonePortfolioData } from '../../lib/storage';
import { usePortfolio } from '../../context/PortfolioContext';
import { createId } from '../../lib/sanitize';
import { HomeSectionType, PageSection, SectionLayoutVariant } from '../../types/portfolio';
import { HomeSectionRenderer } from '../public/HomeSectionRenderer';

const SECTION_TEMPLATES: Array<{
  type: HomeSectionType;
  label: string;
  defaultTitle: string;
  defaultLayout: SectionLayoutVariant;
}> = [
  { type: 'hero', label: 'Hero Showcase', defaultTitle: 'Hero Headline', defaultLayout: 'split' },
  { type: 'projects', label: 'Featured Projects', defaultTitle: 'Case Studies & Systems', defaultLayout: 'bento' },
  { type: 'about', label: 'About Summary', defaultTitle: 'Practice & Approach', defaultLayout: 'split' },
  { type: 'services', label: 'Services Grid', defaultTitle: 'Capabilities', defaultLayout: 'grid' },
  { type: 'skills', label: 'Skills Matrix', defaultTitle: 'Core Competencies', defaultLayout: 'grid' },
  { type: 'experience', label: 'Experience Timeline', defaultTitle: 'Career Highlights', defaultLayout: 'list' },
  { type: 'testimonials', label: 'Testimonials', defaultTitle: 'Client Outcomes', defaultLayout: 'grid' },
  { type: 'blog', label: 'Blog Highlights', defaultTitle: 'Field Notes & Essays', defaultLayout: 'grid' },
  { type: 'contact', label: 'Contact Callout', defaultTitle: 'Start a Conversation', defaultLayout: 'split' },
  { type: 'custom_banner', label: 'Custom Banner Block', defaultTitle: 'Announcement or Feature Banner', defaultLayout: 'centered' },
  { type: 'custom_text', label: 'Custom Editorial Text', defaultTitle: 'Editorial Statement', defaultLayout: 'list' },
];

export const VisualPageBuilder: React.FC = () => {
  const { data, updateData } = usePortfolio();
  const sections = [...data.homeSections].sort((a, b) => a.order - b.order);

  const [selectedId, setSelectedId] = useState<string | null>(sections[0]?.id || null);
  const [showPreview, setShowPreview] = useState(true);
  const [newSectionType, setNewSectionType] = useState<HomeSectionType>('custom_banner');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const activeSection = sections.find((s) => s.id === selectedId) || sections[0] || null;

  const commitSections = (next: PageSection[]) => {
    const normalized = next.map((s, idx) => ({ ...s, order: idx }));
    updateData((prev) => ({ ...prev, homeSections: normalized }));
  };

  const handleAddSection = () => {
    const tpl = SECTION_TEMPLATES.find((t) => t.type === newSectionType) || SECTION_TEMPLATES[0];
    const id = createId('sec');
    const created: PageSection = {
      id,
      type: tpl.type,
      kicker: tpl.label,
      title: tpl.defaultTitle,
      subtitle: 'Add a concise supporting line for this section.',
      layout: tpl.defaultLayout,
      visible: true,
      order: sections.length,
      itemLimit: 3,
      customBody:
        tpl.type === 'custom_banner' || tpl.type === 'custom_text'
          ? 'Write custom narrative copy here. Separate paragraphs with blank lines.'
          : '',
      customCtaLabel: tpl.type === 'custom_banner' ? 'Get in Touch' : '',
      customCtaUrl: tpl.type === 'custom_banner' ? '/contact' : '',
    };
    commitSections([...sections, created]);
    setSelectedId(id);
  };

  const handleDuplicate = (sec: PageSection) => {
    const id = createId('sec');
    const copy: PageSection = {
      ...sec,
      id,
      title: `${sec.title} (Copy)`,
    };
    const idx = sections.findIndex((s) => s.id === sec.id);
    const next = [...sections];
    next.splice(idx + 1, 0, copy);
    commitSections(next);
    setSelectedId(id);
  };

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    commitSections(next);
  };

  const handleDrop = (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    const next = [...sections];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    commitSections(next);
    setDragIndex(null);
  };

  const handleRestoreDefaults = () => {
    const defaults = clonePortfolioData(DEFAULT_PORTFOLIO_DATA).homeSections;
    commitSections(defaults);
    setSelectedId(defaults[0]?.id || null);
  };

  const patchActive = (patch: Partial<PageSection>) => {
    if (!activeSection) return;
    commitSections(
      sections.map((s) => (s.id === activeSection.id ? { ...s, ...patch } : s))
    );
  };

  const inputCls =
    'w-full px-3 py-2 min-h-[42px] text-sm bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:border-[var(--accent)]';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Visual Page Builder</h1>
          <p className="text-sm text-stone-600 dark:text-neutral-400">
            Add, duplicate, reorder, hide, and customize homepage sections with live preview.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800"
          >
            <LayoutTemplate className="w-4 h-4" />
            {showPreview ? 'Hide Live Preview' : 'Show Live Preview'}
          </button>
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Default Layout
          </button>
        </div>
      </div>

      {/* Add Section Bar */}
      <div className="p-4 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <select
          value={newSectionType}
          onChange={(e) => setNewSectionType(e.target.value as HomeSectionType)}
          aria-label="Choose section type to add"
          className={`flex-1 ${inputCls}`}
        >
          {SECTION_TEMPLATES.map((tpl) => (
            <option key={tpl.type} value={tpl.type}>
              {tpl.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAddSection}
          className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Section
        </button>
      </div>

      {/* Builder Grid: Section List + Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-4 space-y-2">
          <div className="text-xs font-medium text-stone-500 dark:text-neutral-400 px-1 pb-1">
            Homepage Sections ({sections.length}) — Drag or use arrows to reorder
          </div>

          <div className="space-y-2">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className={`p-3 border rounded-lg flex items-center justify-between gap-2 transition-colors ${
                  activeSection?.id === sec.id
                    ? 'border-[var(--accent)] bg-stone-50 dark:bg-neutral-800/70'
                    : 'border-stone-200 dark:border-neutral-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <GripVertical className="w-4 h-4 text-stone-400 cursor-grab shrink-0 hidden sm:block" />
                  <button
                    type="button"
                    onClick={() => setSelectedId(sec.id)}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="text-sm font-medium truncate">
                      {sec.title || sec.type}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-neutral-400">
                      {sec.type} · {sec.layout} · {sec.visible ? 'Visible' : 'Hidden'}
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Move section up"
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded disabled:opacity-40"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move section down"
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === sections.length - 1}
                    className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded disabled:opacity-40"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={sec.visible ? 'Hide section' : 'Show section'}
                    onClick={() =>
                      commitSections(
                        sections.map((x) => (x.id === sec.id ? { ...x, visible: !x.visible } : x))
                      )
                    }
                    className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded"
                  >
                    {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    aria-label="Duplicate section"
                    onClick={() => handleDuplicate(sec)}
                    className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete section"
                    onClick={() => {
                      const remaining = sections.filter((x) => x.id !== sec.id);
                      commitSections(remaining);
                      if (activeSection?.id === sec.id) {
                        setSelectedId(remaining[0]?.id || null);
                      }
                    }}
                    className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section Inspector */}
        {activeSection && (
          <div className="lg:col-span-7 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                Edit Section ({activeSection.type})
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeSection.visible}
                  onChange={(e) => patchActive({ visible: e.target.checked })}
                />
                Visible on Home
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-medium">
                <span>Kicker / Overline</span>
                <input
                  type="text"
                  value={activeSection.kicker}
                  onChange={(e) => patchActive({ kicker: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="space-y-1 text-xs font-medium">
                <span>Layout Variant</span>
                <select
                  value={activeSection.layout}
                  onChange={(e) =>
                    patchActive({ layout: e.target.value as SectionLayoutVariant })
                  }
                  className={inputCls}
                >
                  <option value="split">Split</option>
                  <option value="centered">Centered</option>
                  <option value="grid">Grid</option>
                  <option value="bento">Bento Grid</option>
                  <option value="list">Editorial List</option>
                </select>
              </label>
              <label className="sm:col-span-2 space-y-1 text-xs font-medium">
                <span>Section Heading</span>
                <input
                  type="text"
                  value={activeSection.title}
                  onChange={(e) => patchActive({ title: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="sm:col-span-2 space-y-1 text-xs font-medium">
                <span>Subtitle</span>
                <textarea
                  rows={2}
                  value={activeSection.subtitle}
                  onChange={(e) => patchActive({ subtitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="space-y-1 text-xs font-medium">
                <span>Max Items Displayed</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={activeSection.itemLimit}
                  onChange={(e) => patchActive({ itemLimit: Number(e.target.value) || 3 })}
                  className={inputCls}
                />
              </label>
              <label className="space-y-1 text-xs font-medium">
                <span>CTA Label</span>
                <input
                  type="text"
                  value={activeSection.customCtaLabel}
                  onChange={(e) => patchActive({ customCtaLabel: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="sm:col-span-2 space-y-1 text-xs font-medium">
                <span>CTA Route / URL</span>
                <input
                  type="text"
                  value={activeSection.customCtaUrl}
                  onChange={(e) => patchActive({ customCtaUrl: e.target.value })}
                  placeholder="/projects"
                  className={inputCls}
                />
              </label>
              {(activeSection.type === 'custom_banner' || activeSection.type === 'custom_text') && (
                <label className="sm:col-span-2 space-y-1 text-xs font-medium">
                  <span>Custom Section Body</span>
                  <textarea
                    rows={4}
                    value={activeSection.customBody}
                    onChange={(e) => patchActive({ customBody: e.target.value })}
                    className={inputCls}
                  />
                </label>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Preview Canvas */}
      {showPreview && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Live Homepage Preview</h2>
            <span className="text-xs text-stone-500 dark:text-neutral-400">
              Updates in real time as you edit, hide, or reorder sections
            </span>
          </div>
          <div className="border border-stone-300 dark:border-neutral-700 rounded-xl overflow-hidden bg-white dark:bg-neutral-950 max-h-[640px] overflow-y-auto">
            {sections.filter((s) => s.visible).length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500">
                All homepage sections are currently hidden.
              </div>
            ) : (
              sections
                .filter((s) => s.visible)
                .map((sec) => (
                  <HomeSectionRenderer
                    key={sec.id}
                    section={sec}
                    data={data}
                    previewMode
                  />
                ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
