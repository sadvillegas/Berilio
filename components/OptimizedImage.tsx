import React, { useState, useRef, useEffect } from 'react';
import { getOptimizedImageUrl, getResponsiveSrcSet, getSizesAttribute } from '../utils/imageConfig';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpg' | 'png';
  fit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  blur?: number;
  responsive?: boolean;
  placeholder?: string;
  aspectRatio?: string; // e.g., "16/9", "1/1"
  className?: string;
  priority?: boolean; // For above-the-fold images
  onLoad?: () => void;
  onError?: () => void;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  quality = 80,
  format = 'webp',
  fit = 'cover',
  blur,
  responsive = true,
  placeholder,
  aspectRatio,
  className = '',
  priority = false,
  onLoad,
  onError,
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(!priority); // Priority images load immediately
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading (skip for priority images)
  useEffect(() => {
    if (priority || !responsive || !containerRef.current) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '50px', // Start loading 50px before entering viewport
        threshold: 0.01,
      }
    );

    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, [responsive, priority]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  // Generate optimized URLs
  const optimizedSrc = isInView
    ? getOptimizedImageUrl(src, { width, height, quality, format, fit, blur })
    : placeholder || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"%3E%3C/svg%3E';

  const srcSet = responsive && isInView && width
    ? getResponsiveSrcSet(src, [width, width * 1.5, width * 2])
    : undefined;

  const sizes = responsive ? getSizesAttribute() : undefined;

  // Fallback to original src if CDN transformation fails
  const finalSrc = hasError ? src : optimizedSrc;

  const containerStyle: React.CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
    ...(aspectRatio && { aspectRatio }),
    ...(width && !aspectRatio && { width }),
    ...(height && !aspectRatio && { height }),
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: fit,
    transition: 'opacity 0.3s ease-in-out',
    opacity: isLoaded ? 1 : 0,
  };

  return (
    <div ref={containerRef} style={containerStyle} className={className}>
      {/* Placeholder/Blur */}
      {placeholder && !isLoaded && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: fit,
            filter: 'blur(20px)',
            transform: 'scale(1.1)',
          }}
        />
      )}

      {/* Main Image */}
      {isInView && (
        <img
          ref={imgRef}
          src={finalSrc}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchpriority={priority ? 'high' : 'auto'}
          style={imageStyle}
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      )}

      {/* Error Fallback */}
      {hasError && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgb(var(--color-ui-graphite))',
            color: 'rgb(var(--color-ui-muted))',
            fontSize: '0.875rem',
          }}
        >
          Image unavailable
        </div>
      )}
    </div>
  );
};
