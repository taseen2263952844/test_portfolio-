import React from 'react';
import {
  Briefcase,
  Code2,
  Cpu,
  Database,
  Dribbble,
  FileCode2,
  Gauge,
  Github,
  Globe,
  Layers,
  LayoutGrid,
  Linkedin,
  Palette,
  PenTool,
  ShieldCheck,
  Terminal,
  Twitter,
  Youtube,
  Zap,
} from 'lucide-react';
import { SocialLink } from '../../types/portfolio';

export const SKILL_ICON_OPTIONS = [
  'Code2',
  'Layers',
  'Palette',
  'Gauge',
  'LayoutGrid',
  'ShieldCheck',
  'Database',
  'Zap',
  'Terminal',
  'Cpu',
  'Globe',
  'PenTool',
  'FileCode2',
  'Briefcase',
] as const;

export const SkillIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-4 h-4',
}) => {
  switch (name) {
    case 'Code2':
      return <Code2 className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Gauge':
      return <Gauge className={className} />;
    case 'LayoutGrid':
      return <LayoutGrid className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Database':
      return <Database className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'PenTool':
      return <PenTool className={className} />;
    case 'FileCode2':
      return <FileCode2 className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    default:
      return <Code2 className={className} />;
  }
};

export const SocialIcon: React.FC<{
  platform: SocialLink['platform'];
  className?: string;
}> = ({ platform, className = 'w-4 h-4' }) => {
  switch (platform) {
    case 'github':
      return <Github className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'x':
      return <Twitter className={className} />;
    case 'dribbble':
      return <Dribbble className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    default:
      return <Globe className={className} />;
  }
};
