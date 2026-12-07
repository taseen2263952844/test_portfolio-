import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio';
import {
  clearLocalPortfolio,
  clonePortfolioData,
  getLocalStorageUsageBytes,
  listSnapshots,
  loadLocalPortfolio,
  saveLocalPortfolio,
  saveSnapshot,
} from '../lib/storage';
import {
  AppearanceSettings,
  PortfolioData,
  PortfolioSnapshot,
  ThemeMode,
} from '../types/portfolio';

interface PortfolioContextValue {
  data: PortfolioData;
  storageError: string | null;
  hasLocalEdits: boolean;
  localBytesUsed: number;
  snapshots: PortfolioSnapshot[];
  lastSavedAt: string | null;
  updateData: (updater: (prev: PortfolioData) => PortfolioData) => void;
  replaceAllData: (next: PortfolioData, snapshotLabel?: string) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  toggleThemeMode: () => void;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  createSnapshot: (label: string) => Promise<void>;
  restoreSnapshot: (snapshot: PortfolioSnapshot) => Promise<void>;
  refreshSnapshots: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const RADIUS_CARD_MAP = {
  sharp: '0.25rem',
  subtle: '0.75rem',
  rounded: '1.25rem',
};

const RADIUS_BTN_MAP = {
  sharp: '0.25rem',
  subtle: '0.5rem',
  rounded: '9999px',
};

const SECTION_GAP_MAP = {
  compact: '3.5rem',
  balanced: '5rem',
  airy: '7rem',
};

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadLocalPortfolio(), []);
  const [data, setData] = useState<PortfolioData>(initial.data);
  const [storageError, setStorageError] = useState<string | null>(initial.error);
  const [hasLocalEdits, setHasLocalEdits] = useState<boolean>(initial.hasLocalEdits);
  const [localBytesUsed, setLocalBytesUsed] = useState<number>(() => getLocalStorageUsageBytes());
  const [snapshots, setSnapshots] = useState<PortfolioSnapshot[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initial.hasLocalEdits ? initial.data.updatedAt : null
  );

  const refreshSnapshots = useCallback(async () => {
    const items = await listSnapshots();
    setSnapshots(items);
  }, []);

  useEffect(() => {
    void refreshSnapshots();
  }, [refreshSnapshots]);

  // Apply appearance tokens, theme class, fonts, title, and favicon dynamically
  useEffect(() => {
    const { appearance } = data;
    const root = document.documentElement;

    if (appearance.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.style.setProperty('--accent', appearance.accentColor || '#2563eb');
    root.style.setProperty(
      '--font-display',
      `'${appearance.displayFont}', system-ui, -apple-system, sans-serif`
    );
    root.style.setProperty(
      '--font-body',
      `'${appearance.bodyFont}', system-ui, -apple-system, sans-serif`
    );
    root.style.setProperty('--radius-card', RADIUS_CARD_MAP[appearance.borderRadius]);
    root.style.setProperty('--radius-button', RADIUS_BTN_MAP[appearance.borderRadius]);
    root.style.setProperty('--section-gap', SECTION_GAP_MAP[appearance.sectionSpacing]);

    // Update document title & meta tags dynamically for SPA routes
    document.title = appearance.seoTitle || appearance.siteTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', appearance.seoDescription);
    }

    if (appearance.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = appearance.faviconUrl;
    }
  }, [data]);

  const persist = useCallback((next: PortfolioData) => {
    const result = saveLocalPortfolio(next);
    if (result.ok) {
      setStorageError(null);
      setHasLocalEdits(true);
      setLastSavedAt(new Date().toISOString());
      setLocalBytesUsed(getLocalStorageUsageBytes());
    } else {
      setStorageError(result.error);
    }
  }, []);

  const updateData = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      setData((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const replaceAllData = useCallback(
    async (next: PortfolioData, snapshotLabel?: string) => {
      await saveSnapshot(snapshotLabel || 'Pre-Import Auto Backup', data);
      setData(next);
      persist(next);
      await refreshSnapshots();
    },
    [data, persist, refreshSnapshots]
  );

  const resetToDefaults = useCallback(async () => {
    await saveSnapshot('Pre-Reset Auto Backup', data);
    clearLocalPortfolio();
    const fresh = clonePortfolioData(DEFAULT_PORTFOLIO_DATA);
    setData(fresh);
    setHasLocalEdits(false);
    setStorageError(null);
    setLastSavedAt(null);
    setLocalBytesUsed(getLocalStorageUsageBytes());
    await refreshSnapshots();
  }, [data, refreshSnapshots]);

  const toggleThemeMode = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        themeMode: prev.appearance.themeMode === 'dark' ? 'light' : 'dark',
      },
    }));
  }, [updateData]);

  const updateAppearance = useCallback(
    (patch: Partial<AppearanceSettings>) => {
      updateData((prev) => ({
        ...prev,
        appearance: {
          ...prev.appearance,
          ...patch,
        },
      }));
    },
    [updateData]
  );

  const createSnapshot = useCallback(
    async (label: string) => {
      await saveSnapshot(label, data);
      await refreshSnapshots();
    },
    [data, refreshSnapshots]
  );

  const restoreSnapshot = useCallback(
    async (snapshot: PortfolioSnapshot) => {
      await saveSnapshot('Before Snapshot Restore', data);
      const restored = clonePortfolioData(snapshot.data);
      setData(restored);
      persist(restored);
      await refreshSnapshots();
    },
    [data, persist, refreshSnapshots]
  );

  return (
    <PortfolioContext.Provider
      value={{
        data,
        storageError,
        hasLocalEdits,
        localBytesUsed,
        snapshots,
        lastSavedAt,
        updateData,
        replaceAllData,
        resetToDefaults,
        toggleThemeMode,
        updateAppearance,
        createSnapshot,
        restoreSnapshot,
        refreshSnapshots,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider.');
  }
  return ctx;
}

export function getThemeSurfaceClasses(themeMode: ThemeMode, surfaceTone: AppearanceSettings['surfaceTone']) {
  if (themeMode === 'dark') {
    return {
      canvas: 'bg-neutral-950 text-neutral-100',
      surface: 'bg-neutral-900 text-neutral-100',
      subtleSurface: 'bg-neutral-900/60',
      border: 'border-neutral-800',
      muted: 'text-neutral-400',
    };
  }
  if (surfaceTone === 'warm') {
    return {
      canvas: 'bg-[#FAF9F6] text-stone-900',
      surface: 'bg-white text-stone-900',
      subtleSurface: 'bg-stone-100/70',
      border: 'border-stone-200/90',
      muted: 'text-stone-600',
    };
  }
  if (surfaceTone === 'cool') {
    return {
      canvas: 'bg-slate-50 text-slate-900',
      surface: 'bg-white text-slate-900',
      subtleSurface: 'bg-slate-100/80',
      border: 'border-slate-200',
      muted: 'text-slate-600',
    };
  }
  return {
    canvas: 'bg-white text-neutral-900',
    surface: 'bg-neutral-50 text-neutral-900',
    subtleSurface: 'bg-neutral-100/80',
    border: 'border-neutral-200',
    muted: 'text-neutral-600',
  };
}
