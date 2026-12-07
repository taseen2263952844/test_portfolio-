import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio';
import { FirebaseWebConfig, PortfolioData, PortfolioSnapshot } from '../types/portfolio';
import { createId } from './sanitize';

const STORAGE_KEY = 'atelier_portfolio_v1';
const FIREBASE_CONFIG_KEY = 'atelier_firebase_web_config_v1';
const IDB_NAME = 'atelier_portfolio_db';
const IDB_VERSION = 1;
const SNAPSHOT_STORE = 'snapshots';

export function clonePortfolioData(data: PortfolioData): PortfolioData {
  return JSON.parse(JSON.stringify(data)) as PortfolioData;
}

export function validatePortfolioData(
  raw: unknown
): { valid: true; data: PortfolioData } | { valid: false; errors: string[] } {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['Root payload must be a JSON object.'] };
  }

  const obj = raw as Record<string, unknown>;

  if (!obj.profile || typeof obj.profile !== 'object') {
    errors.push('Missing or invalid "profile" object.');
  } else {
    const p = obj.profile as Record<string, unknown>;
    if (typeof p.name !== 'string' || !p.name.trim()) {
      errors.push('"profile.name" must be a non-empty string.');
    }
    if (typeof p.headline !== 'string') {
      errors.push('"profile.headline" must be a string.');
    }
  }

  const requiredArrays = [
    'projects',
    'skills',
    'services',
    'experiences',
    'credentials',
    'blogPosts',
    'testimonials',
    'socialLinks',
    'homeSections',
  ] as const;

  for (const key of requiredArrays) {
    if (!Array.isArray(obj[key])) {
      errors.push(`"${key}" must be an array.`);
    }
  }

  if (!obj.appearance || typeof obj.appearance !== 'object') {
    errors.push('Missing or invalid "appearance" object.');
  }

  if (!obj.contact || typeof obj.contact !== 'object') {
    errors.push('Missing or invalid "contact" object.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // Merge missing optional nested fields safely with defaults
  const base = clonePortfolioData(DEFAULT_PORTFOLIO_DATA);
  const candidate = obj as Partial<PortfolioData>;

  const merged: PortfolioData = {
    version: typeof candidate.version === 'number' ? candidate.version : base.version,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
    profile: { ...base.profile, ...(candidate.profile || {}) },
    projects: candidate.projects ?? base.projects,
    skills: candidate.skills ?? base.skills,
    services: candidate.services ?? base.services,
    experiences: candidate.experiences ?? base.experiences,
    credentials: candidate.credentials ?? base.credentials,
    blogPosts: candidate.blogPosts ?? base.blogPosts,
    testimonials: candidate.testimonials ?? base.testimonials,
    socialLinks: candidate.socialLinks ?? base.socialLinks,
    contact: { ...base.contact, ...(candidate.contact || {}) },
    appearance: { ...base.appearance, ...(candidate.appearance || {}) },
    homeSections: candidate.homeSections ?? base.homeSections,
    adminSettings: { ...base.adminSettings, ...(candidate.adminSettings || {}) },
  };

  return { valid: true, data: merged };
}

export function loadLocalPortfolio(): {
  data: PortfolioData;
  error: string | null;
  hasLocalEdits: boolean;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        data: clonePortfolioData(DEFAULT_PORTFOLIO_DATA),
        error: null,
        hasLocalEdits: false,
      };
    }
    const parsed = JSON.parse(raw);
    const result = validatePortfolioData(parsed);
    if (result.valid) {
      return { data: result.data, error: null, hasLocalEdits: true };
    }
    return {
      data: clonePortfolioData(DEFAULT_PORTFOLIO_DATA),
      error: `Stored data failed validation (${result.errors[0]}). Loaded defaults.`,
      hasLocalEdits: false,
    };
  } catch (err) {
    return {
      data: clonePortfolioData(DEFAULT_PORTFOLIO_DATA),
      error: err instanceof Error ? err.message : 'Unable to read LocalStorage.',
      hasLocalEdits: false,
    };
  }
}

export function saveLocalPortfolio(data: PortfolioData): { ok: boolean; error: string | null } {
  try {
    const payload: PortfolioData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, error: null };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'QuotaExceededError'
        ? 'Browser LocalStorage quota exceeded. Export a backup and remove large embedded URLs.'
        : err instanceof Error
          ? err.message
          : 'Failed to save portfolio data to LocalStorage.';
    return { ok: false, error: message };
  }
}

export function clearLocalPortfolio(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors on clear
  }
}

export function getLocalStorageUsageBytes(): number {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val ? new Blob([val]).size : 0;
  } catch {
    return 0;
  }
}

// Runtime public Firebase Web Config persistence (optional fallback when .env VITE_FIREBASE_* are unset)
export function loadStoredFirebaseWebConfig(): {
  config: FirebaseWebConfig | null;
  adminEmail: string;
} {
  try {
    const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
    if (!raw) return { config: null, adminEmail: '' };
    const parsed = JSON.parse(raw) as { config?: FirebaseWebConfig; adminEmail?: string };
    if (parsed.config && parsed.config.apiKey && parsed.config.projectId) {
      return { config: parsed.config, adminEmail: parsed.adminEmail || '' };
    }
    return { config: null, adminEmail: '' };
  } catch {
    return { config: null, adminEmail: '' };
  }
}

export function saveStoredFirebaseWebConfig(config: FirebaseWebConfig, adminEmail: string): void {
  localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify({ config, adminEmail }));
}

export function clearStoredFirebaseWebConfig(): void {
  localStorage.removeItem(FIREBASE_CONFIG_KEY);
}

// IndexedDB Revision Snapshots
function openPortfolioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser environment.'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
        db.createObjectStore(SNAPSHOT_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB.'));
  });
}

export async function listSnapshots(): Promise<PortfolioSnapshot[]> {
  try {
    const db = await openPortfolioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readonly');
      const store = tx.objectStore(SNAPSHOT_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as PortfolioSnapshot[]) || [];
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(items);
      };
      req.onerror = () => reject(req.error || new Error('Failed to list snapshots.'));
    });
  } catch {
    return [];
  }
}

export async function saveSnapshot(
  label: string,
  data: PortfolioData
): Promise<PortfolioSnapshot | null> {
  try {
    const db = await openPortfolioDb();
    const snapshot: PortfolioSnapshot = {
      id: createId('snap'),
      createdAt: new Date().toISOString(),
      label: label.trim() || 'Manual Snapshot',
      data: clonePortfolioData(data),
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
      const store = tx.objectStore(SNAPSHOT_STORE);
      store.put(snapshot);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to write snapshot.'));
    });

    // Keep at most 15 snapshots to preserve device storage
    const all = await listSnapshots();
    if (all.length > 15) {
      const toDelete = all.slice(15);
      const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
      const store = tx.objectStore(SNAPSHOT_STORE);
      toDelete.forEach((s) => store.delete(s.id));
    }

    return snapshot;
  } catch {
    return null;
  }
}

export async function deleteSnapshot(id: string): Promise<void> {
  try {
    const db = await openPortfolioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
      const store = tx.objectStore(SNAPSHOT_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Failed to delete snapshot.'));
    });
  } catch {
    // ignore
  }
}
