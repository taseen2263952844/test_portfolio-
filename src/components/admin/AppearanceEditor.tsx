import React from 'react';
import { RotateCcw } from 'lucide-react';
import { DESIGN_PRESETS, DEFAULT_PORTFOLIO_DATA } from '../../data/defaultPortfolio';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  AnimationLevel,
  BodyFont,
  BodyScale,
  BorderRadiusScale,
  ButtonStyle,
  ContainerWidth,
  DisplayFont,
  PresetId,
  SectionSpacing,
  ShadowDepth,
  SurfaceTone,
} from '../../types/portfolio';

const ACCENT_SWATCHES = [
  '#2563eb',
  '#059669',
  '#d97706',
  '#e11d48',
  '#0f766e',
  '#4f46e5',
  '#18181b',
];

export const AppearanceEditor: React.FC = () => {
  const { data, updateAppearance } = usePortfolio();
  const { appearance } = data;

  const inputCls =
    'w-full px-3 py-2 min-h-[42px] text-sm bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:border-[var(--accent)]';
  const cardCls =
    'bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-5 sm:p-6 space-y-4';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Visual Appearance Editor</h1>
          <p className="text-sm text-stone-600 dark:text-neutral-400">
            Customize branding, presets, typography, colors, geometry, navigation, and motion with instant live preview.
          </p>
        </div>
        <button
          type="button"
          onClick={() => updateAppearance(DEFAULT_PORTFOLIO_DATA.appearance)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Appearance
        </button>
      </div>

      {/* Design Presets */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">Ready-Made Design Presets</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(DESIGN_PRESETS) as PresetId[]).map((id) => {
            const preset = DESIGN_PRESETS[id];
            const active = appearance.presetId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => updateAppearance(preset.patch)}
                className={`text-left p-4 border rounded-xl transition-colors space-y-2 ${
                  active
                    ? 'border-[var(--accent)] bg-stone-50 dark:bg-neutral-800/70'
                    : 'border-stone-200 dark:border-neutral-800 hover:border-stone-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{preset.name}</span>
                  <span
                    className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: preset.patch.accentColor }}
                  />
                </div>
                <p className="text-xs text-stone-500 dark:text-neutral-400 leading-relaxed">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Brand Identity */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">Website Title, Logo &amp; Favicon</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-medium">
            <span>Brand / Logo Wordmark</span>
            <input
              type="text"
              value={appearance.logoText}
              onChange={(e) => updateAppearance({ logoText: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Site Tagline</span>
            <input
              type="text"
              value={appearance.siteTagline}
              onChange={(e) => updateAppearance({ siteTagline: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Logo Image URL (optional)</span>
            <input
              type="text"
              value={appearance.logoImageUrl}
              onChange={(e) => updateAppearance({ logoImageUrl: e.target.value })}
              placeholder="https://... or /src/assets/..."
              className={inputCls}
            />
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Favicon URL (optional)</span>
            <input
              type="text"
              value={appearance.faviconUrl}
              onChange={(e) => updateAppearance({ faviconUrl: e.target.value })}
              placeholder="https://..."
              className={inputCls}
            />
          </label>
        </div>
      </section>

      {/* Colors & Theme Mode */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">Theme, Surface Tone &amp; Accent Color</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="space-y-1 text-xs font-medium">
            <span>Theme Mode</span>
            <select
              value={appearance.themeMode}
              onChange={(e) => updateAppearance({ themeMode: e.target.value as 'light' | 'dark' })}
              className={inputCls}
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Surface Tone (Light Mode)</span>
            <select
              value={appearance.surfaceTone}
              onChange={(e) => updateAppearance({ surfaceTone: e.target.value as SurfaceTone })}
              className={inputCls}
            >
              <option value="warm">Warm Paper (#FAF9F6)</option>
              <option value="neutral">Crisp Pure White</option>
              <option value="cool">Cool Slate (#F8FAFC)</option>
            </select>
          </label>
          <div className="space-y-1.5 text-xs font-medium">
            <span>Primary Accent Color</span>
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="color"
                value={appearance.accentColor}
                onChange={(e) => updateAppearance({ accentColor: e.target.value })}
                aria-label="Custom accent color"
                className="w-10 h-10 p-0.5 rounded border border-stone-300 dark:border-neutral-700 bg-transparent cursor-pointer"
              />
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select accent ${hex}`}
                  onClick={() => updateAppearance({ accentColor: hex })}
                  className={`w-7 h-7 rounded-full border-2 ${
                    appearance.accentColor.toLowerCase() === hex
                      ? 'border-stone-950 dark:border-white scale-110'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Typography & Layout Geometry */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">Typography, Layout &amp; Geometry</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="space-y-1 text-xs font-medium">
            <span>Display / Heading Font</span>
            <select
              value={appearance.displayFont}
              onChange={(e) => updateAppearance({ displayFont: e.target.value as DisplayFont })}
              className={inputCls}
            >
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Outfit">Outfit</option>
              <option value="Bricolage Grotesque">Bricolage Grotesque</option>
              <option value="Fraunces">Fraunces (Editorial Serif)</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Body Font</span>
            <select
              value={appearance.bodyFont}
              onChange={(e) => updateAppearance({ bodyFont: e.target.value as BodyFont })}
              className={inputCls}
            >
              <option value="DM Sans">DM Sans</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
              <option value="Manrope">Manrope</option>
              <option value="Public Sans">Public Sans</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Body Text Scale</span>
            <select
              value={appearance.bodyScale}
              onChange={(e) => updateAppearance({ bodyScale: e.target.value as BodyScale })}
              className={inputCls}
            >
              <option value="compact">Compact (14px)</option>
              <option value="standard">Standard (15–16px)</option>
              <option value="relaxed">Relaxed (17px)</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Container Width</span>
            <select
              value={appearance.containerWidth}
              onChange={(e) => updateAppearance({ containerWidth: e.target.value as ContainerWidth })}
              className={inputCls}
            >
              <option value="narrow">Editorial Narrow (896px)</option>
              <option value="standard">Standard (1152px)</option>
              <option value="wide">Wide Studio (1280px)</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Border Radius</span>
            <select
              value={appearance.borderRadius}
              onChange={(e) => updateAppearance({ borderRadius: e.target.value as BorderRadiusScale })}
              className={inputCls}
            >
              <option value="sharp">Sharp (4px)</option>
              <option value="subtle">Subtle (12px)</option>
              <option value="rounded">Rounded (20px)</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Card Shadow Depth</span>
            <select
              value={appearance.shadowDepth}
              onChange={(e) => updateAppearance({ shadowDepth: e.target.value as ShadowDepth })}
              className={inputCls}
            >
              <option value="none">Flat Hairline</option>
              <option value="subtle">Subtle Elevation</option>
              <option value="elevated">Soft Elevated</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Section Spacing</span>
            <select
              value={appearance.sectionSpacing}
              onChange={(e) => updateAppearance({ sectionSpacing: e.target.value as SectionSpacing })}
              className={inputCls}
            >
              <option value="compact">Compact</option>
              <option value="balanced">Balanced</option>
              <option value="airy">Airy Editorial</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium">
            <span>Button Style</span>
            <select
              value={appearance.buttonStyle}
              onChange={(e) => updateAppearance({ buttonStyle: e.target.value as ButtonStyle })}
              className={inputCls}
            >
              <option value="solid">Solid Accent</option>
              <option value="outline">Accent Outline</option>
              <option value="soft">High-Contrast Ink</option>
            </select>
          </label>
        </div>
      </section>

      {/* Navigation, Footer & Animations */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">Navigation, Footer &amp; Motion</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-medium">
            <span>Animation Intensity</span>
            <select
              value={appearance.animationLevel}
              onChange={(e) => updateAppearance({ animationLevel: e.target.value as AnimationLevel })}
              className={inputCls}
            >
              <option value="none">None (Instant)</option>
              <option value="subtle">Subtle (150ms settle)</option>
              <option value="expressive">Expressive (Compositor transitions)</option>
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-6 pt-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={appearance.stickyHeader}
                onChange={(e) => updateAppearance({ stickyHeader: e.target.checked })}
              />
              Sticky Top Header
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={appearance.showFooterThemeToggle}
                onChange={(e) => updateAppearance({ showFooterThemeToggle: e.target.checked })}
              />
              Show Footer Theme Toggle
            </label>
          </div>
          <label className="space-y-1 text-xs font-medium">
            <span>Footer Editorial Note</span>
            <input
              type="text"
              value={appearance.footerNote}
              onChange={(e) => updateAppearance({ footerNote: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Copyright Text</span>
            <input
              type="text"
              value={appearance.copyrightText}
              onChange={(e) => updateAppearance({ copyrightText: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>
      </section>
    </div>
  );
};
