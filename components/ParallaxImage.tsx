import React, { useRef, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { OptimizedImage } from './OptimizedImage';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  overlayContent?: React.ReactNode;
}

export const ParallaxImage: React.FC<ParallaxImageProps> = ({ src, alt, className = "", overlayContent }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let animationFrameId: number;

    const updateParallax = () => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Only calculate if visible
      if (rect.top < windowHeight && rect.bottom > 0) {
        // Calculate progress from 0 (entering bottom) to 1 (leaving top)
        const progress = 1 - (rect.bottom / (windowHeight + rect.height));
        
        // Map progress to pixel offset range
        const moveRange = 60; 
        const currentOffset = (progress - 0.5) * moveRange;
        
        setOffset(currentOffset);
      }
      
      animationFrameId = requestAnimationFrame(updateParallax);
    };
    
    updateParallax();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-brand-gunmetal group ${className}`}>
      {/* 
        Parallax Wrapper 
        Handles the Y-axis scroll movement.
      */}
      <div 
        className="absolute top-[-15%] left-0 w-full h-[130%] will-change-transform"
        style={{ transform: `translateY(${offset}px)` }}
      >
        {/* 
          Image Layer
          Handles the Hover scale and color shift.
        */}
        <OptimizedImage
          src={src}
          alt={alt}
          fit="cover"
          quality={85}
          className="w-full h-full transition-all duration-700 ease-out grayscale lg:group-hover:grayscale-0 lg:group-hover:scale-105"
          responsive={true}
        />
      </div>
      
      {/* Overlay Effects */}
      <div className="absolute inset-0 bg-white mix-blend-overlay opacity-0 lg:group-hover:opacity-1 transition-opacity duration-500 z-10 pointer-events-none"></div>
      
      {/* Technical UI Markers */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <Plus className="w-4 h-4 text-brand-teal opacity-50 lg:group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="absolute bottom-4 right-4 z-20 pointer-events-none">
        <Plus className="w-4 h-4 text-brand-teal opacity-50 lg:group-hover:opacity-100 transition-opacity" />
      </div>
      
      {/* Passed Content */}
      <div className="relative z-30">
        {overlayContent}
      </div>
    </div>
  );
};