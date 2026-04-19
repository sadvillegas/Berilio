/**
 * Image CDN Configuration and URL Transformation
 * Supports Cloudinary, Imgix, and custom CDN providers
 */

export type CDNProvider = 'cloudinary' | 'imgix' | 'custom' | 'none';

interface ImageOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpg' | 'png';
  fit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  blur?: number;
  placeholder?: boolean;
}

const CDN_CONFIG = {
  provider: (import.meta.env.VITE_CDN_PROVIDER as CDNProvider) || 'none',
  cloudinary: {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
    baseUrl: 'https://res.cloudinary.com',
  },
  imgix: {
    source: import.meta.env.VITE_IMGIX_SOURCE || '',
    baseUrl: 'https://imgix.net',
  },
  custom: {
    baseUrl: import.meta.env.VITE_CUSTOM_CDN_URL || '',
  },
};

/**
 * Transform image URL for CDN optimization
 */
export const getOptimizedImageUrl = (
  src: string,
  options: ImageOptions = {}
): string => {
  const {
    width,
    height,
    quality = 80,
    format = 'webp',
    fit = 'cover',
    blur,
    placeholder = false,
  } = options;

  // If no CDN provider or already optimized URL, return as-is
  if (CDN_CONFIG.provider === 'none' || !src) {
    return src;
  }

  // If src is already a CDN URL, return as-is
  if (src.includes('cloudinary.com') || src.includes('imgix.net') || src.includes('res.cloudinary.com')) {
    return src;
  }

  try {
    switch (CDN_CONFIG.provider) {
      case 'cloudinary':
        return getCloudinaryUrl(src, { width, height, quality, format, fit, blur });
      
      case 'imgix':
        return getImgixUrl(src, { width, height, quality, format, fit, blur });
      
      case 'custom':
        return getCustomCDNUrl(src, { width, height, quality, format, fit });
      
      default:
        return src;
    }
  } catch (error) {
    console.warn('Image CDN transformation failed:', error);
    return src;
  }
};

/**
 * Generate Cloudinary URL
 */
function getCloudinaryUrl(src: string, options: ImageOptions): string {
  const { width, height, quality, format, fit, blur } = options;
  const cloudName = CDN_CONFIG.cloudinary.cloudName;
  
  if (!cloudName) return src;

  const transformations: string[] = [];
  
  if (width) transformations.push(`w_${width}`);
  if (height) transformations.push(`h_${height}`);
  if (fit) transformations.push(`c_${fit}`);
  if (quality) transformations.push(`q_${quality}`);
  if (format) transformations.push(`f_${format}`);
  if (blur) transformations.push(`e_blur:${blur}`);
  
  const transformString = transformations.join(',');
  const encodedSrc = encodeURIComponent(src);
  
  return `${CDN_CONFIG.cloudinary.baseUrl}/${cloudName}/image/upload/${transformString}/${encodedSrc}`;
}

/**
 * Generate Imgix URL
 */
function getImgixUrl(src: string, options: ImageOptions): string {
  const { width, height, quality, format, fit, blur } = options;
  const source = CDN_CONFIG.imgix.source;
  
  if (!source) return src;

  const params = new URLSearchParams();
  
  if (width) params.set('w', width.toString());
  if (height) params.set('h', height.toString());
  if (fit) params.set('fit', fit);
  if (quality) params.set('q', quality.toString());
  if (format) params.set('fm', format);
  if (blur) params.set('blur', blur.toString());
  
  // Imgix requires the source domain
  const baseUrl = CDN_CONFIG.imgix.baseUrl.replace('imgix.net', source);
  const encodedSrc = encodeURIComponent(src);
  
  return `${baseUrl}/${encodedSrc}?${params.toString()}`;
}

/**
 * Generate custom CDN URL
 */
function getCustomCDNUrl(src: string, options: ImageOptions): string {
  const { width, height, quality, format } = options;
  const baseUrl = CDN_CONFIG.custom.baseUrl;
  
  if (!baseUrl) return src;

  const params = new URLSearchParams();
  if (width) params.set('width', width.toString());
  if (height) params.set('height', height.toString());
  if (quality) params.set('quality', quality.toString());
  if (format) params.set('format', format);
  
  const encodedSrc = encodeURIComponent(src);
  const separator = baseUrl.includes('?') ? '&' : '?';
  
  return `${baseUrl}/${encodedSrc}${separator}${params.toString()}`;
}

/**
 * Generate responsive srcset for an image
 */
export const getResponsiveSrcSet = (
  src: string,
  breakpoints: number[] = [640, 768, 1024, 1280, 1920]
): string => {
  return breakpoints
    .map(width => {
      const url = getOptimizedImageUrl(src, { width, format: 'webp' });
      return `${url} ${width}w`;
    })
    .join(', ');
};

/**
 * Get sizes attribute for responsive images
 */
export const getSizesAttribute = (defaultSize: string = '100vw'): string => {
  return `(max-width: 640px) 100vw, (max-width: 768px) 100vw, (max-width: 1024px) 100vw, ${defaultSize}`;
};




