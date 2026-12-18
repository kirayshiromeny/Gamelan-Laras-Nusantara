import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  caption?: string;
  fallbackTitle: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  caption,
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col ${containerClassName}`}>
      <div className="relative overflow-hidden bg-[#1A1815] border border-[#EFE9DC]/10 rounded-xl flex-1">
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`w-full object-cover ${className}`}
          />
        ) : (
          <div
            className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1E1A15] via-[#151310] to-[#261E14] p-8 text-center ${className}`}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 48 48"
              fill="none"
              aria-hidden="true"
              className="text-[#D4A34B]/70"
            >
              <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="24" cy="24" r="11" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="24" cy="24" r="4" fill="currentColor" />
            </svg>
            <span className="font-display text-lg text-[#EFE9DC]/80">{fallbackTitle}</span>
          </div>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-xs text-[#A89F91] italic">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
