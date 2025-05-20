'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

interface ResponsiveImageProps {
  src: string;
  alt: string;
}

export default function ResponsiveShortImage({ src, alt }: ResponsiveImageProps) {
  const [objectFit, setObjectFit] = useState<'object-cover' | 'object-contain'>('object-contain');
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const handleLoad = () => {
      const img = imgRef.current;
      if (img && img.naturalHeight > img.naturalWidth) {
        setObjectFit('object-cover');
      } else {
        setObjectFit('object-contain');
      }
    };

    const img = imgRef.current;
    if (img?.complete) {
      handleLoad(); // already loaded
    } else {
      img?.addEventListener('load', handleLoad);
    }

    return () => {
      img?.removeEventListener('load', handleLoad);
    };
  }, [src]);

  return (
    <Image
      ref={imgRef}
      src={src}
      fill
      alt={alt}
      className={`bg-black ${objectFit}`}
    />
  );
}
