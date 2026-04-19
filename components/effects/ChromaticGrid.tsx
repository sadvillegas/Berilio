import React, { useLayoutEffect, useRef, useState } from 'react';
import { useMousePosition, useSmoothCursorParallax } from '../../context/MouseContext';

interface ChromaticGridProps {
  scrollOffset?: number;
  className?: string;
  revealRadius?: number; // Size of the reveal area around cursor
}

// Interactive grid with RGB chromatic aberration effect
// The grid lines split into RGB channels based on cursor position
// Effect is revealed in a liquid trail that follows the cursor
export const ChromaticGrid: React.FC<ChromaticGridProps> = ({
  scrollOffset = 0,
  className = '',
  revealRadius = 280,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerOffset, setContainerOffset] = useState({ left: 0, top: 0 });
  // Get smooth cursor offset - higher intensity for more dramatic effect
  const cursorOffset = useSmoothCursorParallax(15, 0.03);
  const { position } = useMousePosition();

  useLayoutEffect(() => {
    let rafId: number | null = null;
    const updateOffset = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setContainerOffset({ left: rect.left, top: rect.top });
    };

    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateOffset);
    };

    updateOffset();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const speed = Math.hypot(position.velocityX, position.velocityY);
  const stretch = Math.min(speed / 22, 1);
  const dirX = speed ? position.velocityX / speed : 0;
  const dirY = speed ? position.velocityY / speed : 0;
  const stretchAmount = revealRadius * 0.45 * stretch;
  const squashAmount = revealRadius * 0.18 * stretch;
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

  const radiusX = clamp(
    revealRadius + Math.abs(dirX) * stretchAmount - Math.abs(dirY) * squashAmount,
    revealRadius * 0.65,
    revealRadius + stretchAmount
  );
  const radiusY = clamp(
    revealRadius + Math.abs(dirY) * stretchAmount - Math.abs(dirX) * squashAmount,
    revealRadius * 0.65,
    revealRadius + stretchAmount
  );

  const localX = position.x - containerOffset.left;
  const localY = position.y - containerOffset.top;
  const centerX = localX + dirX * stretchAmount * 0.35;
  const centerY = localY + dirY * stretchAmount * 0.35;
  const wobble = Math.sin(Date.now() * 0.003) * revealRadius * 0.04 * (0.3 + stretch);

  // Radial gradient mask with soft edges for liquid feel
  const revealMask = `radial-gradient(ellipse ${radiusX + wobble}px ${radiusY - wobble}px at ${centerX}px ${centerY}px, black 0%, black 30%, transparent 80%)`;

  // Calculate RGB channel offsets based on cursor position
  const redOffset = {
    x: cursorOffset.x * 0.8,
    y: cursorOffset.y * 0.5,
  };
  const greenOffset = {
    x: cursorOffset.x * 0.1,
    y: cursorOffset.y * 0.1,
  };
  const blueOffset = {
    x: cursorOffset.x * -0.6,
    y: cursorOffset.y * -0.4,
  };

  const baseTransform = `translateY(${scrollOffset * 0.1}px)`;

  return (
    <div ref={containerRef} className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Neutral base grid for structure - always visible as subtle background */}
      <div
        className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(128, 128, 128, 0.12) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(128, 128, 128, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: '6rem 6rem',
          transform: baseTransform,
        }}
      />

      {/* Chromatic RGB layers - revealed only around cursor */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage: revealMask,
          maskImage: revealMask,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskPosition: '0 0',
          maskPosition: '0 0',
          filter: 'blur(10px) saturate(1.25) brightness(1.1)',
        }}
      >
        {/* Red channel grid */}
        <div
          className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%]"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255, 80, 80, 0.5) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 80, 80, 0.5) 1px, transparent 1px)
            `,
            backgroundSize: '6rem 6rem',
            transform: `${baseTransform} translate(${redOffset.x}px, ${redOffset.y}px)`,
          }}
        />

        {/* Green channel grid (base/center) */}
        <div
          className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%]"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(80, 255, 120, 0.45) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(80, 255, 120, 0.45) 1px, transparent 1px)
            `,
            backgroundSize: '6rem 6rem',
            transform: `${baseTransform} translate(${greenOffset.x}px, ${greenOffset.y}px)`,
          }}
        />

        {/* Blue channel grid */}
        <div
          className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%]"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(80, 120, 255, 0.5) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(80, 120, 255, 0.5) 1px, transparent 1px)
            `,
            backgroundSize: '6rem 6rem',
            transform: `${baseTransform} translate(${blueOffset.x}px, ${blueOffset.y}px)`,
          }}
        />
      </div>
    </div>
  );
};
