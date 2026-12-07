import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import {
  configureRuntimeFirebase,
  getActiveFirebaseConfig,
  resetRuntimeFirebase,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeToAuth,
} from '../../lib/firebase';
import { FirebaseWebConfig } from '../../types/portfolio';

interface AdminAuthGateProps {
  children: (ctx: {
    user: User;
    lockSession: () => void;
    signOut: () => Promise<void>;
  }) => React.ReactNode;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ children }) => {
  const { data, updateData } = usePortfolio();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Runtime Firebase config state (used when VITE_FIREBASE_* env vars are not set)
  const [activeFb, setActiveFb] = useState(() => getActiveFirebaseConfig());
  const [snippetInput, setSnippetInput] = useState('');
  const [fbForm, setFbForm] = useState<FirebaseWebConfig>({
    apiKey: activeFb.config?.apiKey || '',
    authDomain: activeFb.config?.authDomain || '',
    projectId: activeFb.config?.projectId || '',
    storageBucket: activeFb.config?.storageBucket || '',
    messagingSenderId: activeFb.config?.messagingSenderId || '',
    appId: activeFb.config?.appId || '',
  });
  const [adminEmailInput, setAdminEmailInput] = useState(
    data.adminSettings.adminEmail || activeFb.storedAdminEmail || ''
  );

  const configuredAdminEmail = (
    data.adminSettings.adminEmail ||
    activeFb.storedAdminEmail ||
    ''
  )
    .trim()
    .toLowerCase();

  // Subscribe to Firebase Auth
  useEffect(() => {
    setAuthReady(false);
    const unsub = subscribeToAuth(async (nextUser) => {
      if (nextUser) {
        const userEmail = (nextUser.email || '').trim().toLowerCase();
        if (configuredAdminEmail && userEmail !== configuredAdminEmail) {
          setAuthError(
            `Unauthorized Google account (${nextUser.email || 'unknown'}). Only ${configuredAdminEmail} is permitted.`
          );
          await signOutAdmin();
          setUser(null);
        } else {
          setAuthError(null);
          setUser(nextUser);
        }
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [activeFb.source, activeFb.config?.projectId, configuredAdminEmail]);

  // Inactivity timeout & automatic session locking
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    const minutes = data.adminSettings.inactivityTimeoutMinutes;
    if (!user || locked || !minutes || minutes <= 0) {
      return;
    }

    const resetTimer = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setLocked(true);
      }, minutes * 60 * 1000);
    };

    resetTimer();
    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
    ];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user, locked, data.adminSettings.inactivityTimeoutMinutes]);

  const handleGoogleSignIn = async () => {
    if (!configuredAdminEmail) {
      setAuthError('Configure the authorized Administrator Gmail before signing in.');
      return;
    }
    setSigningIn(true);
    setAuthError(null);
    try {
      const signedInUser = await signInAdminWithGoogle();
      const email = (signedInUser.email || '').trim().toLowerCase();
      if (email !== configuredAdminEmail) {
        await signOutAdmin();
        setAuthError(
          `Access rejected: "${signedInUser.email || 'unknown'}" does not match configured administrator "${configuredAdminEmail}".`
        );
        setUser(null);
      } else {
        setUser(signedInUser);
        setLocked(false);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleParseSnippet = () => {
    const extract = (key: string) => {
      const match = snippetInput.match(new RegExp(`${key}\\s*:\\s*["'\`]([^"'\`]+)["'\`]`));
      return match ? match[1].trim() : '';
    };
    const parsed: FirebaseWebConfig = {
      apiKey: extract('apiKey') || fbForm.apiKey,
      authDomain: extract('authDomain') || fbForm.authDomain,
      projectId: extract('projectId') || fbForm.projectId,
      storageBucket: extract('storageBucket') || fbForm.storageBucket,
      messagingSenderId: extract('messagingSenderId') || fbForm.messagingSenderId,
      appId: extract('appId') || fbForm.appId,
    };
    setFbForm(parsed);
  };

  const handleSaveFirebaseConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (
      !fbForm.apiKey.trim() ||
      !fbForm.authDomain.trim() ||
      !fbForm.projectId.trim() ||
      !fbForm.storageBucket.trim() ||
      !fbForm.appId.trim()
    ) {
      setAuthError('All required Firebase Web Config fields must be completed.');
      return;
    }
    if (!adminEmailInput.trim() || !adminEmailInput.includes('@')) {
      setAuthError('Enter a valid Administrator Gmail address.');
      return;
    }

    await configureRuntimeFirebase(fbForm, adminEmailInput.trim());
    updateData((prev) => ({
      ...prev,
      adminSettings: {
        ...prev.adminSettings,
        adminEmail: adminEmailInput.trim(),
      },
    }));
    setActiveFb(getActiveFirebaseConfig());
  };

  const handleResetLocalFirebase = async () => {
    await resetRuntimeFirebase();
    setActiveFb(getActiveFirebaseConfig());
    setUser(null);
    setAuthError(null);
  };

  const handleUnlockWithGoogle = async () => {
    await handleGoogleSignIn();
  };

  // Locked overlay when session timed out or manually locked
  if (user && locked) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 text-stone-900 dark:text-neutral-100 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-8 space-y-6 text-center">
          <div className="w-12 h-12 mx-auto rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center">
            <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-semibold">Admin Session Locked</h1>
            <p className="text-sm text-stone-600 dark:text-neutral-400">
              Your dashboard was locked due to inactivity or manual lock. Re-verify with Google ({user.email}) to continue.
            </p>
          </div>
          {authError && (
            <div className="p-3 text-xs text-left bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-lg">
              {authError}
            </div>
          )}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleUnlockWithGoogle}
              disabled={signingIn}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-medium bg-[var(--accent)] text-white rounded-lg hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Unlock className="w-4 h-4" />
              {signingIn ? 'Verifying...' : 'Re-verify & Unlock'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOutAdmin();
                setLocked(false);
              }}
              className="w-full min-h-[44px] px-4 py-2.5 text-sm font-medium border border-stone-200 dark:border-neutral-700 rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800 flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out Completely
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated & Unlocked
  if (authReady && user) {
    return (
      <>
        {children({
          user,
          lockSession: () => setLocked(true),
          signOut: async () => {
            await signOutAdmin();
            setUser(null);
            setLocked(false);
          },
        })}
      </>
    );
  }

  // Sign-In & Setup Gate
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 text-stone-900 dark:text-neutral-100 flex flex-col justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-stone-600 dark:text-neutral-400 hover:text-stone-950 dark:hover:text-white py-2"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Portfolio
          </Link>
          <span className="text-xs font-mono text-stone-500 dark:text-neutral-400">
            /admin
          </span>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent)]">
              <KeyRound className="w-4 h-4" />
              Administrator Authentication
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Portfolio Admin Dashboard
            </h1>
            <p className="text-sm text-stone-600 dark:text-neutral-400">
              Sign in exclusively with your authorized administrator Google account. No anonymous or password logins are enabled.
            </p>
          </div>

          {authError && (
            <div className="p-4 text-sm bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-lg flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {activeFb.config ? (
            <div className="space-y-5">
              <div className="p-4 bg-stone-50 dark:bg-neutral-950 border border-stone-200 dark:border-neutral-800 rounded-lg text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-stone-800 dark:text-neutral-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Firebase Project Connected ({activeFb.config.projectId})
                  </span>
                  <span className="text-stone-500 dark:text-neutral-400">
                    Source: {activeFb.source === 'env' ? 'Environment Variables' : 'Browser Config'}
                  </span>
                </div>
                <div className="text-stone-600 dark:text-neutral-400">
                  Authorized Admin Gmail:{' '}
                  <span className="font-mono text-stone-900 dark:text-neutral-100">
                    {configuredAdminEmail || 'Not set'}
                  </span>
                </div>
              </div>

              {!configuredAdminEmail && (
                <div className="space-y-2">
                  <label htmlFor="admin-email-quick" className="block text-xs font-medium">
                    Set Authorized Administrator Gmail
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="admin-email-quick"
                      type="email"
                      value={adminEmailInput}
                      onChange={(e) => setAdminEmailInput(e.target.value)}
                      placeholder="admin@gmail.com"
                      className="flex-1 px-3.5 py-2 min-h-[44px] text-sm bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateData((prev) => ({
                          ...prev,
                          adminSettings: { ...prev.adminSettings, adminEmail: adminEmailInput.trim() },
                        }))
                      }
                      className="px-4 py-2 min-h-[44px] text-sm font-medium border border-stone-300 dark:border-neutral-700 rounded-lg"
                    >
                      Save Email
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn || !authReady}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[var(--accent)] text-white rounded-lg hover:opacity-90 inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
                </button>

                {activeFb.source === 'local' && (
                  <button
                    type="button"
                    onClick={handleResetLocalFirebase}
                    className="min-h-[44px] px-4 py-2.5 text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg hover:bg-stone-100 dark:hover:bg-neutral-800"
                  >
                    Change Browser Firebase Config
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveFirebaseConfig} className="space-y-4">
              <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Firebase Environment Variables Not Detected
                </div>
                <p>
                  For production on Cloudflare Pages, set <code className="font-mono">VITE_FIREBASE_*</code> and{' '}
                  <code className="font-mono">VITE_ADMIN_EMAIL</code> in your build environment. To test right now in this browser, paste your public Firebase Web App config below.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium">
                  Quick Paste: Firebase Web SDK Config Snippet (Optional)
                </label>
                <div className="flex gap-2">
                  <textarea
                    rows={3}
                    value={snippetInput}
                    onChange={(e) => setSnippetInput(e.target.value)}
                    placeholder='apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", appId: "..."'
                    className="flex-1 px-3 py-2 text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleParseSnippet}
                    className="px-3 py-2 text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg self-start min-h-[40px]"
                  >
                    Auto-Fill
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  placeholder="Authorized Admin Gmail *"
                  className="sm:col-span-2 px-3 py-2.5 min-h-[44px] text-sm bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={fbForm.apiKey}
                  onChange={(e) => setFbForm({ ...fbForm, apiKey: e.target.value })}
                  placeholder="apiKey *"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={fbForm.authDomain}
                  onChange={(e) => setFbForm({ ...fbForm, authDomain: e.target.value })}
                  placeholder="authDomain (app.firebaseapp.com) *"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={fbForm.projectId}
                  onChange={(e) => setFbForm({ ...fbForm, projectId: e.target.value })}
                  placeholder="projectId *"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={fbForm.storageBucket}
                  onChange={(e) => setFbForm({ ...fbForm, storageBucket: e.target.value })}
                  placeholder="storageBucket *"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
                <input
                  type="text"
                  value={fbForm.messagingSenderId}
                  onChange={(e) => setFbForm({ ...fbForm, messagingSenderId: e.target.value })}
                  placeholder="messagingSenderId"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={fbForm.appId}
                  onChange={(e) => setFbForm({ ...fbForm, appId: e.target.value })}
                  placeholder="appId *"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-mono bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[var(--accent)] text-white rounded-lg hover:opacity-90"
              >
                Save Public Firebase Web Config &amp; Continue
              </button>
            </form>
          )}

          {/* Mandatory Security Architecture Disclosure */}
          <div className="pt-5 border-t border-stone-200 dark:border-neutral-800 text-xs text-stone-600 dark:text-neutral-400 space-y-1.5">
            <div className="font-semibold text-stone-800 dark:text-neutral-200">
              Architectural &amp; Security Disclosure
            </div>
            <p>
              Because this static site has no custom backend server, checking the administrator email in React is a client-side UI gate—not server-side authorization. Real access control for media uploads and deletions is enforced server-side by Firebase Storage Security Rules (<code className="font-mono">storage.rules</code>).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
