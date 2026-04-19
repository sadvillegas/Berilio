import React, { useState, useRef, useEffect } from 'react';

interface SwipeableConfig {
  onClose: () => void;
  threshold?: number; // How far to drag before closing (px)
  isOpen?: boolean; // Used to reset state on re-open
}

export const useSwipeable = ({ onClose, threshold = 150, isOpen }: SwipeableConfig) => {
  const [offsetY, setOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  
  const startY = useRef<number>(0);

  // Reset state whenever the modal is opened.
  // This is crucial because the Modal components in App.tsx are persistent 
  // and do not unmount, so local state would otherwise get stuck as "isClosing: true".
  useEffect(() => {
    if (isOpen) {
      setOffsetY(0);
      setIsDragging(false);
      setIsClosing(false);
      setHasInteracted(false);
    }
  }, [isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isClosing) return;
    setHasInteracted(true);
    setIsDragging(true);
    startY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || isClosing) return;
    
    // Calculate distance moved
    const currentY = e.touches[0].clientY;
    const delta = currentY - startY.current;

    // Only allow dragging downwards (positive delta)
    if (delta > 0) {
      setOffsetY(delta);
      // Prevent default to stop scrolling background on some devices
      if (e.cancelable && delta > 5) {
        // e.preventDefault(); // Commented out to prevent blocking native scroll behaviors if needed, but usually good for drag
      }
    } else {
        // If dragging up, stay at 0
        setOffsetY(0);
    }
  };

  const animateAndClose = () => {
    setIsClosing(true);
    setHasInteracted(true);
    setIsDragging(false); // Ensure dragging is off so transition applies
    
    // Slide completely off screen (viewport height)
    setOffsetY(typeof window !== 'undefined' ? window.innerHeight + 100 : 100);
    
    // Wait for transition to finish before calling actual close
    setTimeout(() => {
        onClose();
    }, 400); 
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    
    if (offsetY > threshold) {
      // Dragged far enough to close
      animateAndClose();
    } else {
      // Snap back to top
      setOffsetY(0);
    }
  };

  // Compute styles
  const styles: React.CSSProperties = {
    touchAction: 'none', // Prevents browser scrolling on the drag handle
    willChange: 'transform', // Optimization for smoother animation
  };

  // Logic for transforms:
  // 1. If dragging: TranslateY = offset, No Transition (follow finger instantly)
  // 2. If Closing or Snapping Back: TranslateY = target, Transition Active
  // 3. Initial State: No inline transform (let CSS animation handle entrance)
  
  if (hasInteracted || isClosing) {
    styles.transform = `translateY(${offsetY}px)`;
    styles.transition = isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
  }

  return {
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd
    },
    styles,
    isDragging,
    isClosing,
    animateAndClose
  };
};