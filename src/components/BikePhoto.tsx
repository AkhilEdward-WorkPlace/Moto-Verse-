import { useEffect, useState } from 'react';

interface BikePhotoProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  onClick?: (event: React.MouseEvent<HTMLImageElement>) => void;
}

export function BikePhoto({
  src,
  fallbackSrc,
  alt,
  className = '',
  loading = 'lazy',
  onClick,
}: BikePhotoProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onClick={onClick}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
}
