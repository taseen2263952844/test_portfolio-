import { FirebaseApp, getApps, initializeApp, deleteApp } from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  User,
  browserLocalPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  FirebaseStorage,
  deleteObject,
  getDownloadURL,
  getMetadata,
  getStorage,
  listAll,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { FirebaseWebConfig, MediaAsset } from '../types/portfolio';
import {
  clearStoredFirebaseWebConfig,
  loadStoredFirebaseWebConfig,
  saveStoredFirebaseWebConfig,
} from './storage';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/svg+xml',
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedStorage: FirebaseStorage | null = null;

export function getEnvFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() || '';
  const authDomain = (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || '';
  const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() || '';
  const storageBucket =
    (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() || '';
  const messagingSenderId =
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() || '';
  const appId = (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || '';

  if (!apiKey || !authDomain || !projectId || !storageBucket || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

export function getActiveFirebaseConfig(): {
  config: FirebaseWebConfig | null;
  source: 'env' | 'local' | 'none';
  storedAdminEmail: string;
} {
  const envCfg = getEnvFirebaseConfig();
  if (envCfg) {
    return {
      config: envCfg,
      source: 'env',
      storedAdminEmail: (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() || '',
    };
  }
  const local = loadStoredFirebaseWebConfig();
  if (local.config) {
    return {
      config: local.config,
      source: 'local',
      storedAdminEmail: local.adminEmail,
    };
  }
  return { config: null, source: 'none', storedAdminEmail: '' };
}

export function isFirebaseConfigured(): boolean {
  return getActiveFirebaseConfig().config !== null;
}

export async function configureRuntimeFirebase(
  config: FirebaseWebConfig,
  adminEmail: string
): Promise<void> {
  saveStoredFirebaseWebConfig(config, adminEmail.trim());
  if (cachedApp) {
    try {
      await deleteApp(cachedApp);
    } catch {
      // ignore teardown errors
    }
    cachedApp = null;
    cachedAuth = null;
    cachedStorage = null;
  }
}

export async function resetRuntimeFirebase(): Promise<void> {
  clearStoredFirebaseWebConfig();
  if (cachedApp) {
    try {
      await deleteApp(cachedApp);
    } catch {
      // ignore
    }
    cachedApp = null;
    cachedAuth = null;
    cachedStorage = null;
  }
}

function ensureFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  storage: FirebaseStorage;
} {
  if (cachedApp && cachedAuth && cachedStorage) {
    return { app: cachedApp, auth: cachedAuth, storage: cachedStorage };
  }

  const { config } = getActiveFirebaseConfig();
  if (!config) {
    throw new Error(
      'Firebase is not configured. Provide VITE_FIREBASE_* environment variables or enter your Firebase Web App config.'
    );
  }

  const existing = getApps().find((a) => a.name === '[DEFAULT]');
  const app = existing || initializeApp(config);
  const auth = getAuth(app);
  const storage = getStorage(app);

  cachedApp = app;
  cachedAuth = auth;
  cachedStorage = storage;

  return { app, auth, storage };
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }
  try {
    const { auth } = ensureFirebaseServices();
    return onAuthStateChanged(auth, callback);
  } catch {
    callback(null);
    return () => {};
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  const { auth } = ensureFirebaseServices();
  await setPersistence(auth, browserLocalPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const { auth } = ensureFirebaseServices();
  await signOut(auth);
}

export function validateMediaFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `Unsupported file type "${file.type || 'unknown'}". Allowed: JPEG, PNG, WebP, AVIF, GIF, SVG.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the 5 MB limit.`;
  }
  return null;
}

export async function listStorageMedia(): Promise<MediaAsset[]> {
  const { storage } = ensureFirebaseServices();
  const folderRef = ref(storage, 'portfolio-media');
  const result = await listAll(folderRef);

  const assets = await Promise.all(
    result.items.map(async (itemRef) => {
      const [url, metadata] = await Promise.all([
        getDownloadURL(itemRef),
        getMetadata(itemRef),
      ]);
      return {
        name: itemRef.name,
        fullPath: itemRef.fullPath,
        url,
        size: metadata.size || 0,
        contentType: metadata.contentType || 'image/jpeg',
        updatedAt: metadata.updated || metadata.timeCreated || new Date().toISOString(),
      } satisfies MediaAsset;
    })
  );

  return assets.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function uploadStorageMedia(
  file: File,
  onProgress: (percent: number) => void,
  replaceFullPath?: string
): Promise<MediaAsset> {
  const validationError = validateMediaFile(file);
  if (validationError) {
    return Promise.reject(new Error(validationError));
  }

  const { storage } = ensureFirebaseServices();
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const targetPath =
    replaceFullPath || `portfolio-media/${Date.now()}_${cleanName}`;
  const fileRef = ref(storage, targetPath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(fileRef, file, {
      contentType: file.type,
      cacheControl: 'public,max-age=31536000',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        const pct = snapshot.totalBytes
          ? Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          : 0;
        onProgress(pct);
      },
      (error) => {
        reject(error);
      },
      async () => {
        try {
          const [url, metadata] = await Promise.all([
            getDownloadURL(task.snapshot.ref),
            getMetadata(task.snapshot.ref),
          ]);
          resolve({
            name: task.snapshot.ref.name,
            fullPath: task.snapshot.ref.fullPath,
            url,
            size: metadata.size || file.size,
            contentType: metadata.contentType || file.type,
            updatedAt: metadata.updated || new Date().toISOString(),
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function deleteStorageMedia(fullPath: string): Promise<void> {
  const { storage } = ensureFirebaseServices();
  const fileRef = ref(storage, fullPath);
  await deleteObject(fileRef);
}
