import { describe, it, expect } from 'vitest';
import { getOptimizedImageUrl } from '../../utils/imageConfig';

describe('imageConfig', () => {
  describe('getOptimizedImageUrl', () => {
    it('should return original URL when no CDN provider is configured', () => {
      const url = 'https://example.com/image.jpg';
      const result = getOptimizedImageUrl(url);
      expect(result).toBe(url);
    });

    it('should return original URL for already optimized CDN URLs', () => {
      const cloudinaryUrl = 'https://res.cloudinary.com/test/image/upload/v123/image.jpg';
      const result = getOptimizedImageUrl(cloudinaryUrl);
      expect(result).toBe(cloudinaryUrl);
    });

    it('should handle empty or null src', () => {
      expect(getOptimizedImageUrl('')).toBe('');
      expect(getOptimizedImageUrl(null as unknown as string)).toBe(null);
    });
  });
});

