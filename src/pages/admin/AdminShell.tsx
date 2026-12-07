import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  FileEdit,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  Lock,
  LogOut,
  Menu,
  Moon,
  Palette,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { AdminAuthGate } from '../../components/admin/AdminAuthGate';
import { AdminOverview, AdminSectionId } from '../../components/admin/AdminOverview';
import { ContentManager } from '../../components/admin/ContentManager';
import { AppearanceEditor } from '../../components/admin/AppearanceEditor';
import { VisualPageBuilder } from '../../components/admin/VisualPageBuilder';
import { FirebaseMediaManager } from '../../components/admin/FirebaseMediaManager';
import { AdminSettings } from '../../components/admin/AdminSettings';

const NAV_ITEMS: Array<{
  id: AdminSectionId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Content', icon: FileEdit },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'builder', label: 'Page Builder', icon: Layers },
  { id: 'media', label: 'Media Manager', icon: ImageIcon },
  { id: 'settings', label: 'Settings & Backup', icon: Settings },
];

export const AdminShell: React.FC = () => {
  const { data, storageError, toggleThemeMode } = usePortfolio();
  const [activeTab, setActiveTab] = useState<AdminSectionId>('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <AdminAuthGate>
      {({ user, lockSession, signOut }) => (
        <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 text-stone-900 dark:text-neutral-100 flex">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-stone-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
            <div className="space-y-6">
              <div className="px-2 pt-1">
                <div className="text-sm font-semibold font-display truncate">
                  {data.profile.name}
                </div>
                <div className="text-xs text-stone-500 dark:text-neutral-400">
                  Portfolio Admin
                </div>
              </div>

              <nav aria-label="Admin Sidebar" className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full px-3 py-2.5 min-h-[42px] text-sm font-medium rounded-lg flex items-center gap-2.5 transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-white'
                          : 'text-stone-600 dark:text-neutral-400 hover:bg-stone-100 dark:hover:bg-neutral-800 hover:text-stone-950 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 pt-4 border-t border-stone-200 dark:border-neutral-800">
              <div className="px-2 text-xs text-stone-500 dark:text-neutral-400 truncate">
                {user.email}
              </div>
              <Link
                to="/"
                className="w-full px-3 py-2 min-h-[40px] text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg flex items-center justify-center gap-1.5 hover:bg-stone-100 dark:hover:bg-neutral-800"
              >
                View Public Site <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>

          {/* Mobile Drawer */}
          {drawerOpen && (
            <div
              className="fixed inset-0 z-50 lg:hidden bg-black/50"
              onClick={() => setDrawerOpen(false)}
            >
              <aside
                className="w-72 h-full bg-white dark:bg-neutral-900 border-r border-stone-200 dark:border-neutral-800 p-4 flex flex-col justify-between"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Portfolio Admin</span>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close sidebar"
                      className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <nav className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(item.id);
                            setDrawerOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 min-h-[44px] text-sm font-medium rounded-lg flex items-center gap-2.5 ${
                            activeTab === item.id
                              ? 'bg-[var(--accent)] text-white'
                              : 'text-stone-700 dark:text-neutral-300'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {item.label}
                        </button>
                      );
                    })}
                  </nav>
                </div>
                <Link
                  to="/"
                  className="px-3 py-2.5 min-h-[44px] text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg flex items-center justify-center gap-2"
                >
                  View Public Site <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </aside>
            </div>
          )}

          {/* Main Admin Viewport */}
          <div className="flex-1 flex flex-col min-w-0">
            <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-stone-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open admin navigation"
                  className="lg:hidden p-2 min-w-[44px] min-h-[44px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="text-sm font-medium truncate">
                  <span className="text-stone-500 dark:text-neutral-400">Admin / </span>
                  <span>{activeNav.label}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleThemeMode}
                  aria-label="Toggle light or dark theme"
                  className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  {data.appearance.themeMode === 'dark' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={lockSession}
                  aria-label="Lock session"
                  title="Lock Session"
                  className="px-3 py-2 min-h-[40px] text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Sign out"
                  className="px-3 py-2 min-h-[40px] text-xs font-medium border border-stone-200 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap hover:text-rose-600"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </header>

            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
              {storageError && (
                <div className="p-4 text-sm bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl">
                  <strong>Storage Warning:</strong> {storageError}
                </div>
              )}

              {activeTab === 'overview' && <AdminOverview onNavigate={setActiveTab} />}
              {activeTab === 'content' && <ContentManager />}
              {activeTab === 'appearance' && <AppearanceEditor />}
              {activeTab === 'builder' && <VisualPageBuilder />}
              {activeTab === 'media' && <FirebaseMediaManager />}
              {activeTab === 'settings' && (
                <AdminSettings
                  user={user}
                  onLockSession={lockSession}
                  onSignOut={signOut}
                />
              )}
            </main>
          </div>
        </div>
      )}
    </AdminAuthGate>
  );
};

export default AdminShell;
