import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for smooth scroll physics
 * Provides a damped scroll value for parallax effects
 */
export const useSmoothScroll = () => {
  const [smoothScrollY, setSmoothScrollY] = useState(0);
  const targetScroll = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const isActiveRef = useRef(true);

  useEffect(() => {
    const handleScroll = () => {
      targetScroll.current = window.scrollY;
      // Activate animation loop if it was paused
      if (!isActiveRef.current) {
        isActiveRef.current = true;
        updateSmoothScroll();
      }
    };

    const updateSmoothScroll = () => {
      setSmoothScrollY(current => {
        const diff = targetScroll.current - current;
        
        // If difference is minimal, pause the loop
        if (Math.abs(diff) < 0.5) {
          isActiveRef.current = false;
          return targetScroll.current;
        }
        
        // Lerp factor of 0.1 for smooth interpolation
        const newValue = current + (diff * 0.1);
        
        // Continue animation loop
        rafIdRef.current = requestAnimationFrame(updateSmoothScroll);
        return newValue;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Start the animation loop
    updateSmoothScroll();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  return smoothScrollY;
};

