import React, { useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  History,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteSnapshot, validatePortfolioData } from '../../lib/storage';
import { formatBytes } from '../../lib/sanitize';

interface AdminSettingsProps {
  user: User;
  onLockSession: () => void;
  onSignOut: () => Promise<void>;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  user,
  onLockSession,
  onSignOut,
}) => {
  const {
    data,
    localBytesUsed,
    snapshots,
    updateData,
    updateAppearance,
    replaceAllData,
    resetToDefaults,
    createSnapshot,
    restoreSnapshot,
    refreshSnapshots,
  } = usePortfolio();

  const [snapshotLabel, setSnapshotLabel] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const inputCls =
    'w-full px-3 py-2 min-h-[42px] text-sm bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:border-[var(--accent)]';
  const cardCls =
    'bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-5 sm:p-6 space-y-4';

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportBackup = () => {
    downloadFile(
      `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 2),
      'application/json'
    );
  };

  const handleDownloadSitemap = () => {
    const origin = window.location.origin;
    const routes = [
      '/',
      '/about',
      '/projects',
      '/skills',
      '/services',
      '/experience',
      '/blog',
      '/contact',
      ...data.blogPosts
        .filter((p) => p.published)
        .map((p) => `/blog/${p.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .map((r) => `  <url><loc>${origin}${r}</loc></url>`)
      .join('\n')}\n</urlset>\n`;
    downloadFile('sitemap.xml', xml, 'application/xml');
  };

  const handleDownloadRobots = () => {
    const origin = window.location.origin;
    const txt = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`;
    downloadFile('robots.txt', txt, 'text/plain');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSuccess(null);

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = validatePortfolioData(parsed);
      if (validation.valid === false) {
        setImportError(`Invalid portfolio JSON: ${validation.errors.join(' ')}`);
        return;
      }
      await replaceAllData(validation.data, `Before Import (${file.name})`);
      setImportSuccess(`Imported "${file.name}" successfully. Previous state saved in IndexedDB snapshots.`);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to parse JSON file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings, Backup &amp; Deployment</h1>
        <p className="text-sm text-stone-600 dark:text-neutral-400">
          Manage administrator session controls, maintenance mode, SEO metadata, IndexedDB snapshots, and JSON import/export.
        </p>
      </div>

      {/* 1. Account & Session Settings */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">Account &amp; Session Security</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-stone-200 dark:border-neutral-800 rounded-lg space-y-1 text-sm">
            <div className="text-xs text-stone-500 dark:text-neutral-400">Signed-In Google Account</div>
            <div className="font-medium">{user.displayName || 'Administrator'}</div>
            <div className="text-xs font-mono text-stone-600 dark:text-neutral-400">{user.email}</div>
          </div>

          <label className="space-y-1.5 text-xs font-medium">
            <span>Authorized Admin Gmail</span>
            <input
              type="email"
              value={data.adminSettings.adminEmail}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  adminSettings: { ...p.adminSettings, adminEmail: e.target.value.trim() },
                }))
              }
              className={inputCls}
            />
          </label>

          <label className="space-y-1.5 text-xs font-medium">
            <span>Inactivity Auto-Lock Timeout</span>
            <select
              value={data.adminSettings.inactivityTimeoutMinutes}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  adminSettings: {
                    ...p.adminSettings,
                    inactivityTimeoutMinutes: Number(e.target.value),
                  },
                }))
              }
              className={inputCls}
            >
              <option value={0}>Disabled</option>
              <option value={5}>5 minutes</option>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </label>

          <div className="flex flex-wrap items-end gap-3">
            <button
              type="button"
              onClick={onLockSession}
              className="px-4 py-2 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1.5 hover:bg-stone-100 dark:hover:bg-neutral-800"
            >
              <Lock className="w-3.5 h-3.5" /> Lock Session Now
            </button>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="px-4 py-2 min-h-[42px] text-xs font-medium text-rose-600 border border-rose-200 dark:border-rose-800 rounded-lg inline-flex items-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </section>

      {/* 2. Client-Side Maintenance Mode */}
      <section className={cardCls}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Client-Side Maintenance Mode</h2>
            <p className="text-xs text-stone-500 dark:text-neutral-400">
              Temporarily replaces public routes in this browser (or after static redeploy) with a maintenance notice while keeping /admin accessible.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={data.adminSettings.maintenanceMode}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  adminSettings: { ...p.adminSettings, maintenanceMode: e.target.checked },
                }))
              }
            />
            Enable Maintenance
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-medium">
            <span>Maintenance Headline</span>
            <input
              type="text"
              value={data.adminSettings.maintenanceHeadline}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  adminSettings: { ...p.adminSettings, maintenanceHeadline: e.target.value },
                }))
              }
              className={inputCls}
            />
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Maintenance Message</span>
            <input
              type="text"
              value={data.adminSettings.maintenanceMessage}
              onChange={(e) =>
                updateData((p) => ({
                  ...p,
                  adminSettings: { ...p.adminSettings, maintenanceMessage: e.target.value },
                }))
              }
              className={inputCls}
            />
          </label>
        </div>
      </section>

      {/* 3. SEO & Sitemap */}
      <section className={cardCls}>
        <h2 className="text-base font-semibold">SEO Metadata, Sitemap &amp; Robots</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-medium">
            <span>SEO Page Title</span>
            <input
              type="text"
              value={data.appearance.seoTitle}
              onChange={(e) => updateAppearance({ seoTitle: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="space-y-1 text-xs font-medium">
            <span>Open Graph Image URL</span>
            <input
              type="text"
              value={data.appearance.ogImageUrl}
              onChange={(e) => updateAppearance({ ogImageUrl: e.target.value })}
              className={inputCls}
            />
          </label>
          <label className="md:col-span-2 space-y-1 text-xs font-medium">
            <span>Meta Description</span>
            <textarea
              rows={2}
              value={data.appearance.seoDescription}
              onChange={(e) => updateAppearance({ seoDescription: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadSitemap}
            className="px-4 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Download Dynamic sitemap.xml
          </button>
          <button
            type="button"
            onClick={handleDownloadRobots}
            className="px-4 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Download robots.txt
          </button>
        </div>

        <p className="text-xs text-stone-500 dark:text-neutral-400">
          <strong>Static SEO Limitation:</strong> Because this is a pure client-side Vite SPA without server-side rendering, social crawlers (LinkedIn, X, Slack) that do not execute JavaScript read the static tags inside <code className="font-mono">index.html</code>. Update <code className="font-mono">index.html</code> and <code className="font-mono">public/sitemap.xml</code> before rebuilding for Cloudflare Pages.
        </p>
      </section>

      {/* 4. Data Export, Import, IndexedDB Snapshots & Reset */}
      <section className={cardCls}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Backup, Restore &amp; JSON Import/Export</h2>
            <p className="text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
              LocalStorage usage: {formatBytes(localBytesUsed)} · IndexedDB snapshots: {snapshots.length}
            </p>
          </div>
        </div>

        {importError && (
          <div className="p-3 text-xs bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-lg">
            {importError}
          </div>
        )}
        {importSuccess && (
          <div className="p-3 text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {importSuccess}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="px-4 py-2.5 min-h-[42px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export Portfolio JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportJson(e)}
            className="hidden"
            id="import-portfolio-json"
          />
          <label
            htmlFor="import-portfolio-json"
            className="px-4 py-2.5 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1.5 cursor-pointer hover:bg-stone-100 dark:hover:bg-neutral-800"
          >
            <Upload className="w-4 h-4" /> Import &amp; Validate JSON
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2.5 min-h-[42px] text-xs font-medium text-rose-600 border border-rose-200 dark:border-rose-800 rounded-lg inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All to Defaults
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await resetToDefaults();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 min-h-[40px] text-xs font-medium bg-rose-600 text-white rounded-lg"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 min-h-[40px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* IndexedDB Snapshots */}
        <div className="pt-4 border-t border-stone-200 dark:border-neutral-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <History className="w-4 h-4 text-[var(--accent)]" />
            IndexedDB Revision Snapshots
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={snapshotLabel}
              onChange={(e) => setSnapshotLabel(e.target.value)}
              placeholder="Snapshot label (e.g. Before Q1 Redesign)"
              className={`flex-1 ${inputCls}`}
            />
            <button
              type="button"
              onClick={async () => {
                await createSnapshot(snapshotLabel || 'Manual Backup');
                setSnapshotLabel('');
              }}
              className="px-4 py-2 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" /> Save Snapshot
            </button>
          </div>

          {snapshots.length > 0 && (
            <div className="divide-y divide-stone-200 dark:divide-neutral-800 border border-stone-200 dark:border-neutral-800 rounded-lg">
              {snapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-medium">{snap.label}</div>
                    <div className="text-stone-500 dark:text-neutral-400 tabular-nums">
                      {new Date(snap.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void restoreSnapshot(snap)}
                      className="px-3 py-1.5 min-h-[36px] font-medium border border-stone-300 dark:border-neutral-700 rounded hover:border-[var(--accent)]"
                    >
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteSnapshot(snap.id);
                        await refreshSnapshots();
                      }}
                      aria-label="Delete snapshot"
                      className="p-2 text-rose-600 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Static Redeployment Workflow */}
      <section className="p-5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl space-y-2 text-xs text-amber-950 dark:text-amber-200">
        <div className="font-semibold flex items-center gap-1.5 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Static Redeployment Workflow (Publishing Local Edits Globally)
        </div>
        <p>
          All content and appearance edits made in this dashboard are saved strictly to your browser’s LocalStorage and IndexedDB—they do not synchronize automatically to other visitors.
        </p>
        <ol className="list-decimal list-inside space-y-1 pt-1">
          <li>Click <strong>Export Portfolio JSON</strong> above after finalizing your changes.</li>
          <li>Replace the default object in <code className="font-mono">src/data/defaultPortfolio.ts</code> with your exported JSON data.</li>
          <li>Commit and push to GitHub; Cloudflare Pages automatically runs <code className="font-mono">npm run build</code> and serves <code className="font-mono">dist/</code> globally.</li>
        </ol>
      </section>
    </div>
  );
};
