export type ThemeMode = 'light' | 'dark';

export type PresetId =
  | 'architectural-paper'
  | 'monolith-dark'
  | 'editorial-monograph'
  | 'nordic-studio';

export type DisplayFont =
  | 'Plus Jakarta Sans'
  | 'Outfit'
  | 'Bricolage Grotesque'
  | 'Fraunces';

export type BodyFont =
  | 'DM Sans'
  | 'Plus Jakarta Sans'
  | 'Manrope'
  | 'Public Sans';

export type ContainerWidth = 'narrow' | 'standard' | 'wide';
export type BorderRadiusScale = 'sharp' | 'subtle' | 'rounded';
export type ShadowDepth = 'none' | 'subtle' | 'elevated';
export type SectionSpacing = 'compact' | 'balanced' | 'airy';
export type ButtonStyle = 'solid' | 'outline' | 'soft';
export type AnimationLevel = 'none' | 'subtle' | 'expressive';
export type SurfaceTone = 'neutral' | 'warm' | 'cool';
export type BodyScale = 'compact' | 'standard' | 'relaxed';

export interface ProfileMetric {
  id: string;
  label: string;
  value: string;
  context: string;
}

export interface ProfileData {
  name: string;
  role: string;
  location: string;
  availability: string;
  headline: string;
  subheadline: string;
  shortBio: string;
  fullBio: string;
  philosophy: string;
  interests: string[];
  portraitUrl: string;
  resumeUrl: string;
  metrics: ProfileMetric[];
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  technologies: string[];
  coverImage: string;
  liveUrl: string;
  githubUrl: string;
  year: string;
  client: string;
  featured: boolean;
  published: boolean;
  order: number;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  iconName: string;
  proficiency: number;
  years: string;
  published: boolean;
  order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  deliverables: string[];
  pricing: string;
  cadence: string;
  published: boolean;
  order: number;
}

export interface ExperienceItem {
  id: string;
  kind: 'work' | 'education';
  title: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  published: boolean;
  order: number;
}

export interface CredentialItem {
  id: string;
  kind: 'certification' | 'achievement';
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  verificationUrl: string;
  description: string;
  published: boolean;
  order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImage: string;
  readTimeMinutes: number;
  publishedAt: string;
  published: boolean;
  order: number;
}

export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  organization: string;
  quote: string;
  outcome: string;
  avatarUrl: string;
  published: boolean;
  order: number;
}

export interface SocialLink {
  id: string;
  platform: 'github' | 'linkedin' | 'x' | 'dribbble' | 'youtube' | 'website';
  label: string;
  url: string;
  visible: boolean;
  order: number;
}

export interface ContactSettings {
  email: string;
  phone: string;
  location: string;
  availabilityNote: string;
  mailtoSubjectPrefix: string;
  formIntro: string;
}

export interface AppearanceSettings {
  siteTitle: string;
  siteTagline: string;
  logoText: string;
  logoImageUrl: string;
  faviconUrl: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  themeMode: ThemeMode;
  presetId: PresetId;
  accentColor: string;
  surfaceTone: SurfaceTone;
  displayFont: DisplayFont;
  bodyFont: BodyFont;
  bodyScale: BodyScale;
  containerWidth: ContainerWidth;
  borderRadius: BorderRadiusScale;
  shadowDepth: ShadowDepth;
  sectionSpacing: SectionSpacing;
  buttonStyle: ButtonStyle;
  stickyHeader: boolean;
  showFooterThemeToggle: boolean;
  footerNote: string;
  copyrightText: string;
  animationLevel: AnimationLevel;
}

export type HomeSectionType =
  | 'hero'
  | 'about'
  | 'projects'
  | 'skills'
  | 'services'
  | 'experience'
  | 'testimonials'
  | 'blog'
  | 'contact'
  | 'custom_banner'
  | 'custom_text';

export type SectionLayoutVariant = 'split' | 'centered' | 'grid' | 'bento' | 'list';

export interface PageSection {
  id: string;
  type: HomeSectionType;
  kicker: string;
  title: string;
  subtitle: string;
  layout: SectionLayoutVariant;
  visible: boolean;
  order: number;
  itemLimit: number;
  customBody: string;
  customCtaLabel: string;
  customCtaUrl: string;
}

export interface AdminSessionSettings {
  adminEmail: string;
  inactivityTimeoutMinutes: number;
  maintenanceMode: boolean;
  maintenanceHeadline: string;
  maintenanceMessage: string;
}

export interface PortfolioData {
  version: number;
  updatedAt: string;
  profile: ProfileData;
  projects: ProjectItem[];
  skills: SkillItem[];
  services: ServiceItem[];
  experiences: ExperienceItem[];
  credentials: CredentialItem[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  socialLinks: SocialLink[];
  contact: ContactSettings;
  appearance: AppearanceSettings;
  homeSections: PageSection[];
  adminSettings: AdminSessionSettings;
}

export interface PortfolioSnapshot {
  id: string;
  createdAt: string;
  label: string;
  data: PortfolioData;
}

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface MediaAsset {
  name: string;
  fullPath: string;
  url: string;
  size: number;
  contentType: string;
  updatedAt: string;
}
