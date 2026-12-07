import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import { PublicLayout } from './components/public/PublicLayout';
import { HomePage } from './pages/public/HomePage';

// Route-level code splitting for lightweight mobile/Android performance
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ProjectsPage = lazy(() =>
  import('./pages/public/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const SkillsPage = lazy(() =>
  import('./pages/public/SkillsPage').then((m) => ({ default: m.SkillsPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/public/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ExperiencePage = lazy(() =>
  import('./pages/public/ExperiencePage').then((m) => ({ default: m.ExperiencePage }))
);
const BlogPage = lazy(() =>
  import('./pages/public/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const BlogPostPage = lazy(() =>
  import('./pages/public/BlogPostPage').then((m) => ({ default: m.BlogPostPage }))
);
const ContactPage = lazy(() =>
  import('./pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AdminShell = lazy(() => import('./pages/admin/AdminShell'));

const PageLoader: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 space-y-4" aria-busy="true">
    <div className="h-6 w-40 bg-stone-200 dark:bg-neutral-800 rounded animate-pulse" />
    <div className="h-10 w-3/4 bg-stone-200 dark:bg-neutral-800 rounded animate-pulse" />
    <div className="h-48 w-full bg-stone-200 dark:bg-neutral-800 rounded-xl animate-pulse" />
  </div>
);

const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-4">
    <p className="text-xs font-mono text-stone-500 dark:text-neutral-400">404</p>
    <h1 className="text-3xl font-semibold tracking-tight">Page Not Found</h1>
    <p className="text-sm text-stone-600 dark:text-neutral-400">
      The requested route does not exist on this portfolio.
    </p>
    <Link
      to="/"
      className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[var(--accent)] text-white rounded-lg"
    >
      Return Home
    </Link>
  </div>
);

export default function App() {
  return (
    <PortfolioProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/admin/*" element={<AdminShell />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </PortfolioProvider>
  );
}
