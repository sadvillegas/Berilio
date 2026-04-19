import React, { useEffect, useRef, useState } from 'react';

export const Cursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [ringState, setRingState] = useState({
    x: -100,
    y: -100,
    stretch: 0,
    angle: 0,
  });
  const [isPointer, setIsPointer] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const targetPosition = useRef({ x: -100, y: -100 });
  const ringPosition = useRef({ x: -100, y: -100 });
  const deformTarget = useRef({ stretch: 0, angle: 0 });
  const deformCurrent = useRef({ stretch: 0, angle: 0 });
  const lastPosition = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const next = { x: e.clientX, y: e.clientY };
      setPosition(next);
      targetPosition.current = next;

      const dx = next.x - lastPosition.current.x;
      const dy = next.y - lastPosition.current.y;
      const distance = Math.hypot(dx, dy);

      deformTarget.current.stretch = Math.min(distance / 28, 1);
      deformTarget.current.angle = Math.atan2(dy, dx);
      lastPosition.current = next;
      
      const target = e.target as HTMLElement;
      // Check if hovering over clickable element
      const isClickable = 
        window.getComputedStyle(target).cursor === 'pointer' ||
        target.tagName.toLowerCase() === 'button' ||
        target.tagName.toLowerCase() === 'a' ||
        target.closest('button') || 
        target.closest('a');

      setIsPointer(!!isClickable);
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  useEffect(() => {
    let rafId: number;
    const animate = () => {
      // Viscous lag for the ring position
      ringPosition.current.x += (targetPosition.current.x - ringPosition.current.x) * 0.18;
      ringPosition.current.y += (targetPosition.current.y - ringPosition.current.y) * 0.18;

      // Let deformation relax when the mouse stops
      deformTarget.current.stretch *= 0.85;

      deformCurrent.current.stretch += (deformTarget.current.stretch - deformCurrent.current.stretch) * 0.2;

      const angleDiff = Math.atan2(
        Math.sin(deformTarget.current.angle - deformCurrent.current.angle),
        Math.cos(deformTarget.current.angle - deformCurrent.current.angle)
      );
      deformCurrent.current.angle += angleDiff * 0.2;

      setRingState({
        x: ringPosition.current.x,
        y: ringPosition.current.y,
        stretch: deformCurrent.current.stretch,
        angle: deformCurrent.current.angle,
      });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

  const stretch = ringState.stretch;
  const angle = ringState.angle;
  const blobAmount = stretch * 18;
  const blobX = Math.cos(angle) * blobAmount;
  const blobY = Math.sin(angle) * blobAmount;

  const r1 = clamp(50 + blobX, 35, 65);
  const r2 = clamp(50 - blobY, 35, 65);
  const r3 = clamp(50 - blobX, 35, 65);
  const r4 = clamp(50 + blobY, 35, 65);
  const ry1 = clamp(50 + blobY, 35, 65);
  const ry2 = clamp(50 + blobX, 35, 65);
  const ry3 = clamp(50 - blobY, 35, 65);
  const ry4 = clamp(50 - blobX, 35, 65);

  const baseScale = (isPointer ? 1.4 : 1) * (isClicking ? 0.85 : 1);
  const scaleX = baseScale * (1 + stretch * 0.5);
  const scaleY = baseScale * (1 - stretch * 0.3);

  return (
    <>
      {/* Center Dot */}
      <div 
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-brand-flame rounded-full pointer-events-none z-[100] transition-transform duration-100 ease-out"
        style={{ 
          transform: `translate3d(${position.x}px, ${position.y}px, 0)` 
        }}
      />
      {/* Outer Ring */}
      <div 
        className="fixed top-0 left-0 w-8 h-8 border border-brand-silver/50 pointer-events-none z-[100] transition-colors duration-200 ease-out flex items-center justify-center"
        style={{ 
          transform: `translate3d(${ringState.x - 16}px, ${ringState.y - 16}px, 0) rotate(${angle}rad) scale(${scaleX}, ${scaleY})`,
          borderRadius: `${r1}% ${r2}% ${r3}% ${r4}% / ${ry1}% ${ry2}% ${ry3}% ${ry4}%`,
          borderColor: isPointer
            ? 'rgb(var(--color-accent-pointer))'
            : 'rgb(var(--color-brand-silver) / 0.5)',
          backgroundColor: isPointer
            ? 'rgb(var(--color-accent-pointer) / 0.1)'
            : 'transparent',
          willChange: 'transform, border-radius',
        }}
      >
        {/* Crosshairs only visible when hovering */}
        <div
          className="absolute inset-0"
          style={{ transform: `rotate(${-angle}rad)` }}
        >
          <div className={`absolute w-[120%] h-[1px] bg-brand-flame transition-opacity duration-300 ${isPointer ? 'opacity-100' : 'opacity-0'}`} />
          <div className={`absolute h-[120%] w-[1px] bg-brand-flame transition-opacity duration-300 ${isPointer ? 'opacity-100' : 'opacity-0'}`} />
        </div>
      </div>
    </>
  );
};
