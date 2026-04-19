import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

interface MousePosition {
  x: number;
  y: number;
  normalizedX: number; // -1 to 1, center = 0
  normalizedY: number; // -1 to 1, center = 0
  // Smooth interpolated values for fluid animations
  smoothX: number;
  smoothY: number;
  velocityX: number;
  velocityY: number;
}

interface MouseContextType {
  position: MousePosition;
  isMoving: boolean;
}

const defaultPosition: MousePosition = {
  x: 0,
  y: 0,
  normalizedX: 0,
  normalizedY: 0,
  smoothX: 0,
  smoothY: 0,
  velocityX: 0,
  velocityY: 0,
};

const MouseContext = createContext<MouseContextType>({
  position: defaultPosition,
  isMoving: false,
});

export const useMousePosition = () => useContext(MouseContext);

// Hook for smooth cursor parallax with configurable easing
export const useSmoothCursorParallax = (intensity: number = 20, smoothing: number = 0.08) => {
  const { position } = useMousePosition();
  const [smoothOffset, setSmoothOffset] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>();

  useEffect(() => {
    targetRef.current = {
      x: position.normalizedX * intensity,
      y: position.normalizedY * intensity,
    };
  }, [position.normalizedX, position.normalizedY, intensity]);

  useEffect(() => {
    const animate = () => {
      // Smooth lerp interpolation
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * smoothing;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * smoothing;

      setSmoothOffset({
        x: currentRef.current.x,
        y: currentRef.current.y,
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [smoothing]);

  return smoothOffset;
};

// Hook for liquid trail effect - returns smoothed pixel coordinates
// Creates an organic, trailing movement that follows the cursor with elastic lag
export const useLiquidTrail = (smoothing: number = 0.04) => {
  const { position } = useMousePosition();
  const [trailPosition, setTrailPosition] = useState({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const velocityRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>();

  useEffect(() => {
    targetRef.current = { x: position.x, y: position.y };
  }, [position.x, position.y]);

  useEffect(() => {
    const animate = () => {
      // Calculate the difference
      const dx = targetRef.current.x - currentRef.current.x;
      const dy = targetRef.current.y - currentRef.current.y;

      // Add some "spring" physics for liquid feel
      // Velocity dampening creates the trailing effect
      velocityRef.current.x += dx * smoothing;
      velocityRef.current.y += dy * smoothing;

      // Apply friction to velocity for organic deceleration
      velocityRef.current.x *= 0.85;
      velocityRef.current.y *= 0.85;

      // Update position
      currentRef.current.x += velocityRef.current.x;
      currentRef.current.y += velocityRef.current.y;

      setTrailPosition({
        x: currentRef.current.x,
        y: currentRef.current.y,
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [smoothing]);

  return trailPosition;
};

export const MouseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [position, setPosition] = useState<MousePosition>(defaultPosition);
  const [isMoving, setIsMoving] = useState(false);
  const lastPosition = useRef({ x: 0, y: 0 });
  const smoothPosition = useRef({ x: 0, y: 0 });
  const moveTimeout = useRef<NodeJS.Timeout>();
  const rafId = useRef<number>();

  // Continuous smooth interpolation loop
  useEffect(() => {
    let animating = true;

    const smoothLoop = () => {
      if (!animating) return;

      // Lerp for smooth following
      const lerp = 0.06;
      smoothPosition.current.x += (position.normalizedX - smoothPosition.current.x) * lerp;
      smoothPosition.current.y += (position.normalizedY - smoothPosition.current.y) * lerp;

      setPosition(prev => ({
        ...prev,
        smoothX: smoothPosition.current.x,
        smoothY: smoothPosition.current.y,
      }));

      requestAnimationFrame(smoothLoop);
    };

    smoothLoop();

    return () => {
      animating = false;
    };
  }, [position.normalizedX, position.normalizedY]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
    }

    rafId.current = requestAnimationFrame(() => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;

      // Calculate normalized position (-1 to 1)
      const normalizedX = (clientX / innerWidth) * 2 - 1;
      const normalizedY = (clientY / innerHeight) * 2 - 1;

      // Calculate velocity
      const velocityX = clientX - lastPosition.current.x;
      const velocityY = clientY - lastPosition.current.y;

      lastPosition.current = { x: clientX, y: clientY };

      setPosition(prev => ({
        ...prev,
        x: clientX,
        y: clientY,
        normalizedX,
        normalizedY,
        velocityX,
        velocityY,
      }));

      setIsMoving(true);

      // Clear existing timeout
      if (moveTimeout.current) {
        clearTimeout(moveTimeout.current);
      }

      // Set moving to false after mouse stops
      moveTimeout.current = setTimeout(() => {
        setIsMoving(false);
      }, 100);
    });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (moveTimeout.current) {
        clearTimeout(moveTimeout.current);
      }
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, [handleMouseMove]);

  return (
    <MouseContext.Provider value={{ position, isMoving }}>
      {children}
    </MouseContext.Provider>
  );
};
