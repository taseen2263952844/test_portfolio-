import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  RefreshCw,
  Replace,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  deleteStorageMedia,
  getActiveFirebaseConfig,
  listStorageMedia,
  uploadStorageMedia,
  validateMediaFile,
} from '../../lib/firebase';
import { formatBytes } from '../../lib/sanitize';
import { MediaAsset } from '../../types/portfolio';
import { PortfolioImage } from '../common/PortfolioImage';

export const FirebaseMediaManager: React.FC = () => {
  const { updateData } = usePortfolio();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingName, setUploadingName] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [replacingPath, setReplacingPath] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const activeFb = getActiveFirebaseConfig();

  const loadAssets = useCallback(async () => {
    if (!activeFb.config) return;
    setLoading(true);
    setError(null);
    try {
      const items = await listStorageMedia();
      setAssets(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load Firebase Storage media. Verify Storage bucket & security rules.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeFb.config]);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const handleUploadFiles = async (files: FileList | null, replaceFullPath?: string) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    const validationErr = validateMediaFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError(null);
    setUploadingName(file.name);
    setUploadProgress(0);
    try {
      const uploaded = await uploadStorageMedia(
        file,
        (pct) => setUploadProgress(pct),
        replaceFullPath
      );
      setAssets((prev) => {
        const filtered = prev.filter((a) => a.fullPath !== uploaded.fullPath);
        return [uploaded, ...filtered];
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Ensure your Firebase Storage rules permit uploads for your admin email.'
      );
    } finally {
      setUploadProgress(null);
      setUploadingName(null);
      setReplacingPath(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    setError(null);
    try {
      await deleteStorageMedia(asset.fullPath);
      setAssets((prev) => prev.filter((a) => a.fullPath !== asset.fullPath));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete asset.');
    }
  };

  const handleCopyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedPath(asset.fullPath);
      setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      setError('Unable to write URL to clipboard.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Firebase Media Manager</h1>
          <p className="text-sm text-stone-600 dark:text-neutral-400">
            Upload, preview, replace, and delete portfolio images stored in Firebase Storage (<code className="font-mono text-xs">portfolio-media/</code>).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAssets()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Library
        </button>
      </div>

      {error && (
        <div className="p-4 text-sm bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl">
          {error}
        </div>
      )}

      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          void handleUploadFiles(e.dataTransfer.files);
        }}
        className={`p-8 border-2 border-dashed rounded-xl text-center space-y-3 transition-colors ${
          dragActive
            ? 'border-[var(--accent)] bg-blue-50/40 dark:bg-blue-950/20'
            : 'border-stone-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
        }`}
      >
        <Upload className="w-6 h-6 mx-auto text-[var(--accent)]" />
        <div className="space-y-1">
          <div className="text-sm font-medium">
            Drag and drop an image here, or choose a file
          </div>
          <div className="text-xs text-stone-500 dark:text-neutral-400">
            Validated formats: JPEG, PNG, WebP, AVIF, GIF, SVG · Maximum size: 5 MB
          </div>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
            onChange={(e) => void handleUploadFiles(e.target.files)}
            className="hidden"
            id="firebase-media-upload"
          />
          <label
            htmlFor="firebase-media-upload"
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white rounded-lg cursor-pointer hover:opacity-90"
          >
            Select Image to Upload
          </label>
        </div>

        {uploadProgress !== null && (
          <div className="max-w-md mx-auto pt-3 space-y-1.5 text-left">
            <div className="flex justify-between text-xs">
              <span className="truncate">{uploadingName}</span>
              <span className="font-mono tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full bg-stone-200 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Hidden input for replacing existing file */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
        onChange={(e) => {
          if (replacingPath) {
            void handleUploadFiles(e.target.files, replacingPath);
          }
        }}
        className="hidden"
      />

      {/* Media Library Grid */}
      {loading && assets.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 bg-stone-200 dark:bg-neutral-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl space-y-2">
          <div className="text-sm font-medium">No uploaded media assets found</div>
          <p className="text-xs text-stone-500 dark:text-neutral-400">
            Upload your first portrait, project screenshot, or blog cover image above. Make sure <code className="font-mono">storage.rules</code> allows your admin email.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {assets.map((asset) => (
            <div
              key={asset.fullPath}
              className="bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <PortfolioImage
                  src={asset.url}
                  alt={asset.name}
                  title={asset.name}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-4 space-y-1">
                  <div className="text-sm font-medium truncate" title={asset.name}>
                    {asset.name}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-neutral-400 tabular-nums">
                    {formatBytes(asset.size)} · {asset.contentType}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-stone-200/70 dark:border-neutral-800 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(asset)}
                  className="flex-1 min-h-[40px] px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg inline-flex items-center justify-center gap-1.5 hover:border-[var(--accent)]"
                >
                  {copiedPath === asset.fullPath ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy URL
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, portraitUrl: asset.url },
                    }))
                  }
                  className="px-3 py-1.5 min-h-[40px] text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg hover:border-[var(--accent)]"
                  title="Use as Hero Portrait"
                >
                  Set Portrait
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplacingPath(asset.fullPath);
                    replaceInputRef.current?.click();
                  }}
                  aria-label="Replace image"
                  title="Replace image"
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded-lg hover:border-[var(--accent)]"
                >
                  <Replace className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(asset)}
                  aria-label="Delete image"
                  title="Delete image"
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-rose-600 border border-stone-200 dark:border-neutral-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Firebase Storage Security Rules Reference */}
      <div className="p-5 bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl space-y-2">
        <h2 className="text-sm font-semibold">Required Firebase Storage Security Rules</h2>
        <p className="text-xs text-stone-600 dark:text-neutral-400">
          Never allow unrestricted public uploads. Deploy <code className="font-mono">storage.rules</code> from the project root so only your verified administrator Google email can upload, replace, or delete files under <code className="font-mono">/portfolio-media/</code>.
        </p>
      </div>
    </div>
  );
};
