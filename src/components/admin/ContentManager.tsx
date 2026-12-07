import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { createId, estimateReadTime, slugify } from '../../lib/sanitize';
import { SKILL_ICON_OPTIONS } from '../common/DynamicIcon';
import {
  BlogPost,
  CredentialItem,
  ExperienceItem,
  ProjectItem,
  ServiceItem,
  SkillItem,
  SocialLink,
  TestimonialItem,
} from '../../types/portfolio';

type ContentTab =
  | 'profile'
  | 'projects'
  | 'skills'
  | 'services'
  | 'experience'
  | 'credentials'
  | 'blog'
  | 'testimonials'
  | 'contact';

const TABS: Array<{ id: ContentTab; label: string }> = [
  { id: 'profile', label: 'Profile & About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'services', label: 'Services' },
  { id: 'experience', label: 'Experience & Edu' },
  { id: 'credentials', label: 'Certs & Awards' },
  { id: 'blog', label: 'Blog Posts' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Social & Contact' },
];

function reorderItem<T extends { order: number }>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  return copy.map((item, idx) => ({ ...item, order: idx }));
}

export const ContentManager: React.FC = () => {
  const { data, updateData } = usePortfolio();
  const [tab, setTab] = useState<ContentTab>('profile');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const inputCls =
    'w-full px-3 py-2 min-h-[42px] text-sm bg-transparent border border-stone-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:border-[var(--accent)]';
  const cardCls =
    'bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-xl p-5 sm:p-6';

  const switchTab = (next: ContentTab) => {
    setTab(next);
    setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Content Management</h1>
        <p className="text-sm text-stone-600 dark:text-neutral-400">
          All edits auto-save locally and reflect immediately on the public portfolio in this browser.
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 pb-4 border-b border-stone-200 dark:border-neutral-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                : 'bg-white dark:bg-neutral-900 border-stone-200 dark:border-neutral-800 text-stone-600 dark:text-neutral-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. PROFILE & ABOUT */}
      {tab === 'profile' && (
        <div className={`${cardCls} space-y-6`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs font-medium">
              <span>Full Name</span>
              <input
                type="text"
                value={data.profile.name}
                onChange={(e) =>
                  updateData((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Role / Title</span>
              <input
                type="text"
                value={data.profile.role}
                onChange={(e) =>
                  updateData((p) => ({ ...p, profile: { ...p.profile, role: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Location</span>
              <input
                type="text"
                value={data.profile.location}
                onChange={(e) =>
                  updateData((p) => ({ ...p, profile: { ...p.profile, location: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Availability Status</span>
              <input
                type="text"
                value={data.profile.availability}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    profile: { ...p.profile, availability: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Hero Headline</span>
              <input
                type="text"
                value={data.profile.headline}
                onChange={(e) =>
                  updateData((p) => ({ ...p, profile: { ...p.profile, headline: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Hero Subheadline</span>
              <textarea
                rows={2}
                value={data.profile.subheadline}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    profile: { ...p.profile, subheadline: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Portrait Image URL (Paste Firebase Media URL or relative asset)</span>
              <input
                type="text"
                value={data.profile.portraitUrl}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    profile: { ...p.profile, portraitUrl: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Short Bio (Home About Section)</span>
              <textarea
                rows={3}
                value={data.profile.shortBio}
                onChange={(e) =>
                  updateData((p) => ({ ...p, profile: { ...p.profile, shortBio: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Full Biography (About Page — separate paragraphs with blank line)</span>
              <textarea
                rows={5}
                value={data.profile.fullBio}
                onChange={(e) =>
                  updateData((p) => ({ ...p, profile: { ...p.profile, fullBio: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Engineering &amp; Design Philosophy</span>
              <textarea
                rows={2}
                value={data.profile.philosophy}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    profile: { ...p.profile, philosophy: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Interests (comma-separated)</span>
              <input
                type="text"
                value={data.profile.interests.join(', ')}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    profile: {
                      ...p.profile,
                      interests: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  }))
                }
                className={inputCls}
              />
            </label>
          </div>

          <div className="pt-4 border-t border-stone-200 dark:border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Hero Proof Metrics (up to 4)</h2>
              <button
                type="button"
                onClick={() =>
                  updateData((p) => ({
                    ...p,
                    profile: {
                      ...p.profile,
                      metrics: [
                        ...p.profile.metrics,
                        { id: createId('m'), label: 'New Metric', value: '10+', context: 'Context' },
                      ],
                    },
                  }))
                }
                className="px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-neutral-700 rounded-lg inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Metric
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.profile.metrics.map((m, idx) => (
                <div
                  key={m.id}
                  className="p-3 border border-stone-200 dark:border-neutral-800 rounded-lg grid grid-cols-3 gap-2 items-center"
                >
                  <input
                    type="text"
                    value={m.value}
                    aria-label="Metric value"
                    onChange={(e) => {
                      const next = [...data.profile.metrics];
                      next[idx] = { ...m, value: e.target.value };
                      updateData((p) => ({ ...p, profile: { ...p.profile, metrics: next } }));
                    }}
                    className={inputCls}
                    placeholder="28+"
                  />
                  <input
                    type="text"
                    value={m.label}
                    aria-label="Metric label"
                    onChange={(e) => {
                      const next = [...data.profile.metrics];
                      next[idx] = { ...m, label: e.target.value };
                      updateData((p) => ({ ...p, profile: { ...p.profile, metrics: next } }));
                    }}
                    className={inputCls}
                    placeholder="Launches"
                  />
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={m.context}
                      aria-label="Metric context"
                      onChange={(e) => {
                        const next = [...data.profile.metrics];
                        next[idx] = { ...m, context: e.target.value };
                        updateData((p) => ({ ...p, profile: { ...p.profile, metrics: next } }));
                      }}
                      className={inputCls}
                      placeholder="Context"
                    />
                    <button
                      type="button"
                      aria-label="Delete metric"
                      onClick={() =>
                        updateData((p) => ({
                          ...p,
                          profile: {
                            ...p.profile,
                            metrics: p.profile.metrics.filter((x) => x.id !== m.id),
                          },
                        }))
                      }
                      className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. PROJECTS */}
      {tab === 'projects' && (
        <ProjectEditor
          projects={[...data.projects].sort((a, b) => a.order - b.order)}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdate={(projects) => updateData((p) => ({ ...p, projects }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 3. SKILLS */}
      {tab === 'skills' && (
        <SkillsEditor
          skills={[...data.skills].sort((a, b) => a.order - b.order)}
          onUpdate={(skills) => updateData((p) => ({ ...p, skills }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 4. SERVICES */}
      {tab === 'services' && (
        <ServicesEditor
          services={[...data.services].sort((a, b) => a.order - b.order)}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdate={(services) => updateData((p) => ({ ...p, services }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 5. EXPERIENCE & EDUCATION */}
      {tab === 'experience' && (
        <ExperienceEditor
          items={[...data.experiences].sort((a, b) => a.order - b.order)}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdate={(experiences) => updateData((p) => ({ ...p, experiences }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 6. CERTIFICATIONS & ACHIEVEMENTS */}
      {tab === 'credentials' && (
        <CredentialsEditor
          items={[...data.credentials].sort((a, b) => a.order - b.order)}
          onUpdate={(credentials) => updateData((p) => ({ ...p, credentials }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 7. BLOG POSTS */}
      {tab === 'blog' && (
        <BlogEditor
          posts={[...data.blogPosts].sort((a, b) => a.order - b.order)}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdate={(blogPosts) => updateData((p) => ({ ...p, blogPosts }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 8. TESTIMONIALS */}
      {tab === 'testimonials' && (
        <TestimonialsEditor
          items={[...data.testimonials].sort((a, b) => a.order - b.order)}
          onUpdate={(testimonials) => updateData((p) => ({ ...p, testimonials }))}
          inputCls={inputCls}
          cardCls={cardCls}
        />
      )}

      {/* 9. SOCIAL & CONTACT */}
      {tab === 'contact' && (
        <div className="space-y-6">
          <div className={`${cardCls} grid grid-cols-1 md:grid-cols-2 gap-4`}>
            <h2 className="md:col-span-2 text-base font-semibold">Contact Details</h2>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Contact Email (mailto recipient)</span>
              <input
                type="email"
                value={data.contact.email}
                onChange={(e) =>
                  updateData((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Phone</span>
              <input
                type="text"
                value={data.contact.phone}
                onChange={(e) =>
                  updateData((p) => ({ ...p, contact: { ...p.contact, phone: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Location &amp; Timezone</span>
              <input
                type="text"
                value={data.contact.location}
                onChange={(e) =>
                  updateData((p) => ({ ...p, contact: { ...p.contact, location: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium">
              <span>Mailto Subject Prefix</span>
              <input
                type="text"
                value={data.contact.mailtoSubjectPrefix}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    contact: { ...p.contact, mailtoSubjectPrefix: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Availability Note</span>
              <input
                type="text"
                value={data.contact.availabilityNote}
                onChange={(e) =>
                  updateData((p) => ({
                    ...p,
                    contact: { ...p.contact, availabilityNote: e.target.value },
                  }))
                }
                className={inputCls}
              />
            </label>
            <label className="md:col-span-2 space-y-1.5 text-xs font-medium">
              <span>Contact Form Intro</span>
              <textarea
                rows={2}
                value={data.contact.formIntro}
                onChange={(e) =>
                  updateData((p) => ({ ...p, contact: { ...p.contact, formIntro: e.target.value } }))
                }
                className={inputCls}
              />
            </label>
          </div>

          <div className={`${cardCls} space-y-4`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Social Links</h2>
              <button
                type="button"
                onClick={() => {
                  const next: SocialLink = {
                    id: createId('soc'),
                    platform: 'website',
                    label: 'Website',
                    url: 'https://example.com',
                    visible: true,
                    order: data.socialLinks.length,
                  };
                  updateData((p) => ({ ...p, socialLinks: [...p.socialLinks, next] }));
                }}
                className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add Social Link
              </button>
            </div>
            <div className="space-y-3">
              {[...data.socialLinks]
                .sort((a, b) => a.order - b.order)
                .map((link, idx, arr) => (
                  <div
                    key={link.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-3 border border-stone-200 dark:border-neutral-800 rounded-lg"
                  >
                    <select
                      value={link.platform}
                      onChange={(e) => {
                        const updated = arr.map((x) =>
                          x.id === link.id
                            ? { ...x, platform: e.target.value as SocialLink['platform'] }
                            : x
                        );
                        updateData((p) => ({ ...p, socialLinks: updated }));
                      }}
                      className={`md:col-span-2 ${inputCls}`}
                    >
                      <option value="github">GitHub</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="x">X / Twitter</option>
                      <option value="dribbble">Dribbble</option>
                      <option value="youtube">YouTube</option>
                      <option value="website">Website</option>
                    </select>
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) => {
                        const updated = arr.map((x) =>
                          x.id === link.id ? { ...x, label: e.target.value } : x
                        );
                        updateData((p) => ({ ...p, socialLinks: updated }));
                      }}
                      placeholder="Label"
                      className={`md:col-span-3 ${inputCls}`}
                    />
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => {
                        const updated = arr.map((x) =>
                          x.id === link.id ? { ...x, url: e.target.value } : x
                        );
                        updateData((p) => ({ ...p, socialLinks: updated }));
                      }}
                      placeholder="https://..."
                      className={`md:col-span-5 ${inputCls}`}
                    />
                    <div className="md:col-span-2 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        aria-label="Move up"
                        onClick={() =>
                          updateData((p) => ({ ...p, socialLinks: reorderItem(arr, idx, -1) }))
                        }
                        className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        onClick={() =>
                          updateData((p) => ({ ...p, socialLinks: reorderItem(arr, idx, 1) }))
                        }
                        className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={link.visible ? 'Hide' : 'Show'}
                        onClick={() => {
                          const updated = arr.map((x) =>
                            x.id === link.id ? { ...x, visible: !x.visible } : x
                          );
                          updateData((p) => ({ ...p, socialLinks: updated }));
                        }}
                        className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                      >
                        {link.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete"
                        onClick={() =>
                          updateData((p) => ({
                            ...p,
                            socialLinks: arr.filter((x) => x.id !== link.id),
                          }))
                        }
                        className="p-2 text-rose-600 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-editors for clean modularity
const ProjectEditor: React.FC<{
  projects: ProjectItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (next: ProjectItem[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ projects, selectedId, onSelect, onUpdate, inputCls, cardCls }) => {
  const active = projects.find((p) => p.id === selectedId) || projects[0] || null;

  const addProject = () => {
    const id = createId('proj');
    const item: ProjectItem = {
      id,
      title: 'Untitled Project',
      slug: `untitled-project-${Date.now().toString(36)}`,
      category: 'Web Application',
      summary: 'Brief project summary describing the problem and outcome.',
      description: 'Full case study notes.',
      technologies: ['TypeScript', 'React'],
      coverImage: '',
      liveUrl: '',
      githubUrl: '',
      year: String(new Date().getFullYear()),
      client: '',
      featured: false,
      published: true,
      order: projects.length,
    };
    onUpdate([...projects, item]);
    onSelect(id);
  };

  const patchActive = (patch: Partial<ProjectItem>) => {
    if (!active) return;
    onUpdate(projects.map((p) => (p.id === active.id ? { ...p, ...patch } : p)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className={`lg:col-span-5 ${cardCls} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Projects ({projects.length})</h2>
          <button
            type="button"
            onClick={addProject}
            className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Project
          </button>
        </div>
        <div className="divide-y divide-stone-200 dark:divide-neutral-800">
          {projects.map((proj, idx) => (
            <div
              key={proj.id}
              className={`py-3 flex items-center justify-between gap-2 ${
                active?.id === proj.id ? 'bg-stone-50 dark:bg-neutral-800/60 -mx-3 px-3 rounded-lg' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(proj.id)}
                className="text-left min-w-0 flex-1"
              >
                <div className="text-sm font-medium truncate">{proj.title}</div>
                <div className="text-xs text-stone-500 dark:text-neutral-400">
                  {proj.category} · {proj.published ? 'Published' : 'Draft'}
                </div>
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label="Toggle featured"
                  onClick={() =>
                    onUpdate(
                      projects.map((x) => (x.id === proj.id ? { ...x, featured: !x.featured } : x))
                    )
                  }
                  className={`p-1.5 rounded ${proj.featured ? 'text-amber-500' : 'text-stone-400'}`}
                >
                  <Star className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Toggle published"
                  onClick={() =>
                    onUpdate(
                      projects.map((x) => (x.id === proj.id ? { ...x, published: !x.published } : x))
                    )
                  }
                  className="p-1.5 text-stone-500"
                >
                  {proj.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  aria-label="Move up"
                  onClick={() => onUpdate(reorderItem(projects, idx, -1))}
                  className="p-1.5 text-stone-500"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  onClick={() => onUpdate(reorderItem(projects, idx, 1))}
                  className="p-1.5 text-stone-500"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete project"
                  onClick={() => {
                    onUpdate(projects.filter((x) => x.id !== proj.id));
                    if (active?.id === proj.id) onSelect(null);
                  }}
                  className="p-1.5 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {active && (
        <div className={`lg:col-span-7 ${cardCls} space-y-4`}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Edit Project</h3>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={active.published}
                onChange={(e) => patchActive({ published: e.target.checked })}
              />
              Published
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium">
              <span>Title</span>
              <input
                type="text"
                value={active.title}
                onChange={(e) =>
                  patchActive({ title: e.target.value, slug: slugify(e.target.value) || active.slug })
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Category</span>
              <input
                type="text"
                value={active.category}
                onChange={(e) => patchActive({ category: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Client</span>
              <input
                type="text"
                value={active.client}
                onChange={(e) => patchActive({ client: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Year</span>
              <input
                type="text"
                value={active.year}
                onChange={(e) => patchActive({ year: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Cover Image URL (Firebase Media URL or local path)</span>
              <input
                type="text"
                value={active.coverImage}
                onChange={(e) => patchActive({ coverImage: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Live Demo URL</span>
              <input
                type="url"
                value={active.liveUrl}
                onChange={(e) => patchActive({ liveUrl: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>GitHub URL</span>
              <input
                type="url"
                value={active.githubUrl}
                onChange={(e) => patchActive({ githubUrl: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Technologies (comma-separated)</span>
              <input
                type="text"
                value={active.technologies.join(', ')}
                onChange={(e) =>
                  patchActive({
                    technologies: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Summary</span>
              <textarea
                rows={2}
                value={active.summary}
                onChange={(e) => patchActive({ summary: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Full Description</span>
              <textarea
                rows={5}
                value={active.description}
                onChange={(e) => patchActive({ description: e.target.value })}
                className={inputCls}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

const SkillsEditor: React.FC<{
  skills: SkillItem[];
  onUpdate: (next: SkillItem[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ skills, onUpdate, inputCls, cardCls }) => {
  const addSkill = () => {
    onUpdate([
      ...skills,
      {
        id: createId('sk'),
        name: 'New Skill',
        category: 'Engineering',
        iconName: 'Code2',
        proficiency: 85,
        years: '3 yrs',
        published: true,
        order: skills.length,
      },
    ]);
  };

  return (
    <div className={`${cardCls} space-y-4`}>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Skills ({skills.length})</h2>
        <button
          type="button"
          onClick={addSkill}
          className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Skill
        </button>
      </div>
      <div className="space-y-3">
        {skills.map((sk, idx) => (
          <div
            key={sk.id}
            className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-3 border border-stone-200 dark:border-neutral-800 rounded-lg"
          >
            <input
              type="text"
              value={sk.name}
              onChange={(e) =>
                onUpdate(skills.map((x) => (x.id === sk.id ? { ...x, name: e.target.value } : x)))
              }
              placeholder="Skill name"
              className={`md:col-span-3 ${inputCls}`}
            />
            <input
              type="text"
              value={sk.category}
              onChange={(e) =>
                onUpdate(
                  skills.map((x) => (x.id === sk.id ? { ...x, category: e.target.value } : x))
                )
              }
              placeholder="Category"
              className={`md:col-span-2 ${inputCls}`}
            />
            <select
              value={sk.iconName}
              onChange={(e) =>
                onUpdate(
                  skills.map((x) => (x.id === sk.id ? { ...x, iconName: e.target.value } : x))
                )
              }
              className={`md:col-span-2 ${inputCls}`}
            >
              {SKILL_ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
            <div className="md:col-span-2 flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                value={sk.proficiency}
                onChange={(e) =>
                  onUpdate(
                    skills.map((x) =>
                      x.id === sk.id ? { ...x, proficiency: Number(e.target.value) || 0 } : x
                    )
                  )
                }
                className={inputCls}
              />
              <span className="text-xs text-stone-500">%</span>
            </div>
            <input
              type="text"
              value={sk.years}
              onChange={(e) =>
                onUpdate(skills.map((x) => (x.id === sk.id ? { ...x, years: e.target.value } : x)))
              }
              placeholder="Years"
              className={`md:col-span-1 ${inputCls}`}
            />
            <div className="md:col-span-2 flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => onUpdate(reorderItem(skills, idx, -1))}
                className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                aria-label="Move up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onUpdate(reorderItem(skills, idx, 1))}
                className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                aria-label="Move down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate(
                    skills.map((x) => (x.id === sk.id ? { ...x, published: !x.published } : x))
                  )
                }
                className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                aria-label="Toggle visibility"
              >
                {sk.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onUpdate(skills.filter((x) => x.id !== sk.id))}
                className="p-2 text-rose-600 rounded-lg"
                aria-label="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ServicesEditor: React.FC<{
  services: ServiceItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (next: ServiceItem[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ services, selectedId, onSelect, onUpdate, inputCls, cardCls }) => {
  const active = services.find((s) => s.id === selectedId) || services[0] || null;
  const addService = () => {
    const id = createId('srv');
    onUpdate([
      ...services,
      {
        id,
        title: 'New Advisory Service',
        summary: 'Short overview of value delivered.',
        description: 'Detailed engagement scope.',
        deliverables: ['Architecture Specification', 'Production Implementation'],
        pricing: '$3,500',
        cadence: '2-week sprint',
        published: true,
        order: services.length,
      },
    ]);
    onSelect(id);
  };
  const patchActive = (patch: Partial<ServiceItem>) => {
    if (!active) return;
    onUpdate(services.map((s) => (s.id === active.id ? { ...s, ...patch } : s)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className={`lg:col-span-5 ${cardCls} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Services ({services.length})</h2>
          <button
            type="button"
            onClick={addService}
            className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Service
          </button>
        </div>
        <div className="divide-y divide-stone-200 dark:divide-neutral-800">
          {services.map((srv, idx) => (
            <div key={srv.id} className="py-3 flex items-center justify-between gap-2">
              <button type="button" onClick={() => onSelect(srv.id)} className="text-left flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{srv.title}</div>
                <div className="text-xs text-stone-500">
                  {srv.pricing || 'Custom'} · {srv.published ? 'Published' : 'Draft'}
                </div>
              </button>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => onUpdate(reorderItem(services, idx, -1))} className="p-1.5">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => onUpdate(reorderItem(services, idx, 1))} className="p-1.5">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(services.map((x) => (x.id === srv.id ? { ...x, published: !x.published } : x)))
                  }
                  className="p-1.5"
                >
                  {srv.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(services.filter((x) => x.id !== srv.id))}
                  className="p-1.5 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {active && (
        <div className={`lg:col-span-7 ${cardCls} space-y-3`}>
          <h3 className="text-base font-semibold">Edit Service</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Service Title</span>
              <input
                type="text"
                value={active.title}
                onChange={(e) => patchActive({ title: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Pricing Label (optional)</span>
              <input
                type="text"
                value={active.pricing}
                onChange={(e) => patchActive({ pricing: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Cadence / Duration</span>
              <input
                type="text"
                value={active.cadence}
                onChange={(e) => patchActive({ cadence: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Summary</span>
              <textarea
                rows={2}
                value={active.summary}
                onChange={(e) => patchActive({ summary: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Full Description</span>
              <textarea
                rows={3}
                value={active.description}
                onChange={(e) => patchActive({ description: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Deliverables (one per line)</span>
              <textarea
                rows={4}
                value={active.deliverables.join('\n')}
                onChange={(e) =>
                  patchActive({
                    deliverables: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={inputCls}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

const ExperienceEditor: React.FC<{
  items: ExperienceItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (next: ExperienceItem[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ items, selectedId, onSelect, onUpdate, inputCls, cardCls }) => {
  const active = items.find((e) => e.id === selectedId) || items[0] || null;
  const addItem = () => {
    const id = createId('exp');
    onUpdate([
      ...items,
      {
        id,
        kind: 'work',
        title: 'Senior Engineer',
        organization: 'Company Name',
        period: '2025 — Present',
        location: 'Remote',
        summary: 'Key responsibilities and architectural scope.',
        highlights: ['Delivered measurable latency improvements'],
        published: true,
        order: items.length,
      },
    ]);
    onSelect(id);
  };
  const patchActive = (patch: Partial<ExperienceItem>) => {
    if (!active) return;
    onUpdate(items.map((x) => (x.id === active.id ? { ...x, ...patch } : x)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className={`lg:col-span-5 ${cardCls} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Timeline Entries ({items.length})</h2>
          <button
            type="button"
            onClick={addItem}
            className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Entry
          </button>
        </div>
        <div className="divide-y divide-stone-200 dark:divide-neutral-800">
          {items.map((item, idx) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-2">
              <button type="button" onClick={() => onSelect(item.id)} className="text-left flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{item.title}</div>
                <div className="text-xs text-stone-500">
                  {item.kind === 'work' ? 'Work' : 'Education'} · {item.organization}
                </div>
              </button>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => onUpdate(reorderItem(items, idx, -1))} className="p-1.5">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => onUpdate(reorderItem(items, idx, 1))} className="p-1.5">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(items.map((x) => (x.id === item.id ? { ...x, published: !x.published } : x)))
                  }
                  className="p-1.5"
                >
                  {item.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(items.filter((x) => x.id !== item.id))}
                  className="p-1.5 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {active && (
        <div className={`lg:col-span-7 ${cardCls} space-y-3`}>
          <h3 className="text-base font-semibold">Edit Entry</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium">
              <span>Type</span>
              <select
                value={active.kind}
                onChange={(e) => patchActive({ kind: e.target.value as 'work' | 'education' })}
                className={inputCls}
              >
                <option value="work">Work Experience</option>
                <option value="education">Education</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Period</span>
              <input
                type="text"
                value={active.period}
                onChange={(e) => patchActive({ period: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Role / Degree Title</span>
              <input
                type="text"
                value={active.title}
                onChange={(e) => patchActive({ title: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Organization / School</span>
              <input
                type="text"
                value={active.organization}
                onChange={(e) => patchActive({ organization: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Location</span>
              <input
                type="text"
                value={active.location}
                onChange={(e) => patchActive({ location: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Summary</span>
              <textarea
                rows={3}
                value={active.summary}
                onChange={(e) => patchActive({ summary: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Highlights (one per line)</span>
              <textarea
                rows={3}
                value={active.highlights.join('\n')}
                onChange={(e) =>
                  patchActive({
                    highlights: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={inputCls}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

const CredentialsEditor: React.FC<{
  items: CredentialItem[];
  onUpdate: (next: CredentialItem[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ items, onUpdate, inputCls, cardCls }) => {
  const addItem = () => {
    onUpdate([
      ...items,
      {
        id: createId('cred'),
        kind: 'certification',
        title: 'New Certification',
        issuer: 'Issuing Organization',
        date: String(new Date().getFullYear()),
        credentialId: '',
        verificationUrl: '',
        description: 'Summary of credential.',
        published: true,
        order: items.length,
      },
    ]);
  };

  return (
    <div className={`${cardCls} space-y-4`}>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Certifications &amp; Achievements ({items.length})</h2>
        <button
          type="button"
          onClick={addItem}
          className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Credential
        </button>
      </div>
      <div className="space-y-4">
        {items.map((c, idx) => (
          <div key={c.id} className="p-4 border border-stone-200 dark:border-neutral-800 rounded-lg space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <select
                value={c.kind}
                onChange={(e) =>
                  onUpdate(
                    items.map((x) =>
                      x.id === c.id
                        ? { ...x, kind: e.target.value as 'certification' | 'achievement' }
                        : x
                    )
                  )
                }
                className={inputCls}
              >
                <option value="certification">Certification</option>
                <option value="achievement">Achievement</option>
              </select>
              <input
                type="text"
                value={c.title}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === c.id ? { ...x, title: e.target.value } : x)))
                }
                placeholder="Title"
                className={`md:col-span-2 ${inputCls}`}
              />
              <input
                type="text"
                value={c.date}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === c.id ? { ...x, date: e.target.value } : x)))
                }
                placeholder="Year / Date"
                className={inputCls}
              />
              <input
                type="text"
                value={c.issuer}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === c.id ? { ...x, issuer: e.target.value } : x)))
                }
                placeholder="Issuer"
                className={inputCls}
              />
              <input
                type="text"
                value={c.credentialId}
                onChange={(e) =>
                  onUpdate(
                    items.map((x) => (x.id === c.id ? { ...x, credentialId: e.target.value } : x))
                  )
                }
                placeholder="Credential ID"
                className={inputCls}
              />
              <input
                type="url"
                value={c.verificationUrl}
                onChange={(e) =>
                  onUpdate(
                    items.map((x) =>
                      x.id === c.id ? { ...x, verificationUrl: e.target.value } : x
                    )
                  )
                }
                placeholder="Verification URL"
                className={`md:col-span-2 ${inputCls}`}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
              <input
                type="text"
                value={c.description}
                onChange={(e) =>
                  onUpdate(
                    items.map((x) => (x.id === c.id ? { ...x, description: e.target.value } : x))
                  )
                }
                placeholder="Description"
                className={`flex-1 ${inputCls}`}
              />
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdate(reorderItem(items, idx, -1))}
                  className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(reorderItem(items, idx, 1))}
                  className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(items.map((x) => (x.id === c.id ? { ...x, published: !x.published } : x)))
                  }
                  className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  {c.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(items.filter((x) => x.id !== c.id))}
                  className="p-2 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const BlogEditor: React.FC<{
  posts: BlogPost[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (next: BlogPost[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ posts, selectedId, onSelect, onUpdate, inputCls, cardCls }) => {
  const active = posts.find((p) => p.id === selectedId) || posts[0] || null;
  const addPost = () => {
    const id = createId('post');
    onUpdate([
      ...posts,
      {
        id,
        title: 'Untitled Article',
        slug: `untitled-article-${Date.now().toString(36)}`,
        excerpt: 'Concise summary of the essay.',
        content: 'Write your essay paragraphs separated by blank lines.',
        category: 'Engineering',
        tags: ['Web'],
        coverImage: '',
        readTimeMinutes: 3,
        publishedAt: new Date().toISOString().slice(0, 10),
        published: false,
        order: posts.length,
      },
    ]);
    onSelect(id);
  };
  const patchActive = (patch: Partial<BlogPost>) => {
    if (!active) return;
    onUpdate(posts.map((x) => (x.id === active.id ? { ...x, ...patch } : x)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className={`lg:col-span-5 ${cardCls} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Blog Posts ({posts.length})</h2>
          <button
            type="button"
            onClick={addPost}
            className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> New Article
          </button>
        </div>
        <div className="divide-y divide-stone-200 dark:divide-neutral-800">
          {posts.map((post, idx) => (
            <div key={post.id} className="py-3 flex items-center justify-between gap-2">
              <button type="button" onClick={() => onSelect(post.id)} className="text-left flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{post.title}</div>
                <div className="text-xs text-stone-500 tabular-nums">
                  {post.category} · {post.publishedAt} · {post.published ? 'Published' : 'Draft'}
                </div>
              </button>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => onUpdate(reorderItem(posts, idx, -1))} className="p-1.5">
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => onUpdate(reorderItem(posts, idx, 1))} className="p-1.5">
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(posts.map((x) => (x.id === post.id ? { ...x, published: !x.published } : x)))
                  }
                  className="p-1.5"
                >
                  {post.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(posts.filter((x) => x.id !== post.id))}
                  className="p-1.5 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {active && (
        <div className={`lg:col-span-7 ${cardCls} space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Edit Article</h3>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={active.published}
                onChange={(e) => patchActive({ published: e.target.checked })}
              />
              Published
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Article Title</span>
              <input
                type="text"
                value={active.title}
                onChange={(e) =>
                  patchActive({ title: e.target.value, slug: slugify(e.target.value) || active.slug })
                }
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>URL Slug</span>
              <input
                type="text"
                value={active.slug}
                onChange={(e) => patchActive({ slug: slugify(e.target.value) })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Category</span>
              <input
                type="text"
                value={active.category}
                onChange={(e) => patchActive({ category: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Published Date</span>
              <input
                type="date"
                value={active.publishedAt}
                onChange={(e) => patchActive({ publishedAt: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="space-y-1 text-xs font-medium">
              <span>Tags (comma-separated)</span>
              <input
                type="text"
                value={active.tags.join(', ')}
                onChange={(e) =>
                  patchActive({
                    tags: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Cover Image URL (optional)</span>
              <input
                type="text"
                value={active.coverImage}
                onChange={(e) => patchActive({ coverImage: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Excerpt</span>
              <textarea
                rows={2}
                value={active.excerpt}
                onChange={(e) => patchActive({ excerpt: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className="sm:col-span-2 space-y-1 text-xs font-medium">
              <span>Content ({active.readTimeMinutes} min read auto-calculated)</span>
              <textarea
                rows={8}
                value={active.content}
                onChange={(e) =>
                  patchActive({
                    content: e.target.value,
                    readTimeMinutes: estimateReadTime(e.target.value),
                  })
                }
                className={inputCls}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

const TestimonialsEditor: React.FC<{
  items: TestimonialItem[];
  onUpdate: (next: TestimonialItem[]) => void;
  inputCls: string;
  cardCls: string;
}> = ({ items, onUpdate, inputCls, cardCls }) => {
  const addItem = () => {
    onUpdate([
      ...items,
      {
        id: createId('test'),
        author: 'Client Name',
        role: 'VP of Product',
        organization: 'Organization',
        quote: 'Concrete client feedback highlighting measurable before-and-after impact.',
        outcome: 'Measurable result',
        avatarUrl: '',
        published: true,
        order: items.length,
      },
    ]);
  };

  return (
    <div className={`${cardCls} space-y-4`}>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Testimonials ({items.length})</h2>
        <button
          type="button"
          onClick={addItem}
          className="px-3 py-2 min-h-[40px] text-xs font-medium bg-[var(--accent)] text-white rounded-lg inline-flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Testimonial
        </button>
      </div>
      <div className="space-y-4">
        {items.map((t, idx) => (
          <div key={t.id} className="p-4 border border-stone-200 dark:border-neutral-800 rounded-lg space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input
                type="text"
                value={t.author}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === t.id ? { ...x, author: e.target.value } : x)))
                }
                placeholder="Author Name"
                className={inputCls}
              />
              <input
                type="text"
                value={t.role}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === t.id ? { ...x, role: e.target.value } : x)))
                }
                placeholder="Role"
                className={inputCls}
              />
              <input
                type="text"
                value={t.organization}
                onChange={(e) =>
                  onUpdate(
                    items.map((x) => (x.id === t.id ? { ...x, organization: e.target.value } : x))
                  )
                }
                placeholder="Organization"
                className={inputCls}
              />
              <input
                type="text"
                value={t.outcome}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === t.id ? { ...x, outcome: e.target.value } : x)))
                }
                placeholder="Measured outcome"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-start">
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) =>
                  onUpdate(items.map((x) => (x.id === t.id ? { ...x, quote: e.target.value } : x)))
                }
                className={`flex-1 ${inputCls}`}
              />
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdate(reorderItem(items, idx, -1))}
                  className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(reorderItem(items, idx, 1))}
                  className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(items.map((x) => (x.id === t.id ? { ...x, published: !x.published } : x)))
                  }
                  className="p-2 border border-stone-200 dark:border-neutral-700 rounded-lg"
                >
                  {t.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(items.filter((x) => x.id !== t.id))}
                  className="p-2 text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
