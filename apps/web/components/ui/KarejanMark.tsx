import React from 'react';

interface KarejanMarkProps {
  size?: number;
  surface?: 'auto' | 'light' | 'dark';
  className?: string;
}

/** Brand "K" Kurdistan-Code mark backed by crisp cropped raster art with dark-surface badge handling. */
export const KarejanMark: React.FC<KarejanMarkProps> = ({
  size = 40,
  surface = 'auto',
  className = '',
}) => {
  const surfaceClass =
    surface === 'dark' ? 'kj-brand-k-dark' : surface === 'light' ? 'kj-brand-k-light' : 'kj-brand-k-auto';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center select-none ${surfaceClass} ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src="/karejan-logo.png"
        alt=""
        width={size}
        height={size}
        decoding="async"
        className="h-full w-full object-contain pointer-events-none"
      />
    </span>
  );
};
