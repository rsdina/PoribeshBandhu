import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#DCEEDD] via-[#F3F7ED] to-[#DCEEDD] text-[#246B45] p-6 text-center"
      >
        <div className="w-11 h-11 rounded-xl bg-white/80 flex items-center justify-center mb-2.5 border border-[#246B45]/15">
          <Leaf className="w-5 h-5 text-[#246B45]" />
        </div>
        <span className="text-xs font-medium text-[#253B2D] max-w-[180px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
