import { AppearanceSettings } from '../types/portfolio';

export function getContainerWidthClass(width: AppearanceSettings['containerWidth']): string {
  switch (width) {
    case 'narrow':
      return 'max-w-4xl';
    case 'wide':
      return 'max-w-7xl';
    default:
      return 'max-w-6xl';
  }
}

export function getShadowClass(depth: AppearanceSettings['shadowDepth']): string {
  switch (depth) {
    case 'none':
      return 'shadow-none';
    case 'elevated':
      return 'shadow-md dark:shadow-none';
    default:
      return 'shadow-xs dark:shadow-none';
  }
}

export function getBodyScaleClass(scale: AppearanceSettings['bodyScale']): string {
  switch (scale) {
    case 'compact':
      return 'text-[14px] leading-relaxed';
    case 'relaxed':
      return 'text-[17px] leading-[1.75]';
    default:
      return 'text-[15px] md:text-base leading-[1.65]';
  }
}

export function getButtonClasses(
  variant: 'primary' | 'secondary',
  buttonStyle: AppearanceSettings['buttonStyle']
): string {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium text-sm px-5 py-2.5 min-h-[44px] whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

  if (variant === 'secondary') {
    return `${base} border border-stone-300 dark:border-neutral-700 text-stone-800 dark:text-neutral-200 hover:bg-stone-100 dark:hover:bg-neutral-800`;
  }

  if (buttonStyle === 'outline') {
    return `${base} border-2 border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white`;
  }
  if (buttonStyle === 'soft') {
    return `${base} bg-stone-900 dark:bg-white text-white dark:text-neutral-950 hover:opacity-90`;
  }
  return `${base} bg-[var(--accent)] text-white hover:opacity-90`;
}
