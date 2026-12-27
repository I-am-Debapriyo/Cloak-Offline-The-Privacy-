import { useState, type ImgHTMLAttributes } from 'react';

interface ResilientImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
  fallbackLabel,
  ...rest
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={!alt ? true : undefined}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-container/70 via-surface-elevated to-surface text-primary-text ${className}`}
      >
        <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="mt-1 font-mono text-[11px] text-on-surface-muted px-2 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
