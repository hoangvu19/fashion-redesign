import { ImgHTMLAttributes, useState } from 'react';

type ImageWithFallbackProps = ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc?: string;
};

export function ImageWithFallback({ src, fallbackSrc, alt, ...props }: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);
  return (
    <img
      src={hasError ? fallbackSrc || String(src) : String(src)}
      alt={alt}
      onError={() => setHasError(true)}
      {...props}
    />
  );
}

export default ImageWithFallback;
