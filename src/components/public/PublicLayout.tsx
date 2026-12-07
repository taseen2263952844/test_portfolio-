import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Mail, Menu, Moon, Sun, Wrench, X } from 'lucide-react';
import { getThemeSurfaceClasses, usePortfolio } from '../../context/PortfolioContext';
import { getButtonClasses, getContainerWidthClass } from '../../lib/appearance';
import { safeUrl } from '../../lib/sanitize';
import { SocialIcon } from '../common/DynamicIcon';

const PRIMARY_NAV = [
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/services', label: 'Services' },
  { to: '/experience', label: 'Experience' },
  { to: '/blog', label: 'Blog' },
];

const ALL_PUBLIC_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/skills', label: 'Skills' },
  { to: '/services', label: 'Services' },
  { to: '/experience', label: 'Experience' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC = () => {
  const { data, toggleThemeMode } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { appearance, adminSettings, contact, socialLinks, profile } = data;
  const theme = getThemeSurfaceClasses(appearance.themeMode, appearance.surfaceTone);
  const containerClass = getContainerWidthClass(appearance.containerWidth);

  if (adminSettings.maintenanceMode) {
    return (
      <div className={`min-h-screen flex flex-col justify-between px-6 py-12 ${theme.canvas}`}>
        <div className="max-w-xl mx-auto my-auto text-center space-y-6">
          <div className="w-12 h-12 mx-auto flex items-center justify-center border border-stone-300 dark:border-neutral-700" style={{ borderRadius: 'var(--radius-card)' }}>
            <Wrench className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            {adminSettings.maintenanceHeadline || 'Scheduled Maintenance'}
          </h1>
          <p className={`${theme.muted} leading-relaxed`}>
            {adminSettings.maintenanceMessage}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className={getButtonClasses('primary', appearance.buttonStyle)}
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                <Mail className="w-4 h-4" />
                Email {profile.name}
              </a>
            )}
            <Link
              to="/admin"
              className={getButtonClasses('secondary', appearance.buttonStyle)}
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              Admin Sign In
            </Link>
          </div>
        </div>
        <p className={`text-center text-xs ${theme.muted}`}>{appearance.copyrightText}</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${theme.canvas}`}>
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className={`${
          appearance.stickyHeader ? 'sticky top-0 z-40' : 'relative'
        } border-b ${theme.border} ${theme.canvas}/95 backdrop-blur-sm`}
      >
        <div
          className={`${containerClass} mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8`}
        >
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="text-base sm:text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 font-display flex items-center gap-2.5"
          >
            {appearance.logoImageUrl && (
              <img
                src={safeUrl(appearance.logoImageUrl)}
                alt={appearance.logoText || profile.name}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-cover rounded-sm"
              />
            )}
            <span>{appearance.logoText || profile.name}</span>
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'border-[var(--accent)] text-stone-950 dark:text-white'
                      : `border-transparent ${theme.muted} hover:text-stone-950 dark:hover:text-white`
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA (plus mobile menu button on small viewports) */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-medium bg-[var(--accent)] text-white hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              Contact
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center border border-stone-200 dark:border-neutral-800"
              style={{ borderRadius: 'var(--radius-button)' }}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className={`md:hidden border-t ${theme.border} ${theme.canvas} px-4 py-4`}>
            <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-2 mb-4">
              {ALL_PUBLIC_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 min-h-[44px] flex items-center text-sm font-medium border ${
                      isActive
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : `${theme.border} ${theme.muted}`
                    }`
                  }
                  style={{ borderRadius: 'var(--radius-button)' }}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center justify-between pt-3 border-t border-stone-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={toggleThemeMode}
                className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] text-sm border border-stone-200 dark:border-neutral-800"
                style={{ borderRadius: 'var(--radius-button)' }}
              >
                {appearance.themeMode === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4" /> Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" /> Dark Mode
                  </>
                )}
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={`text-sm font-medium px-3 py-2 min-h-[44px] flex items-center ${theme.muted}`}
              >
                Admin
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Editorial Footer */}
      <footer className={`border-t ${theme.border} mt-16`}>
        <div className={`${containerClass} mx-auto px-4 sm:px-6 py-12`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-stone-200/70 dark:border-neutral-800">
            <div className="md:col-span-5 space-y-3">
              <div className="text-lg font-semibold font-display">{profile.name}</div>
              <p className={`text-sm ${theme.muted} max-w-sm leading-relaxed`}>
                {appearance.footerNote}
              </p>
              <div className="flex items-center gap-3 pt-1">
                {socialLinks
                  .filter((s) => s.visible && safeUrl(s.url))
                  .sort((a, b) => a.order - b.order)
                  .map((link) => (
                    <a
                      key={link.id}
                      href={safeUrl(link.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      className={`min-w-[40px] min-h-[40px] flex items-center justify-center border ${theme.border} ${theme.muted} hover:text-stone-950 dark:hover:text-white transition-colors`}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      <SocialIcon platform={link.platform} className="w-4 h-4" />
                    </a>
                  ))}
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <div className="text-xs font-medium text-stone-500 dark:text-neutral-400">
                Navigation
              </div>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                {ALL_PUBLIC_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`${theme.muted} hover:text-stone-950 dark:hover:text-white transition-colors`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <div className="text-xs font-medium text-stone-500 dark:text-neutral-400">
                Direct Contact &amp; Tools
              </div>
              <div className="space-y-2 text-sm">
                {contact.email && (
                  <a
                    href={`mailto:${contact.email}`}
                    className="block font-medium hover:text-[var(--accent)] transition-colors break-all"
                  >
                    {contact.email}
                  </a>
                )}
                <div className={theme.muted}>{contact.location}</div>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {appearance.showFooterThemeToggle && (
                    <button
                      type="button"
                      onClick={toggleThemeMode}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 min-h-[40px] text-xs font-medium border ${theme.border} hover:bg-stone-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap`}
                      style={{ borderRadius: 'var(--radius-button)' }}
                    >
                      {appearance.themeMode === 'dark' ? (
                        <>
                          <Sun className="w-3.5 h-3.5" /> Light Theme
                        </>
                      ) : (
                        <>
                          <Moon className="w-3.5 h-3.5" /> Dark Theme
                        </>
                      )}
                    </button>
                  )}
                  <Link
                    to="/admin"
                    className={`text-xs font-medium ${theme.muted} hover:text-[var(--accent)] py-2`}
                  >
                    Admin Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500 dark:text-neutral-400">
            <span>{appearance.copyrightText}</span>
            <span>{appearance.siteTagline}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
