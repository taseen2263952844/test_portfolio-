import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { safeUrl } from '../../lib/sanitize';

interface PortfolioImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export const PortfolioImage: React.FC<PortfolioImageProps> = ({
  src,
  alt,
  title,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const cleanSrc = safeUrl(src, '');

  if (!cleanSrc || failed) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center p-6 text-center bg-stone-100 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, var(--accent) 0%, transparent 55%)',
          }}
        />
        <ImageOff className="w-6 h-6 text-stone-400 dark:text-neutral-500 mb-2 relative z-10" />
        <span className="text-xs font-medium text-stone-600 dark:text-neutral-400 max-w-[22ch] line-clamp-2 relative z-10">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-stone-100 dark:bg-neutral-900 ${aspectClass} ${className}`}>
      <img
        src={cleanSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
